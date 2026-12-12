# Implementation Roadmap and Task Tracker: Portfolio

## 1. Document Metadata and Current State

| Field | Value |
|---|---|
| Project Name | Portfolio (`v1.0.0`) |
| Document Type | Central Implementation Roadmap & Task Tracker (`TASKS.md`) |
| Status | Deployed December 11, 2026 · Maintenance · Formal acceptance complete with owner-approved exceptions |
| Portfolio Owner | Tanmay Bhatnagar |
| Original launch target | December 6, 2026 |
| Accepted progress | 60/60 mandatory tasks (100%), 10/10 phases complete |
| Owner acceptance | December 12, 2026 · Includes the production browser walkthrough and final closure report |

### Release record

The owner reports deployment of `c2a809f1e9b1b7ad6842534acfa42b64dbc47369` on December 11. See [architecture](ARCHITECTURE.md) for artifact identity and [security](SECURITY.md) for the audit scope. Entries for Phases 1–8 describe historical checkpoints. Their preview measurements, then-open dependencies and local file counts apply only to those checkpoints.

---

## 2. Task Tracking Conventions

- **Task IDs:** `P<phase>-T<number>` (e.g., `P1-T01`, `P2-T01`, `P6-T03`).
- **Statuses:** `Pending` | `In progress` | `Blocked` | `Complete` | `Accepted with exceptions` | `Deferred`.
- **Classifications:**
  - `[Mandatory]` — Required for `v1.0.0` implementation.
  - `[Release Blocker]` — Mandatory pre-deployment gate; production launch cannot proceed while unresolved.
  - `[Owner-Dependent]` — Requires explicit owner input, asset delivery, or authorization.
  - `[Optional / Deferred]` — Tracked separately in Section 7; excluded from `v1.0.0` release gating.
- **Verification commands** are defined in `package.json` and the workflows.
- **Completion Rule:** A task may be marked `Complete` only when its acceptance criteria are met, required verification is executed, evidence is recorded, and required owner approvals are obtained.

---

## 3. Progress Summary

> **Note:** Counts include tasks accepted under explicit owner exceptions. The original criteria below remain the technical baseline. Acceptance does not establish that every target was measured or met.

| Phase | Name | Mandatory Accepted / Total | Status |
|---|---|---|---|
| Phase 1 | Planning and Documentation | 9 / 9 (100%) | Complete |
| Phase 2 | Project Foundation | 7 / 7 (100%) | Complete |
| Phase 3 | Content and Asset Preparation | 8 / 8 (100%) | Complete |
| Phase 4 | Core Website Implementation | 7 / 7 (100%) | Complete |
| Phase 5 | Project Case Studies | 6 / 6 (100%) | Complete |
| Phase 6 | Interactive Terminal | 5 / 5 (100%) | Complete |
| Phase 7 | Security, Privacy and SEO | 5 / 5 (100%) | Complete |
| Phase 8 | Testing and Quality Assurance | 5 / 5 (100%) | Complete |
| Phase 9 | CI/CD and Deployment | 4 / 4 (100%) | Complete |
| Phase 10 | Production Verification and Closure | 4/4 (100%) | Complete with exceptions |
| **Total** | **All Phases (`v1.0.0`)** | **60/60 (100%, 10/10 phases complete)** | **Maintenance** |

---

## 4. Phase-by-Phase Task Breakdown

### Phase 1 — Planning and Documentation

| ID | Task | Status | Priority | Dependencies |
|---|---|---|---|---|
| `P1-T01` | Step 1.1 — Workspace initialization `[Mandatory]` | `Complete` | High | None |
| `P1-T02` | Step 1.2 — `PRD.md` specification `[Mandatory]` | `Complete` | High | `P1-T01` |
| `P1-T03` | Step 1.3 — `CONTENT.md` inventory `[Mandatory]` | `Complete` | High | `P1-T02` |
| `P1-T04` | Step 1.4 — `DESIGN.md` specification `[Mandatory]` | `Complete` | High | `P1-T02`, `P1-T03` |
| `P1-T05` | Step 1.5 — `ARCHITECTURE.md` specification `[Mandatory]` | `Complete` | High | `P1-T02`–`P1-T04` |
| `P1-T06` | Step 1.6 — `SECURITY.md` specification `[Mandatory]` | `Complete` | High | `P1-T02`–`P1-T05` |
| `P1-T07` | Step 1.7 — `AGENTS.md` operating rules `[Mandatory]` | `Complete` | High | `P1-T02`–`P1-T06` |

- **`P1-T08`: Step 1.8 — Create `TASKS.md`** `[Mandatory]` `[Owner-Dependent]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P1-T01`–`P1-T07`
  - **Scope:** Author central dependency-ordered roadmap in `TASKS.md` without modifying other files or scaffolding code.
  - **Acceptance Criteria:** Covers Phases 1–10, traceability to `PRD.md`/`DESIGN.md`/`ARCHITECTURE.md`/`SECURITY.md`, release blockers, schedule, and current state accurately.
  - **Verification:** File inspection against all approved specs; `git status` confirms only `TASKS.md` modified.
  - **Evidence / Blockers:** Execution report reviewed and owner-review closure recorded (specification-level acceptance); zero blockers.

- **`P1-T09`: Step 1.9 — Final Documentation Review and Git Setup** `[Mandatory]` `[Owner-Dependent]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P1-T08`
  - **Scope:** Cross-document consistency review and `ARCHITECTURE.md` Section 17 editorial fix (`3 GitHub releases (TraceLens, Nexis, and Aesora)`); initial `README.md` creation and `PRD.md` approval alignment; `.gitignore` and `.editorconfig` configuration; read-only pre-commit security/privacy review; initial Git commit, private GitHub repo creation, SSH remote connection, and initial push upon explicit owner authorization.
  - **Acceptance Criteria:** Specs aligned and `ARCHITECTURE.md` editorial fix applied; `.gitignore`/`.editorconfig`/`README.md` ready; pre-commit security/privacy checks clean; initial commit and private remote push completed and verified.
  - **Verification:** File inspection, pre-commit security/privacy review, `git status`, `git diff`, `git log -1`, `git remote -v`, remote synchronization check (`HEAD` == `origin/main`, ahead/behind `0/0`).
  - **Evidence / Blockers:** All seven checkpoints (Steps 1.9.1–1.9.7) completed: `ARCHITECTURE.md` fix applied (1.9.1); `README.md` created and `PRD.md` aligned (1.9.2); `.gitignore` and `.editorconfig` configured (1.9.3); read-only pre-commit review passed with 0 secrets, 0 restricted PII, 0 critical/high/medium/low findings, 1 informational finding, 10/10 file hashes matched, and `../Portfolio-Assets/` outside repo (1.9.4); initial commit `b99b37c7bd84a739637fa45caf4faeb021a4d89d` (`chore: initialize portfolio repository and planning documentation`) created with 10 approved files and owner-approved GitHub noreply email (1.9.5); private repo `https://github.com/Tanmay-Bhatnagar22/Portfolio` created and SSH remote `git@github.com:Tanmay-Bhatnagar22/Portfolio.git` connected (1.9.6); initial push to `origin/main` succeeded with `HEAD` matching `origin/main`, `0/0` ahead/behind, and clean working tree (1.9.7). Zero blockers.

---

### Phase 2 — Project Foundation

- **`P2-T01`: Verify Runtime and Dependency Compatibility** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P1-T09`
  - **Scope:** Verify Node.js LTS (e.g., `22.x`) and `npm` availability; verify Astro, React, `@astrojs/react`, `@astrojs/sitemap`, Tailwind CSS, TypeScript, Vitest, and Playwright compatibility and licenses (`ARCHITECTURE.md` Section 3.2, `SECURITY.md` Section 16).
  - **Acceptance Criteria:** Compatible LTS Node/npm and package versions confirmed with no unapproved frameworks.
  - **Verification:** `node -v`, `npm -v`, registry metadata inspection.
  - **Evidence / Blockers:** Closed from owner-provided terminal verification output reviewed on December 5, 2026 (not independently executed by the coding agent):
    - **Verified Environment:** Node.js `v24.22.3` LTS (Krypton, via `fnm`), `npm` `11.19.1`, Git `2.52.0.windows.1`, Windows x64; `npm` engine compatibility satisfied; official npm registry (`https://registry.npmjs.org/`) `PONG` (`1004 ms`); Git status clean (`main` tracking `origin/main`).
    - **Selected Dependency Baseline:** App: `astro@7.4.14`, `react@19.3.1`, `react-dom@19.3.1`, `@astrojs/react@7.1.9`, `@astrojs/sitemap@3.7.7`. Dev: `typescript@6.0.3`, `tailwindcss@4.3.5`, `@tailwindcss/vite@4.3.5`, `vite@8.4.1`, `@astrojs/check@0.9.12`, `@types/react@19.3.3`, `@types/react-dom@19.3.0`, `@types/node@24.19.4`, `vitest@5.1.2`, `@playwright/test@1.65.2`. Deferred deployment tooling: `wrangler@4.171.0` (subject to re-verification in Phase 9).
    - **Compatibility Decisions:** Retain Node.js 24 LTS and `npm` 11; select TypeScript `6.0.3` (`@astrojs/check@0.9.12` supports TS 5 and 6, not TS 7); select Vite `8.4.1` (satisfies Astro, Tailwind, and Vitest declared ranges); omit explicit `oxc-transform-react` optional peer (`0.158.0` outside range; `0.156.0` candidate only if later required); omit optional Markdown Remark and unnecessary Vite peer dependencies; use supported Tailwind Vite integration; preserve static-first architecture without additional frameworks.
    - **Preliminary Security & Metadata Evidence:** OSV screening queried `17/17` exact npm package versions (including `npm`) with `0` known matching advisories and `0` packages requiring advisory review; SHA-512 distribution integrity metadata and expected upstream repository URLs present for all 16 candidate project/deployment packages; `0` direct `preinstall`/`install`/`postinstall` scripts and `0` deprecation notices for those 16 packages; declared licenses `13` MIT, `2` Apache-2.0, `1` MIT OR Apache-2.0 (preliminary metadata/advisory checks only, not proof of package authenticity or complete dependency security).
    - **Remaining Verification Requirements:** Actual dependency installation and peer resolution, transitive dependency licenses/lifecycle scripts/integrity checks, mandatory `npm audit --audit-level=high` (`P2-T06`), runtime/type-checking/test/build verification (`P2-T05`, `P2-T07`), and Node.js security patch baseline reassessment before production release remain pending. Zero blockers for `P2-T01` closure.

- **`P2-T02`: Scaffold Astro Project** `[Mandatory]` `[Owner-Dependent]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P2-T01`
  - **Scope:** Initialize Astro within `Portfolio/` without overwriting `PRD.md`, `CONTENT.md`, `DESIGN.md`, `ARCHITECTURE.md`, `SECURITY.md`, `AGENTS.md`, `TASKS.md`, or `README.md`. Obtain explicit owner authorization before installing dependencies.
  - **Acceptance Criteria:** Astro project initialized cleanly; all Phase 1 docs preserved intact.
  - **Verification:** `git status`, `git diff` on documentation files.
  - **Evidence / Blockers:** Closed from previously executed and owner-reviewed checkpoints (`2.2.1`–`2.2.4` on December 5, 2026):
    - **Scaffold Implementation:** Created `package.json` (private npm project, `astro@7.4.14` as sole direct dependency, `engines` `node: 24.22.3` / `npm: 11.19.1`), `.nvmrc` (`24.22.3`), `astro.config.mjs` (`output: 'static'`, `trailingSlash: 'never'`, `build.format: 'directory'`), `src/pages/index.astro` (temporary development-only HTML page), and `package-lock.json` (`DD445EF32CA633E5ECE93EA2F77C6FD76556FD78BDF58458E867F5E00BB02895`). Node.js `v24.22.3` LTS, `npm` `11.19.1`, Astro `7.4.14`, resolved Vite `8.4.1`; no additional frameworks or future-phase dependencies installed.
    - **Dependency Resolution & Security Evidence:** Lockfile v3 (`264` non-root entries, `258` unique names, `88` optional); `264/264` SHA-512 integrity, `264/264` `https://registry.npmjs.org/` sources (`0` unexpected, `0` deprecated), `264/264` declared license metadata; preliminary `npm audit --package-lock-only` returned `0` vulnerabilities across all severities; `fsevents@2.3.3` reviewed as optional `darwin`-only package with install-script indicator (absent on Windows x64); future production distribution license obligations remain subject to reassessment.
    - **Controlled Installation:** `npm ci --ignore-scripts --strict-peer-deps --engine-strict` exited `0` (`added 185 packages in 32s`, `0` lifecycle scripts executed, `0` version mismatches, `0` missing required/invalid/extraneous/peer issues, `79` optional omissions accounted for); Windows x64 native metadata verified; `astro.cmd --version` reported `v7.4.14` (exit `0`).
    - **Initial Scaffold Build:** `npm --ignore-scripts run build` (with process-scoped `ASTRO_TELEMETRY_DISABLED=1` restored afterward) exited `0` in `525 ms` (`output: "static"`, `1` route `dist/index.html`, `283` bytes, `0` JS/CSS/native/sourcemap/SSR artifacts, verified HTML structure with zero external resources or private references); `node_modules/`, `dist/`, and `.astro/` ignored by `.gitignore`; all 10 Phase 1 docs and 15 pre-existing files remained byte-for-byte unchanged.
    - **Limitations:** Preliminary audit does not replace mandatory `P2-T06` audit; type-checking, unit/integration/browser tests, dev-server, and production checks remain pending; temporary scaffold is not the production website; non-blocking PowerShell sandbox/Git LF warnings observed; no commits, pushes, or deployments occurred. Zero blockers for `P2-T02` closure.

