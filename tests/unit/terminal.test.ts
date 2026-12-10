import { describe, expect, it } from 'vitest';
import { CREDENTIALS } from '../../src/data/credentials';
import { PROFILE, RESUME_METADATA } from '../../src/data/profile';
import { getAutocompleteSuggestions } from '../../src/lib/terminal/autocomplete';
import {
  executeTerminalCommand,
  isValidPersistedCommand,
  MAX_TERMINAL_HISTORY,
  TERMINAL_HISTORY_STORAGE_KEY,
} from '../../src/lib/terminal/handlers';
import { MAX_TERMINAL_INPUT_LENGTH, parseTerminalCommand } from '../../src/lib/terminal/parser';
import { buildTerminalPayload } from '../../src/lib/terminal/payload';
import { ALL_ALLOWED_COMMANDS, isAllowedCommandName } from '../../src/lib/terminal/registry';
import {
  readSafeSessionHistory,
  writeSafeSessionHistory,
  type SessionStorageLike,
} from '../../src/lib/terminal/storage';

describe('terminal parser, allowlist, and execution', () => {
  const payload = buildTerminalPayload();

  it('builds a strictly public terminal payload without _verification metadata or full case-study prose', () => {
    const serialized = JSON.stringify(payload);
    expect(serialized).not.toContain('_verification');
    expect(serialized).not.toContain('screenshotsApproved');
    expect(serialized).not.toContain('commitSha');
    expect(serialized).not.toContain('engineeringDecisions');
    expect(serialized).not.toContain('testingEvidence');
    expect(payload.projects).toHaveLength(4);
    expect(payload.projects.map((p) => p.slug)).toEqual([
      'tracelens',
      'nexis',
      'aesora',
      'explainable-autism-detection',
    ]);
    expect(payload.credentials).toHaveLength(CREDENTIALS.length);
    expect(payload.credentials).toHaveLength(6);
    expect(payload.resume.publicPath).toBe(RESUME_METADATA.publicPath);
    expect(payload.resume.lastUpdated).toBe(RESUME_METADATA.lastUpdated);
    expect(payload.contact.email).toBe(PROFILE.contact.email);
    expect(payload.contact.githubUrl).toBe(PROFILE.contact.githubUrl);
    expect(payload.contact.linkedinUrl).toBe(PROFILE.contact.linkedinUrl);
    expect(serialized).not.toMatch(/\bnptel\b/i);
  });

  it('maintains the exact 19-command allowlist (15 mandatory + 4 approved extensions)', () => {
    const expectedCommands = [
      'help',
      'whoami',
      'about',
      'ls',
      'cd',
      'pwd',
      'projects',
      'cat',
      'open',
      'skills',
      'experience',
      'education',
      'certifications',
      'resume',
      'github',
      'linkedin',
      'contact',
      'history',
      'clear',
    ];
    expect(ALL_ALLOWED_COMMANDS).toHaveLength(19);
    expect(ALL_ALLOWED_COMMANDS.map((c) => c.name)).toEqual(expectedCommands);
    for (const cmd of expectedCommands) {
      expect(isAllowedCommandName(cmd)).toBe(true);
    }
    expect(isAllowedCommandName('sudo')).toBe(false);
    expect(isAllowedCommandName('HELP')).toBe(false);
  });

  it('strips ASCII control characters, normalizes whitespace, and enforces 128-char boundaries', () => {
    const withCtrl = '  whoami\x00\x07\x1B  ';
    const parsedCtrl = parseTerminalCommand(withCtrl);
    expect(parsedCtrl.command).toBe('whoami');
    expect(parsedCtrl.normalized).toBe('whoami');
    expect(parsedCtrl.truncated).toBe(false);

    const emptyParsed = parseTerminalCommand('   \t\n  ');
    expect(emptyParsed.normalized).toBe('');
    expect(emptyParsed.command).toBe('');
    expect(emptyParsed.truncated).toBe(false);
    const emptyRes = executeTerminalCommand('   ', payload, { cwd: '~', history: [] });
    expect(emptyRes.handled).toBe(true);
    expect(emptyRes.lines).toEqual([]);
    expect(emptyRes.recordInHistory).toBe(false);

    // 127 and 128 chars: not truncated
    const len127 = 'a'.repeat(MAX_TERMINAL_INPUT_LENGTH - 1);
    const len128 = 'a'.repeat(MAX_TERMINAL_INPUT_LENGTH);
    const len129 = 'a'.repeat(MAX_TERMINAL_INPUT_LENGTH + 1);

    expect(parseTerminalCommand(len127).truncated).toBe(false);
    expect(parseTerminalCommand(len128).truncated).toBe(false);
    const parsed129 = parseTerminalCommand(len129);
    expect(parsed129.truncated).toBe(true);
    expect(parsed129.raw).toHaveLength(MAX_TERMINAL_INPUT_LENGTH);

    // Overlength truncation must never turn an invalid long input into an executable/persistable command
    const overlengthValidPrefix = `whoami ${'x'.repeat(MAX_TERMINAL_INPUT_LENGTH)}`;
    const overRes = executeTerminalCommand(overlengthValidPrefix, payload, {
      cwd: '~',
      history: [],
    });
    expect(overRes.handled).toBe(false);
    expect(overRes.recordInHistory).toBe(false);
    expect(isValidPersistedCommand(overlengthValidPrefix, payload)).toBe(false);
  });

  it('executes all 19 allowlisted commands and supported argument forms', () => {
    const commands = [
      'help',
      'whoami',
      'about',
      'pwd',
      'ls',
      'ls .',
      'ls ~',
      'ls projects',
      'ls projects/',
      'projects',
      'cat about.txt',
      'cat skills.txt',
      'cat contact.txt',
      'cat projects/tracelens',
      'cat projects/tracelens/',
      'cat projects/nexis',
      'cat projects/aesora',
      'cat projects/explainable-autism-detection',
      'open tracelens',
      'open nexis',
      'open aesora',
      'open explainable-autism-detection',
      'open home',
      'open /',
      'open about',
      'open projects',
      'open skills',
      'open experience',
      'open credentials',
      'open certifications',
      'open contact',
      'open resume',
      'open github',
      'open linkedin',
      'skills',
      'experience',
      'education',
      'certifications',
      'resume',
      'github',
      'linkedin',
      'contact',
      'history',
      'clear',
    ];

    for (const cmd of commands) {
      const res = executeTerminalCommand(cmd, payload, {
        cwd: '~',
        history: ['whoami'],
      });
      expect(res.handled, `Expected "${cmd}" to be handled`).toBe(true);
    }

    for (const [cmd, expectedCwd] of [
      ['cd projects', '~/projects'],
      ['cd projects/', '~/projects'],
      ['cd ..', '~'],
      ['cd ~', '~'],
      ['cd /', '~'],
      ['cd', '~'],
    ] as const) {
      const res = executeTerminalCommand(cmd, payload, { cwd: '~', history: [] });
      expect(res.handled).toBe(true);
      expect(res.nextCwd).toBe(expectedCwd);
    }

    const lsInside = executeTerminalCommand('ls', payload, {
      cwd: '~/projects',
      history: [],
    });
    expect(lsInside.handled).toBe(true);
    expect(lsInside.lines.some((l) => l.text.includes('tracelens'))).toBe(true);

    const catInside = executeTerminalCommand('cat tracelens', payload, {
      cwd: '~/projects',
      history: [],
    });
    expect(catInside.handled).toBe(true);
    expect(catInside.lines.some((l) => l.text.includes('TraceLens'))).toBe(true);

    const openProj = executeTerminalCommand('open tracelens', payload, {
      cwd: '~',
      history: [],
    });
    expect(openProj.navigation?.href).toBe('/projects/tracelens');
    expect(openProj.navigation?.external).toBe(false);

    const openResume = executeTerminalCommand('open resume', payload, {
      cwd: '~',
      history: [],
    });
    expect(openResume.navigation?.href).toBe(RESUME_METADATA.publicPath);

    // Batch 6.3.2: concise certifications output (6 entries, no individual Verify links, 1 Open /credentials link)
    const certsRes = executeTerminalCommand('certifications', payload, {
      cwd: '~',
      history: [],
    });
    expect(certsRes.handled).toBe(true);
    expect(certsRes.lines[0]?.text).toBe('Verified Credentials (6):');
    const credLines = certsRes.lines.slice(1, 7);
    expect(credLines).toHaveLength(6);
    for (let i = 0; i < CREDENTIALS.length; i += 1) {
      const cred = CREDENTIALS[i]!;
      expect(credLines[i]?.text).toContain(cred.title);
      expect(credLines[i]?.text).toContain(cred.issuer);
      expect(credLines[i]?.text).toContain(cred.issueDate);
      expect(credLines[i]?.link).toBeUndefined();
    }
    expect(certsRes.lines[7]?.link).toEqual({
      label: 'Open /credentials',
      href: '/credentials',
      external: false,
    });
    expect(CREDENTIALS.filter((c) => Boolean(c.verificationUrl))).toHaveLength(5);
  });

  it('rejects unknown commands, prototype keys, invalid args, traversal paths, and unsafe URLs safely', () => {
    for (const bad of [
      '__proto__',
      'constructor',
      'toString',
      'valueOf',
      'hasOwnProperty',
      'HELP',
      'rm -rf /',
      'whoami && ls',
      '$(id)',
      '<script>alert(1)</script>',
      'cat',
      'cat projects/unknown',
      'cat projects/tracelens extra',
      'cat ../../etc/passwd',
      'cat resume',
      'open',
      'open about.txt',
      'open //evil.com',
      'open javascript:alert(1)',
      'open data:text/html,<script>alert(1)</script>',
      'cd ../..',
      'cd /etc',
      'cd projects extra',
      'ls /etc',
      'ls projects extra',
    ]) {
      const res = executeTerminalCommand(bad, payload, { cwd: '~', history: [] });
      expect(res.handled, `Expected "${bad}" to be rejected`).toBe(false);
      expect(res.recordInHistory).toBe(false);
      expect(res.navigation).toBeUndefined();
      expect(isValidPersistedCommand(bad, payload)).toBe(false);
    }
  });

  it('enforces command-specific history persistence validation across all 19 commands', () => {
    // Valid persisted forms (including context-dependent ls/cat)
    for (const valid of [
      'whoami',
      '  cat   projects/tracelens  ',
      'cat about.txt',
      'cat skills.txt',
      'cat contact.txt',
      'cat tracelens',
      'open tracelens',
      'open resume',
      'open github',
      'open linkedin',
      'open about',
      'open /',
      'cd',
      'cd ..',
      'cd /',
      'cd projects/',
      'ls',
      'ls .',
      'ls ~',
      'ls projects/',
    ]) {
      expect(isValidPersistedCommand(valid, payload), `Expected "${valid}" valid`).toBe(true);
    }

    // Invalid cross-command & excess-arg combinations
    for (const invalid of [
      'cat resume',
      'cat github',
      'cat linkedin',
      'cat about',
      'cat /',
      'open about.txt',
      'open skills.txt',
      'open contact.txt',
      'whoami extra',
      'help extra',
      'clear extra',
      'history extra',
      'pwd extra',
      'skills extra',
    ]) {
      expect(isValidPersistedCommand(invalid, payload), `Expected "${invalid}" invalid`).toBe(
        false,
      );
    }
  });

  it('validates sessionStorage reads/writes defensively with FIFO cap and fallback', () => {
    const makeMockStorage = (initial: string | null = null): SessionStorageLike => {
      const store = new Map<string, string>();
      if (initial !== null) {
        store.set(TERMINAL_HISTORY_STORAGE_KEY, initial);
      }
      return {
        getItem: (key) => store.get(key) ?? null,
        setItem: (key, value) => {
          store.set(key, value);
        },
      };
    };

    // Malformed JSON & wrong root schema
    expect(readSafeSessionHistory(payload, makeMockStorage('{bad json'))).toEqual([]);
    expect(readSafeSessionHistory(payload, makeMockStorage('{"a":1}'))).toEqual([]);
    expect(readSafeSessionHistory(payload, makeMockStorage('"whoami"'))).toEqual([]);

    // Mixed valid, invalid, non-string, oversized, and tampered entries
    const mixed = JSON.stringify([
      '  whoami  ',
      42,
      null,
      'cat resume',
      'open about.txt',
      '<script>alert(1)</script>',
      'a'.repeat(MAX_TERMINAL_INPUT_LENGTH + 5),
      'cat projects/tracelens',
    ]);
    expect(readSafeSessionHistory(payload, makeMockStorage(mixed))).toEqual([
      'whoami',
      'cat projects/tracelens',
    ]);

    // 50-command FIFO cap on write and read
    const sixtyCommands = Array.from({ length: 60 }, (_, i) =>
      i % 2 === 0 ? 'whoami' : 'pwd',
    );
    const storage = makeMockStorage();
    writeSafeSessionHistory(sixtyCommands, storage);
    const restored = readSafeSessionHistory(payload, storage);
    expect(restored).toHaveLength(MAX_TERMINAL_HISTORY);
    expect(restored).toEqual(sixtyCommands.slice(-MAX_TERMINAL_HISTORY));

    // Throwing or unavailable storage does not throw
    const throwingStorage: SessionStorageLike = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(readSafeSessionHistory(payload, throwingStorage)).toEqual([]);
    expect(() => writeSafeSessionHistory(['whoami'], throwingStorage)).not.toThrow();
    expect(readSafeSessionHistory(payload, null)).toEqual([]);
    expect(() => writeSafeSessionHistory(['whoami'], null)).not.toThrow();
  });

  it('provides bounded prefix autocomplete suggestions for approved targets only', () => {
    const slugs = payload.projects.map((p) => p.slug);
    expect(getAutocompleteSuggestions('', slugs, '~')).toEqual([]);
    expect(getAutocompleteSuggestions('   ', slugs, '~')).toEqual([]);
    expect(getAutocompleteSuggestions('who', slugs, '~')).toContain('whoami');
    expect(getAutocompleteSuggestions('zzz', slugs, '~')).toEqual([]);

    for (const slug of slugs) {
      expect(getAutocompleteSuggestions(`cat projects/${slug.slice(0, 3)}`, slugs, '~')).toContain(
        `cat projects/${slug}`,
      );
      expect(getAutocompleteSuggestions(`open ${slug.slice(0, 3)}`, slugs, '~')).toContain(
        `open ${slug}`,
      );
    }

    expect(getAutocompleteSuggestions('cat ', slugs, '~')).toContain('cat about.txt');
    expect(getAutocompleteSuggestions('ls ', slugs, '~')).toEqual(['ls projects/']);
    expect(getAutocompleteSuggestions('cd p', slugs, '~')).toEqual(['cd projects/']);
    expect(getAutocompleteSuggestions('open res', slugs, '~')).toEqual(['open resume']);
    expect(getAutocompleteSuggestions('cat ../../', slugs, '~')).toEqual([]);
    expect(getAutocompleteSuggestions('open javascript:', slugs, '~')).toEqual([]);
  });
});
