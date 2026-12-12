# Security and Privacy Specification: Portfolio

## 1. Document Metadata and Status

| Field | Value |
|---|---|
| Project Name | Portfolio |
| Document Type | Security and Privacy Specification (`SECURITY.md`) |
| Release Version | 1.0.0 |
| Status | Deployed December 11, 2026 · Maintenance · Accepted with exceptions · See [TASKS.md](TASKS.md) |
| Portfolio Owner | Tanmay Bhatnagar |
| Original launch target | December 6, 2026 |
| Related Documents | `PRD.md`, `CONTENT.md`, `DESIGN.md`, `ARCHITECTURE.md`, `TASKS.md` |

### 1.1 Sources of Truth and Document Boundaries

This document establishes proportionate, measurable security and privacy requirements for version `1.0.0` of the Portfolio website. It aligns strictly with the approved product, content, design, and architecture specifications without redefining them:

- `PRD.md`: Product requirements, route inventory, terminal command allowlist, and acceptance criteria.
- `CONTENT.md`: Owner-confirmed copy, 4 verified project records, 6 approved public credentials (9 original certificate PDFs remain private), and asset privacy inventory.
- `DESIGN.md`: `Midnight Terminal` visual system, typography, and WCAG 2.2 AA interaction rules.
- `ARCHITECTURE.md`: Static-first Astro + React island architecture, shared typed content layer, and GitHub Actions + Cloudflare Pages Direct Upload pipeline.
- `SECURITY.md`: Threat model, trust boundaries, security controls, privacy requirements, and security verification.

### 1.2 Requirement Classification

Throughout this specification, items are explicitly distinguished as:

- **Approved Requirement:** Mandated by `PRD.md`, `CONTENT.md`, `DESIGN.md`, or `ARCHITECTURE.md`.
- **Recommended Security Control:** Proportionate defensive practice recommended for `v1.0.0` implementation.
- **Proposal Requiring Owner Approval:** Security or operational choice requiring explicit owner sign-off before implementation or release.
- **Pending Verification:** Control, test, or inspection that cannot be completed until implementation, build, or live deployment.

> **Specification Acceptance Scope:** Acceptance of `SECURITY.md` at the specification level establishes approved security requirements and planned controls. It does **not** constitute implementation verification or production readiness.
>
> **Owner Revision (Batch 5.2):** Public credentials reduced from `9` to `6` (`3` NPTEL entries and their `src/assets/credentials/*.png` implementation copies removed; all `9` original PDFs remain private in `../Portfolio-Assets/`). Functional UI icons use trusted static inline SVG definitions in `src/components/ui/Icons.astro` only (zero `set:html`, `foreignObject`, or external icon CDNs). `Copy Email` uses `navigator.clipboard.writeText` strictly on explicit user click with zero storage or network requests; contact forms and Formspree remain strictly excluded. All transition animations are CSS-based without CSP weakening.
>
> **Owner Revision (Batch 5.3):** Clickable project screenshot triggers and modal zoom (`ScreenshotDialog.astro`) use only build-time optimized local Astro `ImageMetadata` sources with zero unsafe HTML insertion, zero external zoom libraries, and preserved `250ms` backdrop double-click protection. Neutral informational disclosure styling preserves all factual Aesora non-audit and EAD simulated-inference/non-clinical limitations.
>
> **Owner Revision (Batch 5.5):** Interactive architecture disclosures, engineering decision records, and case study quick navigation render exclusively from static build-time TypeScript modules (`src/data/project-architecture.ts`, `src/data/engineering-decisions.ts`, `src/data/case-study-sections.ts`) with zero `set:html`/`dangerouslySetInnerHTML`, zero `eval`/dynamic functions, zero browser storage for navigation/architecture state, zero external diagram services, `assertSafeHref()` validation on decision source URLs, and `_verification` exclusion preserved.
>
> **Owner Revision (Batch 5.6):** The TraceLens-only Metadata Privacy Lab (`MetadataPrivacyLab.astro`, `src/lib/metadata-privacy-lab.ts`) operates strictly in-memory on predefined synthetic data with zero `<input type="file">`, zero drag-and-drop or `FileReader` APIs, zero external requests, zero `localStorage`/`sessionStorage`/`IndexedDB` writes, zero `innerHTML`/`eval`, and `assertSafeHref()` validation on the `Explore TraceLens` link.

---

## 2. Security Objectives and Scope

### 2.1 Security Objectives

1. **Confidentiality of Private Development Records and Staged Assets:** Ensure `../Portfolio-Assets/` (original screenshots with local paths, 9 certificate PDFs, `personal-details.md`, `credentials.md`, and the unredacted resume) and deployment credentials are never exposed in the repository, build artifacts, or public hosting.
2. **Integrity of Approved Website Content:** Enforce factual accuracy, inventory invariants (4 projects, 6 public credentials after Batch 5.2; 9 original private certificate PDFs remain excluded), and explicit exclusions (`PRD.md` `CONT-006`, `CONT-008`) through build-time validation.
3. **Integrity of Application and Production Build:** Ensure the exact `dist/` artifact verified by CI is deployed to Cloudflare Pages without untrusted code execution or unverified rebuilds.
4. **Availability of Essential Public Content:** Deliver static HTML/CSS pages over Cloudflare Pages HTTPS with graceful degradation when JavaScript is disabled.
5. **Safe Browser-Side Terminal Functionality:** Constrain the interactive React terminal to a deterministic, allowlisted, plain-text client-side command interpreter with zero execution or network privileges.
6. **Privacy-Preserving Visitor Interactions:** Collect zero unnecessary visitor data, omit third-party analytics/tracking scripts and cookies, and avoid persisting unvalidated terminal input.
7. **Secure Dependency Management:** Minimize third-party packages, enforce lockfile reproducibility (`npm ci`), and block production release on unresolved high/critical advisories (`npm audit --audit-level=high`).
8. **Secure CI/CD and Production Deployment:** Isolate deployment secrets from untrusted pull requests, pin third-party actions by commit SHA, and require explicit owner-triggered production releases.

### 2.2 In-Scope Components

- Local development workspace (`Portfolio/`).
- Private GitHub repository (initial state) and repository settings.
- External asset staging directory (`../Portfolio-Assets/`, read-only boundary).
- Astro build environment (Node.js LTS, TypeScript, Tailwind CSS, Vite).
- React interactive terminal island (`InteractiveTerminal.tsx` and `src/lib/terminal/`).
- Shared TypeScript content layer (`src/data/`).
- Browser storage (`sessionStorage` for validated terminal history).
- Public static assets (`src/assets/` optimized images, `public/fonts/` WOFF2 + `OFL.txt`, `public/Tanmay_Bhatnagar_Resume.pdf`; build-generated `dist/_headers` and `dist/robots.txt`).
- GitHub Actions verification and deployment workflows.
- Cloudflare Pages production and preview deployments.
- Approved external navigation destinations (URL validation and link attributes only).

### 2.3 Out-of-Scope Systems

- External project applications and their runtime environments (TraceLens, Nexis, Aesora).
- GitHub's internal platform infrastructure.
- LinkedIn's internal platform infrastructure.
- Credential verification providers' internal infrastructure (Oracle, Coursera, Credly).
- The internal backend/container infrastructure of the Explainable Autism Detection live demonstration (`https://explainable-autism-detection.onrender.com`).
- Any external website reached through approved outbound links.

> **Important Scope Boundary:** Verifying that approved external links are reachable and use safe URL schemes does **not** authorize vulnerability scanning, fuzzing, or penetration testing against those third-party services.

---

## 3. Security Assumptions and Architectural Limitations

### 3.1 Approved Static-First Baseline

Per `PRD.md` and `ARCHITECTURE.md`, the portfolio operates under the following architectural constraints:

- Static-first website pre-rendered to HTML, CSS, and minimal JS at build time.
- No backend application server, serverless functions, or Cloudflare Workers.
- No database or runtime CMS.
- No user authentication, accounts, or server-side sessions.
- No contact form or form-submission endpoint.
- No runtime GitHub API calls or external data fetching.
- No arbitrary terminal network requests or real OS shell execution.
- No unnecessary analytics, fingerprinting, or third-party tracking scripts.

