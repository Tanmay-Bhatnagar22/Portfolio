import type { ProjectArchitecture, ProjectSlug } from './types';

export const PROJECT_ARCHITECTURES: Readonly<Record<ProjectSlug, ProjectArchitecture>> = {
  tracelens: {
    slug: 'tracelens',
    layoutKind: 'branched-hub',
    overviewNote:
      'TraceLens uses a service-oriented hub where two parallel presentation interfaces (Tkinter GUI and Rich CLI) resolve shared deterministic engines through ServiceContainer, operating strictly on local files and local SQLite storage.',
    flowSummary:
      'Files enter through either the Tkinter GUI or Rich CLI, which resolve engines through ServiceContainer. MetadataExtractor parses format-specific headers (falling back to binary SHA-256/MD5 inspection), RiskEngine scores findings against rules.yaml and builds forensic-support timelines, MetadataEditor writes selective updates or .bak-backed sanitizations, MetadataReporter exports PDF/TXT/JSON/XML/CSV/Excel artifacts, and MetadataDatabase logs scan history to local SQLite.',
    nodes: [
      {
        id: 'tl-gui',
        name: 'Tkinter Desktop GUI',
        role: 'Presentation Interface',
        group: 'Presentation',
        summary:
          'Tabbed desktop workspace (Extractor, Editor, History, Risk Analyzer, Preview, Statistical Analyzer) with Matplotlib charts.',
        responsibilities: [
          'Renders interactive tabs for extraction, editing, risk gauge/timeline inspection, history search, and PDF preview (requires Poppler on PATH).',
          'Delegates all processing to ServiceContainer without embedding extraction or scoring logic in UI callbacks.',
        ],
        technologies: ['Tkinter', 'Matplotlib', 'pdf2image'],
        inputs: ['User file/directory selections', 'Metadata edits'],
        outputs: ['Visual risk gauges', 'Forensic timelines', 'Analytics charts'],
        connections: [
          { targetId: 'tl-container', label: 'Resolves core engines via', direction: 'to' },
        ],
        sourceRef: 'src/main.py',
      },
      {
        id: 'tl-cli',
        name: 'argparse / Rich CLI',
        role: 'Presentation Interface',
        group: 'Presentation',
        summary:
          'Phased command-line interface exposing extract, batch, analyze, sanitize, edit, report, history, and analytics subcommands.',
        responsibilities: [
          'Parses CLI arguments and renders structured Rich tables, risk panels, and remediation summaries.',
          'Executes the same ServiceContainer-wired engines as the desktop GUI for deterministic parity.',
        ],
        technologies: ['argparse', 'Rich', 'Click', 'Typer'],
        inputs: ['CLI commands and target paths'],
        outputs: ['Rich terminal tables and formatted reports'],
        connections: [
          { targetId: 'tl-container', label: 'Resolves core engines via', direction: 'to' },
        ],
        sourceRef: 'src/cli/cli.py',
      },
      {
        id: 'tl-container',
        name: 'ServiceContainer',
        role: 'Dependency-Injection Hub',
        group: 'Core Orchestration',
        summary:
          'Central dependency container wiring extraction, risk scoring, editing, reporting, and local SQLite persistence.',
        responsibilities: [
          'Decouples GUI and CLI presentation from core business logic.',
          'Ensures both interfaces share identical deterministic execution paths across single-file and batch workflows.',
        ],
        technologies: ['Python 3.10+'],
        connections: [
          { targetId: 'tl-extractor', label: 'Provides', direction: 'to' },
          { targetId: 'tl-risk', label: 'Provides', direction: 'to' },
          { targetId: 'tl-editor', label: 'Provides', direction: 'to' },
          { targetId: 'tl-reporter', label: 'Provides', direction: 'to' },
          { targetId: 'tl-db', label: 'Provides', direction: 'to' },
          { targetId: 'tl-ai-stub', label: 'Reserves v3.0 namespace', direction: 'to' },
        ],
        sourceRef: 'src/core/services/container.py',
      },
      {
        id: 'tl-extractor',
        name: 'MetadataExtractor',
        role: 'Multi-Format Parser',
        group: 'Core Engines',
        summary:
          'Extracts embedded metadata across documents, images, audio, video, archives, SQLite DBs, and source files.',
        responsibilities: [
          'Dispatches format-specific parsers (PyPDF2, Pillow, piexif, mutagen, python-docx, openpyxl, hachoir).',
          'Falls back to binary inspection with SHA-256 and MD5 hashing when specialized parsers do not apply.',
        ],
        technologies: ['PyPDF2', 'Pillow', 'piexif', 'mutagen', 'python-docx', 'openpyxl', 'hachoir'],
        inputs: ['Local file paths'],
        outputs: ['Normalized metadata dictionaries and file hashes'],
        connections: [
          { targetId: 'tl-filesystem', label: 'Reads headers from', direction: 'from' },
          { targetId: 'tl-risk', label: 'Feeds extracted fields to', direction: 'to' },
          { targetId: 'tl-db', label: 'Persists scan records to', direction: 'to' },
        ],
        securityBoundary: '100% local read-only parsing; zero external network or AI API calls in v2.0.0.',
      },
      {
        id: 'tl-risk',
        name: 'RiskEngine & rules.yaml',
        role: 'Privacy Risk & Anomaly Engine',
        group: 'Core Engines',
        summary:
          'Evaluates extracted metadata against configurable YAML rules (0-100 scale) and forensic-support heuristics.',
        responsibilities: [
          'Scores privacy exposure across LOW, MEDIUM, and HIGH bands using externalized rules.yaml definitions.',
          'Constructs forensic-support timelines and flags metadata anomalies for analyst triage.',
        ],
        technologies: ['PyYAML', 'Python 3.10+'],
        inputs: ['Extracted metadata fields', 'rules.yaml'],
        outputs: ['0-100 risk score', 'Matched rule reasons', 'Forensic timeline'],
        connections: [
          { targetId: 'tl-reporter', label: 'Supplies risk findings to', direction: 'to' },
        ],
        securityBoundary:
          'Heuristic risk scores assist triage and do not constitute definitive proof of file tampering.',
      },
      {
        id: 'tl-editor',
        name: 'MetadataEditor',
        role: 'Editing & Sanitization Engine',
        group: 'Core Engines',
        summary:
          'Performs field-level metadata editing and sanitization with default .bak backups during sanitize operations.',
        responsibilities: [
          'Supports native write-back for PDF, PNG, DOCX, audio, and text formats.',
          'Writes .meta.json sidecars for unsupported formats; JPEG/TIFF sanitization updates UserComment without stripping existing EXIF IFDs.',
        ],
        technologies: ['PyPDF2', 'Pillow', 'piexif', 'mutagen', 'python-docx'],
        inputs: ['Target file path', 'Field updates or sanitize directive'],
        outputs: ['Modified file', 'Default .bak backup (sanitize)'],
        connections: [
          { targetId: 'tl-filesystem', label: 'Writes updates & .bak files to', direction: 'to' },
        ],
        securityBoundary:
          'Modifies files on disk; users are advised to analyze working copies rather than original forensic evidence.',
      },
      {
        id: 'tl-reporter',
        name: 'MetadataReporter',
        role: 'Artifact Export Engine',
        group: 'Core Engines',
        summary:
          'Generates structured forensic and privacy reports across PDF, TXT, JSON, XML, CSV, and Excel formats.',
        responsibilities: [
          'Formats extracted metadata, risk scores, and triggered rule explanations into portable report artifacts.',
        ],
        technologies: ['ReportLab', 'pandas', 'openpyxl'],
        outputs: ['PDF, TXT, JSON, XML, CSV, Excel reports'],
        connections: [
          { targetId: 'tl-filesystem', label: 'Writes exported reports to', direction: 'to' },
        ],
      },
      {
        id: 'tl-db',
        name: 'MetadataDatabase',
        role: 'Local Persistence',
        group: 'Persistence & Storage',
        summary:
          'Local SQLite store (file_metadata.db) recording extracted metadata, scan timestamps, and file paths.',
        responsibilities: [
          'Supports local history lookup (SQLite LIKE matching) and statistical analytics queries without network calls.',
        ],
        technologies: ['SQLite (sqlite3)'],
        connections: [
          { targetId: 'tl-filesystem', label: 'Persists file_metadata.db on', direction: 'to' },
        ],
        securityBoundary:
          'Stores extracted metadata and local file paths unencrypted in file_metadata.db.',
      },
      {
        id: 'tl-filesystem',
        name: 'Local Filesystem Boundary',
        role: 'Storage & Operating Boundary',
        group: 'Persistence & Storage',
        summary:
          'All file reads, .bak backups, exported reports, and SQLite history remain strictly on the local host.',
        responsibilities: [
          'Maintains offline determinism with zero external API transmissions.',
        ],
        technologies: ['Local OS Filesystem'],
        connections: [],
        securityBoundary: 'No cloud processing service or remote telemetry exists in v2.0.0.',
      },
      {
        id: 'tl-ai-stub',
        name: 'TraceAi (v3.0 Stub)',
        role: 'Unimplemented Future Namespace',
        group: 'Reserved Scope',
        summary:
          'Placeholder package (src/ai/) reserved for v3.0; provides no active AI functionality in v2.0.0.',
        responsibilities: [
          'Explicitly non-operational in v2.0.0; documented to separate planned v3.0 scope from released behavior.',
        ],
        technologies: ['Python package stub'],
        connections: [],
        sourceRef: 'src/ai/',
      },
    ],
  },

  nexis: {
    slug: 'nexis',
    layoutKind: 'dual-mode',
    overviewNote:
      'Nexis separates batch recursive integrity verification (baseline and scan) from real-time top-level directory monitoring (watch), routing both paths into unified severity alerting and local JSON/log persistence.',
    flowSummary:
      'During baseline and scan commands, FileScanner recursively walks regular files (with LinkOption.NOFOLLOW_LINKS) and HashCalculator streams 8 KB chunks through SHA-256 to build or compare against data/baseline.json via ComparisonEngine. In watch mode, DirectoryMonitor registers Java NIO WatchService on the top-level target directory only (non-recursive) and routes detected changes to severity-classified CLI alerts, logs/nexis.log, and data/events.json.',
    nodes: [
      {
        id: 'nx-cli',
        name: 'picocli CLI Entrypoint',
        role: 'Command Presentation',
        group: 'CLI Presentation',
        summary:
          'Parses baseline, scan, watch, and report subcommands and validates directory readability and 64-char hex hash inputs.',
        responsibilities: [
          'Routes subcommands to either batch recursive scanning or real-time WatchService monitoring.',
          'Validates target directory readability and 64-character hex hash inputs before execution.',
        ],
        technologies: ['Java 26+', 'picocli 4.7.6'],
        inputs: ['CLI subcommands (baseline, scan, watch, report)'],
        outputs: ['Formatted terminal summaries and exit statuses'],
        connections: [
          { targetId: 'nx-scanner', label: 'Dispatches baseline & scan to', direction: 'to' },
          { targetId: 'nx-monitor', label: 'Dispatches watch mode to', direction: 'to' },
          { targetId: 'nx-persistence', label: 'Queries report data from', direction: 'to' },
        ],
        sourceRef: 'com.nexis, com.nexis.cli',
      },
      {
        id: 'nx-scanner',
        name: 'FileScanner',
        role: 'Recursive Discovery',
        group: 'Batch Integrity Path',
        summary:
          'Recursively discovers regular files in target directories during baseline and scan operations.',
        responsibilities: [
          'Walks subdirectories recursively while applying LinkOption.NOFOLLOW_LINKS to avoid following symlinks during scans.',
        ],
        technologies: ['Java NIO Files'],
        inputs: ['Target root directory'],
        outputs: ['Regular file paths'],
        connections: [
          { targetId: 'nx-hasher', label: 'Streams discovered files to', direction: 'to' },
        ],
        securityBoundary: 'Uses LinkOption.NOFOLLOW_LINKS during FileScanner scans (WatchCommand.tryHash symlink handling differs).',
        sourceRef: 'com.nexis.scanner',
      },
      {
        id: 'nx-hasher',
        name: 'HashCalculator',
        role: 'SHA-256 Digest Engine',
        group: 'Batch Integrity Path',
        summary:
          'Computes SHA-256 digests using 8 KB buffered streaming to bound memory usage on large files.',
        responsibilities: [
          'Streams file bytes in 8 KB chunks through SHA-256 (avoiding MD5 and SHA-1).',
        ],
        technologies: ['java.security.MessageDigest (SHA-256)'],
        inputs: ['File byte streams'],
        outputs: ['64-character lowercase hex SHA-256 digests'],
        connections: [
          { targetId: 'nx-comparator', label: 'Supplies computed digests to', direction: 'to' },
          { targetId: 'nx-persistence', label: 'Stores baseline digests in', direction: 'to' },
        ],
        sourceRef: 'com.nexis.integrity',
      },
      {
        id: 'nx-comparator',
        name: 'ComparisonEngine',
        role: 'Drift Classifier',
        group: 'Batch Integrity Path',
        summary:
          'Compares current file hashes against stored baseline digests and classifies filesystem drift.',
        responsibilities: [
          'Classifies each tracked or discovered file as UNCHANGED, MODIFIED, NEW, or DELETED.',
        ],
        technologies: ['Java 26+'],
        inputs: ['Current SHA-256 digests', 'Stored data/baseline.json'],
        outputs: ['Classified drift results'],
        connections: [
          { targetId: 'nx-persistence', label: 'Loads baseline from', direction: 'from' },
          { targetId: 'nx-alert', label: 'Emits drift events to', direction: 'to' },
        ],
        sourceRef: 'com.nexis.integrity',
      },
      {
        id: 'nx-monitor',
        name: 'DirectoryMonitor',
        role: 'Real-Time Top-Level Watcher',
        group: 'Real-Time Watch Path',
        summary:
          'Registers Java NIO WatchService on the top-level target directory only (non-recursive).',
        responsibilities: [
          'Listens for real-time creation, modification, and deletion events in the top-level watched directory.',
          'Triggers hash verification against the baseline and routes alerts on integrity violations.',
        ],
        technologies: ['Java NIO WatchService'],
        inputs: ['OS filesystem watch events (top-level only)'],
        outputs: ['Real-time INTEGRITY_VIOLATION, FILE_CREATED, FILE_MODIFIED events'],
        connections: [
          { targetId: 'nx-hasher', label: 'Hashes changed top-level files via', direction: 'to' },
          { targetId: 'nx-alert', label: 'Routes real-time alerts to', direction: 'to' },
        ],
        securityBoundary:
          'Non-recursive: subdirectories are not watched in watch mode, and WatchService OVERFLOW events are silently skipped.',
        sourceRef: 'com.nexis.monitor',
      },
      {
        id: 'nx-alert',
        name: 'Alert & Audit Logger',
        role: 'Severity Classification & Logging',
        group: 'Alerting & Persistence',
        summary:
          'Classifies findings (INFO, WARNING, CRITICAL, ERROR), prints CLI alerts, and appends pipe-delimited logs.',
        responsibilities: [
          'Formats severity-classified console alerts and fail-safe stderr error diagnostics.',
          'Appends pipe-delimited entries to logs/nexis.log and forwards structured events for JSON reporting.',
        ],
        technologies: ['Java I/O'],
        connections: [
          { targetId: 'nx-persistence', label: 'Persists events & logs to', direction: 'to' },
        ],
        sourceRef: 'com.nexis.alert',
      },
      {
        id: 'nx-persistence',
        name: 'Local Baseline & Event Store',
        role: 'Local Persistence & Reporting',
        group: 'Alerting & Persistence',
        summary:
          'Persists data/baseline.json, data/events.json, and logs/nexis.log locally using Gson and Files.writeString.',
        responsibilities: [
          'Serializes and loads baseline snapshots and filterable security event reports.',
        ],
        technologies: ['Gson 2.12.1', 'Java NIO Files.writeString'],
        outputs: ['data/baseline.json', 'data/events.json', 'logs/nexis.log'],
        connections: [],
        securityBoundary:
          'Trust boundary: baseline.json, events.json, and nexis.log are unsigned, unencrypted, and written non-atomically; local attackers with write access could tamper with them.',
        sourceRef: 'com.nexis.baseline, com.nexis.report',
      },
    ],
  },

  aesora: {
    slug: 'aesora',
    layoutKind: 'split-crypto',
    overviewNote:
      'Aesora separates interactive echo-suppressed input from distinct encryption and decryption orchestrators, both delegating cryptographic operations to OpenSSL EVP wrappers and binary .aesora file I/O.',
    flowSummary:
      'On encryption, src/main.cpp collects the file path and echo-suppressed password, src/encrypt.cpp generates a 16-byte salt and 12-byte IV via RAND_bytes, derives a 256-bit key with PBKDF2-HMAC-SHA256 (310,000 iterations), encrypts the full buffered plaintext with AES-256-GCM, and writes the 52-byte-overhead .aesora file. On decryption, src/decrypt.cpp parses the magic header, salt, IV, ciphertext, and 16-byte GCM tag, re-derives the key, and fails with a unified authentication error if the tag check does not match.',
    nodes: [
      {
        id: 'ae-cli',
        name: 'Interactive CLI & Prompt',
        role: 'Echo-Suppressed Input',
        group: 'Presentation',
        summary:
          'Presents the [E]ncrypt / [D]ecrypt menu and disables terminal echo during password entry.',
        responsibilities: [
          'Suppresses console echo using Win32 Console API or Unix termios so passwords are not echoed or passed via shell arguments.',
          'Routes user selection to either the encryption or decryption orchestrator.',
        ],
        technologies: ['C++17', 'Win32 Console API', 'Unix termios'],
        inputs: ['Interactive menu choice', 'File path', 'Echo-suppressed password'],
        outputs: ['Operation dispatch', 'Console status/error output'],
        connections: [
          { targetId: 'ae-encrypt', label: 'Dispatches [E]ncrypt to', direction: 'to' },
          { targetId: 'ae-decrypt', label: 'Dispatches [D]ecrypt to', direction: 'to' },
        ],
        sourceRef: 'src/main.cpp',
      },
      {
        id: 'ae-encrypt',
        name: 'Encryption Orchestrator',
        role: 'Encrypt Workflow',
        group: 'Operation Orchestrators',
        summary:
          'Coordinates salt/IV generation, key derivation, AES-256-GCM encryption, .aesora serialization, and buffer clearing.',
        responsibilities: [
          'Requests 16-byte salt and 12-byte IV via OpenSSL RAND_bytes and derives a 256-bit key via PBKDF2-HMAC-SHA256.',
          'Encrypts full in-memory plaintext, writes the 52-byte-overhead .aesora payload, and invokes clear_sensitive_data.',
        ],
        technologies: ['C++17'],
        connections: [
          { targetId: 'ae-crypto', label: 'Invokes KDF & GCM encrypt on', direction: 'to' },
          { targetId: 'ae-fileio', label: 'Reads plaintext & writes .aesora via', direction: 'to' },
        ],
        securityBoundary:
          'Note: clear_sensitive_data(plaintext) runs before printing size statistics, causing a known 0-byte console reporting bug; cleanup is not RAII-guarded across exception paths.',
        sourceRef: 'src/encrypt.cpp',
      },
      {
        id: 'ae-decrypt',
        name: 'Decryption Orchestrator',
        role: 'Decrypt & Auth Failure Workflow',
        group: 'Operation Orchestrators',
        summary:
          'Parses .aesora framing, re-derives the key, verifies the 128-bit GCM tag, and reports unified authentication errors.',
        responsibilities: [
          'Prompts for overwrite confirmation before writing decrypted output.',
          'Returns a single unified authentication failure message on either wrong password or ciphertext/tag tampering.',
        ],
        technologies: ['C++17'],
        connections: [
          { targetId: 'ae-crypto', label: 'Invokes KDF & GCM verify/decrypt on', direction: 'to' },
          { targetId: 'ae-fileio', label: 'Reads .aesora & writes plaintext via', direction: 'to' },
        ],
        securityBoundary:
          'Unified error messaging avoids distinguishing wrong-password failures from payload modification.',
        sourceRef: 'src/decrypt.cpp',
      },
      {
        id: 'ae-crypto',
        name: 'OpenSSL EVP Crypto Wrapper',
        role: 'Cryptographic Primitives',
        group: 'Cryptography',
        summary:
          'Wraps OpenSSL libcrypto RAND_bytes, PKCS5_PBKDF2_HMAC (310,000 iterations), and EVP_aes_256_gcm.',
        responsibilities: [
          'Generates cryptographic randomness (16B salt, 12B IV) via RAND_bytes.',
          'Derives 256-bit keys with PBKDF2-HMAC-SHA256 (310,000 iterations) and performs AES-256-GCM encryption/tag verification.',
        ],
        technologies: ['OpenSSL libcrypto (EVP)', 'EVP_aes_256_gcm', 'PKCS5_PBKDF2_HMAC'],
        connections: [],
        securityBoundary:
          'Uses standard OpenSSL EVP primitives rather than custom crypto, but Aesora as a whole has not undergone an independent cryptographic security audit.',
        sourceRef: 'src/crypto_utils.cpp',
      },
      {
        id: 'ae-fileio',
        name: 'Binary File I/O',
        role: '.aesora Framing & Storage',
        group: 'Storage',
        summary:
          'Reads and writes binary files using a 52-byte-overhead .aesora layout with full-file in-memory buffering.',
        responsibilities: [
          'Structures encrypted output as 8B native-endian uint64_t magic + 16B salt + 12B IV + N ciphertext + 16B GCM tag.',
        ],
        technologies: ['C++17 std::fstream'],
        outputs: ['.aesora binary files (52B overhead)'],
        connections: [],
        securityBoundary:
          'Full-file buffering uses 2x-3x file size peak RAM; writes use non-atomic std::ios::trunc; filenames, sizes, and timestamps are not hidden.',
        sourceRef: 'src/file_utils.cpp',
      },
    ],
  },

  'explainable-autism-detection': {
    slug: 'explainable-autism-detection',
    layoutKind: 'policy-gateway',
    overviewNote:
      'Explainable Autism Detection separates the React SPA and FastAPI policy middleware from mock-only inference fixtures and local-only development upload validation. No trained models or clinical inference are deployed.',
    flowSummary:
      'On load, the React SPA queries GET /api/models/status (confirming MODEL_MODE=mock, uploads_allowed=false in hosted mode, and gradcam_available=false). User-triggered demo actions send bodyless POST requests to /api/demo/facial or /api/demo/behavioral through BoundedDemoRateLimitMiddleware and receive deterministic mock JSON fixtures for Recharts rendering, while any hosted POST to /api/predict/* is rejected pre-multipart by HostedUploadPolicyMiddleware.',
    nodes: [
      {
        id: 'ead-frontend',
        name: 'React 19 + Vite 6 SPA',
        role: 'Fail-Closed Presentation UI',
        group: 'Frontend',
        summary:
          'Queries /api/models/status on load to configure UI capabilities and renders independent facial and behavioural mock demos.',
        responsibilities: [
          'Enables or disables upload controls based on backend capability flags (uploads_allowed: false in hosted mode).',
          'Renders Recharts probability, ablation, and illustrative 16-frame attention charts with Demo Mode and non-clinical notices.',
        ],
        technologies: ['React 19', 'Vite 6', 'Tailwind CSS v4', 'React Router 7', 'Recharts 2'],
        inputs: ['GET /api/models/status', 'Demo trigger clicks'],
        outputs: ['Interactive demo views', 'Illustrative Recharts visualizations'],
        connections: [
          { targetId: 'ead-gateway', label: 'Queries status & demo APIs on', direction: 'to' },
        ],
        sourceRef: 'frontend/package.json',
      },
      {
        id: 'ead-gateway',
        name: 'FastAPI Gateway',
        role: 'SPA Host & API Router',
        group: 'Backend Gateway',
        summary:
          'Serves the compiled React SPA and routes /api/models/status, /api/demo/*, /api/metrics, and /api/predict/*.',
        responsibilities: [
          'Applies explicit CORS, CSP (script-src self, object-src none, frame-ancestors none), and security headers.',
          'Routes incoming API requests through environment-aware policy and rate-limit middleware.',
        ],
        technologies: ['Python 3.13', 'FastAPI 0.165', 'Pydantic v2', 'Uvicorn 0.54'],
        connections: [
          { targetId: 'ead-upload-policy', label: 'Enforces upload policy via', direction: 'to' },
          { targetId: 'ead-rate-limit', label: 'Guards demo endpoints via', direction: 'to' },
          { targetId: 'ead-mock-service', label: 'Serves fixtures & metrics from', direction: 'to' },
        ],
        sourceRef: 'backend/main.py',
      },
      {
        id: 'ead-upload-policy',
        name: 'HostedUploadPolicyMiddleware',
        role: 'Fail-Closed Upload Boundary',
        group: 'Security Middleware',
        summary:
          'Rejects /api/predict/* requests pre-multipart with HTTP 403 UPLOADS_DISABLED when APP_ENV=hosted.',
        responsibilities: [
          'Prevents visitor images or videos from being parsed, accepted, or stored by the public Render deployment.',
          'Permits /api/predict/* only when explicitly running in APP_ENV=development.',
        ],
        technologies: ['FastAPI Middleware'],
        connections: [
          { targetId: 'ead-dev-validation', label: 'Allows only in APP_ENV=development', direction: 'to' },
        ],
        securityBoundary:
          'Primary hosted privacy control: blocks multipart upload parsing before media bytes are processed.',
        sourceRef: 'backend/main.py',
      },
      {
        id: 'ead-rate-limit',
        name: 'BoundedDemoRateLimitMiddleware',
        role: 'Demo Abuse Control',
        group: 'Security Middleware',
        summary:
          'Caps bodyless POST /api/demo/facial and /api/demo/behavioral at 1024 B and 30 requests / 60s per socket peer IP.',
        responsibilities: [
          'Applies an in-memory LRU rate limiter keyed on socket peer IP (without trusting X-Forwarded-For).',
        ],
        technologies: ['FastAPI Middleware'],
        connections: [
          { targetId: 'ead-mock-service', label: 'Forwards permitted demo requests to', direction: 'to' },
        ],
        securityBoundary:
          'Shared reverse-proxy IP caveat applies on Render; caps request body size at 1024 bytes.',
        sourceRef: 'backend/main.py',
      },
      {
        id: 'ead-mock-service',
        name: 'Mock Inference & Metrics Service',
        role: 'Simulated Output Boundary',
        group: 'Inference & Data Boundary',
        summary:
          'Returns fixed JSON demo fixtures (MODEL_MODE=mock) and saved reference-notebook metrics (GET /api/metrics).',
        responsibilities: [
          'Supplies deterministic simulated facial and behavioural outputs without executing trained neural networks.',
          'Serves saved notebook evaluation tables marked source: notebook_saved_outputs, independently_verified: false.',
        ],
        technologies: ['FastAPI', 'JSON Fixtures'],
        outputs: ['Simulated demo predictions', 'Historical notebook metrics'],
        connections: [],
        securityBoundary:
          'No trained models or Grad-CAM (gradcam_available: false) are deployed; outputs are not clinically validated.',
      },
      {
        id: 'ead-dev-validation',
        name: 'Local Media Validation (Dev Only)',
        role: 'Development-Only Input Validator',
        group: 'Inference & Data Boundary',
        summary:
          'Active only in APP_ENV=development: validates bounded images (5 MiB / 16 MP) and MP4s (25 MiB / 30 s) before returning mock fixtures.',
        responsibilities: [
          'Inspects uploaded media dimensions/duration with Pillow and OpenCV and removes temp files in finally blocks.',
        ],
        technologies: ['Pillow 13', 'OpenCV (headless)', 'NumPy 2'],
        connections: [
          { targetId: 'ead-mock-service', label: 'Returns mock fixtures after validation via', direction: 'to' },
        ],
        securityBoundary:
          'Disabled on public hosted deployment; local validation still returns mock inference only.',
      },
      {
        id: 'ead-container',
        name: 'Hardened Container Runtime',
        role: 'Build & Hosting Boundary',
        group: 'Infrastructure',
        summary:
          '3-stage digest-pinned Docker container running as non-root appuser with pip/setuptools stripped, deployed on Render.',
        responsibilities: [
          'Builds the Vite frontend, installs pinned Python runtime packages, and strips packaging tools from the final image.',
        ],
        technologies: ['Docker (3-stage)', 'Render Blueprint (render.yaml)'],
        connections: [
          { targetId: 'ead-gateway', label: 'Hosts & isolates', direction: 'to' },
        ],
        sourceRef: 'Dockerfile, render.yaml',
      },
    ],
  },
};
