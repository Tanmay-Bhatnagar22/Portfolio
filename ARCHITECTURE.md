# System Architecture Specification: Portfolio

## 1. Document Metadata and Status

| Field | Value |
|---|---|
| Project Name | Portfolio |
| Document Type | System Architecture Specification (`ARCHITECTURE.md`) |
| Release Version | 1.0.0 |
| Status | `Approved — Ready for Implementation; Production Release Checks Pending` |
| Portfolio Owner | Tanmay Bhatnagar |
| Target Launch Date | December 6, 2026 |
| Related Documents | `PRD.md`, `CONTENT.md`, `DESIGN.md`, `SECURITY.md`, `TASKS.md` |

### 1.1 Document Boundaries and Requirement Classification

This document defines the technical structure, component boundaries, content pipeline, security boundaries, build/CI workflow, and Cloudflare Pages deployment architecture for version `1.0.0` of the Portfolio website. It operates strictly within the approved requirements of `PRD.md`, `CONTENT.md`, and `DESIGN.md` without redefining them:

- `PRD.md`: Product requirements, route inventory, terminal command allowlist, and acceptance criteria.
- `CONTENT.md`: Owner-confirmed copy, 4 verified project records, 6 approved public credentials (9 original certificate PDFs remain private), and asset privacy inventory.
- `DESIGN.md`: `Midnight Terminal` visual tokens, typography, `Technical Editorial` layout, and WCAG 2.2 AA interaction rules.
- `SECURITY.md` *(subsequent phase)*: Detailed threat modeling, exact CSP directives, and security verification procedures.

> **Owner Revision (Batch 4.4):** Static route output includes dedicated pages `/about`, `/projects`, `/skills`, `/experience`, `/credentials`, and `/contact` alongside `/` and `/404` (8 static HTML pages in Batch 4.4; 4 `/projects/<slug>` case study pages remain Phase 5). Sanitized certificate image previews are prepared outside the repository pending explicit owner approval before copying into `src/assets/credentials/`.
>
> **Owner Revision (Batch 4.4.3):** Sanitized certificate previews are statically imported via `CREDENTIAL_ASSETS` in `src/data/asset-registry.ts` (`src/assets/credentials/*.png`) and rendered on `/credentials` with `CertificateDialog.astro` (native `<dialog>` + `<noscript>` fallback). Shared button styling is centralized in `src/styles/global.css` and `src/components/ui/ActionLink.astro`.
>
> **Owner Revision (Batch 5.2):** Implemented all 4 static `/projects/<slug>` case studies (`12` total static HTML pages), reduced public credentials from `9` to `6` (removing the 3 NPTEL entries and PNG copies), added shared `src/components/ui/Icons.astro` inline SVG iconography, added CSS motion tokens and `@view-transition` progressive enhancement, redesigned `Contact.astro` (`Get in touch` + `navigator.clipboard.writeText` `Copy Email`, zero forms/Formspree), moved `#top` to document root in `BaseLayout.astro`, and made certificate preview images clickable triggers for `CertificateDialog.astro`.
>
> **Owner Revision (Batch 5.3):** Updated `--radius-control` to `8px`, simplified `Footer.astro`, stabilized `InteractiveTerminal.tsx` flex-column height and centered title bar, updated TraceLens release link to `/releases`, refined `about.astro` to `Selected Work` editorial rows, expanded case study `#screenshots` to full container width with clickable thumbnails and zoomable `ScreenshotDialog.astro` (`100%`/`150%`/`200%`), relocated compact `#explore` after screenshots, and aligned secondary card heights via neutral EAD/Aesora disclosure presentation.
>
> **Owner Revision (Batch 5.4):** Updated `--radius-control` to `12px` (retaining `6px` for terminal controls/tech tags and `8px` for cards/dialogs), removed the `/contact` eyebrow heading, eliminated nested overflow in `ScreenshotDialog.astro` with a single `.screenshot-viewport` panning region (scoped hidden scrollbar chrome), and set `loading="eager"` on `ProjectCard.astro` previews so all 4 project thumbnails decode reliably on `/projects`.
>
> **Owner Revision (Batch 5.5):** Extended `src/data/` with `project-architecture.ts`, `engineering-decisions.ts`, and `case-study-sections.ts` (validated in `validate.ts`), added `EngineeringDecisions.astro` and `CaseStudyNavigation.astro`, and upgraded `ArchitectureDiagram.astro` to native `<details>`/`<summary>` interactive component inspection with progressive-enhancement vanilla JS (no new React islands, diagram libraries, npm dependencies, or routes). Metadata Privacy Lab is reserved for Batch 5.6; Engineering Notes/Journal remain excluded.
>
> **Owner Revision (Batch 5.6):** Added the TraceLens-exclusive `MetadataPrivacyLab.astro` component (`src/data/metadata-privacy-lab.ts`, `src/lib/metadata-privacy-lab.ts`) and conditional `metadata-privacy-lab` entry in `src/data/case-study-sections.ts` using native Astro HTML, CSS, and route-local vanilla TypeScript (no new React island, no new npm dependencies, no new routes, and zero lab runtime bundled onto unrelated pages).

Throughout this specification, items are explicitly labeled as:
- **Approved Requirement:** Mandated by `PRD.md`, `CONTENT.md`, or `DESIGN.md`.
- **Recommended Implementation Default:** Practical engineering choice proposed for `v1.0.0`, subject to implementation-time verification.
- **Proposal Requiring Owner Approval:** Open technical or configuration choice requiring explicit owner sign-off before production release.

---

## 2. Architecture Goals, Constraints, and Exclusions

### 2.1 Approved Architectural Goals (`PRD.md` `FR-008`–`FR-010`, `NFR-001`–`NFR-004`, `SEC-001`–`SEC-008`)

- **Static-first website:** Pre-render all pages to static HTML and CSS at build time.
- **Build-time rendering of essential content:** All 11 homepage sections, 4 project case studies, and the custom 404 page render without runtime data fetching.
- **Minimal browser JavaScript:** Ship zero JavaScript for static sections; hydrate only justified interactive components.
- **Selective React islands:** Isolate React strictly to the interactive terminal component.
- **Strict TypeScript configuration:** Enforce compile-time type safety across content schemas, terminal logic, and UI components.
- **Centralized content management:** Single typed source of truth shared by conventional pages, metadata, and the interactive terminal.
- **Secure terminal simulation:** Client-side allowlisted command interpreter with plain-text rendering and zero execution privileges.
- **Optimized local assets:** Self-hosted `WOFF2` fonts and build-time optimized `AVIF`/`WebP` images with explicit dimensions.
- **Accessible progressive enhancement:** Full keyboard navigability, WCAG 2.2 AA alignment, and complete usability when terminal JavaScript is disabled.
- **Reproducible builds:** Committed lockfile, deterministic static output, and automated CI verification.
- **Minimal dependencies:** Avoid unnecessary UI libraries, animation frameworks, or runtime bloat.
- **Maintainable component boundaries:** Clear separation between Astro static templates, shared data, and pure terminal logic.
- **Free static hosting:** Zero-cost deployment on Cloudflare Pages.

### 2.2 Explicit Exclusions and Rationale

| Excluded Capability | Rationale |
|---|---|
| **Backend application server** | All portfolio content is static and known at build time; a server introduces unnecessary attack surface, maintenance, and hosting cost. |
| **Database** | Four projects and six public credentials fit cleanly in typed version-controlled modules; a database adds operational complexity without benefit. |
| **User authentication** | The portfolio is a public read-only showcase with no user accounts or private user sessions. |
| **Contact form** | Explicitly excluded (`CONTENT.md` Section 3); avoids spam/abuse vectors, PII storage, and backend/third-party form dependencies. |
| **Unnecessary API endpoints** | No server-side state or dynamic mutations exist in `v1.0.0`. |
| **Runtime CMS** | Content changes are infrequent and require factual/privacy review via Git PRs rather than runtime editing. |
| **Runtime GitHub API requests** | Avoids rate-limit failures, client-side network latency, and third-party availability dependencies; repository data is verified in `CONTENT.md`. |
| **Unnecessary analytics or tracking** | Preserves visitor privacy (`SEC-004`) and eliminates third-party script CSP exceptions. |
| **Unapproved third-party services** | Eliminates external font CDNs, widget scripts, and supply-chain exposure (`NFR-003`). |
| **Server-side terminal execution** | Prevents remote code execution (RCE) and shell-escape vulnerabilities; the terminal is a safe client-side portfolio navigator (`TERM-013`). |

---

## 3. Technology Stack and Responsibilities

### 3.1 Approved Stack and Integration Boundaries

