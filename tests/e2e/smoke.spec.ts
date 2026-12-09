import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type TestInfo } from '@playwright/test';

const ALLOWED_ORIGIN = 'http://127.0.0.1:4321';
const EXPECTED_RESUME_SHA256 =
  '7e2a95f6f443b8d697630acac9d601ac1e799f9ada646a70ff7da0bac90c1f39';

function resolveScreenshotDir(testInfo: TestInfo): string {
  const customRoot = process.env.OWNER_REVIEW_DIR?.trim();
  if (customRoot) {
    const projectSlug = testInfo.project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return path.join(customRoot, 'smoke-review', projectSlug);
  }
  return testInfo.outputPath('smoke-review');
}

test.use({ serviceWorkers: 'block' });

function isAllowedLocalOrigin(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.origin === ALLOWED_ORIGIN
    );
  } catch {
    return false;
  }
}

function isPermittedBrowserRequest(rawUrl: string): boolean {
  if (rawUrl === 'about:blank' || rawUrl.startsWith('data:')) {
    return true;
  }
  if (rawUrl.startsWith('blob:')) {
    try {
      return new URL(rawUrl).origin === ALLOWED_ORIGIN;
    } catch {
      return false;
    }
  }
  return isAllowedLocalOrigin(rawUrl);
}

test('enforces exact URL origin equality without prefix matching', () => {
  expect(isAllowedLocalOrigin('http://127.0.0.1:4321/')).toBe(true);
  expect(isAllowedLocalOrigin('http://127.0.0.1:4321/style.css')).toBe(true);
  expect(isAllowedLocalOrigin('http://127.0.0.1:43210/')).toBe(false);
  expect(isAllowedLocalOrigin('https://example.com/')).toBe(false);
});

