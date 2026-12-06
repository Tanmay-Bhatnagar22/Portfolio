# Tanmay Bhatnagar — Developer Portfolio

This repository contains the development of a professional developer portfolio for **Tanmay Bhatnagar**, a B.Tech Computer Science and Engineering undergraduate specializing in Cybersecurity and Digital Forensics. The site is designed to present verified engineering projects, technical case studies, skills, experience, education, and credentials.

## Development Status

- **Current Stage:** Active implementation (`v1.0.0` — Phases 1–4 implemented, Batch 4.4 revision in verification).
- **Specifications:** Product, content, design, architecture, security, agent operating rules, and roadmap specifications are maintained in the repository.
- **Implementation:** Hybrid multi-page static Astro site (`/`, `/about`, `/projects`, `/skills`, `/experience`, `/credentials`, `/contact`, `/404`) with a hydrated macOS-inspired React interactive terminal (`InteractiveTerminal.tsx`, `client:idle`). Phase 5 (`/projects/<slug>` individual case study pages) is next.
- **Deployment:** Production deployment has not occurred.
- **Target Initial Launch:** December 6, 2026, subject to mandatory verification and release gates.

## Implemented & Planned Features

- Responsive static-first homepage and dedicated routes (`/about`, `/projects`, `/skills`, `/experience`, `/credentials`, `/contact`) using the `Midnight Terminal` visual identity and `Technical Editorial` layout.
- Client-side macOS-inspired interactive terminal (`client:idle`) supporting 15 mandatory allowlisted commands plus safe shell-style navigation (`about`, `ls`, `cd`, `pwd`, `projects`).
- Conventional navigation that operates independently of JavaScript and the interactive terminal.
- Four individual project case study pages (`/projects/<slug>`, planned in Phase 5).
- Audited technical skills, experience (with internship certificate link), and education sections.
- Certifications and credentials with sanitized certificate previews (`View Certificate`) and public verification links (`Verify`) where available.
- Static resume viewing and downloading (`/Tanmay_Bhatnagar_Resume.pdf`).
- Direct professional contact links (email, GitHub, and LinkedIn).
- Accessibility (`WCAG 2.2 AA`), security, and privacy-focused implementation.

## Selected Projects

The initial release features four approved projects:

- **TraceLens** ([GitHub](https://github.com/Tanmay-Bhatnagar22/TraceLens)) — Local, deterministic Python toolkit (Tkinter desktop GUI and `argparse`/Rich CLI) for extracting, analyzing, editing, sanitizing, and reporting file metadata with a configurable YAML privacy risk engine and forensic-support heuristics.
- **Nexis** ([GitHub](https://github.com/Tanmay-Bhatnagar22/Nexis)) — Lightweight, self-contained Java CLI tool for SHA-256 baseline generation, file integrity verification, real-time top-level directory monitoring, and security event reporting.
- **Aesora** ([GitHub](https://github.com/Tanmay-Bhatnagar22/Aesora)) — Interactive C++17 CLI file encryption and decryption utility backed by OpenSSL `libcrypto` (`EVP`), using PBKDF2-HMAC-SHA256 and AES-256-GCM authenticated encryption.
- **Explainable Autism Detection** ([GitHub](https://github.com/Tanmay-Bhatnagar22/Explainable-Autism-Detection)) — Academic research web application prototype (React and FastAPI) demonstrating an explainable multimodal workflow in strict synthetic/mock-only mode (`MODEL_MODE=mock`; not clinically validated).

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

The following controls are implemented or planned for `v1.0.0` (with production CSP headers, full WCAG 2.2 AA audit, and deployment verification pending Phases 7–10):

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
