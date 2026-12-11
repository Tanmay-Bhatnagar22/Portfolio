import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { crc32, deflateRawSync } from 'node:zlib';
import { parse } from 'yaml';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  EXPECTED_HTML_FILES,
  EXPECTED_RESUME_FILENAME,
  verifyDistArtifact,
} from '../../scripts/verify-dist.mjs';
import {
  downloadAndVerifyArchive,
  EXPECTED_CONFIRMATION,
  EXPECTED_OWNER,
  EXPECTED_REPOSITORY,
  runCli,
  validateAndExtractZip,
  validateCiRunAndArtifacts,
  verifyDownloadedBundle,
} from '../../scripts/verify-deployment.mjs';

const tempDirs: string[] = [];
const SAMPLE_SHA = '5dd62788d9ca2d526f23b9c9cb7d18aec64d4074';
const ALT_SHA = '0f441091b78c55993c802e18fcae3761bdcc7c3d';
const PROD_ORIGIN = 'https://portfolio.example';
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

function buildSyntheticZip(
  entries: Array<{ name: string; content: Buffer | string; unixMode?: number; deflate?: boolean; declaredSize?: number }>,
): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const dataBuf = Buffer.isBuffer(entry.content)
      ? entry.content
      : Buffer.from(entry.content, 'utf8');

    const method = entry.deflate ? 8 : 0;
    const flags = entry.deflate ? 8 : 0;
    const payload = entry.deflate ? deflateRawSync(dataBuf) : dataBuf;
    const uncompressedSize = entry.declaredSize ?? dataBuf.length;
    const crc = crc32(dataBuf);
    const descriptor = Buffer.alloc(entry.deflate ? 16 : 0);
    if (entry.deflate) {
      descriptor.writeUInt32LE(0x08074b50);
      descriptor.writeUInt32LE(crc, 4);
      descriptor.writeUInt32LE(payload.length, 8);
      descriptor.writeUInt32LE(uncompressedSize, 12);
    }

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(flags, 6);
    localHeader.writeUInt16LE(method, 8);
    if (!entry.deflate) {
      localHeader.writeUInt32LE(crc, 14);
      localHeader.writeUInt32LE(payload.length, 18);
      localHeader.writeUInt32LE(uncompressedSize, 22);
    }
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, payload, descriptor);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(0x031e, 4); // Unix creator
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(flags, 8);
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(payload.length, 20);
    centralHeader.writeUInt32LE(uncompressedSize, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    const mode = entry.unixMode ?? 0o100644;
    centralHeader.writeUInt32LE((mode << 16) >>> 0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + payload.length + descriptor.length;
  }

  const cdBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);

  return Buffer.concat([...localParts, cdBuf, eocd]);
}

function buildProductionBundle(root: string, mode: 'preview' | 'production' = 'production') {
  const distDir = path.join(root, 'downloaded-dist');
  const metaDir = path.join(root, 'downloaded-meta');
  const isProd = mode === 'production';

  for (const rel of EXPECTED_HTML_FILES) {
    const full = path.join(distDir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    const route = rel === 'index.html' ? '/' : '/' + rel.replace(/\/index\.html$/, '');
    const metaRobots =
      rel === '404.html' || !isProd
        ? '<meta name="robots" content="noindex, nofollow">'
        : '';
    const canonical =
      rel !== '404.html' && isProd
        ? `<link rel="canonical" href="${PROD_ORIGIN}${route}"><meta property="og:url" content="${PROD_ORIGIN}${route}">`
        : '';
    fs.writeFileSync(
      full,
      `<!doctype html><html lang="en"><head><title>Test</title>${metaRobots}${canonical}</head><body><main>OK</main></body></html>`,
      'utf8',
    );
  }

  const realResume = fs.readFileSync(
    path.resolve(process.cwd(), 'public', EXPECTED_RESUME_FILENAME),
  );
  fs.writeFileSync(path.join(distDir, EXPECTED_RESUME_FILENAME), realResume);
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
    ? ['User-agent: *', 'Allow: /', '', `Sitemap: ${PROD_ORIGIN}/sitemap-index.xml`, '']
    : ['User-agent: *', 'Allow: /', ''];
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsLines.join('\n'), 'utf8');

  if (isProd) {
    fs.writeFileSync(
      path.join(distDir, 'sitemap-index.xml'),
      `<?xml version="1.0" encoding="UTF-8"?><sitemapindex><sitemap><loc>${PROD_ORIGIN}/sitemap-0.xml</loc></sitemap></sitemapindex>`,
      'utf8',
    );
    const locs = INDEXABLE_ROUTES.map((r) => `<url><loc>${PROD_ORIGIN}${r}</loc></url>`).join('');
    fs.writeFileSync(
      path.join(distDir, 'sitemap-0.xml'),
      `<?xml version="1.0" encoding="UTF-8"?><urlset>${locs}</urlset>`,
      'utf8',
    );
  }

  verifyDistArtifact({
    distDir,
    outDir: metaDir,
    env: {
      PORTFOLIO_BUILD_MODE: mode,
      ...(isProd ? { PUBLIC_SITE_URL: PROD_ORIGIN } : {}),
      CF_PAGES_BRANCH: 'main',
      GITHUB_REPOSITORY: EXPECTED_REPOSITORY,
      GITHUB_WORKFLOW: 'CI Verification',
      GITHUB_RUN_ID: '12345',
      GITHUB_RUN_ATTEMPT: '1',
      GITHUB_SHA: SAMPLE_SHA,
      GITHUB_REF_NAME: 'main',
      GITHUB_EVENT_NAME: 'push',
    },
    writeArtifacts: true,
  });

  return { distDir, metaDir };
}

