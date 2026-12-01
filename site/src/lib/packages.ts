// Pakker (KRAV.md). Priser er endelige; ingen leveringstid, før ejeren har bekræftet den.
export type Pkg = { slug: string; k: 'jura' | 'ai'; n: string; p: string; area: string; problem: string; omfang: string; leverance: string; note?: string };

export const PACKAGES: Pkg[] = [
  {
    slug: 'kontrakt-tjek', k: 'jura', n: 'Kontrakt-tjek', p: '2.495', area: 'Kontrakter',
    problem: 'Du skal underskrive en leverandør- eller kundeaftale og ved ikke, hvad i den der kan koste dig.',
    omfang: 'Én afgrænset standardaftale, fx en leverandøraftale eller en samarbejdsaftale.',
    leverance: 'En risikovurdering med de klausuler, der bør rettes, og konkrete rettelsesforslag.',
  },
  {
    slug: 'ansaettelsespakke', k: 'jura', n: 'Ansættelsespakke', p: '3.995', area: 'Ansættelse',
    problem: 'Du skal ansætte, og kontrakten er enten forældet eller skrevet af en, der ikke kender jeres virksomhed.',
    omfang: 'Én ansættelseskontrakt og de centrale vilkår omkring den.',
    leverance: 'En tilpasset ansættelseskontrakt og en gennemgang af de centrale vilkår.',
  },
  {
    slug: 'ai-regler', k: 'ai', n: 'AI-regler for medarbejdere', p: '6.495', area: 'AI-regler for medarbejdere',
    problem: 'Medarbejderne bruger allerede AI, men ingen har sagt, hvad der må gå ind i værktøjerne.',
    omfang: 'Hele virksomheden: ét sæt regler, som alle kan følge.',
    leverance: 'AI-politik, retningslinjer for data og 1 times undervisning af medarbejderne.',
    note: 'Praktisk risikoreduktion, ikke «lovpligtig dokumentation».',
  },
];

export const packageBySlug = (s: string) => PACKAGES.find(p => p.slug === s);
