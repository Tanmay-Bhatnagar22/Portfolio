# AGENTS.md — AI Coding Agent Operating Instructions

**Status:** `Approved — Maintenance and release instructions`

**Owner:** Tanmay Bhatnagar  
**Production launch:** December 11, 2026 (`v1.0.0`)

---

## 1. Document Purpose and Authority

This file defines the binding operating rules for AI coding agents working in the Portfolio repository. It is an operational execution guide, not a product or architecture specification.

| Document | Authoritative Scope |
|---|---|
| `PRD.md` | Product requirements, functional scope, and acceptance criteria |
| `CONTENT.md` | Approved website copy, project/credential inventories, and asset status |
| `DESIGN.md` | `Midnight Terminal` visual system, `Technical Editorial` layout, and WCAG 2.2 AA rules |
| `ARCHITECTURE.md` | Technical architecture, component boundaries, build/CI pipeline, and deployment design |
| `SECURITY.md` | Threat model, privacy boundaries, CSP/headers, and security verification rules |
| `TASKS.md` | Implementation sequence and verified task status |
| `AGENTS.md` | AI agent execution workflow, permissions, and reporting rules |

- Explicit owner instructions may authorize scoped changes.
- **Never silently resolve material contradictions** between approved documents; stop, report the conflict, and request an owner decision.
- Record minor non-blocking discrepancies in your execution report without unnecessarily halting unrelated work.
- Never treat `AGENTS.md` as authorization to bypass `SECURITY.md` requirements or owner approval gates.

---

## 2. Project Context

Implementation and production deployment are complete. The owner accepted v1.0.0 on December 12, 2026 with four exceptions recorded in [PRD.md](PRD.md). Do not extend them to future releases without explicit approval. Preserve the deployed behavior and design. Limit maintenance to assigned fixes, evidence collection and explicitly approved changes. Review [TASKS.md](TASKS.md) before changing acceptance status. Never infer a waiver from deployment. Obtain separate owner authorization for staging, commits, pushes, history changes, repository visibility or settings changes and each deployment. Revalidate public fork permissions, branch protection and workflow compatibility after conversion. Repeat the applicable checks for each revision and preserve artifact provenance.

This repository builds Tanmay Bhatnagar's professional developer portfolio (`v1.0.0`):
- **Architecture:** Static-first Astro site with selective React islands (`InteractiveTerminal.tsx`), strict TypeScript, and Tailwind CSS (`ARCHITECTURE.md`).
- **Tooling & Hosting:** `npm` with committed `package-lock.json`, Vitest, Playwright, GitHub Actions CI, and Cloudflare Pages Direct Upload via Wrangler.
- **Fixed Initial-Release Scope:** Exactly **4 approved projects** (`tracelens`, `nexis`, `aesora`, `explainable-autism-detection`), **6 approved public credentials** (reduced from 9 in Batch 5.2 by excluding the 3 NPTEL entries; all 9 original PDFs remain private in `../Portfolio-Assets/`), and the **19-command** allowlisted interactive terminal (15 mandatory core commands + 4 owner-approved shell-style extensions; `PRD.md`, `CONTENT.md`).

Do not duplicate detailed copy, design tokens, or security policies here; consult the authoritative documents directly.

---

## 3. Task Execution Workflow

Follow this sequence for every assigned implementation task:

1. Read the assigned task and its acceptance criteria.
2. Read the relevant sections of the approved specifications.
3. Inspect existing repository files and current implementation.
4. Identify dependencies, risks, and affected components.
5. Define the smallest appropriate implementation scope.
6. Implement **only** the assigned task.
7. Run task-appropriate verification.
8. Review changed files (`git status` / `git diff`) for unintended side effects.
9. Update `TASKS.md` status **only** when supported by verification evidence and authorized by task scope.
10. Provide an evidence-based execution report (Section 14).
11. **Stop at the assigned task boundary.**

Do not automatically proceed into unrelated major tasks or phases. Avoid repeated confirmation prompts for routine actions already authorized within the current task, but require explicit owner approval for significant scope changes or sensitive operations.

---

## 4. Scope and Permission Boundaries

Approval of one task does not grant unrestricted authorization for future actions.

### Allowed Within an Authorized Task
- Reading relevant repository files and inspecting existing implementation.
- Editing files directly required for the assigned task.
- Running relevant local tests, type checks, and local production builds.
- Inspecting dependency metadata and `git status` / `git diff`.
- Performing non-destructive local verification.