function makeValidRunAndArtifacts() {
  const run = {
    id: 12345,
    run_attempt: 1,
    path: '.github/workflows/ci.yml',
    status: 'completed',
    conclusion: 'success',
    event: 'push',
    head_branch: 'main',
    head_sha: SAMPLE_SHA,
    repository: { full_name: EXPECTED_REPOSITORY },
  };
  const artifacts = [
    {
      id: 9001,
      name: `portfolio-dist-${SAMPLE_SHA}-12345-1`,
      expired: false,
      digest: 'sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      workflow_run: { id: 12345, head_sha: SAMPLE_SHA },
    },
    {
      id: 9002,
      name: `portfolio-verification-${SAMPLE_SHA}-12345-1`,
      expired: false,
      digest: 'sha256:bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
      workflow_run: { id: 12345, head_sha: SAMPLE_SHA },
    },
  ];
  return { run, artifacts };
}

function makeAuthorizedCliEnv(overrides: Record<string, string | undefined> = {}) {
  return {
    GITHUB_REF: 'refs/heads/main',
    GITHUB_ACTOR: EXPECTED_OWNER,
    GITHUB_TRIGGERING_ACTOR: EXPECTED_OWNER,
    CONFIRM_PRODUCTION: EXPECTED_CONFIRMATION,
    GITHUB_REPOSITORY: EXPECTED_REPOSITORY,
    GITHUB_TOKEN: 'ghs_mock_token',
    CI_RUN_ID: '12345',
    CI_RUN_ATTEMPT: '1',
    TARGET_SHA: SAMPLE_SHA,
    GITHUB_SHA: SAMPLE_SHA,
    ...overrides,
  };
}

afterEach(() => {
  vi.restoreAllMocks();
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('CLI authorization & input validation (executed CLI path)', () => {
  it('rejects unauthorized CLI invocation (actor, rerun actor, branch, confirmation)', async () => {
    await expect(
      runCli(['verify-head'], makeAuthorizedCliEnv({ GITHUB_ACTOR: 'attacker' })),
    ).rejects.toThrow(/actor/);

    await expect(
      runCli(['verify-head'], makeAuthorizedCliEnv({ GITHUB_TRIGGERING_ACTOR: 'attacker' })),
    ).rejects.toThrow(/triggering actor/);

    await expect(
      runCli(['verify-head'], makeAuthorizedCliEnv({ GITHUB_REF: 'refs/heads/feature' })),
    ).rejects.toThrow(/refs\/heads\/main/);

    await expect(
      runCli(['verify-head'], makeAuthorizedCliEnv({ CONFIRM_PRODUCTION: 'no' })),
    ).rejects.toThrow(/DEPLOY_PRODUCTION/);
  });

  it('rejects invalid runId, runAttempt, targetSha, and repository context before API requests', async () => {
    const fetchSpy = vi.fn();

    await expect(
      runCli(['verify-api'], makeAuthorizedCliEnv({ CI_RUN_ID: '0' }), fetchSpy),
    ).rejects.toThrow(/Invalid CI run ID/);

    await expect(
      runCli(['verify-api'], makeAuthorizedCliEnv({ CI_RUN_ATTEMPT: '01' }), fetchSpy),
    ).rejects.toThrow(/Invalid CI run attempt/);

    await expect(
      runCli(['verify-api'], makeAuthorizedCliEnv({ TARGET_SHA: 'not-a-sha' }), fetchSpy),
    ).rejects.toThrow(/Invalid target commit SHA/);

    await expect(
      runCli(['verify-api'], makeAuthorizedCliEnv({ GITHUB_REPOSITORY: 'evil/Portfolio' }), fetchSpy),
    ).rejects.toThrow(/Repository context mismatch/);

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('rejects stale main revision in verify-head CLI path', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ object: { sha: ALT_SHA } }),
    });

    await expect(
      runCli(['verify-head'], makeAuthorizedCliEnv({ VERIFIED_SHA: SAMPLE_SHA }), mockFetch),
    ).rejects.toThrow(/Stale main revision/);
  });
});

