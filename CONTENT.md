# Content Inventory: Portfolio

## 1. Document Metadata and Status

| Field | Value |
|---|---|
| Project Name | Portfolio |
| Document Type | Content Inventory and Verification Record |
| Release Version | 1.0.0 |
| Status | Approved — Ready for Implementation; Production Release Checks Pending |
| Portfolio Owner | Tanmay Bhatnagar |
| Target Launch Date | December 6, 2026 |
| Related Documents | `PRD.md`, `ARCHITECTURE.md`, `DESIGN.md`, `SECURITY.md`, `TASKS.md` |

---

## 2. Purpose and Relationship to PRD.md

This document defines the structured content inventory, source references, verification statuses, asset requirements, and editorial constraints for version `1.0.0` of the Portfolio website. It operationalizes the content, information architecture, project showcase, and interactive terminal requirements established in `PRD.md` (specifically `FR-001` through `FR-007`, `TERM-003` through `TERM-006`, and `CONT-001` through `CONT-008`).

Per `PRD.md` (`CONT-008`), `PENDING` markers in this document are strictly for internal content preparation. No development placeholders, `TODO` markers, or unverified claims may appear on production pages. Missing mandatory content is a release blocker; missing optional content must be omitted until verified.

---

## 3. Owner-Approved Content Decisions

The following content decisions are finalized (`OWNER-CONFIRMED`) and must not be altered independently:

| Content Area | Approved Decision | Status |
|---|---|---|
| Portfolio Owner | Tanmay Bhatnagar | OWNER-CONFIRMED |
| Academic Background | B.Tech Computer Science and Engineering, specializing in Cybersecurity and Digital Forensics | OWNER-CONFIRMED |
| Project Inventory | TraceLens, Nexis, Aesora, Explainable Autism Detection | OWNER-CONFIRMED |
| Profile Photograph | None (no profile photo, avatar, or generated personal illustration) | OWNER-CONFIRMED |
| Resume Delivery | Static PDF (`Tanmay_Bhatnagar_Resume.pdf`) supporting both viewing and downloading | OWNER-CONFIRMED |
| Contact Channels | Professional email, GitHub, and LinkedIn | OWNER-CONFIRMED |
| Contact Form | Excluded (no contact form or backend submission) | EXCLUDED |
| Certifications Presentation | Compact text overview on `/` with dedicated `/credentials` visual gallery (6 owner-approved sanitized previews + 5 verification links; 3 NPTEL credentials excluded in Batch 5.2) | OWNER-CONFIRMED (Batch 5.2) |
| Project Imagery | Actual application screenshots and existing original project logos | OWNER-CONFIRMED |
| Testimonials | Excluded | EXCLUDED |
| GitHub Activity Graphs | Excluded | EXCLUDED |
| GitHub Resume Automation | Excluded from initial release | EXCLUDED |
| Vityarthi and MATLAB Certifications | Excluded | EXCLUDED |
| Emojis | Prohibited across all website content, UI, and documentation | EXCLUDED |
| Case Study Interactive Architecture & Decision Records (Batch 5.5) | Evidence-backed interactive component-topology nodes (`src/data/project-architecture.ts`) and 12 Engineering Decision Records (`src/data/engineering-decisions.ts`, 3 per project) distinguishing documented choices from objective architectural analysis; Metadata Privacy Lab reserved for Batch 5.6; Engineering Notes/Journal excluded | OWNER-CONFIRMED (Batch 5.5) |
| TraceLens Metadata Privacy Lab (Batch 5.6) | Educational synthetic metadata simulation exclusive to `/projects/tracelens#metadata-privacy-lab` (`Image`, `Document`, `Audio` synthetic samples, derived counters, `<noscript>` fallback, zero real-file processing or uploads); Engineering Notes/Journal, blogs, command palettes, and contact forms excluded | OWNER-CONFIRMED (Batch 5.6) |

---

## 4. Source References and Inspection Log

### 4.1 Registered Sources

| Source Type | Identifier / URL | Access Status During Documentation | Verification Notes |
|---|---|---|---|
| GitHub Profile | `https://github.com/Tanmay-Bhatnagar22` | Public summary indexed | Confirms handle `@Tanmay-Bhatnagar22` and cybersecurity/digital forensics focus |
| LinkedIn Profile | `https://www.linkedin.com/in/tanmay-bhatnagar-vit` | Not directly inspected | URL is OWNER-CONFIRMED; profile contents require owner-provided export or resume alignment |
| TraceLens Repository | `https://github.com/Tanmay-Bhatnagar22/TraceLens` | Direct read-only inspection (`main`) | Inspected `README.md`, `pyproject.toml`, `LICENSE`, and release redirect (`v2.0.0-cli`); `main` SHA `48cf9141746e0c10aa7fa862c229eddca43b3069` (also branch `version-2` at `6d1deb73c273e5aa616b2e50db3a205417d8c07e`) |
| Nexis Repository | `https://github.com/Tanmay-Bhatnagar22/Nexis` | Direct read-only inspection (`main`) | Inspected `README.md`, `pom.xml`, `LICENSE`, and release redirect (`v1.0.0`); `main` SHA `eb465fbca87eed44dd1f383e836fe54f684e0588` |
| Aesora Repository | `https://github.com/Tanmay-Bhatnagar22/Aesora` | Direct read-only inspection (`main`) | Inspected `README.md`, `CMakeLists.txt`, `LICENSE`, and release redirect (`Aesora-v1-0-0`); `main` SHA `85a3de4a53fa1a8131d1383dec3871470e9d476e` |
| Explainable Autism Detection Repository | `https://github.com/Tanmay-Bhatnagar22/Explainable-Autism-Detection` | Direct read-only inspection (`main` & `deployment/render`) | Inspected `README.md` (`main`), `render.yaml`, `LICENSE`, `backend/requirements.txt`, `frontend/package.json` (`deployment/render`); `main` SHA `48fc5d8f370b4b56016911645ecc84277d876b2e`, `deployment/render` SHA `7c83f314bfaebf810a65aac0022ca7a74a411590` |
| Explainable Autism Detection Demo | `https://explainable-autism-detection.onrender.com` | Live endpoint HTTP GET verified | `GET /api/models/status` returned HTTP `200` (`mode: "mock"`, `uploads_allowed: false`); verifies endpoint availability and mock-mode configuration only, not complete frontend workflow |
| External Asset Staging Directory | `../Portfolio-Assets/` (outside Portfolio Git repo) | Direct read-only inspection | Inspected `personal-details.md`, `certifications/credentials.md`, 9 certificate PDFs, `resume/Tanmay_Bhatnagar_Resume.pdf`, and 41 staged project PNGs (`38` screenshots + `3` logos) |

*Note on inspection scope:* All four repositories were inspected in read-only mode via `git ls-remote`, `raw.githubusercontent.com`, and release redirect checks without cloning, modifying repositories, or executing application code or test suites. Documented test counts reflect historical counts reported in repository `README.md` files, not newly executed tests.

---

## 5. Verification Model

Every substantive claim in `CONTENT.md` must carry one of the following statuses:

- **OWNER-CONFIRMED:** Explicitly supplied or approved by Tanmay Bhatnagar.
- **SOURCE-VERIFIED:** Confirmed through inspection of an identifiable, read-only source (distinct from owner assertion).
- **PENDING:** Requires source evidence or explicit owner confirmation before release.
- **EXCLUDED:** Explicitly prohibited from the `1.0.0` initial release.

Rules:
1. `OWNER-CONFIRMED` and `SOURCE-VERIFIED` must never be conflated.
2. Presence of test files in a repository does not verify that tests were executed or passed.
3. Unverified claims must remain `PENDING` and must not be rendered on the production site.

---

## 6. Professional Identity and Proposed Website Copy

### 6.1 Structured Identity Inventory

| Field | Value | Source | Verification Status |
|---|---|---|---|
| Full Name | Tanmay Bhatnagar | Owner specification | OWNER-CONFIRMED |
| Academic Degree & Specialization | B.Tech Computer Science and Engineering, specializing in Cybersecurity and Digital Forensics | Owner specification | OWNER-CONFIRMED |
| Professional Interests | Cybersecurity, digital forensics, security research, and secure software development | Owner specification | OWNER-CONFIRMED |
| Engineering Focus | Security-oriented tooling, host/file forensics, cryptographic/integrity verification, and secure web engineering | Owner specification + public GitHub summary | OWNER-CONFIRMED (interests); PENDING (detailed role alignment) |
| GitHub Profile | `https://github.com/Tanmay-Bhatnagar22` | Owner specification + public GitHub index | OWNER-CONFIRMED / SOURCE-VERIFIED (handle) |
| LinkedIn Profile | `https://www.linkedin.com/in/tanmay-bhatnagar-vit` | Owner specification | OWNER-CONFIRMED |
| Profile Photograph | None | Owner decision | OWNER-CONFIRMED (omitted) |

### 6.2 Approved Website Copy (`OWNER-CONFIRMED`)