### 3.2 Why Static Architecture Does Not Equal "Inherently Secure"

While removing a backend server, database, and authentication eliminates classic server-side attack classes, a static website is **not** inherently secure. The approved architecture still faces meaningful client-side, supply-chain, build-time, and operational risks:

- **Cross-Site Scripting (XSS):** DOM-based or reflected XSS can still occur in client-side React/JS components (such as the interactive terminal or URL handling) if untrusted input or storage values are rendered unsafely.
- **Software Supply-Chain Attacks:** Compromised npm packages, malicious `postinstall` scripts, or compromised GitHub Actions can execute arbitrary code during `npm ci`, `astro build`, or CI runs.
- **Malicious Build Scripts & CI Tampering:** Untrusted pull requests or unpinned third-party actions could attempt to exfiltrate CI secrets or tamper with build outputs.
- **Credential Compromise:** Leaking a Cloudflare API token in source code, logs, or misconfigured workflows enables unauthorized deployments or site defacement.
- **Public Asset Privacy Leaks:** Static hosting publishes whatever is placed in `dist/`. Unsanitized screenshots (exposing `C:\Users\...` paths), the unredacted resume (exposing a personal phone number), or certificate PDFs (exposing NPTEL photos/roll numbers) become permanently cacheable once deployed.
- **Unsafe Navigation:** Unvalidated `href` schemes (`javascript:`, `data:`) or missing `rel="noopener noreferrer"` attributes introduce client-side abuse risks.
- **Misconfigured Deployment Controls:** Missing or broken HTTP security headers, unintended preview indexing, or deploying an unverified build artifact undermines edge protections.
- **Browser Storage Manipulation:** `sessionStorage` is readable and writable by any script executing in the same origin; corrupted or tampered storage entries can cause runtime errors or unexpected UI state if parsed without validation.

---

## 4. Asset Classification Model

Classifying an asset as `Internal` or `Private / Restricted` does **not** automatically enforce confidentiality. Confidentiality requires actual physical, repository, and deployment boundaries (keeping `../Portfolio-Assets/` outside Git, excluding private files from `public/` and `src/`, and inspecting `dist/` before release).

| Classification | Assets Covered | Permitted Locations | Public Exposure |
|---|---|---|---|
| **Public** | Approved website copy (`CONTENT.md` Section 6.2), approved professional contact info (email, GitHub, LinkedIn), approved project descriptions and repository/release/demo URLs, 6 approved public credential titles and 5 public verification URLs, owner-approved sanitized screenshots and 3 project logos, owner-approved sanitized `Tanmay_Bhatnagar_Resume.pdf`, self-hosted `WOFF2` fonts + `OFL.txt` licenses, generated `dist/` HTML/CSS/JS/`_headers`/`robots.txt` | `src/data/`, `src/assets/`, `public/`, `dist/`, Cloudflare Pages | Allowed after verification |
| **Internal** | Planning and specification docs (`PRD.md`, `CONTENT.md`, `DESIGN.md`, `ARCHITECTURE.md`, `SECURITY.md`, `TASKS.md`), internal asset inventories, build/test configs (`astro.config.mjs`, `tsconfig.json`, `tests/`), `_verification` metadata in `src/data/types.ts`, non-public test logs | Private GitHub repository (root, `tests/`, `.github/`); never copied to `public/` or `dist/` | Prohibited in `dist/` and production |
| **Private or Restricted** | Original `../Portfolio-Assets/resume/Tanmay_Bhatnagar_Resume.pdf` (contains personal phone number), 9 original certificate PDFs (NPTEL PDFs contain passport photos & roll numbers), raw credential identifiers, NPTEL roll numbers, `personal-details.md`, `credentials.md`, unsanitized screenshots exposing local Windows/Drive paths, sensitive forensic evidence, GitHub/Cloudflare access tokens and deployment credentials | `../Portfolio-Assets/` (local, outside Git) or GitHub Actions encrypted Secrets (tokens only) | Strictly prohibited in Git repo, `dist/`, and public hosting |

---

## 5. Threat Modeling (STRIDE)

### 5.1 Applicability of Traditional Server-Side Threats

Traditional **SQL injection**, **server-side OS command injection**, **server-side template injection**, and **authentication/session-hijacking attacks** are **not directly applicable** to the deployed portfolio because there is no database, no server-side shell, no runtime template engine, and no user authentication. However, **build-time tooling** (Node.js, Astro, npm scripts, GitHub Actions) and **client-side JavaScript** (React terminal island, browser storage, URL handling) remain active attack surfaces.

### 5.2 STRIDE Analysis

Residual ratings are estimates. Evidence below covers implemented mitigations within the reviewed scope. Section 27 distinguishes verified checks from configuration still requiring confirmation.

| Category | Threat Scenario | Assets / Boundary | Existing Architectural Boundary | Mitigation and target residual risk |
|---|---|---|---|---|
| **Spoofing / Tampering** | Attacker embeds the portfolio in a malicious `<iframe>` (clickjacking / UI redressing) or spoofs site origin/links | Visitor browser <-> Cloudflare Pages | Static read-only site limits state-changing actions | Enforce `frame-ancestors 'none'` (CSP) and `X-Frame-Options: DENY`; validate `https:`/`mailto:` schemes. **Target Residual:** Low (external phishing domains remain outside owner control; see Sections 26–27). |
| **Tampering** | Malicious terminal input or prototype-pollution keys (`__proto__`, `constructor`, `toString`) alter command dispatch; or corrupted `sessionStorage` alters history | Visitor input / `sessionStorage` <-> `InteractiveTerminal.tsx` | Allowlist-only command interpreter design (`ARCHITECTURE.md` Section 11) | Use `Map` or `Object.create(null)` + `Object.hasOwn()`, strict slug allowlist, `try/catch` + schema validation on `sessionStorage`. **Target Residual:** Low (see Sections 26–27). |
| **Tampering / Elevation of Privilege** | Compromised npm dependency, malicious `postinstall` script, or tampered CI workflow modifies `dist/` or executes an unauthorized deployment | Build/CI environment <-> Production artifact / Cloudflare Pages | Locked `package-lock.json`, `npm ci`, Wrangler Direct Upload design | Pin GitHub Actions by commit SHA, run `npm audit --audit-level=high`, isolate PR CI from deploy secrets, validate repo/workflow/run/SHA/artifact identity, require owner `workflow_dispatch` on `main`. **Target Residual:** Low–Medium (zero-day supply-chain risk cannot be eliminated; see Sections 26–27). |
| **Repudiation** | Inadequate deployment attribution, missing authorization evidence, or insufficient auditability makes it unclear who authorized a live release or which commit produced it | GitHub Actions <-> Cloudflare Pages | Owner-triggered `workflow_dispatch` on `main` | Restrict `deploy.yml` to `refs/heads/main`, bind artifact selection to exact commit SHA and verified `ci.yml` run ID, retain workflow/Cloudflare audit logs separately from `dist/`. **Target Residual:** Low (see Sections 26–27). |
| **Information Disclosure** | Accidental publication of unredacted resume (phone number), unsanitized screenshots (`C:\Users\...` paths), certificate PDFs, or raw credential IDs | `../Portfolio-Assets/` <-> Repo / `dist/` | External staging directory outside Git; planned `validate.ts` exclusion guards | Mandatory sanitization on copies only, metadata stripping, manual inspection + automated `dist/` privacy scan before release. **Target Residual:** Low–Medium (depends on disciplined manual review; see Sections 26–27). |
| **Information Disclosure** | Exposure of Cloudflare API token in repo, logs, or untrusted PR workflow | GitHub Actions Secrets <-> Cloudflare | Zero secrets needed for `astro build`; secrets isolated to `deploy.yml` | Least-privilege scoped token, never expose secrets to `pull_request` triggers, mask secrets, rotate on suspicion. **Target Residual:** Low (see Sections 26–27). |
| **Information Disclosure** | Search engines index preview deployments or sensitive pre-release branches | Preview URLs <-> Public Internet | Planned preview `X-Robots-Tag: noindex, nofollow` / meta `noindex` | Treat unlisted preview URLs as potentially public; never deploy private/unredacted assets to previews. **Target Residual:** Medium if unauthenticated previews are assumed private (see Sections 26–27). |
| **Denial of Service** | Oversized terminal input, unbounded output scrollback, or massive history exhausts resources in the visitor's local browser tab | Terminal input <-> React state | Client-side only (no server availability impact) | Enforce `128`-char input cap, `200`-block output FIFO cap, `50`-command history cap, strip control chars. **Target Residual:** Low (local to visitor's own tab; see Sections 26–27). |
| **Tampering / Information Disclosure / Elevation of Privilege** | DOM-based XSS via terminal echo, route slug, or unsafe URL executes arbitrary JS in visitor's origin (altering DOM, reading `sessionStorage`, or acting within origin) | Terminal / URLs <-> Browser DOM | React text escaping; no `eval()`/`dangerouslySetInnerHTML` | Restrictive CSP (no `unsafe-eval`, avoid `unsafe-inline`), URL scheme validation, hostile-string Playwright tests. **Target Residual:** Low (see Sections 26–27). |

