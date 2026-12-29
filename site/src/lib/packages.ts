// Ydelsesmenu (ejerens beslutning 7/12). Alle priser er faste og ekskl. moms. Ingen «fra»-priser.
// Én kilde til prissiden, de to rådgivningssider, kontaktformularen, forsiden og schema.
export type Group = { id: string; n: string; intro: string };
export type Pkg = {
  slug: string;
  g: string;            // gruppe-id
  n: string;            // navn
  b: string;            // kort navn til knappen «Bestil …»
  p: string;            // pris som tekst, fx «1.995»
  unit?: string;        // standard «kr.»
  d: string;            // hvad du får (kort)
  list?: string[];      // fast liste, hvis ydelsen er afgrænset ved en liste
  note?: string;
  page?: string;        // ydelsesside med mere om ydelsen, fx '/ejeraftale/'
  levering?: string;    // afvigende leveringstid, vises på rækken
};

export const GROUPS: Group[] = [
  { id: 'indgang', n: 'Er du i tvivl?', intro: 'Start her, hvis du ikke ved, hvad du har brug for.' },
  { id: 'ejere', n: 'Ejere og selskab', intro: 'Når I stifter, ændrer eller overdrager et selskab.' },
  { id: 'orden', n: 'Orden i selskabet', intro: 'De pligter, selskabet har hvert år og ved hver ændring i ejerkredsen.' },
  { id: 'ansaette', n: 'Jeg skal ansætte', intro: 'Fra første kontrakt til personalehåndbog.' },
  { id: 'stoppe', n: 'En medarbejder skal stoppe', intro: 'Arbejdsgiverens side. Du udfylder en kort tjekliste med de faktiske forhold i bestillingen.' },
  { id: 'skrive-under', n: 'Jeg skal skrive under', intro: 'Aftalen ligger klar, og du vil vide, hvad den kan koste dig.' },
  { id: 'salg-data-ai', n: 'Salg, data og AI', intro: 'Vilkår til jeres kunder, databehandling og regler for medarbejdernes AI-brug.' },
  { id: 'fast', n: 'Fast jurist', intro: 'Løbende, skriftlig hjælp til en fast månedlig pris.' },
];

