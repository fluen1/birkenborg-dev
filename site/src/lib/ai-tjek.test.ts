import { describe, it, expect } from 'vitest';
import { questions, visibleQuestions, evaluate, criticalFlags, toLeadMessage } from './ai-tjek';

const best: Record<string, string> = {
  brug: 'mange', overblik: 'ja', konti: 'betalt', data: 'aldrig', politik: 'ja', instruktion: 'ja',
  dba: 'ja', hr: 'nej', kunder: 'ingen', udadtil: 'nej', kontrol: 'altid', ansvar: 'udpeget',
};

describe('ai-tjek scoring', () => {
  it('har 12 spørgsmål med unikke id og gyldige point', () => {
    expect(questions).toHaveLength(12);
    expect(new Set(questions.map((q) => q.id)).size).toBe(12);
    for (const q of questions) {
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.options.some((o) => o.score === 0)).toBe(true);
    }
  });
  it('bedste svar giver grønt og ingen risici', () => {
    const r = evaluate(best);
    expect(r.level).toBe('groen');
    expect(r.topRisks).toHaveLength(0);
  });
  it('ét svar med 2 point giver gult', () => {
    const r = evaluate({ ...best, politik: 'nej' });
    expect(r.level).toBe('gul');
    expect(r.topRisks[0].id).toBe('politik');
  });
  it('kritiske forhold giver rødt alene', () => {
    expect(evaluate({ ...best, hr: 'ja' }).level).toBe('roed');
    expect(evaluate({ ...best, data: 'foelsomme' }).level).toBe('roed');
    expect(evaluate({ ...best, kunder: 'usikker' }).level).toBe('roed');
    expect(criticalFlags({ ...best, data: 'jaevnligt', konti: 'privat' })).toContain('konti');
  });
  it('mange mellemstore svar summerer til rødt', () => {
    const mid: Record<string, string> = { ...best, overblik: 'nej', konti: 'ved-ikke', data: 'jaevnligt', politik: 'nej', instruktion: 'nej', dba: 'nogle', kunder: 'ikke-tjekket', udadtil: 'ugennemgaaet', kontrol: 'sjaeldent', ansvar: 'ingen' };
    expect(evaluate(mid).level).toBe('roed');
  });
  it('top 3 sorteres med kritiske forhold først og er højst 3', () => {
    const r = evaluate({ ...best, politik: 'nej', instruktion: 'nej', hr: 'ja', kontrol: 'sjaeldent' });
    expect(r.topRisks).toHaveLength(3);
    expect(r.topRisks[0].id).toBe('hr');
  });
  it('ingen AI-brug springer brugsafhængige spørgsmål over', () => {
    const vis = visibleQuestions({ brug: 'ingen' });
    expect(vis.length).toBeLessThan(12);
    expect(vis.find((q) => q.id === 'data')).toBeUndefined();
    expect(evaluate({ brug: 'ingen', overblik: 'ja', politik: 'ja', instruktion: 'ja', ansvar: 'udpeget' }).level).toBe('groen');
  });
  it('lead-besked angiver samtykke og aldrig «lovpligtig dokumentation»', () => {
    const r = evaluate({ ...best, politik: 'nej' });
    expect(toLeadMessage(best, r, false)).toContain('nej, send kun resultatet');
    expect(toLeadMessage(best, r, true)).toContain('Samtykke til opfølgning på mail: ja');
    const all = JSON.stringify(questions) + JSON.stringify(r);
    expect(all.toLowerCase()).not.toContain('lovpligtig dokumentation');
  });
});
