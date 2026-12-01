import { test, expect } from '@playwright/test';

// Releasegate for Living Counsel runde 2: ingen vandret overflow, CTA'er på én linje,
// ingen engelske labels, ingen abstrakte motiver, mærkning og forbehold intakte, reduced-motion virker.
const PAGES = ['/', '/raadgivning/', '/juridisk-raadgivning/', '/ai-raadgivning/', '/projekter/', '/projekter/retsklar/', '/projekter/hq/', '/projekter/atlas/', '/projekter/kernebyg/', '/projekter/chainhub/', '/projekter/document-package/', '/skrifter/', '/skrifter/ledelsesrettens-graenser-hvor-meget-kan-du-aendre-uden-at/', '/om/', '/kontakt/', '/chat/', '/hq/', '/ai-tjek/', '/forretningsbetingelser/', '/privatlivspolitik/'];
const ENGLISH = /\b(Shipped|Alpha|Internal|Document package|issues|agents)\b/;

for (const width of [390, 1280]) {
  test.describe(`bredde ${width}`, () => {
    test.use({ viewport: { width, height: 800 } });
    for (const url of PAGES) {
      test(`${url}: ingen overflow, CTA på én linje, ingen engelske labels`, async ({ page }) => {
        await page.goto(url);
        await page.addStyleTag({ content: '.consent{display:none!important}' });
        const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(over, 'vandret overflow').toBeLessThanOrEqual(0);
        const wrapped = await page.evaluate(() => [...document.querySelectorAll('.btn,.lnk')]
          .filter(e => (e as HTMLElement).offsetParent !== null)
          .filter(e => { const r = e.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(e).lineHeight) || 24; return r.height > lh * 1.9 + 20; })
          .map(e => e.textContent?.trim()));
        expect(wrapped, 'CTA brudt over flere linjer').toEqual([]);
        await expect(page.locator('.motif')).toHaveCount(0);
        if (url !== '/hq/') {
          const text = await page.locator('main, footer').allInnerTexts();
          expect(text.join('\n')).not.toMatch(ENGLISH);
        }
      });
    }
  });
}

test('mærkning og forbehold er intakte', async ({ page }) => {
  await page.goto('/raadgivning/');
  await expect(page.locator('main')).toContainText('Kun for virksomheder');
  await expect(page.locator('main')).toContainText('Der lægges ikke moms oven i');
  for (const url of ['/juridisk-raadgivning/', '/ai-raadgivning/', '/kontakt/']) {
    await page.goto(url);
    await expect(page.locator('.notadv')).toContainText('ikke advokat');
    await expect(page.locator('.notadv')).toContainText('retsplejeloven § 170');
  }
  await page.goto('/');
  const body = (await page.locator('body').innerText()).toLowerCase();
  expect(body).not.toContain('tand' + 'læg');
  await expect(page.locator('footer')).toContainText('Rådgivningen drives som bibeskæftigelse.');
});

test('forsiden: eksempel/fiktiv højst én gang i hero-kortet, navn øverst, ingen kopieret metode', async ({ page }) => {
  await page.goto('/');
  const card = (await page.locator('figure.dossier').innerText()).toLowerCase();
  expect((card.match(/eksempel|fiktiv/g) ?? []).length).toBeLessThanOrEqual(2);
  await expect(page.locator('.hero .who')).toContainText('Philip Birkenborg');
  await expect(page.locator('body')).not.toContainText('Sådan foregår et forløb');
  await expect(page.locator('body')).not.toContainText('Fra paragraf til praksis');
});

test('pakke-forvalg i kontaktformularen', async ({ page }) => {
  await page.goto('/kontakt/?pakke=ai-regler');
  await expect(page.locator('#f-p')).toHaveValue('ai-regler');
  await expect(page.locator('#f-o')).toHaveValue('AI-regler for medarbejdere');
  await page.goto('/kontakt/?pakke=kontrakt-tjek');
  await expect(page.locator('#f-p')).toHaveValue('kontrakt-tjek');
  await expect(page.locator('#f-o')).toHaveValue('Kontrakter');
});

