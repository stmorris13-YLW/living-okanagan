import type { Entity } from '../../../shared/model.ts';
import { toX, toZ } from '../../../shared/geo.ts';
import { curve, type Curve } from './snow.ts';

/**
 * What the air is doing between instruments. A feed says what a station measures in `props.met`; this works out the wind
 * and the warmth at any point from the stations round it. Those in between are estimates, so each comes with how much it can be
 * trusted (`sure`, 0 to 1): it falls away with the distance to the nearest station and with the height above it, and
 * what is drawn fades out with it. A hill nobody measures is left blank, not guessed at.
 */
export interface Met { id: string; name: string; x: number; z: number; /** metres above the sea */ y: number; /** °C */ c?: number; /** wind in m/s as measured */ mps?: number; /** where it comes from, degrees */ deg?: number; /** metres above the ground it was measured at */ h?: number; /** when it was read */ at?: number }

/** The stations among what is on the map. `ground` is the height of the land, for a station that does not give its own. */
export function metOf(list: Iterable<Entity>, ground: (x: number, z: number) => number, now = Infinity): Met[] {
  const out: Met[] = [];
  for (const e of list) {
    const m = e.kind === 'sensor' ? (e.props.met as Partial<Met> | undefined) : undefined; if (!m || typeof m !== 'object' || (e.expires && e.expires < now)) continue; const x = toX(e.lon), z = toZ(e.lat), num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
    const c = num(m.c), mps = num(m.mps); if (c === undefined && mps === undefined) continue; out.push({ id: e.id, name: e.label, x, z, y: e.alt ?? ground(x, z), c, mps, deg: num(m.deg), h: num(m.h), at: e.t });
  }
  return out;
}

const S = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, RAD = Math.PI / 180;
/** Wind near the ground is slowed by it. What a sensor at height h would read at the usual 10 m, over fields and orchards (the log law, with a roughness of 0.1 m). */
export const at10m = (mps: number, h = 10) => (h >= 9 ? mps : (mps * Math.log(10 / 0.1)) / Math.log(Math.max(0.5, h) / 0.1));
/** from the nearest station: all of it within `near`, none beyond `far` */
const NEAR = 5000, FAR = 13000;
const trust = (d: number, up: number) => (1 - S(NEAR, FAR, d)) * (1 - S(120, 420, up));

export interface Wind { /** m/s toward the east and toward the south (the scene's x and z), at 10 m */ u: number; v: number; sure: number }
/** The wind at a point: stations count by the square of how near they are, and one with no direction only when it is calm. */
export function windAt(l: Met[], x: number, z: number, y?: number): Wind {
  let u = 0, v = 0, n = 0, d0 = Infinity, y0 = 0;
  for (const m of l) {
    if (m.mps === undefined || (m.deg === undefined && m.mps > 0.6)) continue; const d2 = (m.x - x) ** 2 + (m.z - z) ** 2, w = 1 / (d2 + 1.2e6), s = m.deg === undefined ? 0 : at10m(m.mps, m.h), a = ((m.deg ?? 0) + 180) * RAD;
    u += w * s * Math.sin(a); v -= w * s * Math.cos(a); n += w; if (d2 < d0) { d0 = d2; y0 = m.y; }
  }
  return n ? { u: u / n, v: v / n, sure: trust(Math.sqrt(d0), y === undefined ? 0 : y - y0) } : { u: 0, v: 0, sure: 0 };
}

/** The station that speaks for a place: the nearest that measures `what`, if it is near enough and not far below. */
export function nearest(l: Met[], x: number, z: number, y: number, what: 'c' | 'mps', within = 9000): Met | undefined {
  let b: Met | undefined, bd = within; for (const m of l) { if (m[what] === undefined || Math.abs(y - m.y) > 250) continue; const d = Math.hypot(m.x - x, m.z - z); if (d < bd) { bd = d; b = m; } } return b;
}

/**
 * Warmth anywhere: first by height, from every station high and low, so that hills are not given the valley's cold; then
 * leaning to what the stations close by differ from that. Above the highest it cools by 6.5 degrees a kilometre, and is trusted less.
 */
export function warmth(l: Met[]): ((x: number, z: number, y: number) => { c: number; sure: number }) | null {
  const t = l.filter((m): m is Met & { c: number } => m.c !== undefined), by: Curve | null = curve(t.map((m): [number, number] => [m.y, m.c])); if (!by || t.length < 3) return null;
  const top = Math.max(...t.map((m) => m.y)), low = Math.min(...t.map((m) => m.y)), at = (y: number) => (y > top ? by(top) - 0.0065 * (y - top) : by(Math.max(low, y))), off = t.map((m) => m.c - at(m.y)), high = t.filter((m) => m.y > low + 600).length > 1;
  return (x, z, y) => {
    let r = 0, n = 0, d0 = Infinity, up = Infinity; for (let i = 0; i < t.length; i++) { const m = t[i], d2 = (m.x - x) ** 2 + (m.z - z) ** 2, w = (1 / (d2 + 2e6)) * Math.exp(-(((m.y - y) / 300) ** 2)); r += w * off[i]; n += w; if (d2 < d0) d0 = d2; up = Math.min(up, Math.abs(y - m.y)); }
    // with stations on the hills too, height is what tells: they stand for ground 30 km off. Without, only near the valley's own
    return { c: at(y) + (r / (n + 2e-9)), sure: high ? (1 - S(16000, 34000, Math.sqrt(d0))) * (1 - S(300, 900, up)) : (1 - S(7000, 16000, Math.sqrt(d0))) * (1 - S(100, 320, up)) };
  };
}
