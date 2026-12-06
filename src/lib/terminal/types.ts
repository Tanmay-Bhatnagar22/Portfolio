import type { ProjectSlug } from '../../data/types';

export type VirtualCwd = '~' | '~/projects';

export type TerminalCommandName =
  | 'help'
  | 'whoami'
  | 'about'
  | 'pwd'
  | 'cd'
  | 'ls'
  | 'projects'
  | 'cat'
  | 'open'
  | 'skills'
  | 'experience'
  | 'education'
  | 'certifications'
  | 'resume'
  | 'github'
  | 'linkedin'
  | 'contact'
  | 'history'
  | 'clear';

export type TerminalLineKind = 'normal' | 'muted' | 'accent' | 'error' | 'warning';

export interface TerminalLink {
  readonly label: string;
  readonly href: string;
  readonly external: boolean;
}

export interface TerminalLine {
  readonly text: string;
  readonly kind?: TerminalLineKind;
  readonly link?: TerminalLink;
}

export interface TerminalOutputBlock {
  readonly id: string;
  readonly command: string;
  readonly cwd: VirtualCwd;
  readonly lines: readonly TerminalLine[];
}

export interface TerminalProjectSummary {
  readonly slug: ProjectSlug;
  readonly name: string;
  readonly tagline: string;
  readonly category: string;
  readonly stack: readonly string[];
  readonly highlights: readonly string[];
  readonly limitations: readonly string[];
  readonly repoUrl: string;
  readonly releaseUrl?: string;
  readonly liveDemoUrl?: string;
  readonly prototypeBadge?: string;
}

export interface TerminalSkillSummary {
  readonly category: string;
  readonly items: readonly string[];
}

export interface TerminalExperienceSummary {
  readonly role: string;
  readonly organization: string;
  readonly classification: string;
  readonly period: string;
  readonly summary: string;
}

export interface TerminalEducationSummary {
  readonly institution: string;
  readonly degree: string;
  readonly specialization: string;
  readonly period: string;
}

export interface TerminalCredentialSummary {
  readonly id: string;
  readonly title: string;
  readonly issuer: string;
  readonly issueDate: string;
  readonly verificationUrl?: string;
}

export interface TerminalPayload {
  readonly handle: string;
  readonly name: string;
  readonly eyebrow: string;
  readonly tagline: string;
  readonly aboutSummary: readonly string[];
  readonly contact: {
    readonly email: string;
    readonly githubUrl: string;
    readonly linkedinUrl: string;
  };
  readonly resume: {
    readonly publicPath: string;
    readonly lastUpdated: string;
  };
  readonly projects: readonly TerminalProjectSummary[];
  readonly skills: readonly TerminalSkillSummary[];
  readonly experiences: readonly TerminalExperienceSummary[];
  readonly education: readonly TerminalEducationSummary[];
  readonly credentials: readonly TerminalCredentialSummary[];
}

export interface ParsedTerminalCommand {
  readonly raw: string;
  readonly normalized: string;
  readonly command: string;
  readonly args: readonly string[];
  readonly truncated: boolean;
}

export interface TerminalNavigationAction {
  readonly href: string;
  readonly external: boolean;
  readonly label: string;
}

export interface TerminalExecutionResult {
  readonly handled: boolean;
  readonly clearOutput?: boolean;
  readonly nextCwd?: VirtualCwd;
  readonly lines: readonly TerminalLine[];
  readonly navigation?: TerminalNavigationAction;
  readonly recordInHistory: boolean;
}
