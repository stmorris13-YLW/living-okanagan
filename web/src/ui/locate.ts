import * as THREE from 'three';
import { inBounds } from '../../../shared/model.ts';
import { toX, toZ } from '../../../shared/geo.ts';
import { LOCALE, METRIC } from '../../../shared/units.ts';
import type { Pose } from '../engine/camera.ts';
import type { Engine } from '../engine/engine.ts';
import { away } from './conditions.ts';
import { fTime, h, small, svg } from './dom.ts';
import type { Thing } from './search.ts';

/**
 * Where am I: the visitor's own position, once they press for it. It is held in this file and nowhere else. It is never stored,
 * and never goes into a request, the page's address or a link that is shared: what is near is worked out here, and `Kept` says
 * which views would tell where the visitor is, so that main.ts and share.ts leave those out.
 */
export interface Fix { x: number; z: number; /** right to within this many metres */ acc: number; /** when, by the clock of the device */ at: number }

// ------------------------------------------------------------ apart from the page, so that it can be tested without one
/** a position older than STALE is asked for anew, and one older than OLD is no longer shown, in ms */
export const STALE = 45e3, OLD = 180e3;
/** beyond this many metres out, a list of what is near would say nothing */
export const ROUGH = 2000;
const POINTS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
/** What the device said, on the map; null when that is outside it. */
export function fixOf(c: { latitude: number; longitude: number; accuracy: number }, at: number): Fix | null {
  return inBounds(c.latitude, c.longitude) ? { x: toX(c.longitude), z: toZ(c.latitude), acc: Number.isFinite(c.accuracy) && c.accuracy > 0 ? c.accuracy : 1000, at } : null;
}
/** How exact, never better than it is: "25 m", "400 m", "3 km". */
export function exactly(m: number, metric = METRIC): string {
  const up = (v: number) => { const s = v <= 50 ? 5 : v <= 200 ? 10 : v <= 1000 ? 50 : v <= 2000 ? 100 : 500; return Math.max(5, Math.ceil(v / s - 1e-9) * s); };
  if (metric) return m <= 1000 ? `${up(m)} m` : `${(up(m) / 1000).toLocaleString(LOCALE)} km`; const ft = m / 0.3048; return ft <= 1000 ? `${up(ft)} ft` : `${(Math.ceil(m / 160.934) / 10).toLocaleString(LOCALE)} mi`;
}
/** How far off a thing is and which way, in a straight line. Nearer than the position is exact, no way is told. */
export function off(f: Fix, t: { x: number; z: number }): string {
  const dx = t.x - f.x, dn = f.z - t.z, d = Math.hypot(dx, dn); if (d < Math.max(50, f.acc)) return 'close by';
  return `${away(d)} ${POINTS[Math.round((((Math.atan2(dx, dn) * 180) / Math.PI + 360) % 360) / 45) % 8]}`;
}
export const nearestOf = <T extends { x: number; z: number }>(l: T[], at: { x: number; z: number }, most: number): T[] => { const d = (t: T) => Math.hypot(t.x - at.x, t.z - at.z); return [...l].sort((a, b) => d(a) - d(b)).slice(0, most); };
/** Why there is no position, by the number the browser gives. */
export const whyNot = (code?: number) => (code === 1 ? 'This page was not allowed to see where you are. The map is as it was. To change that, allow location for this site in the settings of your browser or phone.'
  : code === 3 ? 'Your device took too long to find where you are. The map is as it was. It is often quicker outdoors.' : code === 2 ? 'Your device could not find where you are. The map is as it was.' : 'This browser does not tell a page where you are.');
/** Where the visitor has been shown to be in this visit, for as long as the page is open: what no address and no link may tell. */
export class Kept {
  private spots: { x: number; z: number; r: number }[] = [];
  add(f: Fix) { const r = 1000 + Math.min(4000, f.acc); if (!this.spots.some((s) => s.r >= r && Math.hypot(s.x - f.x, s.z - f.z) < 100)) this.spots.push({ x: f.x, z: f.z, r }); }
  /** the middle of this view is so near one of them that it would tell it */
  tells(p: Pick<Pose, 'x' | 'z'>) { return this.spots.some((s) => Math.hypot(s.x - p.x, s.z - p.z) < s.r + 100); }
  /** a view that was saved where the visitor was: opened on another day, it is told no more than on the first */
  mark(p: Pick<Pose, 'x' | 'z'>) { this.add({ x: p.x, z: p.z, acc: 0, at: 0 }); }
  /** What an address may say of a view: the view, or else the one it had, or else the one the page begins with. */
  told(p: Pose, had: Pose | undefined, opening: Pose): Pose { return !this.tells(p) ? p : had && !this.tells(had) ? had : opening; }
}

