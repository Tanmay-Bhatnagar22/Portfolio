import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const fontsDir = path.join(repoRoot, 'public', 'fonts');

const EXPECTED_FONT_FILES = [
  'geist-sans/geist-sans-400.woff2',
  'geist-sans/geist-sans-500.woff2',
  'geist-sans/geist-sans-600.woff2',
  'geist-sans/OFL.txt',
  'ibm-plex-mono/ibm-plex-mono-400.woff2',
  'ibm-plex-mono/ibm-plex-mono-500.woff2',
  'ibm-plex-mono/ibm-plex-mono-600.woff2',
  'ibm-plex-mono/OFL.txt',
] as const;

function listRelativeFiles(dir: string, base: string = dir): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listRelativeFiles(full, base));
    } else if (entry.isFile()) {
      results.push(path.relative(base, full).replace(/\\/g, '/'));
    }
  }
  return results.sort();
}

describe('self-hosted WOFF2 fonts and OFL-1.1 licenses', () => {
  it('contains only the 6 approved WOFF2 font weights and 2 OFL.txt files', () => {
    expect(fs.existsSync(fontsDir)).toBe(true);
    expect(listRelativeFiles(fontsDir)).toEqual([...EXPECTED_FONT_FILES].sort());
  });

  it('verifies valid wOF2 headers and matching byte lengths for all 6 WOFF2 files', () => {
    for (const rel of EXPECTED_FONT_FILES) {
      if (!rel.endsWith('.woff2')) {
        continue;
      }
      const data = fs.readFileSync(path.join(fontsDir, rel));
      expect(data.subarray(0, 4).toString('ascii')).toBe('wOF2');
      const headerLength = data.readUInt32BE(8);
      expect(headerLength).toBe(data.length);
    }
  });

  it('retains genuine SIL Open Font License 1.1 notices for both font families', () => {
    const geistOfl = fs.readFileSync(path.join(fontsDir, 'geist-sans/OFL.txt'), 'utf8');
    expect(geistOfl).toContain('SIL OPEN FONT LICENSE Version 1.1');
    expect(geistOfl).toContain('Geist');

    const plexOfl = fs.readFileSync(path.join(fontsDir, 'ibm-plex-mono/OFL.txt'), 'utf8');
    expect(plexOfl).toContain('SIL OPEN FONT LICENSE Version 1.1');
    expect(plexOfl).toContain('IBM Corp.');
  });
});
