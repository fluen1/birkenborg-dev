import { describe, it, expect } from 'vitest';
import { handleFunnel, recordFunnel } from './funnel';
import { createMockKV } from './test-helpers';

const NOW = new Date('2026-12-08T10:00:00Z');

describe('recordFunnel', () => {
  it('tæller hændelse, ydelse og kilde', async () => {
    const kv = createMockKV();
    expect(await recordFunnel(kv, { ev: 'lead_ok', pakke: 'advarsel-opsigelse', src: '/skrifter/bortvisning/' }, NOW)).toBe(true);
    const day = () => JSON.parse(kv._store.get('fnl:2026-12-08') as string) as Record<string, number>;
    expect(day()['ev:lead_ok']).toBe(1);
    expect(day()['ev:lead_ok:p:advarsel-opsigelse']).toBe(1);
    expect(day()['ev:lead_ok:s:/skrifter/bortvisning/']).toBe(1);
    await recordFunnel(kv, { ev: 'lead_ok' }, NOW);
    expect(day()['ev:lead_ok']).toBe(2);
    expect([...kv._store.keys()]).toEqual(['fnl:2026-12-08']);
  });

  it('afviser ukendte hændelser og ugyldige værdier', async () => {
    const kv = createMockKV();
    expect(await recordFunnel(kv, { ev: 'hack' }, NOW)).toBe(false);
    expect(await recordFunnel(kv, null, NOW)).toBe(false);
    await recordFunnel(kv, { ev: 'cta', pakke: 'Not A Slug!', src: '<script>' }, NOW);
    expect(Object.keys(JSON.parse(kv._store.get('fnl:2026-12-08') as string)).sort()).toEqual(['ev:cta', 'total']);
  });

  it('gemmer feltnavn ved form_error', async () => {
    const kv = createMockKV();
    await recordFunnel(kv, { ev: 'form_error', field: 'email' }, NOW);
    expect(JSON.parse(kv._store.get('fnl:2026-12-08') as string)['ev:form_error:f:email']).toBe(1);
  });

  it('stopper ved dagsloftet', async () => {
    const kv = createMockKV();
    await kv.put('fnl:2026-12-08', JSON.stringify({ total: 500 }));
    expect(await recordFunnel(kv, { ev: 'cta' }, NOW)).toBe(false);
  });
});

describe('handleFunnel', () => {
  it('POST giver 204 og tæller, ugyldig JSON giver 400', async () => {
    const kv = createMockKV();
    const env = { CHAT_STATE: kv, BOT_INTERNAL_TOKEN: 't' };
    const ok = await handleFunnel(new Request('https://birkenborg.dev/api/funnel', { method: 'POST', body: JSON.stringify({ ev: 'cta' }) }), env);
    expect(ok.status).toBe(204);
    expect(kv._store.has('fnl:2026-12-08') || [...kv._store.keys()].some(k => k.startsWith('fnl:'))).toBe(true);
    const bad = await handleFunnel(new Request('https://birkenborg.dev/api/funnel', { method: 'POST', body: 'x' }), env);
    expect(bad.status).toBe(400);
  });

  it('POST giver 204 selv når KV fejler', async () => {
    const kv = createMockKV();
    kv._shouldThrowOnRead = true;
    const res = await handleFunnel(new Request('https://birkenborg.dev/api/funnel', { method: 'POST', body: JSON.stringify({ ev: 'cta' }) }), { CHAT_STATE: kv });
    expect(res.status).toBe(204);
  });

  it('GET kræver token og returnerer dagens tællere', async () => {
    const kv = createMockKV();
    const env = { CHAT_STATE: kv, BOT_INTERNAL_TOKEN: 'secret' };
    await recordFunnel(kv, { ev: 'form_start', pakke: 'kontrakt-tjek' }, NOW);
    const no = await handleFunnel(new Request('https://birkenborg.dev/api/funnel?date=2026-12-08'), env);
    expect(no.status).toBe(401);
    const yes = await handleFunnel(new Request('https://birkenborg.dev/api/funnel?date=2026-12-08', { headers: { authorization: 'Bearer secret' } }), env);
    expect(yes.status).toBe(200);
    const j = (await yes.json()) as { counts: Record<string, number> };
    expect(j.counts['ev:form_start:p:kontrakt-tjek']).toBe(1);
  });
});