| Technology | Primary Responsibility | Execution Context | Integration Boundary |
|---|---|---|---|
| **Astro** | Primary static site generator, routing, layouts, build-time image optimization, sitemap generation | Build-time (Node.js) | Consumes `src/data/` and `src/assets/`; outputs static `dist/` HTML/CSS/JS; mounts React island via `client:idle`. |
| **React** | Stateful UI rendering for the interactive terminal island only | Browser (island) + SSR pre-render | Receives serialized public subset of `src/data/` as props; delegates command parsing/execution to pure TypeScript modules. |
| **TypeScript** | Strict type checking for content schemas, Astro props, and terminal interpreter | Build-time / CI (`tsc` / `astro check`) | Enforces shared data contracts across Astro and React; compiled away before browser delivery. |
| **Tailwind CSS** | Utility styling bound to `Midnight Terminal` CSS custom properties | Build-time (CSS compilation) | Reads semantic tokens from `src/styles/tokens.css`; outputs minimal purged CSS. |
| **Git & GitHub** | Version control, PR review, and source repository hosting | Development / Remote VCS | Stores source code, sanitized implementation assets, and CI workflows; excludes `../Portfolio-Assets/`. |
| **GitHub Actions** | Automated verification and explicit Wrangler Direct Upload deployment | CI/CD runner | Runs on PRs and `main`; gates and uploads the exact verified `dist/` artifact to Cloudflare Pages. |
| **Cloudflare Pages** | Zero-cost global static CDN hosting, HTTPS termination, preview deployments, HTTP headers | Hosting / Edge CDN | Serves static `dist/` artifacts and `_headers` rules; no Workers or Pages Functions in `v1.0.0`. |

### 3.2 Dependency, Runtime, and Lockfile Strategy

- **Dependency Selection Principles:** Prefer built-in Astro/Web platform capabilities (`<dialog>`, CSS transitions, native `fetch`-free static links) over third-party packages. Every added dependency must justify its bundle, maintenance, and security footprint.
- **Deferred Version Pinning:** Exact package versions (Astro, React, Tailwind CSS, `@astrojs/react`, `@astrojs/sitemap`, test runners) are intentionally **deferred to implementation**, where current official documentation, peer-dependency compatibility, and security advisories will be verified.
- **Node.js LTS & Package Manager (Recommended Implementation Default):**
  - Use an **Active or Maintenance Node.js LTS** release supported by the selected Astro version at implementation time (e.g., Node.js `22.x` LTS, pinned via `.nvmrc` or `engines` in `package.json` after verifying Astro compatibility).
  - Use **`npm`** with a committed **`package-lock.json`** and `npm ci` in CI/CD. `npm` requires zero extra global package-manager installation on GitHub Actions or Cloudflare Pages and integrates directly with `npm audit`.

---

## 4. High-Level System Architecture

```mermaid
flowchart LR
  subgraph DEV["Development-Only Staging (Never Deployed)"]
    PA["../Portfolio-Assets/ (38 screenshots, 3 logos, 9 cert PDFs, raw resume)"]
    DOCS["PRD.md / CONTENT.md / DESIGN.md"]
  end

  subgraph REPO["Git Repository & Build-Time Sources"]
    SAN["Asset Sanitization & Selection"]
    DATA["src/data/ (Typed Content Layer)"]
    ASSETS["src/assets/ (Sanitized Images) & public/ (WOFF2, Resume PDF)"]
    PAGES["Astro Pages & Static Components"]
    TERM_LOGIC["src/lib/terminal/ (Pure TS Parser & Registry)"]
    TERM_UI["src/components/terminal/ (React Island)"]
  end

  subgraph CI["CI Verification & Deployment (GitHub Actions)"]
    BUILD["1. Check, Unit Test & Build -> dist/"]
    CHECK["2. Integration, E2E, Audit & Privacy Checks"]
    DEPLOY["3. Owner-Triggered Wrangler Direct Upload (main)"]
  end

  subgraph HOST["Public Hosting & Browser"]
    CF["Cloudflare Pages (Static CDN + _headers + HTTPS)"]
    BROWSER["Visitor Browser (Static HTML/CSS + Hydrated Terminal Island)"]
  end

  PA -->|Manual copy & sanitize| SAN
  DOCS -->|Verified facts| DATA
  SAN --> ASSETS
  DATA --> PAGES
  DATA -->|Minimal public subset| TERM_UI
  TERM_LOGIC --> TERM_UI
  ASSETS --> PAGES
  PAGES --> BUILD
  TERM_UI --> BUILD
  BUILD --> CHECK
  CHECK -->|Verified dist/ artifact| DEPLOY
  DEPLOY --> CF
  CF --> BROWSER
```

### 4.1 Environment and Artifact Boundaries

1. **Development-Only Resources:** `../Portfolio-Assets/` (external staging directory containing raw screenshots with local paths, 9 certificate PDFs, `personal-details.md`, `credentials.md`, and the unredacted resume) and repository planning docs (`PRD.md`, `CONTENT.md`, `DESIGN.md`, `ARCHITECTURE.md`, `SECURITY.md`, `TASKS.md`). These are **never** deployed to Cloudflare Pages.
2. **Build-Time Resources:** `src/data/*.ts`, `src/assets/*` (sanitized PNGs processed by Astro into `AVIF`/`WebP`), `src/styles/*.css`, Astro templates, and TypeScript modules. Compiled and bundled during `astro build`.
3. **Public Deployment Artifacts (`dist/`):** Static HTML pages, purged CSS bundles, optimized images, self-hosted `WOFF2` fonts, sanitized `Tanmay_Bhatnagar_Resume.pdf`, `sitemap-index.xml`, `robots.txt`, `404.html`, `_headers`, and the minimal JS chunk for the terminal island.
4. **Browser-Executed Code:** Only the hydrated React terminal island (`client:idle`), minimal progressive-enhancement vanilla JS (mobile navigation drawer toggle and case-study `<dialog>` lightbox close/focus restoration, if not pure CSS/HTML), and standard browser HTML/CSS rendering.

---

## 5. Proposed Repository Structure

The repository follows standard Astro conventions without unnecessary service layers, controllers, or enterprise abstractions.

```text
Portfolio/
├── .editorconfig                  [existing] Editor formatting rules
├── .gitignore                     [existing] Excludes node_modules/, dist/, .astro/, .env*
├── AGENTS.md                      [existing] Agent workspace instructions (populated later)
├── ARCHITECTURE.md                [existing] This system architecture specification
├── CONTENT.md                     [existing] Verified content inventory and asset ledger
├── DESIGN.md                      [existing] Midnight Terminal visual and interaction spec
├── PRD.md                         [existing] Product requirements and acceptance criteria
├── README.md                      [existing] Repository overview and local dev guide
├── SECURITY.md                    [existing] Threat model and security controls (next phase)
├── TASKS.md                       [existing] Implementation task breakdown (populated later)
├── .github/
│   └── workflows/
│       ├── ci.yml                 [proposed] PR and main verification pipeline
│       └── deploy.yml             [proposed] Owner-triggered Wrangler Direct Upload release
├── public/
│   ├── favicon.ico                  [implemented] Minimal Midnight Terminal favicon (335 bytes)
│   ├── Tanmay_Bhatnagar_Resume.pdf  [implemented] Owner-supplied sanitized resume PDF
│   └── fonts/
│       ├── GeistSans-*.woff2        [implemented] Self-hosted Geist Sans (400, 500, 600) + OFL.txt
│       └── IBMPlexMono-*.woff2      [implemented] Self-hosted IBM Plex Mono (400, 500, 600) + OFL.txt
│   (Note: `dist/_headers` and `dist/robots.txt` are generated at build time via `astro:build:done`.)
├── src/
│   ├── assets/
│   │   ├── logos/                 [proposed] Sanitized/resized Metadata.png, Nexis.png, Aesora.png
│   │   └── projects/              [proposed] Sanitized screenshots per project for Astro Image
│   ├── components/
│   │   ├── layout/                [proposed] Header.astro, MobileNav.astro, Footer.astro
│   │   ├── sections/              [proposed] Hero.astro, About.astro, SelectedProjects.astro,
│   │   │                                     Skills.astro, Experience.astro, Education.astro,
│   │   │                                     Credentials.astro, Resume.astro, Contact.astro
│   │   ├── projects/              [proposed] TraceLensShowcase.astro, ProjectCard.astro,
│   │   │                                     ScreenshotGallery.astro, CaseStudyMeta.astro
│   │   ├── ui/                    [proposed] Badge.astro, ActionLink.astro, Icons.astro
│   │   └── terminal/              [proposed] InteractiveTerminal.tsx (SSR + client:idle island)
│   ├── data/
│   │   ├── types.ts               [proposed] Strict TypeScript interfaces for all content
│   │   ├── profile.ts             [proposed] Owner identity, Hero/About copy, contact, resume meta
│   │   ├── projects.ts            [proposed] Exactly 4 approved project case study records
│   │   ├── credentials.ts         [implemented] Exactly 6 approved public credentials + ServiceNow note
│   │   ├── background.ts          [proposed] Technical skills, Experience, Education
│   │   └── validate.ts            [proposed] Build-time / test-time content integrity assertions
│   ├── layouts/
│   │   └── BaseLayout.astro       [proposed] HTML shell, SEO/OG meta, font preloads, skip link
│   ├── lib/
│   │   ├── terminal/              [proposed] Pure TS: parser.ts, registry.ts, handlers.ts,
│   │   │                                     autocomplete.ts, types.ts
│   │   └── links.ts               [proposed] URL/protocol validation helpers
│   ├── pages/
│   │   ├── index.astro            [proposed] 11-section homepage
│   │   ├── 404.astro              [proposed] Custom 404 recovery page
│   │   └── projects/
│   │       └── [slug].astro       [proposed] Static-generated case study template (4 routes)
│   └── styles/
│       ├── tokens.css             [proposed] Midnight Terminal CSS custom properties
│       └── global.css             [proposed] Tailwind import, typography, focus, reduced-motion
├── tests/
│   ├── unit/                      [proposed] Content validation, terminal parser/handlers/security
│   ├── integration/               [proposed] Built dist/ route, section, asset, and copy checks
│   └── e2e/                       [proposed] Playwright keyboard, mobile, 404, no-JS checks
├── astro.config.mjs               [proposed] Static output, React, Tailwind, Sitemap, site URL
├── package.json                   [proposed] Dependencies and verification scripts
├── package-lock.json              [proposed] Committed lockfile
└── tsconfig.json                  [proposed] Strict TypeScript configuration
```