test('renders complete 11-part homepage, credentials, resume View/Download, contact, fonts, and zero overflow', async ({
  page,
}, testInfo) => {
  const SCREENSHOT_DIR = resolveScreenshotDir(testInfo);
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const unexpectedExternalRequests: string[] = [];
  const fontResponses: Array<{ url: string; status: number }> = [];

  page.on('console', (message) => {
    if (message.type() === 'error') {
      consoleErrors.push(message.text());
    }
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('response', (response) => {
    if (response.request().resourceType() === 'font') {
      fontResponses.push({ url: response.url(), status: response.status() });
    }
  });

  await page.route('**/*', async (route) => {
    const requestUrl = route.request().url();
    if (isPermittedBrowserRequest(requestUrl)) {
      await route.continue();
      return;
    }
    unexpectedExternalRequests.push(requestUrl);
    await route.abort();
  });

  const response = await page.goto('/', { waitUntil: 'load' });
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle('Tanmay Bhatnagar — Portfolio');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);

  // All section anchors exist
  for (const id of [
    '#about',
    '#projects',
    '#skills',
    '#experience',
    '#education',
    '#certifications',
    '#resume',
    '#contact',
  ]) {
    await expect(page.locator(id)).toBeVisible();
  }

  // Credentials: 6 items, 5 Verify links
  await expect(page.locator('#certifications ul li')).toHaveCount(6);
  await expect(page.locator('#certifications a:has-text("Verify")')).toHaveCount(5);

  // All 4 project preview images use lazy loading below the fold and decode cleanly when scrolled into view
  const projectImages = page.locator('#projects article figure img');
  await expect(projectImages).toHaveCount(4);
  for (let i = 0; i < 4; i += 1) {
    const img = projectImages.nth(i);
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveAttribute('loading', 'lazy');
    await expect
      .poll(async () =>
        img.evaluate((el) => {
          const imageEl = el as HTMLImageElement;
          return imageEl.complete && imageEl.naturalWidth > 0;
        }),
      )
      .toBe(true);
  }
  const tracelensImg = projectImages.first();
  expect((await tracelensImg.getAttribute('alt'))?.toLowerCase()).toContain('home screen');

  // Desktop secondary project card bounding-box alignment (Nexis, Aesora, EAD)
  if ((page.viewportSize()?.width ?? 1280) >= 1024) {
    const secondaryCards = page.locator('#projects .grid article');
    await expect(secondaryCards).toHaveCount(3);
    const cardBoxes = await secondaryCards.evaluateAll((els) =>
      els.map((el) => {
        const rect = el.getBoundingClientRect();
        const shotRect = el.querySelector('figure > div')?.getBoundingClientRect();
        const footerRect = el.lastElementChild?.getBoundingClientRect();
        return {
          width: rect.width,
          height: rect.height,
          top: rect.top,
          bottom: rect.bottom,
          shotWidth: shotRect?.width ?? 0,
          shotHeight: shotRect?.height ?? 0,
          footerBottom: footerRect?.bottom ?? 0,
        };
      }),
    );
    const base = cardBoxes[0]!;
    for (const box of cardBoxes) {
      expect(Math.abs(box.width - base.width)).toBeLessThanOrEqual(2);
      expect(Math.abs(box.height - base.height)).toBeLessThanOrEqual(2);
      expect(Math.abs(box.top - base.top)).toBeLessThanOrEqual(2);
      expect(Math.abs(box.bottom - base.bottom)).toBeLessThanOrEqual(2);
      expect(Math.abs(box.shotWidth - base.shotWidth)).toBeLessThanOrEqual(2);
      expect(Math.abs(box.shotHeight - base.shotHeight)).toBeLessThanOrEqual(2);
      expect(Math.abs(box.footerBottom - base.footerBottom)).toBeLessThanOrEqual(2);
    }
  }

  // Technical Skills grid alignment (Batch 4.4.2): 3+2 on desktop, 2+2+1 on tablet, 1-col on mobile
  const skillsGrid = page.locator('#skills [data-testid="skills-grid"]');
  const skillBoxes = await skillsGrid.locator('> div').evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { width: r.width, height: r.height, top: r.top, bottom: r.bottom, left: r.left, right: r.right };
    }),
  );
  const skillsGridBox = await skillsGrid.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right, width: r.width };
  });
  expect(skillBoxes).toHaveLength(5);
  const vpWidth = page.viewportSize()?.width ?? 1280;
  if (vpWidth >= 1024) {
    // Row 1: first 3 cards equal width/height/top/bottom
    const r1 = skillBoxes.slice(0, 3);
    for (const b of r1) {
      expect(Math.abs(b.width - r1[0]!.width)).toBeLessThanOrEqual(2);
      expect(Math.abs(b.height - r1[0]!.height)).toBeLessThanOrEqual(2);
      expect(Math.abs(b.top - r1[0]!.top)).toBeLessThanOrEqual(2);
      expect(Math.abs(b.bottom - r1[0]!.bottom)).toBeLessThanOrEqual(2);
    }
    // Row 2: last 2 cards equal width/height/top/bottom and occupy full available row width
    const r2 = skillBoxes.slice(3, 5);
    expect(Math.abs(r2[1]!.width - r2[0]!.width)).toBeLessThanOrEqual(2);
    expect(Math.abs(r2[1]!.height - r2[0]!.height)).toBeLessThanOrEqual(2);
    expect(Math.abs(r2[1]!.top - r2[0]!.top)).toBeLessThanOrEqual(2);
    expect(Math.abs(r2[1]!.bottom - r2[0]!.bottom)).toBeLessThanOrEqual(2);
    expect(Math.abs(r2[0]!.left - skillsGridBox.left)).toBeLessThanOrEqual(2);
    expect(Math.abs(r2[1]!.right - skillsGridBox.right)).toBeLessThanOrEqual(2);
    expect(r2[0]!.width).toBeGreaterThan(r1[0]!.width);
  } else if (vpWidth >= 768) {
    // Tablet 2+2+1: row 1 (0,1), row 2 (2,3), row 3 (4 spans full width)
    for (const pair of [
      [skillBoxes[0]!, skillBoxes[1]!],
      [skillBoxes[2]!, skillBoxes[3]!],
    ]) {
      expect(Math.abs(pair[1]!.width - pair[0]!.width)).toBeLessThanOrEqual(2);
      expect(Math.abs(pair[1]!.height - pair[0]!.height)).toBeLessThanOrEqual(2);
      expect(Math.abs(pair[1]!.top - pair[0]!.top)).toBeLessThanOrEqual(2);
      expect(Math.abs(pair[1]!.bottom - pair[0]!.bottom)).toBeLessThanOrEqual(2);
    }
    expect(Math.abs(skillBoxes[4]!.width - skillsGridBox.width)).toBeLessThanOrEqual(2);
  } else {
    // Mobile: single-column full grid width
    for (const b of skillBoxes) {
      expect(Math.abs(b.width - skillsGridBox.width)).toBeLessThanOrEqual(2);
    }
  }

  // Resume View & Download actions
  const viewBtn = page.locator('#resume a', { hasText: 'View Resume (PDF)' });
  const downloadBtn = page.locator('#resume a', { hasText: 'Download Resume (PDF)' });
  await expect(viewBtn).toHaveAttribute('href', '/Tanmay_Bhatnagar_Resume.pdf');
  await expect(downloadBtn).toHaveAttribute('href', '/Tanmay_Bhatnagar_Resume.pdf');
  await expect(downloadBtn).toHaveAttribute('download', 'Tanmay_Bhatnagar_Resume.pdf');

  // Contact links
  await expect(page.locator('#contact a[href="mailto:tanmaybhatnagar760@gmail.com"]')).toBeVisible();
  await expect(page.locator('#contact a[rel="noopener noreferrer"]')).toHaveCount(2);

  // Verify self-hosted fonts decoded locally
  const loadedFonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts]
      .filter((f) => f.status === 'loaded')
      .map((f) => ({ family: f.family.replace(/['"]/g, ''), weight: String(f.weight) }));
  });
  expect(fontResponses.length).toBeGreaterThanOrEqual(3);
  for (const font of fontResponses) {
    expect(isAllowedLocalOrigin(font.url)).toBe(true);
    expect(font.status).toBe(200);
  }
  expect(loadedFonts.some((f) => f.family === 'Geist Sans' && f.weight === '400')).toBe(true);
  expect(loadedFonts.some((f) => f.family === 'Geist Sans' && f.weight === '600')).toBe(true);
  expect(loadedFonts.some((f) => f.family === 'IBM Plex Mono' && f.weight === '400')).toBe(true);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  );
  expect(overflow).toBe(true);

  // Capture local review screenshots on Desktop (1280x720), Mobile (390x844), and Tiny Mobile (320x568)
  await page.evaluate(() => window.scrollTo(0, 0));
  if (testInfo.project.name === 'Desktop Chromium') {
    await page.screenshot({ path: `${SCREENSHOT_DIR}/p4-4-desktop-home.png`, fullPage: true });
    await page.locator('#projects').screenshot({
      path: `${SCREENSHOT_DIR}/p4-4-1-home-projects.png`,
    });
    await page.locator('#skills').screenshot({
      path: `${SCREENSHOT_DIR}/p4-4-2-home-skills.png`,
    });
    await page.locator('#certifications').screenshot({
      path: `${SCREENSHOT_DIR}/p4-4-3-home-credentials.png`,
    });
    await page.locator('#experience').screenshot({
      path: `${SCREENSHOT_DIR}/p4-4-3-experience-section.png`,
    });
    await page.locator('#resume').locator('..').locator('..').screenshot({
      path: `${SCREENSHOT_DIR}/batch4-3-resume-contact-desktop.png`,
    });
  } else if (testInfo.project.name === 'Tablet Chromium') {
    await page.locator('#skills').screenshot({
      path: `${SCREENSHOT_DIR}/p4-4-2-tablet-skills.png`,
    });
  } else if (testInfo.project.name === 'Mobile Chromium') {
    await page.screenshot({ path: `${SCREENSHOT_DIR}/p4-4-mobile-home.png`, fullPage: true });
    await page.locator('#projects').screenshot({
      path: `${SCREENSHOT_DIR}/p4-4-1-mobile-projects.png`,
    });
    await page.locator('#skills').screenshot({
      path: `${SCREENSHOT_DIR}/p4-4-2-mobile-skills.png`,
    });
    await page.locator('#resume').locator('..').locator('..').screenshot({
      path: `${SCREENSHOT_DIR}/batch4-3-resume-contact-mobile.png`,
    });
  } else if (testInfo.project.name === 'Tiny Mobile Chromium') {
    await page.screenshot({ path: `${SCREENSHOT_DIR}/p4-4-320px-home.png`, fullPage: true });
  }

  // Skip-to-content + Mobile nav Escape focus restoration (before clicking lower-page links)
  await page.keyboard.press('Tab');
  await expect(page.locator('a.skip-link')).toBeFocused();

  const viewportWidth = page.viewportSize()?.width ?? 1280;
  if (viewportWidth < 1024) {
    const trigger = page.locator('#mobile-nav-trigger');
    const drawer = page.locator('#mobile-nav-drawer');
    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(drawer).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(trigger).toBeFocused();
  }

  // Test actual Resume Download event & SHA-256 on Desktop Chromium
  if (testInfo.project.name === 'Desktop Chromium') {
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      downloadBtn.click(),
    ]);
    expect(download.suggestedFilename()).toBe('Tanmay_Bhatnagar_Resume.pdf');
    const dlPath = await download.path();
    expect(dlPath).toBeTruthy();
    const dlBytes = fs.readFileSync(dlPath!);
    const dlSha = crypto.createHash('sha256').update(dlBytes).digest('hex');
    expect(dlBytes.length).toBe(142846);
    expect(dlSha).toBe(EXPECTED_RESUME_SHA256);
  }

  expect(unexpectedExternalRequests).toEqual([]);
  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('renders custom 404 page with noindex, recovery links, and zero overflow', async ({
  page,
}, testInfo) => {
  const SCREENSHOT_DIR = resolveScreenshotDir(testInfo);
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const res = await page.goto('/nonexistent-portfolio-route', { waitUntil: 'load' });
  expect(res?.status()).toBe(404);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  await expect(page.locator('main a[href="/"]')).toBeVisible();
  await expect(page.locator('main a[href="/#projects"]')).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  );
  expect(overflow).toBe(true);

  if (testInfo.project.name === 'Desktop Chromium') {
    await page.screenshot({ path: `${SCREENSHOT_DIR}/batch4-3-404-desktop.png`, fullPage: true });
  } else if (testInfo.project.name === 'Mobile Chromium') {
    await page.screenshot({ path: `${SCREENSHOT_DIR}/batch4-3-404-mobile.png`, fullPage: true });
  }
});

