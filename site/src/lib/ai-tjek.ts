// AI-tjek: regelbaseret scoring (Rule 5: ingen LLM-kald, kun deterministisk kode).
// Spørgsmål, svarpoint (0 = ingen bekymring, 3 = tydeligt problem), niveau og de største risici.

export type Level = 'groen' | 'gul' | 'roed';

export interface Option { id: string; label: string; score: number }
export interface Question {
  id: string;
  text: string;
  hint?: string;
  /** Springes over, hvis virksomheden ikke bruger AI overhovedet (q-brug = ingen). */
  needsUse?: boolean;
  options: Option[];
}
export interface Risk { title: string; why: string; step: string }
export type Answers = Record<string, string>;

export const questions: Question[] = [
  {
    id: 'brug', text: 'Hvor meget bruger medarbejderne AI-værktøjer som ChatGPT, Copilot eller Gemini?',
    options: [
      { id: 'ingen', label: 'Ingen, så vidt jeg ved', score: 0 },
      { id: 'enkelte', label: 'Enkelte medarbejdere', score: 0 },
      { id: 'mange', label: 'Mange medarbejdere', score: 0 },
      { id: 'alle', label: 'Næsten alle, dagligt', score: 0 },
    ],
  },
  {
    id: 'overblik', text: 'Ved I, hvilke AI-værktøjer medarbejderne faktisk bruger?',
    options: [
      { id: 'ja', label: 'Ja, vi har et overblik', score: 0 },
      { id: 'delvist', label: 'Delvist', score: 1 },
      { id: 'nej', label: 'Nej, det har vi ikke', score: 2 },
    ],
  },
  {
    id: 'konti', text: 'Hvilken slags konti bruges?', needsUse: true,
    options: [
      { id: 'betalt', label: 'Betalte virksomhedskonti, som virksomheden har valgt', score: 0 },
      { id: 'blanding', label: 'En blanding af virksomhedskonti og private konti', score: 1 },
      { id: 'privat', label: 'Mest private eller gratis konti', score: 3 },
      { id: 'ved-ikke', label: 'Ved ikke', score: 2 },
    ],
  },
  {
    id: 'data', text: 'Lægges der kunde- eller persondata ind i AI-værktøjerne?', needsUse: true,
    options: [
      { id: 'aldrig', label: 'Nej, og medarbejderne ved, at de ikke må', score: 0 },
      { id: 'sjaeldent', label: 'Sjældent, og kun hvis de er anonymiseret', score: 1 },
      { id: 'jaevnligt', label: 'Ja, det sker jævnligt', score: 2 },
      { id: 'foelsomme', label: 'Ja, også følsomme oplysninger (helbred, CPR-numre, fagforening m.m.)', score: 3 },
      { id: 'ved-ikke', label: 'Ved ikke', score: 2 },
    ],
  },
  {
    id: 'politik', text: 'Har I en skriftlig AI-politik?',
    options: [
      { id: 'ja', label: 'Ja, og medarbejderne kender den', score: 0 },
      { id: 'udkast', label: 'Kun et udkast eller uformelle aftaler', score: 1 },
      { id: 'nej', label: 'Nej', score: 2 },
      { id: 'ved-ikke', label: 'Ved ikke', score: 2 },
    ],
  },
  {
    id: 'instruktion', text: 'Er medarbejderne instrueret i, hvad de må og ikke må med AI?',
    options: [
      { id: 'ja', label: 'Ja, med oplæring og skriftlige retningslinjer', score: 0 },
      { id: 'enkelte', label: 'Kun enkelte eller kun mundtligt', score: 1 },
      { id: 'nej', label: 'Nej', score: 2 },
      { id: 'ved-ikke', label: 'Ved ikke', score: 2 },
    ],
  },
  {
    id: 'dba', text: 'Har I databehandleraftaler med de AI-leverandører, der behandler persondata for jer?', needsUse: true,
    options: [
      { id: 'ja', label: 'Ja, med alle', score: 0 },
      { id: 'ingen-persondata', label: 'Der lægges ingen persondata ind', score: 0 },
      { id: 'nogle', label: 'Kun med nogle', score: 2 },
      { id: 'nej', label: 'Nej', score: 3 },
      { id: 'ved-ikke', label: 'Ved ikke', score: 2 },
    ],
  },
  {
    id: 'hr', text: 'Bruges AI i rekruttering eller HR, fx til at sortere ansøgere eller vurdere medarbejdere?', needsUse: true,
    options: [
      { id: 'nej', label: 'Nej', score: 0 },
      { id: 'tekster', label: 'Kun til tekster, fx jobopslag, ikke til at vurdere personer', score: 0 },
      { id: 'ja', label: 'Ja, til at sortere eller vurdere ansøgere eller medarbejdere', score: 3 },
      { id: 'ved-ikke', label: 'Ved ikke', score: 1 },
    ],
  },
  {
    id: 'kunder', text: 'Har nogen af jeres kunder i kontrakten krav, der forbyder eller begrænser AI-brug af deres data?', needsUse: true,
    options: [
      { id: 'ingen', label: 'Vi har tjekket: ingen sådanne krav', score: 0 },
      { id: 'foelger', label: 'Ja, og vi følger dem', score: 0 },
      { id: 'usikker', label: 'Ja, men vi ved ikke, om vi overholder dem', score: 3 },
      { id: 'ikke-tjekket', label: 'Vi har ikke tjekket', score: 2 },
    ],
  },
  {
    id: 'udadtil', text: 'Bruges AI til indhold, som kunder eller offentligheden ser (tekster, billeder, video, chatbot)?', needsUse: true,
    options: [
      { id: 'nej', label: 'Nej', score: 0 },
      { id: 'gennemgaas', label: 'Ja, og et menneske gennemgår det altid først', score: 1 },
      { id: 'ugennemgaaet', label: 'Ja, uden fast gennemgang', score: 2 },
      { id: 'medier', label: 'Ja, vi bruger chatbot eller AI-genererede billeder, lyd eller video', score: 2 },
    ],
  },
  {
    id: 'kontrol', text: 'Kontrolleres AI-svar, før de bruges i beslutninger eller sendes til kunder?', needsUse: true,
    options: [
      { id: 'altid', label: 'Ja, altid', score: 0 },
      { id: 'nogle', label: 'Nogle gange', score: 1 },
      { id: 'sjaeldent', label: 'Sjældent eller aldrig', score: 2 },
      { id: 'ved-ikke', label: 'Ved ikke', score: 2 },
    ],
  },
  {
    id: 'ansvar', text: 'Hvem har ansvaret for AI-brugen i virksomheden?',
    options: [
      { id: 'udpeget', label: 'En udpeget person eller gruppe', score: 0 },
      { id: 'uformelt', label: 'Det er uformelt, nogen tager sig af det', score: 1 },
      { id: 'ingen', label: 'Ingen', score: 2 },
      { id: 'ved-ikke', label: 'Ved ikke', score: 2 },
    ],
  },
];

