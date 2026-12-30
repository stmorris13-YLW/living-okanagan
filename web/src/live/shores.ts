/** Which of the city's known lakes a place is near, and how high that lake stands (city.json `shores`, `lake` and `lakes`). For what the page tells, not for what it draws: a dock or a boat stands on the water as the tile draws it (Tiles.water). */
import { CITY, type City } from '../../../shared/city.ts';

/** a place further than this from every lake is told no height above one, in metres */
export const NEAR = 5000;
export interface Near { name: string; /** its surface in metres above the sea; undefined where the map has it at another height than it has */ level?: number; /** the one whose gauge moves the water of the map */ main: boolean; /** metres to its shore, 0 on the water */ off: number }

/** metres from a point to an outline, 0 inside it; line: x, n, x, n */
export function offShore(x: number, n: number, line: number[]): number {
  let d = Infinity, inside = false; for (let i = 0, j = line.length - 2; i < line.length; j = i, i += 2) {
    const ax = line[j], an = line[j + 1], bx = line[i], bn = line[i + 1], dx = bx - ax, dn = bn - an, t = Math.max(0, Math.min(1, ((x - ax) * dx + (n - an) * dn) / (dx * dx + dn * dn || 1)));
    d = Math.min(d, Math.hypot(x - ax - dx * t, n - an - dn * t)); if (an > n !== bn > n && x < ax + ((bx - ax) * (n - an)) / (bn - an)) inside = !inside;
  }
  return inside ? 0 : d;
}
/** The nearest of the city's known lakes within `reach` metres. A city that gives its lake no shore has only the one: every place is near it. */
export function lakeBy(x: number, n: number, c: Pick<City, 'lake' | 'lakes' | 'shores'> = CITY, reach = NEAR): Near | null {
  if (!c.shores) return c.lake ? { name: c.lake.names[0], level: c.lake.level, main: true, off: 0 } : null;
  let best: Near | null = null; for (const [name, line] of Object.entries(c.shores)) { const off = offShore(x, n, line), main = name === c.lake?.names[0]; if (off <= reach && (!best || off < best.off)) best = { name, main, off, level: main ? c.lake!.level : c.lakes?.find((l) => l.names.includes(name))?.level }; }
  return best;
}
