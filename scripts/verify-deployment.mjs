import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { crc32, inflateRawSync } from 'node:zlib';
import { verifyDistArtifact } from './verify-dist.mjs';

export const EXPECTED_REPOSITORY = 'Tanmay-Bhatnagar22/Portfolio';
export const EXPECTED_CI_WORKFLOW_PATH = '.github/workflows/ci.yml';
export const EXPECTED_CI_WORKFLOW_NAME = 'CI Verification';
export const EXPECTED_OWNER = 'Tanmay-Bhatnagar22';
export const EXPECTED_CONFIRMATION = 'DEPLOY_PRODUCTION';
const VERIFICATION_CONFIRMATION = 'VERIFY_ONLY';

const MAX_ARCHIVE_FILES = 500;
const MAX_ARCHIVE_BYTES = 100 * 1024 * 1024;
const SHA256_DIGEST_RE = /^sha256:[a-f0-9]{64}$/;
const HEX64_RE = /^[a-f0-9]{64}$/;
const POSITIVE_DECIMAL_RE = /^[1-9][0-9]*$/;
const SHA40_RE = /^[0-9a-f]{40}$/;

function comparePosixPaths(a, b) {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

function sha256Buffer(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

function assertNotSymlink(targetPath, label) {
  const stat = fs.lstatSync(targetPath);
  if (stat.isSymbolicLink()) {
    throw new Error(`Prohibited symbolic link for ${label}: ${targetPath}`);
  }
  return stat;
}

export function validateDispatchAuthorization({
  ref,
  actor,
  triggeringActor,
  expectedOwner = EXPECTED_OWNER,
  confirmProduction,
  mode = 'production',
}) {
  if (ref !== 'refs/heads/main') {
    throw new Error(`Deployment rejected: ref "${ref}" is not refs/heads/main.`);
  }
  if (!actor || actor !== expectedOwner) {
    throw new Error(`Deployment rejected: actor "${actor}" is not authorized.`);
  }
  if (!triggeringActor || triggeringActor !== expectedOwner) {
    throw new Error(
      `Deployment rejected: triggering actor "${triggeringActor}" is not authorized for run/rerun.`,
    );
  }
  if (mode !== 'production' && mode !== 'verify-only') {
    throw new Error('Dispatch rejected: unsupported deployment mode.');
  }
  const confirmation = mode === 'verify-only' ? VERIFICATION_CONFIRMATION : EXPECTED_CONFIRMATION;
  if (confirmProduction !== confirmation) {
    throw new Error(
      `Deployment rejected: explicit confirmation "${confirmation}" is required.`,
    );
  }
}

export function validateApiInputs({ runId, runAttempt, targetSha, repository }) {
  if (repository !== undefined && repository !== EXPECTED_REPOSITORY) {
    throw new Error(
      `Repository context mismatch: expected "${EXPECTED_REPOSITORY}", got "${repository}".`,
    );
  }
  if (typeof runId !== 'string' || !POSITIVE_DECIMAL_RE.test(runId)) {
    throw new Error(`Invalid CI run ID: "${runId}".`);
  }
  if (typeof runAttempt !== 'string' || !POSITIVE_DECIMAL_RE.test(runAttempt)) {
    throw new Error(`Invalid CI run attempt: "${runAttempt}".`);
  }
  if (typeof targetSha !== 'string' || !SHA40_RE.test(targetSha)) {
    throw new Error(`Invalid target commit SHA: "${targetSha}".`);
  }
}

export function validateCiRunAndArtifacts({
  run,
  artifacts,
  totalArtifactCount = /** @type {number | undefined} */ (undefined),
  mainHeadSha,
  expectedRepo = EXPECTED_REPOSITORY,
  expectedWorkflowPath = EXPECTED_CI_WORKFLOW_PATH,
  expectedRunId,
  expectedRunAttempt,
  expectedTargetSha,
  workflowRevisionSha,
}) {
  validateApiInputs({
    runId: expectedRunId,
    runAttempt: expectedRunAttempt,
    targetSha: expectedTargetSha,
    repository: expectedRepo,
  });

  if (!run || typeof run !== 'object') {
    throw new Error('Missing CI workflow run metadata.');
  }

  if (run.repository?.full_name !== EXPECTED_REPOSITORY) {
    throw new Error(
      `CI provenance mismatch: expected repository "${EXPECTED_REPOSITORY}", got "${run.repository?.full_name}".`,
    );
  }

  if (run.path !== expectedWorkflowPath) {
    throw new Error(
      `CI provenance mismatch: expected workflow "${expectedWorkflowPath}", got "${run.path}".`,
    );
  }

  if (String(run.id) !== String(expectedRunId)) {
    throw new Error(
      `CI run ID mismatch: expected "${expectedRunId}", got "${run.id}".`,
    );
  }

  if (String(run.run_attempt) !== String(expectedRunAttempt)) {
    throw new Error(
      `CI run attempt mismatch: expected "${expectedRunAttempt}", got "${run.run_attempt}".`,
    );
  }

  if (run.status !== 'completed' || run.conclusion !== 'success') {
    throw new Error(
      `CI run is not successful (status=${run.status}, conclusion=${run.conclusion}).`,
    );
  }

  if (run.event !== 'push') {
    throw new Error(
      `CI run event "${run.event}" is not trusted; expected "push".`,
    );
  }

  if (run.head_branch !== 'main') {
    throw new Error(
      `CI run branch "${run.head_branch}" is not trusted; expected "main".`,
    );
  }

  if (run.head_sha !== expectedTargetSha) {
    throw new Error(
      `CI head_sha (${run.head_sha}) does not match target SHA (${expectedTargetSha}).`,
    );
  }

  if (expectedTargetSha !== mainHeadSha) {
    throw new Error(
      `Target SHA (${expectedTargetSha}) does not match current trusted main HEAD (${mainHeadSha}).`,
    );
  }

  if (expectedTargetSha !== workflowRevisionSha) {
    throw new Error(
      `Target SHA (${expectedTargetSha}) does not match deployment workflow revision (${workflowRevisionSha}).`,
    );
  }

  if (!Array.isArray(artifacts)) {
    throw new Error('Missing CI artifacts list.');
  }

  if (
    typeof totalArtifactCount === 'number' &&
    totalArtifactCount > artifacts.length
  ) {
    throw new Error(
      `Incomplete artifact listing: total_count=${totalArtifactCount}, received=${artifacts.length}.`,
    );
  }

  const expectedDistName = `portfolio-dist-${run.head_sha}-${run.id}-${run.run_attempt}`;
  const expectedMetaName = `portfolio-verification-${run.head_sha}-${run.id}-${run.run_attempt}`;

  const resolveSingleArtifact = (expectedName) => {
    const matches = artifacts.filter((a) => a && a.name === expectedName);
    if (matches.length === 0) {
      throw new Error(`Missing required CI artifact: "${expectedName}".`);
    }
    if (matches.length > 1) {
      throw new Error(`Ambiguous duplicate CI artifacts for "${expectedName}".`);
    }
    const artifact = matches[0];
    if (artifact.expired !== false) {
      throw new Error(`CI artifact "${expectedName}" is expired.`);
    }
    if (!Number.isSafeInteger(artifact.id) || artifact.id <= 0) {
      throw new Error(`CI artifact "${expectedName}" is missing a valid numeric ID.`);
    }
    if (
      !artifact.workflow_run ||
      String(artifact.workflow_run.id) !== String(run.id) ||
      artifact.workflow_run.head_sha !== run.head_sha
    ) {
      throw new Error(
        `CI artifact "${expectedName}" does not match run ${run.id} / SHA ${run.head_sha}.`,
      );
    }
    if (typeof artifact.digest !== 'string' || !SHA256_DIGEST_RE.test(artifact.digest)) {
      throw new Error(
        `CI artifact "${expectedName}" has invalid SHA-256 digest format: "${artifact.digest}".`,
      );
    }
    return artifact;
  };

  const distArtifact = resolveSingleArtifact(expectedDistName);
  const metaArtifact = resolveSingleArtifact(expectedMetaName);

  return {
    distArtifact,
    metaArtifact,
    verifiedSha: run.head_sha,
  };
}

function validateZipEntryName(entryName) {
  if (!entryName || typeof entryName !== 'string') {
    throw new Error('ZIP archive contains an empty entry name.');
  }
  if (entryName.includes('\0') || entryName.includes('\\')) {
    throw new Error(`Unsafe ZIP entry path: "${entryName}".`);
  }
  if (entryName.startsWith('/') || /^[A-Za-z]:/.test(entryName)) {
    throw new Error(`Absolute ZIP entry path is prohibited: "${entryName}".`);
  }
  const normalized = entryName.endsWith('/') ? entryName.slice(0, -1) : entryName;
  const segments = normalized.split('/');
  for (const seg of segments) {
    if (!seg || seg === '.' || seg === '..') {
      throw new Error(`Unsafe ZIP traversal segment in "${entryName}".`);
    }
    if (seg.startsWith('.')) {
      throw new Error(`Hidden ZIP entry is prohibited: "${entryName}".`);
    }
  }
}

function validateZipExtraFields(buffer, start, end) {
  for (let offset = start; offset < end;) {
    if (offset + 4 > end) throw new Error('Truncated ZIP extra field header.');
    if (buffer.readUInt16LE(offset) === 0x0001) throw new Error('ZIP64 extra fields are unsupported.');
    offset += 4 + buffer.readUInt16LE(offset + 2);
    if (offset > end) throw new Error('Truncated ZIP extra field data.');
  }
}

export function validateAndExtractZip(zipBuffer, targetDir) {
  if (!Buffer.isBuffer(zipBuffer) || zipBuffer.length < 22) {
    throw new Error('Invalid or truncated ZIP archive.');
  }
  if (zipBuffer.length > MAX_ARCHIVE_BYTES) {
    throw new Error(`ZIP archive exceeds max size (${MAX_ARCHIVE_BYTES} bytes).`);
  }

  // Locate End of Central Directory (EOCD: 0x06054b50)
  let eocdOffset = -1;
  const minOffset = Math.max(0, zipBuffer.length - 65557);
  for (let i = zipBuffer.length - 22; i >= minOffset; i -= 1) {
    if (
      zipBuffer.readUInt32LE(i) === 0x06054b50 &&
      i + 22 + zipBuffer.readUInt16LE(i + 20) === zipBuffer.length
    ) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('Invalid ZIP archive: EOCD signature not found.');
  }

  const entryCount = zipBuffer.readUInt16LE(eocdOffset + 10);
  const cdSize = zipBuffer.readUInt32LE(eocdOffset + 12);
  const cdOffset = zipBuffer.readUInt32LE(eocdOffset + 16);

  if (entryCount === 0 || entryCount > MAX_ARCHIVE_FILES) {
    throw new Error(`ZIP entry count (${entryCount}) outside allowed range 1..${MAX_ARCHIVE_FILES}.`);
  }
  if (
    zipBuffer.readUInt16LE(eocdOffset + 4) !== 0 ||
    zipBuffer.readUInt16LE(eocdOffset + 6) !== 0 ||
    zipBuffer.readUInt16LE(eocdOffset + 8) !== entryCount ||
    cdOffset + cdSize !== eocdOffset
  ) {
    throw new Error('Invalid ZIP archive: inconsistent disk or Central Directory bounds.');
  }

  const parsedEntries = [];
  const seenNames = new Set();
  let totalUncompressed = 0;
  let cursor = cdOffset;

  for (let i = 0; i < entryCount; i += 1) {
    if (cursor + 46 > cdOffset + cdSize || zipBuffer.readUInt32LE(cursor) !== 0x02014b50) {
      throw new Error('Invalid ZIP Central Directory header.');
    }

    const flags = zipBuffer.readUInt16LE(cursor + 8);
    const method = zipBuffer.readUInt16LE(cursor + 10);
    const crc = zipBuffer.readUInt32LE(cursor + 16);
    const compressedSize = zipBuffer.readUInt32LE(cursor + 20);
    const uncompressedSize = zipBuffer.readUInt32LE(cursor + 24);
    const nameLen = zipBuffer.readUInt16LE(cursor + 28);
    const extraLen = zipBuffer.readUInt16LE(cursor + 30);
    const commentLen = zipBuffer.readUInt16LE(cursor + 32);
    const externalAttrs = zipBuffer.readUInt32LE(cursor + 38);
    const localHeaderOffset = zipBuffer.readUInt32LE(cursor + 42);

    const nameStart = cursor + 46;
    const nameEnd = nameStart + nameLen;
    if (nameEnd + extraLen + commentLen > cdOffset + cdSize || zipBuffer.readUInt16LE(cursor + 34) !== 0) {
      throw new Error('Invalid ZIP Central Directory entry bounds.');
    }

    validateZipExtraFields(zipBuffer, nameEnd, nameEnd + extraLen);
    const nameBytes = zipBuffer.subarray(nameStart, nameEnd);
    const entryName = nameBytes.toString('utf8');
    if (!Buffer.from(entryName).equals(nameBytes)) throw new Error('ZIP entry has an invalid UTF-8 name.');
    validateZipEntryName(entryName);

    if ((flags & 1) !== 0) {
      throw new Error(`Encrypted ZIP entry is prohibited: "${entryName}".`);
    }
    if ((flags & ~0x080e) !== 0 || (method !== 0 && method !== 8)) {
      throw new Error(`Unsupported ZIP flags or compression method (${method}) for "${entryName}".`);
    }

    const unixMode = (externalAttrs >>> 16) & 0o170000;
    if (unixMode !== 0 && unixMode !== 0o100000 && unixMode !== 0o040000) {
      throw new Error(`Prohibited ZIP special file or symlink (mode=${unixMode.toString(8)}): "${entryName}".`);
    }

    const normalizedKey = entryName.endsWith('/') ? entryName.slice(0, -1) : entryName;
    if (seenNames.has(normalizedKey)) {
      throw new Error(`Duplicate ZIP entry detected: "${entryName}".`);
    }
    seenNames.add(normalizedKey);

    totalUncompressed += uncompressedSize;
    if (totalUncompressed > MAX_ARCHIVE_BYTES) {
      throw new Error(`ZIP uncompressed size exceeds ${MAX_ARCHIVE_BYTES} bytes.`);
    }

    const isDir = entryName.endsWith('/');
    if (
      (isDir && uncompressedSize !== 0) ||
      (method === 0 && compressedSize !== uncompressedSize) ||
      (unixMode === 0o040000 && !isDir) ||
      (unixMode === 0o100000 && isDir)
    ) {
      throw new Error(`Inconsistent ZIP entry type or size for "${entryName}".`);
    }

    const lh = localHeaderOffset;
    if (lh + 30 > cdOffset || zipBuffer.readUInt32LE(lh) !== 0x04034b50) {
      throw new Error(`Invalid ZIP local header for "${entryName}".`);
    }
    const localNameEnd = lh + 30 + zipBuffer.readUInt16LE(lh + 26);
    const dataStart = localNameEnd + zipBuffer.readUInt16LE(lh + 28);
    const dataEnd = dataStart + compressedSize;
    if (
      dataEnd > cdOffset ||
      !zipBuffer.subarray(lh + 30, localNameEnd).equals(nameBytes) ||
      zipBuffer.readUInt16LE(lh + 6) !== flags ||
      zipBuffer.readUInt16LE(lh + 8) !== method
    ) {
      throw new Error(`ZIP local header mismatch or invalid data bounds for "${entryName}".`);
    }
    validateZipExtraFields(zipBuffer, localNameEnd, dataStart);
    parsedEntries.push({
      entryName, isDir, method, crc, compressedSize, uncompressedSize,
      localHeaderOffset, dataStart, dataEnd, hasDescriptor: (flags & 8) !== 0,
    });
    cursor = nameEnd + extraLen + commentLen;
  }

  if (cursor !== cdOffset + cdSize) throw new Error('Unexpected data in ZIP Central Directory.');

  // The artifact producer writes contiguous local records with optional 32-bit descriptors.
  parsedEntries.sort((a, b) => a.localHeaderOffset - b.localHeaderOffset);
  const fileNames = new Set(parsedEntries.filter((entry) => !entry.isDir).map((entry) => entry.entryName));
  let nextOffset = 0;
  for (const entry of parsedEntries) {
    if (entry.localHeaderOffset !== nextOffset) {
      throw new Error('ZIP local records overlap or contain unexpected gaps.');
    }
    const lh = entry.localHeaderOffset;
    const sizes = [entry.crc, entry.compressedSize, entry.uncompressedSize];
    for (const [index, expected] of sizes.entries()) {
      const actual = zipBuffer.readUInt32LE(lh + 14 + index * 4);
      if (actual !== expected && !(entry.hasDescriptor && actual === 0)) {
        throw new Error(`ZIP local CRC or size mismatch for "${entry.entryName}".`);
      }
    }

    nextOffset = entry.dataEnd;
    if (entry.hasDescriptor) {
      const descriptorMatches = (offset) => offset + 12 <= cdOffset &&
        sizes.every((value, index) => zipBuffer.readUInt32LE(offset + index * 4) === value);
      // The optional signature can also be a valid CRC, so check both layouts.
      if (descriptorMatches(nextOffset + 4) && zipBuffer.readUInt32LE(nextOffset) === 0x08074b50) {
        nextOffset += 16;
      } else if (descriptorMatches(nextOffset)) {
        nextOffset += 12;
      } else {
        throw new Error(`Invalid ZIP data descriptor for "${entry.entryName}".`);
      }
    }

    const segments = entry.entryName.split('/').slice(0, -1);
    if (entry.isDir) segments.pop();
    let parent = '';
    for (const segment of segments) {
      parent = parent ? `${parent}/${segment}` : segment;
      if (fileNames.has(parent)) throw new Error(`ZIP file/directory collision at "${parent}".`);
    }
  }
  if (nextOffset !== cdOffset) throw new Error('Unexpected data before ZIP Central Directory.');

  // Extract into fresh isolated directory
  const resolvedTarget = path.resolve(targetDir);
  if (fs.existsSync(resolvedTarget)) {
    assertNotSymlink(resolvedTarget, 'extraction target');
    if (fs.readdirSync(resolvedTarget).length > 0) {
      throw new Error(`Extraction target directory must be empty: ${resolvedTarget}`);
    }
  } else {
    fs.mkdirSync(resolvedTarget, { recursive: true });
  }

  for (const entry of parsedEntries) {
    const rel = entry.isDir ? entry.entryName.slice(0, -1) : entry.entryName;
    const destPath = path.resolve(resolvedTarget, rel);
    if (!destPath.startsWith(resolvedTarget + path.sep)) {
      throw new Error(`ZIP entry escapes extraction root: "${entry.entryName}".`);
    }

    const compressed = zipBuffer.subarray(entry.dataStart, entry.dataEnd);
    const content = entry.method === 0 ? compressed : inflateRawSync(compressed, {
      // zlib requires a positive limit. The exact-size check also covers empty entries.
      maxOutputLength: Math.max(1, entry.uncompressedSize),
    });
    if (content.length !== entry.uncompressedSize) {
      throw new Error(`ZIP uncompressed size mismatch for "${entry.entryName}".`);
    }
    if (crc32(content) !== entry.crc) {
      throw new Error(`ZIP CRC mismatch for "${entry.entryName}".`);
    }
    if (entry.isDir) {
      fs.mkdirSync(destPath, { recursive: true });
      continue;
    }

    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, content);
  }

  return { extractedCount: parsedEntries.length, totalUncompressed };
}

export async function downloadAndVerifyArchive({
  artifactId,
  expectedDigest,
  token,
  fetchImpl = fetch,
}) {
  if (!Number.isSafeInteger(artifactId) || artifactId <= 0) {
    throw new Error(`Invalid artifact ID: ${artifactId}`);
  }
  if (typeof expectedDigest !== 'string' || !SHA256_DIGEST_RE.test(expectedDigest)) {
    throw new Error(`Invalid expected digest for artifact ${artifactId}.`);
  }
  if (!token) {
    throw new Error('GITHUB_TOKEN is required to download CI artifacts.');
  }

  const apiUrl = `https://api.github.com/repos/${EXPECTED_REPOSITORY}/actions/artifacts/${artifactId}/zip`;
  let archiveRes;
  try {
    archiveRes = await fetchImpl(apiUrl, {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'X-GitHub-Api-Version': '2022-11-28',
      },
      redirect: 'manual',
    });
  } catch {
    throw new Error(`Artifact ${artifactId} GitHub download request failed.`);
  }

  if (archiveRes.status === 302) {
    try {
      const location = new URL(archiveRes.headers.get('location') ?? '');
      if (location.protocol !== 'https:' || location.username || location.password) {
        throw new Error('Invalid signed redirect.');
      }
      archiveRes = await fetchImpl(location.href, { redirect: 'error' });
    } catch {
      throw new Error(`Artifact ${artifactId} signed download redirect failed.`);
    }
  }

  if (!archiveRes.ok) {
    throw new Error(`Artifact ${artifactId} archive download failed with HTTP ${archiveRes.status}.`);
  }

  let reader;
  let buffer = Buffer.alloc(0);
  let size = 0;
  try {
    reader = archiveRes.body?.getReader();
    if (!reader) throw new Error('Missing response body.');
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const nextSize = size + value.byteLength;
      if (nextSize > MAX_ARCHIVE_BYTES) {
        await reader.cancel().catch(() => {});
        size = nextSize;
        break;
      }
      if (nextSize > buffer.length) {
        const capacity = Math.min(MAX_ARCHIVE_BYTES, Math.max(nextSize, buffer.length * 2, 64 * 1024));
        const grown = Buffer.allocUnsafe(capacity);
        buffer.copy(grown, 0, 0, size);
        buffer = grown;
      }
      buffer.set(value, size);
      size = nextSize;
    }
  } catch {
    throw new Error(`Artifact ${artifactId} archive response stream failed.`);
  }
  if (size === 0 || size > MAX_ARCHIVE_BYTES) {
    throw new Error(`Downloaded archive for artifact ${artifactId} is empty or exceeds ${MAX_ARCHIVE_BYTES} bytes.`);
  }
  const archiveBuf = buffer.subarray(0, size);

  const actualDigest = `sha256:${sha256Buffer(archiveBuf)}`;
  if (actualDigest !== expectedDigest) {
    throw new Error(
      `Archive SHA-256 digest mismatch for artifact ${artifactId}: expected ${expectedDigest}, got ${actualDigest}.`,
    );
  }

  return { archiveBuf, actualDigest };
}

