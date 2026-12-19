import { describe, it, expect } from 'vitest';
import type { KVNamespace } from '@cloudflare/workers-types';

// Den fjernede NIS2-tjekliste skal svare 410, ikke 404.

const ctx = {
  waitUntil: () => {},
  passThroughOnException: () => {},
} as unknown as ExecutionContext;

const env = {
  ASSETS: { fetch: async () => new Response('', { status: 404 }) } as Fetcher,
  CHAT_STATE: {} as KVNamespace,
  ANTHROPIC_API_KEY: 'sk-test',
  IP_HASH_SALT: 'salt',
  BOT_INTERNAL_TOKEN: 'tok',
};

describe('fjernet NIS2-tjekliste', () => {
  it('svarer 410 med noindex', async () => {
    const { default: worker } = await import('./index');
    const req = new Request('https://birkenborg.dev/downloads/NIS2-tjekliste-birkenborg.dev.pdf');
    const res = await worker.fetch!(req, env as never, ctx);
    expect(res.status).toBe(410);
    expect(res.headers.get('x-robots-tag')).toBe('noindex');
  });

  it('andre downloads går videre til assets', async () => {
    const { default: worker } = await import('./index');
    const req = new Request('https://birkenborg.dev/downloads/andet.pdf');
    const res = await worker.fetch!(req, env as never, ctx);
    expect(res.status).toBe(404);
  });
});
