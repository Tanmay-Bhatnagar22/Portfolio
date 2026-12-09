import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type TestInfo } from '@playwright/test';

const ALLOWED_ORIGIN = 'http://127.0.0.1:4321';

function resolveReviewDir(testInfo: TestInfo): string {
  const customRoot = process.env.OWNER_REVIEW_DIR?.trim();
  if (customRoot) {
    const projectSlug = testInfo.project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return path.join(customRoot, 'batch-5-6-review', projectSlug);
  }
  return testInfo.outputPath('batch-5-6-review');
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

test('TraceLens Metadata Privacy Lab interactive flow, keyboard accessibility, security, and visual review', async ({
  page,
}, testInfo) => {
  const REVIEW_DIR = resolveReviewDir(testInfo);
  fs.mkdirSync(REVIEW_DIR, { recursive: true });

  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const unexpectedRequests: string[] = [];
  const interactionUrls: string[] = [];
  let trackInteractions = false;

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await page.route('**/*', async (route) => {
    const url = route.request().url();
    if (trackInteractions) {
      interactionUrls.push(url);
    }
    if (isPermittedBrowserRequest(url)) {
      await route.continue();
    } else {
      unexpectedRequests.push(url);
      await route.abort();
    }
  });

  const vpWidth = page.viewportSize()?.width ?? 1280;
  const isDesktop = vpWidth === 1280;
  const isMobile = vpWidth === 390;

  // Verify lab is absent on unrelated routes (when tested on desktop)
  if (isDesktop) {
    for (const routePath of [
      '/',
      '/about',
      '/projects',
      '/skills',
      '/experience',
      '/credentials',
      '/contact',
      '/projects/nexis',
      '/projects/aesora',
      '/projects/explainable-autism-detection',
    ]) {
      await page.goto(routePath, { waitUntil: 'load' });
      await expect(page.locator('#metadata-privacy-lab')).toHaveCount(0);
      await expect(page.locator('[data-lab-root]')).toHaveCount(0);
    }
  }

  await page.goto('/projects/tracelens', { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  const labSection = page.locator('#metadata-privacy-lab');
  const labRoot = page.locator('[data-lab-root]');
  await expect(labSection).toBeVisible();
  await expect(labRoot.locator('input[type="file"]')).toHaveCount(0);

  // Zero horizontal overflow
  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasOverflow, `Horizontal overflow at ${vpWidth}px`).toBe(false);

  // Verify initial Image state (6 / 4 / 0)
  await expect(labRoot.locator('[data-lab-radio="image"]')).toBeChecked();
  await expect(labRoot.locator('[data-lab-filename]')).toHaveText('sample-photo.jpg (JPEG)');
  await expect(labRoot.locator('[data-lab-count-total]')).toHaveText('6');
  await expect(labRoot.locator('[data-lab-count-remaining]')).toHaveText('4');
  await expect(labRoot.locator('[data-lab-count-removed]')).toHaveText('0');

  if (isDesktop) {
    await labSection.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(REVIEW_DIR, '01-tracelens-lab-placement.png') });
    await labRoot.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(REVIEW_DIR, '02-image-initial.png') });
  }
  if (isMobile) {
    await labRoot.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(REVIEW_DIR, '13-mobile-lab-initial.png') });
  }

  // Track network & storage during interactions
  const storageBefore = await page.evaluate(() => ({
    local: localStorage.length,
    session: sessionStorage.length,
  }));
  trackInteractions = true;

  // Expand first field explanation via keyboard
  const firstDetails = labRoot.locator('[data-lab-panel="image"] details.lab-field-details').first();
  await firstDetails.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(firstDetails).toHaveAttribute('open', '');

  if (isDesktop) {
    await page.screenshot({ path: path.join(REVIEW_DIR, '03-image-expanded-explanation.png') });
  }
  if (isMobile) {
    await firstDetails.scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(REVIEW_DIR, '14-mobile-expanded-explanation.png') });
  }

  // Simulate sanitization via keyboard & verify focus handoff to Reset button
  const sanitizeBtn = labRoot.locator('[data-lab-sanitize]');
  const resetBtn = labRoot.locator('[data-lab-reset]');
  await sanitizeBtn.focus();
  await page.keyboard.press('Enter');

  await expect(sanitizeBtn).toBeDisabled();
  await expect(resetBtn).toBeEnabled();
  await expect(resetBtn).toBeFocused();
  await expect(labRoot.locator('[data-lab-count-total]')).toHaveText('6');
  await expect(labRoot.locator('[data-lab-count-remaining]')).toHaveText('0');
  await expect(labRoot.locator('[data-lab-count-removed]')).toHaveText('4');
  await expect(labRoot.locator('[data-lab-completion]')).toBeVisible();
  await expect(
    labRoot.locator('[data-lab-panel="image"] [data-lab-field-row="img-camera-model"] [data-lab-value]'),
  ).toHaveText('Removed');
  await expect(
    labRoot.locator('[data-lab-panel="image"] [data-lab-field-row="img-resolution"] [data-lab-value]'),
  ).toHaveText('1920 × 1080');

  if (isDesktop) {
    await page.screenshot({ path: path.join(REVIEW_DIR, '04-image-sanitized.png') });
  }
  if (isMobile) {
    await labRoot.locator('[data-lab-completion]').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(REVIEW_DIR, '15-mobile-completed.png') });
  }

  // Reset via keyboard & verify focus handoff back to Simulate sanitization
  await page.keyboard.press('Enter');
  await expect(resetBtn).toBeDisabled();
  await expect(sanitizeBtn).toBeEnabled();
  await expect(sanitizeBtn).toBeFocused();
  await expect(labRoot.locator('[data-lab-count-remaining]')).toHaveText('4');
  await expect(labRoot.locator('[data-lab-count-removed]')).toHaveText('0');
  await expect(labRoot.locator('[data-lab-completion]')).toBeHidden();
  await expect(
    labRoot.locator('[data-lab-panel="image"] [data-lab-field-row="img-camera-model"] [data-lab-value]'),
  ).toHaveText('Example Camera X1');

  if (isDesktop) {
    await page.screenshot({ path: path.join(REVIEW_DIR, '09-reset-state.png') });
  }

  // Document sample
  await labRoot.locator('label.lab-sample-option', { hasText: 'Document' }).click();
  await expect(labRoot.locator('[data-lab-filename]')).toHaveText('sample-report.docx (DOCX)');
  await expect(labRoot.locator('[data-lab-count-total]')).toHaveText('5');
  await expect(labRoot.locator('[data-lab-count-remaining]')).toHaveText('4');
  await expect(labRoot.locator('[data-lab-count-removed]')).toHaveText('0');
  if (isDesktop) {
    await page.screenshot({ path: path.join(REVIEW_DIR, '05-document-initial.png') });
  }
  await sanitizeBtn.click();
  await expect(labRoot.locator('[data-lab-count-removed]')).toHaveText('4');
  if (isDesktop) {
    await page.screenshot({ path: path.join(REVIEW_DIR, '06-document-sanitized.png') });
  }

  // Audio sample (switching resets sanitized state)
  await labRoot.locator('label.lab-sample-option', { hasText: 'Audio' }).click();
  await expect(labRoot.locator('[data-lab-filename]')).toHaveText('sample-recording.mp3 (MP3)');
  await expect(labRoot.locator('[data-lab-count-total]')).toHaveText('4');
  await expect(labRoot.locator('[data-lab-count-remaining]')).toHaveText('2');
  await expect(labRoot.locator('[data-lab-count-removed]')).toHaveText('0');
  await expect(labRoot.locator('[data-lab-completion]')).toBeHidden();
  if (isDesktop) {
    await page.screenshot({ path: path.join(REVIEW_DIR, '07-audio-initial.png') });
  }
  await sanitizeBtn.click();
  await expect(labRoot.locator('[data-lab-count-removed]')).toHaveText('2');
  if (isDesktop) {
    await page.screenshot({ path: path.join(REVIEW_DIR, '08-audio-sanitized.png') });
  }

  trackInteractions = false;
  const nonImageInteractionRequests = interactionUrls.filter(
    (u) => !/\/_astro\/.*\.(avif|webp|png)(\?|$)/i.test(u),
  );
  expect(nonImageInteractionRequests).toEqual([]);

  const storageAfter = await page.evaluate(() => ({
    local: localStorage.length,
    session: sessionStorage.length,
  }));
  expect(storageAfter).toEqual(storageBefore);

  // Desktop & Mobile quick navigation checks including Metadata Privacy Lab
  if (isDesktop) {
    await page.locator('aside').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(REVIEW_DIR, '10-desktop-nav-with-lab.png') });
    const navLabLink = page.locator(
      '[data-desktop-section-nav] a[href="#metadata-privacy-lab"]',
    );
    await navLabLink.click();
    await expect(navLabLink).toHaveAttribute('aria-current', 'location');
    await page.screenshot({ path: path.join(REVIEW_DIR, '11-desktop-active-lab-nav.png') });
    await page.screenshot({
      path: path.join(REVIEW_DIR, '17-desktop-complete-tracelens.png'),
      fullPage: true,
    });
  }

  if (isMobile) {
    const mobileNav = page.locator('[data-mobile-section-nav]');
    await mobileNav.scrollIntoViewIfNeeded();
    await mobileNav.locator('summary').click();
    await expect(mobileNav.locator('a[href="#metadata-privacy-lab"]')).toBeVisible();
    await page.screenshot({ path: path.join(REVIEW_DIR, '12-mobile-nav-with-lab.png') });
    await page.screenshot({
      path: path.join(REVIEW_DIR, '18-mobile-complete-tracelens.png'),
      fullPage: true,
    });
  }

  expect(consoleErrors, `Console errors in ${testInfo.project.name}`).toEqual([]);
  expect(pageErrors, `Page errors in ${testInfo.project.name}`).toEqual([]);
  expect(unexpectedRequests, `Unexpected requests in ${testInfo.project.name}`).toEqual([]);
});