function collectFilesStrict(distDir) {
  assertNotSymlink(distDir, 'dist root');
  const files = [];

  const walk = (currentDir) => {
    for (const name of fs.readdirSync(currentDir)) {
      const fullPath = path.join(currentDir, name);
      const relPath = path.relative(distDir, fullPath).replace(/\\/g, '/');

      if (relPath.includes('..') || relPath.startsWith('/')) {
        throw new Error(`Unsafe extracted path in dist/: ${relPath}`);
      }
      if (name.startsWith('.')) {
        throw new Error(`Unexpected hidden entry in dist/: ${relPath}`);
      }

      const stat = assertNotSymlink(fullPath, `dist entry "${relPath}"`);
      if (stat.isDirectory()) {
        walk(fullPath);
        continue;
      }
      if (!stat.isFile()) {
        throw new Error(`Unexpected non-file entry in dist/: ${relPath}`);
      }
      files.push({ fullPath, relPath, size: stat.size });
    }
  };

  walk(distDir);
  files.sort((a, b) => comparePosixPaths(a.relPath, b.relPath));
  return files;
}

function validateMetaDirectory(metaDir) {
  assertNotSymlink(metaDir, 'metadata root');
  const entries = fs.readdirSync(metaDir).sort(comparePosixPaths);
  const expectedEntries = ['manifest.sha256.json', 'provenance.json'];
  if (JSON.stringify(entries) !== JSON.stringify(expectedEntries)) {
    throw new Error(
      `Unexpected metadata directory contents: expected [${expectedEntries.join(', ')}], found [${entries.join(', ')}].`,
    );
  }
  for (const name of expectedEntries) {
    const stat = assertNotSymlink(path.join(metaDir, name), `metadata file "${name}"`);
    if (!stat.isFile()) {
      throw new Error(`Metadata entry "${name}" must be a regular file.`);
    }
  }
}

