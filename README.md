# Tanmay Bhatnagar — Developer Portfolio

[Visit the live portfolio](https://tanmaybhatnagar.pages.dev/)

Tanmay Bhatnagar’s portfolio presents four engineering case studies through conventional navigation and an optional simulated terminal. Both interfaces draw from the same typed content. The **Midnight Terminal** visual system pairs a Technical Editorial layout with Geist Sans and IBM Plex Mono.

Version 1.0.0 shipped on December 11, 2026 and is in maintenance. On December 12, the owner formally accepted [all 60 mandatory tasks across 10 phases](TASKS.md) (100%) with four documented exceptions.

## Features

- Responsive static-first homepage and dedicated routes (`/about`, `/projects`, `/skills`, `/experience`, `/credentials`, `/contact`) using the `Midnight Terminal` visual identity and `Technical Editorial` layout.
- Client-side macOS-inspired interactive terminal (`client:idle`) supporting 19 owner-approved allowlisted commands (15 mandatory capabilities plus `about`, `cd`, `pwd`, `projects`), validated `sessionStorage` history (`50`-command FIFO), `200`-block output cap, dedicated `aria-live` status region, hidden `.terminal-scrollback` scrollbar, and non-trapping keyboard navigation.
- Conventional navigation that operates independently of JavaScript and the interactive terminal.
- Four individual project case study pages (`/projects/tracelens`, `/projects/nexis`, `/projects/aesora`, `/projects/explainable-autism-detection`) with interactive component-topology architecture explorers, evidence-backed engineering decision records, responsive `On This Page` quick navigation, a TraceLens-exclusive synthetic Metadata Privacy Lab simulation, 17 approved screenshots, clickable zoomable `<dialog>` inspection, and disclosed limitations.
- Audited technical skills, experience (with internship certificate link), and education sections.
- Certifications and credentials (6 retained public entries) with sanitized certificate previews (clickable image & `View Certificate` native `<dialog>`) and public verification links (`Verify`) for 5 issuer-verifiable credentials.
- Static resume viewing and downloading (`/Tanmay_Bhatnagar_Resume.pdf`).
- Direct professional contact links (`Get in touch`: email with `Copy Email`, GitHub, and LinkedIn; no contact form).


## Selected Projects

The initial release features four approved projects:

- **TraceLens** ([GitHub](https://github.com/Tanmay-Bhatnagar22/TraceLens)) — Local, deterministic Python toolkit (Tkinter desktop GUI and `argparse`/Rich CLI) for extracting, analyzing, editing, sanitizing, and reporting file metadata with a configurable YAML privacy risk engine and forensic-support heuristics.
- **Nexis** ([GitHub](https://github.com/Tanmay-Bhatnagar22/Nexis)) — Lightweight, self-contained Java CLI tool for SHA-256 baseline generation, file integrity verification, real-time top-level directory monitoring, and security event reporting.
- **Aesora** ([GitHub](https://github.com/Tanmay-Bhatnagar22/Aesora)) — Interactive C++17 CLI file encryption and decryption utility backed by OpenSSL `libcrypto` (`EVP`), using PBKDF2-HMAC-SHA256 and AES-256-GCM authenticated encryption.
- **Explainable Autism Detection** ([GitHub](https://github.com/Tanmay-Bhatnagar22/Explainable-Autism-Detection)) — Academic research web application prototype (React and FastAPI) demonstrating an explainable multimodal workflow using simulated inference outputs (not clinically validated).

## Approved Technology Stack

Application and deployment dependencies have separate npm lockfiles.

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
| [TASKS.md](TASKS.md) | Release evidence and remaining checks |

## Security and accessibility

The build generates a restrictive Content Security Policy with script and style hashes. The terminal displays plain text, validates stored history and limits navigation to approved destinations. CI checks public output for private records and metadata. Original certificates and source documents stay outside the build.

Skip links, visible focus, reduced motion, keyboard completion and live announcements support keyboard and screen-reader use. The owner confirmed 10/10 production accessibility checks, including 200% zoom and reflow at 320px. These checks do not certify full WCAG 2.2 AA conformance.

## Production evidence

CI run `48831226353` (attempt 1, revision `c2a809f`) passed the build, artifact privacy and provenance checks. Vitest passed 114 unit and 9 integration tests. Playwright passed 195 and skipped 106. In total, 318 passed and none failed. The recorded audit found no high or critical issues. Four accepted moderate findings involve the css-what dependency chain.

| Lighthouse | Desktop | Mobile |
|---|---:|---:|
| Performance | 100 | 99 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 92 | 92 |

SEO fell below 95. The owner accepted the result under EXC-SEO-001 after manual robots.txt and sitemap checks. The reports used a tracking query. Clean-URL results and individual metrics including production CLS are unavailable. The owner accepted the missing CLS evidence under EXC-CLS-001. CLS ≤ 0.1 was never verified on production.

Missing URLs returned the custom HTTP 404 page. The owner accepted HTTP 200 on direct `/404` with `noindex, nofollow` (EXC-404-001). No preview was deployed, so live preview checks were inapplicable (EXC-PREVIEW-001). Build safeguards remain active. Browser and mobile-data checks succeeded despite intermittent Windows curl TLS resets of unknown cause. See [production acceptance](PRD.md) for limits.

## Local development

Use Node.js 24.22.3 and npm 11.19.1. From the repository root run `npm ci`, then `npm run dev`. For local verification, stop the development server and run the following commands.

```sh
npm run check
npm run test:unit
npm run build
npm run test:integration
npx playwright install chromium
npm run test:e2e
```

Use `npm run preview` to inspect the build. Local builds default to preview mode with indexing disabled.

## Production and rollback

GitHub Actions verifies the trusted main revision and stores the static build separately from verification metadata. The owner dispatches deployment manually. After checking provenance, SHA-256 digests and current main HEAD, isolated Wrangler tooling uploads the same files to Cloudflare Pages without rebuilding.

For an owner-authorized rollback, select a known-good production deployment in Cloudflare Pages, verify its identity against the release record and roll back to it. Recheck HTTPS, routes, headers, indexing directives and asset privacy. Record the restored deployment and reason.

## License

The [MIT License](LICENSE) covers original code and technical documentation. Personal content, resumes, credentials, screenshots, branding and third-party material are excluded, including when embedded in code. Read [NOTICE.md](NOTICE.md) before reuse.