- **`P2-T03`: Configure React, Strict TypeScript, and Tailwind CSS** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P2-T02`
  - **Scope:** Configure `@astrojs/react`, strict `tsconfig.json` (`strict: true`), and supported Tailwind CSS integration (`astro.config.mjs`) (`PRD.md` `FR-008`, `ARCHITECTURE.md` Section 3.1).
  - **Acceptance Criteria:** React island hydration supported; strict TS enforced; Tailwind compiles with custom CSS tokens.
  - **Verification:** Inspect `astro.config.mjs` and `tsconfig.json`; run proposed `npm run check`.
  - **Evidence / Blockers:** Closed from previously executed and owner-reviewed checkpoints (`2.3.1`–`2.3.5` on December 5, 2026):
    - **Dependency Configuration:** Exact pins in `package.json` (`C4483537BB9CC39640356FA4E8B6A97D0FF1530044130E85EBE35019568187D6`): app `astro@7.4.14`, `@astrojs/react@7.1.9`, `react@19.3.1`, `react-dom@19.3.1`; dev `@astrojs/check@0.9.12`, `@tailwindcss/vite@4.3.5`, `@types/node@24.19.4`, `@types/react@19.3.3`, `@types/react-dom@19.3.0`, `tailwindcss@4.3.5`, `typescript@6.0.3`, `vite@8.4.1`.
    - **Dependency Security & Installation:** `package-lock.json` (`471B22087F93E3E2A4AD8A585DC85C8D918739E8CDA05AA1E5836E756D7A195F`) resolved `382` non-root entries (`+118` vs `P2-T02`, `0` existing version changes); `376` entries with individual SHA-512 integrity and `https://registry.npmjs.org/` sources plus `6` bundled optional WASM entries covered by parent integrity metadata; `0` unexpected sources, `0` deprecated entries, `382/382` license metadata (`0` new license expressions); preliminary `npm audit --package-lock-only` returned `0` vulnerabilities across all severities; `npm ci --ignore-scripts --strict-peer-deps --engine-strict --include=dev` exited `0` (`added 292 packages in 43s`, `298` installed entries reconciled including `6` bundled deps, `84` optional omissions accounted for, `0` mismatches/unresolved issues, Windows x64 native bindings verified, `0` lifecycle scripts executed).
    - **Framework Configuration:** Updated `astro.config.mjs` (`output: 'static'`, `trailingSlash: 'never'`, `build.format: 'directory'`, `integrations: [react()]`, `vite.plugins: [tailwindcss()]`), `package.json` (added `"check": "astro check && tsc --noEmit"` to retain in `P2-T04`), and `src/pages/index.astro` (imports `global.css`, uses `bg-canvas text-primary`); created `tsconfig.json` (extends `astro/tsconfigs/strict`, explicit `strict: true`, `jsx: "react-jsx"`, `jsxImportSource: "react"`), `src/styles/tokens.css` (`11` semantic CSS properties from the `8` approved `Midnight Terminal` hex values), and `src/styles/global.css` (`@import "tailwindcss"`, `@import "./tokens.css"`, `@theme inline` mappings).
    - **Functional Integration Verification:** `tsc.cmd --showConfig` confirmed effective strict settings (`EXIT_CODE=0`); initial `npm --ignore-scripts run check` exited `0` (`3` files, `0` errors/warnings/hints); strict negative test rejected `null` assignment to `string` (`TS2322`, `EXIT_CODE=2`); Tailwind compiled `bg-canvas` (`#0b0f14`) and `text-primary` (`#e6edf3`); temporary React fixture (`ReactProbe.tsx` + `p2-t03-verify.astro`, replacing underscore-ignored `__p2_t03_verify.astro`) verified static SSR rendering and `client:idle` `<astro-island>` compilation + JS chunk generation (`2` routes built, `EXIT_CODE=0`), then removed cleanly; final clean `npm --ignore-scripts run check` (`EXIT_CODE=0`, `3` files) and `npm --ignore-scripts run build` (`EXIT_CODE=0`, `1` route in `700 ms`) confirmed `18` pre-existing files unchanged and no verification-only routes/chunks remaining.
    - **Final Distribution Baseline:** `dist/index.html` (`371` bytes, `0` `<script>` tags), compiled CSS (`8,427` bytes), unreferenced React client runtime (`220,230` bytes), total `229,028` bytes, no SSR server runtime required.
    - **Deferred Observations:** Browser-side hydration/click interaction remains pending for browser testing (`P2-T05`/`P8-T03`); only `bg-canvas` and `text-primary` were verified in compiled CSS; React island verification emitted inline `<style>`/`<script>` bootstrap blocks requiring CSP assessment in `P7-T04`; unreferenced React client runtime footprint will be reassessed after terminal implementation (`P6-T04`/`P8-T04`); production license obligations remain subject to final distribution review; mandatory `P2-T06` audit and `P2-T07` foundation verification remain pending; no commits, pushes, or deployments occurred. Zero blockers for `P2-T03` closure.

- **`P2-T04`: Establish Directory Structure and `package.json` Scripts** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P2-T03`
  - **Scope:** Create `src/` (`assets/`, `components/`, `data/`, `layouts/`, `lib/`, `pages/`, `styles/`), `public/`, and `tests/` (`unit/`, `integration/`, `e2e/`); configure `dev`, `check`, `test:unit`, `test:integration`, `test:e2e`, `build`, and `preview` scripts (`ARCHITECTURE.md` Sections 5, 21.1).
  - **Acceptance Criteria:** Directory layout matches `ARCHITECTURE.md` Section 5; all scripts defined and confirmed.
  - **Verification:** Directory listing and `package.json` inspection.
  - **Evidence / Blockers:** Closed from previously executed and owner-reviewed checkpoints (`2.4.1`–`2.4.2` on December 5, 2026):
    - **Directory Structure:** Created `10` required missing directories (`src/assets/`, `src/components/`, `src/data/`, `src/layouts/`, `src/lib/`, `public/`, `tests/`, `tests/unit/`, `tests/integration/`, `tests/e2e/`); `13` required foundation directories present including existing `src/`, `src/pages/`, `src/styles/`; created `8` zero-byte `.gitkeep` files (`E3B0C44298FC1C149AFBF4C8996FB92427AE41E4649B934CA495991B7852B855`) in non-`public/` leaf directories (all visible to Git, no redundant parent placeholders); `public/` intentionally left empty so no placeholder leaks into `dist/`; specialized subdirectories deferred to their designated tasks; total non-generated project file count increased from `18` to `26`.
    - **Package Scripts:** Configured all `7` documented scripts in `package.json` (`9ACBAAD0DEC93BE051EED7DD464063DE3C56D89EFF99C5E95ED7696BEFEF6AB5`) matching `ARCHITECTURE.md` Section 21.1 (`dev`, `check`, `test:unit`, `test:integration`, `test:e2e`, `build`, `preview`); preserved all non-script manifest properties and exact `12` direct dependency pins; `0` additional dependencies installed, `0` lifecycle hooks added, `package-lock.json` unchanged.
    - **Integrity Verification:** `package.json` was the sole previously existing file modified during `2.4.2`; all `17` other existing files remained byte-for-byte unchanged; `git diff --check` passed; `node_modules/`, `dist/`, and `.astro/` remain ignored; no staging, commits, pushes, or deployments occurred.
    - **Limitations:** `test:unit`, `test:integration`, and `test:e2e` are declarations only and have not been functionally executed because Vitest and Playwright are not installed yet (`P2-T05`); empty `public/` is not Git-persistent until real public assets are added (`P3-T07`/`P3-T08`); comprehensive foundation verification remains assigned to `P2-T07`; non-blocking PowerShell profile and Git LF warnings observed. Zero blockers for `P2-T04` closure.

- **`P2-T05`: Configure Lockfile, Vitest, and Playwright** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P2-T04`
  - **Scope:** Commit `package-lock.json` (`npm ci` reproducible); configure Vitest (`tests/unit`, `tests/integration`) and Playwright (`tests/e2e` targeting `astro preview`) (`ARCHITECTURE.md` Section 20).
  - **Acceptance Criteria:** `npm ci` works deterministically; Vitest and Playwright execute baseline sanity checks.
  - **Verification:** `npm ci`, proposed `npm run test:unit`, `npx playwright --version`.
  - **Evidence / Blockers:** Closed from previously executed and owner-reviewed checkpoints (`2.5.1`–`2.5.5-A` and local foundation commit on December 5, 2026):
    - **Dependency Resolution & Reproducibility:** Added exact-pinned dev dependencies `vitest@5.1.2` and `@playwright/test@1.65.2` to `package.json` (`14` direct deps: `4` app + `10` dev; `12` existing pins preserved); `package-lock.json` (lockfile v3) resolved `397` non-root entries (`+15` vs `P2-T04`, `0` existing version changes; `391` with `https://registry.npmjs.org/` + SHA-512 integrity, `6` pre-existing bundled optional WASM entries); preliminary `npm audit --package-lock-only` returned `0` vulnerabilities (does not replace `P2-T06`); `npm ci --ignore-scripts --strict-peer-deps --engine-strict --include=dev` exited `0` (`added 307 packages in 50s`, `313` installed entries reconciled, `84` optional omissions accounted for, `0` mismatches/conflicts, `0` lifecycle hooks executed); `vitest.cmd --version` (`5.1.2`) and `playwright.cmd --version` (`1.65.2`) exited `0`.
    - **Browser Provisioning:** Provisioned Chromium `1255` (`Chrome for Testing 159.0.8154.6`), headless shell `1255`, `ffmpeg-1013`, and `winldd-1007` (~`742.73 MB` cache outside repo in `%LOCALAPPDATA%\ms-playwright`); headless launch smoke check passed (`EXIT_CODE=0`); Firefox and WebKit deferred.
    - **Testing Configuration & Security Correction:** Created `vitest.config.ts` (Node environment, isolated `tests/unit` & `tests/integration` discovery, excludes `tests/e2e`), `playwright.config.ts` (`tests/e2e`, loopback-only `127.0.0.1:4321` Astro preview, `reuseExistingServer: false`, `3` Chromium viewport projects: `1280x720`, emulated `390x844`, emulated `360x800`), `tests/unit/config.test.ts`, `tests/integration/scaffold.test.ts`, and `tests/e2e/smoke.spec.ts` (updated in `2.5.5-A` to replace prefix checks with exact `new URL()` origin equality, safe malformed-URL rejection, `serviceWorkers: 'block'`, and positive/negative origin regression assertions); generated testing artifacts remain ignored.
    - **Automated Verification (Historical):** Step `2.5.4` `npm --ignore-scripts run test:unit` (`3` passed) and `test:integration` (`2` passed); Step `2.5.5-A` `npm --ignore-scripts run check` (`EXIT_CODE=0`, `8` files, `0` errors/warnings/hints), `npm --ignore-scripts run build` (`EXIT_CODE=0`, `1` page in `779 ms`), and `npm --ignore-scripts run test:e2e` (`BypassSandbox: true`, `EXIT_CODE=0`, `6` passed across `3` Chromium projects in `5.8 s`, `0` unexpected external requests, `0` console/page errors, port `4321` released) — combined `11` latest suite test executions passed.
    - **Git Commitment:** Owner-authorized local commit `e9f205f9f95bf403c3a23bf6c726d9665f8b5a4f` (`feat: establish portfolio foundation and automated testing infrastructure`) committed all `22` approved files (`31` total files in `HEAD`); committed `package-lock.json` (`B7DAD3C36D81BAAAE91147B86A68D272D1F8CD8033B68E102088B5F170D6925B`), `package.json`, and `tests/e2e/smoke.spec.ts` verified byte-for-byte via `git cat-file blob`; local `main` ahead of `origin/main` by `1` commit; `0` pushes or deployments performed. Lockfile commitment requirement satisfied.
    - **Limitations:** Baseline tests cover foundation config and temporary scaffold only (not completed portfolio, React hydration, terminal interaction, or comprehensive accessibility); scaffold tests must evolve with feature implementation; Chromium mobile emulation does not establish physical mobile or cross-browser compatibility; browser request filtering is not an OS-level network boundary; effective Chromium OS sandbox behavior was not independently established; initial sandboxed E2E runs hung during server teardown while `BypassSandbox: true` with direct `astro.mjs` CLI succeeded; CI compatibility (`Phase 9`), mandatory `P2-T06` audit, `P2-T07` foundation verification, and production dependency licensing review remain pending. Zero blockers for `P2-T05` closure.

- **`P2-T06`: Run Initial Dependency Audit** `[Mandatory]` `[Release Blocker]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P2-T05`
  - **Scope:** Inspect install scripts and run `npm audit --audit-level=high` (`PRD.md` `SEC-007`, `SECURITY.md` Section 16). Never run `npm audit fix --force` automatically.
  - **Acceptance Criteria:** Zero unresolved high or critical advisories.
  - **Verification:** `npm audit --audit-level=high`.
  - **Evidence / Blockers:** Closed from previously executed and owner-reviewed Step `2.6.1` (`2026-12-05T16:36:25.5180322+05:30`) and consolidated Step `2.6.2` review:
    - **Mandatory Dependency Audit:** Executed under Node.js `v24.22.3`, `npm` `11.19.1`, `https://registry.npmjs.org/`, `strict-ssl=true`, `force=false`, `legacy-peer-deps=false`, `--ignore-scripts`: human-readable complete audit (`EXIT_CODE=0`, `found 0 vulnerabilities`, `1420 ms`), structured complete audit (`--json`, `EXIT_CODE=0`, `auditReportVersion: 2`, `1178 ms`), and production-only structured audit (`--omit=dev --json`, `EXIT_CODE=0`, `auditReportVersion: 2`, `1106 ms`). Both structured reports returned `critical: 0`, `high: 0`, `moderate: 0`, `low: 0`, `info: 0`, `total: 0`.
    - **Dependency Integrity:** All `14` direct dependencies (`4` app + `10` dev) installed at exact pins; `397` non-root lockfile entries (`313` installed entries reconciled, `79` platform-specific + `5` optional WASM omissions, `6` bundled entries); `0` version mismatches, `0` missing required dependencies, `0` `npm ls` problems; `391` entries with `https://registry.npmjs.org/` URLs and SHA-512 integrity, `0` unexpected sources, `0` deprecated entries; committed `package-lock.json` unchanged.
    - **Lifecycle-Script Inspection & Findings Review:** Root `package.json` has `0` lifecycle hooks; `0` of `313` installed package manifests declare `preinstall`/`install`/`postinstall` hooks; only lockfile `hasInstallScript` indicator is optional macOS-only `fsevents@2.3.3` (absent on Windows x64); previous `npm ci` ran with `--ignore-scripts`; `0` lifecycle scripts executed; no `npm audit fix` or dependency upgrades required (`2.6.2` completed without corrective implementation).
    - **Limitations:** `npm audit` checks known advisory data only (not malware or source-code analysis) and does not prove dependencies are vulnerability-free; lockfile integrity and version matching do not independently verify every installed file; the `--omit=dev` response reports the `397`-entry lockfile metadata inventory rather than production bundle size; Node.js, Chromium binaries, and OS components are not audited by `npm audit`; `P7-T03` and `P8-T05` audits remain mandatory; future dependency additions require separate review; production licensing review and `P2-T07` remain pending; PowerShell profile and Git LF/CRLF warnings remain non-blocking. Zero blockers for `P2-T06` closure.

