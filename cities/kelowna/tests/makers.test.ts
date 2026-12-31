// The five makers of drink that the official guides list and the open listings had wrong or not at all (Q141).
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { OutdoorsFile } from '../../../web/src/live/outdoors.ts';

const read = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8')), F = read('../static/city/outdoors.json') as OutdoorsFile, say = read('../outdoors.json').makers;
it.each([
  ['winery', 'Ailm Estate', '950 Crawford Rd, Kelowna'], ['winery', 'Vows & Vines Vineyard', '20623 McDougald Rd, Summerland'], ['brewery', 'The Hatching Post', '2850 Boucherie Rd, West Kelowna'],
  ['brewery', 'Yellow Dog Brewing', '169 Estabrook Ave, Penticton'], ['brewery', 'Barley Mill Brew Pub', '2460 Skaha Lake Rd, Penticton'],
])('a %s the guides list is on the map once: %s', (k, n, a) => expect(F.makers.filter((m) => m.n === n).map((m) => [m.k, m.a])).toEqual([[k, a]]));
it('each of the others has a page that says so', () => { expect(Object.keys(say.from)).toHaveLength(3); for (const [n, u] of Object.entries<string>(say.from)) { expect(u).toMatch(/^https:\/\//); expect(F.makers.some((m) => m.n === (say.call[n] ?? n)), n).toBe(true); } });
it('one put in by hand has a page that says so, and stands in the file as it was written', () => {
  expect(Object.keys(say.add).length).toBeGreaterThan(0);
  for (const [n, q] of Object.entries<any>(say.add)) { expect(q.from.every((u: string) => u.startsWith('https://')), n).toBe(true); expect(q.from.length, n).toBeGreaterThan(0); expect(F.makers.find((m) => m.n === n)).toMatchObject({ k: q.k, x: q.at[0], y: q.at[1], a: q.a, u: q.u }); }
});
