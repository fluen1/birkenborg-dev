import { describe, expect, it } from 'vitest';
import { loadHjaelp, visibleHjaelp, hjaelpPaths, hjaelpPrice } from './hjaelp';

// Testdata bliver her, aldrig blandt holdenes indholdsfiler.
export const fixture = (overrides: Record<string, unknown> = {}) => ({
  slug: 'test-krav', maalgruppe: 'erhverv', gruppe: 'krav', navn: 'Et krav',
  kort: 'Et svar på et krav.', title: 'Krav: få et svar', description: 'Vurdering til 1.495 kr.',
  h1: 'Har I fået et krav?', lede: 'Få kravet vurderet. I får et svarudkast.',
  pris: 1495, enhed: 'kr.', prisnavn: 'Vurdering og svarudkast',
  faar: ['Vurdering', 'Svarudkast', 'Næste skridt'], send: ['Kravet', 'Aftalen'],
  afsnit: [{ h: 'Kravet', p: ['Vi ser på kravet.'] }, { h: 'Svaret', p: ['I får et udkast.'], punkter: ['Et svar'] }],
  betaler_sig_ikke: 'Hvis kravet er mindre end prisen.', frist: null,
  faq: [{ q: 'Hvad får I?', a: 'Et svar.' }, { q: 'Hvornår?', a: 'Efter aftale.' }, { q: 'Hvad koster det?', a: '1.495 kr.' }],
  kilder: [{ title: 'Kilde A', href: 'https://example.org/a' }, { title: 'Kilde B', href: 'https://example.org/b' }],
  soegeord: ['krav', 'regning', 'svar'], klar: true, mangler: null,
  ...overrides,
});
const load = (data: unknown) => loadHjaelp({ '/data/test-krav.json': JSON.stringify(data) });

describe('hjælpespor: kontrakt og fejl ved bygning', () => {
  it('indlæser hele formatet, også valgfrie punkter og frist', () => {
    expect(load(fixture({ frist: 'Svar inden fredag.' }))[0].frist).toBe('Svar inden fredag.');
    expect(hjaelpPrice(load(fixture())[0])).toBe('1.495 kr. ekskl. moms');
    expect(hjaelpPrice(load(fixture({ maalgruppe: 'privat', gruppe: 'bolig' }))[0])).toBe('1.495 kr. inkl. moms');
  });
  it('tåler at andre hold endnu ikke har afleveret filer', () => expect(loadHjaelp({})).toEqual([]));
  it('giver filnavn og læsbar fejl ved ugyldig JSON', () => {
    expect(() => loadHjaelp({ '/data/fejl.json': '{' })).toThrow(/fejl.json.*JSON/);
  });
  it.each([
    ['title', 'x'.repeat(61)], ['description', 'x'.repeat(156)], ['kort', 'x'.repeat(91)],
    ['slug', 'andet'], ['gruppe', 'ukendt'], ['maalgruppe', 'alle'], ['pris', -1],
    ['pris', '1495'], ['klar', 'true'], ['navn', ' '], ['enhed', 'EUR'],
    ['faar', ['kun et punkt']], ['send', []], ['afsnit', [{ h: 'Et', p: [] }]],
    ['faq', [{ q: 'Et?', a: '' }]], ['kilder', [{ title: 'A', href: 'javascript:alert(1)' }]],
    ['soegeord', []], ['frist', 123], ['mangler', 'Mangler noget'],
  ])('afviser ugyldigt %s med fil og felt', (key, value) => {
    expect(() => load(fixture({ [key]: value }))).toThrow(new RegExp(`test-krav.json.*${key}`));
  });
  it('afviser manglende og ukendte felter', () => {
    const data = fixture(); delete (data as Partial<typeof data>).title;
    expect(() => load(data)).toThrow(/title/);
    expect(() => load(fixture({ ekstra: true }))).toThrow(/ekstra/);
  });
  it('afviser grupper fra den anden målgruppe og tom begrundelse for ikke-klare spor', () => {
    expect(() => load(fixture({ maalgruppe: 'privat' }))).toThrow(/gruppe/);
    expect(() => load(fixture({ klar: false }))).toThrow(/mangler/);
  });
  it('afviser dubletter, selv i forskellige mapper', () => {
    expect(() => loadHjaelp({ '/a/test-krav.json': JSON.stringify(fixture()), '/b/test-krav.json': JSON.stringify(fixture()) })).toThrow(/dublet.*test-krav/i);
  });
  it('accepterer grænserne for metadata', () => {
    expect(load(fixture({ title: 'x'.repeat(60), description: 'x'.repeat(155), kort: 'x'.repeat(90) }))).toHaveLength(1);
  });
});

describe('offentlige spor: sider, oversigter og bestilling bruger samme filter', () => {
  const all = loadHjaelp(Object.fromEntries([
    fixture(), fixture({ slug: 'privat-test', navn: 'Bolig', maalgruppe: 'privat', gruppe: 'bolig' }),
    fixture({ slug: 'ikke-klar', klar: false, mangler: 'Afventer tilladelse' }),
    fixture({ slug: 'privat-ikke-klar', maalgruppe: 'privat', gruppe: 'penge', klar: false, mangler: 'Afventer tilladelse' }),
  ].map(data => [`/data/${data.slug}.json`, JSON.stringify(data)])));
  it('skjuler både private og ikke-klare spor som standard', () => {
    expect(visibleHjaelp(all).map(s => s.slug)).toEqual(['test-krav']);
    expect(hjaelpPaths(all)).toEqual([{ params: { slug: 'test-krav' }, props: { spor: all.find(s => s.slug === 'test-krav') } }]);
  });
  it('åbner kun klare private spor, når kontakten slås til', () => {
    expect(visibleHjaelp(all, true).map(s => s.slug)).toEqual(['privat-test', 'test-krav']);
    expect(hjaelpPaths(all, true).map(p => p.params.slug)).toEqual(['privat-test', 'test-krav']);
  });
});
