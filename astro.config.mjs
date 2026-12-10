import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { writeCloudflareHeaders } from './src/lib/security/headers';
import { resolveSeoBuildConfig, writeRobotsTxt } from './src/lib/seo/config';

const seoConfig = resolveSeoBuildConfig(process.env);

export default defineConfig({
  ...(seoConfig.indexable && seoConfig.siteOrigin ? { site: seoConfig.siteOrigin } : {}),
  output: 'static',
  trailingSlash: 'never',
  build: {
    format: 'directory',
  },
  integrations: [
    react(),
    ...(seoConfig.indexable && seoConfig.siteOrigin
      ? [
          sitemap({
            filter: (page) => !page.endsWith('/404') && !page.endsWith('/404/'),
          }),
        ]
      : []),
    {
      name: 'cloudflare-security-headers',
      hooks: {
        'astro:build:done': ({ dir }) => {
          const distDir = fileURLToPath(dir);
          writeCloudflareHeaders(distDir, { indexable: seoConfig.indexable });
          writeRobotsTxt(distDir, seoConfig);
        },
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
