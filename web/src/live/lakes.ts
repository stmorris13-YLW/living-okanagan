import type { From } from '../ui/place.ts';
import { Late } from './late.ts';

/**
 * How clear a lake was, and how much phosphorus was in it, year by year: /city/lakes.json, written by a city's own script
 * (cities/kelowna/bake/lakes.py) from the samples of those who look after the water. Samples, a few in a year: they say nothing of the
 * water today. Fetched when the card of one of the lakes is first opened; city.json names them (`sampled`).
 */
/** a day as one number, 20260908, and what was measured; with how far down the water was taken from and to, in metres, where it was taken in a bottle; and 1 where it was less than that, too little for the method to see */
export type Sample = [day: number, v: number, top?: number, bottom?: number, less?: 1];
/** one sample of each year: from March or April, and from the end of the summer */
export type Seasons = [spring: Sample[], late: Sample[]];
export interface Sampled { /** where in the lake */ n: string; /** clarity: metres down to where a white disc is lost to sight */ c: Seasons; /** phosphorus: micrograms in a litre */ p: Seasons }
export interface LakesFile { /** the day the samples were read */ read: string; /** who measured, and their page */ by: [string, string]; /** how far they have checked it */ note: string; /** where to ask what a sample does not say */ ask: [string, string][]; lakes: { n: string; at: Sampled[] }[] }
export interface LakeWater { at: Sampled[]; from: From; note: string; ask: [string, string][] }
/** the kind of a lake that is a name on the map */
export const WATER = 'Water';

/** the latest of both seasons */
export const newest = ([a, b]: Seasons): Sample | undefined => [a.at(-1), b.at(-1)].filter((s): s is Sample => !!s).sort((x, y) => y[0] - x[0])[0];

export class Lakes extends Late<LakesFile> {
  constructor(readonly names: string[] = []) { super('/city/lakes.json'); }
  /** What is known of a lake by its name; null until the list is here, and for a lake that nobody samples. */
  water(n: string): LakeWater | null { const l = this.file?.lakes.find((q) => q.n === n); if (!l) return null; const { by, read, note, ask } = this.file!; return { at: l.at, from: [[`${by[0]} (read ${read})`, by[1]]], note, ask }; }
}
