import fs from 'node:fs';
import path from 'node:path';

export type PortfolioBuildMode = 'preview' | 'production';

export interface SeoBuildConfig {
  readonly mode: PortfolioBuildMode;
  readonly indexable: boolean;
  readonly siteOrigin: string | null;
}

export function validateProductionSiteOrigin(rawOrigin: string | undefined): string {
  const trimmed = (rawOrigin ?? '').trim();
  if (!trimmed) {
    throw new Error(
      'PUBLIC_SITE_URL is required when PORTFOLIO_BUILD_MODE=production.',
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`Invalid PUBLIC_SITE_URL: "${trimmed}" is not a valid URL.`);
  }

  if (parsed.protocol !== 'https:') {
    throw new Error(
      `Invalid PUBLIC_SITE_URL: "${trimmed}" must use https: protocol.`,
    );
  }

  if (!parsed.hostname) {
    throw new Error(`Invalid PUBLIC_SITE_URL: "${trimmed}" must include a hostname.`);
  }

  if (parsed.username !== '' || parsed.password !== '') {
    throw new Error(
      `Invalid PUBLIC_SITE_URL: "${trimmed}" must not contain embedded credentials.`,
    );
  }

  if (parsed.pathname !== '/' || parsed.search !== '' || parsed.hash !== '') {
    throw new Error(
      `Invalid PUBLIC_SITE_URL: "${trimmed}" must be a bare origin without path, query, or fragment.`,
    );
  }

  return parsed.origin;
}

export function resolveSeoBuildConfig(
  env: Readonly<Record<string, string | undefined>> = process.env,
): SeoBuildConfig {
  const rawMode = (env.PORTFOLIO_BUILD_MODE ?? '').trim().toLowerCase();

  if (rawMode && rawMode !== 'preview' && rawMode !== 'production') {
    throw new Error(
      `Invalid PORTFOLIO_BUILD_MODE: "${rawMode}". Expected "preview" or "production".`,
    );
  }

  const cfBranch = (env.CF_PAGES_BRANCH ?? '').trim();
  if (rawMode === 'production') {
    if (cfBranch && cfBranch !== 'main') {
      throw new Error(
        `PORTFOLIO_BUILD_MODE=production is not permitted on non-main CF_PAGES_BRANCH="${cfBranch}".`,
      );
    }
    const siteOrigin = validateProductionSiteOrigin(env.PUBLIC_SITE_URL);
    return {
      mode: 'production',
      indexable: true,
      siteOrigin,
    };
  }

  return {
    mode: 'preview',
    indexable: false,
    siteOrigin: null,
  };
}

export function buildCanonicalUrl(
  siteOrigin: string | null,
  currentPath: string,
): string | null {
  if (!siteOrigin) {
    return null;
  }

  const withoutHashOrQuery = (currentPath.split('#')[0] ?? '').split('?')[0] ?? '/';
  const ensuredLeading = withoutHashOrQuery.startsWith('/')
    ? withoutHashOrQuery
    : `/${withoutHashOrQuery}`;
  const normalizedPath =
    ensuredLeading.length > 1 ? ensuredLeading.replace(/\/+$/, '') : '/';

  return `${siteOrigin}${normalizedPath}`;
}

export function buildRobotsTxtContent(config: SeoBuildConfig): string {
  if (config.indexable && config.siteOrigin) {
    return [
      'User-agent: *',
      'Allow: /',
      '',
      `Sitemap: ${config.siteOrigin}/sitemap-index.xml`,
      '',
    ].join('\n');
  }

  // Allow crawling in preview/default builds so crawlers can observe explicit
  // X-Robots-Tag and <meta name="robots" content="noindex, nofollow"> directives.
  return ['User-agent: *', 'Allow: /', ''].join('\n');
}

export function writeRobotsTxt(distDir: string, config: SeoBuildConfig): string {
  const robotsPath = path.join(distDir, 'robots.txt');
  fs.writeFileSync(robotsPath, buildRobotsTxtContent(config), 'utf8');
  return robotsPath;
}
