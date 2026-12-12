# Visual and Interaction Specification: Portfolio

## 1. Document Metadata and Status

| Field | Value |
|---|---|
| Project Name | Portfolio |
| Document Type | Visual and Interaction Specification (`DESIGN.md`) |
| Design System Name | Midnight Terminal |
| Design Direction | Technical Editorial |
| Release Version | 1.0.0 |
| Status | Deployed December 11, 2026 · Maintenance · Accepted with exceptions · See [TASKS.md](TASKS.md) |
| Portfolio Owner | Tanmay Bhatnagar |
| Original launch target | December 6, 2026 |
| Related Documents | `PRD.md`, `CONTENT.md`, `ARCHITECTURE.md`, `SECURITY.md`, `TASKS.md` |

---

## 2. Design Identity and Editorial Principles

### 2.1 Brand and Aesthetic Direction

The portfolio uses the **Midnight Terminal** visual system paired with a **Technical Editorial** layout direction. Every visual, typographic, and interactive choice is calibrated to communicate:

- **Professional software engineering:** Clean structural hierarchy, disciplined grid alignment, and restrained UI surfaces.
- **Cybersecurity and digital forensics interests:** Deliberate dark-surface contrast, precise monospace technical metadata, and an integrated simulated terminal that behaves predictably and safely.
- **Technical credibility and evidence-driven presentation:** Real application screenshots, explicit architectural breakdowns, documented testing evidence, and transparent limitations rather than marketing superlatives.
- **Attention to detail and minimalism without visual emptiness:** Crisp `1px` structural dividers, intentional whitespace, and high-legibility typography without decorative clutter.

### 2.2 Anti-Patterns and Explicit Visual Exclusions

Per `PRD.md` (`DES-005`, `DES-006`) and `CONTENT.md` (`Section 16`), the design strictly prohibits:

- Generic AI-generated portfolio tropes, marketing buzzwords, or fabricated testimonials.
- Stereotypical "hacker" clichés (Matrix rain, fake system monitoring dashboards, simulated intrusion logs, neon glow effects, or all-green-on-black text).
- Particle backgrounds, decorative floating windows, excessive gradients, or repeated bento-grid card mosaics.
- Artificial typing animations across general page headings or prose sections.
- Emojis anywhere in UI labels, headings, metadata, or terminal output.
- Stock illustrations, generic vector art, or generated personal avatars.

---

## 3. Color System and Semantic Tokens

### 3.1 Approved Base Palette (`PRD.md` `DES-001`)

All colors are strictly derived from the eight owner-approved `Midnight Terminal` hex values. No arbitrary accent colors are introduced.

| Base Token | Hex Value | Primary Role |
|---|---|---|
| `bg-canvas` | `#0B0F14` | Primary page background |
| `bg-surface` | `#121821` | Secondary surfaces, terminal container, code blocks, elevated panels |
| `border-decorative` | `#1F2A37` | Decorative hairline borders and section dividers |
| `text-primary` | `#E6EDF3` | Primary headings, body copy, high-emphasis labels |
| `text-secondary` | `#8B98A9` | Supporting descriptions, metadata labels, captions, secondary UI text |
| `accent-terminal` | `#4ADE80` | Terminal prompts, command echo, cursor, active terminal status |
| `accent-interactive` | `#7AA2F7` | Text links, primary interactive actions, focus rings |
| `accent-security` | `#F7768E` | Meaningful security-related highlights, threat/limitation callouts, error states |

### 3.2 Semantic Design Tokens

| Semantic Token | Value | Usage Rules |
|---|---|---|
| `--color-bg-page` | `#0B0F14` | Root `<body>` canvas and primary alternating section background |
| `--color-bg-surface` | `#121821` | Terminal window, case study metadata panels, code blocks, mobile nav drawer |
| `--color-bg-surface-hover` | `#121821` (paired with `--color-border-interactive`) | Hover surface for interactive project rows/cards on `#0B0F14` |
| `--color-border-subtle` | `#1F2A37` | **Decorative only:** horizontal section dividers, table row rules, non-interactive container outlines |
| `--color-border-interactive` | `#8B98A9` | **Interactive boundaries:** secondary button borders, input borders, expandable toggle borders (>= 3:1 contrast) |
| `--color-border-focus` | `#7AA2F7` | `:focus-visible` outlines (`2px solid #7AA2F7`, `2px` offset) |
| `--color-text-primary` | `#E6EDF3` | Headings, body paragraphs, primary navigation items, terminal output text |
| `--color-text-secondary` | `#8B98A9` | Dates, issuers, file sizes, figure captions, secondary descriptions |
| `--color-text-inverse` | `#0B0F14` | Text inside solid `#7AA2F7` primary action buttons |
| `--color-accent-interactive` | `#7AA2F7` | Inline links, primary CTA background, active nav indicator, focus ring |
| `--color-accent-terminal` | `#4ADE80` | Terminal prompt (`$`), user-entered command echo, blinking/steady cursor, command success indicators |
| `--color-accent-security` | `#F7768E` | Security boundary notices, `MODEL_MODE=mock` / non-clinical prototype badges, integrity violation/alert markers, terminal invalid-command error prefix |

### 3.3 Usage Guardrails

1. **Restrained Terminal Green (`#4ADE80`):** Never apply `#4ADE80` to general headings, section titles, navigation links, or primary CTA buttons. Reserve it for the interactive terminal and inline command/slug references.
2. **Meaningful Security Highlight (`#F7768E`):** Reserve `#F7768E` strictly for security-relevant states and disclosures (e.g., Explainable Autism Detection's `Research Prototype — Mock Inference` notice, Aesora's `Not Independently Audited` disclosure, `Security Considerations` callout markers, and terminal command errors).
3. **Interactive vs. Decorative Borders:** `#1F2A37` must never be used as the sole boundary indicator for buttons, form inputs, or focusable controls.

### 3.4 WCAG 2.2 AA Contrast Verification

All pairings were calculated against WCAG 2.2 relative luminance thresholds (`>= 4.5:1` for normal text, `>= 3.0:1` for large text `>= 18pt` / `14pt bold` and non-text UI boundaries/focus indicators).

| Foreground / Element | Background | Contrast Ratio | WCAG 2.2 AA Status | Design Rule |
|---|---|---|---|---|
| `#E6EDF3` (Primary text) | `#0B0F14` (Page) | `16.27:1` | Pass (AAA) | Safe for all text sizes |
| `#E6EDF3` (Primary text) | `#121821` (Surface) | `15.08:1` | Pass (AAA) | Safe for all text sizes |
| `#8B98A9` (Secondary text) | `#0B0F14` (Page) | `6.55:1` | Pass (AA) | Safe for body, captions, metadata, and interactive borders |
| `#8B98A9` (Secondary text) | `#121821` (Surface) | `6.08:1` | Pass (AA) | Safe for terminal metadata, captions, and interactive borders |
| `#4ADE80` (Terminal accent) | `#0B0F14` (Page) | `11.03:1` | Pass (AAA) | Safe for prompts and inline command tokens |
| `#4ADE80` (Terminal accent) | `#121821` (Surface) | `10.23:1` | Pass (AAA) | Safe for terminal prompts, commands, and cursor |
| `#7AA2F7` (Interactive accent) | `#0B0F14` (Page) | `7.63:1` | Pass (AAA) | Safe for links, icons, and focus rings |
| `#7AA2F7` (Interactive accent) | `#121821` (Surface) | `7.08:1` | Pass (AA) | Safe for links, icons, and focus rings inside surface panels |
| `#F7768E` (Security accent) | `#0B0F14` (Page) | `7.26:1` | Pass (AAA) | Safe for security notices and error text |
| `#F7768E` (Security accent) | `#121821` (Surface) | `6.74:1` | Pass (AA) | Safe for terminal error messages and surface callouts |
| `#0B0F14` (Inverse button text) | `#7AA2F7` (Primary button) | `7.63:1` | Pass (AAA) | **Required:** Solid `#7AA2F7` buttons must use `#0B0F14` text |
| `#E6EDF3` (Light text) | `#7AA2F7` (Primary button) | `2.13:1` | **Fail** | **Prohibited:** Never place `#E6EDF3` text on `#7AA2F7` |
| `#1F2A37` (Decorative border) | `#0B0F14` (Page) | `1.32:1` | **Fail (Non-text)** | **Decorative only:** Never use as sole interactive boundary |
| `#1F2A37` (Decorative border) | `#121821` (Surface) | `1.23:1` | **Fail (Non-text)** | **Decorative only:** Never use as sole interactive boundary |

No additional colors are required; all WCAG 2.2 AA text, boundary, and focus requirements are met using the eight approved tokens.

