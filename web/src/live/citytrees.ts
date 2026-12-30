import { CITY } from '../../../shared/city.ts';
import { height, METRIC } from '../../../shared/units.ts';
import type { Poi } from '../ui/place.ts';

/**
 * What a tree of the city's own inventory is. Trees are drawn in bulk and the drawing does not know which is which; the place is the key. The list lies in squares under /city/trees/, written by a city's own script
 * (cities/kelowna/bake/treelist.py), and is fetched at the first press close to the ground there: the names the squares share once, and then the square. A tree that is not on the list has no card: its place and kind are the map's estimate.
 */
export interface Kinds { /** the day the list was read */ read: string; /** metres along a square */ side: number; trees: number; squares: string[]; /** common name, name in Latin (a genus alone where the species is not recorded), variety */ kinds: [string, string, string][] }
/** a square: decimetres east and north, each from the one before, height in decimetres, kind, trunk in cm and year of the record after 2000, 0 where they are not known */
export interface Square { x: number[]; n: number[]; h: number[]; k: number[]; d: number[]; y: number[] }
export interface Tree { x: number; z: number; h: number; k: number; d: number; y: number }
type V = { x: number; y: number; z: number };
/** the tallest that a tree is drawn, and how close two trunks are one tree to the hand, in metres */
const TALL = 32, ONE = 0.5, AGAIN = 15e3;
/** how wide a crown is drawn for its height, about: the shader varies it from tree to tree (engine/trees.ts) */
const wide = (h: number) => Math.min(h * 0.34, 6);

export function unpack(q: Square): Tree[] { let x = 0, n = 0; return q.x.map((_, i) => ({ x: (x += q.x[i]) / 10, z: -(n += q.n[i]) / 10, h: q.h[i] / 10, k: q.k[i], d: q.d[i], y: q.y[i] && 2000 + q.y[i] })); }
/** How far along a line of sight it meets a tree, or null: a post with a round crown, as tall as it is drawn. `d` has length 1. */
export function meets(o: V, d: V, t: Pick<Tree, 'x' | 'z' | 'h'>, foot: number): number | null {
  const r = wide(t.h), a = d.x * d.x + d.z * d.z, ex = o.x - t.x, ez = o.z - t.z, b = ex * d.x + ez * d.z, q = b * b - a * (ex * ex + ez * ez - r * r); if (a < 1e-9 ? ex * ex + ez * ez > r * r : q < 0) return null;
  let from = a < 1e-9 ? 0 : (-b - Math.sqrt(q)) / a, to = a < 1e-9 ? Infinity : (-b + Math.sqrt(q)) / a; const low = foot + t.h * 0.12, high = foot + t.h;
  if (Math.abs(d.y) < 1e-9) { if (o.y < low || o.y > high) return null; } else { const u = (low - o.y) / d.y, v = (high - o.y) / d.y; from = Math.max(from, Math.min(u, v)); to = Math.min(to, Math.max(u, v)); }
  from = Math.max(from, 0); return from <= to ? from : null;
}

