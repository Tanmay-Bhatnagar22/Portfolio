import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type TestInfo } from '@playwright/test';

const ALLOWED_ORIGIN = 'http://127.0.0.1:4321';

function resolveReviewDir(testInfo: TestInfo): string {
  const customRoot = process.env.OWNER_REVIEW_DIR?.trim();
  if (customRoot) {
    const projectSlug = testInfo.project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return path.join(customRoot, 'case-studies-review', projectSlug);
  }
  return testInfo.outputPath('case-studies-review');
}

test.use({ serviceWorkers: 'block' });

function isPermittedBrowserRequest(rawUrl: string): boolean {
  if (rawUrl === 'about:blank' || rawUrl.startsWith('data:')) {
    return true;
  }
  try {
    const parsed = new URL(rawUrl);
    if (rawUrl.startsWith('blob:')) {
      return parsed.origin === ALLOWED_ORIGIN;
    }
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.origin === ALLOWED_ORIGIN
    );
  } catch {
    return false;
  }
}

const CASE_STUDIES = [
  {
    slug: 'tracelens',
    name: 'TraceLens',
    shotIds: [
      'tracelens-home-screen',
      'tracelens-risk-analyzer',
      'tracelens-metadata-extractor',
      'tracelens-metadata-editor',
      'tracelens-analytics-dashboard',
      'tracelens-cli-help',
      'tracelens-cli-analyze',
    ],
    hasPrev: false,
    hasNext: true,
    nextHref: '/projects/nexis',
  },
  {
    slug: 'nexis',
    name: 'Nexis',
    shotIds: [
      'nexis-integrity-violations',
      'nexis-baseline-creation',
      'nexis-watch-mode',
      'nexis-security-report',
    ],
    hasPrev: true,
    prevHref: '/projects/tracelens',
    hasNext: true,
    nextHref: '/projects/aesora',
  },
  {
    slug: 'aesora',
    name: 'Aesora',
    shotIds: [
      'aesora-encryption',
      'aesora-decryption',
      'aesora-authentication-failure',
    ],
    hasPrev: true,
    prevHref: '/projects/nexis',
    hasNext: true,
    nextHref: '/projects/explainable-autism-detection',
  },
  {
    slug: 'explainable-autism-detection',
    name: 'Explainable Autism Detection',
    shotIds: ['ead-facial-analysis', 'ead-behavioural-analysis', 'ead-research'],
    hasPrev: true,
    prevHref: '/projects/aesora',
    hasNext: false,
  },
] as const;

