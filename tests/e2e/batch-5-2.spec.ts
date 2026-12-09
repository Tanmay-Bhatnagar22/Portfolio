import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type TestInfo } from '@playwright/test';

function resolveReviewDir(testInfo: TestInfo): string {
  const customRoot = process.env.OWNER_REVIEW_DIR?.trim();
  if (customRoot) {
    const projectSlug = testInfo.project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return path.join(customRoot, 'batch-5-2-review', projectSlug);
  }
  return testInfo.outputPath('batch-5-2-review');
}

test.use({ serviceWorkers: 'block' });

test('verifies Batch 5.2 UI, Back to top, About spacing, mobile project ordering, Verify color, clickable certificates, and scroll lock', async ({
  page,
}, testInfo) => {
  const REVIEW_DIR = resolveReviewDir(testInfo);
  fs.mkdirSync(REVIEW_DIR, { recursive: true });
  const vpWidth = page.viewportSize()?.width ?? 1280;

  // 1. Homepage checks: About spacing, Footer, Back to top, Mobile TraceLens ordering, Contact
  await page.goto('/', { waitUntil: 'load' });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });

  // Footer tagline removed
  const footerText = await page.locator('footer').innerText();
  expect(footerText).not.toContain('Midnight Terminal · Technical Editorial');

  // About spacing: subtitle -> Full About & Education button >= 16px gap
  const aboutGap = await page.evaluate(() => {
    const about = document.getElementById('about');
    const sub = about?.querySelector('p');
    const btn = about?.querySelector('a[href="/about"]');
    if (!sub || !btn) return 0;
    return btn.getBoundingClientRect().top - sub.getBoundingClientRect().bottom;
  });
  expect(aboutGap).toBeGreaterThanOrEqual(16);

  // Mobile project card ordering: TraceLens screenshot appears BEFORE description & action buttons on mobile
  if (vpWidth < 1024) {
    const orderOk = await page.evaluate(() => {
      const showcase = document.querySelector('#projects article');
      if (!showcase) return false;
      const fig = showcase.querySelector('figure');
      const desc = showcase.querySelector('p.text-\\[15px\\]');
      const actions = showcase.querySelector('a.btn-primary');
      if (!fig || !desc || !actions) return false;
      const figTop = fig.getBoundingClientRect().top;
      return figTop < desc.getBoundingClientRect().top && figTop < actions.getBoundingClientRect().top;
    });
    expect(orderOk).toBe(true);
  }

  // Back to top works on homepage
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(200);
  await page.locator('footer a[href="#top"]').click();
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBeLessThanOrEqual(5);

  // 2. Capture Desktop / Mobile About, Footer, Contact, Projects screenshots
  if (testInfo.project.name === 'Desktop Chromium') {
    await page.locator('#about').screenshot({ path: `${REVIEW_DIR}/b5-2-desktop-about.png` });
    await page.locator('footer').screenshot({ path: `${REVIEW_DIR}/b5-2-desktop-footer.png` });
    await page.locator('#contact').screenshot({ path: `${REVIEW_DIR}/b5-2-desktop-home-contact.png` });
  } else if (testInfo.project.name === 'Mobile Chromium') {
    await page.locator('#about').screenshot({ path: `${REVIEW_DIR}/b5-2-mobile-about.png` });
    const traceLens = page.locator('#projects article').first();
    await traceLens.scrollIntoViewIfNeeded();
    await traceLens.screenshot({ path: `${REVIEW_DIR}/b5-2-mobile-tracelens-card.png` });
    const nexisCard = page.locator('#projects .grid article').first();
    await nexisCard.scrollIntoViewIfNeeded();
    await nexisCard.screenshot({ path: `${REVIEW_DIR}/b5-2-mobile-secondary-card.png` });
    await page.locator('#mobile-nav-trigger').click();
    await expect(page.locator('#mobile-nav-drawer')).toBeVisible();
    await page.screenshot({ path: `${REVIEW_DIR}/b5-2-mobile-nav-open.png` });
    await page.keyboard.press('Escape');
  }

  // 3. Dedicated /projects & Case Study checks (no visible dimensions, Back to top works)
  if (testInfo.project.name === 'Desktop Chromium') {
    await page.goto('/projects', { waitUntil: 'load' });
    await page.screenshot({ path: `${REVIEW_DIR}/b5-2-desktop-projects.png`, fullPage: true });
  }

  await page.goto('/projects/nexis', { waitUntil: 'load' });
  const shotText = await page.locator('#screenshots').innerText();
  expect(shotText).not.toMatch(/\b1909\s*×\s*935\b/);
  expect(shotText).not.toMatch(/\b1033\s*×\s*295\b/);

  // Back to top on case study route
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.locator('footer a[href="#top"]').click();
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBeLessThanOrEqual(5);

  if (testInfo.project.name === 'Desktop Chromium') {
    await page.locator('#screenshots').screenshot({ path: `${REVIEW_DIR}/b5-2-desktop-case-study-gallery.png` });
    const firstShotTrigger = page.locator('#screenshots button[data-screenshot-open]').first();
    await firstShotTrigger.click();
    await expect(page.locator('#screenshot-viewer-dialog')).toBeVisible();
    await expect(page.evaluate(() => document.body.style.overflow)).resolves.toBe('hidden');
    await page.screenshot({ path: `${REVIEW_DIR}/b5-2-desktop-screenshot-dialog.png` });
    await page.keyboard.press('Escape');
    await expect(page.locator('#screenshot-viewer-dialog')).toBeHidden();
    await expect(page.evaluate(() => document.body.style.overflow)).resolves.toBe('');
    await expect(firstShotTrigger).toBeFocused();
  }

  // 4. About page without Engineering Philosophy
  await page.goto('/about', { waitUntil: 'load' });
  const aboutPageText = await page.locator('main').innerText();
  expect(aboutPageText).not.toContain('Engineering Philosophy');
  expect(aboutPageText).not.toContain('Every tool and prototype is documented with explicit assumptions');
  if (testInfo.project.name === 'Desktop Chromium') {
    await page.screenshot({ path: `${REVIEW_DIR}/b5-2-desktop-about-page.png`, fullPage: true });
  }

  // 5. Credentials page: 6 cards, Verify blue color, clickable certificate image + double-click + scroll lock
  await page.goto('/credentials', { waitUntil: 'load' });
  await expect(page.locator('[data-testid="credentials-gallery-grid"] article')).toHaveCount(6);
  const verifySpan = page.locator('main p span.text-interactive', { hasText: 'Verify' });
  await expect(verifySpan).toHaveCount(1);
  const verifyColor = await verifySpan.evaluate((el) => getComputedStyle(el).color);
  expect(verifyColor).toBe('rgb(122, 162, 247)'); // #7AA2F7

  const certImgButton = page.locator('[data-testid="credentials-gallery-grid"] article figure button[data-cert-open]').first();
  await expect(certImgButton).toHaveCSS('cursor', 'pointer'.length ? 'zoom-in' : 'zoom-in');
  await certImgButton.dblclick();
  const certDialog = page.locator('#certificate-viewer-dialog');
  await expect(certDialog).toBeVisible();
  await expect(page.evaluate(() => document.body.style.overflow)).resolves.toBe('hidden');
  if (testInfo.project.name === 'Desktop Chromium') {
    await page.screenshot({ path: `${REVIEW_DIR}/b5-2-desktop-cert-dialog-from-img.png` });
  }
  await page.keyboard.press('Escape');
  await expect(certDialog).toBeHidden();
  await expect(page.evaluate(() => document.body.style.overflow)).resolves.toBe('');
  await expect(certImgButton).toBeFocused();

  if (testInfo.project.name === 'Desktop Chromium') {
    await page.screenshot({ path: `${REVIEW_DIR}/b5-2-desktop-credentials-3x2.png`, fullPage: true });
    const viewCertBtn = page.locator('[data-testid="credentials-gallery-grid"] article button.btn-secondary[data-cert-open]').first();
    await viewCertBtn.click();
    await expect(certDialog).toBeVisible();
    await page.screenshot({ path: `${REVIEW_DIR}/b5-2-desktop-cert-dialog-from-btn.png` });
    await page.locator('#certificate-dialog-close').click();
    await expect(certDialog).toBeHidden();
  } else if (testInfo.project.name === 'Tablet Chromium') {
    await page.screenshot({ path: `${REVIEW_DIR}/b5-2-tablet-credentials-2x3.png`, fullPage: true });
  } else if (testInfo.project.name === 'Mobile Chromium') {
    await page.screenshot({ path: `${REVIEW_DIR}/b5-2-mobile-credentials-1x6.png`, fullPage: true });
  }

  // 6. Contact & Resume page screenshots
  await page.goto('/contact', { waitUntil: 'load' });
  if (testInfo.project.name === 'Desktop Chromium') {
    await page.screenshot({ path: `${REVIEW_DIR}/b5-2-desktop-contact-page.png`, fullPage: true });
  } else if (testInfo.project.name === 'Mobile Chromium') {
    await page.screenshot({ path: `${REVIEW_DIR}/b5-2-mobile-contact-page.png`, fullPage: true });
  }
});

