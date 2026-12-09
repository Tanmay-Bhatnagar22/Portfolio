import type { CaseStudySectionLink, ProjectRecord } from './types';
import { ENGINEERING_DECISIONS } from './engineering-decisions';
import { PROJECT_ARCHITECTURES } from './project-architecture';

/**
 * Derives the ordered in-page section inventory for a project case study
 * directly from rendered sections so quick navigation never links to missing
 * sections. Uses concise editorial labels while full section headings remain
 * intact in the case study body.
 */
export function getCaseStudySections(project: ProjectRecord): readonly CaseStudySectionLink[] {
  const sections: CaseStudySectionLink[] = [
    { id: 'overview', href: '#overview', label: 'Overview' },
  ];

  const hasArchitecture =
    Boolean(PROJECT_ARCHITECTURES[project.slug]) ||
    Boolean(project.architectureLayers && project.architectureLayers.length > 0);
  if (hasArchitecture) {
    sections.push({
      id: 'architecture',
      href: '#architecture',
      label: 'Architecture',
    });
  }

  sections.push({
    id: 'functionality',
    href: '#functionality',
    label: 'Functionality',
  });

  const decisions = ENGINEERING_DECISIONS[project.slug] ?? [];
  if (decisions.length > 0) {
    sections.push({
      id: 'decisions',
      href: '#decisions',
      label: `Decisions (${decisions.length})`,
    });
  }

  if (project.slug === 'tracelens') {
    sections.push({
      id: 'metadata-privacy-lab',
      href: '#metadata-privacy-lab',
      label: 'Metadata Privacy Lab',
    });
  }

  if (project.screenshots.length > 0) {
    sections.push({
      id: 'screenshots',
      href: '#screenshots',
      label: `Screenshots (${project.screenshots.length})`,
    });
  }

  sections.push(
    { id: 'explore', href: '#explore', label: 'Explore Further' },
    { id: 'stack', href: '#stack', label: 'Tech Stack' },
    { id: 'security', href: '#security', label: 'Security' },
    { id: 'testing', href: '#testing', label: 'Testing' },
    { id: 'limitations', href: '#limitations', label: 'Limitations' },
  );

  return sections;
}