### 5.3 Qualitative Risk Matrix

Risk ratings distinguish **Inherent Risk** (before controls), **Security mitigations**, **Target Residual Risk** (expected after successful implementation), and **Verified Residual Risk** (confirmed only after implementation and testing evidence).

| Risk Item | Inherent Risk (Likelihood / Impact) | Security mitigations | Target Residual Risk | Verified Residual Risk |
|---|---|---|---|---|
| Accidental publication of unredacted resume or raw screenshot paths | High / High | External `../Portfolio-Assets/` boundary, owner-supplied sanitized PDF gate, `dist/` scan + manual review | Low | Artifact and owner review passed |
| DOM-based XSS in interactive terminal or URL handling | Medium / High | Plain-text React rendering, `Map`/`Object.hasOwn()`, URL scheme allowlist, restrictive CSP | Low | Local CSP and browser tests passed |
| Compromised npm package, GitHub Action, or unauthorized deployment | Low–Medium / High | `npm ci`, `npm audit --audit-level=high`, minimal dependencies, SHA-pinned Actions, PR/deploy secret isolation, strict artifact provenance | Low–Medium | CI and audit passed with moderate findings |
| Cloudflare deployment token leak | Low / High | Least-privilege token in GitHub Secrets, `workflow_dispatch` on `main` only, zero secrets in `pull_request` | Low | Workflow isolation reviewed, provider scope unverified |
| Prototype-property lookup or malformed `sessionStorage` crash | Medium / Low–Medium | `Object.hasOwn()` / `Map` registry, `try/catch` + allowlist validation on storage read | Low | Unit tests passed |
| Preview deployment treated as confidential | Medium / Medium | Explicit `noindex` header/meta + policy forbidding private assets in preview builds | Low–Medium | Local preview tested, live check inapplicable |
| Malicious external destination behavior post-click | Low / Medium | Approved destination allowlist, `https:` enforcement, `rel="noopener noreferrer"` | Low (external sites out of control) | Owner walkthrough, external behavior remains variable |

---

## 6. Trust Boundaries and Data Flow

```mermaid
flowchart LR
  subgraph TB1["Boundary 1: Local Dev & External Staging (Private)"]
    PA["1. ../Portfolio-Assets/<br/>(Raw Resume, 9 Cert PDFs, 38 Screenshots, 3 Logos)"]
    WS["2. Local Workspace<br/>(Specs, Source Code, Manual Review)"]
  end

  subgraph TB2["Boundary 2: Source Control (Private Repo)"]
    PUB_SRC["3. Reviewed Public Assets<br/>(Sanitized Copies in src/assets/ & public/)"]
    REPO["4. Private GitHub Repo<br/>(src/data/, Astro/React, Workflows)"]
  end

  subgraph TB3["Boundary 3: CI/CD & Artifact Integrity"]
    CI["5. GitHub Actions CI<br/>(npm ci, check, test, build, audit, privacy scan)"]
    ART["6. Verified dist/ Artifact<br/>(Bound to Commit SHA)"]
    DEPLOY["7. Authorized Deploy Workflow<br/>(workflow_dispatch on main + CF Token Secret)"]
  end

  subgraph TB4["Boundary 4: Public Edge & Visitor"]
    CF["8. Cloudflare Pages<br/>(Static CDN, HTTPS, _headers)"]
    BROWSER["9. Visitor Browser<br/>(Static HTML/CSS + Terminal Island + sessionStorage)"]
    EXT["10. Approved External Destinations<br/>(GitHub, LinkedIn, EAD Demo, Verify URLs, mailto:)"]
  end

  PA -->|"Manual copy & sanitize"| PUB_SRC
  WS --> REPO
  PUB_SRC --> REPO
  REPO -->|"PR / main push (No deploy secrets)"| CI
  CI -->|"Passes all gates"| ART
  ART -->|"Exact verified artifact"| DEPLOY
  DEPLOY -->|"Wrangler Direct Upload"| CF
  CF -->|"HTTPS static delivery"| BROWSER
  BROWSER -->|"Validated https: / mailto: links"| EXT
```

### 6.1 Key Trust Boundary Explanations

1. **Development-Only vs. Public Data (`TB1` -> `TB2`):** `../Portfolio-Assets/` and planning documents (`PRD.md`, `CONTENT.md`, `SECURITY.md`, etc.) must never cross into `public/` or `dist/`. Only reviewed, sanitized asset copies and verified `src/data/*.ts` records cross into the build pipeline.
2. **Build-Time vs. Browser Execution (`TB3` -> `TB4`):** `astro build` runs in Node.js at build time and compiles away TypeScript and `src/data/_verification` metadata. Only static HTML/CSS, public assets, and the serialized `TerminalPayload` subset reach the visitor browser.
3. **Public Artifact Boundary (`dist/`):** Everything inside `dist/` is publicly servable once uploaded to Cloudflare Pages. Automated and manual privacy gates must inspect `dist/` before deployment.
4. **CI Credential Boundary (`CI` vs. `DEPLOY`):** Untrusted `pull_request` workflows run verification checks without access to Cloudflare deployment secrets. Only the owner-triggered `deploy.yml` on `main` accesses the Cloudflare API token.
5. **Terminal Input Boundary (`BROWSER`):** Visitor keystrokes are untrusted input. Logical terminal restrictions (allowlist, `128`-char cap, plain-text rendering) enforce application-level safety within the browser origin; they are **not** an independent operating-system sandbox.
6. **Browser Storage Boundary (`sessionStorage`):** Data read back from `sessionStorage` crosses from mutable client storage into application state and must be parsed defensively and re-validated against the command allowlist.

---

## 7. Interactive Terminal Security

The interactive terminal (`InteractiveTerminal.tsx` and `src/lib/terminal/`) must preserve all **19 owner-approved top-level commands** (the 15 original mandatory commands from `PRD.md` `TERM-005` plus 4 approved shell-style extensions per Batch 6.2 Decision A):

1. `help`
2. `whoami`
3. `ls` (including `ls projects/`, `ls .`, `ls ~`)
4. `cat` (`cat projects/<project>`, `cat <slug>` in `~/projects`, `cat about.txt`, `cat skills.txt`, `cat contact.txt`)
5. `open` (`open <project>` and approved static targets `home`, `/`, `about`, `projects`, `skills`, `experience`, `credentials`, `certifications`, `contact`, `resume`, `github`, `linkedin`)
6. `skills`
7. `experience`
8. `education`
9. `certifications`
10. `resume`
11. `github`
12. `linkedin`
13. `contact`
14. `history`
15. `clear`
16. `about` *(approved extension)*
17. `cd` (`cd`, `cd ~`, `cd /`, `cd ..`, `cd projects`, `cd projects/`) *(approved extension)*
18. `pwd` *(approved extension)*
19. `projects` *(approved extension)*

### 7.1 Mandatory Terminal Security Controls

