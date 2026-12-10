import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { resolveSeoBuildConfig } from '../../src/lib/seo/config';
import { startCspVerificationServer, type CspVerificationServer } from './helpers/csp-server';

interface CspViolationRecord {
  readonly effectiveDirective: string;
  readonly violatedDirective: string;
  readonly blockedURI: string;
  readonly sourceFile: string;
  readonly lineNumber: number;
  readonly disposition: string;
  readonly documentURI: string;
}

interface PageTelemetry {
  readonly cspViolations: CspViolationRecord[];
  readonly consoleErrors: string[];
  readonly pageErrors: string[];
  readonly failedRequests: string[];
  readonly expectedCancellations: string[];
  readonly externalRequests: string[];
}

interface RequestFailureRecord {
  readonly resourceType: string;
  readonly origin: string;
  readonly pathname: string;
  readonly reason: string;
  readonly isMainFrame: boolean;
}

interface ExpectedCancellationRule {
  readonly resourceType: string;
  readonly allowedOrigin: string;
  readonly pathname: string;
  readonly requireMainFrame?: boolean;
}

type RequestFailureClassification = 'expected_cancellation' | 'unexpected_failure';

function classifyRequestFailure(
  failure: RequestFailureRecord,
  expectedCancellations: readonly ExpectedCancellationRule[],
): RequestFailureClassification {
  if (failure.reason !== 'net::ERR_ABORTED') {
    return 'unexpected_failure';
  }

  const matched = expectedCancellations.some(
    (rule) =>
      rule.resourceType === failure.resourceType &&
      rule.allowedOrigin === failure.origin &&
      rule.pathname === failure.pathname &&
      (rule.requireMainFrame === undefined || rule.requireMainFrame === failure.isMainFrame),
  );

  return matched ? 'expected_cancellation' : 'unexpected_failure';
}

const ALL_HTML_ROUTES = [
  '/',
  '/about',
  '/projects',
  '/skills',
  '/experience',
  '/credentials',
  '/contact',
  '/projects/tracelens',
  '/projects/nexis',
  '/projects/aesora',
  '/projects/explainable-autism-detection',
] as const;

let server: CspVerificationServer;
let expectedCsp = '';

test.beforeAll(async () => {
  server = await startCspVerificationServer();
  const rawHeaders = fs.readFileSync(server.headersPath, 'utf8');
  const cspLine = rawHeaders
    .split(/\r?\n/)
    .find((l) => l.trimStart().startsWith('Content-Security-Policy:'));
  expectedCsp = (cspLine ?? '').replace(/^\s*Content-Security-Policy:\s*/, '').trim();
});

test.afterAll(async () => {
  await server?.close();
});

test.beforeEach(({}, testInfo) => {
  const allowed =
    testInfo.project.name === 'Desktop Chromium' || testInfo.project.name === 'Mobile Chromium';
  test.skip(!allowed, 'Focused CSP enforcement runs on representative Desktop and Mobile viewports');
});

async function attachTelemetry(
  page: Page,
  allowedOrigin: string,
  expectedCancellations: readonly ExpectedCancellationRule[] = [],
): Promise<PageTelemetry> {
  const telemetry: PageTelemetry = {
    cspViolations: [],
    consoleErrors: [],
    pageErrors: [],
    failedRequests: [],
    expectedCancellations: [],
    externalRequests: [],
  };

  await page.addInitScript(() => {
    (window as unknown as { __cspViolations?: CspViolationRecord[] }).__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (ev) => {
      (window as unknown as { __cspViolations: CspViolationRecord[] }).__cspViolations.push({
        effectiveDirective: ev.effectiveDirective,
        violatedDirective: ev.violatedDirective,
        blockedURI: ev.blockedURI,
        sourceFile: ev.sourceFile,
        lineNumber: ev.lineNumber,
        disposition: ev.disposition,
        documentURI: ev.documentURI,
      });
    });
  });

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      telemetry.consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    telemetry.pageErrors.push(err.message);
  });
  page.on('requestfailed', (req) => {
    const reason = req.failure()?.errorText ?? 'failed';
    const rawUrl = req.url();
    let origin = '';
    let pathname = rawUrl;
    try {
      const parsed = new URL(rawUrl);
      origin = parsed.origin;
      pathname = parsed.pathname;
    } catch {
      origin = '';
      pathname = rawUrl;
    }

    const record: RequestFailureRecord = {
      resourceType: req.resourceType(),
      origin,
      pathname,
      reason,
      isMainFrame: req.frame() === page.mainFrame(),
    };
    const summary = `[${record.resourceType}] ${record.origin}${record.pathname} (${record.reason})`;

    if (classifyRequestFailure(record, expectedCancellations) === 'expected_cancellation') {
      telemetry.expectedCancellations.push(summary);
    } else {
      telemetry.failedRequests.push(summary);
    }
  });
  page.on('request', (req) => {
    const url = req.url();
    if (!url.startsWith(allowedOrigin) && !url.startsWith('data:')) {
      telemetry.externalRequests.push(url);
    }
  });

  return telemetry;
}

