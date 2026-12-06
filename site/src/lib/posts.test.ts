import { describe, expect, it } from 'vitest';
import { AI_BOX, AI_BOX_PARTS, dkDateYear, slugify, topicOf } from './posts';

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
