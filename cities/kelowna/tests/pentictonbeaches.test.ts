// The public beaches of Penticton: one card for each, which says where every fact is from and what is not known.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cityFiles, type City } from '../../../shared/city.ts';

const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const city = cityFiles('kelowna') as City, mine = JSON.parse(read('../places/pentictonbeaches.json')) as Pick<City, 'landmarks' | 'places'>, cards = mine.landmarks!;
const said = (c: (typeof cards)[number]) => c.about!.match(/[^.]+\./g)!.map((s) => s.trim());
const DATED = /(the Province's list of local parks|OpenStreetMap) \((January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d\)/i;
const FACILITY = /washroom|toilet|lifeguard|dog owner|off-leash|dogs|dog beach|boat|launch|hours|open|concession|playground|parking|shower|sand\b|stones|gravel|boulder/i;

describe("Penticton's beaches", () => {
  it('are the six that were settled, without the private one and the one that waits for a decision', () => {
    expect(cards.map((c) => c.name)).toEqual(['Okanagan Beach', 'Marina Way Beach', 'Three Mile Beach', 'Three Mile Dog Beach', 'Skaha Lake Beach', 'Lakeside Road Dog Beach']);
    for (const c of city.landmarks!) expect(c.name).not.toMatch(/Airport Beach|Sudbury/);
  });
  it('have a source and a date for every facility and surface, or say that it is not known', () => {
    for (const c of cards) for (const s of said(c)) if (FACILITY.test(s)) expect(s.startsWith('Not known: ') || DATED.test(s), `${c.name}: ${s}`).toBe(true);
    for (const c of cards) { expect(said(c).filter((s) => s.startsWith('Not known: ')), c.name).toHaveLength(1); expect(c.about, c.name).toMatch(/Not known: .*washrooms.*boats.*hours/); expect(c.about, c.name).toMatch(/City of Penticton/); expect(c.link![1], c.name).toMatch(/^https:\/\/www\.penticton\.ca\/./); }
  });
  it('give no word on swimming or safety', () => { for (const c of cards) expect(`${c.about} ${c.drawn ?? ''}`, c.name).not.toMatch(/swim|bath|safe|danger|shallow|deep|wade/i); });
  it('are described once: no other card has the name, calls itself a beach there, or stands on the same spot', () => {
    const bare = (n: string) => n.toLowerCase().replace(/\b(lake|park|the)\b/g, '').replace(/\s+/g, ' ').trim();
    for (const c of cards) for (const m of city.landmarks!) if (m.name !== c.name) {
      const off = Math.hypot(m.at[0] - c.at[0], m.at[1] - c.at[1]); expect(bare(m.name) === bare(c.name) && off < 5000, `${c.name}, ${m.name}`).toBe(false);
      expect(off, `${c.name}, ${m.name}`).toBeGreaterThan(/beach/i.test(`${m.name} ${m.kind}`) ? 150 : 60);
    }
  });
  it('have a view of their own only where none of the others shows them', () => { expect(mine.places!.map(([n]) => n)).toEqual(['Three Mile Beach']); });
});
