# Product Requirements Document: Portfolio

## 1. Document Metadata and Status

| Field | Value |
|---|---|
| Project Name | Portfolio |
| Document Type | Product Requirements Document (PRD) |
| Release Version | 1.0.0 |
| Status | Deployed December 11, 2026 · Maintenance · Accepted with exceptions · See [TASKS.md](TASKS.md) |
| Portfolio Owner | Tanmay Bhatnagar |
| Original launch target | December 6, 2026 |
| Hosting Budget | Zero ($0 / Free Tier) |
| Related Documents | `ARCHITECTURE.md`, `DESIGN.md`, `CONTENT.md`, `SECURITY.md`, `TASKS.md` |

---

## 2. Executive Summary

This document defines the product, functional, visual, content, security, accessibility, and quality requirements for version `1.0.0` of the personal portfolio website for Tanmay Bhatnagar, a B.Tech Computer Science and Engineering undergraduate specializing in Cybersecurity and Digital Forensics.

The portfolio is designed to present verifiable engineering work, technical case studies, and professional credentials to technical recruiters, hiring managers, security researchers, software engineers, and potential collaborators. It pairs a static-first, content-driven conventional interface with a mandatory, client-side interactive terminal that shares the same underlying content sources.

The implementation baseline uses Astro, React (where client-side interactivity is justified), strict TypeScript, Tailwind CSS, GitHub Actions for automated quality checks, and Cloudflare Pages for zero-cost static hosting. Detailed system architecture, visual specifications, verified content, and security controls are maintained in `ARCHITECTURE.md`, `DESIGN.md`, `CONTENT.md`, and `SECURITY.md`, respectively.

> **Owner Revision (Batch 4.4):** Top-level navigation and section depth use a hybrid multi-page static architecture (`/`, `/about`, `/projects`, `/skills`, `/experience`, `/credentials`, `/contact`, `/404`), with the macOS-inspired interactive React terminal delivered in Phase 4 (`InteractiveTerminal.tsx`, `client:idle`) and individual `/projects/<slug>` case study pages remaining in Phase 5.
>
> **Owner Revision (Batch 4.4.3):** `/credentials` renders a visual certificate gallery for the owner-approved sanitized previews (`View Certificate` native `<dialog>` + `<noscript>` fallback alongside the 5 `Verify` external links), and all actionable navigation uses the shared Midnight Terminal button system.
>
> **Owner Revision (Batch 5.2):** Public credential inventory is reduced from 9 to 6 (excluding the 3 NPTEL credentials from public presentation while retaining all 5 verification URLs and keeping all 9 original PDFs private); professional functional SVG icons and authentic brand marks are permitted (emojis remain prohibited); subtle user-triggered CSS transitions and `@view-transition` crossfades are permitted with `prefers-reduced-motion` support (SPA routing and animation libraries remain excluded); and Contact & Resume use a redesigned structured-row layout with `Copy Email` (contact forms and Formspree remain excluded).
>
> **Owner Revision (Batch 5.3):** Shared control corner radius updated to `8px`; footer simplified to owner attribution and `Back to top`; terminal title bar centered with a stable bounded output viewport across `clear` and long outputs; TraceLens release action targets `https://github.com/Tanmay-Bhatnagar22/TraceLens/releases` (`View Releases`); About `What I Build` refined to `Selected Work` editorial rows; project screenshots are clickable and zoomable in `ScreenshotDialog.astro` with full-width gallery layout; and Aesora/EAD informational disclosures use neutral surface styling instead of error-red treatment while preserving all factual limitations.
>
> **Owner Revision (Batch 5.5):** Added three case-study enhancements across all four existing `/projects/<slug>` routes without introducing new routes, backend services, or npm dependencies: (1) interactive component-topology architecture explorers (`ArchitectureDiagram.astro` + `src/data/project-architecture.ts`) using native `<details>`/`<summary>` disclosures with progressive-enhancement jump links; (2) evidence-backed Engineering Decision Records (`EngineeringDecisions.astro` + `src/data/engineering-decisions.ts`, 3 records per project, 12 total) distinguishing documented choices from objective architectural analysis without fabricated historical motivations or dates; and (3) shared case-study quick navigation (`CaseStudyNavigation.astro` + `src/data/case-study-sections.ts`) with desktop sticky links, mobile collapsible `<details>`, native anchor navigation, and `IntersectionObserver` active-section highlighting. Metadata Privacy Lab remains reserved for Batch 5.6; Engineering Notes, Engineering Journal, and blog routes remain excluded.
>
> **Owner Revision (Batch 5.6):** Implemented the TraceLens-exclusive educational **Metadata Privacy Lab** (`MetadataPrivacyLab.astro`, `src/data/metadata-privacy-lab.ts`, `src/lib/metadata-privacy-lab.ts`) at `/projects/tracelens#metadata-privacy-lab` as the final planned major feature for `v1.0.0`. Uses predefined synthetic Image, Document, and Audio samples, derived counters, `Simulate sanitization` / `Reset example` controls, a `<noscript>` static fallback, and a TraceLens-only `CaseStudyNavigation` entry. No file uploads, real file access, persistent state, arbitrary privacy scores, new routes, or new dependencies are introduced; Engineering Notes, Engineering Journal, blogs, command palettes, and contact forms remain excluded.