describe('CI provenance & artifact API controls', () => {
  it('accepts valid trusted-main CI run and exact artifacts', () => {
    const { run, artifacts } = makeValidRunAndArtifacts();
    const res = validateCiRunAndArtifacts({
      run,
      artifacts,
      totalArtifactCount: 2,
      mainHeadSha: SAMPLE_SHA,
      expectedRunId: '12345',
      expectedRunAttempt: '1',
      expectedTargetSha: SAMPLE_SHA,
      workflowRevisionSha: SAMPLE_SHA,
    });
    expect(res.verifiedSha).toBe(SAMPLE_SHA);
    expect(res.distArtifact.id).toBe(9001);
  });

  it('rejects untrusted pull_request event, wrong repo/workflow, failed run, and incomplete pagination', () => {
    const base = makeValidRunAndArtifacts();
    base.run.event = 'pull_request';
    expect(() =>
      validateCiRunAndArtifacts({
        ...base,
        mainHeadSha: SAMPLE_SHA,
        expectedRunId: '12345',
        expectedRunAttempt: '1',
        expectedTargetSha: SAMPLE_SHA,
        workflowRevisionSha: SAMPLE_SHA,
      }),
    ).toThrow(/not trusted; expected "push"/);

    const badRepo = makeValidRunAndArtifacts();
    badRepo.run.repository.full_name = 'evil/fork';
    expect(() =>
      validateCiRunAndArtifacts({
        ...badRepo,
        mainHeadSha: SAMPLE_SHA,
        expectedRunId: '12345',
        expectedRunAttempt: '1',
        expectedTargetSha: SAMPLE_SHA,
        workflowRevisionSha: SAMPLE_SHA,
      }),
    ).toThrow(/repository/);

    const badWf = makeValidRunAndArtifacts();
    badWf.run.path = '.github/workflows/other.yml';
    expect(() =>
      validateCiRunAndArtifacts({
        ...badWf,
        mainHeadSha: SAMPLE_SHA,
        expectedRunId: '12345',
        expectedRunAttempt: '1',
        expectedTargetSha: SAMPLE_SHA,
        workflowRevisionSha: SAMPLE_SHA,
      }),
    ).toThrow(/workflow/);

    const failed = makeValidRunAndArtifacts();
    failed.run.conclusion = 'failure';
    expect(() =>
      validateCiRunAndArtifacts({
        ...failed,
        mainHeadSha: SAMPLE_SHA,
        expectedRunId: '12345',
        expectedRunAttempt: '1',
        expectedTargetSha: SAMPLE_SHA,
        workflowRevisionSha: SAMPLE_SHA,
      }),
    ).toThrow(/not successful/);

    const paginated = makeValidRunAndArtifacts();
    expect(() =>
      validateCiRunAndArtifacts({
        ...paginated,
        totalArtifactCount: 5,
        mainHeadSha: SAMPLE_SHA,
        expectedRunId: '12345',
        expectedRunAttempt: '1',
        expectedTargetSha: SAMPLE_SHA,
        workflowRevisionSha: SAMPLE_SHA,
      }),
    ).toThrow(/Incomplete artifact listing/);
  });

  it('rejects missing, duplicate, mismatched, and invalid non-empty digest artifacts', () => {
    const missing = makeValidRunAndArtifacts();
    missing.artifacts = [missing.artifacts[0]];
    expect(() =>
      validateCiRunAndArtifacts({
        ...missing,
        mainHeadSha: SAMPLE_SHA,
        expectedRunId: '12345',
        expectedRunAttempt: '1',
        expectedTargetSha: SAMPLE_SHA,
        workflowRevisionSha: SAMPLE_SHA,
      }),
    ).toThrow(/Missing required CI artifact/);

    const dup = makeValidRunAndArtifacts();
    dup.artifacts.push({ ...dup.artifacts[0], id: 9999 });
    expect(() =>
      validateCiRunAndArtifacts({
        ...dup,
        mainHeadSha: SAMPLE_SHA,
        expectedRunId: '12345',
        expectedRunAttempt: '1',
        expectedTargetSha: SAMPLE_SHA,
        workflowRevisionSha: SAMPLE_SHA,
      }),
    ).toThrow(/Ambiguous duplicate/);

    const mismatched = makeValidRunAndArtifacts();
    mismatched.artifacts[0].workflow_run.head_sha = ALT_SHA;
    expect(() =>
      validateCiRunAndArtifacts({
        ...mismatched,
        mainHeadSha: SAMPLE_SHA,
        expectedRunId: '12345',
        expectedRunAttempt: '1',
        expectedTargetSha: SAMPLE_SHA,
        workflowRevisionSha: SAMPLE_SHA,
      }),
    ).toThrow(/does not match run/);

    const badDigest = makeValidRunAndArtifacts();
    badDigest.artifacts[0].digest = 'sha256:not-a-64-char-hex';
    expect(() =>
      validateCiRunAndArtifacts({
        ...badDigest,
        mainHeadSha: SAMPLE_SHA,
        expectedRunId: '12345',
        expectedRunAttempt: '1',
        expectedTargetSha: SAMPLE_SHA,
        workflowRevisionSha: SAMPLE_SHA,
      }),
    ).toThrow(/invalid SHA-256 digest format/);
  });
});

