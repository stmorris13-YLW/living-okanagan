/**
 * The open water of the map, one flat sheet from horizon to horizon at the height of the lake (or the sea) the city stands on. A second lake lower than that
 * one would lie under it, and so would the land round it. Where city.json gives such a lake a `sheet`, the open water of that part of the map stands at that lake's level.
 * The step between the two is under the land, for the box is drawn where neither lake is.
 */
import { CITY, type City } from '../../../shared/city.ts';

/** the part of the map with a level of its own, in the page's metres, z to the south */
export interface Pool { x0: number; z0: number; x1: number; z1: number; level: number }
export function poolOf(c: Pick<City, 'lakes'>): Pool | null { const l = c.lakes?.find((q) => q.sheet); if (!l) return null; const [w, s, e, n] = l.sheet!; return { x0: w, z0: -n, x1: e, z1: -s, level: l.level }; }
export const POOL = poolOf(CITY);
/** How high the open water stands at a point, when that of the city's own lake stands at `tide`: whether there is any there is another question. */
export const standsAt = (x: number, z: number, tide: number, p: Pool | null = POOL) => (p && x >= p.x0 && x < p.x1 && z >= p.z0 && z < p.z1 ? p.level : tide);
/** The same at rest, with no gauge heard. */
export const restsAt = (x: number, z: number, c: Pick<City, 'lake'> = CITY, p: Pool | null = POOL) => standsAt(x, z, c.lake?.level ?? 0, p);

/** What the water is mirrored about, which can be one level only: that of the pool if more of the open water in view is the pool's, by the points seen of it. */
export function mirrorOf(seen: { x: number; z: number }[], tide: number, p: Pool | null = POOL) { if (!p) return tide; let n = 0; for (const q of seen) n += standsAt(q.x, q.z, NaN, p) === p.level ? 1 : -1; return n > 0 ? p.level : tide; }

/** Flat squares over `half` metres each way, none larger than `step`, cut along the edges of the pool so that the two parts meet without a gap: the corners as x, z, and the triangles of the open water and of the pool, seen from above. */
export function squares(half: number, step: number, p: Pool | null = POOL): { at: number[]; open: number[]; pool: number[] } {
  const n = Math.ceil((2 * half) / step), cuts = (own: number[]) => [...new Set([...Array.from({ length: n + 1 }, (_, i) => -half + (i * 2 * half) / n), ...own.map((v) => Math.min(half, Math.max(-half, v)))])].sort((u, v) => u - v);
  const X = cuts(p ? [p.x0, p.x1] : []), Z = cuts(p ? [p.z0, p.z1] : []), at = Z.flatMap((z) => X.flatMap((x) => [x, z])), open: number[] = [], pool: number[] = [];
  for (let j = 0; j + 1 < Z.length; j++) for (let i = 0; i + 1 < X.length; i++) {
    const x = (X[i] + X[i + 1]) / 2, z = (Z[j] + Z[j + 1]) / 2, k = j * X.length + i, m = k + X.length;
    (p && x >= p.x0 && x < p.x1 && z >= p.z0 && z < p.z1 ? pool : open).push(k, m, k + 1, k + 1, m, m + 1);
  }
  return { at, open, pool };
}