- **`P2-T07`: Verify Local Dev Server, Type Checking, and Initial Build** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P2-T05`
  - **Scope:** Confirm `astro dev`, `astro check && tsc --noEmit`, and `astro build` produce clean `dist/` output.
  - **Acceptance Criteria:** Zero type errors; clean static `dist/` build; local dev server serves without errors.
  - **Verification:** Proposed `npm run check`, `npm run build`, `npm run dev` smoke check.
  - **Evidence / Blockers:** Closed from previously executed and owner-reviewed Step `2.7.1` on December 5, 2026 (Phase 2 — Project Foundation complete):
    - **Runtime & Dependency Baseline:** Node.js `v24.22.3`, `npm` `11.19.1`, all `14` direct dependencies (`4` app + `10` dev) installed at exact pins; committed `package-lock.json` and all `31` non-generated project files unchanged.
    - **Development Server Verification:** Executed direct local Astro CLI (`node ./node_modules/astro/bin/astro.mjs dev --host 127.0.0.1 --port 4321`, `ASTRO_TELEMETRY_DISABLED=1`): Astro `v7.4.14` ready in `450 ms` on loopback `http://127.0.0.1:4321/`, returned HTTP `200` (`text/html`), expected `<html lang="en">`, `viewport`, title, heading, and semantic classes with `0` server compilation errors; supplementary Chromium dev check confirmed heading visible, computed `rgb(11, 15, 20)` background / `rgb(230, 237, 243)` foreground, `0` console/page errors; dev server terminated and port `4321` released.
    - **Type Checking & Build:** `npm --ignore-scripts run check` exited `0` (`8` files checked, `0` errors/warnings/hints, `7,994 ms`); `npm --ignore-scripts run build` exited `0` (`static` mode, `1` page in `721 ms`, no SSR runtime required): `dist/index.html` (`371` bytes, `0` `<script>` tags, `0` external URLs, `0` verification fixtures/private refs), `dist/_astro/index.BYXKdgDz.css` (`8,427` bytes; `8,798` bytes referenced homepage HTML+CSS uncompressed), and unreferenced `dist/_astro/client.2n-DNJQV.js` (`220,230` bytes) totaling `229,028` bytes.
    - **Automated Tests (Combined `11` Passed, `0` Failed, `0` Skipped):** `npm --ignore-scripts run test:unit` (`EXIT_CODE=0`, `1` file, `3` passed, `216 ms`); `npm --ignore-scripts run test:integration` (`EXIT_CODE=0`, `1` file, `2` passed, `211 ms`); `npm --ignore-scripts run test:e2e` (`BypassSandbox: true`, `EXIT_CODE=0`, `6` passed across `3` Chromium projects — desktop `1280x720`, mobile emulation `390x844`, small mobile emulation `360x800` — in `4.8 s`, `0` unexpected external HTTP(S) requests, `0` console/page errors, `0` horizontal overflow, `serviceWorkers: 'block'`, port `4321` released). All `31` file hashes unchanged; `0` staging, commits, pushes, or deployments.
    - **Limitations:** Verification covers the temporary static scaffold rather than completed portfolio features, React hydration, terminal interaction, or production content; Chromium viewport emulation does not establish physical mobile or cross-browser compatibility; unreferenced React client runtime footprint will be reassessed after feature implementation; `npm run dev` wrapper was not separately executed; port release and E2E termination confirmed without a full independent OS browser-process inventory; E2E ran outside agent sandbox to avoid Windows teardown hang; process-scoped runtime/telemetry settings restored; mandatory later production security (`P7-T03`, `P8-T05`), production licensing, accessibility, and CI/CD (`Phase 9`) reviews remain pending; PowerShell profile and Git LF/CRLF warnings remain non-blocking. Zero blockers for `P2-T07` and Phase 2 closure.

---

### Phase 3 — Content and Asset Preparation

> **Phase 3 Dependency Note:** Development of project layouts, content modules, and case study routes (Phases 4–6) may proceed independently while awaiting sanitized screenshots (`P3-T06`) or the owner-supplied public resume (`P3-T08`), without introducing generated replacement screenshots. Integration of approved sanitized screenshots (`P3-T06`), final visual acceptance (`P8-T04`), and production release approval (`P9-T04`) remain mandatory release gates alongside the resume gate (`P3-T08`).

- **`P3-T01`: Create Shared TypeScript Content Types** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P2-T03`
  - **Scope:** Implement `src/data/types.ts` defining `ProjectSlug`, `CredentialType`, `PersonalProfile`, `ProjectRecord` (including `_verification`), `SkillGroup`, `ExperienceEntry`, `EducationEntry`, `CredentialEntry`, and `ResumeMetadata` (`ARCHITECTURE.md` Section 8.2).
  - **Acceptance Criteria:** Strict types cover all 12 case study fields, 4 slugs, 9 credentials, and non-public `_verification` separation.
  - **Verification:** `npm run check` (`astro check && tsc --noEmit`, `0` errors across `15` files) and `npm run test:unit` (`toPublicProjectRecord` strips `_verification`).
  - **Evidence / Blockers:** Created `src/data/types.ts` with `readonly` collections and exact `ProjectSlug` / `CredentialType` / `SkillCategory` unions; zero blockers.

- **`P3-T02`: Populate Profile, Contact, Skills, Experience, and Education** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P3-T01`
  - **Scope:** Populate `src/data/profile.ts` and `src/data/background.ts` from `CONTENT.md` Sections 6, 8–10, 13 (ServiceNow labeled `Virtual Internship / Training Program`; no skill percentages; Astro/TS omitted unless verified).
  - **Acceptance Criteria:** Exact owner-confirmed copy; zero emojis, phone numbers, or excluded claims.
  - **Verification:** File inspection, `npm run check`, and `npm run test:unit` (`content-validation.test.ts`).
  - **Evidence / Blockers:** Created `src/data/profile.ts` (`PROFILE`, `RESUME_METADATA` with `sanitizedVerified: false`, `lastUpdated: ''`) and `src/data/background.ts` (`5` `SKILL_GROUPS`, `ServiceNow Virtual Intern` with `Virtual Internship / Training Program` classification, `EDUCATION`). Resume verification remains blocked on `P3-T08`.

- **`P3-T03`: Populate Four Approved Projects and Verify External URLs** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P3-T01`
  - **Scope:** Populate `src/data/projects.ts` with `tracelens`, `nexis`, `aesora`, and `explainable-autism-detection` (`CONTENT.md` Section 7), preserving historical test qualifications, known limitations, Aesora non-audit framing, and EAD mock-inference disclosure; verify approved external URLs.
  - **Acceptance Criteria:** Exactly 4 projects with all 12 case study fields; zero `GitHub Resume Automation` references; external URLs verified (`https:`/`mailto:` only).
  - **Verification:** `npm run test:unit` (`content-validation.test.ts`) + bounded `curl.exe` reachability check (`15` URLs: `13` returned HTTP `200`, LinkedIn returned HTTP `999` bot-protection, EAD `/api/models/status` timed out at `12s` with `000` / Render cold-start).
  - **Evidence / Blockers:** Created `src/data/projects.ts` with all 4 projects in canonical order (`screenshots: []` pending `P3-T06`); EAD full browser workflow check and `P3-T06` sanitized screenshots remain pending as release gates.

- **`P3-T04`: Populate Nine Approved Credentials** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P3-T01`
  - **Scope:** Populate `src/data/credentials.ts` with the exact 9 entries and 5 public verification URLs (`CONTENT.md` Section 11), excluding Vityarthi, MATLAB, raw credential IDs, NPTEL roll numbers, and certificate PDFs.
  - **Acceptance Criteria:** `CREDENTIALS.length === 9`; zero excluded issuers or raw IDs.
  - **Verification:** `npm run test:unit` (`content-validation.test.ts`) + `curl.exe` reachability check (`5/5` verification URLs returned HTTP `200`).
  - **Evidence / Blockers:** Created `src/data/credentials.ts` with `9` entries using safe kebab-case internal IDs and `5` public verification URLs; zero blockers.

- **`P3-T05`: Implement Build-Time Content Validation** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P3-T02`–`P3-T04`
  - **Scope:** Implement `src/data/validate.ts` asserting exact counts (4 projects, 9 credentials), unique slugs, non-empty required fields, zero `TODO`/`PENDING`, excluded-term guards (`Vityarthi`, `MATLAB`, `GitHub Resume Automation`, emojis), URL scheme checks, and asset/resume gates (`ARCHITECTURE.md` Section 8.3).
  - **Acceptance Criteria:** Validation fails fast on any inventory, privacy, or URL violation.
  - **Verification:** `npm run check` (`0` errors), `npm run test:unit` (`2` files, `11` passed), `npm run build` (runs `assertValidPortfolioContent({ mode: 'development' })` in `src/pages/index.astro`, `1` page built in `972 ms`), and `npm run test:integration` (`1` file, `2` passed).
  - **Evidence / Blockers:** Created `src/data/validate.ts` (distinguishing `development` vs strict `release` mode) and `tests/unit/content-validation.test.ts` (`8` positive/negative regression tests); connected build-time check in `src/pages/index.astro`. Missing screenshots (`P3-T06`) and unverified/missing sanitized resume (`P3-T08`) remain explicit `releaseBlockers`.

- **`P3-T06`: Select, Sanitize Copies, Optimize Images, and Author Alt/Captions** `[Mandatory]` `[Release Blocker]` `[Owner-Dependent]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P2-T04`, `P3-T03`
  - **Scope:** Copy only selected `17` screenshots and `3` logos (`Metadata.png` -> `tracelens.png`, `Nexis.png` -> `nexis.png`, `Aesora.png` -> `aesora.png`) from `../Portfolio-Assets/` into `src/assets/` (leaving all `38` screenshots, `3` logos, `9` cert PDFs, raw resume, and private docs untouched in `../Portfolio-Assets/`); crop/redact local Windows paths on `TraceLens` CLI, `Nexis`, and `Aesora` copies (omit `gui_history_tab.png` and unselected captures); strip EXIF/`tEXt`/`iTXt` metadata; optimize (`AVIF`/`WebP` via Astro `Image`, downscale EAD `3840px` -> `1600px` and `Nexis.png` `1250x1343` -> `256x275`); author descriptive `alt`, `<figcaption>`, gallery groups, ordering, and primary previews (`home-screen.png` for TraceLens) (`DESIGN.md` Section 11, `ARCHITECTURE.md` Section 15.2).
  - **Acceptance Criteria:** Sanitized copies crisp and path-free; originals unmodified; owner approves public asset set.
  - **Verification:** Visual inspection of all `20` sanitized copies, SHA-256 verification of all `20` originals (`0` mismatches), PNG metadata check (`[]` ancillary chunks), temporary Astro `Image` optimization check, `npm run check`, `npm run test:unit`, `npm run build`, and `npm run test:integration`.
  - **Evidence / Blockers:** `20` sanitized/optimized assets copied to `src/assets/` (`5,704,904` -> `2,368,377` bytes, `58.49%` reduction); `src/data/types.ts`, `src/data/projects.ts`, `src/data/asset-registry.ts`, `src/data/validate.ts`, and `tests/unit/content-validation.test.ts` updated; `CONTENT.md`, `DESIGN.md`, and `ARCHITECTURE.md` updated. **Owner Approval Recorded (2026-12-05):** Owner visually reviewed and approved all `17` sanitized screenshots and `3` logos for public portfolio use; `_verification.screenshotsApproved: true` set on all `4` projects in `src/data/projects.ts`. Zero blockers.

- **`P3-T07`: Verify and Prepare Self-Hosted WOFF2 Fonts and Licenses** `[Mandatory]` `[Release Blocker]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P2-T04`
  - **Scope:** Download official `Geist Sans` (`400`, `500`, `600`) and `IBM Plex Mono` (`400`, `500`, `600`) `WOFF2` files to `public/fonts/`; verify and retain `OFL-1.1` `OFL.txt` license files (`DESIGN.md` Section 4.5, `PRD.md` `DES-003`).
  - **Acceptance Criteria:** Self-hosted `WOFF2` and `OFL.txt` present in `public/fonts/`; zero external font CDNs.
  - **Verification:** `wOF2` header & length verification, `OFL-1.1` license inspection, `npm run check`, `npm run test:unit` (`tests/unit/fonts.test.ts`), `npm run build` (copied into `dist/fonts/`), and `npm run test:integration`.
  - **Evidence / Blockers:** Extracted `Geist Sans` (`400`, `500`, `600` + `OFL.txt`) from official `vercel/geist-font` `v1.9.2` (`geist-font-v1.9.2.zip`, SHA-256 `15f066d58dcb99fb10014a49913009fdaf41e464cfb8851a44b44e593c95d3d8`) and `IBM Plex Mono` (`400`, `500`, `600` + `OFL.txt`) from official `IBM/plex` `@ibm/plex-mono@2.5.0` (`ibm-plex-mono.zip`, SHA-256 `6d23f01257663d8cc49a0d64c22ced630b79e0e2a0ac08a0da86e9a38bbc481c`) into `public/fonts/geist-sans/` and `public/fonts/ibm-plex-mono/`. All `6` `WOFF2` headers (`wOF2`, `0x00010000`, exact lengths) and both `OFL-1.1` files verified; zero blockers.

- **`P3-T08`: Validate Owner-Supplied Public Resume PDF** `[Mandatory]` `[Release Blocker]` `[Owner-Dependent]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P2-T04`, `P3-T02`
  - **Scope:** Receive sanitized `Tanmay_Bhatnagar_Resume.pdf` (personal phone number removed) from owner into `public/`; run 11-point resume privacy checklist (`SECURITY.md` Section 14.1); record `lastUpdated` and set `sanitizedVerified: true` in `src/data/profile.ts`; obtain owner approval for public distribution.
  - **Acceptance Criteria:** Phone number absent in visual and `pdftotext` extraction; clean PDF metadata; selectable text intact; owner approved.
  - **Verification:** `PyPDF2` text/metadata/annotation/action/link extraction (`/OpenAction` verified benign `/GoTo` `/Fit`), SHA-256 source/public/dist parity (`7e2a95f6f443b8d697630acac9d601ac1e799f9ada646a70ff7da0bac90c1f39`), loopback HTTP `200` (`application/pdf`, `142,846` bytes), `npm run test:unit`, and `npm run test:e2e`.
  - **Evidence / Blockers:** Owner visually reviewed `public/Tanmay_Bhatnagar_Resume.pdf` (`1` page, `142,846` bytes), confirmed `December 5, 2026` as `lastUpdated`, and approved it for public portfolio use (`2026-12-05`); `sanitizedVerified: true` and `publicationApproved: true` set in `src/data/profile.ts`, `CONTENT.md` updated, and `Header.astro`/`MobileNav.astro`/`Hero.astro` resume links activated. Final homepage `Resume.astro` View/Download controls and terminal `resume` command checks remain tracked in `P4-T06`, Phase 6, and Phase 8. Zero blockers.

---

### Phase 4 — Core Website Implementation

- **`P4-T01`: Global Styling, Design Tokens, Typography, and Layout Foundations** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P2-T04`, `P3-T07`
  - **Scope:** Implement `src/styles/tokens.css` (exact 8 `Midnight Terminal` hex tokens) and `src/styles/global.css` (`@font-face` `font-display: swap`, `Geist Sans` + `IBM Plex Mono`, `:focus-visible` `2px solid #7AA2F7`, `prefers-reduced-motion`, `scroll-margin-top`, `68ch` prose measure) (`DESIGN.md` Sections 3–5).
  - **Acceptance Criteria:** Only approved 8 tokens used; `#1F2A37` decorative-only; `#7AA2F7` buttons use `#0B0F14` text; zero emojis/gradients/glows.
  - **Verification:** CSS inspection, `npm run check`, `npm run build`, `npm run test:integration`, and Playwright computed-style + `document.fonts.ready` verification.
  - **Evidence / Blockers:** Updated `src/styles/tokens.css` and `src/styles/global.css` with exact `8` hex tokens, `6` self-hosted `@font-face` rules (`font-display: swap`), `.skip-link`, `.container-editorial` (`1200px`), `.prose-editorial` (`68ch`), `.btn-primary`/`.btn-secondary`, `:focus-visible`, `scroll-margin-top`, and `prefers-reduced-motion`. Full-site accessibility and CLS remain pending Phase 8.

