import { test, expect } from '@playwright/test';
import { mockAoc } from './mock-aoc.mjs';

// Runs a command in the hero REPL and returns the text it printed.
// Directory listings come back space-separated.
async function run(page, command) {
  const input = page.locator('#repl-input');
  await input.fill(command);
  await input.press('Enter');
  await expect(input).toHaveValue('');
  return page.evaluate(() => {
    const lines = Array.from(document.querySelectorAll('#repl-log > *'));
    // Output is everything after the last echoed command line
    let i = lines.length - 1;
    while (i >= 0 && !lines[i].classList.contains('prompt')) i--;
    return lines.slice(i + 1).map((p) => p.classList.contains('repl-cols')
      ? Array.from(p.children).map((c) => c.textContent).join(' ')
      : p.textContent).join('\n').trim();
  });
}

const label = (page) => page.locator('#repl-form label');

test.beforeEach(async ({ page }) => {
  await mockAoc(page);
  await page.goto('/');
});

test('starts in ~/jl', async ({ page }) => {
  await expect(label(page)).toHaveText('guest@laurendi:~/jl$');
  expect(await run(page, 'pwd')).toBe('/home/guest/jl');
});

test('ls lists the site sections', async ({ page }) => {
  const out = await run(page, 'ls');
  for (const name of ['about/', 'experience/', 'projects/', 'aoc/', 'running/', 'roles/']) {
    expect(out).toContain(name);
  }
});

test('cd moves around and updates the prompt', async ({ page }) => {
  await run(page, 'cd about');
  await expect(label(page)).toHaveText('guest@laurendi:~/jl/about$');
  expect(await run(page, 'pwd')).toBe('/home/guest/jl/about');

  await run(page, 'cd ..');
  await expect(label(page)).toHaveText('guest@laurendi:~/jl$');

  await run(page, 'cd ..');
  await expect(label(page)).toHaveText('guest@laurendi:~$');
  expect(await run(page, 'ls')).toBe('jl/');

  await run(page, 'cd jl/projects');
  await expect(label(page)).toHaveText('guest@laurendi:~/jl/projects$');

  // Bare cd goes home, like a real shell
  await run(page, 'cd');
  await expect(label(page)).toHaveText('guest@laurendi:~$');

  await run(page, 'cd ~/jl');
  await expect(label(page)).toHaveText('guest@laurendi:~/jl$');
});

test('cd into a section scrolls to it', async ({ page }) => {
  await run(page, 'cd running');
  await expect.poll(async () => (await page.locator('#running').boundingBox()).y)
    .toBeLessThan(200);
});

test('cd reports errors', async ({ page }) => {
  expect(await run(page, 'cd nope')).toBe('cd: no such file or directory: nope');
  expect(await run(page, 'cd running/pr.txt')).toBe('cd: not a directory: running/pr.txt');
  await expect(label(page)).toHaveText('guest@laurendi:~/jl$');
});

test('cat prints files and refuses directories', async ({ page }) => {
  expect(await run(page, 'cat running/pr.txt')).toContain('3:01:04');
  expect(await run(page, 'cat ~/jl/running/pr.txt')).toContain('3:01:04');
  expect(await run(page, 'cat about')).toBe('cat: about: Is a directory');
  expect(await run(page, 'cat missing.txt')).toBe('cat: missing.txt: No such file or directory');
});

test('states.txt matches config.js', async ({ page }) => {
  const { statesDone, statesTotal } = await page.evaluate(() => window.SITE);
  expect(await run(page, 'cat running/states.txt'))
    .toBe(`${statesDone}/${statesTotal} states run. ${statesTotal - statesDone} to go.`);
});

test('experience and projects are built from the page', async ({ page }) => {
  const companies = await page.locator('.log-company').allTextContents();
  const out = await run(page, 'ls experience');
  expect(companies.length).toBeGreaterThan(0);
  for (const company of companies) {
    const slug = company.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    expect(out).toContain(slug);
  }

  const projectCount = await page.locator('.project-card').count();
  const projects = (await run(page, 'ls projects')).split(/\s+/).filter(Boolean);
  expect(projects.length).toBe(projectCount);

  expect(await run(page, 'cat experience/airtable')).toContain('Airtable');
});

test('ls roles/ matches the hero', async ({ page }) => {
  expect(await run(page, 'ls roles/')).toBe('software-engineer/ founder/ marathon-runner/');
});

test('open opens links in a new tab', async ({ page }) => {
  await page.evaluate(() => {
    window.__opened = [];
    window.open = (url) => { window.__opened.push(url); };
  });
  await run(page, 'open github');
  await run(page, 'open linkedin');
  expect(await page.evaluate(() => window.__opened)).toEqual([
    'https://github.com/jlaurendi',
    'https://linkedin.com/in/jlaurendi'
  ]);
  expect(await run(page, 'open nowhere')).toContain('open: try one of:');
});

test('help lists visible commands only', async ({ page }) => {
  const out = await run(page, 'help');
  for (const cmd of ['help', 'whoami', 'ls', 'cd', 'cat', 'open', 'pwd', 'clear']) {
    expect(out).toContain(cmd);
  }
  expect(out).not.toContain('sudo');
});

test('simple commands', async ({ page }) => {
  expect(await run(page, 'whoami')).toBe('Joe Laurendi');
  expect(await run(page, 'echo hello world')).toBe('hello world');
  expect(await run(page, 'frobnicate')).toBe("command not found: frobnicate. Type 'help' for a list.");
  expect(await run(page, 'sudo rm -rf /')).toContain('not in the sudoers file');
});

test('clear and ctrl+L empty the log', async ({ page }) => {
  const lines = page.locator('#repl-log > *');
  await run(page, 'whoami');
  await run(page, 'clear');
  await expect(lines).toHaveCount(0);

  await run(page, 'whoami');
  await page.locator('#repl-input').press('Control+l');
  await expect(lines).toHaveCount(0);
});

test('arrow keys walk command history', async ({ page }) => {
  const input = page.locator('#repl-input');
  await run(page, 'whoami');
  await run(page, 'pwd');
  await input.press('ArrowUp');
  await expect(input).toHaveValue('pwd');
  await input.press('ArrowUp');
  await expect(input).toHaveValue('whoami');
  await input.press('ArrowDown');
  await expect(input).toHaveValue('pwd');
  await input.press('ArrowDown');
  await expect(input).toHaveValue('');
});

test('tab completes commands and paths', async ({ page }) => {
  const input = page.locator('#repl-input');

  await input.fill('who');
  await input.press('Tab');
  await expect(input).toHaveValue('whoami ');

  await input.fill('cd ab');
  await input.press('Tab');
  await expect(input).toHaveValue('cd about/');

  await input.fill('cat running/p');
  await input.press('Tab');
  await expect(input).toHaveValue('cat running/pr.txt ');

  await input.fill('cd ~/j');
  await input.press('Tab');
  await expect(input).toHaveValue('cd ~/jl/');
});

test('cat aoc/stars.txt prints one row of stars per year', async ({ page }) => {
  const out = await run(page, 'cat aoc/stars.txt');
  expect(out).toContain('2015 ' + '*'.repeat(25) + ' 25/25');
  expect(out).toMatch(/2026 \*{6}\.{6} {13} 6\/12/);
});