async function collectViolations(page: Page, telemetry: PageTelemetry): Promise<CspViolationRecord[]> {
  const fromDom = await page.evaluate(
    () => (window as unknown as { __cspViolations?: CspViolationRecord[] }).__cspViolations ?? [],
  );
  telemetry.cspViolations.push(...fromDom);
  return telemetry.cspViolations;
}

test('verifies enforced HTTP security and cache headers on all 12 HTML routes and representative assets', async () => {
  expect(expectedCsp.length).toBeGreaterThan(0);
  const seoConfig = resolveSeoBuildConfig(process.env);

  for (const route of ALL_HTML_ROUTES) {
    const res = await fetch(`${server.baseUrl}${route}`);
    expect(res.status, `Expected HTTP 200 for ${route}`).toBe(200);
    expect(res.headers.get('content-security-policy')).toBe(expectedCsp);
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('x-frame-options')).toBe('DENY');
    expect(res.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(res.headers.get('permissions-policy')).toBe('camera=(), microphone=(), geolocation=()');
    if (seoConfig.indexable) {
      expect(res.headers.get('x-robots-tag')).toBeNull();
    } else {
      expect(res.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    }
    expect(res.headers.get('cache-control')).toBeNull();
  }

  const notFoundRes = await fetch(`${server.baseUrl}/nonexistent-csp-route`);
  expect(notFoundRes.status).toBe(404);
  expect(notFoundRes.headers.get('content-security-policy')).toBe(expectedCsp);
  expect(notFoundRes.headers.get('x-frame-options')).toBe('DENY');

  const astroDir = path.resolve(process.cwd(), 'dist', '_astro');
  const astroFiles = fs.readdirSync(astroDir);
  const sampleJs = astroFiles.find((f) => f.endsWith('.js'));
  const sampleCss = astroFiles.find((f) => f.endsWith('.css'));
  const sampleImg = astroFiles.find((f) => f.endsWith('.avif'));
  expect(sampleJs && sampleCss && sampleImg).toBeTruthy();

  const jsRes = await fetch(`${server.baseUrl}/_astro/${sampleJs}`);
  expect(jsRes.status).toBe(200);
  expect(jsRes.headers.get('content-type')).toContain('application/javascript');
  expect(jsRes.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');

  const cssRes = await fetch(`${server.baseUrl}/_astro/${sampleCss}`);
  expect(cssRes.status).toBe(200);
  expect(cssRes.headers.get('content-type')).toContain('text/css');
  expect(cssRes.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');

  const imgRes = await fetch(`${server.baseUrl}/_astro/${sampleImg}`);
  expect(imgRes.status).toBe(200);
  expect(imgRes.headers.get('content-type')).toBe('image/avif');
  expect(imgRes.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');

  const fontRes = await fetch(`${server.baseUrl}/fonts/geist-sans/geist-sans-400.woff2`);
  expect(fontRes.status).toBe(200);
  expect(fontRes.headers.get('content-type')).toBe('font/woff2');
  expect(fontRes.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');

  const pdfRes = await fetch(`${server.baseUrl}/Tanmay_Bhatnagar_Resume.pdf`);
  expect(pdfRes.status).toBe(200);
  expect(pdfRes.headers.get('content-type')).toBe('application/pdf');
  expect(pdfRes.headers.get('cache-control')).toBe('public, max-age=3600, must-revalidate');

  const faviconRes = await fetch(`${server.baseUrl}/favicon.ico`);
  expect(faviconRes.status).toBe(200);
  expect((await faviconRes.arrayBuffer()).byteLength).toBeGreaterThan(0);
});

test('loads all 12 static HTML routes under enforced CSP with zero violations', async ({ page }) => {
  const telemetry = await attachTelemetry(page, server.baseUrl);

  for (const route of ALL_HTML_ROUTES) {
    const res = await page.goto(`${server.baseUrl}${route}`, { waitUntil: 'networkidle' });
    expect(res?.status()).toBe(200);
    await expect(page.locator('main')).toBeVisible();
    const fontsReady = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.fonts.size;
    });
    expect(fontsReady).toBeGreaterThan(0);

    const imgCount = await page.locator('img').count();
    for (let i = 0; i < imgCount; i += 1) {
      const img = page.locator('img').nth(i);
      if (await img.isVisible()) {
        await img.scrollIntoViewIfNeeded();
        await expect
          .poll(async () => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0), {
            timeout: 5000,
          })
          .toBe(true);
      }
    }
    await page.waitForLoadState('networkidle');
    await collectViolations(page, telemetry);
  }

  expect(telemetry.consoleErrors).toEqual([]);

  const res404 = await page.goto(`${server.baseUrl}/does-not-exist-404`, { waitUntil: 'networkidle' });
  expect(res404?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await collectViolations(page, telemetry);

  expect(telemetry.cspViolations).toEqual([]);
  expect(telemetry.pageErrors).toEqual([]);
  expect(telemetry.failedRequests).toEqual([]);
  expect(telemetry.externalRequests).toEqual([]);
});

test('executes interactive terminal and components under enforced CSP with zero violations', async ({
  page,
}, testInfo) => {
  const telemetry = await attachTelemetry(page, server.baseUrl);

  // 1. Homepage terminal hydration, commands, XSS inertness, autocomplete, and history
  await page.goto(`${server.baseUrl}/`, { waitUntil: 'networkidle' });
  const terminalInput = page.getByLabel('Terminal command input');
  await expect(terminalInput).toBeEnabled();

  for (const cmd of ['help', 'whoami', 'ls projects/', 'cat projects/tracelens', 'unknowncmd']) {
    await terminalInput.fill(cmd);
    await terminalInput.press('Enter');
  }
  await expect(page.getByTestId('terminal-output')).toContainText('Command not found: unknowncmd');

  await terminalInput.fill('<script>alert(1)</script>');
  await terminalInput.press('Enter');
  await expect(page.getByTestId('terminal-output')).toContainText('<script>alert(1)</script>');

  await terminalInput.fill('sk');
  await terminalInput.press('Tab');
  await expect(terminalInput).toHaveValue('skills');
  await terminalInput.press('Escape');
  await terminalInput.press('ArrowUp');
  await expect(terminalInput).toHaveValue('cat projects/tracelens');

  // 2. Mobile navigation on Mobile Chromium
  if (testInfo.project.name === 'Mobile Chromium') {
    const trigger = page.locator('#mobile-nav-trigger');
    await trigger.click();
    await expect(page.locator('#mobile-nav-drawer')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#mobile-nav-drawer')).toBeHidden();
    await trigger.click();
    await page.locator('#mobile-nav-drawer a[href="/projects"]').click();
    await expect(page).toHaveURL(/\/projects$/);
  }

  // 3. Copy Email on /contact
  await page.goto(`${server.baseUrl}/contact`, { waitUntil: 'networkidle' });
  const copyBtn = page.locator('[data-copy-email]').first();
  await copyBtn.click();

  // 4. Certificate dialog on /credentials
  await page.goto(`${server.baseUrl}/credentials`, { waitUntil: 'networkidle' });
  const certBtn = page.locator('[data-cert-open]').first();
  await certBtn.click();
  const certDialog = page.locator('#certificate-viewer-dialog');
  await expect(certDialog).toBeVisible();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden');
  await page.locator('#certificate-dialog-close').click();
  await expect(certDialog).toBeHidden();
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');

  // 5. TraceLens case study: Architecture diagram, Case-study nav, Privacy Lab, Screenshot dialog + CSSOM zoom
  await page.goto(`${server.baseUrl}/projects/tracelens`, { waitUntil: 'networkidle' });
  const archBtn = page.locator('[data-arch-node-btn]').nth(1);
  await archBtn.click();
  await expect(archBtn).toHaveAttribute('aria-pressed', 'true');

  // Case-study anchor navigation
  const mobileTocSummary = page.locator('[data-case-study-nav] summary');
  if (await mobileTocSummary.isVisible()) {
    await mobileTocSummary.click();
  }
  await page.locator('[data-case-study-nav] a[href="#decisions"]:visible').first().click();
  await expect(page).toHaveURL(/#decisions$/);

  // Metadata Privacy Lab
  await page.locator('label:has([data-lab-radio="document"])').click();
  await page.locator('[data-lab-sanitize]').click();
  await expect(page.locator('[data-lab-count-removed]')).not.toHaveText('0');
  await page.locator('[data-lab-reset]').click();
  expect(await page.locator('input[type="file"]').count()).toBe(0);

  // Screenshot dialog + 100%, 150%, 200% zoom CSSOM checks
  await page.locator('[data-screenshot-open]').first().click();
  const shotDialog = page.locator('#screenshot-viewer-dialog');
  await expect(shotDialog).toBeVisible();
  const shotImg = page.locator('#screenshot-dialog-image');
  await page.locator('#screenshot-zoom-in').click();
  expect(await shotImg.evaluate((el) => (el as HTMLElement).style.width)).toBe('150%');
  await page.locator('#screenshot-zoom-in').click();
  expect(await shotImg.evaluate((el) => (el as HTMLElement).style.width)).toBe('200%');
  await page.locator('#screenshot-zoom-reset').click();
  expect(await shotImg.evaluate((el) => (el as HTMLElement).style.maxHeight)).not.toBe('none');
  await page.locator('#screenshot-dialog-close').click();
  await expect(shotDialog).toBeHidden();
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');

  await collectViolations(page, telemetry);
  expect(telemetry.cspViolations).toEqual([]);
  expect(telemetry.pageErrors).toEqual([]);
  expect(telemetry.failedRequests).toEqual([]);
  expect(telemetry.externalRequests).toEqual([]);
});

test('supports no-JavaScript fallbacks and reduced-motion under enforced CSP', async ({ browser }) => {
  const noJsContext = await browser.newContext({ javaScriptEnabled: false });
  const noJsPage = await noJsContext.newPage();

  await noJsPage.goto(`${server.baseUrl}/`, { waitUntil: 'domcontentloaded' });
  await expect(noJsPage.locator('main')).toBeVisible();

  await noJsPage.goto(`${server.baseUrl}/credentials`, { waitUntil: 'domcontentloaded' });
  await expect(noJsPage.locator('.js-cert-trigger').first()).toBeHidden();

  await noJsPage.goto(`${server.baseUrl}/projects/tracelens`, { waitUntil: 'domcontentloaded' });
  await expect(noJsPage.locator('.js-screenshot-trigger').first()).toBeHidden();
  await expect(noJsPage.locator('.js-lab-interactive').first()).toBeHidden();
  await expect(noJsPage.locator('.js-arch-interactive').first()).toBeHidden();
  await noJsContext.close();

  const rmContext = await browser.newContext({ reducedMotion: 'reduce' });
  const rmPage = await rmContext.newPage();
  const telemetry = await attachTelemetry(rmPage, server.baseUrl);
  await rmPage.goto(`${server.baseUrl}/`, { waitUntil: 'networkidle' });
  await collectViolations(rmPage, telemetry);
  expect(telemetry.cspViolations).toEqual([]);
  await rmContext.close();
});

test('blocks same-origin framing via frame-ancestors none and X-Frame-Options DENY', async ({
  page,
}) => {
  await page.goto(`${server.baseUrl}/__test/frame-parent`, { waitUntil: 'networkidle' });
  const iframeHandle = await page.locator('#target-frame').elementHandle();
  expect(iframeHandle).not.toBeNull();
  const frame = await iframeHandle!.contentFrame();

  let framedHeadingVisible = false;
  if (frame) {
    try {
      framedHeadingVisible = await frame
        .getByRole('heading', { name: 'TraceLens' })
        .isVisible({ timeout: 1000 });
    } catch {
      framedHeadingVisible = false;
    }
  }
  expect(framedHeadingVisible).toBe(false);
});

test('enforces CSP negative controls for unauthorized script, style, and fetch', async ({
  browser,
}) => {
  server.resetConnectProbeHits();
  const context = await browser.newContext();
  const page = await context.newPage();
  const telemetry = await attachTelemetry(page, server.baseUrl);

  await page.goto(`${server.baseUrl}/about`, { waitUntil: 'networkidle' });

  // Control A: Unauthorized inline script appended to DOM
  await page.evaluate(() => {
    const s = document.createElement('script');
    s.textContent = 'window.__cspTestExecuted = true;';
    document.body.appendChild(s);
  });
  const marker = await page.evaluate(
    () => (window as unknown as { __cspTestExecuted?: boolean }).__cspTestExecuted,
  );
  expect(marker).toBeUndefined();

  // Control B: Unauthorized inline <style> appended to DOM
  const probeColor = await page.evaluate(() => {
    const div = document.createElement('div');
    div.id = 'csp-style-probe';
    div.textContent = 'probe';
    document.body.appendChild(div);

    const st = document.createElement('style');
    st.textContent = '#csp-style-probe { color: rgb(255, 0, 0); }';
    document.head.appendChild(st);

    return getComputedStyle(div).color;
  });
  expect(probeColor).not.toBe('rgb(255, 0, 0)');

  // Control C: Programmatic fetch blocked by connect-src 'none'
  const fetchRejected = await page.evaluate(async () => {
    try {
      await fetch('/__test/connect-probe');
      return false;
    } catch {
      return true;
    }
  });
  expect(fetchRejected).toBe(true);
  expect(server.getConnectProbeHits()).toBe(0);

  const violations = await collectViolations(page, telemetry);
  const directives = violations.map((v) => v.effectiveDirective);
  expect(directives.some((d) => d.startsWith('script-src'))).toBe(true);
  expect(directives.some((d) => d.startsWith('style-src'))).toBe(true);
  expect(directives.some((d) => d.startsWith('connect-src'))).toBe(true);

  await context.close();
});

test('records unexpected aborted subresources and documents while permitting only explicit expected cancellations', async ({
  browser,
}) => {
  const origin = server.baseUrl;
  const expectedRule: ExpectedCancellationRule = {
    resourceType: 'document',
    allowedOrigin: origin,
    pathname: '/about',
    requireMainFrame: true,
  };

  // 1. Deliberately expected cancellation matches exact resourceType + origin + pathname
  expect(
    classifyRequestFailure(
      {
        resourceType: 'document',
        origin,
        pathname: '/about',
        reason: 'net::ERR_ABORTED',
        isMainFrame: true,
      },
      [expectedRule],
    ),
  ).toBe('expected_cancellation');

  // 2. Unexpected aborted script or stylesheet is recorded as unexpected_failure
  expect(
    classifyRequestFailure(
      {
        resourceType: 'script',
        origin,
        pathname: '/_astro/InteractiveTerminal.js',
        reason: 'net::ERR_ABORTED',
        isMainFrame: true,
      },
      [expectedRule],
    ),
  ).toBe('unexpected_failure');
  expect(
    classifyRequestFailure(
      {
        resourceType: 'stylesheet',
        origin,
        pathname: '/_astro/BaseLayout.css',
        reason: 'net::ERR_ABORTED',
        isMainFrame: true,
      },
      [expectedRule],
    ),
  ).toBe('unexpected_failure');

  // 3. Unexpected aborted image or font is recorded as unexpected_failure
  expect(
    classifyRequestFailure(
      {
        resourceType: 'image',
        origin,
        pathname: '/_astro/home-screen.avif',
        reason: 'net::ERR_ABORTED',
        isMainFrame: true,
      },
      [expectedRule],
    ),
  ).toBe('unexpected_failure');
  expect(
    classifyRequestFailure(
      {
        resourceType: 'font',
        origin,
        pathname: '/fonts/geist-sans/geist-sans-400.woff2',
        reason: 'net::ERR_ABORTED',
        isMainFrame: true,
      },
      [expectedRule],
    ),
  ).toBe('unexpected_failure');

  // 4. Unexpected document cancellation is NOT globally ignored
  expect(
    classifyRequestFailure(
      {
        resourceType: 'document',
        origin,
        pathname: '/projects/tracelens',
        reason: 'net::ERR_ABORTED',
        isMainFrame: true,
      },
      [expectedRule],
    ),
  ).toBe('unexpected_failure');
  expect(
    classifyRequestFailure(
      {
        resourceType: 'document',
        origin,
        pathname: '/about',
        reason: 'net::ERR_ABORTED',
        isMainFrame: false,
      },
      [expectedRule],
    ),
  ).toBe('unexpected_failure');

  // 5. Browser-level verification: an aborted stylesheet on loopback is captured in failedRequests
  const context = await browser.newContext();
  const page = await context.newPage();
  const telemetry = await attachTelemetry(page, origin, [expectedRule]);

  await page.route('**/*.css', (route) => route.abort('aborted'));
  await page.goto(`${origin}/`, { waitUntil: 'domcontentloaded' });

  expect(telemetry.failedRequests.some((entry) => entry.startsWith('[stylesheet]') && entry.includes('net::ERR_ABORTED'))).toBe(true);
  expect(telemetry.expectedCancellations).toEqual([]);
  await context.close();
});
