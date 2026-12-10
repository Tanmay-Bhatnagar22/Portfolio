import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import type { AddressInfo } from 'node:net';

interface HeaderRule {
  readonly pattern: string;
  readonly headers: ReadonlyArray<readonly [string, string]>;
}

export interface CspVerificationServer {
  readonly baseUrl: string;
  readonly headersPath: string;
  readonly getConnectProbeHits: () => number;
  readonly resetConnectProbeHits: () => void;
  readonly close: () => Promise<void>;
}

const MIME_TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

export function parseCloudflareHeaders(raw: string): HeaderRule[] {
  const rules: HeaderRule[] = [];
  let currentPattern: string | null = null;
  let currentHeaders: Array<[string, string]> = [];

  for (const rawLine of raw.split(/\r?\n/)) {
    if (!rawLine.trim() || rawLine.trimStart().startsWith('#')) {
      continue;
    }
    if (!rawLine.startsWith(' ') && !rawLine.startsWith('\t')) {
      if (currentPattern !== null) {
        rules.push({ pattern: currentPattern, headers: currentHeaders });
      }
      currentPattern = rawLine.trim();
      currentHeaders = [];
    } else if (currentPattern !== null) {
      const colonIdx = rawLine.indexOf(':');
      if (colonIdx !== -1) {
        const name = rawLine.slice(0, colonIdx).trim();
        const value = rawLine.slice(colonIdx + 1).trim();
        currentHeaders.push([name, value]);
      }
    }
  }

  if (currentPattern !== null) {
    rules.push({ pattern: currentPattern, headers: currentHeaders });
  }

  return rules;
}

function matchesRule(requestPath: string, pattern: string): boolean {
  if (pattern === '/*') {
    return true;
  }
  if (pattern.endsWith('/*')) {
    const prefix = pattern.slice(0, -1);
    return requestPath.startsWith(prefix);
  }
  return requestPath === pattern;
}

function resolveDistFile(distDir: string, urlPathname: string): {
  readonly filePath: string;
  readonly statusCode: number;
} {
  let decoded: string;
  try {
    decoded = decodeURIComponent(urlPathname);
  } catch {
    return { filePath: path.join(distDir, '404.html'), statusCode: 404 };
  }

  if (decoded === '/_headers' || decoded.includes('..') || decoded.includes('\\')) {
    return { filePath: path.join(distDir, '404.html'), statusCode: 404 };
  }

  const normalizedRel = decoded.replace(/^\/+/, '');
  const resolvedRoot = path.resolve(distDir);

  const candidates: string[] = [];
  if (!normalizedRel) {
    candidates.push(path.join(resolvedRoot, 'index.html'));
  } else {
    const direct = path.resolve(resolvedRoot, normalizedRel);
    if (!direct.startsWith(resolvedRoot + path.sep)) {
      return { filePath: path.join(resolvedRoot, '404.html'), statusCode: 404 };
    }
    candidates.push(direct, path.join(direct, 'index.html'));
  }

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return { filePath: candidate, statusCode: 200 };
    }
  }

  return { filePath: path.join(resolvedRoot, '404.html'), statusCode: 404 };
}

export async function startCspVerificationServer(
  distDir: string = path.resolve(process.cwd(), 'dist'),
): Promise<CspVerificationServer> {
  const headersPath = path.join(distDir, '_headers');
  if (!fs.existsSync(headersPath)) {
    throw new Error(`Missing built headers file at ${headersPath}`);
  }

  const rules = parseCloudflareHeaders(fs.readFileSync(headersPath, 'utf8'));
  let connectProbeHits = 0;

  const server = http.createServer((req, res) => {
    const parsedUrl = new URL(req.url ?? '/', 'http://127.0.0.1');
    const pathname = parsedUrl.pathname;

    if (pathname === '/__test/connect-probe') {
      connectProbeHits += 1;
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('probe-ok');
      return;
    }

    if (pathname === '/__test/frame-parent') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!doctype html>
<html lang="en">
  <head><meta charset="utf-8" /><title>Frame Test Parent</title></head>
  <body>
    <iframe id="target-frame" src="/projects/tracelens" title="Framed Portfolio"></iframe>
  </body>
</html>`);
      return;
    }

    const { filePath, statusCode } = resolveDistFile(distDir, pathname);
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';

    const headerMap = new Map<string, string>();
    headerMap.set('Content-Type', contentType);
    for (const rule of rules) {
      if (matchesRule(pathname, rule.pattern)) {
        for (const [name, value] of rule.headers) {
          headerMap.set(name, value);
        }
      }
    }

    const body = fs.readFileSync(filePath);
    res.writeHead(statusCode, Object.fromEntries(headerMap.entries()));
    res.end(body);
  });

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve());
  });

  const addr = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  return {
    baseUrl,
    headersPath,
    getConnectProbeHits: () => connectProbeHits,
    resetConnectProbeHits: () => {
      connectProbeHits = 0;
    },
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}