test('supports JavaScript-disabled homepage and 404 without overflow', async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    serviceWorkers: 'block',
  });
  const page = await context.newPage();
  try {
    const res = await page.goto('/', { waitUntil: 'load' });
    expect(res?.status()).toBe(200);
    await expect(page.locator('#certifications ul li')).toHaveCount(6);
    await expect(page.locator('#resume a[href="/Tanmay_Bhatnagar_Resume.pdf"]')).toHaveCount(2);
    await expect(page.locator('#contact a[href="mailto:tanmaybhatnagar760@gmail.com"]')).toBeVisible();
    await expect(page.getByTestId('terminal-output').getByText('ls projects/')).toBeVisible();

    const width = page.viewportSize()?.width ?? 1280;
    if (width < 1024) {
      await expect(page.locator('nav[aria-label="Fallback mobile navigation"]')).toBeVisible();
    }

    const overflowHome = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    );
    expect(overflowHome).toBe(true);

    const res404 = await page.goto('/404', { waitUntil: 'load' });
    expect(res404?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
    await expect(page.locator('main a[href="/"]')).toBeVisible();
  } finally {
    await context.close();
  }
});

test('enforces global prefers-reduced-motion CSS rules', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'load' });

  const reduced = await page.evaluate(() => {
    const htmlStyle = window.getComputedStyle(document.documentElement);
    const link = document.querySelector('footer a');
    const linkStyle = link ? window.getComputedStyle(link) : null;
    return {
      matches: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      scrollBehavior: htmlStyle.scrollBehavior,
      transitionDuration: linkStyle ? parseFloat(linkStyle.transitionDuration) : 0,
    };
  });

  expect(reduced.matches).toBe(true);
  expect(reduced.scrollBehavior).toBe('auto');
  expect(reduced.transitionDuration).toBeLessThanOrEqual(0.001);
});

