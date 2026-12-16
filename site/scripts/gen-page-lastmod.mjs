// Genererer site/src/data/page-lastmod.json: URL -> dato for seneste commit, der rørte sidens kildefil.
// Kør lokalt med fuld git-historik (ikke i CI, hvor checkout er overfladisk): node scripts/gen-page-lastmod.mjs
// Datoerne er rigtige commit-datoer, aldrig opfundne.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const siteDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoDir = path.resolve(siteDir, '..');
const SITE = 'https://birkenborg.dev';

const gitDate = (...files) => {
  const existing = files.filter((f) => fs.existsSync(path.join(repoDir, f)));
  if (!existing.length) return null;
  const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...existing], { cwd: repoDir, encoding: 'utf8' }).trim();
  return out ? new Date(out).toISOString() : null;
};

const map = {};
const add = (url, date) => { if (date) map[url] = date; };

// Statiske sider: site/src/pages/<navn>.astro
const pagesDir = path.join(siteDir, 'src/pages');
for (const f of fs.readdirSync(pagesDir)) {
  if (!f.endsWith('.astro') || f === '404.astro') continue;
  const name = f.replace(/\.astro$/, '');
  const url = name === 'index' ? `${SITE}/` : `${SITE}/${name}/`;
  add(url, gitDate(`site/src/pages/${f}`));
}

// Projekter: indholdsfil + sideskabelon
const projDir = path.join(repoDir, 'content/projekter');
let latestProj = null;
for (const f of fs.readdirSync(projDir)) {
  if (!f.endsWith('.md')) continue;
  const d = gitDate(`content/projekter/${f}`, 'site/src/pages/projekter/[...slug].astro');
  add(`${SITE}/projekter/${f.replace(/\.md$/, '')}/`, d);
  if (d && (!latestProj || d > latestProj)) latestProj = d;
}
add(`${SITE}/projekter/`, latestProj);

fs.mkdirSync(path.join(siteDir, 'src/data'), { recursive: true });
fs.writeFileSync(path.join(siteDir, 'src/data/page-lastmod.json'), JSON.stringify(Object.fromEntries(Object.entries(map).sort()), null, 2) + '\n');
console.log(Object.keys(map).length, 'sider');
