import { EDUCATION, EXPERIENCES, SKILL_GROUPS } from '../../data/background';
import { CREDENTIALS } from '../../data/credentials';
import { ABOUT_CONTENT, PROFILE, RESUME_METADATA } from '../../data/profile';
import { PROJECTS } from '../../data/projects';
import type { TerminalPayload } from './types';

/**
 * Projects a strictly public, sanitized subset of portfolio data for client
 * hydration in InteractiveTerminal.tsx, omitting internal _verification fields.
 */
export function buildTerminalPayload(): TerminalPayload {
  return {
    handle: PROFILE.terminalHandle,
    name: PROFILE.name,
    eyebrow: PROFILE.eyebrow,
    tagline: PROFILE.terminalTagline,
    aboutSummary: [ABOUT_CONTENT.headline, ...PROFILE.aboutParagraphs],
    contact: {
      email: PROFILE.contact.email,
      githubUrl: PROFILE.contact.githubUrl,
      linkedinUrl: PROFILE.contact.linkedinUrl,
    },
    resume: {
      publicPath: RESUME_METADATA.publicPath,
      lastUpdated: RESUME_METADATA.lastUpdated,
    },
    projects: PROJECTS.map((project) => ({
      slug: project.slug,
      name: project.name,
      tagline: project.shortSummary,
      category: project.statusLabel,
      stack: [...project.technologies],
      highlights: [...project.coreFunctionality],
      limitations: [...project.knownLimitations],
      repoUrl: project.repositoryUrl,
      ...(project.releaseOrDownloadUrl ? { releaseUrl: project.releaseOrDownloadUrl } : {}),
      ...(project.liveDemoUrl ? { liveDemoUrl: project.liveDemoUrl } : {}),
      ...(project.prototypeDisclosure
        ? { prototypeBadge: project.prototypeDisclosure.badgeText }
        : {}),
    })),
    skills: SKILL_GROUPS.map((group) => ({
      category: group.category,
      items: [...group.items],
    })),
    experiences: EXPERIENCES.map((exp) => ({
      role: exp.role,
      organization: exp.organization,
      classification: exp.classification,
      period: exp.dateRange,
      summary: exp.responsibilities[0] ?? '',
    })),
    education: EDUCATION.map((edu) => ({
      institution: edu.institution,
      degree: edu.degree,
      specialization: edu.specialization,
      period: `${edu.startDate} – ${edu.expectedEndDate}`,
    })),
    credentials: CREDENTIALS.map((cred) => ({
      id: cred.id,
      title: cred.title,
      issuer: cred.issuer,
      issueDate: cred.issueDate,
      ...(cred.verificationUrl ? { verificationUrl: cred.verificationUrl } : {}),
    })),
  };
}
