import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { collectDistHtmlFiles } from '../../src/lib/security/headers';
import { resolveSeoBuildConfig } from '../../src/lib/seo/config';

const distDir = path.resolve(process.cwd(), 'dist');

const EXPECTED_INDEXABLE_ROUTES = [
  '/',
  '/about',
  '/projects',
  '/skills',
  '/experience',
  '/credentials',
  '/contact',
  '/projects/tracelens',
  '/projects/nexis',
  '/projects/aesora',
  '/projects/explainable-autism-detection',
] as const;

function routeFromHtmlPath(filePath: string): string {
  const rel = path.relative(distDir, filePath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404';
  return '/' + rel.replace(/\/index\.html$/, '');
}

describe('built SEO metadata, sitemap, robots.txt, and indexing controls', () => {
  it('enforces unique titles/descriptions, accurate credential count, OG tags, and mode-appropriate indexing', () => {
    const seoConfig = resolveSeoBuildConfig(process.env);
    const htmlFiles = collectDistHtmlFiles(distDir);
    expect(htmlFiles).toHaveLength(12);

    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const filePath of htmlFiles) {
      const route = routeFromHtmlPath(filePath);
      const html = fs.readFileSync(filePath, 'utf8');

      const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
      const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
      expect(titleMatch, `Missing <title> on ${route}`).toBeTruthy();
      expect(descMatch, `Missing description on ${route}`).toBeTruthy();

      titles.add(titleMatch![1]);
      descriptions.add(descMatch![1]);

      if (route === '/credentials') {
        expect(descMatch![1]).toContain('6 verified certifications');
        expect(descMatch![1]).not.toMatch(/\bNine\b/i);
      }

      expect(html).toContain('<meta property="og:title"');
      expect(html).toContain('<meta property="og:description"');
      expect(html).toContain('<meta property="og:type" content="website"');
      expect(html).toContain('<meta property="og:site_name" content="Tanmay Bhatnagar"');
      expect((html.match(/<h1\b/gi) ?? []).length).toBe(1);

      const hasNoindex = html.includes('<meta name="robots" content="noindex, nofollow"');
      const canonicalMatches = [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/gi)];
      const ogUrlMatches = [...html.matchAll(/<meta\s+property="og:url"\s+content="([^"]+)"/gi)];

      if (route === '/404') {
        expect(hasNoindex).toBe(true);
        expect(canonicalMatches).toHaveLength(0);
        expect(ogUrlMatches).toHaveLength(0);
      } else if (seoConfig.indexable && seoConfig.siteOrigin) {
        const expectedCanonical = `${seoConfig.siteOrigin}${route}`;
        expect(hasNoindex).toBe(false);
        expect(canonicalMatches).toHaveLength(1);
        expect(canonicalMatches[0][1]).toBe(expectedCanonical);
        expect(ogUrlMatches).toHaveLength(1);
        expect(ogUrlMatches[0][1]).toBe(expectedCanonical);
      } else {
        expect(hasNoindex).toBe(true);
        expect(canonicalMatches).toHaveLength(0);
        expect(ogUrlMatches).toHaveLength(0);
      }
    }

    expect(titles.size).toBe(12);
    expect(descriptions.size).toBe(12);
  });

  it('generates mode-consistent robots.txt, sitemap-index.xml, and X-Robots-Tag header', () => {
    const seoConfig = resolveSeoBuildConfig(process.env);
    const robotsPath = path.join(distDir, 'robots.txt');
    const headersPath = path.join(distDir, '_headers');
    const sitemapIndexPath = path.join(distDir, 'sitemap-index.xml');

    expect(fs.existsSync(robotsPath)).toBe(true);
    expect(fs.existsSync(headersPath)).toBe(true);

    const robots = fs.readFileSync(robotsPath, 'utf8');
    const headers = fs.readFileSync(headersPath, 'utf8');

    if (seoConfig.indexable && seoConfig.siteOrigin) {
      expect(robots).toContain(`Sitemap: ${seoConfig.siteOrigin}/sitemap-index.xml`);
      expect(headers).not.toContain('X-Robots-Tag: noindex, nofollow');
      expect(fs.existsSync(sitemapIndexPath)).toBe(true);

      const sitemap0Path = path.join(distDir, 'sitemap-0.xml');
      expect(fs.existsSync(sitemap0Path)).toBe(true);
      const sitemapXml = fs.readFileSync(sitemap0Path, 'utf8');
      const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
      const expectedLocs = EXPECTED_INDEXABLE_ROUTES.map((r) => `${seoConfig.siteOrigin}${r}`);

      expect(new Set(locs)).toEqual(new Set(expectedLocs));
      expect(locs).toHaveLength(11);
      expect(sitemapXml).not.toContain('/404');
    } else {
      expect(robots).toContain('User-agent: *');
      expect(robots).toContain('Allow: /');
      expect(robots).not.toContain('Sitemap:');
      expect(headers).toContain('  X-Robots-Tag: noindex, nofollow');
      expect(fs.existsSync(sitemapIndexPath)).toBe(false);
    }
  });
});
