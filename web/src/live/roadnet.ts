import { FINE, RAMP, ONE, type Line } from '../engine/lanes.ts';

/**
 * The streets as a driver knows them: lanes, the ways across a junction from one lane into another, and who gives way to whom. It is
 * made from the middle lines of the tiles that are here (engine/lanes.ts) and grows and shrinks with them. Nothing here moves: that is
 * live/drivers.ts. Frame: x east, z south, metres; heights are those of the tiles, without what the city counts them from.
 */
export const STREET = 30, AVENUE = 31, HIGHWAY = 32;
/** signals change every `CYCLE` seconds; one street has green and amber in the first half and the street that crosses it in the second (props.ts draws the same) */
export const CYCLE = 64, GREEN = 27, AMBER = 31;
/** how far to look about a mapped signal or stop sign for the junction it belongs to */
const REACH = 35, GRID = 0.6;

const NONE: Float32Array = new Float32Array(0);
/** a way to drive along, in the direction of travel; p: x, y, z, and how much it rises to the right a metre */
export class Path {
  private P = NONE; private S = NONE; private V = NONE; private L = 0; /** what drives there, the last first */ cars: { s: number }[] = []; private due: (() => [Float32Array, number]) | null = null;
  get p() { if (this.due) this.make(); return this.P; } get s() { if (this.due) this.make(); return this.S; } get len() { if (this.due) this.make(); return this.L; } /** the most one can drive at each point, metres a second */ get v() { if (this.due) this.make(); return this.V; }
  /** Its form, worked out when somebody first asks: most lanes and turns of a town never see a car. Gives the points and the most one may drive. */
  set(form: () => [Float32Array, number]) { this.due = form; }
  private make() { const f = this.due!; this.due = null; this.lay(...f()); }
  /** where s falls: [the point before it, the share of the way to the next one] */
  private i = 0; at(s: number, out: Spot): Spot {
    const S = this.s, n = S.length; let i = this.i < n - 1 ? this.i : 0; if (S[i] > s) i = 0; while (i < n - 2 && S[i + 1] < s) i++; this.i = i;
    const a = i * 4, b = a + 4, p = this.p, L = S[i + 1] - S[i] || 1, t = (s - S[i]) / L, k = Math.max(0, Math.min(1, t)), q = (o: number) => p[a + o] + (p[b + o] - p[a + o]) * k, over = (t - k) * L;
    const l = Math.hypot(p[b] - p[a], p[b + 2] - p[a + 2]) || 1; out.hx = (p[b] - p[a]) / l; out.hz = (p[b + 2] - p[a + 2]) / l; out.x = q(0) + out.hx * over; out.y = q(1); out.z = q(2) + out.hz * over; out.up = (p[b + 1] - p[a + 1]) / l; out.roll = q(3); out.v = this.v[i] + (this.v[i + 1] - this.v[i]) * k; return out;
  }
  private lay(p: Float32Array, top: number) {
    this.P = p; const n = p.length / 4, s = (this.S = new Float32Array(n)), v = (this.V = new Float32Array(n)); for (let i = 1; i < n; i++) s[i] = s[i - 1] + Math.hypot(p[i * 4] - p[i * 4 - 4], p[i * 4 + 2] - p[i * 4 - 2]); this.L = s[n - 1]; this.i = 0;
    // slower round a bend, and braking for it in time
    for (let i = 0; i < n; i++) { v[i] = top; if (i > 0 && i < n - 1) { const b = turn(p, i), d = (s[i + 1] - s[i - 1]) / 2; if (b > 0.02) v[i] = Math.min(top, Math.max(3, Math.sqrt((2.4 * Math.max(d, 2.5)) / b))); } }
    for (let i = n - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 3 * (s[i + 1] - s[i])));
  }
}
export interface Spot { x: number; y: number; z: number; hx: number; hz: number; up: number; roll: number; v: number }
export const spot = (): Spot => ({ x: 0, y: 0, z: 0, hx: 1, hz: 0, up: 0, roll: 0, v: 0 });
const turn = (p: Float32Array, i: number) => { const a = i * 4 - 4, b = i * 4, c = b + 4, ux = p[b] - p[a], uz = p[b + 2] - p[a + 2], wx = p[c] - p[b], wz = p[c + 2] - p[b + 2]; return Math.abs(Math.atan2(ux * wz - uz * wx, ux * wx + uz * wz)); };

