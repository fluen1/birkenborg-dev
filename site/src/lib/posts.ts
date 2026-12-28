// Fælles hjælpere til skrifter: slug, emne og AI-mærkning.
import { packageBySlug } from './packages';
// Emne-klassifikation er deterministisk (kode, ikke model) og bygger på tags + titel.
export const AI_LABEL = 'Af Philip Birkenborg, jurist';
export const AI_BOX =
  'Artiklen er generel information, ikke rådgivning i en konkret sag. Har du behov for en individuel juridisk vurdering, kan du læse om Philips rådgivning.';

export type TopicKey = 'kontrakter' | 'ansaettelse' | 'gdpr' | 'ai' | 'andet';

export const TOPICS: { key: TopicKey; label: string; lead: string }[] = [
  { key: 'kontrakter', label: 'Kontrakter', lead: 'Leverandør-, kunde- og samarbejdsaftaler: ansvar, data, ophør og det, der sker, når noget går galt.' },
  { key: 'ansaettelse', label: 'Ansættelse', lead: 'Arbejdsgiverens side: ændringer af vilkår, fratrædelser og processen, der afgør, om grundlaget holder.' },
  { key: 'gdpr', label: 'GDPR / compliance', lead: 'Privatlivspolitik, databehandleraftaler og compliance-programmer, så det på papiret også sker i praksis.' },
  { key: 'ai', label: 'AI-aftaler', lead: 'Leverandørvilkår, medarbejdernes brug af AI og det ansvar, der følger med, når en maskine leverer beslutningsgrundlaget.' },
  { key: 'andet', label: 'Øvrige emner', lead: 'Selskabsret, moms, ledelsesansvar, insolvens, erhvervsleje og andet.' },
];