describe('raw ZIP archive download, digest verification, and safe extraction', () => {
  it('downloads archive via redirect without forwarding Authorization header and verifies SHA-256', async () => {
    const zipBuf = buildSyntheticZip([{ name: 'index.html', content: '<h1>OK</h1>' }]);
    const expectedDigest = `sha256:${createHash('sha256').update(zipBuf).digest('hex')}`;

    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      if (url.startsWith('https://api.github.com/')) {
        expect((init?.headers as Record<string, string>)?.Authorization).toBe('Bearer secret-token');
        return {
          status: 302,
          ok: false,
          headers: new Headers({ location: 'https://objects.githubusercontent.com/signed-blob' }),
        };
      }
      expect(url).toBe('https://objects.githubusercontent.com/signed-blob');
      expect((init?.headers as Record<string, string> | undefined)?.Authorization).toBeUndefined();
      return {
        status: 200,
        ok: true,
        body: new Response(new Uint8Array(zipBuf)).body,
      };
    });

    const res = await downloadAndVerifyArchive({
      artifactId: 9001,
      expectedDigest,
      token: 'secret-token',
      fetchImpl: fetchMock as unknown as typeof fetch,
    });
    expect(res.actualDigest).toBe(expectedDigest);

    const outDir = path.join(createTempDir('zip-ok-'), 'extracted');
    const extracted = validateAndExtractZip(res.archiveBuf, outDir);
    expect(extracted.extractedCount).toBe(1);
    expect(fs.readFileSync(path.join(outDir, 'index.html'), 'utf8')).toBe('<h1>OK</h1>');
  });

  it('rejects archive digest mismatch', async () => {
    const zipBuf = buildSyntheticZip([{ name: 'index.html', content: '<h1>OK</h1>' }]);
    const wrongDigest = 'sha256:' + '0'.repeat(64);
    const fetchMock = vi.fn(async () => ({
      status: 200,
      ok: true,
      body: new Response(new Uint8Array(zipBuf)).body,
    }));

    await expect(
      downloadAndVerifyArchive({
        artifactId: 9001,
        expectedDigest: wrongDigest,
        token: 'secret-token',
        fetchImpl: fetchMock as unknown as typeof fetch,
      }),
    ).rejects.toThrow(/Archive SHA-256 digest mismatch/);
  });

  it.each([
    ['parent traversal', '../evil.txt'],
    ['absolute path', '/etc/passwd'],
    ['Windows backslash path', 'sub\\evil.txt'],
    ['hidden file', '.env'],
  ])('rejects unsafe ZIP path (%s) before extraction', (_label, badPath) => {
    const zipBuf = buildSyntheticZip([{ name: badPath, content: 'x' }]);
    const outDir = path.join(createTempDir('zip-bad-path-'), 'out');
    expect(() => validateAndExtractZip(zipBuf, outDir)).toThrow(/ZIP/);
  });

  it('rejects duplicate ZIP entries and ZIP symlink mode bits', () => {
    const dupZip = buildSyntheticZip([
      { name: 'index.html', content: 'a' },
      { name: 'index.html', content: 'b' },
    ]);
    expect(() =>
      validateAndExtractZip(dupZip, path.join(createTempDir('zip-dup-'), 'out')),
    ).toThrow(/Duplicate ZIP entry/);

    const symlinkZip = buildSyntheticZip([
      { name: 'link', content: '/etc/passwd', unixMode: 0o120777 },
    ]);
    expect(() =>
      validateAndExtractZip(symlinkZip, path.join(createTempDir('zip-sym-'), 'out')),
    ).toThrow(/Prohibited ZIP special file or symlink/);
  });
});