function validateManifestSchema(manifest) {
  if (!manifest || typeof manifest !== 'object') {
    throw new Error('Manifest must be a JSON object.');
  }
  if (manifest.schemaVersion !== 1) {
    throw new Error(`Unsupported manifest schemaVersion: ${manifest.schemaVersion}`);
  }
  if (!Number.isSafeInteger(manifest.fileCount) || manifest.fileCount <= 0) {
    throw new Error(`Invalid manifest fileCount: ${manifest.fileCount}`);
  }
  if (!Number.isSafeInteger(manifest.totalBytes) || manifest.totalBytes < 0) {
    throw new Error(`Invalid manifest totalBytes: ${manifest.totalBytes}`);
  }
  if (typeof manifest.manifestDigest !== 'string' || !HEX64_RE.test(manifest.manifestDigest)) {
    throw new Error(`Invalid manifestDigest format: ${manifest.manifestDigest}`);
  }
  if (!Array.isArray(manifest.files) || manifest.files.length !== manifest.fileCount) {
    throw new Error(
      `Manifest files array length (${manifest.files?.length}) does not match manifest.fileCount (${manifest.fileCount}).`,
    );
  }

  const seenPaths = new Set();
  for (const entry of manifest.files) {
    if (!entry || typeof entry !== 'object') {
      throw new Error('Manifest contains invalid file entry.');
    }
    if (
      typeof entry.path !== 'string' ||
      entry.path.length === 0 ||
      entry.path.includes('..') ||
      entry.path.includes('\\') ||
      entry.path.startsWith('/')
    ) {
      throw new Error(`Invalid manifest file path: "${entry.path}".`);
    }
    if (seenPaths.has(entry.path)) {
      throw new Error(`Duplicate manifest file path: "${entry.path}".`);
    }
    seenPaths.add(entry.path);
    if (typeof entry.sha256 !== 'string' || !HEX64_RE.test(entry.sha256)) {
      throw new Error(`Invalid SHA-256 hash in manifest for "${entry.path}": ${entry.sha256}`);
    }
    if (!Number.isSafeInteger(entry.size) || entry.size < 0) {
      throw new Error(`Invalid size in manifest for "${entry.path}": ${entry.size}`);
    }
  }
}

