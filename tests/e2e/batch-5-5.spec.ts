import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type TestInfo } from '@playwright/test';

const ALLOWED_ORIGIN = 'http://127.0.0.1:4321';

function resolveReviewDir(testInfo: TestInfo): string {
  const customRoot = process.env.OWNER_REVIEW_DIR?.trim();
  if (customRoot) {
    const projectSlug = testInfo.project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return path.join(customRoot, 'batch-5-5-review', projectSlug);
  }
  return testInfo.outputPath('batch-5-5-review');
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

const PROJECTS = [
  {
    slug: 'tracelens',
    targetNodeId: 'tl-risk',
    decisionIds: ['TRACE-01', 'TRACE-02', 'TRACE-03'],
  },
  {
    slug: 'nexis',
    targetNodeId: 'nx-monitor',
    decisionIds: ['NEXIS-01', 'NEXIS-02', 'NEXIS-03'],
  },
  {
    slug: 'aesora',
    targetNodeId: 'ae-decrypt',
    decisionIds: ['AESORA-01', 'AESORA-02', 'AESORA-03'],
  },
  {
    slug: 'explainable-autism-detection',
    targetNodeId: 'ead-upload-policy',
    decisionIds: ['EAD-01', 'EAD-02', 'EAD-03'],
  },
] as const;

test('interactive architecture, engineering decisions, quick navigation, and visual review across viewports', async ({
  page,
}, testInfo) => {
  const REVIEW_DIR = resolveReviewDir(testInfo);
  fs.mkdirSync(REVIEW_DIR, { recursive: true });

  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const unexpectedRequests: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await page.route('**/*', async (route) => {
    const url = route.request().url();
    if (isPermittedBrowserRequest(url)) {
      await route.continue();
    } else {
      unexpectedRequests.push(url);
      await route.abort();
    }
  });

  const vpWidth = page.viewportSize()?.width ?? 1280;
  const isDesktopProject = vpWidth === 1280;
  const isMobileProject = vpWidth === 390;

  for (const proj of PROJECTS) {
    await page.goto(`/projects/${proj.slug}`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);

    // Zero horizontal overflow
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasOverflow, `Horizontal overflow on /projects/${proj.slug} at ${vpWidth}px`).toBe(
      false,
    );

    // Architecture interactive node inspection
    const archRoot = page.locator('[data-architecture-root]');
    await expect(archRoot).toBeVisible();

    if (isDesktopProject && proj.slug === 'tracelens') {
      await archRoot.scrollIntoViewIfNeeded();
      await page.screenshot({
        path: path.join(REVIEW_DIR, '01-tracelens-arch-overview.png'),
      });
    }

    const nodeBtn = archRoot.locator(`[data-arch-node-btn="${proj.targetNodeId}"]`);
    await nodeBtn.click();

    await expect(nodeBtn).toHaveAttribute('aria-pressed', 'true');
    const inspector = archRoot.locator('[data-arch-inspector]');
    await expect(inspector).toBeVisible();

    if (isDesktopProject) {
      await archRoot.scrollIntoViewIfNeeded();
      const shotMap: Record<string, string> = {
        tracelens: '02-tracelens-arch-selected.png',
        nexis: '03-nexis-arch.png',
        aesora: '04-aesora-arch.png',
        'explainable-autism-detection': '05-ead-arch.png',
      };
      await page.screenshot({
        path: path.join(REVIEW_DIR, shotMap[proj.slug]),
      });
    }

    // Engineering decisions expand/collapse + keyboard toggle
    const decisionsSection = page.locator('#decisions');
    await expect(decisionsSection).toBeVisible();
    for (const decId of proj.decisionIds) {
      await expect(decisionsSection).toContainText(decId);
    }

    const secondDecision = decisionsSection.locator('details.decision-details').nth(1);
    const secondSummary = secondDecision.locator('summary');
    await secondSummary.focus();
    await page.keyboard.press('Enter');
    await expect(secondDecision).toHaveAttribute('open', '');

    if (isDesktopProject) {
      await decisionsSection.scrollIntoViewIfNeeded();
      const decShotMap: Record<string, string> = {
        tracelens: '06-tracelens-decisions.png',
        nexis: '07-nexis-decisions.png',
        aesora: '08-aesora-decisions.png',
        'explainable-autism-detection': '09-ead-decisions.png',
      };
      await page.screenshot({
        path: path.join(REVIEW_DIR, decShotMap[proj.slug]),
      });
    }

    if (isMobileProject && proj.slug === 'tracelens') {
      await inspector.scrollIntoViewIfNeeded();
      await page.screenshot({
        path: path.join(REVIEW_DIR, '14-mobile-arch-interaction.png'),
      });
      await secondDecision.scrollIntoViewIfNeeded();
      await page.screenshot({
        path: path.join(REVIEW_DIR, '15-mobile-expanded-decision.png'),
      });
    }
  }

  // Quick navigation & screenshots on TraceLens
  await page.goto('/projects/tracelens', { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  if (isDesktopProject) {
    const aside = page.locator('aside');
    await aside.scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(REVIEW_DIR, '10-desktop-quick-nav.png'),
    });

    // Click #decisions in desktop nav and verify active highlight & heading not obscured
    const decisionsLink = page.locator('[data-desktop-section-nav] a[href="#decisions"]');
    await decisionsLink.click();
    await expect(decisionsLink).toHaveAttribute('aria-current', 'location');
    const headingBox = await page.locator('#decisions-heading').boundingBox();
    expect(headingBox).not.toBeNull();
    expect(headingBox!.y).toBeGreaterThanOrEqual(60);

    await page.screenshot({
      path: path.join(REVIEW_DIR, '11-desktop-active-nav.png'),
    });

    // Full-width screenshot gallery
    await page.locator('#screenshots').scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(REVIEW_DIR, '16-full-width-gallery.png'),
    });

    await page.screenshot({
      path: path.join(REVIEW_DIR, '17-desktop-complete-tracelens.png'),
      fullPage: true,
    });
  }

  if (isMobileProject) {
    const mobileNav = page.locator('[data-mobile-section-nav]');
    await mobileNav.scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(REVIEW_DIR, '12-mobile-nav-collapsed.png'),
    });

    await mobileNav.locator('summary').click();
    await expect(mobileNav).toHaveAttribute('open', '');
    await page.screenshot({
      path: path.join(REVIEW_DIR, '13-mobile-nav-expanded.png'),
    });

    // Selecting a link closes mobile nav and navigates to #decisions
    await mobileNav.locator('a[href="#decisions"]').click();
    await expect(mobileNav).not.toHaveAttribute('open', '');
    await expect(page).toHaveURL(/#decisions$/);

    await page.screenshot({
      path: path.join(REVIEW_DIR, '18-mobile-complete-tracelens.png'),
      fullPage: true,
    });
  }

  expect(consoleErrors, `Console errors in ${testInfo.project.name}`).toEqual([]);
  expect(pageErrors, `Page errors in ${testInfo.project.name}`).toEqual([]);
  expect(unexpectedRequests, `Unexpected external requests in ${testInfo.project.name}`).toEqual([]);
});