test('renders all 4 case studies with decoded screenshots, dialog enlargement, navigation, and zero overflow', async ({
  page,
}, testInfo) => {
  const REVIEW_DIR = resolveReviewDir(testInfo);
  fs.mkdirSync(REVIEW_DIR, { recursive: true });

  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const unexpectedExternalRequests: string[] = [];

  page.on('console', (message) => {
    if (message.type() === 'error') {
      consoleErrors.push(message.text());
    }
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.route('**/*', async (route) => {
    const requestUrl = route.request().url();
    if (isPermittedBrowserRequest(requestUrl)) {
      await route.continue();
      return;
    }
    unexpectedExternalRequests.push(requestUrl);
    await route.abort();
  });

  for (const study of CASE_STUDIES) {
    const url = `/projects/${study.slug}`;
    const response = await page.goto(url, { waitUntil: 'load' });
    expect(response?.status(), `Direct load ${url}`).toBe(200);

    // Reload / direct refresh check
    const reloadResp = await page.reload({ waitUntil: 'load' });
    expect(reloadResp?.status(), `Reload ${url}`).toBe(200);

    await expect(page).toHaveTitle(`${study.name} Case Study — Tanmay Bhatnagar`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(study.name);

    // Active Projects nav item on desktop
    if ((page.viewportSize()?.width ?? 1280) >= 1024) {
      await expect(
        page.locator('header nav[aria-label="Primary navigation"] a[href="/projects"]'),
      ).toHaveAttribute('aria-current', 'page');
    }

    // Verify all screenshots exist in exact order and decode cleanly
    const figures = page.locator('#screenshots figure[data-screenshot-id]');
    await expect(figures).toHaveCount(study.shotIds.length);
    for (let i = 0; i < study.shotIds.length; i += 1) {
      const fig = figures.nth(i);
      await expect(fig).toHaveAttribute('data-screenshot-id', study.shotIds[i]!);
      const img = fig.locator('img');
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

    // Wait for fonts before checking overflow or taking screenshots
    await page.evaluate(async () => {
      await document.fonts.ready;
    });

    const noOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    );
    expect(noOverflow, `Zero horizontal overflow on ${url}`).toBe(true);

    // Previous / Next navigation boundaries
    const nav = page.locator('nav[aria-label="Project case study navigation"]');
    await expect(nav.locator('a[href="/projects"]')).toBeVisible();
    if (study.hasPrev && 'prevHref' in study) {
      await expect(nav.locator(`a[href="${study.prevHref}"]`)).toBeVisible();
    } else {
      await expect(nav.locator('a', { hasText: 'Previous Project' })).toHaveCount(0);
    }
    if (study.hasNext && 'nextHref' in study) {
      await expect(nav.locator(`a[href="${study.nextHref}"]`)).toBeVisible();
    } else {
      await expect(nav.locator('a', { hasText: 'Next Project' })).toHaveCount(0);
    }

    // Visual review captures on Desktop Chromium (1280x720) & Mobile/Tiny Mobile
    await page.evaluate(() => window.scrollTo(0, 0));
    if (testInfo.project.name === 'Desktop Chromium') {
      await page.screenshot({
        path: `${REVIEW_DIR}/p5-desktop-${study.slug}.png`,
        fullPage: true,
      });

      if (study.slug === 'tracelens') {
        const guiHeading = page.locator('#screenshots h3', { hasText: 'Featured GUI Preview' });
        await guiHeading.locator('..').screenshot({
          path: `${REVIEW_DIR}/p5-desktop-tracelens-gui-gallery.png`,
        });
        const cliHeading = page.locator('#screenshots h3', { hasText: 'Featured CLI Preview' });
        await cliHeading.locator('..').screenshot({
          path: `${REVIEW_DIR}/p5-desktop-tracelens-cli-gallery.png`,
        });
        await nav.screenshot({
          path: `${REVIEW_DIR}/p5-desktop-case-study-nav.png`,
        });
      }
    } else if (
      testInfo.project.name === 'Mobile Chromium' &&
      study.slug === 'tracelens'
    ) {
      await page.screenshot({
        path: `${REVIEW_DIR}/p5-mobile-tracelens.png`,
        fullPage: true,
      });
    } else if (
      testInfo.project.name === 'Tiny Mobile Chromium' &&
      study.slug === 'aesora'
    ) {
      await page.screenshot({
        path: `${REVIEW_DIR}/p5-320px-aesora.png`,
        fullPage: true,
      });
    }
  }

  // Test ScreenshotDialog open, image decode, Escape close, and focus restoration on Desktop
  if (testInfo.project.name === 'Desktop Chromium') {
    await page.goto('/projects/tracelens', { waitUntil: 'load' });
    const firstTrigger = page.locator('#screenshots button[data-screenshot-open]').first();
    await firstTrigger.scrollIntoViewIfNeeded();
    await firstTrigger.click();

    const dialog = page.locator('#screenshot-viewer-dialog');
    await expect(dialog).toBeVisible();
    const closeBtn = page.locator('#screenshot-dialog-close');
    await expect(closeBtn).toBeFocused();

    const dialogImg = page.locator('#screenshot-dialog-image');
    await expect
      .poll(async () =>
        dialogImg.evaluate((el) => {
          const imageEl = el as HTMLImageElement;
          return imageEl.complete && imageEl.naturalWidth > 0;
        }),
      )
      .toBe(true);

    await page.screenshot({
      path: `${REVIEW_DIR}/p5-desktop-screenshot-dialog.png`,
    });

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(firstTrigger).toBeFocused();

    // Capture updated homepage Selected Projects & /projects index
    await page.goto('/', { waitUntil: 'load' });
    for (const img of await page.locator('#projects article figure img').all()) {
      await img.scrollIntoViewIfNeeded();
    }
    await page.locator('#projects').screenshot({
      path: `${REVIEW_DIR}/p5-desktop-home-selected-projects.png`,
    });

    await page.goto('/projects', { waitUntil: 'load' });
    for (const img of await page.locator('main article figure img').all()) {
      await img.scrollIntoViewIfNeeded();
    }
    await page.screenshot({
      path: `${REVIEW_DIR}/p5-desktop-projects-index.png`,
      fullPage: true,
    });
  }

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
  expect(unexpectedExternalRequests).toEqual([]);
});

test('supports terminal open <slug> navigation and invalid slug 404 recovery', async ({
  page,
}, testInfo) => {
  if (testInfo.project.name !== 'Desktop Chromium') {
    test.skip();
  }

  // Invalid project slug returns 404
  const notFoundResp = await page.goto('/projects/nonexistent-project-slug', {
    waitUntil: 'load',
  });
  expect(notFoundResp?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Page not found');

  // Terminal open tracelens navigates to /projects/tracelens
  await page.goto('/', { waitUntil: 'networkidle' });
  const termInput = page.getByTestId('terminal-input');
  await expect(termInput).toBeVisible();
  await termInput.fill('open tracelens');
  await termInput.press('Enter');
  await page.waitForURL('**/projects/tracelens');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('TraceLens');
});

test('supports case study screenshot fallback and conventional navigation with JavaScript disabled', async ({
  browser,
}, testInfo) => {
  if (testInfo.project.name !== 'Desktop Chromium') {
    test.skip();
  }

  const context = await browser.newContext({
    javaScriptEnabled: false,
    serviceWorkers: 'block',
  });
  const page = await context.newPage();

  await page.goto('/projects/nexis', { waitUntil: 'load' });
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Nexis');

  const noscriptLinks = page.locator('#screenshots noscript a[target="_blank"][rel="noopener noreferrer"]');
  await expect(noscriptLinks).toHaveCount(8);

  // Conventional navigation works without JS
  await page.locator('nav[aria-label="Project case study navigation"] a[href="/projects/aesora"]').click();
  await page.waitForURL('**/projects/aesora');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Aesora');

  await page.locator('nav[aria-label="Project case study navigation"] a[href="/projects"]').click();
  await page.waitForURL('**/projects');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Projects');

  await context.close();
});
