import { CITY } from '../../../shared/city.ts';
import { LOCALE } from '../../../shared/units.ts';
import type { From, Poi } from '../ui/place.ts';
import { Late } from './late.ts';
import type { Spot } from './world.ts';

/**
 * Where one can stay: /city/stay.json, written by a city's own script (cities/kelowna/bake/stay.py), which holds one rule for all of them.
 * It is fetched when something first needs it (late.ts). A city has the layer when a group of city.json (layers.groups) names it.
 */
export const STAY = 'stay';
/** its name, kind, metres east and north, address, own web page, who lists it (1 Overture, 2 the city's second list, 3 both), and a key that lasts as long as its source knows it */
export type StayAt = [name: string, kind: string, x: number, n: number, address: string, site: string, by: number, key: string];
/** in an order that is by chance and the same for everybody: where two marks would cover each other, the first is shown */
export interface StayFile { /** the day of Overture's release */ release: string; stays: StayAt[] }

const date = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString(LOCALE, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
const OVERTURE: From[number] = ['Overture Maps', 'https://overturemaps.org/'];
export class Stays extends Late<StayFile> {
  constructor() { super('/city/stay.json'); }
  get count() { return this.file?.stays.length ?? 0; }
  spots(): Spot[] { return (this.file?.stays ?? []).map((s, i) => ({ id: `stay:${i}`, n: s[0], x: s[2], z: -s[3], layer: STAY })); }
  /** what search finds, by name, kind, town, and the words people use for all of them */
  poi(): Poi[] { return (this.file?.stays ?? []).map((s, i): Poi => ({ ...this.card(i)!, s: s[4].split(', ').pop() })); }
  card(i: number): Poi | null {
    const s = this.file?.stays[i]; if (!s) return null; const [n, k, x, y, a, site, by, key] = s, kind = k[0].toUpperCase() + k.slice(1), of = CITY.stay, report = of?.report, list = of?.list;
    return { id: `stay:${i}`, n, k: kind, x, z: -y, w: 0, sort: 'stay', key, also: `place to stay, accommodation, lodging, hotel, ${a.split(', ').pop()}`, layers: [STAY], card: () => ({
      dist: 500, site: site || undefined, open: 'We have not checked that it is open: ask before you go.',
      text: by === 2 && list ? `Listed by ${list.says}.` : `Listed by Overture Maps, release of ${date(this.file!.release)}${by === 3 && list ? `, and by ${list.says}` : ''}.`, rows: [['Address', a]],
      ...(report ? { last: [['Say that it has closed', () => { window.open(`${report}?${new URLSearchParams({ title: `Closed: ${n}`, body: `${n}, ${a}\n\nHow do you know, and since when?\n` })}`, '_blank', 'noopener'); }]] as [string, () => void][] } : {}),
      drawn: of?.rule, from: [...(by & 1 ? [OVERTURE] : []), ...(by & 2 && list ? [list.from] : [])],
    }) };
  }
}
