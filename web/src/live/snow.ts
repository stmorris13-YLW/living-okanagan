/**
 * Snow, frost and warmth by height. A valley can be green under white hills, so a city with high ground is not given one
 * depth of snow: stations at different heights are joined into a curve, and the ground is whitened by its own height.
 */
export interface SnowStation { id: string; name: string; lat: number; lon: number; /** metres above the sea */ z: number; /** metres of snow on the ground */ depthM?: number; tempC?: number; /** the newest of what it said */ at?: number; /** when each of the two was read, where the feed tells */ depthAt?: number; airAt?: number }
/** The env record "snow" (server): stations, and the frost of the winter so far at a few heights, in degree-days. */
export interface SnowEnv { stations?: SnowStation[]; frost?: [number, number][]; season?: string }
export type Curve = (z: number) => number;
export const SLOTS = 8;

/**
 * Joins [height, value] pairs into a curve. Stations within 60 m of height of each other count as one, at their mean.
 * Below the lowest the value holds; above the highest it goes on as it rose between the top two, by half as much again at most.
 */
export function curve(points: [number, number][]): Curve | null {
  const p = points.filter(([z, v]) => Number.isFinite(z) && Number.isFinite(v)).sort((a, b) => a[0] - b[0]); if (!p.length) return null;
  const g: [number, number, number][] = [];   // height, value, how many
  for (const [z, v] of p) { const l = g[g.length - 1]; if (l && z - l[0] < 60) { const n = l[2]; l[0] = (l[0] * n + z) / (n + 1); l[1] = (l[1] * n + v) / (n + 1); l[2]++; } else g.push([z, v, 1]); }
  return (z) => {
    if (z <= g[0][0]) return g[0][1]; const e = g.length - 1;
    if (z >= g[e][0]) { if (!e) return g[e][1]; const s = (g[e][1] - g[e - 1][1]) / (g[e][0] - g[e - 1][0]), m = Math.abs(g[e][1]) * 0.5; return g[e][1] + Math.min(m, Math.max(-m, s * (z - g[e][0]))); }
    let i = 1; while (g[i][0] < z) i++; const [a, u] = g[i - 1], [b, v] = g[i]; return u + ((v - u) * (z - a)) / (b - a);
  };
}

/** Depth by height, from the city's own weather station (its height, its depth) and the snow stations. Never below zero. */
export function depths(low: [number, number] | null, env?: SnowEnv | null): Curve {
  const c = curve([...(low ? [low] : []), ...(env?.stations ?? []).filter((s) => s.depthM != null).map((s): [number, number] => [s.z, s.depthM!])]);
  return (z) => Math.max(0, c?.(z) ?? 0);
}

/** Air temperature by height: between stations where there are any, and otherwise 6.5 degrees colder for each kilometre up. */
export function temps(low: [number, number] | null, env?: SnowEnv | null): Curve | null {
  const pts: [number, number][] = [...(low ? [low] : []), ...(env?.stations ?? []).filter((s) => s.tempC != null).map((s): [number, number] => [s.z, s.tempC!])]; const c = curve(pts); if (!c) return null;
  const top = Math.max(...pts.map((p) => p[0])), at = c(top); return (z) => (z > top ? at - 0.0065 * (z - top) : c(z));
}

/** A curve read off at the heights the shaders know. */
export function sample(c: Curve, y0: number, step: number, out: Float32Array = new Float32Array(SLOTS)): Float32Array { for (let i = 0; i < out.length; i++) out[i] = c(y0 + step * i); return out; }