test('interactive terminal executes allowlisted commands, autocomplete, history, clear, and safe navigation', async ({
  page,
}, testInfo) => {
  const SCREENSHOT_DIR = resolveScreenshotDir(testInfo);
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  await page.goto('/', { waitUntil: 'networkidle' });

  const terminal = page.getByTestId('interactive-terminal');
  const input = page.getByTestId('terminal-input');
  const output = page.getByTestId('terminal-output');

  await expect(terminal).toBeVisible();
  await expect(input).toBeVisible();
  await expect(output).toContainText('whoami');
  await expect(output).toContainText('ls projects/');

  // Help & shell-style virtual directory navigation
  await input.fill('help');
  await input.press('Enter');
  await expect(output).toContainText('Supported commands');

  await input.fill('cd projects');
  await input.press('Enter');
  await expect(output).toContainText('Directory: ~/projects');

  await input.fill('ls');
  await input.press('Enter');
  await expect(output).toContainText('Approved projects (4)');

  await input.fill('cat tracelens');
  await input.press('Enter');
  await expect(output).toContainText('TraceLens');

  if (testInfo.project.name === 'Desktop Chromium') {
    await terminal.screenshot({ path: `${SCREENSHOT_DIR}/p4-4-terminal-desktop.png` });
  }

  // XSS / invalid command rejected safely without executing
  await input.fill('<script>alert(1)</script>');
  await input.press('Enter');
  await expect(output).toContainText('Command not found');

  // History check excludes invalid command
  await input.fill('history');
  await input.press('Enter');
  await expect(output).toContainText('cat tracelens');
  await expect(output).not.toContainText('1  <script>');

  // Tab autocomplete & non-trap on empty input
  await input.fill('ski');
  await input.press('Tab');
  await expect(input).toHaveValue('skills');
  await input.fill('');
  await input.press('Tab');
  await expect(input).not.toBeFocused();

  // Ctrl+L clear
  await input.focus();
  await input.press('Control+l');
  await expect(output).toBeEmpty();

  // Safe internal navigation via `open about`
  await input.fill('open about');
  await input.press('Enter');
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible();
});

