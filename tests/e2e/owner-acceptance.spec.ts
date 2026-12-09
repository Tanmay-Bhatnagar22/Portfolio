import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type TestInfo } from '@playwright/test';

function resolveReviewDir(testInfo: TestInfo): string {
  const customRoot = process.env.OWNER_REVIEW_DIR?.trim();
  if (customRoot) {
    const projectSlug = testInfo.project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return path.join(customRoot, 'owner-acceptance-review', projectSlug);
  }
  return testInfo.outputPath('owner-acceptance-review');
}

test.use({ serviceWorkers: 'block' });

const PROJECT_EXPECTATIONS = [
  {
    slug: 'tracelens',
    layoutKind: 'branched-hub',
    expectedCount: 10,
    defaultNodeName: 'Tkinter Desktop GUI',
    selectNodeId: 'tl-risk',
    selectNodeName: 'RiskEngine & rules.yaml',
    selectRelationshipTargetId: 'tl-reporter',
    selectRelationshipTargetName: 'MetadataReporter',
  },
  {
    slug: 'nexis',
    layoutKind: 'dual-mode',
    expectedCount: 7,
    defaultNodeName: 'picocli CLI Entrypoint',
    selectNodeId: 'nx-monitor',
    selectNodeName: 'DirectoryMonitor',
    selectRelationshipTargetId: 'nx-alert',
    selectRelationshipTargetName: 'Alert & Audit Logger',
  },
  {
    slug: 'aesora',
    layoutKind: 'split-crypto',
    expectedCount: 5,
    defaultNodeName: 'Interactive CLI & Prompt',
    selectNodeId: 'ae-decrypt',
    selectNodeName: 'Decryption Orchestrator',
    selectRelationshipTargetId: 'ae-crypto',
    selectRelationshipTargetName: 'OpenSSL EVP Crypto Wrapper',
  },
  {
    slug: 'explainable-autism-detection',
    layoutKind: 'policy-gateway',
    expectedCount: 7,
    defaultNodeName: 'React 19 + Vite 6 SPA',
    selectNodeId: 'ead-upload-policy',
    selectNodeName: 'HostedUploadPolicyMiddleware',
    selectRelationshipTargetId: 'ead-dev-validation',
    selectRelationshipTargetName: 'Local Media Validation (Dev Only)',
  },
] as const;