- **`P4-T02`: Base Layout, Header, Accessible Mobile Navigation, and Footer** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P3-T02`, `P4-T01`
  - **Scope:** Implement `BaseLayout.astro` (landmarks, skip link, font preloads), `Header.astro`, `MobileNav.astro` (`44x44px` trigger, `aria-expanded`, `Escape` close & focus return), and `Footer.astro` (`DESIGN.md` Sections 6.2, 7).
  - **Acceptance Criteria:** Conventional navigation works without terminal JS; keyboard and mobile drawer accessible.
  - **Verification:** `npm run check` (`23` files, `0` errors), `npm run test:unit` (`4` files, `16` passed), `npm run build` (`1` page in `1.53 s`), `npm run test:integration` (`1` file, `2` passed), and `npm run test:e2e` (`16` passed across `1280x720`, `768x1024`, `390x844`, `360x800`, including `javaScriptEnabled: false` `<noscript>` fallback, `prefers-reduced-motion: reduce`, `Geist Sans` `400`/`600` + `IBM Plex Mono` `400` `document.fonts` decoding, and loopback PDF HTTP `200`).
  - **Evidence / Blockers:** Created `src/lib/links.ts`, `src/layouts/BaseLayout.astro`, `src/components/layout/Header.astro`, `src/components/layout/MobileNav.astro`, and `src/components/layout/Footer.astro`; integrated into `src/pages/index.astro`. Desktop nav uses `lg:` (`1024px`) breakpoint so `768px` tablet avoids horizontal overflow. Direct Resume PDF links remain gated on `RESUME_METADATA.sanitizedVerified && RESUME_METADATA.publicationApproved` (`Resume (Pending)` badge shown while `publicationApproved: false`).

- **`P4-T03`: Hero Section and Initial Static Terminal Presentation** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P3-T02`, `P4-T02`
  - **Scope:** Implement `Hero.astro` (Option A: intro left, terminal mount right on desktop; stacked on tablet/mobile) with approved copy, `Explore Projects` / `View Resume` CTAs, and SSR-rendered initial terminal preview (`whoami`, `ls projects/`) (`DESIGN.md` Section 8).
  - **Acceptance Criteria:** Essential hero content and initial terminal output paint in static HTML without JS.
  - **Verification:** `npm run check`, `npm run build`, `npm run test:integration` (`dist/index.html` contains `whoami`, `ls projects/`, `tracelens/`), and Playwright `javaScriptEnabled: false` check across all `4` viewports.
  - **Evidence / Blockers:** Implemented `src/components/sections/Hero.astro` with Option A `6:6` desktop grid, approved copy, `Explore Projects` (`/#projects`), `View Resume` (`/Tanmay_Bhatnagar_Resume.pdf`), `GitHub`/`LinkedIn` links, and non-interactive static terminal preview. Zero blockers.

- **`P4-T04`: About and Selected Projects Sections** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P3-T02`, `P3-T03`, `P4-T02` (`P3-T06` Complete)
  - **Scope:** Implement `About.astro` (`4:8` split) and `SelectedProjects.astro` (`TraceLensShowcase.astro` full-width `5:7` prominence with `home-screen.png` without repeated "flagship" labels + 3-column `ProjectCard.astro` for Nexis, Aesora, EAD with `Research Prototype · Mock Inference Only` badge) (`DESIGN.md` Sections 6.2, 9).
  - **Acceptance Criteria:** Exact homepage sequence (`About` before `Selected Projects`); discrete accessible links (no card-wrapping `<a>`).
  - **Verification:** `npm run test:integration` (`dist/index.html` section & project order, AVIF/WebP `<Picture />` assets) and Playwright E2E visual/DOM checks (`home-screen.png` preview, EAD badge, zero overflow).
  - **Evidence / Blockers:** Implemented `src/components/sections/About.astro`, `src/components/sections/SelectedProjects.astro`, `src/components/projects/TraceLensShowcase.astro`, and `src/components/projects/ProjectCard.astro` with `Case study (Phase 5)` non-link badges until Phase 5 routes exist. Zero blockers.

- **`P4-T05`: Technical Skills, Professional Experience, and Education Sections** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P3-T02`, `P4-T02`
  - **Scope:** Implement `Skills.astro` (5 categories including owner-consolidated Cybersecurity & Forensics umbrella terms, no percentages), `Experience.astro` (`ServiceNow Virtual Intern` with `Virtual Internship / Training Program` label), and `Education.astro` (VIT Bhopal B.Tech CSE Cybersecurity & Digital Forensics) (`DESIGN.md` Section 12).
  - **Acceptance Criteria:** Accurate factual records; clean `4:8` editorial rows and semantic `<ul>` lists.
  - **Verification:** `npm run test:unit` (`16` passed, including consolidated VAPT/Offensive/Network/Application & Software Security checks), `npm run test:integration`, and Playwright E2E checks (`16` passed across `4` viewports).
  - **Evidence / Blockers:** Updated `src/data/background.ts` and `CONTENT.md` with the `4` owner-approved Cybersecurity & Forensics umbrella terms; implemented `src/components/sections/Skills.astro`, `src/components/sections/Experience.astro`, and `src/components/sections/Education.astro`, and integrated all Batch 4.2 sections into `src/pages/index.astro`. Zero blockers.

- **`P4-T06`: Certifications & Credentials, Resume, and Contact Sections** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P3-T02`, `P3-T04`, `P3-T08`, `P4-T02`
  - **Scope:** Implement `Credentials.astro` (9 entries, 5 `Verify` links, no raw IDs/roll numbers/PDFs), `Resume.astro` (`<section id="resume">`, View + Download PDF), and `Contact.astro` (`<section id="contact">`, `mailto:`, GitHub, LinkedIn; no contact form or phone) (`DESIGN.md` Sections 12.3, 13).
  - **Acceptance Criteria:** Distinct `#resume` and `#contact` landmarks; `44x44px` touch targets; `rel="noopener noreferrer"` on external links.
  - **Verification:** `npm run check` (`35` files, `0` errors), `npm run test:unit` (`4` files, `16` passed), `npm run build` (`2` pages in `2.16 s`), `npm run test:integration` (`1` file, `3` passed), and `npm run test:e2e` (`35` passed across `7` viewports, including `Download Resume (PDF)` event + SHA-256 `7e2a95f6f443b8d697630acac9d601ac1e799f9ada646a70ff7da0bac90c1f39` match).
  - **Evidence / Blockers:** Implemented `src/components/sections/Credentials.astro` (`9` entries, `5` `Verify` links), `src/components/sections/Resume.astro` (`sanitizedVerified && publicationApproved` gated, `December 5, 2026`), and `src/components/sections/Contact.astro` (`mailto:`, GitHub, LinkedIn), integrated into `src/pages/index.astro`. Zero blockers.

- **`P4-T07`: Custom 404 Page and Responsive/Accessibility Refinement** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P4-T02`–`P4-T06`
  - **Scope:** Implement `src/pages/404.astro` (`noindex`, recovery links to `/` and `/#projects`) and refine responsive spacing/reflow across `320px`, `360px`, `390px`, `768px`, `1280px+`.
  - **Acceptance Criteria:** All 11 homepage sections + 404 match `DESIGN.md` with zero horizontal overflow.
  - **Verification:** `npm run build` (`dist/404.html`), `npm run test:integration` (`noindex, nofollow`, recovery links), and `npm run test:e2e` (`35` passed across `1440x900`, `1280x720`, `1024x768`, `768x1024`, `390x844`, `360x800`, and `320x568` including JS-disabled `<noscript>` check).
  - **Evidence / Blockers:** Implemented `src/pages/404.astro` and applied Batch 4.2 refinements (`loading="lazy"` on below-the-fold `TraceLensShowcase`, removed `Case study (Phase 5)` and `Phase 6` dev labels, moved `<noscript>` mobile nav below the `56px` header bar for `320px` zero-overflow). Live Cloudflare Pages HTTP `404` status and full WCAG 2.2 AA / Lighthouse / CLS audits remain tracked in Phase 8 and Phase 10. Zero blockers.

- **Owner Revision — Batch 4.4 (`Hybrid Multi-Page Architecture, Functional Terminal, Audited Skills & Certificate Previews`)**
  - **Historical status** — Implemented, later included in production.
  - **Scope:** Implemented macOS-inspired interactive React terminal (`InteractiveTerminal.tsx` + `src/lib/terminal/*`, `client:idle`, 15 mandatory + safe shell commands, SSR initial `whoami` & `ls projects/`, `sessionStorage` bounded history, `Tab` non-trap), dedicated static routes (`/about`, `/projects`, `/skills`, `/experience`, `/credentials`, `/contact`) with `aria-current="page"`, expanded About (`ABOUT_CONTENT`), audited skills (`src/data/background.ts`), Experience `View Internship Certificate` link, and out-of-repo sanitized certificate previews (`scratch/p4-4-cert-review.html`).
  - **Blockers:** Sanitized certificate image previews await explicit owner approval before copying into `src/assets/credentials/`. Individual `/projects/<slug>` case study routes remain Phase 5.

- **Owner Revision — Batch 4.4.1 (`Curated Skills & Equal-Sized Project Cards`)**
  - **Historical status** — Implemented, later included in production.
  - **Scope:** Curated `SKILL_GROUPS` across all 5 categories (removing routine supporting dependencies from general Skills while preserving them in project records; omitted `PyExifTool` due to lack of project evidence since TraceLens uses `piexif`), replaced `Full Skill Matrix` with `View Technical Skills`, aligned homepage/Skills page/terminal `skills` command, standardized `ProjectCard.astro` with full-height flex-column layout, bottom-aligned action bar (`mt-auto`), `16:10` `object-contain` screenshot container, and restored `loading="lazy"` on below-the-fold project previews with reliable Playwright decode verification.
  - **Blockers:** Same as Batch 4.4 (certificate previews awaiting owner approval; `/projects/<slug>` case studies in Phase 5).

- **Owner Revision — Batch 4.4.2 (`Technical Skills Card Alignment`)**
  - **Historical status** — Implemented, later included in production.
  - **Scope:** Replaced `items-start` on `#skills` ([Skills.astro](src/components/sections/Skills.astro)) and `/skills` ([skills.astro](src/pages/skills.astro)) with a 6-column desktop (`3+2`: `lg:col-span-2` on row 1, `lg:col-span-3` on row 2), 2-column tablet (`2+2+1`: `md:col-span-1` on cards 1–4, `md:col-span-2` on card 5), and single-column mobile grid using `items-stretch` and `h-full` with zero hardcoded heights or content changes.
  - **Blockers:** Same as Batch 4.4 (certificate previews awaiting owner approval; `/projects/<slug>` case studies in Phase 5).

- **Owner Revision — Batch 4.4.3 (`Approved Certificate Gallery Integration & Global Action Button System`)**
  - **Status:** `Complete`
  - **Scope:** Imported all 9 owner-approved sanitized certificate previews (`src/assets/credentials/*.png`, SHA-256 verified against `scratch/certs_sanitized/`), registered `CREDENTIAL_ASSETS` in [asset-registry.ts](src/data/asset-registry.ts), populated `certificatePreview` metadata in [credentials.ts](src/data/credentials.ts), built the `3 × 3` visual gallery on `/credentials` ([credentials.astro](src/pages/credentials.astro)) with accessible native `<dialog>` viewer ([CertificateDialog.astro](src/components/credentials/CertificateDialog.astro)) and `<noscript>` fallback, preserved concise `/` overview and Experience `View Internship Certificate` anchor, and implemented the Global Action Button Design System (`btn-primary`, `btn-secondary`, `btn-external`, `btn-verify`, `btn-compact`, `btn-terminal`, [ActionLink.astro](src/components/ui/ActionLink.astro)).
  - **Verification:** `npm run check` (`51 files: 0 errors`), `npm run test:unit` (`21 passed`), `npm run build` (`8 pages`, `48` optimized images), `npm run test:integration` (`4 passed`), `npm run test:e2e` (`56 passed` across all `7` viewports), `dist/` privacy check clean.
  - **Tracker Note:** Original mandatory baseline remains `31/60` (`51.67%`); `/projects/<slug>` case studies remain Phase 5.

