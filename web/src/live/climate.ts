import { CITY } from '../../../shared/city.ts';

/**
 * This day in other years, from a file of the city: for each town and day of the year the usual high and low, and the highest and lowest that
 * were measured, with their years (cities/kelowna/bake/climate.mjs). The records of a town are joined from several stations, so they tell of a
 * day and never of how the climate changed.
 */
export type Row = [high: number | null, low: number | null, highest: number, inYear: number, lowest: number, inYear: number, years: number];
export interface Climate { source: [string, string]; read: string; usual: [number, number]; towns: Record<string, { since: number; to: string; days: Row[] }> }

/** the day of the year in the city, 0 for 1 January, in a year that has a 29 February */
export function dayOf(t: number, tz = CITY.tz): number {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, month: 'numeric', day: 'numeric' }).formatToParts(t), n = (k: string) => Number(p.find((x) => x.type === k)!.value);
  return (Date.UTC(2000, n('month') - 1, n('day')) - Date.UTC(2000, 0, 1)) / 86400e3;
}

/** What to say of a reading beside its day, or null where it is nothing out of the way. Two figures that look alike are not called different. */
export function beside(c: number, [high, low, highest, , lowest]: Row): string | null {
  const v = Math.round(c), r = Math.round; if (v > r(highest)) return 'higher than any on this date'; if (v < r(lowest)) return 'lower than any on this date';
  return high !== null && v > r(high) ? 'above the usual high' : low !== null && v < r(low) ? 'below the usual low' : null;
}