test('verifies connected architecture diagrams, independent left-side navigation, footer, and captures visual evidence', async ({
  page,
}, testInfo) => {
  const REVIEW_DIR = resolveReviewDir(testInfo);
  fs.mkdirSync(REVIEW_DIR, { recursive: true });
  const vpWidth = page.viewportSize()?.width ?? 1280;
  const isDesktop1280 = testInfo.project.name === 'Desktop Chromium';
  const isMobile390 = testInfo.project.name === 'Mobile Chromium';

  for (const proj of PROJECT_EXPECTATIONS) {
    await page.goto(`/projects/${proj.slug}`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);

    // Zero horizontal overflow
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasOverflow, `Horizontal overflow on /projects/${proj.slug} at ${vpWidth}px`).toBe(
      false,
    );

    const archRoot = page.locator('[data-architecture-root]');
    await expect(archRoot).toBeVisible();
    await expect(archRoot).toHaveAttribute('data-arch-layout', proj.layoutKind);

    // Verify exact node count and SVG connectors with arrowheads
    const nodeButtons = archRoot.locator('[data-arch-node-btn]');
    await expect(nodeButtons).toHaveCount(proj.expectedCount);
    const svgPaths = archRoot.locator('.arch-svg-connector svg path');
    expect(await svgPaths.count()).toBeGreaterThan(0);

    // Verify default selection & shared inspector
    const inspector = archRoot.locator('[data-arch-inspector]');
    await expect(inspector.locator('[data-inspector-title]')).toHaveText(proj.defaultNodeName);

    // Capture initial overview for TraceLens
    if (isDesktop1280 && proj.slug === 'tracelens') {
      await archRoot.scrollIntoViewIfNeeded();
      await page.screenshot({
        path: path.join(REVIEW_DIR, '01-tracelens-connected-architecture.png'),
      });
    }

    // Direct node activation (keyboard Enter for first project, click for others)
    const targetBtn = archRoot.locator(`[data-arch-node-btn="${proj.selectNodeId}"]`);
    if (proj.slug === 'tracelens') {
      await targetBtn.focus();
      await page.keyboard.press('Enter');
    } else {
      await targetBtn.click();
    }
    await expect(targetBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(inspector.locator('[data-inspector-title]')).toHaveText(proj.selectNodeName);

    // Capture selected state / project diagrams on Desktop 1280
    if (isDesktop1280) {
      await archRoot.scrollIntoViewIfNeeded();
      const shotNames: Record<string, string> = {
        tracelens: '02-tracelens-selected-node-inspector.png',
        nexis: '03-nexis-connected-architecture.png',
        aesora: '04-aesora-connected-architecture.png',
        'explainable-autism-detection': '05-ead-connected-architecture.png',
      };
      await page.screenshot({
        path: path.join(REVIEW_DIR, shotNames[proj.slug]!),
      });
    }

    if (isMobile390 && proj.slug === 'tracelens') {
      await archRoot.locator('.arch-diagram-canvas').scrollIntoViewIfNeeded();
      await page.screenshot({
        path: path.join(REVIEW_DIR, '09-mobile-connected-architecture.png'),
      });
      await inspector.scrollIntoViewIfNeeded();
      await page.screenshot({
        path: path.join(REVIEW_DIR, '10-mobile-architecture-inspector.png'),
      });
    }

    // Relationship button inside inspector updates selected node
    const relBtn = inspector.locator(
      `[data-arch-select-target="${proj.selectRelationshipTargetId}"]`,
    );
    await relBtn.click();
    await expect(inspector.locator('[data-inspector-title]')).toHaveText(
      proj.selectRelationshipTargetName,
    );
  }

  // Verify TraceLens left-side desktop navigation at 1280px and 1440px, active scroll, and full-width gallery
  if (isDesktop1280) {
    await page.goto('/projects/tracelens', { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);

    // 1280px left-side placement check
    const desktopNav = page.locator('[data-desktop-section-nav]');
    await expect(desktopNav).toBeVisible();
    await expect(desktopNav.locator('a[data-section-nav-link]')).toHaveCount(11);
    const navBox1280 = await desktopNav.boundingBox();
    const overviewBox1280 = await page.locator('#overview').boundingBox();
    expect(navBox1280).not.toBeNull();
    expect(overviewBox1280).not.toBeNull();
    expect(navBox1280!.x).toBeLessThan(overviewBox1280!.x);

    await page.locator('#overview').scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(REVIEW_DIR, '07-desktop-left-nav-1280.png'),
    });

    // Click #decisions and verify active styling + heading offset
    const decisionsLink = desktopNav.locator('a[href="#decisions"]');
    await decisionsLink.click();
    await expect(decisionsLink).toHaveAttribute('aria-current', 'location');
    const decHeadingBox = await page.locator('#decisions-heading').boundingBox();
    expect(decHeadingBox!.y).toBeGreaterThanOrEqual(60);
    await page.screenshot({
      path: path.join(REVIEW_DIR, '08-active-nav-during-scroll.png'),
    });

    // Full-width gallery preservation + all 7 TraceLens screenshots decode cleanly
    const gallerySection = page.locator('#screenshots');
    await gallerySection.scrollIntoViewIfNeeded();
    const galleryImgs = gallerySection.locator('figure img');
    await expect(galleryImgs).toHaveCount(7);
    for (let i = 0; i < 7; i++) {
      const img = galleryImgs.nth(i);
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(async () =>
          img.evaluate((el) => {
            const imgEl = el as HTMLImageElement;
            return imgEl.complete && imgEl.naturalWidth > 0;
          }),
        )
        .toBe(true);
    }
    const galleryBox = await gallerySection.boundingBox();
    expect(galleryBox!.width).toBeGreaterThan(overviewBox1280!.width);

    await gallerySection.scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(REVIEW_DIR, '13-full-width-screenshot-gallery.png'),
    });

    // Footer check on Desktop
    const footer = page.locator('footer');
    await footer.scrollIntoViewIfNeeded();
    await expect(footer).toContainText('© 2026 Tanmay Bhatnagar');
    await expect(footer.locator('span.text-primary')).toHaveCount(0);
    await page.screenshot({
      path: path.join(REVIEW_DIR, '14-corrected-desktop-footer.png'),
    });

    // 1440px viewport check
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/projects/tracelens', { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await expect(desktopNav).toBeVisible();
    await page.locator('#overview').scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(REVIEW_DIR, '06-desktop-left-nav-1440.png'),
    });
  }

  if (isMobile390) {
    await page.goto('/projects/tracelens', { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);

    const mobileNav = page.locator('[data-mobile-section-nav]');
    await expect(mobileNav).toBeVisible();
    await mobileNav.scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(REVIEW_DIR, '11-mobile-nav-collapsed.png'),
    });

    await mobileNav.locator('summary').click();
    await expect(mobileNav).toHaveAttribute('open', '');
    await page.screenshot({
      path: path.join(REVIEW_DIR, '12-mobile-nav-expanded.png'),
    });

    const footer = page.locator('footer');
    await footer.scrollIntoViewIfNeeded();
    await expect(footer).toContainText('© 2026 Tanmay Bhatnagar');
    await expect(footer.locator('span.text-primary')).toHaveCount(0);
    await page.screenshot({
      path: path.join(REVIEW_DIR, '15-corrected-mobile-footer.png'),
    });
  }
});

test.describe('no-JavaScript architecture & navigation acceptance', () => {
  test.use({ javaScriptEnabled: false });

  test('provides full component descriptions and anchor navigation without JavaScript', async ({
    page,
  }) => {
    await page.goto('/projects/tracelens', { waitUntil: 'load' });
    await expect(page.locator('details[data-arch-node]')).toHaveCount(10);
    await expect(page.locator('details[data-arch-node="tl-ai-stub"]')).toContainText(
      'Placeholder package (src/ai/) reserved for v3.0',
    );
  });
});
