import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  EXPECTED_HTML_FILES,
  EXPECTED_RESUME_FILENAME,
  EXPECTED_RESUME_SHA256,
  verifyDistArtifact,
} from '../../scripts/verify-dist.mjs';

const tempDirs: string[] = [];

const PREVIEW_ENV = { PORTFOLIO_BUILD_MODE: 'preview' };
const PROD_ORIGIN = 'https://portfolio.example';
const PROD_ENV = {
  PORTFOLIO_BUILD_MODE: 'production',
  PUBLIC_SITE_URL: PROD_ORIGIN,
  CF_PAGES_BRANCH: 'main',
};

const INDEXABLE_ROUTES = [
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
];

function createTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

function buildMinimalValidDist(
  distDir: string,
  {
    mode = 'preview',
    siteOrigin = PROD_ORIGIN,
  }: { mode?: 'preview' | 'production'; siteOrigin?: string } = {},
): void {
  const isProd = mode === 'production';

  for (const rel of EXPECTED_HTML_FILES) {
    const full = path.join(distDir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    const route =
      rel === 'index.html' ? '/' : '/' + rel.replace(/\/index\.html$/, '');
    const metaRobots =
      rel === '404.html' || !isProd
        ? '<meta name="robots" content="noindex, nofollow">'
        : '';
    const canonical =
      rel !== '404.html' && isProd
        ? `<link rel="canonical" href="${siteOrigin}${route}"><meta property="og:url" content="${siteOrigin}${route}">`
        : '';
    fs.writeFileSync(
      full,
      `<!doctype html><html lang="en"><head><title>Test</title>${metaRobots}${canonical}</head><body><main>OK</main></body></html>`,
      'utf8',
    );
  }

  fs.writeFileSync(
    path.join(distDir, EXPECTED_RESUME_FILENAME),
    Buffer.from('%PDF-1.4\n%minimal-resume-fixture\n'),
  );
  fs.writeFileSync(
    path.join(distDir, 'favicon.ico'),
    Buffer.from([0x00, 0x00, 0x01, 0x00, 0x01, 0x00]),
  );

  const headersLines = [
    '/*',
    "  Content-Security-Policy: default-src 'self'",
    '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: DENY',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
    ...(isProd ? [] : ['  X-Robots-Tag: noindex, nofollow']),
    '',
  ];
  fs.writeFileSync(path.join(distDir, '_headers'), headersLines.join('\n'), 'utf8');

  const robotsLines = isProd
    ? ['User-agent: *', 'Allow: /', '', `Sitemap: ${siteOrigin}/sitemap-index.xml`, '']
    : ['User-agent: *', 'Allow: /', ''];
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsLines.join('\n'), 'utf8');

  if (isProd) {
    fs.writeFileSync(
      path.join(distDir, 'sitemap-index.xml'),
      `<?xml version="1.0" encoding="UTF-8"?><sitemapindex><sitemap><loc>${siteOrigin}/sitemap-0.xml</loc></sitemap></sitemapindex>`,
      'utf8',
    );
    const locs = INDEXABLE_ROUTES.map((r) => `<url><loc>${siteOrigin}${r}</loc></url>`).join('');
    fs.writeFileSync(
      path.join(distDir, 'sitemap-0.xml'),
      `<?xml version="1.0" encoding="UTF-8"?><urlset>${locs}</urlset>`,
      'utf8',
    );
  }
}

