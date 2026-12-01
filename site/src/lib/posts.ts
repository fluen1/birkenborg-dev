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
  { key: 'andet', label: 'Selskab og øvrigt', lead: 'Selskabsret, moms, ledelsesansvar, insolvens og erhvervsleje.' },
];

type PostLike = { id: string; data: { slug?: string; title: string; tags: string[]; ai_written?: boolean; publish_at: Date; excerpt?: string } };

export const postSlug = (p: PostLike) => p.data.slug ?? p.id.replace(/\.md$/, '');
export const postUrl = (p: PostLike) => `/skrifter/${postSlug(p)}/`;

export function topicOf(p: PostLike): TopicKey {
  const t = `${p.data.title} ${p.data.tags.join(' ')}`.toLowerCase();
  if (/ansættelse|ansaettelse|bortvisning|ledelsesret|opsigelse|medarbejdere bruger/.test(t) && !/ai-værktøjer|ai-vaerktoejer/.test(t)) return 'ansaettelse';
  if (/\bai\b|ai-|agent|sprogmodel|fuldmagtslæren/.test(t)) return 'ai';
  if (/gdpr|compliance|whistle|hvidvask|persondata/.test(t)) return 'gdpr';
  if (/kontrakt|klausul|aftale|misligholdelse|ansvarsbegr|hensigtserkl|eksklusiv|force majeure/.test(t)) return 'kontrakter';
  return 'andet';
}

const M = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
export const dkDate = (d: Date) => `${d.getDate()}. ${M[d.getMonth()]}`;
export const dkDateYear = (d: Date) => `${d.getDate()}. ${M[d.getMonth()]} ${d.getFullYear()}`;