export class Lane extends Path { /** ways on from its end */ out: Way[] = []; /** how much of the street its ends leave to the junctions */ t0 = 0; t1 = 0; /** metres before its end where one waits, before a crossing */ hold = 0; to!: Arm; constructor(public edge: Edge, /** from the middle of the road outward */ public idx: number, /** along the line, or against it */ public ahead: boolean) { super(); } }
/** the way over a junction from one lane into another */
export class Way extends Path {
  node!: Node; /** left below 0, right above: radians */ turn = 0; weight = 1; /** the higher goes first */ rank = 0; private met: Map<Way, [number, number]> | null = null;
  constructor(public from: Lane, public to: Lane) { super(); }
  /** the other ways over this junction that come too near to this one, and from where to where along this one they do */
  get meets(): Map<Way, [number, number]> { if (!this.met) { this.met = new Map(); for (const w of this.node.ways) if (w !== this && w.from !== this.from) { const r = near(this, w); if (r) this.met.set(w, r); } } return this.met; }
  forget() { this.met = null; }
}
const near = (a: Path, b: Path, d = 2.1): [number, number] | null => { let lo = Infinity, hi = -Infinity; for (let i = 0; i < a.s.length; i++) for (let j = 0; j < b.s.length; j++) if (Math.hypot(a.p[i * 4] - b.p[j * 4], a.p[i * 4 + 2] - b.p[j * 4 + 2]) < d) { lo = Math.min(lo, a.s[i]); hi = Math.max(hi, a.s[i]); } return lo > hi ? null : [lo, hi]; };

export interface Edge { key: string; line: Line; /** metres from the middle of the map */ p: Float32Array; len: number; ends: [Arm, Arm]; f: Lane[]; b: Lane[]; top: number; /** both ends in one crossing of a divided road */ inner: boolean; /** part of a roundabout: 1 driven along the line, -1 against it. The map does not always say that it goes one way */ round: 0 | 1 | -1; /** west, east, north, south */ box: [number, number, number, number]; /** the roundabout it is part of, and its length */ circle: { len: number } | null }
/** a street as it stands at a junction */
export interface Arm { edge: Edge; end: 0 | 1; node: Node; /** away from the junction */ ux: number; uz: number; stop: boolean; /** metres in from the junction to the line where traffic waits, where that is known */ bar: number; /** seconds into the cycle, for a street that has a signal here */ phase: number | null; /** gives way where it comes in: 0 to all, 1 to the main street, 2 to nobody */ rank: number; /** goes round a roundabout */ ring: boolean }
export interface Node { x: number; y: number; z: number; arms: Arm[]; ways: Way[]; signal: Signal | null; key: number }
/** one set of lights: a junction, or the few of them where a divided road is crossed */
export interface Signal { nodes: Node[]; x: number; z: number; /** direction of the main street */ ax: number; az: number; off: number }
/** what the map says stands by the roads: x, z, x, z */
export interface Marks { signals: ArrayLike<number>; stops: ArrayLike<number>; /** crossings by them: traffic waits before one */ walks: ArrayLike<number> }

