import fs from 'node:fs';
import path from 'node:path';
import { isSafeHttpsUrl, isSafeNavigationHref } from '../lib/links';
import { EDUCATION, EXPERIENCES, SKILL_GROUPS } from './background';
import { CREDENTIALS } from './credentials';
import { ENGINEERING_DECISIONS } from './engineering-decisions';
import { LAB_SAMPLES } from './metadata-privacy-lab';
import { ABOUT_CONTENT, PROFILE, RESUME_METADATA } from './profile';
import { PROJECT_ARCHITECTURES } from './project-architecture';
import { PROJECTS } from './projects';
import type {
  AboutContent,
  CredentialEntry,
  CredentialType,
  EducationEntry,
  EngineeringDecisionRecord,
  ExperienceEntry,
  PersonalProfile,
  ProjectArchitecture,
  ProjectRecord,
  ProjectSlug,
  ResumeMetadata,
  SkillCategory,
  SkillGroup,
} from './types';

export type ValidationMode = 'development' | 'release';

export interface PortfolioContentBundle {
  readonly profile: PersonalProfile;
  readonly about?: AboutContent;
  readonly resume: ResumeMetadata;
  readonly skillGroups: readonly SkillGroup[];
  readonly experiences: readonly ExperienceEntry[];
  readonly education: readonly EducationEntry[];
  readonly projects: readonly ProjectRecord[];
  readonly credentials: readonly CredentialEntry[];
  readonly architectures?: Readonly<Record<ProjectSlug, ProjectArchitecture>>;
  readonly engineeringDecisions?: Readonly<Record<ProjectSlug, readonly EngineeringDecisionRecord[]>>;
}

export interface ValidationOptions {
  readonly mode?: ValidationMode;
  readonly publicDir?: string;
  readonly assetsDir?: string;
  readonly knownAssetKeys?: ReadonlySet<string>;
}

export interface ValidationResult {
  readonly valid: boolean;
  readonly isReleaseReady: boolean;
  readonly errors: readonly string[];
  readonly releaseBlockers: readonly string[];
}

export const CANONICAL_PROJECT_SLUGS: readonly ProjectSlug[] = [
  'tracelens',
  'nexis',
  'aesora',
  'explainable-autism-detection',
] as const;

export const ALLOWED_CREDENTIAL_TYPES: readonly CredentialType[] = [
  'Professional Certification',
  'Professional Certificate',
  'Course Completion Certificate',
  'Digital Badge',
  'Virtual Internship Certificate',
  'Academic Course Certificate',
] as const;

export const ALLOWED_SKILL_CATEGORIES: readonly SkillCategory[] = [
  'Programming Languages',
  'Cybersecurity & Forensics',
  'Libraries & Frameworks',
  'Tools & Packaging',
  'Testing & QA',
] as const;

export const EXPECTED_SCREENSHOT_COUNTS: Readonly<Record<ProjectSlug, number>> = {
  tracelens: 7,
  nexis: 4,
  aesora: 3,
  'explainable-autism-detection': 3,
} as const;

export const EXPECTED_PRIMARY_PREVIEW_KEYS: Readonly<Record<ProjectSlug, string>> = {
  tracelens: 'projects/tracelens/home-screen.png',
  nexis: 'projects/nexis/integrity-violations.png',
  aesora: 'projects/aesora/encryption.png',
  'explainable-autism-detection': 'projects/explainable-autism-detection/facial-analysis.png',
} as const;

export const ALLOWED_GALLERY_GROUPS: ReadonlySet<string> = new Set([
  'Application Overview',
  'Featured GUI Preview',
  'Featured CLI Preview',
  'Featured Application Preview',
]);

const EXCLUDED_TERM_PATTERNS: ReadonlyArray<{ readonly label: string; readonly pattern: RegExp }> = [
  { label: 'Vityarthi', pattern: /\bvityarthi\b/i },
  { label: 'MATLAB', pattern: /\bmatlab\b/i },
  { label: 'GitHub Resume Automation', pattern: /github\s+resume\s+automation/i },
  { label: 'flagship', pattern: /\bflagship\b/i },
];

