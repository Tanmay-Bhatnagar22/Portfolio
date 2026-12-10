import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const distDir = path.join(repoRoot, 'dist');

describe('built static homepage and 404 integration', () => {
  it('renders dist/index.html with all 11 homepage sections in order, 6 approved public credentials, 5 verify links, and zero dev labels', () => {
    const indexPath = path.join(distDir, 'index.html');
    expect(fs.existsSync(indexPath)).toBe(true);

    const html = fs.readFileSync(indexPath, 'utf8');
    expect(html).toContain('<html lang="en">');
    expect(html).toContain('<title>Tanmay Bhatnagar — Portfolio</title>');
    expect(html).toContain('<link rel="icon" href="/favicon.ico" sizes="any">');
    expect(fs.existsSync(path.join(distDir, 'favicon.ico'))).toBe(true);
    const faviconBytes = fs.readFileSync(path.join(distDir, 'favicon.ico'));
    expect(faviconBytes.subarray(0, 4).equals(Buffer.from([0, 0, 1, 0]))).toBe(true);
    expect(html).toContain('href="#main-content"');
    expect(html).toContain('<main id="main-content"');
    expect(html).toContain('id="top"');
    expect(html).toContain('<header');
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

    // Exactly 6 credentials and 5 Verify links
    const certSection = html.slice(html.indexOf('id="certifications"'), html.indexOf('id="resume"'));
    const liMatches = certSection.match(/<li\b/g) ?? [];
    expect(liMatches).toHaveLength(6);
    const verifyMatches = certSection.match(/>Verify</g) ?? [];
    expect(verifyMatches).toHaveLength(5);

    // Contact section links
    expect(html).toContain('href="mailto:tanmaybhatnagar760@gmail.com"');

    // Static terminal output & disclosures
    expect(html).toContain('whoami');
    expect(html).toContain('ls projects/');
    expect(html).toContain('Academic Research Prototype');
    expect(html).toContain('Vulnerability Assessment &amp; Penetration Testing (VAPT)');
    expect(html).toContain('Virtual Internship / Training Program');
    expect(html).toContain('Vellore Institute of Technology, Bhopal');

    // No visitor-facing dev-phase labels, internal metadata, or excluded terms
    expect(html).not.toContain('Case study (Phase 5)');
    expect(html).not.toContain('Phase 6');
    expect(html).not.toContain('Full Skill Matrix');
    expect(html).toContain('View Technical Skills');
    expect(html).toContain('data-testid="skills-grid"');
    expect(html).toContain('lg:grid-cols-6');
    expect(html).toContain('aspect-[16/10]');
    for (const slug of [
      'tracelens',
      'nexis',
      'aesora',
      'explainable-autism-detection',
    ]) {
      expect(html).toContain(`href="/projects/${slug}"`);
    }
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
    expect(credHtml.match(/<article\b/g) ?? []).toHaveLength(6);
    expect(credHtml.match(/<button[^>]+data-cert-open/g) ?? []).toHaveLength(12);
    expect(credHtml.match(/class="btn-verify"/g) ?? []).toHaveLength(5);
    const credMainHtml = credHtml.slice(credHtml.indexOf('<main'));
    expect(credMainHtml).not.toMatch(/\.pdf/i);
    expect(credMainHtml).not.toMatch(/\bnptel\b/i);

    const aboutHtml = fs.readFileSync(path.join(distDir, 'about/index.html'), 'utf8');
    expect(aboutHtml).not.toContain('Engineering Philosophy');
    expect(aboutHtml).toContain('Selected Work');

    const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    expect(indexHtml).not.toContain('Midnight Terminal · Technical Editorial');
    expect(indexHtml).not.toContain('Engineering Philosophy');
    expect(indexHtml).not.toMatch(/formspree/i);
    expect(indexHtml).toMatch(/<h2[^>]*id="projects-heading"[^>]*>/);
    expect(indexHtml).toMatch(/<h3[^>]*id="showcase-tracelens-heading"[^>]*>/);
    expect(indexHtml).toMatch(/<h3[^>]*id="project-nexis-heading"[^>]*>/);
    expect(indexHtml).toMatch(/<h3[^>]*id="project-aesora-heading"[^>]*>/);
    expect(indexHtml).toMatch(/<h3[^>]*id="project-explainable-autism-detection-heading"[^>]*>/);
    const footerHtml = indexHtml.slice(indexHtml.indexOf('<footer'));
    expect(footerHtml).not.toContain('href="/about"');
    expect(footerHtml).toContain('href="#top"');

    const projectsHtml = fs.readFileSync(path.join(distDir, 'projects/index.html'), 'utf8');
    expect(projectsHtml).toMatch(/<h1[^>]*id="projects-page-heading"[^>]*>/);
    expect(projectsHtml).toMatch(/<h2[^>]*id="showcase-tracelens-heading"[^>]*>/);
    expect(projectsHtml).toMatch(/<h2[^>]*id="project-nexis-heading"[^>]*>/);
    expect(projectsHtml).toMatch(/<h2[^>]*id="project-aesora-heading"[^>]*>/);
    expect(projectsHtml).toMatch(/<h2[^>]*id="project-explainable-autism-detection-heading"[^>]*>/);
    expect(projectsHtml).not.toMatch(/<h3\b/);
    expect(projectsHtml).toContain('sizes="40px"');
    expect(projectsHtml).toMatch(/tracelens\.[^"'\s]+\.avif\s+80w/);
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

  it('renders all 4 project case study pages (12 total static HTML pages) with required disclosures and screenshots', () => {
    const htmlFiles: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.name.endsWith('.html')) htmlFiles.push(full);
      }
    };
    walk(distDir);
    expect(htmlFiles).toHaveLength(12);

    const expectedProjects = [
      { slug: 'tracelens', name: 'TraceLens', shots: 7 },
      { slug: 'nexis', name: 'Nexis', shots: 4 },
      { slug: 'aesora', name: 'Aesora', shots: 3 },
      {
        slug: 'explainable-autism-detection',
        name: 'Explainable Autism Detection',
        shots: 3,
      },
    ];

    for (const proj of expectedProjects) {
      const filePath = path.join(distDir, 'projects', proj.slug, 'index.html');
      expect(fs.existsSync(filePath), `Missing ${filePath}`).toBe(true);
      const html = fs.readFileSync(filePath, 'utf8');

      expect(html).toContain(`<title>${proj.name} Case Study — Tanmay Bhatnagar</title>`);
      expect(html).toContain('href="/projects" aria-current="page"');
      expect(html).toContain('id="overview"');
      expect(html).toContain('id="architecture"');
      expect(html).toContain('id="functionality"');
      expect(html).toContain('id="decisions"');
      expect(html).toContain('id="screenshots"');
      expect(html).toContain('id="stack"');
      expect(html).toContain('id="security"');
      expect(html).toContain('id="testing"');
      expect(html).toContain('id="limitations"');
      expect(html).toContain('id="explore"');
      expect(html).toContain('data-architecture-root');
      if (proj.slug === 'tracelens') {
        expect(html).toContain('sizes="48px"');
        expect(html).toMatch(/tracelens\.[^"'\s]+\.avif\s+96w/);
      }
      const archSection = html.slice(html.indexOf('data-architecture-root'), html.indexOf('id="functionality"'));
      const connectorSvgs = archSection.match(/<svg\b[^>]*>/g) ?? [];
      expect(connectorSvgs.length).toBeGreaterThan(0);
      for (const svgTag of connectorSvgs) {
        expect(svgTag).toContain('aria-hidden="true"');
        expect(svgTag).toContain('focusable="false"');
      }
      expect(html).toContain('data-decisions-list');
      expect(html).toContain('data-case-study-nav');
      expect(html).toContain('href="#decisions"');
      if (proj.slug === 'tracelens') {
        expect(html).toContain('id="metadata-privacy-lab"');
        expect(html).toContain('data-lab-root');
        expect(html).toContain('href="#metadata-privacy-lab"');
        expect(html).toContain('sample-photo.jpg');
        expect(html).not.toMatch(/<input[^>]+type=["']file["']/i);
      } else {
        expect(html).not.toContain('id="metadata-privacy-lab"');
        expect(html).not.toContain('data-lab-root');
        expect(html).not.toContain('sample-photo.jpg');
      }
      expect(html).toContain('id="screenshot-viewer-dialog"');
      expect(html.match(/<button[^>]+data-screenshot-open/g) ?? []).toHaveLength(proj.shots * 2);
      expect(html).toContain('Historical Repository Evidence (Not Newly Executed)');
      expect(html).not.toContain('_verification');
      expect(html).not.toContain('screenshotsApproved');
      expect(html).not.toMatch(/\b(flagship|vityarthi|matlab)\b/i);
      expect(html).not.toMatch(/[A-Za-z]:\\Users\\/i);
    }

    // Confirm no unapproved routes were generated
    for (const forbidden of ['notes', 'journal', 'blog', 'architecture', 'decisions', 'lab']) {
      expect(fs.existsSync(path.join(distDir, forbidden))).toBe(false);
    }

    const tracelensHtml = fs.readFileSync(path.join(distDir, 'projects/tracelens/index.html'), 'utf8');
    expect(tracelensHtml).toContain('TRACE-01');
    expect(tracelensHtml).toContain('TRACE-02');
    expect(tracelensHtml).toContain('TRACE-03');
    expect(tracelensHtml).toContain('arch-node-tl-container');

    const nexisHtml = fs.readFileSync(path.join(distDir, 'projects/nexis/index.html'), 'utf8');
    expect(nexisHtml).toContain('NEXIS-01');
    expect(nexisHtml).toContain('NEXIS-02');
    expect(nexisHtml).toContain('NEXIS-03');
    expect(nexisHtml).toContain('arch-node-nx-monitor');

    const aesoraHtml = fs.readFileSync(path.join(distDir, 'projects/aesora/index.html'), 'utf8');
    expect(aesoraHtml).toContain('AESORA-01');
    expect(aesoraHtml).toContain('AESORA-02');
    expect(aesoraHtml).toContain('AESORA-03');
    expect(aesoraHtml).toContain('Audit status');
    expect(aesoraHtml).toContain('Aesora has not undergone an independent professional cryptographic security audit.');

    const eadHtml = fs.readFileSync(
      path.join(distDir, 'projects/explainable-autism-detection/index.html'),
      'utf8',
    );
    expect(eadHtml).toContain('EAD-01');
    expect(eadHtml).toContain('EAD-02');
    expect(eadHtml).toContain('EAD-03');
    expect(eadHtml).toContain('Academic Research Prototype');
    expect(eadHtml).toContain('Current development scope');
    expect(eadHtml).toContain('simulated inference outputs');
  });
});
