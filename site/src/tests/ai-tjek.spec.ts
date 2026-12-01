import { test, expect } from '@playwright/test';

test('AI-tjek: gennemløb giver resultat med risici og disclaimer', async ({ page }) => {
  await page.goto('/ai-tjek/');
  await page.click('[data-start]');
  for (let i = 0; i < 12; i++) {
    if (await page.locator('[data-view=result]').isVisible()) break;
    await page.locator('[data-opts] button').last().click();
  }
  await expect(page.locator('[data-view=result]')).toBeVisible();
  await expect(page.locator('[data-risks] li')).toHaveCount(3);
  await expect(page.locator('body')).toContainText('Vejledende tjek, ikke juridisk rådgivning');
  await expect(page.locator('input[name=consent]')).not.toBeChecked();
});

test('AI-tjek: tilbage-knap virker', async ({ page }) => {
  await page.goto('/ai-tjek/');
  await page.click('[data-start]');
  await page.locator('[data-opts] button').first().click();
  await expect(page.locator('[data-count]')).toContainText('2 af');
  await page.click('[data-back]');
  await expect(page.locator('[data-count]')).toContainText('1 af');
});