The following website copy uses verified facts from `personal-details.md` and the resume, and is owner-approved for implementation:

- **Hero Introduction (`OWNER-CONFIRMED`):**
  `I build tools for security, privacy and digital investigations.`
- **Hero Supporting Description (`OWNER-CONFIRMED`):**
  `Computer Science and Engineering undergraduate specializing in Cybersecurity and Digital Forensics.`
- **Extended About Section (`OWNER-CONFIRMED`):**
  `I'm a Computer Science and Engineering undergraduate specializing in Cybersecurity and Digital Forensics, with interests in security research and software development.`
  `My projects explore different aspects of security engineering — from metadata analysis and digital investigations to file integrity monitoring, applied cryptography and secure web applications.`
  `I enjoy understanding how systems work, identifying their limitations and building practical tools around those observations. My work emphasizes security, transparent documentation and continuous improvement.`

---

## 7. Project Inventories and Case Study Records

All four owner-approved projects are retained with stable content identifiers matching `PRD.md` routing and terminal slugs (`tracelens`, `nexis`, `aesora`, `explainable-autism-detection`).

### 7.1 Project 1: TraceLens (`tracelens`) — Primary Showcase

TraceLens is the primary project showcase and must receive greater visual prominence and technical depth in the UI without repeatedly labeling it as a "flagship project."

| Field | Value / Requirement | Verification Status |
|---|---|---|
| 1. Display name | TraceLens | OWNER-CONFIRMED / SOURCE-VERIFIED (`README.md`) |
| 2. Stable content identifier | `tracelens` | OWNER-CONFIRMED |
| 3. Short project summary | Local, deterministic Python toolkit (Tkinter desktop GUI and `argparse`/Rich CLI) for extracting, analyzing, editing, sanitizing, and reporting file metadata with a configurable YAML privacy risk engine and forensic-support heuristics. | OWNER-CONFIRMED / SOURCE-VERIFIED (`README.md`, `pyproject.toml`) |
| 4. Problem statement | Digital files routinely embed hidden metadata (GPS coordinates, device serials, author identities, internal network paths, revision histories) that can leak sensitive personal or organizational information when shared without inspection or sanitization. | SOURCE-VERIFIED (`README.md`) |
| 5. Purpose and motivation | Provide privacy-conscious users, journalists, security analysts, and incident responders with a local multi-format metadata toolkit combining extraction, YAML-driven risk scoring, timeline/anomaly heuristics, selective write-back, SQLite history, and structured reporting. | SOURCE-VERIFIED (`README.md`) |
| 6. Owner contribution and role | Sole/primary developer (`personal-details.md`): designed modular service-oriented architecture, SQLite history integration, YAML risk engine, STRIDE threat modeling, documentation, Windows installer packaging, and 225-test suite; copyright holder (`LICENSE`). | OWNER-CONFIRMED (`personal-details.md`) / SOURCE-VERIFIED (`LICENSE`) |
| 7. Project development status | Released `v2.0.0` (release tag `v2.0.0-cli`); `TraceAi` (`src/ai/`) is a stub package planned for `v3.0` and not implemented in `v2.0.0`. | SOURCE-VERIFIED (`README.md`, `pyproject.toml`, `/releases/latest`) |
| 8. Technical architecture | Service-oriented Python architecture separating presentation (`src/main.py` Tkinter GUI, `src/cli/cli.py` `argparse`/Rich CLI) from core engines via a dependency-injected `ServiceContainer` (`src/core/services/container.py`), delegating to `MetadataExtractor`, `RiskEngine`, `MetadataEditor`, `MetadataReporter`, and `MetadataDatabase` (SQLite `file_metadata.db`) with `rules.yaml`. | SOURCE-VERIFIED (`README.md`) |
| 9. Verified technology stack | Python 3.10+, Tkinter, `argparse`, `rich`, `click`, `typer`, `PyPDF2`, `Pillow`, `piexif`, `mutagen`, `python-docx`, `openpyxl`, `hachoir`, `PyYAML`, `ReportLab`, `pandas`, `matplotlib`, `pdf2image`, `sqlite3`, `pytest`, PyInstaller + Inno Setup (Windows installers). | SOURCE-VERIFIED (`pyproject.toml`, `README.md`) |
| 10. Implemented core functionality | Multi-format metadata extraction (documents, images, audio, video, archives, SQLite DBs, code, binary fallback with SHA-256/MD5 in fallback); YAML-driven privacy risk scoring (0–100, `LOW`/`MEDIUM`/`HIGH`); forensic-support timelines and anomaly heuristics; field-level editing and sanitization (`.bak` backups); recursive batch scans; PDF/TXT/JSON/XML/CSV/Excel reports; Matplotlib analytics dashboard; local SQLite history. | SOURCE-VERIFIED (`README.md`) |
| 11. Security and privacy considerations | Runs 100% locally with zero network or AI API calls in `v2.0.0`; stores extracted metadata and paths unencrypted in local SQLite (`file_metadata.db`); `edit`/`sanitize` modify files on disk (default `.bak` backup in `sanitize`, users warned to analyze working copies rather than original forensic evidence); heuristic risk scores are not definitive proof of tampering. | SOURCE-VERIFIED (`README.md`) |
| 12. Testing and validation evidence | Manifest declares `pytest>=8.3.0` (`pyproject.toml`, `tests/`). `README.md` and `personal-details.md` document a historical local run of `225 passed` (with `PyPDF2` deprecation warning) against a writable `file_metadata.db`; no `.github/workflows/` CI is configured. No tests were executed during this task. | SOURCE-VERIFIED (documented test count in `README.md`; not newly executed) |
| 13. Known limitations | Native write-back is partial (PDF, PNG, DOCX, audio, text supported; JPEG/TIFF sanitization updates `UserComment` without stripping existing EXIF IFDs; other formats use `.meta.json` sidecar); GUI PDF preview requires Poppler on `PATH`; SQLite history uses `LIKE` search; `TraceAi` (`src/ai/`) is an unimplemented stub; no CI workflows configured. | SOURCE-VERIFIED (`README.md`) |
| 14. Original logo availability | Staged at `projects/TraceLens/Screenshots/Metadata.png` (`256x251` PNG); referenced in repo `README.md` as `assets/Metadata.png`. | SOURCE-VERIFIED (staged & repo `README.md`) |
| 15. Actual application screenshot inventory | **20 staged screenshots** in `projects/TraceLens/Screenshots/` (`9` GUI + `11` CLI), plus `1` logo (`Metadata.png`, `21` PNGs total). Primary GUI views are clean; `gui_history_tab.png` and CLI captures with PowerShell prompts require sanitization. | SOURCE-VERIFIED (staged image inspection) |
| 16. Repository URL | `https://github.com/Tanmay-Bhatnagar22/TraceLens` | OWNER-CONFIRMED / SOURCE-VERIFIED |
| 17. Live demonstration URL | Not applicable (local desktop GUI and CLI toolkit). | SOURCE-VERIFIED (`README.md`) |
| 18. Download or release URL | `https://github.com/Tanmay-Bhatnagar22/TraceLens/releases` (all-releases destination per Batch 5.3; historical `v2.0.0-cli` tag verified via `/releases/latest`) | SOURCE-VERIFIED (`/releases/latest` redirect; Batch 5.3) |
| 19. License information | MIT License (`Copyright (c) 2026 Tanmay Bhatnagar`). | SOURCE-VERIFIED (`LICENSE`) |
| 20. Source references and verification status | `README.md`, `pyproject.toml`, `LICENSE` on `main` (`48cf9141746e0c10aa7fa862c229eddca43b3069`); `version-2` branch (`6d1deb73c273e5aa616b2e50db3a205417d8c07e`) also present. | SOURCE-VERIFIED (committed `main`); asset privacy review PENDING |

---

### 7.2 Project 2: Nexis (`nexis`)