> **Owner Revision (Batch 4.4):** The macOS-inspired terminal title bar in `InteractiveTerminal.tsx` uses three strictly decorative, non-interactive window-control circles (`#FF5F56`, `#FFBD2E`, `#27C93F`) marked `aria-hidden="true"` and excluded from the accessibility tree. All semantic UI, text, borders, and focus indicators remain bound to the eight Midnight Terminal tokens.
>
> **Owner Revision (Batch 4.4.3):** All actionable links and interactive triggers use the shared Global Action Button Design System (`btn-primary`, `btn-secondary`, `btn-external`, `btn-verify`, `btn-compact`, `btn-terminal`, and `ActionLink.astro`) bound to the Midnight Terminal palette with `44px` minimum interactive touch targets (except compact inline `btn-terminal` links inside shell output).
>
> **Owner Revision (Batch 5.2):** Public credentials reduced from 9 to 6 (`3×2` desktop / `2×3` tablet / `1×6` mobile) with clickable certificate preview images (`cursor: zoom-in`), `#7AA2F7` `Verify` explanatory text, and `6` dynamic counts; `Icons.astro` provides trusted inline SVG icons and monochrome GitHub/LinkedIn marks; subtle CSS motion tokens, button press feedback, native `<dialog>` entrance/exit transitions, mobile drawer disclosure, and `@view-transition` page crossfades are enabled with full `prefers-reduced-motion: reduce` support; `Contact` uses structured `Get in touch` rows with `Copy Email`; `Back to top` targets document-root `#top`; public footer tagline, `Engineering Philosophy` section, and visible screenshot dimension labels are removed; and mobile TraceLens cards use image-first DOM ordering.
>
> **Owner Revision (Batch 5.3):** `--radius-control` updated to `8px` across shared buttons; `Footer.astro` simplified to owner name, `© 2026`, and `Back to top`; `InteractiveTerminal.tsx` centers its title via 3-column grid and preserves a fixed responsive height across `clear` and long output; `Experience.astro` aligns heading/action spacing with `About.astro`; About `What I Build` refined to `Selected Work` editorial rows; case study `#screenshots` spans full container width with clickable thumbnails, zoom controls (`100%` / `150%` / `200%`), and double-click zoom in `ScreenshotDialog.astro` followed by a compact `Explore the project further` repository note; and Aesora `Audit status` and EAD `Current development scope` / `Academic Research Prototype` disclosures use neutral surface styling (replacing `#F7768E` error-red framing for ordinary project status while reserving `#F7768E` for errors/alerts) so secondary project card screenshots align horizontally.
>
> **Owner Revision (Batch 5.4):** `--radius-control` updated to `12px` across shared action buttons (`.btn-primary`, `.btn-secondary`, `.btn-external`, `.btn-verify`, `.btn-compact`, `.skip-link`) while retaining `6px` for terminal quick-command/inline controls and technology tags and `8px` for card/dialog containers; removed the `Direct Channels · Static Portfolio` eyebrow from `/contact`; fixed nested `<dialog>` overflow in `ScreenshotDialog.astro` so 100% zoom fits inside the bounded viewport and `150%`/`200%` zoom pans inside a single scrollbar-chrome-hidden `.screenshot-viewport`; and set `loading="eager"` on `ProjectCard.astro` previews so below-the-fold project thumbnails decode reliably on `/projects`.
>
> **Owner Revision (Batch 5.5):** Case study pages add interactive component-topology architecture disclosures (`ArchitectureDiagram.astro`), compact Engineering Decision Record disclosures (`EngineeringDecisions.astro`), and responsive `On This Page` quick navigation (`CaseStudyNavigation.astro`) using Midnight Terminal surface/canvas tokens, `#7AA2F7` active/open accents, `IBM Plex Mono` identifiers, `150ms–200ms` disclosure transitions with `prefers-reduced-motion` support, and full-width screenshot galleries preserved.
>
> **Owner Revision (Batch 5.6):** Added the TraceLens-only `MetadataPrivacyLab.astro` section (`#metadata-privacy-lab`) styled with Midnight Terminal tokens, native radio segmented controls, `<details>` field explanations, terminal-green (`#4ADE80`) completion feedback, `12px`/`8px`/`6px` radii, `prefers-reduced-motion` support, and a static `<noscript>` fallback.
>
> **Owner Revision (Phase 5 Final Acceptance):** Upgraded `ArchitectureDiagram.astro` from grouped expandable cards to project-specific connected component diagrams (HTML/CSS Grid + static SVG connectors with directional arrowheads and trust boundaries) with direct `<button>` node selection (`aria-pressed`), `#7AA2F7` active highlighting, a single shared component-inspection panel below the diagram, and `<noscript>` fallback disclosures; separated `CaseStudyNavigation.astro` from `CaseStudyMeta.astro` into an independent sticky left-side `ON THIS PAGE` borderless editorial navigator at `>= 1280px` (`xl:`) with thin `#7AA2F7` left active indicators while preserving full-width screenshot galleries and compact `<details>` mobile navigation below `1280px`; and removed the duplicate standalone owner name from `Footer.astro`, retaining only `© 2026 Tanmay Bhatnagar` and `Back to top`.

---

## 4. Typography

### 4.1 Approved Typefaces (`PRD.md` `DES-002`)

- **Primary Interface & Editorial Font:** `Geist Sans`
- **Monospace Technical & Terminal Font:** `IBM Plex Mono`

### 4.2 System Fallback Stacks

- **Sans-Serif Stack (`--font-sans`):**
  `'Geist Sans', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`
- **Monospace Stack (`--font-mono`):**
  `'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace`

### 4.3 Responsive Type Scale and Hierarchy

Values below are **implementation defaults** designed for editorial clarity, comfortable reading density, and WCAG 2.2 text-resize compliance (up to 200% zoom).

| Role | Element / Token | Mobile (`< 768px`) | Desktop (`>= 1024px`) | Line Height | Weight | Tracking | Font Family |
|---|---|---|---|---|---|---|---|
| Display / Hero H1 | `h1` (Homepage) | `2rem` (`32px`) | `2.75rem` (`44px`) | `1.15` | `600` (SemiBold) | `-0.025em` | `Geist Sans` |
| Case Study H1 | `h1` (Project Page) | `1.875rem` (`30px`) | `2.5rem` (`40px`) | `1.18` | `600` (SemiBold) | `-0.02em` | `Geist Sans` |
| Section Heading | `h2` | `1.5rem` (`24px`) | `1.875rem` (`30px`) | `1.25` | `600` (SemiBold) | `-0.015em` | `Geist Sans` |
| Subsection / Card Title | `h3` | `1.1875rem` (`19px`) | `1.25rem` (`20px`) | `1.35` | `600` (SemiBold) | `-0.01em` | `Geist Sans` |
| Group Label / H4 | `h4` | `1rem` (`16px`) | `1.0625rem` (`17px`) | `1.4` | `500` (Medium) | `0` | `Geist Sans` |
| Lead / Supporting Copy | `.text-lead` | `1.0625rem` (`17px`) | `1.1875rem` (`19px`) | `1.55` | `400` (Regular) | `0` | `Geist Sans` |
| Body Prose | `p`, `li` | `1rem` (`16px`) | `1.0625rem` (`17px`) | `1.65` | `400` (Regular) | `0` | `Geist Sans` |
| UI Control / Nav | `nav a`, `button` | `0.9375rem` (`15px`) | `0.9375rem` (`15px`) | `1.4` | `500` (Medium) | `0` | `Geist Sans` |
| Terminal Output & Input | `.terminal-text` | `0.8125rem` (`13px`) | `0.875rem` (`14px`) | `1.55` | `400` (Regular) | `0` | `IBM Plex Mono` |
| Technical Metadata / Tags | `.meta-mono` | `0.75rem` (`12px`) | `0.8125rem` (`13px`) | `1.45` | `400` / `500` | `0.01em` | `IBM Plex Mono` |

### 4.4 Line Lengths and Monospace Restraint

- **Prose Measure:** Constrain editorial paragraphs (About, Case Study Overview, Problem Statement, Security Considerations, Known Limitations) to `max-width: 68ch` (optimal `60ch–72ch`) for effortless horizontal scanning.
- **Monospace Usage Policy:** Use `IBM Plex Mono` strictly for the interactive terminal, CLI command snippets, project slugs (`tracelens`, `nexis`, `aesora`, `explainable-autism-detection`), technical status badges, dates/version tags, and inline code identifiers. Never render multi-sentence editorial paragraphs in monospace.

### 4.5 Self-Hosted WOFF2 Strategy and Licensing (`PRD.md` `DES-003`, `NFR-002`, `NFR-003`)

- **No External Font CDNs:** Bundle only required weights locally under `/fonts/` in `WOFF2` format:
  - `/fonts/geist-sans/geist-sans-{400,500,600}.woff2` + `/fonts/geist-sans/OFL.txt` (from official `vercel/geist-font` `v1.9.2`)
  - `/fonts/ibm-plex-mono/ibm-plex-mono-{400,500,600}.woff2` + `/fonts/ibm-plex-mono/OFL.txt` (from official `IBM/plex` `@ibm/plex-mono@2.5.0`)
- **CLS Prevention:** Use `font-display: swap` with CSS size-adjust fallback metrics where supported, and `<link rel="preload" as="font" type="font/woff2" crossorigin>` only for `Geist Sans 400/600` and `IBM Plex Mono 400` used above the fold.
- **Licensing and Attribution (`PRD.md` Section 18.5):**
  - `Geist Sans` is distributed under the **SIL Open Font License 1.1 (OFL-1.1)** by Vercel (`Copyright 2026 The Geist Project Authors`).
  - `IBM Plex Mono` is distributed under the **SIL Open Font License 1.1 (OFL-1.1)** by IBM (`Copyright © 2017 IBM Corp. with Reserved Font Name "Plex"`).
  - Both `OFL.txt` license files are retained in `public/fonts/geist-sans/` and `public/fonts/ibm-plex-mono/` (`P3-T07` verified).