- **Explicit Command Allowlisting:** `registry.ts` must map only the 19 approved top-level commands using a `ReadonlyMap` (`ALLOWED_COMMAND_MAP`) or `Object.create(null)` object with `Object.hasOwn()` checks. Inherited `Object.prototype` keys (`__proto__`, `constructor`, `toString`, `valueOf`, `hasOwnProperty`) must never resolve as commands.
- **Deterministic Parsing & Case Rules:** `parser.ts` must trim leading/trailing whitespace, collapse internal whitespace, strip ASCII control characters (`[\x00-\x1F\x7F]`), and match commands and project slugs **case-sensitively in lowercase** (`ARCHITECTURE.md` Section 10.2).
- **Strict Project Identifier & Argument Validation:** `cat` and `open` must validate arguments strictly against their respective command-specific allowlists (the 4 approved slugs `tracelens`, `nexis`, `aesora`, `explainable-autism-detection`, plus `cat`'s 3 virtual `.txt` files or `open`'s approved static route/profile targets). Virtual paths (`~`, `~/projects`, `.txt` names) are static application identifiers, never OS filesystem paths.
- **Command-Specific History Validation:** `isValidPersistedCommand()` must enforce command-specific argument rules consistent with execution (e.g., rejecting cross-command combinations such as `cat resume` or `open about.txt`) so invalid inputs are never persisted or replayed from `sessionStorage`.
- **Bounded Input, Output, and History:**
  - Maximum input length: **`128` characters** (enforced both on `<input maxLength={128}>` and inside `parser.ts`; truncated inputs are rejected rather than executed or persisted).
  - Maximum output scrollback: **`200` blocks** (FIFO eviction in React state).
  - Maximum command history: **`50` commands**.
- **Bounded Autocomplete:** `autocomplete.ts` must only suggest from the static allowlist of 19 commands, 4 project slugs, virtual files/directories, and approved `open` targets, returning bounded suggestion lists without regex backtracking or dynamic evaluation.
- **Plain-Text Rendering & Safe Errors:** All echoed commands and terminal outputs must render through React's default text escaping (`{line.text}`). Unknown commands, missing arguments, and oversized/malformed inputs must return safe plain-text error messages without throwing uncaught exceptions or executing/persisting the invalid input.

### 7.2 Explicit Prohibitions

The terminal implementation must **never** use or permit:

- `eval()`, `new Function()`, or string-based `setTimeout()`/`setInterval()`.
- `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, or `document.write()`.
- Real OS shell execution or server-side command dispatch.
- Arbitrary filesystem access or `fetch()` / `XMLHttpRequest` / WebSocket network requests.
- Dynamic `import()` paths derived from user input.
- Executable HTML generated from user input.
- Arbitrary URL construction or user-controlled redirects (e.g., `open https://...`).

---

## 8. Terminal History and Browser Storage

### 8.1 Approved Storage Policy (`ARCHITECTURE.md` Section 13)

- **Scope & Key:** Session-scoped only via `sessionStorage` under key `portfolio_term_history`.
- **Capacity:** Maximum **`50`** stored commands.
- **Strict Persistence Gate:** Persist **only validated, normalized commands with approved arguments**. Unknown commands, malformed inputs, rejected slugs, and accidental pastes of secrets/passwords must **never** be persisted.
- **Fallback:** If `sessionStorage` is unavailable, disabled, or throws a `SecurityError`/`QuotaExceededError`, fall back seamlessly to in-memory React `useState`.
- **No Tracking Storage:** Cookies and persistent `localStorage` tracking are strictly prohibited.

### 8.2 Defensive Storage Handling

- Wrap `sessionStorage.getItem` / `setItem` and `JSON.parse` in `try/catch`.
- Validate that the parsed value is an `Array` of `string`s, bounded to `<= 50` items, where every item is `<= 128` characters and passes the same parser/allowlist validation as live commands.
- Discard corrupted or unexpected storage entries silently and reset to clean state.
- Never `console.log` raw visitor input and never transmit terminal input to any external service.
- **Security Clarification:** `sessionStorage` is accessible to any script executing in the same browser origin and must **never** be treated as secure secret storage.

---

## 9. Safe Rendering and XSS Prevention

1. **Output Encoding vs. Input Validation:** Input validation (length bounds, character stripping, slug allowlisting) enforces business rules and bounds, but **output encoding** (React's text-node escaping and Astro's default template escaping `{expression}`) is the primary defense against XSS. Never rely on input filtering alone.
2. **Avoid Unnecessary HTML Sanitizers:** Because the application renders zero user-supplied HTML or Markdown at runtime, do **not** add client-side HTML sanitization libraries (e.g., DOMPurify) that increase bundle size without a legitimate HTML-rendering requirement.
3. **Prohibit Unsafe HTML Insertion:** Ban `dangerouslySetInnerHTML` in React and `set:html` with any non-static/untrusted string in Astro templates.
4. **Safe Attribute & URL Binding:** Bind `href` attributes only from validated `src/data/` constants using `src/lib/links.ts` (allowing only `/...` internal paths, `https://...`, and `mailto:...`).
5. **Safe Command Echoes, Slugs, and Metadata:** Echo invalid terminal inputs strictly as React text nodes (`$ <input>`). Restrict `[slug].astro` via `getStaticPaths()` to the 4 approved slugs. Derive `<title>`, `<meta>`, and Open Graph tags strictly from static `src/data/` strings.
6. **Hostile String Verification:** Browser tests (Playwright) must verify that representative payloads (e.g., `<script>alert(1)</script>`, `<img src=x onerror=alert(1)>`, `javascript:alert(1)`) echoed in the terminal or passed in URLs remain completely inert.

---

## 10. Content Security Policy (CSP)

### 10.1 Compatibility Analysis for Astro + React

A static Astro build with a React island (`client:idle`), Tailwind CSS, self-hosted `WOFF2` fonts, and optimized local images has specific CSP considerations:

- **No Per-Request Nonces:** Static Cloudflare Pages hosting has no backend to generate per-request cryptographic nonces. Do **not** propose nonce-based CSPs that require an unapproved server.
- **Avoid Automatic `unsafe-inline`:** Do not add `'unsafe-inline'` to `script-src` or `style-src` by default merely for convenience.
- **Astro Inline Scripts/Styles:** During `astro build`, inspect whether Astro's island hydration bootstrap or small inline scripts (if any) emit inline `<script>` or `<style>` blocks. Prefer externalized `.js`/`.css` bundles (`inlineStylesheets: 'never'` or externalized scripts) or exact SHA-256 hashes generated at build time if a minimal inline bootstrap is required.

### 10.2 Initial Reference Candidate Policy (Superseded by Build-Generated Policy in Section 10.3)

> **Status:** `Historical Baseline — Implemented via Deterministic Build Hashing (Section 10.3) and Locally Browser-Verified; Production response checked December 12`

```http
Content-Security-Policy:
  default-src 'self';
  script-src 'self';
  style-src 'self';
  img-src 'self';
  font-src 'self';
  connect-src 'none';
  object-src 'none';
  base-uri 'none';
  frame-ancestors 'none';
  form-action 'none';
```

*Directive Rationale & Adjustments to Verify:*
- `default-src 'self'`: Restricts fallback resource loading to same origin.
- `script-src 'self'`: Permits only same-origin bundled scripts (React terminal island and minimal mobile-nav/dialog scripts). Avoid `'unsafe-inline'` and `'unsafe-eval'`; if Astro emits a required inline hydration helper that cannot be externalized, evaluate a build-time SHA-256 hash rather than `'unsafe-inline'`.
- `style-src 'self'`: Permits self-hosted Tailwind CSS bundles. Avoid `'unsafe-inline'` unless an Astro/browser constraint is documented and approved.
- `img-src 'self'`: Permits local optimized images (`AVIF`/`WebP`/`PNG`) from same origin; omit `data:` unless a legitimate production-build requirement is established.
- `font-src 'self'`: Permits self-hosted `WOFF2` fonts in `/fonts/`.
- `connect-src 'none'`: Enforces zero runtime `fetch`/XHR/WebSocket calls (aligned with `ARCHITECTURE.md` Section 2.2).
- `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`, `form-action 'none'`: Blocks plugins, `<base>` tag injection, clickjacking, and form submissions.

