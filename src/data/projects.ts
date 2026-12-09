import type { ProjectRecord } from './types';

export const PROJECTS: readonly ProjectRecord[] = [
  {
    slug: 'tracelens',
    name: 'TraceLens',
    isPrimaryShowcase: true,
    statusLabel: 'Released v2.0.0',
    license: 'MIT License',
    logoAssetKey: 'logos/tracelens.png',
    shortSummary:
      'Local, deterministic Python toolkit (Tkinter desktop GUI and argparse/Rich CLI) for extracting, analyzing, editing, sanitizing, and reporting file metadata with a configurable YAML privacy risk engine and forensic-support heuristics.',
    overview:
      'TraceLens is a local, deterministic Python toolkit combining a Tkinter desktop GUI and an argparse/Rich CLI to inspect, score, edit, sanitize, and report file metadata across documents, images, audio, video, archives, SQLite databases, and source files without external network or AI API calls.',
    problemStatement:
      'Digital files routinely embed hidden metadata (GPS coordinates, device serials, author identities, internal network paths, revision histories) that can leak sensitive personal or organizational information when shared without inspection or sanitization.',
    purposeAndMotivation:
      'Provide privacy-conscious users, journalists, security analysts, and incident responders with a local multi-format metadata toolkit combining extraction, YAML-driven risk scoring, timeline/anomaly heuristics, selective write-back, SQLite history, and structured reporting.',
    ownerRole:
      'Sole and primary developer: designed modular service-oriented architecture, SQLite history integration, YAML risk engine, STRIDE threat modeling, documentation, Windows installer packaging, and 225-test suite.',
    technicalArchitecture:
      'Service-oriented Python architecture separating presentation (src/main.py Tkinter GUI, src/cli/cli.py argparse/Rich CLI) from core engines via a dependency-injected ServiceContainer (src/core/services/container.py), delegating to MetadataExtractor, RiskEngine, MetadataEditor, MetadataReporter, and MetadataDatabase (SQLite file_metadata.db) with rules.yaml.',
    architectureLayers: [
      {
        layer: 'Presentation Interfaces',
        components: ['src/main.py (Tkinter Desktop GUI)', 'src/cli/cli.py (argparse / Rich CLI)'],
        responsibility:
          'Exposes tabbed workspace views, Matplotlib visual charts, and phased CLI subcommands (extract, batch, analyze, sanitize, edit, report, history, analytics) without embedding business logic.',
      },
      {
        layer: 'Service Container',
        components: ['src/core/services/container.py (ServiceContainer)'],
        responsibility:
          'Wires dependencies across extraction, risk analysis, editing, reporting, and persistence so both GUI and CLI share identical deterministic execution paths.',
      },
      {
        layer: 'Core Analysis & Sanitization Engines',
        components: [
          'MetadataExtractor',
          'RiskEngine + rules.yaml',
          'MetadataEditor',
          'MetadataReporter',
          'src/ai/ (TraceAi v3.0 stub)',
        ],
        responsibility:
          'Parses multi-format file headers, evaluates YAML-driven privacy risk rules (0-100 scale) and forensic-support anomaly heuristics, performs field-level write-back/sanitization with .bak backups, and exports structured reports.',
      },
      {
        layer: 'Local Persistence',
        components: ['MetadataDatabase (SQLite file_metadata.db)'],
        responsibility:
          'Stores extracted metadata records, scan timestamps, and file paths locally for search and analytics without external network calls.',
      },
    ],
    architectureDataFlow:
      'Files enter through either the Tkinter GUI or Rich CLI, which resolve engines through ServiceContainer. MetadataExtractor parses format-specific headers (falling back to binary SHA-256/MD5 inspection), RiskEngine scores findings against rules.yaml and builds forensic-support timelines, MetadataEditor writes selective updates or .bak-backed sanitizations, MetadataReporter exports PDF/TXT/JSON/XML/CSV/Excel artifacts, and MetadataDatabase logs scan history to local SQLite.',
    packagingAndDistribution:
      'Distributed as Python source (pyproject.toml, Python 3.10+) and packaged for Windows desktop/CLI distribution using PyInstaller and Inno Setup (release tag v2.0.0-cli).',
    technologies: [
      'Python 3.10+',
      'Tkinter',
      'argparse',
      'Rich',
      'Click',
      'Typer',
      'PyPDF2',
      'Pillow',
      'piexif',
      'mutagen',
      'python-docx',
      'openpyxl',
      'hachoir',
      'PyYAML',
      'ReportLab',
      'pandas',
      'Matplotlib',
      'pdf2image',
      'SQLite',
      'pytest',
      'PyInstaller',
      'Inno Setup',
    ],
    coreFunctionality: [
      'Multi-format metadata extraction across documents, images, audio, video, archives, SQLite databases, code, and binary fallback with SHA-256/MD5 hashing.',
      'Configurable YAML-driven privacy risk scoring (0-100 scale, LOW/MEDIUM/HIGH) with forensic-support timelines and anomaly heuristics.',
      'Field-level metadata editing and sanitization with default .bak backups during sanitization.',
      'Recursive batch directory scanning, local SQLite history, Matplotlib analytics dashboard, and PDF/TXT/JSON/XML/CSV/Excel report generation.',
    ],
    securityConsiderations: [
      'Runs 100% locally with zero network or AI API calls in v2.0.0.',
      'Stores extracted metadata and file paths unencrypted in local SQLite (file_metadata.db).',
      'Edit and sanitize operations modify files on disk (with default .bak backup in sanitize); users are advised to analyze working copies rather than original forensic evidence.',
      'Heuristic risk scores assist triage and are not definitive proof of file tampering.',
    ],
    testingEvidence: {
      historicalSummary:
        '225 passed in a historical local pytest run documented in the repository README (not newly executed during portfolio verification).',
      sourceNote:
        'pyproject.toml declares pytest>=8.3.0 with tests under tests/; historical run reported a PyPDF2 deprecation warning against a writable file_metadata.db.',
      gaps: ['No .github/workflows/ CI pipeline configured in the repository.'],
    },
    knownLimitations: [
      'Native write-back is partial: PDF, PNG, DOCX, audio, and text are supported, whereas JPEG/TIFF sanitization updates UserComment without stripping existing EXIF IFDs, and other formats use a .meta.json sidecar.',
      'GUI PDF preview requires Poppler to be available on PATH.',
      'SQLite history search uses LIKE matching.',
      'TraceAi (src/ai/) is an unimplemented stub package planned for v3.0.',
      'No automated CI workflows are configured.',
    ],
    screenshots: [
      {
        id: 'tracelens-home-screen',
        assetKey: 'projects/tracelens/home-screen.png',
        alt: 'TraceLens Tkinter desktop application home screen showing the Extractor, Editor, History, Risk analyzer, and Preview tabs with Getting Started instructions and action buttons.',
        caption:
          'Application home screen featuring the tabbed desktop workspace and Getting Started workflow.',
        width: 1345,
        height: 820,
        galleryGroup: 'Application Overview',
        order: 1,
        isPrimaryPreview: true,
        loading: 'eager',
      },
      {
        id: 'tracelens-risk-analyzer',
        assetKey: 'projects/tracelens/risk-analyzer.png',
        alt: 'TraceLens Privacy Risk Analyzer tab displaying a 53% MEDIUM risk gauge, Forensic Timeline from 2026-08-24 to 2026-10-04, and triggered risk explanation comments.',
        caption:
          'Privacy Risk Analyzer with YAML-driven risk scoring (53% MEDIUM), forensic timeline, and triggered rule explanations.',
        width: 1348,
        height: 822,
        galleryGroup: 'Featured GUI Preview',
        order: 2,
        isPrimaryPreview: false,
        loading: 'lazy',
      },
      {
        id: 'tracelens-metadata-extractor',
        assetKey: 'projects/tracelens/metadata-extractor.png',
        alt: 'TraceLens Extractor tab showing 8 extracted PDF metadata fields including author, creator, creation/modification dates, producer, page count, encryption status, and file size.',
        caption:
          'Metadata Extraction view displaying parsed PDF document properties and extraction timestamps.',
        width: 1345,
        height: 821,
        galleryGroup: 'Featured GUI Preview',
        order: 3,
        isPrimaryPreview: false,
        loading: 'lazy',
      },
      {
        id: 'tracelens-metadata-editor',
        assetKey: 'projects/tracelens/metadata-editor.png',
        alt: 'TraceLens Metadata Editor tab showing editable input fields for Author, Creator, CreationDate, ModDate, Producer, Pages, and Is Encrypted with Save Changes and Generate Report buttons.',
        caption:
          'Metadata Editing interface for field-level inspection, modification, and report export.',
        width: 1349,
        height: 828,
        galleryGroup: 'Featured GUI Preview',
        order: 4,
        isPrimaryPreview: false,
        loading: 'lazy',
      },
      {
        id: 'tracelens-analytics-dashboard',
        assetKey: 'projects/tracelens/analytics-dashboard.png',
        alt: 'TraceLens Statistical Analyzer Visual Charts tab displaying Matplotlib charts for file format distribution, storage volume by format, temporal extraction trends, and privacy risk distribution.',
        caption:
          'Visual Analytics Dashboard showing format distribution, storage volume, temporal trends, and risk breakdown.',
        width: 1539,
        height: 915,
        galleryGroup: 'Featured GUI Preview',
        order: 5,
        isPrimaryPreview: false,
        loading: 'lazy',
      },
      {
        id: 'tracelens-cli-help',
        assetKey: 'projects/tracelens/cli-help.png',
        alt: 'TraceLens Rich CLI Command Reference table listing extract, batch, analyze, sanitize, edit, report, export, search, history, analytics, config, logs, and help commands with common workflows.',
        caption:
          'CLI Workflow and Command Overview displaying phased subcommands and common operational pipelines.',
        width: 1264,
        height: 723,
        galleryGroup: 'Featured CLI Preview',
        order: 6,
        isPrimaryPreview: false,
        loading: 'lazy',
      },
      {
        id: 'tracelens-cli-analyze',
        assetKey: 'projects/tracelens/cli-analyze.png',
        alt: 'TraceLens CLI risk analysis output showing a LOW 0/100 risk score table, Reasons panel, Remediation Suggestions panel, and Analysis Complete summary.',
        caption:
          'CLI Risk Assessment output summarizing privacy risk score, matched rules, and remediation guidance.',
        width: 1253,
        height: 712,
        galleryGroup: 'Featured CLI Preview',
        order: 7,
        isPrimaryPreview: false,
        loading: 'lazy',
      },
    ],
    repositoryUrl: 'https://github.com/Tanmay-Bhatnagar22/TraceLens',
    releaseOrDownloadUrl: 'https://github.com/Tanmay-Bhatnagar22/TraceLens/releases',
    _verification: {
      sourceRef: 'README.md, pyproject.toml, LICENSE on main; /releases/latest',
      commitSha: '48cf9141746e0c10aa7fa862c229eddca43b3069',
      screenshotsApproved: true,
    },
  },
  {
    slug: 'nexis',
    name: 'Nexis',
    isPrimaryShowcase: false,
    statusLabel: 'Released v1.0.0',
    license: 'MIT License',
    logoAssetKey: 'logos/nexis.png',
    shortSummary:
      'Lightweight, self-contained Java 26+ CLI tool for SHA-256 baseline generation, file integrity verification, real-time top-level directory monitoring, and security event reporting.',
    overview:
      'Nexis is a modular Java 26+ command-line file integrity monitoring utility that creates SHA-256 baselines, classifies filesystem drift, watches top-level directories in real time via Java NIO WatchService, and persists searchable security event logs.',
    problemStatement:
      'Unauthorized filesystem changes from malware, insider activity, misconfiguration, or persistence mechanisms go unnoticed without baseline verification, while one-off hash utilities (sha256sum, CertUtil) do not maintain stateful baselines, classify drift, monitor in real time, or persist searchable security events.',
    purposeAndMotivation:
      'Bridge manual hashing utilities and heavy enterprise agents by providing stateful baseline comparison, Java NIO WatchService monitoring, severity-classified alerts, and filterable investigation reports.',
    ownerRole:
      'Developer and maintainer: built the Java CLI tool, SHA-256 baseline/scan/watch/report engine, modular 8-package architecture, 186 test methods across 20 test classes, technical documentation, and STRIDE threat modeling.',
    technicalArchitecture:
      'Modular 8-package Java architecture under com.nexis: CLI presentation (com.nexis, com.nexis.cli with picocli), core engine (com.nexis.scanner FileScanner, com.nexis.integrity HashCalculator and ComparisonEngine, com.nexis.monitor DirectoryMonitor), and alerting/persistence (com.nexis.baseline, com.nexis.alert, com.nexis.report).',
    architectureLayers: [
      {
        layer: 'CLI Presentation',
        components: ['com.nexis', 'com.nexis.cli (picocli)'],
        responsibility:
          'Parses baseline, scan, watch, and report subcommands, validates target directory readability and 64-character hex hash inputs, and formats terminal output.',
      },
      {
        layer: 'Scanning, Hashing & Monitoring Engine',
        components: [
          'com.nexis.scanner (FileScanner)',
          'com.nexis.integrity (HashCalculator, ComparisonEngine)',
          'com.nexis.monitor (DirectoryMonitor)',
        ],
        responsibility:
          'Performs recursive regular-file discovery (LinkOption.NOFOLLOW_LINKS) for baselines/scans, computes 8 KB buffered SHA-256 digests, classifies drift (UNCHANGED, MODIFIED, NEW, DELETED), and runs top-level Java NIO WatchService monitoring.',
      },
      {
        layer: 'Alerting & Persistence',
        components: ['com.nexis.baseline', 'com.nexis.alert', 'com.nexis.report'],
        responsibility:
          'Serializes baselines to data/baseline.json, classifies CLI alerts (INFO, WARNING, CRITICAL, ERROR), appends pipe-delimited logs to logs/nexis.log, and generates filterable JSON event reports in data/events.json.',
      },
    ],
    architectureDataFlow:
      'During baseline and scan commands, FileScanner recursively walks regular files (with LinkOption.NOFOLLOW_LINKS) and HashCalculator streams 8 KB chunks through SHA-256 to build or compare against data/baseline.json via ComparisonEngine. In watch mode, DirectoryMonitor registers Java NIO WatchService on the top-level target directory only (non-recursive) and routes detected changes to severity-classified CLI alerts, logs/nexis.log, and data/events.json.',
    packagingAndDistribution:
      'Built with Apache Maven 3.9+ targeting Java 26+ (maven.compiler.release=26), shaded into a self-contained fat JAR via maven-shade-plugin 3.6.0, and packaged for Windows with Inno Setup (installer/Nexis.iss).',
    technologies: [
      'Java 26+',
      'Apache Maven 3.9+',
      'picocli 4.7.6',
      'Gson 2.12.1',
      'JUnit Jupiter 5.13.4',
      'maven-shade-plugin 3.6.0',
      'Inno Setup',
    ],
    coreFunctionality: [
      'Streaming 8 KB buffered SHA-256 hashing (HashCalculator) and recursive regular-file baseline persistence (data/baseline.json).',
      'Filesystem drift classification across UNCHANGED, MODIFIED, NEW, and DELETED states.',
      'Real-time top-level directory WatchService monitoring (watch mode) with severity-classified CLI alerts (INFO, WARNING, CRITICAL, ERROR).',
      'Append-only pipe-delimited logs/nexis.log, filterable JSON event reports (data/events.json), fat JAR packaging, and Windows installer.',
    ],
    securityConsiderations: [
      'Uses SHA-256 (avoiding MD5/SHA-1) with 8 KB streaming and LinkOption.NOFOLLOW_LINKS during FileScanner scans.',
      'Validates 64-character hex hashes and target directory readability with fail-safe logging to stderr.',
      'Trust boundary: baseline.json, events.json, and nexis.log are unsigned and unencrypted, so local attackers with write access could tamper with them.',
    ],
    testingEvidence: {
      historicalSummary:
        '186 @Test methods across 20 test classes documented in the repository README (not newly executed during portfolio verification).',
      sourceNote:
        'pom.xml declares junit-jupiter 5.13.4 with tests under src/test/java/com/nexis/ using @TempDir.',
      gaps: ['No .github/workflows/ CI pipeline configured in the repository.'],
    },
    knownLimitations: [
      'Unsigned and unencrypted JSON baselines and event stores.',
      'Non-atomic Files.writeString writes.',
      'Watch mode monitors the top-level directory only, not subdirectories, and silently skips WatchService OVERFLOW events.',
      'Symlink check inconsistency in WatchCommand.tryHash and HashCalculator.',
      'Mutable audit log without hash chaining; no POSIX permission, ACL, or ownership monitoring.',
      'No remote alerting or built-in scheduler; requires JDK 26+.',
    ],
    screenshots: [
      {
        id: 'nexis-integrity-violations',
        assetKey: 'projects/nexis/integrity-violations.png',
        alt: 'Nexis CLI scan output reporting a CRITICAL integrity violation with expected and actual SHA-256 hashes for a modified file, an INFO new file detection, a WARN deleted file, and a scan summary.',
        caption:
          'File integrity scan detecting MODIFIED (CRITICAL), NEW, and DELETED files with SHA-256 hash comparison.',
        width: 1909,
        height: 935,
        galleryGroup: 'Featured CLI Preview',
        order: 1,
        isPrimaryPreview: true,
        loading: 'eager',
      },
      {
        id: 'nexis-baseline-creation',
        assetKey: 'projects/nexis/baseline-creation.png',
        alt: 'Nexis CLI baseline creation output confirming a SHA-256 baseline generated for 5 files and saved to data/baseline.json.',
        caption:
          'SHA-256 baseline generation persisting file hashes to local JSON storage.',
        width: 1033,
        height: 295,
        galleryGroup: 'Featured CLI Preview',
        order: 2,
        isPrimaryPreview: false,
        loading: 'lazy',
      },
      {
        id: 'nexis-watch-mode',
        assetKey: 'projects/nexis/watch-mode.png',
        alt: 'Nexis Watch Mode CLI session actively monitoring a top-level target directory and logging real-time INTEGRITY_VIOLATION, FILE_CREATED, and FILE_MODIFIED events with SHA-256 hashes.',
        caption:
          'Real-time top-level directory monitoring via Java NIO WatchService raising severity-classified alerts.',
        width: 1919,
        height: 640,
        galleryGroup: 'Featured CLI Preview',
        order: 3,
        isPrimaryPreview: false,
        loading: 'lazy',
      },
      {
        id: 'nexis-security-report',
        assetKey: 'projects/nexis/security-report.png',
        alt: 'Nexis Security Report CLI output summarizing 6 total events (2 critical, 2 warnings, 2 informational), an event breakdown table, and detailed CRITICAL integrity violation entries.',
        caption:
          'Security event report summarizing event counts, severity breakdown, and critical hash-mismatch entries.',
        width: 1919,
        height: 680,
        galleryGroup: 'Featured CLI Preview',
        order: 4,
        isPrimaryPreview: false,
        loading: 'lazy',
      },
    ],
    repositoryUrl: 'https://github.com/Tanmay-Bhatnagar22/Nexis',
    releaseOrDownloadUrl: 'https://github.com/Tanmay-Bhatnagar22/Nexis/releases/tag/v1.0.0',
    _verification: {
      sourceRef: 'README.md, pom.xml, LICENSE on main; /releases/latest',
      commitSha: 'eb465fbca87eed44dd1f383e836fe54f684e0588',
      screenshotsApproved: true,
    },
  },
  {
    slug: 'aesora',
    name: 'Aesora',
    isPrimaryShowcase: false,
    statusLabel: 'Released v1.0.0',
    license: 'MIT License',
    logoAssetKey: 'logos/aesora.png',
    shortSummary:
      'Interactive C++17 CLI file encryption and decryption utility backed by OpenSSL libcrypto (EVP), using PBKDF2-HMAC-SHA256 (310,000 iterations) and AES-256-GCM authenticated encryption.',
    overview:
      'Aesora is a C++17 command-line file encryption and decryption utility built on OpenSSL libcrypto EVP primitives, pairing PBKDF2-HMAC-SHA256 key derivation with AES-256-GCM authenticated encryption and transparent threat/limitation documentation.',
    problemStatement:
      'Local files containing sensitive data require confidentiality and integrity protection at rest on untrusted media or during transfer, without exposing passwords in shell history or process arguments.',
    purposeAndMotivation:
      'Portfolio project in applied cryptography and secure software engineering demonstrating password-based key derivation, authenticated file encryption, echo-suppressed password input, and transparent threat and limitation analysis in C++17.',
    ownerRole:
      'Developer and copyright holder: implemented the C++17/OpenSSL AES-256-GCM and PBKDF2-HMAC-SHA256 encryption/decryption utility, binary format, automated tests, Windows installer, and cryptographic/threat documentation.',
    technicalArchitecture:
      'Modular C++17 CLI application: interactive menu and echo-disabled password prompt (src/main.cpp), encryption and decryption orchestrators (src/encrypt.cpp, src/decrypt.cpp), OpenSSL EVP crypto wrappers (src/crypto_utils.cpp), and binary file I/O (src/file_utils.cpp) producing a 52-byte-overhead .aesora binary format (8B magic + 16B salt + 12B IV + N ciphertext + 16B GCM tag).',
    architectureLayers: [
      {
        layer: 'Interactive CLI & Prompt',
        components: ['src/main.cpp', 'Win32 Console API / Unix termios'],
        responsibility:
          'Presents the interactive [E]ncrypt / [D]ecrypt menu and suppresses terminal echo during password entry so secrets are not displayed or passed as shell arguments.',
      },
      {
        layer: 'Operation Orchestrators',
        components: ['src/encrypt.cpp', 'src/decrypt.cpp'],
        responsibility:
          'Coordinates overwrite prompts, key derivation invocation, authenticated encryption/decryption sequencing, unified authentication failure reporting, and sensitive buffer clearing.',
      },
      {
        layer: 'OpenSSL EVP Cryptography',
        components: ['src/crypto_utils.cpp (OpenSSL::Crypto)'],
        responsibility:
          'Wraps RAND_bytes, PKCS5_PBKDF2_HMAC (EVP_sha256), and EVP_aes_256_gcm for authenticated encryption and 128-bit GCM tag verification.',
      },
      {
        layer: 'Binary File I/O',
        components: ['src/file_utils.cpp'],
        responsibility:
          'Reads and writes binary .aesora payloads structured as 8-byte magic header + 16-byte salt + 12-byte IV + N-byte ciphertext + 16-byte GCM authentication tag.',
      },
    ],
    architectureDataFlow:
      'On encryption, src/main.cpp collects the file path and echo-suppressed password, src/encrypt.cpp generates a 16-byte salt and 12-byte IV via RAND_bytes, derives a 256-bit key with PBKDF2-HMAC-SHA256 (310,000 iterations), encrypts the full buffered plaintext with AES-256-GCM, and writes the 52-byte-overhead .aesora file. On decryption, src/decrypt.cpp parses the magic header, salt, IV, ciphertext, and 16-byte GCM tag, re-derives the key, and fails with a unified authentication error if the tag check does not match.',
    packagingAndDistribution:
      'Configured with CMake 3.12+ linking OpenSSL::Crypto (libcrypto) and CTest (AesoraTests), with Windows installer packaging via Inno Setup (installer/installer.iss; release tag Aesora-v1-0-0).',
    cryptographicSpec: [
      { parameter: 'Authenticated Cipher', value: 'AES-256-GCM (OpenSSL EVP_aes_256_gcm)' },
      { parameter: 'Key Derivation', value: 'PBKDF2-HMAC-SHA256 (310,000 iterations)' },
      { parameter: 'Salt', value: '16 bytes (RAND_bytes)' },
      { parameter: 'IV / Nonce', value: '12 bytes (RAND_bytes)' },
      { parameter: 'Authentication Tag', value: '16 bytes (128-bit GCM tag)' },
      { parameter: 'File Format Overhead', value: '52 bytes (8B magic + 16B salt + 12B IV + 16B tag)' },
    ],
    securityAuditDisclosure:
      'Aesora has not undergone an independent professional cryptographic security audit.',
    technologies: [
      'C++17',
      'OpenSSL libcrypto (EVP)',
      'CMake 3.12+',
      'CTest',
      'Win32 Console API / Unix termios',
      'Inno Setup',
    ],
    coreFunctionality: [
      'AES-256-GCM encryption and decryption with 128-bit GCM authentication tag verification.',
      'PBKDF2-HMAC-SHA256 key derivation (310,000 iterations) with RAND_bytes 16-byte salt and 12-byte IV.',
      'Echo-disabled password input, unified authentication failure messaging, binary-safe file I/O with overwrite prompt, and interactive [E]/[D] menu.',
    ],
    securityConsiderations: [
      'Uses OpenSSL EVP primitives and volatile buffer clearing (clear_sensitive_data), but cleanup is not RAII-guarded across exception paths and std::string password copies use a non-volatile loop.',
      'Uses non-atomic std::ios::trunc writes and sets Unix permissions (0644 default) post-write.',
      'Filenames, file sizes, and timestamps are not hidden.',
    ],
    testingEvidence: {
      historicalSummary:
        '8 test functions (13 assertions) documented in the repository README for the custom C++ CTest executable (not newly executed during portfolio verification).',
      sourceNote:
        'tests/test_aesora.cpp registered with CTest (AesoraTests) covering round-trips, wrong password rejection, empty/10 MB files, 1-byte corruption, and KDF sensitivity.',
      gaps: [
        'No NIST/RFC Known Answer Tests (KATs).',
        'No fuzzing or ASan/UBSan CI.',
        'No malformed-header or truncated-file tests.',
      ],
    },
    knownLimitations: [
      'Full-file in-memory buffering results in 2x-3x file size peak RAM usage.',
      'Native-endian uint64_t magic header is not portable across endianness; unversioned header with fixed 310,000 iterations and no AAD.',
      'Console size-statistics bug reports 0 bytes plaintext size because clear_sensitive_data(plaintext) runs before printing.',
      'No non-interactive CLI flags; CMakeLists.txt references Resources/icon.rc while repository stores assets/icon.rc.',
    ],
    screenshots: [
      {
        id: 'aesora-encryption',
        assetKey: 'projects/aesora/encryption.png',
        alt: 'Aesora CLI encryption session showing AES-256-GCM and PBKDF2-HMAC-SHA256 (310,000 iterations) security features, hidden password prompt, and completed .aesora file output.',
        caption:
          'File encryption workflow using PBKDF2-HMAC-SHA256 and AES-256-GCM (displays the known 0-byte original-size console reporting bug).',
        width: 1535,
        height: 791,
        galleryGroup: 'Featured CLI Preview',
        order: 1,
        isPrimaryPreview: true,
        loading: 'eager',
      },
      {
        id: 'aesora-decryption',
        assetKey: 'projects/aesora/decryption.png',
        alt: 'Aesora CLI decryption session showing overwrite confirmation prompt, hidden password entry, and GCM tag verification completing successfully.',
        caption:
          'File decryption workflow with overwrite confirmation and 128-bit GCM authentication tag verification.',
        width: 1535,
        height: 801,
        galleryGroup: 'Featured CLI Preview',
        order: 2,
        isPrimaryPreview: false,
        loading: 'lazy',
      },
      {
        id: 'aesora-authentication-failure',
        assetKey: 'projects/aesora/authentication-failure.png',
        alt: 'Aesora CLI decryption failure showing unified authentication tag verification failed error message covering wrong password or file modification.',
        caption:
          'Authentication failure handling returning a unified GCM tag verification error on wrong password or tampering.',
        width: 1532,
        height: 746,
        galleryGroup: 'Featured CLI Preview',
        order: 3,
        isPrimaryPreview: false,
        loading: 'lazy',
      },
    ],
    repositoryUrl: 'https://github.com/Tanmay-Bhatnagar22/Aesora',
    releaseOrDownloadUrl:
      'https://github.com/Tanmay-Bhatnagar22/Aesora/releases/tag/Aesora-v1-0-0',
    _verification: {
      sourceRef: 'README.md, CMakeLists.txt, LICENSE on main; /releases/latest',
      commitSha: '85a3de4a53fa1a8131d1383dec3871470e9d476e',
      screenshotsApproved: true,
    },
  },
  {
    slug: 'explainable-autism-detection',
    name: 'Explainable Autism Detection',
    isPrimaryShowcase: false,
    statusLabel: 'v0.1.0 · Academic Research Prototype',
    license: 'Apache License 2.0',
    shortSummary:
      'Academic research web application prototype (React 19 + FastAPI) demonstrating an explainable multimodal workflow (facial emotion and behavioural movement branches) using simulated inference outputs.',
    overview:
      'Explainable Autism Detection is an academic research web application prototype separating UI/API engineering, upload validation, and container security boundaries from future trained model integration. Hosted execution operates strictly in mock inference mode with no clinical validation.',
    problemStatement:
      'Demonstrate an explainable, privacy-conscious web interface for multimodal autism screening research workflows without exposing sensitive user media or fabricating clinical or explainability claims prior to validated model integration.',
    purposeAndMotivation:
      'Serve as an interactive research and engineering demonstration separating UI/API engineering, media validation, and security boundaries from future trained model integration.',
    ownerRole:
      'Developer: built and deployed the React/FastAPI/Docker research web application, mock inference demo endpoints, media validation, automated tests, container hardening, and Render deployment.',
    technicalArchitecture:
      'Single-service React 19 + Vite 6 SPA served by FastAPI (backend/main.py) inside a 3-stage digest-pinned Docker container (Dockerfile, render.yaml). In APP_ENV=hosted, HostedUploadPolicyMiddleware blocks /api/predict/* (403 UPLOADS_DISABLED), while bodyless POST /api/demo/facial and POST /api/demo/behavioral (rate-limited via BoundedDemoRateLimitMiddleware) return fixed JSON fixtures; in APP_ENV=development, /api/predict/* validates uploads via Pillow/OpenCV before returning mock fixtures.',
    architectureLayers: [
      {
        layer: 'Frontend SPA',
        components: ['React 19 + Vite 6', 'Tailwind CSS v4', 'React Router 7', 'Recharts 2'],
        responsibility:
          'Queries GET /api/models/status to configure fail-closed UI capabilities, renders independent facial and behavioural mock demo workflows, displays illustrative Recharts visualizations, and surfaces Demo Mode and non-clinical notices.',
      },
      {
        layer: 'FastAPI Gateway & Policy Middleware',
        components: [
          'backend/main.py (FastAPI 0.165 + Uvicorn)',
          'HostedUploadPolicyMiddleware',
          'BoundedDemoRateLimitMiddleware',
        ],
        responsibility:
          'Serves the compiled SPA and API routes, blocks hosted /api/predict/* requests pre-multipart with HTTP 403 UPLOADS_DISABLED, enforces 1024 B bodyless demo caps, and applies an in-memory LRU rate limiter (30 requests / 60s per socket peer IP).',
      },
      {
        layer: 'Mock Inference & Local Media Validation',
        components: [
          'MODEL_MODE=mock fixture service',
          'Pillow 13 & OpenCV (development mode only)',
          'GET /api/metrics',
        ],
        responsibility:
          'Returns fixed JSON demo fixtures in hosted mode without executing trained models; in local development mode, validates bounded uploads (5 MiB / 16 MP image, 25 MiB / 30 s MP4) with finally-block temp cleanup.',
      },
      {
        layer: 'Hardened Container Runtime',
        components: ['3-stage digest-pinned Dockerfile', 'Non-root appuser', 'render.yaml'],
        responsibility:
          'Builds frontend assets, installs Python runtime dependencies with pip/setuptools stripped in the final stage, and emits CSP and security headers.',
      },
    ],
    architectureDataFlow:
      'On load, the React SPA queries GET /api/models/status (confirming MODEL_MODE=mock, uploads_allowed=false in hosted mode, and gradcam_available=false). User-triggered demo actions send bodyless POST requests to /api/demo/facial or /api/demo/behavioral through BoundedDemoRateLimitMiddleware and receive deterministic mock JSON fixtures for Recharts rendering, while any hosted POST to /api/predict/* is rejected pre-multipart by HostedUploadPolicyMiddleware.',
    packagingAndDistribution:
      'Packaged as a 3-stage digest-pinned Docker container (non-root appuser) and deployed via Render Blueprint (render.yaml on deployment/render branch); no GitHub Release tags are published.',
    researchContext: {
      summary:
        'Implemented web application functionality (React SPA, FastAPI policy middleware, local media validation, and container hardening) is strictly separated from trained-model inference, which is not deployed.',
      metricsNote:
        'The Research & Performance view (/api/metrics) displays historical saved reference-notebook evaluation tables (marked source: notebook_saved_outputs, independently_verified: false) rather than live model predictions. Illustrative Recharts probability, ablation, and 16-frame attention charts are not genuine Grad-CAM or model-generated explanations.',
      uploadPolicyNote:
        'In hosted mode (APP_ENV=hosted), uploads to /api/predict/* are blocked pre-multipart (403 UPLOADS_DISABLED) so visitor media is never accepted or stored by the public demo.',
    },
    technologies: [
      'React 19',
      'Vite 6',
      'Tailwind CSS v4',
      'React Router 7',
      'Recharts 2',
      'Lucide React',
      'Python 3.13',
      'FastAPI 0.165',
      'Pydantic v2',
      'Uvicorn 0.54',
      'Pillow 13',
      'OpenCV (headless)',
      'NumPy 2',
      'pytest 9',
      'httpx',
      'node --test',
      'Docker',
      'Render',
    ],
    coreFunctionality: [
      'Independent facial emotion and behavioural movement mock demo workflows with Recharts probability, ablation, and 16-frame illustrative attention visualizations.',
      'Capability-driven fail-closed frontend driven by GET /api/models/status.',
      'Pre-multipart hosted upload blocking (403 UPLOADS_DISABLED) and local-only bounded media validation (5 MiB/16 MP image, 25 MiB/30 s MP4).',
      'Saved reference-notebook metrics endpoint (GET /api/metrics) with explicit Demo Mode and non-clinical disclaimers.',
    ],
    securityConsiderations: [
      'MODEL_MODE=mock fails closed on live; hosted /api/predict/* requests are blocked pre-multipart and local uploads clean temp files in finally blocks.',
      'Bodyless /api/demo/* endpoints are capped at 1024 B and guarded by an in-memory LRU rate limiter (30/60s keyed on socket peer IP without X-Forwarded-For).',
      'Explicit CORS, CSP (script-src self, object-src none, frame-ancestors none), security headers, and non-root appuser container with pip/setuptools stripped.',
      'Deferred builder-stage Docker Scout findings (esbuild, pip) and pending SBOM/supply-chain attestations are documented.',
    ],
    testingEvidence: {
      historicalSummary:
        '126 passed backend pytest tests and 7 passed frontend node --test contract tests documented in the repository README (v0.1.0, Nov 29, 2026; not newly executed during portfolio verification).',
      sourceNote:
        'README documents pytest, node --test, npm run build, pip check, and local container verification (50.91 MiB RAM); GET /api/models/status previously returned HTTP 200 (mode: "mock", uploads_allowed: false).',
      gaps: ['Full interactive browser workflow on the live Render deployment remains pending verification.'],
    },
    knownLimitations: [
      'Mock-only inference (MODEL_MODE=mock; no trained models) with no clinical validation or medical diagnostic capability.',
      'Grad-CAM is unavailable (gradcam_available: false); temporal attention visualizations are illustrative only, with no multimodal fusion.',
      'Render Free tier cold-start spin-down and shared reverse-proxy IP rate-limit caveat.',
      'Deferred builder-stage CVEs, pending SBOM/license audit, and no sustained load benchmark.',
    ],
    screenshots: [
      {
        id: 'ead-facial-analysis',
        assetKey: 'projects/explainable-autism-detection/facial-analysis.png',
        alt: 'Explainable Autism Detection Facial Emotion Analysis web interface displaying Demo Mode Active banner, synthetic geometric face sample, Grad-CAM Unavailable notice, and non-clinical disclaimer.',
        caption:
          'Mock facial emotion analysis workflow using a synthetic 224x224 geometric sample with explicit Demo Mode and non-clinical notices.',
        width: 1600,
        height: 990,
        galleryGroup: 'Featured Application Preview',
        order: 1,
        isPrimaryPreview: true,
        loading: 'eager',
      },
      {
        id: 'ead-behavioural-analysis',
        assetKey: 'projects/explainable-autism-detection/behavioural-analysis.png',
        alt: 'Explainable Autism Detection Behavioural Analysis web interface displaying a synthetic 16-frame pose schematic, hosted upload-blocking notice, and non-clinical research disclaimer.',
        caption:
          'Mock behavioural analysis workflow with a synthetic 16-frame pose schematic and fail-closed hosted upload policy.',
        width: 1600,
        height: 931,
        galleryGroup: 'Featured Application Preview',
        order: 2,
        isPrimaryPreview: false,
        loading: 'lazy',
      },
      {
        id: 'ead-research',
        assetKey: 'projects/explainable-autism-detection/research.png',
        alt: 'Explainable Autism Detection Research and Performance page displaying saved notebook outputs (independently_verified: false), ablation comparison table, and Documented Limitations.',
        caption:
          'Explainability and research metrics view displaying saved notebook outputs, ablation table, and documented limitations.',
        width: 1600,
        height: 1273,
        galleryGroup: 'Featured Application Preview',
        order: 3,
        isPrimaryPreview: false,
        loading: 'lazy',
      },
    ],
    repositoryUrl: 'https://github.com/Tanmay-Bhatnagar22/Explainable-Autism-Detection',
    liveDemoUrl: 'https://explainable-autism-detection.onrender.com',
    prototypeDisclosure: {
      badgeText: 'Academic Research Prototype',
      disclaimer:
        'The current demonstration uses simulated inference outputs. Trained-model integration and clinical validation are outside the scope of this release.',
    },
    _verification: {
      sourceRef:
        'README.md (main), render.yaml, LICENSE, backend/requirements.txt, frontend/package.json (deployment/render), and live /api/models/status',
      commitSha: '48fc5d8f370b4b56016911645ecc84277d876b2e',
      screenshotsApproved: true,
    },
  },
] as const;
