// The lakes that heights are told above: Vernon is near Kalamalka Lake, 50 m above Okanagan Lake and not the lake of the reading in the header.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { CITY } from '../../../shared/city.ts';
import { toX, toZ } from '../../../shared/geo.ts';
import { lakeBy } from '../../../web/src/live/shores.ts';
import { Outdoors } from '../../../web/src/live/outdoors.ts';

const at = (lat: number, lon: number) => lakeBy(toX(lon), -toZ(lat));
it('each place is near the lake it lies on, and the hills near none', () => {
  expect(at(49.888, -119.4955)).toMatchObject({ name: 'Okanagan Lake', level: 342, main: true });   // City Park, Kelowna
  expect(at(50.2425, -119.268)).toMatchObject({ name: 'Kalamalka Lake', level: 391.6, main: false });   // Kal Beach
  expect(at(50.25, -119.36)).toMatchObject({ name: 'Okanagan Lake' });   // Okanagan Landing
  expect(at(50.113, -119.379)).toMatchObject({ level: 391.6, main: false });   // Oyama, between Wood and Kalamalka lakes
  expect(at(49.35, -119.58)).toMatchObject({ name: 'Skaha Lake', main: false }); expect(at(49.35, -119.58)!.level).toBeUndefined();   // the map draws Skaha Lake higher than it is, so no height is told above it
  expect(at(49.72, -118.93)).toBeNull();   // Big White
});
it('the big lakes are where their names stand, and each is known by its own name', () => {
  for (const [n, x, z] of CITY.labels!.water!) if (CITY.shores![n]) expect(lakeBy(x, -z), n).toMatchObject({ name: n, off: 0 });
  expect(Object.keys(CITY.shores!)).toEqual(['Okanagan Lake', 'Skaha Lake', 'Kalamalka Lake', 'Wood Lake']);
});
it('a card names the lake its height is above, and only a marina of Okanagan Lake shows its gauge', () => {
  const o = new Outdoors({ city: { exact: true, height: () => 480, meta: { hoods: [] } } } as any, () => 'the gauge'); o.file = JSON.parse(readFileSync(new URL('../static/city/outdoors.json', import.meta.url), 'utf8'));
  const f = o.file!, high = f.makers.map((_, i) => String(o.maker(i).card!().rows!.find(([k]) => k === 'Elevation')![1])); expect(high.filter((s) => /above the lake/.test(s))).toEqual([]); expect(high.some((s) => /above Okanagan Lake$/.test(s))).toBe(true); expect(high.some((s) => /above (Kalamalka|Wood) Lake$/.test(s))).toBe(true); expect(high.some((s) => /above the sea$/.test(s))).toBe(true);
  expect(f.marinas.filter((_, i) => !o.marina(i).card!().rows!.find(([k]) => k === 'The lake now')![1]).map((m) => m.n).sort()).toEqual(['Oyama Yacht Club', 'Skaha Marina', 'Turtle Bay Marina']);
});
it('the page says that depth is estimated', () => { expect(CITY.text!.depth).toMatch(/estimated/); expect(CITY.text!.form).toMatch(/How deep the lakes are is estimated/); });