### 10.3 CSP Implementation Verification Process

The restrictive CSP is generated deterministically at build time by `src/lib/security/headers.ts` via the `astro:build:done` hook in `astro.config.mjs`, writing `dist/_headers` directly from the completed `dist/` HTML files without manually maintained hashes:
1. `astro build` emits 12 static HTML pages with zero `style=` attributes and zero inline `on*` event handlers (`8` unique inline `<script>` SHA-256 hashes from component modules and Astro island hydration; `3` unique inline `<style>` SHA-256 hashes from `astro-island` and `<noscript>` fallbacks).
2. `src/lib/security/headers.ts` computes SHA-256 + Base64 digests (`'sha256-...'`), deduplicates and sorts them deterministically, and emits `dist/_headers` without `'unsafe-inline'`, `'unsafe-eval'`, `'unsafe-hashes'`, `data:`, `blob:`, or `*`.
3. Local Playwright verification (`tests/e2e/csp-enforcement.spec.ts` via loopback `tests/e2e/helpers/csp-server.ts`) enforced the exact `dist/_headers` policy across all 12 routes, interactive terminal, dialogs/zoom, Architecture Diagram, Metadata Privacy Lab, Copy Email, no-JS fallbacks, reduced-motion, framing protection, and negative controls (`script-src`, `style-src`, `connect-src`) with `0` unexpected CSP violations.
4. *Trust Boundary Note:* Automatic hashing of `dist/**/*.html` assumes trusted build inputs and does not independently establish script trustworthiness; production returned the enforcing header.

---

## 11. HTTP Security Headers Strategy

Final `dist/_headers` syntax and behavior are verified locally via `tests/integration/security-headers.test.ts` and `tests/e2e/csp-enforcement.spec.ts`; production response evidence appears in Section 27. Non-fingerprinted `/fonts/*` assets receive `immutable` caching and require filename versioning or cache purging if replaced.

| Header | Purpose | Recommended Strategy / Value | Applicability & Compatibility | Verification Method |
|---|---|---|---|---|
| `Content-Security-Policy` | Mitigate XSS, clickjacking, and unauthorized resource loading | Provisional policy in Section 10.2 (finalized against `dist/`) | All HTML responses; test Astro/React hydration | Browser DevTools console + `curl -I` |
| `X-Content-Type-Options` | Prevent MIME-type sniffing | `nosniff` | All static responses (`/*`) | `curl -I` on HTML, JS, CSS, PDF |
| `Referrer-Policy` | Limit referrer leakage to external sites | `strict-origin-when-cross-origin` | All HTML responses (`/*`) | `curl -I` |
| `Permissions-Policy` | Disable unused powerful browser features | `camera=(), microphone=(), geolocation=()` | All HTML responses (`/*`); does **not** depend on having a custom domain | `curl -I` |
| `X-Frame-Options` | Legacy clickjacking protection alongside CSP `frame-ancestors 'none'` | `DENY` | All HTML responses (`/*`) | `curl -I` |
| `Strict-Transport-Security` | Enforce HTTPS in browsers | **Deferred / Conditional:** Only consider `max-age=31536000` after verifying actual hostname ownership, HTTPS configuration, and platform behavior; do **not** automatically enable `includeSubDomains` or `preload` | Conditional on verified custom domain ownership (do not blindly apply to shared `*.pages.dev`) | `curl -I` over live HTTPS |
| `X-Robots-Tag` | Prevent search indexing of preview deployments | `noindex, nofollow` | **Preview deployments only** (via environment-specific `_headers` or `CF_PAGES_BRANCH` meta tag) | `curl -I` on preview URL |

*Explicit Exclusions:* Do not add obsolete headers (`X-XSS-Protection`, `Public-Key-Pins`) or cross-origin isolation headers (`COOP`/`COEP`/`CORP`) without a demonstrated requirement.

---

## 12. External Navigation Security

- **Approved Destinations Only (`CONTENT.md`, `ARCHITECTURE.md` Section 17):**
  - GitHub profile (`https://github.com/Tanmay-Bhatnagar22`)
  - LinkedIn profile (`https://www.linkedin.com/in/tanmay-bhatnagar-vit`)
  - 4 project repositories (`TraceLens`, `Nexis`, `Aesora`, `Explainable-Autism-Detection`)
  - 3 GitHub release tags (`TraceLens` `v2.0.0-cli`, `Nexis` `v1.0.0`, `Aesora` `Aesora-v1-0-0`)
    - *Editorial Correction Resolved (Phase 1, Step 1.9.1):* The previous non-blocking wording discrepancy in `ARCHITECTURE.md` Section 17 (`"2 GitHub releases (TraceLens, Nexis, Aesora—3 releases total)"`) was corrected to `3 GitHub releases (TraceLens, Nexis, and Aesora)` during Step 1.9.1.
  - EAD live demo (`https://explainable-autism-detection.onrender.com`, mock workflow verified in Phase 8)
  - 5 supplied credential verification URLs (Oracle x2, Coursera x2, Credly x1)
  - Professional email (`mailto:tanmaybhatnagar760@gmail.com`)
- **Protocol & Redirect Controls:** `src/lib/links.ts` and `src/data/validate.ts` allow only `https:` for external websites and `mailto:` for the approved email, rejecting `javascript:`, `data:`, `file:`, `http:`, protocol-relative (`//`), backslash-containing root-relative paths (`/\...`, remediating `SEC-7.2-01`), whitespace, and raw/encoded C0/DEL control characters (`%00`–`%1F`, `%7F`), while validating internal paths against `https://portfolio.invalid`. Zero user-supplied redirect parameters or `open <url>` commands exist.
- **Link Attributes & Accessibility:** External links opening a new tab (`target="_blank"`) must include `rel="noopener noreferrer"` and descriptive accessible text (`(opens in new tab)`).
- **Terminal Navigation:** `open <project>` resolves only to `/projects/${validatedSlug}`. `github`, `linkedin`, and `resume` print static pre-validated links from `TerminalPayload`.
- **Link Validation Policy:** Automated link checkers must distinguish confirmed broken links (`404`/`410`) from bot protection (`403`/`429` on LinkedIn, Coursera, Oracle, Credly) or Render cold-start timeouts, verifying inconclusive links manually.

---

## 13. Private Asset Protection

### 13.1 Staged Inventory (`../Portfolio-Assets/`)

Per `CONTENT.md` Section 15, the external staging directory outside the repository contains:
- **38** application screenshots (`20` TraceLens, `8` Nexis, `5` Aesora, `5` Explainable Autism Detection).
- **3** original project logos (`Metadata.png`, `Nexis.png`, `Aesora.png`).
- **9** original certificate PDFs (`certifications/*.pdf`).
- **1** original resume (`resume/Tanmay_Bhatnagar_Resume.pdf`, containing personal phone number).
- Private supporting records (`personal-details.md`, `credentials.md`).

### 13.2 Mandatory Asset Protection Rules

1. **Preserve Originals:** Never move, modify, redact, or deploy `../Portfolio-Assets/`.
2. **Sanitize Copies Only:** Copy only selected screenshots into `src/assets/` during implementation and sanitize those copies (cropping PowerShell prompts or redacting `C:\Users\...`, Temp, and Google Drive paths in TraceLens, Nexis, and Aesora; omitting or redacting `gui_history_tab.png`).
3. **Irreversible Redaction & Metadata Stripping:** Ensure cropped or redacted regions cannot be recovered from PNG layers, undo history, or embedded EXIF/`tEXt`/`iTXt` metadata chunks.
4. **Content & Readability Review:** Inspect every copied asset for usernames, credentials, tokens, personal contact info, and forensic evidence, and verify CLI/GUI text remains readable after optimization.
5. **Strict Exclusions:** Never copy or publish the 9 original certificate PDFs, `personal-details.md`, or `credentials.md`.
6. **Owner Approval:** Require explicit owner review of sanitized public assets before production release.

---

## 14. Resume Privacy and Validation

