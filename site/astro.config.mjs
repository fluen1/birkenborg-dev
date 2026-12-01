import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import rehypeImgAttrs from './src/lib/rehype-img-attrs.mjs';
import remarkStripLinkedin from './src/lib/remark-strip-linkedin.mjs';

export default defineConfig({
  site: 'https://birkenborg.dev',
  trailingSlash: 'always',
  build: { format: 'directory' },
  redirects: {
    '/arbejd-sammen': '/raadgivning/',
    '/smv': '/raadgivning/',
    '/cv': '/om/#erfaring',
    '/now': '/om/#lige-nu',
  },
  integrations: [sitemap({ filter: (page) => !page.includes('/undersoegelse') })],
  markdown: {
    remarkPlugins: [remarkStripLinkedin],
    rehypePlugins: [rehypeImgAttrs],
  },
});
