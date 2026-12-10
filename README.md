# Tanmay Bhatnagar — Developer Portfolio

This repository contains the development of a professional developer portfolio for **Tanmay Bhatnagar**, a B.Tech Computer Science and Engineering undergraduate specializing in Cybersecurity and Digital Forensics. The site is designed to present verified engineering projects, technical case studies, skills, experience, education, and credentials.

## Development Status

- **Current Stage:** Phases 1–8 completed locally (`52/60` mandatory tasks, `86.67%`, `8/10` phases complete, `8` remaining; `12` static HTML pages / `129` files / `9,029,225` bytes built in fail-safe preview `noindex` mode; `238` executed automated tests, all passing: `34` unit across `8` files, `9` integration across `3` files, `195` E2E across `10` spec files and `7` Chromium viewport profiles with `106` intentional skips out of `301` discovered, `0` failures; `85` files type-checked with `0` errors; `49/49` owner-confirmed manual accessibility checks; owner-reported corrected-artifact Lighthouse scores `100` A11y / `100` Best Practices / `93–100` Perf / `0` CLS with preview `noindex` SEO; `npm audit --audit-level=high` exited `0` with `0` critical/high and `4` moderate build-time `css-what` entries; EAD live demo workflow verified on Render in `mock` mode after initial cold-start `503`).
- **Specifications:** Product, content, design, architecture, security, agent operating rules, and roadmap specifications are maintained in the repository.
- **Implementation:** Static-first Astro site (`/`, `/about`, `/projects`, `/skills`, `/experience`, `/credentials`, `/contact`, `/projects/tracelens`, `/projects/nexis`, `/projects/aesora`, `/projects/explainable-autism-detection`, `/404`) with a completed, frozen macOS-inspired React interactive terminal (`InteractiveTerminal.tsx`, `client:idle`), Midnight Terminal `favicon.ico`, responsive TraceLens logo candidates (`40w/80w`, `48w/96w`), build-generated restrictive CSP/headers (`dist/_headers`), `@astrojs/sitemap@3.7.7`, and environment-aware SEO/preview `noindex` (`src/lib/seo/config.ts`). Phase 9 (CI/CD and Deployment) is next.
- **Deployment:** Production deployment has not occurred; final production hostname, CI/CD workflows, live Cloudflare edge header checks, and production-mode SEO verification remain pending Phases 9–10 (`P9-T01`–`P10-T04`).
- **Release Target Context:** December 6, 2026 was the initial historical planning target (`TASKS.md` Section 7); actual release remains gated on Phases 9–10 verification and explicit owner authorization.

## Implemented & Planned Features

- Responsive static-first homepage and dedicated routes (`/about`, `/projects`, `/skills`, `/experience`, `/credentials`, `/contact`) using the `Midnight Terminal` visual identity and `Technical Editorial` layout.
- Client-side macOS-inspired interactive terminal (`client:idle`) supporting 19 owner-approved allowlisted commands (15 mandatory capabilities plus `about`, `cd`, `pwd`, `projects`), validated `sessionStorage` history (`50`-command FIFO), `200`-block output cap, dedicated `aria-live` status region, hidden `.terminal-scrollback` scrollbar, and non-trapping keyboard navigation.
- Conventional navigation that operates independently of JavaScript and the interactive terminal.
- Four individual project case study pages (`/projects/tracelens`, `/projects/nexis`, `/projects/aesora`, `/projects/explainable-autism-detection`) with interactive component-topology architecture explorers, evidence-backed engineering decision records, responsive `On This Page` quick navigation, a TraceLens-exclusive synthetic Metadata Privacy Lab simulation, 17 approved screenshots, clickable zoomable `<dialog>` inspection, and disclosed limitations.
- Audited technical skills, experience (with internship certificate link), and education sections.
- Certifications and credentials (6 retained public entries) with sanitized certificate previews (clickable image & `View Certificate` native `<dialog>`) and public verification links (`Verify`) for 5 issuer-verifiable credentials.
- Static resume viewing and downloading (`/Tanmay_Bhatnagar_Resume.pdf`).
- Direct professional contact links (`Get in touch`: email with `Copy Email`, GitHub, and LinkedIn; no contact form).
- **Security and Privacy Hardening (Phase 7):** Build-generated restrictive CSP (`base-uri 'none'`, `frame-ancestors 'none'`, `connect-src 'none'`, deterministic SHA-256 script/style hashes) and HTTP security headers in `dist/_headers`, hardened URL validation (`src/lib/links.ts`), fail-safe default/preview `noindex, nofollow` (`X-Robots-Tag` and HTML meta), `@astrojs/sitemap@3.7.7` integration, and privacy-verified public assets (`Tanmay_Bhatnagar_Resume.pdf`, 26 source PNGs, 87 optimized derivatives).