test('dedicated multi-page routes load cleanly with active nav and Experience certificate link', async ({
  page,
}, testInfo) => {
  const SCREENSHOT_DIR = resolveScreenshotDir(testInfo);
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const routes = ['/about', '/projects', '/skills', '/experience', '/credentials', '/contact'];
  for (const route of routes) {
    const res = await page.goto(route, { waitUntil: 'load' });
    expect(res?.status(), `Expected 200 on ${route}`).toBe(200);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    );
    expect(overflow, `Horizontal overflow on ${route}`).toBe(true);

    if (testInfo.project.name === 'Desktop Chromium') {
      await expect(page.locator(`header nav[aria-label="Primary navigation"] a[href="${route}"]`)).toHaveAttribute(
        'aria-current',
        'page',
      );
    }
  }

  if (testInfo.project.name === 'Desktop Chromium') {
    await page.goto('/about', { waitUntil: 'load' });
    await page.screenshot({ path: `${SCREENSHOT_DIR}/p4-4-about-page.png`, fullPage: true });
    await page.goto('/skills', { waitUntil: 'load' });
    const skillsPageBoxes = await page.locator('main [data-testid="skills-grid"] > div').evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { width: r.width, height: r.height, top: r.top, bottom: r.bottom };
      }),
    );
    expect(skillsPageBoxes).toHaveLength(5);
    for (const b of skillsPageBoxes.slice(0, 3)) {
      expect(Math.abs(b.width - skillsPageBoxes[0]!.width)).toBeLessThanOrEqual(2);
      expect(Math.abs(b.height - skillsPageBoxes[0]!.height)).toBeLessThanOrEqual(2);
      expect(Math.abs(b.top - skillsPageBoxes[0]!.top)).toBeLessThanOrEqual(2);
      expect(Math.abs(b.bottom - skillsPageBoxes[0]!.bottom)).toBeLessThanOrEqual(2);
    }
    expect(Math.abs(skillsPageBoxes[4]!.width - skillsPageBoxes[3]!.width)).toBeLessThanOrEqual(2);
    expect(Math.abs(skillsPageBoxes[4]!.height - skillsPageBoxes[3]!.height)).toBeLessThanOrEqual(2);
    expect(Math.abs(skillsPageBoxes[4]!.top - skillsPageBoxes[3]!.top)).toBeLessThanOrEqual(2);
    expect(Math.abs(skillsPageBoxes[4]!.bottom - skillsPageBoxes[3]!.bottom)).toBeLessThanOrEqual(2);
    await page.screenshot({ path: `${SCREENSHOT_DIR}/p4-4-2-skills-page.png`, fullPage: true });
    await page.goto('/projects', { waitUntil: 'load' });
    const projImgs = page.locator('main article figure img');
    await expect(projImgs).toHaveCount(4);
    for (let i = 0; i < 4; i += 1) {
      const img = projImgs.nth(i);
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(async () =>
          img.evaluate((el) => {
            const imageEl = el as HTMLImageElement;
            return imageEl.complete && imageEl.naturalWidth > 0;
          }),
        )
        .toBe(true);
    }
    const projCardBoxes = await page.locator('main .grid article').evaluateAll((els) =>
      els.map((el) => {
        const rect = el.getBoundingClientRect();
        return { width: rect.width, height: rect.height, top: rect.top, bottom: rect.bottom };
      }),
    );
    expect(projCardBoxes).toHaveLength(3);
    for (const box of projCardBoxes) {
      expect(Math.abs(box.width - projCardBoxes[0]!.width)).toBeLessThanOrEqual(2);
      expect(Math.abs(box.height - projCardBoxes[0]!.height)).toBeLessThanOrEqual(2);
      expect(Math.abs(box.top - projCardBoxes[0]!.top)).toBeLessThanOrEqual(2);
      expect(Math.abs(box.bottom - projCardBoxes[0]!.bottom)).toBeLessThanOrEqual(2);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${SCREENSHOT_DIR}/p4-4-1-projects-page.png`, fullPage: true });
  }

  await page.goto('/experience', { waitUntil: 'load' });
  await page.getByRole('link', { name: 'View Internship Certificate' }).click();
  await expect(page).toHaveURL(/\/credentials#servicenow-virtual-internship$/);
  await expect(page.locator('#servicenow-virtual-internship')).toBeVisible();
});

test('credentials gallery renders 6 approved previews, 5 Verify links, accessible dialog, no-JS fallback, and equal row alignment', async ({
  page,
  browser,
}, testInfo) => {
  const SCREENSHOT_DIR = resolveScreenshotDir(testInfo);
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  await page.goto('/credentials', { waitUntil: 'load' });

  const cards = page.locator('[data-testid="credentials-gallery-grid"] article');
  await expect(cards).toHaveCount(6);
  await expect(page.locator('[data-testid="credentials-gallery-grid"] a.btn-verify')).toHaveCount(5);
  await expect(page.locator('[data-testid="credentials-gallery-grid"] button[data-cert-open]')).toHaveCount(12);

  // Scroll & verify all 6 certificate preview images decode cleanly
  const certImgs = page.locator('[data-testid="credentials-gallery-grid"] article figure img');
  await expect(certImgs).toHaveCount(6);
  for (let i = 0; i < 6; i += 1) {
    const img = certImgs.nth(i);
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(async () =>
        img.evaluate((el) => {
          const imageEl = el as HTMLImageElement;
          return imageEl.complete && imageEl.naturalWidth > 0;
        }),
      )
      .toBe(true);
  }

  const vpWidth = page.viewportSize()?.width ?? 1280;
  if (vpWidth >= 1024) {
    // Verify 3x2 desktop row bounding-box alignment within 2px tolerance
    const boxes = await cards.evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        const imgBox = el.querySelector('figure button > div')?.getBoundingClientRect();
        const footerBox = el.lastElementChild?.getBoundingClientRect();
        return {
          width: r.width,
          height: r.height,
          top: r.top,
          bottom: r.bottom,
          imgW: imgBox?.width ?? 0,
          imgH: imgBox?.height ?? 0,
          footerBottom: footerBox?.bottom ?? 0,
        };
      }),
    );
    for (let row = 0; row < 2; row += 1) {
      const rowBoxes = boxes.slice(row * 3, row * 3 + 3);
      const base = rowBoxes[0]!;
      for (const b of rowBoxes) {
        expect(Math.abs(b.width - base.width)).toBeLessThanOrEqual(2);
        expect(Math.abs(b.height - base.height)).toBeLessThanOrEqual(2);
        expect(Math.abs(b.top - base.top)).toBeLessThanOrEqual(2);
        expect(Math.abs(b.bottom - base.bottom)).toBeLessThanOrEqual(2);
        expect(Math.abs(b.imgW - base.imgW)).toBeLessThanOrEqual(2);
        expect(Math.abs(b.imgH - base.imgH)).toBeLessThanOrEqual(2);
        expect(Math.abs(b.footerBottom - base.footerBottom)).toBeLessThanOrEqual(2);
      }
    }
  }

  await page.evaluate(() => window.scrollTo(0, 0));
  if (testInfo.project.name === 'Desktop Chromium') {
    await page.screenshot({ path: `${SCREENSHOT_DIR}/p4-4-3-credentials-desktop.png`, fullPage: true });
    await page.locator('#servicenow-virtual-internship').screenshot({
      path: `${SCREENSHOT_DIR}/p4-4-3-servicenow-card.png`,
    });
  } else if (testInfo.project.name === 'Tablet Chromium') {
    await page.screenshot({ path: `${SCREENSHOT_DIR}/p4-4-3-credentials-tablet.png`, fullPage: true });
  } else if (testInfo.project.name === 'Mobile Chromium') {
    await page.screenshot({ path: `${SCREENSHOT_DIR}/p4-4-3-credentials-mobile.png`, fullPage: true });
  }

  // Test native <dialog> certificate viewer + Escape close + focus restoration
  const firstTrigger = cards.first().locator('button.btn-secondary[data-cert-open]');
  await firstTrigger.click();
  const dialog = page.locator('#certificate-viewer-dialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('#certificate-dialog-close')).toBeFocused();
  const dialogImg = page.locator('#certificate-dialog-image');
  await expect
    .poll(async () =>
      dialogImg.evaluate((el) => {
        const imageEl = el as HTMLImageElement;
        return imageEl.complete && imageEl.naturalWidth > 0;
      }),
    )
    .toBe(true);

  if (testInfo.project.name === 'Desktop Chromium') {
    await page.screenshot({ path: `${SCREENSHOT_DIR}/p4-4-3-certificate-dialog.png` });
  }

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(firstTrigger).toBeFocused();

  // Verify no-JS fallback links on /credentials
  const noJsCtx = await browser.newContext({ javaScriptEnabled: false });
  try {
    const noJsPage = await noJsCtx.newPage();
    const res = await noJsPage.goto('/credentials', { waitUntil: 'load' });
    expect(res?.status()).toBe(200);
    await expect(noJsPage.locator('noscript a.btn-secondary')).toHaveCount(6);
  } finally {
    await noJsCtx.close();
  }
});
