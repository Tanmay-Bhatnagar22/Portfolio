import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type TestInfo } from '@playwright/test';

function resolveReviewDir(testInfo: TestInfo): string {
  const customRoot = process.env.OWNER_REVIEW_DIR?.trim();
  if (customRoot) {
    const projectSlug = testInfo.project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return path.join(customRoot, 'batch-5-4-review', projectSlug);
  }
  return testInfo.outputPath('batch-5-4-review');
}

test.use({ serviceWorkers: 'block' });

test('verifies Batch 5.4 screenshot dialog overflow, panning, body scroll lock, and controls across viewports', async ({
  page,
}, testInfo) => {
  const REVIEW_DIR = resolveReviewDir(testInfo);
  fs.mkdirSync(REVIEW_DIR, { recursive: true });

  await page.goto('/projects/tracelens', { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });

  const shotTrigger = page.locator('#screenshots figure button.group[data-screenshot-open]').first();
  await shotTrigger.click();

  const dialog = page.locator('#screenshot-viewer-dialog');
  const viewport = page.locator('#screenshot-dialog-viewport');
  const img = page.locator('#screenshot-dialog-image');
  await expect(dialog).toBeVisible();
  await expect(page.locator('#screenshot-zoom-level')).toHaveText('100%');

  // Wait for dialog image to finish decoding
  await expect
    .poll(async () => img.evaluate((el) => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0))
    .toBe(true);

  // 100% zoom: no outer dialog scroll, no inner viewport overflow
  const fitMetrics = await page.evaluate(() => {
    const d = document.getElementById('screenshot-viewer-dialog');
    const vp = document.getElementById('screenshot-dialog-viewport');
    const closeBtn = document.getElementById('screenshot-dialog-close');
    const zoomIn = document.getElementById('screenshot-zoom-in');
    const title = document.getElementById('screenshot-dialog-title');
    if (!d || !vp || !closeBtn || !zoomIn || !title) return null;
    const closeRect = closeBtn.getBoundingClientRect();
    const zoomRect = zoomIn.getBoundingClientRect();
    const titleRect = title.getBoundingClientRect();
    return {
      bodyOverflow: document.body.style.overflow,
      dialogOverflow: getComputedStyle(d).overflow,
      dialogScrollDeltaY: d.scrollHeight - d.clientHeight,
      vpScrollDeltaY: vp.scrollHeight - vp.clientHeight,
      vpScrollDeltaX: vp.scrollWidth - vp.clientWidth,
      vpScrollbarWidth: getComputedStyle(vp).scrollbarWidth,
      htmlScrollbarWidth: getComputedStyle(document.documentElement).scrollbarWidth,
      pageOverflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      controlsReachable:
        closeRect.right <= window.innerWidth &&
        closeRect.bottom <= window.innerHeight &&
        zoomRect.bottom <= window.innerHeight &&
        titleRect.top >= 0,
    };
  });

  expect(fitMetrics).not.toBeNull();
  expect(fitMetrics?.bodyOverflow).toBe('hidden');
  expect(fitMetrics?.dialogOverflow).toBe('hidden');
  expect(fitMetrics?.dialogScrollDeltaY).toBeLessThanOrEqual(1);
  expect(fitMetrics?.vpScrollDeltaY).toBeLessThanOrEqual(2);
  expect(fitMetrics?.vpScrollDeltaX).toBeLessThanOrEqual(2);
  expect(fitMetrics?.vpScrollbarWidth).toBe('none');
  expect(fitMetrics?.htmlScrollbarWidth).not.toBe('none');
  expect(fitMetrics?.pageOverflowX).toBeLessThanOrEqual(1);
  expect(fitMetrics?.controlsReachable).toBe(true);

  if (testInfo.project.name === 'Desktop Chromium') {
    await page.screenshot({ path: `${REVIEW_DIR}/b5-4-dialog-100.png` });
  } else if (testInfo.project.name === 'Mobile Chromium') {
    await page.screenshot({ path: `${REVIEW_DIR}/b5-4-dialog-mobile.png` });
  }

  // Zoom to 150% and 200% and verify internal panning works
  await page.locator('#screenshot-zoom-in').click();
  await expect(page.locator('#screenshot-zoom-level')).toHaveText('150%');
  await page.locator('#screenshot-zoom-in').click();
  await expect(page.locator('#screenshot-zoom-level')).toHaveText('200%');

  const panMetrics = await viewport.evaluate((vp) => {
    const canPanX = vp.scrollWidth > vp.clientWidth;
    const canPanY = vp.scrollHeight > vp.clientHeight;
    vp.scrollLeft = 40;
    vp.scrollTop = 40;
    return {
      canPanX,
      canPanY,
      scrolledLeft: vp.scrollLeft,
      scrolledTop: vp.scrollTop,
    };
  });
  expect(panMetrics.canPanX).toBe(true);
  expect(panMetrics.scrolledLeft).toBeGreaterThan(0);
  if (panMetrics.canPanY) {
    expect(panMetrics.scrolledTop).toBeGreaterThan(0);
  }

  if (testInfo.project.name === 'Desktop Chromium') {
    await page.screenshot({ path: `${REVIEW_DIR}/b5-4-dialog-200.png` });
  }

  // Reset & Escape dismissal restores body scroll and focus
  await page.locator('#screenshot-zoom-reset').click();
  await expect(page.locator('#screenshot-zoom-level')).toHaveText('100%');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(shotTrigger).toBeFocused();
  const restoredOverflow = await page.evaluate(() => document.body.style.overflow);
  expect(restoredOverflow).toBe('');
});