| Field | Value / Requirement | Verification Status |
|---|---|---|
| 1. Display name | Nexis | OWNER-CONFIRMED / SOURCE-VERIFIED (`README.md`) |
| 2. Stable content identifier | `nexis` | OWNER-CONFIRMED |
| 3. Short project summary | Lightweight, self-contained Java 26+ CLI tool for SHA-256 baseline generation, file integrity verification, real-time top-level directory monitoring, and security event reporting. | OWNER-CONFIRMED / SOURCE-VERIFIED (`README.md`, `pom.xml`) |
| 4. Problem statement | Unauthorized filesystem changes (malware, insider activity, misconfiguration, persistence) go unnoticed without baseline verification, while one-off hash utilities (`sha256sum`, `CertUtil`) do not maintain stateful baselines, classify drift, monitor in real time, or persist searchable security events. | SOURCE-VERIFIED (`README.md`) |
| 5. Purpose and motivation | Bridge manual hashing utilities and heavy enterprise agents by providing stateful baseline comparison, Java NIO `WatchService` monitoring, severity-classified alerts, and filterable investigation reports. | SOURCE-VERIFIED (`README.md`) |
| 6. Owner contribution and role | Developer and maintainer (`personal-details.md`): built Java CLI tool, SHA-256 baseline/scan/watch/report engine, modular 8-package architecture, 186 test methods across 20 test classes, technical documentation, and STRIDE threat modeling. | OWNER-CONFIRMED (`personal-details.md`) / SOURCE-VERIFIED (`README.md`, `LICENSE`) |
| 7. Project development status | Released `v1.0.0` (release tag `v1.0.0`). | SOURCE-VERIFIED (`pom.xml`, `README.md`, `/releases/latest`) |
| 8. Technical architecture | Modular 8-package Java architecture under `com.nexis`: CLI presentation (`com.nexis`, `com.nexis.cli` with picocli), core engine (`com.nexis.scanner` `FileScanner`, `com.nexis.integrity` `HashCalculator` & `ComparisonEngine`, `com.nexis.monitor` `DirectoryMonitor`), and alerting/persistence (`com.nexis.baseline`, `com.nexis.alert`, `com.nexis.report`). | SOURCE-VERIFIED (`README.md`) |
| 9. Verified technology stack | Java 26+ (`maven.compiler.release=26`), Apache Maven 3.9+, `picocli` 4.7.6, `gson` 2.12.1, `junit-jupiter` 5.13.4, `maven-shade-plugin` 3.6.0, Inno Setup (`installer/Nexis.iss`). | SOURCE-VERIFIED (`pom.xml`, `README.md`) |
| 10. Implemented core functionality | Streaming 8 KB buffered SHA-256 hashing (`HashCalculator`); recursive regular-file baseline persistence (`data/baseline.json`); drift classification (`UNCHANGED`, `MODIFIED`, `NEW`, `DELETED`); real-time top-level directory `WatchService` (`watch` mode); severity-classified CLI alerts (`INFO`, `WARNING`, `CRITICAL`, `ERROR`); append-only pipe-delimited `logs/nexis.log`; filterable JSON event reports (`data/events.json`); fat JAR and Windows installer packaging. | SOURCE-VERIFIED (`README.md`) |
| 11. Security and privacy considerations | Uses SHA-256 (avoiding MD5/SHA-1) with 8 KB streaming; `FileScanner` uses `LinkOption.NOFOLLOW_LINKS` during scans; validates 64-char hex hashes and target directory readability; fail-safe logging to `stderr`. Trust boundary: `baseline.json`, `events.json`, and `nexis.log` are unsigned/unencrypted, so local attackers with write access could tamper with them. | SOURCE-VERIFIED (`README.md`) |
| 12. Testing and validation evidence | Manifest declares `junit-jupiter` 5.13.4 (`pom.xml`, `src/test/java/com/nexis/`). `README.md` and `personal-details.md` document 186 `@Test` methods across 20 test classes using `@TempDir`; no `.github/workflows/` CI is configured. No tests were executed during this task. | SOURCE-VERIFIED (documented test count in `README.md`; not newly executed) |
| 13. Known limitations | Unsigned/unencrypted JSON baselines and event stores; non-atomic `Files.writeString` writes; `watch` mode monitors top-level directory only (not subdirectories); silent `WatchService` `OVERFLOW` skip; symlink check inconsistency in `WatchCommand.tryHash`/`HashCalculator`; mutable audit log without hash chaining; no POSIX permission/ACL/ownership monitoring; no remote alerting or built-in scheduler; requires JDK 26+. | SOURCE-VERIFIED (`README.md`) |
| 14. Original logo availability | Staged at `projects/Nexis/Screenshots/Nexis.png` (`1250x1343` PNG); referenced in repo root as `Nexis.png`. | SOURCE-VERIFIED (staged & repo `README.md`) |
| 15. Actual application screenshot inventory | **8 staged CLI screenshots** in `projects/Nexis/Screenshots/` (plus `1` logo, `9` PNGs total). Inspected captures expose local Windows user paths and require sanitization. | SOURCE-VERIFIED (staged image inspection) |
| 16. Repository URL | `https://github.com/Tanmay-Bhatnagar22/Nexis` | OWNER-CONFIRMED / SOURCE-VERIFIED |
| 17. Live demonstration URL | Not applicable (local host-level Java CLI utility). | SOURCE-VERIFIED (`README.md`) |
| 18. Download or release URL | `https://github.com/Tanmay-Bhatnagar22/Nexis/releases/tag/v1.0.0` | SOURCE-VERIFIED (`/releases/latest` redirect) |
| 19. License information | MIT License (`LICENSE`). | SOURCE-VERIFIED (`LICENSE`, `README.md`) |
| 20. Source references and verification status | `README.md`, `pom.xml`, `LICENSE` on `main` (`eb465fbca87eed44dd1f383e836fe54f684e0588`). | SOURCE-VERIFIED (committed `main`); asset privacy review PENDING |

---

### 7.3 Project 3: Aesora (`aesora`)

Editorial constraint: Do not assert that Aesora is cryptographically secure, production-ready, or independently audited unless supported by verifiable evidence.

| Field | Value / Requirement | Verification Status |
|---|---|---|
| 1. Display name | Aesora | OWNER-CONFIRMED / SOURCE-VERIFIED (`README.md`) |
| 2. Stable content identifier | `aesora` | OWNER-CONFIRMED |
| 3. Short project summary | Interactive C++17 CLI file encryption and decryption utility backed by OpenSSL `libcrypto` (`EVP`), using PBKDF2-HMAC-SHA256 (`310,000` iterations) and AES-256-GCM authenticated encryption. | OWNER-CONFIRMED / SOURCE-VERIFIED (`README.md`, `CMakeLists.txt`) |
| 4. Problem statement | Local files containing sensitive data require confidentiality and integrity protection at rest on untrusted media or during transfer, without exposing passwords in shell history or process arguments. | SOURCE-VERIFIED (`README.md`) |
| 5. Purpose and motivation | Portfolio project in applied cryptography and secure software engineering demonstrating password-based key derivation, authenticated file encryption, echo-suppressed password input, and transparent threat/limitation analysis in C++17. | SOURCE-VERIFIED (`README.md`) |
| 6. Owner contribution and role | Developer and copyright holder (`personal-details.md`, `LICENSE`): implemented C++17/OpenSSL AES-256-GCM and PBKDF2-HMAC-SHA256 encryption/decryption utility, binary format, automated tests, Windows installer, and cryptographic/threat documentation. | OWNER-CONFIRMED (`personal-details.md`) / SOURCE-VERIFIED (`LICENSE`) |
| 7. Project development status | Released `v1.0.0` (release tag `Aesora-v1-0-0`); CLI flags, atomic writes, streaming I/O, and versioned headers are planned but not yet implemented. | SOURCE-VERIFIED (`README.md`, `/releases/latest`) |
| 8. Technical architecture | Modular C++17 CLI application: interactive menu & echo-disabled password prompt (`src/main.cpp`), encryption/decryption orchestrators (`src/encrypt.cpp`, `src/decrypt.cpp`), OpenSSL `EVP` crypto wrappers (`src/crypto_utils.cpp`), and binary file I/O (`src/file_utils.cpp`) producing a 52-byte-overhead `.aesora` binary format (`8B magic + 16B salt + 12B IV + N ciphertext + 16B GCM tag`). | SOURCE-VERIFIED (`README.md`, `CMakeLists.txt`) |
| 9. Verified technology stack | C++17, OpenSSL `libcrypto` (`OpenSSL::Crypto`: `EVP_aes_256_gcm`, `PKCS5_PBKDF2_HMAC`, `EVP_sha256`, `RAND_bytes`), CMake 3.12+, CTest, ANSI escape codes + Win32 Console API / Unix `termios`, Inno Setup (`installer/installer.iss`). | SOURCE-VERIFIED (`CMakeLists.txt`, `README.md`) |
| 10. Implemented core functionality | AES-256-GCM encryption/decryption with 128-bit GCM tag verification; PBKDF2-HMAC-SHA256 (`310,000` iterations) with `RAND_bytes` 16-byte salt and 12-byte IV; echo-disabled password input; unified authentication failure message; binary-safe file I/O with overwrite prompt; interactive `[E]`/`[D]` menu. | SOURCE-VERIFIED (`README.md`) |
| 11. Security and privacy considerations | Has **not** undergone an independent cryptographic or security audit. Uses OpenSSL `EVP` primitives and volatile buffer clearing (`clear_sensitive_data`), but cleanup is not RAII-guarded across exception paths and `std::string` password copies use a non-volatile loop; non-atomic `std::ios::trunc` writes; Unix permissions (`0644` default) set post-write; filenames, sizes, and timestamps are not hidden. | SOURCE-VERIFIED (`README.md`) |
| 12. Testing and validation evidence | Custom C++ test executable (`tests/test_aesora.cpp`) registered with CTest (`AesoraTests`). `README.md` documents 8 test functions (13 assertions) covering round-trips, wrong password rejection, empty/10 MB files, 1-byte corruption, and KDF sensitivity; gaps include no NIST/RFC KATs, no fuzzing, no ASan/UBSan CI, and no malformed-header/truncated-file tests. (Tests were not executed during this task.) | SOURCE-VERIFIED (documented in `README.md`, `CMakeLists.txt`) |
| 13. Known limitations | Full-file in-memory buffering (2x–3x file size peak RAM); native-endian `uint64_t` magic header (not portable across endianness); unversioned header with fixed `310,000` iterations and no AAD; console size-statistics bug reporting `0 bytes` plaintext size because `clear_sensitive_data(plaintext)` runs before printing; no non-interactive CLI flags; `CMakeLists.txt` references `Resources/icon.rc` while repo stores `assets/icon.rc`. | SOURCE-VERIFIED (`README.md`, `CMakeLists.txt`) |
| 14. Original logo availability | Staged at `projects/Aesora/Aesora.png` (`512x512` PNG); repo also references `assets/icon.rc` / `assests/Aesora.ico`. | SOURCE-VERIFIED (staged image inspection) |
| 15. Actual application screenshot inventory | **5 staged CLI screenshots** in `projects/Aesora/` (`Main menu.png`, `Encryption.png`, `Decryption.png`, `Incorrect.png`, `Overwrite.png`). `Main menu.png` is clean; the other 4 expose local Windows user paths and require sanitization. | SOURCE-VERIFIED (staged image inspection) |
| 16. Repository URL | `https://github.com/Tanmay-Bhatnagar22/Aesora` | OWNER-CONFIRMED / SOURCE-VERIFIED |
| 17. Live demonstration URL | Not applicable (local C++17 CLI utility). | SOURCE-VERIFIED (`README.md`) |
| 18. Download or release URL | `https://github.com/Tanmay-Bhatnagar22/Aesora/releases/tag/Aesora-v1-0-0` (repo also contains `installer/installer_output/Aesora-1.0.0-Setup.exe`). | SOURCE-VERIFIED (`/releases/latest` redirect, `README.md`) |
| 19. License information | MIT License (`Copyright (c) 2026 Tanmay Bhatnagar`). | SOURCE-VERIFIED (`LICENSE`) |
| 20. Source references and verification status | `README.md`, `CMakeLists.txt`, `LICENSE` on `main` (`85a3de4a53fa1a8131d1383dec3871470e9d476e`). | SOURCE-VERIFIED (committed `main`); staged screenshots require sanitization during implementation |