describe('archive resource and structure limits', () => {
  const digest = `sha256:${'0'.repeat(64)}`;

  it('cancels an oversized streamed response without trusting Content-Length', async () => {
    const cancel = vi.fn();
    const chunk = new Uint8Array(1024 * 1024);
    const body = new ReadableStream({ pull: (controller) => controller.enqueue(chunk), cancel });
    const fetchImpl: typeof fetch = async () => new Response(body, { headers: { 'Content-Length': '1' } });
    await expect(downloadAndVerifyArchive({ artifactId: 9, expectedDigest: digest, token: 'mock', fetchImpl }))
      .rejects.toThrow(/exceeds/);
    expect(cancel).toHaveBeenCalledOnce();
  });

  it('sanitizes errors from the signed download request and response stream', async () => {
    const signed = 'https://example.test/archive?signature=mock-secret';
    for (const failInStream of [false, true]) {
      const fetchImpl = vi.fn<typeof fetch>()
        .mockResolvedValueOnce(new Response(null, { status: 302, headers: { location: signed } }));
      if (failInStream) {
        const body = new ReadableStream({ pull: () => { throw new Error(signed); } });
        fetchImpl.mockResolvedValueOnce(new Response(body));
      } else {
        fetchImpl.mockRejectedValueOnce(new Error(signed));
      }
      const expected = failInStream ? 'archive response stream' : 'signed download redirect';
      await expect(downloadAndVerifyArchive({ artifactId: 9, expectedDigest: digest, token: 'mock', fetchImpl }))
        .rejects.toThrow(new RegExp(`^Artifact 9 ${expected} failed[.]$`));
    }
  });

  it('extracts deflated data with a signed 32-bit descriptor', () => {
    const out = path.join(createTempDir('zip-deflate-'), 'out');
    const zip = buildSyntheticZip([{ name: 'nested/index.html', content: '<p>OK</p>', deflate: true }]);
    validateAndExtractZip(zip, out);
    expect(fs.readFileSync(path.join(out, 'nested/index.html'), 'utf8')).toBe('<p>OK</p>');
  });

  it('enforces the declared deflate output size before writing the file', () => {
    const out = path.join(createTempDir('zip-inflate-'), 'out');
    const zip = buildSyntheticZip([
      { name: 'index.html', content: 'x'.repeat(8192), deflate: true, declaredSize: 1 },
    ]);
    expect(() => validateAndExtractZip(zip, out)).toThrow(/larger than/);
    expect(fs.existsSync(path.join(out, 'index.html'))).toBe(false);
  });

  it.each([
    ['directory local name mismatch', /local header mismatch/, (zip: Buffer) => { zip[30] = 0x7a; }],
    ['invalid EOCD comment length', /EOCD/, (zip: Buffer) => { zip.writeUInt16LE(1, zip.length - 2); }],
    ['corrupt data descriptor', /data descriptor/, (zip: Buffer, cd: number) => { zip.writeUInt32LE(0, cd - 4); }],
  ] as const)('rejects %s before extraction', (_name, message, modify) => {
    const zip = buildSyntheticZip([
      { name: 'a/', content: '', unixMode: 0o040755 },
      { name: 'a/index.html', content: 'ok', deflate: true },
    ]);
    modify(zip, zip.readUInt32LE(zip.length - 6));
    const out = path.join(createTempDir('zip-layout-'), 'out');
    expect(() => validateAndExtractZip(zip, out)).toThrow(message);
    expect(fs.existsSync(out)).toBe(false);
  });

  it('rejects overlapping local record ranges before extraction', () => {
    const zip = buildSyntheticZip([
      { name: 'one', content: 'one' }, { name: 'two', content: 'two' },
    ]);
    const cd = zip.readUInt32LE(zip.length - 6);
    for (const offset of [18, 22, cd + 20, cd + 24]) zip.writeUInt32LE(4, offset);
    const out = path.join(createTempDir('zip-overlap-'), 'out');
    expect(() => validateAndExtractZip(zip, out)).toThrow(/overlap/);
    expect(fs.existsSync(out)).toBe(false);
  });

  it('rejects a parent-file collision before extraction', () => {
    const zip = buildSyntheticZip([{ name: 'a', content: 'file' }, { name: 'a/child', content: 'child' }]);
    const out = path.join(createTempDir('zip-collision-'), 'out');
    expect(() => validateAndExtractZip(zip, out)).toThrow(/file\/directory collision/);
    expect(fs.existsSync(out)).toBe(false);
  });
});

describe('artifact pagination through verify-api', () => {
  it.each([true, false])('handles listing completeness (complete=%s)', async (complete) => {
    const { run, artifacts } = makeValidRunAndArtifacts();
    const firstPage = Array.from({ length: 100 }, (_, id) => ({ id: id + 1, name: `other-${id}`, expired: false }));
    const fetchImpl = vi.fn<typeof fetch>(async (input) => {
      const url = new URL(String(input));
      if (url.pathname.endsWith('/git/ref/heads/main')) return Response.json({ object: { sha: SAMPLE_SHA } });
      if (url.pathname.endsWith('/attempts/1')) return Response.json(run);
      return Response.json({
        total_count: 102,
        artifacts: url.searchParams.get('page') === '1' ? firstPage : artifacts.slice(0, complete ? 2 : 1),
      });
    });
    const result = runCli(['verify-api'], makeAuthorizedCliEnv(), fetchImpl);
    if (complete) await expect(result).resolves.toMatchObject({ verifiedSha: SAMPLE_SHA, distArtifact: artifacts[0] });
    else await expect(result).rejects.toThrow(/incomplete artifact listing/);
    expect(fetchImpl.mock.calls.some(([input]) => String(input).endsWith('&page=2'))).toBe(true);
  });
});

