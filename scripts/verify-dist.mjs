import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const EXPECTED_RESUME_FILENAME = 'Tanmay_Bhatnagar_Resume.pdf';
export const EXPECTED_RESUME_SHA256 =
  '7e2a95f6f443b8d697630acac9d601ac1e799f9ada646a70ff7da0bac90c1f39';

export const EXPECTED_HTML_FILES = [
  '404.html',
  'about/index.html',
  'contact/index.html',
  'credentials/index.html',
  'experience/index.html',
  'index.html',
  'projects/aesora/index.html',
  'projects/explainable-autism-detection/index.html',
  'projects/index.html',
  'projects/nexis/index.html',
  'projects/tracelens/index.html',
  'skills/index.html',
];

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
];

const ALLOWED_EXTENSIONS = new Set([
  '.html',
  '.css',
  '.js',
  '.mjs',
  '.avif',
  '.webp',
  '.png',
  '.ico',
  '.woff2',
  '.pdf',
  '.txt',
  '.xml',
]);

const TEXT_EXTENSIONS = new Set(['.html', '.css', '.js', '.mjs', '.txt', '.xml']);

const SECRET_PATTERNS = [
  { label: 'CF_API_TOKEN', pattern: /\bCF_API_TOKEN\b/ },
  { label: 'CLOUDFLARE_API_TOKEN', pattern: /\bCLOUDFLARE_API_TOKEN\b/ },
  { label: 'PRIVATE_KEY_BLOCK', pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { label: 'GITHUB_CLASSIC_TOKEN', pattern: /\bghp_[A-Za-z0-9]{20,}\b/ },
  { label: 'GITHUB_FINE_GRAINED_TOKEN', pattern: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { label: 'AWS_ACCESS_KEY', pattern: /\bAKIA[0-9A-Z]{16}\b/ },
];

const PATH_LEAK_PATTERNS = [
  { label: 'WINDOWS_USER_PATH', pattern: /[A-Za-z]:\\Users\\/i },
  { label: 'ESCAPED_WINDOWS_USER_PATH', pattern: /[A-Za-z]:\\\\Users\\\\/i },
  { label: 'MACOS_USER_PATH', pattern: /\/Users\/[A-Za-z0-9._-]+/i },
  { label: 'LINUX_HOME_PATH', pattern: /\/home\/[A-Za-z0-9._-]+\//i },
  { label: 'LINUX_ROOT_PATH', pattern: /(?:^|[\s"'`(=])\/root\/[A-Za-z0-9._-]+/i },
  { label: 'ONEDRIVE_PATH', pattern: /\bOneDrive\b/i },
];

const PROHIBITED_TERM_PATTERNS = [
  { label: 'INTERNAL_VERIFICATION_KEY', pattern: /\b_verification\b/ },
  { label: 'INTERNAL_SCREENSHOT_FLAG', pattern: /\bscreenshotsApproved\b/ },
  { label: 'EXCLUDED_VITYARTHI', pattern: /\bvityarthi\b/i },
  { label: 'EXCLUDED_MATLAB', pattern: /\bmatlab\b/i },
  { label: 'EXCLUDED_NPTEL', pattern: /\bnptel\b/i },
  { label: 'EXCLUDED_GITHUB_RESUME_AUTO', pattern: /github\s+resume\s+automation/i },
  { label: 'EXCLUDED_FLAGSHIP', pattern: /\bflagship\b/i },
  { label: 'DEV_PLACEHOLDER', pattern: /\b(?:TODO|PENDING|TBD|FIXME)\b/ },
  {
    label: 'EXTERNAL_FONT_OR_TRACKER',
    pattern:
      /fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net|googletagmanager\.com|google-analytics\.com/i,
  },
];

const CREDENTIAL_ID_AND_PII_PATTERNS = [
  { label: 'RAW_CREDENTIAL_ID_LABEL', pattern: /\b(?:Credential|Certificate)\s+ID\s*:/i },
  { label: 'RAW_ROLL_OR_REG_NUMBER', pattern: /\b(?:Roll|Registration)\s+(?:No\.?|Number)\s*:/i },
  { label: 'NPTEL_ROLL_FORMAT', pattern: /\bNPTEL\d{2}[A-Z]{2}\d{6,}\b/ },
];

const PHONE_PATTERN = /(?:\+91[\s-]?)?[6-9]\d{9}\b|\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/;

function comparePosixPaths(a, b) {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

function sha256Buffer(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

function routeFromHtmlPath(relPath) {
  if (relPath === 'index.html') return '/';
  if (relPath === '404.html') return '/404';
  return '/' + relPath.replace(/\/index\.html$/, '');
}

export function resolveExpectedSeoMode(env = process.env) {
  const rawMode = (env.PORTFOLIO_BUILD_MODE ?? '').trim().toLowerCase();
  if (rawMode && rawMode !== 'preview' && rawMode !== 'production') {
    throw new Error(`Invalid PORTFOLIO_BUILD_MODE: "${rawMode}".`);
  }

  const cfBranch = (env.CF_PAGES_BRANCH ?? '').trim();
  if (rawMode === 'production') {
    if (cfBranch && cfBranch !== 'main') {
      throw new Error(
        `PORTFOLIO_BUILD_MODE=production is not permitted on non-main CF_PAGES_BRANCH="${cfBranch}".`,
      );
    }
    const rawOrigin = (env.PUBLIC_SITE_URL ?? '').trim();
    if (!rawOrigin) {
      throw new Error('PUBLIC_SITE_URL is required when PORTFOLIO_BUILD_MODE=production.');
    }
    const parsed = new URL(rawOrigin);
    if (
      parsed.protocol !== 'https:' ||
      !parsed.hostname ||
      parsed.username !== '' ||
      parsed.password !== '' ||
      parsed.pathname !== '/' ||
      parsed.search !== '' ||
      parsed.hash !== ''
    ) {
      throw new Error(`Invalid PUBLIC_SITE_URL: "${rawOrigin}".`);
    }
    return { mode: 'production', indexable: true, siteOrigin: parsed.origin };
  }

  return { mode: 'preview', indexable: false, siteOrigin: null };
}

function checkImageMetadata(relPath, buf, errors) {
  const ext = path.extname(relPath).toLowerCase();

  if (ext === '.png') {
    const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    if (buf.length < 8 || !buf.subarray(0, 8).equals(sig)) {
      errors.push(`Invalid PNG signature: ${relPath}`);
      return;
    }
    let offset = 8;
    while (offset + 12 <= buf.length) {
      const length = buf.readUInt32BE(offset);
      const type = buf.subarray(offset + 4, offset + 8).toString('ascii');
      if (['tEXt', 'iTXt', 'zTXt', 'eXIf'].includes(type)) {
        errors.push(`Prohibited PNG metadata chunk "${type}" in ${relPath}`);
      }
      offset += 12 + length;
      if (type === 'IEND') break;
    }
    return;
  }

  if (ext === '.webp') {
    if (
      buf.length < 12 ||
      buf.subarray(0, 4).toString('ascii') !== 'RIFF' ||
      buf.subarray(8, 12).toString('ascii') !== 'WEBP'
    ) {
      errors.push(`Invalid WebP header: ${relPath}`);
      return;
    }
    let offset = 12;
    while (offset + 8 <= buf.length) {
      const fourcc = buf.subarray(offset, offset + 4).toString('ascii');
      const chunkSize = buf.readUInt32LE(offset + 4);
      if (fourcc === 'EXIF' || fourcc === 'XMP ') {
        errors.push(`Prohibited WebP metadata chunk "${fourcc.trim()}" in ${relPath}`);
      }
      offset += 8 + chunkSize + (chunkSize % 2);
    }
    return;
  }

  if (ext === '.avif') {
    if (buf.includes(Buffer.from('Exif\0\0', 'ascii'))) {
      errors.push(`Prohibited EXIF metadata marker in ${relPath}`);
    }
    if (buf.includes(Buffer.from('http://ns.adobe.com/xap/1.0/', 'ascii'))) {
      errors.push(`Prohibited XMP metadata marker in ${relPath}`);
    }
  }
}

function collectDistFiles(distDir, errors) {
  const entries = [];

  const walk = (currentDir) => {
    const dirents = fs.readdirSync(currentDir);
    for (const name of dirents) {
      const fullPath = path.join(currentDir, name);
      const relPath = path.relative(distDir, fullPath).replace(/\\/g, '/');
      const stat = fs.lstatSync(fullPath);

      if (stat.isSymbolicLink()) {
        errors.push(`Prohibited symbolic link in dist/: ${relPath}`);
        continue;
      }

      if (name.startsWith('.')) {
        errors.push(`Unexpected hidden entry in dist/: ${relPath}`);
        continue;
      }

      if (stat.isDirectory()) {
        if (name === 'node_modules' || name === 'Portfolio-Assets') {
          errors.push(`Prohibited directory in dist/: ${relPath}`);
          continue;
        }
        walk(fullPath);
        continue;
      }

      if (!stat.isFile()) {
        errors.push(`Unexpected non-file entry in dist/: ${relPath}`);
        continue;
      }

      entries.push({ fullPath, relPath, size: stat.size });
    }
  };

  walk(distDir);
  entries.sort((a, b) => comparePosixPaths(a.relPath, b.relPath));
  return entries;
}

export function verifyDistArtifact({
  distDir = path.resolve(process.cwd(), 'dist'),
  outDir = path.resolve(process.cwd(), 'verification-artifacts'),
  env = process.env,
  expectedResumeSha256 = EXPECTED_RESUME_SHA256,
  writeArtifacts = true,
} = {}) {
  const resolvedDist = path.resolve(distDir);
  const resolvedOut = path.resolve(outDir);

  if (
    resolvedOut === resolvedDist ||
    resolvedOut.startsWith(resolvedDist + path.sep)
  ) {
    throw new Error('Verification metadata output directory must be outside dist/.');
  }

  if (!fs.existsSync(resolvedDist) || !fs.statSync(resolvedDist).isDirectory()) {
    throw new Error(`Missing build directory: ${resolvedDist}`);
  }

  const seoConfig = resolveExpectedSeoMode(env);
  const errors = [];
  const files = collectDistFiles(resolvedDist, errors);
  const manifestEntries = [];
  const htmlFiles = [];
  const pdfFiles = [];

  for (const file of files) {
    const ext = path.extname(file.relPath).toLowerCase();
    const isHeaders = file.relPath === '_headers';

    if (!isHeaders && !ALLOWED_EXTENSIONS.has(ext)) {
      errors.push(`Disallowed file or extension in dist/: ${file.relPath}`);
    }

    const buf = fs.readFileSync(file.fullPath);
    const sha256 = sha256Buffer(buf);
    manifestEntries.push({ path: file.relPath, size: file.size, sha256 });

    if (ext === '.html') {
      htmlFiles.push(file.relPath);
    }

    if (ext === '.pdf') {
      pdfFiles.push({ relPath: file.relPath, sha256 });
    }

    if (ext === '.png' || ext === '.webp' || ext === '.avif') {
      checkImageMetadata(file.relPath, buf, errors);
    }

    if (isHeaders || TEXT_EXTENSIONS.has(ext)) {
      const text = buf.toString('utf8');

      for (const rule of SECRET_PATTERNS) {
        if (rule.pattern.test(text)) {
          errors.push(`Potential secret pattern (${rule.label}) in ${file.relPath}`);
        }
      }
      for (const rule of PATH_LEAK_PATTERNS) {
        if (rule.pattern.test(text)) {
          errors.push(`Leaked local path (${rule.label}) in ${file.relPath}`);
        }
      }
      for (const rule of PROHIBITED_TERM_PATTERNS) {
        if (rule.pattern.test(text)) {
          errors.push(`Prohibited term (${rule.label}) in ${file.relPath}`);
        }
      }

      if (ext === '.html') {
        const visibleHtml = text
          .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
          .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');
        for (const rule of CREDENTIAL_ID_AND_PII_PATTERNS) {
          if (rule.pattern.test(visibleHtml)) {
            errors.push(`Prohibited credential/PII pattern (${rule.label}) in ${file.relPath}`);
          }
        }
        if (PHONE_PATTERN.test(visibleHtml)) {
          errors.push(`Potential personal phone number in ${file.relPath}`);
        }
      }
    }
  }

  // Exact HTML route inventory
  const actualHtmlSorted = [...htmlFiles].sort(comparePosixPaths);
  const expectedHtmlSorted = [...EXPECTED_HTML_FILES].sort(comparePosixPaths);
  if (JSON.stringify(actualHtmlSorted) !== JSON.stringify(expectedHtmlSorted)) {
    errors.push(
      `HTML route inventory mismatch. Expected ${expectedHtmlSorted.length} routes, found ${actualHtmlSorted.length}.`,
    );
  }

  // Exactly one approved public resume PDF
  if (
    pdfFiles.length !== 1 ||
    pdfFiles[0].relPath !== EXPECTED_RESUME_FILENAME
  ) {
    errors.push(
      `Expected exactly one PDF (${EXPECTED_RESUME_FILENAME}), found: ${pdfFiles.map((p) => p.relPath).join(', ') || 'none'}`,
    );
  } else if (pdfFiles[0].sha256 !== expectedResumeSha256) {
    errors.push(
      `Resume PDF SHA-256 mismatch: expected ${expectedResumeSha256}, got ${pdfFiles[0].sha256}`,
    );
  }

  // Approved favicon ICO header
  const faviconPath = path.join(resolvedDist, 'favicon.ico');
  if (!fs.existsSync(faviconPath)) {
    errors.push('Missing dist/favicon.ico');
  } else {
    const icoBytes = fs.readFileSync(faviconPath);
    if (
      icoBytes.length < 6 ||
      !icoBytes.subarray(0, 4).equals(Buffer.from([0x00, 0x00, 0x01, 0x00]))
    ) {
      errors.push('Invalid ICO header on dist/favicon.ico');
    }
  }

  // Security headers & mode consistency
  const headersPath = path.join(resolvedDist, '_headers');
  if (!fs.existsSync(headersPath)) {
    errors.push('Missing dist/_headers');
  } else {
    const headersText = fs.readFileSync(headersPath, 'utf8');
    for (const required of [
      'Content-Security-Policy:',
      'X-Content-Type-Options: nosniff',
      'X-Frame-Options: DENY',
      'Referrer-Policy: strict-origin-when-cross-origin',
      'Permissions-Policy: camera=(), microphone=(), geolocation=()',
    ]) {
      if (!headersText.includes(required)) {
        errors.push(`Missing required header "${required}" in dist/_headers`);
      }
    }
    const hasNoindexHeader = headersText.includes('X-Robots-Tag: noindex, nofollow');
    if (seoConfig.indexable && hasNoindexHeader) {
      errors.push('Production build must not emit X-Robots-Tag: noindex, nofollow in dist/_headers');
    }
    if (!seoConfig.indexable && !hasNoindexHeader) {
      errors.push('Preview build must emit X-Robots-Tag: noindex, nofollow in dist/_headers');
    }
  }

  // Robots, sitemap, and HTML indexing consistency
  const robotsPath = path.join(resolvedDist, 'robots.txt');
  const sitemapIndexPath = path.join(resolvedDist, 'sitemap-index.xml');
  const sitemap0Path = path.join(resolvedDist, 'sitemap-0.xml');
  if (!fs.existsSync(robotsPath)) {
    errors.push('Missing dist/robots.txt');
  } else {
    const robotsText = fs.readFileSync(robotsPath, 'utf8');
    if (seoConfig.indexable && seoConfig.siteOrigin) {
      if (!robotsText.includes(`Sitemap: ${seoConfig.siteOrigin}/sitemap-index.xml`)) {
        errors.push('Production dist/robots.txt missing expected Sitemap directive');
      }
      if (!fs.existsSync(sitemapIndexPath)) {
        errors.push('Production build missing dist/sitemap-index.xml');
      } else {
        const sitemapIndexXml = fs.readFileSync(sitemapIndexPath, 'utf8');
        if (!sitemapIndexXml.includes(`${seoConfig.siteOrigin}/sitemap-0.xml`)) {
          errors.push('Production dist/sitemap-index.xml missing expected origin sitemap-0.xml reference');
        }
      }
      if (!fs.existsSync(sitemap0Path)) {
        errors.push('Production build missing dist/sitemap-0.xml');
      } else {
        const sitemapXml = fs.readFileSync(sitemap0Path, 'utf8');
        const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
        const expectedLocs = EXPECTED_INDEXABLE_ROUTES.map((r) => `${seoConfig.siteOrigin}${r}`);
        const actualSorted = [...new Set(locs)].sort(comparePosixPaths);
        const expectedSorted = [...expectedLocs].sort(comparePosixPaths);
        if (
          locs.length !== expectedLocs.length ||
          JSON.stringify(actualSorted) !== JSON.stringify(expectedSorted)
        ) {
          errors.push('Production dist/sitemap-0.xml route inventory or origin mismatch');
        }
        if (sitemapXml.includes('/404')) {
          errors.push('Production dist/sitemap-0.xml must not include /404');
        }
      }
    } else {
      if (robotsText.includes('Sitemap:')) {
        errors.push('Preview dist/robots.txt must not include Sitemap directive');
      }
      if (fs.existsSync(sitemapIndexPath)) {
        errors.push('Preview build must not emit dist/sitemap-index.xml');
      }
      if (fs.existsSync(sitemap0Path)) {
        errors.push('Preview build must not emit dist/sitemap-0.xml');
      }
    }
  }

  for (const relHtml of htmlFiles) {
    const html = fs.readFileSync(path.join(resolvedDist, relHtml), 'utf8');
    const route = routeFromHtmlPath(relHtml);
    const hasNoindexMeta = html.includes('<meta name="robots" content="noindex, nofollow"');
    const canonicalMatches = [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/gi)];
    const ogUrlMatches = [...html.matchAll(/<meta\s+property="og:url"\s+content="([^"]+)"/gi)];

    if (relHtml === '404.html') {
      if (!hasNoindexMeta) errors.push('dist/404.html missing noindex meta tag');
      if (canonicalMatches.length > 0) errors.push('dist/404.html must not contain canonical link');
      if (ogUrlMatches.length > 0) errors.push('dist/404.html must not contain og:url');
    } else if (seoConfig.indexable && seoConfig.siteOrigin) {
      const expectedCanonical = `${seoConfig.siteOrigin}${route}`;
      if (hasNoindexMeta) errors.push(`Production ${relHtml} must not contain noindex meta tag`);
      if (canonicalMatches.length !== 1 || canonicalMatches[0][1] !== expectedCanonical) {
        errors.push(
          `Production ${relHtml} canonical URL mismatch (expected ${expectedCanonical})`,
        );
      }
      if (ogUrlMatches.length !== 1 || ogUrlMatches[0][1] !== expectedCanonical) {
        errors.push(
          `Production ${relHtml} og:url mismatch (expected ${expectedCanonical})`,
        );
      }
    } else {
      if (!hasNoindexMeta) errors.push(`Preview ${relHtml} missing noindex meta tag`);
      if (canonicalMatches.length > 0) errors.push(`Preview ${relHtml} must not contain canonical link`);
      if (ogUrlMatches.length > 0) errors.push(`Preview ${relHtml} must not contain og:url`);
    }
  }

  if (errors.length > 0) {
    const err = new Error(
      `Artifact verification failed (${errors.length} violation(s)):\n- ${errors.join('\n- ')}`,
    );
    err.violations = errors;
    throw err;
  }

  const canonicalLines = manifestEntries.map((e) => `${e.sha256}  ${e.path}\n`).join('');
  const manifestDigest = sha256Buffer(Buffer.from(canonicalLines, 'utf8'));
  const totalBytes = manifestEntries.reduce((sum, e) => sum + e.size, 0);

  const manifest = {
    schemaVersion: 1,
    fileCount: manifestEntries.length,
    totalBytes,
    manifestDigest,
    files: manifestEntries,
  };

  const provenance = {
    schemaVersion: 1,
    repository: env.GITHUB_REPOSITORY ?? 'local',
    workflow: env.GITHUB_WORKFLOW ?? 'local',
    runId: env.GITHUB_RUN_ID ?? 'local',
    runAttempt: env.GITHUB_RUN_ATTEMPT ?? '1',
    commitSha: env.GITHUB_SHA ?? 'local',
    branch: env.GITHUB_REF_NAME ?? env.CF_PAGES_BRANCH ?? 'local',
    event: env.GITHUB_EVENT_NAME ?? 'local',
    buildMode: seoConfig.mode,
    canonicalOrigin: seoConfig.siteOrigin,
    manifestDigest,
    fileCount: manifestEntries.length,
    totalBytes,
    generatedAt: new Date().toISOString(),
    limitations:
      'Pattern-based privacy scanning does not guarantee detection of every possible secret or hidden metadata format; manual owner visual inspection remains required.',
  };

  if (writeArtifacts) {
    fs.mkdirSync(resolvedOut, { recursive: true });
    fs.writeFileSync(
      path.join(resolvedOut, 'manifest.sha256.json'),
      JSON.stringify(manifest, null, 2) + '\n',
      'utf8',
    );
    fs.writeFileSync(
      path.join(resolvedOut, 'provenance.json'),
      JSON.stringify(provenance, null, 2) + '\n',
      'utf8',
    );
  }

  return { manifest, provenance };
}

function main() {
  const args = process.argv.slice(2);
  let distDir = path.resolve(process.cwd(), 'dist');
  let outDir = path.resolve(process.cwd(), 'verification-artifacts');

  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--dist' && args[i + 1]) {
      distDir = path.resolve(args[++i]);
    } else if (args[i] === '--out-dir' && args[i + 1]) {
      outDir = path.resolve(args[++i]);
    }
  }

  const { manifest, provenance } = verifyDistArtifact({ distDir, outDir });
  console.log(
    `[verify-dist] PASS: ${manifest.fileCount} files, ${manifest.totalBytes} bytes, mode=${provenance.buildMode}, manifestDigest=${manifest.manifestDigest}`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    main();
  } catch (err) {
    console.error(`[verify-dist] FAIL: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
