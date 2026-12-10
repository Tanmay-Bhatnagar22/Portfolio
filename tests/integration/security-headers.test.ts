import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  collectDistHtmlFiles,
  extractInlineHashesFromHtml,
} from '../../src/lib/security/headers';
import { resolveSeoBuildConfig } from '../../src/lib/seo/config';

const distDir = path.resolve(process.cwd(), 'dist');
const headersPath = path.join(distDir, '_headers');

describe('built dist/_headers and CSP integrity', () => {
  it('generates dist/_headers with all required security and cache headers', () => {
    expect(fs.existsSync(headersPath), 'Missing dist/_headers').toBe(true);
    const content = fs.readFileSync(headersPath, 'utf8');

    expect(content).toContain('/*');
    expect(content).toContain('  Content-Security-Policy: ');
    expect(content).toContain('  X-Content-Type-Options: nosniff');
    expect(content).toContain('  X-Frame-Options: DENY');
    expect(content).toContain('  Referrer-Policy: strict-origin-when-cross-origin');
    expect(content).toContain('  Permissions-Policy: camera=(), microphone=(), geolocation=()');

    expect(content).toContain('/_astro/*\n  Cache-Control: public, max-age=31536000, immutable');
    expect(content).toContain('/fonts/*\n  Cache-Control: public, max-age=31536000, immutable');
    expect(content).toContain(
      '/Tanmay_Bhatnagar_Resume.pdf\n  Cache-Control: public, max-age=3600, must-revalidate',
    );

    const globalRuleBlock = content.split('\n\n')[0] ?? '';
    expect(globalRuleBlock).not.toContain('Cache-Control');
    expect(globalRuleBlock).not.toContain('immutable');
    expect(globalRuleBlock).not.toContain('Strict-Transport-Security');
    const seoConfig = resolveSeoBuildConfig(process.env);
    if (seoConfig.indexable) {
      expect(globalRuleBlock).not.toContain('X-Robots-Tag');
    } else {
      expect(globalRuleBlock).toContain('  X-Robots-Tag: noindex, nofollow');
    }
  });

  it('enforces restrictive CSP directives without prohibited exceptions and matches exact dist HTML hashes', () => {
    const content = fs.readFileSync(headersPath, 'utf8');
    const cspLine = content
      .split(/\r?\n/)
      .find((line) => line.trimStart().startsWith('Content-Security-Policy:'));
    expect(cspLine).toBeDefined();

    const csp = (cspLine ?? '').replace(/^\s*Content-Security-Policy:\s*/, '').trim();
    expect(csp.length).toBeGreaterThan(0);
    expect(csp.length).toBeLessThan(2000);

    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("img-src 'self'");
    expect(csp).toContain("font-src 'self'");
    expect(csp).toContain("connect-src 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("form-action 'none'");

    for (const forbidden of ["'unsafe-inline'", "'unsafe-eval'", "'unsafe-hashes'", 'data:', 'blob:', '*']) {
      expect(csp).not.toContain(forbidden);
    }

    const htmlFiles = collectDistHtmlFiles(distDir);
    expect(htmlFiles).toHaveLength(12);

    const expectedScripts = new Set<string>();
    const expectedStyles = new Set<string>();
    for (const htmlFile of htmlFiles) {
      const html = fs.readFileSync(htmlFile, 'utf8');
      expect(html).not.toMatch(/\sstyle="[^"]*"/i);
      expect(html).not.toMatch(/\son[a-z]+\s*=/i);
      expect(html).not.toContain('http-equiv="Content-Security-Policy"');

      const { scriptHashes, styleHashes } = extractInlineHashesFromHtml(html);
      for (const h of scriptHashes) expectedScripts.add(h);
      for (const h of styleHashes) expectedStyles.add(h);
    }

    const directives = new Map<string, string[]>();
    for (const part of csp.split(';')) {
      const tokens = part.trim().split(/\s+/).filter(Boolean);
      if (tokens.length > 0) {
        directives.set(tokens[0], tokens.slice(1));
      }
    }

    const actualScriptHashes = (directives.get('script-src') ?? []).filter((t) => t !== "'self'");
    const actualStyleHashes = (directives.get('style-src') ?? []).filter((t) => t !== "'self'");

    expect(new Set(actualScriptHashes)).toEqual(expectedScripts);
    expect(new Set(actualStyleHashes)).toEqual(expectedStyles);
  });
});
