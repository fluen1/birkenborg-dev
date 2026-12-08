import { test, expect } from '@playwright/test';

// Releasegate for Living Counsel runde 2: ingen vandret overflow, CTA'er på én linje,
// ingen engelske labels, ingen abstrakte motiver, mærkning og forbehold intakte, reduced-motion virker.
const SERVICE_PAGES = [
  { url: '/ansaettelseskontrakt/', pakke: 'ansaettelseskontrakt', pris: '1.995' },
  { url: '/opsigelse-af-medarbejder/', pakke: 'advarsel-opsigelse', pris: '1.495' },
  { url: '/fratraedelsesaftale/', pakke: 'fratraedelsesaftale', pris: '1.995' },
  { url: '/databehandleraftale/', pakke: 'databehandleraftale', pris: '1.495' },
  { url: '/konkurrenceklausul/', pakke: 'konkurrenceklausul', pris: '495' },
  { url: '/samarbejdsaftale/', pakke: 'samarbejdsaftale', pris: '2.495' },
  { url: '/ejeraftale/', pakke: 'ejeraftale', pris: '4.495' },
];
const PAGES = ['/', '/raadgivning/', '/juridisk-raadgivning/', '/ai-raadgivning/', '/projekter/', '/projekter/retsklar/', '/projekter/hq/', '/projekter/atlas/', '/projekter/kernebyg/', '/projekter/chainhub/', '/projekter/document-package/', '/skrifter/', '/skrifter/ledelsesrettens-graenser-hvor-meget-kan-du-aendre-uden-at/', '/om/', '/kontakt/', '/chat/', '/hq/', '/ai-tjek/', '/forretningsbetingelser/', '/privatlivspolitik/', ...SERVICE_PAGES.map(s => s.url)];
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
  await expect(page.locator('main')).toContainText('Alle priser er ekskl. moms');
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
  await page.goto('/kontakt/?pakke=kontrakt-tjek');
  await expect(page.locator('#f-p')).toHaveValue('kontrakt-tjek');
  await page.goto('/kontakt/?pakke=fast-jurist');
  await expect(page.locator('#f-p')).toHaveValue('fast-jurist');
  const groups = await page.locator('#f-p optgroup').evaluateAll(els => els.map(e => e.getAttribute('label')));
  expect(groups).toEqual(['Er du i tvivl?', 'Ejere og selskab', 'Jeg skal ansætte', 'En medarbejder skal stoppe', 'Jeg skal skrive under', 'Salg, data og AI', 'Fast jurist']);
});

test('CVR-nummer er valgfrit, men skal være 8 cifre, hvis det oplyses', async ({ page }) => {
  await page.goto('/kontakt/');
  await expect(page.locator('#f-c')).not.toHaveAttribute('required', '');
  await page.fill('#f-n', 'Test');
  await page.fill('#f-v', 'Test ApS');
  await page.fill('#f-e', 'test@example.dk');
  await page.fill('#f-m', 'Test');
  await page.fill('#f-c', '1234');
  await page.click('button[type=submit]');
  await expect(page.locator('#f-c')).toHaveJSProperty('validity.valid', false);
  await expect(page.locator('.status')).not.toContainText('Tak.');
});

test('prisside: alle ydelser har en Bestil-knap, ingen fra-priser, ingen gamle formuleringer', async ({ page }) => {
  await page.goto('/raadgivning/');
  const btns = await page.locator('.pitem .btn').evaluateAll(els => els.map(e => [e.getAttribute('href'), e.textContent?.trim()]));
  expect(btns.length).toBe(20);
  for (const [href, txt] of btns) {
    expect(href).toMatch(/^\/kontakt\/\?pakke=[a-z0-9-]+$/);
    expect(txt).toMatch(/^Bestil /);
  }
  const text = await page.locator('main').innerText();
  expect(text).toContain('Levering inden for 5 hverdage');
  expect(text).toContain('AI skriver første udkast. Jeg gennemgår og står inde for hvert ord.');
  expect(text).toContain('De første 5 kunder får 20 % rabat');
  expect(text).not.toMatch(/(?<!ud )\bfra \d/i);
  await expect(page.locator('.pitem').first()).toContainText('995');
  await expect(page.locator('#pakke-fast-jurist')).toContainText('595');
});

test('ingen gamle formuleringer på sitet', async ({ page }) => {
  for (const url of ['/', '/raadgivning/', '/juridisk-raadgivning/', '/ai-raadgivning/', '/ai-tjek/', '/kontakt/', '/forretningsbetingelser/']) {
    await page.goto(url);
    const text = await page.locator('body').innerText();
    expect(text, url).not.toContain('Ingen timepris og intet abonnement');
    expect(text, url).not.toContain('lægges ikke moms oven i');
    expect(text, url).not.toContain('ikke momsregistreret');
  }
});