---

## 5. Layout Foundation

All numerical spacing and breakpoint values below are **implementation defaults** chosen to maintain an editorial rhythm without excessive card boxing.

| Property | Implementation Default | Justification |
|---|---|---|
| Max Content Width | `1200px` (`75rem`) | Accommodates Option A Hero (intro + terminal) and TraceLens split showcase without overly wide prose |
| Horizontal Gutters | Mobile: `20px`; Tablet: `32px`; Desktop: `48px` | Prevents edge crowding on `360px` viewports and frames content cleanly on `1280px+` |
| Breakpoints | Mobile: `< 768px`; Tablet: `768px–1023px`; Desktop: `>= 1024px` (wide `>= 1280px`) | Aligns with standard Tailwind breakpoints and `PRD.md` `AC-005` (`360px–390px`, `768px`, `1280px+`) |
| Section Vertical Spacing | Mobile: `56px` (`3.5rem`); Tablet: `72px` (`4.5rem`); Desktop: `96px` (`6rem`) | Clear separation between sections without vertical emptiness |
| Component Internal Padding | Compact panels: `16px–20px`; Major showcases/terminal: `20px–28px` | Comfortable breathing room for text and screenshots |
| Grid System | 12-column CSS Grid (`gap: 24px` tablet/desktop, `16px` mobile) | Enables `7:5` / `6:6` Hero split and `1` full-width + `3`-column project layout |
| Border Radii | Containers/Terminal: `8px`; Buttons/Inputs: `6px`; Badges/Tags: `4px` | Crisp, technical geometry rather than overly rounded consumer-app pills |
| Alignment | Left-aligned throughout (prose, headings, metadata, lists) | Supports fast F-pattern scanning for recruiters and engineers |
| Divider Usage | `1px solid #1F2A37` horizontal rules between major sections and table rows | Replaces heavy card borders for a cleaner Technical Editorial aesthetic |

---

## 6. Homepage Structure

### 6.1 Approved Homepage Sequence (`PRD.md` `Section 8.1`)

`PRD.md` (`Section 8.1`) is the authoritative source for homepage information architecture. The homepage implements the following exact section sequence:

1. **Header and Conventional Navigation**
2. **Hero with Integrated Interactive Terminal**
3. **About**
4. **Selected Projects**
5. **Technical Skills**
6. **Professional Experience**
7. **Education**
8. **Certifications & Credentials**
9. **Resume**
10. **Contact**
11. **Footer**

Individual Project Case Studies (`/projects/<slug>`) and the Custom 404 Page (`/404`) are dedicated routes completing the 13 approved information architecture items. **Resume** and **Contact** may sit visually adjacent on desktop (`6:6` split) but must remain distinct semantic `<section>` landmarks with independent `<h2>` headings (`Resume` and `Contact`) and independently addressable anchors (`#resume`, `#contact`).

### 6.2 Section-by-Section Specification

#### 1. Header and Conventional Navigation
- **Purpose:** Persistent site orientation, one-click access to primary sections and Resume, and independent navigation without requiring the terminal.
- **Content Hierarchy:** Skip-to-content link (first focusable element) -> Text identity (`Tanmay Bhatnagar`) -> Primary navigation links (`About`, `Projects`, `Skills`, `Experience`, `Credentials`, `Contact`) -> Resume action link.
- **Desktop Layout:** Single-row `64px` sticky/static top bar (`max-width: 1200px`), identity left, horizontal nav links + `Resume` link right, separated from page by `1px solid #1F2A37`.
- **Tablet Layout:** Same single-row bar with tightened link gap (`16px`) or collapse to menu button below `900px` if links wrap.
- **Mobile Layout:** `56px` bar with identity left and `Menu` button (`44x44px` target) right; opens full-width slide/disclosure panel on `#121821`.
- **Typography:** `Geist Sans` `15px` (`500`) for links; `16px` (`600`) for site identity.
- **Spacing:** `16px`–`24px` horizontal gap between desktop nav items.
- **Interactive Elements:** Nav links, `Resume` link, Mobile menu toggle button.
- **Accessibility:** `<header>` + `<nav aria-label="Primary">`, visible skip link on focus, `aria-expanded` and `aria-controls` on mobile toggle, `Escape` closes mobile menu.

#### 2. Hero with Integrated Interactive Terminal (Option A)
- **Purpose:** Immediately communicate Tanmay's engineering focus, provide conventional primary CTAs, and offer an optional interactive terminal.
- **Content Hierarchy:** Eyebrow (`B.Tech CSE · Cybersecurity & Digital Forensics`) -> `h1` (`I build tools for security, privacy and digital investigations.`) -> Supporting description -> Primary CTA (`Explore Projects`) + Secondary CTA (`View Resume`) + Quick profile links (`GitHub`, `LinkedIn`) -> Interactive Terminal (`whoami`, `ls projects/`).
- **Desktop Layout:** 12-column asymmetric split (`6:6` or `5:7` depending on terminal width; default `6` cols intro left, `6` cols terminal right, `32px` gap).
- **Tablet Layout:** Stacked single column (intro full width up to `68ch`, terminal beneath at `100%` width) to prevent cramped terminal line wrapping at `768px`.
- **Mobile Layout:** Intro stacked first; compact terminal preview (`max-height: 240px` or collapsed summary showing `whoami` + `ls projects/`) with explicit `Expand terminal` / `Collapse terminal` toggle button.
- **Typography:** `h1` `Geist Sans` `32px–44px` (`600`); supporting copy `17px–19px` (`400`); terminal `IBM Plex Mono` `13px–14px`.
- **Spacing:** Top padding `48px–64px` desktop, `32px` mobile; `24px` between `h1` and CTAs.
- **Interactive Elements:** `Explore Projects` (`#projects`), `View Resume` (`/Tanmay_Bhatnagar_Resume.pdf`), Terminal input, suggestion chips, `Expand/Collapse` toggle on mobile.
- **Accessibility:** No auto-focus on terminal input; no mobile keyboard auto-open; `Shift+Tab` and `Escape` exit rules; `prefers-reduced-motion` skips intro typing animation.

#### 3. About
- **Purpose:** Provide concise, factual background on academic specialization and engineering philosophy immediately following the Hero.
- **Content Hierarchy:** Section `h2` (`About`) -> Three approved editorial paragraphs from `CONTENT.md` (`Section 6.2`) -> Optional compact fact list (Focus areas, Location/Institution summary).
- **Desktop Layout:** `4:8` split (section heading + brief key-focus index on left `4` cols; `68ch` editorial prose on right `8` cols).
- **Tablet & Mobile Layout:** Single-column flow (`h2` above prose).
- **Typography:** `Geist Sans` `17px` body (`line-height: 1.65`).
- **Spacing:** `20px` paragraph gap.
- **Interactive Elements:** None required (pure static editorial prose).
- **Accessibility:** Proper `<section id="about" aria-labelledby="about-heading">` landmark and `h2` hierarchy.

#### 4. Selected Projects
- **Purpose:** Present the four approved projects with clear visual hierarchy, giving TraceLens primary prominence without repetitive "flagship" labels.
- **Content Hierarchy:** Section `h2` (`Selected Projects`) + brief editorial lead -> **TraceLens Featured Editorial Showcase** (logo, title, summary, status `v2.0.0`, tech labels, `gui_risk_analyzer_tab.png` preview, `Read Case Study` + `GitHub` + `Release` links) -> **Balanced 3-Project Grid/List** (`Nexis`, `Aesora`, `Explainable Autism Detection` — each with original logo if available, title, status, concise summary, key tech labels, `Read Case Study`, and `GitHub` / `Release` / `Live Demo` links).
- **Desktop Layout:** TraceLens spans full `12` columns in a `5:7` text-and-screenshot horizontal showcase. Below it, Nexis, Aesora, and Explainable Autism Detection sit in a balanced `3`-column grid (`4` cols each, `24px` gap).
- **Tablet Layout:** TraceLens stacks text above screenshot (or `5:7` compact); remaining three projects use a `2`-column grid (with the third spanning cleanly or `1`-column editorial rows to avoid orphan awkwardness).
- **Mobile Layout:** Single-column vertical stack (`24px` gap between projects).
- **Typography:** `h2` `24px–30px`; TraceLens `h3` `22px–24px`; secondary project `h3` `19px–20px`; descriptions `15px–16px`; tech labels `IBM Plex Mono` `12px–13px`.
- **Spacing:** `32px` below TraceLens showcase before secondary grid; `20px–24px` internal padding.
- **Interactive Elements:** Case study links (`/projects/<slug>`), external repository/release/demo links.
- **Accessibility:** Proper `<section id="projects" aria-labelledby="projects-heading">`; distinct accessible link names (e.g., `Read TraceLens case study` rather than generic `Read more`), explicit prototype/mock-mode badge on Explainable Autism Detection.

