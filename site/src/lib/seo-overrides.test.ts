import { describe, it, expect } from 'vitest';
import overrides from '../data/seo-overrides.json';

describe('seo-overrides', () => {
  const entries = Object.entries(overrides as Record<string, { title?: string; description?: string }>);
  it('har ingen translittererede danske ord i title og description', () => {
    for (const [slug, o] of entries) {
      for (const text of [o.title ?? '', o.description ?? '']) {
        expect(text, slug).not.toMatch(/[a-zæøå]aa[a-zæøå]|[a-zæøå]oe[a-zæøå]|maal/i);
      }
    }
  });
});
