// Opsigelsesvarsel for funktionærer (funktionærlovens §§ 2, 2 a og 2 b). Ren logik uden DOM, så den kan testes.
// Datoer håndteres som kalenderdatoer (UTC-midnat), aldrig med klokkeslæt.

export type Part = 'arbejdsgiver' | 'medarbejder';

export interface Input {
  part: Part;
  ansat: string;        // ÅÅÅÅ-MM-DD, første ansættelsesdag
  opsagt: string;       // ÅÅÅÅ-MM-DD, den dag opsigelsen kommer frem til modtageren
  proevetidMdr: number; // 0 = ingen skriftligt aftalt prøvetid, ellers 1-3
}

export interface Resultat {
  ok: true;
  varselTekst: string;       // fx «3 måneder» eller «14 dage»
  fratraedelse: string;      // ÅÅÅÅ-MM-DD
  ianciennitetVedFratraedelse: { aar: number; mdr: number };
  regel: string;             // kort lovhenvisning
  forklaring: string;
  proevetid: boolean;
  godtgoerelse2a: 0 | 1 | 3; // måneders løn efter § 2 a (kun arbejdsgiverens opsigelse)
  saglighed2b: boolean;      // ansat mindst 1 år på opsigelsestidspunktet (kun arbejdsgiverens opsigelse)
  graensetilfaelde: boolean; // tæt på en grænse, hvor en dag kan ændre resultatet
  senesteDagForSammeFratraedelse: string | null; // sidste dag opsigelsen kan komme frem med samme fratrædelse
}

export interface Fejl { ok: false; fejl: string }

const D = (s: string): Date | null => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [y, m, d] = s.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? t : null;
};
export const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + n));
// Samme dato k måneder senere; findes dagen ikke (31. i en kort måned), bruges månedens sidste dag.
export const addMonths = (d: Date, k: number) => {
  const y = d.getUTCFullYear(), m = d.getUTCMonth() + k, day = d.getUTCDate();
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(day, last)));
};
// Sidste dag i måneden k måneder efter d's måned.
export const endOfMonthAfter = (d: Date, k: number) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + k + 1, 0));

// Har ansættelsen på dato f varet mindst k hele måneder? (ansat 1/1, f = 30/6 → 6 hele måneder)
const fuldeMdr = (start: Date, f: Date, k: number) => f.getTime() >= addDays(addMonths(start, k), -1).getTime();

export function anciennitet(start: Date, f: Date) {
  let mdr = 0;
  while (fuldeMdr(start, f, mdr + 1)) mdr++;
  return { aar: Math.floor(mdr / 12), mdr: mdr % 12 };
}

const mdrTekst = (n: number) => (n === 1 ? '1 måned' : `${n} måneder`);