function validateProvenanceSchema(provenance) {
  if (provenance?.schemaVersion !== 1) {
    throw new Error('Unsupported provenance schemaVersion.');
  }
  const stringFields = [
    'repository', 'workflow', 'runId', 'runAttempt', 'commitSha', 'branch', 'event',
    'buildMode', 'manifestDigest', 'generatedAt', 'limitations',
  ];
  for (const field of stringFields) {
    if (typeof provenance[field] !== 'string' || provenance[field].length === 0) {
      throw new Error(`Invalid provenance field type or value: ${field}.`);
    }
  }
  if (
    !POSITIVE_DECIMAL_RE.test(provenance.runId) ||
    !POSITIVE_DECIMAL_RE.test(provenance.runAttempt) ||
    !SHA40_RE.test(provenance.commitSha) ||
    !HEX64_RE.test(provenance.manifestDigest) ||
    !Number.isSafeInteger(provenance.fileCount) || provenance.fileCount <= 0 ||
    !Number.isSafeInteger(provenance.totalBytes) || provenance.totalBytes < 0 ||
    !['preview', 'production'].includes(provenance.buildMode) ||
    (provenance.buildMode === 'preview'
      ? provenance.canonicalOrigin !== null
      : typeof provenance.canonicalOrigin !== 'string' || provenance.canonicalOrigin.length === 0) ||
    !Number.isFinite(Date.parse(provenance.generatedAt))
  ) {
    throw new Error('Invalid provenance field values.');
  }
}

