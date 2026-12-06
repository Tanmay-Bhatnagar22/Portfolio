/**
 * Shared TypeScript content schemas for Portfolio v1.0.0.
 *
 * Single source of truth consumed by static Astro pages and (after stripping
 * internal `_verification` metadata) the interactive terminal island.
 */

export type ProjectSlug =
  | 'tracelens'
  | 'nexis'
  | 'aesora'
  | 'explainable-autism-detection';

export type CredentialType =
  | 'Professional Certification'
  | 'Professional Certificate'
  | 'Course Completion Certificate'
  | 'Digital Badge'
  | 'Virtual Internship Certificate'
  | 'Academic Course Certificate';

export interface ContactLinks {
  readonly email: string;
  readonly githubUrl: string;
  readonly linkedinUrl: string;
}

export interface AboutInterestGroup {
  readonly title: string;
  readonly items: readonly string[];
}

export interface AboutProjectSummary {
  readonly slug: ProjectSlug;
  readonly name: string;
  readonly focus: string;
}

export interface AboutContent {
  readonly headline: string;
  readonly expandedParagraphs: readonly string[];
  readonly interestGroups: readonly AboutInterestGroup[];
  readonly whatIBuild: readonly AboutProjectSummary[];
  readonly philosophyNote: string;
}

export interface PersonalProfile {
  readonly name: string;
  readonly terminalHandle: string;
  readonly eyebrow: string;
  readonly heroHeadline: string;
  readonly heroSupportingCopy: string;
  readonly terminalTagline: string;
  readonly aboutParagraphs: readonly string[];
  readonly contact: ContactLinks;
}

export type GalleryGroup =
  | 'Application Overview'
  | 'Featured GUI Preview'
  | 'Featured CLI Preview'
  | 'Featured Application Preview';

export interface ProjectScreenshot {
  readonly id: string;
  readonly assetKey: string; // Maps to statically imported Astro ImageMetadata in asset-registry.ts
  readonly alt: string;
  readonly caption: string;
  readonly width: number;
  readonly height: number;
  readonly galleryGroup: GalleryGroup;
  readonly order: number;
  readonly isPrimaryPreview: boolean;
  readonly loading?: 'eager' | 'lazy';
}

export interface TestingEvidence {
  readonly historicalSummary: string;
  readonly sourceNote: string;
  readonly gaps?: readonly string[];
}

export interface PrototypeDisclosure {
  readonly badgeText: string;
  readonly disclaimer: string;
}

export interface ProjectVerificationMetadata {
  readonly sourceRef: string;
  readonly commitSha?: string;
  readonly screenshotsApproved: boolean;
}

export interface ProjectRecord {
  readonly slug: ProjectSlug;
  readonly name: string;
  readonly isPrimaryShowcase: boolean; // True only for TraceLens
  readonly statusLabel: string;
  readonly license: string;
  readonly logoAssetKey?: string;
  readonly shortSummary: string;
  readonly overview: string;
  readonly problemStatement: string;
  readonly purposeAndMotivation: string;
  readonly ownerRole: string;
  readonly technicalArchitecture: string;
  readonly technologies: readonly string[];
  readonly coreFunctionality: readonly string[];
  readonly securityConsiderations: readonly string[];
  readonly testingEvidence: TestingEvidence;
  readonly knownLimitations: readonly string[];
  readonly screenshots: readonly ProjectScreenshot[];
  readonly repositoryUrl: string;
  readonly releaseOrDownloadUrl?: string;
  readonly liveDemoUrl?: string;
  readonly prototypeDisclosure?: PrototypeDisclosure;
  /** Internal verification metadata — never serialized to the React terminal island */
  readonly _verification: ProjectVerificationMetadata;
}

export type SkillCategory =
  | 'Programming Languages'
  | 'Cybersecurity & Forensics'
  | 'Libraries & Frameworks'
  | 'Tools & Packaging'
  | 'Testing & QA';

export interface SkillGroup {
  readonly category: SkillCategory;
  readonly items: readonly string[];
}

export interface ExperienceEntry {
  readonly organization: string;
  readonly role: string;
  readonly classification: 'Virtual Internship / Training Program';
  readonly dateRange: string;
  readonly responsibilities: readonly string[];
}

export interface EducationEntry {
  readonly institution: string;
  readonly degree: string;
  readonly specialization: string;
  readonly startDate: string;
  readonly expectedEndDate: string;
}

export interface CredentialCertificatePreview {
  readonly assetKey: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly approved: boolean;
}

export interface CredentialEntry {
  readonly id: string;
  readonly title: string;
  readonly issuer: string;
  readonly issueDate: string;
  readonly type: CredentialType;
  readonly domain: string;
  readonly verificationUrl?: string; // Supplied public URL only (no raw IDs or roll numbers)
  readonly certificatePreview?: CredentialCertificatePreview;
}

export interface ResumeMetadata {
  readonly filename: 'Tanmay_Bhatnagar_Resume.pdf';
  readonly publicPath: '/Tanmay_Bhatnagar_Resume.pdf';
  readonly lastUpdated: string; // Verified from PDF CreationDate/ModDate
  readonly sanitizedVerified: boolean;
  readonly publicationApproved: boolean;
}