const PLACEHOLDER_PATTERN = /\b(TODO|PENDING|TBD|FIXME)\b/;
const EMOJI_PATTERN = /\p{Extended_Pictographic}/u;
const WINDOWS_USER_PATH_PATTERN = /[A-Za-z]:\\Users\\/i;
const PHONE_NUMBER_PATTERN = /(?:\+91[\s-]?)?[6-9]\d{9}\b|\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b/;
const PERCENTAGE_PATTERN = /\b\d{1,3}\s*%/;
export { isSafeHttpsUrl, isSafeNavigationHref } from '../lib/links';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SAFE_ID_PATTERN = /^[a-z0-9-]+$/;

/**
 * Strips internal `_verification` metadata before passing project records
 * to client-side components such as the interactive terminal island.
 */
export function toPublicProjectRecord(
  project: ProjectRecord,
): Omit<ProjectRecord, '_verification'> {
  const { _verification: _omitted, ...publicRecord } = project;
  return publicRecord;
}

function collectPublicStrings(
  value: unknown,
  pathPrefix: string,
  out: Array<{ readonly path: string; readonly text: string }>,
): void {
  if (typeof value === 'string') {
    out.push({ path: pathPrefix, text: value });
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      collectPublicStrings(item, `${pathPrefix}[${index}]`, out);
    });
    return;
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, entry] of Object.entries(value)) {
      if (key === '_verification') {
        continue;
      }
      collectPublicStrings(entry, `${pathPrefix}.${key}`, out);
    }
  }
}

function assertNonEmpty(
  value: string,
  fieldPath: string,
  errors: string[],
): void {
  if (typeof value !== 'string' || value.trim().length === 0) {
    errors.push(`Required field "${fieldPath}" must be a non-empty string.`);
  }
}

export function getDefaultPortfolioBundle(): PortfolioContentBundle {
  return {
    profile: PROFILE,
    about: ABOUT_CONTENT,
    resume: RESUME_METADATA,
    skillGroups: SKILL_GROUPS,
    experiences: EXPERIENCES,
    education: EDUCATION,
    projects: PROJECTS,
    credentials: CREDENTIALS,
    architectures: PROJECT_ARCHITECTURES,
    engineeringDecisions: ENGINEERING_DECISIONS,
  };
}