test('verifies Contact eyebrow removal, 12px button radii, 6px terminal controls, and EAD preview decoding', async ({
  page,
}, testInfo) => {
  const REVIEW_DIR = resolveReviewDir(testInfo);
  fs.mkdirSync(REVIEW_DIR, { recursive: true });

  // 1. Contact page eyebrow removed
  await page.goto('/contact', { waitUntil: 'networkidle' });
  await expect(page.getByText('Direct Channels · Static Portfolio')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Contact & Resume' })).toBeVisible();
  if (testInfo.project.name === 'Desktop Chromium') {
    await page.screenshot({ path: `${REVIEW_DIR}/b5-4-contact.png` });
  }

  // 2. 12px shared button radii & 6px terminal quick-command buttons on homepage
  await page.goto('/', { waitUntil: 'networkidle' });
  const radiusChecks = await page.evaluate(() => {
    const primary = document.querySelector('a.btn-primary');
    const secondary = document.querySelector('a.btn-secondary');
    const external = document.querySelector('a.btn-external');
    const verify = document.querySelector('a.btn-verify');
    const navLink = document.querySelector('header nav a.btn-compact');
    const footerBtn = document.querySelector('footer a[href="#top"]');
    const quickCmd = Array.from(
      document.querySelectorAll('[data-testid="interactive-terminal"] button'),
    ).find((btn) => btn.textContent?.trim() === 'help');
    return {
      primary: primary ? getComputedStyle(primary).borderRadius : '',
      secondary: secondary ? getComputedStyle(secondary).borderRadius : '',
      external: external ? getComputedStyle(external).borderRadius : '',
      verify: verify ? getComputedStyle(verify).borderRadius : '',
      navLink: navLink ? getComputedStyle(navLink).borderRadius : '',
      footerBtn: footerBtn ? getComputedStyle(footerBtn).borderRadius : '',
      quickCmd: quickCmd ? getComputedStyle(quickCmd).borderRadius : '',
    };
  });
  expect(radiusChecks.primary).toBe('12px');
  expect(radiusChecks.secondary).toBe('12px');
  expect(radiusChecks.external).toBe('12px');
  expect(radiusChecks.verify).toBe('12px');
  expect(radiusChecks.footerBtn).toBe('12px');
  if (radiusChecks.navLink) {
    expect(radiusChecks.navLink).toBe('12px');
  }
  expect(radiusChecks.quickCmd).toBe('6px');

  if (testInfo.project.name === 'Desktop Chromium') {
    const heroSection = page.locator('main > section').first();
    await heroSection.scrollIntoViewIfNeeded();
    await heroSection.screenshot({ path: `${REVIEW_DIR}/b5-4-buttons.png` });
  }

  // Verify EAD preview decoded on homepage (scroll into view for lazy-loaded card)
  const homeEadImg = page
    .locator('#projects article', { hasText: 'Explainable Autism Detection' })
    .locator('figure img');
  await homeEadImg.scrollIntoViewIfNeeded();
  await expect
    .poll(async () =>
      homeEadImg.evaluate((el) => {
        const img = el as HTMLImageElement;
        return img.complete && img.naturalWidth > 0;
      }),
    )
    .toBe(true);

  // 3. Verify EAD preview decoded on /projects immediately on load (no scroll needed first)
  await page.goto('/projects', { waitUntil: 'networkidle' });
  const projectsEadImg = page.locator('#explainable-autism-detection figure img');
  await expect
    .poll(async () =>
      projectsEadImg.evaluate((el) => {
        const img = el as HTMLImageElement;
        return img.complete && img.naturalWidth > 0;
      }),
    )
    .toBe(true);

  if (testInfo.project.name === 'Desktop Chromium') {
    const eadCard = page.locator('#explainable-autism-detection');
    await eadCard.scrollIntoViewIfNeeded();
    await eadCard.screenshot({ path: `${REVIEW_DIR}/b5-4-projects-ead.png` });
  }
});

test('verifies ScreenshotDialog at 320px narrow mobile width', async ({ browser }, testInfo) => {
  if (testInfo.project.name !== 'Desktop Chromium') {
    test.skip();
  }
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 } });
  try {
    const page = await ctx.newPage();
    await page.goto('/projects/explainable-autism-detection', { waitUntil: 'load' });
    await page.locator('#screenshots figure button.group[data-screenshot-open]').first().click();
    const dialog = page.locator('#screenshot-viewer-dialog');
    await expect(dialog).toBeVisible();
    await expect
      .poll(async () =>
        page
          .locator('#screenshot-dialog-image')
          .evaluate((el) => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0),
      )
      .toBe(true);
    const metrics = await page.evaluate(() => {
      const d = document.getElementById('screenshot-viewer-dialog');
      const vp = document.getElementById('screenshot-dialog-viewport');
      const closeBtn = document.getElementById('screenshot-dialog-close');
      if (!d || !vp || !closeBtn) return null;
      return {
        dialogScrollDeltaY: d.scrollHeight - d.clientHeight,
        vpScrollDeltaY: vp.scrollHeight - vp.clientHeight,
        closeVisible: closeBtn.getBoundingClientRect().right <= window.innerWidth,
        pageOverflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    expect(metrics?.dialogScrollDeltaY).toBeLessThanOrEqual(1);
    expect(metrics?.vpScrollDeltaY).toBeLessThanOrEqual(2);
    expect(metrics?.closeVisible).toBe(true);
    expect(metrics?.pageOverflowX).toBeLessThanOrEqual(1);
  } finally {
    await ctx.close();
  }
});