export const PACKAGES: Pkg[] = [
  // Indgang
  { slug: 'spoerg-erhvervsjurist', g: 'indgang', n: 'Spørg en erhvervsjurist', b: 'Spørg en erhvervsjurist', p: '995',
    d: 'Skriftligt svar på ét afgrænset spørgsmål inden for 2 hverdage, regnet fra den dag betaling og materiale, herunder dit spørgsmål, er modtaget.',
    note: 'Beløbet trækkes fra, hvis du bestiller en opgave inden for 30 dage.' },
  // Ejere og selskab
  { slug: 'startpakke-aps', page: '/ejeraftale/', g: 'ejere', n: 'Startpakke ApS', b: 'Startpakke ApS', p: '7.495',
    d: 'Stiftelse af selskabet, vedtægter, ejeraftale for 2 ejere og B2B salgs- og leveringsbetingelser. Erhvervsstyrelsens gebyr betales særskilt.',
    note: 'Løsdele ville koste mindst 8.485 kr.' },
  { slug: 'holding-driftsselskab', g: 'ejere', n: 'Stiftelse af holding- og driftsselskab', b: 'stiftelse af holding- og driftsselskab', p: '3.495', levering: 'Levering inden for 10 hverdage efter betaling og modtaget materiale.',
    d: 'Stiftelsesdokumenter, vedtægter og ejerbøger til to selskaber, der stiftes samtidig. Ikke aktieombytning eller skat. Erhvervsstyrelsens gebyr betales særskilt.' },
  { slug: 'vedtaegter', g: 'ejere', n: 'Vedtægter eller vedtægtsændring', b: 'vedtægter', p: '1.495',
    d: 'Nye vedtægter eller en ændring af jeres nuværende.' },
  { slug: 'ejeraftale', page: '/ejeraftale/', g: 'ejere', n: 'Ejeraftale', b: 'ejeraftale', p: '4.495',
    d: 'Ejeraftale for 2 ejere, inklusive 1 møde og 1 rettelsesrunde.' },
  { slug: 'ip-overdragelse', g: 'ejere', n: 'IP-overdragelse fra stifter', b: 'IP-overdragelse', p: '995',
    d: 'Aftale, der overdrager stifterens rettigheder til selskabet.' },
  { slug: 'direktoerkontrakt', g: 'ejere', n: 'Direktørkontrakt', b: 'direktørkontrakt', p: '2.495',
    d: 'Kontrakt mellem selskabet og direktøren.' },
  // Orden i selskabet
  { slug: 'generalforsamling', g: 'orden', n: 'Ordinær generalforsamling', b: 'ordinær generalforsamling', p: '995', levering: 'Levering inden for 10 hverdage efter betaling og modtaget materiale.',
    d: 'Indkaldelse, dagsorden og udkast til referat, som du udfylder efter mødet. Bestil senest 3 uger før generalforsamlingen.' },
  { slug: 'ejerbog', g: 'orden', n: 'Ejerbog og ejerregistrering', b: 'ejerbog og ejerregistrering', p: '995', levering: 'Levering inden for 10 hverdage efter betaling og modtaget materiale.',
    d: 'Ajourført ejerbog, notat om jeres legale og reelle ejere og en vejledning til registreringen, som I selv foretager på Virk.' },
  // Ansættelse
  { slug: 'ansaettelseskontrakt', page: '/ansaettelseskontrakt/', g: 'ansaette', n: 'Ansættelseskontrakt', b: 'ansættelseskontrakt', p: '1.995',
    d: 'Tilpasset én stilling og jeres overenskomst, inklusive 20 minutters telefongennemgang.' },
  { slug: 'konkurrenceklausul', page: '/konkurrenceklausul/', g: 'ansaette', n: 'Konkurrence- eller kundeklausul', b: 'klausul', p: '495', unit: 'kr. som tilvalg',
    d: 'Klausul tilføjet ansættelseskontrakten.' },
  { slug: 'personalehaandbog', g: 'ansaette', n: 'Personalehåndbog', b: 'personalehåndbog', p: '2.995',
    d: 'En fast liste med højst 8 politikker.',
    list: ['Ferie og fravær', 'Sygdom og sygemelding', 'Arbejdstid og afspadsering', 'IT-, mail- og AI-brug', 'Tavshedspligt og databeskyttelse', 'Gaver og interessekonflikter', 'Hjemmearbejde', 'Krænkende adfærd'] },
  { slug: 'ansaettelsespakke', g: 'ansaette', n: 'Ansættelsespakke', b: 'ansættelsespakke', p: '4.495',
    d: 'Ansættelseskontrakt og personalehåndbog samlet.' },
  // Stop
  { slug: 'advarsel-opsigelse', page: '/opsigelse-af-medarbejder/', g: 'stoppe', n: 'Advarsel eller opsigelse', b: 'skrivelse', p: '1.495',
    d: 'Skrivelsen til medarbejderen. Du udfylder en kort tjekliste med de faktiske forhold i bestillingen.' },
  { slug: 'fratraedelsesaftale', page: '/fratraedelsesaftale/', g: 'stoppe', n: 'Fratrædelsesaftale', b: 'fratrædelsesaftale', p: '1.995',
    d: 'Aftalen set fra arbejdsgiverens side.' },
  // Skrive under
  { slug: 'kontrakt-tjek', g: 'skrive-under', n: 'Kontrakt-tjek, op til 10 sider', b: 'Kontrakt-tjek', p: '2.495',
    d: 'Risikovurdering af én aftale med de klausuler, der bør rettes, og konkrete rettelsesforslag.' },
  { slug: 'kontrakt-tjek-stor', g: 'skrive-under', n: 'Kontrakt-tjek, 11 til 30 sider', b: 'stort Kontrakt-tjek', p: '3.995',
    d: 'Samme gennemgang af en længere aftale.' },
  { slug: 'nda', g: 'skrive-under', n: 'NDA', b: 'NDA', p: '1.495',
    d: 'Fortrolighedsaftale tilpasset jeres situation.' },
  { slug: 'samarbejdsaftale', page: '/samarbejdsaftale/', g: 'skrive-under', n: 'Samarbejds-, konsulent- eller leverandøraftale', b: 'aftale', p: '2.495',
    d: 'Aftale udarbejdet til jeres samarbejde.' },
  // Salg, data og AI
  { slug: 'salgsbetingelser', g: 'salg-data-ai', n: 'B2B salgs- og leveringsbetingelser', b: 'salgsbetingelser', p: '2.495',
    d: 'Vilkår til jeres erhvervskunder. Ikke til forbrugere.' },
  { slug: 'databehandleraftale', page: '/databehandleraftale/', g: 'salg-data-ai', n: 'Databehandleraftale', b: 'databehandleraftale', p: '1.495',
    d: 'Aftale mellem jer og en leverandør eller kunde, der behandler persondata.' },
  { slug: 'privatlivspolitik', g: 'salg-data-ai', n: 'Privatlivs- og cookiepolitik', b: 'privatlivs- og cookiepolitik', p: '1.495', levering: 'Levering inden for 10 hverdage efter betaling og modtaget materiale.',
    d: 'Privatlivspolitik og cookiepolitik til én hjemmeside, inklusive teksterne til cookiebanneret.' },
  { slug: 'handelsbetingelser-webshop', g: 'salg-data-ai', n: 'Handelsbetingelser til webshop', b: 'handelsbetingelser til webshop', p: '2.495', levering: 'Levering inden for 10 hverdage efter betaling og modtaget materiale.',
    d: 'Vilkår til salg til forbrugere fra én webshop, inklusive fortrydelsesret, oplysning om fortrydelsesfunktionen og reklamation.' },
  { slug: 'ai-act-screening', g: 'salg-data-ai', n: 'AI Act-screening', b: 'AI Act-screening', p: '2.995', levering: 'Levering inden for 10 hverdage efter betaling og modtaget materiale.',
    d: 'Skriftlig vurdering af op til 3 AI-anvendelser: jeres rolle, risikoklasse, pligter og frister. Beløbet trækkes fra, hvis I bestiller AI-regler for medarbejdere inden for 30 dage.' },
  { slug: 'ai-regler', g: 'salg-data-ai', n: 'AI-regler for medarbejdere', b: 'AI-regler', p: '7.995',
    d: 'AI-politik, retningslinjer for data og 1 times undervisning af medarbejderne.',
    note: 'Praktisk risikoreduktion, ikke «lovpligtig dokumentation».' },
  // Fast jurist
  { slug: 'fast-jurist', g: 'fast', n: 'Fast jurist', b: 'Fast jurist', p: '595', unit: 'kr./md.',
    d: 'Kun skriftligt, op til 30 minutter om måneden, svar inden for 3 hverdage efter betaling og modtaget materiale.',
    list: ['Ubrugte minutter overføres ikke', 'Ingen binding', 'Højst 8 kunder ad gangen'] },
];

