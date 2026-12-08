/**
 * Cookiefri tælling af henvendelsesflowet, serverside og uden samtykke.
 *
 * POST /api/funnel  body (text/plain, JSON): { ev, pakke?, src?, field? }
 *   ev: cta | beregner_cta | form_start | form_error | form_submit | lead_ok
 * GET  /api/funnel?date=YYYY-MM-DD  (Authorization: Bearer BOT_INTERNAL_TOKEN) → tællere for dagen
 *
 * Der gemmes kun tællere pr. dag, hændelse, ydelse og kilde (artikel-sti eller utm_source).
 * Intet IP, intet id, ingen cookies og ingen indhold fra formularen. Tællerne bruges til at afstemme
 * mod GA4 (som kun ser dem, der siger ja) og til at se, hvor besøgende falder fra.
 */
import type { KVNamespace } from '@cloudflare/workers-types';

export interface FunnelEnv {
  CHAT_STATE: KVNamespace;
  BOT_INTERNAL_TOKEN?: string;
}

export const EVENTS = ['cta', 'beregner_cta', 'form_start', 'form_error', 'form_submit', 'lead_ok'] as const;
type Ev = (typeof EVENTS)[number];

const TTL = 400 * 24 * 3600;
const DAY_CAP = 5000;
const SLUG = /^[a-z0-9-]{1,40}$/;
const SRC = /^(\/[a-z0-9\/_.-]{0,140}|[a-z0-9_.-]{1,40})$/;

const clean = (v: unknown, re: RegExp): string => (typeof v === 'string' && re.test(v) ? v : '');
const dayKey = (d: Date) => d.toISOString().slice(0, 10);

async function bump(kv: KVNamespace, key: string): Promise<void> {
  const cur = parseInt((await kv.get(key)) ?? '0', 10) || 0;
  await kv.put(key, String(cur + 1), { expirationTtl: TTL });
}

export async function recordFunnel(kv: KVNamespace, raw: unknown, now: Date): Promise<boolean> {
  if (!raw || typeof raw !== 'object') return false;
  const o = raw as Record<string, unknown>;
  const ev = o.ev as Ev;
  if (!EVENTS.includes(ev)) return false;
  const day = dayKey(now);
  const total = parseInt((await kv.get(`fn:${day}:total`)) ?? '0', 10) || 0;
  if (total >= DAY_CAP) return false;
  const pakke = clean(o.pakke, SLUG);
  const src = clean(o.src, SRC);
  const field = ev === 'form_error' ? clean(o.field, SLUG) : '';
  const keys = [`fn:${day}:total`, `fn:${day}:ev:${ev}`];
  if (pakke) keys.push(`fn:${day}:ev:${ev}:p:${pakke}`);
  if (src) keys.push(`fn:${day}:ev:${ev}:s:${src}`);
  if (field) keys.push(`fn:${day}:ev:${ev}:f:${field}`);
  for (const k of keys) await bump(kv, k);
  return true;
}

export async function handleFunnel(req: Request, env: FunnelEnv): Promise<Response> {
  const headers = { 'cache-control': 'no-store' };
  if (req.method === 'POST') {
    let body: unknown = null;
    try {
      const text = await req.text();
      if (text.length > 600) return new Response(null, { status: 413, headers });
      body = JSON.parse(text);
    } catch {
      return new Response(null, { status: 400, headers });
    }
    try {
      await recordFunnel(env.CHAT_STATE, body, new Date());
    } catch {
      // Måling må aldrig give fejl for den besøgende.
    }
    return new Response(null, { status: 204, headers });
  }
  if (req.method === 'GET') {
    const token = env.BOT_INTERNAL_TOKEN;
    if (!token || req.headers.get('authorization') !== `Bearer ${token}`) return new Response('Unauthorized', { status: 401, headers });
    const url = new URL(req.url);
    const date = url.searchParams.get('date') ?? dayKey(new Date());
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return new Response('Bad date', { status: 400, headers });
    const list = await env.CHAT_STATE.list({ prefix: `fn:${date}:` });
    const counts: Record<string, number> = {};
    for (const k of list.keys) counts[k.name.slice(`fn:${date}:`.length)] = parseInt((await env.CHAT_STATE.get(k.name)) ?? '0', 10) || 0;
    return Response.json({ date, counts }, { headers });
  }
  return new Response(null, { status: 405, headers: { ...headers, allow: 'GET, POST' } });
}
