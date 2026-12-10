import {
  isValidPersistedCommand,
  MAX_TERMINAL_HISTORY,
  TERMINAL_HISTORY_STORAGE_KEY,
} from './handlers';
import { parseTerminalCommand } from './parser';
import type { TerminalPayload } from './types';

export type SessionStorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function resolveDefaultSessionStorage(): SessionStorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/**
 * Reads and re-validates persisted terminal command history from sessionStorage.
 * Malformed JSON, invalid schemas, and disallowed commands are discarded safely.
 */
export function readSafeSessionHistory(
  payload: TerminalPayload,
  storage: SessionStorageLike | null | undefined = resolveDefaultSessionStorage(),
): string[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(TERMINAL_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const valid: string[] = [];
    for (const item of parsed) {
      if (typeof item === 'string' && isValidPersistedCommand(item, payload)) {
        const normalized = parseTerminalCommand(item).normalized;
        if (normalized) {
          valid.push(normalized);
        }
      }
      if (valid.length >= MAX_TERMINAL_HISTORY) break;
    }
    return valid;
  } catch {
    return [];
  }
}

/**
 * Persists bounded, validated terminal command history to sessionStorage.
 * Storage quota or access errors fail silently while preserving in-memory state.
 */
export function writeSafeSessionHistory(
  history: readonly string[],
  storage: SessionStorageLike | null | undefined = resolveDefaultSessionStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(
      TERMINAL_HISTORY_STORAGE_KEY,
      JSON.stringify(history.slice(-MAX_TERMINAL_HISTORY)),
    );
  } catch {
    // Ignore storage quota or private-mode restrictions cleanly.
  }
}
