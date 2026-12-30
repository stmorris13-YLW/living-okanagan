// Each neighbourhood's views and landmarks are in a file of its own, and only what is of the whole valley is in city.json.
import { readdirSync, readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { expect, it, vi } from 'vitest';
import { CITY, cityFiles } from '../../../shared/city.ts';
import { landmarkCard, onPeak } from '../../../web/src/ui/place.ts';
import { CameraRig } from '../../../web/src/engine/camera.ts';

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
it('every view is in one of the groups of the menu, which are the regions of docs/GEOGRAPHIC-PROGRAMME.md, two small ones as one', () => {
  const all = cityFiles('kelowna').places as [string, unknown, string?][]; expect([...new Set(all.map((v) => v[2]))]).toEqual(['The whole valley', 'Central Kelowna', 'Westside', 'Lake Country', 'North Okanagan', 'Mountains and rural landscapes', 'Peachland and Summerland', 'Penticton and South Okanagan']);
});
it('the view from the lake to Big White has both in the picture, on a computer and on a phone', () => {
  vi.stubGlobal('addEventListener', () => {}); const p = cityFiles('kelowna').places.find((v: any) => v[0] === 'From the lake to Big White')[1];
  for (const [w, h] of [[1600, 900], [390, 844]]) {
    const r = new CameraRig({ addEventListener() {}, clientWidth: w, clientHeight: h } as any, () => null, () => 600); r.resize(w, h); r.snap(p); for (let i = 0; i < 40; i++) r.update(0.1);
    for (const [x, y, z] of [[-1080, 342, 865], [40950, 1750, 18650]]) { const v = new Vector3(x, y, z).project(r.cam); expect(Math.max(Math.abs(v.x), Math.abs(v.y)), `${w} ${x}`).toBeLessThan(0.9); }
  }
  vi.unstubAllGlobals();
});
it('finds the card of a peak, or of the park on it, from the name written on the map', () => {
  const marks = CITY.landmarks!.map((m) => ({ n: m.name, k: m.kind, x: m.at[0], z: -m.at[1], w: 1 })), of = (n: string) => { const [, x, z] = CITY.labels!.peaks!.find((p) => p[0] === n)!; return onPeak(n, x, z, marks)?.n; };
  expect([of('Knox Mountain'), of('Mount Boucherie'), of('Giants Head'), of('Middleton Mountain')]).toEqual(['Knox Mountain', 'Mount Boucherie', "Giant's Head Park", 'Middleton Mountain Park']); expect(of('Okanagan Mountain')).toBeUndefined();
});
it('tells the rock of six places, each as the bedrock map has it at the point of its card, and names that map', () => {
  // docs/GEOLOGY-ASSESSMENT.md: looked up again on 30 December 2026
  const city = CITY, l = city.landmarks!.filter((m) => m.rock), volcanic = ['Knox Mountain', 'Mount Boucherie', "Giant's Head Park", 'Pincushion Mountain', 'Goats Peak']; expect(l.map((m) => m.name).sort()).toEqual([...volcanic, 'Skaha Bluffs Provincial Park'].sort());
  for (const m of l) { expect(m.rock).toMatch(volcanic.includes(m.name) ? /^Volcanic rock of the Penticton Group, Eocene: between 56\.5 and 35\.4 million years old, by a coarse map\.$/ : /^Granodiorite, .*Cretaceous: between 145\.6 and 65 million years old, by a coarse map\. A climbing guide calls the rock of the cliffs gneiss\.$/); const c = landmarkCard(m, null, city.rocks); expect(c.rows).toEqual([['Rock', m.rock]]); expect(c.from).toEqual([m.link, city.rocks, ...(volcanic.includes(m.name) ? [] : [m.rockToo])]); expect(!!m.rockToo).toBe(/guide/.test(m.rock!)); }
  expect(city.rocks![0]).toMatch(/coarse/); expect(landmarkCard(city.landmarks!.find((m) => !m.rock)!).rows).toBeUndefined();
});
