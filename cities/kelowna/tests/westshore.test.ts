// The quiet west shore of Okanagan Lake, from Bear Creek to Killiney Beach: its cards and views, where each stands and what each may say. See docs/WESTSHORE-PLACES.md.
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { cityFiles, type City } from '../../../shared/city.ts';
import { decodeTile } from '../../../web/src/engine/codec.ts';

const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const city = cityFiles('kelowna') as City, list = read('../../../docs/WESTSHORE-PLACES.md'), shore = JSON.parse(read('../places/westshore.json')) as Pick<City, 'landmarks' | 'places'>;
const cards = shore.landmarks!, views = shore.places!, SWIM = ['Beach', 'Beach access', 'Beach park'], TILES = new URL('../../../web/public/city/g/', import.meta.url).pathname;
const rows = [...list.matchAll(/^\| \d+ \| (.+?) \| (-?\d+), (-?\d+) \| ([\d.]+) km \|/gm)].map((m) => ({ name: m[1]!, at: [+m[2]!, -m[3]!], reserve: +m[4]! }));
/** the five parks that had a card before: filled out where they stand */
const BEFORE = ['Bear Creek Provincial Park', 'Fintry Provincial Park', 'Fintry Protected Area', 'Raymer Bay Regional Park', 'Traders Cove Regional Park'];

describe('the quiet west shore', () => {
  it('has ten cards, where the list has them, far from every reserve', () => {
    expect(rows).toHaveLength(10); expect(cards.map((c) => ({ name: c.name, at: c.at }))).toEqual(rows.map(({ name, at }) => ({ name, at }))); for (const r of rows) expect(r.reserve, r.name).toBeGreaterThan(1);
  });
  // measured against the Province's outlines on 30 December 2026: no reserve comes within 2.3 km of this box, so a mark that passes stands beside none, whatever the list says
  it('lies between Bear Creek and Killiney Beach', () => { for (const c of cards) { expect(c.at[1], c.name).toBeGreaterThan(4000); expect(c.at[1], c.name).toBeLessThan(34000); expect(Math.abs(c.at[0]), c.name).toBeLessThan(1500); } });
  it('names an official page on each card, which the list names too', () => {
    for (const c of cards) { expect(c.link![1], c.name).toMatch(/^https:\/\/(bcparks\.ca|www\.rdco\.com|www\.rdcogis\.com)\/./); expect(list.includes(`(${c.link![1]})`), c.name).toBe(true); expect(c.about!, c.name).toMatch(/By (BC Parks'|the Regional District's) own data \(read in December 2026\): /); }
  });
  it('says what is not known of every place to swim or to launch a boat, and never that a swim is safe', () => {
    for (const c of cards) { if (SWIM.includes(c.kind!) || c.kind === 'Boat launch') expect(c.about!.match(/Not known: /g), c.name).toHaveLength(1); if (SWIM.includes(c.kind!)) expect(c.about, c.name).toMatch(/Not known: [^.]*lifeguards/); expect(c.about, c.name).not.toMatch(/\bsafe|shallow|wade|good for swimming|great spot/i); }
  });
  it('says that the canyon trail was closed, with the day', () => { expect(cards.find((c) => c.name === 'Bear Creek Canyon')!.about).toMatch(/On 30 December 2026 a notice of BC Parks had the trails west of Westside Road closed/); });
  it('tells no place twice', () => {
    for (const c of cards) { expect(city.landmarks!.filter((m) => m.name === c.name), c.name).toHaveLength(1); for (const m of city.landmarks!) if (m.name !== c.name) expect(Math.hypot(m.at[0] - c.at[0], m.at[1] - c.at[1]), `${c.name}, ${m.name}`).toBeGreaterThan(60); }
    for (const n of BEFORE) { const m = city.landmarks!.filter((q) => q.name === n); expect(m, n).toHaveLength(1); expect(m[0]!.about!.length, n).toBeGreaterThan(150); expect(list, n).toContain(n); }
  });
  it('has no card for what was left out', () => { for (const c of city.landmarks!) expect(c.name).not.toMatch(/Evely|Cinnabar Creek|Pine Point|La Casa|Lake Okanagan Resort/); });
  it('is led to by six views, which look at the shore', () => {
    expect(views.map(([n]) => n)).toEqual(['Bear Creek', 'Traders Cove', 'Wilson Landing', 'Fintry', 'Fintry and Ewings Landing', 'Killiney Beach']); for (const [n] of views) expect(city.places!.filter(([p]) => p === n), n).toHaveLength(1);
    for (const [n, v] of views as [string, { x: number; z: number }][]) { expect(Math.abs(v.x), n).toBeLessThan(1500); expect(-v.z, n).toBeGreaterThan(4000); expect(-v.z, n).toBeLessThan(34000); }
  });
  it.skipIf(!existsSync(TILES))('says nothing of a drawn bed, for the map draws none here', () => {
    // as in shorebeaches.test.ts: beach at the base of a ground tile is the bed of the lake
    const BEACH = 7; for (const c of cards.filter((q) => SWIM.includes(q.kind!))) {
      const e = Math.floor(c.at[0] / 1000), k = Math.floor(c.at[1] / 1000); let near = Infinity, seen = 0;
      for (let i = e - 1; i <= e + 1; i++) for (let j = k - 1; j <= k + 1; j++) { const f = `${TILES}${i}_${j}.bin.gz`; if (!existsSync(f)) continue; seen++; const b = gunzipSync(readFileSync(f)), t = decodeTile(b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer).s, p = t.bp as Int16Array | undefined, m = t.ba as Uint8Array; for (let v = 0; p && v < p.length; v += 4) if (m[v] === BEACH) near = Math.min(near, Math.hypot(i * 1000 + 500 + p[v]! / 16 - c.at[0], j * 1000 + 500 - p[v + 2]! / 16 - c.at[1])); }
      expect(seen, c.name).toBeGreaterThan(0); expect(near < 60, c.name).toBe(/bed under the water is representative/.test(c.drawn ?? ''));
    }
  });
});
