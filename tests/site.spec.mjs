import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.__errors = errors;
  await page.goto('/');
});

test.afterEach(async ({ page }) => {
  expect(page.__errors, 'no JS or console errors on the page').toEqual([]);
});

test('page renders the hero', async ({ page }) => {
  await expect(page).toHaveTitle(/Joe Laurendi/);
  await expect(page.locator('h1')).toContainText('Joe Laurendi');
});

test('every prompt on the page uses the same directory as the nav logo', async ({ page }) => {
  const logo = (await page.locator('.nav-logo').textContent()).trim();
  expect(logo).toBe('~/jl');

  // Static prompts in the hero and neofetch panel, plus the live REPL label
  const dirs = await page.locator('.prompt-dir').allTextContents();
  expect(dirs.length).toBeGreaterThan(0);
  for (const dir of dirs) expect(dir).toBe(logo);

  await expect(page.locator('.neofetch-title')).toHaveText(`guest@laurendi: ${logo}`);
});

test('numbers from config.js fill in across the page', async ({ page }) => {
  const { statesDone, statesTotal } = await page.evaluate(() => window.SITE);

  for (const el of await page.locator('[data-site="statesDone"]').all()) {
    await expect(el).toHaveText(String(statesDone));
  }
  for (const el of await page.locator('[data-site="statesTotal"]').all()) {
    await expect(el).toHaveText(String(statesTotal));
  }
  for (const el of await page.locator('[data-site="statesLeft"]').all()) {
    await expect(el).toHaveText(String(statesTotal - statesDone));
  }

  await expect(page.locator('#state-grid .state-cell')).toHaveCount(statesTotal);
  await expect(page.locator('#state-grid .state-cell.done')).toHaveCount(statesDone);
});
