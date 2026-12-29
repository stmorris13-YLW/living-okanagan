// The cards of the provincial parks, ecological reserves and protected areas: who looks after each, and a link. BC Parks' pages could not be opened when they were written, so no rule is told.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cityFiles } from '../../../shared/city.ts';

const root = new URL('../../../', import.meta.url), read = (f: string) => JSON.parse(readFileSync(new URL(f, root), 'utf8')), MAP = 'web/public/city/places.json';
type Card = { name: string; kind: string; at: [number, number]; about: string; link: [string, string] };
const cards: Card[] = read('cities/kelowna/places/provincial.json').landmarks, all: Card[] = cityFiles('kelowna').landmarks;
/** the park a name means, whichever way it is written */
const park = (n: string) => n.toLowerCase().replace(/\b(provincial|park)\b/g, '').replace(/[^a-z]+/g, ' ').trim();

describe('the provincial parks', () => {
  it('has a card for 22 of the 25 inside the map, of three kinds', () => {
    const n = (k: string) => cards.filter((c) => c.kind === k).length;
    expect([cards.length, n('Provincial park'), n('Ecological reserve'), n('Protected area')]).toEqual([22, 13, 7, 2]);
  });
  // docs/DISCOVERY-DATA.md, MAP-017: they wait for the user's word (PD-13)
  it('leaves out the three that wait', () => { for (const n of ['Ellison Provincial Park', 'Kekuli Bay Provincial Park', 'Campbell-Brown (Kalamalka Lake) Ecological Reserve']) expect(all.filter((m) => park(m.name) === park(n)), n).toHaveLength(0); });
  it('says who looks after each, and links to a page of its own at BC Parks', () => {
    for (const c of cards) { expect(c.about, c.name).toContain('Looked after by BC Parks'); expect(c.link[0]).toBe('BC Parks'); expect(c.link[1], c.name).toMatch(/^https:\/\/bcparks\.ca\/[a-z-]+\/$/); }
    expect(new Set(cards.map((c) => c.link[1])).size).toBe(22);
  });
  it('gives no park a second card or a second name', () => { for (const c of cards) expect(all.filter((m) => park(m.name) === park(c.name) && Math.hypot(m.at[0] - c.at[0], m.at[1] - c.at[1]) < 5000 /* Penticton has an Okanagan Lake Park of its own */).map((m) => m.name)).toEqual([c.name]); });
  it('tells no rule that nobody has read, and takes no mark for an entrance', () => {
    for (const c of cards) { expect(c.about, c.name).not.toMatch(/\b(dogs?|pets?|camp\w*|fires?|open from|closed|season|allowed|e-?bikes?)\b/i); expect(c.about).toContain('The mark does not show an entrance.'); if (c.kind === 'Ecological reserve') expect(c.about).toContain('Whether visitors may go in is not known here'); }
  });
  it('has its source on record, with the licence and the day', () => {
    const s = read('cities/kelowna/registry/sources.json').find((q: any) => q.id === 'provincial-parks'); expect(s.license).toBe('Open Government Licence - British Columbia'); expect(s.tested.at).toBe('2026-12-29');
  });
  // the map's own entry gives way to a card of the same name within 200 m; under another name or farther off, search would find the park twice
  it.skipIf(!existsSync(new URL(MAP, root)))('stands where the map has the park, under the same name', () => {
    const poi: { n: string; k: string; x: number; y: number }[] = read(MAP).poi.filter((p: any) => p.k === 'leisure=nature_reserve' || p.k === 'leisure=park'); for (const c of cards) { const same = poi.filter((p) => park(p.n) === park(c.name)); expect(same.map((p) => p.n), c.name).toEqual([c.name]); expect(Math.hypot(same[0].x - c.at[0], same[0].y - c.at[1]), c.name).toBeLessThan(200); }
  });
});
