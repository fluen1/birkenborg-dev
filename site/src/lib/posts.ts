// Fælles hjælpere til skrifter: slug, emne og AI-mærkning.
// Emne-klassifikation er deterministisk (kode, ikke model) og bygger på tags + titel.
export const AI_LABEL = 'Skrevet med AI (HQ), ikke gennemgået af Philip';
export const AI_BOX =
  'Artiklen er udarbejdet af HQ og ikke personligt gennemgået af Philip. Har du behov for en individuel juridisk vurdering, kan du læse om Philips rådgivning.';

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
  'Artiklen er udarbejdet af HQ og ikke personligt gennemgået af Philip. Har du behov for en individuel juridisk vurdering, kan du læse om ',
  'Philips rådgivning',
  '.',
];

// Ydelse, som artiklens CTA peger på, når titlen matcher en ydelse med egen side (deterministisk).
// Den første match vinder. Siden hentes fra packages.ts (feltet page).
const SERVICE_RULES: [RegExp, string][] = [
  [/kundeklausul|konkurrenceklausul/, 'konkurrenceklausul'],
  [/ejeraftale/, 'ejeraftale'],
  [/fratrædelse/, 'fratraedelsesaftale'],
  [/bortvisning|opsigelse|ledelsesret/, 'advarsel-opsigelse'],
  [/databehandl|gdpr/, 'databehandleraftale'],
  [/samarbejdsaftale|konsulentaftale|leverandør/, 'samarbejdsaftale'],
  [/ansættelseskontrakt|ansættelse/, 'ansaettelseskontrakt'],
];
export function servicePkgOf(p: PostLike): string | undefined {
  const title = p.data.title.toLowerCase();
  return SERVICE_RULES.find(([re]) => re.test(title))?.[1];
}
