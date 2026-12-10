import { isSafeHttpsUrl, isSafeNavigationHref } from '../links';
import { parseTerminalCommand } from './parser';
import { ALL_ALLOWED_COMMANDS, isAllowedCommandName } from './registry';
import type {
  TerminalExecutionResult,
  TerminalLine,
  TerminalPayload,
  TerminalProjectSummary,
  VirtualCwd,
} from './types';

export const MAX_TERMINAL_HISTORY = 50;
export const MAX_TERMINAL_OUTPUT_BLOCKS = 200;
export const TERMINAL_HISTORY_STORAGE_KEY = 'portfolio_term_history';

const VIRTUAL_ROOT_ITEMS = [
  'projects/',
  'about.txt',
  'skills.txt',
  'experience.txt',
  'education.txt',
  'credentials.txt',
  'contact.txt',
  'Tanmay_Bhatnagar_Resume.pdf',
] as const;

const ROUTE_TARGETS: ReadonlyMap<string, { readonly href: string; readonly label: string }> =
  new Map([
    ['home', { href: '/', label: 'Home' }],
    ['/', { href: '/', label: 'Home' }],
    ['about', { href: '/about', label: 'About' }],
    ['projects', { href: '/projects', label: 'Projects' }],
    ['skills', { href: '/skills', label: 'Skills' }],
    ['experience', { href: '/experience', label: 'Experience' }],
    ['credentials', { href: '/credentials', label: 'Credentials' }],
    ['certifications', { href: '/credentials', label: 'Credentials' }],
    ['contact', { href: '/contact', label: 'Contact' }],
  ]);

