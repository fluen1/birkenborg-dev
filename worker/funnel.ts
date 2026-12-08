/**
 * Cookiefri tælling af henvendelsesflowet, serverside og uden samtykke.
 *
 * POST /api/funnel  body (text/plain, JSON): { ev, pakke?, src?, field? }
 *   ev: cta | beregner_cta | form_start | form_error | form_submit | lead_ok
 * GET  /api/funnel?date=YYYY-MM-DD  (Authorization: Bearer BOT_INTERNAL_TOKEN) → tællere for dagen
 *
 * Alle tællere for en dag ligger i ét KV-objekt (nøgle fnl:ÅÅÅÅ-MM-DD) i det eksisterende CHAT_STATE-binding,
 * så hver hændelse koster én skrivning. Loft 500 hændelser pr. dag. Der gemmes kun tællere pr. dag, hændelse, ydelse og kilde (artikel-sti eller utm_source).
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
const DAY_CAP = 500;
const SLUG = /^[a-z0-9-]{1,40}$/;
const SRC = /^(\/[a-z0-9\/_.-]{0,140}|[a-z0-9_.-]{1,40})$/;

const clean = (v: unknown, re: RegExp): string => (typeof v === 'string' && re.test(v) ? v : '');
const dayKey = (d: Date) => d.toISOString().slice(0, 10);

const dayStore = (day: string) => `fnl:${day}`;

async function readDay(kv: KVNamespace, day: string): Promise<Record<string, number>> {
  const raw = await kv.get(dayStore(day));
  if (!raw) return {};
  try {
    const o = JSON.parse(raw);
    return o && typeof o === 'object' ? (o as Record<string, number>) : {};
  } catch {
    return {};
  }
}

/** Én KV-læsning og én KV-skrivning pr. hændelse: alle tællere for dagen ligger i ét objekt. */
export async function recordFunnel(kv: KVNamespace, raw: unknown, now: Date): Promise<boolean> {
  if (!raw || typeof raw !== 'object') return false;
  const o = raw as Record<string, unknown>;
  const ev = o.ev as Ev;
  if (!EVENTS.includes(ev)) return false;
  const day = dayKey(now);
  const counts = await readDay(kv, day);
  if ((counts.total ?? 0) >= DAY_CAP) return false;
  const pakke = clean(o.pakke, SLUG);
  const src = clean(o.src, SRC);
  const field = ev === 'form_error' ? clean(o.field, SLUG) : '';
  const keys = ['total', `ev:${ev}`];
  if (pakke) keys.push(`ev:${ev}:p:${pakke}`);
  if (src) keys.push(`ev:${ev}:s:${src}`);
  if (field) keys.push(`ev:${ev}:f:${field}`);
  // Højst ~150 forskellige nøgler pr. dag, så et spam-angreb ikke kan puste objektet op.
  if (Object.keys(counts).length + keys.length > 150 && keys.some(k => !(k in counts))) return false;
  for (const k of keys) counts[k] = (counts[k] ?? 0) + 1;
  await kv.put(dayStore(day), JSON.stringify(counts), { expirationTtl: TTL });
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
    const counts = await readDay(env.CHAT_STATE, date);
    return Response.json({ date, counts }, { headers });
  }
  return new Response(null, { status: 405, headers: { ...headers, allow: 'GET, POST' } });
}