---

### Phase 5 — Project Case Studies

- **`P5-T01`: Shared Static Project Route Generation and Case Study Layout** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P3-T03`, `P4-T02` (screenshot integration & visual acceptance gated by `P3-T06`)
  - **Scope:** Implement `src/pages/projects/[slug].astro` (`getStaticPaths()` restricted to 4 approved slugs), `CaseStudyMeta.astro`, and `ScreenshotGallery.astro` (responsive figures, captions, native `<dialog>` full-size lightbox with `Escape` close) (`ARCHITECTURE.md` Sections 6–7, `DESIGN.md` Section 10).
  - **Acceptance Criteria:** Generates exactly 4 static case study routes; all 12 `FR-005` fields rendered cleanly on desktop and mobile.
  - **Verification:** `npm run check` (`59 files: 0 errors`), `npm run build` (`12` static HTML pages, `96` optimized images), `npm run test:integration` (`5 passed`), and `npm run test:e2e` (`65 passed`, `12` intentionally skipped).
  - **Evidence / Blockers:** Created `src/pages/projects/[slug].astro`, `CaseStudyHeader.astro`, `CaseStudyMeta.astro`, `ArchitectureDiagram.astro`, `ScreenshotGallery.astro`, `ScreenshotDialog.astro`, and `ProjectNavigation.astro`; zero blockers.

- **`P5-T02`: TraceLens Case Study (`/projects/tracelens`)** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P5-T01`
  - **Scope:** Render TraceLens case study with deeper technical detail, sanitized GUI/CLI screenshots, `225 passed` historical test qualification, local SQLite/write-back limitations, and MIT/repo/release (`v2.0.0-cli`) links (`CONTENT.md` 7.1).
  - **Acceptance Criteria:** All 12 fields accurate; zero local Windows paths in screenshots; no repeated "flagship" labels.
  - **Verification:** `npm run test:integration` and Playwright E2E + visual review of `p5-desktop-tracelens.png`, GUI/CLI galleries, and `p5-mobile-tracelens.png`.
  - **Evidence / Blockers:** Renders 4-layer `ServiceContainer` architecture, 7 approved screenshots (`Application Overview` + 2x2 `Featured GUI Preview` + 2-col `Featured CLI Preview`), historical `225 passed` qualification, and local SQLite/write-back/`TraceAi` stub disclosures; zero blockers.

- **`P5-T03`: Nexis Case Study (`/projects/nexis`)** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P5-T01`
  - **Scope:** Render Nexis case study with sanitized CLI screenshots, `186 @Test methods` historical qualification, unsigned JSON/WatchService limitations, and repo/release (`v1.0.0`) links (`CONTENT.md` 7.2).
  - **Acceptance Criteria:** All 12 fields accurate; sanitized screenshots; historical test note explicit.
  - **Verification:** `npm run test:integration` and Playwright E2E + visual review of `p5-desktop-nexis.png`.
  - **Evidence / Blockers:** Renders 3-layer `com.nexis` architecture distinguishing recursive baseline scanning from top-level `WatchService` monitoring, 4 approved CLI screenshots (`integrity-violations.png` primary), historical `186 @Test methods` qualification, and unsigned JSON/symlink/overflow limitations; zero blockers.

- **`P5-T04`: Aesora Case Study (`/projects/aesora`)** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P5-T01`
  - **Scope:** Render Aesora case study with sanitized CLI screenshots, `8 test functions / 13 assertions` historical qualification, explicit non-audited cryptographic disclosure, known limitations, and repo/release (`Aesora-v1-0-0`) links (`CONTENT.md` 7.3).
  - **Acceptance Criteria:** Never claims independent audit or production-ready crypto; all 12 fields accurate.
  - **Verification:** `npm run test:integration` and Playwright E2E + visual review of `p5-desktop-aesora.png` and `p5-320px-aesora.png`.
  - **Evidence / Blockers:** Renders 4-layer C++17/OpenSSL `EVP` architecture, exact recorded cryptographic parameters, prominent `#F7768E` disclosure (`Aesora has not undergone an independent professional cryptographic security audit.`), 3 approved CLI screenshots, historical `8 test functions (13 assertions)` qualification, and `0 bytes` plaintext size bug disclosure; zero blockers.

- **`P5-T05`: Explainable Autism Detection Case Study (`/projects/explainable-autism-detection`)** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P5-T01`
  - **Scope:** Render EAD case study with `3` owner-approved (`P3-T06`) privacy-cleared UI screenshots, `126 pytest + 7 node --test` historical qualification, explicit **research prototype**, **mock inference (`MODEL_MODE=mock`)**, and **non-clinical** disclosures (`PRD.md` `FR-006`, `CONTENT.md` 7.4).
  - **Acceptance Criteria:** Zero clinical/diagnostic efficacy claims; live demo link included only if workflow verified (`P8-T05`).
  - **Verification:** `npm run test:integration` and Playwright E2E + visual review of `p5-desktop-explainable-autism-detection.png`.
  - **Evidence / Blockers:** Renders `#F7768E` `Research Prototype · Mock Inference Only` disclosure, 4-layer React/FastAPI/Docker architecture, implemented vs. research scope distinction, 3 approved screenshots, and historical `126 pytest + 7 node --test` qualification; full live Render browser workflow verification remains an explicit pending `P8-T05` release gate.

- **`P5-T06`: Case Study Links, Internal Navigation, and Direct-Access Verification** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P5-T02`–`P5-T05`
  - **Scope:** Verify `Back to Projects` (`/projects`), `Previous Project` / `Next Project` cycling, `View Case Study` links on `/` and `/projects`, terminal `/projects/<slug>` routing, external repo/release/demo links (`rel="noopener noreferrer"`), and direct URL access / browser refresh across all 4 routes (`ARCHITECTURE.md` Section 6.2).
  - **Acceptance Criteria:** All 4 routes return HTTP 200 on direct access/refresh; zero broken internal links.
  - **Verification:** `npm run test:unit` (`21 passed`), `npm run test:integration` (`5 passed`), and `npm run test:e2e` (`65 passed`, `12` skipped across `7` viewports, including direct access, reload, `404` invalid slug, no-JS fallback, and terminal `open tracelens`).
  - **Evidence / Blockers:** Updated `TraceLensShowcase.astro`, `ProjectCard.astro`, and `src/lib/terminal/handlers.ts` to link to `/projects/<slug>`; zero blockers.

- **Owner Revision — Batch 5.2 (`UI, Iconography, Credential Scope & Interaction Refinements`)**
  - **Status:** `Complete`
  - **Scope:** Reduced public credentials from `9` to `6` (removing the 3 NPTEL records and `src/assets/credentials/nptel-*.png` implementation copies while retaining 5 verification URLs and all 9 private PDFs in `../Portfolio-Assets/`); fixed homepage `About` spacing and removed `Engineering Philosophy` (`src/pages/about.astro`, `src/data/profile.ts`, `src/data/types.ts`, `src/data/validate.ts`); repaired `Back to top` by moving `#top` from sticky `<header>` to document root in `BaseLayout.astro`; removed `Midnight Terminal · Technical Editorial` from `Footer.astro`; aligned mobile `TraceLensShowcase.astro` to image-first order; removed visible screenshot dimension labels in `ScreenshotGallery.astro`; made certificate preview images clickable `<button>` triggers with body scroll lock and double-click guard in `CertificateDialog.astro` and `ScreenshotDialog.astro`; updated `Verify` intro text to `#7AA2F7`; redesigned `Contact.astro` (`Get in touch` structured rows + `Copy Email` via Clipboard API, zero forms/Formspree) and `/contact`; added `src/components/ui/Icons.astro` inline SVG iconography and CSS motion tokens + `@view-transition` + `prefers-reduced-motion: reduce` support; reconciled `PRD.md`, `CONTENT.md`, `DESIGN.md`, `ARCHITECTURE.md`, `SECURITY.md`, `AGENTS.md`, and `README.md`.
  - **Historical checkpoint** — The mandatory task count was `37/60` (`61.67%`; `5/10` phases complete). Phases 6–8 followed this checkpoint.

- **Owner Revision — Batch 5.3 (`Final Visual and Interaction Polish`)**
  - **Status:** `Complete`
  - **Scope:** Corrected homepage `Experience.astro` heading/action spacing (`>= 20px`); centered `InteractiveTerminal.tsx` title via 3-column grid and stabilized terminal height across `clear`, short commands, and long scrollable output; updated `--radius-control` to `8px`; updated TraceLens release destination to `https://github.com/Tanmay-Bhatnagar22/TraceLens/releases` (`View Releases`); simplified `Footer.astro` to owner attribution and `Back to top`; refined `about.astro` `What I Build` to `Selected Work` editorial rows; made project screenshots clickable and zoomable (`100%`/`150%`/`200%` + double-click toggle + keyboard controls) in `ScreenshotGallery.astro` and `ScreenshotDialog.astro` with full-width gallery layout and compact `#explore` repository note; and switched Aesora `Audit status` and EAD `Current development scope` / `Academic Research Prototype` disclosures to neutral styling aligning secondary desktop project card screenshots.
  - **Historical checkpoint** — The mandatory task count was `37/60` (`61.67%`; `5/10` phases complete). Phases 6–8 followed this checkpoint.

- **Owner Revision — Batch 5.4 (`Final Targeted UI Corrections`)**
  - **Status:** `Complete`
  - **Scope:** Eliminated nested `<dialog>` overflow in `ScreenshotDialog.astro` so 100% zoom fits dynamically inside the bounded viewport and `150%`/`200%` zoom pans inside a single `.screenshot-viewport` with scoped hidden scrollbar chrome; removed `Direct Channels · Static Portfolio` eyebrow from `src/pages/contact.astro`; updated `--radius-control` to `12px` (retaining `6px` for terminal quick-command/inline controls and tech tags, `8px` for cards/dialogs); and switched `ProjectCard.astro` preview `<Picture>` to `loading="eager"` so below-the-fold EAD previews decode reliably on `/projects`.
  - **Historical checkpoint** — The mandatory task count was `37/60` (`61.67%`; `5/10` phases complete). Phases 6–8 followed this checkpoint.

- **Owner Revision — Batch 5.5 (`Technical Storytelling and Interactive Case Studies`)**
  - **Status:** `Complete`
  - **Scope:** Implemented interactive component-topology architecture explorers (`ArchitectureDiagram.astro` + `src/data/project-architecture.ts`, 29 nodes across all 4 case studies) using native `<details>`/`<summary>` disclosures and progressive-enhancement jump links; added 12 evidence-backed Engineering Decision Records (`EngineeringDecisions.astro` + `src/data/engineering-decisions.ts`, 3 per project) distinguishing documented choices from objective architectural analysis; and added shared responsive `On This Page` quick navigation (`CaseStudyNavigation.astro` + `src/data/case-study-sections.ts`) with `IntersectionObserver` active-section highlighting and mobile collapsible `<details>`.
  - **Verification:** `npm run check` (`69 files: 0 errors, 0 warnings`), `npm run test:unit` (`23 passed`), `npm run build` (`12` pages), `npm run test:integration` (`5 passed`), `npm run test:e2e` (`119 passed, 42 skipped` across `7` Chromium viewports), `git diff --check` clean; production CSP (`P7-T04`), live EAD workflow (`P8-T05`), and full Lighthouse/WCAG audit (`P8-T04`) remain pending in Phases 7–8.
  - **Historical checkpoint** — The mandatory task count was `37/60` (`61.67%`; `5/10` phases complete). Phases 6–8 followed this checkpoint.

- **Owner Revision — Batch 5.6 (`Metadata Privacy Lab` — Final Planned Major Feature for `v1.0.0`)**
  - **Status:** `Complete`
  - **Scope:** Implemented the TraceLens-exclusive educational Metadata Privacy Lab (`MetadataPrivacyLab.astro`, `src/data/metadata-privacy-lab.ts`, `src/lib/metadata-privacy-lab.ts`) on `/projects/tracelens#metadata-privacy-lab` with three synthetic samples (`Image`, `Document`, `Audio`), expandable `<details>` field explanations, derived counters (`Example fields`, `Sensitive fields remaining`, `Fields removed`), idempotent `Simulate sanitization` and `Reset example` actions, accessible `role="status"` completion feedback, safe focus handoff, `<noscript>` static educational fallback, and TraceLens-only `CaseStudyNavigation` entry. Reconciled Batch 5.5 `TASKS.md` tracking, `NEXIS-03` persistence wording, and `batch-5-4.spec.ts` unused `vpWidth` hint. Engineering Notes, Engineering Journal, blogs, command palettes, and contact forms remain excluded.
  - **Historical checkpoint** — The mandatory task count was `37/60` (`61.67%`; `5/10` phases complete). Phases 6–8 followed this checkpoint.

- **Owner Revision — Batch 5.7 (`Consolidated Phase 5 Verification, Feature Freeze & Git Checkpoint Preparation`)**
  - **Historical status** — Phase 5 checkpoint recorded in Git.
  - **Scope:** Consolidated audit of Batches 5.1–5.6: verified `main` at `629c6c5c51acfa1ae5c72c7910e0ddf84108b6b4` with `0` staged changes, `42` tracked modifications (`3` approved NPTEL PNG deletions, `39` modified files), and `23` untracked files (`5,261` lines, `209,932` bytes; `0` BOM/CRLF/trailing-whitespace/conflict defects); verified all `35` retained protected assets (`17` screenshots, `3` logos, `6` cert previews, `6` WOFF2, `2` OFL, `1` resume PDF) plus `package.json` and `package-lock.json` hashes unchanged; audited `Icons.astro` SVG provenance (custom/hand-authored inline SVGs + GitHub/LinkedIn marks; third-party attribution verification recommended before release if any paths were adapted), `dist/` (`12` HTML pages, `718,458` B HTML, `8,923,113` B total, `0` leaks), CSP compatibility inventory, and `42` justified `Desktop Chromium`-scoped E2E skips.
  - **Feature Freeze:** `Portfolio v1.0.0` feature scope is frozen after Batches 5.1–5.6; pre-release changes are restricted to verified defects, security/accessibility/content/performance fixes, documentation corrections, and remaining mandatory roadmap tasks (`Phases 6–10`). Deployment followed in Phase 9.
  - **Historical checkpoint** — The mandatory task count was `37/60` (`61.67%`; `5/10` phases complete). Phases 6–8 followed this checkpoint. No `git add`, `git commit`, `git push`, or deployment occurred.