test('forsiden: ny H1, fire priskort og ingen artikelfeed', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Erhvervsjurist til fast pris for nye og små virksomheder.');
  await expect(page.locator('.pricards .pcard')).toHaveCount(4);
  const hrefs = await page.locator('.pricards .pcard').evaluateAll(els => els.map(e => e.getAttribute('href')));
  expect(hrefs).toEqual(['/kontakt/?pakke=spoerg-erhvervsjurist', '/kontakt/?pakke=ansaettelseskontrakt', '/kontakt/?pakke=kontrakt-tjek', '/kontakt/?pakke=startpakke-aps']);
  await expect(page.locator('.arkteaser')).toHaveCount(0);
  await expect(page.locator('.hero .who')).toContainText('Jurist, cand.merc.jur.');
  await expect(page.locator('a[href="/raadgivning/"]').first()).toBeVisible();
});

test('pakkekort sender videre med ?pakke=', async ({ page }) => {
  await page.goto('/juridisk-raadgivning/');
  const hrefs = await page.locator('.pitem .btn').evaluateAll(els => els.map(e => e.getAttribute('href')));
  expect(hrefs.length).toBeGreaterThan(15);
  expect(hrefs).toContain('/kontakt/?pakke=kontrakt-tjek');
  expect(hrefs).toContain('/kontakt/?pakke=ansaettelseskontrakt');
  for (const h of hrefs) expect(h).toMatch(/^\/kontakt\/\?pakke=[a-z0-9-]+$/);
  await page.goto('/ai-raadgivning/');
  const ai = await page.locator('.pitem .btn').evaluateAll(els => els.map(e => e.getAttribute('href')));
  expect(ai).toContain('/kontakt/?pakke=ai-regler');
});

test('/skrifter: filter lige under overskrift, datoer med årstal, ordret AI-mærke', async ({ page }) => {
  await page.goto('/skrifter/');
  await expect(page.locator('#q')).toBeVisible();
  const first = await page.locator('[data-arc] li:not([hidden]) time').first().innerText();
  expect(first).toMatch(/\d{4}$/);
  await expect(page.locator('[data-arc] .ai').first()).toHaveText('Skrevet med AI, gennemgået af Philip Birkenborg');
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
  await expect(page.locator('form')).toContainText('Du får svar inden for 2 hverdage.');
  const opts = await page.locator('#f-p option').allTextContents();
  expect(opts.join('|')).toContain('Ejeraftale');
  await page.goto('/juridisk-raadgivning/');
  await expect(page.locator('main')).toContainText('Levering inden for 5 hverdage');
  await expect(page.locator('main')).toContainText('1.250 kr./t ekskl. moms');
  expect((await page.locator('body').innerText()).toLowerCase()).not.toContain('inkasso');
});

test('ydelsessider: én H1, prisboks, schema, forbehold og ingen tankestreger', async ({ page }) => {
  for (const s of SERVICE_PAGES) {
    await page.goto(s.url);
    await expect(page.locator('main h1')).toHaveCount(1);
    const title = await page.title();
    expect(title.length, s.url).toBeLessThanOrEqual(60);
    const desc = await page.locator('meta[name=description]').getAttribute('content');
    expect(desc!.length, s.url).toBeLessThanOrEqual(155);
    const btn = page.locator(`#pris a.btn[href="/kontakt/?pakke=${s.pakke}"]`);
    await expect(btn).toHaveText(new RegExp(`^Bestil .+, ${s.pris.replace('.', '\\.')} kr\\. ekskl\\. moms`));
    const types = await page.locator('script[type="application/ld+json"]').evaluateAll(els => els.map(e => JSON.parse(e.textContent!)['@type']));
    expect(types).toEqual(expect.arrayContaining(['Service', 'FAQPage', 'BreadcrumbList']));
    const service = await page.locator('script[type="application/ld+json"]').evaluateAll(els => els.map(e => JSON.parse(e.textContent!)).find(d => d['@type'] === 'Service'));
    expect(service.offers[0].priceSpecification.valueAddedTaxIncluded).toBe(false);
    expect(service.offers[0].price).toBe(s.pris.replace('.', ''));
    const text = await page.locator('main').innerText();
    expect(text).toContain('Generel information, ikke rådgivning i en konkret sag.');
    expect(text).toContain('Levering inden for 5 hverdage');
    expect(text).not.toMatch(/[–—]/);
    expect(text.toLowerCase()).not.toMatch(/jeg ser ofte|i min praksis/);
    await expect(page.locator('main a[href="/raadgivning/"]').first()).toBeAttached();
    expect(await page.locator('main a[href^="/skrifter/"]').count()).toBeGreaterThanOrEqual(2);
  }
  await page.goto('/raadgivning/');
  for (const s of SERVICE_PAGES) await expect(page.locator(`#pakke-${s.pakke} a.go[href="${s.url}"]`)).toHaveCount(1);
});
