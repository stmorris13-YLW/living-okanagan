import { LOCALE } from '../../../shared/units.ts';
import type { From, Poi } from '../ui/place.ts';
import { Late } from './late.ts';
import type { Spot } from './world.ts';

/**
 * Farms that sell to the public, and when fruit is usually ripe: /city/farms.json, written by a city's own script (cities/kelowna/bake/farms.py).
 * It is fetched when something first needs it (late.ts). A city has the layer when a group of city.json (layers.groups) names it.
 */
export const FARMS = 'farms';
/** its name, kind, metres east and north, address, what it sells in the licence's words, when, and its fruit: 1 all that grow here, 0 none, or the ones it names */
export type FarmAt = [name: string, kind: string, x: number, n: number, address: string, sells: string, when: string, fruit: 0 | 1 | string[]];
export interface FarmFile {
  /** the day the list was read */ read: string; /** who licenses them, for the small print */ from: From; /** what the licence is, in a sentence that ends with the day */ says: string; farms: FarmAt[];
  /** the usual harvest, by part of the valley, and which part the markets are in; a market that is not in the list is in a part the table has no row for */
  seasons: { from: From[number]; part: string; parts: Record<string, { blossom: string; harvest: [fruit: string, when: string][] }>; of: Record<string, string> };
}
/** when fruit is usually ripe near a place: rows, the blossom, and who says so */
export interface Ripe { rows: [string, string][]; blossom: string; from: From }

const date = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString(LOCALE, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }), key = (n: string) => n.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export class Farms extends Late<FarmFile> {
  constructor() { super('/city/farms.json'); }
  get count() { return this.file?.farms.length ?? 0; }
  spots(): Spot[] { return (this.file?.farms ?? []).map((f, i) => ({ id: `farm:${i}`, n: f[0], x: f[2], z: -f[3], layer: FARMS })); }
  poi(): Poi[] { return (this.file?.farms ?? []).map((_, i) => this.card(i)!); }
  card(i: number): Poi | null {
    const f = this.file?.farms[i]; if (!f) return null; const [n, k, x, y, address, sells, when] = f;
    return { id: `farm:${i}`, n, k, x, z: -y, w: 0, sort: 'farm', key: key(n), s: address.split(', ').pop(), also: 'farm, farm gate, farm stand, fruit stand, orchard, produce', layers: [FARMS], card: () => ({
      dist: 400, open: 'Its season and hours are not known here: ask before you go.', text: `${this.file!.says} ${date(this.file!.read)}.`,
      rows: [['Address', address], ...(sells ? [['Sells', sells] as [string, string]] : []), ...(when ? [['When', when] as [string, string]] : [])], drawn: 'The mark is on the lot, not on the door.', from: this.file!.from,
    }) };
  }
  /** When fruit is usually ripe, for the card of a farm that sells fruit or of a market: in general, never about this year, and nothing where the table has no row. */
  ripe(p: Poi): Ripe | null {
    const s = this.file?.seasons; if (!s) return null; const farm = p.id?.startsWith('farm:') ? this.file!.farms[+p.id.slice(5)] : null, part = s.parts[farm ? s.part : s.of[p.n]]; if (!part || farm?.[7] === 0) return null;
    const own = farm && Array.isArray(farm[7]) ? farm[7] : null; return { rows: part.harvest.filter(([f]) => !own || own.includes(f)), blossom: part.blossom, from: [s.from] };
  }
}
