import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type TestInfo } from '@playwright/test';

function resolveReviewDir(testInfo: TestInfo): string {
  const customRoot = process.env.OWNER_REVIEW_DIR?.trim();
  if (customRoot) {
    const projectSlug = testInfo.project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return path.join(customRoot, 'batch-5-3-review', projectSlug);
  }
  return testInfo.outputPath('batch-5-3-review');
}

test.use({ serviceWorkers: 'block' });

test('verifies Batch 5.3 Experience spacing, centered terminal title, stable terminal height, button radius, simplified footer, and secondary card alignment', async ({
  page,
}, testInfo) => {
  const REVIEW_DIR = resolveReviewDir(testInfo);
  fs.mkdirSync(REVIEW_DIR, { recursive: true });
  const vpWidth = page.viewportSize()?.width ?? 1280;

  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });

  // 1. Experience spacing
  const expSpacing = await page.evaluate(() => {
    const exp = document.getElementById('experience');
    const heading = document.getElementById('experience-heading');
    const fullBtn = exp?.querySelector('a[href="/experience"]');
    const lastBullet = exp?.querySelector('article ul li:last-child');
    const certBtn = exp?.querySelector('a[href="/credentials#servicenow-virtual-internship"]');
    if (!heading || !fullBtn || !lastBullet || !certBtn) return { headGap: 0, certGap: 0 };
    return {
      headGap: fullBtn.getBoundingClientRect().top - heading.getBoundingClientRect().bottom,
      certGap: certBtn.getBoundingClientRect().top - lastBullet.getBoundingClientRect().bottom,
    };
  });
  expect(expSpacing.headGap).toBeGreaterThanOrEqual(18);
  expect(expSpacing.certGap).toBeGreaterThanOrEqual(20);

  // 2. Global button corner radius (12px in Batch 5.4)
  const radii = await page.evaluate(() => {
    const p = document.querySelector('a.btn-primary');
    const s = document.querySelector('a.btn-secondary');
    const e = document.querySelector('a.btn-external');
    return {
      primary: p ? getComputedStyle(p).borderRadius : '',
      secondary: s ? getComputedStyle(s).borderRadius : '',
      external: e ? getComputedStyle(e).borderRadius : '',
    };
  });
  expect(radii.primary).toBe('12px');
  expect(radii.secondary).toBe('12px');
  expect(radii.external).toBe('12px');

  // 3. Centered terminal title
  const titleCenterDiff = await page.evaluate(() => {
    const term = document.querySelector('[data-testid="interactive-terminal"]');
    const title = term?.querySelector('span.truncate');
    if (!term || !title) return 999;
    const tRect = term.getBoundingClientRect();
    const sRect = title.getBoundingClientRect();
    const termCenter = tRect.left + tRect.width / 2;
    const titleCenter = sRect.left + sRect.width / 2;
    return Math.abs(termCenter - titleCenter);
  });
  expect(titleCenterDiff).toBeLessThanOrEqual(3);

  // 4. Stable terminal height before/after clear, short command, and long command + internal scroll
  const term = page.getByTestId('interactive-terminal');
  const input = page.getByTestId('terminal-input');
  const output = page.getByTestId('terminal-output');

  const initialHeight = (await term.boundingBox())?.height ?? 0;
  expect(initialHeight).toBeGreaterThan(300);

  if (testInfo.project.name === 'Desktop Chromium') {
    await term.screenshot({ path: `${REVIEW_DIR}/b5-3-desktop-terminal-before-clear.png` });
  }

  await input.fill('clear');
  await input.press('Enter');
  const afterClearHeight = (await term.boundingBox())?.height ?? 0;
  expect(Math.abs(afterClearHeight - initialHeight)).toBeLessThanOrEqual(2);

  if (testInfo.project.name === 'Desktop Chromium') {
    await term.screenshot({ path: `${REVIEW_DIR}/b5-3-desktop-terminal-after-clear.png` });
  }

  await input.fill('whoami');
  await input.press('Enter');
  const afterShortHeight = (await term.boundingBox())?.height ?? 0;
  expect(Math.abs(afterShortHeight - initialHeight)).toBeLessThanOrEqual(2);

  await input.fill('help');
  await input.press('Enter');
  const afterLongHeight = (await term.boundingBox())?.height ?? 0;
  expect(Math.abs(afterLongHeight - initialHeight)).toBeLessThanOrEqual(2);

  const isScrollable = await output.evaluate((el) => el.scrollHeight > el.clientHeight);
  expect(isScrollable).toBe(true);

  if (testInfo.project.name === 'Desktop Chromium') {
    await term.screenshot({ path: `${REVIEW_DIR}/b5-3-desktop-terminal-long-scroll.png` });
  }

  // 5. TraceLens all-releases URL & secondary card screenshot top alignment
  await expect(
    page.locator('#projects a[href="https://github.com/Tanmay-Bhatnagar22/TraceLens/releases"]'),
  ).toBeVisible();

  if (vpWidth >= 1024) {
    const shotTops = await page.locator('#projects .grid article figure > div').evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().top),
    );
    expect(shotTops).toHaveLength(3);
    expect(Math.abs(shotTops[1]! - shotTops[0]!)).toBeLessThanOrEqual(2);
    expect(Math.abs(shotTops[2]! - shotTops[0]!)).toBeLessThanOrEqual(2);
  }

  // 6. Simplified footer (no duplicate nav links)
  const footerLinks = await page.locator('footer a').count();
  expect(footerLinks).toBe(1); // Only Back to top
  await expect(page.locator('footer a[href="#top"]')).toBeVisible();

  if (testInfo.project.name === 'Desktop Chromium') {
    await page.locator('#experience').screenshot({ path: `${REVIEW_DIR}/b5-3-desktop-experience.png` });
    await page.locator('#projects > .grid').screenshot({ path: `${REVIEW_DIR}/b5-3-desktop-secondary-cards.png` });
    await page.locator('footer').screenshot({ path: `${REVIEW_DIR}/b5-3-desktop-footer.png` });
  } else if (testInfo.project.name === 'Mobile Chromium') {
    await page.locator('#experience').screenshot({ path: `${REVIEW_DIR}/b5-3-mobile-experience.png` });
    await term.screenshot({ path: `${REVIEW_DIR}/b5-3-mobile-terminal.png` });
    await page.locator('footer').screenshot({ path: `${REVIEW_DIR}/b5-3-mobile-footer.png` });
  }
});