---

### 7.4 Project 4: Explainable Autism Detection (`explainable-autism-detection`)

Editorial and accuracy constraints (`PRD.md` `FR-006`):
- Must be represented accurately as a **research prototype**.
- Must explicitly disclose **mock inference** where applicable.
- Must **not** claim clinical validation or imply medical diagnostic effectiveness.
- Must **not** describe simulated predictions as verified model results.
- Must clearly distinguish implemented engineering capabilities from proposed research capabilities.
- Public live demonstration link (`https://explainable-autism-detection.onrender.com`) must be verified as live and functional before publication.

| Field | Value / Requirement | Verification Status |
|---|---|---|
| 1. Display name | Explainable Autism Detection | OWNER-CONFIRMED / SOURCE-VERIFIED (`README.md`) |
| 2. Stable content identifier | `explainable-autism-detection` | OWNER-CONFIRMED |
| 3. Short project summary | Academic research web application prototype (React 19 + FastAPI) demonstrating an explainable multimodal workflow (facial emotion and behavioural movement branches) using simulated inference outputs. | OWNER-CONFIRMED / SOURCE-VERIFIED (`README.md`, `render.yaml`, Batch 5.3) |
| 4. Problem statement | Demonstrate an explainable, privacy-conscious web interface for multimodal autism screening research workflows without exposing sensitive user media or fabricating clinical/explainability claims prior to validated model integration. | SOURCE-VERIFIED (`README.md`) |
| 5. Purpose and motivation | Serve as an interactive research and engineering demonstration separating UI/API engineering, upload validation, and security boundaries from future trained model integration. | SOURCE-VERIFIED (`README.md`) |
| 6. Owner contribution and role | Developer (`personal-details.md`): built and deployed React/FastAPI/Docker research web application, mock inference demo endpoints, media validation, automated tests, container hardening, and Render deployment (`LICENSE` attributes `Explainable-Autism-Detection Contributors`). | OWNER-CONFIRMED (`personal-details.md`) / SOURCE-VERIFIED (`LICENSE`) |
| 7. Project development status | `v0.1.0` MVP research prototype deployed on Render (`deployment/render` branch) in `MODEL_MODE=mock` only. | SOURCE-VERIFIED (`README.md`, `render.yaml`, live `/api/models/status`) |
| 8. Technical architecture | Single-service React 19 + Vite 6 SPA served by FastAPI (`backend/main.py`) inside a 3-stage digest-pinned Docker container (`Dockerfile`, `render.yaml`). In `APP_ENV=hosted`, `HostedUploadPolicyMiddleware` blocks `/api/predict/*` (`403 UPLOADS_DISABLED`), while bodyless `POST /api/demo/facial` and `POST /api/demo/behavioral` (rate-limited via `BoundedDemoRateLimitMiddleware`) return fixed JSON fixtures; in `APP_ENV=development`, `/api/predict/*` validates uploads via Pillow/OpenCV before returning mock fixtures. | SOURCE-VERIFIED (`README.md`, `render.yaml`) |
| 9. Verified technology stack | Frontend: React 19, Vite 6, Tailwind CSS v4, React Router 7, Recharts 2, Lucide React. Backend: Python 3.13, FastAPI 0.165, Pydantic v2, `pydantic-settings`, Uvicorn 0.54, `python-multipart`, Pillow 13, `opencv-python-headless`, NumPy 2. Testing: `pytest` 9, `httpx`, `node --test`. Infra: 3-stage Docker, Render Blueprint (`render.yaml`). | SOURCE-VERIFIED (`backend/requirements.txt`, `frontend/package.json`, `README.md`) |
| 10. Implemented core functionality | Independent facial and behavioural mock demo workflows; Recharts probability, ablation, and 16-frame illustrative attention visualizations; capability-driven fail-closed frontend (`GET /api/models/status`); pre-multipart hosted upload blocking (`403 UPLOADS_DISABLED`); local-only bounded media validation (5 MiB/16 MP image, 25 MiB/30 s MP4); saved reference-notebook metrics (`GET /api/metrics`); explicit Demo Mode and non-clinical disclaimers. | SOURCE-VERIFIED (`README.md`, live `/api/models/status`) |
| 11. Security and privacy considerations | `MODEL_MODE=mock` fails closed on `live`; hosted `/api/predict/*` blocked pre-multipart; local uploads use `finally` temp-file cleanup; bodyless `/api/demo/*` capped at 1024 B; in-memory LRU rate limiter (`30/60s`, keyed on socket peer IP without `X-Forwarded-For`); explicit CORS; CSP (`script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`) and security headers; non-root `appuser` container with `pip`/`setuptools` stripped. Deferred builder-stage Docker Scout findings (`esbuild`, `pip`) and pending SBOM/supply-chain attestations are documented. | SOURCE-VERIFIED (`README.md`) |
| 12. Testing and validation evidence | `README.md` documents `126 passed` backend `pytest` tests and `7 passed` frontend `node --test` contract tests (`v0.1.0`, Nov 29, 2026), `npm run build`, `pip check`, and local container verification (`50.91 MiB` RAM). (Tests were not executed during this documentation task.) | SOURCE-VERIFIED (documented in `README.md`) |
| 13. Known limitations | **Mock-only inference** (`MODEL_MODE=mock`; no trained models); **no clinical validation** or medical diagnostic capability; **Grad-CAM unavailable** (`gradcam_available: false`); **illustrative temporal attention** only; **no multimodal fusion**; Render Free tier cold-start spin-down; shared reverse-proxy IP rate-limit caveat; deferred builder-stage CVEs and pending SBOM/license audit; no sustained load benchmark. | SOURCE-VERIFIED (`README.md`, live `/api/models/status`) |
| 14. Original logo availability | No project logo exists (not required); `frontend/src/assets/synthetic-facial-sample.svg` is a synthetic demo asset. | SOURCE-VERIFIED (`README.md`) |
| 15. Actual application screenshot inventory | **5 staged web UI screenshots** in `projects/Explainable-Autism-Detection/` (`homepage.png`, `facial analysis.png`, `behaviourial analysis.png`, `research.png`, `about.png`). All 5 are clean, high-resolution (`3840px` wide) captures displaying explicit Demo Mode and non-clinical disclaimers. | SOURCE-VERIFIED (staged image inspection) |
| 16. Repository URL | `https://github.com/Tanmay-Bhatnagar22/Explainable-Autism-Detection` | OWNER-CONFIRMED / SOURCE-VERIFIED |
| 17. Live demonstration URL | `https://explainable-autism-detection.onrender.com` — `GET /api/models/status` returned HTTP `200` (`mode: "mock"`, `uploads_allowed: false`); verifies endpoint availability and mock-mode configuration only, pending full browser workflow check. | SOURCE-VERIFIED (endpoint HTTP `200`; full browser workflow PENDING) |
| 18. Download or release URL | No GitHub Release tags (`/releases` has no tagged releases). | SOURCE-VERIFIED (`/releases/latest` redirect) |
| 19. License information | Apache License 2.0 (`SPDX-License-Identifier: Apache-2.0`, `Copyright 2026 Explainable-Autism-Detection Contributors`), with explicit non-clinical disclaimer. | SOURCE-VERIFIED (`LICENSE`, `README.md`) |
| 20. Source references and verification status | `README.md` (`main` SHA `48fc5d8f370b4b56016911645ecc84277d876b2e`), `render.yaml`, `LICENSE`, `backend/requirements.txt`, `frontend/package.json` (`deployment/render` SHA `7c83f314bfaebf810a65aac0022ca7a74a411590`), and live `/api/models/status`. | SOURCE-VERIFIED (committed `main` & `deployment/render` + live HTTP); 5 staged UI screenshots privacy-cleared |