---

## 3. Product Vision

Deliver a credible, fast, accessible, and security-conscious technical portfolio that demonstrates engineering rigor through both its documented projects and its own implementation. The site avoids generic portfolio templates, decorative clutter, and unverified claims in favor of a restrained Technical Editorial experience (`Midnight Terminal`) where every claim is traceable to verified evidence.

---

## 4. Target Audience

| Audience Segment | Primary Goals | Key Evaluation Criteria |
|---|---|---|
| Technical Recruiters and Hiring Managers | Assess role fit, verify background, and access resume and contact links quickly | Clear information hierarchy, immediate resume access, factual experience/education, and unambiguous project roles |
| Security Researchers and Practitioners | Evaluate security mindset, defensive/forensic depth, and threat awareness | Honest security considerations, disclosed limitations, absence of exaggerated claims, and secure site implementation |
| Software Engineers | Inspect architectural decisions, code quality, testing evidence, and stack fluency | Technical depth in case studies, repository links, real application screenshots, and clean site performance |
| Potential Collaborators | Understand active research/engineering interests and initiate contact | Clear project motivation, known limitations, and accessible professional links |

---

## 5. Product Objectives

- **OBJ-01:** Establish a credible, factually accurate professional identity for Tanmay Bhatnagar across cybersecurity, digital forensics, security research, and secure software development.
- **OBJ-02:** Showcase selected engineering and research projects with meaningful technical depth, architectural clarity, security analysis, and transparent limitations.
- **OBJ-03:** Provide frictionless access to the owner's resume, GitHub profile (`https://github.com/Tanmay-Bhatnagar22`), LinkedIn profile (`https://www.linkedin.com/in/tanmay-bhatnagar-vit`), and contact channels.
- **OBJ-04:** Support both conventional web navigation and an interactive client-side terminal backed by shared content sources.
- **OBJ-05:** Deliver a distinctive, deliberately structured Technical Editorial interface that avoids generic AI-generated portfolio patterns.
- **OBJ-06:** Demonstrate secure software engineering, accessibility, and static-first performance practices through the portfolio's own build and deployment.

---

## 6. Scope

### 6.1 Mandatory Initial Release Scope (`v1.0.0`)

- Static-first portfolio website built with Astro, strict TypeScript, Tailwind CSS, and React only for justified interactive islands.
- All 13 approved information architecture sections (Section 8.1).
- Detailed technical case studies for the current initial-release project inventory: TraceLens, Nexis, Aesora, and Explainable Autism Detection (subject to change only with explicit owner approval during content verification).
- Client-side simulated interactive terminal integrated into the Hero section (Option A layout) with the full allowlisted command set (Section 9).
- Midnight Terminal visual system and Technical Editorial layout constraints (Section 10).
- Verified content enforcement and explicit exclusions (Section 11).
- Automated quality, security, and accessibility checks via GitHub Actions and deployment to Cloudflare Pages.

### 6.2 Out-of-Scope Features

The following features are explicitly excluded from the `1.0.0` release:

- Real operating system shell execution or server-side command execution.
- User authentication, accounts, or session management.
- Backend servers or databases without a demonstrated, approved requirement.
- Admin dashboards or content management systems (CMS) without a demonstrated requirement.
- Chatbots or AI conversational widgets.
- Fake or simulated visitor statistics and telemetry counters.
- Advanced cybersecurity attack/defense simulations or interactive digital forensics laboratories.
- Unnecessary analytics integrations or third-party tracking scripts.
- Paid hosting, paid domains, or paid third-party SaaS dependencies.
- Light-mode theme toggle (unless explicitly approved in a future release).
- Features, animations, or visual elements introduced solely for decorative purposes.
- GitHub Resume Automation project (excluded from initial release).
- GitHub contribution/activity graphs.
- Vityarthi and MATLAB certifications.

### 6.3 Optional Future Enhancements (Post-`v1.0.0`)

Future enhancements may be considered only after `v1.0.0` verification and explicit owner approval:

