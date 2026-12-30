// Photographs of places, kept with the map (docs/PHOTOGRAPHS-ASSESSMENT.md says how they were chosen).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CITY } from '../../../shared/city.ts';
import { licence, type Photo, Photos } from '../../../web/src/live/photos.ts';

const at = new URL('../static/city/photos/', import.meta.url), F = JSON.parse(readFileSync(new URL('index.json', at), 'utf8')) as { photos: Photo[] }, P = new Photos(); P.file = F;
const places = readdirSync(new URL('../places/', import.meta.url)).filter((f) => f.endsWith('.json')).flatMap((f) => (JSON.parse(readFileSync(new URL('../places/' + f, import.meta.url), 'utf8')).landmarks ?? []) as { name: string; at: [number, number] }[]);

describe('the photographs', () => {
  it('are here, one to a place, and none without its line in the list', () => { expect(CITY.photos).toBe(true); expect(readdirSync(at).sort()).toEqual([...F.photos.map((p) => p[3] + '.webp'), 'index.json'].sort()); expect(new Set(F.photos.map((p) => p[0])).size).toBe(F.photos.length); expect(F.photos.length).toBeGreaterThanOrEqual(20); });
  it('name their maker, licence, year and page, as the licences ask', () => {
    for (const [n, , , , , , what, by, terms, year, page] of F.photos) { expect(what && by, n).toBeTruthy(); expect(terms === 'Public domain' || !!licence(terms), `${n}: ${terms}`).toBe(true); expect(year, n).toBeGreaterThanOrEqual(2005); expect(page, n).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:[^\s"]+$/); }
    expect(licence('CC BY-SA 4.0')).toBe('https://creativecommons.org/licenses/by-sa/4.0/'); expect(licence('Public domain')).toBeUndefined();
  });
  it('are small, and of the size the list says', () => { for (const p of F.photos) { const f = new URL(p[3] + '.webp', at), b = readFileSync(f); expect(statSync(f).size, p[0]).toBeLessThan(70_000); expect(b.toString('latin1', 8, 15), p[0]).toBe('WEBPVP8'); expect([b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff], p[0]).toEqual([p[4], p[5]]); expect(b.includes('EXIF'), `${p[0]}: it still says where and with what it was taken`).toBe(false); } });
  it('stand on the card of their own place, and not on that of another by the same name', () => {
    const own = F.photos.filter((p) => { const m = places.find((l) => l.name === p[0]); return m && Math.hypot(m.at[0] - p[1], m.at[1] - p[2]) < 100; }).map((p) => p[0]); expect(F.photos.map((p) => p[0]).filter((n) => !own.includes(n))).toEqual(['Knox Mountain Park', 'William R. Bennett Bridge', 'CedarCreek Estate Winery', 'Kalamalka Lake']);   // from the map, the makers of wine, and the names of the water
    expect(P.of({ n: 'Quails’ Gate Estate Winery', x: -5042, z: 4946 })?.[3]).toBe('quails-gate'); expect(P.of({ n: 'City Park', x: 16000, z: -42000 })).toBeNull(); expect(P.of({ n: 'City Park Skatepark', x: -464, z: 314 })).toBeNull();
  });
});