### Requires Explicit Owner Authorization or Approved Task Scope
- Installing new dependencies or changing dependency versions.
- Modifying approved requirements, visual identity, or homepage section ordering.
- Adding projects, credentials, terminal commands, or external services.
- Copying approved implementation assets into `src/assets/` or `public/`.
- Creating Git commits or pushing to a remote repository.
- Creating or modifying credentials, deployment workflows, or hosting resources.
- Deploying preview or production builds.
- Performing destructive filesystem or Git operations.

### Prohibited Without a Separately Authorized Change in Requirements
- Modifying, moving, or deleting original files in `../Portfolio-Assets/`.
- Publishing restricted personal information, original certificate PDFs, or the unredacted resume containing a personal phone number.
- Exposing secrets, API tokens, or deployment credentials.
- Executing arbitrary OS/shell commands or `eval`/`Function` from visitor input.
- Bypassing mandatory release checks or fabricating implementation, test, or security evidence.
- Performing unauthorized penetration testing or scanning against external services.

---

## 5. Engineering Standards

Reference `ARCHITECTURE.md` for structural details.
- **Require:** Simple, maintainable, framework-native Astro/React solutions; strict TypeScript with meaningful interfaces; reusable components only where justified; centralized typed content (`src/data/`); static rendering for essential content; selective React hydration (`client:idle`); minimal client-side JS and dependencies; clear naming; consistent formatting; explicit error handling; testable security-sensitive logic.
- **Avoid:** Premature abstractions, unnecessary service layers, duplicated content sources, global state-management libraries, backend servers or databases, unapproved analytics, unnecessary network requests, unrelated refactoring, and suppressing TypeScript errors (`@ts-ignore` / `any`) without justification.
- Do not introduce additional frameworks or libraries merely for convenience.

---

## 6. Design and Content Discipline

Do not duplicate `DESIGN.md` or `CONTENT.md`; enforce their boundaries:
- **Preserve:** `Midnight Terminal` palette (exact 8 hex tokens), `Technical Editorial` direction, `Geist Sans` + `IBM Plex Mono` typography, approved responsive layouts and homepage section ordering, TraceLens visual prominence without repeated "flagship" labels, approved website copy, 4-project and 6-public-credential inventories (with 9 original certificate PDFs kept private in `../Portfolio-Assets/`), accurate historical testing counts (clearly labeled as historical), disclosed project limitations, and Explainable Autism Detection's research-prototype / mock-inference disclosures.
- **Prohibit:** Emojis anywhere in UI or content, unsupported marketing claims, invented metrics, fabricated credentials, generated replacement screenshots or personal avatars, unapproved visual effects (gradients, neon glows, particles, bento grids), Vityarthi/MATLAB credentials, GitHub Resume Automation, and GitHub activity graphs.

---

## 7. Security and Privacy Rules

Follow `SECURITY.md` strictly:
- Treat all visitor input and `sessionStorage` data as untrusted.
- Preserve the 19-command terminal allowlist (`Map` / `Object.hasOwn()`), plain-text React rendering (no `dangerouslySetInnerHTML`), input/scrollback/history bounds, and zero arbitrary execution.
- Validate navigation destinations (`https:` / `mailto:` only; `rel="noopener noreferrer"` on external links).
- Persist only approved, normalized terminal commands in `sessionStorage` (no invalid inputs or tracking).
- Protect private development records (`../Portfolio-Assets/`, `CONTENT.md`, `_verification` metadata) from leaking into `public/` or `dist/`.
- Never expose credentials or secrets in code, logs, or artifacts.
- Review generated `dist/` artifacts and keep CSP restrictive (`dist/_headers`); verify compatibility against built output rather than weakening CSP or disabling security controls to pass tests.
- Never claim planned security controls are implemented until verified; explicitly report security-sensitive changes and residual risks.

---

## 8. Asset Handling Rules

Maintain strict separation between:
1. **Original external staged assets:** `../Portfolio-Assets/` (outside Git; never modify, move, or deploy).
2. **Approved implementation copies:** `src/assets/` (sanitized screenshot copies and 3 project logos processed by Astro).
3. **Public assets:** `public/` (self-hosted `WOFF2` fonts + `OFL.txt`, owner-supplied sanitized `Tanmay_Bhatnagar_Resume.pdf`, `_headers`, `robots.txt`).
4. **Generated production artifacts:** `dist/`.

