// Farms that sell to the public, and when fruit is usually ripe (cities/kelowna/bake/farms.py).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Farms, type FarmFile } from '../../../web/src/live/farms.ts';
import type { Poi } from '../../../web/src/ui/place.ts';

const read = (f: string) => JSON.parse(readFileSync(new URL('../' + f, import.meta.url), 'utf8')), F = read('static/city/farms.json') as FarmFile, own = read('farms.json'), A = new Farms(); A.file = F;
const card = (n: string) => A.card(F.farms.findIndex((f) => f[0] === n))!, town = (n: string) => A.ripe({ n, k: 'Farmers market', x: 0, z: 0, w: 0 } as Poi);

describe('the farm stands', () => {
  it('are those a person took, each once, and none of those left out', () => { expect(F.farms.length).toBeGreaterThan(35); const took = own.take.map((t: string[]) => t[1]); expect(F.farms.filter((f) => !took.includes(f[0]))).toEqual([]); expect(new Set(F.farms.map((f) => f[0])).size).toBe(F.farms.length); expect(new Set(A.poi().map((p) => p.key)).size).toBe(F.farms.length); for (const [n] of own.leave) expect(JSON.stringify(F).toLowerCase()).not.toContain(n.toLowerCase()); });
  it('carry no name of a person as the licences write them, no telephone and no licence number', () => { for (const f of F.farms) { expect(f[0]).not.toMatch(/^[\p{L}-]+, \p{L}/u); expect(f[4]).toMatch(/^[\d-]+ .+, Kelowna$/); } expect(JSON.stringify(F.farms)).not.toMatch(/\b\d{7}\b|\d{3}[-. ]\d{3}[-. ]\d{4}|@/); });
  it('say who licensed them and when, and what is not known', () => { const c = card('Hilltop Market').card!(); expect(c.text).toMatch(/^Licensed by the City of Kelowna for farm retail, by its list as read on \d+ \w+ 20\d\d\.$/); expect(c.open).toMatch(/season and hours are not known/); expect(c.rows).toEqual([['Address', '3652 East Kelowna Rd, Kelowna'], ['When', 'Seasonal, April to November, by its licence']]); });
});

describe('when fruit is usually ripe', () => {
  it('is told where fruit is sold: of the fruit a stand names, or of all', () => { expect(A.ripe(card('Close to Home'))!.rows).toEqual([['Pears', 'mid August to mid September'], ['Apples', 'September to late October']]); expect(A.ripe(card('Kelowna Fruit Stand'))!.rows).toHaveLength(5); for (const n of ['Bok is Baas Farm', "Gemma's Farm Stand", 'Posies & Pedals Flower Farm', 'Glenmore Greenhouses']) expect(A.ripe(card(n)), n).toBeNull(); });
  it('is told at the markets the Province has a row for, and not where it has none', () => { expect(town("Vernon Farmers' Market")!.blossom).toBe('mid April to mid May'); expect(town("Kelowna Farmers' and Crafters' Market")!.blossom).toBe('mid April to early May'); for (const n of ["Penticton Farmers' Market", 'Naramata Community Market', 'Summerland District Market']) expect(town(n), n).toBeNull(); const names = (read('static/city/outdoors.json').visits as { n: string }[]).map((v) => v.n); for (const n of Object.keys(F.seasons.of)) if (n !== 'Davison Orchards') expect(names).toContain(n); });
  it('never speaks of now or of this year', () => { expect(JSON.stringify(F.seasons)).not.toMatch(/\b(now|today|currently|202\d)\b/i); });
});