---

## 8. Technical Skills Inventory

Rules:
- Distinguish project technology stacks from the owner's personally demonstrated skills (supported by `personal-details.md`, `Tanmay_Bhatnagar_Resume.pdf`, and project contributions).
- Do not treat every package in a dependency manifest as a demonstrated personal skill.
- Do not display numerical percentages, skill bars, or unsupported proficiency levels.

| Category | Demonstrated Personal Skill | Supporting Evidence | Verification Status |
|---|---|---|---|
| Programming Languages | Python, C++, Java, SQL, TypeScript | TraceLens, Aesora, Nexis, Explainable Autism Detection, Portfolio | OWNER-CONFIRMED / SOURCE-VERIFIED |
| Cybersecurity & Forensics | Digital Forensics & Metadata Analysis | TraceLens (`personal-details.md`, resume), B.Tech CSE specialization | OWNER-CONFIRMED / SOURCE-VERIFIED |
| Cybersecurity & Forensics | File Integrity Monitoring | Nexis (`personal-details.md`, resume, `README.md`) | OWNER-CONFIRMED / SOURCE-VERIFIED |
| Cybersecurity & Forensics | Applied Cryptography | Aesora (`personal-details.md`, resume, `README.md`) | OWNER-CONFIRMED / SOURCE-VERIFIED |
| Cybersecurity & Forensics | Threat Modeling (STRIDE) | TraceLens, Nexis, Aesora, Portfolio (`SECURITY.md`) | OWNER-CONFIRMED / SOURCE-VERIFIED |
| Cybersecurity & Forensics | Vulnerability Assessment & Penetration Testing (VAPT) | Consolidated owner-approved umbrella term | OWNER-CONFIRMED |
| Cybersecurity & Forensics | Offensive Security | Consolidated owner-approved umbrella term | OWNER-CONFIRMED |
| Cybersecurity & Forensics | Network Security | Consolidated owner-approved umbrella term | OWNER-CONFIRMED |
| Cybersecurity & Forensics | Application & Software Security | Consolidated owner-approved umbrella term | OWNER-CONFIRMED |
| Libraries & Frameworks | Tkinter, Pillow, OpenSSL, Pandas & NumPy, OpenCV, FastAPI, React, Astro & Tailwind CSS | TraceLens, Aesora, Explainable Autism Detection, Portfolio (`PyExifTool` omitted; TraceLens uses `piexif`) | OWNER-CONFIRMED / SOURCE-VERIFIED |
| Tools & Packaging | Git & GitHub, Docker, Linux, CMake, Maven | TraceLens, Nexis, Aesora, Explainable Autism Detection, Portfolio | OWNER-CONFIRMED / SOURCE-VERIFIED |
| Testing & QA | `pytest`, JUnit, CTest, Vitest, Playwright | TraceLens, Nexis, Aesora, Explainable Autism Detection, Portfolio | OWNER-CONFIRMED / SOURCE-VERIFIED |

---

## 9. Professional Experience

Professional Experience is a **mandatory** section under `PRD.md` (`FR-001`). Per owner decision, the ServiceNow Virtual Internship Program is included under both Professional Experience and Certifications & Credentials, and must be clearly identified as a virtual internship/training program rather than conventional employment.

| Organization | Role | Type | Dates | Responsibilities & Contributions | Supporting Source | Verification Status |
|---|---|---|---|---|---|---|
| ServiceNow (via ServiceNow University / AICTE / SmartBridge) | ServiceNow Virtual Intern | Virtual Internship / Training Program (non-employment) | May 2026 (Certificate issued May 25, 2026) | Learned ServiceNow Administration, Flow Designer, and Automated Test Framework (ATF) fundamentals; worked on workflow automation and explored Agentic AI capabilities and application development. | `Tanmay_Bhatnagar_Resume.pdf` (`EXPERIENCE`), `Servicenow Certificate.pdf`, and owner decision | OWNER-CONFIRMED / SOURCE-VERIFIED |

---

## 10. Education

| Field | Value | Supporting Source | Verification Status |
|---|---|---|---|
| Institution Name | Vellore Institute of Technology, Bhopal (Madhya Pradesh) | `personal-details.md`, `Tanmay_Bhatnagar_Resume.pdf` | OWNER-CONFIRMED |
| Degree | B.Tech in Computer Science Engineering | `personal-details.md`, `Tanmay_Bhatnagar_Resume.pdf` | OWNER-CONFIRMED |
| Specialization | Cybersecurity and Digital Forensics | `personal-details.md`, `Tanmay_Bhatnagar_Resume.pdf` | OWNER-CONFIRMED |
| Start Date | September 2024 | `personal-details.md` (`Sep 2024`), resume (`Sep 2024 – 2028`) | OWNER-CONFIRMED |
| Expected Graduation / Completion Date | 2028 | `personal-details.md`, `Tanmay_Bhatnagar_Resume.pdf` | OWNER-CONFIRMED |
| Relevant Academic Achievements | None listed in `personal-details.md` or resume (omit unverified GPA/scores) | `personal-details.md`, `Tanmay_Bhatnagar_Resume.pdf` | OWNER-CONFIRMED (omitted) |

---

## 11. Certifications

Certifications is a **mandatory** section under `PRD.md` (`FR-001`). Exclusions: **Vityarthi**, **MATLAB**, and (per Batch 5.2 owner revision) **NPTEL** certifications are `EXCLUDED` from public portfolio presentation. Original certificate PDFs must **not** be published or copied into the website (`EXCLUDED` as public assets). Per owner decision (Batch 4.4.3 & Batch 5.2), the 6 individually sanitized, metadata-stripped certificate previews in `src/assets/credentials/*.png` (redacting raw credential IDs and verification QR codes) are approved for the `/credentials` visual gallery (`3×2` desktop / `2×3` tablet / `1×6` mobile) with clickable preview images and `View Certificate` native `<dialog>` viewer, while official public verification URLs are preserved for the 5 issuer-verifiable credentials.

### Verified Credential Inventory (`credentials.md` + 6 Retained Public Entries)

| # | Official Credential Title (from PDF) | Issuing Organization | Issue Date | Credential Type | Public Verification URL | Domain | Verification Status |
|---|---|---|---|---|---|---|---|
| 1 | Oracle AI Database SQL Certified Associate | Oracle Corporation | September 28, 2026 | Professional Certification | `https://catalog-education.oracle.com/pls/certview/sharebadge?id=0C43F69CAFD2D5A2946A28BD9D8E36D42D6D2108EF8B725DA1C478D0A8056F10` (HTTP `200`) | Databases / SQL | OWNER-CONFIRMED / SOURCE-VERIFIED (PDF + HTTP `200`) |
| 2 | Oracle Certified Foundations Associate — Java Certified Foundations Associate | Oracle Corporation | July 31, 2026 | Professional Certification | `https://catalog-education.oracle.com/pls/certview/sharebadge?id=2169155F29EEA031C05CD31AE2FBEB4392163CE00A3A7432F95ECC37A9D69958` (HTTP `200`) | Java Programming | OWNER-CONFIRMED / SOURCE-VERIFIED (PDF + HTTP `200`) |
| 3 | Google Cybersecurity | Google (via Coursera) | May 30, 2026 | Professional Certificate (9 courses) | `https://coursera.org/verify/professional-cert/5NGIY0CQ4HBM` (HTTP `200`) | Cybersecurity | OWNER-CONFIRMED / SOURCE-VERIFIED (PDF + HTTP `200`) |
| 4 | The Bits and Bytes of Computer Networking | Google (via Coursera) | February 7, 2026 | Course Completion Certificate | `https://coursera.org/verify/TWPFA2E7GTWM` (HTTP `200`) | Computer Networking | OWNER-CONFIRMED / SOURCE-VERIFIED (PDF + HTTP `200`) |
| 5 | Cybersecurity Fundamentals | IBM SkillsBuild | May 16, 2025 | Digital Badge / Training Credential | `https://www.credly.com/badges/1bb0f5c6-936e-4082-b000-49b9d1c8a924` (HTTP `200`) | Cybersecurity | OWNER-CONFIRMED / SOURCE-VERIFIED (PDF + HTTP `200`) |
| 6 | Virtual Internship Program | ServiceNow University (with AICTE & SmartBridge) | May 25, 2026 | Virtual Internship / Training Certificate of Completion | None provided | Enterprise Workflows / IT | OWNER-CONFIRMED / SOURCE-VERIFIED (PDF; also listed under Professional Experience) |