#### 5. Technical Skills
- **Purpose:** Present verified engineering and security capabilities grouped by domain without arbitrary proficiency metrics.
- **Content Hierarchy:** Section `h2` (`Technical Skills`) -> 5 verified categories from `CONTENT.md` (`Programming Languages`, `Cybersecurity & Forensics`, `Libraries & Frameworks`, `Tools & Packaging`, `Testing & QA`).
- **Desktop Layout:** `2`-column or `3`-column structured category grid with hairline top rules (`1px solid #1F2A37`), avoiding dense pill clouds.
- **Tablet Layout:** `2`-column grid.
- **Mobile Layout:** `1`-column vertical list.
- **Typography:** Category `h3` `Geist Sans` `16px` (`600`); skill items `Geist Sans` `15px` or `IBM Plex Mono` `13px–14px` for language/tool names.
- **Spacing:** `24px` row/column gap.
- **Interactive Elements:** None (static reference list).
- **Accessibility:** Semantic `<ul>` lists per category; no color-only grouping; no percentage bars.

#### 6. Professional Experience
- **Purpose:** Document verified practical training/internship experience accurately.
- **Content Hierarchy:** Section `h2` (`Experience`) -> `ServiceNow Virtual Intern` entry (`ServiceNow via ServiceNow University / AICTE / SmartBridge`, explicit type label `Virtual Internship / Training Program`, `May 2026`, concise bulleted responsibilities).
- **Desktop Layout:** `4:8` editorial row (organization, type label, and dates on left `4` cols; role title and responsibilities on right `8` cols).
- **Tablet & Mobile Layout:** Stacked single column (dates/type above responsibilities).
- **Typography:** Role `h3` `19px` (`600`); dates/type `IBM Plex Mono` `13px` in `#8B98A9`; bullets `Geist Sans` `16px`.
- **Spacing:** `16px`–`20px` vertical rhythm.
- **Interactive Elements:** None.
- **Accessibility:** Explicit non-employment label (`Virtual Internship / Training Program`) in plain text so screen readers and recruiters have unambiguous context.

#### 7. Education
- **Purpose:** Present verified academic degree, institution, specialization, and timeline.
- **Content Hierarchy:** Section `h2` (`Education`) -> `B.Tech in Computer Science Engineering` -> Specialization (`Cybersecurity and Digital Forensics`) -> `Vellore Institute of Technology, Bhopal (Madhya Pradesh)` -> `Sep 2024 – 2028 (Expected)`.
- **Desktop Layout:** `4:8` editorial row matching Professional Experience for visual consistency.
- **Tablet & Mobile Layout:** Stacked single column.
- **Typography:** Degree `h3` `19px` (`600`); specialization `16px` (`#E6EDF3`); dates `IBM Plex Mono` `13px` (`#8B98A9`).
- **Spacing:** Consistent with Experience section.
- **Interactive Elements:** None.
- **Accessibility:** Clear semantic structure; no unverified GPA/coursework invented.

#### 8. Certifications & Credentials
- **Purpose:** Display all 6 approved credential entries supported by inspected source documents, with supplied public verification links where available, while excluding raw IDs, roll numbers, and PDFs.
- **Content Hierarchy:** Section `h2` (`Certifications & Credentials`) -> Responsive grid of 6 approved entries showing: Official Title, Issuing Organization, Credential Type (`Professional Certification`, `Professional Certificate`, `Course Completion Certificate`, `Digital Badge`, `Academic Course Certificate`, `Virtual Internship Certificate`), Issue Date / Session, and `Verify` external link (for the 5 entries with supplied verification URLs previously checked for HTTP reachability).
- **Desktop Layout:** Three columns of sanitized preview cards.
- **Tablet Layout:** Two columns of cards.
- **Mobile Layout:** Single-column stacked entries with `1px solid #1F2A37` separators.
- **Typography:** Title `16px` (`500`); issuer & type `14px` (`#8B98A9`); date `IBM Plex Mono` `13px`.
- **Spacing:** `16px` vertical padding per row.
- **Interactive Elements:** `Verify` external links (`target="_blank" rel="noopener noreferrer"`) with external-link icon and accessible context (e.g., `Verify Google Cybersecurity credential (opens in new tab)`).
- **Accessibility:** No raw credential IDs, no NPTEL roll numbers, only sanitized image previews, no certificate PDFs; concise ServiceNow entry without duplicating full Experience bullets; avoid implying independent credential authentication beyond document inspection and HTTP reachability.

#### 9. Resume
- **Purpose:** Provide frictionless, accessible in-browser viewing and downloading of the approved public resume PDF.
- **Content Hierarchy:** Section `h2` (`Resume`) -> File identifier (`Tanmay_Bhatnagar_Resume.pdf`) and last-updated date (from final sanitized PDF) -> `View Resume (PDF)` and `Download Resume (PDF)` actions.
- **Desktop Layout:** Visually adjacent `6`-col surface (`#121821` panel) paired beside Contact, while remaining an independent `<section id="resume" aria-labelledby="resume-heading">` landmark.
- **Tablet & Mobile Layout:** Stacked single column (`24px` gap above Contact).
- **Typography:** `h2` `24px–30px` (or section-consistent sub-heading scale); filename `IBM Plex Mono` `14px`.
- **Spacing:** `24px` internal padding.
- **Interactive Elements:** `View Resume` link and `Download Resume` link (`download="Tanmay_Bhatnagar_Resume.pdf"`).
- **Accessibility:** Clear file type and action labels (`Download Resume (PDF)`), minimum `44 × 44px` touch targets.

#### 10. Contact
- **Purpose:** Provide verified direct contact and professional profile channels without a contact form or sensitive personal data.
- **Content Hierarchy:** Section `h2` (`Contact`) -> Professional email (`tanmaybhatnagar760@gmail.com` `mailto:` link) -> GitHub (`https://github.com/Tanmay-Bhatnagar22`) -> LinkedIn (`https://www.linkedin.com/in/tanmay-bhatnagar-vit`).
- **Desktop Layout:** Visually adjacent `6`-col surface (`#121821` panel) beside Resume, implemented as an independent `<section id="contact" aria-labelledby="contact-heading">` landmark.
- **Tablet & Mobile Layout:** Stacked single column below Resume.
- **Typography:** `h2` `24px–30px`; email `IBM Plex Mono` `14px`; profile links `Geist Sans` `16px`.
- **Spacing:** `24px` internal padding.
- **Interactive Elements:** `mailto:` link, `GitHub` link, `LinkedIn` link.
- **Accessibility:** Minimum `44 × 44px` touch targets, `rel="noopener noreferrer"` on external links, no contact form, no phone number or residential address.

#### 11. Footer
- **Purpose:** Minimal, grounded page closure with essential links and ownership attribution.
- **Content Hierarchy:** `© 2026 Tanmay Bhatnagar` copyright attribution -> `Back to top` anchor (`12px` radius). No duplicate standalone owner name, tagline, or extra footer links.
- **Desktop / Tablet / Mobile Layout:** Single horizontal row on desktop/tablet (`space-between`), stacked 2-group layout on mobile.
- **Typography:** `14px` `#8B98A9`.
- **Spacing:** `32px` top/bottom padding, `1px solid #1F2A37` top border.
- **Interactive Elements:** Anchor and external profile links.
- **Accessibility:** `<footer>` landmark; `>= 44px` tap target height on mobile links.

---

## 7. Header and Navigation Specification

- **Identity:** Plain-text wordmark `Tanmay Bhatnagar` (links to `/`). Do not invent a personal monogram or logo.
- **Primary Links (Desktop):** `About` (`/about`), `Projects` (`/projects`), `Skills` (`/skills`), `Experience` (`/experience`), `Credentials` (`/credentials`), `Contact` (`/contact`), plus a distinct `Resume` link (`/Tanmay_Bhatnagar_Resume.pdf`).
- **Active State:** Underline indicator (`2px solid #7AA2F7`, `4px` offset) and `#E6EDF3` text for the active route (e.g., `Projects` active on `/projects/*`).
- **Anchor Navigation Behavior:** Apply `scroll-margin-top: 80px` (`72px` mobile) to all section `<section id="...">` targets so sticky header never obscures section headings.
- **Mobile Navigation:**
  - Trigger: `<button type="button" aria-expanded="false" aria-controls="mobile-nav-drawer" aria-label="Open navigation menu">` (`44x44px`).
  - Panel: Opens cleanly below header on `#121821` with `1px solid #1F2A37` bottom border.
  - Keyboard/Focus: `Escape` closes the drawer and returns focus to the trigger button; selecting any anchor link closes the drawer.
- **Skip-to-Content Link:** `<a href="#main-content" class="skip-link">Skip to main content</a>` — visually hidden until `:focus-visible`, then positioned top-left on `#7AA2F7` background with `#0B0F14` text (`7.63:1` contrast).

---

## 8. Hero and Interactive Terminal Specification

### 8.1 Option A Layout & Approved Copy (`CONTENT.md` `Section 6.2`)

- **Left Column (Introduction):**
  - Eyebrow (`IBM Plex Mono`, `13px`, `#8B98A9`): `B.Tech CSE · Cybersecurity & Digital Forensics`
  - Headline (`h1`, `Geist Sans`, `44px` desktop / `32px` mobile, `#E6EDF3`): `I build tools for security, privacy and digital investigations.`
  - Supporting copy (`Geist Sans`, `18px`, `#8B98A9`): `Computer Science and Engineering undergraduate specializing in Cybersecurity and Digital Forensics.`
  - Actions: Primary button `Explore Projects` (`#projects`, `#7AA2F7` bg / `#0B0F14` text) + Secondary button `View Resume` (`/Tanmay_Bhatnagar_Resume.pdf`, `#0B0F14` bg / `#E6EDF3` text / `1px solid #8B98A9`).