test('pakkekort sender videre med ?pakke=', async ({ page }) => {
  await page.goto('/juridisk-raadgivning/');
  const hrefs = await page.locator('.pkg .btn').evaluateAll(els => els.map(e => e.getAttribute('href')));
  expect(hrefs).toEqual(['/kontakt/?pakke=kontrakt-tjek', '/kontakt/?pakke=ansaettelsespakke']);
});

test('faner på /raadgivning skifter leverance', async ({ page }) => {
  await page.goto('/raadgivning/');
  await expect(page.locator('#pan-jura')).toBeVisible();
  await page.click('#tab-ai');
  await expect(page.locator('#pan-ai')).toBeVisible();
  await expect(page.locator('#pan-jura')).toBeHidden();
});

test('/skrifter: filter lige under overskrift, datoer med årstal, ordret AI-mærke', async ({ page }) => {
  await page.goto('/skrifter/');
  await expect(page.locator('#q')).toBeVisible();
  const first = await page.locator('[data-arc] li:not([hidden]) time').first().innerText();
  expect(first).toMatch(/\d{4}$/);
  await expect(page.locator('[data-arc] .ai').first()).toHaveText('Skrevet med AI (HQ), ikke gennemgået af Philip');
  const nybolig = page.locator('[data-arc] li', { hasText: 'Nybolig fjerner Koglen' });
  await expect(nybolig).not.toContainText('AI-aftaler');
});

test('reduced-motion: annoteringer og AI-politik står fuldt synlige', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await page.goto('/juridisk-raadgivning/');
  const size = await page.locator('.cl-row mark').first().evaluate(e => getComputedStyle(e).backgroundSize);
  expect(size).toMatch(/100%/);
  await page.goto('/ai-raadgivning/');
  await expect(page.locator('.pol-pane').first()).toBeVisible();
  const clip = await page.locator('.pol-pane').nth(3).evaluate(e => getComputedStyle(e).clipPath);
  expect(clip).toBe('none');
  await ctx.close();
});

test('video hentes først ved behov', async ({ page }) => {
  const videos: string[] = [];
  page.on('request', r => { if (r.url().endsWith('.webm')) videos.push(r.url()); });
  await page.goto('/projekter/retsklar/');
  await page.waitForTimeout(600);
  // hero-filmen ligger i viewport og må gerne starte; forsiden har ingen video i første skærm
  const home: string[] = [];
  const p2 = await page.context().newPage();
  p2.on('request', r => { if (r.url().endsWith('.webm')) home.push(r.url()); });
  await p2.goto('/');
  await p2.setViewportSize({ width: 390, height: 800 });
  await p2.waitForTimeout(600);
  expect(home.filter(u => u.includes('retsklar-forside') || u.includes('chat') || u.includes('skrifter'))).toEqual([]);
});

test('portræt vises, når philip.jpg findes', async ({ page }) => {
  await page.goto('/om/');
  await expect(page.locator('.portrait img')).toBeVisible();
  const dims = await page.locator('.portrait img').evaluate(e => [e.getAttribute('width'), e.getAttribute('height')]);
  expect(dims).toEqual(['480', '480']);
});

test('svartid, leveringstid og nye fagområder', async ({ page }) => {
  await page.goto('/kontakt/');
  await expect(page.locator('form')).toContainText('Du får svar inden for 1 hverdag.');
  const opts = await page.locator('#f-o option').allTextContents();
  expect(opts).toEqual(expect.arrayContaining(['Selskabsret', 'Andet formueretligt']));
  for (const url of ['/juridisk-raadgivning/', '/ai-raadgivning/']) {
    await page.goto(url);
    const txt = await page.locator('main').innerText();
    expect((txt.match(/Leveringstid aftales, når opgaven bekræftes\./g) ?? []).length, url).toBe(1);
  }
  await page.goto('/juridisk-raadgivning/');
  await expect(page.locator('main')).toContainText('Selskabsret og andre formueretlige opgaver løses på tilbud');
  expect((await page.locator('body').innerText()).toLowerCase()).not.toContain('inkasso');
});