export function beregn(inp: Input): Resultat | Fejl {
  const start = D(inp.ansat), opsagt = D(inp.opsagt);
  if (!start) return { ok: false, fejl: 'Angiv en gyldig ansættelsesdato.' };
  if (!opsagt) return { ok: false, fejl: 'Angiv en gyldig dato for opsigelsen.' };
  if (opsagt < start) return { ok: false, fejl: 'Opsigelsen kan ikke ligge før ansættelsens start.' };
  const p = Math.max(0, Math.min(3, Math.floor(inp.proevetidMdr || 0)));

  // Prøvetid: opsigelsen skal komme frem senest på prøvetidens sidste dag (§ 2, stk. 5).
  const proeveSlut = p > 0 ? addDays(addMonths(start, p), -1) : null;
  if (proeveSlut && opsagt <= proeveSlut) {
    const f = addDays(opsagt, 14);
    return {
      ok: true, varselTekst: '14 dage', fratraedelse: iso(f), ianciennitetVedFratraedelse: anciennitet(start, f),
      regel: 'Funktionærlovens § 2, stk. 5 (prøvetid)',
      forklaring: `Opsigelsen kommer frem i den aftalte prøvetid (til og med ${iso(proeveSlut)}). Varslet er 14 dage, og fratrædelsen behøver ikke ligge ved en månedsudgang.`,
      proevetid: true, godtgoerelse2a: 0, saglighed2b: false,
      graensetilfaelde: (proeveSlut.getTime() - opsagt.getTime()) / 864e5 < 7,
      senesteDagForSammeFratraedelse: null,
    };
  }

  const senesteSamme = iso(endOfMonthAfter(opsagt, 0));

  if (inp.part === 'medarbejder') {
    const f = endOfMonthAfter(opsagt, 1);
    return {
      ok: true, varselTekst: '1 måned', fratraedelse: iso(f), ianciennitetVedFratraedelse: anciennitet(start, f),
      regel: 'Funktionærlovens § 2, stk. 4',
      forklaring: 'Funktionæren kan opsige med 1 måneds varsel til fratræden ved udgangen af en måned, uanset ansættelsestiden. Kontrakten kan give et længere varsel.',
      proevetid: false, godtgoerelse2a: 0, saglighed2b: false, graensetilfaelde: false, senesteDagForSammeFratraedelse: senesteSamme,
    };
  }

  // Arbejdsgiver: 1 måned i de første 6 måneder, ellers 3 måneder + 1 for hver 3 år, højst 6 (§ 2, stk. 2 og 3).
  // Ansættelsestiden regnes frem til fratrædelsen, så varslet findes ved at prøve opad, til det er stabilt.
  // «De første 6 måneder»: fratræden senest dagen før 6-måneders-dagen (ansat 1/1 → senest 30/6).
  const seksMdr = addDays(addMonths(start, 6), -1);
  let n: number, f: Date;
  const f1 = endOfMonthAfter(opsagt, 1);
  if (f1 <= seksMdr) { n = 1; f = f1; }
  else {
    n = 3;
    for (;;) {
      f = endOfMonthAfter(opsagt, n);
      const trin = [36, 72, 108].filter((k) => fuldeMdr(start, f, k)).length;
      const nn = Math.min(6, 3 + trin);
      if (nn === n) break;
      n = nn;
    }
  }
  // Grænsetilfælde: ville en opsigelse en måned tidligere eller senere give et andet varsel?
  const naboN = (d: Date) => {
    const g1 = endOfMonthAfter(d, 1);
    if (g1 <= seksMdr) return 1;
    let m = 3;
    for (;;) { const g = endOfMonthAfter(d, m); const nn = Math.min(6, 3 + [36, 72, 108].filter((k) => fuldeMdr(start, g, k)).length); if (nn === m) return m; m = nn; }
  };
  const graense = naboN(addMonths(opsagt, -1)) !== n || naboN(addMonths(opsagt, 1)) !== n;
  const anc = anciennitet(start, f);
  const mdrIAlt = anc.aar * 12 + anc.mdr;
  return {
    ok: true, varselTekst: mdrTekst(n), fratraedelse: iso(f), ianciennitetVedFratraedelse: anc,
    regel: n === 1 ? 'Funktionærlovens § 2, stk. 2, nr. 1' : 'Funktionærlovens § 2, stk. 2 og 3',
    forklaring: n === 1
      ? 'Fratrædelsen ligger inden for de første 6 måneder af ansættelsen, så varslet er 1 måned til udgangen af en måned.'
      : `Ansættelsestiden ved fratrædelsen er ${anc.aar} år og ${anc.mdr} måneder. Varslet er 3 måneder, forhøjet med 1 måned for hvert tredje ansættelsesår, dog højst 6 måneder. Fratrædelsen sker ved udgangen af en måned.`,
    proevetid: false,
    godtgoerelse2a: mdrIAlt >= 204 ? 3 : mdrIAlt >= 144 ? 1 : 0,
    saglighed2b: fuldeMdr(start, opsagt, 12),
    graensetilfaelde: graense,
    senesteDagForSammeFratraedelse: senesteSamme,
  };
}
