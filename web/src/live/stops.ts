import { LOCALE } from '../../../shared/units.ts';
import { dayKey } from '../ui/dom.ts';
import type { Poi } from '../ui/place.ts';
import { Late } from './late.ts';
import type { Spot } from './world.ts';

/**
 * Bus stops and what leaves from each, by the timetable: /city/stops.json, written by a city's own script (cities/kelowna/bake/stops.py).
 * It is fetched when something first needs it (late.ts). A city has the layer when a group of city.json (layers.groups) names it.
 */
export const STOPS = 'busstops';
/** a route in one direction: its number, where it says it goes, departures on [Monday to Thursday, Friday, Saturday, Sunday], those of the first from 7:00 to 19:00, the longest wait in those hours where they
 * come unevenly ([the bus before it, the bus after it] in minutes, 0 for none), and its days where it does not run on all of Monday to Thursday */
export type Line = [route: string, to: string, days: [number, number, number, number], often: number, wait?: [number, number] | 0, on?: string];
/** which system, its name, metres east and north, its lines with the most frequent first, the first and last bus of each kind of day in minutes, 0 where there is none, and the number BC Transit gives it, which lasts from one timetable to the next. Two systems that share a stop have one number for it, so its lasting name has the system too: "stop:kelowna-103079" */
export type Stop = [system: number, name: string, x: number, n: number, lines: Line[], ends: ([number, number] | 0)[], number: string];
export interface StopsFile { /** the day the timetables were read */ read: string; /** the four days that were counted */ days: string[]; systems: { n: string; from: string; to: string; u: string }[]; stops: Stop[] }

const KINDS = ['Mon to Thu', 'Fri', 'Sat', 'Sun'], DAY = 12 * 60;
const clock = (m: number) => `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`;
const date = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString(LOCALE, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
/** the same said of days that follow one another is said once: "71 Mon to Fri, 43 Sat, 33 Sun" */
export function byDay(v: string[], on = ''): string {
  const out: string[] = on ? [`${v[0]} on ${on} only`] : []; for (let i = on ? 1 : 0; i < v.length; i++) { let j = i; while (j + 1 < v.length && v[j + 1] === v[i]) j++; const [a, b] = [KINDS[i].split(' to ')[0], KINDS[j].split(' to ').pop()!]; out.push(`${v[i]} ${a === b ? a : i === 0 && j === 3 ? 'every day' : `${a} to ${b}`}`); i = j; } return out.join(', ');
}
/** how often the best route comes, one direction alone: two routes that share a stop do not come evenly, so they are not added up */
export function often(l: Line | undefined): string | null {
  if (!l || !l[3]) return null; const [route, , , n, wait, on] = l, e = DAY / n, every = e < 20 ? Math.round(e) : Math.round(e / 5) * 5;
  const none = wait ? `, none ${!wait[0] ? `before ${clock(wait[1])}` : !wait[1] ? `after ${clock(wait[0])}` : `between ${clock(wait[0])} and ${clock(wait[1])}`}` : '';
  return `${n < 9 || wait ? `${n} ${n === 1 ? 'bus' : 'buses'}` : `A bus about every ${every} minutes`} by route ${route}, ${on ? `on ${on} only,` : 'Monday to Thursday'} from 7:00 to 19:00${none}.`;
}
/** the mark is larger where a bus comes more often */
export const size = (s: Stop) => { const n = s[4][0]?.[3] ?? 0; return n >= 48 ? 11 : n >= 24 ? 9.5 : n >= 12 ? 8 : 6.5; };

export class Stops extends Late<StopsFile> {
  constructor() { super('/city/stops.json'); }
  get count() { return this.file?.stops.length ?? 0; }
  spots(): Spot[] { return (this.file?.stops ?? []).map((s, i) => ({ id: `stop:${i}`, n: s[1], x: s[2], z: -s[3], layer: STOPS, size: size(s) })); }
  /** what search finds: many stops share a name, one on each side of a street, so each says where its most frequent bus goes, and its number */
  poi(): Poi[] { return (this.file?.stops ?? []).map((s, i): Poi => ({ ...this.card(i)!, of: this.card(i)!, k: 'Bus stop', s: `route ${s[4][0][0]}, ${s[4][0][1]}${s[4].length > 1 ? ` and ${s[4].length - 1} more` : ''} · ${s[6]}` })); }
  card(i: number, today = dayKey(Date.now())): Poi | null {
    const s = this.file?.stops[i]; if (!s) return null; const [k, n, x, y, lines, ends, number] = s, q = this.file!.systems[k], more = lines.length - 8, some = lines.filter((l) => l[2][0]), alone = some.every((l) => l[5] === some[0][5]) ? some[0]?.[5] : '';
    return { id: `stop:${i}`, n, k: `Bus stop · ${q.n}`, x, z: -y, w: 0, sort: 'stop', key: `${q.u.split('/').filter(Boolean).pop()}-${number}`, also: number, layers: [STOPS], card: () => ({
      dist: 500, site: q.u, open: today > q.to ? `This timetable ended on ${date(q.to)}: see BC Transit’s own page.` : 'By the timetable of an ordinary week. Holidays differ, and a bus may be late.',
      text: often(lines[0]) ?? 'No bus from 7:00 to 19:00 from Monday to Thursday.', rows: [...lines.slice(0, 8).map(([r, to, days, , , on]): [string, string] => [`Route ${r}`, `${to}: ${byDay(days.map((d) => (d ? String(d) : 'none')), on)}`]), ['More routes', more > 0 ? String(more) : null],
        ['First and last', byDay(ends.map((e) => (e ? `${clock(e[0])} to ${clock(e[1])}` : 'none')), alone)], ['Timetable', `${date(q.from)} to ${date(q.to)}`], ['Stop number', number]],
      from: [[`BC Transit (read ${this.file!.read})`, q.u]],
    }) };
  }
}