- **Approved Public Filename:** `Tanmay_Bhatnagar_Resume.pdf` (served at `/Tanmay_Bhatnagar_Resume.pdf`).
- **Release Blocker:** Production release is **blocked** until the owner supplies a newly sanitized public PDF with the personal phone number removed. The original staged resume in `../Portfolio-Assets/` must **never** be published.
- **Preview Safety:** Preview builds prior to delivery of the sanitized PDF must not expose the original private PDF or broken resume links (`ResumeMetadata.sanitizedVerified = false` gates production release).

### 14.1 11-Point Resume Verification Checklist (Before Production Release)

1. **Visible PDF Content:** Visual review confirms personal phone number and any unapproved PII are absent.
2. **Extractable Text:** `pdftotext` / text selection confirms the phone number is genuinely removed (not merely covered by a visual white/black box).
3. **Document Metadata:** PDF Info dictionary (`Author`, `Title`, `Subject`, `Creator`, `Producer`) and XMP metadata contain no sensitive local paths or unwanted identifiers.
4. **Hidden Annotations:** Zero hidden comments, form fields, or redaction annotations remain.
5. **Embedded Files:** Zero unexpected attachments or embedded streams exist.
6. **Sensitive Local Paths:** Zero `C:\Users\...` or internal directory paths appear in text, links, or metadata.
7. **Unnecessary Personal Identifiers:** No residential address, personal ID numbers, or unapproved personal details.
8. **Readability:** Fonts, layout, and selectable text render cleanly.
9. **File Integrity:** Non-empty, valid PDF header (`%PDF-`), undamaged file size.
10. **Last-Updated Date:** Verified date from the approved PDF recorded in `src/data/profile.ts`.
11. **View & Download Behavior:** Both `View Resume (PDF)` and `Download Resume (PDF)` (`download="Tanmay_Bhatnagar_Resume.pdf"`) work in browser and via terminal `resume`.

---

## 15. Credential and Personal Information Privacy

- **6 Approved Public Credentials Only:** Preserve the exact 6 public entries retained in Batch 5.2 (including ServiceNow Virtual Internship as a non-employment training program; excluding NPTEL, Vityarthi, and MATLAB; all 9 original private certificate PDFs remain private in `../Portfolio-Assets/`).
- **Strict Exclusions:** Never publish original certificate PDFs, unapproved or unredacted certificate images, raw credential IDs, NPTEL roll numbers, NPTEL passport photos, sensitive QR/barcodes, personal phone numbers, or residential addresses. Owner-approved, individually sanitized certificate previews (`src/assets/credentials/*.png`, Batch 4.4.3) are permitted on `/credentials` and in `<dialog>` previews without implying independent issuer authentication.
- **Verification Scope Honesty:** Distinguish document inspection (9 PDFs inspected locally) and verification URL reachability (5 URLs returned HTTP `200`) from independent cryptographic/issuer authentication.
- **Contact & Tracking:** Expose only approved professional contact channels (`tanmaybhatnagar760@gmail.com`, GitHub, LinkedIn). Collect zero analytics, fingerprinting, or visitor tracking without explicit owner approval.

---

## 16. Dependency and Software Supply-Chain Security

- **Runtime & Lockfile:** Node.js `v24.22.3` (`.nvmrc`) and npm `11.19.1` with committed `package-lock.json` (`400` locked entries; `npm ci` in CI/CD).
- **Minimal Footprint:** Keep dependencies minimal (`astro@7.4.14`, `@astrojs/react@7.1.9`, `@astrojs/sitemap@3.7.7`, `react@19.3.1`, `react-dom@19.3.1`, Tailwind CSS, Vitest, Playwright). Reject redundant UI/animation/scanner packages.
- **Dependency Review:** Before adding any package, review maintenance status, license compatibility (including `OFL-1.1` for fonts and MIT/Apache-2.0 compatibility), and `install`/`postinstall` script behavior.
- **Vulnerability Auditing:** Run `npm audit --audit-level=high` in CI. Unresolved high or critical vulnerabilities block production release (`PRD.md` `SEC-007`, `AC-009`). As of `2026-12-10T16:13:04.5778253+05:30`, `npm audit --audit-level=high --json` exited `0` (`0` Critical, `0` High, `4` Moderate build-time entries rooted in `css-what@7.0.0` via `astro@7.4.14 -> svgo@4.1.0 -> css-select@6.0.0` for `GHSA-4x64-245j-54h4`, `GHSA-2xp8-p559-r942`, `GHSA-9j36-46c5-8qff`, `0` Low, `0` Info). Repeat dependency auditing before production release.
- **Operational Guardrails:**
  - `npm audit` alone does not guarantee complete supply-chain security (it only checks known advisories).
  - Never run `npm audit fix --force` automatically.
  - Never apply major dependency upgrades without running the full type-check, unit, integration, and E2E test suite.
  - Verify package provenance where practical for critical build/deploy tools (e.g., Wrangler).

---

## 17. Secret Management

- **Zero Build-Time Secrets:** Local development, testing, and `astro build` require **zero** API keys, tokens, or credentials.
- **Deployment Credentials:** Limit credentials strictly to a **least-privilege Cloudflare API token** (scoped to Cloudflare Pages write for the specific project) and Account ID stored in **GitHub Actions Secrets**.
- **Prohibitions:** Never place secrets in source files, `src/data/`, browser bundles, `dist/`, screenshots, committed `.env*` files, `SECURITY.md`, or CI logs.
- **Accidental Secret Commit Response:**
  1. **Immediately revoke and rotate** the exposed token/credential in Cloudflare/GitHub.
  2. Remove the secret from the repository (and rewrite Git history if needed, though revocation is the primary control—never rely solely on a follow-up commit).
  3. Audit Cloudflare/GitHub access logs for unauthorized usage during the exposure window.

---

## 18. Git and Repository Security

- **Initial Private Repository:** Keep the GitHub repository private during development; grant access only to the owner.
- **Local Hygiene & Pre-Commit Review:** Inspect `git status` and `git diff` before every commit. Ensure `.gitignore` excludes `node_modules/`, `dist/`, `.astro/`, `.env*`, and never stage `../Portfolio-Assets/`.
- **Workflow & Dependency Changes:** Review all changes to `package.json`, `package-lock.json`, and `.github/workflows/` carefully before merging to `main`.
- **GitHub Account Security:** Enable strong authentication (2FA / passkeys) on the GitHub and Cloudflare accounts.
- **No Paid Feature Assumptions:** Do not assume paid GitHub private-repository features (e.g., enforced branch protection rules or environment approval gates on private repos) are available on the `$0` tier.

---

## 19. CI/CD Security

Preserves the selected primary architecture (`ARCHITECTURE.md` Section 22): **GitHub Actions + Cloudflare Pages Direct Upload via Wrangler**. (No workflow files are created in this step.)

- **Workflow Separation:**
  - `ci.yml`: Runs on `pull_request` and `push` to `main` with `permissions: { contents: read }` and **zero access to deployment secrets**.
  - `deploy.yml`: Triggered explicitly by the owner via `workflow_dispatch`, restricted to `github.ref == 'refs/heads/main'`, with `concurrency` (`cancel-in-progress: false`).
- **Action & Tool Pinning:** Pin all third-party GitHub Actions (e.g., `actions/checkout`, `actions/setup-node`, `actions/upload-artifact`) to full commit SHAs, and pin Wrangler to a controlled version.
- **Artifact Integrity & Provenance:**
  - `deploy.yml` must explicitly validate:
    1. Expected source repository.
    2. Expected verification workflow (`ci.yml`).
    3. Successful verification run status.
    4. Trusted `main`-branch source revision (`github.ref == 'refs/heads/main'`).
    5. Exact target source commit SHA.
    6. Expected artifact identity.
    7. Artifact integrity.
    8. Explicit production release authorization (`workflow_dispatch` by the owner).
  - Never select artifacts merely by display name or by the latest available workflow run, and prevent deployment of artifacts produced by untrusted pull requests or unrelated workflows.
  - Deploy the exact verified `dist/` artifact without rebuilding an unchecked copy.
  - Store internal verification metadata separately from the public `dist/` artifact so checksums, workflow manifests, and private verification reports cannot accidentally become publicly served files.
  - A checksum alone is not proof of trusted artifact provenance. Do not introduce additional signing infrastructure or external services unless subsequently justified.