- **Right Column (Interactive Terminal):**
  - Surface (Owner-Approved Terminal Palette Exception — Batch 6.2 Decision B & Batch 6.3.1 Contrast Corrections): `#111722` terminal body background, `#0B0F14` header/input/quick-bar background, `1px solid #1E293B` decorative outer frame and dividers, `1px solid #64748B` interactive control boundaries (mobile toggle, suggestion chips, quick-command buttons), `8px` radius, `#38BDF8` prompt/focus accent, `#7CC4FA` accent output, `#94A3B8` muted text and input placeholder (`7.26:1` against `#0E131B`), `#E2E8F0` primary output, `#EAB308` warning, `#EF4444` error.
  - Header bar: Compact bar (`1px solid #1E293B` bottom border) with decorative macOS-inspired dots (`aria-hidden="true"`), centered static label `tanmay@portfolio — zsh` (`IBM Plex Mono`, `12px`, `#94A3B8`), and mobile `Expand`/`Compact` toggle. The `zsh` label is purely simulated UI and never implies real `zsh` or OS shell execution.

### 8.2 Initial Output (`CONTENT.md` `Section 14.1`)

```text
$ whoami
tanmay — secure software dev · digital forensics

$ ls projects/
tracelens/  aesora/  nexis/
explainable-autism-detection/

Type 'help' to explore.

$
```

### 8.3 Allowlisted Commands (`PRD.md` `TERM-005`)

All 19 owner-approved allowlisted commands (the 15 original mandatory commands plus `about`, `cd`, `pwd`, `projects` per Batch 6.2 Decision A) must be supported and backed by the same shared TypeScript modules used by the static Astro pages:
`help`, `whoami`, `ls`, `cat`, `open`, `skills`, `experience`, `education`, `certifications`, `resume`, `github`, `linkedin`, `contact`, `history`, `clear`, `about`, `cd`, `pwd`, `projects`.

- **Unknown / Invalid Command Feedback:** Echo `$ <sanitized-input>` as plain text (never `innerHTML`), followed by guidance in `#EF4444` (`error` kind): `Command not found: <command>. Type "help" to list supported commands.` (Batch 6.2 Decision D).
- **Open / External Links in Terminal:** `open <project>` navigates client-side to `/projects/<slug>`; `github`, `linkedin`, and `resume` print the verified URL as a clickable `<a>` link (and optionally open on explicit user confirmation or click so popup blockers are avoided).

### 8.4 Keyboard, Autocomplete, and Assistive Technology Behavior (`TERM-006` – `TERM-012`)

- **No Auto-Focus:** Terminal `<input>` must never have `autofocus` or programmatic `.focus()` on page load.
- **Mobile Compact & Expand/Collapse (Batch 6.2 Decision C):** On mobile (`< 640px` / below `sm:`), render a fixed-height `26rem` (`416px`) compact terminal with an explicit `Expand` / `Compact` button (`aria-expanded`, expanding to `34rem` / `544px`); on desktop (`>= 640px`), render a fixed `30rem` (`480px`) height (superseding earlier `220px` compact height documentation).
- **No Horizontal Overflow:** Apply `overflow-wrap: anywhere` / `word-break: break-word` on terminal output lines and `overflow-x: auto` within the terminal body (`max-width: 100%`) so long URLs or tokens never widen the viewport. The terminal output scrollback visually hides its scrollbar (`.terminal-scrollback`) while preserving vertical, wheel, touch, and keyboard scrolling (`tabIndex={0}`).
- **History Navigation:** `ArrowUp` / `ArrowDown` cycles through session command history.
- **Non-Trapping Autocompletion:**
  - When typing a partial command or `cat projects/` / `open ` slug, display inline ghost suggestion or a compact row of clickable completion chips beneath the prompt (e.g., `tracelens`, `nexis`, `aesora`, `explainable-autism-detection`).
  - `Tab` completes **only** when an active, unambiguous completion match applies and must never repeatedly intercept `Tab` or cycle indefinitely in a manner that prevents users from leaving the terminal; once completion is applied or when no applicable completion exists (empty input, no match, or dismissed), `Tab` must advance focus out of the terminal normally.
  - **Accessible Alternatives:** Users can also accept a suggestion with `ArrowRight` (when caret is at end of input) or by clicking/activating the visible suggestion chip buttons.
  - **Mandatory Escape Paths:** `Shift+Tab` always moves focus backward out of the terminal input. `Escape` immediately dismisses any active completion state and restores normal `Tab` navigation.
  - **Visible Hint:** Render a concise `12px` `#8B98A9` helper line below the input: `Tab or Right Arrow to complete · Esc to dismiss · Up/Down for history`.
- **Screen Reader Announcements:** Pair `<input>` with `<label class="sr-only">Terminal command input</label>` and `aria-describedby` pointing to the helper text. Use a dedicated `aria-live="polite"` status region that announces concise execution summaries (e.g., `"Executed whoami"`, `"Navigated to TraceLens"`, `"Command not found"`) rather than reading the entire scrollback buffer on every keystroke.
- **Initial Output (Batch 6.2 Decision D):** Initial output (`whoami` and `ls projects/`) renders immediately in static SSR HTML with zero typing animation (`0ms`, inherently `prefers-reduced-motion` compliant).

---

## 9. Selected Projects Showcase

### 9.1 Inventory and Hierarchy (`PRD.md` `FR-002`, `FR-003`)

Include **only** the four verified projects:
1. **TraceLens** (`tracelens`) — Primary editorial showcase (full-width `12`-column horizontal layout). Greater visual prominence via scale, screenshot preview, and richer metadata—without repeating "flagship project".
2. **Nexis** (`nexis`) — Secondary grid item 1.
3. **Aesora** (`aesora`) — Secondary grid item 2.
4. **Explainable Autism Detection** (`explainable-autism-detection`) — Secondary grid item 3.

### 9.2 Showcase Anatomy

- **TraceLens Showcase (`#121821` surface, `1px solid #1F2A37` border, `8px` radius):**
  - **Left (`5` cols):** `Metadata.png` logo (`40x40px`) + `TraceLens` (`h3`, `24px`) + status tag (`v2.0.0 · Python / Tkinter & CLI`, `IBM Plex Mono`). Approved summary (`CONTENT.md` `7.1`), 4–5 key technology labels (`Python`, `Tkinter`, `Rich`, `SQLite`, `PyYAML`, `pytest`), and action row (`Read Case Study` primary link, `GitHub` repo link, `Release v2.0.0-cli` link).
  - **Right (`7` cols):** Clean preview of `home-screen.png` (`1345x820`, natural aspect ratio preserved) with subtle `1px solid #1F2A37` frame and caption.
- **Nexis, Aesora, and Explainable Autism Detection (`3`-column desktop grid):**
  - **Header:** Original project logo (`Nexis.png` resized to `36x39px`; `Aesora.png` at `36x36px`; **no logo or placeholder icon** for Explainable Autism Detection) + Project Title (`h3`, `20px`) + Status tag (`v1.0.0` / `v0.1.0 Research Prototype`).
  - **Body:** Concise 2–3 line description from `CONTENT.md`.
  - **Required Framing Badges:**
    - Explainable Autism Detection displays a `#F7768E`-accented text badge: `Research Prototype · Mock Inference Only`.
    - Aesora displays neutral technical status (`v1.0.0 · C++17 / OpenSSL`) and never implies independent cryptographic audit.
  - **Tech Labels:** Max 4–5 concise labels per card (`IBM Plex Mono`, `12px`).
  - **Footer Actions:** `Read Case Study` (`/projects/<slug>`), `GitHub`, plus `Release` (Nexis, Aesora) or `Live Demo (Mock)` (Explainable Autism Detection — subject to final workflow check).
- **Hover and Focus States:** On hover, border shifts from `#1F2A37` to `#8B98A9` (`150ms`); interactive links inside use `2px solid #7AA2F7` `:focus-visible`. Do not wrap the entire card in a single `<a>` tag when multiple action links exist inside (use discrete accessible links for case study, repo, and release).

---

## 10. Project Case Study Template (`/projects/<slug>`)

### 10.1 Layout Structure

- **Desktop (`>= 1024px`):**
  - Top breadcrumb/back navigation (`<- Back to Projects` -> `/projects`).
  - Case Study Header: Original logo (where available) + `h1` title + short summary + metadata strip (Status, License, Role, Repository link, Release/Demo link).
  - 2-column body (`8` cols main editorial narrative left, `max-width: 68ch`; `4` cols sticky or static technical metadata & quick-jump index right on `#121821` surface).
- **Mobile (`< 768px`):** Single column; metadata summary box appears directly below header before narrative sections.

### 10.2 Required Case Study Sections (`PRD.md` `FR-005`, `CONTENT.md` `Section 7`)

Every case study route renders the following structured sections (allowing TraceLens deeper subsection detail without forcing artificial padding on other projects):