*Historical Note (Batch 5.2):* Three NPTEL academic course certificates (*Blockchain and its Applications*, *CYBER SECURITY AND PRIVACY*, *ENTREPRENEURSHIP*) were previously staged and sanitized in Batch 4.4.3 and removed from public portfolio content and `src/assets/credentials/` in Batch 5.2 per owner scope revision. All 9 original PDFs remain private in `../Portfolio-Assets/`.

*Note:* HTTP `200` on ShareBadge/Credly/Coursera URLs confirms endpoint reachability only, not independent cryptographic/account authentication. NPTEL PDFs contain passport-style personal photos and Roll Numbers; original PDFs remain `EXCLUDED` from publication.

---

## 12. Resume Inventory

| Field | Value / Requirement | Verification Status |
|---|---|---|
| Approved Delivery Method | Static PDF supporting both in-browser viewing and file downloading | OWNER-CONFIRMED |
| Proposed Public Filename | `Tanmay_Bhatnagar_Resume.pdf` | OWNER-CONFIRMED |
| Staged Source PDF | `../Portfolio-Assets/resume/Tanmay_Bhatnagar_Resume.pdf` (`162,482` bytes, 1 page, readable with selectable text) | SOURCE-VERIFIED (integrity & readability) |
| PDF Metadata Inspection | `Creator: LaTeX with hyperref`, `Producer: pdfTeX-1.40.29`, `CreationDate: D:20261011060900Z`, empty `Author`/`Title`/`Subject` (no local paths in PDF info dictionary) | SOURCE-VERIFIED (clean metadata) |
| PII & Sanitization Requirement | Sanitized `../Portfolio-Assets/public-resume/Tanmay_Bhatnagar_Resume.pdf` (`142,846` bytes, `1` page, SHA-256 `7e2a95f6f443b8d697630acac9d601ac1e799f9ada646a70ff7da0bac90c1f39`) passed `PyPDF2` privacy/metadata/link/action checks (`0` phone numbers, `0` Windows paths, `0` JS/embedded files, benign `/GoTo` `/OpenAction`) and was copied to `public/Tanmay_Bhatnagar_Resume.pdf`; visually reviewed and approved for public use by owner (2026-12-05). | OWNER-CONFIRMED / SANITIZED & APPROVED |
| Version and Last-Updated Date | `December 5, 2026` (confirmed by owner and matching PDF `CreationDate`/`ModDate` `D:20261205060221Z`) | OWNER-CONFIRMED |
| Accessible View & Download Links | Required from conventional navigation (`FR-001`) and terminal (`resume`) | OWNER-CONFIRMED (requirement) |

---

## 13. Contact and Professional Profiles

Contact forms, backend submission endpoints, and third-party contact platforms are `EXCLUDED`. Personal phone numbers (present on staged resume) and residential addresses must not be exposed.

| Channel | Value | Source | Verification Status |
|---|---|---|---|
| Professional Email | `tanmaybhatnagar760@gmail.com` | `personal-details.md`, `Tanmay_Bhatnagar_Resume.pdf` | OWNER-CONFIRMED |
| GitHub | `https://github.com/Tanmay-Bhatnagar22` | Owner specification, `personal-details.md` | OWNER-CONFIRMED / SOURCE-VERIFIED |
| LinkedIn | `https://www.linkedin.com/in/tanmay-bhatnagar-vit` | Owner specification | OWNER-CONFIRMED |

---

## 14. Interactive Terminal Content Mapping

The interactive terminal and conventional UI must consume the same structured content source (`PRD.md` `FR-007`, `TERM-004`).

### 14.1 Initial Terminal Output Specification

```text
$ whoami
tanmay — secure software dev · digital forensics

$ ls projects/
tracelens/  aesora/  nexis/
explainable-autism-detection/

Type 'help' to explore.

$
```

*Note:* Exact `whoami` subtitle and slug ordering must match the final verified owner summary and project inventory in `CONTENT.md`.

### 14.2 Command-to-Content Mapping

| Command | Content Source | Expected Output Structure | Navigation Target | Verification Requirements |
|---|---|---|---|---|
| `help` | Terminal command registry | List of all 19 allowlisted commands (15 mandatory + 4 approved extensions) and concise usage syntax | None | Verify all commands match `TERM-005` |
| `whoami` | Section 6.1 & 6.2 Identity & Approved Copy | Owner name, degree/specialization, and approved Hero focus line | None | Owner-confirmed |
| `ls projects/` | Section 7 Project Inventory | List of verified project slugs (`tracelens/`, `nexis/`, `aesora/`, `explainable-autism-detection/`) | None | Owner-confirmed |
| `cat projects/<project>` | Section 7 Project Record (`<slug>`) | Title, approved summary, verified stack, status, repository URL, and known limitations note | None | Owner-confirmed (`explainable-autism-detection` discloses prototype/mock inference) |
| `open <project>` | Section 7 Project Routing | Confirmation text and client-side navigation to project case study | `/projects/<slug>` | Confirm route exists and matches slug |
| `skills` | Section 8 Technical Skills | Categorized list of verified personal skills (no percentages; Astro/TS omitted until verified) | None (or `#skills`) | Owner-confirmed & source-verified |
| `experience` | Section 9 Experience | `ServiceNow Virtual Intern` (`ServiceNow` / `ServiceNow University` / `AICTE` / `SmartBridge`, May 2026), clearly labeled as a virtual internship/training program | None (or `#experience`) | Owner-confirmed |
| `education` | Section 10 Education | `B.Tech in Computer Science Engineering (Cybersecurity and Digital Forensics)`, `Vellore Institute of Technology, Bhopal`, `Sep 2024 – 2028` | None (or `#education`) | Owner-confirmed |
| `certifications` | Section 11 Certifications | Concise inventory of verified credential titles, issuers, and issue dates (no raw credential IDs, NPTEL roll numbers, or Vityarthi/MATLAB; detailed verification links on `/credentials`) | `/credentials` | Owner-confirmed (Batch 6.3.2) |
| `resume` | Section 12 Resume Inventory | Resume filename, last-updated date (from future approved PDF), and accessible view/download action | `/Tanmay_Bhatnagar_Resume.pdf` | Pending delivery & integrity check of sanitized PDF |
| `github` | Section 13 Contact Inventory | Verified GitHub URL and link action | `https://github.com/Tanmay-Bhatnagar22` | Confirmed |
| `linkedin` | Section 13 Contact Inventory | Verified LinkedIn URL and link action | `https://www.linkedin.com/in/tanmay-bhatnagar-vit` | Confirmed |
| `contact` | Section 13 Contact Inventory | `tanmaybhatnagar760@gmail.com`, GitHub, and LinkedIn links | None (or `#contact`) | Owner-confirmed |
| `history` | Client-side session state | Numbered list of commands executed in the current browser session | None | Verify XSS-safe text rendering |
| `clear` | Client-side session state | Clears terminal output buffer | None | Verify accessible feedback |

---

## 15. Asset Inventory

No original staged assets may be moved, deleted, renamed, redacted, or modified. Sanitization applies **only to copies of selected screenshots during the asset preparation and implementation phase**, preserving original staged assets unchanged. Privacy classifications: `APPROVED FOR USE`, `REQUIRES SANITIZATION`, `REQUIRES OWNER REVIEW`, `EXCLUDED`.

### 15.1 Staged Project Logos, Documents, and Reference Assets