- **Failure & Rollback:** Failed CI checks or failed Wrangler uploads abort without affecting live production. Rollback uses Cloudflare Pages deployment history or re-deploying the previous verified `main` artifact.

---

## 20. Production Artifact (`dist/`) Privacy Verification

Before any production upload, automated CI checks and manual owner inspection must verify `dist/` against:

1. Unexpected file types or extensions (`.pdf` other than `Tanmay_Bhatnagar_Resume.pdf`, `.md`, `.env`, `.db`, `.sqlite`, `.log`).
2. Original certificate PDFs or unapproved resume copies.
3. `.git` metadata or unnecessary source maps (`.map`) if not explicitly required.
4. Leaked local filesystem paths (`C:\Users\`, `/Users/`, `OneDrive`, `Temp`).
5. Raw credential IDs, NPTEL roll numbers, or personal phone numbers.
6. Known secret patterns (API tokens, `CF_API_TOKEN`, `BEGIN PRIVATE KEY`).
7. Unapproved asset directories or excluded terms (`Vityarthi`, `MATLAB`, `GitHub Resume Automation`, `TODO`, `PENDING`).
8. Unexpected external resource URLs (external font CDNs, trackers) or sensitive `_verification` metadata serialized into browser JS/HTML.

> **Limitation:** Automated regex/pattern matching cannot detect every privacy leak (especially text embedded inside images). Manual visual inspection of all published screenshots and the public resume PDF is mandatory, and any false positives must be triaged explicitly rather than disabling checks globally.

---

## 21. Preview and Production Separation

- **Distinct Configuration:** Separate preview deployments from production deployments. Production uses verified canonical URLs and allows indexing; preview deployments emit `X-Robots-Tag: noindex, nofollow` (and/or `<meta name="robots" content="noindex, nofollow">`).
- **Critical Distinctions:**
  - `robots.txt` is **not** an access-control mechanism.
  - `noindex` is **not** a confidentiality mechanism.
  - Unlisted preview URLs (`*.pages.dev`) must be treated as **potentially public** unless paid/explicit access controls (e.g., Cloudflare Access) are configured and verified. Never deploy private assets or the unredacted resume to preview environments.

---

## 22. Security Testing Strategy

All local unit, integration, and browser security tests below are **implemented and verified locally** within the Vitest + Playwright architecture (`ARCHITECTURE.md` Section 20); see Section 27 for hosted checks:

| Layer | Test Cases | Expected Outcome |
|---|---|---|
| **Terminal (Vitest)** | Unknown commands, missing/extra args, invalid project slugs, `128`-char oversized input, whitespace edge cases, prototype keys (`__proto__`, `constructor`, `toString`), HTML-like input (`<script>`), script-like input, unsafe URL args (`open javascript:...`), corrupted `sessionStorage` JSON/types, `200`-block output & `50`-command history bounds, invalid command non-persistence, safe navigation mappings | Deterministic allowlist behavior; zero exceptions; invalid input never persisted or executed |
| **Content & Build (Vitest)** | Exact 4 projects & 6 public credentials, unsafe URL scheme rejection, missing required fields, unapproved asset references, private/excluded term rejection (`Vityarthi`, `MATLAB`, `TODO`, `PENDING`), `dist/` privacy & secret scan | Build/test fails fast on any inventory, URL, or privacy violation |
| **Browser (Playwright)** | Hostile XSS strings echoed in terminal remain inert text; terminal hydrates cleanly under CSP with zero console/CSP errors; zero unexpected external network requests; `rel="noopener noreferrer"` on external links; security response headers; preview `noindex`; JS-disabled conventional navigation; custom `/404` | Full functional usability and verified DOM/CSP safety |
| **Manual Checks** | Sanitized screenshot visual inspection, 11-point resume PDF privacy check, credential presentation (no raw IDs/roll numbers), public asset inventory sign-off, GitHub/Cloudflare permissions review, live HTTPS & production header inspection | Owner sign-off prior to `v1.0.0` production launch |

---

## 23. Vulnerability Reporting and Response

- **Reporting Channel:** Security researchers or visitors may report suspected portfolio vulnerabilities via the approved professional email (`tanmaybhatnagar760@gmail.com`). Personal phone numbers must never be listed.
- **Process (Lightweight, No Bug Bounty / No SLA):**
  1. Acknowledge receipt when feasible and perform initial triage.
  2. Classify severity (confidentiality/privacy leak, XSS/CSP bypass, supply-chain/CI issue, or informational).
  3. Reproduce safely in a local/authorized environment.
  4. Develop fix and add a regression test (Vitest/Playwright).
  5. Re-run full CI verification and redeploy via `deploy.yml`.
  6. Verify fix on live production.
- **Scope Clarification:** Reports concerning externally linked projects (TraceLens, Nexis, Aesora, Explainable Autism Detection) should be directed to their respective GitHub repositories and are distinct from vulnerabilities in this portfolio site.

---

## 24. Security Incident Handling and Rollback

| Incident Scenario | Containment & Response Steps |
|---|---|
| **Accidental Private Asset Publication** | Immediately remove the asset from `public/`/`src/`, deploy a clean build via `deploy.yml` (or roll back in Cloudflare Pages), purge Cloudflare cache if applicable, and assess historical exposure. *Note: Removing a published file cannot guarantee deletion of copies already downloaded or cached externally.* |
| **Leaked Deployment Credentials** | Immediately revoke/rotate the Cloudflare API token, audit Cloudflare deployment logs for unauthorized changes, remove credential from repo/history if committed, and re-verify live `dist/` integrity. |
| **Compromised Dependency** | Pin/downgrade or remove the affected package, regenerate `package-lock.json`, re-run `npm ci` + `npm audit` + full test suite, and redeploy verified `dist/`. |
| **Malicious Source Change / Unexpected Prod Modification** | Roll back immediately to the last verified Cloudflare Pages deployment, audit GitHub commit/workflow history, rotate credentials if unauthorized push occurred, and remediate before redeploying. |
| **Broken CSP / Security Headers or Wrong Artifact** | Roll back immediately via Cloudflare Pages deployment history, reproduce and fix `_headers` or workflow artifact selection locally/in CI, verify in preview, and redeploy. |

---

## 25. Security Limitations and Residual Risk

- **Provider Dependence:** Availability, TLS termination, and platform-level edge security depend on Cloudflare Pages and GitHub.
- **Undiscovered Vulnerabilities:** Automated dependency audits (`npm audit`) and static checks cannot detect zero-day CVEs or all logic flaws.
- **Client-Side Visibility:** All HTML, CSS, JavaScript, and `TerminalPayload` data shipped to the browser are publicly inspectable.
- **Browser Storage Limits:** `sessionStorage` is not confidential and can be modified by same-origin scripts or browser extensions.
- **Automated Scanning Limits:** Regex/pattern scans on `dist/` cannot reliably inspect pixels inside screenshots; manual visual review remains essential.
- **External Site Behavior:** Once a visitor clicks an external link, behavior and privacy practices belong to that external site.
- **No Unverified Claims:** This portfolio must never be described as "unhackable," "fully secure," "independently audited," "guaranteed vulnerability-free," or certified under any formal security standard.

---

## 26. Security Acceptance Checklist

### 26.1 Specification-Level Acceptance (Phase 1)

- [x] `SAC-SPEC-01`: Proportionate STRIDE threat model and qualitative risk matrix defined (`Section 5`).
- [x] `SAC-SPEC-02`: Trust boundaries and security data-flow diagram documented (`Section 6`).
- [x] `SAC-SPEC-03`: Asset classification model (`Public`, `Internal`, `Private/Restricted`) established (`Section 4`).
- [x] `SAC-SPEC-04`: Interactive terminal security controls and 19-command allowlist documented (`Sections 7–8`; expanded to 19 owner-approved commands in Batch 6.2).
- [x] `SAC-SPEC-05`: Privacy requirements for assets, resume, and credentials documented (`Sections 13–15`; 9 original private PDFs, 6 public credentials after Batch 5.2).
- [x] `SAC-SPEC-06`: Secret management, Git, and Wrangler Direct Upload CI/CD controls documented (`Sections 17–19`).
- [x] `SAC-SPEC-07`: Security testing strategy (Vitest, Playwright, manual checks) established (`Section 22`).
- [x] `SAC-SPEC-08`: Vulnerability reporting and incident/rollback procedures documented (`Sections 23–24`).

### 26.2 Implementation Verification (Phase 7 Local Verification Complete)

- [x] `SAC-IMPL-01`: Terminal security unit tests pass (`tests/unit/terminal.test.ts`: allowlist, `ReadonlyMap`, `128`-char cap, `200`-block/`50`-history bounds, invalid input non-persistence).
- [x] `SAC-IMPL-02`: `sessionStorage` `try/catch` and schema validation verified against corrupted/unexpected data (`tests/unit/terminal.test.ts`, `tests/e2e/terminal-accessibility.spec.ts`).
- [x] `SAC-IMPL-03`: XSS prevention verified in Playwright with hostile strings and zero `dangerouslySetInnerHTML`/`eval()` (`tests/e2e/smoke.spec.ts`, `tests/e2e/csp-enforcement.spec.ts`).
- [x] `SAC-IMPL-04`: `npm audit --audit-level=high --json` passed (`2026-12-10T16:13:04+05:30`, `0` high/critical; `4` moderate build-time `css-what@7.0.0` residual entries).
- [x] `SAC-IMPL-05`: Automated `dist/` privacy inspection passed (`116` files, zero certificate PDFs, `.md`, `.env*`, local paths, raw IDs, `_verification`, or `TODO`/`PENDING`; 7-commit text history clean).
- [x] `SAC-IMPL-06`: Resume PDF 11-point privacy check evaluated on `Tanmay_Bhatnagar_Resume.pdf` (`7E2A95F6...`; `PyPDF2` structural/text checks newly verified; visual/readability checks rely on `2026-12-05` owner sign-off and unchanged hash).
- [x] `SAC-IMPL-07`: `26` source PNGs in `src/assets/` and `87` `dist/` image derivatives verified metadata-free (`0` EXIF/XMP/PNG-text chunks), matching `629c6c5` Git blobs and `2026-12-05` owner visual approvals; `../Portfolio-Assets/` untouched.
- [x] `SAC-IMPL-08`: Safe navigation verified (`https:`/`mailto:` only, `rel="noopener noreferrer"`, zero open redirects; `SEC-7.2-01` backslash/control-char hardening verified in `tests/unit/links.test.ts`).
- [x] `SAC-IMPL-09`: Restrictive CSP generated deterministically into `dist/_headers` (`8` script hashes, `3` style hashes, `base-uri 'none'`) and verified via loopback HTTP enforcement in `tests/e2e/csp-enforcement.spec.ts` (`12/12` runs, `0` unexpected violations; `net::ERR_ABORTED` filter refinement tracked for Phase 8; production CSP observed).
- [x] `SAC-IMPL-10`: Zero secrets confirmed in repository working tree, 7-commit text history, bundles, and `dist/`.

### 26.3 Production Release Verification (December 2026 evidence)

- `SAC-REL-01` — Owner accepted the production walkthrough and verified resume download. Inline viewing was not separately documented.
- [x] `SAC-REL-02`: All published screenshots and logos approved by owner.
- [x] `SAC-REL-03`: Zero unapproved private assets or excluded items (`Vityarthi`, `MATLAB`, `GitHub Resume Automation`) in production `dist/`.
- [x] `SAC-REL-04`: CI passes with zero unresolved high/critical dependency vulnerabilities.
- [x] `SAC-REL-05`: Live production HTTP security headers (`CSP`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`) verified.
- [x] `SAC-REL-06`: Live production HTTPS verified on Cloudflare Pages.
- [x] `SAC-REL-07`: Authorized production deployment of the exact CI-verified `dist/` artifact completed via `deploy.yml`.
- `SAC-REL-08` — Not applicable under EXC-PREVIEW-001. No preview was deployed. Preserve build-level `noindex` safeguards.
- [x] `SAC-REL-09`: Live routes (`/`, 4 `/projects/<slug>`, `/404`), JS-disabled fallback, and terminal functionality verified.
- [x] `SAC-REL-10`: Post-deployment privacy spot-check completed against live public URLs.