- **OPT-001:** Additional verified project case studies or technical write-ups added through the shared content pipeline.
- **OPT-002:** Light-mode theme support, subject to contrast verification and design system approval.
- **OPT-003:** Custom domain configuration if acquired independently of the zero-budget constraint.
- **OPT-004:** Additional allowlisted terminal commands mapped to new verified content sections.

---

## 7. User Journeys

### UJ-01: Recruiter Fast-Scan and Resume Retrieval
1. Visitor lands on the home page via desktop or mobile.
2. Visitor reads the Hero introduction without being blocked by animations or forced terminal focus.
3. Visitor uses conventional header navigation to jump to Selected Projects, Experience, Education, Certifications, or Resume.
4. Visitor inspects TraceLens (visually prominent) and other selected projects, then downloads or views the resume and opens LinkedIn/GitHub links.

### UJ-02: Engineer or Security Reviewer Deep Dive
1. Visitor lands on the Hero section and either clicks into a project case study from Selected Projects or explores via the interactive terminal (`ls projects/`, `cat projects/tracelens`, `open tracelens`).
2. Visitor navigates to the dedicated project case study page.
3. Visitor reviews problem statement, technical architecture, core functionality, security considerations, real application screenshots, testing/validation evidence, and known limitations.
4. Visitor follows the verified repository link (or live demo/download link where applicable) to inspect the source code.

### UJ-03: Terminal-First Interactive Exploration
1. Visitor focuses the terminal intentionally (click or keyboard Tab) on desktop or expands the compact terminal preview on mobile.
2. Visitor inspects the initial verified output (`whoami`, `ls projects/`), runs `help`, and uses Tab autocompletion and arrow-key history to query `skills`, `experience`, `education`, `certifications`, `resume`, and `contact`.
3. Visitor runs `open <project>` to navigate directly to a project case study page.

### UJ-04: Broken URL Recovery
1. Visitor navigates to a non-existent route.
2. Site serves the custom 404 page styled consistently with Midnight Terminal.
3. Visitor returns to the home page or project index using conventional navigation links.

---

## 8. Functional Requirements

### 8.1 Information Architecture

- **FR-001 (Mandatory):** The website must implement the following 13 sections/pages without introducing unnecessary routes or redundant sections:
  1. **Header and Conventional Navigation:** Persistent, keyboard-accessible navigation linking to primary sections, projects, resume access, and contact/professional links.
  2. **Hero Section with Integrated Interactive Terminal:** Combines the owner introduction with the interactive terminal in the approved Option A layout.
  3. **About:** Concise, factual overview of academic background (B.Tech CSE, Cybersecurity and Digital Forensics specialization) and engineering/research focus.
  4. **Selected Projects:** Curated overview of the four approved projects with clear navigation to individual case studies.
  5. **Individual Technical Project Case Studies:** Dedicated routes/views for each selected project containing all required case study fields.
  6. **Technical Skills:** Structured categorization of verified languages, tools, security/forensics domains, and engineering capabilities without proficiency percentages.
  7. **Professional Experience:** Chronological or structured record of verified roles, responsibilities, and outcomes (omitted or blocked from release if unverified, per CONT-008).
  8. **Education:** Verified academic degree, institution, specialization, and relevant coursework/dates.
  9. **Certifications:** Verified certifications only, excluding Vityarthi and MATLAB certifications.
  10. **Resume Access:** Direct, reliable mechanism to view and/or download the owner's resume from both conventional navigation and the terminal.
  11. **Contact and Professional Links:** Verified contact method(s) plus GitHub and LinkedIn links.
  12. **Footer:** Minimal, structured footer with essential navigation, copyright/ownership attribution, and no decorative clutter.
  13. **Custom 404 Page:** Informative error page with navigation back to valid portfolio routes.

### 8.2 Project Showcase and Case Studies

- **FR-002 (Mandatory):** The Selected Projects section must feature the current initial-release project inventory:
  - TraceLens
  - Nexis
  - Aesora
  - Explainable Autism Detection
  Changes to this project inventory (adding, removing, or renaming projects) are permitted only through explicit owner approval during content verification. Any approved inventory change must be reflected consistently across navigation, case studies, shared content sources, and terminal output.
- **FR-003 (Mandatory):** TraceLens must receive greater visual prominence and technical depth in the showcase hierarchy without repeatedly labeling it as a "flagship project."
- **FR-004 (Mandatory):** GitHub Resume Automation must be excluded from the initial release.
- **FR-005 (Mandatory):** Each individual project case study must support the following structured fields:
  - Project overview
  - Problem statement
  - Purpose and motivation
  - Technical architecture
  - Technology stack
  - Core functionality
  - Security considerations
  - Actual application screenshots (preferred over illustrations or stock imagery)
  - Testing and validation evidence
  - Known limitations
  - Repository link
  - Live demonstration or download link (included only where applicable and verified)