export function verifyDownloadedBundle({
  distDir,
  metaDir,
  expectedRepo = EXPECTED_REPOSITORY,
  expectedWorkflowName = EXPECTED_CI_WORKFLOW_NAME,
  expectedRunId,
  expectedRunAttempt,
  expectedSha,
  expectedBranch = 'main',
  expectedEvent = 'push',
  expectedOrigin,
  verificationOnly = false,
}) {
  const resolvedDist = path.resolve(distDir);
  const resolvedMeta = path.resolve(metaDir);

  if (
    resolvedMeta === resolvedDist ||
    resolvedMeta.startsWith(resolvedDist + path.sep)
  ) {
    throw new Error('Verification metadata directory must remain outside dist/.');
  }

  validateMetaDirectory(resolvedMeta);

  const manifest = JSON.parse(
    fs.readFileSync(path.join(resolvedMeta, 'manifest.sha256.json'), 'utf8'),
  );
  const provenance = JSON.parse(
    fs.readFileSync(path.join(resolvedMeta, 'provenance.json'), 'utf8'),
  );

  validateManifestSchema(manifest);
  validateProvenanceSchema(provenance);

  if (provenance.repository !== expectedRepo) {
    throw new Error(`Provenance repository mismatch: "${provenance.repository}".`);
  }
  if (provenance.workflow !== expectedWorkflowName) {
    throw new Error(`Provenance workflow mismatch: "${provenance.workflow}".`);
  }
  if (provenance.runId !== expectedRunId) {
    throw new Error(`Provenance runId mismatch: "${provenance.runId}".`);
  }
  if (provenance.runAttempt !== expectedRunAttempt) {
    throw new Error(`Provenance runAttempt mismatch: "${provenance.runAttempt}".`);
  }
  if (provenance.commitSha !== expectedSha) {
    throw new Error(`Provenance commitSha mismatch: "${provenance.commitSha}".`);
  }
  if (provenance.branch !== expectedBranch) {
    throw new Error(`Provenance branch mismatch: "${provenance.branch}".`);
  }
  if (provenance.event !== expectedEvent) {
    throw new Error(`Provenance event mismatch: "${provenance.event}".`);
  }
  if (!verificationOnly && provenance.buildMode !== 'production') {
    throw new Error(
      `Deployment rejected: buildMode is "${provenance.buildMode}", expected "production".`,
    );
  }
  if (!verificationOnly && provenance.canonicalOrigin !== expectedOrigin) {
    throw new Error(
      `Canonical origin mismatch: expected "${expectedOrigin}", got "${provenance.canonicalOrigin}".`,
    );
  }

  const manifestSorted = [...manifest.files].sort((a, b) =>
    comparePosixPaths(a.path, b.path),
  );
  const canonicalLines = manifestSorted.map((e) => `${e.sha256}  ${e.path}\n`).join('');
  const recomputedManifestDigest = sha256Buffer(Buffer.from(canonicalLines, 'utf8'));

  if (recomputedManifestDigest !== manifest.manifestDigest) {
    throw new Error(
      `Manifest digest mismatch: expected ${manifest.manifestDigest}, recomputed ${recomputedManifestDigest}.`,
    );
  }
  if (provenance.manifestDigest !== manifest.manifestDigest) {
    throw new Error('Provenance manifestDigest disagrees with manifest.sha256.json.');
  }
  if (
    provenance.fileCount !== manifest.fileCount ||
    provenance.totalBytes !== manifest.totalBytes
  ) {
    throw new Error('Provenance fileCount or totalBytes disagrees with manifest.sha256.json.');
  }

  const actualFiles = collectFilesStrict(resolvedDist);
  if (actualFiles.length !== manifest.fileCount || actualFiles.length !== provenance.fileCount) {
    throw new Error(
      `Extracted dist/ file count (${actualFiles.length}) does not match manifest (${manifest.fileCount}) / provenance (${provenance.fileCount}).`,
    );
  }

  let actualTotalBytes = 0;
  for (let i = 0; i < manifestSorted.length; i += 1) {
    const expected = manifestSorted[i];
    const actual = actualFiles[i];
    if (actual.relPath !== expected.path) {
      throw new Error(
        `File inventory mismatch: expected "${expected.path}", found "${actual.relPath}".`,
      );
    }
    if (actual.size !== expected.size) {
      throw new Error(
        `File size mismatch for "${actual.relPath}": expected ${expected.size}, got ${actual.size}.`,
      );
    }
    const actualHash = sha256Buffer(fs.readFileSync(actual.fullPath));
    if (actualHash !== expected.sha256) {
      throw new Error(
        `File SHA-256 mismatch for "${actual.relPath}": expected ${expected.sha256}, got ${actualHash}.`,
      );
    }
    actualTotalBytes += actual.size;
  }

  if (actualTotalBytes !== manifest.totalBytes) {
    throw new Error(
      `Total byte count mismatch: expected ${manifest.totalBytes}, got ${actualTotalBytes}.`,
    );
  }

  verifyDistArtifact({
    distDir: resolvedDist,
    outDir: path.join(os.tmpdir(), 'portfolio-deploy-nonmutating-check'),
    env: {
      PORTFOLIO_BUILD_MODE: provenance.buildMode,
      PUBLIC_SITE_URL: verificationOnly ? provenance.canonicalOrigin ?? undefined : expectedOrigin,
      CF_PAGES_BRANCH: 'main',
    },
    writeArtifacts: false,
  });

  return {
    fileCount: actualFiles.length,
    totalBytes: actualTotalBytes,
    manifestDigest: manifest.manifestDigest,
    canonicalOrigin: provenance.canonicalOrigin,
    buildMode: provenance.buildMode,
  };
}