const cell = (v: number) => Math.round(v / GRID), id = (i: number, j: number) => i * 4194304 + j;
/** things by where they are, in squares of 80 m */
class Grid<T extends { x: number; z: number }> {
  private m = new Map<number, T[]>(); private key(x: number, z: number) { return Math.floor(x / 80) * 65536 + Math.floor(z / 80); }
  put(t: T) { const k = this.key(t.x, t.z), l = this.m.get(k); if (l) l.push(t); else this.m.set(k, [t]); }
  take(t: T) { const k = this.key(t.x, t.z), l = this.m.get(k), i = l ? l.indexOf(t) : -1; if (i >= 0) { l!.splice(i, 1); if (!l!.length) this.m.delete(k); } }
  /** all within 80 m of a place, and some beyond */
  *by(x: number, z: number): Iterable<T> { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) yield* this.m.get(this.key(x + a * 80, z + b * 80)) ?? []; }
}
export class RoadNet {
  edges = new Map<string, Edge>(); nodes = new Map<number, Node>(); signals = new Set<Signal>(); /** counts what was laid or taken up */ version = 0;
  private tiles = new Map<string, Edge[]>(); private dirty = new Set<Node>(); private marks = new Grid<{ x: number; z: number; /** 0 a signal, 1 a stop sign, 2 a crossing */ k: number }>(); private places = new Grid<Node>(); private crossings = false;
  constructor(marks?: Marks) { if (marks) this.mark(marks); }
  /** Signals and stop signs, beside those that are known already. Only the junctions by a new one are gone over again. */
  mark(m: Partial<Marks>) {
    if (m.walks?.length) this.crossings = true;
    for (const [k, l] of [m.signals, m.stops, m.walks].entries()) for (let i = 0; l && i + 1 < l.length; i += 2) {
      const x = l[i], z = l[i + 1]; let had = false; for (const q of this.marks.by(x, z)) if (q.k === k && Math.hypot(q.x - x, q.z - z) < 1) { had = true; break; } if (had) continue;
      this.marks.put({ x, z, k }); for (const n of this.places.by(x, z)) this.dirty.add(n);
    }
  }
  has(tile: string) { return this.tiles.has(tile); }
  get laid(): Iterable<string> { return this.tiles.keys(); }
  private node(x: number, y: number, z: number): Node {
    const i = cell(x), j = cell(z); let best: Node | null = null, d = GRID; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const n = this.nodes.get(id(i + a, j + b)); if (n) { const e = Math.hypot(n.x - x, n.z - z); if (e < d && Math.abs(n.y - y) < 3) { d = e; best = n; } } }
    if (best) return best; let k = id(i, j); while (this.nodes.has(k)) k += 0.25; const n: Node = { x, y, z, arms: [], ways: [], signal: null, key: k }; this.nodes.set(k, n); this.places.put(n); return n;
  }
  /** Lays the streets of a tile whose middle is at cx, cz. */
  add(tile: string, lines: Line[], cx: number, cz: number) {
    if (this.tiles.has(tile)) return; const mine: Edge[] = [];
    lines.forEach((line, k) => {
      const p = line.p.slice(), n = p.length / 4; let len = 0; for (let i = 0; i < n; i++) { p[i * 4] += cx; p[i * 4 + 2] += cz; if (i) len += Math.hypot(p[i * 4] - p[i * 4 - 4], p[i * 4 + 2] - p[i * 4 - 2]); } if (len < 1) return;
      const e: Edge = { key: `${tile}/${k}`, line, p, len, ends: null!, f: [], b: [], top: 0, inner: false, round: 0, box: [Infinity, -Infinity, Infinity, -Infinity], circle: null }, q = (n - 1) * 4, A = this.node(p[0], p[1], p[2]), B = this.node(p[q], p[q + 1], p[q + 2]);
      if (A === B && len < 20) return; for (let i = 0; i < p.length; i += 4) { const b = e.box; b[0] = Math.min(b[0], p[i]); b[1] = Math.max(b[1], p[i]); b[2] = Math.min(b[2], p[i + 2]); b[3] = Math.max(b[3], p[i + 2]); } const arm = (end: 0 | 1, node: Node): Arm => { const [ux, uz] = away(p, end); const a: Arm = { edge: e, end, node, ux, uz, stop: false, bar: 0, phase: null, rank: 1, ring: false }; node.arms.push(a); this.dirty.add(node); return a; };
      e.ends = [arm(0, A), arm(1, B)]; const lanes = Math.min(15, line.info & 15) || 1, one = !!(line.info & ONE), back = one ? 0 : Math.max(1, lanes >> 1), fwd = one ? lanes : Math.max(1, lanes - (lanes >> 1));
      for (let i = 0; i < fwd; i++) { const l = new Lane(e, i, true); l.to = e.ends[1]; e.f.push(l); } for (let i = 0; i < back; i++) { const l = new Lane(e, i, false); l.to = e.ends[0]; e.b.push(l); }
      this.edges.set(e.key, e); mine.push(e);
    });
    this.tiles.set(tile, mine);
  }
  /** Takes them up again; what drove there is left without a road, and is told by `gone`. */
  remove(tile: string, gone?: (p: Path) => void) {
    for (const e of this.tiles.get(tile) ?? []) { this.edges.delete(e.key); for (const l of [...e.f, ...e.b]) gone?.(l); for (const a of e.ends) { const n = a.node; n.arms.splice(n.arms.indexOf(a), 1); n.ways = n.ways.filter((w) => { if (w.from.edge !== e && w.to.edge !== e) return true; gone?.(w); return false; }); if (n.arms.length) this.dirty.add(n); else { this.nodes.delete(n.key); this.places.take(n); this.dirty.delete(n); if (n.signal) { n.signal.nodes = n.signal.nodes.filter((m) => m !== n); if (!n.signal.nodes.length) this.signals.delete(n.signal); } } } }
    this.tiles.delete(tile);
  }
  /** Brings the lanes and the junctions up to date with what was laid. */
  settle() {
    if (!this.dirty.size) return; const nodes = new Set(this.dirty), edges = new Set<Edge>(); this.dirty.clear(); this.version++;
    for (const n of [...nodes]) for (const m of this.places.by(n.x, n.z)) if (Math.hypot(m.x - n.x, m.z - n.z) < REACH * 2 + 2) nodes.add(m);   // a new junction may be nearer to a signal than the one that has it
    for (const n of [...nodes]) for (const a of n.arms) if (!a.edge.round && a.edge.len < 60) { const l = circle(a), O = { len: l?.reduce((q, b) => q + b.edge.len, 0) ?? 0 }; for (const b of l ?? []) { b.edge.round = b.end ? -1 : 1; b.edge.circle = O; nodes.add(b.node); } } this.light(nodes); for (const n of nodes) { this.order(n); for (const a of n.arms) edges.add(a.edge); }
    const round = new Set(nodes); for (const e of edges) { this.lay(e); for (const a of e.ends) round.add(a.node); } for (const n of round) this.join(n);
  }
  /** Which junctions have lights. A crossing of a divided road is two junctions or four, and one set of lights. */
  private light(nodes: Set<Node>) {
    const lit = new Set<Node>(), about = [...nodes]; for (const n of about) if (n.signal) { for (const m of n.signal.nodes) nodes.add(m); this.signals.delete(n.signal); } for (const n of nodes) { n.signal = null; for (const a of n.arms) { a.phase = null; a.stop = false; a.bar = 0; } }
    const near = new Set<{ x: number; z: number; k: number }>(); for (const n of nodes) for (const q of this.marks.by(n.x, n.z)) near.add(q);
    for (const { x, z, k } of near) {
      if (k === 2) { for (const n of this.places.by(x, z)) if (nodes.has(n) && Math.abs(n.x - x) < 34 && Math.abs(n.z - z) < 34) for (const a of n.arms) { if (off(a.edge.p, x, z) > 2.5) continue; const d = inward(a, x, z) + 3.1; if (d < 34 && d > a.bar) a.bar = d; } continue; }
      let best: Node | null = null, d = REACH; for (const n of this.places.by(x, z)) { if (n.arms.length < 3) continue; const e = Math.hypot(n.x - x, n.z - z); if (e < d) { d = e; best = n; } } if (!best || !nodes.has(best)) continue;
      if (!k) { lit.add(best); continue; }
      let arm: Arm | null = null, q = 4; for (const a of best.arms) { const e = off(a.edge.p, x, z); if (e < q && enters(a)) { q = e; arm = a; } } if (d < 4) for (const a of best.arms) { if (enters(a)) a.stop = true; } else if (arm) { arm.stop = true; arm.bar = Math.max(arm.bar, inward(arm, x, z)); }   // a sign at the junction itself is one for every street
    }
    const done = new Set<Node>();
    for (const n of lit) {
      if (done.has(n)) continue; const S: Signal = { nodes: [], x: 0, z: 0, ax: 1, az: 0, off: 0 }, todo = [n]; done.add(n);
      while (todo.length) { const m = todo.pop()!; S.nodes.push(m); for (const a of m.arms) { const o = a.edge.ends[a.end ? 0 : 1].node; if (done.has(o) || a.edge.len > 34 || o.arms.length < 3 || Math.hypot(o.x - n.x, o.z - n.z) > 48) continue; if (!lit.has(o) && (a.edge.len > 26 || !divided(o, m) || o.arms.some((b) => b.edge.line.info & RAMP))) continue; done.add(o); todo.push(o); } }
      let top = -1; for (const m of S.nodes) { m.signal = S; S.x += m.x / S.nodes.length; S.z += m.z / S.nodes.length; for (const a of m.arms) { const k = weight(a) + a.edge.len * 1e-5; if (k > top && enters(a)) { top = k; S.ax = a.ux; S.az = a.uz; } } }
      S.off = (((S.x - S.z) * 0.07) % CYCLE + CYCLE) % CYCLE; this.signals.add(S);
      for (const m of S.nodes) for (const a of m.arms) { a.stop = false; if (!enters(a) || S.nodes.includes(a.edge.ends[a.end ? 0 : 1].node)) continue; a.phase = (S.off + (Math.abs(a.ux * S.ax + a.uz * S.az) > 0.7 ? 0 : CYCLE / 2)) % CYCLE; }
    }
  }
  /** Who gives way where there are no lights. */
  private order(n: Node) {
    const top = Math.max(...n.arms.map(weight)); for (const a of n.arms) a.ring = n.arms.length > 2 && a.edge.round === (a.end ? 1 : -1); const ring = n.arms.some((a) => a.ring); for (const a of n.arms) {
      if (ring) { a.rank = a.ring ? 2 : 0; continue; }
      const on = n.arms.some((b) => b !== a && a.ux * b.ux + a.uz * b.uz < -0.8 && Math.abs(weight(b) - weight(a)) < 6);
      a.rank = n.signal ? 2 : a.stop ? 0 : a.edge.line.info & RAMP && n.arms.some((b) => !(b.edge.line.info & RAMP) && enters(b)) ? 0 : weight(a) >= top - 5 && (on || n.arms.length < 3) ? 2 : weight(a) >= top - 5 ? 1 : 0;
    }
  }
  private lay(e: Edge) {
    const { line: l, p, len } = e, n = Math.min(15, l.info & 15) || 1, one = !!(l.info & ONE), less = l.mat === HIGHWAY ? (l.info & FINE ? 0.6 : 2.4) : l.mat === AVENUE ? 1.6 : 2, lw = (l.w - less) / n, lit = e.ends.some((a) => a.node.signal);
    e.inner = !!e.ends[0].node.signal && e.ends[0].node.signal === e.ends[1].node.signal; e.top = l.info & RAMP ? 13 : l.mat === HIGHWAY ? (lit || l.info & FINE ? 16.5 : 23) : l.mat === AVENUE ? 14 : 11;
    let [a, b] = [trim(e.ends[0]), trim(e.ends[1])]; const most = len * 0.86; if (a + b > most) { const k = most / (a + b); a *= k; b *= k; }
    const put = (lane: Lane, side: number) => { const t0 = lane.ahead ? a : b, t1 = lane.ahead ? b : a, ahead = lane.ahead; for (const c of lane.cars) c.s += lane.t0 - t0; lane.t0 = t0; lane.t1 = t1; lane.set(() => [aside(p, side, a, len - b, ahead), e.top]); const w = lane.to; lane.hold = w.stop || w.phase !== null ? Math.max(0, Math.min((w.bar || (this.crossings ? 0 : t1 + 3)) - t1, 14, (len - a - b) * 0.6)) : 0; };
    if (e.round) { const w = Math.min(3.6, l.w / 2); e.f.forEach((q, i) => put(q, i * w)); e.b.forEach((q, i) => put(q, -i * w)); return; }
    if (n === 1 && !one) { const w = Math.max(l.w / 4, 1.2); put(e.f[0], w); put(e.b[0], -w); return; }
    const mid = one ? 0 : n >> 1; e.f.forEach((q, i) => put(q, (mid + i + 0.5) * lw - (lw * n) / 2)); e.b.forEach((q, i) => put(q, (mid - 1 - i + 0.5) * lw - (lw * n) / 2));
  }
  private join(n: Node) {
    const had = new Map(n.ways.map((w) => [w.from, new Map<Lane, Way>()])); for (const w of n.ways) { had.get(w.from)!.set(w.to, w); w.forget(); } n.ways = [];
    for (const a of n.arms) {
      for (const l of a.end ? a.edge.f : a.edge.b) l.out = []; const into = comes(a); if (!into.length) continue;
      const outs = n.arms.filter((b) => b !== a && leaves(b).length).map((b) => ({ b, lanes: leaves(b), turn: Math.atan2(-a.ux * b.uz + a.uz * b.ux, -a.ux * b.ux - a.uz * b.uz) })).filter((o) => Math.abs(o.turn) < (n.arms.length < 3 ? 2.9 : a.edge.line.mat === HIGHWAY && !n.signal ? 1.9 : 2.5)).sort((p, q) => p.turn - q.turn);
      if (!outs.length) continue; const m = into.length, straight = outs.reduce((s, o) => (Math.abs(o.turn) < Math.abs(s.turn) ? o : s)), way = (l: Lane, t: Lane, o: (typeof outs)[number], k: number) => {
        const w = had.get(l)?.get(t) ?? new Way(l, t); w.node = n; w.turn = o.turn; w.weight = k; w.rank = a.rank * 2 + (Math.abs(o.turn) < 0.6 ? 1 : 0); w.set(() => [bend(l, t), Math.min(l.edge.top, t.edge.top, Math.abs(o.turn) > 0.35 ? 9 : 99)]); l.out.push(w); n.ways.push(w); };
      for (const o of outs) {
        const main = o === straight && Math.abs(o.turn) < 0.75, k = Math.max(0.12, weight(o.b) / Math.max(1, weight(a))) * (main ? 5 : 1) * (o.b.edge.line.mat === STREET && a.edge.line.mat > STREET ? 0.5 : 1), t = o.lanes;
        if (main) { // straight on: each lane into the one that lies ahead of it, and no lane ahead left without one
          const took = new Set<Lane>(); for (const l of into) { const q = nearest(l, t); took.add(q); way(l, q, o, k); } for (const q of t) if (!took.has(q)) way(nearest(q, into, true), q, o, k * 0.6);
        } else { const left = o.turn < 0, first = left ? into[0] : into[m - 1], c = outs.length === 2 && !outs.some((q) => Math.abs(q.turn) < 0.75) && m > 1 ? into.filter((_, i) => (left ? i < m / 2 : i >= m / 2)) : [first]; c.forEach((l, i) => way(l, left ? t[Math.min(i, t.length - 1)] : t[Math.max(0, t.length - c.length + i)], o, k)); }
      }
      // a lane that leads nowhere goes the way of its neighbour
      for (const l of into) if (!l.out.length) way(l, nearest(l, straight.lanes), straight, 1);
    }
  }
  /** What a signal shows a street now: 0 green, 1 amber, 2 red. */
  static shows(phase: number, time: number) { const t = (((time + phase) % CYCLE) + CYCLE) % CYCLE; return t < GREEN ? 0 : t < AMBER ? 1 : 2; }
  /** Where its posts belong: at the far corner on the right of each street that leads in, looking up that street. */
  posts(S: Signal): { x: number; y: number; z: number; hx: number; hz: number; phase: number }[] {
    const out: { x: number; y: number; z: number; hx: number; hz: number; phase: number }[] = [], arms = S.nodes.flatMap((n) => n.arms), dry = (x: number, z: number) => arms.every((a) => off(a.edge.p, x, z) > a.edge.line.w / 2 + 0.4);
    for (const n of S.nodes) for (const a of n.arms) {
      if (a.phase === null || a.edge.len < 14) continue; const dx = -a.ux, dz = -a.uz, m = S.nodes.reduce((p, q) => ((q.x - n.x) * dx + (q.z - n.z) * dz > (p.x - n.x) * dx + (p.z - n.z) * dz && Math.abs(-(q.x - n.x) * dz + (q.z - n.z) * dx) < 9 ? q : p), n), wide = Math.max(3, ...m.arms.filter((b) => Math.abs(b.ux * dx + b.uz * dz) < 0.7).map((b) => b.edge.line.w / 2)), side = a.edge.line.w / 2 + 0.7;
      const x = m.x + dx * (wide + 1.6) - dz * side, z = m.z + dz * (wide + 1.6) + dx * side, ex = (dx - dz) * Math.SQRT1_2, ez = (dz + dx) * Math.SQRT1_2; for (let k = 0; k < 13; k++) { const X = x + ex * k * 0.8, Z = z + ez * k * 0.8; if (!dry(X, Z)) continue; if (!out.some((q) => Math.hypot(q.x - X, q.z - Z) < 9 && q.hx * a.ux + q.hz * a.uz > 0.8)) out.push({ x: X, y: m.y, z: Z, hx: a.ux, hz: a.uz, phase: a.phase }); break; }
    }
    return out;
  }
  /** The lane somebody who heads along hx, hz is in, or next to: for what does not drive by itself. */
  lane(x: number, z: number, hx: number, hz: number, within = 9, o = spot()): { lane: Lane; s: number; d: number } | null {
    let best: { lane: Lane; s: number; d: number } | null = null, score = within;
    for (const e of this.edges.values()) {
      const b = e.box; if (x < b[0] - 20 || x > b[1] + 20 || z < b[2] - 20 || z > b[3] + 20 || off(e.p, x, z) > e.line.w / 2 + within) continue;
      for (const l of open(e)) { const s = along(l.p, x, z); l.at(s, o); if (o.hx * hx + o.hz * hz < 0.8) continue; const d = Math.hypot(x - o.x, z - o.z), q = d + (l.idx === e[l.ahead ? 'f' : 'b'].length - 1 ? 0 : 1.5); if (q < score) { score = q; best = { lane: l, s, d }; } }
    }
    return best;
  }
}
const weight = (a: Arm) => (a.edge.line.mat - 29) * 10 + Math.min(6, a.edge.line.info & 15) * 0.5 - (a.edge.line.info & RAMP ? 8 : 0);
const enters = (a: Arm) => comes(a).length > 0;
/** The streets round a roundabout, from one that leads away from a junction: always to the left, back to the start, and near enough a circle. */
function circle(a: Arm): Arm[] | null {
  const out: Arm[] = []; let L = 0, A = 0, at = a; const P: number[] = [];
  for (let k = 0; k < 18; k++) {
    const e = at.edge, n = e.p.length / 4; if ((L += e.len) > 190) return null; out.push(at); for (let i = 0; i < n; i++) { const j = (at.end ? n - 1 - i : i) * 4; P.push(e.p[j], e.p[j + 2]); }
    const b = e.ends[at.end ? 0 : 1]; let next: Arm | null = null, t = Infinity; for (const c of b.node.arms) { if (c === b) continue; const q = Math.atan2(-b.ux * c.uz + b.uz * c.ux, -b.ux * c.ux - b.uz * c.uz); if (q < t) { t = q; next = c; } } if (!next) return null; if (next === a) break; if (k === 17) return null; at = next;
  }
  for (let i = 0; i < P.length; i += 2) { const j = (i + 2) % P.length; A += P[i] * P[j + 1] - P[j] * P[i + 1]; } A = -A / 2; return A > 60 && (4 * Math.PI * A) / (L * L) > 0.86 && out.some((q) => q.node.arms.length > 2) ? out : null;
}
/** the lanes one may drive in */
export const open = (e: Edge): Lane[] => (e.round > 0 ? e.f : e.round < 0 ? e.b : [...e.f, ...e.b]);
const none: Lane[] = [], comes = (a: Arm) => (a.edge.round === (a.end ? -1 : 1) ? none : a.end ? a.edge.f : a.edge.b), leaves = (a: Arm) => (a.edge.round === (a.end ? 1 : -1) ? none : a.end ? a.edge.b : a.edge.f);
/** two junctions a few metres apart that a divided road makes of one crossing: both have a street that goes one way */
const divided = (a: Node, b: Node) => [a, b].every((n) => n.arms.some((q) => q.edge.line.info & ONE && !(q.edge.line.info & RAMP)));
function off(p: Float32Array, x: number, z: number) { let d = Infinity; for (let i = 4; i < p.length; i += 4) { const ax = p[i - 4], az = p[i - 2], ux = p[i] - ax, uz = p[i + 2] - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))); d = Math.min(d, Math.hypot(ax + ux * t - x, az + uz * t - z)); } return d; }
/** which way a street leaves its end, over its first metres */
function away(p: Float32Array, end: 0 | 1): [number, number] { const n = p.length / 4, i0 = end ? n - 1 : 0, st = end ? -1 : 1; let i = i0, L = 0; while (i + st >= 0 && i + st < n && L < 9) { L += Math.hypot(p[(i + st) * 4] - p[i * 4], p[(i + st) * 4 + 2] - p[i * 4 + 2]); i += st; } const x = p[i * 4] - p[i0 * 4], z = p[i * 4 + 2] - p[i0 * 4 + 2], l = Math.hypot(x, z) || 1; return [x / l, z / l]; }
/** how far short of a junction's middle a street ends: where the roadways that cross it begin, and room for those on foot */
/** how far along the street from the junction the place beside x, z is */
function inward(a: Arm, x: number, z: number): number { const s = along(a.edge.p, x, z); return a.end ? a.edge.len - s : s; }
/** how far along a line the place nearest to x, z is */
function along(p: Float32Array, x: number, z: number): number { let best = Infinity, at = 0, run = 0; for (let i = 0; i + 4 < p.length; i += 4) { const dx = p[i + 4] - p[i], dz = p[i + 6] - p[i + 2], l = Math.hypot(dx, dz) || 1e-6, t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (z - p[i + 2]) * dz) / (l * l))), d = Math.hypot(x - p[i] - dx * t, z - p[i + 2] - dz * t); if (d < best) { best = d; at = run + t * l; } run += l; } return at; }
function trim(a: Arm): number {
  const n = a.node, h = a.edge.line.w / 2; let t = 0; if (n.arms.length < 2) return 0;
  for (const b of n.arms) { if (b === a) continue; const c = a.ux * b.ux + a.uz * b.uz, s = Math.sqrt(Math.max(0, 1 - c * c)); if (n.arms.length === 2) { t = c < -0.9 ? 0 : Math.min(8, (h * (1 + c)) / Math.max(0.3, s) + 1.5); continue; } if (c < -0.88) continue; t = Math.max(t, (b.edge.line.w / 2 + h * Math.max(0, c)) / Math.max(0.42, s)); }
  return n.arms.length < 3 ? t : Math.min(26, t + (a.phase !== null ? 3.4 : 1.6));
}
/** a line moved sideways (to its right), from s0 to s1, the way it runs or against it */
function aside(p: Float32Array, d: number, s0: number, s1: number, ahead: boolean): Float32Array {
  const n = p.length / 4, q: number[] = []; let s = 0;
  const at = (i: number, k: number) => { // the point a share k on from point i, moved along the mean of the normals where the line bends
    const nx = (j: number): [number, number] => { const g = (m: number) => { const x = p[m * 4 + 4] - p[m * 4], z = p[m * 4 + 6] - p[m * 4 + 2], l = Math.hypot(x, z) || 1; return [-z / l, x / l]; }, a = g(Math.max(0, j - 1)), b = g(Math.min(n - 2, j)), x = a[0] + b[0], z = a[1] + b[1], l = Math.hypot(x, z) || 1, m = Math.min(1.4, 1 / Math.max(0.5, ((x / l) * b[0] + (z / l) * b[1]))); return [(x / l) * m, (z / l) * m]; };
    const A = nx(i), B = nx(i + 1), f = (o: number) => p[i * 4 + o] + (p[i * 4 + 4 + o] - p[i * 4 + o]) * k, r = f(3); q.push(f(0) + (A[0] + (B[0] - A[0]) * k) * d, f(1) + r * d, f(2) + (A[1] + (B[1] - A[1]) * k) * d, ahead ? r : -r);
  };
  for (let i = 0; i < n - 1; i++) { const L = Math.hypot(p[i * 4 + 4] - p[i * 4], p[i * 4 + 6] - p[i * 4 + 2]), e = s + L; if (e > s0 && s < s1) { if (!q.length) at(i, Math.max(0, (s0 - s) / L)); at(i, Math.min(1, (s1 - s) / L)); } s = e; }
  if (ahead) return Float32Array.from(q); const o = new Float32Array(q.length); for (let i = 0, m = q.length / 4; i < m; i++) for (let k = 0; k < 4; k++) o[i * 4 + k] = q[(m - 1 - i) * 4 + k]; return o;
}
const last = (l: Lane) => { const n = l.p.length, a = spot(); l.at(l.len, a); return { x: l.p[n - 4], y: l.p[n - 3], z: l.p[n - 2], r: l.p[n - 1], hx: a.hx, hz: a.hz }; }, first = (l: Lane) => { const a = spot(); l.at(0, a); return { x: l.p[0], y: l.p[1], z: l.p[2], r: l.p[3], hx: a.hx, hz: a.hz }; };
/** of the lanes t, the one that lies straightest ahead of l; or, turned about, the one of t that l lies ahead of */
function nearest(l: Lane, t: Lane[], back = false): Lane { let best = t[0], d = Infinity; for (const q of t) { const a = last(back ? q : l), b = first(back ? l : q), x = b.x - a.x, z = b.z - a.z, e = Math.abs(-x * a.hz + z * a.hx) + Math.abs(-x * b.hz + z * b.hx); if (e < d - 0.05) { d = e; best = q; } } return best; }
/** the curve from the end of one lane to the start of another */
function bend(l: Lane, t: Lane): Float32Array {
  const a = last(l), b = first(t), d = Math.hypot(b.x - a.x, b.z - a.z), k = Math.max(0.2, d * 0.39), n = d < 0.8 ? 1 : Math.max(2, Math.min(16, Math.ceil(d / 1.6))), out = new Float32Array((n + 1) * 4);
  for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u, A = v * v * v, B = 3 * v * v * u, C = 3 * v * u * u, D = u * u * u; out.set([A * a.x + B * (a.x + a.hx * k) + C * (b.x - b.hx * k) + D * b.x, a.y + (b.y - a.y) * u, A * a.z + B * (a.z + a.hz * k) + C * (b.z - b.hz * k) + D * b.z, a.r + (b.r - a.r) * u], i * 4); } return out;
}
