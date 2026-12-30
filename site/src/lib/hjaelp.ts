// Alle forbrugere bruger de offentlige lister nedenfor, aldrig rå JSON.
export const PRIVAT_AABEN = false;
export const ERHVERV_GRUPPER = {
  krav: 'Krav og regninger', myndighed: 'Myndigheder og bank', regler: 'Nye regler',
  forebyg: 'Før det bliver dyrt', digital: 'Domæner, konti og rettigheder',
};
export const PRIVAT_GRUPPER = {
  bolig: 'Bolig', koeb: 'Køb', arbejde: 'Arbejde', penge: 'Penge', familie: 'Familie',
};
export type Hjaelpespor = {
  slug: string; maalgruppe: 'erhverv' | 'privat'; gruppe: string;
  navn: string; kort: string; title: string; description: string; h1: string; lede: string;
  pris: number; enhed: 'kr.'; prisnavn: string; faar: string[]; send: string[];
  afsnit: { h: string; p: string[]; punkter?: string[] }[];
  betaler_sig_ikke: string; frist: string | null;
  faq: { q: string; a: string }[]; kilder: { title: string; href: string }[];
  soegeord: string[]; klar: boolean; mangler: string | null;
};

export function loadHjaelp(files: Record<string, string>): Hjaelpespor[] {
  const slugs = new Set<string>();
  return Object.entries(files).map(([file, raw]) => {
    const fail = (field: string, reason: string): never => { throw new Error(`Hjælpespor ${file}: ${field}: ${reason}`); };
    const obj = (value: unknown, field: string): Record<string, unknown> => {
      if (!value || typeof value !== 'object' || Array.isArray(value)) fail(field, 'skal være et objekt');
      return value as Record<string, unknown>;
    };
    const text = (value: unknown, field: string, max = Infinity) => {
      if (typeof value !== 'string' || !value.trim() || value.length > max) fail(field, `skal være tekst på 1–${max === Infinity ? 'flere' : max} tegn`);
    };
    const list = (value: unknown, field: string, min: number, max = Infinity): unknown[] => {
      if (!Array.isArray(value) || value.length < min || value.length > max) fail(field, `skal have ${min}–${max} elementer`);
      return value as unknown[];
    };
    const texts = (value: unknown, field: string, min: number, max = Infinity) => list(value, field, min, max).forEach((v, i) => text(v, `${field}[${i}]`));
    const keys = (value: Record<string, unknown>, required: string[], field: string, optional: string[] = []) => {
      for (const key of required) if (!(key in value)) fail(`${field}${key}`, 'mangler');
      for (const key of Object.keys(value)) if (![...required, ...optional].includes(key)) fail(`${field}${key}`, 'ukendt felt');
    };
    let parsed: unknown;
    try { parsed = JSON.parse(raw.replace(/^\uFEFF/, '')); } catch { fail('JSON', 'kan ikke læses som gyldig JSON'); }
    const data = obj(parsed, 'JSON');
    keys(data, ['slug', 'maalgruppe', 'gruppe', 'navn', 'kort', 'title', 'description', 'h1', 'lede', 'pris', 'enhed', 'prisnavn', 'faar', 'send', 'afsnit', 'betaler_sig_ikke', 'frist', 'faq', 'kilder', 'soegeord', 'klar', 'mangler'], '');
    for (const field of ['slug', 'navn', 'h1', 'lede', 'prisnavn', 'betaler_sig_ikke']) text(data[field], field);
    for (const [field, max] of [['title', 60], ['description', 155], ['kort', 90]] as const) text(data[field], field, max);
    const slug = data.slug as string;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || file.split(/[\\/]/).pop() !== `${slug}.json` || slug === 'privat') fail('slug', 'skal være små bogstaver uden æøå og svare til filnavnet; privat er reserveret');
    if (slugs.has(slug)) fail('slug', `dublet: ${slug}`);
    slugs.add(slug);
    if (data.maalgruppe !== 'erhverv' && data.maalgruppe !== 'privat') fail('maalgruppe', 'skal være erhverv eller privat');
    const groups = data.maalgruppe === 'erhverv' ? ERHVERV_GRUPPER : PRIVAT_GRUPPER;
    if (typeof data.gruppe !== 'string' || !Object.hasOwn(groups, data.gruppe)) fail('gruppe', 'ugyldig gruppe for målgruppen');
    if (typeof data.pris !== 'number' || !Number.isFinite(data.pris) || data.pris <= 0) fail('pris', 'skal være ét positivt tal');
    if (data.enhed !== 'kr.') fail('enhed', 'skal være kr.');
    if (typeof data.klar !== 'boolean') fail('klar', 'skal være true eller false');
    if (data.klar ? data.mangler !== null : typeof data.mangler !== 'string' || !data.mangler.trim()) fail('mangler', 'skal være null for klare spor og en begrundelse for øvrige spor');
    if (data.frist !== null) text(data.frist, 'frist');
    texts(data.faar, 'faar', 3, 5); texts(data.send, 'send', 2, 5); texts(data.soegeord, 'soegeord', 3, 6);
    list(data.afsnit, 'afsnit', 2, 3).forEach((value, i) => {
      const field = `afsnit[${i}].`, section = obj(value, field);
      keys(section, ['h', 'p'], field, ['punkter']); text(section.h, `${field}h`); texts(section.p, `${field}p`, 1);
      if (section.punkter !== undefined) texts(section.punkter, `${field}punkter`, 1);
    });
    list(data.faq, 'faq', 3, 4).forEach((value, i) => {
      const field = `faq[${i}].`, faq = obj(value, field);
      keys(faq, ['q', 'a'], field); text(faq.q, `${field}q`); text(faq.a, `${field}a`);
    });
    list(data.kilder, 'kilder', 2, 5).forEach((value, i) => {
      const field = `kilder[${i}].`, source = obj(value, field);
      keys(source, ['title', 'href'], field); text(source.title, `${field}title`); text(source.href, `${field}href`);
      try { if (new URL(source.href as string).protocol !== 'https:') fail(`${field}href`, 'skal være en https-adresse'); }
      catch { fail(`${field}href`, 'skal være en gyldig https-adresse'); }
    });
    return data as Hjaelpespor;
  }).sort((a, b) => a.navn.localeCompare(b.navn, 'da'));
}

export const visibleHjaelp = (all: Hjaelpespor[], privatAaben = PRIVAT_AABEN) => all.filter(s => s.klar && (s.maalgruppe === 'erhverv' || privatAaben));
export const hjaelpPaths = (all: Hjaelpespor[], privatAaben = PRIVAT_AABEN) => visibleHjaelp(all, privatAaben).map(spor => ({ params: { slug: spor.slug }, props: { spor } }));
export const hjaelpPrice = (s: Hjaelpespor) => `${s.pris.toLocaleString('da-DK')} ${s.enhed} ${s.maalgruppe === 'privat' ? 'inkl.' : 'ekskl.'} moms`;
export const hjaelpHref = (s: Hjaelpespor) => `/kontakt/?pakke=${s.slug}`;

// raw giver også JSON-syntaksfejl en besked med filnavnet fra vores validator.
const all = loadHjaelp(import.meta.glob('../data/hjaelp/*.json', { query: '?raw', import: 'default', eager: true }) as Record<string, string>);
export const HJAELP = visibleHjaelp(all);
export const ERHVERV_SPOR = HJAELP.filter(s => s.maalgruppe === 'erhverv');
export const PRIVATE_SPOR = HJAELP.filter(s => s.maalgruppe === 'privat');
