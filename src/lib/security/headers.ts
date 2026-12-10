import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface InlineHashInventory {
  readonly scriptHashes: readonly string[];
  readonly styleHashes: readonly string[];
}

export interface GeneratedHeadersResult {
  readonly headersPath: string;
  readonly scriptHashes: readonly string[];
  readonly styleHashes: readonly string[];
  readonly cspValue: string;
  readonly byteLength: number;
}

const INLINE_SCRIPT_REGEX = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
const INLINE_STYLE_REGEX = /<style[^>]*>([\s\S]*?)<\/style>/gi;

function sha256Base64(content: string): string {
  const digest = createHash('sha256').update(content, 'utf8').digest('base64');
  return `'sha256-${digest}'`;
}

export function extractInlineHashesFromHtml(html: string): InlineHashInventory {
  const scriptSet = new Set<string>();
  const styleSet = new Set<string>();

  for (const match of html.matchAll(INLINE_SCRIPT_REGEX)) {
    const body = match[1] ?? '';
    if (body.length > 0) {
      scriptSet.add(sha256Base64(body));
    }
  }

  for (const match of html.matchAll(INLINE_STYLE_REGEX)) {
    const body = match[1] ?? '';
    if (body.length > 0) {
      styleSet.add(sha256Base64(body));
    }
  }

  return {
    scriptHashes: [...scriptSet].sort(),
    styleHashes: [...styleSet].sort(),
  };
}

export function collectDistHtmlFiles(distDir: string): string[] {
  const htmlFiles: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.html')) {
        htmlFiles.push(fullPath);
      }
    }
  };
  walk(distDir);
  return htmlFiles.sort();
}

export function buildCspHeaderValue(
  scriptHashes: readonly string[],
  styleHashes: readonly string[],
): string {
  const scriptSrc = ["'self'", ...new Set(scriptHashes)].join(' ');
  const styleSrc = ["'self'", ...new Set(styleHashes)].join(' ');

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    `style-src ${styleSrc}`,
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'none'",
  ].join('; ');
}

export interface GenerateHeadersOptions {
  readonly indexable?: boolean;
}

export function generateCloudflareHeadersContent(
  distDir: string,
  options: GenerateHeadersOptions = {},
): {
  readonly content: string;
  readonly scriptHashes: readonly string[];
  readonly styleHashes: readonly string[];
  readonly cspValue: string;
} {
  const indexable = options.indexable ?? false;
  const htmlFiles = collectDistHtmlFiles(distDir);
  const allScriptHashes = new Set<string>();
  const allStyleHashes = new Set<string>();

  for (const filePath of htmlFiles) {
    const html = fs.readFileSync(filePath, 'utf8');
    const { scriptHashes, styleHashes } = extractInlineHashesFromHtml(html);
    for (const h of scriptHashes) allScriptHashes.add(h);
    for (const h of styleHashes) allStyleHashes.add(h);
  }

  const scriptHashes = [...allScriptHashes].sort();
  const styleHashes = [...allStyleHashes].sort();
  const cspValue = buildCspHeaderValue(scriptHashes, styleHashes);

  const globalHeaders = [
    '/*',
    `  Content-Security-Policy: ${cspValue}`,
    '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: DENY',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
    ...(indexable ? [] : ['  X-Robots-Tag: noindex, nofollow']),
  ];

  const lines = [
    ...globalHeaders,
    '',
    '/_astro/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
    '/fonts/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
    '/Tanmay_Bhatnagar_Resume.pdf',
    '  Cache-Control: public, max-age=3600, must-revalidate',
    '',
  ];

  return {
    content: lines.join('\n'),
    scriptHashes,
    styleHashes,
    cspValue,
  };
}

export function writeCloudflareHeaders(
  distDir: string,
  options: GenerateHeadersOptions = {},
): GeneratedHeadersResult {
  const { content, scriptHashes, styleHashes, cspValue } =
    generateCloudflareHeadersContent(distDir, options);
  const headersPath = path.join(distDir, '_headers');
  fs.writeFileSync(headersPath, content, 'utf8');
  return {
    headersPath,
    scriptHashes,
    styleHashes,
    cspValue,
    byteLength: Buffer.byteLength(content, 'utf8'),
  };
}
