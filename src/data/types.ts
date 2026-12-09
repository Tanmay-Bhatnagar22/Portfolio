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

export interface ArchitectureLayer {
  readonly layer: string;
  readonly components: readonly string[];
  readonly responsibility: string;
}

export interface ArchitectureConnection {
  readonly targetId: string;
  readonly label: string;
  readonly direction?: 'to' | 'from' | 'bidirectional';
}

export interface ArchitectureNode {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly group: string;
  readonly summary: string;
  readonly responsibilities: readonly string[];
  readonly technologies: readonly string[];
  readonly inputs?: readonly string[];
  readonly outputs?: readonly string[];
  readonly connections: readonly ArchitectureConnection[];
  readonly securityBoundary?: string;
  readonly sourceRef?: string;
}

export type ArchitectureLayoutKind =
  | 'branched-hub'
  | 'dual-mode'
  | 'split-crypto'
  | 'policy-gateway';

export interface ProjectArchitecture {
  readonly slug: ProjectSlug;
  readonly layoutKind: ArchitectureLayoutKind;
  readonly overviewNote: string;
  readonly nodes: readonly ArchitectureNode[];
  readonly flowSummary: string;
}

export type DecisionClassification =
  | 'documented-decision'
  | 'implementation-analysis';

export interface EngineeringDecisionRecord {
  readonly id: string;
  readonly projectSlug: ProjectSlug;
  readonly title: string;
  readonly classification: DecisionClassification;
  readonly choice: string;
  readonly context: string;
  readonly rationale: string;
  readonly alternatives?: readonly string[];
  readonly consequences: readonly string[];
  readonly tradeOffs: readonly string[];
  readonly sourceRef?: string;
  readonly sourceUrl?: string;
}

export interface CaseStudySectionLink {
  readonly id: string;
  readonly href: string;
  readonly label: string;
}

export type LabSampleId = 'image' | 'document' | 'audio';

export interface LabMetadataField {
  readonly id: string;
  readonly label: string;
  readonly exampleValue: string;
  readonly designatedForRemoval: boolean;
  readonly explanation: string;
}

export interface LabSampleRecord {
  readonly id: LabSampleId;
  readonly label: string;
  readonly filename: string;
  readonly format: string;
  readonly contextNote: string;
  readonly fields: readonly LabMetadataField[];
}

export interface LabSimulationState {
  readonly selectedSampleId: LabSampleId;
  readonly sanitized: boolean;
}

export interface LabCounters {
  readonly totalFields: number;
  readonly sensitiveRemaining: number;
  readonly removedCount: number;
  readonly totalDesignated: number;
}

export interface CryptographicParameter {
  readonly parameter: string;
  readonly value: string;
}

export interface ResearchContext {
  readonly summary: string;
  readonly metricsNote: string;
  readonly uploadPolicyNote: string;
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
  readonly architectureLayers?: readonly ArchitectureLayer[];
  readonly architectureDataFlow?: string;
  readonly packagingAndDistribution?: string;
  readonly cryptographicSpec?: readonly CryptographicParameter[];
  readonly securityAuditDisclosure?: string;
  readonly researchContext?: ResearchContext;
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
