import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import rehypeImgAttrs from './src/lib/rehype-img-attrs.mjs';
import remarkStripLinkedin from './src/lib/remark-strip-linkedin.mjs';
import { postLastmods, pageLastmods, sitemapFilter } from './src/lib/sitemap-lastmod.mjs';
import { fileURLToPath } from 'node:url';

const lastmods = pageLastmods(
  postLastmods(fileURLToPath(new URL('../content/posts', import.meta.url))),
  fileURLToPath(new URL('./src/data/page-lastmod.json', import.meta.url)),
);

export default defineConfig({
  site: 'https://birkenborg.dev',
  trailingSlash: 'always',
  build: { format: 'directory' },
  redirects: {
    '/arbejd-sammen': '/raadgivning/',
    '/smv': '/raadgivning/',
    '/cv': '/om/#erfaring',
    '/now': '/om/',
  },
  integrations: [
    sitemap({
      filter: sitemapFilter,
      serialize(item) {
        const lastmod = lastmods.get(item.url);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  markdown: {
    remarkPlugins: [remarkStripLinkedin],
    rehypePlugins: [rehypeImgAttrs],
  },
});
