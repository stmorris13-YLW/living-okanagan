import * as THREE from 'three';

/**
 * What drives on the streets and stands in the car parks: a dozen kinds of cars, and trucks, vans, trailers and a school bus. Every shape is made here from a few
 * measures. All of them lie in one texture, so that a street full of different ones is drawn in a single call: a corner knows its number, the thing its row.
 * Forward is +x, right is +z, the origin on the road under the middle; metres. No maker's design and no company's livery is copied.
 */
export const PART = { paint: 0, glass: 1, trim: 2, tyre: 3, rim: 4, head: 5, tail: 6, left: 7, right: 8, metal: 9, white: 10, accent: 11, plate: 12, load: 13, bed: 14, window: 15, marker: 16, screen: 17 } as const;
const P = PART; type V3 = [number, number, number];
/** a shape under way: corners three by three, each with its part and, once `smooth` has run, its normal */
export class Shape {
  p: number[] = []; part: number[] = []; n: number[] = [];
  tri(a: V3, b: V3, c: V3, part: number) { this.p.push(...a, ...b, ...c); this.part.push(part, part, part); }
  quad(a: V3, b: V3, c: V3, d: V3, part: number) { this.tri(a, b, c, part); this.tri(a, c, d, part); }
  /** a quad and its mirror image across the middle */
  both(a: V3, b: V3, c: V3, d: V3, part: number, other = part) { this.quad(a, b, c, d, part); const m = (v: V3): V3 => [v[0], v[1], -v[2]]; this.quad(m(d), m(c), m(b), m(a), other); }
  pair(a: V3, b: V3, c: V3, part: number) { this.tri(a, b, c, part); const m = (v: V3): V3 => [v[0], v[1], -v[2]]; this.tri(m(c), m(b), m(a), part); }
  /** x0..x1, y0..y1, z0..z1; `top` draws the lid in: at the back, at the front, at the sides */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, part: number, o: { lid?: number; front?: number; back?: number; top?: V3; open?: boolean } = {}) {
    const [b, f, s] = o.top ?? [0, 0, 0], q = (x: number, y: number, z: number): V3 => [x, y, z], A = q(x0, y0, z0), B = q(x1, y0, z0), C = q(x1, y0, z1), D = q(x0, y0, z1), a = q(x0 + b, y1, z0 + s), e = q(x1 - f, y1, z0 + s), c = q(x1 - f, y1, z1 - s), d = q(x0 + b, y1, z1 - s);
    this.quad(A, a, e, B, part); this.quad(C, c, d, D, part); this.quad(B, e, c, C, o.front ?? part); this.quad(D, d, a, A, o.back ?? part); if (!o.open) this.quad(a, d, c, e, o.lid ?? part);
  }
  /** a round thing along x: [x, radius, height of its middle], n sides */
  tube(r: V3[], n: number, part: (i: number, j: number) => number, z = 0, squash = 1) {
    const at = (q: V3, j: number): V3 => { const a = (j / n) * Math.PI * 2; return [q[0], q[2] + Math.cos(a) * q[1] * squash, z + Math.sin(a) * q[1]]; };
    for (let i = 0; i + 1 < r.length; i++) for (let j = 0; j < n; j++) this.quad(at(r[i], j), at(r[i], j + 1), at(r[i + 1], j + 1), at(r[i + 1], j), part(i, j));
    for (const [e, s] of [[0, 1], [r.length - 1, -1]]) if (r[e][1] > 0.02) for (let j = 1; j + 1 < n; j++) { const [a, b, c] = [at(r[e], 0), at(r[e], j), at(r[e], j + 1)]; if (s > 0) this.tri(a, c, b, part(e ? e - 1 : 0, j)); else this.tri(a, b, c, part(e ? e - 1 : 0, j)); }
  }
  /** a wheel on both sides at x, its face z from the middle; how: 2 close by, 1 plainer, 0 a mere disc */
  wheels(x: number, r: number, z: number, how: number, arch = true, wide = 0.22, dual = false) {
    const n = how > 1 ? 14 : 6, at = (k: number, q: number, o: number): V3 => { const a = (k / n) * Math.PI * 2; return [x + Math.cos(a) * q, r + Math.sin(a) * q, z + o]; };
    for (let k = 0; k < n; k++) {
      if (how > 1) { this.both(at(k, r, 0.02), at(k + 1, r, 0.02), at(k + 1, r * 0.67, 0.03), at(k, r * 0.67, 0.03), P.tyre); this.pair(at(k, r * 0.67, 0.022), at(k + 1, r * 0.67, 0.022), at(0, 0, dual ? -0.06 : 0.005), dual || k % 2 ? P.rim : P.trim); this.both(at(k + 1, r, 0.02), at(k, r, 0.02), at(k, r, -wide), at(k + 1, r, -wide), P.tyre); }
      else { this.pair(at(k, r, 0.02), at(k + 1, r, 0.02), at(0, 0, 0.03), P.tyre); if (how) this.pair(at(k, r * 0.62, 0.036), at(k + 1, r * 0.62, 0.036), at(0, 0, 0.036), P.rim); }
    }
    if (arch && how > 1) { const R = r + 0.065, e = (k: number): V3 => { const a = (k / 9) * Math.PI; return [x + Math.cos(a) * R, r + Math.sin(a) * R, z + 0.008]; }, c: V3 = [x, r, z + 0.008]; for (let k = 0; k < 9; k++) this.pair(e(k), e(k + 1), c, P.trim); }
  }
  /** normals: rounded where faces meet at less than about 40 degrees, and sharp where they do not */
  smooth(crease = 0.76) {
    const n = this.p.length / 9, f: V3[] = [], by = new Map<number, number[]>(), key = (i: number) => (Math.round(this.p[i] * 200) * 4096 + Math.round(this.p[i + 1] * 200)) * 4096 + Math.round(this.p[i + 2] * 200); this.n = [];
    for (let t = 0; t < n; t++) { const q = (i: number, o: number) => this.p[t * 9 + i * 3 + o], u = [0, 1, 2].map((o) => q(1, o) - q(0, o)), v = [0, 1, 2].map((o) => q(2, o) - q(0, o)); f.push([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]); for (let i = 0; i < 3; i++) { const k = key(t * 9 + i * 3), l = by.get(k); if (l) l.push(t); else by.set(k, [t]); } }
    const unit = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, g = f.map(unit);
    for (let t = 0; t < n; t++) for (let i = 0; i < 3; i++) { const s: V3 = [0, 0, 0]; for (const o of by.get(key(t * 9 + i * 3))!) if (g[t][0] * g[o][0] + g[t][1] * g[o][1] + g[t][2] * g[o][2] > crease) for (let a = 0; a < 3; a++) s[a] += f[o][a]; const u = unit(s); this.n.push(...(Math.hypot(...s) ? u : g[t])); }
    return this;
  }
}
/** a cross-section of a body, from the back to the front: x, height of the sill, of the belt line and of the top, half its width and half that of the top; then what the band of windows and the top are made of up to the next one */
type Rib = [x: number, sill: number, belt: number, top: number, w: number, wt: number, side?: number, lid?: number];
/** A body over its ribs. how: 2 close by, 1 plainer. Returns how far out it stands at a place, for the lamps to lie on. */
function body(s: Shape, ribs: Rib[], how: number, low: number = P.paint) {
  const ring = ([x, y0, yb, yt, w, wt]: Rib): V3[] => { const q: V3[] = [[x, y0, w - 0.07], [x, y0 + (yb - y0) * 0.42, w], [x, yb - 0.05, w - 0.015], [x, yb, w - 0.055], [x, Math.max(yb + 0.005, yt - 0.05), Math.min(wt + 0.03, w - 0.06)], [x, yt, wt - 0.1], [x, yt + 0.025, 0]]; return how > 1 ? q : [q[0], q[2], q[4], [x, yt + 0.015, 0]]; };
  const R = ribs.map(ring), n = R[0].length;
  for (let i = 0; i + 1 < ribs.length; i++) { const [, , , , , , side = P.paint, lid = P.paint] = ribs[i], m = how > 1 ? [low, P.paint, P.paint, side, lid === P.glass ? P.paint : lid, lid] : [P.paint, side, lid]; for (let j = 0; j + 1 < n; j++) if (m[j] >= 0) s.both(R[i][j], R[i + 1][j], R[i + 1][j + 1], R[i][j + 1], m[j]); }
  for (const [e, f] of [[R[0], 1], [R[R.length - 1], -1]] as const) for (let j = 0; j + 1 < n; j++) { const a = e[j], b = e[j + 1], c: V3 = [a[0], a[1], 0], d: V3 = [b[0], b[1], 0], part = j === 0 && how > 1 ? P.trim : P.paint; if (f > 0) s.both(a, b, d, c, part); else s.both(c, d, b, a, part); }
  return (x: number, y: number) => { let i = 0; while (i < ribs.length - 2 && ribs[i + 1][0] < x) i++; const t = Math.max(0, Math.min(1, (x - ribs[i][0]) / (ribs[i + 1][0] - ribs[i][0]))), at = (r: V3[]) => { for (let j = 0; j + 1 < n; j++) if (r[j + 1][1] >= y) { const k = Math.max(0, (y - r[j][1]) / (r[j + 1][1] - r[j][1] || 1)); return r[j][2] + (r[j + 1][2] - r[j][2]) * k; } return r[n - 1][2]; }; return at(R[i]) * (1 - t) + at(R[i + 1]) * t; };
}
interface CarSpec { L: number; W: number; H: number; /** wheel radius */ r: number; /** front and rear axle */ f: number; b: number; sill: number; belt: number; /** top of the bonnet at the windscreen, and at the nose */ hood: number; nose: number; /** foot of the windscreen, front and back edge of the roof, foot of the rear window, height there */ cowl: number; rf: number; rr: number; tb: number; deck: number; /** half the roof's width */ wt: number; /** places of the pillars between the doors */ pil: number[]; /** plastic round the sills */ clad?: boolean; rails?: boolean; roof?: 'box' | 'rack'; /** windows only at the front doors */ blind?: boolean; /** length of the open bed */ bed?: number; spare?: boolean }
function car(c: CarSpec, how: number): Shape {
  const s = new Shape(), { L, W, H, sill, belt } = c, h = W / 2, x0 = -L / 2, x1 = L / 2, G = P.glass, bed = c.bed ?? 0, A = x0 + bed;
  if (how === 0) { // from far off: a body, a cabin, and the lamps
    s.box(x0, x1, 0.26, bed ? belt : Math.max(c.hood - 0.06, belt - 0.05), -h, h, P.paint, { top: [0.05, 0.12, 0.06], lid: P.paint }); s.box(bed ? A : c.tb, c.cowl, belt - 0.05, H, -h + 0.06, h - 0.06, G, { top: [Math.max(0.03, c.rr - (bed ? A : c.tb)), c.cowl - c.rf, h - 0.06 - c.wt], lid: P.paint });
    s.both([x1 + 0.01, 0.55, h * 0.45], [x1 + 0.01, 0.55, h], [x1 + 0.01, 0.75, h], [x1 + 0.01, 0.75, h * 0.45], P.head); s.both([x0 - 0.01, 0.7, h], [x0 - 0.01, 0.7, h * 0.5], [x0 - 0.01, 0.92, h * 0.5], [x0 - 0.01, 0.92, h], P.tail); return s.smooth();
  }
  const ribs: Rib[] = [], roof = (x: number) => H - 0.05 * Math.max(0, (c.rf - 0.7 - x) / Math.max(1, c.rf - c.rr));
  if (bed) { ribs.push([x0, sill + 0.16, belt - 0.1, belt, h - 0.06, h - 0.06, P.paint, -1], [x0 + 0.08, sill + 0.1, belt - 0.06, belt + 0.02, h - 0.01, h - 0.03, P.paint, -1], [A - 0.08, sill, belt - 0.06, belt + 0.02, h, h - 0.03, P.paint, P.paint]); ribs.push([A - 0.06, sill, belt, belt + 0.03, h, h - 0.06, P.paint, P.glass], [A + 0.1, sill, belt, H - 0.04, h, c.wt]); }
  else ribs.push([x0, sill + 0.16, belt - 0.24, Math.max(belt - 0.12, c.deck - 0.16), h - 0.11, h - 0.16], [x0 + 0.1, sill + 0.04, belt - 0.08, c.deck - 0.03, h - 0.03, h - 0.12], [c.tb, sill, belt, c.deck, h, h - 0.13, P.paint, P.glass], [c.rr, sill, belt, roof(c.rr), h, c.wt]);
  const from = ribs[ribs.length - 1][0]; if (!bed && how > 1) ribs.push([from + 0.16, sill, belt, roof(from + 0.16), h, c.wt, c.blind ? P.paint : G]); else ribs[ribs.length - 1][6] = c.blind ? P.paint : G;
  for (const [i, p] of c.pil.entries()) { const next = c.blind && i < c.pil.length - 1 ? P.paint : G; if (how > 1 || c.blind) ribs.push([p - 0.05, sill, belt, roof(p), h, c.wt, how > 1 ? P.trim : P.paint], [p + 0.05, sill, belt, roof(p), h, c.wt, next]); }
  ribs.push([c.rf, sill, belt, H - 0.02, h, c.wt, G, G], [c.cowl, sill, c.hood - 0.045, c.hood, h, h - 0.1]); if (how > 1) ribs.push([(c.cowl + x1) / 2, sill, c.hood * 0.55 + c.nose * 0.45 - 0.04, c.hood * 0.5 + c.nose * 0.5 + 0.03, h, h - 0.1]);
  ribs.push([x1 - 0.3, sill + 0.02, c.nose - 0.05, c.nose, h - 0.03, h - 0.14], [x1 - 0.09, sill + 0.05, c.nose - 0.12, c.nose - 0.07, h - 0.13, h - 0.24], [x1, sill + 0.12, c.nose - 0.22, c.nose - 0.17, h - 0.27, h - 0.36]);
  const z = body(s, ribs, how, c.clad ? P.trim : P.paint), o = 0.014;
  if (bed) { const y = 0.74, i = h - 0.17, a = x0 + 0.1, t = belt + 0.02; s.quad([a, y, -i], [a, y, i], [A - 0.08, y, i], [A - 0.08, y, -i], P.bed); s.quad([a, t, -i], [a, t, i], [a, y, i], [a, y, -i], P.bed); s.quad([A - 0.08, y, -i], [A - 0.08, y, i], [A - 0.08, t, i], [A - 0.08, t, -i], P.bed); s.both([a, t, i], [A - 0.08, t, i], [A - 0.08, y, i], [a, y, i], P.bed); s.both([x0, t, h - 0.09], [A - 0.08, t, h - 0.09], [A - 0.08, t, i], [x0, t, i], P.trim); s.quad([x0, t - 0.02, -i], [x0, t - 0.02, i], [a, t, i], [a, t, -i], P.paint); }
  // lamps lie on the body round its corners
  const hy0 = c.nose - 0.23, hy1 = c.nose - 0.09, X = x1 - 0.09, F = (x: number, y: number): V3 => [x, y, z(x, y) + o], N = (y: number, k: number): V3 => [x1 + o, y, (h - 0.29) * k], ty0 = bed ? belt - 0.42 : belt - 0.27, ty1 = bed ? belt - 0.06 : belt - 0.1;
  s.both(F(x1 - 0.34, hy0 + 0.05), F(X, hy0), F(X, hy1), F(x1 - 0.34, hy1), P.head); s.both([X + o, hy0, z(X, hy0)], N(hy0, 1), N(hy1, 1), [X + o, hy1, z(X, hy1)], P.head); s.both(N(hy0, 1), N(hy0, 0.72), N(hy1, 0.72), N(hy1, 1), P.head);
  s.both([X + o, hy0 - 0.09, z(X, hy0 - 0.09)], [x1 + o, hy0 - 0.09, h - 0.3], [x1 + o, hy0 - 0.03, h - 0.3], [X + o, hy0 - 0.03, z(X, hy0 - 0.03)], P.left, P.right);
  const B = x0 + 0.1, zb = z(x0, ty0 + 0.05); s.both(F(B, ty0), F(B + 0.17, ty0 + 0.05), F(B + 0.17, ty1), F(B, ty1), P.tail); s.both([x0 - o, ty0, zb * 0.62], [B - o, ty0, z(B, ty0)], [B - o, ty1, z(B, ty1)], [x0 - o, ty1, zb * 0.62], P.tail); s.both([x0 - o * 1.2, ty0 - 0.07, zb * 0.66], [x0 - o * 1.2, ty0 - 0.07, zb], [x0 - o * 1.2, ty0 - 0.01, zb], [x0 - o * 1.2, ty0 - 0.01, zb * 0.66], P.left, P.right);
  s.wheels(c.f, c.r, h, how); s.wheels(c.b, c.r, h, how);
  if (how > 1) {
    const g0 = sill + 0.14, w = h - 0.42; s.quad([x1 + o, g0, -w], [x1 + o, g0, w], [x1 + o, hy0 - 0.02, w * 0.94], [x1 + o, hy0 - 0.02, -w * 0.94], P.trim); s.quad([x1 + o * 1.6, g0 + 0.06, -0.26], [x1 + o * 1.6, g0 + 0.06, 0.26], [x1 + o * 1.6, g0 + 0.18, 0.26], [x1 + o * 1.6, g0 + 0.18, -0.26], P.plate);
    const py = bed ? sill + 0.3 : ty0 - 0.02; s.quad([x0 - o * 1.3, py, 0.27], [x0 - o * 1.3, py, -0.27], [x0 - o * 1.3, py + 0.13, -0.27], [x0 - o * 1.3, py + 0.13, 0.27], P.plate);
    for (const q of [-1, 1]) { const a = q * (h + 0.02), b = q * (h + 0.2); s.box(c.cowl - 0.34, c.cowl - 0.2, belt + 0.03, belt + 0.19, Math.min(a, b), Math.max(a, b), P.trim, { front: P.paint }); }
    if (!bed) { const y = roof(c.rr) + 0.02; s.box(c.rr - 0.06, c.rr + 0.02, y - 0.035, y, -0.25, 0.25, P.tail); }
    if (c.rails) for (const q of [-1, 1]) s.box(c.rr + 0.15, c.rf - 0.15, H + 0.01, H + 0.055, q * (c.wt - 0.08) - 0.02, q * (c.wt - 0.08) + 0.02, P.trim);
    if (c.roof === 'box') { s.box(c.rr + 0.2, c.rf - 0.05, H + 0.1, H + 0.42, -0.42, 0.42, P.trim, { top: [0.12, 0.35, 0.08] }); for (const x of [c.rr + 0.5, c.rf - 0.4]) s.box(x, x + 0.06, H, H + 0.1, -c.wt + 0.05, c.wt - 0.05, P.metal); }
    if (c.roof === 'rack') { for (const q of [-0.55, 0.55]) s.box(c.rr + 0.15, c.rf - 0.1, H + 0.16, H + 0.21, q - 0.025, q + 0.025, P.metal); for (let x = c.rr + 0.3; x < c.rf - 0.1; x += 0.62) s.box(x, x + 0.04, H, H + 0.17, -0.57, 0.57, P.metal); s.box(c.rr + 0.1, c.rf + 0.1, H + 0.2, H + 0.27, 0.1, 0.45, P.metal); }
    if (c.spare) s.tube([[x0 - 0.2, 0.36, 0.98], [x0, 0.36, 0.98]], 12, () => P.tyre);
  } else if (c.roof === 'box') s.box(c.rr + 0.2, c.rf - 0.05, H + 0.06, H + 0.4, -0.4, 0.4, P.trim);
  return s.smooth();
}
/** the cab of a lorry with a bonnet, its back at x; high: how tall the roof is */
function cab(s: Shape, how: number, x: number, L: number, y: number, high: number, w: number, hood: number, deep = 1.5) {
  const f = x + L, c = x + deep, belt = y + 1.05 + (high - y > 2.4 ? 0.25 : 0); const ribs: Rib[] = [[x, y, belt, high - 0.02, w, w - 0.14, P.paint, P.paint], [c - 1.12, y, belt, high, w, w - 0.16, P.glass, P.paint], [c - 0.32, y, belt, high - 0.06, w, w - 0.18, P.glass, P.glass], [c + 0.1, y, hood - 0.06, hood, w - 0.03, w - 0.2]];
  ribs.push([f - 0.2, y + 0.02, hood - 0.2, hood - 0.14, w - 0.14, w - 0.34], [f, y + 0.1, hood - 0.34, hood - 0.28, w - 0.3, w - 0.5]); body(s, ribs, how); const g = w - 0.52, h1 = hood - 0.4;
  s.quad([f + 0.015, y + 0.22, -g], [f + 0.015, y + 0.22, g], [f + 0.015, h1, g], [f + 0.015, h1, -g], P.metal); s.box(f - 0.25, f + 0.12, y - 0.12, y + 0.18, -w + 0.05, w - 0.05, P.metal); s.both([f + 0.02, y + 0.25, w - 0.5], [f - 0.05, y + 0.25, w - 0.2], [f - 0.05, y + 0.5, w - 0.2], [f + 0.02, y + 0.5, w - 0.5], P.head); s.both([f + 0.13, y - 0.02, w - 0.4], [f + 0.13, y - 0.02, w - 0.12], [f + 0.13, y + 0.1, w - 0.12], [f + 0.13, y + 0.1, w - 0.4], P.left, P.right);
  if (how > 1) for (const q of [-1, 1]) { const a = q * (w + 0.06), b = q * (w + 0.26); s.box(c - 0.3, c - 0.2, belt + 0.05, belt + 0.6, Math.min(a, b), Math.max(a, b), P.trim); }
  for (const q of [-0.6, 0, 0.6]) s.box(c - 0.55, c - 0.45, high, high + 0.05, q - 0.06, q + 0.06, P.marker);
}
const rear = (s: Shape, x: number, w: number, y: number) => { s.both([x - 0.015, y, w - 0.42], [x - 0.015, y, w - 0.08], [x - 0.015, y + 0.16, w - 0.08], [x - 0.015, y + 0.16, w - 0.42], P.tail); s.both([x - 0.015, y, w - 0.62], [x - 0.015, y, w - 0.45], [x - 0.015, y + 0.16, w - 0.45], [x - 0.015, y + 0.16, w - 0.62], P.left, P.right); };
const tops = (s: Shape, x: number, y: number, w: number) => { for (const q of [-w, 0, w]) s.box(x - 0.03, x + 0.01, y, y + 0.06, q - 0.08, q + 0.08, P.tail); };
type Make = (how: number) => Shape;
const truck = (f: (s: Shape, how: number) => void): Make => (how) => { const s = new Shape(); f(s, how); return s.smooth(); };
const SEDAN: CarSpec = { L: 4.72, W: 1.84, H: 1.45, r: 0.33, f: 1.42, b: -1.38, sill: 0.24, belt: 0.93, hood: 0.96, nose: 0.76, cowl: 0.98, rf: 0.2, rr: -1.02, tb: -1.72, deck: 1.06, wt: 0.6, pil: [-0.32] };
const SUV: CarSpec = { L: 4.62, W: 1.87, H: 1.7, r: 0.365, f: 1.38, b: -1.32, sill: 0.3, belt: 1.06, hood: 1.08, nose: 0.92, cowl: 1.05, rf: 0.38, rr: -1.86, tb: -2.17, deck: 1.16, wt: 0.65, pil: [-1.12, -0.14], clad: true, rails: true };
const PICKUP: CarSpec = { L: 5.85, W: 2.03, H: 1.92, r: 0.41, f: 1.86, b: -1.82, sill: 0.42, belt: 1.2, hood: 1.26, nose: 1.14, cowl: 1.2, rf: 0.5, rr: -1.1, tb: -1.2, deck: 1.2, wt: 0.74, pil: [-0.12], bed: 1.75 };
const VAN: CarSpec = { L: 5.95, W: 2.04, H: 2.46, r: 0.35, f: 2.05, b: -1.62, sill: 0.34, belt: 1.24, hood: 1.24, nose: 1.0, cowl: 2.24, rf: 1.44, rr: -2.86, tb: -2.9, deck: 1.5, wt: 0.86, pil: [-0.6, 0.5], blind: true };
/** the shapes by name, in the order of their rows; the first `CARS` are what stands in car parks too */
export const SHAPES: Record<string, Make> = {
  sedan: (k) => car(SEDAN, k),
  suv: (k) => car(SUV, k),
  crew: (k) => car(PICKUP, k),
  hatch: (k) => car({ ...SEDAN, L: 4.24, W: 1.79, H: 1.48, f: 1.3, b: -1.28, cowl: 0.94, rf: 0.18, rr: -1.55, tb: -1.98, deck: 1.02, pil: [-1.0, -0.28] }, k),
  crossover: (k) => car({ ...SUV, L: 4.36, W: 1.8, H: 1.6, r: 0.345, f: 1.32, b: -1.28, sill: 0.28, belt: 1.0, hood: 1.02, nose: 0.86, rr: -1.55, tb: -2.04, deck: 1.1, pil: [-1.0, -0.14], rails: false }, k),
  wagon: (k) => car({ ...SEDAN, L: 4.82, W: 1.86, H: 1.6, r: 0.35, sill: 0.3, belt: 0.98, hood: 1.0, nose: 0.84, rr: -1.86, tb: -2.22, deck: 1.1, pil: [-1.22, -0.26], clad: true, rails: true, roof: 'box' }, k),
  minivan: (k) => car({ ...SUV, L: 5.14, W: 1.99, H: 1.76, r: 0.34, f: 1.72, b: -1.4, sill: 0.24, belt: 1.02, hood: 1.04, nose: 0.84, cowl: 1.52, rf: 0.6, rr: -2.2, tb: -2.44, deck: 1.12, wt: 0.72, pil: [-1.05, 0.1], clad: false, rails: true }, k),
  big: (k) => car({ ...SUV, L: 5.34, W: 2.05, H: 1.92, r: 0.4, f: 1.66, b: -1.5, sill: 0.38, belt: 1.18, hood: 1.24, nose: 1.1, cowl: 1.18, rf: 0.56, rr: -2.3, tb: -2.52, deck: 1.26, wt: 0.76, pil: [-1.32, -0.18], clad: false }, k),
  off: (k) => car({ ...SUV, L: 4.32, W: 1.88, H: 1.85, r: 0.42, f: 1.42, b: -1.3, sill: 0.5, belt: 1.2, hood: 1.2, nose: 1.12, cowl: 0.72, rf: 0.5, rr: -1.96, tb: -2.05, deck: 1.24, wt: 0.72, pil: [-1.05, -0.2], rails: false, spare: true }, k),
  coupe: (k) => car({ ...SEDAN, L: 4.5, W: 1.88, H: 1.32, r: 0.345, f: 1.4, b: -1.28, sill: 0.2, belt: 0.88, hood: 0.92, nose: 0.72, cowl: 0.72, rf: -0.02, rr: -0.86, tb: -1.75, deck: 0.98, wt: 0.55, pil: [-0.62] }, k),
  electric: (k) => car({ ...SEDAN, L: 4.76, W: 1.92, H: 1.6, r: 0.36, f: 1.45, b: -1.44, sill: 0.26, belt: 1.0, hood: 1.0, nose: 0.82, cowl: 1.2, rf: 0.14, rr: -0.86, tb: -2.1, deck: 1.14, wt: 0.6, pil: [-0.34] }, k),
  work: (k) => car({ ...PICKUP, L: 5.92, bed: 2.45, rr: -0.4, tb: -0.5, pil: [], roof: 'rack' }, k),
  van: (k) => car(VAN, k),
  ladder: (k) => car({ ...VAN, H: 2.0, L: 5.3, f: 1.75, b: -1.4, cowl: 1.92, rf: 1.1, rr: -2.5, tb: -2.55, wt: 0.78, pil: [-0.6, 0.25], roof: 'rack' }, k),
  // ---- vans and lorries
  parcel: truck((s, k) => { const w = 1.12; s.box(-3.6, 1.9, 0.62, 2.95, -w, w, P.accent, { lid: P.white, back: P.accent }); s.box(1.9, 2.75, 0.62, 2.95, -w, w, P.accent, { front: P.accent, top: [0, 0.35, 0.02], lid: P.white }); s.box(2.6, 3.4, 0.62, 1.5, -w, w, P.accent, { top: [0, 0.12, 0.06] }); s.quad([2.7, 1.62, -1.0], [2.7, 1.62, 1.0], [2.5, 2.6, 1.0], [2.5, 2.6, -1.0], P.glass); s.both([1.5, 1.35, w + 0.01], [2.35, 1.35, w + 0.01], [2.3, 2.35, w + 0.01], [1.5, 2.35, w + 0.01], P.glass); s.both([3.41, 0.95, 0.62], [3.41, 0.95, 1.0], [3.41, 1.2, 1.0], [3.41, 1.2, 0.62], P.head); s.quad([3.41, 0.85, -0.5], [3.41, 0.85, 0.5], [3.41, 1.25, 0.5], [3.41, 1.25, -0.5], P.trim); s.box(3.3, 3.55, 0.45, 0.7, -w, w, P.trim); s.box(-3.7, -3.5, 0.45, 0.62, -w, w, P.trim); rear(s, -3.6, w, 0.85); tops(s, -3.6, 2.86, 0.4); s.wheels(2.35, 0.4, w, k); s.wheels(-2.0, 0.4, w, k, true, 0.5); }),
  box: truck((s, k) => { cab(s, k, 1.25, 2.55, 0.72, 2.42, 1.06, 1.55, 1.42); s.box(-3.8, 1.1, 1.0, 3.35, -1.24, 1.24, P.white, { lid: P.white }); s.both([-3.3, 1.75, 1.25], [0.6, 1.75, 1.25], [0.6, 2.55, 1.25], [-3.3, 2.55, 1.25], P.accent); s.box(-3.8, 2.6, 0.62, 1.0, -0.5, 0.5, P.trim); s.box(-3.95, -3.8, 0.5, 0.66, -1.15, 1.15, P.trim); rear(s, -3.8, 1.24, 0.72); tops(s, -3.8, 3.27, 0.35); s.wheels(2.75, 0.46, 1.06, k, true, 0.26); s.wheels(-2.25, 0.46, 1.18, k, false, 0.52, true); }),
  dump: truck((s, k) => { cab(s, k, 0.95, 3.0, 0.85, 2.72, 1.12, 1.85, 1.45); s.box(-3.95, 2.6, 0.72, 1.05, -0.5, 0.5, P.trim); s.box(-3.95, 0.75, 1.1, 2.35, -1.22, 1.22, P.accent, { top: [-0.25, -0.1, -0.05], open: true }); s.quad([-4.0, 2.2, -1.2], [-4.0, 2.2, 1.2], [0.8, 2.2, 1.2], [0.8, 2.2, -1.2], P.load); s.box(-3.2, 0.2, 2.18, 2.62, -0.9, 0.9, P.load, { top: [0.9, 0.9, 0.55] }); s.box(0.75, 1.75, 2.36, 2.46, -1.2, 1.2, P.accent); rear(s, -3.98, 1.2, 0.85); s.wheels(3.0, 0.52, 1.12, k, true, 0.3); for (const x of [-1.5, -2.85]) s.wheels(x, 0.52, 1.24, k, false, 0.56, true); }),
  mixer: truck((s, k) => { cab(s, k, 1.35, 2.8, 0.85, 2.7, 1.12, 1.85, 1.45); s.box(-4.1, 3.0, 0.72, 1.1, -0.5, 0.5, P.trim); s.tube([[-3.7, 0.55, 2.65], [-2.9, 0.98, 2.5], [-1.3, 1.2, 2.32], [0.1, 1.05, 2.15], [1.0, 0.55, 2.02]], k > 1 ? 14 : 8, (i, j) => ((i + j) % 5 === 0 ? P.accent : P.white)); s.box(-4.35, -3.6, 1.0, 3.35, -0.45, 0.45, P.metal, { top: [0.1, 0.3, 0.1] }); s.box(0.9, 1.25, 1.1, 2.4, -0.9, 0.9, P.metal); rear(s, -4.1, 1.1, 0.85); s.wheels(3.2, 0.52, 1.12, k, true, 0.3); for (const x of [-1.6, -2.95]) s.wheels(x, 0.52, 1.22, k, false, 0.56, true); }),
  refuse: truck((s, k) => { s.box(2.35, 4.25, 0.6, 2.85, -1.2, 1.2, P.white, { top: [0, 0.12, 0.05] }); s.quad([4.22, 1.55, -1.08], [4.22, 1.55, 1.08], [4.15, 2.6, 1.04], [4.15, 2.6, -1.04], P.glass); s.both([3.1, 1.5, 1.215], [4.0, 1.5, 1.215], [3.95, 2.5, 1.18], [3.1, 2.5, 1.18], P.glass); s.both([4.27, 0.8, 0.7], [4.27, 0.8, 1.1], [4.27, 1.05, 1.1], [4.27, 1.05, 0.7], P.head); s.box(-4.2, 2.2, 1.05, 3.35, -1.25, 1.25, P.accent, { top: [0.7, 0.2, 0.12] }); s.box(-4.5, -3.6, 0.95, 2.3, -1.2, 1.2, P.accent); s.box(-4.2, 4.0, 0.62, 1.05, -0.5, 0.5, P.trim); if (k > 1) for (let x = -3; x < 2; x += 0.95) s.both([x, 1.15, 1.262], [x + 0.08, 1.15, 1.262], [x + 0.08, 2.9, 1.2], [x, 2.9, 1.2], P.trim); rear(s, -4.5, 1.2, 1.0); s.wheels(3.0, 0.52, 1.2, k, true, 0.3); for (const x of [-1.7, -3.05]) s.wheels(x, 0.52, 1.22, k, false, 0.56, true); }),
  tractor: truck((s, k) => { cab(s, k, -0.85, 4.35, 0.95, 3.0, 1.16, 1.95, 2.9); s.box(-0.8, 1.1, 2.95, 3.6, -1.05, 1.05, P.paint, { top: [0.05, 1.15, 0.15] }); s.box(-3.45, 3.2, 0.72, 1.0, -0.45, 0.45, P.trim); s.box(-2.7, -1.5, 1.0, 1.2, -0.55, 0.55, P.trim); for (const q of [-1, 1]) { s.box(-0.35, 1.05, 0.5, 1.02, q * 0.86 - 0.28, q * 0.86 + 0.28, P.metal); s.box(-1.05, -0.92, 1.0, 3.75, q * 0.98 - 0.07, q * 0.98 + 0.07, P.metal); } rear(s, -3.45, 0.95, 0.8); s.wheels(2.65, 0.52, 1.14, k, true, 0.3); for (const x of [-1.45, -2.8]) s.wheels(x, 0.52, 1.24, k, false, 0.56, true); }),
  camper: truck((s, k) => { const w = 1.18; s.box(-3.7, 1.35, 0.55, 3.1, -w, w, P.white); s.box(1.35, 2.6, 2.05, 3.1, -w, w, P.white, { top: [0, 0.35, 0.04] }); body(s, [[1.3, 0.5, 1.2, 2.06, 1.0, 0.86, P.glass], [2.05, 0.5, 1.2, 2.04, 1.0, 0.84, P.glass, P.glass], [2.75, 0.5, 1.2, 1.26, 1.0, 0.86], [3.5, 0.55, 0.95, 1.02, 0.94, 0.78], [3.7, 0.6, 0.82, 0.88, 0.78, 0.6]], k); s.both([3.72, 0.66, 0.42], [3.72, 0.66, 0.74], [3.72, 0.84, 0.72], [3.72, 0.84, 0.42], P.head); s.both([-3.5, 1.0, w + 0.01], [1.3, 1.0, w + 0.01], [1.3, 1.24, w + 0.01], [-3.5, 1.45, w + 0.01], P.accent); s.both([-2.9, 1.75, w + 0.012], [-1.7, 1.75, w + 0.012], [-1.7, 2.35, w + 0.012], [-2.9, 2.35, w + 0.012], P.window); s.both([-0.9, 1.75, w + 0.012], [0.4, 1.75, w + 0.012], [0.4, 2.35, w + 0.012], [-0.9, 2.35, w + 0.012], P.window); s.box(-2.2, -1.2, 3.1, 3.34, -0.4, 0.4, P.white, { top: [0.1, 0.1, 0.06] }); rear(s, -3.7, w, 0.8); s.wheels(2.55, 0.38, 1.0, k); s.wheels(-2.0, 0.38, w, k, true, 0.5); }),
  school: truck((s, k) => { const w = 1.2; s.box(-5.4, 3.25, 0.75, 2.75, -w, w, P.accent, { open: true }); s.box(-5.4, 3.25, 2.75, 3.05, -w, w, P.accent, { top: [0.1, 0.15, 0.4], lid: P.white }); body(s, [[3.2, 0.75, 1.6, 1.68, 1.12, 0.98], [4.7, 0.75, 1.45, 1.55, 1.05, 0.88], [5.3, 0.8, 1.2, 1.28, 0.9, 0.7]], k); s.quad([3.27, 1.72, -1.05], [3.27, 1.72, 1.05], [3.27, 2.68, 1.05], [3.27, 2.68, -1.05], P.glass); if (k) for (let x = -5.1; x < 3; x += 0.86) s.both([x, 1.75, w + 0.012], [x + 0.74, 1.75, w + 0.012], [x + 0.74, 2.45, w + 0.012], [x, 2.45, w + 0.012], P.window); for (const y of [1.02, 1.42]) s.both([-5.4, y, w + 0.013], [3.2, y, w + 0.013], [3.2, y + 0.07, w + 0.013], [-5.4, y + 0.07, w + 0.013], P.trim); s.quad([-5.42, 1.7, 0.95], [-5.42, 1.7, -0.95], [-5.42, 2.5, -0.95], [-5.42, 2.5, 0.95], P.glass); s.box(5.2, 5.5, 0.5, 0.8, -1.15, 1.15, P.trim); s.box(-5.55, -5.4, 0.5, 0.8, -1.15, 1.15, P.trim); s.both([5.32, 0.95, 0.5], [5.32, 0.95, 0.85], [5.32, 1.15, 0.85], [5.32, 1.15, 0.5], P.head); rear(s, -5.4, w, 1.2); s.wheels(4.1, 0.48, 1.12, k, true, 0.3); s.wheels(-2.9, 0.48, w, k, true, 0.52, true); }),
  // ---- what is pulled
  trailer: truck((s, k) => { s.box(-7.3, 7.3, 1.2, 4.05, -1.3, 1.3, P.white, { lid: P.white }); s.both([-1.5, 1.9, 1.312], [5.8, 1.9, 1.312], [5.8, 3.3, 1.312], [-0.6, 3.3, 1.312], P.accent); s.box(-7.3, 7.0, 1.0, 1.2, -0.6, 0.6, P.trim); s.both([-3.6, 0.45, 1.24], [4.2, 0.45, 1.24], [4.2, 1.2, 1.28], [-3.6, 1.2, 1.28], P.trim); s.box(-7.36, -7.2, 0.55, 0.7, -1.2, 1.2, P.metal); rear(s, -7.3, 1.28, 1.02); tops(s, -7.3, 3.97, 0.35); for (const x of [-5.0, -6.3]) s.wheels(x, 0.52, 1.28, k, false, 0.56, true); }),
  lumber: truck((s, k) => { s.box(-7.3, 7.3, 1.2, 1.42, -1.28, 1.28, P.trim, { lid: P.load }); s.box(-6.6, 6.6, 0.95, 1.2, -0.5, 0.5, P.metal); s.box(7.0, 7.3, 1.4, 2.7, -1.25, 1.25, P.metal); for (const [a, b, y] of [[-6.9, -2.4, 2.7], [-2.2, 2.3, 2.7], [2.5, 6.8, 2.1]]) for (const z of [-0.62, 0.62]) for (let h = 1.44; h < y; h += 0.62) s.box(a, b, h, h + 0.56, z - 0.58, z + 0.58, P.load); for (let x = -6.2; x < 6.6; x += 2.1) s.box(x, x + 0.08, 1.4, 2.0, -1.24, 1.24, P.accent); rear(s, -7.3, 1.26, 1.0); for (const x of [-5.0, -6.3]) s.wheels(x, 0.52, 1.28, k, false, 0.56, true); }),
  tank: truck((s, k) => { s.tube([[-6.7, 0.75, 2.15], [-6.4, 1.12, 2.15], [6.3, 1.12, 2.3], [6.6, 0.75, 2.3]], k > 1 ? 18 : 10, () => P.metal); s.box(-6.6, 6.2, 0.98, 1.2, -0.45, 0.45, P.trim); for (const x of [-3, 0, 3]) s.box(x - 0.3, x + 0.3, 3.32, 3.5, -0.3, 0.3, P.metal); s.box(-5.5, 5.5, 3.36, 3.42, -0.25, 0.25, P.trim); rear(s, -6.72, 1.1, 1.05); for (const x of [-4.8, -6.1]) s.wheels(x, 0.52, 1.28, k, false, 0.56, true); }),
  caravan: truck((s, k) => { const w = 1.2; body(s, [[-3.3, 0.6, 1.2, 2.75, w, w - 0.05], [-3.1, 0.5, 1.2, 2.95, w, w - 0.05], [2.6, 0.5, 1.2, 2.95, w, w - 0.05], [3.15, 0.55, 1.2, 2.4, w, w - 0.05], [3.3, 0.7, 1.1, 1.7, w, w - 0.05]], 1); s.box(3.2, 4.5, 0.5, 0.6, -0.06, 0.06, P.trim); s.both([-3.0, 0.95, w], [2.9, 0.95, w], [2.9, 1.15, w], [-3.0, 1.35, w], P.accent); for (const [a, b] of [[-2.4, -1.2], [1.0, 2.2]]) s.both([a, 1.6, w + 0.005], [b, 1.6, w + 0.005], [b, 2.25, w + 0.005], [a, 2.25, w + 0.005], P.window); s.box(-0.6, 0.4, 2.95, 3.2, -0.4, 0.4, P.white, { top: [0.1, 0.1, 0.05] }); rear(s, -3.32, w, 0.85); for (const x of [-0.1, -0.95]) s.wheels(x, 0.34, w, k); }),
  boat: truck((s, k) => { s.box(-2.9, 3.6, 0.42, 0.52, -0.55, 0.55, P.trim); s.box(3.3, 4.6, 0.44, 0.52, -0.05, 0.05, P.trim); body(s, [[-3.1, 0.75, 1.4, 1.42, 1.1, 1.05], [0.9, 0.65, 1.45, 1.48, 1.15, 1.08], [2.5, 0.85, 1.55, 1.58, 0.75, 0.6], [3.4, 1.35, 1.62, 1.64, 0.16, 0.12]], 1); s.both([-3.1, 0.98, 1.13], [0.9, 0.98, 1.17], [0.9, 1.2, 1.17], [-3.1, 1.2, 1.13], P.accent); s.quad([0.1, 1.5, -0.9], [0.1, 1.5, 0.9], [-0.35, 1.95, 0.8], [-0.35, 1.95, -0.8], P.glass); s.box(-2.9, 0.0, 1.42, 1.56, -0.95, 0.95, P.load, { top: [0.2, 0.2, 0.2] }); s.box(-3.55, -3.1, 0.6, 1.7, -0.2, 0.2, P.trim); rear(s, -2.92, 1.15, 0.46); s.wheels(-0.6, 0.33, 1.18, k); }),
};
export const NAMES = Object.keys(SHAPES), CARS = 14;
const ROWS = 6;
let table: { tex: THREE.DataTexture; counts: number[] } | null = null;
/** Every shape in one texture: for each, close by, plainer and from far off, a row of places with their parts and a row of normals. counts: corners of the most detailed one, of the cars and then of the rest, by how near. */
/** The table is on the graphics card once it was sent there, and a lost card reloads the page. Kept out of `vehicleTable`, or it would hold on to all that was worked out there. */
const drop = (t: THREE.Texture) => { (t.image as { data: unknown }).data = null; };
export function vehicleTable(): { tex: THREE.DataTexture; counts: number[] } {
  if (table) return table; const all = NAMES.map((n) => [2, 1, 0].map((k) => (k === 0 && NAMES.indexOf(n) >= CARS ? SHAPES[n](1) : SHAPES[n](k)))), counts = [0, 0, 0, 0, 0, 0]; let w = 0;
  all.forEach((l, i) => l.forEach((s, k) => { const c = s.part.length, j = (i < CARS ? 0 : 3) + k; counts[j] = Math.max(counts[j], c); w = Math.max(w, c); })); const h = all.length * ROWS, d = new Uint16Array(w * h * 4), H = THREE.DataUtils.toHalfFloat;
  all.forEach((l, i) => l.forEach((s, k) => { const a = (i * ROWS + k * 2) * w * 4, b = a + w * 4; for (let v = 0; v < s.part.length; v++) { for (let o = 0; o < 3; o++) { d[a + v * 4 + o] = H(s.p[v * 3 + o]); d[b + v * 4 + o] = H(s.n[v * 3 + o]); } d[a + v * 4 + 3] = H(s.part[v]); } }));
  const tex = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.HalfFloatType); tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.needsUpdate = true; tex.onUpdate = drop; return (table = { tex, counts });
}
/** corners that know nothing but their number: `position` is what three.js counts them by */
export function numbered(n: number): THREE.BufferAttribute { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a[i * 3] = i; return new THREE.BufferAttribute(a, 3); }
/** for a vertex shader: where a corner of shape `row` is and what it is made of, and its normal */
export const FETCH = /* glsl */ `uniform highp sampler2D uShapes;
vec4 corner(float id,float row,float lod,out vec3 n){ int y=int(row+.5)*${ROWS}+int(lod+.5)*2, x=int(id+.5); n=texelFetch(uShapes,ivec2(x,y+1),0).xyz; return texelFetch(uShapes,ivec2(x,y),0); }`;
/** for a fragment shader: what a part looks like. r: by chance, one thing apiece; on: braking, left, right, lamps on by day too; rear: an odd job's worth of rust and dust */
export const LOOK = /* glsl */ `
vec3 paintOf(float r){ return r<.25?vec3(.79,.79,.78):r<.43?vec3(.022,.024,.027):r<.59?vec3(.18,.19,.20):r<.71?vec3(.46,.47,.48):r<.80?vec3(.035,.085,.24):r<.88?vec3(.36,.022,.022):r<.91?vec3(.03,.09,.055):r<.94?vec3(.36,.30,.22):r<.965?vec3(.10,.17,.20):r<.985?vec3(.58,.20,.03):vec3(.55,.42,.06); }
vec3 accentOf(float r){ return r<.2?vec3(.05,.16,.42):r<.4?vec3(.50,.04,.04):r<.55?vec3(.04,.26,.14):r<.7?vec3(.62,.27,.03):r<.82?vec3(.16,.17,.18):r<.92?vec3(.55,.46,.10):vec3(.03,.30,.36); }
void lookOf(int k,float r,vec4 on,vec3 paint,vec3 accent,out vec3 a,out float spec,out vec3 e){
  a=paint; spec=.5; e=vec3(0.); float L=uLamps;
  if(k==1||k==17){ a=vec3(.018,.024,.028); spec=1.; } else if(k==2){ a=vec3(.028); spec=.12; } else if(k==3){ a=vec3(.020); spec=.03; } else if(k==4){ a=vec3(.44,.45,.46); spec=.4; }
  else if(k==5){ a=vec3(.62,.64,.66); spec=.9; e=vec3(1.,.95,.84)*(on.w*(.35+L*6.5)); }
  else if(k==6){ a=vec3(.30,.015,.015); spec=.7; e=vec3(1.,.035,.02)*(on.w*(.03+L*1.3)+on.x*(1.1+L*2.2)); }
  else if(k==7||k==8){ a=vec3(.48,.17,.02); spec=.6; e=vec3(1.,.42,.03)*((k==7?on.y:on.z)*step(.5,fract(uTime*1.45+r*7.))*(1.6+L*2.4)+on.w*L*.18); }
  else if(k==9){ a=vec3(.52,.53,.54); spec=.65; } else if(k==10){ a=vec3(.76,.76,.74); spec=.2; } else if(k==11){ a=accent; spec=.35; } else if(k==12){ a=vec3(.72,.74,.78); spec=.1; e=vec3(.10)*on.w*L; }
  else if(k==13){ a=r<.5?vec3(.52,.38,.21):vec3(.30,.27,.23); spec=0.; } else if(k==14){ a=vec3(.035); spec=.06; } else if(k==15){ a=vec3(.02,.026,.03); spec=.9; e=vec3(1.,.78,.48)*L*(r<.4?.35:.04); } else if(k==16){ a=vec3(.5,.2,.03); e=vec3(1.,.5,.08)*on.w*(.15+L*1.6); }
}`;
export const shapesU = { uShapes: { get value() { return vehicleTable().tex; }, set value(_: THREE.Texture) { /* there is but the one */ } } };
