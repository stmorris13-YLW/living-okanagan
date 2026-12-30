// The public beaches of West Kelowna, Vernon and Coldstream: one card for each, which says who looks after it, where each fact is from and what is not known.
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { cityFiles, type City } from '../../../shared/city.ts';
import { decodeTile } from '../../../web/src/engine/codec.ts';

const read = (f: string) => JSON.parse(readFileSync(new URL(`../places/${f}.json`, import.meta.url), 'utf8')) as Pick<City, 'landmarks' | 'places'>;
/** the file of each shore, how many cards it has, and which of them are boat launches */
const SHORES: [string, number, string[]][] = [
  ['westbeaches', 19, ['Dupuis Boat Launch', 'Gellatly Boat Launch']],
  ['northbeaches', 13, ['Kalavista Boat Launch', 'Kinloch Boat Launch', 'Westkal Boat Launch']],
];
const TILES = new URL('../../../web/public/city/g/', import.meta.url).pathname;
const city = cityFiles('kelowna') as City, cards = SHORES.flatMap(([f]) => read(f).landmarks!);
const said = (c: (typeof cards)[number]) => c.about!.match(/[^.]+\./g)!.map((s) => s.trim());
const DATED = /^By [^:]*\(read in (January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d\): /, FACILITY = /washroom|toilet|lifeguard|dogs|fee\b|parking|picnic|bench|playground|\bsand\b|sandy|pebble|gravel|kayak|volleyball/i;

describe('the beaches of West Kelowna, Vernon and Coldstream', () => {
  it('are those of the official lists that can be placed, without a private one and without the two beside a reserve', () => {
    for (const [f, n, boats] of SHORES) { const l = read(f).landmarks!; expect(l, f).toHaveLength(n); expect(l.filter((c) => c.kind === 'Boat launch').map((c) => c.name)).toEqual(boats); }
    // Aberdeen Park: the City calls it a park, the Province's list calls it private. Rotary Beach and the dog beach on Gellatly Bay: 5 and 78 m from a reserve (PD-13)
    for (const c of city.landmarks!) if (/West Kelowna|Westbank/.test(c.about ?? '')) expect(c.name).not.toMatch(/Aberdeen|Yacht Club$|Rotary Beach|Dog Beach/);
  });
  it('say whose they are, and have a source and a date for every facility, or say that it is not known', () => {
    for (const c of cards) {
      expect(c.about, c.name).toMatch(/City of West Kelowna|District of Coldstream|City of Vernon|BC Parks/); expect(said(c).filter((s) => s.startsWith('Not known: ')), c.name).toHaveLength(1); expect(said(c).filter((s) => DATED.test(s)), c.name).toHaveLength(1);
      const [, facts, rest] = c.about!.match(/^(.*?): (.*)$/s)!; expect(facts, c.name).toMatch(/\(read in/); expect(facts.replace(/ \(read in.*/, '').replace(/boat launch|page on dogs/gi, ''), `${c.name}: a facility before its source`).not.toMatch(FACILITY); expect(rest, c.name).toBeTruthy();
      expect(c.link![1], c.name).toMatch(/^https:\/\/(www\.(westkelownacity|vernon|coldstream)|bcparks)\.ca\/./);
    }
  });
  it('never say that something is there and not known at once', () => {
    for (const c of cards) { const [, there, not] = c.about!.match(/\): (.*?)\. Not known: ([^.]*)\./s)!; for (const [w, r] of [['washrooms', /washroom|toilet/], ['dogs', /dogs/], ['parking', /parking|car park/], ['sand or stones', /sand|pebble|gravel/], ['boats', /kayak|motor/]] as const) if (not.includes(w)) expect(there, `${c.name}: ${w}`).not.toMatch(r); }
  });
  it.skipIf(!existsSync(TILES))('say that the bed is representative where the map draws one, and only there', () => {
    // the base of a ground tile is what lies lowest, and beach there is the bed of the lake: four numbers to a point, x, height and z in sixteenths of a metre from the tile's middle
    const BEACH = 7, bed = (x: number, n: number) => { const e = Math.floor(x / 1000), k = Math.floor(n / 1000); let near = Infinity; for (let i = e - 1; i <= e + 1; i++) for (let j = k - 1; j <= k + 1; j++) { const f = `${TILES}${i}_${j}.bin.gz`; if (!existsSync(f)) continue; const b = gunzipSync(readFileSync(f)), t = decodeTile(b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer).s, p = t.bp as Int16Array | undefined, m = t.ba as Uint8Array; for (let v = 0; p && v < p.length; v += 4) if (m[v] === BEACH) near = Math.min(near, Math.hypot(i * 1000 + 500 + p[v] / 16 - x, j * 1000 + 500 - p[v + 2] / 16 - n)); } return near; };
    for (const c of cards) if (c.kind !== 'Boat launch') expect(bed(c.at[0], c.at[1]) < 60, c.name).toBe(/bed under the water is representative/.test(c.drawn ?? '')); expect(cards.filter((c) => c.shape === 'partly')).toHaveLength(6);
  });
  it('do not say that a swim is safe or advised', () => { for (const c of cards) expect(`${c.about} ${c.drawn ?? ''}`, c.name).not.toMatch(/\bsafe|shallow|deep\b|wade|good for swimming|great spot/i); });
  it('are told once: no other card has the name or stands on the same spot', () => {
    const bare = (n: string) => n.toLowerCase().replace(/\b(lake|park|the|west kelowna)\b/g, '').replace(/[\s,]+/g, ' ').trim();
    for (const c of cards) for (const m of city.landmarks!) if (m.name !== c.name) { const off = Math.hypot(m.at[0] - c.at[0], m.at[1] - c.at[1]); expect(bare(m.name) === bare(c.name) && off < 5000, `${c.name}, ${m.name}`).toBe(false); expect(off, `${c.name}, ${m.name}`).toBeGreaterThan(60); }
  });
});