async function fetchGitHubJson(apiUrl, token, fetchImpl = fetch) {
  const res = await fetchImpl(apiUrl, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub API ${apiUrl} failed (${res.status}): ${body.slice(0, 300)}`);
  }
  return res.json();
}

async function fetchAllRunArtifacts(runId, token, fetchImpl = fetch) {
  const pageSize = 100;
  const maxPages = 10;
  const artifacts = [];
  const ids = new Set();
  let totalCount;

  for (let page = 1; page <= maxPages; page += 1) {
    const listing = await fetchGitHubJson(
      `https://api.github.com/repos/${EXPECTED_REPOSITORY}/actions/runs/${runId}/artifacts?per_page=${pageSize}&page=${page}`,
      token,
      fetchImpl,
    );
    totalCount ??= listing?.total_count;
    if (
      !Number.isSafeInteger(totalCount) || totalCount < 0 ||
      totalCount !== listing?.total_count || !Array.isArray(listing?.artifacts) ||
      listing.artifacts.length !== Math.min(pageSize, totalCount - artifacts.length)
    ) {
      throw new Error('Invalid or incomplete artifact listing.');
    }
    if (totalCount > maxPages * pageSize) {
      throw new Error('Artifact listing exceeds the supported pagination limit.');
    }
    for (const artifact of listing.artifacts) {
      if (!Number.isSafeInteger(artifact?.id) || artifact.id <= 0 || ids.has(artifact.id) ||
          typeof artifact.name !== 'string' || typeof artifact.expired !== 'boolean') {
        throw new Error('Invalid or duplicate artifact listing entry.');
      }
      ids.add(artifact.id);
      artifacts.push(artifact);
    }
    if (artifacts.length === totalCount) return { artifacts, totalArtifactCount: totalCount };
  }
  throw new Error('Incomplete artifact listing at the pagination limit.');
}

