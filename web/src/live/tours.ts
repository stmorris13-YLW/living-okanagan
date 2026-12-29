import * as THREE from 'three';
import { toX, toZ } from '../../../shared/geo.ts';
import { layer, type Layer } from './layers.ts';

/**
 * Guided tours a city may bake beside its tiles: /city/tours/tours.json. A tour is a list of stops, each with a place,
 * its text, and perhaps a recording and a picture, which stay with their maker and reach the page through the server
 * (/city/tours/audio/<tour>/<stop>.mp3 and /city/tours/img/<tour>/<stop>.jpg). While a tour runs, its route is drawn
 * from stop to stop over the city, or along the real way where the tour names a `path`: /city/tours/<path>.json.
 */
export interface TourStop { /** name */ n: string; x: number; z: number; /** or its place as latitude and longitude, for one written by hand */ at?: [number, number]; /** what to know */ t: string; /** the way to the next stop */ d?: string | null; /** has narration */ a?: string | null; /** more to read */ u?: string | null; /** picture: address, description, credit */ i?: [string, string, string] | null; /** how to look at it, when not from close above */ v?: { dist: number; az?: number; tilt: number }; /** the same on a phone, where the card hides half of the map */ phone?: { dist: number; az?: number; tilt: number }; /** a live thing to show with the text: the id of a camera, a gauge or a station */ e?: string; /** the year of wildfire to lay over the land (burned.ts) */ y?: number; /** layers to switch on for this stop, by id */ l?: string[]; /** layers to put away for it, such as clouds that would hide what is shown */ off?: string[] }
export interface Tour { id: string; title: string; about: string; minutes?: number[] | null; credit: string; /** false where the stops are not on one way: no line is drawn between them */ route?: boolean; /** the file of the way the stops are on, drawn in place of straight lines */ path?: string; stops: TourStop[] }
/** A way to follow: lines as x, z, x, z… in metres. What cannot be travelled is in `gap`, and is drawn dashed. */
export interface TourPath { open: number[][]; gap?: number[][] }
/** A line cut every `step` metres, to be laid on the ground: from x, z to x, z for each piece. Dashed, every second piece is left out. */
export function pieces(l: number[], step: number, dashed = false): [number, number, number, number][] {
  const out: [number, number, number, number][] = []; let n = 0;
  for (let i = 0; i + 3 < l.length; i += 2) { const [ax, az, bx, bz] = l.slice(i, i + 4), k = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step)); for (let j = 0; j < k; j++, n++) if (!dashed || n % 2 === 0) out.push([ax + ((bx - ax) * j) / k, az + ((bz - az) * j) / k, ax + ((bx - ax) * (j + 1)) / k, az + ((bz - az) * (j + 1)) / k]); }
  return out;
}

export class Tours {
  tours: Tour[] = []; current: Tour | null = null; at = 0; private line: THREE.Object3D | null = null; private paths = new Map<string, TourPath>(); private hid: Layer | null = null;
  constructor(private scene: THREE.Scene, private height: (x: number, z: number) => number) {}

  async load() { try { const r = await fetch('/city/tours/tours.json', { priority: 'low' }); if (r.ok) { this.tours = ((await r.json()) as { tours: Tour[] }).tours; for (const t of this.tours) for (const s of t.stops) if (s.at) { s.x = toX(s.at[1]); s.z = toZ(s.at[0]); } } } catch { /* a city without them */ } return this.tours.length > 0; }
  audio(t: Tour, i: number) { return t.stops[i]?.a ? `/city/tours/audio/${t.id}/${i}.mp3` : null; }
  image(t: Tour, i: number) { return t.stops[i]?.i ? `/city/tours/img/${t.id}/${i}.jpg` : null; }

  /** Begin a tour, or end the one running with null. */
  start(id: string | null) {
    this.current = this.tours.find((t) => t.id === id) ?? null; this.at = 0; this.draw(); const t = this.current, f = t?.path, trails = layer('trails');
    // the map's own line of a trail runs whole where the tour's shows a gap, so the trails are put away while it is followed
    if (f) { if (trails?.on) { trails.on = false; this.hid = trails; } } else if (this.hid) { this.hid.on = true; this.hid = null; }
    if (t && f && !this.paths.has(f)) void fetch(`/city/tours/${f}.json`).then(async (r) => { if (r.ok) { this.paths.set(f, (await r.json()) as TourPath); if (this.current === t) this.draw(); } }).catch(() => { /* the stops are drawn without it */ });
  }
  draw() {
    if (this.line) { this.scene.remove(this.line); this.line.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose?.(); }); this.line = null; }
    const t = this.current; if (!t) return;
    // the route, along its path or stop to stop as the crow flies, cut every 30 m to follow the ground, and a dot at each stop
    const P: number[] = [], Q: number[] = [], s = t.stops;
    const way = t.path ? this.paths.get(t.path) : t.route === false ? null : { open: [s.flatMap((q) => [q.x, q.z])], gap: [] };
    for (const [l, dashed] of [...(way?.open ?? []).map((l) => [l, false] as const), ...(way?.gap ?? []).map((l) => [l, true] as const)]) for (const [ax, az, bx, bz] of pieces(l, 30, dashed)) P.push(ax, this.height(ax, az) + 3, az, bx, this.height(bx, bz) + 3, bz);
    for (const q of s) Q.push(q.x, this.height(q.x, q.z) + 4, q.z);
    const g = new THREE.Group(), col = new THREE.Color('#f0c36a');
    const l = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.95, depthTest: false })); l.renderOrder = 46; l.frustumCulled = false;
    const d = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)), new THREE.PointsMaterial({ color: col, size: 9, sizeAttenuation: false, transparent: true, opacity: 1, depthTest: false })); d.renderOrder = 47; d.frustumCulled = false;
    g.add(l, d); this.line = g; this.scene.add(g);
  }
}
