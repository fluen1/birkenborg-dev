import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { NOINDEX_PATHS, postLastmods, sitemapFilter } from './sitemap-lastmod.mjs';

describe('sitemap', () => {
  it('filtrerer noindex-sider, men beholder resten', () => {
    for (const p of ['/chat/', '/hq/', '/hq/privatliv/', '/ai-tjek/', '/undersoegelse/']) {
      expect(sitemapFilter(`https://birkenborg.dev${p}`)).toBe(false);
    }
    expect(sitemapFilter('https://birkenborg.dev/kontakt/')).toBe(true);
    expect(sitemapFilter('https://birkenborg.dev/skrifter/chat-noget/')).toBe(true);
    expect(NOINDEX_PATHS.length).toBe(4);
  });
  it('bruger updated før publish_at og springer kladder over', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'posts-'));
    fs.writeFileSync(path.join(dir, 'a.md'), '---\ntitle: A\nstatus: published\npublish_at: 2026-05-01\nupdated: 2026-06-01\n---\nx');
    fs.writeFileSync(path.join(dir, 'b.md'), '---\ntitle: B\nslug: bb\nstatus: published\npublish_at: 2026-05-02\n---\nx');
    fs.writeFileSync(path.join(dir, 'c.md'), '---\ntitle: C\nstatus: draft\npublish_at: 2026-05-03\n---\nx');
    const m = postLastmods(dir);
    expect(m.get('https://birkenborg.dev/skrifter/a/')).toBe('2026-06-01T00:00:00.000Z');
    expect(m.get('https://birkenborg.dev/skrifter/bb/')).toBe('2026-05-02T00:00:00.000Z');
    expect(m.size).toBe(2);
  });
});
