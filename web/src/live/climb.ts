import { long, pathsOf, type Trail } from './trails.ts';

/**
 * How much a trail climbs, reckoned from the ground of the map. That is an estimate: the ground is a grid of heights, so a bridge
 * reads as a dip, a cutting as a hump, and a path along a steep side wavers. So the heights are evened out over a hundred metres
 * of the way, and a rise or a fall counts once it comes to ten metres. How this compares with published figures is in docs/DISCOVERY-DATA.md.
 */
export interface Climb {
  /** metres of the stretch it is told for: open, and without a break */ m: number; /** all of the trail that is open */ all: number;
  /** metres up and down, walked from the lower end */ up: number; down: number; /** it comes back to where it began */ loop: boolean;
  /** the heights along it, evenly spaced from the lower end */ y: number[];
}
const STEP = 10, EVEN = 100, COUNTS = 10, POINTS = 140, LOOP = 60, LEAST = 300, MEET = 5;

/** heights along a line at even steps, with the step in metres */
export function along(p: [number, number][], height: (x: number, z: number) => number): { y: number[]; step: number } {
  const l = long(p), n = Math.max(1, Math.round(l / STEP)), y: number[] = []; let i = 1, s = 0; const part = () => Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); let d = part();
  for (let k = 0; k <= n; k++) { const at = (l * k) / n; while (s + d < at && i < p.length - 1) { s += d; i++; d = part(); } const f = d ? Math.min(1, (at - s) / d) : 0; y.push(height(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, -(p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f))); }
  return { y, step: l / n };
}
/** each height the mean of those round it; the ends stay as they are */
export function even(y: number[], reach: number): number[] { return y.map((_, i) => { const e = Math.min(reach, i, y.length - 1 - i); let s = 0; for (let k = i - e; k <= i + e; k++) s += y[k]; return s / (2 * e + 1); }); }
/** metres up and down in all, leaving out every turn smaller than `counts` */
export function upDown(y: number[], counts = COUNTS): [number, number] {
  let up = 0, down = 0, turn = y[0], far = y[0], dir = 0, lo = y[0], hi = y[0];
  for (const v of y) {
    if (!dir) { lo = Math.min(lo, v); hi = Math.max(hi, v); if (v - lo >= counts) { down += turn - lo; dir = 1; turn = lo; far = v; } else if (hi - v >= counts) { up += hi - turn; dir = -1; turn = hi; far = v; } continue; }
    if ((v - far) * dir > 0) far = v; else if ((far - v) * dir >= counts) { if (dir > 0) up += far - turn; else down += turn - far; turn = far; far = v; dir = -dir; }
  }
  if (!dir) { const net = y[y.length - 1] - y[0]; return [Math.max(0, net), Math.max(0, -net)]; } if (dir > 0) up += far - turn; else down += turn - far; return [up, down];
}
/** The longest part of a way, and on from both its ends through the parts that begin or end there: the longest of them where several do. A trail is often kept in pieces that touch. */
export function through(parts: [number, number][][]): [number, number][] {
  const rest = parts.filter((p) => p.length > 1).sort((a, b) => long(b) - long(a)); let way = [...(rest.shift() ?? [])]; const meet = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= MEET;
  for (let turn = 0; turn < 2; turn++) { for (;;) { const end = way[way.length - 1], i = way.length ? rest.findIndex((p) => meet(p[0], end) || meet(p[p.length - 1], end)) : -1; if (i < 0) break; const [p] = rest.splice(i, 1); way = [...way, ...(meet(p[0], end) ? p : [...p].reverse())]; } way.reverse(); }
  return way;
}
/** The climb of a trail, or null where it is too short to tell. */
export function climbOf(t: Trail, height: (x: number, z: number) => number): Climb | null {
  const parts = pathsOf(t), p = through(parts), l = p.length ? long(p) : 0; if (l < LEAST) return null;
  const a = along(p, height), y = even(a.y, Math.round(EVEN / a.step / 2)), z = p[p.length - 1]; if (y[y.length - 1] < y[0]) y.reverse(); const [up, down] = upDown(y), n = Math.min(POINTS, y.length);
  return { m: l, all: parts.reduce((s, q) => s + long(q), 0), up, down, loop: Math.hypot(z[0] - p[0][0], z[1] - p[0][1]) < LOOP, y: Array.from({ length: n }, (_, i) => y[Math.round((i * (y.length - 1)) / (n - 1))]) };
}
