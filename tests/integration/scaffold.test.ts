import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const distDir = path.join(repoRoot, 'dist');

// Foundation-stage integration checks for the temporary static scaffold.
// Update these assertions when the full homepage and interactive terminal are implemented.
describe('built static scaffold integration', () => {
  it('renders dist/index.html with expected metadata, classes, and zero scripts', () => {
    const indexPath = path.join(distDir, 'index.html');
    expect(fs.existsSync(indexPath)).toBe(true);

    const html = fs.readFileSync(indexPath, 'utf8');
    expect(html).toContain('<html lang="en">');
    expect(html).toContain('name="viewport"');
    expect(html).toContain('<title>Portfolio — Foundation Initialization</title>');
    expect(html).toContain('<h1>Portfolio — Local Astro Foundation Initialization</h1>');
    expect(html).toContain('bg-canvas');
    expect(html).toContain('text-primary');
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/https?:\/\/|\/\//i);
    expect(html).not.toContain('ReactProbe');
    expect(fs.existsSync(path.join(distDir, 'p2-t03-verify'))).toBe(false);
    expect(fs.existsSync(path.join(distDir, '__p2_t03_verify'))).toBe(false);
  });

  it('compiles and links local Tailwind CSS with approved semantic tokens', () => {
    const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    const stylesheetMatches = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/gi)];
    expect(stylesheetMatches.length).toBeGreaterThanOrEqual(1);

    let combinedCss = '';
    for (const match of stylesheetMatches) {
      const href = match[1];
      expect(href.startsWith('/')).toBe(true);
      const cssPath = path.join(distDir, href.replace(/^\/+/, ''));
      expect(fs.existsSync(cssPath), `Missing stylesheet ${cssPath}`).toBe(true);
      combinedCss += fs.readFileSync(cssPath, 'utf8');
    }

    const normalizedCss = combinedCss.toLowerCase();
    expect(normalizedCss).toContain('.bg-canvas');
    expect(normalizedCss).toContain('.text-primary');
    expect(normalizedCss).toContain('--color-bg-page:#0b0f14');
    expect(normalizedCss).toContain('--color-text-primary:#e6edf3');
  });
});
