import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getCaseStudySections } from '../../src/data/case-study-sections';
import { ENGINEERING_DECISIONS } from '../../src/data/engineering-decisions';
import { PROJECT_ARCHITECTURES } from '../../src/data/project-architecture';
import {
  CANONICAL_PROJECT_SLUGS,
  type PortfolioContentBundle,
  assertValidPortfolioContent,
  getDefaultPortfolioBundle,
  isSafeHttpsUrl,
  isSafeNavigationHref,
  toPublicProjectRecord,
  validatePortfolioContent,
} from '../../src/data/validate';

function cloneBundle(): PortfolioContentBundle {
  return structuredClone(getDefaultPortfolioBundle()) as PortfolioContentBundle;
}

describe('shared content inventory and validation', () => {
  it('passes both development and strict release validation for the approved baseline', () => {
    const devResult = validatePortfolioContent(getDefaultPortfolioBundle(), {
      mode: 'development',
    });
    expect(devResult.errors).toEqual([]);
    expect(devResult.valid).toBe(true);
    expect(devResult.isReleaseReady).toBe(true);
    expect(devResult.releaseBlockers).toEqual([]);

    const releaseResult = validatePortfolioContent(getDefaultPortfolioBundle(), {
      mode: 'release',
    });
    expect(releaseResult.errors).toEqual([]);
    expect(releaseResult.valid).toBe(true);
    expect(releaseResult.isReleaseReady).toBe(true);
  });

  it('rejects missing resume publication approval, PDF integrity failures, or unapproved screenshots in release mode', () => {
    const unapprovedResume = cloneBundle();
    const resUnapprovedResume = validatePortfolioContent(
      {
        ...unapprovedResume,
        resume: { ...unapprovedResume.resume, publicationApproved: false },
      },
      { mode: 'release' },
    );
    expect(resUnapprovedResume.valid).toBe(false);
    expect(resUnapprovedResume.errors).toEqual([
      'Sanitized resume PDF awaits explicit owner publication approval (P3-T08).',
    ]);

    const tmpEmpty = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-empty-pdf-'));
    try {
      fs.writeFileSync(path.join(tmpEmpty, 'Tanmay_Bhatnagar_Resume.pdf'), '');
      const emptyPdfResult = validatePortfolioContent(getDefaultPortfolioBundle(), {
        mode: 'release',
        publicDir: tmpEmpty,
      });
      expect(emptyPdfResult.valid).toBe(false);
      expect(emptyPdfResult.errors.some((e) => e.includes('is empty'))).toBe(true);

      fs.writeFileSync(path.join(tmpEmpty, 'Tanmay_Bhatnagar_Resume.pdf'), 'NOT A PDF');
      const invalidPdfResult = validatePortfolioContent(getDefaultPortfolioBundle(), {
        mode: 'release',
        publicDir: tmpEmpty,
      });
      expect(invalidPdfResult.valid).toBe(false);
      expect(invalidPdfResult.errors.some((e) => e.includes('valid %PDF- header'))).toBe(true);
    } finally {
      fs.rmSync(tmpEmpty, { recursive: true, force: true });
    }

    const unapproved = cloneBundle();
    const unapprovedResult = validatePortfolioContent(
      {
        ...unapproved,
        projects: unapproved.projects.map((p) => ({
          ...p,
          _verification: { ...p._verification, screenshotsApproved: false },
        })),
      },
      { mode: 'release' },
    );
    expect(unapprovedResult.valid).toBe(false);
    expect(unapprovedResult.errors.some((e) => e.includes('await owner approval (P3-T06)'))).toBe(true);

    expect(() =>
      assertValidPortfolioContent(
        { mode: 'release' },
        {
          ...unapprovedResume,
          resume: { ...unapprovedResume.resume, publicationApproved: false },
        },
      ),
    ).toThrow(/Portfolio content validation failed \(release mode\)/);
  });

  it('includes the four consolidated Cybersecurity & Forensics umbrella skills across 5 categories', () => {
    const bundle = getDefaultPortfolioBundle();
    expect(bundle.skillGroups).toHaveLength(5);
    const cyber = bundle.skillGroups.find((g) => g.category === 'Cybersecurity & Forensics');
    expect(cyber).toBeDefined();
    expect(cyber!.items).toContain('Vulnerability Assessment & Penetration Testing (VAPT)');
    expect(cyber!.items).toContain('Offensive Security');
    expect(cyber!.items).toContain('Network Security');
    expect(cyber!.items).toContain('Application & Software Security');
    expect(cyber!.items).not.toContain('Cybersecurity');

    // Curated skills check (Batch 4.4.1): routine supporting dependencies & unverified tools excluded
    const allSkillItems = bundle.skillGroups.flatMap((g) => g.items);
    for (const removed of [
      'SQLite',
      'Matplotlib',
      'ReportLab',
      'PyYAML',
      'Rich',
      'Typer',
      'Click',
      'picocli',
      'Gson',
      'Java NIO',
      'Pydantic',
      'Uvicorn',
      'React Router',
      'Recharts',
      'Vite',
      'npm',
      'Inno Setup',
      'PyExifTool',
    ]) {
      expect(allSkillItems).not.toContain(removed);
    }
    expect(allSkillItems).toContain('Tkinter');
    expect(allSkillItems).toContain('Pillow');
    expect(allSkillItems).toContain('OpenSSL');
    expect(allSkillItems).toContain('Astro & Tailwind CSS');
  });

  it('enforces exact canonical project order, count, and _verification separation', () => {
    const bundle = getDefaultPortfolioBundle();
    expect(bundle.projects.map((p) => p.slug)).toEqual(CANONICAL_PROJECT_SLUGS);
    expect(bundle.credentials).toHaveLength(6);
    expect(bundle.credentials.some((c) => /nptel/i.test(c.issuer))).toBe(false);
    expect(bundle.credentials.filter((c) => Boolean(c.verificationUrl))).toHaveLength(5);

    for (const project of bundle.projects) {
      expect(project._verification.sourceRef.length).toBeGreaterThan(0);
      const stripped = toPublicProjectRecord(project);
      expect('_verification' in stripped).toBe(false);
    }

    // All 6 retained public credentials (reduced from the historical 9-credential Batch 4.4.3 inventory in Batch 5.2) have approved certificate previews and reject unapproved/unsafe previews
    for (const cred of bundle.credentials) {
      expect(cred.certificatePreview).toBeDefined();
      expect(cred.certificatePreview!.approved).toBe(true);
      expect(cred.certificatePreview!.assetKey).toMatch(/^credentials\/[a-z0-9-]+\.png$/);
      expect(cred.certificatePreview!.width).toBeGreaterThan(0);
      expect(cred.certificatePreview!.height).toBeGreaterThan(0);
    }

    const unapprovedCert = cloneBundle();
    const unapprovedCertResult = validatePortfolioContent(
      {
        ...unapprovedCert,
        credentials: unapprovedCert.credentials.map((c, idx) =>
          idx === 0 && c.certificatePreview
            ? { ...c, certificatePreview: { ...c.certificatePreview, approved: false } }
            : c,
        ),
      },
      { mode: 'release' },
    );
    expect(unapprovedCertResult.valid).toBe(false);
    expect(unapprovedCertResult.errors.some((e) => e.includes('awaiting explicit owner approval'))).toBe(true);

    const unsafeCertPath = cloneBundle();
    const unsafeCertResult = validatePortfolioContent(
      {
        ...unsafeCertPath,
        credentials: unsafeCertPath.credentials.map((c, idx) =>
          idx === 0 && c.certificatePreview
            ? { ...c, certificatePreview: { ...c.certificatePreview, assetKey: 'credentials/../secret.png' } }
            : c,
        ),
      },
      { mode: 'development' },
    );
    expect(unsafeCertResult.valid).toBe(false);
    expect(unsafeCertResult.errors.some((e) => e.includes('safe path under "credentials/*.png"'))).toBe(true);
  });

  it('rejects project count, canonical order, duplicate slug, and primary showcase violations', () => {
    const fewerProjects = cloneBundle();
    const resCount = validatePortfolioContent({
      ...fewerProjects,
      projects: fewerProjects.projects.slice(0, 3),
    });
    expect(resCount.valid).toBe(false);
    expect(resCount.errors.some((e) => e.includes('Expected exactly 4 projects'))).toBe(true);

    const reordered = cloneBundle();
    const swapped = [
      reordered.projects[1],
      reordered.projects[0],
      reordered.projects[2],
      reordered.projects[3],
    ];
    const resOrder = validatePortfolioContent({ ...reordered, projects: swapped });
    expect(resOrder.valid).toBe(false);
    expect(resOrder.errors.some((e) => e.includes('Project at index 0 must be "tracelens"'))).toBe(true);

    const dupSlug = cloneBundle();
    const resDup = validatePortfolioContent({
      ...dupSlug,
      projects: dupSlug.projects.map((p, i) => (i === 1 ? { ...p, slug: 'tracelens' } : p)),
    });
    expect(resDup.valid).toBe(false);
    expect(resDup.errors.some((e) => e.includes('Duplicate project slug'))).toBe(true);

    const wrongPrimary = cloneBundle();
    const resPrimary = validatePortfolioContent({
      ...wrongPrimary,
      projects: wrongPrimary.projects.map((p) => ({
        ...p,
        isPrimaryShowcase: p.slug === 'nexis',
      })),
    });
    expect(resPrimary.valid).toBe(false);
    expect(resPrimary.errors.some((e) => e.includes('isPrimaryShowcase = true'))).toBe(true);
  });

  it('rejects missing disclosures, missing historical qualification, and invalid credential data', () => {
    const missingDisclosures = cloneBundle();
    const resDisclosures = validatePortfolioContent({
      ...missingDisclosures,
      projects: missingDisclosures.projects.map((p) => {
        if (p.slug === 'aesora') {
          return {
            ...p,
            securityAuditDisclosure: undefined,
            securityConsiderations: ['Uses OpenSSL EVP primitives.'],
            knownLimitations: ['Buffers entire file in memory.'],
          };
        }
        if (p.slug === 'explainable-autism-detection') {
          return { ...p, prototypeDisclosure: undefined };
        }
        if (p.slug === 'tracelens') {
          return {
            ...p,
            testingEvidence: { ...p.testingEvidence, historicalSummary: '225 tests passed.' },
          };
        }
        return p;
      }),
    });
    expect(resDisclosures.valid).toBe(false);
    expect(resDisclosures.errors.some((e) => e.includes('aesora'))).toBe(true);
    expect(resDisclosures.errors.some((e) => e.includes('prototypeDisclosure'))).toBe(true);
    expect(resDisclosures.errors.some((e) => e.includes('historical/documented'))).toBe(true);

    const badCreds = cloneBundle();
    const resCreds = validatePortfolioContent({
      ...badCreds,
      credentials: badCreds.credentials.map((c, i) =>
        i === 0 ? { ...c, id: 'RAW_ID_123' } : c,
      ),
    });
    expect(resCreds.valid).toBe(false);
    expect(resCreds.errors.some((e) => e.includes('safe kebab-case identifier'))).toBe(true);
  });

  it('rejects unsafe URLs, excluded terms, placeholders, emojis, and restricted PII', () => {
    expect(isSafeHttpsUrl('https://github.com/Tanmay-Bhatnagar22')).toBe(true);
    expect(isSafeHttpsUrl('http://github.com/Tanmay-Bhatnagar22')).toBe(false);
    expect(isSafeHttpsUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpsUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeNavigationHref('mailto:tanmaybhatnagar760@gmail.com')).toBe(true);
    expect(isSafeNavigationHref('/projects/tracelens')).toBe(true);
    expect(isSafeNavigationHref('//evil.example/phish')).toBe(false);

    const hostile = cloneBundle();
    const resHostile = validatePortfolioContent({
      ...hostile,
      profile: {
        ...hostile.profile,
        heroSupportingCopy: 'TODO: Vityarthi MATLAB flagship 🚀 C:\\Users\\Tanmay\\file +91 9876543210',
        contact: {
          ...hostile.profile.contact,
          githubUrl: 'javascript:alert(1)',
        },
      },
      skillGroups: hostile.skillGroups.map((g, i) =>
        i === 0 ? { ...g, items: ['Python 95%'] } : g,
      ),
    });

    expect(resHostile.valid).toBe(false);
    expect(resHostile.errors.some((e) => e.includes('Excluded term "Vityarthi"'))).toBe(true);
    expect(resHostile.errors.some((e) => e.includes('Excluded term "MATLAB"'))).toBe(true);
    expect(resHostile.errors.some((e) => e.includes('Excluded term "flagship"'))).toBe(true);
    expect(resHostile.errors.some((e) => e.includes('Unresolved placeholder marker'))).toBe(true);
    expect(resHostile.errors.some((e) => e.includes('Prohibited emoji'))).toBe(true);
    expect(resHostile.errors.some((e) => e.includes('Restricted local Windows user path'))).toBe(true);
    expect(resHostile.errors.some((e) => e.includes('Restricted phone number pattern'))).toBe(true);
    expect(resHostile.errors.some((e) => e.includes('safe HTTPS URL'))).toBe(true);
    expect(resHostile.errors.some((e) => e.includes('proficiency percentages'))).toBe(true);
  });

  it('validates screenshot dimensions, primary previews, gallery order, and assetKey resolution', () => {
    const bundle = getDefaultPortfolioBundle();
    const totalScreenshots = bundle.projects.reduce((acc, p) => acc + p.screenshots.length, 0);
    expect(totalScreenshots).toBe(17);
    expect(bundle.projects.filter((p) => Boolean(p.logoAssetKey))).toHaveLength(3);
    expect(bundle.projects[0].screenshots[0].assetKey).toBe('projects/tracelens/home-screen.png');
    expect(bundle.projects[0].screenshots[0].isPrimaryPreview).toBe(true);
    expect(bundle.projects[0].screenshots[1].assetKey).toBe('projects/tracelens/risk-analyzer.png');

    const badShot = cloneBundle();
    const resShot = validatePortfolioContent(
      {
        ...badShot,
        projects: badShot.projects.map((p, i) =>
          i === 0
            ? {
                ...p,
                screenshots: p.screenshots.map((s, j) =>
                  j === 0
                    ? {
                        ...s,
                        assetKey: 'projects/tracelens/missing.png',
                        alt: '',
                        width: 0,
                        height: -10,
                        order: 99,
                        isPrimaryPreview: false,
                      }
                    : s,
                ),
              }
            : p,
        ),
      },
      {
        knownAssetKeys: new Set([
          ...bundle.projects.flatMap((p) =>
            [p.logoAssetKey, ...p.screenshots.map((s) => s.assetKey)].filter(
              (k): k is string => Boolean(k),
            ),
          ),
        ]),
      },
    );

    expect(resShot.valid).toBe(false);
    expect(resShot.errors.some((e) => e.includes('width > 0'))).toBe(true);
    expect(resShot.errors.some((e) => e.includes('height > 0'))).toBe(true);
    expect(resShot.errors.some((e) => e.includes('must have order 1'))).toBe(true);
    expect(resShot.errors.some((e) => e.includes('exactly one primary preview'))).toBe(true);
    expect(resShot.errors.some((e) => e.includes('does not resolve to an imported asset'))).toBe(true);
    expect(resShot.errors.some((e) => e.includes('alt'))).toBe(true);
  });

  it('validates interactive architecture nodes, connections, and scope boundaries for all 4 projects', () => {
    const bundle = getDefaultPortfolioBundle();
    for (const project of bundle.projects) {
      const arch = PROJECT_ARCHITECTURES[project.slug];
      expect(arch, `Missing architecture for ${project.slug}`).toBeDefined();
      expect(arch.nodes.length).toBeGreaterThanOrEqual(5);

      const nodeIds = new Set(arch.nodes.map((n) => n.id));
      expect(nodeIds.size).toBe(arch.nodes.length);

      for (const node of arch.nodes) {
        for (const conn of node.connections) {
          expect(nodeIds.has(conn.targetId)).toBe(true);
        }
      }
    }

    // Scope accuracy guards
    expect(PROJECT_ARCHITECTURES.tracelens.nodes.find((n) => n.id === 'tl-ai-stub')?.summary).toMatch(
      /stub|no active AI/i,
    );
    expect(PROJECT_ARCHITECTURES.nexis.nodes.find((n) => n.id === 'nx-scanner')?.summary).toMatch(
      /recursively/i,
    );
    expect(PROJECT_ARCHITECTURES.nexis.nodes.find((n) => n.id === 'nx-monitor')?.summary).toMatch(
      /top-level.*only|non-recursive/i,
    );
    expect(
      PROJECT_ARCHITECTURES['explainable-autism-detection'].nodes.find(
        (n) => n.id === 'ead-mock-service',
      )?.securityBoundary,
    ).toMatch(/No trained models/i);

    // Reject broken targetId & duplicate node id
    const badArch = cloneBundle();
    const resArch = validatePortfolioContent({
      ...badArch,
      architectures: {
        ...PROJECT_ARCHITECTURES,
        tracelens: {
          ...PROJECT_ARCHITECTURES.tracelens,
          nodes: [
            ...PROJECT_ARCHITECTURES.tracelens.nodes,
            {
              ...PROJECT_ARCHITECTURES.tracelens.nodes[0],
              connections: [{ targetId: 'nonexistent-node', label: 'Broken', direction: 'to' }],
            },
          ],
        },
      },
    });
    expect(resArch.valid).toBe(false);
    expect(resArch.errors.some((e) => e.includes('Duplicate architecture node id'))).toBe(true);
    expect(resArch.errors.some((e) => e.includes('unknown targetId "nonexistent-node"'))).toBe(true);
  });

  it('validates engineering decision records and case study quick-navigation section inventory', () => {
    const bundle = getDefaultPortfolioBundle();
    const allDecisionIds = new Set<string>();

    for (const project of bundle.projects) {
      const decisions = ENGINEERING_DECISIONS[project.slug];
      expect(decisions).toHaveLength(3);
      for (const decision of decisions) {
        expect(allDecisionIds.has(decision.id)).toBe(false);
        allDecisionIds.add(decision.id);
        expect(decision.sourceUrl).toBeDefined();
        expect(isSafeHttpsUrl(decision.sourceUrl!)).toBe(true);
      }

      const sections = getCaseStudySections(project);
      const sectionIds = sections.map((s) => s.id);
      expect(new Set(sectionIds).size).toBe(sectionIds.length);
      expect(sectionIds).toContain('architecture');
      expect(sectionIds).toContain('decisions');
      expect(sectionIds).toContain('screenshots');
      if (project.slug === 'tracelens') {
        expect(sectionIds).toContain('metadata-privacy-lab');
      } else {
        expect(sectionIds).not.toContain('metadata-privacy-lab');
      }
      for (const section of sections) {
        expect(section.href).toBe(`#${section.id}`);
      }
    }
    expect(allDecisionIds.size).toBe(12);

    // Reject duplicate decision id & unsafe sourceUrl
    const badDecisions = cloneBundle();
    const resDecisions = validatePortfolioContent({
      ...badDecisions,
      engineeringDecisions: {
        ...ENGINEERING_DECISIONS,
        nexis: [
          ...ENGINEERING_DECISIONS.nexis,
          {
            ...ENGINEERING_DECISIONS.tracelens[0],
            projectSlug: 'nexis',
            sourceUrl: 'javascript:alert(1)',
          },
        ],
      },
    });
    expect(resDecisions.valid).toBe(false);
    expect(resDecisions.errors.some((e) => e.includes('Duplicate engineering decision id'))).toBe(
      true,
    );
    expect(resDecisions.errors.some((e) => e.includes('safe HTTPS URL'))).toBe(true);
  });
});
