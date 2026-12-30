import { test, expect } from '@playwright/test';

test('forsiden har hero, eksempler på leverancer og kvalitetssikring', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Erhvervsjurist til fast pris');
  await expect(page.locator('figure.dossier')).toHaveCount(0);
  await expect(page.locator('.exs')).toHaveCount(3);
  await expect(page.locator('body')).not.toContainText('Sådan tester jeg');
});

test('forsiden viser ikke HQ-PR-feed eller arbejdsgiver', async ({ page }) => {
  await page.goto('/');
  const text = (await page.locator('body').innerText()).toLowerCase();
  expect(text).not.toContain('tand' + 'læg');
  await expect(page.locator('h2:has-text("Hvad jeg bygger")')).toHaveCount(0);
});

test('navigation til /skrifter virker', async ({ page }) => {
  await page.goto('/');
  await page.click('header nav a:has-text("Skrifter")');
  await expect(page).toHaveURL(/\/skrifter\/$/);
  await expect(page.locator('h1').first()).toContainText('Fagarkivet');
});

test('artikler har byline og rådgivningsboks', async ({ page }) => {
  await page.goto('/skrifter/ledelsesrettens-graenser-hvor-meget-kan-du-aendre-uden-at/');
  await expect(page.locator('.noticeline')).toHaveText('Af Philip Birkenborg, jurist');
  await expect(page.locator('.rbox')).toContainText('Philips rådgivning');
  await expect(page.locator('body')).not.toContainText('Skrevet med AI');
});

test('emnefilter på /skrifter filtrerer listen', async ({ page }) => {
  await page.goto('/skrifter/');
  const items = page.locator('[data-arc] li[data-topic]');
  const total = await items.count();
  const before = await page.locator('[data-arc] li[data-topic]:not([hidden])').count();
  expect(total).toBeGreaterThan(0);
  await page.locator('.chip2[data-topic]:not([data-topic=""])').first().click();
  const visible = await page.locator('[data-arc] li[data-topic]:not([hidden])').count();
  expect(visible).toBeGreaterThan(0);
  expect(visible).toBeLessThan(Math.max(before, total));
});

test('gamle URL\'er sender videre', async ({ page }) => {
  await page.goto('/arbejd-sammen/');
  await expect(page).toHaveURL(/\/raadgivning\/$/);
});

test('footer har udbyder og CVR', async ({ page }) => {
  await page.goto('/kontakt/');
  await expect(page.locator('footer')).toContainText('CopenAI v/Philip Birkenborg Andersen');
  await expect(page.locator('footer')).toContainText('42767107');
});

test('alle sider returnerer 200', async ({ page }) => {
  for (const url of ['/', '/skrifter/', '/projekter/', '/projekter/retsklar/', '/projekter/hq/', '/om/', '/chat/', '/kontakt/', '/raadgivning/', '/ai-raadgivning/', '/juridisk-raadgivning/', '/hq/', '/hq/privatliv/', '/ai-tjek/', '/forretningsbetingelser/', '/privatlivspolitik/', '/ansaettelseskontrakt/', '/opsigelse-af-medarbejder/', '/opsigelsesvarsel/', '/fratraedelsesaftale/', '/databehandleraftale/', '/konkurrenceklausul/', '/samarbejdsaftale/', '/ejeraftale/']) {
    const resp = await page.goto(url);
    expect(resp?.status(), url).toBe(200);
  }
});

test('hjaelp: ydelsen er valgt i formularen, og private spor er lukket', async ({ page }) => {
  await page.goto('/hjaelp/krav-for-brug-af-billede/');
  await page.locator('.help-pitch .btn').click();
  await expect(page.locator('select[name=pakke]')).toHaveValue('krav-for-brug-af-billede');
  expect((await page.goto('/hjaelp/flytteregning/'))?.status()).toBe(404);
  expect((await page.goto('/hjaelp/privat/'))?.status()).toBe(404);
});
