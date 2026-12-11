import { spawnSync } from 'node:child_process';
import { mkdtempDisposableSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { parse } from 'yaml';
import { expect, it } from 'vitest';

const workflow = parse(readFileSync('.github/workflows/ci.yml', 'utf8'));
const script = workflow.jobs.verify.steps.find(
  (step: { name: string }) => step.name.startsWith('Resolve build mode ('),
).run as string;
const bash = process.platform === 'win32'
  ? resolve(dirname(spawnSync('where.exe', ['git.exe'], { encoding: 'utf8' })
    .stdout.trim().split(/\r?\n/)[0]), '../bin/bash.exe')
  : 'bash';

const origin = 'https://tanmaybhatnagar.pages.dev';
const preview = 'PORTFOLIO_BUILD_MODE=preview\n';
const production = `PORTFOLIO_BUILD_MODE=production\nPUBLIC_SITE_URL=${origin}\n`;
const bareOriginError = 'PUBLIC_SITE_URL must be a bare https: origin';
const shellEnv = {
  PATH: process.platform === 'win32'
    ? dirname(process.execPath)
    : `${dirname(process.execPath)}:/usr/bin:/bin`,
  SystemRoot: process.env.SystemRoot,
};

it('parses the CI workflow and validates build-mode Bash syntax', () => {
  const result = spawnSync(bash, ['--noprofile', '--norc', '-n'], {
    input: script,
    encoding: 'utf8',
    env: shellEnv,
  });
  expect(result.error).toBeUndefined();
  expect(result.status, result.stderr).toBe(0);
});

it.each([
  { scenario: 'valid production origin', url: origin, output: production },
  { scenario: 'missing URL', url: '', error: 'PUBLIC_SITE_URL variable is required' },
  { scenario: 'invalid URL', url: 'invalid-url', error: 'PUBLIC_SITE_URL is not a valid URL.' },
  { scenario: 'HTTP origin', url: origin.replace('https:', 'http:'), error: bareOriginError },
  { scenario: 'credentials', url: origin.replace('://', '://user:password@'), error: bareOriginError },
  { scenario: 'non-root path', url: `${origin}/path`, error: bareOriginError },
  { scenario: 'query', url: `${origin}?key=value`, error: bareOriginError },
  { scenario: 'fragment', url: `${origin}#fragment`, error: bareOriginError },
  { scenario: 'newline', url: `${origin}\n`, error: 'PUBLIC_SITE_URL contains control characters or newlines.' },
  { scenario: 'explicit preview without a URL', mode: 'preview', url: '', output: preview },
  { scenario: 'default preview without a URL', mode: '', url: '', output: preview },
  { scenario: 'pull request configured for production', event: 'pull_request', ref: 'refs/pull/1/merge', url: origin, output: preview },
  { scenario: 'non-main push configured for production', ref: 'refs/heads/feature', url: origin, output: preview },
])('resolves build mode for $scenario', ({ event, ref, mode, url, output, error }) => {
  using temp = mkdtempDisposableSync(resolve(tmpdir(), 'portfolio-ci-'));
  const envFile = resolve(temp.path, 'github-env');
  writeFileSync(envFile, '');

  const result = spawnSync(bash, ['--noprofile', '--norc', '-e', '-s'], {
    cwd: temp.path,
    input: script,
    encoding: 'utf8',
    env: {
      ...shellEnv,
      GITHUB_ENV: 'github-env',
      GITHUB_EVENT_NAME: event ?? 'push',
      GITHUB_REF: ref ?? 'refs/heads/main',
      VAR_BUILD_MODE: mode ?? 'production',
      VAR_SITE_URL: url,
    },
  });

  expect(result.error).toBeUndefined();
  expect(result.status, result.stderr).toBe(error ? 1 : 0);
  expect(result.stderr.trim()).toMatch(error ?? /^$/);
  expect(readFileSync(envFile, 'utf8')).toBe(output ?? '');
});
