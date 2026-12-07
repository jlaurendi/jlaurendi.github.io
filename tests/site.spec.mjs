import { test, expect } from '@playwright/test';
import { aoc, mockAoc } from './mock-aoc.mjs';

test.beforeEach(async ({ page }) => {
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.__errors = errors;
  await mockAoc(page);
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

test('advent of code calendar is drawn from aoc.json', async ({ page }) => {
  const solved = aoc.years.reduce((n, y) => n + y.solved.length, 0);
  const totalDays = aoc.years.reduce((n, y) => n + y.days, 0);
  const complete = aoc.years.filter((y) => y.solved.length === y.days).length;

  await expect(page.locator('#aoc-cal .aoc-year')).toHaveCount(aoc.years.length);
  await expect(page.locator('#aoc-cal .aoc-day')).toHaveCount(totalDays);
  await expect(page.locator('#aoc-cal a.aoc-day')).toHaveCount(solved);

  await expect(page.locator('[data-aoc="solved"]')).toHaveText(String(solved));
  await expect(page.locator('[data-aoc="years"]')).toHaveText(String(aoc.years.length));
  await expect(page.locator('[data-aoc="complete"]')).toHaveText(String(complete));

  // Each solved day links to its code on GitHub
  const first = aoc.years[0].solved[0];
  await expect(page.locator('#aoc-cal a.aoc-day').first())
    .toHaveAttribute('href', `https://github.com/${aoc.repo}/tree/${aoc.branch}/${first.path}`);

  // Only languages that appear get a legend entry
  const langs = new Set(aoc.years.flatMap((y) => y.solved.flatMap((s) => s.langs)));
  await expect(page.locator('#aoc-legend li')).toHaveCount(langs.size);
});

test('advent of code section degrades gracefully if aoc.json fails', async ({ page }) => {
  await page.route('https://raw.githubusercontent.com/**/aoc.json', (route) => route.fulfill({ status: 404 }));
  await page.goto('/');
  await expect(page.locator('.aoc-error')).toBeVisible();
  await expect(page.locator('.aoc-stats')).toBeHidden();
  await expect(page.locator('#aoc .running-cta')).toBeVisible();
  // The browser logs the 404 itself; nothing else should have errored.
  expect(page.__errors.every((e) => e.includes('404'))).toBe(true);
  page.__errors.length = 0;
});