/** Risikotekster pr. spørgsmål. Vises kun, hvis svaret scorer 1 eller mere. */
export const risks: Record<string, Risk> = {
  overblik: {
    title: 'I har ikke overblik over, hvilke AI-værktøjer der bruges',
    why: 'Hvad I ikke kan se, kan I hverken sætte regler for eller aftale vilkår om. Medarbejdere finder ofte selv værktøjer, også gratis versioner uden aftale med virksomheden.',
    step: 'Spørg medarbejderne åbent og uden bebrejdelse, hvilke værktøjer de bruger til hvad, og lav en kort liste.',
  },
  konti: {
    title: 'AI bruges på private eller gratis konti',
    why: 'Gratis og private konti har ofte vilkår, som tillader, at det indtastede bruges til andet end at svare jer, og I har ingen aftale med leverandøren. Det gør især databeskyttelse og fortrolighed svære at styre.',
    step: 'Vælg ét godkendt værktøj på en virksomhedskonto, og aftal, at det er det, der bruges til arbejdsopgaver.',
  },
  data: {
    title: 'Kunde- eller persondata havner i AI-værktøjer',
    why: 'Persondata skal behandles efter GDPR, herunder med et gyldigt grundlag og passende sikkerhed. Følsomme oplysninger (art. 9) stiller strengere krav. Når data sendes til en leverandør, er det en behandling, I er ansvarlige for.',
    step: 'Skriv tre klare regler for, hvad der aldrig må indtastes (fx CPR-numre, helbred, kundernes fortrolige materiale), og sørg for, at alle kender dem.',
  },
  politik: {
    title: 'Der er ingen skriftlig AI-politik',
    why: 'Uden en politik beslutter hver medarbejder selv, hvad der er i orden. Det giver ujævn praksis og gør det svært at vise, at I har taget stilling, hvis en kunde eller en myndighed spørger.',
    step: 'Lav en politik på én til to sider: godkendte værktøjer, hvad der må indtastes, hvad der skal kontrolleres, og hvem man spørger.',
  },
  instruktion: {
    title: 'Medarbejderne er ikke instrueret i AI-brug',
    why: 'AI-forordningens art. 4, som ændret ved forordning (EU) 2026/1744, forventer foranstaltninger, der understøtter AI-kompetence hos dem, der bruger AI. Der er ikke et fast niveau. Det handler om, hvad der er rimeligt ud fra jeres brug, og om, at medarbejderne rent praktisk ved, hvad de må.',
    step: 'Hold en kort gennemgang (en time rækker langt) af, hvad AI kan og ikke kan, og hvilke regler der gælder hos jer.',
  },
  dba: {
    title: 'Databehandleraftaler med AI-leverandører mangler',
    why: 'Behandler en leverandør persondata på jeres vegne, kræver GDPR art. 28 en databehandleraftale. Det gælder også, når en medarbejder indtaster persondata i et AI-værktøj. Har leverandøren servere uden for EU/EØS, skal overførslen også have et gyldigt grundlag.',
    step: 'Gennemgå de værktøjer, I bruger med persondata, og tjek, om leverandøren tilbyder en databehandleraftale på virksomhedsvilkår. Ellers skal persondata ikke ind i værktøjet.',
  },
  hr: {
    title: 'AI bruges til at sortere eller vurdere ansøgere eller medarbejdere',
    why: 'AI til rekruttering, udvælgelse og vurdering af medarbejdere er nævnt i AI-forordningens bilag III og kan være højrisiko-AI med skærpede krav. Samtidig kan GDPR art. 22 om automatiske afgørelser komme i spil. Om netop jeres brug er omfattet, afhænger af, hvordan værktøjet bruges.',
    step: 'Lad ikke AI træffe eller afgøre beslutninger om personer. Hold brugen til støtte, med et menneske, der vurderer, og få brugen vurderet, før I fortsætter.',
  },
  kunder: {
    title: 'Kundekontrakter kan begrænse jeres AI-brug',
    why: 'Mange kunder, især større virksomheder og offentlige, har skrevet krav om fortrolighed og databehandling ind i aftalen, nogle gange med forbud mod at bruge AI på deres materiale. Brud kan blive et kontraktbrud, selv om ingen har tænkt sig noget galt.',
    step: 'Find jeres vigtigste kundekontrakter, og søg efter ord som «AI», «kunstig intelligens», «underleverandør» og «fortrolighed». Notér, hvad der må og ikke må.',
  },
  udadtil: {
    title: 'AI-indhold udadtil kan kræve mærkning eller gennemgang',
    why: 'AI-forordningens art. 50 stiller gennemsigtighedskrav: brugere skal vide, at de taler med en AI, og visse AI-genererede billeder, lyd og video (deepfakes) skal mærkes. Uden fast gennemgang kan fejl og påstande uden dokumentation også ramme jer efter markedsføringsloven.',
    step: 'Aftal, at alt, der går ud til kunder, læses af et menneske først, og at chatbots oplyser, at de er AI.',
  },
  kontrol: {
    title: 'AI-svar bruges uden fast kontrol',
    why: 'AI-værktøjer kan svare overbevisende og alligevel forkert, også på juridiske og faglige spørgsmål. Bruges svaret uden kontrol, er det jer, der hæfter over for kunden.',
    step: 'Gør det til en regel, at AI-udkast altid kontrolleres af en, der kender emnet, før de bruges i beslutninger eller sendes videre.',
  },
  ansvar: {
    title: 'Ingen har ansvaret for AI-brugen',
    why: 'Når ingen ejer området, bliver reglerne ikke opdateret, og ingen svarer på medarbejdernes spørgsmål. Nye værktøjer kommer til, og det, der var i orden for et halvt år siden, er det ikke nødvendigvis i dag.',
    step: 'Udpeg én ansvarlig (ofte en leder eller IT-ansvarlig) og en fast dato to gange om året, hvor listen over værktøjer og reglerne gennemgås.',
  },
};