function findProject(
  payload: TerminalPayload,
  rawTarget: string,
): TerminalProjectSummary | undefined {
  const cleaned = rawTarget
    .replace(/^~\/projects\//, '')
    .replace(/^projects\//, '')
    .replace(/\.md$/, '')
    .replace(/\/$/, '');
  return payload.projects.find((project) => project.slug === cleaned);
}

function formatProjectDetailLines(project: TerminalProjectSummary): TerminalLine[] {
  const lines: TerminalLine[] = [
    { text: `${project.name} — ${project.category}`, kind: 'accent' },
    { text: project.tagline },
  ];

  if (project.prototypeBadge) {
    lines.push({ text: `Notice: ${project.prototypeBadge}`, kind: 'warning' });
  }

  lines.push({ text: `Stack: ${project.stack.join(', ')}`, kind: 'muted' });
  lines.push({ text: 'Architecture highlights:' });
  for (const item of project.highlights) {
    lines.push({ text: `  - ${item}` });
  }
  if (project.limitations.length > 0) {
    lines.push({ text: 'Disclosed limitations:', kind: 'muted' });
    for (const item of project.limitations) {
      lines.push({ text: `  - ${item}`, kind: 'muted' });
    }
  }

  const caseStudyHref = `/projects/${project.slug}`;
  if (isSafeNavigationHref(caseStudyHref)) {
    lines.push({
      text: `Case Study: ${caseStudyHref}`,
      link: { label: 'View Case Study', href: caseStudyHref, external: false },
    });
  }
  if (isSafeHttpsUrl(project.repoUrl)) {
    lines.push({
      text: `Repository: ${project.repoUrl}`,
      link: { label: project.repoUrl, href: project.repoUrl, external: true },
    });
  }
  if (project.releaseUrl && isSafeHttpsUrl(project.releaseUrl)) {
    lines.push({
      text: `Release: ${project.releaseUrl}`,
      link: { label: project.releaseUrl, href: project.releaseUrl, external: true },
    });
  }
  if (project.liveDemoUrl && isSafeHttpsUrl(project.liveDemoUrl)) {
    lines.push({
      text: `Live Demo: ${project.liveDemoUrl}`,
      link: { label: project.liveDemoUrl, href: project.liveDemoUrl, external: true },
    });
  }
  return lines;
}

const CAT_VIRTUAL_FILES = new Set(['about.txt', 'skills.txt', 'contact.txt']);
const OPEN_EXTERNAL_TARGETS = new Set(['resume', 'github', 'linkedin']);
const ZERO_ARG_COMMANDS = new Set([
  'help',
  'whoami',
  'about',
  'pwd',
  'projects',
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
]);

export function isValidPersistedCommand(
  commandString: string,
  payload: TerminalPayload,
): boolean {
  const parsed = parseTerminalCommand(commandString);
  if (!parsed.normalized || parsed.truncated || !isAllowedCommandName(parsed.command)) {
    return false;
  }
  if (parsed.command === 'clear' || parsed.command === 'history') {
    return parsed.args.length === 0;
  }
  if (parsed.command === 'cat') {
    if (parsed.args.length !== 1) return false;
    const arg = parsed.args[0] ?? '';
    return CAT_VIRTUAL_FILES.has(arg) || Boolean(findProject(payload, arg));
  }
  if (parsed.command === 'open') {
    if (parsed.args.length !== 1) return false;
    const arg = parsed.args[0] ?? '';
    return (
      Boolean(findProject(payload, arg)) ||
      ROUTE_TARGETS.has(arg) ||
      OPEN_EXTERNAL_TARGETS.has(arg)
    );
  }
  if (parsed.command === 'cd') {
    return (
      parsed.args.length <= 1 &&
      (!parsed.args[0] || ['~', '/', '..', 'projects', 'projects/'].includes(parsed.args[0]))
    );
  }
  if (parsed.command === 'ls') {
    return (
      parsed.args.length <= 1 &&
      (!parsed.args[0] || ['.', '~', 'projects', 'projects/'].includes(parsed.args[0]))
    );
  }
  return parsed.args.length === 0;
}

export function executeTerminalCommand(
  rawInput: string,
  payload: TerminalPayload,
  context: {
    readonly cwd: VirtualCwd;
    readonly history: readonly string[];
  },
): TerminalExecutionResult {
  const parsed = parseTerminalCommand(rawInput);

  if (!parsed.normalized) {
    return {
      handled: true,
      lines: [],
      recordInHistory: false,
    };
  }

  if (parsed.truncated) {
    return {
      handled: false,
      lines: [
        {
          text: 'Input exceeded the 128-character terminal limit and was rejected.',
          kind: 'error',
        },
      ],
      recordInHistory: false,
    };
  }

  if (!isAllowedCommandName(parsed.command)) {
    return {
      handled: false,
      lines: [
        {
          text: `Command not found: ${parsed.command}. Type "help" to list supported commands.`,
          kind: 'error',
        },
      ],
      recordInHistory: false,
    };
  }

  const arg0 = parsed.args[0];

  if (ZERO_ARG_COMMANDS.has(parsed.command) && parsed.args.length > 0) {
    return {
      handled: false,
      lines: [
        {
          text: `Usage: ${parsed.command} (unexpected arguments; takes no arguments)`,
          kind: 'error',
        },
      ],
      recordInHistory: false,
    };
  }

  switch (parsed.command) {
    case 'help': {
      const lines: TerminalLine[] = [
        { text: 'Supported commands (allowlisted, client-side only):', kind: 'accent' },
        ...ALL_ALLOWED_COMMANDS.map((spec) => ({
          text: `  ${spec.usage.padEnd(24, ' ')} ${spec.description}`,
        })),
        {
          text: 'Shortcuts: Tab / ArrowRight to autocomplete · Up / Down for history · Ctrl+L to clear',
          kind: 'muted',
        },
      ];
      return { handled: true, lines, recordInHistory: true };
    }

    case 'whoami': {
      return {
        handled: true,
        lines: [
          { text: `${payload.name} (${payload.handle})`, kind: 'accent' },
          { text: payload.eyebrow },
          { text: `Focus: ${payload.tagline}`, kind: 'muted' },
        ],
        recordInHistory: true,
      };
    }

    case 'about': {
      return {
        handled: true,
        lines: [
          ...payload.aboutSummary.map((line, index) => ({
            text: line,
            kind: index === 0 ? ('accent' as const) : ('normal' as const),
          })),
          {
            text: 'Full background: /about',
            link: { label: 'Open /about', href: '/about', external: false },
          },
        ],
        recordInHistory: true,
      };
    }

    case 'pwd': {
      return {
        handled: true,
        lines: [{ text: context.cwd }],
        recordInHistory: true,
      };
    }

    case 'cd': {
      if (parsed.args.length > 1) {
        return {
          handled: false,
          lines: [{ text: 'Usage: cd [projects | ~ | ..]', kind: 'error' }],
          recordInHistory: false,
        };
      }
      if (!arg0 || arg0 === '~' || arg0 === '/') {
        return {
          handled: true,
          nextCwd: '~',
          lines: [{ text: 'Directory: ~', kind: 'muted' }],
          recordInHistory: true,
        };
      }
      if (arg0 === '..') {
        return {
          handled: true,
          nextCwd: '~',
          lines: [{ text: 'Directory: ~', kind: 'muted' }],
          recordInHistory: true,
        };
      }
      if (arg0 === 'projects' || arg0 === 'projects/') {
        return {
          handled: true,
          nextCwd: '~/projects',
          lines: [{ text: 'Directory: ~/projects', kind: 'muted' }],
          recordInHistory: true,
        };
      }
      return {
        handled: false,
        lines: [{ text: `cd: no such virtual directory: ${arg0}`, kind: 'error' }],
        recordInHistory: false,
      };
    }

    case 'ls': {
      if (parsed.args.length > 1) {
        return {
          handled: false,
          lines: [{ text: 'Usage: ls [projects/]', kind: 'error' }],
          recordInHistory: false,
        };
      }
      const listProjects =
        arg0 === 'projects' ||
        arg0 === 'projects/' ||
        (!arg0 && context.cwd === '~/projects');

      if (listProjects) {
        return {
          handled: true,
          lines: [
            { text: 'Approved projects (4):', kind: 'accent' },
            ...payload.projects.map((p) => ({
              text: `  ${p.slug.padEnd(30, ' ')} ${p.category}`,
            })),
            { text: 'Run "cat projects/<slug>" or "open <slug>" for details.', kind: 'muted' },
          ],
          recordInHistory: true,
        };
      }

      if (!arg0 || arg0 === '.' || arg0 === '~') {
        return {
          handled: true,
          lines: [
            { text: VIRTUAL_ROOT_ITEMS.join('  ') },
            { text: 'Tip: run "ls projects/" or "cd projects" to inspect projects.', kind: 'muted' },
          ],
          recordInHistory: true,
        };
      }

      return {
        handled: false,
        lines: [{ text: `ls: cannot access "${arg0}": virtual path not found`, kind: 'error' }],
        recordInHistory: false,
      };
    }

    case 'projects': {
      return {
        handled: true,
        lines: [
          { text: 'Approved Projects:', kind: 'accent' },
          ...payload.projects.map((p) => ({
            text: `  ${p.name} (${p.slug}) — ${p.tagline}`,
          })),
          {
            text: 'All projects: /projects',
            link: { label: 'Open /projects', href: '/projects', external: false },
          },
        ],
        recordInHistory: true,
      };
    }

    case 'cat': {
      if (parsed.args.length !== 1 || !arg0) {
        return {
          handled: false,
          lines: [{ text: 'Usage: cat projects/<slug> | cat about.txt | cat skills.txt | cat contact.txt', kind: 'error' }],
          recordInHistory: false,
        };
      }

      if (arg0 === 'about.txt') {
        return {
          handled: true,
          lines: payload.aboutSummary.map((line) => ({ text: line })),
          recordInHistory: true,
        };
      }
      if (arg0 === 'skills.txt') {
        return {
          handled: true,
          lines: payload.skills.map((group) => ({
            text: `${group.category}: ${group.items.join(', ')}`,
          })),
          recordInHistory: true,
        };
      }
      if (arg0 === 'contact.txt') {
        return {
          handled: true,
          lines: [
            { text: `Email: ${payload.contact.email}` },
            { text: `GitHub: ${payload.contact.githubUrl}` },
            { text: `LinkedIn: ${payload.contact.linkedinUrl}` },
          ],
          recordInHistory: true,
        };
      }

      const project = findProject(payload, arg0);
      if (project) {
        return {
          handled: true,
          lines: formatProjectDetailLines(project),
          recordInHistory: true,
        };
      }

      return {
        handled: false,
        lines: [
          {
            text: `cat: "${arg0}" not found. Try "cat projects/tracelens" or "ls projects/".`,
            kind: 'error',
          },
        ],
        recordInHistory: false,
      };
    }

    case 'open': {
      if (parsed.args.length !== 1 || !arg0) {
        return {
          handled: false,
          lines: [{ text: 'Usage: open <project-slug | about | projects | skills | experience | credentials | contact | resume | github | linkedin>', kind: 'error' }],
          recordInHistory: false,
        };
      }

      const project = findProject(payload, arg0);
      if (project) {
        const href = `/projects/${project.slug}`;
        return {
          handled: true,
          lines: [
            { text: `Opening ${project.name} (${href})...`, kind: 'accent' },
            {
              text: `Repository: ${project.repoUrl}`,
              link: { label: project.repoUrl, href: project.repoUrl, external: true },
            },
          ],
          navigation: { href, external: false, label: project.name },
          recordInHistory: true,
        };
      }

      const routeTarget = ROUTE_TARGETS.get(arg0);
      if (routeTarget && isSafeNavigationHref(routeTarget.href)) {
        return {
          handled: true,
          lines: [
            {
              text: `Navigating to ${routeTarget.label} (${routeTarget.href})...`,
              kind: 'accent',
              link: { label: `Go to ${routeTarget.href}`, href: routeTarget.href, external: false },
            },
          ],
          navigation: { href: routeTarget.href, external: false, label: routeTarget.label },
          recordInHistory: true,
        };
      }

      if (arg0 === 'resume' && isSafeNavigationHref(payload.resume.publicPath)) {
        return {
          handled: true,
          lines: [
            {
              text: `Opening sanitized resume PDF (${payload.resume.publicPath})...`,
              kind: 'accent',
              link: { label: 'Open Resume PDF', href: payload.resume.publicPath, external: false },
            },
          ],
          navigation: { href: payload.resume.publicPath, external: true, label: 'Resume PDF' },
          recordInHistory: true,
        };
      }

      if (arg0 === 'github' && isSafeHttpsUrl(payload.contact.githubUrl)) {
        return {
          handled: true,
          lines: [
            {
              text: `Opening GitHub (${payload.contact.githubUrl})...`,
              kind: 'accent',
              link: { label: payload.contact.githubUrl, href: payload.contact.githubUrl, external: true },
            },
          ],
          navigation: { href: payload.contact.githubUrl, external: true, label: 'GitHub' },
          recordInHistory: true,
        };
      }

      if (arg0 === 'linkedin' && isSafeHttpsUrl(payload.contact.linkedinUrl)) {
        return {
          handled: true,
          lines: [
            {
              text: `Opening LinkedIn (${payload.contact.linkedinUrl})...`,
              kind: 'accent',
              link: { label: payload.contact.linkedinUrl, href: payload.contact.linkedinUrl, external: true },
            },
          ],
          navigation: { href: payload.contact.linkedinUrl, external: true, label: 'LinkedIn' },
          recordInHistory: true,
        };
      }

      return {
        handled: false,
        lines: [{ text: `open: unknown target "${arg0}". Run "help" for usage.`, kind: 'error' }],
        recordInHistory: false,
      };
    }

    case 'skills': {
      return {
        handled: true,
        lines: [
          { text: 'Technical Skills:', kind: 'accent' },
          ...payload.skills.map((group) => ({
            text: `  ${group.category}: ${group.items.join(', ')}`,
          })),
          {
            text: 'View Technical Skills: /skills',
            link: { label: 'Open /skills', href: '/skills', external: false },
          },
        ],
        recordInHistory: true,
      };
    }

    case 'experience': {
      const lines: TerminalLine[] = [{ text: 'Experience:', kind: 'accent' }];
      for (const exp of payload.experiences) {
        lines.push({ text: `  ${exp.role} — ${exp.organization}` });
        lines.push({ text: `  ${exp.classification} · ${exp.period}`, kind: 'muted' });
        lines.push({ text: `  ${exp.summary}` });
      }
      lines.push({
        text: 'Full experience & certificate reference: /experience',
        link: { label: 'Open /experience', href: '/experience', external: false },
      });
      return { handled: true, lines, recordInHistory: true };
    }

    case 'education': {
      const lines: TerminalLine[] = [{ text: 'Education:', kind: 'accent' }];
      for (const edu of payload.education) {
        lines.push({ text: `  ${edu.degree} — ${edu.specialization}` });
        lines.push({ text: `  ${edu.institution} (${edu.period})`, kind: 'muted' });
      }
      return { handled: true, lines, recordInHistory: true };
    }

    case 'certifications': {
      const lines: TerminalLine[] = [
        { text: `Verified Credentials (${payload.credentials.length}):`, kind: 'accent' },
      ];
      for (const cred of payload.credentials) {
        lines.push({
          text: `  - ${cred.title} · ${cred.issuer} (${cred.issueDate})`,
        });
      }
      lines.push({
        text: 'All credentials: /credentials',
        link: { label: 'Open /credentials', href: '/credentials', external: false },
      });
      return { handled: true, lines, recordInHistory: true };
    }

    case 'resume': {
      const href = payload.resume.publicPath;
      return {
        handled: true,
        lines: [
          {
            text: `Sanitized Public Resume (updated ${payload.resume.lastUpdated}):`,
            kind: 'accent',
          },
          {
            text: href,
            link: { label: 'Open Tanmay_Bhatnagar_Resume.pdf', href, external: true },
          },
        ],
        navigation: isSafeNavigationHref(href)
          ? { href, external: true, label: 'Resume PDF' }
          : undefined,
        recordInHistory: true,
      };
    }

    case 'github': {
      const href = payload.contact.githubUrl;
      return {
        handled: true,
        lines: [
          {
            text: `GitHub: ${href}`,
            kind: 'accent',
            link: { label: href, href, external: true },
          },
        ],
        navigation: isSafeHttpsUrl(href)
          ? { href, external: true, label: 'GitHub' }
          : undefined,
        recordInHistory: true,
      };
    }

    case 'linkedin': {
      const href = payload.contact.linkedinUrl;
      return {
        handled: true,
        lines: [
          {
            text: `LinkedIn: ${href}`,
            kind: 'accent',
            link: { label: href, href, external: true },
          },
        ],
        navigation: isSafeHttpsUrl(href)
          ? { href, external: true, label: 'LinkedIn' }
          : undefined,
        recordInHistory: true,
      };
    }

    case 'contact': {
      const mailHref = `mailto:${payload.contact.email}`;
      return {
        handled: true,
        lines: [
          { text: 'Direct Contact:', kind: 'accent' },
          {
            text: `  Email:    ${payload.contact.email}`,
            ...(isSafeNavigationHref(mailHref)
              ? { link: { label: payload.contact.email, href: mailHref, external: false } }
              : {}),
          },
          {
            text: `  GitHub:   ${payload.contact.githubUrl}`,
            link: { label: payload.contact.githubUrl, href: payload.contact.githubUrl, external: true },
          },
          {
            text: `  LinkedIn: ${payload.contact.linkedinUrl}`,
            link: { label: payload.contact.linkedinUrl, href: payload.contact.linkedinUrl, external: true },
          },
          {
            text: 'Contact page: /contact',
            link: { label: 'Open /contact', href: '/contact', external: false },
          },
        ],
        recordInHistory: true,
      };
    }

    case 'history': {
      if (context.history.length === 0) {
        return {
          handled: true,
          lines: [{ text: 'No commands recorded in this session yet.', kind: 'muted' }],
          recordInHistory: false,
        };
      }
      return {
        handled: true,
        lines: context.history.map((cmd, idx) => ({
          text: `  ${String(idx + 1).padStart(2, ' ')}  ${cmd}`,
        })),
        recordInHistory: false,
      };
    }

    case 'clear': {
      return {
        handled: true,
        clearOutput: true,
        lines: [],
        recordInHistory: false,
      };
    }
  }
}