| Project / Section | Relative Source Path (in `Portfolio-Assets`) | Filename | Format | Dimensions / Size | Visible Content / Purpose | Intended Placement | Privacy Classification | Optimization Requirements | Ownership / Licensing |
|---|---|---|---|---|---|---|---|---|---|
| TraceLens | `projects/TraceLens/Screenshots/Metadata.png` | `Metadata.png` | PNG | `256x251` (`79.4 KB`) | Magnifying glass over network graph logo (repo: `assets/Metadata.png`) | Selected Projects card & TraceLens header (`src/assets/logos/tracelens.png`) | APPROVED FOR USE (Owner-approved 2026-12-05) | Serve as optimized WebP/PNG with explicit width/height | Owner (`Tanmay Bhatnagar`, MIT) |
| Nexis | `projects/Nexis/Screenshots/Nexis.png` | `Nexis.png` | PNG | `1250x1343` (`1952.2 KB`) | Stylized "N" shield/icon logo (repo: `Nexis.png`) | Selected Projects card & Nexis header (`src/assets/logos/nexis.png`) | APPROVED FOR USE (Owner-approved 2026-12-05) | Resize (`256x275`) & convert to WebP/PNG | Owner (`Tanmay Bhatnagar`, MIT) |
| Aesora | `projects/Aesora/Aesora.png` | `Aesora.png` | PNG | `512x512` (`17.7 KB`) | Gradient stylized "A" application icon | Selected Projects card & Aesora header (`src/assets/logos/aesora.png`) | APPROVED FOR USE (Owner-approved 2026-12-05) | Convert to WebP/PNG | Owner (`Tanmay Bhatnagar`, MIT) |
| Explainable Autism Detection | Repo: `frontend/src/assets/synthetic-facial-sample.svg` | `synthetic-facial-sample.svg` | SVG | `224x224` | Synthetic geometric face asset (not a project logo; no logo required) | Not used as logo | APPROVED FOR USE (synthetic) | None | Apache-2.0 (`EAD Contributors`) |
| Resume | `resume/Tanmay_Bhatnagar_Resume.pdf` | `Tanmay_Bhatnagar_Resume.pdf` | PDF | 1 page (`158.7 KB`) | Owner resume; **contains personal phone number on page 1** | Public resume view & download | REQUIRES SANITIZATION | Redact phone number; keep selectable text | Owner |
| Certifications (9 PDFs) | `certifications/*.pdf` | 9 PDFs | PDF | `68.8 KB – 3.1 MB` | Original certificates (NPTEL PDFs include photo & Roll No) | Internal verification only | EXCLUDED (do not publish PDFs) | Not applicable | Issuers / Owner |
| Global SEO / Social | To be designed in `DESIGN.md` | Pending | PNG/WebP | `1200x630` | Open Graph preview image (if required) | Social/link unfurl metadata | PENDING | 1200x630 PNG/WebP, Midnight Terminal palette | Owner |

### 15.2 Staged Application Screenshot Inventory (`41` Staged Images Total: `38` Screenshots + `3` Logos)

#### TraceLens (`20` Staged Screenshots: `9` GUI + `11` CLI)

| Relative Source Path (in `Portfolio-Assets`) | Filename | Format | Dimensions | Visible Functionality (Verified by Inspection) | Recommended Placement | Duplicate? | Privacy Classification | Optimization Requirements |
|---|---|---|---|---|---|---|---|---|
| `projects/TraceLens/Screenshots/gui_risk_analyzer_tab.png` | `gui_risk_analyzer_tab.png` | PNG | `1348x822` | Privacy Risk Gauge (`53%` MEDIUM), Forensic Timeline, triggered risk bullets; no local paths | **Featured GUI Preview (order 2, after `home-screen.png`)** | No | APPROVED FOR USE | WebP/AVIF, explicit width/height, `alt` text |
| `projects/TraceLens/Screenshots/gui_extractor_tab.png` | `gui_extractor_tab.png` | PNG | `1345x821` | Parsed PDF metadata (`Author: Tanmay`, dates, pages, size); no local paths | **Recommended case study** (Extraction) | No | APPROVED FOR USE | WebP/AVIF, explicit width/height, `alt` text |
| `projects/TraceLens/Screenshots/gui_editor_tab.png` | `gui_editor_tab.png` | PNG | `1349x828` | Editable metadata fields and Save/Add/Report controls; no local paths | **Recommended case study** (Editing) | No | APPROVED FOR USE | WebP/AVIF, explicit width/height, `alt` text |
| `projects/TraceLens/Screenshots/gui_analytics_dashboard_chart.png` | `gui_analytics_dashboard_chart.png` | PNG | `1539x915` | Matplotlib format distribution, storage volume, temporal trends, risk charts | **Recommended case study** (Analytics) | Complements KPI view | APPROVED FOR USE | WebP/AVIF, explicit width/height, `alt` text |
| `projects/TraceLens/Screenshots/home-screen.png` *(documented earlier as `image.png`)* | `home-screen.png` | PNG | `1345x820` | Main Tkinter workspace with Getting Started panel | **Primary showcase preview & opening gallery image (`Application Overview`)** | No | APPROVED FOR USE (metadata stripped) | WebP/AVIF, explicit width/height, `alt` text |
| `projects/TraceLens/Screenshots/gui_history_tab.png` | `gui_history_tab.png` | PNG | `1348x817` | SQLite history table; **exposes local Windows Temp and Google Drive paths** | Omit or sanitize | No | REQUIRES SANITIZATION | Redact/crop path column or retake |
| `projects/TraceLens/Screenshots/gui_analytics_dashboard_kpi.png`, `gui_batch_processing.png`, `gui_preview_reports_tab.png` | 3 GUI PNGs | PNG | `1539x913`, `1158x872`, `1919x1079` | KPI cards, batch folder dialog, PDF report preview (not visually inspected in full) | Optional secondary | Complements above | REQUIRES OWNER REVIEW | Inspect for local paths before use |
| `projects/TraceLens/Screenshots/cli_help_overview.png` | `cli_help_overview.png` | PNG | `1264x753` | Rich CLI command table; **exposes local Windows path in PowerShell prompt** | **Recommended CLI** (after crop) | No | REQUIRES SANITIZATION | Crop top prompt line; WebP/AVIF |
| `projects/TraceLens/Screenshots/cli_analyze.png` | `cli_analyze.png` | PNG | `1253x746` | Rich `tracelens analyze` output; **exposes local Windows path in prompt** | **Recommended CLI** (after crop) | No | REQUIRES SANITIZATION | Crop top prompt line; WebP/AVIF |
| `projects/TraceLens/Screenshots/cli_sanitize.png` | `cli_sanitize.png` | PNG | `1255x365` | `tracelens sanitize` summary with backup; **exposes local Windows path in prompt** | **Recommended CLI** (after crop) | No | REQUIRES SANITIZATION | Crop top prompt line; WebP/AVIF |
| `projects/TraceLens/Screenshots/cli_analytics.png`, `cli_batch.png`, `cli_config_logs.png`, `cli_edit.png`, `cli_extract.png`, `cli_quick_start.png`, `cli_report.png`, `cli_search_history.png` | 8 CLI PNGs | PNG | `1246x376` – `1262x810` | Additional CLI command captures (likely include local PowerShell prompt) | Omit redundant captures | Overlaps GUI & primary CLI | REQUIRES OWNER REVIEW | Omit or crop prompt if used |

#### Nexis (`8` Staged Screenshots)

| Relative Source Path (in `Portfolio-Assets`) | Filename | Format | Dimensions | Visible Functionality (Verified by Inspection) | Recommended Placement | Duplicate? | Privacy Classification | Optimization Requirements |
|---|---|---|---|---|---|---|---|---|
| `projects/Nexis/Screenshots/Integrity Violations.png` | `Integrity Violations.png` | PNG | `1909x1031` | `nexis scan` detecting `MODIFIED` (`CRITICAL`), `NEW`, `DELETED` with SHA-256; **exposes local Windows user paths** | **Primary Nexis screenshot** (after sanitization) | No | REQUIRES SANITIZATION | Crop/redact local user paths |
| `projects/Nexis/Screenshots/Watch Mode.png` | `Watch Mode.png` | PNG | `1919x677` | Live `nexis watch` raising `INTEGRITY_VIOLATION`; **exposes local Windows user paths** | **Recommended case study** (Real-time watch) | No | REQUIRES SANITIZATION | Crop/redact local user paths |
| `projects/Nexis/Screenshots/Security Report.png` | `Security Report.png` | PNG | `1919x736` | `nexis report` severity & event breakdown; **exposes local Windows user paths** | **Recommended case study** (Reporting) | No | REQUIRES SANITIZATION | Crop/redact local user paths |
| `projects/Nexis/Screenshots/Baseline Creation.png` | `Baseline Creation.png` | PNG | `1033x346` | `nexis baseline` creating `baseline.json`; **exposes local Windows user paths** | **Recommended case study** (Baseline) | No | REQUIRES SANITIZATION | Crop/redact local user paths |
| `projects/Nexis/Screenshots/Log File.png` | `Log File.png` | PNG | `1895x262` | Pipe-delimited `nexis.log` contents; **exposes local Windows user paths** | Optional (covered by Report/Watch) | Partial overlap | REQUIRES SANITIZATION | Crop/redact local user paths |
| `projects/Nexis/Screenshots/CLI Startup Screen.png`, `Help Screen.png`, `Scan.png` | 3 CLI PNGs | PNG | `872x451`, `888x659`, `1089x673` | Startup banner, `--help`, clean scan (not visually inspected; omit redundant captures) | Omit redundant captures | Overlaps above | REQUIRES OWNER REVIEW | Omit or inspect & sanitize |

#### Aesora (`5` Staged Screenshots)

