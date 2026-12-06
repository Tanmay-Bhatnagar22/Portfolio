import type { ParsedTerminalCommand } from './types';

export const MAX_TERMINAL_INPUT_LENGTH = 128;

// Strip ASCII control characters (C0 + DEL) before parsing or displaying.
const CONTROL_CHAR_REGEX = /[\x00-\x1F\x7F]/g;

export function sanitizeTerminalInput(raw: string): {
  readonly cleaned: string;
  readonly truncated: boolean;
} {
  const withoutControls = raw.replace(CONTROL_CHAR_REGEX, '');
  const truncated = withoutControls.length > MAX_TERMINAL_INPUT_LENGTH;
  const bounded = truncated
    ? withoutControls.slice(0, MAX_TERMINAL_INPUT_LENGTH)
    : withoutControls;
  return {
    cleaned: bounded,
    truncated,
  };
}

export function parseTerminalCommand(raw: string): ParsedTerminalCommand {
  const { cleaned, truncated } = sanitizeTerminalInput(raw);
  const collapsed = cleaned.trim().replace(/\s+/g, ' ');
  if (!collapsed) {
    return {
      raw: cleaned,
      normalized: '',
      command: '',
      args: [],
      truncated,
    };
  }

  const parts = collapsed.split(' ');
  const [command, ...args] = parts;

  return {
    raw: cleaned,
    normalized: collapsed,
    command: command ?? '',
    args,
    truncated,
  };
}
