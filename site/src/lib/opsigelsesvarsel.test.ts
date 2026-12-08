import { describe, it, expect } from 'vitest';
import { beregn } from './opsigelsesvarsel';

const ag = (ansat: string, opsagt: string, proevetidMdr = 0) => beregn({ part: 'arbejdsgiver', ansat, opsagt, proevetidMdr });

describe('opsigelsesvarsel, arbejdsgiver', () => {
  it('1 måned i de første 6 måneder', () => {
    const r = ag('2026-01-01', '2026-05-20');
    expect(r.ok && [r.varselTekst, r.fratraedelse]).toEqual(['1 måned', '2026-06-30']);
  });
  it('3 måneder, når fratrædelse med 1 måned ville ligge efter 6 måneder', () => {
    const r = ag('2026-01-15', '2026-06-10');
    expect(r.ok && [r.varselTekst, r.fratraedelse]).toEqual(['3 måneder', '2026-09-30']);
  });
  it('sidens eksempel: opsagt efter 2 år og 9 måneder giver 4 måneder', () => {
    const r = ag('2020-01-01', '2022-09-30');
    expect(r.ok && [r.varselTekst, r.fratraedelse]).toEqual(['4 måneder', '2023-01-31']);
  });
  it('lige under 2 år og 9 måneder giver 3 måneder', () => {
    const r = ag('2020-01-01', '2022-08-31');
    expect(r.ok && [r.varselTekst, r.fratraedelse]).toEqual(['3 måneder', '2022-11-30']);
  });
  it('5 og 6 måneder ved lang ansættelse, aldrig over 6', () => {
    const r5 = ag('2018-01-01', '2024-01-15');
    expect(r5.ok && r5.varselTekst).toBe('5 måneder');
    const r6 = ag('2010-03-01', '2026-12-08');
    expect(r6.ok && [r6.varselTekst, r6.fratraedelse]).toEqual(['6 måneder', '2027-06-30']);
  });
  it('§ 2 a: 1 måneds løn efter 12 år og 3 efter 17 år ved fratrædelsen', () => {
    const a = ag('2014-01-01', '2026-06-15');
    expect(a.ok && a.godtgoerelse2a).toBe(1);
    const b = ag('2009-01-01', '2026-06-15');
    expect(b.ok && b.godtgoerelse2a).toBe(3);
    const c = ag('2016-01-01', '2026-06-15');
    expect(c.ok && c.godtgoerelse2a).toBe(0);
  });
  it('§ 2 b gælder efter 1 års ansættelse på opsigelsestidspunktet', () => {
    expect((ag('2025-12-08', '2026-12-08') as any).saglighed2b).toBe(true);
    expect((ag('2025-12-09', '2026-12-08') as any).saglighed2b).toBe(false);
  });
  it('prøvetid: 14 dage, ikke til månedsudgang', () => {
    const r = ag('2026-01-01', '2026-03-10', 3);
    expect(r.ok && [r.varselTekst, r.fratraedelse, r.proevetid]).toEqual(['14 dage', '2026-03-24', true]);
  });
  it('prøvetid: kan de 14 dage ikke rummes i prøvetiden, gælder det almindelige varsel', () => {
    const r = ag('2026-01-01', '2026-03-20', 3);
    expect(r.ok && [r.varselTekst, r.fratraedelse, r.proevetid]).toEqual(['1 måned', '2026-04-30', false]);
  });
  it('ansat den 31.: 6-måneders-grænsen følger den klippede dato', () => {
    const r = ag('2026-03-31', '2026-08-31');
    expect(r.ok && [r.varselTekst, r.fratraedelse]).toEqual(['1 måned', '2026-09-30']);
  });
  it('efter prøvetidens sidste dag gælder det almindelige varsel', () => {
    const r = ag('2026-01-01', '2026-04-01', 3);
    expect(r.ok && [r.varselTekst, r.proevetid]).toEqual(['1 måned', false]);
  });
  it('fratrædelse og seneste dag følger kalendermåneder', () => {
    const r = ag('2021-02-28', '2026-02-02');
    expect(r.ok && [r.fratraedelse, r.senesteDagForSammeFratraedelse]).toEqual(['2026-06-30', '2026-02-28']);
  });
});

describe('opsigelsesvarsel, medarbejder og fejl', () => {
  it('medarbejderen i prøvetiden: intet lovbestemt varsel', () => {
    const r = beregn({ part: 'medarbejder', ansat: '2026-01-01', opsagt: '2026-02-10', proevetidMdr: 3 });
    expect(r.ok && [r.varselTekst, r.fratraedelse]).toEqual(['Intet lovbestemt varsel', '2026-02-10']);
  });
  it('medarbejderen: 1 måned til udgangen af en måned', () => {
    const r = beregn({ part: 'medarbejder', ansat: '2015-01-01', opsagt: '2026-12-08', proevetidMdr: 0 });
    expect(r.ok && [r.varselTekst, r.fratraedelse, r.godtgoerelse2a]).toEqual(['1 måned', '2027-01-31', 0]);
  });
  it('afviser ugyldige datoer', () => {
    expect(beregn({ part: 'arbejdsgiver', ansat: '2026-02-30', opsagt: '2026-03-01', proevetidMdr: 0 }).ok).toBe(false);
    expect(ag('2026-05-01', '2026-04-01').ok).toBe(false);
  });
});