/** Kritiske forhold, der alene løfter niveauet til rødt. */
export function criticalFlags(a: Answers): string[] {
  const f: string[] = [];
  if (a.data === 'foelsomme') f.push('data');
  if (a.hr === 'ja') f.push('hr');
  if (a.kunder === 'usikker') f.push('kunder');
  if ((a.data === 'jaevnligt' || a.data === 'foelsomme') && a.konti === 'privat') f.push('konti');
  return f;
}

export function isUsingAi(a: Answers): boolean {
  return a.brug !== 'ingen';
}

/** De spørgsmål, der stilles ud fra svarene indtil nu. */
export function visibleQuestions(a: Answers): Question[] {
  return questions.filter((q) => !q.needsUse || isUsingAi(a));
}

export function scoreOf(q: Question, optionId: string | undefined): number {
  return q.options.find((o) => o.id === optionId)?.score ?? 0;
}

export interface Result {
  level: Level;
  total: number;
  topRisks: (Risk & { id: string })[];
  flags: string[];
}

export function evaluate(a: Answers): Result {
  const visible = visibleQuestions(a);
  const scored = visible.map((q, i) => ({ q, i, s: scoreOf(q, a[q.id]) }));
  const total = scored.reduce((n, x) => n + x.s, 0);
  const flags = criticalFlags(a);
  const hasTwo = scored.some((x) => x.s >= 2);
  let level: Level = 'groen';
  if (flags.length > 0 || total >= 18) level = 'roed';
  else if (total >= 6 || hasTwo) level = 'gul';
  const ranked = scored
    .filter((x) => x.s >= 1 && risks[x.q.id])
    .sort((x, y) => {
      const fx = flags.includes(x.q.id) ? 1 : 0, fy = flags.includes(y.q.id) ? 1 : 0;
      return fy - fx || y.s - x.s || x.i - y.i;
    });
  const topRisks = ranked.slice(0, 3).map((x) => ({ id: x.q.id, ...risks[x.q.id] }));
  return { level, total, topRisks, flags };
}

export const levelText: Record<Level, { word: string; line: string }> = {
  groen: { word: 'Grønt', line: 'I har styr på det meste. Der er få ting at pudse af.' },
  gul: { word: 'Gult', line: 'Der er huller, som det er klogt at lukke, før de bliver til en sag.' },
  roed: { word: 'Rødt', line: 'Der er forhold, I bør tage fat på nu, før de giver problemer.' },
};

/** Kompakt tekst til lead-endpointet (message-feltet). */
export function toLeadMessage(a: Answers, r: Result, consent: boolean): string {
  const lines = visibleQuestions(a).map((q) => `${q.id}=${a[q.id] ?? '-'}`);
  return [
    'Område: AI-tjek (3 min.)',
    `Niveau: ${levelText[r.level].word} (point ${r.total})`,
    `Største risici: ${r.topRisks.map((x) => x.title).join(' | ') || 'ingen'}`,
    `Samtykke til opfølgning på mail: ${consent ? 'ja' : 'nej, send kun resultatet'}`,
    '',
    'Svar: ' + lines.join('; '),
  ].join('\n');
}