- **FR-006 (Mandatory):** The Explainable Autism Detection case study must explicitly represent the project as a research prototype with mock inference where applicable, and must not imply clinical validation, diagnostic effectiveness, or real model capabilities without supporting evidence.
- **FR-007 (Mandatory):** Conventional UI pages and the interactive terminal must consume project and portfolio metadata from shared content sources so project identifiers, summaries, and links remain consistent.

### 8.3 Technical Stack Baseline

- **FR-008 (Mandatory):** The implementation must use Astro as the primary static site framework, strict TypeScript, Tailwind CSS, and React only for interactive components where client-side state is justified (such as the interactive terminal).
- **FR-009 (Mandatory):** Automated quality checks must be configured in GitHub Actions, and production hosting must target Cloudflare Pages at zero hosting cost.
- **FR-010 (Mandatory):** No backend service or database may be introduced unless a demonstrated requirement is explicitly approved.

---

## 9. Interactive Terminal Requirements

### 9.1 Status and Layout

- **TERM-001 (Mandatory):** The interactive terminal is a mandatory initial-release feature.
- **TERM-002 (Mandatory):** The Hero section must use the approved **Option A** layout:
  - **Desktop:** Owner introduction positioned on the left; interactive terminal positioned on the right.
  - **Mobile:** Interactive terminal stacked below the introduction.
  - **Smaller screens:** Support a compact terminal preview with an optional user-triggered expansion control.

### 9.2 Initial Output

- **TERM-003 (Mandatory):** On load, the terminal must display actual professional information and verified project identifiers rather than generic filler. Illustrative structure:

```text
$ whoami
tanmay — secure software dev · digital forensics

$ ls projects/
tracelens/  aesora/  nexis/
explainable-autism-detection/

Type 'help' to explore.

$
```

- **TERM-004 (Mandatory):** Exact output copy and project slugs must be sourced from the verified portfolio content inventory (`CONTENT.md`).

### 9.3 Controlled Command System

- **TERM-005 (Mandatory):** The terminal must implement an explicit allowlist supporting the **19 owner-approved top-level commands** (the 15 original mandatory command capabilities plus 4 approved shell-style navigation extensions per Batch 6.2 Decision A; see `ARCHITECTURE.md` Section 10.2 for full argument grammar):
  - `help` — Lists available commands and brief usage descriptions.
  - `whoami` — Displays verified owner identity and focus summary.
  - `ls` (including `ls projects/`, `ls .`, `ls ~`) — Lists virtual portfolio entries or approved project slugs.
  - `cat` (`cat projects/<project>`, `cat <slug>` in `~/projects`, and virtual files `about.txt`, `skills.txt`, `contact.txt`) — Displays a structured summary of the specified verified project or section.
  - `open` (`open <project>` and approved static targets `home`, `/`, `about`, `projects`, `skills`, `experience`, `credentials`, `certifications`, `contact`, `resume`, `github`, `linkedin`) — Navigates to the specified project's case study page or approved portfolio target.
  - `skills` — Displays verified technical skills grouped by category.
  - `experience` — Displays verified professional experience summary.
  - `education` — Displays verified education details.
  - `certifications` — Displays verified certifications (excluding Vityarthi, MATLAB, and NPTEL).
  - `resume` — Provides resume access or triggers navigation to the resume resource.
  - `github` — Opens or displays the verified GitHub profile link.
  - `linkedin` — Opens or displays the verified LinkedIn profile link.
  - `contact` — Displays verified contact information and navigation link.
  - `history` — Displays previously executed commands in the current session.
  - `clear` — Clears the terminal output buffer.
  - `about` — Displays extended background and focus areas (approved extension).
  - `cd` (`cd`, `cd ~`, `cd /`, `cd ..`, `cd projects`, `cd projects/`) — Changes the simulated virtual working directory (`~` or `~/projects`) (approved extension).
  - `pwd` — Prints the current simulated virtual working directory (approved extension).
  - `projects` — Lists approved projects with summaries and `/projects` link (approved extension).
- **TERM-006 (Mandatory):** The terminal must support:
  - Command history navigation via Up/Down arrow keys.
  - Tab-based command and project-slug autocompletion when the terminal input has an active completable token, paired with accessible completion instructions and an alternative completion mechanism (such as selectable completion suggestions or Right Arrow acceptance) so completion does not depend exclusively on Tab.
  - Graceful, informative error responses for unknown commands or invalid arguments.
  - Keyboard-accessible input, submission, and focus management.
  - Direct navigation to actual portfolio sections and project pages.
  - Shared content sources with the conventional interface.