export class CityTrees {
  kinds: Kinds | null = null; private squares = new Map<string, Tree[]>(); private coming = new Map<string, Promise<void>>(); private not = 0;
  constructor(private at = '/city/trees/') {}
  private get<T>(f: string, done: (v: T) => void): Promise<void> {
    let p = this.coming.get(f); if (!p) { p = (async () => { try { const r = await fetch(this.at + f); if (!r.ok) throw r.status; done(await r.json() as T); } catch { this.not = performance.now() + AGAIN; } finally { this.coming.delete(f); } })(); this.coming.set(f, p); } return p;
  }
  /** The squares that the end of a line of sight passes over: from the ground it meets back to where it is higher than any tree. */
  private under(ground: V, d: V): string[] { const s = this.kinds!.side, l = Math.min(400, TALL / Math.max(-d.y, 0.05)), of = (k: number) => `${Math.floor((ground.x - d.x * l * k) / s)}_${Math.floor(-(ground.z - d.z * l * k) / s)}`; return [...new Set([of(0), of(0.5), of(1)])].filter((q) => this.kinds!.squares.includes(q)); }
  private lacks(ground: V, d: V) { return !this.kinds || this.under(ground, d).some((q) => !this.squares.has(q)); }
  /** whether all that is needed to answer a press there has come */ knows(ground: V, d: V): boolean { return !this.lacks(ground, d); }
  /** Fetches what is needed to answer a press there; null when it is all here, or was refused a moment ago. */
  want(ground: V, d: V): Promise<void> | null {
    if (!this.lacks(ground, d) || performance.now() < this.not) return null;
    return (async () => { if (!this.kinds) await this.get<Kinds>('kinds.json', (v) => { this.kinds = v; }); if (this.kinds) await Promise.all(this.under(ground, d).filter((q) => !this.squares.has(q)).map((q) => this.get<Square>(q + '.json', (v) => { this.squares.set(q, unpack(v)); }))); })();
  }
  /** The first listed tree a line of sight meets, no nearer than `cut` metres (those are not drawn close up), and how far off. */
  hit(o: V, d: V, ground: V, foot: (x: number, z: number) => number, cut = 0): { dist: number; trees: Tree[] } | null {
    if (this.lacks(ground, d) && !this.kinds) return null; const back = Math.min(400, TALL / Math.max(-d.y, 0.05)) + 12; let best: Tree | null = null, dist = Infinity;
    const all = this.under(ground, d).flatMap((q) => this.squares.get(q) ?? []); for (const t of all) { if (Math.abs(t.x - ground.x) > back || Math.abs(t.z - ground.z) > back) continue; const m = meets(o, d, t, foot(t.x, t.z)); if (m !== null && m >= cut && m < dist) { dist = m; best = t; } }
    return best && { dist, trees: [best, ...all.filter((t) => t !== best && Math.hypot(t.x - best!.x, t.z - best!.z) <= ONE)] };
  }
  /** What is known of it. Two trunks closer together than one can press are both named. */
  card(l: Tree[]): Poi | null {
    const of = CITY.treelist, K = this.kinds; if (!K || !of || !l.length) return null; const [t, ...more] = l, [n, latin, sort] = K.kinds[t.k] ?? ['Tree', '', ''], other = [...new Set(more.map((q) => K.kinds[q.k]?.[0]).filter((v): v is string => !!v && v !== n))];
    return { n: n || 'Tree', k: 'Tree', x: t.x, z: t.z, w: 0, layers: ['trees'], card: () => ({
      dist: 120, lies: true, text: [`Recorded by ${of.by}.${!n && !latin ? ' The record names no kind.' : latin && !latin.includes(' ') ? ' The record names no species.' : ''}`, other.length ? `Another tree stands at the same spot in the list: ${other.join(', ')}.` : ''].filter(Boolean).join(' '),
      rows: [['Kind', latin || null], ['Variety', sort || null], ['Trunk', t.d ? `${METRIC ? `${t.d} cm` : `${Math.round(t.d / 2.54)} in`} across, ${t.y ? `recorded in ${t.y}` : 'date of the record not known'}` : 'not recorded'], ['Height', `about ${height(t.h)}, estimated`]],
      drawn: 'The height is estimated from the trunk and the shape is that of its kind: neither was measured on this tree. Its age and health are not in the list.', from: [[`${of.from[0]} (read ${K.read})`, of.from[1]]],
    }) };
  }
}

/**
 * A press where the list may still be on its way. It waits a moment, and then opens what else lies there. Where that was nothing, it says that it is looking and tries once more when the list has come,
 * or says that it found none, unless the visitor has pressed elsewhere, moved the map or turned to something else since: `still` tells.
 */
export async function pressed(wait: Promise<void> | null, o: { open: () => void; empty: () => boolean; still: () => boolean; found: () => boolean; looking: () => void; none: () => void }, ms = 1200): Promise<void> {
  if (!wait) return o.open(); let here = false; const come = wait.then(() => { here = true; });
  await Promise.race([come, new Promise((r) => setTimeout(r, ms))]); if (!o.still()) return; o.open(); if (here || !o.empty()) return;
  o.looking(); await come; if (!o.still() || !o.empty()) return; if (o.found()) o.open(); else o.none();
}
