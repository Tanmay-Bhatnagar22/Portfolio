import type { TerminalCommandName } from './types';

export interface TerminalCommandSpec {
  readonly name: TerminalCommandName;
  readonly usage: string;
  readonly description: string;
}

const COMMAND_SPECS: readonly TerminalCommandSpec[] = [
  { name: 'help', usage: 'help', description: 'Show available commands and shortcuts' },
  { name: 'whoami', usage: 'whoami', description: 'Display profile summary' },
  { name: 'about', usage: 'about', description: 'Show extended background & focus areas' },
  { name: 'ls', usage: 'ls [projects/]', description: 'List virtual portfolio entries' },
  { name: 'cd', usage: 'cd [projects | ~ | ..]', description: 'Change virtual directory' },
  { name: 'pwd', usage: 'pwd', description: 'Print current virtual directory' },
  { name: 'projects', usage: 'projects', description: 'List approved projects' },
  { name: 'cat', usage: 'cat projects/<slug>', description: 'Inspect project or section summary' },
  { name: 'open', usage: 'open <target>', description: 'Navigate to a project, page, or link' },
  { name: 'skills', usage: 'skills', description: 'Show audited technical skills' },
  { name: 'experience', usage: 'experience', description: 'Show internship & training history' },
  { name: 'education', usage: 'education', description: 'Show academic background' },
  { name: 'certifications', usage: 'certifications', description: 'List verified credentials' },
  { name: 'resume', usage: 'resume', description: 'Open sanitized public resume PDF' },
  { name: 'github', usage: 'github', description: 'Open GitHub profile' },
  { name: 'linkedin', usage: 'linkedin', description: 'Open LinkedIn profile' },
  { name: 'contact', usage: 'contact', description: 'Show direct contact details' },
  { name: 'history', usage: 'history', description: 'Show session command history' },
  { name: 'clear', usage: 'clear', description: 'Clear terminal output' },
] as const;

export const ALLOWED_COMMAND_MAP: ReadonlyMap<string, TerminalCommandSpec> = new Map(
  COMMAND_SPECS.map((spec) => [spec.name, spec]),
);

export const ALL_ALLOWED_COMMANDS: readonly TerminalCommandSpec[] = COMMAND_SPECS;

export function getAllowedCommandSpec(command: string): TerminalCommandSpec | undefined {
  return ALLOWED_COMMAND_MAP.get(command);
}

export function isAllowedCommandName(command: string): command is TerminalCommandName {
  return ALLOWED_COMMAND_MAP.has(command);
}