---

## 6. Routing and Page Architecture

### 6.1 Approved Route Inventory (`PRD.md` `FR-001`, `FR-002`)

| Route | Source File | Generation Method | Purpose |
|---|---|---|---|
| `/` | `src/pages/index.astro` | Static (`astro build`) | Primary 11-section portfolio homepage |
| `/about` | `src/pages/about.astro` | Static (`astro build`) | Dedicated About & Education page |
| `/projects` | `src/pages/projects.astro` | Static (`astro build`) | Dedicated Selected Projects overview |
| `/skills` | `src/pages/skills.astro` | Static (`astro build`) | Dedicated Technical Skills page |
| `/experience` | `src/pages/experience.astro` | Static (`astro build`) | Dedicated Experience page |
| `/credentials` | `src/pages/credentials.astro` | Static (`astro build`) | Dedicated 6-credential visual gallery |
| `/contact` | `src/pages/contact.astro` | Static (`astro build`) | Dedicated Contact & Resume page |
| `/projects/tracelens` | `src/pages/projects/[slug].astro` | Static via `getStaticPaths()` | TraceLens technical case study |
| `/projects/nexis` | `src/pages/projects/[slug].astro` | Static via `getStaticPaths()` | Nexis technical case study |
| `/projects/aesora` | `src/pages/projects/[slug].astro` | Static via `getStaticPaths()` | Aesora technical case study |
| `/projects/explainable-autism-detection` | `src/pages/projects/[slug].astro` | Static via `getStaticPaths()` | Explainable Autism Detection case study |
| `/404` (`404.html`) | `src/pages/404.astro` | Static (`astro build`) | Custom 404 recovery page |

All `12` static HTML routes are generated at build time; `Selected Projects` (`/#projects`) and `/projects` both link directly to `/projects/<slug>` case studies, and terminal `open <project>` / `cat projects/<project>` commands target `/projects/<slug>`.

### 6.2 Routing Behavior and Hosting Compatibility