export function validatePortfolioContent(
  bundle: PortfolioContentBundle = getDefaultPortfolioBundle(),
  options: ValidationOptions = {},
): ValidationResult {
  const mode: ValidationMode = options.mode ?? 'development';
  const publicDir = options.publicDir ?? path.resolve(process.cwd(), 'public');
  const assetsDir = options.assetsDir ?? path.resolve(process.cwd(), 'src/assets');
  const errors: string[] = [];
  const releaseBlockers: string[] = [];

  // 1. Profile & Contact Validation
  assertNonEmpty(bundle.profile.name, 'profile.name', errors);
  assertNonEmpty(bundle.profile.terminalHandle, 'profile.terminalHandle', errors);
  assertNonEmpty(bundle.profile.eyebrow, 'profile.eyebrow', errors);
  assertNonEmpty(bundle.profile.heroHeadline, 'profile.heroHeadline', errors);
  assertNonEmpty(bundle.profile.heroSupportingCopy, 'profile.heroSupportingCopy', errors);
  assertNonEmpty(bundle.profile.terminalTagline, 'profile.terminalTagline', errors);

  if (bundle.profile.aboutParagraphs.length === 0) {
    errors.push('profile.aboutParagraphs must contain at least one paragraph.');
  } else {
    bundle.profile.aboutParagraphs.forEach((paragraph, index) => {
      assertNonEmpty(paragraph, `profile.aboutParagraphs[${index}]`, errors);
    });
  }

  if (!EMAIL_PATTERN.test(bundle.profile.contact.email)) {
    errors.push(`profile.contact.email "${bundle.profile.contact.email}" is not a valid email.`);
  }
  if (!isSafeNavigationHref(`mailto:${bundle.profile.contact.email}`)) {
    errors.push('profile.contact.email failed mailto: navigation validation.');
  }
  if (!isSafeHttpsUrl(bundle.profile.contact.githubUrl)) {
    errors.push(`profile.contact.githubUrl "${bundle.profile.contact.githubUrl}" must be a safe HTTPS URL.`);
  }
  if (!isSafeHttpsUrl(bundle.profile.contact.linkedinUrl)) {
    errors.push(`profile.contact.linkedinUrl "${bundle.profile.contact.linkedinUrl}" must be a safe HTTPS URL.`);
  }

  if (bundle.about) {
    assertNonEmpty(bundle.about.headline, 'about.headline', errors);
    if (bundle.about.expandedParagraphs.length === 0) {
      errors.push('about.expandedParagraphs must contain at least one paragraph.');
    } else {
      bundle.about.expandedParagraphs.forEach((paragraph, index) => {
        assertNonEmpty(paragraph, `about.expandedParagraphs[${index}]`, errors);
      });
    }
    if (bundle.about.interestGroups.length === 0) {
      errors.push('about.interestGroups must contain at least one group.');
    } else {
      bundle.about.interestGroups.forEach((group, index) => {
        assertNonEmpty(group.title, `about.interestGroups[${index}].title`, errors);
        if (group.items.length === 0) {
          errors.push(`about.interestGroups[${index}].items must not be empty.`);
        }
      });
    }
    if (bundle.about.whatIBuild.length !== CANONICAL_PROJECT_SLUGS.length) {
      errors.push(`about.whatIBuild must reference all ${CANONICAL_PROJECT_SLUGS.length} approved projects.`);
    }
  }

  // 2. Skills, Experience, and Education Validation
  if (bundle.skillGroups.length !== ALLOWED_SKILL_CATEGORIES.length) {
    errors.push(`Expected exactly ${ALLOWED_SKILL_CATEGORIES.length} skill groups, found ${bundle.skillGroups.length}.`);
  }
  const seenCategories = new Set<SkillCategory>();
  for (const group of bundle.skillGroups) {
    if (!ALLOWED_SKILL_CATEGORIES.includes(group.category)) {
      errors.push(`Unsupported skill category "${group.category}".`);
    }
    if (seenCategories.has(group.category)) {
      errors.push(`Duplicate skill category "${group.category}".`);
    }
    seenCategories.add(group.category);

    if (group.items.length === 0) {
      errors.push(`Skill group "${group.category}" must not be empty.`);
    }
    group.items.forEach((item, index) => {
      assertNonEmpty(item, `skillGroups[${group.category}].items[${index}]`, errors);
      if (PERCENTAGE_PATTERN.test(item)) {
        errors.push(`Skill item "${item}" must not contain proficiency percentages.`);
      }
    });
  }

  if (bundle.experiences.length === 0) {
    errors.push('experiences must contain at least one entry.');
  }
  for (const exp of bundle.experiences) {
    assertNonEmpty(exp.organization, 'experiences.organization', errors);
    assertNonEmpty(exp.role, 'experiences.role', errors);
    assertNonEmpty(exp.dateRange, 'experiences.dateRange', errors);
    if (exp.classification !== 'Virtual Internship / Training Program') {
      errors.push(
        `Experience "${exp.role}" must carry classification "Virtual Internship / Training Program".`,
      );
    }
    if (exp.responsibilities.length === 0) {
      errors.push(`Experience "${exp.role}" must list responsibilities.`);
    }
    exp.responsibilities.forEach((item, index) => {
      assertNonEmpty(item, `experiences[${exp.role}].responsibilities[${index}]`, errors);
    });
  }

  if (bundle.education.length === 0) {
    errors.push('education must contain at least one entry.');
  }
  for (const edu of bundle.education) {
    assertNonEmpty(edu.institution, 'education.institution', errors);
    assertNonEmpty(edu.degree, 'education.degree', errors);
    assertNonEmpty(edu.specialization, 'education.specialization', errors);
    assertNonEmpty(edu.startDate, 'education.startDate', errors);
    assertNonEmpty(edu.expectedEndDate, 'education.expectedEndDate', errors);
  }

  // 3. Projects Inventory & Case Study Validation
  if (bundle.projects.length !== CANONICAL_PROJECT_SLUGS.length) {
    errors.push(
      `Expected exactly ${CANONICAL_PROJECT_SLUGS.length} projects, found ${bundle.projects.length}.`,
    );
  }

  const seenSlugs = new Set<string>();
  bundle.projects.forEach((project, index) => {
    if (seenSlugs.has(project.slug)) {
      errors.push(`Duplicate project slug "${project.slug}".`);
    }
    seenSlugs.add(project.slug);

    const expectedSlug = CANONICAL_PROJECT_SLUGS[index];
    if (expectedSlug && project.slug !== expectedSlug) {
      errors.push(
        `Project at index ${index} must be "${expectedSlug}", found "${project.slug}".`,
      );
    }

    assertNonEmpty(project.name, `projects[${project.slug}].name`, errors);
    assertNonEmpty(project.statusLabel, `projects[${project.slug}].statusLabel`, errors);
    assertNonEmpty(project.license, `projects[${project.slug}].license`, errors);
    assertNonEmpty(project.shortSummary, `projects[${project.slug}].shortSummary`, errors);
    assertNonEmpty(project.overview, `projects[${project.slug}].overview`, errors);
    assertNonEmpty(project.problemStatement, `projects[${project.slug}].problemStatement`, errors);
    assertNonEmpty(project.purposeAndMotivation, `projects[${project.slug}].purposeAndMotivation`, errors);
    assertNonEmpty(project.ownerRole, `projects[${project.slug}].ownerRole`, errors);
    assertNonEmpty(project.technicalArchitecture, `projects[${project.slug}].technicalArchitecture`, errors);
    assertNonEmpty(
      project.testingEvidence.historicalSummary,
      `projects[${project.slug}].testingEvidence.historicalSummary`,
      errors,
    );
    assertNonEmpty(
      project.testingEvidence.sourceNote,
      `projects[${project.slug}].testingEvidence.sourceNote`,
      errors,
    );
    if (!/(historical|documented|not newly executed)/i.test(project.testingEvidence.historicalSummary)) {
      errors.push(
        `Project "${project.slug}" testingEvidence.historicalSummary must qualify counts as historical/documented.`,
      );
    }

    if (!project._verification || project._verification.sourceRef.trim().length === 0) {
      errors.push(`Project "${project.slug}" must include non-empty _verification.sourceRef.`);
    }

    if (project.technologies.length === 0) {
      errors.push(`Project "${project.slug}" technologies must not be empty.`);
    }
    if (project.coreFunctionality.length === 0) {
      errors.push(`Project "${project.slug}" coreFunctionality must not be empty.`);
    }
    if (project.securityConsiderations.length === 0) {
      errors.push(`Project "${project.slug}" securityConsiderations must not be empty.`);
    }
    if (project.knownLimitations.length === 0) {
      errors.push(`Project "${project.slug}" knownLimitations must not be empty.`);
    }

    if (!isSafeHttpsUrl(project.repositoryUrl)) {
      errors.push(`Project "${project.slug}" repositoryUrl must be a safe HTTPS URL.`);
    }
    if (project.releaseOrDownloadUrl !== undefined && !isSafeHttpsUrl(project.releaseOrDownloadUrl)) {
      errors.push(`Project "${project.slug}" releaseOrDownloadUrl must be a safe HTTPS URL.`);
    }
    if (project.liveDemoUrl !== undefined && !isSafeHttpsUrl(project.liveDemoUrl)) {
      errors.push(`Project "${project.slug}" liveDemoUrl must be a safe HTTPS URL.`);
    }

    if (project.logoAssetKey !== undefined) {
      assertNonEmpty(project.logoAssetKey, `projects[${project.slug}].logoAssetKey`, errors);
      if (options.knownAssetKeys) {
        if (!options.knownAssetKeys.has(project.logoAssetKey)) {
          errors.push(
            `Project "${project.slug}" logoAssetKey "${project.logoAssetKey}" does not resolve to an imported asset.`,
          );
        }
      } else if (!fs.existsSync(path.join(assetsDir, project.logoAssetKey))) {
        errors.push(
          `Project "${project.slug}" logoAssetKey "${project.logoAssetKey}" is missing from "${assetsDir}".`,
        );
      }
    }

    if (project.slug === 'explainable-autism-detection' && project.logoAssetKey !== undefined) {
      errors.push('Project "explainable-autism-detection" must not define a logoAssetKey.');
    }

    if (!project._verification.screenshotsApproved) {
      releaseBlockers.push(
        `Project "${project.slug}" sanitized screenshots await owner approval (P3-T06).`,
      );
    }

    if (project.screenshots.length === 0) {
      releaseBlockers.push(
        `Project "${project.slug}" has no sanitized screenshots yet (P3-T06).`,
      );
    } else {
      const expectedCount = EXPECTED_SCREENSHOT_COUNTS[project.slug];
      if (expectedCount !== undefined && project.screenshots.length !== expectedCount) {
        errors.push(
          `Project "${project.slug}" must have ${expectedCount} screenshots, found ${project.screenshots.length}.`,
        );
      }

      const seenShotIds = new Set<string>();
      const primaryPreviews = project.screenshots.filter((shot) => shot.isPrimaryPreview);
      if (primaryPreviews.length !== 1) {
        errors.push(
          `Project "${project.slug}" must have exactly one primary preview screenshot, found ${primaryPreviews.length}.`,
        );
      } else {
        const expectedPrimaryKey = EXPECTED_PRIMARY_PREVIEW_KEYS[project.slug];
        if (expectedPrimaryKey && primaryPreviews[0].assetKey !== expectedPrimaryKey) {
          errors.push(
            `Project "${project.slug}" primary preview must be "${expectedPrimaryKey}", found "${primaryPreviews[0].assetKey}".`,
          );
        }
      }

      project.screenshots.forEach((shot, shotIndex) => {
        assertNonEmpty(shot.id, `projects[${project.slug}].screenshots.id`, errors);
        if (seenShotIds.has(shot.id)) {
          errors.push(`Project "${project.slug}" has duplicate screenshot id "${shot.id}".`);
        }
        seenShotIds.add(shot.id);
        assertNonEmpty(shot.assetKey, `projects[${project.slug}].screenshots[${shot.id}].assetKey`, errors);
        assertNonEmpty(shot.alt, `projects[${project.slug}].screenshots[${shot.id}].alt`, errors);
        assertNonEmpty(shot.caption, `projects[${project.slug}].screenshots[${shot.id}].caption`, errors);

        if (!ALLOWED_GALLERY_GROUPS.has(shot.galleryGroup)) {
          errors.push(
            `Screenshot "${shot.id}" in "${project.slug}" has invalid galleryGroup "${shot.galleryGroup}".`,
          );
        }
        if (shot.order !== shotIndex + 1) {
          errors.push(
            `Screenshot "${shot.id}" in "${project.slug}" must have order ${shotIndex + 1}, found ${shot.order}.`,
          );
        }

        if (!Number.isInteger(shot.width) || shot.width <= 0) {
          errors.push(`Screenshot "${shot.id}" in "${project.slug}" must have width > 0.`);
        }
        if (!Number.isInteger(shot.height) || shot.height <= 0) {
          errors.push(`Screenshot "${shot.id}" in "${project.slug}" must have height > 0.`);
        }
        if (options.knownAssetKeys) {
          if (!options.knownAssetKeys.has(shot.assetKey)) {
            errors.push(
              `Screenshot "${shot.id}" assetKey "${shot.assetKey}" in "${project.slug}" does not resolve to an imported asset.`,
            );
          }
        } else if (!fs.existsSync(path.join(assetsDir, shot.assetKey))) {
          errors.push(
            `Screenshot "${shot.id}" assetKey "${shot.assetKey}" in "${project.slug}" is missing from "${assetsDir}".`,
          );
        }
      });

      if (project.slug === 'tracelens' && project.screenshots.length >= 2) {
        if (
          project.screenshots[0].assetKey !== 'projects/tracelens/home-screen.png' ||
          project.screenshots[0].galleryGroup !== 'Application Overview'
        ) {
          errors.push(
            'TraceLens first gallery screenshot must be "projects/tracelens/home-screen.png" in "Application Overview".',
          );
        }
        if (
          project.screenshots[1].assetKey !== 'projects/tracelens/risk-analyzer.png' ||
          project.screenshots[1].galleryGroup !== 'Featured GUI Preview'
        ) {
          errors.push(
            'TraceLens second gallery screenshot must be "projects/tracelens/risk-analyzer.png" in "Featured GUI Preview".',
          );
        }
      }
    }
  });

  const primaryShowcases = bundle.projects.filter((project) => project.isPrimaryShowcase);
  if (primaryShowcases.length !== 1 || primaryShowcases[0]?.slug !== 'tracelens') {
    errors.push('Exactly one project must have isPrimaryShowcase = true, and it must be "tracelens".');
  }

  const aesora = bundle.projects.find((project) => project.slug === 'aesora');
  if (aesora) {
    const aesoraText = [
      aesora.securityAuditDisclosure ?? '',
      ...aesora.securityConsiderations,
      ...aesora.knownLimitations,
    ].join(' ');
    if (!/not undergone an independent/i.test(aesoraText)) {
      errors.push('Project "aesora" must explicitly disclose that it has not undergone an independent security audit.');
    }
  }

  const ead = bundle.projects.find((project) => project.slug === 'explainable-autism-detection');
  if (ead) {
    if (!ead.prototypeDisclosure) {
      errors.push('Project "explainable-autism-detection" must define prototypeDisclosure.');
    } else {
      assertNonEmpty(ead.prototypeDisclosure.badgeText, 'ead.prototypeDisclosure.badgeText', errors);
      assertNonEmpty(ead.prototypeDisclosure.disclaimer, 'ead.prototypeDisclosure.disclaimer', errors);
      if (!/research prototype/i.test(ead.prototypeDisclosure.badgeText)) {
        errors.push('EAD prototypeDisclosure.badgeText must state Research Prototype.');
      }
      if (
        !/(simulated|mock)/i.test(ead.prototypeDisclosure.disclaimer) ||
        !/clinical/i.test(ead.prototypeDisclosure.disclaimer)
      ) {
        errors.push('EAD prototypeDisclosure.disclaimer must disclose simulated/mock inference and lack of clinical validation.');
      }
    }
  }

  const architectures = bundle.architectures ?? PROJECT_ARCHITECTURES;
  const engineeringDecisions = bundle.engineeringDecisions ?? ENGINEERING_DECISIONS;
  const seenDecisionIds = new Set<string>();

  for (const project of bundle.projects) {
    const arch = architectures[project.slug];
    if (!arch) {
      errors.push(`Project "${project.slug}" is missing an interactive architecture definition.`);
    } else {
      assertNonEmpty(arch.overviewNote, `architectures[${project.slug}].overviewNote`, errors);
      assertNonEmpty(arch.flowSummary, `architectures[${project.slug}].flowSummary`, errors);
      if (arch.nodes.length === 0) {
        errors.push(`Architecture for "${project.slug}" must define at least one node.`);
      }
      const nodeIds = new Set<string>();
      for (const node of arch.nodes) {
        if (!SAFE_ID_PATTERN.test(node.id)) {
          errors.push(`Architecture node id "${node.id}" in "${project.slug}" must be kebab-case.`);
        }
        if (nodeIds.has(node.id)) {
          errors.push(`Duplicate architecture node id "${node.id}" in "${project.slug}".`);
        }
        nodeIds.add(node.id);
        assertNonEmpty(node.name, `architectures[${project.slug}].nodes[${node.id}].name`, errors);
        assertNonEmpty(node.role, `architectures[${project.slug}].nodes[${node.id}].role`, errors);
        assertNonEmpty(node.group, `architectures[${project.slug}].nodes[${node.id}].group`, errors);
        assertNonEmpty(node.summary, `architectures[${project.slug}].nodes[${node.id}].summary`, errors);
        if (node.responsibilities.length === 0) {
          errors.push(`Architecture node "${node.id}" in "${project.slug}" must list responsibilities.`);
        }
      }
      for (const node of arch.nodes) {
        for (const conn of node.connections) {
          if (!nodeIds.has(conn.targetId)) {
            errors.push(
              `Architecture node "${node.id}" in "${project.slug}" references unknown targetId "${conn.targetId}".`,
            );
          }
          assertNonEmpty(conn.label, `architectures[${project.slug}].nodes[${node.id}].connections.label`, errors);
        }
      }
    }

    const decisions = engineeringDecisions[project.slug];
    if (!decisions || decisions.length === 0) {
      errors.push(`Project "${project.slug}" must define at least one engineering decision record.`);
    } else {
      for (const decision of decisions) {
        assertNonEmpty(decision.id, `engineeringDecisions[${project.slug}].id`, errors);
        if (seenDecisionIds.has(decision.id)) {
          errors.push(`Duplicate engineering decision id "${decision.id}".`);
        }
        seenDecisionIds.add(decision.id);
        if (decision.projectSlug !== project.slug) {
          errors.push(
            `Engineering decision "${decision.id}" has mismatched projectSlug "${decision.projectSlug}" (expected "${project.slug}").`,
          );
        }
        assertNonEmpty(decision.title, `engineeringDecisions[${decision.id}].title`, errors);
        assertNonEmpty(decision.choice, `engineeringDecisions[${decision.id}].choice`, errors);
        assertNonEmpty(decision.context, `engineeringDecisions[${decision.id}].context`, errors);
        assertNonEmpty(decision.rationale, `engineeringDecisions[${decision.id}].rationale`, errors);
        if (decision.consequences.length === 0) {
          errors.push(`Engineering decision "${decision.id}" must list consequences.`);
        }
        if (decision.tradeOffs.length === 0) {
          errors.push(`Engineering decision "${decision.id}" must list tradeOffs.`);
        }
        if (decision.sourceUrl !== undefined && !isSafeHttpsUrl(decision.sourceUrl)) {
          errors.push(`Engineering decision "${decision.id}" sourceUrl must be a safe HTTPS URL.`);
        }
      }
    }
  }

  // 4. Credentials Validation
  if (bundle.credentials.length !== 6) {
    errors.push(`Expected exactly 6 credentials, found ${bundle.credentials.length}.`);
  }
  const seenCredentialIds = new Set<string>();
  for (const cred of bundle.credentials) {
    if (!SAFE_ID_PATTERN.test(cred.id)) {
      errors.push(`Credential id "${cred.id}" must be a safe kebab-case identifier.`);
    }
    if (seenCredentialIds.has(cred.id)) {
      errors.push(`Duplicate credential id "${cred.id}".`);
    }
    seenCredentialIds.add(cred.id);

    assertNonEmpty(cred.title, `credentials[${cred.id}].title`, errors);
    assertNonEmpty(cred.issuer, `credentials[${cred.id}].issuer`, errors);
    assertNonEmpty(cred.issueDate, `credentials[${cred.id}].issueDate`, errors);
    assertNonEmpty(cred.domain, `credentials[${cred.id}].domain`, errors);

    if (!ALLOWED_CREDENTIAL_TYPES.includes(cred.type)) {
      errors.push(`Credential "${cred.id}" has invalid type "${cred.type}".`);
    }
    if (cred.verificationUrl !== undefined && !isSafeHttpsUrl(cred.verificationUrl)) {
      errors.push(`Credential "${cred.id}" verificationUrl must be a safe HTTPS URL.`);
    }
    if (cred.certificatePreview !== undefined) {
      assertNonEmpty(cred.certificatePreview.assetKey, `credentials[${cred.id}].certificatePreview.assetKey`, errors);
      assertNonEmpty(cred.certificatePreview.alt, `credentials[${cred.id}].certificatePreview.alt`, errors);
      if (
        !cred.certificatePreview.assetKey.startsWith('credentials/') ||
        cred.certificatePreview.assetKey.includes('..') ||
        !/^credentials\/[a-z0-9-]+\.png$/.test(cred.certificatePreview.assetKey)
      ) {
        errors.push(`Credential "${cred.id}" certificatePreview.assetKey must be a safe path under "credentials/*.png".`);
      }
      if (cred.certificatePreview.width <= 0 || cred.certificatePreview.height <= 0) {
        errors.push(`Credential "${cred.id}" certificatePreview must define positive width and height.`);
      }
      if (!cred.certificatePreview.approved) {
        releaseBlockers.push(
          `Credential preview "${cred.certificatePreview.assetKey}" is awaiting explicit owner approval.`,
        );
      }
      if (options.knownAssetKeys && !options.knownAssetKeys.has(cred.certificatePreview.assetKey)) {
        errors.push(`Credential "${cred.id}" references missing asset "${cred.certificatePreview.assetKey}".`);
      }
    } else {
      releaseBlockers.push(`Credential "${cred.id}" is missing an approved certificatePreview.`);
    }
  }

  // 5. Resume Metadata & Public File Gate
  if (bundle.resume.filename !== 'Tanmay_Bhatnagar_Resume.pdf') {
    errors.push(`resume.filename must be "Tanmay_Bhatnagar_Resume.pdf".`);
  }
  if (bundle.resume.publicPath !== '/Tanmay_Bhatnagar_Resume.pdf') {
    errors.push(`resume.publicPath must be "/Tanmay_Bhatnagar_Resume.pdf".`);
  }
  if (!bundle.resume.sanitizedVerified) {
    releaseBlockers.push('Sanitized resume PDF has not been verified (P3-T08).');
  }
  if (!bundle.resume.publicationApproved) {
    releaseBlockers.push('Sanitized resume PDF awaits explicit owner publication approval (P3-T08).');
  }
  if (bundle.resume.lastUpdated.trim().length === 0) {
    releaseBlockers.push('Resume lastUpdated date is not recorded (P3-T08).');
  }
  const resumeDiskPath = path.join(publicDir, bundle.resume.filename);
  if (!fs.existsSync(resumeDiskPath)) {
    releaseBlockers.push(`Public resume PDF is missing at "${resumeDiskPath}" (P3-T08).`);
  } else {
    const stats = fs.statSync(resumeDiskPath);
    if (stats.size === 0) {
      errors.push(`Public resume PDF at "${resumeDiskPath}" is empty.`);
    } else {
      const fd = fs.openSync(resumeDiskPath, 'r');
      const header = Buffer.alloc(5);
      fs.readSync(fd, header, 0, 5, 0);
      fs.closeSync(fd);
      if (header.toString('ascii') !== '%PDF-') {
        errors.push(`Public resume PDF at "${resumeDiskPath}" does not have a valid %PDF- header.`);
      }
    }
  }

  // 6. Excluded Content, Emoji, Placeholder & Restricted PII Scan (Public Fields Only)
  const publicStrings: Array<{ readonly path: string; readonly text: string }> = [];
  collectPublicStrings(
    {
      profile: bundle.profile,
      about: bundle.about,
      resume: bundle.resume,
      skillGroups: bundle.skillGroups,
      experiences: bundle.experiences,
      education: bundle.education,
      projects: bundle.projects.map(toPublicProjectRecord),
      credentials: bundle.credentials,
      architectures,
      engineeringDecisions,
      labSamples: LAB_SAMPLES,
    },
    'content',
    publicStrings,
  );

  for (const { path: fieldPath, text } of publicStrings) {
    for (const rule of EXCLUDED_TERM_PATTERNS) {
      if (rule.pattern.test(text)) {
        errors.push(`Excluded term "${rule.label}" found in ${fieldPath}.`);
      }
    }
    if (PLACEHOLDER_PATTERN.test(text)) {
      errors.push(`Unresolved placeholder marker found in ${fieldPath}.`);
    }
    if (EMOJI_PATTERN.test(text)) {
      errors.push(`Prohibited emoji found in ${fieldPath}.`);
    }
    if (WINDOWS_USER_PATH_PATTERN.test(text)) {
      errors.push(`Restricted local Windows user path found in ${fieldPath}.`);
    }
    if (PHONE_NUMBER_PATTERN.test(text)) {
      errors.push(`Restricted phone number pattern found in ${fieldPath}.`);
    }
  }

  const allErrors = mode === 'release' ? [...errors, ...releaseBlockers] : errors;

  return {
    valid: allErrors.length === 0,
    isReleaseReady: errors.length === 0 && releaseBlockers.length === 0,
    errors: allErrors,
    releaseBlockers,
  };
}

export function assertValidPortfolioContent(
  options: ValidationOptions = {},
  bundle: PortfolioContentBundle = getDefaultPortfolioBundle(),
): ValidationResult {
  const result = validatePortfolioContent(bundle, options);
  if (!result.valid) {
    throw new Error(
      `Portfolio content validation failed (${options.mode ?? 'development'} mode):\n- ${result.errors.join('\n- ')}`,
    );
  }
  return result;
}
