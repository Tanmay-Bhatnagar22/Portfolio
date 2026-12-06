import type { ProjectSlug } from '../../data/types';
import { ALL_ALLOWED_COMMANDS } from './registry';
import type { VirtualCwd } from './types';

const VIRTUAL_FILES = ['about.txt', 'skills.txt', 'contact.txt'] as const;

const OPEN_PAGE_TARGETS = [
  'about',
  'projects',
  'skills',
  'experience',
  'credentials',
  'contact',
  'resume',
  'github',
  'linkedin',
] as const;

export function getAutocompleteSuggestions(
  input: string,
  projectSlugs: readonly ProjectSlug[],
  cwd: VirtualCwd = '~',
): readonly string[] {
  const trimmedStart = input.trimStart();
  if (!trimmedStart) {
    return [];
  }

  const hasTrailingSpace = /\s$/.test(trimmedStart);
  const parts = trimmedStart.trim().split(/\s+/);

  if (parts.length === 1 && !hasTrailingSpace) {
    const prefix = parts[0] ?? '';
    return ALL_ALLOWED_COMMANDS.map((spec) => spec.name).filter((name) =>
      name.startsWith(prefix) && name !== prefix,
    );
  }

  const command = parts[0] ?? '';
  const argPrefix = hasTrailingSpace ? '' : (parts[1] ?? '');

  if (command === 'ls') {
    const candidates = cwd === '~' ? ['projects/'] : ['.', '..'];
    return candidates
      .filter((c) => c.startsWith(argPrefix))
      .map((c) => `ls ${c}`);
  }

  if (command === 'cd') {
    const candidates = cwd === '~' ? ['projects/', '~'] : ['..', '~'];
    return candidates
      .filter((c) => c.startsWith(argPrefix))
      .map((c) => `cd ${c}`);
  }

  if (command === 'cat') {
    const candidates =
      cwd === '~/projects'
        ? [...projectSlugs]
        : [...projectSlugs.map((slug) => `projects/${slug}`), ...VIRTUAL_FILES];
    return candidates
      .filter((c) => c.startsWith(argPrefix))
      .map((c) => `cat ${c}`);
  }

  if (command === 'open') {
    const candidates = [...projectSlugs, ...OPEN_PAGE_TARGETS];
    return candidates
      .filter((c) => c.startsWith(argPrefix))
      .map((c) => `open ${c}`);
  }

  return [];
}