test('verifies Copy Email success, reset, permission-denied, and unavailable-API handling', async ({
  page,
}, testInfo) => {
  if (testInfo.project.name !== 'Desktop Chromium') {
    test.skip();
  }
  const REVIEW_DIR = resolveReviewDir(testInfo);
  fs.mkdirSync(REVIEW_DIR, { recursive: true });

  // Normal success & reset
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          (window as unknown as { __copiedText?: string }).__copiedText = text;
        },
      },
    });
  });

  await page.goto('/contact', { waitUntil: 'load' });
  const copyBtn = page.locator('button[data-copy-email]');
  await copyBtn.click();
  await expect(copyBtn).toContainText('Copied');
  await expect(copyBtn.locator('[data-copy-icon]')).toBeHidden();
  await expect(copyBtn.locator('[data-check-icon]')).toBeVisible();
  await expect(page.locator('[data-copy-status]')).toContainText('Copied email address');
  const copied = await page.evaluate(() => (window as unknown as { __copiedText?: string }).__copiedText);
  expect(copied).toBe('tanmaybhatnagar760@gmail.com');

  await page.screenshot({ path: `${REVIEW_DIR}/b5-2-desktop-copy-email-copied.png` });

  // Resets after ~1.8s
  await expect(copyBtn).toContainText('Copy', { timeout: 3500 });
  await expect(copyBtn.locator('[data-copy-icon]')).toBeVisible();
  await expect(copyBtn.locator('[data-check-icon]')).toBeHidden();

  // Permission denied fallback
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async () => {
          throw new DOMException('Denied', 'NotAllowedError');
        },
      },
    });
  });
  await page.reload({ waitUntil: 'load' });
  await page.locator('button[data-copy-email]').click();
  await expect(page.locator('[data-copy-error]')).toBeVisible();
  await expect(page.locator('button[data-copy-email]')).toContainText('Copy');

  // Unavailable API fallback
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    });
  });
  await page.reload({ waitUntil: 'load' });
  await page.locator('button[data-copy-email]').click();
  await expect(page.locator('[data-copy-error]')).toContainText('Clipboard unavailable');
  await expect(page.locator('button[data-copy-email]')).toContainText('Copy');
});

test('verifies About spacing at 375px viewport width', async ({ browser }, testInfo) => {
  if (testInfo.project.name !== 'Desktop Chromium') {
    test.skip();
  }
  const REVIEW_DIR = resolveReviewDir(testInfo);
  fs.mkdirSync(REVIEW_DIR, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
  try {
    const page = await ctx.newPage();
    await page.goto('/', { waitUntil: 'load' });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    );
    expect(overflow).toBe(true);
    const aboutGap = await page.evaluate(() => {
      const about = document.getElementById('about');
      const sub = about?.querySelector('p');
      const btn = about?.querySelector('a[href="/about"]');
      if (!sub || !btn) return 0;
      return btn.getBoundingClientRect().top - sub.getBoundingClientRect().bottom;
    });
    expect(aboutGap).toBeGreaterThanOrEqual(16);
  } finally {
    await ctx.close();
  }
});