describe('downloaded bundle integrity, manifest schema, and symlink controls', () => {
  it('accepts a valid production bundle and rejects preview bundle', () => {
    const root = createTempDir('bundle-ok-');
    const { distDir, metaDir } = buildProductionBundle(root, 'production');
    const res = verifyDownloadedBundle({
      distDir,
      metaDir,
      expectedRunId: '12345',
      expectedRunAttempt: '1',
      expectedSha: SAMPLE_SHA,
      expectedOrigin: PROD_ORIGIN,
    });
    expect(res.canonicalOrigin).toBe(PROD_ORIGIN);

    const rootPrev = createTempDir('bundle-prev-');
    const prev = buildProductionBundle(rootPrev, 'preview');
    expect(() =>
      verifyDownloadedBundle({
        distDir: prev.distDir,
        metaDir: prev.metaDir,
        expectedRunId: '12345',
        expectedRunAttempt: '1',
        expectedSha: SAMPLE_SHA,
        expectedOrigin: PROD_ORIGIN,
      }),
    ).toThrow(/buildMode is "preview"/);
  });

  it('verifies a preview through the CLI only with verification mode and its confirmation', async () => {
    const root = createTempDir('bundle-cli-preview-');
    const { distDir, metaDir } = buildProductionBundle(root, 'preview');
    const outputs = path.join(root, 'outputs');
    const env = makeAuthorizedCliEnv({
      DIST_DIR: distDir,
      META_DIR: metaDir,
      VERIFIED_SHA: SAMPLE_SHA,
      GITHUB_OUTPUT: outputs,
    });
    await expect(runCli(['verify-bundle'], { ...env, DEPLOYMENT_MODE: 'verify-only' }))
      .rejects.toThrow(/explicit confirmation "VERIFY_ONLY"/);
    await expect(runCli(['verify-bundle'], {
      ...env, DEPLOYMENT_MODE: 'production', CONFIRM_PRODUCTION: 'VERIFY_ONLY',
    })).rejects.toThrow(/explicit confirmation "DEPLOY_PRODUCTION"/);
    await expect(runCli(['verify-bundle'], { ...env, DEPLOYMENT_MODE: 'production' }))
      .rejects.toThrow(/buildMode is "preview"/);
    await expect(runCli(['verify-bundle'], {
      ...env, DEPLOYMENT_MODE: 'verify-only', CONFIRM_PRODUCTION: 'VERIFY_ONLY',
    })).resolves.toMatchObject({ buildMode: 'preview', canonicalOrigin: null });
    expect(fs.readFileSync(outputs, 'utf8')).toMatch(/^build_mode=preview\nmanifest_digest=[a-f0-9]{64}\n$/);
  });

  it('rejects missing dist file and same-size content tampering', () => {
    const root1 = createTempDir('bundle-missing-');
    const b1 = buildProductionBundle(root1, 'production');
    fs.unlinkSync(path.join(b1.distDir, 'robots.txt'));
    expect(() =>
      verifyDownloadedBundle({
        distDir: b1.distDir,
        metaDir: b1.metaDir,
        expectedRunId: '12345',
        expectedRunAttempt: '1',
        expectedSha: SAMPLE_SHA,
        expectedOrigin: PROD_ORIGIN,
      }),
    ).toThrow(/does not match manifest/);

    const root2 = createTempDir('bundle-same-size-');
    const b2 = buildProductionBundle(root2, 'production');
    const aboutPath = path.join(b2.distDir, 'about/index.html');
    const original = fs.readFileSync(aboutPath, 'utf8');
    const tampered = original.replace('>OK<', '>NO<');
    expect(Buffer.byteLength(tampered)).toBe(Buffer.byteLength(original));
    fs.writeFileSync(aboutPath, tampered, 'utf8');
    expect(() =>
      verifyDownloadedBundle({
        distDir: b2.distDir,
        metaDir: b2.metaDir,
        expectedRunId: '12345',
        expectedRunAttempt: '1',
        expectedSha: SAMPLE_SHA,
        expectedOrigin: PROD_ORIGIN,
      }),
    ).toThrow(/File SHA-256 mismatch/);
  });

  it('rejects duplicate/malformed manifest entries and incorrect aggregate fileCount', () => {
    const root = createTempDir('bundle-manifest-');
    const { distDir, metaDir } = buildProductionBundle(root, 'production');
    const manifestPath = path.join(metaDir, 'manifest.sha256.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

    // Duplicate manifest path with matching fileCount
    const dupManifest = {
      ...manifest,
      files: [manifest.files[0], manifest.files[0], ...manifest.files.slice(2)],
    };
    fs.writeFileSync(manifestPath, JSON.stringify(dupManifest), 'utf8');
    expect(() =>
      verifyDownloadedBundle({
        distDir,
        metaDir,
        expectedRunId: '12345',
        expectedRunAttempt: '1',
        expectedSha: SAMPLE_SHA,
        expectedOrigin: PROD_ORIGIN,
      }),
    ).toThrow(/Duplicate manifest file path/);

    // Incorrect aggregate fileCount
    const badCountManifest = { ...manifest, fileCount: manifest.fileCount + 1 };
    fs.writeFileSync(manifestPath, JSON.stringify(badCountManifest), 'utf8');
    expect(() =>
      verifyDownloadedBundle({
        distDir,
        metaDir,
        expectedRunId: '12345',
        expectedRunAttempt: '1',
        expectedSha: SAMPLE_SHA,
        expectedOrigin: PROD_ORIGIN,
      }),
    ).toThrow(/does not match manifest.fileCount/);
  });

  it.each([
    ['manifest.sha256.json', 'schemaVersion', 2, /manifest schemaVersion/],
    ['manifest.sha256.json', 'manifestDigest', ['a'.repeat(64)], /manifestDigest format/],
    ['provenance.json', 'schemaVersion', '1', /provenance schemaVersion/],
    ['provenance.json', 'runId', 12345, /provenance field type/],
  ] as const)('rejects invalid schema values in %s (%s)', (file, field, value, message) => {
    const { distDir, metaDir } = buildProductionBundle(createTempDir('bundle-schema-'));
    const target = path.join(metaDir, file);
    const metadata = JSON.parse(fs.readFileSync(target, 'utf8'));
    fs.writeFileSync(target, JSON.stringify({ ...metadata, [field]: value }));
    expect(() => verifyDownloadedBundle({
      distDir, metaDir, expectedRunId: '12345', expectedRunAttempt: '1',
      expectedSha: SAMPLE_SHA, expectedOrigin: PROD_ORIGIN,
    })).toThrow(message);
  });

  it('rejects unexpected metadata files and metadata/dist root & nested symlinks', () => {
    const root = createTempDir('bundle-meta-');
    const { distDir, metaDir } = buildProductionBundle(root, 'production');
    fs.writeFileSync(path.join(metaDir, 'extra.json'), '{}', 'utf8');
    expect(() =>
      verifyDownloadedBundle({
        distDir,
        metaDir,
        expectedRunId: '12345',
        expectedRunAttempt: '1',
        expectedSha: SAMPLE_SHA,
        expectedOrigin: PROD_ORIGIN,
      }),
    ).toThrow(/Unexpected metadata directory contents/);
    fs.unlinkSync(path.join(metaDir, 'extra.json'));

    const realLstat = fs.lstatSync.bind(fs);

    // Metadata root symlink
    vi.spyOn(fs, 'lstatSync').mockImplementation((p: fs.PathLike) => {
      if (path.resolve(String(p)) === path.resolve(metaDir)) {
        return { isSymbolicLink: () => true } as fs.Stats;
      }
      return realLstat(p);
    });
    expect(() =>
      verifyDownloadedBundle({
        distDir,
        metaDir,
        expectedRunId: '12345',
        expectedRunAttempt: '1',
        expectedSha: SAMPLE_SHA,
        expectedOrigin: PROD_ORIGIN,
      }),
    ).toThrow(/Prohibited symbolic link for metadata root/);
    vi.restoreAllMocks();

    // Dist root symlink
    vi.spyOn(fs, 'lstatSync').mockImplementation((p: fs.PathLike) => {
      if (path.resolve(String(p)) === path.resolve(distDir)) {
        return { isSymbolicLink: () => true } as fs.Stats;
      }
      return realLstat(p);
    });
    expect(() =>
      verifyDownloadedBundle({
        distDir,
        metaDir,
        expectedRunId: '12345',
        expectedRunAttempt: '1',
        expectedSha: SAMPLE_SHA,
        expectedOrigin: PROD_ORIGIN,
      }),
    ).toThrow(/Prohibited symbolic link for dist root/);
    vi.restoreAllMocks();

    // Nested dist symlink
    vi.spyOn(fs, 'lstatSync').mockImplementation((p: fs.PathLike) => {
      if (path.resolve(String(p)) === path.resolve(path.join(distDir, 'about/index.html'))) {
        return { isSymbolicLink: () => true } as fs.Stats;
      }
      return realLstat(p);
    });
    expect(() =>
      verifyDownloadedBundle({
        distDir,
        metaDir,
        expectedRunId: '12345',
        expectedRunAttempt: '1',
        expectedSha: SAMPLE_SHA,
        expectedOrigin: PROD_ORIGIN,
      }),
    ).toThrow(/Prohibited symbolic link for dist entry/);
  });
});

describe('deployment upload step', () => {
  const workflow = parse(fs.readFileSync('.github/workflows/deploy.yml', 'utf8'));
  const script = workflow.jobs.deploy.steps.find(
    (step: { name: string }) => step.name === 'Upload verified dist and record deployment evidence',
  ).run as string;
  const currentId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  const priorId = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
  const bash = process.platform === 'win32'
    ? path.resolve(path.dirname(spawnSync('where.exe', ['git.exe'], { encoding: 'utf8' })
      .stdout.trim().split(/\r?\n/)[0]), '../bin/bash.exe')
    : 'bash';

  it('gates every Cloudflare step on production mode and explicit production confirmation', () => {
    const steps = workflow.jobs.deploy.steps as Array<{
      name: string; if?: string; env?: Record<string, string>; run?: string;
    }>;
    const cloudflareSteps = steps.filter((step) =>
      Object.keys(step.env ?? {}).some((key) => key.startsWith('CLOUDFLARE_')) ||
      /api[.]cloudflare[.]com|wrangler pages deploy/.test(step.run ?? ''),
    );
    expect(cloudflareSteps.map((step) => step.name)).toEqual([
      'Verify Cloudflare Pages production project before upload',
      'Upload verified dist and record deployment evidence',
    ]);
    for (const step of cloudflareSteps) {
      expect(step.if).toBe("inputs.mode == 'production' && inputs.confirm_production == 'DEPLOY_PRODUCTION'");
    }
    const summary = steps.find((step) => step.name === 'Record credential-free verification results');
    expect(summary?.if).toBe("inputs.mode == 'verify-only' && inputs.confirm_production == 'VERIFY_ONLY'");
  });

  it.each([
    ['verify-only', 'VERIFY_ONLY', 0],
    ['verify-only', 'DEPLOY_PRODUCTION', 1],
    ['production', 'VERIFY_ONLY', 1],
    ['production', 'DEPLOY_PRODUCTION', 1],
  ])('authorizes %s with %s only when its configuration allows it', (mode, confirmation, status) => {
    const preflight = workflow.jobs.deploy.steps.find(
      (step: { name: string }) => step.name === 'Authorize dispatch inputs and non-secret configuration',
    ).run as string;
    const result = spawnSync(bash, ['--noprofile', '--norc', '-s'], {
      input: preflight,
      encoding: 'utf8',
      env: {
        ...process.env,
        DEPLOYMENT_MODE: mode,
        INPUT_CONFIRM: confirmation,
        INPUT_RUN_ID: '12345',
        INPUT_RUN_ATTEMPT: '1',
        INPUT_TARGET_SHA: SAMPLE_SHA,
        GITHUB_REF: 'refs/heads/main',
        GITHUB_ACTOR: EXPECTED_OWNER,
        GITHUB_TRIGGERING_ACTOR: EXPECTED_OWNER,
        VAR_PROJECT_NAME: '',
        VAR_SITE_URL: '',
      },
    });
    expect(result.error).toBeUndefined();
    expect(result.status, result.stderr).toBe(status);
    if (mode === 'production' && confirmation === 'DEPLOY_PRODUCTION') {
      expect(result.stderr).toContain('CF_PAGES_PROJECT_NAME variable is missing or invalid');
    }
  });

  it.each([
    { scenario: 'confirmed', responseId: currentId, status: 0, evidence: 'confirmed' },
    { scenario: 'older same-SHA deployment', responseId: priorId, status: 0, evidence: 'unconfirmed' },
    { scenario: 'evidence request failed', responseId: '', status: 0, evidence: 'unconfirmed' },
    { scenario: 'Wrangler failed ambiguously', responseId: '', status: 7, evidence: '' },
  ])('$scenario invokes Wrangler exactly once', ({ responseId, status, evidence }) => {
    const root = createTempDir('deploy-shell-');
    const bin = path.join(root, 'tooling/deployment/node_modules/.bin');
    fs.mkdirSync(bin, { recursive: true });
    fs.writeFileSync(path.join(bin, 'wrangler'), [
      '#!/bin/bash',
      'printf "upload\\n" >> invocations',
      'if [ "$TEST_WRANGLER_STATUS" != 0 ]; then exit "$TEST_WRANGLER_STATUS"; fi',
      'printf "%s\\n" "$TEST_WRANGLER_RECORD" > "$WRANGLER_OUTPUT_FILE_PATH"',
      '',
    ].join('\n'), { mode: 0o755 });
    const stub = [
      'curl() {',
      '  printf "%s\\n" "${!#}" >> lookups',
      '  if [ -z "$TEST_RESPONSE" ]; then return 22; fi',
      '  printf "%s\\n" "$TEST_RESPONSE"',
      '}',
      script,
    ].join('\n');
    const result = spawnSync(bash, ['--noprofile', '--norc', '-s'], {
      cwd: root,
      input: stub,
      encoding: 'utf8',
      env: {
        ...process.env,
        RUNNER_TEMP: '.',
        GITHUB_STEP_SUMMARY: 'summary',
        CLOUDFLARE_API_TOKEN: 'mock',
        CLOUDFLARE_ACCOUNT_ID: 'mock',
        CF_PAGES_PROJECT_NAME: 'portfolio',
        VERIFIED_SHA: SAMPLE_SHA,
        DIST_DIR: 'verified-dist',
        CI_RUN_ID: '12345',
        CI_RUN_ATTEMPT: '1',
        DIST_ARTIFACT_ID: '9001',
        DIST_ARTIFACT_NAME: 'dist',
        PUBLIC_SITE_URL: PROD_ORIGIN,
        TEST_WRANGLER_STATUS: String(status),
        TEST_WRANGLER_RECORD: JSON.stringify({
          type: 'pages-deploy', version: 1, pages_project: 'portfolio', deployment_id: currentId,
        }),
        TEST_RESPONSE: responseId ? JSON.stringify({
          success: true,
          result: {
            id: responseId, project_name: 'portfolio', environment: 'production',
            deployment_trigger: { metadata: { branch: 'main', commit_hash: SAMPLE_SHA } },
            latest_stage: { name: 'deploy', status: 'success' },
            url: 'https://deployment.portfolio.pages.dev',
          },
        }) : '',
      },
    });
    expect(result.error).toBeUndefined();
    expect(result.status, result.stderr).toBe(status);
    expect(fs.readFileSync(path.join(root, 'invocations'), 'utf8')).toBe('upload\n');
    if (status) {
      expect(result.stderr).toContain('Upload outcome may be ambiguous');
      expect(fs.existsSync(path.join(root, 'lookups'))).toBe(false);
      return;
    }
    expect(fs.readFileSync(path.join(root, 'lookups'), 'utf8').trim()).toMatch(
      new RegExp(`/deployments/${currentId}$`),
    );
    const summary = fs.readFileSync(path.join(root, 'summary'), 'utf8');
    expect(summary).toContain(`Evidence status: ${evidence}`);
    expect(summary).toContain(`Pages deployment ID: ${evidence === 'confirmed' ? currentId : 'unavailable'}`);
  });
});
