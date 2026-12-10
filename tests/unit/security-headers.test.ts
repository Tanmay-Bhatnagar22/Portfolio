import { describe, expect, it } from 'vitest';
import {
  buildCspHeaderValue,
  extractInlineHashesFromHtml,
} from '../../src/lib/security/headers';

describe('CSP and security header builder', () => {
  it('extracts deterministic deduplicated SHA-256 hashes for inline scripts and styles', () => {
    const html = `
      <html>
        <head>
          <style>body { color: #e6edf3; }</style>
          <style>body { color: #e6edf3; }</style>
          <script type="module" src="/_astro/app.js"></script>
          <script>console.log("ok");</script>
        </head>
        <body>
          <script type="module">console.log("ok");</script>
        </body>
      </html>
    `;

    const first = extractInlineHashesFromHtml(html);
    const second = extractInlineHashesFromHtml(html);

    expect(first).toEqual(second);
    expect(first.scriptHashes).toHaveLength(1);
    expect(first.styleHashes).toHaveLength(1);
    expect(first.scriptHashes[0]).toMatch(/^'sha256-[A-Za-z0-9+/=]+'$/);
    expect(first.styleHashes[0]).toMatch(/^'sha256-[A-Za-z0-9+/=]+'$/);
  });

  it('builds a restrictive CSP policy without unsafe directives or wildcard sources', () => {
    const csp = buildCspHeaderValue(["'sha256-abc='"], ["'sha256-def='"]);

    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self' 'sha256-abc='");
    expect(csp).toContain("style-src 'self' 'sha256-def='");
    expect(csp).toContain("img-src 'self'");
    expect(csp).toContain("font-src 'self'");
    expect(csp).toContain("connect-src 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("form-action 'none'");

    expect(csp).not.toContain("'unsafe-inline'");
    expect(csp).not.toContain("'unsafe-eval'");
    expect(csp).not.toContain("'unsafe-hashes'");
    expect(csp).not.toContain('data:');
    expect(csp).not.toContain('blob:');
    expect(csp).not.toContain('*');
  });
});