- **Dynamic Static Generation:** `src/pages/projects/[slug].astro` exports `getStaticPaths()` iterating over `PROJECTS` from `src/data/projects.ts`. Because `PROJECTS` contains exactly the four approved slugs, Astro generates only those four static pages at build time. Any other `/projects/*` URL falls through to Cloudflare Pages' custom `404.html`.
- **Homepage Section Anchors:** Semantic `<section id="...">` targets (`#about`, `#projects`, `#skills`, `#experience`, `#certifications`, `#resume`, `#contact`) use `scroll-margin-top` (`80px` desktop, `72px` mobile) per `DESIGN.md` Section 7.
- **Direct URL Access & Browser Refresh:** Because every route is emitted as static HTML (`index.html` or `<slug>/index.html`), direct navigation and browser refresh on any `/projects/<slug>` route return HTTP `200` with full server-rendered HTML—no SPA fallback routing required.
- **Canonical URLs & Trailing-Slash Policy (Recommended Implementation Default):** Configure Astro with `trailingSlash: 'never'` and `build.format: 'directory'` (or Cloudflare Pages' default clean URLs) consistently so `/projects/tracelens` is the single canonical URL without duplicate `/projects/tracelens/` variants. Exact Cloudflare Pages trailing-slash normalization behavior must be verified during implementation.
- **Custom 404 Handling:** Astro emits `dist/404.html`, which Cloudflare Pages automatically serves with HTTP `404` status for unmatched paths.

---

## 7. Layout and Component Architecture

Static Astro components (`.astro`) are used everywhere except the interactive terminal (`InteractiveTerminal.tsx`). Content is never duplicated across components; all components import from `src/data/`.

| Component | Type | Responsibility | Expected Inputs / Data Dependencies | Responsive & A11y Responsibility |
|---|---|---|---|---|
| `BaseLayout.astro` | Astro (Static) | Root HTML5 shell, `<head>` SEO/OG/canonical, font preloads, skip link, `<main id="main-content">` | `title`, `description`, `canonicalPath`, `noindex?` | `lang="en"`, skip-to-content link, global `:focus-visible`, `prefers-reduced-motion` |
| `Header.astro` | Astro (Static) | Sticky top bar, plain-text identity, desktop nav links, active route indicator, mobile menu trigger | `currentPath`, `profile` | Single-row desktop; `56px` mobile bar with `44x44px` menu button (`aria-expanded`, `aria-controls`) |
| `MobileNav.astro` | Astro + minimal JS | Collapsible mobile navigation drawer on `#121821` | Nav items, resume path | `Escape` closes drawer & restores focus to trigger; anchor click closes drawer |
| `Hero.astro` | Astro (Static) | Option A Hero left column (eyebrow, `h1`, copy, CTAs, profile links) + right column terminal mount | `profile`, `terminalData` | Desktop `6:6` grid; stacked on `< 1024px`; static copy paints immediately without JS |
| `InteractiveTerminal.tsx` | React Island (SSR + `client:idle`) | Single server-rendered initial output + hydrated simulated shell UI, input handling, history, completion chips, live status | Minimal serialized `TerminalPayload` | No auto-focus; input non-executable until hydrated; `Shift+Tab`/`Escape` exit; bounded `Tab`; `aria-live="polite"`; mobile compact/expand toggle |
| `About.astro` | Astro (Static) | `4:8` editorial bio section | `profile.aboutParagraphs` | `<section id="about">`, `max-width: 68ch` prose |
| `SelectedProjects.astro` | Astro (Static) | Renders `TraceLensShowcase` + 3-column secondary `ProjectCard` grid | `projects` (all 4) | `<section id="projects">`, preserves TraceLens prominence without repetitive "flagship" labels |
| `TraceLensShowcase.astro` | Astro (Static) | Full-width `5:7` horizontal showcase with `tracelens.png` (`Metadata.png`) and `home-screen.png` | `tracelens` project record | Eager-loaded primary preview (`width`/`height` set), discrete accessible links |
| `ProjectCard.astro` | Astro (Static) | Balanced card for Nexis, Aesora, and Explainable Autism Detection | `project` record | Explicit `Research Prototype · Mock Inference Only` `#F7768E` badge on EAD; no card-wrapping `<a>` |
| `CaseStudyMeta.astro` | Astro (Static) | Sticky/static `4`-col metadata sidebar (status, license, role, stack, quick-jump links) | `project` record | Moves above narrative on mobile (`< 768px`) |
| `ScreenshotGallery.astro` | Astro + minimal `<dialog>` JS | Renders curated `<figure>` gallery with `View full size` native `<dialog>` lightbox | `project.screenshots` | `AVIF`/`WebP` + `width`/`height` + `loading="lazy"`; `Escape` closes `<dialog>` |
| `Skills.astro` | Astro (Static) | 5 categorized skill groups without proficiency bars or Astro/TS until verified | `skillGroups` | Semantic `<ul>` lists; `3`-col desktop, `2`-col tablet, `1`-col mobile |
| `Experience.astro` | Astro (Static) | `4:8` row for `ServiceNow Virtual Intern` | `experiences` | Explicit `Virtual Internship / Training Program` plain-text label |
| `Education.astro` | Astro (Static) | `4:8` row for VIT Bhopal B.Tech CSE (Cybersecurity & Digital Forensics) | `education` | Semantic headings, no invented GPA |
| `Credentials.astro` | Astro (Static) | Ordered list of 6 approved public credentials + 5 `Verify` external links | `credentials` | Excludes raw IDs, NPTEL roll numbers, and PDFs; `rel="noopener noreferrer"` + `(opens in new tab)` sr-text |
| `Resume.astro` | Astro (Static) | Independent `<section id="resume">` with View & Download PDF actions + last-updated date | `resumeMeta` | `44x44px` targets; `download="Tanmay_Bhatnagar_Resume.pdf"`; gated if PDF unavailable |
| `Contact.astro` | Astro (Static) | Independent `<section id="contact">` with `mailto:`, GitHub, LinkedIn | `profile.contact` | No contact form, no phone number, no residential address |
| `Footer.astro` | Astro (Static) | Minimal attribution, essential links, `Back to top` anchor | `profile` | `<footer>` landmark, `44px` mobile tap height |
| `404.astro` | Astro (Static) | Centered `68ch` recovery block with `#F7768E` `404` code and links to `/` & `/#projects` | Static | `noindex` meta directive; keyboard-accessible recovery links |

---

## 8. Content Architecture and Type System

### 8.1 Selected Approach: Typed TypeScript Modules (`src/data/*.ts`)

**Recommendation (Recommended Implementation Default):** Store all portfolio content in centralized, strictly typed TypeScript modules (`src/data/profile.ts`, `projects.ts`, `credentials.ts`, `background.ts`) validated at build/test time by `src/data/validate.ts`.

**Justification:**
- For a fixed inventory of 4 projects and 6 public credentials, typed `.ts` modules provide compile-time TypeScript checking, zero runtime parsing overhead, direct IDE refactoring, and seamless sharing between Astro `.astro` pages and the React terminal island without maintaining a parallel Astro Content Collection Markdown layer and a separate JSON export for the terminal.
- Avoids overlapping content storage systems (`CONTENT.md` remains the human-readable verification ledger; `src/data/` is the single code source of truth). `CONTENT.md` is never copied to `public/` or `dist/`.

### 8.2 Core TypeScript Interfaces (`src/data/types.ts`)

```typescript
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

export interface PersonalProfile {
  name: string;
  terminalHandle: string;
  eyebrow: string;
  heroHeadline: string;
  heroSupportingCopy: string;
  terminalTagline: string;
  aboutParagraphs: readonly string[];
  contact: ContactLinks;
}

export interface ContactLinks {
  email: string;
  githubUrl: string;
  linkedinUrl: string;
}

export type GalleryGroup =
  | 'Application Overview'
  | 'Featured GUI Preview'
  | 'Featured CLI Preview'
  | 'Featured Application Preview';

export interface ProjectScreenshot {
  id: string;
  assetKey: string; // Maps to statically imported Astro ImageMetadata
  alt: string;
  caption: string;
  width: number;
  height: number;
  galleryGroup: GalleryGroup;
  order: number;
  isPrimaryPreview: boolean;
  loading?: 'eager' | 'lazy';
}

export interface TestingEvidence {
  historicalSummary: string; // e.g., "225 passed (historical README count; not newly executed)"
  sourceNote: string;
  gaps?: readonly string[];
}

export interface ProjectRecord {
  slug: ProjectSlug;
  name: string;
  isPrimaryShowcase: boolean; // True only for TraceLens
  statusLabel: string;
  license: string;
  logoAssetKey?: string;
  shortSummary: string;
  overview: string;
  problemStatement: string;
  purposeAndMotivation: string;
  ownerRole: string;
  technicalArchitecture: string;
  technologies: readonly string[];
  coreFunctionality: readonly string[];
  securityConsiderations: readonly string[];
  testingEvidence: TestingEvidence;
  knownLimitations: readonly string[];
  screenshots: readonly ProjectScreenshot[];
  repositoryUrl: string;
  releaseOrDownloadUrl?: string;
  liveDemoUrl?: string;
  prototypeDisclosure?: {
    badgeText: string; // e.g., "Research Prototype · Mock Inference Only"
    disclaimer: string;
  };
  /** Internal verification metadata — never serialized to the React terminal island */
  _verification: {
    sourceRef: string;
    commitSha?: string;
    screenshotsApproved: boolean;
  };
}

export interface SkillGroup {
  category:
    | 'Programming Languages'
    | 'Cybersecurity & Forensics'
    | 'Libraries & Frameworks'
    | 'Tools & Packaging'
    | 'Testing & QA';
  items: readonly string[];
}

export interface ExperienceEntry {
  organization: string;
  role: string;
  classification: 'Virtual Internship / Training Program';
  dateRange: string;
  responsibilities: readonly string[];
}

export interface EducationEntry {
  institution: string;
  degree: string;
  specialization: string;
  startDate: string;
  expectedEndDate: string;
}

export interface CredentialEntry {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  type: CredentialType;
  domain: string;
  verificationUrl?: string; // Supplied public URL only (no raw IDs or roll numbers)
}

export interface ResumeMetadata {
  filename: 'Tanmay_Bhatnagar_Resume.pdf';
  publicPath: '/Tanmay_Bhatnagar_Resume.pdf';
  lastUpdated: string; // Populated once sanitized PDF is supplied
  sanitizedVerified: boolean;
}
```

### 8.3 Build-Time Content Validation Rules (`src/data/validate.ts`)

Executed during unit tests and pre-build checks to fail fast on any integrity violation:
1. **Exact Inventory Counts:** Assert `PROJECTS.length === 4` with exact slugs (`tracelens`, `nexis`, `aesora`, `explainable-autism-detection`) and `CREDENTIALS.length === 6`.
2. **Duplicate Slug Detection:** Assert `Set(PROJECTS.map(p => p.slug)).size === PROJECTS.length`.
3. **Required Fields & Non-Empty Copy:** Assert all 12 case study fields, `alt` text, `caption`, `width`/`height > 0`, and `knownLimitations.length > 0` are present, with zero `TODO` or `PENDING` strings in public fields.
4. **Excluded Content Guard:** Fail if prohibited terms (`Vityarthi`, `MATLAB`, `GitHub Resume Automation`, emojis, or raw NPTEL roll numbers) appear in any public field.
5. **Asset Reference Integrity:** Verify every `assetKey` resolves to an imported image in `src/assets/` and that `/Tanmay_Bhatnagar_Resume.pdf` exists in `public/` before production builds.
6. **Classification & Disclosure Checks:** Assert `ExperienceEntry.classification === 'Virtual Internship / Training Program'` for ServiceNow, `CredentialEntry.type` belongs to `CredentialType`, and `explainable-autism-detection` includes `prototypeDisclosure`.
7. **URL & Destination Validation:** Validate internal routes against `/projects/<slug>` and `/Tanmay_Bhatnagar_Resume.pdf`; validate external URLs against `https:` (or `mailto:` for email only) with no `javascript:`, `data:`, or `http:` schemes.

---

## 9. Shared Content Flow

```text
src/data/*.ts (Single Source of Truth)
  ├──> Astro Pages (index.astro, [slug].astro) ──> Full Case Studies, Sections, SEO/OG Meta
  └──> buildTerminalPayload() (Filter & Strip) ──> InteractiveTerminal.tsx (Minimal Public Subset)
```

- **Zero Duplication:** Conventional UI and terminal commands (`whoami`, `ls projects/`, `cat projects/<project>`, `skills`, `experience`, `education`, `certifications`, `resume`, `github`, `linkedin`, `contact`) read from the exact same `src/data/` records.
- **Minimal Serialization Boundary:** `Hero.astro` calls a pure helper `buildTerminalPayload()` that strips `_verification` metadata, full screenshot galleries, and long-form case study prose, passing only the concise fields needed by the 19 terminal commands as JSON props to `InteractiveTerminal.tsx`.

---

## 10. Interactive Terminal Architecture

### 10.1 Logical Module Boundaries (`src/lib/terminal/` & `src/components/terminal/`)

| Module | Responsibility |
|---|---|
| `types.ts` | `TerminalCommandName` union (19 commands), `TerminalLine`, `TerminalOutputBlock`, `TerminalPayload` |
| `parser.ts` | Pure input normalization (trim, collapse internal whitespace, control-char stripping, `128`-char max-length check) and token splitting (`command`, `args`) |
| `registry.ts` | Static `ReadonlyMap<string, TerminalCommandSpec>` allowlist and help metadata |
| `handlers.ts` | Pure deterministic functions mapping `(parsedCommand, payload, { cwd, history })` -> `TerminalExecutionResult` and `isValidPersistedCommand()` |
| `autocomplete.ts` | Pure prefix matcher for command names, `ls`/`cd` virtual targets, `cat` slugs/virtual files, and `open` targets |
| `storage.ts` | Defensive `sessionStorage` (`portfolio_term_history`) read/write helpers with `try/catch`, schema validation, and command re-validation |
| `InteractiveTerminal.tsx` | React UI state, keyboard bindings, `aria-live` status updates, mobile expand/collapse, safe text/link rendering |

### 10.2 Grammar, Bounds, and Execution Rules (`PRD.md` `TERM-005`–`TERM-012`)

- **Allowlisted Commands (Exactly 19 — Batch 6.2 Decision A):**
  - **15 Original Mandatory Commands:** `help`, `whoami`, `ls` (`ls projects/`), `cat` (`cat projects/<project>`), `open` (`open <project>`), `skills`, `experience`, `education`, `certifications`, `resume`, `github`, `linkedin`, `contact`, `history`, `clear`.
  - **4 Approved Shell-Style Extensions:** `about`, `cd` (`cd`, `cd ~`, `cd /`, `cd ..`, `cd projects`, `cd projects/`), `pwd`, `projects`.
  - **Extended Argument Grammar (Static Identifiers Only):** `ls` also accepts no args, `.`, `~`, `projects`; `cat` also accepts `<slug>` (with optional `~/projects/`, `projects/`, `.md`, or `/` normalization) and virtual files `about.txt`, `skills.txt`, `contact.txt`; `open` also accepts `home`, `/`, `about`, `projects`, `skills`, `experience`, `credentials`, `certifications`, `contact`, `resume`, `github`, `linkedin`. Virtual directories (`~`, `~/projects`) and `.txt` names are static in-memory application identifiers, never OS filesystem paths. No additional commands or aliases may be added without owner approval.
- **Whitespace & Case Sensitivity (Recommended Default):** Trim leading/trailing whitespace and collapse multiple spaces between tokens (`cat   projects/tracelens` -> `cat projects/tracelens`). Command names and project slugs are matched **case-sensitively in lowercase**.
- **Canonical Project Ordering & `ls projects/`:** Use the canonical project inventory order from `CONTENT.md` Section 7 (`1. tracelens`, `2. nexis`, `3. aesora`, `4. explainable-autism-detection`). `ls projects/` derives its output directly from the shared ordered `PROJECTS` records; alternative ordering in earlier illustrative examples (`PRD.md` Section 9.2, `CONTENT.md` Section 14.1) is treated as non-normative. Also accept a trailing `/` on `cat projects/<slug>/` by normalizing the trailing slash.
- **Unknown / Invalid Input Handling:**
  - Empty/whitespace-only submit: appends a clean prompt line without error.
  - Unknown command: echoes `$ <sanitized-input>` as plain text and outputs `Command not found: <command>. Type "help" to list supported commands.` in terminal error styling.
  - Missing/invalid argument (e.g., `cat projects/foo`, `open`, `whoami extra`): returns clear usage guidance without throwing.
- **Bounds (Recommended Default):**
  - **Max input length:** `128` characters (`maxLength={128}` on `<input>` + parser truncation/rejection guard) to prevent oversized token rendering or DoS.
  - **Output scrollback buffer:** Capped at `200` output blocks in React state (oldest entries evicted FIFO) to keep DOM size bounded.
  - **Session history:** Capped at `50` commands; persists **only validated, normalized commands with approved arguments** (never arbitrary invalid input, malformed commands, or rejected arguments).
- **Clear Behavior:** `clear` resets the visible output buffer to empty (or a minimal ready prompt) and announces `"Terminal output cleared"` via `aria-live="polite"`.
- **Navigation Behavior:**
  - `open <project>` validates the slug against the 4 approved slugs and navigates via `window.location.assign('/projects/' + slug)`.
  - `github`, `linkedin`, and `resume` print the verified URL as an accessible `<a>` link in the terminal output (avoiding unexpected popup-blocker failures while remaining one-click/Enter accessible).
- **Mobile Expansion & Intro Animation (Batch 6.2 Decisions C & D):**
  - Mobile (`< 640px` / below Tailwind `sm:`): Renders `26rem` (`416px`) compact height with `Expand` / `Compact` toggle (`aria-expanded`, expanding to `34rem` / `544px`); Desktop (`>= 640px` / `sm:`+): fixed `30rem` (`480px`) height (superseding earlier `220px` proposal).
  - Initial output (`whoami`, `ls projects/`): Renders immediately in SSR HTML with zero typing animation (`0ms`, inherently `prefers-reduced-motion` compliant).

---

## 11. Terminal Security Boundaries

- **Explicit Allowlisting:** `registry.ts` uses `Object.hasOwn(COMMAND_HANDLERS, cmd)` on a `null`-prototype or `Map` registry—never prototype-chain lookup (`__proto__`, `constructor`, `toString` are rejected as unknown commands).
- **No Code Execution:** Zero `eval()`, `new Function()`, `setTimeout(string)`, or shell/OS process invocation.
- **Safe Text Rendering:** All user input and command outputs are rendered as React text nodes (`{line.text}`). `dangerouslySetInnerHTML` and `innerHTML` are strictly prohibited.
- **Validated Navigation Only:** `open <project>` maps only to hardcoded `/projects/${validatedSlug}` paths; external links (`github`, `linkedin`, `resume`) render only static, pre-validated URLs from `TerminalPayload` with `rel="noopener noreferrer"`. No user-controlled URL construction or `open <arbitrary-url>` exists.
- **No Arbitrary Filesystem or Network Access:** `ls projects/` and `cat projects/<project>` read solely from the in-memory `TerminalPayload` object; zero `fetch()` or filesystem calls occur.
- **Malformed/Oversized Input:** Parser enforces `128`-char limit, strips control characters (`[\x00-\x1F\x7F]`), and handles arbitrary strings safely. Detailed threat modeling is reserved for `SECURITY.md`.

---

## 12. Terminal Accessibility and Progressive Enhancement

### 12.1 Hydration Strategy Comparison and Recommendation

| Astro Directive | Behavior | Verdict |
|---|---|---|
| `client:load` | Hydrates immediately on page load | Unnecessary competition with initial Hero paint/LCP. |
| `client:idle` | Hydrates once the main thread is idle after initial HTML/CSS paint | **Recommended Default:** Astro server-renders `InteractiveTerminal.tsx` so Hero text and initial terminal output paint immediately with zero duplicate markup; terminal hydrates cleanly without blocking LCP. |
| `client:visible` | Hydrates when scrolled into viewport | Good on mobile if below fold, but Hero is above the fold on desktop; `client:idle` is simpler and uniformly responsive. |

### 12.2 Keyboard, Screen Reader, and No-JS Guarantees (`DESIGN.md` Section 8.4)

- **Single SSR Initial Presentation (No Duplicate Markup):** Astro server-renders `InteractiveTerminal.tsx` directly at build time rather than maintaining a separate `TerminalFallback.astro` component. This avoids duplicate terminal markup, duplicated initial content, and multiple simultaneously accessible terminal interfaces.
- **Pre-Hydration & No-JS Behavior:** Initial meaningful terminal output (`whoami`, `ls projects/`) is present in the static HTML before hydration. Until React hydrates, the command input is rendered non-interactive (`disabled` or read-only with a subtle status label) so it does not imply commands are executable before the client runtime is ready. Conventional navigation (`Header`, `SelectedProjects`, `Resume`, `Contact`) and all static content remain 100% usable when JavaScript is disabled.
- **No Auto-Focus or Avoidable CLS:** `<input>` never sets `autofocus` or calls `.focus()` on mount, preventing unexpected scroll jumps or mobile virtual keyboard activation; hydrating the same SSR DOM structure prevents avoidable layout shifts.
- **Non-Trapping Keyboard Model:**
  - `Shift+Tab`: Always moves focus backward out of the terminal input.
  - `Escape`: Dismisses active completion suggestions and restores normal `Tab` exit.
  - `Tab`: Applies completion **only** when an unambiguous/active match exists; otherwise (empty input, no match, or dismissed), `Tab` performs standard browser focus advancement out of the terminal.
  - **Accessible Alternatives:** Users can accept suggestions via `ArrowRight` (at end of input) or by clicking/activating visible suggestion chip buttons (`44 × 44px` touch target).
- **Screen-Reader Feedback:** `<label class="sr-only">` on input, `aria-describedby` linked to the keyboard hint, and a restrained `aria-live="polite"` status region announcing concise summaries (e.g., `"Executed skills command"`).
- **Reflow:** `overflow-wrap: anywhere` on output tokens and `overflow-x: auto` inside the terminal container prevent horizontal page overflow.

---

## 13. State Management

All client-side state is local to its component—no Redux, Zustand, or React Context library is introduced:

| State | Owner | Scope & Storage | Fallback |
|---|---|---|---|
| Terminal input, output buffer, active completion | `InteractiveTerminal.tsx` | React `useState` (in-memory) | Resets cleanly on page reload |
| Command history (`history`, Up/Down) | `InteractiveTerminal.tsx` | React `useState` + optional `sessionStorage` (`portfolio_term_history`, validated commands only, max `50`) | If `sessionStorage` is unavailable/blocked or contains corrupted/unexpected data, clears/ignores malformed entries and falls back to in-memory `useState` |
| Intro animation played flag | `InteractiveTerminal.tsx` | React `useRef` / `sessionStorage` | Runs once per load if storage unavailable |
| Mobile terminal expanded | `InteractiveTerminal.tsx` | React `useState(false)` | Defaults to collapsed on `< 768px` |
| Mobile nav drawer open | `MobileNav.astro` (tiny script) | DOM `aria-expanded` attribute | Native anchor links remain accessible |

**Privacy & Storage Validation Rule:** Never store contact details, user identifiers, tracking data, or raw/unvalidated visitor input in `localStorage`, `sessionStorage`, or cookies. Terminal history persists **only validated, normalized commands with approved arguments** (never invalid/malformed commands or rejected arguments), never transmits input to external services, and avoids `console.log` of raw visitor input. Reads from `sessionStorage` must wrap `JSON.parse` in `try/catch` and validate that the parsed value is an array of bounded strings matching the command allowlist, discarding any corrupted or unexpected entries.

---

## 14. Styling Architecture

- **Single Styling System:** Tailwind CSS configured around `Midnight Terminal` CSS custom properties in `src/styles/tokens.css` and `src/styles/global.css`. No external UI component libraries (e.g., shadcn, MUI, Chakra) or animation libraries (Framer Motion, GSAP) are permitted.
- **Approved Tokens Only (`DESIGN.md` Section 3):** `#0B0F14` (`--color-bg-page`), `#121821` (`--color-bg-surface`), `#1F2A37` (`--color-border-subtle` — decorative only), `#E6EDF3` (`--color-text-primary`), `#8B98A9` (`--color-text-secondary` / `--color-border-interactive`), `#4ADE80` (`--color-accent-terminal`), `#7AA2F7` (`--color-accent-interactive` / `--color-border-focus`), `#F7768E` (`--color-accent-security`).
- **Global Accessibility Rules (`global.css`):**
  - `:focus-visible { outline: 2px solid #7AA2F7; outline-offset: 2px; }`
  - `@media (prefers-reduced-motion: reduce)` disables CSS transitions (`0.01ms`) and sets `scroll-behavior: auto`.
  - `scroll-margin-top` on `section[id]` elements.
  - Self-hosted `@font-face` declarations for `Geist Sans` (`400`, `500`, `600`) and `IBM Plex Mono` (`400`, `500`, `600`) with `font-display: swap`.

---

## 15. Asset Architecture and Privacy Pipeline

### 15.1 Staging vs. Repository Separation

- `../Portfolio-Assets/` (`38` project screenshots, `3` logos, `9` certificate PDFs, raw resume, `personal-details.md`, `credentials.md`) remains **outside** the Git repository and is **never** modified or deployed.
- Certificate PDFs (`9` files) and private markdown records (`personal-details.md`, `credentials.md`) are **never** copied into the repository.

### 15.2 Eight-Step Asset Preparation Workflow (Implementation Phase)

1. **Asset Selection:** Select only the curated screenshots and 3 logos identified in `CONTENT.md` Section 15 (omitting redundant CLI captures and uninspected duplicates).
2. **Privacy Inspection:** Inspect selected copies for Windows user paths (`C:\Users\...`), hostnames, or sensitive identifiers.
3. **Sanitization of Implementation Copies:** Crop top PowerShell prompt lines or redact local paths on copies of selected `TraceLens`, `Nexis`, and `Aesora` screenshots; omit or redact `gui_history_tab.png`.
4. **Image Optimization:** Process sanitized PNGs through Astro's `astro:assets` (`<Image />` / `<Picture />`) into responsive `AVIF`/`WebP` with PNG fallback; downscale `3840px` EAD screenshots (`1600w`, `800w`) and `Nexis.png` (`256x275`).
5. **Metadata Review & Removal:** Strip EXIF/PNG text chunks (`tEXt`/`iTXt` software/author/path tags) from copied images and verify clean PDF metadata on the public resume.
6. **Readability Verification:** Confirm CLI/GUI text remains crisp (`object-contain`, no stretching) and provide `<dialog>` full-size inspection.
7. **Accessible Alt Text & Captions:** Author descriptive `alt` and `<figcaption>` text in `src/data/projects.ts`.
8. **Final Public Inclusion Approval:** Owner reviews sanitized assets before merging to `main`.

### 15.3 Astro-Processed (`src/assets/`) vs. Direct-Copy (`public/`) Assets

- **`src/assets/` (Astro-Processed):** Curated project screenshots and 3 project logos. Astro hashes filenames, generates responsive `AVIF`/`WebP` variants, and injects explicit `width` and `height` attributes.
- **`public/` (Direct-Copy):** Self-hosted `WOFF2` fonts (`public/fonts/` + `OFL.txt`) and `public/Tanmay_Bhatnagar_Resume.pdf`. Copied verbatim to `dist/`. (`dist/_headers` and `dist/robots.txt` are generated deterministically at build time by `src/lib/security/headers.ts` and `src/lib/seo/config.ts` via `astro:build:done` in `astro.config.mjs`.)

---

## 16. Resume Architecture

- **Public Location & Filename:** `public/Tanmay_Bhatnagar_Resume.pdf` -> served at `/Tanmay_Bhatnagar_Resume.pdf`.
- **Actions:** Both `Resume.astro` and Hero/Header links provide `View Resume (PDF)` (`href="/Tanmay_Bhatnagar_Resume.pdf"`) and `Download Resume (PDF)` (`download="Tanmay_Bhatnagar_Resume.pdf"`). The terminal `resume` command prints the verified link.
- **Metadata & Privacy Gate:** The staged resume in `../Portfolio-Assets/` contains a personal phone number and **must not** be copied to `public/`. Production release is gated by:
  1. Owner supplying the sanitized `Tanmay_Bhatnagar_Resume.pdf` (phone number removed, selectable text preserved, clean PDF info dictionary).
  2. Recording the verified `lastUpdated` date in `src/data/profile.ts`.
  3. Automated CI/build check confirming `public/Tanmay_Bhatnagar_Resume.pdf` exists and is non-empty before production deployment.
- **Pre-Approval Behavior:** During local development before the sanitized PDF is delivered, `ResumeMetadata.sanitizedVerified = false` must prevent accidental production release rather than exposing broken links or the unsanitized resume.

---

## 17. External Links and Navigation

- **Approved Destinations:** GitHub (`https://github.com/Tanmay-Bhatnagar22`), LinkedIn (`https://www.linkedin.com/in/tanmay-bhatnagar-vit`), 4 project repositories, 3 GitHub releases (`TraceLens`, `Nexis`, and `Aesora`), EAD live demo (`https://explainable-autism-detection.onrender.com`, pending full browser workflow check), 5 credential verification URLs, and `mailto:tanmaybhatnagar760@gmail.com`.
- **Safety & Accessibility:** `src/lib/links.ts` enforces `https:` (or `mailto:` for email), applies `target="_blank" rel="noopener noreferrer"` on external links, appends `(opens in new tab)` screen-reader context, and allows zero user-controlled redirects.
- **Link Verification Policy:** Automated link checks must distinguish confirmed `404`/`410` broken links from bot protection (`403`/`429` on LinkedIn, Coursera, Oracle, or Credly), rate limits, or Render free-tier cold starts; inconclusive automated checks require manual browser verification and documentation.

---

## 18. SEO and Metadata Architecture

- **Per-Page Metadata (`BaseLayout.astro`):** Unique `<title>`, `<meta name="description">`, conditional `<link rel="canonical">` (`trailingSlash: 'never'`), conditional `<meta name="robots" content="noindex, nofollow">`, and Open Graph tags (`og:title`, `og:description`, `og:type`, `og:site_name`, conditional `og:url`) derived strictly from `src/data/` and `src/lib/seo/config.ts` without invented metrics or claims.
- **Sitemap & `robots.txt`:** `@astrojs/sitemap@3.7.7` generates `dist/sitemap-index.xml` and `dist/sitemap-0.xml` (covering the 11 indexable HTML routes and excluding `/404`) only when `PORTFOLIO_BUILD_MODE=production` with a valid `https:` `PUBLIC_SITE_URL`. `src/lib/seo/config.ts` generates `dist/robots.txt` via `astro:build:done` (referencing `Sitemap:` only in production mode).
- **Indexing Controls:**
  - **Default / Preview Builds (`PORTFOLIO_BUILD_MODE` unset or `'preview'`):** Fail-safe non-indexable; emits `<meta name="robots" content="noindex, nofollow">` on all 12 HTML pages, `X-Robots-Tag: noindex, nofollow` in `dist/_headers`, omits canonical URLs and sitemap, and uses `User-agent: * / Allow: /` in `dist/robots.txt` so crawlers can observe the explicit `noindex` directives. (`noindex` is a search-engine directive, not an access control.)
  - **Production-Mode Builds (`PORTFOLIO_BUILD_MODE=production`):** Requires a valid bare `https:` origin in `PUBLIC_SITE_URL` (no credentials, path, query, or fragment) and rejects non-`main` `CF_PAGES_BRANCH`; enables indexing for the 11 regular HTML routes while keeping `404.astro` `noindex, nofollow`. Local production-mode verification used a reserved `https://portfolio.example` test origin; the final production hostname remains pending `P9-T03`.
- **Structured Data (`Person` JSON-LD):** Deferred from `v1.0.0` (do not introduce a structured-data dependency for initial release).
- **Open Graph Image:** Optional `1200 × 630px` preview image remains a non-blocking enhancement (not created or required for `v1.0.0` launch).
- **Public Domain Configuration:** Keep the final Cloudflare Pages hostname (`<project>.pages.dev`) or custom domain pending deployment configuration—do not invent or hardcode an unverified hostname. Production canonical URLs and sitemap generation must be configured with the verified domain before launch.

---

## 19. Performance Architecture

- **Approved Targets (`PRD.md` `AC-001`):** Lighthouse Performance `>= 90`, Accessibility `>= 95`, Best Practices `>= 95`, SEO `>= 95`, and `CLS <= 0.1` (to be measured on the built production bundle, not claimed pre-build).
- **Architectural Enablers:**
  - Pure static HTML/CSS for all non-terminal UI.
  - `client:idle` hydration for `InteractiveTerminal.tsx` so Hero text paints immediately.
  - Responsive `AVIF`/`WebP` images with explicit `width`/`height` and `loading="lazy"` below the fold (`eager` only on `gui_risk_analyzer_tab.png`).
  - Self-hosted `WOFF2` fonts (`font-display: swap`) with `<link rel="preload">` limited to above-the-fold weights (`Geist Sans 400/600`, `IBM Plex Mono 400`).
  - Immutable long-term caching for hashed `/_astro/*` assets and `/fonts/*` via `_headers`.
  - Zero third-party scripts, trackers, or external font CDNs.
- **Recommended Optimization Targets (Non-Blocking):** Target initial-load client JS (terminal island) under ~`50 KB` and per-page CSS under ~`15 KB` as optimization guidelines rather than mandatory release blockers. Define a consistent compressed (gzip/brotli) or uncompressed measurement method during implementation and verify against `astro build` output without speculative optimization.

---

## 20. Testing Architecture

All testing tools are proposed for the implementation phase; **no tools are installed and no tests have been executed**.

| Layer | Recommended Tooling | Verification Scope |
|---|---|---|
| **Unit Tests** | **Vitest** (fast, native TS/ESM) | `src/data/validate.ts` (4 projects, 6 public credentials, slug uniqueness, excluded terms, URL schemes); `src/lib/terminal/` (parser, 19-command allowlist, all handlers, invalid/missing args, autocomplete, history persistence/storage bounds, `128`-char max input, control-char stripping). |
| **Integration Tests** | **Vitest** against built `dist/` | Verify all 12 static HTML pages (11 regular routes + `/404`) exist; 11 homepage sections and 12 case study fields render; shared content matches across HTML and terminal payload; `Tanmay_Bhatnagar_Resume.pdf` present; `dist/_headers` CSP/security/cache rules and `dist/robots.txt` / SEO metadata match build mode; zero `TODO`/`PENDING` or `dangerouslySetInnerHTML` in output. |
| **Browser & E2E Tests** | **Playwright** | Desktop/mobile navigation, all 4 case studies, terminal command execution, `Tab`/`ArrowRight`/`Shift+Tab`/`Escape` non-trapping keyboard flow, `prefers-reduced-motion`, JS-disabled fallback, custom `404`, responsive overflow (`scrollWidth <= clientWidth` at `320px`, `360px`, `390px`, `768px`, `1280px+`), and enforced-CSP verification via loopback test server (`tests/e2e/helpers/csp-server.ts`, development test infrastructure only). |
| **Manual Verification** | Human + Screen Reader + Browser DevTools | Screenshot & resume privacy inspection, visual fidelity to `DESIGN.md`, screen-reader (`NVDA`/`VoiceOver`) live-region restraint, credential & EAD prototype framing, live production HTTP security headers. |

---

## 21. Build and Environment Architecture

### 21.1 Proposed `package.json` Scripts (Recommended Implementation Default)

```json
{
  "scripts": {
    "dev": "astro dev",
    "check": "astro check && tsc --noEmit",
    "test:unit": "vitest run tests/unit",
    "test:integration": "vitest run tests/integration",
    "test:e2e": "playwright test",
    "build": "astro build",
    "preview": "astro preview"
  }
}
```

### 21.2 Environment Boundaries

- **Zero Secrets Required:** Normal local development, testing, and `astro build` require **no** API keys, database credentials, or private tokens.
- **Public Build-Time Variables Only:** `PORTFOLIO_BUILD_MODE` (`'preview'` default vs. `'production'`), `PUBLIC_SITE_URL` (required bare `https:` origin in production mode), and optional `CF_PAGES_BRANCH` validation (rejecting non-`main` production builds) are read strictly at build time in `src/lib/seo/config.ts` and never shipped to browser JS.
- **Artifact Hygiene:** `.gitignore` excludes `node_modules/`, `dist/`, `.astro/`, and `.env*`; `CONTENT.md` and `../Portfolio-Assets/` are never placed in `public/` or `src/`.

---

## 22. CI/CD Architecture

### 22.1 Primary Deployment Strategy: GitHub Actions + Cloudflare Pages Direct Upload (Wrangler)

**Selected Architecture:** **GitHub Actions with Cloudflare Pages Direct Upload using Wrangler** is the single primary deployment mechanism for `v1.0.0` (no competing Git-connected auto-build on `main`).

**Justification:**
- Deploys the **exact `dist/` production artifact** that passed all automated verification checks rather than rebuilding separately.
- Maintains explicit owner control over production releases without deploying merely because a commit was pushed.
- Avoids dependence on paid GitHub private-repository branch protection or environment approval features.
- Preserves the `$0` free static-hosting objective (actual Cloudflare account capabilities, platform limits, and Wrangler configuration will be verified during implementation).

### 22.2 CI Verification Pipeline (`.github/workflows/ci.yml`)

Triggered on relevant `pull_request` events and `push` to `main`, following a strict dependency-ordered sequence (independent checks may run concurrently):

1. **Checkout:** Check out the intended source revision (`actions/checkout` pinned by commit SHA).
2. **Reproducible Install:** Install locked dependencies using `npm ci` with the committed `package-lock.json`.
3. **Static & Unit Checks:** Run `npm run check` (`astro check && tsc --noEmit`) and `npm run test:unit` (Vitest).
4. **Production Build:** Run `npm run build` (`astro build`) to generate `dist/`.
5. **Integration Tests (Post-Build):** Run `npm run test:integration` against the generated `dist/` artifact.
6. **Browser Tests (Post-Build):** Run `npm run test:e2e` (Playwright) against `astro preview` serving the built artifact.
7. **Security, Asset & Privacy Checks:** Run `npm audit --audit-level=high` (or documented exception review), public asset integrity checks, and automated scans ensuring zero leaked local paths (`C:\Users\`), excluded terms, `TODO`/`PENDING` markers, or certificate PDFs in `dist/`.
8. **Artifact Handoff:** Upload the verified `dist/` build artifact (e.g., on `main`) so authorized deployment consumes the exact checked output without rebuilding.

### 22.3 Owner-Triggered Production Release Workflow (`.github/workflows/deploy.yml`)

- **Authorization & Source Restriction:** Triggered explicitly by the owner via `workflow_dispatch` and restricted to trusted `main`-branch source revisions (`github.ref == 'refs/heads/main'`).
- **Mandatory Gate:** Verifies that `ci.yml` succeeded for the exact target commit SHA and downloads the verified `dist/` artifact—**never** rebuilding an unchecked artifact during deployment.
- **Credential & Secret Isolation:** Least-privilege Cloudflare API token and Account ID are stored in GitHub Actions secrets and **never** exposed to untrusted `pull_request` workflows.
- **Permissions, Pinning & Concurrency:** Minimal `permissions: { contents: read }`; third-party GitHub Actions pinned by commit SHA; controlled Wrangler version; production `concurrency` group (`cancel-in-progress: false`) to prevent overlapping releases.
- **Preview vs. Production Separation:** Preview deployments (if triggered from non-production branches/PR previews) are separated from production and emit `noindex` headers; production deploys target the production Cloudflare Pages environment only.
- **Failure, Verification & Rollback:** Failed CI or Wrangler upload aborts release immediately without altering the live production deployment. Post-deployment, run automated HTTP/route/header checks plus manual owner verification (Lighthouse, WCAG 2.2 AA, live links, resume, EAD demo). Rollback uses Cloudflare Pages' instant deployment history or re-deploying the prior verified `main` artifact.

---

## 23. Cloudflare Pages Deployment Architecture

- **Deployment Mechanism:** Direct Upload of the CI-verified `dist/` artifact via Wrangler from `.github/workflows/deploy.yml` (Cloudflare Git auto-build disabled to avoid duplicate deployments).
- **Build Command (CI):** `npm run build` | **Output Directory:** `dist`
- **No Serverless Runtime:** Zero Cloudflare Workers or Pages Functions in `v1.0.0`.
- **HTTPS & Headers:** Automatic Cloudflare HTTPS; build-generated `dist/_headers` (`src/lib/security/headers.ts`) configures `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `X-Frame-Options: DENY`, mode-dependent `X-Robots-Tag: noindex, nofollow`, and cache policies (`/_astro/*` and `/fonts/*` long-lived immutable, `/Tanmay_Bhatnagar_Resume.pdf` `max-age=3600, must-revalidate`, HTML not marked `immutable`). Live Cloudflare edge header behavior remains pending `P10-T01`.
- **Preview vs. Production:** Preview deployments emit `X-Robots-Tag: noindex, nofollow` (or HTML `noindex`). Preview URLs are **not** confidential access controls.
- **Custom 404 & Rollback:** `dist/404.html` handles unknown routes; Cloudflare Pages deployment history provides instant one-click rollback to any previous verified build.

---

## 24. Security Architecture Overview

| Boundary | Control |
|---|---|
| **Source Repository** | Zero secrets, zero raw credentials, zero unredacted screenshots or raw resume PDF. |
| **Private Asset Staging** | `../Portfolio-Assets/` isolated outside Git; read-only source for sanitized copies. |
| **Build & CI Environment** | `npm ci`, `npm audit`, least-privilege `contents: read`, privacy/exclusion assertions on `dist/`. |
| **HTTP Security Headers** | Restrictive CSP (`default-src 'self'`, `script-src`/`style-src` deterministic SHA-256 hashes, `img-src 'self'`, `font-src 'self'`, `connect-src 'none'`, `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`, `form-action 'none'`) generated into `dist/_headers` (`src/lib/security/headers.ts`) and locally browser-verified without weakening CSP. |
| **Browser Terminal** | Allowlist-only dispatch, plain-text React rendering, no `eval`/`Function`, no `dangerouslySetInnerHTML`, no arbitrary navigation. |
| **External Destinations** | Validated `https:` / `mailto:` schemes, `rel="noopener noreferrer"`, no user-controlled redirects. |

Detailed threat modeling and verification checklists are reserved for `SECURITY.md`.

---

## 25. Accessibility Architecture

- **Semantic Landmarks:** `<header>`, `<nav aria-label="Primary">`, `<main id="main-content">`, distinct `<section id="...">` landmarks (`#resume` and `#contact` separate), `<article>`, `<footer>`, single `<h1>` per page, sequential `<h2>`–`<h4>`.
- **Keyboard & Focus:** Skip-to-content link, global `2px solid #7AA2F7` `:focus-visible` ring, `Escape` closes mobile menu and `<dialog>` lightbox (returning focus to trigger), non-trapping terminal focus (`Shift+Tab`, `Escape`, bounded `Tab`).
- **Reflow & Touch Targets:** Verified at `320px`, `360px`, `390px`, `768px`, and `1280px+` with zero horizontal overflow (`scrollWidth <= clientWidth`), `200%` text-zoom support, and `44 × 44px` interactive touch targets (`DESIGN.md` Section 16).
- **Reduced Motion & Screen Readers:** `@media (prefers-reduced-motion: reduce)` disables transitions and terminal typing; descriptive `alt` text on all screenshots; restrained `aria-live="polite"` terminal status announcements; automated tools (`axe`/Lighthouse) paired with manual keyboard and screen-reader testing.

---

## 26. Architectural Decisions and Trade-offs

| Decision | Status | Rationale | Trade-off |
|---|---|---|---|
| **Static-first instead of backend** | Approved | Zero server attack surface, instant CDN delivery, `$0` hosting | No dynamic server features (contact forms/CMS), which are intentionally excluded |
| **Astro instead of React SPA** | Approved | Ships zero JS for 11 static sections; fast FCP/LCP and SEO | Requires explicit island boundary for the terminal |
| **React island (`client:idle`)** | Approved + Default | Single SSR presentation of `InteractiveTerminal.tsx` + idle hydration isolates stateful UI without delaying Hero paint or duplicating markup | Slight delay (~ms) before terminal input becomes interactive; input stays non-executable until hydrated |
| **GitHub Actions + Wrangler Direct Upload** | Approved Default | Deploys the exact verified `dist/` artifact on explicit owner trigger without paid branch-protection dependencies | Requires least-privilege Cloudflare API token in GitHub Actions secrets |
| **Typed `.ts` modules over Content Collections** | Recommended Default | Single source shared seamlessly by Astro and React terminal with strict TS | Less suited for 50+ blog posts, but ideal for 4 fixed case studies |
| **Local state over global state library** | Recommended Default | Terminal state is self-contained; avoids extra bundle/boilerplate | State does not persist across full page reloads (intended for `v1.0.0`) |
| **Simulated terminal over shell execution** | Approved | Eliminates RCE/command-injection risks completely | Limited to 19 allowlisted portfolio commands (15 mandatory + 4 approved extensions) |
| **Local self-hosted fonts & optimized assets** | Approved | Zero third-party CDN requests, stronger privacy/CSP, lower CLS | Slightly larger repo/build artifacts; requires font license verification |
| **Cloudflare Pages over server hosting** | Approved | Free tier, global CDN, automatic HTTPS, instant rollbacks | Static-only constraints (aligned with architecture) |
| **Minimal Vitest + Playwright stack** | Recommended Default | Fast unit/integration/E2E coverage without heavy test frameworks | Playwright browsers run in CI/dev only (zero production bundle impact) |

---

## 27. Architecture Acceptance Criteria

### 27.1 Architecture Specification Approval Criteria (Phase 1)
- [x] Approved stack (Astro, React, TypeScript, Tailwind CSS, GitHub Actions, Cloudflare Pages) preserved with clear boundaries.
- [x] Complete route inventory (12 static HTML pages: 11 indexable routes including `/`, 6 top-level pages, and 4 `/projects/<slug>` routes, plus `/404`) and all 11 homepage sections specified.
- [x] Shared typed content layer covers exactly 4 projects, 6 public credentials (9 original private certificate PDFs remain in `../Portfolio-Assets/`), ServiceNow Virtual Internship classification, limitations, historical test qualifications, and EAD mock-inference disclosure.
- [x] Terminal architecture preserves all 15 original allowlisted commands (expanded to 19 owner-approved commands in Batch 6.2), canonical project ordering (`tracelens`, `nexis`, `aesora`, `explainable-autism-detection`), single SSR + `client:idle` hydration, non-trapping keyboard rules, and safe plain-text/history boundaries.
- [x] Primary deployment strategy finalized as GitHub Actions + Cloudflare Pages Direct Upload (Wrangler) with dependency-ordered CI verification.
- [x] Privacy-safe asset pipeline and `Tanmay_Bhatnagar_Resume.pdf` release gate defined without modifying `../Portfolio-Assets/`.
- [x] Zero unapproved backends, databases, dependencies, or production-readiness claims introduced.

### 27.2 Implementation Verification Criteria (Phases 2–7 Local Verification Complete)
- [x] `package.json`, `tsconfig.json` (strict), `astro.config.mjs`, and `package-lock.json` configured with verified compatible versions (including `@astrojs/sitemap@3.7.7`).
- [x] `src/data/` modules and `src/data/validate.ts` pass all unit and integration checks.
- [x] `InteractiveTerminal.tsx` and `src/lib/terminal/` pass all 19-command, security, and Playwright keyboard/no-JS tests.
- [x] Selected screenshots sanitized in `src/assets/` (`26` PNGs), `WOFF2` fonts + `OFL.txt` verified, and `dist/_headers` / CSP validated against built `dist/` (`tests/e2e/csp-enforcement.spec.ts`).
- [x] `SECURITY.md` threat model, `links.ts` hardening (`SEC-7.2-01`), and CSP directives completed and verified locally.

### 27.3 Production Release Criteria (Pending Pre-Launch Verification)
- [ ] Owner-supplied sanitized `Tanmay_Bhatnagar_Resume.pdf` (phone number removed) placed in `public/` and verified.
- [ ] Full browser workflow verified for `https://explainable-autism-detection.onrender.com` (if linked live).
- [ ] Final public domain / Cloudflare Pages URL configured for canonical URLs and sitemap.
- [ ] GitHub Actions CI passes (`npm ci`, type-check, unit/integration/E2E tests, build, `npm audit`, privacy checks).
- [ ] Live Cloudflare Pages deployment passes Lighthouse targets (`>= 90` Perf, `>= 95` A11y/BP/SEO, `CLS <= 0.1`), manual WCAG 2.2 AA audit, and HTTP security header verification.