test('focused 375px and 430px responsive lab checks, refresh reset, and reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });

  for (const width of [375, 430]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/projects/tracelens#metadata-privacy-lab', { waitUntil: 'load' });
    await expect(page.locator('#lab-heading')).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow, `Overflow at ${width}px`).toBe(false);
  }

  // Refresh restores default Image sample
  await page.locator('label.lab-sample-option', { hasText: 'Audio' }).click();
  await page.locator('[data-lab-sanitize]').click();
  await page.reload({ waitUntil: 'load' });
  await expect(page.locator('[data-lab-radio="image"]')).toBeChecked();
  await expect(page.locator('[data-lab-count-removed]')).toHaveText('0');
});

test.describe('no-JavaScript Metadata Privacy Lab fallback', () => {
  test.use({ javaScriptEnabled: false });

  test('displays static educational fallback without misleading controls', async ({
    page,
  }, testInfo) => {
    const REVIEW_DIR = resolveReviewDir(testInfo);
    fs.mkdirSync(REVIEW_DIR, { recursive: true });
    await page.goto('/projects/tracelens', { waitUntil: 'load' });

    await expect(page.locator('#lab-heading')).toBeVisible();
    await expect(page.locator('.js-lab-interactive')).toBeHidden();
    const fallback = page.locator('[data-lab-noscript-fallback]');
    await expect(fallback).toBeVisible();
    await expect(fallback).toContainText('sample-photo.jpg');
    await expect(fallback).toContainText('sample-report.docx');
    await expect(fallback).toContainText('sample-recording.mp3');

    if ((page.viewportSize()?.width ?? 1280) === 1280) {
      await fallback.scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(REVIEW_DIR, '16-no-js-fallback.png') });
    }
  });
});