// Translittererer dansk (æ→ae, ø→oe, å→aa) og andre diakritika i stedet for at lade dem blive til bindestreger.
export function slugify(input: string, maxLen = 80): string {
  const base = input
    .toLowerCase()
    .replace(/æ/g, 'ae')
    .replace(/ø/g, 'oe')
    .replace(/å/g, 'aa')
    .replace(/&/g, '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base.length > maxLen ? base.slice(0, maxLen).replace(/-[^-]*$/, '') : base;
}

type PostLike = { id: string; data: { slug?: string; title: string; tags: string[]; ai_written?: boolean; publish_at: Date; excerpt?: string } };

export const postSlug = (p: PostLike) => p.data.slug ?? p.id.replace(/\.md$/, '');
export const postUrl = (p: PostLike) => `/skrifter/${postSlug(p)}/`;

export function topicOf(p: PostLike): TopicKey {
  const title = p.data.title.toLowerCase();
  const tags = p.data.tags.join(' ').toLowerCase();
  // Kendte fejlplaceringer rettes eksplicit (deterministisk, ingen model).
  if (/nybolig/.test(title)) return 'andet';
  if (/gdpr|hvidvask|whistle|persondata|compliance/.test(title)) return 'gdpr';
  if (/\bai\b|ai-|agent|sprogmodel|fuldmagtslæren/.test(title)) return 'ai';
  if (/ansættelse|bortvisning|ledelsesret|opsigelse|kundeklausul|konkurrenceklausul/.test(title)) return 'ansaettelse';
  if (/kontrakt|klausul|aftale|misligholdelse|ansvarsbegr|hensigtserkl|eksklusiv|force majeure/.test(title)) return 'kontrakter';
  // Tags er kun en reserve, og det løse tag «ai» tæller ikke.
  if (/ansaettelsesret|ansættelse/.test(tags)) return 'ansaettelse';
  if (/gdpr|compliance|persondata|hvidvask/.test(tags)) return 'gdpr';
  if (/kontrakt|aftaleret/.test(tags)) return 'kontrakter';
  return 'andet';
}

const M = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
export const dkDate = (d: Date) => `${d.getDate()}. ${M[d.getMonth()]}`;
export const dkDateYear = (d: Date) => `${d.getDate()}. ${M[d.getMonth()]} ${d.getFullYear()}`;

// Antal publicerede skrifter: samme tal på /skrifter, forsiden og /om.
export const isPublished = (p: { data: { status: string } }) => p.data.status === 'published';

// AI-boksen delt i tre dele, så «Philips rådgivning» kan være et link. Samlet tekst = AI_BOX.
export const AI_BOX_PARTS: [string, string, string] = [
  'Artiklen er generel information, ikke rådgivning i en konkret sag. Har du behov for en individuel juridisk vurdering, kan du læse om ',
  'Philips rådgivning',
  '.',
];

// Ydelser, som en artikel hører til, ud fra titlen (deterministisk, ingen model).
// Hver regel giver en liste: første element er hovedydelsen, resten er også relevante.
// Artiklens CTA bruger den første ydelse fra den første regel, der matcher. Siderne hentes fra packages.ts (feltet page).
const SERVICE_RULES: [RegExp, string[]][] = [
  [/kundeklausul|konkurrenceklausul/, ['konkurrenceklausul', 'ansaettelseskontrakt']],
  [/ejeraftale|kapitalejerlån|holdingselskab|earn-out/, ['ejeraftale', 'konkurrenceklausul']],
  [/fratrædelse/, ['fratraedelsesaftale', 'advarsel-opsigelse']],
  [/bortvisning|opsigelse|ledelsesret/, ['advarsel-opsigelse', 'fratraedelsesaftale', 'konkurrenceklausul', 'ansaettelseskontrakt']],
  [/medarbejdere bruger/, ['ansaettelseskontrakt', 'databehandleraftale']],
  [/databehandl|gdpr|persondata/, ['databehandleraftale']],
  [/samarbejdsaftale|konsulentaftale|leverandør|eksklusivaftale|misligholdelse|ansvarsbegrænsning/, ['samarbejdsaftale', 'kontrakt-tjek']],
  [/ansættelse/, ['ansaettelseskontrakt']],
  [/afståelsesret|erhvervsleje|lejekontrakt|markedslejeregulering|force majeure|hensigtserklæring|kontraktgennemgang/, ['kontrakt-tjek']],
];

// Alle ydelser, artiklen matcher, i prioriteret rækkefølge uden dubletter.
export function servicePkgsOf(p: PostLike): string[] {
  const title = p.data.title.toLowerCase();
  const out: string[] = [];
  for (const [re, slugs] of SERVICE_RULES) {
    if (!re.test(title)) continue;
    for (const s of slugs) if (!out.includes(s)) out.push(s);
  }
  return out;
}
export function servicePkgOf(p: PostLike): string | undefined {
  return servicePkgsOf(p)[0];
}

// Den ydelse, artiklens egen tekst tilbyder (/kontakt/?pakke=<slug>). Den går forud for emnet, så boksen sælger det samme som teksten.
export function articlePkgOf(body: string | undefined): string | undefined {
  const slugs = [...(body ?? '').matchAll(/\/kontakt\/\?pakke=([a-z-]+)/g)].map(m => m[1]).filter(s => s !== 'afklaring' && packageBySlug(s));
  return slugs.at(-1);
}

// Siden, en ydelse linkes til. Kontrakt-tjek har ingen egen side og peger på prislisten.
export function servicePageOf(slug: string): string | undefined {
  return packageBySlug(slug)?.page ?? (slug === 'kontrakt-tjek' ? '/raadgivning/' : undefined);
}

// Artikler, der hører til en ydelse (baglæns af servicePkgsOf). Hovedmatch først, derefter nyeste først.
export function postsForService<T extends PostLike>(posts: T[], slug: string, limit = 4): T[] {
  return posts
    .map(p => ({ p, idx: servicePkgsOf(p).indexOf(slug) }))
    .filter(r => r.idx >= 0)
    .sort((a, b) => Number(a.idx > 0) - Number(b.idx > 0) || +b.p.data.publish_at - +a.p.data.publish_at)
    .slice(0, limit)
    .map(r => r.p);
}
