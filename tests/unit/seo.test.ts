import { describe, expect, it } from 'vitest';
import {
  buildCanonicalUrl,
  buildRobotsTxtContent,
  resolveSeoBuildConfig,
  validateProductionSiteOrigin,
} from '../../src/lib/seo/config';

describe('environment-aware SEO configuration', () => {
  it('defaults to non-indexable preview mode with null origin and no sitemap', () => {
    const defaultCfg = resolveSeoBuildConfig({});
    expect(defaultCfg).toEqual({
      mode: 'preview',
      indexable: false,
      siteOrigin: null,
    });
    expect(buildCanonicalUrl(defaultCfg.siteOrigin, '/about')).toBeNull();
    const robots = buildRobotsTxtContent(defaultCfg);
    expect(robots).toContain('User-agent: *');
    expect(robots).toContain('Allow: /');
    expect(robots).not.toContain('Sitemap:');

    const explicitPreview = resolveSeoBuildConfig({
      PORTFOLIO_BUILD_MODE: 'preview',
      PUBLIC_SITE_URL: 'https://portfolio.example',
    });
    expect(explicitPreview).toEqual({
      mode: 'preview',
      indexable: false,
      siteOrigin: null,
    });
  });

  it('resolves valid production configuration, canonical URLs, and robots.txt sitemap', () => {
    const prodCfg = resolveSeoBuildConfig({
      PORTFOLIO_BUILD_MODE: 'production',
      PUBLIC_SITE_URL: 'https://portfolio.example/',
    });
    expect(prodCfg).toEqual({
      mode: 'production',
      indexable: true,
      siteOrigin: 'https://portfolio.example',
    });

    expect(buildCanonicalUrl(prodCfg.siteOrigin, '/')).toBe('https://portfolio.example/');
    expect(buildCanonicalUrl(prodCfg.siteOrigin, '/projects/tracelens/')).toBe(
      'https://portfolio.example/projects/tracelens',
    );
    expect(buildCanonicalUrl(prodCfg.siteOrigin, '/about?ref=test#bio')).toBe(
      'https://portfolio.example/about',
    );

    const robots = buildRobotsTxtContent(prodCfg);
    expect(robots).toContain('Sitemap: https://portfolio.example/sitemap-index.xml');
  });

  it('rejects missing, non-HTTPS, malformed, credentialed, or path/query/fragment production origins', () => {
    expect(() =>
      resolveSeoBuildConfig({ PORTFOLIO_BUILD_MODE: 'production' }),
    ).toThrow(/PUBLIC_SITE_URL is required/);

    expect(() => validateProductionSiteOrigin('http://portfolio.example')).toThrow(/https:/);
    expect(() => validateProductionSiteOrigin('not-a-url')).toThrow(/not a valid URL/);
    expect(() => validateProductionSiteOrigin('https://user:pass@portfolio.example')).toThrow(
      /embedded credentials/,
    );
    expect(() => validateProductionSiteOrigin('https://portfolio.example/subpath')).toThrow(
      /bare origin/,
    );
    expect(() => validateProductionSiteOrigin('https://portfolio.example/?q=1')).toThrow(
      /bare origin/,
    );
    expect(() => validateProductionSiteOrigin('https://portfolio.example/#hash')).toThrow(
      /bare origin/,
    );
    expect(() =>
      resolveSeoBuildConfig({
        PORTFOLIO_BUILD_MODE: 'production',
        PUBLIC_SITE_URL: 'https://portfolio.example',
        CF_PAGES_BRANCH: 'feature-branch',
      }),
    ).toThrow(/non-main CF_PAGES_BRANCH/);
    expect(() =>
      resolveSeoBuildConfig({ PORTFOLIO_BUILD_MODE: 'staging' }),
    ).toThrow(/Invalid PORTFOLIO_BUILD_MODE/);
  });
});
