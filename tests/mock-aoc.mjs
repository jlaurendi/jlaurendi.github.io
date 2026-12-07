// Serve a fixed aoc.json instead of fetching it from GitHub, so tests are
// offline and deterministic.
import { readFileSync } from 'node:fs';

export const aoc = JSON.parse(readFileSync(new URL('./fixtures/aoc.json', import.meta.url)));

export async function mockAoc(page, body = aoc) {
  await page.route('https://raw.githubusercontent.com/**/aoc.json', (route) =>
    route.fulfill({ json: body }));
}