test('verifies About Selected Work, clickable & zoomable case study screenshots, repository note, and neutral disclosures', async ({
  page,
}, testInfo) => {
  if (testInfo.project.name !== 'Desktop Chromium') {
    test.skip();
  }

  const REVIEW_DIR = resolveReviewDir(testInfo);
  fs.mkdirSync(REVIEW_DIR, { recursive: true });

  // About Selected Work
  await page.goto('/about', { waitUntil: 'load' });
  await expect(page.getByRole('heading', { level: 2, name: 'Selected Work' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'What I Build' })).toHaveCount(0);
  const workLinks = page.locator('main ul li a[href^="/projects/"]');
  await expect(workLinks).toHaveCount(4);
  await page.screenshot({ path: `${REVIEW_DIR}/b5-3-desktop-about-selected-work.png`, fullPage: true });

  // TraceLens case study: full-width gallery, clickable image, zoom in/out/reset, double-click zoom, repository note
  await page.goto('/projects/tracelens', { waitUntil: 'load' });
  await expect(
    page.locator('a[href="https://github.com/Tanmay-Bhatnagar22/TraceLens/releases"]'),
  ).toHaveCount(2);

  // Full-width gallery spans wider than 68ch prose
  const galleryWidth = await page.locator('#screenshots').evaluate((el) => el.getBoundingClientRect().width);
  const proseWidth = await page.locator('#overview p').first().evaluate((el) => el.getBoundingClientRect().width);
  expect(galleryWidth).toBeGreaterThan(proseWidth);

  await page.locator('#screenshots').screenshot({ path: `${REVIEW_DIR}/b5-3-desktop-fullwidth-gallery.png` });
  await page.locator('#explore').screenshot({ path: `${REVIEW_DIR}/b5-3-desktop-repo-note.png` });

  // Click screenshot image button (not View Full Size text button) & double-click thumbnail race check
  const shotImgBtn = page.locator('#screenshots figure button.group[data-screenshot-open]').first();
  await shotImgBtn.dblclick();
  const dialog = page.locator('#screenshot-viewer-dialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('#screenshot-zoom-level')).toHaveText('100%');
  await page.screenshot({ path: `${REVIEW_DIR}/b5-3-desktop-shot-dialog-open.png` });

  // Zoom via button
  await page.locator('#screenshot-zoom-in').click();
  await expect(page.locator('#screenshot-zoom-level')).toHaveText('150%');
  await page.screenshot({ path: `${REVIEW_DIR}/b5-3-desktop-shot-dialog-zoomed.png` });

  // Reset zoom via Reset button
  await page.locator('#screenshot-zoom-reset').click();
  await expect(page.locator('#screenshot-zoom-level')).toHaveText('100%');

  // Double-click image inside dialog toggles zoom
  await page.locator('#screenshot-dialog-image').dblclick();
  await expect(page.locator('#screenshot-zoom-level')).toHaveText('150%');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(shotImgBtn).toBeFocused();

  // Reopen resets zoom to 100%
  await shotImgBtn.click();
  await expect(page.locator('#screenshot-zoom-level')).toHaveText('100%');
  await page.locator('#screenshot-dialog-close').click();
  await expect(dialog).toBeHidden();

  // Aesora neutral Audit status callout & no duplicate audit bullet
  await page.goto('/projects/aesora', { waitUntil: 'load' });
  const auditNote = page.locator('div[aria-label="Audit status"]');
  await expect(auditNote).toBeVisible();
  await expect(auditNote).toContainText('Aesora has not undergone an independent professional cryptographic security audit.');
  await auditNote.screenshot({ path: `${REVIEW_DIR}/b5-3-desktop-aesora-audit.png` });

  // EAD refined status & Current development scope
  await page.goto('/projects/explainable-autism-detection', { waitUntil: 'load' });
  await expect(page.locator('article > header')).toContainText('v0.1.0 · Academic Research Prototype');
  await expect(page.locator('div[aria-label="Current development scope"]')).toBeVisible();
  await page.locator('article > header').screenshot({ path: `${REVIEW_DIR}/b5-3-desktop-ead-header.png` });
});

test('verifies Experience spacing at 375px viewport width', async ({ browser }, testInfo) => {
  if (testInfo.project.name !== 'Desktop Chromium') {
    test.skip();
  }
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
  try {
    const page = await ctx.newPage();
    await page.goto('/', { waitUntil: 'load' });
    const expSpacing = await page.evaluate(() => {
      const exp = document.getElementById('experience');
      const heading = document.getElementById('experience-heading');
      const fullBtn = exp?.querySelector('a[href="/experience"]');
      const lastBullet = exp?.querySelector('article ul li:last-child');
      const certBtn = exp?.querySelector('a[href="/credentials#servicenow-virtual-internship"]');
      if (!heading || !fullBtn || !lastBullet || !certBtn) return { headGap: 0, certGap: 0 };
      return {
        headGap: fullBtn.getBoundingClientRect().top - heading.getBoundingClientRect().bottom,
        certGap: certBtn.getBoundingClientRect().top - lastBullet.getBoundingClientRect().bottom,
      };
    });
    expect(expSpacing.headGap).toBeGreaterThanOrEqual(18);
    expect(expSpacing.certGap).toBeGreaterThanOrEqual(20);
  } finally {
    await ctx.close();
  }
});