export const packageBySlug = (s: string) => PACKAGES.find(p => p.slug === s);
export const inGroup = (g: string) => PACKAGES.filter(p => p.g === g);
export const groupsByIds = (ids: string[]) => GROUPS.filter(g => ids.includes(g.id));
export const priceOf = (p: Pkg) => `${p.p} ${p.unit ?? 'kr.'}`;

// Standardrammer for hver ydelse (undtagen Fast jurist og Spørg en erhvervsjurist, som har egne rammer).
export const RAMMER = [
  'Levering inden for 5 hverdage efter betaling og modtaget materiale, medmindre der står en anden frist ved ydelsen.',
  '1 rettelsesrunde inden for 14 dage.',
  'Ingen forhandling med modparten.',
  'Nye ønsker er tillæg.',
];
export const AI_LINJE = 'Jeg gennemgår og står inde for hvert ord.';
// Den anbefalede ydelse i hver gruppe med flere ydelser (vises som rækken med «Anbefalet» på prissiden).
export const ANBEFALET: Record<string, string> = {
  ejere: 'startpakke-aps',
  ansaette: 'ansaettelseskontrakt',
  stoppe: 'advarsel-opsigelse',
  'skrive-under': 'kontrakt-tjek',
  'salg-data-ai': 'databehandleraftale',
};
export const MOMS = 'Alle priser er ekskl. moms.';
export const TIMEPRIS = 'Større opgaver løses på tilbud ud fra 1.250 kr./t ekskl. moms.';
// Timelinjen på prislisten (ejerens beslutning 14/12): eksempler på opgaver uden fast pris, vilkårenes ordlyd om timeprisen.
export const TIMEPRIS_LISTE = 'Står din opgave ikke på listen? Fx hvidvaskpolitik, compliance-politikker, kapitalforhøjelse, ledelsesændring, licens- og forhandleraftaler. Den løses på tilbud ud fra 1.250 kr./t ekskl. moms.';

// De syv ydelsessider. Én kilde til footer, forside og tests. Etiketten er sidens korte navn i menuer.
export const SERVICE_PAGES: { slug: string; label: string }[] = [
  { slug: 'ansaettelseskontrakt', label: 'Ansættelseskontrakt' },
  { slug: 'advarsel-opsigelse', label: 'Opsigelse af medarbejder' },
  { slug: 'fratraedelsesaftale', label: 'Fratrædelsesaftale' },
  { slug: 'konkurrenceklausul', label: 'Konkurrenceklausul' },
  { slug: 'databehandleraftale', label: 'Databehandleraftale' },
  { slug: 'samarbejdsaftale', label: 'Samarbejdsaftale' },
  { slug: 'ejeraftale', label: 'Ejeraftale' },
];
