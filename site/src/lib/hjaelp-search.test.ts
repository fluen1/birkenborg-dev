import { describe, expect, it } from 'vitest';
import { initHjaelpSearch } from './hjaelp-search';

describe('søgning i hjælpespor', () => {
  it('filtrerer ord, grupper og tomt resultat og gendanner hele listen', () => {
    document.body.innerHTML = `<div data-help-search hidden><input id="help-q"></div><div data-help-group><li data-help-item data-search="Krav for et billede copyright"></li></div><div data-help-group><li data-help-item data-search="Bank og konto"></li></div><p data-help-none hidden></p><p data-help-count></p>`;
    initHjaelpSearch(document);
    const input = document.querySelector<HTMLInputElement>('#help-q')!;
    const search = (value: string) => { input.value = value; input.dispatchEvent(new Event('input')); };
    expect(document.querySelector<HTMLElement>('[data-help-search]')!.hidden).toBe(false);
    search('  BILLEDE  krav ');
    expect([...document.querySelectorAll<HTMLElement>('[data-help-item]')].map(e => e.hidden)).toEqual([false, true]);
    expect([...document.querySelectorAll<HTMLElement>('[data-help-group]')].map(e => e.hidden)).toEqual([false, true]);
    search('ingen fund');
    expect(document.querySelector<HTMLElement>('[data-help-none]')!.hidden).toBe(false);
    expect(document.querySelector('[data-help-count]')!.textContent).toBe('0 spor');
    search('');
    expect([...document.querySelectorAll<HTMLElement>('[data-help-item]')].map(e => e.hidden)).toEqual([false, false]);
    expect(document.querySelector<HTMLElement>('[data-help-none]')!.hidden).toBe(true);
  });
});
