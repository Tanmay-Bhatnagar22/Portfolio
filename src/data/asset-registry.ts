import type { ImageMetadata } from 'astro';

import aesoraLogo from '../assets/logos/aesora.png';
import nexisLogo from '../assets/logos/nexis.png';
import tracelensLogo from '../assets/logos/tracelens.png';

import aesoraAuthFailure from '../assets/projects/aesora/authentication-failure.png';
import aesoraDecryption from '../assets/projects/aesora/decryption.png';
import aesoraEncryption from '../assets/projects/aesora/encryption.png';

import eadBehavioural from '../assets/projects/explainable-autism-detection/behavioural-analysis.png';
import eadFacial from '../assets/projects/explainable-autism-detection/facial-analysis.png';
import eadResearch from '../assets/projects/explainable-autism-detection/research.png';

import nexisBaseline from '../assets/projects/nexis/baseline-creation.png';
import nexisViolations from '../assets/projects/nexis/integrity-violations.png';
import nexisReport from '../assets/projects/nexis/security-report.png';
import nexisWatch from '../assets/projects/nexis/watch-mode.png';

import tracelensAnalytics from '../assets/projects/tracelens/analytics-dashboard.png';
import tracelensCliAnalyze from '../assets/projects/tracelens/cli-analyze.png';
import tracelensCliHelp from '../assets/projects/tracelens/cli-help.png';
import tracelensHomeScreen from '../assets/projects/tracelens/home-screen.png';
import tracelensEditor from '../assets/projects/tracelens/metadata-editor.png';
import tracelensExtractor from '../assets/projects/tracelens/metadata-extractor.png';
import tracelensRiskAnalyzer from '../assets/projects/tracelens/risk-analyzer.png';

import certGoogleBitsAndBytes from '../assets/credentials/google-bits-and-bytes.png';
import certGoogleCybersecurity from '../assets/credentials/google-cybersecurity.png';
import certIbmCybersecurity from '../assets/credentials/ibm-cybersecurity-fundamentals.png';
import certNptelBlockchain from '../assets/credentials/nptel-blockchain-applications.png';
import certNptelCyberPrivacy from '../assets/credentials/nptel-cyber-security-privacy.png';
import certNptelEntrepreneurship from '../assets/credentials/nptel-entrepreneurship.png';
import certOracleAiSql from '../assets/credentials/oracle-ai-database-sql.png';
import certOracleJava from '../assets/credentials/oracle-java-foundations.png';
import certServiceNowInternship from '../assets/credentials/servicenow-virtual-internship.png';

/**
 * Static Astro ImageMetadata registry mapping every `logoAssetKey` and
 * `ProjectScreenshot.assetKey` in `src/data/projects.ts` to its build-time
 * optimized asset.
 */
export const PROJECT_ASSETS: Readonly<Record<string, ImageMetadata>> = {
  'logos/tracelens.png': tracelensLogo,
  'logos/nexis.png': nexisLogo,
  'logos/aesora.png': aesoraLogo,
  'projects/tracelens/home-screen.png': tracelensHomeScreen,
  'projects/tracelens/risk-analyzer.png': tracelensRiskAnalyzer,
  'projects/tracelens/metadata-extractor.png': tracelensExtractor,
  'projects/tracelens/metadata-editor.png': tracelensEditor,
  'projects/tracelens/analytics-dashboard.png': tracelensAnalytics,
  'projects/tracelens/cli-help.png': tracelensCliHelp,
  'projects/tracelens/cli-analyze.png': tracelensCliAnalyze,
  'projects/nexis/integrity-violations.png': nexisViolations,
  'projects/nexis/baseline-creation.png': nexisBaseline,
  'projects/nexis/watch-mode.png': nexisWatch,
  'projects/nexis/security-report.png': nexisReport,
  'projects/aesora/encryption.png': aesoraEncryption,
  'projects/aesora/decryption.png': aesoraDecryption,
  'projects/aesora/authentication-failure.png': aesoraAuthFailure,
  'projects/explainable-autism-detection/facial-analysis.png': eadFacial,
  'projects/explainable-autism-detection/behavioural-analysis.png': eadBehavioural,
  'projects/explainable-autism-detection/research.png': eadResearch,
} as const;

/**
 * Static Astro ImageMetadata registry for the 9 owner-approved sanitized
 * certificate previews in `src/assets/credentials/`.
 */
export const CREDENTIAL_ASSETS: Readonly<Record<string, ImageMetadata>> = {
  'credentials/oracle-ai-database-sql.png': certOracleAiSql,
  'credentials/oracle-java-foundations.png': certOracleJava,
  'credentials/google-cybersecurity.png': certGoogleCybersecurity,
  'credentials/google-bits-and-bytes.png': certGoogleBitsAndBytes,
  'credentials/ibm-cybersecurity-fundamentals.png': certIbmCybersecurity,
  'credentials/servicenow-virtual-internship.png': certServiceNowInternship,
  'credentials/nptel-blockchain-applications.png': certNptelBlockchain,
  'credentials/nptel-cyber-security-privacy.png': certNptelCyberPrivacy,
  'credentials/nptel-entrepreneurship.png': certNptelEntrepreneurship,
} as const;
