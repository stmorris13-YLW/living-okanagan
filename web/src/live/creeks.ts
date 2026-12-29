import { LOCALE } from '../../../shared/units.ts';
import type { Poi } from '../ui/place.ts';
import { Late } from './late.ts';
import type { Spot } from './world.ts';

/**
 * The creeks by name, and where the water of each goes: /city/creeks.json, written by a city's own script (cities/kelowna/bake/creeks.py),
 * which follows the Province's map of streams. Fetched when something first needs it (late.ts). A city has it when a group of city.json names it.
 */
export const CREEKS = 'creeks';
/** its name, metres east and north of a point half way along, the land that drains into it in square kilometres, what its water passes from its mouth on, and the lakes that the creek itself runs through, from the top: places in `names` */
export type Creek = [name: string, x: number, n: number, km2: number, way: number[], lakes: number[]];
export interface CreeksFile { /** the day the atlas was read */ read: string; names: string[]; creeks: Creek[] }
/** the mark is larger for more land */
export const large = (km2: number) => (km2 >= 200 ? 11 : km2 >= 50 ? 9.5 : km2 >= 10 ? 8 : 6.5);
const ATLAS = 'https://catalogue.data.gov.bc.ca/dataset/freshwater-atlas-stream-network';

export class Creeks extends Late<CreeksFile> {
  constructor() { super('/city/creeks.json'); }
  get count() { return this.file?.creeks.length ?? 0; }
  spots(): Spot[] { return (this.file?.creeks ?? []).map((c, i) => ({ id: `creek:${i}`, n: c[0], x: c[1], z: -c[2], layer: CREEKS, size: large(c[3]) })); }
  /** what search finds: two creeks may share a name, so each says where its water goes first */
  poi(): Poi[] { return (this.file?.creeks ?? []).map((c, i): Poi => ({ ...this.card(i)!, s: `to ${this.file!.names[c[4][0]]}` })); }
  card(i: number): Poi | null {
    const c = this.file?.creeks[i]; if (!c) return null; const [n, x, y, km2, way, lakes] = c, F = this.file!, to = way.map((k) => F.names[k]);
    return { id: `creek:${i}`, n, k: 'Creek', x, z: -y, w: 0, sort: 'creek', layers: [CREEKS], card: () => ({
      dist: 2500, open: 'Whether there is water in it now is not known here. Many creeks are dry in summer.', text: `Its water goes to ${to[0]}${to.length > 1 ? `, then ${to.slice(1).join(', ')}` : ''}.`,
      rows: [['Runs through', lakes.map((k) => F.names[k]).join(', ') || null], ['Land that drains into it', `${km2.toLocaleString(LOCALE, { maximumFractionDigits: km2 < 10 ? 1 : 0 })} km²`]], drawn: 'The way follows the streams of the Province’s map. Pipes, ditches and water taken out are not on it. Beyond the edge of the map only the rivers are named, not their lakes.', from: [[`Province of British Columbia, Freshwater Atlas (read ${F.read})`, ATLAS]],
    }) };
  }
}