// ------------------------------------------------------------ on the page
const ICON = 'M12 3v3M12 18v3M3 12h3M18 12h3M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 13.200a1.200 1.200 0 1 0 0-2.400 1.200 1.200 0 0 0 0 2.400', LOOK = { enableHighAccuracy: true, maximumAge: 10e3, timeout: 25e3 }, MOST = 8, SIDES = 60, RINGS = [0.34, 0.67, 1];
export interface Host {
  en: Engine;
  /** say something in a line that stays for `ms`, or until it is closed; what is given back takes it away */ tell: (text: string, ms: number) => () => void; /** say it in passing, clear of the button */ pass: (text: string) => void;
  /** is this drawer open; open it, or close it */ open: () => boolean; toggle: () => void;
  /** the places nearest to a point, nearest first */ near: (x: number, z: number, most: number) => Thing[];
  /** the area a point is in, in words, where that is told */ area: (x: number, z: number) => string | null;
  /** what the visitor is busy with: another word once they have begun something else */ doing: () => string;
  /** the visitor has chosen a place of the list */ go: (t: Thing) => void;
}
type State = 'off' | 'asking' | 'on';

export class Locate {
  button = h('button', { class: 'ib here', id: 'b-here', onclick: () => this.press() }, svg(ICON, 24));
  /** the dot, over the map and under the page */ dot = h('button', { class: 'me', hidden: true, title: 'You are here. What is near', 'aria-label': 'You are here. What is near', onclick: () => this.openList() }, h('i'));
  kept = new Kept(); private state: State = 'off'; private fix: Fix | null = null; private watch: number | null = null; private run = 0; private asked = 0; private began = ''; private shown = false; private flown: { at: number; acc: number; goal: Pose } | null = null;
  private ring = new THREE.Group(); private fill: THREE.Mesh; private edge: THREE.LineLoop; private v = new THREE.Vector3(); private said = ''; private into: HTMLElement | null = null; private listed: Fix | null = null; /** takes the last line that was said away */ private hush = () => {};
  constructor(private host: Host, private now: () => number = Date.now) {
    const m = { color: 0x3f8cff, transparent: true, depthTest: false, depthWrite: false }; this.fill = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ ...m, opacity: 0.16, side: THREE.DoubleSide })); this.edge = new THREE.LineLoop(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ ...m, opacity: 0.85 }));
    for (const o of [this.fill, this.edge]) { o.frustumCulled = false; o.renderOrder = 47; this.ring.add(o); } this.ring.visible = false; host.en.scene.add(this.ring);
    if (!host.en.city.exact) host.en.city.whenExact(() => this.draw()); document.addEventListener('visibilitychange', () => this.seen()); this.name();
  }

  // ------------------------------------------------------------ the button
  /** Off: ask. Elsewhere on the map: back to where one is. There already, or still asking: off. */
  private press() { if (this.state === 'off') this.begin(); else if (this.state === 'on' && this.fix && !this.there()) this.go(this.fix); else this.end(); this.name(); }
  private there() { const g = this.host.en.rig.goal, f = this.fix; return !!f && g.dist < this.far(f) * 2.5 && Math.hypot(g.x - f.x, g.z - f.z) < Math.max(40, g.dist * 0.08); }
  private name() {
    const s = this.state === 'off' ? 'Show where I am' : !this.fix ? 'Looking for where you are. Press to stop' : this.there() ? 'Stop showing where I am' : 'Go to where I am'; if (s === this.said) return;
    this.said = s; this.button.title = s; this.button.setAttribute('aria-label', s); this.button.dataset.state = this.state;
  }
  private begin() { this.hush(); this.state = 'asking'; this.flown = null; this.shown = false; this.began = this.host.doing(); if (!navigator.geolocation) { this.end(whyNot()); return; } this.host.pass('Looking for where you are…'); this.follow(); }
  /** Off again, as if it had never been asked; what must not be told is still not told. */
  end(why?: string) {
    this.unfollow(); this.state = 'off'; this.fix = this.listed = null; this.ring.visible = false; this.dot.hidden = true; if (this.host.open()) this.host.toggle(); this.name(); if (why) this.hush = this.host.tell(why, 0);
  }

  // ------------------------------------------------------------ what the device says
  private follow() {
    this.unfollow(); const run = this.run, mine = (fn: () => void) => { if (run === this.run && this.state !== 'off') fn(); }; this.asked = this.now();
    const got = (p: GeolocationPosition) => mine(() => this.take(p)), not = (e: GeolocationPositionError) => mine(() => { if (e.code === 1 || !this.fix) this.end(whyNot(e.code)); });   // one that is shown stays until it is old
    this.watch = navigator.geolocation.watchPosition(got, not, LOOK);
  }
  private unfollow() { this.run++; if (this.watch !== null) navigator.geolocation.clearWatch(this.watch); this.watch = null; }
  /** Nothing is asked for while the page is out of sight. */
  private seen() { if (this.state === 'off') return; if (document.hidden) { this.unfollow(); return; } if (this.fix && this.now() - this.fix.at > OLD) { this.fix = null; this.draw(); this.list(); } this.follow(); this.name(); }
  private take(p: GeolocationPosition) {
    // a device may hand over one it has kept; a clock that makes no sense is not asked
    const now = this.now(), age = now - p.timestamp, f = fixOf(p.coords, age > 0 && age < 864e5 ? p.timestamp : now); this.asked = now; if (f && now - f.at > OLD) return;
    if (!f) { this.end('You are outside this map, so it stays where it is.'); return; }
    const first = this.state === 'asking'; this.state = 'on'; this.fix = f; this.kept.add(f); this.draw();
    const g = this.host.en.rig.goal, w = this.flown, still = w && g.x === w.goal.x && g.z === w.goal.z && g.dist === w.goal.dist;
    // whoever has begun something else while the device was looking is not taken from it
    if (first) { if (this.host.doing() === this.began) this.go(f); else this.host.pass('Found. Press the button to go to where you are.'); }
    else if (w && still && f.at - w.at < 30e3 && f.acc < w.acc / 2) this.fly(f, true);   // a phone begins with a rough one: the map comes closer with it, unless it has been moved since
    this.list(); this.name();
  }
  private go(f: Fix) { this.fly(f); if (!this.shown && !this.host.open()) this.host.toggle(); this.shown = true; }
  /** how far off to look at it from: the whole ring is in the picture */
  private far(f: Fix) { const { rig } = this.host.en, across = Math.tan((rig.cam.fov * Math.PI) / 360) * Math.min(1, rig.cam.aspect); return Math.min(60000, Math.max(1500, (f.acc * (small() ? 2.4 : 1.5)) / across)); }
  private fly(f: Fix, quiet = false) {
    const { rig } = this.host.en; rig.flyTo({ x: f.x, z: f.z, dist: this.far(f), tilt: Math.max(38, rig.goal.tilt) }, undefined, quiet); if (!quiet || this.flown) this.flown = { at: quiet ? this.flown!.at : f.at, acc: f.acc, goal: { ...rig.goal } };
  }

  // ------------------------------------------------------------ on the map
  /** The ground it may be on: a ring as wide as the position is unsure, laid over the land. */
  private draw() {
    const f = this.fix; if (!f) { this.ring.visible = false; this.dot.hidden = true; return; }
    const P: number[] = [], I: number[] = [], up = (x: number, z: number) => P.push(x, this.high(x, z) + 2, z); up(f.x, f.z);
    for (const [k, r] of RINGS.entries()) for (let i = 0; i < SIDES; i++) {
      const a = (i / SIDES) * 2 * Math.PI, at = 1 + k * SIDES + i, next = 1 + k * SIDES + ((i + 1) % SIDES); up(f.x + Math.sin(a) * f.acc * r, f.z - Math.cos(a) * f.acc * r);
      if (!k) I.push(0, at, next); else I.push(at - SIDES, at, next, at - SIDES, next, next - SIDES);
    }
    for (const o of [this.fill, this.edge]) o.geometry.dispose(); this.fill.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)).setIndex(I);
    this.edge.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P.slice(-SIDES * 3), 3));
  }
  private high(x: number, z: number) { return Math.max(0, this.host.en.city.height(x, z)); }
  private at = [-1e3, -1e3];
  /** Was the dot pressed? The map asks: the dot itself lets every finger and wheel through to it. */
  hit(x: number, y: number, room: number) { return !this.dot.hidden && Math.hypot(x - this.at[0], y - this.at[1]) < room; }
  openList() { if (!this.host.open()) this.host.toggle(); }
  /** Every frame. */
  update() {
    if (this.state === 'off') return; const f = this.fix, { en } = this.host, t = this.now();
    if (!f) { if (this.state === 'on' && t - this.asked > LOOK.timeout + 5e3) this.end(whyNot(3)); return; }
    if (t - f.at > OLD) { this.end('Where you are has not been heard of for some minutes, so it is no longer shown.'); return; }
    if (t - Math.max(f.at, this.asked) > STALE && !document.hidden) this.follow();   // some devices say nothing while one stands still
    const bare = document.body.matches('.ambient,.bare'), c = en.r.domElement, cam = en.rig.cam, v = this.v.set(f.x, this.high(f.x, f.z), f.z).project(cam), out = bare || v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1;
    this.ring.visible = !bare && f.acc / en.mpp > 13; if (this.dot.hidden !== out) this.dot.hidden = out;
    if (!out) { this.at = [((v.x + 1) / 2) * c.clientWidth, ((1 - v.y) / 2) * c.clientHeight]; this.dot.style.transform = `translate(${this.at[0].toFixed(1)}px,${this.at[1].toFixed(1)}px)`; } this.name();
  }

  // ------------------------------------------------------------ the drawer
  render(drawer: HTMLElement) { this.into = h('div'); this.listed = null; drawer.replaceChildren(h('div', { class: 'dh' }, h('h2', {}, 'Where you are'), h('button', { onclick: () => this.end() }, 'Switch off')), this.into, h('p', { class: 'quiet' }, 'Distances are in a straight line. Your position stays in this page: it is not sent, not kept, and left out of a link you share.')); this.list(true); }
  private line = h('p');
  /** The line says when it was, every time. The list is written again only when the visitor has gone some way, or it is known better, or more places have come. */
  list(anew = false) {
    const f = this.fix, el = this.into, was = this.listed; if (!el?.isConnected) return; if (!f) { this.listed = null; this.line.textContent = 'Looking for where you are…'; el.replaceChildren(this.line); return; }
    const a = f.acc > ROUGH ? null : this.host.area(f.x, f.z), says = `${a ? `${a[0].toUpperCase()}${a.slice(1)}. ` : ''}Right to within about ${exactly(f.acc)}, at ${fTime(f.at)}.`; if (this.line.textContent !== says) this.line.textContent = says;
    if (!anew && was && Math.hypot(f.x - was.x, f.z - was.z) < 20 && Math.abs(f.acc - was.acc) < Math.max(5, was.acc * 0.2)) return; this.listed = f;
    const { host } = this, l = f.acc > ROUGH ? [] : host.near(f.x, f.z, MOST), had = el.contains(document.activeElement) ? [...el.querySelectorAll('button')].indexOf(document.activeElement as HTMLButtonElement) : -1;
    const more: Node[] = f.acc > ROUGH ? [h('p', { class: 'quiet' }, 'That is too rough to say what is near you. A phone outdoors knows it better.')] : !l.length ? [h('p', { class: 'quiet' }, 'The places of the map are still loading.')]
      : [h('div', { class: 'dh' }, h('h2', {}, 'Nearest places')), h('ul', { class: 'res' }, ...l.map((t) => h('li', {}, h('button', { onclick: () => host.go(t) }, h('span', {}, t.n), h('em', {}, `${off(f, t)} · ${t.k}`)))))];
    el.replaceChildren(this.line, ...more);
    if (had >= 0) (el.querySelectorAll('button')[had] as HTMLElement | undefined)?.focus({ preventScroll: true });
  }
}