### 9.4 Interaction Constraints

- **TERM-007 (Mandatory):** Terminal usage must always be optional; every page, section, project, and link must be fully accessible through conventional navigation.
- **TERM-008 (Mandatory):** The terminal input must not be auto-focused on page load and must not automatically trigger the mobile virtual keyboard.
- **TERM-009 (Mandatory):** Terminal output and long tokens must wrap or scroll within the terminal container without causing horizontal page overflow.
- **TERM-010 (Mandatory):** Keyboard focus must never be trapped inside the terminal component:
  - `Shift+Tab` must always permit backward focus navigation out of the terminal input.
  - `Escape` must dismiss any active completion state and return the terminal to standard focus behavior.
  - When autocompletion is not applicable (e.g., empty input, no matching completion, or completion dismissed), `Tab` must retain normal browser focus navigation out of the terminal.
  - Completion mode must provide a predictable exit mechanism so keyboard-only users can always move past the terminal.
- **TERM-011 (Mandatory):** Any initial typing animation must run at most once per page load and complete in under 2 seconds. *(Batch 6.2 Decision D: The approved implementation renders initial output immediately with zero typing animation, satisfying this requirement.)*
- **TERM-012 (Mandatory):** When `prefers-reduced-motion: reduce` is active, typing animations must be bypassed and initial output must render immediately (already immediate in the approved implementation).

### 9.5 Terminal Security Constraints

- **TERM-013 (Mandatory):** The terminal must operate strictly as a simulated client-side command interpreter. It must never provide access to a real OS shell, server-side command execution, arbitrary JavaScript evaluation (`eval`, `Function`, etc.), or unrestricted network requests.
- **TERM-014 (Mandatory):** Command dispatch must use an explicit command allowlist, and all user-controlled input echoed back to the UI must be safely rendered as text (preventing HTML injection and XSS).

---

## 10. Design Constraints

Detailed visual specifications will be defined in `DESIGN.md`. The following constraints are mandatory baselines for `v1.0.0`:

### 10.1 Design System and Color Tokens (`Midnight Terminal`)

- **DES-001 (Mandatory):** The visual design must strictly use the approved `Midnight Terminal` color tokens without arbitrary modifications:

| Token | Hex Value | Purpose |
|---|---|---|
| Background | `#0B0F14` | Main background |
| Surface | `#121821` | Secondary surfaces and terminal |
| Border | `#1F2A37` | Decorative borders and dividers |
| Primary text | `#E6EDF3` | Primary content |
| Muted text | `#8B98A9` | Secondary content |
| Terminal accent | `#4ADE80` | Terminal prompts, commands and cursor |
| Interactive accent | `#7AA2F7` | Links, buttons and interactive elements |
| Highlight accent | `#F7768E` | Meaningful security-related highlights |

### 10.2 Typography

- **DES-002 (Mandatory):** Use `Geist Sans` for general website content and `IBM Plex Mono` for terminal and technical content.
- **DES-003 (Mandatory):** Font assets must be self-hosted in `WOFF2` format, subject to verification of applicable font licenses.

### 10.3 Visual and Editorial Constraints (`Technical Editorial`)

- **DES-004 (Mandatory):** Adhere to the `Technical Editorial` design language characterized by strong typography, intentional whitespace, and content-driven layouts.
- **DES-005 (Mandatory):** The interface and content must strictly exclude:
  - Emojis anywhere in website content, UI labels, or terminal output.
  - Unnecessary gradients.
  - Decorative neon glows.
  - Particle backgrounds.
  - Excessive or purely decorative animations.
  - Repetitive generic bento grid layouts.
  - Fake hacking simulations.
  - Unnecessary decorative elements.
  - Generic AI-generated marketing language.
- **DES-006 (Mandatory):** Prefer actual application screenshots over illustrations or stock imagery. Functional icons are permitted only where they serve a clear usability purpose.

---

## 11. Content Requirements

Verified content will be maintained in `CONTENT.md`. All content rendered in `v1.0.0` must satisfy the following rules:

- **CONT-001 (Mandatory):** All personal, academic, and professional claims must be factually accurate and traceable to verified records.
- **CONT-002 (Mandatory):** Never invent project metrics, download counts, user numbers, certifications, professional experience, or achievements.
- **CONT-003 (Mandatory):** Never fabricate testimonials or endorsements, and never exaggerate technical expertise.
- **CONT-004 (Mandatory):** Do not display arbitrary skill proficiency percentages or numeric skill bars.
- **CONT-005 (Mandatory):** Clearly disclose known limitations for every showcased project.
- **CONT-006 (Mandatory):** Explicitly exclude Vityarthi certifications, MATLAB certifications, GitHub Resume Automation, and any GitHub activity graph.
- **CONT-007 (Mandatory):** Do not expose unnecessary personal information (such as residential address, personal phone numbers, or sensitive identifiers).
- **CONT-008 (Mandatory):** Pending-verification markers are permitted in internal documentation and content preparation records (`CONTENT.md`) only. Production pages must never expose development placeholders, `TODO` markers, or unverified claims. Unverified optional content must be omitted until verified, and missing mandatory content must be treated as a release blocker.

---

## 12. Non-Functional Requirements

### 12.1 Performance

- **NFR-001 (Mandatory):** Prefer static HTML/CSS generation via Astro and minimize client-side JavaScript shipped to visitors.
- **NFR-002 (Mandatory):** Optimize images (modern formats, explicit dimensions) and self-hosted `WOFF2` fonts (`font-display` strategy) to prevent unnecessary layout shifts (CLS).
- **NFR-003 (Mandatory):** Avoid unnecessary third-party runtime dependencies, trackers, or external font/script CDNs.
- **NFR-004 (Mandatory):** Conventional navigation and all static content must remain fully usable if JavaScript for the interactive terminal fails to load or is disabled.

### 12.2 Responsive Design

- **NFR-005 (Mandatory):** The site must adapt cleanly across common mobile, tablet, laptop, and desktop viewports with zero horizontal page overflow and no inaccessible or overlapping controls.

### 12.3 Search Engine Optimization (SEO)

- **NFR-006 (Mandatory):** Every indexable page must include unique, descriptive `<title>` tags, meta descriptions, Open Graph metadata, canonical URLs, and semantic heading hierarchy (`h1`–`h3`).
- **NFR-007 (Mandatory):** Provide a generated XML sitemap and `robots.txt` configuration.
- **NFR-008 (Mandatory):** Enforce appropriate indexing rules: allow indexing on production deployments while preventing search engine indexing on preview deployments via an explicit `noindex` directive in HTML metadata or the `X-Robots-Tag` HTTP response header (do not rely solely on `robots.txt` crawl restrictions). Indexing prevention is not an access-control or confidentiality mechanism; access restrictions must be evaluated separately for any preview deployment containing unpublished or sensitive content.

---

## 13. Security and Privacy Requirements

Detailed security controls will be maintained in `SECURITY.md`. Baseline requirements for `v1.0.0`:

