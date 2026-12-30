import { AVENUE, HIGHWAY, Lane, RoadNet, STREET, Way, open, spot, type Node, type Path, type Spot } from './roadnet.ts';

/**
 * The people at the wheel: they keep their distance (the intelligent driver model of Treiber, Hennecke and Helbing, 2000), stop at a red
 * light and at a stop sign, let those go first who have the right of way, and do not enter a junction they cannot leave. Where they go
 * is drawn by lot: none of them is anybody. No drawing here (live/traffic.ts), so that it can be tried without a page.
 */
/** what is on the road: the vehicle a share stands for, how long and wide it is, what it pulls, and on which streets it is seen */
export interface Kind { name: string; /** of a hundred vehicles */ share: number; len: number; w: number; /** how briskly it goes */ pep: number; /** the names of what may hang on it, and how often */ pulls?: [string, number][]; /** hitch: metres behind its middle */ hitch?: number; /** keeps to the main roads */ big?: boolean; /** behind another: metres from the hitch to its own middle, and to its axle */ tow?: [number, number] }
export interface Car {
  id: number; kind: number; /** what hangs on it, or -1 */ tow: number; path: Path; /** where its middle is */ s: number; v: number; a: number; /** from its middle to its nose, and to the end of all it pulls */ nose: number; tail: number; /** how fast it likes to go, beside what is allowed */ keen: number; gap: number;
  /** the ways it will take next */ plan: Way[]; /** the ways it was given leave for, until its tail is out of them */ leave: Way[]; halted: number; /** seconds it has stood */ stood: number; fade: number; going: boolean; tint: number; seed: number; at: Spot; /** the heading of what it pulls */ hx: number; hz: number; /** wheel angle */ steer: number; /** -1 left, 1 right */ blink: number; roll: number; /** someone else's: a bus that is really there */ real?: boolean;
}
const LOOK = 90, HARD = 3.2, SOFT = 1.9;
/** vehicles to a kilometre of lane at the busiest hour. They are few on purpose: a third to a half of what the streets were painted with before */
export const DENSITY: Record<number, number> = { [STREET]: 1.7, [AVENUE]: 7, [HIGHWAY]: 9 };