function authorizeCliEnv(env) {
  validateDispatchAuthorization({
    ref: env.GITHUB_REF,
    actor: env.GITHUB_ACTOR,
    triggeringActor: env.GITHUB_TRIGGERING_ACTOR,
    confirmProduction: env.CONFIRM_PRODUCTION,
    mode: env.DEPLOYMENT_MODE,
  });
}

export async function runCli(argv = process.argv.slice(2), env = process.env, fetchImpl = fetch) {
  const [command] = argv;
  authorizeCliEnv(env);

  if (command === 'verify-api') {
    const token = env.GITHUB_TOKEN;
    if (!token) throw new Error('GITHUB_TOKEN is required.');

    const runId = env.CI_RUN_ID;
    const runAttempt = env.CI_RUN_ATTEMPT;
    const targetSha = env.TARGET_SHA;
    const workflowRevisionSha = env.GITHUB_SHA;

    validateApiInputs({
      runId,
      runAttempt,
      targetSha,
      repository: env.GITHUB_REPOSITORY,
    });

    const [mainRef, run, artifactListing] = await Promise.all([
      fetchGitHubJson(
        `https://api.github.com/repos/${EXPECTED_REPOSITORY}/git/ref/heads/main`,
        token,
        fetchImpl,
      ),
      fetchGitHubJson(
        `https://api.github.com/repos/${EXPECTED_REPOSITORY}/actions/runs/${runId}/attempts/${runAttempt}`,
        token,
        fetchImpl,
      ),
      fetchAllRunArtifacts(runId, token, fetchImpl),
    ]);

    const result = validateCiRunAndArtifacts({
      run,
      artifacts: artifactListing.artifacts,
      totalArtifactCount: artifactListing.totalArtifactCount,
      mainHeadSha: mainRef.object?.sha,
      expectedRepo: env.GITHUB_REPOSITORY ?? EXPECTED_REPOSITORY,
      expectedWorkflowPath: EXPECTED_CI_WORKFLOW_PATH,
      expectedRunId: runId,
      expectedRunAttempt: runAttempt,
      expectedTargetSha: targetSha,
      workflowRevisionSha,
    });

    const outFile = env.GITHUB_OUTPUT;
    if (outFile) {
      fs.appendFileSync(
        outFile,
        [
          `dist_artifact_name=${result.distArtifact.name}`,
          `dist_artifact_id=${result.distArtifact.id}`,
          `dist_artifact_digest=${result.distArtifact.digest}`,
          `meta_artifact_name=${result.metaArtifact.name}`,
          `meta_artifact_id=${result.metaArtifact.id}`,
          `meta_artifact_digest=${result.metaArtifact.digest}`,
          `verified_sha=${result.verifiedSha}`,
          '',
        ].join('\n'),
        'utf8',
      );
    }

    console.log(
      `[verify-deployment] API provenance PASS: run=${run.id}#${run.run_attempt}, sha=${result.verifiedSha}, dist=${result.distArtifact.name}`,
    );
    return result;
  }

  if (command === 'download-archives') {
    const token = env.GITHUB_TOKEN;
    if (![env.DIST_ARTIFACT_ID, env.META_ARTIFACT_ID].every((id) => POSITIVE_DECIMAL_RE.test(id ?? ''))) {
      throw new Error('Artifact IDs must be canonical positive decimals.');
    }
    const distId = Number(env.DIST_ARTIFACT_ID);
    const distDigest = env.DIST_ARTIFACT_DIGEST;
    const metaId = Number(env.META_ARTIFACT_ID);
    const metaDigest = env.META_ARTIFACT_DIGEST;
    const distDir = env.DIST_DIR || 'downloaded-dist';
    const metaDir = env.META_DIR || 'downloaded-meta';

    const [{ archiveBuf: distZip }, { archiveBuf: metaZip }] = await Promise.all([
      downloadAndVerifyArchive({ artifactId: distId, expectedDigest: distDigest, token, fetchImpl }),
      downloadAndVerifyArchive({ artifactId: metaId, expectedDigest: metaDigest, token, fetchImpl }),
    ]);

    const distExtract = validateAndExtractZip(distZip, distDir);
    const metaExtract = validateAndExtractZip(metaZip, metaDir);

    console.log(
      `[verify-deployment] Archive download & safe extraction PASS: dist=${distExtract.extractedCount} entries, meta=${metaExtract.extractedCount} entries`,
    );
    return { distExtract, metaExtract };
  }

  if (command === 'verify-bundle') {
    if (env.GITHUB_REPOSITORY !== undefined && env.GITHUB_REPOSITORY !== EXPECTED_REPOSITORY) {
      throw new Error(`Repository context mismatch: "${env.GITHUB_REPOSITORY}".`);
    }
    const result = verifyDownloadedBundle({
      distDir: env.DIST_DIR || 'downloaded-dist',
      metaDir: env.META_DIR || 'downloaded-meta',
      expectedRepo: EXPECTED_REPOSITORY,
      expectedWorkflowName: EXPECTED_CI_WORKFLOW_NAME,
      expectedRunId: env.CI_RUN_ID,
      expectedRunAttempt: env.CI_RUN_ATTEMPT,
      expectedSha: env.VERIFIED_SHA,
      expectedBranch: 'main',
      expectedEvent: 'push',
      expectedOrigin: env.PUBLIC_SITE_URL,
      verificationOnly: env.DEPLOYMENT_MODE === 'verify-only',
    });
    if (env.DEPLOYMENT_MODE === 'verify-only' && env.GITHUB_OUTPUT) {
      fs.appendFileSync(
        env.GITHUB_OUTPUT,
        `build_mode=${result.buildMode}\nmanifest_digest=${result.manifestDigest}\n`,
        'utf8',
      );
    }
    console.log(
      `[verify-deployment] Bundle integrity PASS: ${result.fileCount} files, ${result.totalBytes} bytes, origin=${result.canonicalOrigin}, manifestDigest=${result.manifestDigest}`,
    );
    return result;
  }

  if (command === 'verify-head') {
    const token = env.GITHUB_TOKEN;
    if (!token) throw new Error('GITHUB_TOKEN is required.');
    const verifiedSha = env.VERIFIED_SHA;
    if (typeof verifiedSha !== 'string' || !SHA40_RE.test(verifiedSha)) {
      throw new Error(`Invalid VERIFIED_SHA: "${verifiedSha}".`);
    }
    const mainRef = await fetchGitHubJson(
      `https://api.github.com/repos/${EXPECTED_REPOSITORY}/git/ref/heads/main`,
      token,
      fetchImpl,
    );
    if (mainRef.object?.sha !== verifiedSha) {
      throw new Error(
        `Stale main revision detected immediately before upload: verified=${verifiedSha}, current=${mainRef.object?.sha}.`,
      );
    }
    console.log(`[verify-deployment] Pre-upload main HEAD PASS: ${verifiedSha}`);
    return { mainHeadSha: mainRef.object.sha };
  }

  throw new Error('Usage: verify-deployment.mjs <verify-api|download-archives|verify-bundle|verify-head>');
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  runCli().catch((err) => {
    console.error(`[verify-deployment] FAIL: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  });
}