- **SEC-001 (Mandatory):** Enforce HTTPS in production on Cloudflare Pages.
- **SEC-002 (Mandatory):** Configure HTTP security headers (including `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, and framing protections) compatible with Astro static output and self-hosted assets.
- **SEC-003 (Mandatory):** Maintain zero hardcoded secrets, API keys, tokens, or credentials in the repository or build artifacts.
- **SEC-004 (Mandatory):** Collect no unnecessary personal data and include no third-party tracking scripts or invasive analytics.
- **SEC-005 (Mandatory):** Enforce strict client-side terminal allowlisting and safe text rendering (TERM-013, TERM-014).
- **SEC-006 (Mandatory):** Apply safe external link attributes (`rel="noopener noreferrer"` where `target="_blank"` is used) and validate URL schemes (`https://`, `mailto:` only where appropriate).
- **SEC-007 (Mandatory):** Run automated dependency vulnerability auditing (`npm audit` or equivalent) in CI/CD before release.
- **SEC-008 (Mandatory):** Audit all public assets (screenshots, PDFs, metadata, fonts) before release to ensure no sensitive personal, institutional, or system information is leaked.

---

## 14. Accessibility Requirements

- **A11Y-001 (Mandatory):** Target WCAG 2.2 Level AA compliance across all pages and interactive components.
- **A11Y-002 (Mandatory):** Ensure full keyboard navigability across header navigation, project cards, case studies, resume links, and the interactive terminal, with clearly visible focus indicators.
- **A11Y-003 (Mandatory):** Use semantic HTML landmarks (`header`, `nav`, `main`, `section`, `article`, `footer`) and proper heading order.
- **A11Y-004 (Mandatory):** Provide meaningful alternative text (`alt`) for all informative screenshots and images, and hide purely decorative elements from assistive technologies.
- **A11Y-005 (Mandatory):** Verify sufficient color contrast for all `Midnight Terminal` foreground/background pairings, especially `#8B98A9` muted text and `#4ADE80` / `#7AA2F7` / `#F7768E` accents on `#0B0F14` and `#121821`.
- **A11Y-006 (Mandatory):** Respect `prefers-reduced-motion: reduce` across all transitions and terminal output rendering.
- **A11Y-007 (Mandatory):** Provide accessible labeling (`aria-label` / associated `<label>`), clear command feedback, and restrained live-region usage for the interactive terminal so screen reader users are not overwhelmed by verbose or rapid announcements.

---

## 15. Release Milestones

The original planning milestones are retained for context. Production shipped December 11, 2026.

| Target Date | Milestone | Primary Deliverables |
|---|---|---|
| December 4, 2026 | Planning, Documentation, Design Foundation, and Initialization | Approved `PRD.md`, `ARCHITECTURE.md`, `DESIGN.md`, `CONTENT.md`, `SECURITY.md`, `TASKS.md`, and repository setup |
| December 5, 2026 | Core Website, Interactive Terminal, and Case Studies | 13-section layout, Midnight Terminal styling, Option A Hero + interactive terminal, and 4 project case studies |
| December 6, 2026 | Verification and Production Deployment | Accessibility/security audits, link and responsive checks, GitHub Actions CI green, and Cloudflare Pages `v1.0.0` launch |

---

## 16. Measurable Acceptance Criteria

Passing automated Lighthouse scores alone must not be treated as proof of accessibility or security compliance. Release `1.0.0` requires all of the following target checks to pass:

- **AC-001 (Lighthouse Targets):** Production build achieves target Lighthouse scores of Performance >= 90, Accessibility >= 95, Best Practices >= 95, and SEO >= 95 across representative desktop and mobile runs.
- **AC-002 (Conventional Navigation):** Every navigation link, section anchor, project card, and custom 404 recovery link resolves cleanly with zero console errors, including when terminal JavaScript is disabled.
- **AC-003 (Terminal Command Execution and Keyboard Accessibility):** All 19 allowlisted commands (the 15 original mandatory capabilities and 4 approved extensions) execute accurately against shared content sources, with working Up/Down history, Tab autocompletion, `open <project>` routing, and accessible completion instructions/alternatives. Manual keyboard testing must verify that `Escape` dismisses any active completion state, `Shift+Tab` moves focus backward cleanly, `Tab` retains normal focus navigation when completion is not applicable, and no keyboard trap occurs.
- **AC-004 (Invalid Command Handling):** Unknown commands, empty inputs, and malformed arguments return safe, non-executing text responses without crashes or HTML injection.
- **AC-005 (Mobile Responsiveness):** Zero horizontal overflow (`scrollWidth <= clientWidth`) at common mobile (360px–390px), tablet (768px), and desktop (1280px+) viewports; compact terminal preview expands/collapses cleanly without auto-opening the mobile keyboard.
- **AC-006 (Resume Accessibility):** Resume is reachable within one click from conventional navigation and via the `resume` terminal command, with verified file integrity and accessible link labeling.
- **AC-007 (Project Case Study Completeness):** All four selected projects include all 12 required case study fields (with live/download links where verified, TraceLens given primary prominence without repetitive "flagship" phrasing, and Explainable Autism Detection accurately framed as a research prototype).
- **AC-008 (Broken-Link Detection):** Automated link checking reports zero confirmed broken internal links, and all external links are verified before release. Automated external-link failures caused by rate limiting, authentication requirements, bot protection, or temporary service outages must be distinguished from genuinely broken links, verified manually when inconclusive, and any unresolved failures must be documented rather than silently ignored.
- **AC-009 (Security Checks):** Dependency audit reports no unresolved high/critical vulnerabilities; production headers (HTTPS, CSP, `X-Content-Type-Options`, `Referrer-Policy`) are verified; public assets contain no leaked secrets or sensitive metadata.
- **AC-010 (Production Deployment and Preview Indexing Verification):** Cloudflare Pages production deployment succeeds via GitHub-linked workflow and serves the `v1.0.0` build cleanly with production indexing enabled. Preview deployments are verified to emit an explicit `noindex` directive (HTML meta or `X-Robots-Tag` header) rather than relying solely on `robots.txt`, with access controls evaluated separately if previews contain unpublished or sensitive content.
- **AC-011 (Content Verification and Release Readiness):** Production pages contain zero development placeholders, `TODO` markers, or unverified claims; unverified optional content is omitted, and all mandatory content is verified prior to release.

---

## 17. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Unverified project claims, metrics, or missing screenshots during content prep | Delays launch or compromises factual integrity | Maintain strict verification gate in `CONTENT.md`; mark unverified fields as pending rather than inventing data |
| Contrast failure on `#8B98A9` muted text or accent colors on `#121821` | Fails WCAG 2.2 AA accessibility target | Retain all eight approved `Midnight Terminal` colour tokens; audit pairings in `DESIGN.md` to ensure WCAG 2.2 AA contrast for all text, focus indicators (using existing interactive accent colours), and interactive component boundaries; require explicit owner approval for any additional colour token |
| Terminal JavaScript increases bundle size or traps keyboard focus | Degrades Lighthouse Performance or fails accessibility | Isolate terminal as a lightweight React island, hydrate lazily if appropriate, and test keyboard Tab/Esc escape paths |
| Self-hosted `WOFF2` font licensing ambiguity | Legal or redistribution compliance issue | Verify Geist Sans and IBM Plex Mono open-source license terms before bundling assets into the repository |
| Compressed 3-day target schedule (Dec 4–6, 2026) | Incomplete case studies or skipped verification | Prioritize verified content and core static routes first; treat optional enhancements as strictly post-`v1.0.0` |

---

## 18. Production acceptance record

The approved revisions retain four case studies, six public credentials after removing three NPTEL entries, 19 terminal commands, dedicated section routes and the TraceLens-only synthetic lab. The site uses a sanitized PDF, direct contact links, self-hosted OFL fonts and build-generated CSP hashes. Historical milestones yield to these decisions.

| Requirements | Evidence and limits at the deployed revision |
|---|---|
| FR, TERM, DES, CONT · AC-002–007, AC-011 | Static pages, shared content, bounded terminal, responsive layouts, resume and case studies implemented. Phase 8 browser tests cover invalid input, navigation, keyboard behavior and viewport checks. Owner confirmed the main live flows. Full production command-by-command and console results were not supplied. |
| NFR-001–005, A11Y · AC-001 | Static generation, optimized local assets, no tracking and JS-independent navigation implemented. Owner confirmed 10/10 accessibility checks. Performance, accessibility and best practices met targets on both devices. Production CLS ≤ 0.1 remains unverified. |
| AC-008 | Owner found no broken links. The walkthrough does not establish exhaustive external availability. |
| SEC · AC-009 | Recorded audit and privacy gates passed. HTTPS and enforcing headers observed. Windows curl intermittently reset TLS connections for unknown reasons despite successful browser and mobile-data verification. |
| NFR-006–008 · AC-010 | Production deployed with canonical metadata. Owner verified robots.txt and 11 sitemap URLs. Preview noindex tested locally. No preview deployment existed (EXC-PREVIEW-001). Actual search indexing is unknown. |

### Owner decisions of December 12, 2026

The owner formally accepted the production browser verification and the following four exceptions for v1.0.0.

**EXC-SEO-001** — On December 12, 2026 the owner accepted 92 desktop and 92 mobile against the unmet SEO target of 95. Lighthouse reported a CSP violation retrieving robots.txt. Manual robots.txt and sitemap checks passed. Preserve CSP. The audit used a tracking query parameter. No clean canonical audit or individual FCP, LCP, TBT, CLS or Speed Index measurements were supplied.

**EXC-404-001** — Direct `/404` returns HTTP 200 with `noindex, nofollow`. The owner accepted this because nonexistent URLs return HTTP 404 with the custom recovery page.

**EXC-PREVIEW-001** — Live preview verification was inapplicable because no preview deployment was created. Preserve build-level preview indexing safeguards and check any future deployed preview.

**EXC-CLS-001** — The owner accepted the absence of production CLS measurements. The target of CLS ≤ 0.1 remains unverified.

## 19. Definition of Done (`v1.0.0`)

The owner accepted all 60 mandatory tasks across 10 phases (100%). Implementation and production deployment are complete. The original criteria below apply subject to Section 18. See [TASKS.md](TASKS.md) for the distinction between measured results and acceptance by exception.

1. `PRD.md`, `ARCHITECTURE.md`, `DESIGN.md`, `CONTENT.md`, `SECURITY.md`, and `TASKS.md` are completed and aligned.
2. All mandatory functional (`FR-*`), terminal (`TERM-*`), design (`DES-*`), content (`CONT-*`), non-functional (`NFR-*`), security (`SEC-*`), and accessibility (`A11Y-*`) requirements are implemented and verified.
3. All four selected project case studies are populated with verified content, real screenshots, disclosed limitations, and working repository links.
4. No excluded items (GitHub Resume Automation, Vityarthi/MATLAB certifications, GitHub activity graph, emojis, decorative clutter) are present in the codebase or deployed site.
5. Automated CI checks (type checking, build, link checks, dependency audit) pass in GitHub Actions.
6. Manual keyboard, screen-reader, reduced-motion, and mobile viewport checks pass.
7. All acceptance criteria (`AC-001` through `AC-011`) are verified against the live Cloudflare Pages production deployment.