- **Owner Revision — Batch 5.8 (`Final Owner Acceptance Corrections`)**
  - **Historical status** — Included in the subsequent release.
  - **Scope:** Addressed three owner-reported discrepancies within frozen feature scope: (1) replaced grouped expandable architecture cards in `ArchitectureDiagram.astro` with project-specific connected component diagrams (HTML/CSS Grid + static SVG connectors with directional arrowheads and trust boundaries), direct `<button>` node selection (`aria-pressed`), a single shared component-inspection panel, and `<noscript>` fallback disclosures across all 29 nodes; (2) separated `CaseStudyNavigation.astro` from `CaseStudyMeta.astro` into an independent sticky left-side `ON THIS PAGE` borderless editorial navigator at `>= 1280px` (`xl:`) while preserving full-width screenshot galleries and compact `<details>` navigation below `1280px`; (3) removed the duplicate standalone owner name from `Footer.astro`, retaining only `© 2026 Tanmay Bhatnagar` and `Back to top`; and investigated blank screenshot previews (confirmed caused by `loading="lazy"` on below-the-fold screenshots when full-page captures run without prior scrolling).
  - **Historical checkpoint** — The mandatory task count was `37/60` (`61.67%`; `5/10` phases complete). Phases 6–8 followed this checkpoint. Existing staged Phase 5 checkpoint tree preserved; new corrections remain unstaged pending owner visual acceptance.

---

### Phase 6 — Interactive Terminal

> **Owner Revision — Batch 6.1 & 6.2 (`Audit & Specification Reconciliation`):**
> - **Batch 6.1 Audit:** Read-only requirements and implementation audit completed; identified 15-vs-19 command spec conflict, `isValidPersistedCommand()` cross-command validation gap, and `InteractiveTerminal.tsx` accessibility/progressive-enhancement gaps (`aria-expanded`, `aria-live` scope, `aria-describedby`/helper text, pre-hydration input guard).
> - **Batch 6.2 Owner Decisions:** Authorized retaining the **19-command** allowlist (`15` mandatory + `about`, `cd`, `pwd`, `projects`) and supported virtual-directory/file/route forms (Decision A); preserving the terminal-specific palette, macOS-inspired header bar, and `tanmay@portfolio — zsh` simulated title (Decision B); preserving `26rem`/`416px` mobile compact, `30rem`/`480px` desktop, and `34rem`/`544px` mobile expanded heights (Decision C); and preserving immediate initial output without typing animation, existing error format, and native `Shift+Tab` (Decision D). Interface/accessibility fixes (`aria-expanded`, dedicated `aria-live` status region, `aria-describedby`/hint, pre-hydration guard, reflow CSS) are scoped to Batch 6.3.
> - **Batch 6.3.1 Corrective Checkpoint:** Owner approved updating terminal input placeholder to `#94A3B8` (`7.26:1` against `#0E131B`) and interactive terminal control borders (`terminal-height-toggle`, suggestion chips, quick-command buttons) to `#64748B` (`>= 3.48:1` against adjacent `#0B0F14`/`#111722`/`#161F2E`), while preserving decorative borders at `#1E293B` and reconciling Playwright teardown/coverage evidence.
> - **Batch 6.3.2 Final Refinements:** Owner approved simplifying `certifications` terminal output to a concise text-only inventory of the 6 verified credentials followed by the single `Open /credentials` button (preserving verification URLs in data and on `/credentials`), and visually hiding the terminal output scrollbar (`.terminal-scrollback`) while preserving wheel, touch, and keyboard scrolling (`tabIndex={0}`).
> - **Batch 6.4 & 6.5.1 Closure:** Owner visually accepted the final terminal design (terminal design freeze active). Consolidated Batch 6.4 verification passed (`npm run check`: `77` files, `0` errors; `29` unit + `5` integration + `167` E2E = `201` passing, `71` intentional skips, `0` failures; `12` pages built). All 5 mandatory Phase 6 tasks (`P6-T01`–`P6-T05`) are formally closed below (`42/60`, `70.00%`, `6/10` phases complete). Manual AT/SR checks (`NVDA`/`VoiceOver`), physical-device touch scrolling, 200% zoom, and Lighthouse remain deferred to Phase 8; Git checkpoint (`Batch 6.5.2`) awaits separate owner authorization.

