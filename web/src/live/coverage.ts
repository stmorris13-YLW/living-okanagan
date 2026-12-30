import { Late } from './late.ts';
import { speaks, type Measure, type Near, type Spot, type Station } from './conditions.ts';

/**
 * How much the map knows of an area: how much of what is there has data (coverage), and how sure that is (confidence). A city's own script works both out against other
 * surveys (cities/kelowna/audit/known.py) and writes /city/coverage.json; the weather is worked out here, from the stations of the moment. An area without words is not
 * in the file, and nothing is said of it: the file does not know why, so the page cannot tell.
 */
export type Cover = 'well' | 'part' | 'little' | 'not known';
export type Sure = 'high' | 'medium' | 'low' | 'not known';
/** no `sure` where there is nothing to be sure of */ export type Row = [cover: Cover, sure: Sure | null, why: string];
export interface CoverFile { /** the map it was compared for */ map: string; /** when */ compared: string; /** the year of the survey */ flown: number; groups: string[]; /** a row for each group; null where the area has none of it */ areas: Record<string, (Row | null)[]> }

export class Coverage extends Late<CoverFile> {
  constructor() { super('/city/coverage.json'); }
  of(area: string): [group: string, row: Row][] | null { const f = this.file, l = f && Object.hasOwn(f.areas, area) ? f.areas[area] : null; return l ? l.flatMap((r, i) => (r ? [[f!.groups[i], r] as [string, Row]] : [])) : null; }
}

/** what is asked of the weather, and how near a station has to be for more than medium, in metres. Farther than LIMITS (live/conditions.ts) no station speaks at all */
export const ASKED: [Measure, string][] = [['temp', 'air temperature'], ['wind', 'wind'], ['air', 'air quality']]; export const NEAR = 5000;
/** The weather of a place by the stations that speak now: how many of the three have one near enough, and how near the one for the air's temperature stands. */
export function weather(p: Spot, by: Record<Measure, Station[]>, words: (n: Near) => string): Row {
  const got = ASKED.map(([m, n]) => ({ m, n, by: speaks(m, p, by[m]) })), there = got.filter((g) => g.by), none = got.filter((g) => !g.by).map((g) => g.n), t = got[0].by, cap = (s: string) => s[0].toUpperCase() + s.slice(1);
  const why = [...there.map((g) => `${g.n} from ${g.by!.st.name}, ${words(g.by!)}`), ...(none.length ? [`no station near enough speaks for ${none.join(' or ')} now`] : [])].map((s) => cap(s) + '.').join(' ');
  return [there.length === ASKED.length ? 'well' : there.length ? 'part' : 'little', !there.length ? null : !t ? 'not known' : t.far <= NEAR ? 'high' : 'medium', why];
}