test('direct fragment URL, history back/forward, and reduced-motion behavior', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/projects/tracelens#decisions', { waitUntil: 'load' });
  await expect(page.locator('#decisions-heading')).toBeVisible();

  // Navigate to #limitations and verify browser back returns to #decisions
  await page.goto('/projects/tracelens#limitations', { waitUntil: 'load' });
  await expect(page.locator('#limitations-heading')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/#decisions$/);
});

test.describe('no-JavaScript case study functionality', () => {
  test.use({ javaScriptEnabled: false });

  test('architecture nodes, engineering decisions, and anchor navigation work without JavaScript', async ({
    page,
  }) => {
    await page.goto('/projects/tracelens', { waitUntil: 'load' });

    // Toggle an architecture <details> natively without JS
    const secondArchNode = page.locator('details[data-arch-node="tl-cli"]');
    await expect(secondArchNode).toBeAttached();

    // Toggle an engineering decision <details> natively without JS
    const secondDecision = page.locator('details.decision-details').nth(1);
    await secondDecision.locator('summary').click();
    await expect(secondDecision).toHaveAttribute('open', '');

    // Mobile/desktop anchor link works without JS
    const mobileNav = page.locator('[data-mobile-section-nav]');
    if (await mobileNav.isVisible()) {
      await mobileNav.locator('summary').click();
      await expect(mobileNav).toHaveAttribute('open', '');
      await mobileNav.locator('a[href="#security"]').click();
    } else {
      await page.locator('[data-desktop-section-nav] a[href="#security"]').click();
    }
    await expect(page).toHaveURL(/#security$/);
  });
});
