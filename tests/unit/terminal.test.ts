import { describe, expect, it } from 'vitest';
import { getAutocompleteSuggestions } from '../../src/lib/terminal/autocomplete';
import {
  executeTerminalCommand,
  isValidPersistedCommand,
} from '../../src/lib/terminal/handlers';
import { MAX_TERMINAL_INPUT_LENGTH, parseTerminalCommand } from '../../src/lib/terminal/parser';
import { buildTerminalPayload } from '../../src/lib/terminal/payload';

describe('terminal parser, allowlist, and execution', () => {
  const payload = buildTerminalPayload();

  it('builds a strictly public terminal payload without _verification metadata', () => {
    const serialized = JSON.stringify(payload);
    expect(serialized).not.toContain('_verification');
    expect(serialized).not.toContain('screenshotsApproved');
    expect(serialized).not.toContain('commitSha');
    expect(payload.projects).toHaveLength(4);
    expect(payload.credentials).toHaveLength(6);
    expect(serialized).not.toMatch(/\bnptel\b/i);
  });

  it('strips ASCII control characters and enforces 128-char input limit', () => {
    const withCtrl = 'whoami\x00\x07\x1B';
    const parsedCtrl = parseTerminalCommand(withCtrl);
    expect(parsedCtrl.command).toBe('whoami');
    expect(parsedCtrl.truncated).toBe(false);

    const longInput = 'a'.repeat(MAX_TERMINAL_INPUT_LENGTH + 10);
    const parsedLong = parseTerminalCommand(longInput);
    expect(parsedLong.truncated).toBe(true);
    expect(parsedLong.raw).toHaveLength(MAX_TERMINAL_INPUT_LENGTH);
  });

  it('executes all mandatory commands and safe shell navigation', () => {
    const mandatory = [
      'help',
      'whoami',
      'about',
      'pwd',
      'ls projects/',
      'projects',
      'cat projects/tracelens',
      'open tracelens',
      'open about',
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

    for (const cmd of mandatory) {
      const res = executeTerminalCommand(cmd, payload, {
        cwd: '~',
        history: ['whoami'],
      });
      expect(res.handled, `Expected "${cmd}" to be handled`).toBe(true);
    }

    const cdIn = executeTerminalCommand('cd projects', payload, { cwd: '~', history: [] });
    expect(cdIn.handled).toBe(true);
    expect(cdIn.nextCwd).toBe('~/projects');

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

    const catProj = executeTerminalCommand('cat projects/nexis', payload, {
      cwd: '~',
      history: [],
    });
    expect(catProj.handled).toBe(true);
    expect(catProj.lines.some((l) => l.link?.href === '/projects/nexis')).toBe(true);
  });

  it('rejects unknown commands, prototype keys, and traversal paths safely', () => {
    for (const bad of [
      '__proto__',
      'constructor',
      'toString',
      'rm -rf /',
      '<script>alert(1)</script>',
      'cat ../../etc/passwd',
      'cd ../..',
      'open javascript:alert(1)',
    ]) {
      const res = executeTerminalCommand(bad, payload, { cwd: '~', history: [] });
      expect(res.handled).toBe(false);
      expect(res.recordInHistory).toBe(false);
      expect(res.navigation).toBeUndefined();
      expect(isValidPersistedCommand(bad, payload)).toBe(false);
    }
  });

  it('provides prefix autocomplete suggestions without trapping empty input', () => {
    const slugs = payload.projects.map((p) => p.slug);
    expect(getAutocompleteSuggestions('', slugs, '~')).toEqual([]);
    expect(getAutocompleteSuggestions('who', slugs, '~')).toContain('whoami');
    expect(getAutocompleteSuggestions('cat projects/t', slugs, '~')).toContain(
      'cat projects/tracelens',
    );
    expect(getAutocompleteSuggestions('cd p', slugs, '~')).toContain('cd projects/');
  });
});