## Selected Projects

The initial release features four approved projects:

- **TraceLens** ([GitHub](https://github.com/Tanmay-Bhatnagar22/TraceLens)) — Local, deterministic Python toolkit (Tkinter desktop GUI and `argparse`/Rich CLI) for extracting, analyzing, editing, sanitizing, and reporting file metadata with a configurable YAML privacy risk engine and forensic-support heuristics.
- **Nexis** ([GitHub](https://github.com/Tanmay-Bhatnagar22/Nexis)) — Lightweight, self-contained Java CLI tool for SHA-256 baseline generation, file integrity verification, real-time top-level directory monitoring, and security event reporting.
- **Aesora** ([GitHub](https://github.com/Tanmay-Bhatnagar22/Aesora)) — Interactive C++17 CLI file encryption and decryption utility backed by OpenSSL `libcrypto` (`EVP`), using PBKDF2-HMAC-SHA256 and AES-256-GCM authenticated encryption.
- **Explainable Autism Detection** ([GitHub](https://github.com/Tanmay-Bhatnagar22/Explainable-Autism-Detection)) — Academic research web application prototype (React and FastAPI) demonstrating an explainable multimodal workflow using simulated inference outputs (not clinically validated).

## Approved Technology Stack

The table below lists the approved stack installed via `npm` and locked in `package-lock.json`.

| Technology | Purpose |
|---|---|
| Astro | Static-first website architecture |
| React | Selective interactive components |
| TypeScript | Type-safe application development |
| Tailwind CSS | Responsive styling |
| Vitest | Unit and integration verification |
| Playwright | Browser and end-to-end testing |
| GitHub Actions | Automated verification and deployment |
| Cloudflare Pages | Static website hosting |
| Wrangler | Authorized verified-artifact deployment |

## Architecture Overview

- **Static-first rendering:** Pre-render all pages to static HTML and CSS at build time with Astro.
- **Centralized typed content:** Single TypeScript content source shared across conventional pages and the terminal.
- **Selective React hydration:** Isolate React to the interactive terminal island (`client:idle`).
- **Safe client-side terminal simulation:** Deterministic, allowlisted command interpreter with zero OS shell execution.
- **Local approved assets:** Self-hosted fonts and build-time optimized images.
- **No backend or database:** Zero server-side runtime, accounts, or contact-form endpoints.
- **Verified static production artifacts:** Immutable `dist/` output validated before deployment.

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed technical specifications.

## Documentation Index

| Document | Responsibility |
|---|---|
| [PRD.md](PRD.md) | Product requirements |
| [CONTENT.md](CONTENT.md) | Approved content and asset references |
| [DESIGN.md](DESIGN.md) | Visual and interaction specification |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Technical implementation architecture |
| [SECURITY.md](SECURITY.md) | Security and privacy requirements |
| [AGENTS.md](AGENTS.md) | Coding-agent operating instructions |
| [TASKS.md](TASKS.md) | Implementation roadmap and progress |

## Development Roadmap

The `v1.0.0` implementation is structured across ten sequential phases:

1. Planning and Documentation
2. Project Foundation
3. Content and Asset Preparation
4. Core Website Implementation
5. Project Case Studies
6. Interactive Terminal
7. Security, Privacy and SEO
8. Testing and Quality Assurance
9. CI/CD and Deployment
10. Production Verification and Closure

See [TASKS.md](TASKS.md) for the authoritative task breakdown and progress tracker.

## Security and Privacy

The following controls are implemented and locally verified for `v1.0.0` (with CI/CD workflows, production-mode SEO, live Cloudflare edge headers, and post-deployment verification pending Phases 9–10):

- Allowlisted client-side terminal functionality with plain-text rendering.
- Safe content rendering and validated navigation links.
- Restrictive Content Security Policy (CSP) and HTTP security headers.
- Dependency lockfile reproducibility and vulnerability auditing.
- Privacy-reviewed public assets, with original private assets excluded from the repository and public build.
- Controlled production deployment of CI-verified static artifacts.

See [SECURITY.md](SECURITY.md) for the threat model, trust boundaries, and verification requirements.

## Development Setup

```powershell
npm ci
npm run check
npm run test:unit
npm run build
npm run test:integration
npm run test:e2e
```

## Deployment

Cloudflare Pages is the approved static hosting platform, with GitHub Actions and Wrangler Direct Upload planned for controlled production deployment of verified artifacts.

## License

Repository licensing for this portfolio has not yet been finalized.
