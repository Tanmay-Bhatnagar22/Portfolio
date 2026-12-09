import type { EngineeringDecisionRecord, ProjectSlug } from './types';

export const ENGINEERING_DECISIONS: Readonly<
  Record<ProjectSlug, readonly EngineeringDecisionRecord[]>
> = {
  tracelens: [
    {
      id: 'TRACE-01',
      projectSlug: 'tracelens',
      title: 'Local-first deterministic processing without external APIs',
      classification: 'documented-decision',
      choice:
        'Execute all metadata extraction, risk scoring, editing, reporting, and SQLite history locally in Python with zero network or AI API calls in v2.0.0.',
      context:
        'Files inspected for privacy or digital forensics often contain sensitive personal or organizational metadata (GPS coordinates, device serials, author names, internal paths).',
      rationale:
        'Keeping all inspection on the user’s machine avoids transmitting potentially sensitive file contents or metadata to third-party services and preserves deterministic behavior offline.',
      alternatives: [
        'Uploading files or extracted metadata to a remote analysis API or cloud AI service would introduce network exposure and external data-retention dependencies.',
      ],
      consequences: [
        'Zero external network transmission during inspection, sanitization, or reporting.',
        'Deterministic outputs suitable for repeatable local triage.',
      ],
      tradeOffs: [
        'GUI PDF preview depends on local Poppler availability on PATH.',
        'TraceAi (src/ai/) remains an unimplemented stub planned for v3.0 rather than active v2.0.0 functionality.',
        'Extracted metadata and file paths are stored unencrypted in local SQLite (file_metadata.db).',
      ],
      sourceRef: 'README.md (main)',
      sourceUrl: 'https://github.com/Tanmay-Bhatnagar22/TraceLens',
    },
    {
      id: 'TRACE-02',
      projectSlug: 'tracelens',
      title: 'Shared ServiceContainer across Tkinter GUI and Rich CLI',
      classification: 'implementation-analysis',
      choice:
        'Route both src/main.py (Tkinter desktop GUI) and src/cli/cli.py (argparse/Rich CLI) through a dependency-injected ServiceContainer.',
      context:
        'TraceLens exposes both an interactive desktop workspace for visual inspection and a scriptable CLI for terminal and batch workflows.',
      rationale:
        'The implementation uses ServiceContainer (src/core/services/container.py) to wire MetadataExtractor, RiskEngine, MetadataEditor, MetadataReporter, and MetadataDatabase once, allowing both interfaces to share identical execution paths.',
      alternatives: [
        'Maintaining separate extraction and scoring codepaths per interface would duplicate format-parsing logic and risk divergence between GUI and CLI results.',
      ],
      consequences: [
        'Consistent metadata extraction, risk scores, and report outputs across GUI and CLI.',
        'Core engines can be tested directly under pytest without launching Tkinter.',
      ],
      tradeOffs: [
        'Requires keeping container wiring synchronized as new subcommands or format handlers are added.',
      ],
      sourceRef: 'src/core/services/container.py',
      sourceUrl: 'https://github.com/Tanmay-Bhatnagar22/TraceLens',
    },
    {
      id: 'TRACE-03',
      projectSlug: 'tracelens',
      title: 'YAML-driven configurable privacy risk rules',
      classification: 'implementation-analysis',
      choice:
        'Externalize privacy risk scoring criteria into rules.yaml evaluated by RiskEngine on a 0-100 scale (LOW/MEDIUM/HIGH).',
      context:
        'Privacy sensitivity varies by context (e.g., GPS EXIF tags vs. document author fields), and scoring thresholds need to remain inspectable and adjustable.',
      rationale:
        'Separating risk definitions from Python application code allows rule weights and explanations to be updated or audited without modifying core parser logic.',
      alternatives: [
        'Hardcoding risk thresholds directly inside format parsers would couple policy to extraction code.',
      ],
      consequences: [
        'Transparent rule-by-rule explanations and remediation guidance in both GUI and CLI outputs.',
      ],
      tradeOffs: [
        'Heuristic scores assist analyst triage only and do not provide definitive forensic proof of tampering.',
        'Native write-back remains partial across formats (JPEG/TIFF sanitization updates UserComment without stripping existing EXIF IFDs; unsupported formats use .meta.json sidecars).',
      ],
      sourceRef: 'README.md (main)',
      sourceUrl: 'https://github.com/Tanmay-Bhatnagar22/TraceLens',
    },
  ],

  nexis: [
    {
      id: 'NEXIS-01',
      projectSlug: 'nexis',
      title: 'Streaming SHA-256 content-based integrity verification',
      classification: 'documented-decision',
      choice:
        'Compute SHA-256 digests via 8 KB buffered streaming in HashCalculator, explicitly avoiding MD5 and SHA-1.',
      context:
        'File timestamps and sizes can be altered without changing content, while weak hashes (MD5/SHA-1) are unsuitable for integrity verification.',
      rationale:
        'Streaming 8 KB chunks through SHA-256 bounds memory consumption for large files while providing collision-resistant content verification.',
      alternatives: [
        'Comparing only file modification timestamps or sizes is faster but misses silent content tampering that preserves metadata.',
      ],
      consequences: [
        'Deterministic 64-character hex digest comparison across UNCHANGED, MODIFIED, NEW, and DELETED states.',
        'Bounded memory footprint during recursive directory scans.',
      ],
      tradeOffs: [
        'Full-file hashing incurs linear I/O and CPU cost proportional to total scanned file bytes.',
        'Requires JDK 26+ runtime.',
      ],
      sourceRef: 'README.md, com.nexis.integrity',
      sourceUrl: 'https://github.com/Tanmay-Bhatnagar22/Nexis',
    },
    {
      id: 'NEXIS-02',
      projectSlug: 'nexis',
      title: 'Java NIO WatchService for top-level real-time monitoring',
      classification: 'implementation-analysis',
      choice:
        'Use the standard-library Java NIO WatchService in DirectoryMonitor for real-time watch mode, scoped to the top-level target directory.',
      context:
        'Continuous monitoring needs OS filesystem event notifications without introducing native JNI dependencies or an always-on background service.',
      rationale:
        'WatchService integrates with OS directory notifications using standard JDK APIs and feeds detected events into the same HashCalculator and alert pipeline used by batch scans.',
      alternatives: [
        'Periodic full-tree polling detects nested changes without WatchService registration limits, at the cost of repeated disk I/O.',
      ],
      consequences: [
        'Self-contained fat JAR deployment with zero native OS-specific agent libraries.',
        'Immediate CLI alerting for top-level file creations, modifications, and deletions.',
      ],
      tradeOffs: [
        'Watch mode monitors the top-level directory only (non-recursive) and silently skips WatchService OVERFLOW events.',
        'Symlink checking differs between FileScanner (LinkOption.NOFOLLOW_LINKS) and WatchCommand.tryHash.',
      ],
      sourceRef: 'README.md, com.nexis.monitor',
      sourceUrl: 'https://github.com/Tanmay-Bhatnagar22/Nexis',
    },
    {
      id: 'NEXIS-03',
      projectSlug: 'nexis',
      title: 'Local JSON baseline and log file persistence',
      classification: 'implementation-analysis',
      choice:
        'Persist baselines (data/baseline.json), event reports (data/events.json), and logs (logs/nexis.log) as local files using Gson and Files.writeString.',
      context:
        'As a lightweight host CLI utility, Nexis operates without a central database server or remote SIEM infrastructure.',
      rationale:
        'Local JSON and pipe-delimited log files keep setup self-contained and allow offline inspection via the report subcommand.',
      alternatives: [
        'Signed or encrypted remote log shipping would protect baseline and audit integrity against local tampering, at the cost of server infrastructure and key management.',
      ],
      consequences: [
        'Zero external database or server setup required.',
        'Filterable event reporting directly from local JSON stores.',
      ],
      tradeOffs: [
        'Baselines, event stores, and audit logs are unsigned, unencrypted, and mutable without hash chaining; a local attacker with write access could tamper with them.',
        'Files.writeString writes are non-atomic, and POSIX permissions/ACLs/ownership are not monitored.',
      ],
      sourceRef: 'README.md, com.nexis.baseline',
      sourceUrl: 'https://github.com/Tanmay-Bhatnagar22/Nexis',
    },
  ],

  aesora: [
    {
      id: 'AESORA-01',
      projectSlug: 'aesora',
      title: 'Delegate cryptography to OpenSSL libcrypto EVP primitives',
      classification: 'implementation-analysis',
      choice:
        'Wrap OpenSSL libcrypto (OpenSSL::Crypto) EVP APIs (RAND_bytes, PKCS5_PBKDF2_HMAC, EVP_aes_256_gcm) in src/crypto_utils.cpp rather than implementing cryptographic primitives in C++.',
      context:
        'Custom implementations of block ciphers, Galois/Counter Mode, or CSPRNGs are prone to subtle correctness and side-channel defects.',
      rationale:
        'Using OpenSSL EVP relies on maintained, widely deployed cryptographic primitives for randomness, key derivation, and authenticated encryption.',
      alternatives: [
        'Writing standalone cipher/KDF routines would eliminate the OpenSSL::Crypto build dependency but introduce severe implementation risk.',
      ],
      consequences: [
        'Standardized cryptographic primitives with CMake OpenSSL::Crypto linkage.',
      ],
      tradeOffs: [
        'Using OpenSSL EVP does not equate to an independent security audit of Aesora itself (Aesora has not undergone an independent cryptographic security audit).',
        'Buffer cleanup (clear_sensitive_data) is not RAII-guarded across exception paths, and std::string password copies use a non-volatile loop.',
      ],
      sourceRef: 'CMakeLists.txt, README.md',
      sourceUrl: 'https://github.com/Tanmay-Bhatnagar22/Aesora',
    },
    {
      id: 'AESORA-02',
      projectSlug: 'aesora',
      title: 'AES-256-GCM authenticated encryption with unified failure reporting',
      classification: 'implementation-analysis',
      choice:
        'Encrypt payloads with AES-256-GCM using a 12-byte random IV and 16-byte authentication tag, returning a single unified authentication error on decryption failure.',
      context:
        'Unauthenticated encryption cannot detect ciphertext tampering or wrong-password decryption before producing corrupted output.',
      rationale:
        'AES-256-GCM verifies the 128-bit authentication tag before accepting decrypted plaintext, and unified failure messaging avoids distinguishing wrong passwords from payload modification.',
      alternatives: [
        'AES-CBC paired with a separate Encrypt-then-MAC HMAC tag provides authenticated encryption but requires managing two keys and separate MAC framing.',
      ],
      consequences: [
        'Confidentiality and integrity verification combined in a 52-byte-overhead .aesora binary format.',
      ],
      tradeOffs: [
        'Full-file in-memory buffering requires 2x-3x file size peak RAM.',
        'The unversioned header uses a native-endian uint64_t magic value (not portable across endianness) and no AAD; writes use non-atomic std::ios::trunc.',
      ],
      sourceRef: 'README.md (main)',
      sourceUrl: 'https://github.com/Tanmay-Bhatnagar22/Aesora',
    },
    {
      id: 'AESORA-03',
      projectSlug: 'aesora',
      title: 'PBKDF2-HMAC-SHA256 (310,000 iterations) and echo-suppressed input',
      classification: 'implementation-analysis',
      choice:
        'Derive 256-bit keys using PBKDF2-HMAC-SHA256 at 310,000 iterations with a 16-byte RAND_bytes salt, paired with echo-disabled interactive password prompts.',
      context:
        'Human-chosen passwords cannot be used directly as AES keys and should not appear in shell history or process argument lists.',
      rationale:
        'High-iteration salted PBKDF2 increases brute-force cost per guess, while Win32 Console API / Unix termios echo suppression keeps passwords out of terminal display and CLI flags.',
      alternatives: [
        'Memory-hard KDFs such as Argon2id offer stronger resistance against GPU/ASIC cracking, and CLI flags enable scripting at the risk of shell-history exposure.',
      ],
      consequences: [
        'Consistent 310,000-iteration salted key derivation across Windows and Unix builds.',
      ],
      tradeOffs: [
        'Iteration count is fixed at 310,000 in an unversioned header.',
        'Interactive-only CLI lacks non-interactive automation flags, and a known console bug prints 0 bytes plaintext size after clear_sensitive_data(plaintext) runs.',
      ],
      sourceRef: 'README.md (main)',
      sourceUrl: 'https://github.com/Tanmay-Bhatnagar22/Aesora',
    },
  ],

  'explainable-autism-detection': [
    {
      id: 'EAD-01',
      projectSlug: 'explainable-autism-detection',
      title: 'Mock-first application architecture separating UI/API from model weights',
      classification: 'documented-decision',
      choice:
        'Operate the public research prototype strictly in MODEL_MODE=mock using deterministic JSON fixtures and saved reference-notebook metrics.',
      context:
        'Building and hardening the React/FastAPI web interface and explainability views could not wait for clinically validated model weights.',
      rationale:
        'Separating UI/API engineering, capability discovery (GET /api/models/status), and visualization contracts from trained-model inference prevents fabricating live predictions or clinical claims.',
      alternatives: [
        'Deploying unvalidated or placeholder ML weights in production would increase container memory footprint and risk misrepresenting prototype outputs as clinical results.',
      ],
      consequences: [
        'Lightweight 50.91 MiB container runtime footprint verified locally.',
        'Frontend and backend API contracts tested independently via 126 backend pytest and 7 frontend node --test contract tests.',
      ],
      tradeOffs: [
        'No real facial or behavioural model inference is executed.',
        'Grad-CAM is unavailable (gradcam_available: false), temporal attention charts are illustrative only, and no multimodal fusion is performed.',
      ],
      sourceRef: 'README.md (main), GET /api/models/status',
      sourceUrl: 'https://github.com/Tanmay-Bhatnagar22/Explainable-Autism-Detection',
    },
    {
      id: 'EAD-02',
      projectSlug: 'explainable-autism-detection',
      title: 'Fail-closed pre-multipart upload blocking in hosted mode',
      classification: 'documented-decision',
      choice:
        'Enforce HostedUploadPolicyMiddleware in APP_ENV=hosted to reject /api/predict/* with HTTP 403 UPLOADS_DISABLED before multipart parsing, while configuring the UI from GET /api/models/status.',
      context:
        'Accepting arbitrary user photos or videos on a public research demo introduces sensitive-media privacy, storage, and abuse risks without clinical utility.',
      rationale:
        'Blocking uploads pre-multipart guarantees visitor media is never accepted or stored on the public Render deployment, while local development mode retains bounded Pillow/OpenCV validation with finally-block temp cleanup.',
      alternatives: [
        'Disabling upload buttons only in React without server-side middleware would leave /api/predict/* exposed to direct HTTP requests.',
      ],
      consequences: [
        'Zero visitor media accepted or retained on the public demo.',
        'Bodyless POST /api/demo/* routes are further bounded (1024 B cap, 30 req/60s in-memory LRU per socket peer IP).',
      ],
      tradeOffs: [
        'Public visitors can only inspect synthetic/mock demo workflows rather than custom uploads.',
        'Socket peer IP rate limiting shares buckets behind a reverse proxy when X-Forwarded-For is not trusted.',
      ],
      sourceRef: 'README.md, render.yaml',
      sourceUrl: 'https://github.com/Tanmay-Bhatnagar22/Explainable-Autism-Detection',
    },
    {
      id: 'EAD-03',
      projectSlug: 'explainable-autism-detection',
      title: 'Single-service React SPA + FastAPI 3-stage digest-pinned container',
      classification: 'implementation-analysis',
      choice:
        'Serve the Vite-built React 19 SPA directly from FastAPI inside a 3-stage digest-pinned Docker container running as non-root appuser.',
      context:
        'The prototype requires unified CSP/security headers, predictable local-to-Render deployment, and minimal runtime surface on a free-tier host.',
      rationale:
        'Serving static frontend assets and API endpoints from one hardened container avoids split-origin deployment complexity and strips pip/setuptools from the final runtime image.',
      alternatives: [
        'Hosting the React SPA and FastAPI backend as two separate services would require cross-origin deployment coordination and separate free-tier spin-down management.',
      ],
      consequences: [
        'Single Render Blueprint (render.yaml) deployment with consistent CSP (script-src self, object-src none, frame-ancestors none) and non-root execution.',
      ],
      tradeOffs: [
        'Render Free tier incurs cold-start spin-down delays.',
        'Builder-stage Docker Scout findings (esbuild, pip) and SBOM/supply-chain attestations remain deferred.',
      ],
      sourceRef: 'render.yaml, README.md',
      sourceUrl: 'https://github.com/Tanmay-Bhatnagar22/Explainable-Autism-Detection',
    },
  ],
};
