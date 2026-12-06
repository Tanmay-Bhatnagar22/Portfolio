import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const distDir = path.join(repoRoot, 'dist');

describe('built static homepage and 404 integration', () => {
  it('renders dist/index.html with all 11 homepage sections in order, 9 credentials, 5 verify links, and zero dev labels', () => {
    const indexPath = path.join(distDir, 'index.html');
    expect(fs.existsSync(indexPath)).toBe(true);

    const html = fs.readFileSync(indexPath, 'utf8');
    expect(html).toContain('<html lang="en">');
    expect(html).toContain('<title>Tanmay Bhatnagar — Portfolio</title>');
    expect(html).toContain('href="#main-content"');
    expect(html).toContain('<main id="main-content"');
    expect(html).toContain('<header id="top"');
    expect(html).toContain('<footer');

    // Approved public resume View & Download actions
    expect(html).toContain('href="/Tanmay_Bhatnagar_Resume.pdf"');
    expect(html).toContain('download="Tanmay_Bhatnagar_Resume.pdf"');
    expect(html).toContain('December 5, 2026');

    // Exact homepage section ordering
    const sectionOrder = [
      'id="about"',
      'id="projects"',
      'id="skills"',
      'id="experience"',
      'id="education"',
      'id="certifications"',
      'id="resume"',
      'id="contact"',
    ];
    let lastIdx = -1;
    for (const marker of sectionOrder) {
      const idx = html.indexOf(marker);
      expect(idx, `Expected ${marker} after index ${lastIdx}`).toBeGreaterThan(lastIdx);
      lastIdx = idx;
    }

    // Canonical project order
    const tlIdx = html.indexOf('TraceLens');
    const nexisIdx = html.indexOf('Nexis', tlIdx);
    const aesoraIdx = html.indexOf('Aesora', nexisIdx);
    const eadIdx = html.indexOf('Explainable Autism Detection', aesoraIdx);
    expect(tlIdx).toBeGreaterThan(0);
    expect(nexisIdx).toBeGreaterThan(tlIdx);
    expect(aesoraIdx).toBeGreaterThan(nexisIdx);
    expect(eadIdx).toBeGreaterThan(aesoraIdx);

    // Exactly 9 credentials and 5 Verify links
    const certSection = html.slice(html.indexOf('id="certifications"'), html.indexOf('id="resume"'));
    const liMatches = certSection.match(/<li\b/g) ?? [];
    expect(liMatches).toHaveLength(9);
    const verifyMatches = certSection.match(/>Verify</g) ?? [];
    expect(verifyMatches).toHaveLength(5);

    // Contact section links
    expect(html).toContain('href="mailto:tanmaybhatnagar760@gmail.com"');

    // Static terminal output & disclosures
    expect(html).toContain('whoami');
    expect(html).toContain('ls projects/');
    expect(html).toContain('Research Prototype · Mock Inference Only');
    expect(html).toContain('Vulnerability Assessment &amp; Penetration Testing (VAPT)');
    expect(html).toContain('Virtual Internship / Training Program');
    expect(html).toContain('Vellore Institute of Technology, Bhopal');

    // No visitor-facing dev-phase labels, broken case study links, internal metadata, or excluded terms
    expect(html).not.toContain('Case study (Phase 5)');
    expect(html).not.toContain('Phase 6');
    expect(html).not.toContain('Full Skill Matrix');
    expect(html).toContain('View Technical Skills');
    expect(html).toContain('data-testid="skills-grid"');
    expect(html).toContain('lg:grid-cols-6');
    expect(html).toContain('aspect-[16/10]');
    expect(html).not.toMatch(/href="\/projects\/[a-z0-9-]+"/);
    expect(html).not.toContain('_verification');
    expect(html).not.toContain('screenshotsApproved');
    expect(html).not.toMatch(/\b(flagship|vityarthi|matlab)\b/i);
    expect(html).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net/i);
  });

  it('renders all dedicated multi-page routes with active nav aria-current and zero leaks', () => {
    const routes = [
      { file: 'about/index.html', href: '/about', title: 'About — Tanmay Bhatnagar' },
      { file: 'projects/index.html', href: '/projects', title: 'Projects — Tanmay Bhatnagar' },
      { file: 'skills/index.html', href: '/skills', title: 'Skills — Tanmay Bhatnagar' },
      { file: 'experience/index.html', href: '/experience', title: 'Experience — Tanmay Bhatnagar' },
      { file: 'credentials/index.html', href: '/credentials', title: 'Credentials — Tanmay Bhatnagar' },
      { file: 'contact/index.html', href: '/contact', title: 'Contact &amp; Resume — Tanmay Bhatnagar' },
    ];

    for (const route of routes) {
      const routePath = path.join(distDir, route.file);
      expect(fs.existsSync(routePath), `Missing ${route.file}`).toBe(true);
      const html = fs.readFileSync(routePath, 'utf8');
      expect(html).toContain(`<title>${route.title}</title>`);
      expect(html).toContain(`href="${route.href}" aria-current="page"`);
      expect(html).not.toContain('_verification');
      expect(html).not.toContain('screenshotsApproved');
    }

    const credHtml = fs.readFileSync(path.join(distDir, 'credentials/index.html'), 'utf8');
    expect(credHtml).toContain('data-testid="credentials-gallery-grid"');
    expect(credHtml).toContain('id="certificate-viewer-dialog"');
    expect(credHtml.match(/<button[^>]+data-cert-open/g) ?? []).toHaveLength(9);
    expect(credHtml.match(/class="btn-verify"/g) ?? []).toHaveLength(5);
    const credMainHtml = credHtml.slice(credHtml.indexOf('<main'));
    expect(credMainHtml).not.toMatch(/\.pdf/i);
  });

  it('renders dist/404.html with noindex metadata and recovery links', () => {
    const notFoundPath = path.join(distDir, '404.html');
    expect(fs.existsSync(notFoundPath)).toBe(true);

    const html = fs.readFileSync(notFoundPath, 'utf8');
    expect(html).toContain('<meta name="robots" content="noindex, nofollow"');
    expect(html).toContain('404 · Not Found');
    expect(html).toContain('Page not found');
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/#projects"');
    expect(html).toContain('Return to Homepage');
    expect(html).toContain('Explore Projects');
  });

  it('compiles local Tailwind CSS, Midnight Terminal tokens, and optimized Astro images', () => {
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
    expect(normalizedCss).toContain('--color-bg-page:#0b0f14');
    expect(normalizedCss).toContain('--color-text-primary:#e6edf3');
    expect(normalizedCss).toContain('geist sans');
    expect(normalizedCss).toContain('ibm plex mono');
    expect(normalizedCss).toContain('font-display:swap');
    expect(html).toMatch(/\/_astro\/home-screen\.[^"']+\.(?:avif|webp|png)/);
  });
});
