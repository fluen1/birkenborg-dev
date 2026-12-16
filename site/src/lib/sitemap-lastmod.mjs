// Bygger URL -> lastmod for skrifter ud fra frontmatter (updated, ellers publish_at).
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

export function postLastmods(postsDir, siteUrl = 'https://birkenborg.dev') {
  const map = new Map();
  for (const file of fs.readdirSync(postsDir)) {
    if (!file.endsWith('.md')) continue;
    const { data } = matter(fs.readFileSync(path.join(postsDir, file), 'utf8'));
    if (data.status !== 'published') continue;
    const slug = data.slug ?? file.replace(/\.md$/, '');
    const d = new Date(data.updated ?? data.publish_at);
    if (Number.isNaN(+d)) continue;
    map.set(`${siteUrl}/skrifter/${slug}/`, d.toISOString());
  }
  return map;
}

// Lægger sidernes lastmod (fra site/src/data/page-lastmod.json, genereret af scripts/gen-page-lastmod.mjs ud fra git)
// oven på skrifternes. Skrifter-oversigten får datoen på det nyeste skrift.
export function pageLastmods(posts, jsonPath, siteUrl = 'https://birkenborg.dev') {
  const map = new Map(posts);
  const pages = fs.existsSync(jsonPath) ? JSON.parse(fs.readFileSync(jsonPath, 'utf8')) : {};
  for (const [url, d] of Object.entries(pages)) if (!map.has(url)) map.set(url, d);
  const dates = [...posts.values()].sort();
  if (dates.length) map.set(`${siteUrl}/skrifter/`, dates[dates.length - 1]);
  return map;
}

// Sider, der ikke skal indekseres, og derfor heller ikke stå i sitemap.
export const NOINDEX_PATHS = ['/undersoegelse', '/chat/', '/hq/', '/ai-tjek/'];
export const sitemapFilter = (page) => !NOINDEX_PATHS.some((p) => new URL(page).pathname.startsWith(p));