export class Drivers {
  cars: Car[] = []; time = 0; private ids = 0; private held = new Map<Node, Set<Car>>(); private o = spot(); private seed: number;
  constructor(public net: RoadNet, public kinds: Kind[], seed = 1) { this.seed = seed; }
  rnd() { this.seed = (this.seed + 0x6d2b79f5) | 0; let t = Math.imul(this.seed ^ (this.seed >>> 15), 1 | this.seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  // ---- who is there
  private choose(l: Lane): number { const m = l.edge.line.mat; let sum = 0; const w = this.kinds.map((k) => { const v = k.tow ? 0 : k.share * (k.big ? (m === STREET ? 0.08 : m === AVENUE ? 0.8 : 1.5) : 1); sum += v; return v; }); let r = this.rnd() * sum; for (let i = 0; i < w.length; i++) if ((r -= w[i]) < 0) return i; return 0; }
  /** Puts one on a lane, if there is room for it at s. */
  spawn(l: Lane, s: number, moving = true, kind = this.choose(l)): Car | null {
    const k = this.kinds[kind]; let tow = -1, r = this.rnd(); for (const [n, p] of k.pulls ?? []) if ((r -= p) < 0) { tow = this.kinds.findIndex((q) => q.name === n); break; }
    const T = tow >= 0 ? this.kinds[tow] : null, nose = k.len / 2, tail = T ? k.hitch! + T.tow![0] + T.len / 2 : nose; if (s - tail < 0.5 || s + nose > l.len - 1 - (l.to.phase !== null || l.to.stop ? l.hold + 30 : 0)) return null;   // nobody starts so near to a line that it could not stop at it
    for (const c of l.cars as Car[]) if (c.s - c.tail - 9 < s + nose && c.s + c.nose + 9 > s - tail) return null;
    const c: Car = { id: ++this.ids, kind, tow, path: l, s, v: 0, a: 0, nose, tail, keen: (0.86 + this.rnd() * 0.26) * (k.pep < 0.8 ? 0.92 : 1), gap: 1.15 + this.rnd() * 0.75, plan: [], leave: [], halted: 0, stood: 0, fade: 0, going: false, tint: this.rnd(), seed: this.rnd(), at: spot(), hx: 1, hz: 0, steer: 0, blink: 0, roll: 0 };
    l.at(s, c.at); c.hx = c.at.hx; c.hz = c.at.hz; this.ahead(c); if (moving) { c.v = Math.min(c.at.v * c.keen, Math.sqrt(2 * SOFT * Math.max(0, l.len - s - nose - 2)) + 1); } this.put(c, l); this.cars.push(c); return c;
  }
  private put(c: Car, p: Path) { const q = p.cars as Car[]; let i = q.length; while (i > 0 && q[i - 1].s > c.s) i--; q.splice(i, 0, c); c.path = p; }
  private off(c: Car) { const i = c.path.cars.indexOf(c); if (i >= 0) c.path.cars.splice(i, 1); }
  /** for one that is driven by somebody else: into a lane, and out of it */
  enter(c: Car, p: Path) { this.put(c, p); }
  leave(c: Car) { this.off(c); }
  drop(c: Car) { this.off(c); for (const w of c.leave) this.held.get(w.node)?.delete(c); c.leave.length = 0; const i = this.cars.indexOf(c); if (i >= 0) this.cars.splice(i, 1); }
  /** a road is taken up: whoever is on it, or was about to be, goes with it */
  lost(p: Path) { for (const c of this.cars.slice()) if (c.path === p || c.leave.includes(p as Way)) this.drop(c); else if (c.plan.some((w) => w === p || w.to === p || w.from === p)) c.plan.length = 0; }
  // ---- where it goes
  private ahead(c: Car) {
    let l = c.path instanceof Way ? c.path.to : (c.path as Lane), d = c.path.len - c.s; if (c.path instanceof Way) d += l.len;
    for (let i = 0; i < c.plan.length; i++) { const w = c.plan[i]; if (w.from !== l || !l.out.includes(w)) { for (const q of c.plan.splice(i)) this.release(c, q); break; } l = w.to; d += w.len + l.len; }
    while ((d < LOOK || l.len < 45) && l.out.length && c.plan.length < 9) { let sum = 0; for (const w of l.out) sum += this.weigh(c, w); let r = this.rnd() * sum, pick = l.out[0]; for (const w of l.out) if ((r -= this.weigh(c, w)) < 0) { pick = w; break; } c.plan.push(pick); l = pick.to; d += pick.len + l.len; }
  }
  private weigh(c: Car, w: Way) { const m = w.to.edge.line.mat; return w.weight * (this.kinds[c.kind].big && m === STREET ? 0.05 : 1) * (w.to.out.length ? 1 : 0.15); }
  private release(c: Car, w: Way) { const i = c.leave.indexOf(w); if (i < 0) return; c.leave.splice(i, 1); if (c.leave.some((q) => q.node === w.node)) return; const h = this.held.get(w.node); h?.delete(c); if (h && !h.size) this.held.delete(w.node); }
  // ---- who goes first
  /** Where a car is along a way it was given leave for: below 0 before it, beyond its length past it. */
  private along(c: Car, w: Way): number {
    if (c.path === w) return c.s; if (c.path === w.to) return w.len + c.s; let d = c.path.len - c.s, l = c.path as Lane; if (c.path instanceof Way) { l = c.path.to; d += l.len; }
    for (let k = 0; k < c.plan.length && k < 7; k++) { const q = c.plan[k]; if (q.from !== l) break; if (q === w) return -d; d += q.len + q.to.len; l = q.to; } return w.len + 60;
  }
  /** May it go, d metres from the line where it would wait? */
  private may(c: Car, i: number, d: number, now = false): boolean {
    const w = c.plan[i], n = w.node, arm = w.from.to, D0 = d + w.from.hold; if (c.leave.includes(w)) { // leave ends with the green, for one that still can stop
      const left = d + 0.7; /* to the line itself */ if (arm.phase === null || c.path === w || left <= 0) return true; const t = RoadNet.shows(arm.phase, this.time); if (t === 0 || (c.v * c.v) / (2 * left) > 3.2) return true; this.release(c, w); return false; }
    if (n.arms.length < 2) return true; const lone = n.arms.length === 2 && w.meets.size === 0; if (lone) return true;
    let lit = false; if (arm.phase !== null) { const t = RoadNet.shows(arm.phase, this.time); if (t === 2 || (t === 1 && d > 0 && (c.v * c.v) / (2 * Math.max(d, 0.1)) < 3)) return false; lit = true; }
    else if (arm.stop && !n.signal && c.halted < 0.7) return false;
    if (d > 28 && !now && arm.phase === null && arm.rank < 2) return false;   // too early to tell
    // room beyond the junction, or it would stand in it
    const need = c.nose + c.tail + 1.5; let room = 0, l = w.to, k = i; for (;;) { const q = l.cars[0] as Car | undefined; if (q && q !== c) { room += q.v > 3 && q.s > 2 ? 99 : q.s - q.tail; break; } room += l.len; if (room > need || k + 1 >= c.plan.length) { if (!l.out.length) room = 99; break; } k++; if (c.plan[k].from !== l) break; room += c.plan[k].len; l = c.plan[k].to; }
    const O = w.to.edge.circle; if (O && !arm.ring && w.from.edge.circle !== O) { const on = (l: Path) => (l instanceof Way ? l.to.edge.circle === O : (l as Lane).edge?.circle === O); let k = 0; for (const g of this.cars) if (g !== c && (on(g.path) || g.leave.some((x) => x.to.edge.circle === O))) k += g.nose + g.tail; if (k + c.nose + c.tail > O.len * 0.42 && k) return false; }   // a full ring would stand still for good
    const ring = arm.ring; if (!ring && room < need && n.arms.length > 2) return false; if (!ring) for (const q of this.held.get(n) ?? []) if (q !== c && q.leave.some((x) => x !== w && x.to === w.to) && w.to.len < need + q.tail + q.nose) return false;
    // when it would be where the others are
    const v0 = Math.max(c.v, 2), when = (x: number) => { const D = Math.max(0, x), top = 8; const t = (Math.sqrt(v0 * v0 + 2 * 1.6 * D) - v0) / 1.6; return v0 + 1.6 * t > top && v0 < top ? D / ((v0 + top) / 2) : t; };
    const old = c.stood > 14; if (!arm.ring) for (const [x, t] of this.tired) if (t !== c && t.stood > c.stood && x.node === n && x.from !== w.from && w.meets.has(x)) return false;   // one that has waited long goes first
    for (const g of this.held.get(n) ?? []) { if (g === c) continue; for (const x of g.leave) { if (x.node !== n || x.from === w.from) continue; const z = x.meets.get(w), m = w.meets.get(x); if (!z || !m) continue; const p = this.along(g, x); if (p - g.tail > z[1] + 0.8) continue; const clear = (z[1] + 1 - (p - g.tail)) / Math.max(g.v, 1.5); if (p > 0 && g.v > 2.5 && clear < when(D0 + m[0]) - 0.6) continue; if (p < 0 && when(D0 + m[1] + c.nose + c.tail) + 1 < (z[0] - p - g.nose) / Math.max(g.v, 4)) continue; return false; } }
    if (!lone) for (const [x, m] of w.meets) {
      const b = x.from.to; if (x.node !== n) continue; const first = lit && b.phase !== null ? (Math.abs(x.turn) < 0.6 || (x.turn > 0 && w.turn < 0)) && w.turn < -0.35 && b.phase === arm.phase : x.rank > w.rank; if (!first || old) continue;
      if (b.phase !== null && RoadNet.shows(b.phase, this.time) === 2) continue; if (b.stop && !n.signal) continue; const z = x.meets.get(w); if (!z) continue;
      for (let j = x.from.cars.length - 1; j >= 0; j--) { const g = x.from.cars[j] as Car; if (g === c) continue; if (g.plan[0] && g.plan[0] !== x && !g.real) continue; const D = x.from.len - g.s - g.nose; if (D > 110) break; if (g.v < 0.4 && D > 3) break; const t0 = (D + z[0]) / Math.max(g.v, 3.5), t1 = (D + z[1] + g.nose + g.tail) / Math.max(g.v, 3.5), a = when(D0 + m[0]), e = when(D0 + m[1] + c.nose + c.tail); if (t0 < e + 1.2 && t1 > a - 0.8) return false; break; }
    }
    if (this.short(c, i) && !this.may(c, i + 1, D0 + w.len + w.to.len - w.to.hold, true)) return false;
    c.leave.push(w); const h = this.held.get(n); if (h) h.add(c); else this.held.set(n, new Set([c])); return true;
  }
  /** no room to wait between this junction and the next, inside one crossing */
  private short(c: Car, i: number) { const w = c.plan[i], nx = c.plan[i + 1]; return !!nx && nx.from === w.to && w.to.len < c.nose + c.tail + 1 && w.to.to.node.arms.length > 2 && w.to.edge.len < 40; }
  // ---- driving
  private idm(c: Car, gap: number, v: number, top: number, up: number) { const s = Math.max(0.1, gap), dv = c.v - v, want = 2 + Math.max(0, c.v * c.gap + (c.v * dv) / (2 * Math.sqrt(up * SOFT))), free = 1 - (c.v / Math.max(0.5, top)) ** 4, q = (want / s) ** 2; return up * (Math.max(-1.5, free) - q); }
  private tired = new Map<Way, Car>();
  step(dt: number) {
    this.tired.clear(); for (const c of this.cars) if (c.stood > 40 && !c.real && !(c.path instanceof Way) && c.path.cars[c.path.cars.length - 1] === c) { const l: Way[] = []; for (let i = 0; i < c.plan.length; i++) { const w = c.plan[i], f = w.from.to.phase; if (f !== null && RoadNet.shows(f, this.time) > 0) { l.length = 0; break; } l.push(w); if (!this.short(c, i)) break; } for (const w of l) this.tired.set(w, c); }
    this.time += dt; for (const c of this.cars) {
      if (c.real) continue; if (!c.plan.length && !(c.path instanceof Way) && c.path.len - c.s < LOOK) this.ahead(c); const p = c.path, up = 1.7 * this.kinds[c.kind].pep, q = p.cars as Car[], me = q.indexOf(c); p.at(c.s, this.o); const top = this.o.v * c.keen; let a = up * (1 - (c.v / Math.max(0.5, top)) ** 4); if (c.v > top) a = Math.max(a, -2.2);
      const lead = q[me + 1]; let seen = false; if (lead) { a = Math.min(a, this.idm(c, lead.s - lead.tail - c.s - c.nose, lead.v, top, up)); seen = true; }
      // those who turned off the same lane a moment ago
      if (p instanceof Way && !lead) for (const w of p.from.out) if (w !== p) { const g = w.cars[0] as Car | undefined; if (g && g.s - g.tail < 3 && g.s > c.s) a = Math.min(a, this.idm(c, g.s - g.tail - c.s - c.nose, g.v, top, up)); }
      let d = p.len - c.s; const stop = (c.v * c.v) / (2 * 1.7) + 9; let from = 0, l: Lane | null = p instanceof Way ? p.to : null;
      if (l) { const g = l.cars[0] as Car | undefined; if (g && !seen) { a = Math.min(a, this.idm(c, d + g.s - g.tail - c.nose, g.v, top, up)); seen = true; } a = this.slow(c, a, d, l.v[0] * c.keen); d += l.len; }
      for (; from < c.plan.length && d - c.nose < Math.max(stop, 30); from++) {
        const w = c.plan[from], line = d - c.nose - 0.7 - w.from.hold, ahead = lead ?? (p instanceof Way ? (p.to.cars[0] as Car | undefined) : undefined), behind = ahead && from === 0 && !(ahead.plan[0] && ahead.leave.includes(ahead.plan[0])); if (behind && w.node.arms.length > 2) { for (let j = from; j < c.plan.length; j++) this.release(c, c.plan[j]); break; } if (!this.may(c, from, line)) { for (let j = from + 1; j < c.plan.length; j++) this.release(c, c.plan[j]);   /* who waits here keeps nobody waiting further on */ if (line < stop) { const need = line > 0.3 ? (c.v * c.v) / (2 * line) : c.v > 0.1 ? HARD * 1.6 : 0; if (need > 0) a = Math.min(a, need > SOFT * 0.8 ? -need : this.idm(c, line + 1.4, 0, top, up)); if (line < 0.4) a = Math.min(a, c.v > 0 ? -HARD : 0); if (line < 3 && c.v < 0.3) c.halted += dt; } break; }
        a = this.slow(c, a, d, w.v[0] * c.keen); if (!seen) { let g = w.cars[0] as Car | undefined; for (const o of w.from.out) { const h = o.cars[0] as Car | undefined; if (h && o !== w && h.s - h.tail < 3 && (!g || h.s < g.s)) g = h; } if (g) { a = Math.min(a, this.idm(c, d + g.s - g.tail - c.nose, g.v, top, up)); seen = true; } }
        if (!seen) { const g = w.to.cars[0] as Car | undefined; if (g && g !== c) { a = Math.min(a, this.idm(c, d + w.len + g.s - g.tail - c.nose, g.v, top, up)); seen = true; } } d += w.len + w.to.len;
      }
      c.a = Math.max(-7, Math.min(up, a)); const n = c.plan[0], near = n && !(p instanceof Way) ? p.len - c.s : 99; c.blink = p instanceof Way ? (Math.abs(p.turn) > 0.5 && p.node.arms.length > 2 ? Math.sign(p.turn) : 0) : near < 45 && Math.abs(n!.turn) > 0.5 && n!.node.arms.length > 2 ? Math.sign(n!.turn) : 0;
    }
    for (const c of this.cars.slice()) {
      if (c.real) continue; const v = Math.max(0, c.v + c.a * dt), go = ((c.v + v) / 2) * dt; c.v = v; c.s += go; c.stood = v < 0.25 ? c.stood + dt : 0;
      let gone = false; while (c.s > c.path.len) { const over = c.s - c.path.len, next: Path | undefined = c.path instanceof Way ? c.path.to : c.plan[0]; if (!next) { gone = true; break; } const was = c.path; this.off(c); if (!(was instanceof Way)) { c.plan.shift(); c.halted = 0; } c.s = over; this.put(c, next); if (!(next instanceof Way)) this.ahead(c); }
      for (const w of c.leave.slice()) { const k = this.along(c, w); if (k - c.tail > w.len + 0.5) this.release(c, w); }
      const left = c.path instanceof Way ? 99 : c.path.len - c.s; if (gone || c.stood > 150 || (left < 14 && !c.plan.length)) c.going = true;
      c.fade = Math.max(0, Math.min(1, c.fade + (c.going ? -dt * 1.4 : dt * 1.8))); if (gone || (c.going && c.fade <= 0)) { this.drop(c); continue; }
      const hx = c.at.hx, hz = c.at.hz; c.path.at(c.s, c.at); this.lean(c, hx, hz, go); }
  }
  /** braking in time for a place where one may go no faster than v, d metres on */
  private slow(c: Car, a: number, d: number, v: number) { const D = d - c.nose * 0.4; if (c.v <= v) return a; const need = (c.v * c.v - v * v) / (2 * Math.max(0.5, D)); return need > 1.1 ? Math.min(a, -Math.min(5, need)) : a; }
  /** Its body follows its front axle through a bend, and what it pulls follows the hitch. */
  private lean(c: Car, hx: number, hz: number, go: number) {
    const k = this.kinds[c.kind], o = this.o, f = c.s + k.len * 0.29, b = c.s - k.len * 0.29; let x1 = c.at.x + c.at.hx * k.len * 0.29, z1 = c.at.z + c.at.hz * k.len * 0.29, x0 = c.at.x - c.at.hx * k.len * 0.29, z0 = c.at.z - c.at.hz * k.len * 0.29;
    if (f <= c.path.len) { c.path.at(f, o); x1 = o.x; z1 = o.z; } else { const q: Path | undefined = c.path instanceof Way ? c.path.to : c.plan[0]; if (q) { q.at(Math.min(q.len, f - c.path.len), o); x1 = o.x; z1 = o.z; } }
    const back: Path | null = b >= 0 ? c.path : c.path instanceof Way ? c.path.from : null; if (back) { back.at(b >= 0 ? b : back.len + b, o); x0 = o.x; z0 = o.z; } else { const L = k.len * 0.58, X = x1 - (c.at.x - hx * k.len * 0.29), Z = z1 - (c.at.z - hz * k.len * 0.29), l = Math.hypot(X, Z) || 1; x0 = x1 - (X / l) * L; z0 = z1 - (Z / l) * L; }
    const l = Math.hypot(x1 - x0, z1 - z0) || 1; c.at.x = (x0 + x1) / 2; c.at.z = (z0 + z1) / 2; c.at.hx = (x1 - x0) / l; c.at.hz = (z1 - z0) / l; if (go > 0) { const t = Math.atan2(hx * c.at.hz - hz * c.at.hx, hx * c.at.hx + hz * c.at.hz); c.steer += (Math.max(-0.6, Math.min(0.6, (t / Math.max(go, 0.02)) * k.len * 0.58)) - c.steer) * Math.min(1, go * 0.8); c.roll += go; }
    if (c.tow >= 0 && go > 0) { const D = this.kinds[c.tow].tow![1], s = c.hx * c.at.hz - c.hz * c.at.hx, t = Math.max(-0.2, Math.min(0.2, (s * go) / D)), C = Math.cos(t), S = Math.sin(t); [c.hx, c.hz] = [c.hx * C - c.hz * S, c.hx * S + c.hz * C]; }
  }
  // ---- how many
  /** Brings their number near to what the streets within r of a place would have, `busy` 0 to 1 the hour and `share` what the machine can draw. `soon`: all at once, for a view that has just opened. */
  fill(x: number, z: number, r: number, busy: number, cap: number, soon: boolean, hidden: (x: number, z: number) => boolean = () => false): number {
    const lanes: Lane[] = [], sum: number[] = []; let want = 0; for (const e of this.net.edges.values()) { const p = e.p, m = (p.length >> 3) * 4; if (e.len < 26 || Math.min(Math.hypot(p[0] - x, p[2] - z), Math.hypot(p[m] - x, p[m + 2] - z), Math.hypot(p[p.length - 4] - x, p[p.length - 2] - z)) > r) continue; for (const l of open(e)) { lanes.push(l); sum.push((want += this.due(l))); } }
    const mine = this.cars.filter((c) => !c.real && !c.going).length, goal = Math.min(cap, Math.round(want * busy)); let n = soon ? goal - mine : Math.min(goal - mine, 6); if (!lanes.length) return goal;
    for (let tries = n * 4; n > 0 && tries > 0; tries--) { const q = this.rnd() * want; let a = 0, b = sum.length - 1; while (a < b) { const m = (a + b) >> 1; if (sum[m] < q) a = m + 1; else b = m; } const l = lanes[a], s = this.rnd() * l.len; l.at(s, this.o); if (Math.hypot(this.o.x - x, this.o.z - z) > r) continue; if (!soon && !hidden(this.o.x, this.o.z) && tries > n) continue; const c = this.spawn(l, s); if (c) { n--; if (soon) c.fade = 1; } }
    if (mine > goal * 1.15 + 4) { let k = Math.min(5, mine - goal); for (let i = 0; i < 40 && k > 0; i++) { const c = this.cars[Math.floor(this.rnd() * this.cars.length)]; if (!c.real && !c.going && (hidden(c.at.x, c.at.z) || i > 30)) { c.going = true; k--; } } }
    for (const c of this.cars) if (!c.real && Math.hypot(c.at.x - x, c.at.z - z) > r * 1.25 + 60) c.going = true; return goal;
  }
  private due(l: Lane) { return ((l.edge.len - l.t0 - l.t1) / 1000) * (DENSITY[l.edge.line.mat] ?? 1) * (l.edge[l.ahead ? 'f' : 'b'].length > 2 ? 0.8 : 1); }
}
