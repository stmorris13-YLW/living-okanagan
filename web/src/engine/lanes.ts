/**
 * The middle lines of the streets, read back out of what a tile draws of them. The bake lays a street as a strip of triangles whose corners say what it is, how wide,
 * how many lanes, how far across the strip they are and how far along the street (tools/bake/bake.py, `ribbon`). Where "across" is nought runs the middle, so nothing has to
 * be baked for the cars that drive there (live/roadnet.ts), and they are always on the street that is drawn.
 */
export interface Line { /** what it is made of: 30 street, 31 avenue, 32 highway (docs/SHARED-NUMBERS.md) */ mat: number; /** metres */ w: number; /** lanes 0-15, 16 one way, 32 a ramp, 64 drawn in detail */ info: number; /** on a bridge */ up: boolean; /** x, y, z, how much the road rises to its right, a metre; four by four, in the order the street runs */ p: Float32Array }
export const ONE = 16, RAMP = 32, FINE = 64, BARE = 128;
const STREET = 30, HIGHWAY = 32;
type Sec = Record<string, { [i: number]: number; length: number } | undefined>;
interface Bit { a: number[]; b: number[]; sa: number; sb: number; rise: number }

/** p: four numbers to a corner, 16 to a metre, the fourth the way along, 4 to a metre; a: material, across, width, info */
function bits(p: { [i: number]: number }, a: { [i: number]: number }, ix: { [i: number]: number; length: number }, up: boolean, out: Map<string, Bit[]>) {
  for (let k = 0; k < ix.length; k += 3) {
    const v = [ix[k], ix[k + 1], ix[k + 2]], m = a[v[0] * 4]; if (m < STREET || m > HIGHWAY) continue; const cut: number[][] = [];
    for (let e = 0; e < 3; e++) {
      const i = v[e], j = v[(e + 1) % 3], ca = a[i * 4 + 1] - 127.5, cb = a[j * 4 + 1] - 127.5; if (ca < 0 === cb < 0) continue;
      const t = ca / (ca - cb), at = (o: number) => p[i * 4 + o] + (p[j * 4 + o] - p[i * 4 + o]) * t; cut.push([at(0) / 16, at(1) / 16, at(2) / 16, at(3) / 4]);
    }
    if (cut.length !== 2) continue; let [q, r] = cut; const d = r[3] - q[3]; if (Math.abs(d) < 0.02) continue;   // a round end, all of it at one place along the street
    if (d > 4000 || (d < 0 && d > -4000)) [q, r] = [r, q]; const dx = r[0] - q[0], dz = r[2] - q[2], L = Math.hypot(dx, dz); if (L < 0.01) continue;
    // the plane of the triangle says how the road leans
    const P = (n: number, o: number) => p[v[n] * 4 + o] / 16, ux = P(1, 0) - P(0, 0), uy = P(1, 1) - P(0, 1), uz = P(1, 2) - P(0, 2), wx = P(2, 0) - P(0, 0), wy = P(2, 1) - P(0, 1), wz = P(2, 2) - P(0, 2), det = ux * wz - uz * wx;
    const gx = det ? (uy * wz - uz * wy) / det : 0, gz = det ? (ux * wy - uy * wx) / det : 0, rise = Math.max(-0.12, Math.min(0.12, (gx * -dz + gz * dx) / L));
    const key = `${m},${a[v[0] * 4 + 2]},${a[v[0] * 4 + 3] & ~BARE},${up ? 1 : 0}`; let l = out.get(key); if (!l) out.set(key, (l = [])); l.push({ a: q, b: r, sa: q[3], sb: r[3], rise });
  }
}
const G = 4, cell = (x: number, z: number) => Math.round(x * G) * 65536 + Math.round(z * G);
/** the bits laid end to end: they touch, and the way along the street goes on */
function join(l: Bit[], near = 0.3): Bit[][] {
  const from = new Map<number, number[]>(), used = new Uint8Array(l.length), into = new Uint8Array(l.length), next = new Int32Array(l.length).fill(-1);
  l.forEach((b, i) => { const k = cell(b.a[0], b.a[2]), q = from.get(k); if (q) q.push(i); else from.set(k, [i]); });
  l.forEach((b, i) => {
    let best = -1, bd = near; for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) for (const j of from.get(cell(b.b[0] + u / G, b.b[2] + v / G)) ?? []) {
      if (j === i || into[j]) continue; const c = l[j], ds = Math.abs(c.sa - b.sb); if (ds > 0.8 && ds < 7990) continue; const d = Math.hypot(c.a[0] - b.b[0], c.a[2] - b.b[2]) + ds * 0.05; if (d < bd) { bd = d; best = j; } }
    if (best >= 0) { next[i] = best; into[best] = 1; }
  });
  const out: Bit[][] = [], walk = (i: number) => { const c: Bit[] = []; for (; i >= 0 && !used[i]; i = next[i]) { used[i] = 1; c.push(l[i]); } if (c.length) out.push(c); };
  l.forEach((_, i) => { if (!into[i]) walk(i); }); l.forEach((_, i) => walk(i)); return out;
}
/** Points on a line that say nothing: closer than `eps` to the straight way between their neighbours. */
export function thinned(p: number[][], eps = 0.06): number[][] {
  const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1; const todo: [number, number][] = [[0, p.length - 1]];
  while (todo.length) {
    const [i, j] = todo.pop()!; if (j - i < 2) continue; const [a, b] = [p[i], p[j]], d = [0, 1, 2].map((o) => b[o] - a[o]), L = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1; let far = eps, at = -1;
    for (let k = i + 1; k < j; k++) { const t = Math.max(0, Math.min(1, ((p[k][0] - a[0]) * d[0] + (p[k][1] - a[1]) * d[1] + (p[k][2] - a[2]) * d[2]) / L)), e = Math.hypot(p[k][0] - a[0] - d[0] * t, p[k][1] - a[1] - d[1] * t, p[k][2] - a[2] - d[2] * t); if (e > far) { far = e; at = k; } }
    if (at > 0) { keep[at] = 1; todo.push([i, at], [at, j]); }
  }
  return p.filter((_, i) => keep[i]);
}
/** Every street of a tile, in metres from its middle. */
export function linesOf(s: Sec): Line[] {
  const by = new Map<string, Bit[]>(), out: Line[] = []; for (const k of ['o', 'r', 's']) if (s[k + 'p'] && s[k + 'i']) bits(s[k + 'p']!, s[k + 'a']!, s[k + 'i']!, k === 's', by);
  for (const [k, l] of by) {
    const [mat, w, info, up] = k.split(',').map(Number);
    for (const c of join(l)) {
      const q = [[...c[0].a.slice(0, 3), c[0].rise], ...c.map((b) => [...b.b.slice(0, 3), b.rise])], t = thinned(q); let L = 0; for (let i = 1; i < t.length; i++) L += Math.hypot(t[i][0] - t[i - 1][0], t[i][2] - t[i - 1][2]);
      if (L > 0.4) out.push({ mat, w: w / 4, info, up: !!up, p: Float32Array.from(t.flat()) });
    }
  }
  return out;
}
