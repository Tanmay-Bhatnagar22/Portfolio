import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type TestInfo } from '@playwright/test';

function resolveReviewDir(testInfo: TestInfo): string {
  const customRoot = process.env.OWNER_REVIEW_DIR?.trim();
  if (customRoot) {
    const projectSlug = testInfo.project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return path.join(customRoot, 'batch-6-3-2-review', projectSlug);
  }
  return testInfo.outputPath('batch-6-3-2-review');
}

function parseCssRgb(rgb: string): [number, number, number] {
  const match = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) {
    throw new Error(`Unexpected RGB color string: ${rgb}`);
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const [sr, sg, sb] = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * sr! + 0.7152 * sg! + 0.0722 * sb!;
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(parseCssRgb(fg));
  const l2 = relativeLuminance(parseCssRgb(bg));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

test.use({ serviceWorkers: 'block' });

test('verifies pre-hydration guard when terminal JS is held before hydration', async ({
  page,
}, testInfo) => {
  if (testInfo.project.name !== 'Desktop Chromium') {
    test.skip();
  }

  // Deterministically hold InteractiveTerminal island JS so pre-hydration SSR state can be inspected
  await page.route('**/_astro/*InteractiveTerminal*', async (route) => {
    await route.abort();
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const output = page.getByTestId('terminal-output');
  const input = page.getByTestId('terminal-input');

  await expect(output).toContainText('whoami');
  await expect(output).toContainText('ls projects/');
  await expect(input).toBeDisabled();
  await expect(input).not.toBeFocused();
});

test('verifies accessible labeling, live-status region, keyboard navigation, reflow, and screenshots', async ({
  page,
}, testInfo) => {
  const reviewDir = resolveReviewDir(testInfo);
  fs.mkdirSync(reviewDir, { recursive: true });
  const vpWidth = page.viewportSize()?.width ?? 1280;

  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await page.goto('/', { waitUntil: 'networkidle' });

  const terminal = page.getByTestId('interactive-terminal');
  const output = page.getByTestId('terminal-output');
  const input = page.getByTestId('terminal-input');
  const status = page.getByTestId('terminal-status');
  const hint = page.getByTestId('terminal-keyboard-hint');

  // 1, 3, 4: SSR output present, input enabled after hydration, no autofocus
  await expect(output).toContainText('whoami');
  await expect(output).toContainText('ls projects/');
  await expect(input).toBeEnabled();
  await expect(input).not.toBeFocused();

  // 8, 9: Accessible name, visible keyboard instructions, aria-describedby
  await expect(input).toHaveAccessibleName('Portfolio terminal command input');
  await expect(hint).toBeVisible();
  await expect(hint).toContainText('Tab or Right Arrow to complete');
  const hintId = await hint.getAttribute('id');
  expect(hintId).toBeTruthy();
  await expect(input).toHaveAttribute('aria-describedby', hintId!);

  // 10: Dedicated live-status region (not on scrollback)
  await expect(output).not.toHaveAttribute('aria-live', /.+/);
  await expect(status).toHaveAttribute('role', 'status');
  await expect(status).toHaveAttribute('aria-live', 'polite');
  await expect(status).toHaveAttribute('aria-atomic', 'true');

  // Batch 6.3.1: Computed placeholder contrast, interactive borders (#64748B), and decorative border (#1E293B)
  const placeholderStyles = await input.evaluate((el) => {
    const cs = getComputedStyle(el, '::placeholder');
    return { color: cs.color, opacity: cs.opacity };
  });
  expect(placeholderStyles.color).toBe('rgb(148, 163, 184)');
  expect(Number(placeholderStyles.opacity)).toBe(1);
  expect(contrastRatio(placeholderStyles.color, 'rgb(14, 19, 27)')).toBeGreaterThanOrEqual(4.5);

  const decorativeBorder = await terminal.evaluate((el) => getComputedStyle(el).borderTopColor);
  expect(decorativeBorder).toBe('rgb(30, 41, 59)');

  const quickCmdBtn = terminal.getByRole('button', { name: 'help', exact: true });
  const quickBorder = await quickCmdBtn.evaluate((el) => getComputedStyle(el).borderTopColor);
  expect(quickBorder).toBe('rgb(100, 116, 139)');
  expect(contrastRatio(quickBorder, 'rgb(11, 15, 20)')).toBeGreaterThanOrEqual(3.0);
  expect(contrastRatio(quickBorder, 'rgb(17, 23, 34)')).toBeGreaterThanOrEqual(3.0);

  if (testInfo.project.name === 'Large Desktop Chromium') {
    await terminal.screenshot({ path: path.join(reviewDir, 'desktop-1440-terminal.png') });
  }
  if (testInfo.project.name === 'Tiny Mobile Chromium') {
    await terminal.screenshot({ path: path.join(reviewDir, 'mobile-320-terminal-instructions.png') });
  }

  // 6, 7: Mobile compact/expanded state & aria-expanded / aria-controls
  if (vpWidth < 640) {
    const toggle = page.getByTestId('terminal-height-toggle');
    const outputId = await output.getAttribute('id');
    expect(outputId).toBeTruthy();
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toHaveAttribute('aria-controls', outputId!);
    const toggleBorder = await toggle.evaluate((el) => getComputedStyle(el).borderTopColor);
    expect(toggleBorder).toBe('rgb(100, 116, 139)');
    expect(contrastRatio(toggleBorder, 'rgb(11, 15, 20)')).toBeGreaterThanOrEqual(3.0);

    const compactHeight = (await terminal.boundingBox())?.height ?? 0;
    if (testInfo.project.name === 'Mobile Chromium') {
      await terminal.screenshot({ path: path.join(reviewDir, 'mobile-390-terminal-compact.png') });
    }

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(input).not.toBeFocused();
    await page.waitForTimeout(250);
    const expandedHeight = (await terminal.boundingBox())?.height ?? 0;
    expect(expandedHeight).toBeGreaterThan(compactHeight + 80);

    if (testInfo.project.name === 'Mobile Chromium') {
      await terminal.screenshot({ path: path.join(reviewDir, 'mobile-390-terminal-expanded.png') });
    }

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  }

  // 13, 14, 15, 16, 17: Autocomplete (Tab, Right Arrow, chips, Escape, Shift+Tab)
  await input.fill('ski');
  const skillsChip = page
    .getByLabel('Autocomplete suggestions')
    .getByRole('button', { name: 'skills', exact: true });
  await expect(skillsChip).toBeVisible();
  const chipBorder = await skillsChip.evaluate((el) => getComputedStyle(el).borderTopColor);
  expect(chipBorder).toBe('rgb(100, 116, 139)');
  expect(contrastRatio(chipBorder, 'rgb(22, 31, 46)')).toBeGreaterThanOrEqual(3.0);
  expect(contrastRatio(chipBorder, 'rgb(13, 17, 24)')).toBeGreaterThanOrEqual(3.0);

  if (testInfo.project.name === 'Large Desktop Chromium') {
    await terminal.screenshot({
      path: path.join(reviewDir, 'desktop-1440-terminal-completion.png'),
    });
  }

  // Escape dismisses suggestions and restores normal Tab navigation
  await input.press('Escape');
  await expect(page.getByLabel('Autocomplete suggestions')).toHaveCount(0);
  await input.press('Tab');
  await expect(input).not.toBeFocused();

  // Shift+Tab moves focus backward out of terminal input
  await input.focus();
  await input.fill('who');
  await input.press('Shift+Tab');
  await expect(input).not.toBeFocused();

  // Right Arrow completes when caret is at end
  await input.focus();
  await input.fill('who');
  await input.press('ArrowRight');
  await expect(input).toHaveValue('whoami');

  // Suggestion chip activation
  await input.fill('cat projects/tr');
  const chip = page
    .getByLabel('Autocomplete suggestions')
    .getByRole('button', { name: 'cat projects/tracelens' });
  await expect(chip).toBeVisible();
  await chip.click();
  await expect(input).toHaveValue('cat projects/tracelens');
  await expect(input).toBeFocused();

  // Execute command & check live status + history Up/Down
  await input.press('Enter');
  await expect(status).toHaveText('Executed cat');
  await input.fill('pwd');
  await input.press('Enter');
  await expect(status).toHaveText('Executed pwd');

  // 18: Up/Down history navigation
  await input.press('ArrowUp');
  await expect(input).toHaveValue('pwd');
  await input.press('ArrowUp');
  await expect(input).toHaveValue('cat projects/tracelens');
  await input.press('ArrowDown');
  await expect(input).toHaveValue('pwd');
  await input.press('ArrowDown');
  await expect(input).toHaveValue('');

  // 11, 12, 20: Clear & Ctrl+L announcements + stable terminal height
  const heightBeforeClear = (await terminal.boundingBox())?.height ?? 0;
  await input.fill('clear');
  await input.press('Enter');
  await expect(output).toBeEmpty();
  await expect(status).toHaveText('Terminal output cleared');
  const heightAfterClear = (await terminal.boundingBox())?.height ?? 0;
  expect(Math.abs(heightAfterClear - heightBeforeClear)).toBeLessThanOrEqual(2);

  await input.fill('whoami');
  await input.press('Enter');
  await expect(status).toHaveText('Executed whoami');
  await input.press('Control+l');
  await expect(output).toBeEmpty();
  await expect(status).toHaveText('Terminal output cleared');

  // 19: 128-char long unbroken token reflow & zero horizontal page overflow
  const longToken = 'x'.repeat(128);
  await input.fill(longToken);
  await input.press('Enter');
  await expect(output).toContainText(longToken);
  const noOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  );
  expect(noOverflow).toBe(true);

  // 5: Zero console or page errors
  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('verifies immediate reduced-motion rendering and throwing sessionStorage fallback', async ({
  page,
}, testInfo) => {
  if (testInfo.project.name !== 'Desktop Chromium') {
    test.skip();
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'sessionStorage', {
      configurable: true,
      get() {
        throw new Error('sessionStorage blocked');
      },
    });
  });

  await page.goto('/', { waitUntil: 'networkidle' });

  const output = page.getByTestId('terminal-output');
  const input = page.getByTestId('terminal-input');
  await expect(output).toContainText('whoami');
  await expect(output).toContainText('ls projects/');
  await expect(input).toBeEnabled();

  await input.fill('whoami');
  await input.press('Enter');
  await expect(output).toContainText('Tanmay Bhatnagar');
});

test('verifies no-JavaScript static terminal output and conventional navigation', async ({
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
  try {
    await page.goto('/', { waitUntil: 'load' });
    await expect(page.getByTestId('terminal-output')).toContainText('whoami');
    await expect(page.getByTestId('terminal-output')).toContainText('ls projects/');
    await expect(page.getByTestId('terminal-input')).toBeDisabled();
    await page.locator('header nav[aria-label="Primary navigation"] a[href="/projects"]').click();
    await expect(page).toHaveURL(/\/projects$/);
  } finally {
    await context.close();
  }
});

test('verifies simplified certifications output, hidden scrollbar, scrollback, and credentials navigation', async ({
  page,
}, testInfo) => {
  if (
    testInfo.project.name !== 'Desktop Chromium' &&
    testInfo.project.name !== 'Mobile Chromium'
  ) {
    test.skip();
  }

  const reviewDir = resolveReviewDir(testInfo);
  fs.mkdirSync(reviewDir, { recursive: true });

  await page.goto('/', { waitUntil: 'networkidle' });

  const terminal = page.getByTestId('interactive-terminal');
  const output = page.getByTestId('terminal-output');
  const input = page.getByTestId('terminal-input');

  const initialHeight = (await terminal.boundingBox())?.height ?? 0;

  await input.fill('certifications');
  await input.press('Enter');

  await expect(output).toContainText('Verified Credentials (6):');
  await expect(output).toContainText('Oracle AI Database SQL Certified Associate');
  await expect(output).toContainText('Virtual Internship Program');

  // Zero individual Verify links in terminal output; exactly one Open /credentials link
  await expect(output.getByRole('link', { name: 'Verify' })).toHaveCount(0);
  const openCredsLink = output.getByRole('link', { name: 'Open /credentials' });
  await expect(openCredsLink).toHaveCount(1);

  // Visually hidden scrollbar while preserving overflow-y: auto and main document scrollbar
  const scrollStyles = await output.evaluate((el) => {
    const cs = getComputedStyle(el);
    const rootCs = getComputedStyle(document.documentElement);
    return {
      overflowY: cs.overflowY,
      scrollbarWidth: cs.scrollbarWidth,
      rootScrollbarWidth: rootCs.scrollbarWidth,
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
      scrollTop: el.scrollTop,
    };
  });
  expect(scrollStyles.overflowY).toBe('auto');
  expect(scrollStyles.scrollbarWidth).toBe('none');
  expect(scrollStyles.rootScrollbarWidth).not.toBe('none');
  expect(scrollStyles.scrollHeight).toBeGreaterThan(scrollStyles.clientHeight);
  expect(scrollStyles.scrollTop).toBeGreaterThan(0);

  if (testInfo.project.name === 'Desktop Chromium') {
    await terminal.screenshot({
      path: path.join(reviewDir, 'desktop-certifications-end-credentials.png'),
    });
  } else {
    await terminal.screenshot({
      path: path.join(reviewDir, 'mobile-certifications-no-scrollbar.png'),
    });
  }

  // Keyboard scrolling on focusable output region (Home -> top, End -> bottom)
  await output.focus();
  await expect(output).toBeFocused();
  await page.keyboard.press('Home');
  await expect.poll(() => output.evaluate((el) => el.scrollTop)).toBe(0);

  if (testInfo.project.name === 'Desktop Chromium') {
    await terminal.screenshot({
      path: path.join(reviewDir, 'desktop-certifications.png'),
    });
  }

  // Mouse-wheel scrolling back down
  const box = await output.boundingBox();
  expect(box).toBeTruthy();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.wheel(0, 400);
  await expect.poll(() => output.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);

  await page.keyboard.press('End');
  const endScrollTop = await output.evaluate((el) => el.scrollTop);
  expect(endScrollTop).toBeGreaterThan(0);

  // Stable terminal height & zero horizontal page overflow
  const afterHeight = (await terminal.boundingBox())?.height ?? 0;
  expect(Math.abs(afterHeight - initialHeight)).toBeLessThanOrEqual(2);
  const noOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  );
  expect(noOverflow).toBe(true);

  // Open /credentials navigates to /credentials where all 5 Verify links remain intact
  await openCredsLink.click();
  await expect(page).toHaveURL(/\/credentials$/);
  await expect(page.locator('a.btn-verify')).toHaveCount(5);
});

test('enforces 200-block FIFO output limit without resizing terminal or breaking scrollback', async ({
  page,
}, testInfo) => {
  if (testInfo.project.name !== 'Desktop Chromium') {
    test.skip();
  }
  test.setTimeout(60_000);

  await page.goto('/', { waitUntil: 'networkidle' });

  const terminal = page.getByTestId('interactive-terminal');
  const output = page.getByTestId('terminal-output');
  const input = page.getByTestId('terminal-input');

  const initialHeight = (await terminal.boundingBox())?.height ?? 0;
  await expect(output.locator('> div')).toHaveCount(2);

  await input.fill('help');
  await input.press('Enter');
  await expect(output).toContainText('Supported commands');

  for (let i = 0; i < 200; i += 1) {
    await input.fill('pwd');
    await input.press('Enter');
  }

  await expect(output.locator('> div')).toHaveCount(200);
  await expect(output).not.toContainText('Supported commands');
  await expect(output).not.toContainText('ls projects/');
  await expect(output).toContainText('~');

  const afterHeight = (await terminal.boundingBox())?.height ?? 0;
  expect(Math.abs(afterHeight - initialHeight)).toBeLessThanOrEqual(2);

  const scrollState = await output.evaluate((el) => ({
    scrollHeight: el.scrollHeight,
    clientHeight: el.clientHeight,
    scrollTop: el.scrollTop,
  }));
  expect(scrollState.scrollHeight).toBeGreaterThan(scrollState.clientHeight);
  expect(scrollState.scrollTop).toBeGreaterThan(0);

  await output.focus();
  await page.keyboard.press('Home');
  await expect.poll(() => output.evaluate((el) => el.scrollTop)).toBe(0);

  await input.fill('clear');
  await input.press('Enter');
  await expect(output.locator('> div')).toHaveCount(0);
});