1. **Overview & Purpose:** Project overview, problem statement, purpose/motivation, and owner contribution/role.
2. **Technical Architecture:** System components, module boundaries, data flow, and architectural diagram/summary where applicable.
3. **Core Functionality:** Concrete implemented features (avoiding full `README.md` duplication).
4. **Application Screenshots:** Curated technical documentation-style gallery from the approved 17-screenshot inventory (`2`-column desktop/tablet, `1`-column mobile; odd-count final rows preserve natural aspect ratio without empty filler cards), grouped under headings (`Application Overview` full-width `home-screen.png`, `Featured GUI Preview` `2x2` grid starting with `risk-analyzer.png`, `Featured CLI Preview`, `Featured Application Preview`) with `<figure>`/`<figcaption>` captions and native `<dialog>` full-size inspection.
5. **Technology Stack:** Verified languages, libraries, packaging, and build tools.
6. **Security & Privacy Considerations:** Threat boundaries, data handling, and explicit disclosures (e.g., Aesora not independently audited; TraceLens local unencrypted SQLite; Nexis unsigned JSON baselines; EAD `MODEL_MODE=mock` & hosted upload blocking).
7. **Testing & Validation Evidence:** Documented test suites and counts, **explicitly labeled as historical counts reported in repository `README.md` files rather than newly executed CI runs** (e.g., TraceLens `225 passed`, Nexis `186 @Test methods`, Aesora `8 test functions / 13 assertions`, EAD `126 pytest + 7 node --test`).
8. **Known Limitations & Project Status:** Transparent bulleted list of current limitations (`CONTENT.md` field 13) and release status.
9. **Explore the Project Further & Links:** Final `Explore the Project Further` section with `View GitHub Repository` CTA (`rel="noopener noreferrer"`), plus bottom `Back to Selected Projects` + `Next Project` navigation.

---

## 11. Screenshot and Project Imagery Specification

### 11.1 Asset Source & Sanitization Policy (`CONTENT.md` `Section 15`)

- Original assets live outside the Git repo in `../Portfolio-Assets/` and must never be modified, moved, or committed raw if they contain sensitive paths.
- **Sanitization Scope (Implementation Phase):** Copy only selected screenshots into the site's asset pipeline and sanitize local Windows user paths in:
  - TraceLens: `cli_help_overview.png` (`cli-help.png`), `cli_analyze.png` (`cli-analyze.png`) (crop top PowerShell prompt line); `home-screen.png` (metadata stripped); omit `gui_history_tab.png` and unselected CLI captures.
  - Nexis: `Integrity Violations.png`, `Watch Mode.png`, `Security Report.png`, `Baseline Creation.png` (crop/redact local Windows user paths).
  - Aesora: `Encryption.png`, `Decryption.png`, `Incorrect.png` (redact local Windows user paths; `Main menu.png` is already clean).
  - Explainable Autism Detection: All 5 screenshots (`homepage.png`, `facial analysis.png`, `behaviourial analysis.png`, `research.png`, `about.png`) are already privacy-cleared.
- **Do not copy, optimize, or generate assets during this documentation task.**

### 11.2 Aspect Ratio, Sizing, and Optimization

| Asset Category | Natural Dimensions | Aspect Handling & Sizing | Format Strategy | Loading |
|---|---|---|---|---|
| TraceLens GUI (`gui_*.png`) | `1345x820` – `1539x915` | Preserve natural aspect ratio (`object-contain`); never crop UI tabs | Serve `AVIF` / `WebP` (`1200w`, `800w`) + PNG fallback | `eager` for primary homepage preview; `lazy` in gallery |
| TraceLens / Nexis / Aesora CLI | `1033x346` – `1919x1031` | Preserve full width (`width: 100%; height: auto`); wide/short captures (`1895x262`) must not be stretched | Crisp `WebP` / `PNG` (high-sharpness for terminal text) | `loading="lazy"` |
| EAD Web UI (`3840px` wide) | `3840x2234` – `3840x3056` | Downscale to `1600px` and `800px` widths; preserve natural aspect ratio | `AVIF` / `WebP` + PNG fallback | `loading="lazy"` |
| Project Logos (`Metadata.png`, `Nexis.png`, `Aesora.png`) | `256x251`, `1250x1343`, `512x512` | Display at `36x36px`–`48x48px` (cards) and `48x48px`–`56x56px` (case study headers); resize `Nexis.png` to `256x275` | `WebP` + PNG fallback | `eager` / `auto` |

- **Reserved Dimensions:** Every `<img>` must include explicit `width` and `height` HTML attributes matching its aspect ratio to support the design objective of zero avoidable layout shifts (Target CLS: `≤ 0.1`; actual performance must be measured during implementation and production verification).
- **Full-Size Viewing:** For dense GUI/CLI screenshots in case studies, provide a clean `View full size` action (accessible `<dialog>` lightbox with `Escape` close or direct link to the sanitized high-res image) so terminal text remains readable on smaller screens.
- **Alt Text & Captions:** Every screenshot `<figure>` requires descriptive `alt` text explaining the visible technical state (e.g., `"TraceLens Risk Analyzer tab showing a 53 percent medium privacy risk score, forensic timeline, and triggered risk rules"`) and a concise `<figcaption>` in `#8B98A9`.

---

## 12. Technical Skills, Experience, Education, and Credentials

### 12.1 Technical Skills (`CONTENT.md` `Section 8`)

- Categorized strictly into: `Programming Languages`, `Cybersecurity & Forensics`, `Libraries & Frameworks`, `Tools & Packaging`, `Testing & QA`.
- Render as clean text lists using `Geist Sans` / `IBM Plex Mono` labels—**no** percentage bars, star ratings, expert badges, or icon grids.
- **Excluded until verified:** `Astro` and `TypeScript` remain omitted from personal skills until supported by actual portfolio implementation evidence.

### 12.2 Professional Experience & Education (`CONTENT.md` `Sections 9–10`)

- **Experience:** List `ServiceNow Virtual Intern` (`May 2026`) with explicit type badge `Virtual Internship / Training Program` (`ServiceNow via ServiceNow University / AICTE / SmartBridge`) so it is never mistaken for conventional employment.
- **Education:** List `Vellore Institute of Technology, Bhopal (Madhya Pradesh)` — `B.Tech in Computer Science Engineering`, specialization `Cybersecurity and Digital Forensics`, `Sep 2024 – 2028`.
- Use simple `4:8` editorial rows with `1px solid #1F2A37` dividers; avoid decorative vertical timeline graphics.

### 12.3 Certifications & Credentials (`CONTENT.md` `Section 11`)

- Display all **6 approved credential entries** supported by inspected source documents (`CONTENT.md` `Section 11`), showing: Official Title, Issuer, Issue Date / Session, Credential Type badge, and `Verify` link for the **5 supplied verification URLs** previously checked for HTTP `200` reachability.
- **Verification Scope Distinction:** Document inspection and HTTP `200` reachability checks do **not** constitute independent credential authentication; do not describe links or entries as independently authenticated by third-party issuers.
- **Strict Exclusions:** No raw credential IDs, no NPTEL roll numbers, no certificate PDFs, no unapproved previews, and no Vityarthi or MATLAB credentials.
- ServiceNow appears concisely under Credentials (`Virtual Internship Program`, `ServiceNow University (with AICTE & SmartBridge)`, `May 25, 2026`) without repeating the full Experience responsibilities block.

---

## 13. Resume and Contact Specification

- **Resume Delivery (`CONTENT.md` `Section 12`):**
  - Provide two explicit, accessible actions for `/Tanmay_Bhatnagar_Resume.pdf`: `View Resume (PDF)` (opens in browser) and `Download Resume (PDF)` (`download="Tanmay_Bhatnagar_Resume.pdf"`).
  - Pre-launch requirement: Replace staged resume with the sanitized owner-supplied PDF (personal phone number removed) and display the verified last-updated date.
- **Contact Channels (`CONTENT.md` `Section 13`):**
  - Professional Email: `tanmaybhatnagar760@gmail.com` (`mailto:tanmaybhatnagar760@gmail.com`).
  - GitHub: `https://github.com/Tanmay-Bhatnagar22` (`target="_blank" rel="noopener noreferrer"`).
  - LinkedIn: `https://www.linkedin.com/in/tanmay-bhatnagar-vit` (`target="_blank" rel="noopener noreferrer"`).
- **Exclusions:** No contact form, no personal phone number, no residential address.

---

## 14. Component Design System

