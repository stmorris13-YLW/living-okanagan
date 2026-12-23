/** The last day of one reading, an hour apart, for the line drawn on a sensor's card (web/src/ui/spark.ts). */
export interface Trace { name: string; unit: string; /** when the first value was read (epoch ms); each of the rest is an hour later */ t0: number; v: (number | null)[] }
const HOUR = 3600e3;
/** For each whole hour of the last day, the reading nearest to it, if there is one within the half hour either side. Nothing when fewer than six hours have one. */
export function trace(r: [t: number, v: number][], name: string, unit: string, now: number, digits = 1): Trace | undefined {
  const end = Math.floor(now / HOUR), k = 10 ** digits, best = new Map<number, [number, number]>();
  for (const [t, v] of r) { const h = Math.round(t / HOUR), off = Math.abs(t - h * HOUR), b = best.get(h); if (Number.isFinite(v) && (!b || off < b[0])) best.set(h, [off, v]); }
  let v: (number | null)[] = Array.from({ length: 25 }, (_, i) => { const b = best.get(end - 24 + i); return b ? Math.round(b[1] * k) / k : null; }), t0 = (end - 24) * HOUR;
  while (v.length && v[0] === null) { v = v.slice(1); t0 += HOUR; } while (v.length && v.at(-1) === null) v.pop();
  return v.filter((x) => x !== null).length < 6 ? undefined : { name, unit, t0, v };
}
