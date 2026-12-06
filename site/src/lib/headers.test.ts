import { describe, expect, it } from 'vitest';
import fs from 'node:fs';

describe('public/_headers', () => {
  const txt = fs.readFileSync('public/_headers', 'utf8');
  it('giver hashede assets og fonte immutable cache', () => {
    for (const p of ['/_astro/*', '/fonts/*']) {
      const block = txt.split(/\n(?=\S)/).find((b) => b.startsWith(p));
      expect(block).toContain('Cache-Control: public, max-age=31536000, immutable');
    }
  });
});
