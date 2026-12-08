import { describe, it, expect } from 'vitest';
import overrides from '../data/seo-overrides.json';

describe('seo-overrides', () => {
  const entries = Object.entries(overrides as Record<string, { title?: string; description?: string }>);
  it('holder title inden for 60 og description inden for 155 tegn', () => {
    for (const [slug, o] of entries) {
      expect(o.title?.length ?? 0, slug).toBeGreaterThan(0);
      expect(o.title!.length, `${slug} title`).toBeLessThanOrEqual(60);
      expect(o.description!.length, `${slug} description`).toBeLessThanOrEqual(155);
    }
  });
  it('har ingen translittererede danske ord i title og description', () => {
    for (const [slug, o] of entries) {
      for (const text of [o.title ?? '', o.description ?? '']) {
        expect(text, slug).not.toMatch(/[a-zæøå]aa[a-zæøå]|[a-zæøå]oe[a-zæøå]|maal/i);
      }
    }
  });
});