| Relative Source Path (in `Portfolio-Assets`) | Filename | Format | Dimensions | Visible Functionality (Verified by Inspection) | Recommended Placement | Duplicate? | Privacy Classification | Optimization Requirements |
|---|---|---|---|---|---|---|---|---|
| `projects/Aesora/Main menu.png` | `Main menu.png` | PNG | `1187x610` | Aesora interactive CLI banner, security features list, `[E/D]` prompt; clean | **Recommended case study** (CLI overview) | No | APPROVED FOR USE | WebP/AVIF, explicit width/height, `alt` text |
| `projects/Aesora/Encryption.png` | `Encryption.png` | PNG | `1535x862` | AES-256-GCM encryption workflow; **exposes local Windows user path** (also shows `Original size: 0 bytes` known bug) | **Recommended case study** (after sanitization) | No | REQUIRES SANITIZATION | Redact/retake with relative path; WebP/AVIF |
| `projects/Aesora/Decryption.png` | `Decryption.png` | PNG | `1535x862` | Decryption with overwrite prompt & GCM tag verification; **exposes local Windows user path** | **Recommended case study** (after sanitization) | Covers overwrite too | REQUIRES SANITIZATION | Redact/retake with relative path; WebP/AVIF |
| `projects/Aesora/Incorrect.png` | `Incorrect.png` | PNG | `1532x862` | Unified GCM authentication tag failure message; **exposes local Windows user path** | **Recommended case study** (after sanitization) | No | REQUIRES SANITIZATION | Redact/retake with relative path; WebP/AVIF |
| `projects/Aesora/Overwrite.png` | `Overwrite.png` | PNG | `1535x862` | Partial decryption overwrite prompt; **exposes local Windows user path** | Omit (redundant with `Decryption.png`) | Duplicate of `Decryption.png` | REQUIRES SANITIZATION | Omit |

#### Explainable Autism Detection (`5` Staged Screenshots)

| Relative Source Path (in `Portfolio-Assets`) | Filename | Format | Dimensions | Visible Functionality (Verified by Inspection) | Recommended Placement | Duplicate? | Privacy Classification | Optimization Requirements |
|---|---|---|---|---|---|---|---|---|
| `projects/Explainable-Autism-Detection/homepage.png` | `homepage.png` | PNG | `3840x2936` | Home workspace with Demo Mode banner, Facial & Behavioural branch cards, and Notebook Evaluation table | **Primary EAD showcase** | No | APPROVED FOR USE | Downscale (e.g. `1600px` wide) to WebP/AVIF |
| `projects/Explainable-Autism-Detection/facial analysis.png` | `facial analysis.png` | PNG | `3840x2376` | Facial Emotion Analysis workspace with synthetic sample, `Grad-CAM Unavailable`, and non-diagnostic notice | **Recommended case study** (Facial branch) | No | APPROVED FOR USE | Downscale to WebP/AVIF |
| `projects/Explainable-Autism-Detection/behaviourial analysis.png` | `behaviourial analysis.png` | PNG | `3840x2234` | Behavioural Analysis workspace with 16-frame synthetic pose schematic and Demo Mode notice | **Recommended case study** (Behavioural branch) | No | APPROVED FOR USE | Downscale to WebP/AVIF |
| `projects/Explainable-Autism-Detection/research.png` | `research.png` | PNG | `3840x3056` | Research & Performance page (`source: notebook_saved_outputs`, `independently_verified: false`, limitations) | **Recommended case study** (Metrics & limits) | No | APPROVED FOR USE | Downscale to WebP/AVIF |
| `projects/Explainable-Autism-Detection/about.png` | `about.png` | PNG | `3840x2722` | Project Overview, Explainable AI Approach, Tech Stack, and Medical & Privacy Disclaimer | Optional (or omit to avoid redundancy) | Partial overlap with `homepage.png` | APPROVED FOR USE | Downscale to WebP/AVIF if used |

---

## 16. Editorial Constraints

1. **Technical Editorial Voice:** Factual, human-sounding, technically precise, concise, and specific to Tanmay Bhatnagar's actual work.
2. **Prohibited Language:** No generic AI-generated marketing phrases (e.g., "Passionate about leveraging cutting-edge technologies", "Turning ideas into digital realities", "Welcome to my digital universe", "Crafting innovative solutions for tomorrow").
3. **No Emojis:** Strictly zero emojis in copy, headings, labels, or terminal output.
4. **TraceLens Framing:** Give TraceLens primary visual prominence and deeper technical detail without repeatedly calling it a "flagship project."
5. **Aesora Framing:** Describe only verified cryptographic/security engineering work; do not claim cryptographic security, production readiness, or independent audits without evidence.
6. **Explainable Autism Detection Framing:** Present strictly as a research prototype; disclose mock inference where applicable; never imply clinical validation or diagnostic effectiveness.
7. **Transparent Limitations:** Every project case study must clearly disclose known limitations without undermining legitimate engineering work.

---

## 17. Remaining Production Release Requirements and Implementation Checks

All owner content decisions (website copy, ServiceNow placement under both Experience and Certifications, exclusion of raw credential IDs/NPTEL roll numbers, and screenshot sanitization scope) are resolved.

### 17.1 Asset Preparation Checks (During Implementation; Do Not Block Architecture or Design)

1. **Selected Screenshot Sanitization:** Sanitize only copies of selected CLI/history screenshots during the asset preparation and implementation phase to remove local Windows user paths, preserving original staged assets in `../Portfolio-Assets/` unchanged.

### 17.2 Production Release Requirements (Required Before `v1.0.0` Deployment)

1. **Updated Public Resume PDF:** Owner must supply the updated `Tanmay_Bhatnagar_Resume.pdf` (personal phone number removed); verify PDF integrity/readability and record the last-updated date from the approved PDF.
2. **All Mandatory Sections Verified:** Hero, About, Selected Projects, Experience, Education, Certifications, Resume, and Contact must have zero `PENDING` or `REQUIRES SANITIZATION` items in production-bound assets.
3. **Full Browser Verification for EAD Live Demo:** Verify the complete `https://explainable-autism-detection.onrender.com` browser workflow (beyond the HTTP `200` `/api/models/status` check) if linking it as a live demonstration.
4. **Portfolio Implementation Skills (Non-Blocker):** Update Astro and TypeScript skill attribution once supported by actual Portfolio implementation evidence (omission is not a production release blocker).

---

## 18. Content Readiness Checklist

- [x] All four repositories (`TraceLens`, `Nexis`, `Aesora`, `Explainable-Autism-Detection`) inspected in read-only mode; branch and commit SHA recorded.
- [x] Authorized staging directory (`../Portfolio-Assets/`) inspected (`personal-details.md`, `credentials.md`, 9 certificate PDFs, resume PDF, `41` project PNGs: `38` screenshots + `3` logos).
- [x] Professional email, education details, and project contributions verified via `personal-details.md` and resume cross-reference.
- [x] Owner decisions finalized for Hero/About/project summary copy, ServiceNow placement (Experience & Certifications), and exclusion of raw credential IDs and NPTEL roll numbers.
- [x] Certification verification URLs checked (`5/5` external URLs returned HTTP `200`).
- [x] Explainable Autism Detection `/api/models/status` endpoint verified (`HTTP 200`, `mode: "mock"`) and 5 staged UI screenshots privacy-cleared.
- [x] Updated `Tanmay_Bhatnagar_Resume.pdf` (phone number removed) supplied, integrity-verified (`142,846` bytes, `1` page, SHA-256 `7e2a95f6f443b8d697630acac9d601ac1e799f9ada646a70ff7da0bac90c1f39`), visually reviewed by owner, and `lastUpdated` (`December 5, 2026`) recorded (2026-12-05).
- [x] Copies of selected `TraceLens`, `Nexis`, and `Aesora` screenshots sanitized during asset preparation/implementation (originals preserved unchanged); all `17` sanitized screenshots and `3` logos owner-approved for public portfolio use (2026-12-05).
- [ ] Full browser workflow verified for `https://explainable-autism-detection.onrender.com` (if linked live).
- [ ] Zero `PENDING` markers, `TODO`s, or placeholders remain in production-bound content files.

---

## 19. Definition of Done

`CONTENT.md` is complete for `v1.0.0` release readiness only when:

1. All mandatory sections (`Hero`, `About`, `Selected Projects`, `Experience`, `Education`, `Certifications`, `Resume`, `Contact`) have `OWNER-CONFIRMED` or `SOURCE-VERIFIED` status with zero unresolved production release blockers.
2. Every project in the approved inventory has verified source references, disclosed limitations, and privacy-reviewed visual assets (with selected screenshots sanitized in implementation copies).
3. Terminal command outputs (`Section 14`) match the exact verified data consumed by the conventional website UI.
4. All exclusions (`GitHub Resume Automation`, `Vityarthi`, `MATLAB`, `GitHub activity graph`, `contact form`, `testimonials`, `profile photo`, `emojis`, raw credential IDs/NPTEL roll numbers, original certificate PDFs) are enforced.
5. Updated resume PDF delivery/integrity and live demonstration browser checks are verified prior to production launch.
