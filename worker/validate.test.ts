import { describe, it, expect } from 'vitest';
import { validateMessages, validateCvr, validateLead } from './validate';

describe('validateMessages', () => {
  it('accepterer en enkelt user-besked', () => {
    const result = validateMessages([{ role: 'user', content: 'hej' }]);
    expect(result.ok).toBe(true);
  });

  it('accepterer alternerende user/assistant tråd', () => {
    const result = validateMessages([
      { role: 'user', content: 'hej' },
      { role: 'assistant', content: 'hej selv' },
      { role: 'user', content: 'hvad så' },
    ]);
    expect(result.ok).toBe(true);
  });

  it('afviser hvis ikke array', () => {
    const result = validateMessages('hej');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/array/);
  });

  it('afviser tom array', () => {
    const result = validateMessages([]);
    expect(result.ok).toBe(false);
  });

  it('afviser hvis flere end 10 turns', () => {
    const messages = Array.from({ length: 11 }, (_, i) => ({
      role: i % 2 === 0 ? 'user' : 'assistant',
      content: 'x',
    }));
    const result = validateMessages(messages);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/10 turns/);
  });

  it('afviser content over 2000 tegn', () => {
    const result = validateMessages([
      { role: 'user', content: 'a'.repeat(2001) },
    ]);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/2000/);
  });

  it('accepterer content præcis på 2000 tegn', () => {
    const result = validateMessages([
      { role: 'user', content: 'a'.repeat(2000) },
    ]);
    expect(result.ok).toBe(true);
  });

  it('afviser tom content-streng', () => {
    const result = validateMessages([{ role: 'user', content: '' }]);
    expect(result.ok).toBe(false);
  });

  it('afviser ugyldig role', () => {
    const result = validateMessages([{ role: 'system', content: 'hej' }]);
    expect(result.ok).toBe(false);
  });

  it('afviser hvis ikke alternerende', () => {
    const result = validateMessages([
      { role: 'user', content: 'a' },
      { role: 'user', content: 'b' },
    ]);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/alternate/);
  });

  it('afviser hvis starter med assistant', () => {
    const result = validateMessages([{ role: 'assistant', content: 'hej' }]);
    expect(result.ok).toBe(false);
  });

  it('afviser hvis content mangler', () => {
    const result = validateMessages([{ role: 'user' }]);
    expect(result.ok).toBe(false);
  });
});

describe('validateCvr', () => {
  it('accepterer 8 cifre', () => {
    expect(validateCvr('42767107')).toEqual({ ok: true, cvr: '42767107' });
  });
  it('fjerner mellemrum', () => {
    expect(validateCvr('4276 7107')).toEqual({ ok: true, cvr: '42767107' });
  });
  it('afviser for få eller for mange cifre', () => {
    expect(validateCvr('1234567').ok).toBe(false);
    expect(validateCvr('123456789').ok).toBe(false);
  });
  it('afviser bogstaver og tom værdi', () => {
    expect(validateCvr('1234567a').ok).toBe(false);
    expect(validateCvr('').ok).toBe(false);
    expect(validateCvr(undefined).ok).toBe(false);
  });
});

describe('validateLead', () => {
  const ok = { name: 'A', company: 'B ApS', cvr: '42767107', email: 'a@b.dk', message: 'Hej' };
  it('accepterer en komplet henvendelse', () => {
    expect(validateLead(ok).ok).toBe(true);
  });
  it('afviser uden CVR-nummer', () => {
    const { cvr, ...rest } = ok;
    const r = validateLead(rest);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/cvr/);
  });
  it('afviser ugyldigt CVR-nummer', () => {
    expect(validateLead({ ...ok, cvr: '123' }).ok).toBe(false);
  });
  it('afviser manglende felter og ugyldig e-mail', () => {
    expect(validateLead({ ...ok, company: ' ' }).ok).toBe(false);
    expect(validateLead({ ...ok, email: 'ikke-en-mail' }).ok).toBe(false);
    expect(validateLead(null).ok).toBe(false);
  });
});