Agents must use approved assets only, sanitize implementation copies when authorized (removing local Windows paths), strip metadata, preserve CLI/GUI screenshot readability, and exclude all 9 original certificate PDFs, private markdown files (`personal-details.md`, `credentials.md`), and the unredacted resume. Public resume PDF and sanitized screenshots require explicit owner approval before production release (`CONTENT.md`, `ARCHITECTURE.md`, `SECURITY.md`).

---

## 9. Dependency Management

- Use `npm` and preserve the committed `package-lock.json`; prefer `npm ci` for reproducible installs.
- Verify Astro/React/Node LTS compatibility, justify any new dependency, and inspect `install` scripts and licenses (`OFL-1.1`, MIT, Apache-2.0).
- Run `npm audit --audit-level=high` as required; unresolved high/critical advisories block production release.
- **Prohibit:** Automatic `npm audit fix --force`, unreviewed major dependency upgrades, and overlapping tools without justification.
- Exact package versions must be established and verified during authorized implementation.

---

## 10. Testing and Verification

Run task-appropriate verification using approved tooling: type checking (`astro check && tsc --noEmit`), Vitest unit/integration tests, Playwright browser tests, local `astro build`, `npm audit`, `dist/` privacy/asset inspection, accessibility/keyboard checks, Lighthouse/CLS measurement, and security header checks.
- Do not require the full production verification suite for minor doc or isolated component edits; run comprehensive verification at integration and release milestones.
- **Never:** Delete failing tests, weaken assertions without technical justification, mark unexecuted tests as passed, conceal failures/warnings, or report production readiness based solely on local compilation.
- When a check cannot be run, state why and what remains unverified.

---

## 11. Git Workflow

- Inspect `git status` before making meaningful changes and preserve unrelated owner changes.
- Review all modified files before reporting completion.
- Require explicit owner authorization before committing or pushing; verify the target remote and branch before pushing.
- Use relevant, descriptive commit messages when authorized.
- Prevent secrets, `../Portfolio-Assets/`, and restricted files from entering Git history.
- Never use destructive Git operations (`force-push`, `reset --hard`, history rewriting) without explicit authorization, and never commit solely because implementation is complete.

---

## 12. Deployment Rules

Preserve the approved mechanism: **GitHub Actions + Cloudflare Pages Direct Upload using Wrangler** (`ARCHITECTURE.md`, `SECURITY.md`). Agents must **not** deploy without explicit owner authorization. Production release requires:
- Trusted `main`-branch source revision (`workflow_dispatch` by owner).
- Passing mandatory CI verification and verified artifact identity/integrity.
- Deployment of the exact CI-verified `dist/` artifact (no unchecked rebuilds).
- Owner-approved public resume PDF and sanitized screenshots, plus required security/privacy checks.
- Post-deployment verification (routes, headers, HTTPS, links).

Never assume preview deployments (`*.pages.dev`) are private, and never bypass verification because of the launch deadline.

---

## 13. Documentation and Task-Status Discipline

- Keep documentation consistent with verified implementation and clearly distinguish **planned**, **implemented**, and **verified** functionality.
- Update documentation only within authorized scope; avoid duplicating requirements across files and preserve approved decisions.
- Record material deviations and unresolved blockers.
- Update `TASKS.md` only when authorized and backed by verification evidence—acceptance criteria, not file generation, determine task completion.

---

## 14. Execution Reporting Format

Every execution report must be concise, evidence-based, and reflect actual tool output (never fabricated):
1. Task completed
2. Files inspected
3. Files created or modified
4. Important implementation decisions
5. Verification commands executed
6. Actual test, build, or audit results
7. Acceptance criteria satisfied
8. Failures, warnings, or limitations
9. Remaining blockers
10. Git status and whether commits or pushes occurred
11. Recommended next action

For documentation-only tasks, omit irrelevant implementation test details and explicitly state that application verification has not occurred.

---

## 15. Working Style and Escalation

Work one major step at a time along the approved roadmap. Avoid unnecessary changes, explain significant technical recommendations, proceed independently on routine authorized work, escalate material contradictions, ask before irreversible or security-sensitive actions, report blockers honestly, and prioritize correctness over artificial progress. **A maintenance or release deadline must never override security, privacy, or release acceptance criteria.**