## 27. Production and repository review

### Production boundaries

The December 11 release passed CI, production artifact privacy and deployment provenance checks. The recorded audit found no high or critical issues. Four accepted moderate findings remain in the css-what chain. Reassess them at maintenance and release checks. The owner confirmed download of the approved resume and public asset privacy. Separate live inline PDF viewing evidence is incomplete.

On December 12, HTTPS responses included enforcing Content-Security-Policy with self-only default, image and font sources, self plus SHA-256 hashes for scripts and styles, and `'none'` for connect-src, object-src, base-uri, frame-ancestors and form-action. X-Content-Type-Options was `nosniff`, X-Frame-Options was `DENY`, Referrer-Policy was `strict-origin-when-cross-origin` and Permissions-Policy disabled camera, microphone and geolocation. Keep all directives intact under EXC-SEO-001.

Browser and mobile-data verification succeeded. Intermittent Windows curl TLS resets have no established cause or confirmed resolution. A missing page returned HTTP 404 while the direct /404 resource returned 200. The owner accepted the direct route with `noindex, nofollow` under EXC-404-001 and formally accepted the browser verification on December 12.

### Historical sanitization baseline

At deployed revision `c2a809f`, main and remote main were synchronized with 13 commits, 153 tracked files and 156 historical paths. The remote review found no other branches or tags. No stashes were present. Author and committer used GitHub noreply addresses. Integrity checks reported no corruption and three dangling local trees requiring no cleanup.

Eight regex categories covered all 13 reachable commits. Manual review of matching lines identified no credentials. Historical Gitleaks v8.30.1 scanned 13 commits, approximately 1.60 MB in 1.19 seconds, with no leaks found and exit 0. Current-source checks at that baseline found zero absolute file links, concrete Windows user paths or Antigravity workspace references. These results apply only to inspected material and patterns. Arbitrary secrets may evade detection.

The owner explicitly accepted the following disclosures if history becomes public.

- SAN-003 retains three historical sanitized NPTEL images, absent from the current tree and site.
- SAN-009 retains historical absolute documentation paths.
- SAN-010 retains historical AI workspace paths.

Preserve history. Conversion makes historical objects accessible even when current pages omit them.

### SAN-012 · Closed December 12, 2026 · False positive

Gitleaks v8.30.1 with full redaction returned 13 generic API key findings in an ignored local debug log (directory exit 1). The log is untracked and absent from reachable Git history. The history scan found no leaks in 13 commits (exit 0). The owner identified a repeated animation transition identifier in Chromium Viz diagnostics associated with `SurfaceAnimationManager` in `debug.log`. All 13 findings were false positives. No credential exposure was identified and no rotation is required. The ignored file and scanner rules are unchanged.

### Private repository controls and conversion

The recorded review found zero direct collaborators, webhooks or deploy keys. Actions defaults were read-only, PR creation and approval were disabled, and fork PR workflows were disabled under private settings. GitHub-created actions and full commit SHA enforcement were selected. Confirm persistence and successful workflow execution under those settings. The owner confirmed the Google Cloud Build and Render access review and 6/6 historical Actions log and artifact privacy checks. Final integration scopes were not independently verified.

Workflow review found least-privilege permissions, full SHA pins, checkout without persistent credentials, isolated PR previews and trusted main publication. Manual owner authorization and explicit confirmation precede CI provenance, raw ZIP digest, bundle integrity and artifact privacy checks. Locked deployment tooling, production credential isolation, main HEAD revalidation and Cloudflare deployment evidence are documented in [ARCHITECTURE.md](ARCHITECTURE.md). This review did not include independent penetration testing.

The repository remains private. Public conversion requires a final commit and push, passing CI, a fresh scan of committed history and explicit owner authorization. After conversion, enable and verify branch protection, check public fork workflow settings and token permissions, and reassess public logs, artifacts and integrations.
