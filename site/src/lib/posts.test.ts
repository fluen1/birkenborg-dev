import { describe, expect, it } from 'vitest';
import { AI_BOX, AI_BOX_PARTS, articlePkgOf, dkDateYear, postsForService, servicePageOf, servicePkgOf, servicePkgsOf, slugify, topicOf } from './posts';
import { SERVICE_PAGES, packageBySlug } from './packages';

const post = (title: string, tags: string[] = []) => ({ id: 'x.md', data: { title, tags, publish_at: new Date('2026-05-12'), status: 'published' } }) as any;

describe('topicOf', () => {
  it('lægger ikke Nybolig-sagen under AI-aftaler', () => {
    expect(topicOf(post('Nybolig fjerner Koglen fra salgsfotos', ['ai', 'ejendomsmægler']))).toBe('andet');
  });
  it('bruger ikke det løse tag «ai» som emne', () => {
    expect(topicOf(post('Uddannelse til at bruge værktøjer', ['ai', 'uddannelse']))).toBe('andet');
  });
  it('rammer fagområderne på titlen', () => {
    expect(topicOf(post('Ledelsesrettens grænser'))).toBe('ansaettelse');
    expect(topicOf(post('Whistleblowerordning: en død postkasse'))).toBe('gdpr');
    expect(topicOf(post('Force majeure-klausulen'))).toBe('kontrakter');
    expect(topicOf(post('Kan AI indgå aftaler?'))).toBe('ai');
  });
});

describe('servicePkgOf', () => {
  it('peger artikler på den matchende ydelsesside', () => {
    expect(servicePkgOf(post('Kundeklausuler og konkurrenceklausuler: hvad der skal til'))).toBe('konkurrenceklausul');
    expect(servicePkgOf(post('Ejeraftale i anpartsselskab'))).toBe('ejeraftale');
    expect(servicePkgOf(post('Bortvisning: grundlaget holder oftere end du tror'))).toBe('advarsel-opsigelse');
    expect(servicePkgOf(post('Ledelsesrettens grænser: hvor meget kan du ændre'))).toBe('advarsel-opsigelse');
    expect(servicePkgOf(post('GDPR og AI i klinikker'))).toBe('databehandleraftale');
    expect(servicePkgOf(post('Eksklusivaftale med leverandør'))).toBe('samarbejdsaftale');
  });
  it('har en ydelsesside for hver match', () => {
    for (const slug of ['konkurrenceklausul', 'ejeraftale', 'fratraedelsesaftale', 'advarsel-opsigelse', 'databehandleraftale', 'samarbejdsaftale', 'ansaettelseskontrakt']) {
      expect(packageBySlug(slug)?.page, slug).toMatch(/^\/[a-z-]+\/$/);
    }
  });
  it('lader andre artikler være', () => {
    expect(servicePkgOf(post('Nybolig fjerner Koglen fra salgsfotos'))).toBeUndefined();
    expect(servicePkgOf(post('Moms ved salg af fast ejendom'))).toBeUndefined();
  });
  it('matcher de nye regler: holding til ejeraftale, lejeret og force majeure til kontrakt-tjek', () => {
    expect(servicePkgOf(post('Holdingselskab: hvornår giver strukturen mening'))).toBe('ejeraftale');
    expect(servicePkgOf(post('Afståelsesret i erhvervslejemål'))).toBe('kontrakt-tjek');
    expect(servicePkgOf(post('Force majeure-klausulen'))).toBe('kontrakt-tjek');
    expect(servicePkgOf(post('Medarbejdere bruger AI-værktøjer'))).toBe('ansaettelseskontrakt');
    expect(servicePkgsOf(post('Ledelsesrettens grænser'))).toContain('ansaettelseskontrakt');
  });
  it('har en side til hver ydelsesside og til kontrakt-tjek', () => {
    for (const { slug } of SERVICE_PAGES) expect(servicePageOf(slug), slug).toMatch(/^\/[a-z-]+\/$/);
    expect(servicePageOf('kontrakt-tjek')).toBe('/raadgivning/');
  });
  it('finder artikler baglæns for en ydelse, hovedmatch først og højst limit', () => {
    const a = { ...post('Ejeraftale i ApS'), id: 'a.md' };
    const b = { ...post('Kundeklausuler og konkurrenceklausuler'), id: 'b.md' };
    const c = { ...post('Holdingselskab'), id: 'c.md' };
    const out = postsForService([a, b, c], 'ejeraftale', 2);
    expect(out.length).toBe(2);
    expect(postsForService([a, b, c], 'konkurrenceklausul')[0]).toBe(b);
    expect(postsForService([a, b, c], 'databehandleraftale')).toEqual([]);
  });
});

describe('articlePkgOf', () => {
  it('bruger det tilbud, artiklen selv linker til', () => {
    expect(articlePkgOf('x [bestil](/kontakt/?pakke=startpakke-aps) y')).toBe('startpakke-aps');
    expect(articlePkgOf('[a](https://birkenborg.dev/kontakt/?pakke=ejerbog). Slut.')).toBe('ejerbog');
  });
  it('springer afklaring, ukendte og manglende over', () => {
    expect(articlePkgOf('/kontakt/?pakke=afklaring /kontakt/?pakke=findes-ikke')).toBeUndefined();
    expect(articlePkgOf(undefined)).toBeUndefined();
  });
});

describe('tekster', () => {
  it('viser årstal i datoer', () => {
    expect(dkDateYear(new Date('2026-05-12T10:00:00'))).toBe('12. maj 2026');
  });
  it('AI-boksens dele giver den samlede tekst', () => {
    expect(AI_BOX_PARTS.join('')).toBe(AI_BOX);
  });
});

describe('slugify', () => {
  it('translittererer æ, ø og å i stedet for at fjerne dem', () => {
    expect(slugify('Hvad koster en AI-agent? En ærlig prisguide for små virksomheder')).toBe('hvad-koster-en-ai-agent-en-aerlig-prisguide-for-smaa-virksomheder');
    expect(slugify('Ansvarsbegrænsning: løsøre på årsbasis')).toBe('ansvarsbegraensning-loesoere-paa-aarsbasis');
  });
  it('fjerner andre diakritika og tegn', () => {
    expect(slugify('Café Müller & Søn')).toBe('cafe-muller-soen');
    expect(slugify('W&I-forsikring')).toBe('wi-forsikring');
  });
  it('kapper ved ordgrænse', () => {
    expect(slugify('aaa bbb ccc', 9)).toBe('aaa-bbb');
  });
});
