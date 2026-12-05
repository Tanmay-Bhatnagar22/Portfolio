import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function readJson<T>(relativePath: string): T {
  const fullPath = path.join(repoRoot, relativePath);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8')) as T;
}

interface PackageManifest {
  name: string;
  version: string;
  private: boolean;
  type: string;
  engines?: Record<string, string>;
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

interface TsConfig {
  extends?: string;
  compilerOptions?: {
    strict?: boolean;
    jsx?: string;
    jsxImportSource?: string;
  };
}

interface Lockfile {
  lockfileVersion: number;
  packages: Record<
    string,
    {
      version?: string;
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    }
  >;
}

describe('foundation configuration contracts', () => {
  it('enforces package.json manifest, scripts, and exact dependency pins', () => {
    const pkg = readJson<PackageManifest>('package.json');

    expect(pkg.private).toBe(true);
    expect(pkg.type).toBe('module');
    expect(pkg.engines?.node).toBeTruthy();
    expect(pkg.engines?.npm).toBeTruthy();

    expect(pkg.scripts).toEqual({
      dev: 'astro dev',
      check: 'astro check && tsc --noEmit',
      'test:unit': 'vitest run tests/unit',
      'test:integration': 'vitest run tests/integration',
      'test:e2e': 'playwright test',
      build: 'astro build',
      preview: 'astro preview',
    });

    const forbiddenHooks = ['preinstall', 'install', 'postinstall', 'prebuild', 'postbuild', 'precheck', 'postcheck'];
    for (const hook of forbiddenHooks) {
      expect(pkg.scripts?.[hook]).toBeUndefined();
    }

    const appDeps = pkg.dependencies ?? {};
    const devDeps = pkg.devDependencies ?? {};
    expect(devDeps.vitest).toBeDefined();
    expect(devDeps['@playwright/test']).toBeDefined();
    expect(appDeps.vitest).toBeUndefined();
    expect(appDeps['@playwright/test']).toBeUndefined();

    const exactSemver = /^\d+\.\d+\.\d+$/;
    for (const [name, version] of [...Object.entries(appDeps), ...Object.entries(devDeps)]) {
      expect(version, `Expected exact pin for ${name}`).toMatch(exactSemver);
    }
  });

  it('enforces strict TypeScript and React JSX settings in tsconfig.json', () => {
    const tsconfig = readJson<TsConfig>('tsconfig.json');

    expect(tsconfig.extends).toBe('astro/tsconfigs/strict');
    expect(tsconfig.compilerOptions?.strict).toBe(true);
    expect(tsconfig.compilerOptions?.jsx).toBe('react-jsx');
    expect(tsconfig.compilerOptions?.jsxImportSource).toBe('react');
  });

  it('keeps package-lock.json consistent with package.json direct dependencies', () => {
    const pkg = readJson<PackageManifest>('package.json');
    const lock = readJson<Lockfile>('package-lock.json');

    expect(lock.lockfileVersion).toBe(3);

    const rootEntry = lock.packages[''];
    expect(rootEntry).toBeDefined();
    expect(rootEntry.dependencies).toEqual(pkg.dependencies);
    expect(rootEntry.devDependencies).toEqual(pkg.devDependencies);

    for (const [name, version] of [
      ...Object.entries(pkg.dependencies ?? {}),
      ...Object.entries(pkg.devDependencies ?? {}),
    ]) {
      const resolvedEntry = lock.packages[`node_modules/${name}`];
      expect(resolvedEntry, `Missing lockfile entry for ${name}`).toBeDefined();
      expect(resolvedEntry?.version).toBe(version);
    }
  });
});
