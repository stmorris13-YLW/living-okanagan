// Each neighbourhood's views and landmarks are in a file of its own, and only what is of the whole valley is in city.json.
import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { cityFiles } from '../../../shared/city.ts';

const at = new URL('../', import.meta.url), read = (f: string) => JSON.parse(readFileSync(new URL(f, at), 'utf8'));
const parts = readdirSync(new URL('places/', at)).map((f) => [f, read(`places/${f}`)] as const);

it('every neighbourhood\'s views and cards reach the page', () => {
  const city = cityFiles('kelowna'), names = (k: string, of: (v: any) => string) => parts.flatMap(([, q]) => (q[k] ?? []).map(of));
  expect(parts.length).toBeGreaterThan(16); expect(city.landmarks.map((m: any) => m.name).sort()).toEqual(names('landmarks', (m) => m.name).sort());
  expect(city.places.map((p: any) => p[0]).sort()).toEqual([...read('city.json').places.map((p: any) => p[0]), ...names('places', (p) => p[0])].sort());
  expect(new Set(city.landmarks.map((m: any) => m.name)).size).toBe(city.landmarks.length); expect(new Set(city.places.map((p: any) => p[0])).size).toBe(city.places.length);
});
it('nothing of one neighbourhood is in city.json, where two that are worked on at once would clash', () => {
  const city = read('city.json'); expect(city.landmarks).toBeUndefined(); expect(city.places.map((p: any) => p[0])).toEqual(['Both shores', 'Whole valley']);
});
it('no two files ask for the same place in the menu', () => { const o = parts.map(([, q]) => q.order); expect(new Set(o).size).toBe(o.length); });
it('one view or card stands on each line, so that git can tell two changes apart', () => {
  for (const [f, q] of parts) { const lines = readFileSync(new URL(`places/${f}`, at), 'utf8').split('\n').filter((l) => /^    [[{]/.test(l)); expect([f, lines.length]).toEqual([f, (q.places ?? []).length + (q.landmarks ?? []).length]); }
});
