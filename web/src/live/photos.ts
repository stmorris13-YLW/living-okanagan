import { fold } from '../ui/search.ts';
import type { Poi } from '../ui/place.ts';
import { Late } from './late.ts';

/** One photograph of a place: the place's name and where it is, the file, its size, what it shows, who made it, the licence, the year, the page it is from, and whether it was cut. All were made smaller. */
export type Photo = [place: string, x: number, n: number, file: string, w: number, h: number, what: string, by: string, licence: string, year: number, page: string, cut: number];
/** where a licence can be read; a picture in the public domain has none */
export const licence = (l: string) => { const m = /^CC (BY(?:-SA)?) (\d\.\d)$/.exec(l); return m ? `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/` : undefined; };

/** Photographs of places, kept with the map and not asked of anybody when a card is opened: /city/photos/index.json, fetched by the first card of a place (late.ts). A city has them when its city.json says so (`photos`). */
export class Photos extends Late<{ photos: Photo[] }> {
  constructor() { super('/city/photos/index.json'); }
  /** the photograph of a place: the same name, and near by, as two places can share one */
  of(p: Pick<Poi, 'n' | 'x' | 'z'>): Photo | null { return this.file?.photos.find((q) => Math.hypot(q[1] - p.x, q[2] + p.z) < 3000 && fold(q[0]) === fold(p.n)) ?? null; }
}