| Component | Default State | Hover State | Active State | Focus-Visible State | Disabled / Expanded State |
|---|---|---|---|---|---|
| **Primary Button** | `#7AA2F7` bg, `#0B0F14` text (`7.63:1`), `6px` radius, `min-height: 44px` | Slight opacity/brightness shift (`#7AA2F7` at 90% or subtle border `#E6EDF3`) | `scale(0.99)` | `2px solid #7AA2F7` ring, `2px` offset | Disabled: `opacity: 0.5`, `cursor: not-allowed` |
| **Secondary Button** | `#0B0F14` bg, `#E6EDF3` text, `1px solid #8B98A9` (`6.55:1`), `6px` radius, `min-height: 44px` | `#121821` bg, `1px solid #7AA2F7` | `scale(0.99)` | `2px solid #7AA2F7` ring, `2px` offset | Expanded (e.g., terminal toggle): `aria-expanded="true"`, updated label |
| **Text Link** | `#7AA2F7` text, `1px` underline (`text-underline-offset: 3px`) | `#E6EDF3` text, `#7AA2F7` underline | `#7AA2F7` | `2px solid #7AA2F7` outline, `2px` offset | External links append small NE-arrow icon (`aria-hidden="true"`) + `(opens in new tab)` sr-text |
| **Nav Item** | `#8B98A9` text (`15px`, `500`), `min-height: 44px` flex target | `#E6EDF3` text | `#7AA2F7` underline (`2px`) for current route | `2px solid #7AA2F7` outline | Mobile drawer item: full-width `48px` row |
| **Project Showcase / Card** | `#121821` bg, `1px solid #1F2A37` decorative frame, `8px` radius | Border transitions to `#8B98A9` (`150ms`) | — | Focus applies to discrete links inside (`2px solid #7AA2F7`) | — |
| **Technology Label** | `#0B0F14` bg, `#8B98A9` text, `1px solid #1F2A37`, `IBM Plex Mono` `12px`, `4px` radius | Non-interactive (static) | — | — | — |
| **Security / Status Badge** | `#121821` bg, `#F7768E` text & `1px solid #F7768E` (security/mock notice) or `#8B98A9` (version) | Non-interactive | — | — | — |
| **Credential / Experience Row** | Transparent bg, `1px solid #1F2A37` bottom divider | Subtle `#121821` tint on credential row with link | — | Focus on `Verify` link | — |
| **Screenshot Figure** | `#121821` bg, `1px solid #1F2A37` border, `8px` radius, `figcaption` in `#8B98A9` | Zoom button border `#7AA2F7` | — | `2px solid #7AA2F7` on `View full size` button | Lightbox `<dialog>` open: `Escape` closes, backdrop `#0B0F14` at 90% |
| **Code Block** | `#121821` bg, `1px solid #1F2A37`, `IBM Plex Mono` `13px–14px`, `overflow-x: auto` | — | — | Focusable `Copy` button if present (`2px solid #7AA2F7`) | — |
| **Terminal Interface** | `#111722` bg, `#0B0F14` header/input bg, `1px solid #1E293B` decorative frame, `1px solid #64748B` interactive borders, `8px` radius; `#38BDF8` prompt, `#E2E8F0` output, `#94A3B8` placeholder (approved terminal palette exception) | Input border/caret active on focus | Command submitted on `Enter` | `2px solid #38BDF8` on controls | Mobile compact: `26rem` (`416px`); Mobile expanded: `34rem` (`544px`); Desktop (`sm:`+): `30rem` (`480px`) |
| **Custom 404 Page** | Centered `68ch` editorial block on `#0B0F14` with `404` (`IBM Plex Mono`, `#F7768E`), clear message, and links to `/` & `/#projects` | Link hover `#E6EDF3` | — | `2px solid #7AA2F7` | — |

---

## 15. Icons, Visual Effects, and Motion System

### 15.1 Icons (`PRD.md` `DES-006`)

- **Icon Set:** Minimal inline SVG icons (e.g., `lucide-static` or hand-authored `16px–20px` SVGs with `strokeWidth="1.75"`, `aria-hidden="true"`).
- **Permitted Icons Only:** GitHub, LinkedIn, Email, Download, External Link, Menu/Close, Chevron/Expand, Terminal prompt icon.
- **Zero Emojis:** Strictly prohibited across all UI and content.

### 15.2 Motion and Transitions

- **Durations:** `150ms` for color/border hover transitions; `200ms` for mobile navigation drawer or terminal expand/collapse.
- **Easing:** `cubic-bezier(0.2, 0, 0, 1)` (crisp deceleration, no bounce/spring).
- **Properties:** Prefer `opacity` and `transform` (plus `border-color` / `color`). Never delay initial content visibility for entrance animations.
- **Terminal Intro:** Optional typing reveal `< 1.8s`, once per session/load.
- **Reduced Motion (`@media (prefers-reduced-motion: reduce)`):** Disable all CSS transitions (`0.01ms`), bypass terminal typing reveal, and disable smooth-scroll animations (`scroll-behavior: auto`).

---

## 16. Accessibility Requirements (WCAG 2.2 AA)

- **Specification vs. Implementation Testing:** Color contrast ratios (`Section 3.4`) and focus/markup rules below are **design specification checks**. Actual WCAG 2.2 AA conformance must be verified during implementation and release via automated checks plus manual keyboard, screen-reader, reduced-motion, and viewport reflow testing.
- **Contrast:** Specification-checked >= 4.5:1 for all text and >= 3.0:1 for all interactive boundaries and focus rings (see `Section 3.4`).
- **Focus Indicators:** Global `:focus-visible` rule (`outline: 2px solid #7AA2F7; outline-offset: 2px;`). Never suppress outlines without an equally visible replacement.
- **Semantic Landmarks & Headings:** `<header>`, `<nav>`, `<main id="main-content">`, `<section>`, `<article>`, `<footer>`; single `<h1>` per page; sequential `<h2>`–`<h4>` without skipped levels; Resume (`#resume`) and Contact (`#contact`) remain distinct `<section>` elements.
- **Touch Targets:** Adopt `44 × 44px` as the project touch-target design standard for interactive controls (nav links, menu button, terminal expand toggle, resume/contact buttons, suggestion chips). This is intentionally stronger than the WCAG 2.2 AA minimum target size (`24 × 24px` under SC 2.5.8 Target Size (Minimum), which permits specific exceptions such as inline text links in prose).
- **Zoom, Reflow, and Overflow Prevention:** Full legibility at `200%` browser zoom and across narrow mobile verification widths (`320px`, `360px`, and `390px`) with zero horizontal page overflow (`scrollWidth <= clientWidth`). Terminal output, screenshots, navigation, and long technical identifiers (URLs, project slugs, CLI tokens) must wrap (`overflow-wrap: anywhere`) or scroll locally within their containers rather than widening the page.
- **Color Independence:** Never use color alone to convey meaning—pair `#F7768E` security notices with explicit text labels (`[error]`, `Research Prototype — Mock Inference`, `Not Independently Audited`).
- **External Links:** Identified visually with an external-link icon and programmatically with screen-reader context where opening a new tab (`rel="noopener noreferrer"`).

---

## 17. Responsive Wireframes

### 17.1 Desktop Homepage (`>= 1024px`)

```text
+--------------------------------------------------------------------------+
| Tanmay Bhatnagar          About  Projects  Skills  Experience   [Resume] |
+--------------------------------------------------------------------------+
|                                                                          |
|  B.Tech CSE · Cybersecurity & Digital Forensics   +--------------------+ |
|  I build tools for security, privacy and          | tanmay@portfolio   | |
|  digital investigations.                          |--------------------| |
|                                                   | $ whoami           | |
|  Computer Science and Engineering undergraduate   | tanmay — secure... | |
|  specializing in Cybersecurity & Digital          | $ ls projects/     | |
|  Forensics.                                       | tracelens/ ...     | |
|                                                   | Type 'help'...     | |
|  [Explore Projects]  [View Resume]                | $ _                | |
|  GitHub · LinkedIn                                +--------------------+ |
+--------------------------------------------------------------------------+
| About (4:8 Split — Approved Editorial Bio)                               |
+--------------------------------------------------------------------------+
| Selected Projects                                                        |
| +----------------------------------------------------------------------+ |
| | [Logo] TraceLens (v2.0.0)        |                                   | |
| | Summary + Tech Labels            |   [gui_risk_analyzer_tab.png]     | |
| | [Read Case Study] [GitHub] [Rel] |                                   | |
| +----------------------------------------------------------------------+ |
| +---------------------+ +---------------------+ +----------------------+ |
| | [Logo] Nexis        | | [Logo] Aesora       | | Explainable Autism   | |
| | v1.0.0 · Java CLI   | | v1.0.0 · C++17      | | Research Prototype   | |
| | Summary + Tech      | | Summary + Tech      | | [Mock Inference]     | |
| | [Case Study][GitHub]| | [Case Study][GitHub]| | [Case Study][Demo]   | |
| +---------------------+ +---------------------+ +----------------------+ |
+--------------------------------------------------------------------------+
| Technical Skills (Categorized 3-Col Grid)                                |
| Experience (4:8 Row — ServiceNow Virtual Intern, non-employment)         |
| Education (4:8 Row — VIT Bhopal, B.Tech CSE Cybersecurity & Forensics)   |
| Certifications & Credentials (6 Approved Entries + 5 Supplied URLs)      |
| +----------------------------------+ +---------------------------------+ |
| | Resume (<section id="resume">)   | | Contact (<section id="contact">)| |
| | [View Resume] [Download PDF]     | | Email · GitHub · LinkedIn       | |
| +----------------------------------+ +---------------------------------+ |
+--------------------------------------------------------------------------+
| Footer: Tanmay Bhatnagar · Projects · Resume · GitHub · LinkedIn         |
+--------------------------------------------------------------------------+
```

### 17.2 Tablet Homepage (`768px – 1023px`)