function fixtureResumeHash(distDir: string): string {
  const buf = fs.readFileSync(path.join(distDir, EXPECTED_RESUME_FILENAME));
  return createHash('sha256').update(buf).digest('hex');
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('scripts/verify-dist.mjs positive and negative controls', () => {
  it('passes in preview mode and writes manifest + provenance outside dist/', () => {
    const root = createTempDir('verify-dist-preview-');
    const distDir = path.join(root, 'dist');
    const outDir = path.join(root, 'meta');
    buildMinimalValidDist(distDir, { mode: 'preview' });

    const result = verifyDistArtifact({
      distDir,
      outDir,
      env: { ...PREVIEW_ENV, GITHUB_SHA: 'abc123' },
      expectedResumeSha256: fixtureResumeHash(distDir),
    });

    expect(result.provenance.buildMode).toBe('preview');
    expect(result.provenance.commitSha).toBe('abc123');
    expect(result.manifest.fileCount).toBe(16);
    expect(fs.existsSync(path.join(outDir, 'manifest.sha256.json'))).toBe(true);
    expect(fs.existsSync(path.join(outDir, 'provenance.json'))).toBe(true);
    expect(fs.existsSync(path.join(distDir, 'manifest.sha256.json'))).toBe(false);
  });

  it('passes in production mode with exact canonical URLs and sitemap inventory', () => {
    const root = createTempDir('verify-dist-prod-');
    const distDir = path.join(root, 'dist');
    const outDir = path.join(root, 'meta');
    buildMinimalValidDist(distDir, { mode: 'production', siteOrigin: PROD_ORIGIN });

    const result = verifyDistArtifact({
      distDir,
      outDir,
      env: PROD_ENV,
      expectedResumeSha256: fixtureResumeHash(distDir),
    });

    expect(result.provenance.buildMode).toBe('production');
    expect(result.provenance.canonicalOrigin).toBe(PROD_ORIGIN);
    expect(result.manifest.fileCount).toBe(18);
  });

  it('updates file SHA-256 and manifestDigest when a deployable file changes', () => {
    const root = createTempDir('verify-dist-digest-');
    const distDir = path.join(root, 'dist');
    const outDir = path.join(root, 'meta');
    buildMinimalValidDist(distDir, { mode: 'preview' });

    const first = verifyDistArtifact({
      distDir,
      outDir,
      env: PREVIEW_ENV,
      expectedResumeSha256: fixtureResumeHash(distDir),
    });

    const aboutPath = path.join(distDir, 'about/index.html');
    fs.writeFileSync(
      aboutPath,
      fs.readFileSync(aboutPath, 'utf8').replace('OK', 'UPDATED'),
      'utf8',
    );

    const second = verifyDistArtifact({
      distDir,
      outDir,
      env: PREVIEW_ENV,
      expectedResumeSha256: fixtureResumeHash(distDir),
    });

    const firstAbout = first.manifest.files.find((f) => f.path === 'about/index.html');
    const secondAbout = second.manifest.files.find((f) => f.path === 'about/index.html');
    expect(secondAbout?.sha256).not.toBe(firstAbout?.sha256);
    expect(second.manifest.manifestDigest).not.toBe(first.manifest.manifestDigest);
  });

  it('rejects writing verification metadata inside dist/', () => {
    const root = createTempDir('verify-dist-outdir-');
    const distDir = path.join(root, 'dist');
    buildMinimalValidDist(distDir);

    expect(() =>
      verifyDistArtifact({
        distDir,
        outDir: path.join(distDir, 'meta'),
        env: PREVIEW_ENV,
        expectedResumeSha256: fixtureResumeHash(distDir),
      }),
    ).toThrow(/outside dist\//i);
  });

  it('rejects resume PDF SHA-256 mismatch independently', () => {
    const root = createTempDir('verify-dist-resume-hash-');
    const distDir = path.join(root, 'dist');
    const outDir = path.join(root, 'meta');
    buildMinimalValidDist(distDir);

    expect(() =>
      verifyDistArtifact({
        distDir,
        outDir,
        env: PREVIEW_ENV,
        expectedResumeSha256: EXPECTED_RESUME_SHA256,
      }),
    ).toThrow(/Resume PDF SHA-256 mismatch/);
  });

  it('rejects extra PDFs independently', () => {
    const root = createTempDir('verify-dist-extra-pdf-');
    const distDir = path.join(root, 'dist');
    const outDir = path.join(root, 'meta');
    buildMinimalValidDist(distDir);
    fs.writeFileSync(path.join(distDir, 'private-cert.pdf'), '%PDF-1.4', 'utf8');

    expect(() =>
      verifyDistArtifact({
        distDir,
        outDir,
        env: PREVIEW_ENV,
        expectedResumeSha256: fixtureResumeHash(distDir),
      }),
    ).toThrow(/Expected exactly one PDF/);
  });

  it('rejects disallowed extensions (.map) independently', () => {
    const root = createTempDir('verify-dist-ext-');
    const distDir = path.join(root, 'dist');
    const outDir = path.join(root, 'meta');
    buildMinimalValidDist(distDir);
    fs.writeFileSync(path.join(distDir, 'bundle.js.map'), '{}', 'utf8');

    expect(() =>
      verifyDistArtifact({
        distDir,
        outDir,
        env: PREVIEW_ENV,
        expectedResumeSha256: fixtureResumeHash(distDir),
      }),
    ).toThrow(/Disallowed file or extension/);
  });

  it('rejects unexpected hidden files and directories', () => {
    const root = createTempDir('verify-dist-hidden-');
    const distDir = path.join(root, 'dist');
    const outDir = path.join(root, 'meta');
    buildMinimalValidDist(distDir);
    fs.writeFileSync(path.join(distDir, '.DS_Store'), 'junk', 'utf8');

    expect(() =>
      verifyDistArtifact({
        distDir,
        outDir,
        env: PREVIEW_ENV,
        expectedResumeSha256: fixtureResumeHash(distDir),
      }),
    ).toThrow(/Unexpected hidden entry/);
  });

  it('rejects invalid favicon.ico header', () => {
    const root = createTempDir('verify-dist-ico-');
    const distDir = path.join(root, 'dist');
    const outDir = path.join(root, 'meta');
    buildMinimalValidDist(distDir);
    fs.writeFileSync(path.join(distDir, 'favicon.ico'), Buffer.from('not-an-ico'));

    expect(() =>
      verifyDistArtifact({
        distDir,
        outDir,
        env: PREVIEW_ENV,
        expectedResumeSha256: fixtureResumeHash(distDir),
      }),
    ).toThrow(/Invalid ICO header/);
  });

  it.each([
    ['Windows user path', 'C:\\Users\\Tanmay\\secret'],
    ['Escaped Windows user path', 'C:\\\\Users\\\\Tanmay\\\\secret'],
    ['macOS user path', '/Users/tanmay/secret'],
    ['Linux home path', '/home/runner/work/secret'],
    ['Linux root path', ' /root/.ssh/id_rsa'],
  ])('rejects %s leak independently', (_label, payload) => {
    const root = createTempDir('verify-dist-path-');
    const distDir = path.join(root, 'dist');
    const outDir = path.join(root, 'meta');
    buildMinimalValidDist(distDir);
    fs.writeFileSync(
      path.join(distDir, 'about/index.html'),
      `<html><head><meta name="robots" content="noindex, nofollow"></head><body>${payload}</body></html>`,
      'utf8',
    );

    expect(() =>
      verifyDistArtifact({
        distDir,
        outDir,
        env: PREVIEW_ENV,
        expectedResumeSha256: fixtureResumeHash(distDir),
      }),
    ).toThrow(/Leaked local path/);
  });

  it.each([
    ['CF_API_TOKEN', 'CF_API_TOKEN'],
    ['PRIVATE_KEY_BLOCK', '-----BEGIN PRIVATE KEY-----'],
  ])('rejects secret pattern %s independently', (_label, secret) => {
    const root = createTempDir('verify-dist-secret-');
    const distDir = path.join(root, 'dist');
    const outDir = path.join(root, 'meta');
    buildMinimalValidDist(distDir);
    fs.writeFileSync(
      path.join(distDir, 'about/index.html'),
      `<html><head><meta name="robots" content="noindex, nofollow"></head><body>${secret}</body></html>`,
      'utf8',
    );

    expect(() =>
      verifyDistArtifact({
        distDir,
        outDir,
        env: PREVIEW_ENV,
        expectedResumeSha256: fixtureResumeHash(distDir),
      }),
    ).toThrow(/Potential secret pattern/);
  });

  it.each([
    ['Vityarthi', 'Vityarthi'],
    ['NPTEL', 'NPTEL'],
    ['_verification', '_verification'],
    ['TODO', 'TODO'],
  ])('rejects excluded term %s independently', (_label, term) => {
    const root = createTempDir('verify-dist-term-');
    const distDir = path.join(root, 'dist');
    const outDir = path.join(root, 'meta');
    buildMinimalValidDist(distDir);
    fs.writeFileSync(
      path.join(distDir, 'about/index.html'),
      `<html><head><meta name="robots" content="noindex, nofollow"></head><body>${term}</body></html>`,
      'utf8',
    );

    expect(() =>
      verifyDistArtifact({
        distDir,
        outDir,
        env: PREVIEW_ENV,
        expectedResumeSha256: fixtureResumeHash(distDir),
      }),
    ).toThrow(/Prohibited term/);
  });

  it('rejects raw credential ID and PII patterns independently', () => {
    const root = createTempDir('verify-dist-pii-');
    const distDir = path.join(root, 'dist');
    const outDir = path.join(root, 'meta');
    buildMinimalValidDist(distDir);
    fs.writeFileSync(
      path.join(distDir, 'credentials/index.html'),
      '<html><head><meta name="robots" content="noindex, nofollow"></head><body>Credential ID: ABC-12345</body></html>',
      'utf8',
    );

    expect(() =>
      verifyDistArtifact({
        distDir,
        outDir,
        env: PREVIEW_ENV,
        expectedResumeSha256: fixtureResumeHash(distDir),
      }),
    ).toThrow(/Prohibited credential\/PII pattern/);
  });

  it('rejects prohibited PNG tEXt metadata chunk independently', () => {
    const root = createTempDir('verify-dist-png-');
    const distDir = path.join(root, 'dist');
    const outDir = path.join(root, 'meta');
    buildMinimalValidDist(distDir);

    const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const textData = Buffer.from('Comment\0leak', 'ascii');
    const lenBuf = Buffer.alloc(4);
    lenBuf.writeUInt32BE(textData.length, 0);
    const typeBuf = Buffer.from('tEXt', 'ascii');
    const crcBuf = Buffer.alloc(4);
    const iendBuf = Buffer.from([0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44, 0, 0, 0, 0]);
    fs.writeFileSync(
      path.join(distDir, 'leak.png'),
      Buffer.concat([pngSig, lenBuf, typeBuf, textData, crcBuf, iendBuf]),
    );

    expect(() =>
      verifyDistArtifact({
        distDir,
        outDir,
        env: PREVIEW_ENV,
        expectedResumeSha256: fixtureResumeHash(distDir),
      }),
    ).toThrow(/Prohibited PNG metadata chunk/);
  });

  it('rejects production canonical URL origin mismatch independently', () => {
    const root = createTempDir('verify-dist-canon-');
    const distDir = path.join(root, 'dist');
    const outDir = path.join(root, 'meta');
    buildMinimalValidDist(distDir, { mode: 'production', siteOrigin: PROD_ORIGIN });
    fs.writeFileSync(
      path.join(distDir, 'about/index.html'),
      '<!doctype html><html lang="en"><head><link rel="canonical" href="https://wrong.example/about"><meta property="og:url" content="https://wrong.example/about"></head><body>OK</body></html>',
      'utf8',
    );

    expect(() =>
      verifyDistArtifact({
        distDir,
        outDir,
        env: PROD_ENV,
        expectedResumeSha256: fixtureResumeHash(distDir),
      }),
    ).toThrow(/canonical URL mismatch/);
  });

  it('rejects mode mismatch when production build retains X-Robots-Tag noindex', () => {
    const root = createTempDir('verify-dist-mode-');
    const distDir = path.join(root, 'dist');
    const outDir = path.join(root, 'meta');
    buildMinimalValidDist(distDir, { mode: 'preview' });

    expect(() =>
      verifyDistArtifact({
        distDir,
        outDir,
        env: PROD_ENV,
        expectedResumeSha256: fixtureResumeHash(distDir),
      }),
    ).toThrow(/Production build must not emit X-Robots-Tag/);
  });
});