- **`P6-T01`: Terminal Types and Shared Public Content Payload** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P3-T01`–`P3-T04`
  - **Scope:** Implement `src/lib/terminal/types.ts` and `buildTerminalPayload()` stripping `_verification` and full prose so terminal and UI share one content source (`ARCHITECTURE.md` Sections 9–10).
  - **Acceptance Criteria:** Only public fields serialized to `InteractiveTerminal.tsx`; strict TypeScript types.
  - **Verification:** `npm run check`, `npm run test:unit`, and fresh `dist/index.html` `<astro-island>` payload inspection.
  - **Evidence / Blockers:** Strict TypeScript checks passed (`77` files, `0` errors); `buildTerminalPayload()` verified against shared `src/data/*` sources; fresh `dist/index.html` inspected (`1` homepage `client:idle` island, `4` approved projects, `6` approved public credentials, zero `_verification` metadata, zero unnecessary case-study prose, zero private records/local paths/secrets). Zero blockers.

- **`P6-T02`: Deterministic Parser, 19-Command Registry, Handlers, and Safe Navigation** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P6-T01`
  - **Scope:** Implement `parser.ts` (trim, collapse spaces, lowercase match, `128`-char max, strip `[\x00-\x1F\x7F]`), `registry.ts` (19 owner-approved commands via `ReadonlyMap`), `handlers.ts` (all 19 commands + safe error messages), and validated navigation mapping (`/projects/<slug>`, approved internal routes, and static external links) (`PRD.md` `TERM-005`, `SECURITY.md` Section 7).
  - **Acceptance Criteria:** Exactly 19 top-level commands supported; prototype keys rejected; zero `eval`/`Function`/`fetch`/shell execution.
  - **Verification:** `npm run test:unit` (`tests/unit/terminal.test.ts`), `tests/e2e/smoke.spec.ts`, and `tests/e2e/terminal-accessibility.spec.ts`.
  - **Evidence / Blockers:** Exact `19`-command `ReadonlyMap` allowlist (`15` mandatory capabilities + `about`, `cd`, `pwd`, `projects`) verified; prototype keys (`__proto__`, `constructor`, `toString`, `valueOf`, `hasOwnProperty`) rejected; whitespace/control-char normalization, `128`-char cap, overlength execution/persistence rejection, command-specific argument validation, virtual navigation, safe link validation, and zero arbitrary shell/JS execution verified. Zero blockers.

- **`P6-T03`: Autocomplete Logic and Validated Session History Storage** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P6-T02`
  - **Scope:** Implement `autocomplete.ts` (prefix matching for 19 commands, 4 slugs, virtual files/dirs, and approved `open` targets) and `sessionStorage` (`portfolio_term_history`, max `50` validated normalized commands, command-specific `isValidPersistedCommand()`, `try/catch` + schema validation, in-memory fallback) (`SECURITY.md` Section 8).
  - **Acceptance Criteria:** Invalid/malformed inputs and invalid cross-command combinations never persisted; corrupted storage resets cleanly without throwing.
  - **Verification:** `npm run test:unit` (`tests/unit/terminal.test.ts`) and `tests/e2e/terminal-accessibility.spec.ts`.
  - **Evidence / Blockers:** Bounded command/project-prefix autocomplete verified; `portfolio_term_history` `50`-command FIFO cap, command-specific persistence validation (rejecting invalid inputs and cross-command combinations), corrupted JSON/wrong-schema/non-string/oversized/tampered handling, throwing `window.sessionStorage` getter handling, and graceful in-memory fallback verified. Zero blockers.

- **`P6-T04`: React Terminal Interface (`InteractiveTerminal.tsx`)** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P4-T03`, `P6-T02`, `P6-T03`
  - **Scope:** Implement `InteractiveTerminal.tsx` with single SSR initial output (`whoami`, `ls projects/`), `client:idle` hydration, `200`-block FIFO scrollback, mobile compact/expand toggle (`aria-expanded`, `26rem`/`34rem`/`30rem`), non-trapping keyboard (`Tab` / `ArrowRight` / clickable chips, `Shift+Tab`, `Escape`, `Up/Down`), no auto-focus, dedicated `aria-live="polite"` status region, `aria-describedby` + visible shortcut hint, pre-hydration input guard, and immediate initial render (`DESIGN.md` Section 8.4, `ARCHITECTURE.md` Sections 10–12).
  - **Acceptance Criteria:** Plain-text React rendering only (no `dangerouslySetInnerHTML`); zero horizontal overflow; accessible without trapping `Tab`.
  - **Verification:** `npm run check`, `npm run build`, `tests/e2e/terminal-accessibility.spec.ts`, and `tests/e2e/smoke.spec.ts`.
  - **Evidence / Blockers:** Initial SSR `whoami`/`ls projects/` output, homepage-only `client:idle` island, immediate render without typing animation, `200`-block FIFO eviction, pre-hydration disabled guard, no initial autofocus, mobile `aria-expanded`/`aria-controls` (`416px`/`544px` mobile, `480px` desktop), dedicated `sr-only` `aria-live="polite"` status region, visible keyboard hint + `aria-describedby`, non-trapping keyboard (`Tab`/`Shift+Tab`/`Escape`/`ArrowRight`/chips/`Up`/`Down`), approved contrast (`#94A3B8` placeholder, `#64748B` interactive borders, `#1E293B` decorative borders), concise 6-item `certifications` output + `Open /credentials` button, hidden `.terminal-scrollback` scrollbar with preserved scrolling, no-JS fallback, and `320px`–`1440px` zero-overflow verified; owner visual acceptance recorded. Manual `NVDA`/`VoiceOver`, physical-device touch scrolling, and 200% zoom remain deferred to Phase 8. Zero blockers.

- **`P6-T05`: Terminal Unit, Integration, and Browser Verification** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P6-T02`–`P6-T04`
  - **Scope:** Write and run Vitest unit tests (19 commands, bounds, prototype keys, persistence validation, storage corruption) and Playwright E2E tests (keyboard non-trapping, `Escape`/`Shift+Tab`, XSS inertness, reduced motion, mobile expand/collapse) (`SECURITY.md` Section 22).
  - **Acceptance Criteria:** All terminal functional, accessibility, and security tests pass.
  - **Verification:** `npm run check`, `npm run test:unit`, `npm run build`, `npm run test:integration`, and `npm run test:e2e`.
  - **Evidence / Blockers:** Consolidated Batch 6.4 suite passed with `Exit 0`: `29` passing unit tests (`6` files), `5` passing integration tests (`1` file), `167` passing E2E tests (`71` intentional viewport-scoped skips, `0` failed, `0` interrupted, natural Playwright exit across `238` discovered combinations) = `201` total passing automated tests on a fresh `12`-page production build. Zero blockers.

---

### Phase 7 — Security, Privacy and SEO

> **Cross-Phase Build & Iterative Verification Policy (Phases 7–9):** Phases 7 and 8 execute iteratively without circular blocking:
> 1. Initial `astro build` runs are permitted immediately after application implementation (`P4-T07`, `P5-T06`, `P6-T04`) so `dist/` exists for `P7-T02` and `P7-T04`.
> 2. `P7-T04` inspects generated HTML, CSS, and JS in `dist/` to finalize CSP and build-generated `dist/_headers`.
> 3. Subsequent rebuilds after security/CSP/SEO changes (`P7-T04`, `P7-T05`, `P9-T03`) are re-verified via `P8-T02` (integration) and `P8-T03` (Playwright browser tests).
> 4. `P9-T01` and `P9-T03` perform final verification on the exact `dist/` artifact intended for deployment.

- **`P7-T01`: Content, Link Validation, and Terminal Security Review** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P3-T05`, `P6-T05`
  - **Scope:** Verify `src/lib/links.ts` (`https:`/`mailto:` only, `rel="noopener noreferrer"`), `validate.ts`, and `InteractiveTerminal.tsx` against `SECURITY.md` Sections 7–9, 12.
  - **Acceptance Criteria:** Zero unsafe URL schemes, zero `dangerouslySetInnerHTML`/`set:html`, zero open redirects.
  - **Verification:** Static code review + `npm run check` (`85` files, `0` errors) + `npm run test:unit` (`34` passed) + URL probe + `npm run test:e2e` (`179` passed, `101` skips, `0` failed).
  - **Evidence / Blockers:** Remediated `SEC-7.2-01` in `src/lib/links.ts` (rejecting `/\...` backslashes, `//`, whitespace, and raw/encoded C0/DEL control chars, validating internal paths against `https://portfolio.invalid`) with regression tests in `tests/unit/links.test.ts`; zero blockers.

- **`P7-T02`: Production Artifact, Secret, Resume, and Screenshot Privacy Checks** `[Mandatory]` `[Release Blocker]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P3-T06`, `P3-T08`, `P4-T07`, `P5-T06` (requires an existing `dist/` build from `astro build`)
  - **Scope:** Inspect `dist/` for unexpected extensions, certificate PDFs, `.md`/`.env*`, local `C:\Users\` paths, raw IDs/roll numbers, secrets, `_verification` leaks, and excluded terms (`SECURITY.md` Section 20); confirm resume 11-point check and screenshot sanitization.
  - **Acceptance Criteria:** Zero privacy or secret leaks in repo or `dist/`; `Tanmay_Bhatnagar_Resume.pdf` verified.
  - **Verification:** Fresh `npm run build` (`116` files, `8,948,757` bytes) + `npm run test:integration` (`9` passed) + `PyPDF2` resume 11-point check + PNG/WebP/AVIF metadata scan (`0` chunks) + Git blob continuity check (`27/27` assets match `629c6c5` and `2026-12-05` owner visual approvals).
  - **Evidence / Blockers:** Zero privacy or secret leaks in `dist/` or 7-commit text history; `dist/Tanmay_Bhatnagar_Resume.pdf` matches `public/Tanmay_Bhatnagar_Resume.pdf` (`7E2A95F6...`); visual pixel review relies on recorded `2026-12-05` owner approval on unchanged assets. Zero local blockers.

- **`P7-T03`: Dependency Vulnerability Audit** `[Mandatory]` `[Release Blocker]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P2-T06`, `P6-T05`
  - **Scope:** Run `npm audit --audit-level=high` across final `package-lock.json` (`PRD.md` `SEC-007`, `AC-009`).
  - **Acceptance Criteria:** Zero unresolved high or critical vulnerabilities.
  - **Verification:** `npm audit --audit-level=high --json` (`2026-12-10T16:13:04+05:30`, `https://registry.npmjs.org/`, exit `0`).
  - **Evidence / Blockers:** `0` Critical, `0` High, `4` Moderate build-time entries (`css-what@7.0.0` via `astro@7.4.14 -> svgo@4.1.0 -> css-select@6.0.0` for `GHSA-4x64-245j-54h4`, `GHSA-2xp8-p559-r942`, `GHSA-9j36-46c5-8qff`), `0` Low, `0` Info across `400` locked entries; repeat before production release (`P8-T05`, `P9-T01`).

- **`P7-T04`: Built `dist/` Inspection, Restrictive CSP, and `_headers` Configuration** `[Mandatory]` `[Release Blocker]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P4-T07`, `P5-T06`, `P6-T04` (requires an initial `dist/` build from `astro build`)
  - **Scope:** Inspect generated HTML/CSS/JS in `dist/` for inline scripts/styles; test restrictive CSP (`SECURITY.md` Section 10.2, `base-uri 'none'`) against enforced HTTP headers without weakening CSP; configure build-generated `dist/_headers` (`CSP`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options: DENY`, cache rules) (`SECURITY.md` Sections 10–11).
  - **Acceptance Criteria:** Zero CSP violations in browser across all 12 static HTML pages (`/`, 6 top-level routes, 4 `/projects/<slug>`, and `/404`); terminal hydrates cleanly.
  - **Verification:** `tests/unit/security-headers.test.ts` + `tests/integration/security-headers.test.ts` + `tests/e2e/csp-enforcement.spec.ts` (`12/12` runs via loopback `csp-server.ts`) + `npm run test:e2e` (`179` passed).
  - **Evidence / Blockers:** Implemented deterministic SHA-256 CSP + `_headers` generator in `src/lib/security/headers.ts` via `astro:build:done` (`8` script hashes, `3` style hashes, `A597E1C6...`); verified `0` unexpected CSP violations, framing block, negative controls, and real clipboard `Copy Email`. Live Cloudflare edge verification remains pending `P10-T01`; `net::ERR_ABORTED` filter refinement tracked for Phase 8.

- **`P7-T05`: SEO Metadata, Canonical URLs, Sitemap, `robots.txt`, and Preview `noindex`** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P4-T02`, `P5-T01`, `P7-T04`
  - **Scope:** Verify unique `<title>`, `<meta name="description">`, Open Graph tags, conditional `<link rel="canonical">`, `404.astro` `noindex`, `@astrojs/sitemap@3.7.7` (`dist/sitemap-index.xml` excluding `/404`), generated `dist/robots.txt`, and preview `noindex` (`X-Robots-Tag` + `PORTFOLIO_BUILD_MODE` / `PUBLIC_SITE_URL` / `CF_PAGES_BRANCH`) (`ARCHITECTURE.md` Section 18). Keep `Person` JSON-LD deferred and OG image optional; keep final hostname pending `P9-T03`.
  - **Acceptance Criteria:** All indexable pages have valid SEO metadata; preview `noindex` configured; no unverified hostname hardcoded.
  - **Verification:** `tests/unit/seo.test.ts` (`3` passed) + `tests/integration/seo.test.ts` (`2` passed) + 4-mode build matrix (Default, Explicit Preview, Local Production Test Origin `https://portfolio.example`, Invalid Production Failure).
  - **Evidence / Blockers:** Installed `@astrojs/sitemap@3.7.7`, created `src/lib/seo/config.ts`, updated `BaseLayout.astro` and `credentials.astro` (`6` credentials), and left `dist/` in fail-safe non-indexable default mode (`16CEB5EE...` `dist/robots.txt`, `0` test-origin remnants). Final production hostname remains pending `P9-T03`.

---

### Phase 8 — Testing and Quality Assurance

- **`P8-T01`: Full Type Checking and Unit Test Suite** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P6-T05`, `P7-T01`
  - **Scope:** Run `astro check && tsc --noEmit` and Vitest unit suite (`tests/unit`: content validation, terminal parser/handlers/security).
  - **Acceptance Criteria:** Zero TypeScript/Astro errors; 100% unit tests passing.
  - **Verification:** `npm --ignore-scripts run check` (`85` files checked, `0` errors/warnings/hints) and `npm --ignore-scripts run test:unit` (`8` files, `34/34` passed, `0` failed, `0` skipped).
  - **Evidence / Blockers:** Reconciled 19-command terminal registry (`15` mandatory + `4` extensions) and verified all security-sensitive unit assertions; zero blockers.

- **`P8-T02`: Production Build Integration and Privacy Inspection** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P4-T07`, `P5-T06`, `P8-T01` (initial build); `P7-T02`, `P7-T04` (final `dist/` verification after security/CSP updates)
  - **Scope:** Run `astro build` and Vitest integration suite (`tests/integration`) against `dist/` verifying all 12 static HTML pages (11 regular routes + `/404`), 11 homepage sections, 12 case study fields, shared content parity, resume presence, `dist/_headers`/`dist/robots.txt`, and privacy/exclusion scans.
  - **Acceptance Criteria:** All integration and `dist/` privacy assertions pass.
  - **Verification:** `npm --ignore-scripts run build` (`12` static HTML pages) and `npm --ignore-scripts run test:integration` (`3` files, `9/9` passed, `0` failed), plus `dist/` privacy, `PyPDF2` resume, and image metadata checks.
  - **Evidence / Blockers:** Verified fail-safe preview `noindex`, exact CSP hash parity (`8` script, `3` style), `1` approved public PDF (`Tanmay_Bhatnagar_Resume.pdf`), and zero detected privacy/secret leaks; zero blockers.

- **`P8-T03`: Browser and E2E Verification** `[Mandatory]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P8-T02`
  - **Scope:** Run Playwright (`tests/e2e`) against `astro preview` covering: all 4 project routes, custom `/404`, conventional nav, JS-disabled fallback, keyboard navigation, terminal autocomplete & non-trapping, `prefers-reduced-motion`, resume view/download, XSS inertness, and responsive zero-overflow (`scrollWidth <= clientWidth`) at `320px`, `360px`, `390px`, `768px`, and `1280px+` (`PRD.md` `AC-002`–`AC-006`).
  - **Acceptance Criteria:** All E2E checks pass with zero console/CSP errors and zero horizontal overflow.
  - **Verification:** Full `npm --ignore-scripts run test:e2e` across all `7` Chromium viewports (`179` passed, `101` intentional skips, `0` failed in initial run) plus Step 8.3-A targeted CSP telemetry hardening (`classifyRequestFailure()`, `14/14` passed in `csp-enforcement.spec.ts`).
  - **Evidence / Blockers:** Removed blanket `net::ERR_ABORTED` exemption in `tests/e2e/csp-enforcement.spec.ts` so unexpected aborted subresources and documents are recorded; zero blockers.

- **`P8-T04`: Manual Accessibility Audit and Lighthouse Measurements** `[Mandatory]` `[Release Blocker]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P8-T03`
  - **Scope:** Perform manual WCAG 2.2 AA audit (keyboard flow, focus visibility, `NVDA`/`VoiceOver` or Windows Narrator screen-reader live-region restraint, 200% zoom) and measure Lighthouse desktop/mobile (`Performance >= 90`, `Accessibility >= 95`, `Best Practices >= 95`, `SEO >= 95`, `CLS <= 0.1`; ~50 KB JS / ~15 KB CSS tracked as non-blocking optimization targets) (`PRD.md` `AC-001`, `DESIGN.md` Section 16).
  - **Acceptance Criteria:** Lighthouse targets met AND manual keyboard/screen-reader checks pass (automated scores alone are insufficient).
  - **Verification:** Step 8.4-A.1 fixed `/projects` `h1 -> h2` heading hierarchy (`TraceLensShowcase.astro`, `ProjectCard.astro`, `projects.astro`) and hid `20` decorative connector SVGs (`ArchitectureDiagram.astro`); Step 8.4-B.1-B added Midnight Terminal `public/favicon.ico` (`335` bytes, `BaseLayout.astro`) and responsive `40w/80w` + `48w/96w` TraceLens logo candidates (`TraceLensShowcase.astro`, `CaseStudyHeader.astro`). Owner confirmed `49/49` manual accessibility checks (`32/32` keyboard, `5/5` `200%` zoom, `11/11` Windows Narrator + Chrome, `1/1` manual reduced motion; not independent WCAG certification, and `NVDA`/`VoiceOver` were not tested). Owner-reported corrected-artifact Lighthouse scores (new JSONs not independently reviewed): `/` Desktop (`100/100/100/66`, CLS `0`), `/projects` Mobile (`93/100/100/66`, CLS `0`), `/projects/tracelens` Mobile (`95/100/100/66`, CLS `0`), `/contact` Desktop (`100/100/100/63`, CLS `0`); `6` supplementary initial configs deferred to production verification by owner agreement; preview SEO scores reflect intentional `noindex` (`is-crawlable`), with production SEO (`>= 95`) pending `P9-T03`.
  - **Evidence / Blockers:** Homepage JS (`75,818` B gzip) exceeds the non-blocking `50 KB` guideline (React retained per `100` Desktop Perf); CSS (`8,532` B base / `9,677` B combined gzip) is within the `15 KB` target. Zero local blockers.

- **`P8-T05`: EAD Live Browser Workflow Check, Final Audit, and Regression Testing** `[Mandatory]` `[Release Blocker]` `[Owner-Dependent]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P7-T03`, `P8-T03`
  - **Scope:** Verify complete browser workflow on `https://explainable-autism-detection.onrender.com` (if linked as live demo); distinguish bot protection (`403`/`429`) from real `404`/`410` across external links; run final `npm audit --audit-level=high`; re-run affected tests after any fixes (`CONTENT.md` Section 17.2, `PRD.md` `AC-008`).
  - **Acceptance Criteria:** External links verified; EAD demo workflow confirmed (or live link omitted if unavailable); final audit clean; zero regressions.
  - **Verification:** `npm audit --audit-level=high` (`0` critical/high/low, `4` moderate build-time `css-what`), `npm --ignore-scripts run check` (`85` files, `0` errors/warnings/hints), `npm --ignore-scripts run test:unit` (`34/34`), `npm --ignore-scripts run build` (`12` HTML pages, `129` files, `99` images, `9,029,225` B, manifest SHA-256 `58f6c451efcf7fe2fb07f3b07b6ed33f97d502fee66d8e92859623af336cc171`), `npm --ignore-scripts run test:integration` (`9/9`), `npm --ignore-scripts run test:e2e` (`301` discovered: `195` passed, `106` intentional skips, `0` failed/flaky/timeouts/retries across `10` specs and `7` Chromium viewports, including `14/14` CSP tests), `dist/` privacy/PDF/image metadata inspection, and Playwright EAD live workflow check (initial Render `503` cold-start; warm `/`, `/facial`, `/behavioral`, `/research` HTTP `200`; `/api/models/status` HTTP `200` in `mock` mode with `uploads_allowed: false`; both facial and behavioral sample demos passed with mock/research-only disclosures).
  - **Evidence / Blockers:** Phase 8 complete; Phase 8 Git checkpoint awaits explicit owner authorization. Zero local blockers.

---

### Phase 9 — CI/CD and Deployment

- **`P9-T01`: Configure GitHub Actions CI Verification (`.github/workflows/ci.yml`)** `[Mandatory]` `[Release Blocker]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P8-T01`–`P8-T05`
  - **Scope:** Create `ci.yml` (`pull_request` and `push` to `main`, `permissions: { contents: read }`, zero deploy secrets, SHA-pinned actions) running `npm ci`, `check`, `test:unit`, `build`, `test:integration`, `test:e2e`, `npm audit --audit-level=high`, and `dist/` privacy checks; upload verified `dist/` artifact with separate internal verification metadata (`ARCHITECTURE.md` Section 22.2, `SECURITY.md` Section 19).
  - **Acceptance Criteria:** `ci.yml` passes on `main` and uploads verified `dist/` without exposing internal metadata in `dist/`.
  - **Verification:** Inspect workflow run logs and artifact contents in GitHub Actions.
  - **Evidence and limits** — CI 48831226353 attempt 1 passed on the deployed SHA. 114 unit + 9 integration + 195 E2E passed (318 total), 106 skipped, zero failures. Build, privacy and audit gates passed.

- **`P9-T02`: Configure Owner-Triggered Deployment Workflow (`.github/workflows/deploy.yml`)** `[Mandatory]` `[Release Blocker]` `[Owner-Dependent]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P9-T01`
  - **Scope:** Create `deploy.yml` (`workflow_dispatch`, restricted to `refs/heads/main`, `concurrency: cancel-in-progress: false`, SHA-pinned actions, pinned Wrangler version, least-privilege Cloudflare API token & Account ID in GitHub Secrets) validating repo, `ci.yml` run status, exact commit SHA, artifact identity/integrity, and preview/production separation (`SECURITY.md` Section 19). Disable competing Cloudflare Git auto-build.
  - **Acceptance Criteria:** Only exact CI-verified `main` `dist/` artifact can deploy; untrusted PR artifacts rejected.
  - **Verification:** Workflow configuration audit + Cloudflare Pages Direct Upload config check.
  - **Evidence and limits** — Reviewed dispatch authorization, isolated tooling and artifact checks. Deployment provenance passed for artifact 16548896079.

- **`P9-T03`: Finalize Public Hostname, Canonical URLs, Sitemap, and Pre-Release Gates** `[Mandatory]` `[Release Blocker]` `[Owner-Dependent]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P7-T05`, `P9-T01`, `P9-T02`
  - **Scope:** Confirm Cloudflare Pages hostname / custom domain; set `PORTFOLIO_BUILD_MODE=production` and `PUBLIC_SITE_URL` in CI for canonical URLs, `dist/sitemap-index.xml`, and `dist/robots.txt`; **trigger a fresh `ci.yml` build and full verification** because `dist/` changes; confirm all mandatory release blockers (Section 6) are cleared.
  - **Acceptance Criteria:** Verified hostname configured; fresh `ci.yml` green on target `main` SHA; all pre-deployment blockers cleared.
  - **Verification:** `ci.yml` run green on final `main` commit SHA.
  - **Evidence and limits** — Production origin https://tanmaybhatnagar.pages.dev configured for the verified build. Owner checked robots.txt and 11 canonical sitemap URLs.

- **`P9-T04`: Authorize and Deploy Verified Production Artifact** `[Mandatory]` `[Release Blocker]` `[Owner-Dependent]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P9-T03`
  - **Scope:** Obtain explicit owner authorization and trigger `deploy.yml` (`workflow_dispatch` on `main`) to upload the exact CI-verified `dist/` artifact to Cloudflare Pages production (`AGENTS.md` Section 12).
  - **Acceptance Criteria:** Wrangler Direct Upload succeeds without rebuilding unchecked artifacts; live deployment active.
  - **Verification:** `deploy.yml` run log + Cloudflare Pages deployment record.
  - **Evidence and limits** — Cloudflare Direct Upload succeeded without rebuild. Deployment 4a9b5d35-13f1-4404-a76d-28786a20e138 serves the verified bundle.

---

### Phase 10 — Production Verification and Closure

- **`P10-T01`: Verify Live Production Routes, HTTPS, Headers, CSP, and Indexing** `[Mandatory]` `[Release Blocker]`
  - **Status:** `Accepted with exceptions` | **Priority:** Critical | **Dependencies:** `P9-T04`
  - **Scope:** Verify live `/`, all 4 `/projects/<slug>` routes (direct access + browser refresh), custom `/404` (HTTP 404), HTTPS, live HTTP security headers (`CSP`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`), zero CSP console errors, production indexing enabled, and preview `noindex` (`PRD.md` `AC-009`, `AC-010`, `SECURITY.md` `SAC-REL-05`–`08`).
  - **Acceptance Criteria:** All routes, HTTPS, headers, enforced CSP, and indexing rules verified on live responses.
  - **Verification:** `curl -I` / HTTP response checks + browser DevTools inspection.
  - **Evidence and limits** — December 12 HTTPS checks returned 200 for home and all four case studies, with enforcing security headers observed. A missing URL returned the custom 404 with noindex. The owner accepted direct `/404` returning 200 with `noindex, nofollow` (EXC-404-001) and the completed production browser checks. No preview was deployed, so live verification was inapplicable (EXC-PREVIEW-001). Build-level safeguards remain in force. Search indexing is unverified.

- **`P10-T02`: Verify Live Production Functionality and Asset Privacy** `[Mandatory]` `[Release Blocker]`
  - **Status:** `Complete` | **Priority:** Critical | **Dependencies:** `P10-T01`
  - **Scope:** Verify live terminal hydration and 19 allowlisted commands, conventional navigation, JS-disabled fallback, `Tanmay_Bhatnagar_Resume.pdf` view & download, external links (`rel="noopener noreferrer"`), 6 public credentials presentation, deployment artifact identity, and public asset privacy spot-check (`SECURITY.md` `SAC-REL-09`–`10`).
  - **Acceptance Criteria:** All functional flows and privacy checks pass on live production URL.
  - **Verification:** Live browser walkthrough + URL spot-check.
  - **Evidence and limits** — Owner confirmed conventional and mobile navigation, terminal, JS-disabled fallback, resume download, case studies, credential links and public asset privacy. No broken links were found in that walkthrough. Counted on functional acceptance and verified artifact provenance. The record does not enumerate each live command or link attribute.

- **`P10-T03`: Verify Live Production Accessibility and Performance** `[Mandatory]` `[Release Blocker]`
  - **Status:** `Accepted with exceptions` | **Priority:** Critical | **Dependencies:** `P10-T01`
  - **Scope:** Run Lighthouse against live production URL (`Perf >= 90`, `A11y >= 95`, `BP >= 95`, `SEO >= 95`, `CLS <= 0.1`) and spot-check keyboard/screen-reader behavior (`PRD.md` `AC-001`, `AC-011`).
  - **Acceptance Criteria:** Live production meets all Lighthouse and WCAG 2.2 AA release criteria.
  - **Verification:** Production Lighthouse report + manual accessibility spot-check.
  - **Evidence and limits** — Owner confirmed 10/10 accessibility checks. Desktop/mobile scores were 100/99 performance, 100/100 accessibility, 100/100 best practices and 92/92 SEO. The owner accepted SEO below 95 (EXC-SEO-001) and missing production CLS evidence (EXC-CLS-001). CLS ≤ 0.1 was not verified.

- **`P10-T04`: Final `README.md` Updates and Project Closure Report** `[Mandatory]` `[Owner-Dependent]`
  - **Status:** `Complete` | **Priority:** High | **Dependencies:** `P10-T02`, `P10-T03`
  - **Scope:** Update `README.md` with verified setup, build/test commands, known limitations, actual testing evidence, live deployment URL, and Cloudflare Pages rollback procedure; produce final project closure report. Do not create a GitHub Release unless separately authorized.
  - **Acceptance Criteria:** `README.md` accurate; closure evidence recorded; `v1.0.0` Definition of Done (`PRD.md` Section 19) satisfied.
  - **Verification:** Document inspection + owner closure sign-off.
  - **Evidence and limits** — README, licensing and closure report delivered. Implementation is in maintenance. The owner accepted the closure report. Final documentation reconciliation completes Section 19 under the four December 12 decisions in [PRD.md](PRD.md).

---

## 5. Requirements Traceability Matrix

| Specification | Requirement / Criterion IDs | Implementing / Verifying Tasks |
|---|---|---|
| **`PRD.md`** | `FR-001`–`FR-010` (13 IA items, 4 projects, TraceLens prominence, EAD prototype, shared data, Astro/React/TS/Tailwind) | `P2-T03`, `P3-T01`–`P3-T05`, `P4-T01`–`P4-T07`, `P5-T01`–`P5-T06`, `P6-T01` |
| **`PRD.md`** | `TERM-001`–`TERM-014` (Option A, initial output, 19 commands, history, non-trapping Tab, reduced motion, security) | `P4-T03`, `P6-T01`–`P6-T05`, `P8-T03`, `P10-T02` |
| **`PRD.md`** | `DES-001`–`DES-006`, `CONT-001`–`CONT-008` (8 tokens, WOFF2 fonts, no emojis/exclusions, factual content) | `P3-T02`–`P3-T07`, `P4-T01`–`P4-T06`, `P7-T02` |
| **`PRD.md`** | `NFR-001`–`NFR-008`, `SEC-001`–`SEC-008`, `A11Y-001`–`A11Y-007` | `P4-T01`–`P4-T07`, `P7-T01`–`P7-T05`, `P8-T03`–`P8-T05`, `P10-T01`–`P10-T03` |
| **`PRD.md`** | `AC-001`–`AC-011` (Lighthouse, nav, terminal, mobile, resume, case studies, links, security, deploy, readiness) | `P8-T01`–`P8-T05`, `P9-T04`, `P10-T01`–`P10-T03` |
| **`DESIGN.md`** | `DAC-01`–`DAC-10` (Tokens/contrast, WOFF2/OFL, 13 IA order, EAD/Aesora/Creds framing, exclusions, terminal, overflow, no-JS, screenshots, Lighthouse/A11y) | `P3-T06`–`P3-T07`, `P4-T01`–`P4-T07`, `P5-T01`–`P5-T06`, `P6-T04`–`P6-T05`, `P8-T03`–`P8-T04` |
| **`ARCHITECTURE.md`** | Section 27.1–27.3 (Spec approval, foundation, `src/data/` validation, terminal island, sanitized assets, CI/CD, live release checks) | `P1-T05`, `P2-T01`–`P2-T07`, `P3-T05`–`P3-T08`, `P6-T01`–`P6-T05`, `P9-T01`–`P9-T04`, `P10-T01`–`P10-T03` |
| **`SECURITY.md`** | `SAC-SPEC-01`–`08`, `SAC-IMPL-01`–`10`, `SAC-REL-01`–`10` (Terminal allowlist, `sessionStorage`, XSS, `npm audit`, `dist/` privacy, 11-pt resume, screenshots, CSP/`_headers`, Wrangler provenance, live headers/HTTPS) | `P1-T06`, `P2-T06`, `P3-T06`, `P3-T08`, `P6-T02`–`P6-T05`, `P7-T01`–`P7-T05`, `P8-T02`–`P8-T05`, `P9-T01`–`P9-T04`, `P10-T01`–`P10-T02` |

---

## 6. Mandatory Release-Blocker Register

### Pre-Deployment Gates (Must Pass Before `P9-T04` Production Upload)

| Blocker | Owner / Task | Gate Requirement |
|---|---|---|
| Sanitized public resume PDF | Owner / `P3-T08` | Updated `Tanmay_Bhatnagar_Resume.pdf` with personal phone number removed |
| Resume 11-point privacy & approval | Owner + Agent / `P3-T08`, `P7-T02` | Text extraction, metadata, integrity, `lastUpdated` date, and owner approval |
| Screenshot sanitization & approval | Owner + Agent / `P3-T06`, `P7-T02` | Selected copies sanitized (local paths removed, metadata stripped), originals untouched, owner approved |
| Font license verification | Agent / `P3-T07` | `Geist Sans` and `IBM Plex Mono` `WOFF2` + verified `OFL-1.1` `OFL.txt` |
| Clean dependency audit | Agent / `P2-T06`, `P7-T03`, `P8-T05` | `npm audit --audit-level=high` reports zero unresolved high/critical vulnerabilities |
| Restrictive CSP compatibility | Agent / `P7-T04` | CSP tested against built `dist/` with zero console/hydration errors |
| Security headers configuration | Agent / `P7-T04` | Build-generated `dist/_headers` configured (`CSP`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`) |
| EAD live demo workflow | Owner + Agent / `P8-T05` | Full browser workflow verified if live demo URL is published |
| Mandatory accessibility checks | Agent / `P8-T04` | Manual WCAG 2.2 AA keyboard, focus, non-trapping, and screen-reader checks pass |
| Required performance targets | Agent / `P8-T04` | Built production preview meets Lighthouse `>= 90` Perf, `>= 95` A11y/BP/SEO, `CLS <= 0.1` |
| Verified hostname & metadata | Owner + Agent / `P9-T03` | Final Cloudflare Pages domain confirmed; canonical URLs & sitemap rebuilt and re-verified |
| Passing CI checks & provenance | Agent / `P9-T01`, `P9-T02` | `ci.yml` passes on target `main` SHA; `deploy.yml` validates exact artifact provenance |
| Production deploy authorization | Owner / `P9-T04` | Explicit owner approval and `workflow_dispatch` trigger on `main` |

### Post-Deployment Verification Gates (Required Before Final Release Acceptance & `P10-T04` Closure)

- Live production routes (`/`, 4 `/projects/<slug>`, `/404`), HTTPS, enforced CSP, security headers, and preview `noindex` (`P10-T01`).
- Live terminal, conventional nav, JS-disabled fallback, resume view/download, external links, artifact identity, and privacy spot-check (`P10-T02`).
- Live production Lighthouse and accessibility verification (`P10-T03`).

---

## 7. Historical Schedule, Critical Path, and Risks

> **Schedule Policy:** December 6, 2026 is a **planning target**, not a guarantee. Security, privacy, and mandatory quality gates take precedence over the launch date.

| Target Date | Planned Milestone | Target Scope |
|---|---|---|
| **Dec 4, 2026** | Planning & Git Setup | **Complete** — `P1-T08` and `P1-T09` completed (doc review, `ARCHITECTURE.md` fix, `README.md`, `.gitignore`, `.editorconfig`, initial commit `b99b37c7bd84a739637fa45caf4faeb021a4d89d`, private remote push) |
| **Dec 5, 2026** | Core Build & Features | Complete Phase 2 (Foundation), Phase 3 (Content & Asset copies), Phase 4 (Core Site), Phase 5 (Case Studies), Phase 6 (Terminal) |
| **Dec 6, 2026** | Verification & Launch | Complete Phase 7 (Security/SEO), Phase 8 (QA/Audit), Phase 9 (CI/CD & Deploy), Phase 10 (Live Verification & Closure) |

- **Critical Path:** `P1-T08` (Complete) -> `P1-T09` (Complete) -> `P2-T01`–`P2-T07` -> `P3-T01`–`P3-T05` -> Phases 4/5/6 (initial `astro build`) -> iterative Phase 7 (`P7-T01`–`P7-T05`) & Phase 8 (`P8-T01`–`P8-T05`) -> `P9-T01`–`P9-T04` -> `P10-T01`–`P10-T04`.
- **Historical owner dependencies (resolved)** — Delay in supplying sanitized `Tanmay_Bhatnagar_Resume.pdf` (`P3-T08`), reviewing sanitized screenshots (`P3-T06`), authorizing dependency installs (`P2-T02`), or authorizing production deployment (`P9-T04`).

---

## 8. Optional and Deferred Items (Post-`v1.0.0`)

The following items are explicitly **non-blocking** or **deferred** from `v1.0.0` (do not add analytics, blogs, contact forms, authentication, or unapproved features):

- **Person JSON-LD structured data:** Deferred (`ARCHITECTURE.md` Section 18).
- **Optional `1200x630` Open Graph social preview image:** Non-blocking optional enhancement (`CONTENT.md` Section 15.1, `ARCHITECTURE.md` Section 18).
- **Bundle size guidelines (`~50 KB` JS, `~15 KB` CSS):** Non-blocking optimization targets (`ARCHITECTURE.md` Section 19).
- **Post-`v1.0.0` PRD enhancements (`OPT-001`–`OPT-004`):** Additional case studies, light mode, custom domain (if outside `$0` constraint), or additional allowlisted terminal commands (`PRD.md` Section 6.3).

## 9. Repository preparation extension

Outside the original 60 tasks, the owner approved MIT for original implementation and technical documentation subject to [exclusions](NOTICE.md). The owner accepted SAN-003, SAN-009 and SAN-010 historical retention. See [security review](SECURITY.md) for the 13-commit baseline and remaining controls.

SAN-012 is closed as a false positive. The repository remains private. Conversion requires a separately authorized final commit and push, passing CI, a fresh secret scan of committed history, verification of Actions settings and explicit owner authorization. After conversion, configure and verify branch protection and recheck public fork workflow settings, permissions, integrations and artifact visibility. Future releases require fresh verification and separate authorization.