```text
+--------------------------------------------------+
| Tanmay Bhatnagar      About  Projects  [Resume]  |
+--------------------------------------------------+
| B.Tech CSE · Cybersecurity & Digital Forensics   |
| I build tools for security, privacy and          |
| digital investigations.                          |
| [Explore Projects]  [View Resume]                |
|                                                  |
| +----------------------------------------------+ |
| | tanmay@portfolio — zsh                     | |
| | $ whoami / $ ls projects/ / $ _              | |
| +----------------------------------------------+ |
+--------------------------------------------------+
| About                                            |
+--------------------------------------------------+
| Selected Projects                                |
| +----------------------------------------------+ |
| | [Logo] TraceLens + Summary + Actions         | |
| | [gui_risk_analyzer_tab.png]                  | |
| +----------------------------------------------+ |
| +----------------------+ +---------------------+ |
| | Nexis                | | Aesora              | |
| +----------------------+ +---------------------+ |
| +----------------------------------------------+ |
| | Explainable Autism Detection (Mock Prototype)| |
| +----------------------------------------------+ |
+--------------------------------------------------+
| Skills (2-Col) -> Experience -> Education ->     |
| Certifications -> Resume -> Contact -> Footer    |
+--------------------------------------------------+
```

### 17.3 Mobile Homepage (`320px`, `360px – 390px`)

```text
+----------------------------------+
| Tanmay Bhatnagar          [Menu] |
+----------------------------------+
| B.Tech CSE · Cybersecurity       |
| I build tools for security,      |
| privacy and digital              |
| investigations.                  |
| [Explore Projects]               |
| [View Resume]                    |
|                                  |
| +------------------------------+ |
| | Terminal (Compact)  [Expand] | |
| | $ whoami                     | |
| | tanmay — secure software...  | |
| | $ ls projects/               | |
| | tracelens/ aesora/ ...       | |
| | $ _                          | |
| +------------------------------+ |
+----------------------------------+
| About                            |
| Selected Projects                |
| [TraceLens Showcase + Image]     |
| [Nexis]                          |
| [Aesora]                         |
| [Explainable Autism Detection]   |
| Skills -> Experience ->          |
| Education -> Certifications ->   |
| Resume -> Contact -> Footer      |
+----------------------------------+
```

### 17.4 Desktop & Mobile Project Case Study (`/projects/<slug>`)

```text
DESKTOP (>= 1024px)                         MOBILE (< 768px)
+----------------------------------------+  +------------------------+
| <- Back to Selected Projects           |  | <- Back to Projects    |
| [Logo] Project Title · Status · Links  |  | [Logo] Project Title   |
+----------------------------------------+  | Status · Repo · Rel    |
| Overview & Purpose    | Metadata Panel |  +------------------------+
| Technical Arch        | - Stack        |  | [Metadata Summary]     |
| Core Functionality    | - License      |  | Overview & Purpose     |
| Screenshots Gallery   | - Role         |  | Technical Architecture |
| Security & Privacy    | - Quick Jump   |  | Core Functionality     |
| Testing (Historical)  |                |  | Screenshots (1-col)    |
| Known Limitations     |                |  | Security & Privacy     |
| Bottom Nav (Next/All) |                |  | Testing & Limitations  |
+----------------------------------------+  +------------------------+
```

### 17.5 Terminal States (Collapsed vs. Expanded)

```text
MOBILE COLLAPSED (Default)                 EXPANDED / DESKTOP ACTIVE
+----------------------------------+       +----------------------------------+
| tanmay@portfolio        [Expand] |       | tanmay@portfolio      [Collapse] |
|----------------------------------|       |----------------------------------|
| $ whoami                         |       | $ whoami                         |
| tanmay — secure software dev...  |       | tanmay — secure software dev...  |
| $ ls projects/                   |       | $ ls projects/                   |
| tracelens/  aesora/  nexis/      |       | tracelens/  aesora/  nexis/      |
| explainable-autism-detection/    |       | explainable-autism-detection/    |
|----------------------------------|       | $ cat projects/tracelens         |
| $ _ (tap to type)                |       | TraceLens (v2.0.0) — Local...    |
+----------------------------------+       | ...                              |
                                           | Suggestions: [help] [skills]     |
                                           | $ _                              |
                                           | Tab/Right: complete · Esc: exit  |
                                           +----------------------------------+
```

---

## 18. Design Performance Requirements (`PRD.md` `NFR-001` – `NFR-004`, `AC-001`)

- **Static-First Rendering:** All homepage sections, 4 case study pages, and the 404 page render as pure Astro static HTML/CSS with zero required JavaScript.
- **Selective Hydration:** Only the interactive terminal React island ships client-side JS (hydrated with `client:idle` or `client:visible` on mobile so above-the-fold static hero text paints immediately).
- **Image Optimization & Layout Stability:** Convert staged PNGs to responsive `AVIF`/`WebP` with explicit `width`/`height` attributes and `loading="lazy"` below the fold. **Design objective:** zero avoidable layout shifts (**Target CLS:** `≤ 0.1`). Actual CLS and Core Web Vitals must be measured during implementation and production verification.
- **Self-Hosted Fonts:** Bundle subsetted `WOFF2` files for `Geist Sans` and `IBM Plex Mono` (`font-display: swap`) with zero external CDN requests.
- **Zero Decorative Dependencies:** Do not install animation libraries (e.g., Framer Motion, GSAP), icon packs with unused glyphs, or particle/canvas libraries.
- **Target Benchmarks:** Lighthouse targets (`Performance >= 90`, `Accessibility >= 95`, `Best Practices >= 95`, `SEO >= 95`) and `CLS <= 0.1` are design/release targets to be verified on the built production bundle, not pre-measured results.

---

## 19. Design Acceptance Checklist

The shipped Midnight Terminal layout uses Technical Editorial typography, an asymmetric desktop hero, stacked narrow layouts and a shared resume/contact row on large screens. The terminal begins with `whoami` and `ls projects/`. Expand and Compact change mobile height without requesting keyboard focus. Tab or Right Arrow completes suggestions, Escape dismisses them and Up/Down recalls commands. Normal Tab and Shift+Tab navigation remain available.

Phase 8 exercised seven Chromium viewport profiles. The owner confirmed 10/10 live checks covering keyboard navigation, focus visibility, skip links, reverse tabbing, 200% zoom, 320px reflow, reduced motion, mobile navigation, screen-reader use and terminal announcements. These samples do not certify WCAG 2.2 AA. See [production evidence](README.md) for the scores and limitations.

| ID | Criterion | Verification Method | PRD Mapping | Status |
|---|---|---|---|---|
| `DAC-01` | Only the 8 approved `Midnight Terminal` hex tokens are used; `#1F2A37` is never used as sole interactive border; solid `#7AA2F7` buttons use `#0B0F14` text | Specification contrast audit & CSS token check | `DES-001`, `A11Y-005` | Implemented · see evidence above |
| `DAC-02` | `Geist Sans` and `IBM Plex Mono` are self-hosted in `WOFF2` with verified OFL-1.1 licenses and `font-display: swap` | Build output & license check | `DES-002`, `DES-003`, `NFR-002` | Implemented · see evidence above |
| `DAC-03` | Implemented navigation and section order follow the authoritative `PRD.md` Section 8.1 sequence (including `About` before `Selected Projects` and distinct `Resume` / `Contact` sections); TraceLens has primary visual prominence without repeated "flagship" labels | Specification & DOM/visual audit | `FR-001`, `FR-002`, `FR-003` | Implemented · see evidence above |
| `DAC-04` | Explainable Autism Detection is framed as a mock-inference research prototype; Aesora claims no independent audit; Credentials distinguish 6 approved entries, 5 supplied HTTP-reachable URLs, and lack of independent authentication | Copy & badge audit | `FR-006`, `CONT-001`, `CONT-005` | Implemented · see evidence above |
| `DAC-05` | No emojis, gradients, neon glows, particles, bento grids, skill percentages, raw credential IDs, or Vityarthi/MATLAB items appear | Automated grep & visual review | `DES-005`, `CONT-004`, `CONT-006` | Implemented · see evidence above |
| `DAC-06` | Terminal supports all 19 commands, Up/Down history, Tab + alternative completion without repeatedly trapping Tab, `Shift+Tab`/`Escape` exit, no auto-focus, and `prefers-reduced-motion` | Manual keyboard & reduced-motion test | `TERM-001` – `TERM-014`, `AC-003` | Implemented · see evidence above |
| `DAC-07` | Zero horizontal page overflow (`scrollWidth <= clientWidth`) at `320px`, `360px`, `390px`, `768px`, and `1280px+`; `44 × 44px` touch-target design standard applied; mobile terminal expands/collapses cleanly | Responsive viewport testing | `NFR-005`, `AC-005`, `TERM-009` | Implemented · see evidence above |
| `DAC-08` | Conventional navigation, resume links, and all static content work with terminal JS disabled | JS-disabled browser check | `NFR-004`, `TERM-007`, `AC-002` | Implemented · see evidence above |
| `DAC-09` | Selected screenshots are sanitized in implementation copies (no local paths) with crisp terminal text, `width`/`height`, and `alt` text | Asset inspection & DOM audit | `SEC-008`, `A11Y-004`, `AC-009` | Implemented · see evidence above |
| `DAC-10` | Target Lighthouse benchmarks (`Performance >= 90`, `Accessibility >= 95`, `Best Practices >= 95`, `SEO >= 95`), `Target CLS <= 0.1`, and manual WCAG 2.2 AA audit pass | Lighthouse + manual keyboard/SR audit | `A11Y-001` – `A11Y-007`, `AC-001` | Accepted under EXC-SEO-001 and EXC-CLS-001 · SEO 92/92, production CLS unmeasured |
