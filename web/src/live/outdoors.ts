import type { Vector3 } from 'three';
import type { Engine } from '../engine/engine.ts';
import { CITY } from '../../../shared/city.ts';
import { LOCALE, METRIC, height as tall } from '../../../shared/units.ts';
import type { Place } from '../ui/labels.ts';
import type { Court, Courts } from './courts.ts';
import { Docks, type DockTile } from './docks.ts';
import { dayKey, plainText } from '../ui/dom.ts';
import { both, MAP, type From, type Poi } from '../ui/place.ts';
import { addLayer, layer, type Layer } from './layers.ts';
import { climbOf, type Climb } from './climb.ts';
import { heights, long, namesAt, nearestTrail, pathsOf, rankOf, Trails, type Trail } from './trails.ts';
import { CREEKS, Creeks } from './creeks.ts';
import { FARMS, Farms, type Ripe } from './farms.ts';
import { type Photo, Photos } from './photos.ts';
import { STAY, Stays } from './stay.ts';
import { Lakes, WATER, type LakeWater } from './lakes.ts';
import { Part } from './late.ts';
import { lakeBy } from './shores.ts';
import { type BusNear, rides, STOPS, Stops } from './stops.ts';
import type { Spot } from './world.ts';

/**
 * What there is to do out of doors, for a city whose map has it: courts and fields, named trails, docks with their boats, and where
 * wine, beer, cider and spirits are made. /city/outdoors.json is written by tools/bake/outdoors.py; a city without it goes without.
 */
export interface Ground { n: string; x: number; y: number; k: Record<string, number>; l: number; /** how many are of artificial turf */ t?: number; /** its floodlights stand where they really are */ m?: number }
export interface Marina { n: string; x: number; y: number; /** boats its docks have room for, as mapped */ b: number }
export interface Maker { k: string; n: string; x: number; y: number; a?: string; u?: string }
export interface Visit { k: string; /** none where the map gives none */ n: string; x: number; y: number; /** the park or the lake it is at */ p?: string; a?: string; u?: string; /** pitches of a campground */ c?: number; /** its seasons, [first day, last day] */ o?: [string, string][]; /** how many of its pitches can be booked, have power, are for groups */ q?: number; e?: number; l?: number; /** what its park has */ f?: string[]; /** where to book */ r?: string; /** what is known of its days or its closing */ t?: string; /** what of the model that stands there is a reading */ d?: string; /** the list it is from, where that is not the map: a key of `lists` */ s?: string; /** the list its pitches and its note are from */ b?: string; /** its place is only that of its address */ g?: number }
/** how far off courts are fetched and made, in metres: a city that opens nearer than this has them in every first visit */ export const COURTS_FROM = 8900;
export interface OutdoorsFile { v: string; courts: Court[]; /** floodlights whose place is known: [x, n] */ masts?: [number, number][]; grounds: Ground[]; trails: Trail[]; marinas: Marina[]; /** names the base map may still have for places that closed or are called otherwise now: [name, x, n] */ former?: [string, number, number][]; tiles: Record<string, DockTile>; makers: Maker[]; visits?: Visit[]; /** lists that places here are from: their name, where they are published, and the day they were read */ lists?: Record<string, [name: string, url: string, read: string]>; /** where fires are allowed now: linked to from a campground, never told */ fires?: string }
export interface Hood { n: string; a: number; r: [number, number][] }

/** a sport's name, and what its ground is called: one, and more than one */
const SPORT: Record<string, [string, string, string]> = { tennis: ['Tennis', 'court', 'courts'], pickleball: ['Pickleball', 'court', 'courts'], basketball: ['Basketball', 'court', 'courts'], volleyball: ['Beach volleyball', 'court', 'courts'], soccer: ['Soccer', 'field', 'fields'], gridiron: ['Football', 'field', 'fields'], baseball: ['Baseball', 'diamond', 'diamonds'], softball: ['Softball', 'diamond', 'diamonds'], track: ['Running', 'track', 'tracks'] };
export const sportWords = (k: string, n: number) => `${SPORT[k]?.[0] ?? k} ${SPORT[k]?.[n === 1 ? 1 : 2] ?? ''}`.trim();
const MAKER: Record<string, [layer: string, name: string]> = { winery: ['wineries', 'Winery'], meadery: ['wineries', 'Meadery'], brewery: ['breweries', 'Brewery'], cidery: ['cideries', 'Cidery'], distillery: ['distilleries', 'Distillery'] };
/** a place to go: its layer, what it is, what stands for a name it has not got, how far off its own name is written (km), and what is not known of it */
const VISIT: Record<string, [layer: string, kind: string, plain: string, hi: number, ask: string]> = {
  market: ['markets', 'Farmers market', 'Farmers market', 2.2, 'The days it is held are not known here'], campground: ['camps', 'Campground', 'Campsites', 2.6, 'Its season, and whether it has room or takes visitors, are not known here'],
  arena: ['arenas', 'Arena', 'Arena', 1.8, 'When the ice is in, and open to all, is not known here'], curling: ['arenas', 'Curling club', 'Curling rink', 1.4, 'When it is open is not known here'], skatepark: ['skateparks', 'Skatepark', 'Skatepark', 1.4, 'Hours are not known here'], bmx: ['skateparks', 'Bike track', 'Bike track', 1.4, 'Whether it is open to all is not known here'],
  discgolf: ['discgolf', 'Disc golf course', 'Disc golf course', 1.8, 'The place is that of its listing, and the holes are not on the map'], dogpark: ['dogparks', 'Dog park', 'Dog park', 1.4, 'Its rules and hours are not known here'],
  library: ['libraries', 'Library', 'Library', 2.2, 'Its hours are not known here'], hall: ['halls', 'Community hall', 'Community hall', 1.8, 'When it is open, and whether it can be hired, are not known here'],
  school: ['schools', 'Public school', 'School', 1.1, 'Which years it teaches, and who may use its grounds, are not known here'], independent: ['schools', 'Independent school', 'School', 1.1, 'Which years it teaches, and whom it takes, are not known here'],
};
/** a length on the ground: "850 m", "12.4 km"; "2,800 ft", "7.7 mi" */
export const far = (m: number) => { const u = METRIC ? m / 1000 : m / 1609.344; return u < (METRIC ? 1 : 0.2) ? tall(m) : `${u.toLocaleString(LOCALE, { maximumFractionDigits: u < 20 ? 1 : 0 })} ${METRIC ? 'km' : 'mi'}`; };
/** A court behind somebody's house is drawn, but it is no place to send people: only those in a park or a school, or of several together, are named. */
export const isPublic = (g: Ground) => !!g.n || Object.values(g.k).reduce((a, b) => a + b, 0) > 1 || Object.keys(g.k).some((k) => k !== 'tennis' && k !== 'basketball');
/** the smallest neighbourhood a point lies in */
export function hoodAt(hoods: Hood[], x: number, n: number): string | undefined {
  let best: Hood | undefined; for (const q of hoods) { if (best && best.a <= q.a) continue; let on = false; for (let i = 0, j = q.r.length - 1; i < q.r.length; j = i++) { const [ax, an] = q.r[i], [bx, bn] = q.r[j]; if (an > n !== bn > n && x < ((bx - ax) * (n - an)) / (bn - an) + ax) on = !on; } if (on) best = q; } return best?.n;
}
/** a surface in words, by the share of it that is paved */
export const paved = (h: number) => (h > 0.9 ? 'Paved' : h > 0.55 ? 'Mostly paved' : h > 0.1 ? 'Partly paved' : 'Not paved');

/** a name without what is only its form of business, or how it is spelt */
export const bareName = (n: string) => plainText(n).replace(/&/g, 'and').replace(/\b(ltd|inc|co|company|limited|corp)\b\.?/g, '').replace(/\s+/g, ' ').trim();

export class Outdoors {
  /** marks that come when something needs them, by the first word of their ids; `found` is told when there are more */ private later = { stop: { layer: STOPS, of: new Stops() }, creek: { layer: CREEKS, of: new Creeks() }, stay: { layer: STAY, of: new Stays() }, farm: { layer: FARMS, of: new Farms() } }; found: () => void = () => {};
  /** Fetches the marks that come late, once: all, or those of one sort. A city without their layer has none. */
  want(sort?: string, /** for a link, which is opened once: see late.ts */ now = false): Promise<boolean> { const l = Object.entries(this.later).filter(([k, l]) => (!sort || k === sort) && layer(l.layer)); return Promise.all(l.map(([, { layer: id, of }]) => of.load(() => { layer(id).n = of.count; this.found(); }, now))).then(() => l.every(([, q]) => !!q.of.file)); }
  /** The buses near a place, for its card: the first card that asks fetches the stops, and until they are there, or in a city without them, there is nothing to say. */
  bus(p: Poi): BusNear | null { if (!layer(STOPS) || !rides(p)) return null; void this.want('stop'); return this.later.stop.of.near(p.x, p.z); }
  /** What the samples of a lake's water say, for its card: the first card that asks fetches them. Null until they are there, and for any other place. */
  samples(p: Poi): LakeWater | null { if (p.k !== WATER || !this.lakes.names.includes(p.n)) return null; void this.lakes.load(() => this.found()); return this.lakes.water(p.n); }
  private lakes = new Lakes(CITY.sampled);
  /** The photograph of a place, for its card: the first card that asks fetches the list of them. Null until it is there, and for a place without one. */
  photo(p: Poi): Photo | null { if (!CITY.photos || p.sort) return null; void this.photos.load(() => this.found()); return this.photos.of(p); }
  private photos = new Photos();
  /** When fruit is usually ripe, for the card of a farm or a market: the first card that asks fetches the list. */
  ripe(p: Poi): Ripe | null { if (!layer(FARMS) || !(p.sort === 'farm' || !p.sort && /market|orchard/i.test(p.n))) return null; void this.want('farm'); return this.later.farm.of.ripe(p); }
  /** whether some of them are still on their way */ busy(): boolean { return Object.values(this.later).some((l) => l.of.busy); }
  /** what has come of them, for the search and for links */
  lates(): Poi[] { return Object.values(this.later).flatMap((l) => l.of.poi()); }
  file: OutdoorsFile | null = null; trails: Trails | null = null; private courts: Courts | null = null; /** how courts are drawn, wanted only once they can be seen */ private drawn = new Part(() => import('./courts.ts')); private docks: Docks | null = null; private source: From = MAP;
  constructor(private en: Engine, /** the water of the big lake now, in words with its age and who says so, where a gauge gives it */ private lake: () => string | undefined = () => undefined) {}
  async load(): Promise<OutdoorsFile | null> {
    try { const r = await fetch('/city/outdoors.json', { priority: 'low', cache: 'no-cache' }); if (!r.ok) return null; this.file = (await r.json()) as OutdoorsFile; } catch { return null; }
    const f = this.file, h = (x: number, z: number) => this.en.city.height(x, z), count = (l: string) => f.makers.filter((m) => MAKER[m.k]?.[0] === l).length; this.source = MAP.map(([n, u]) => [n === 'Overture Maps' ? `${n} (${f.v.slice(0, 7)})` : n, u]);
    const add = (id: string, name: string, group: Layer['group'], icon: string, color: string, far: number, n: number | undefined, note?: string, on = true) => { if (n !== 0) addLayer({ id, name, group, on, icon, color, far, note, drawn: true, n }); };
    add('docks', 'Docks & marinas', 'Harbor & sky', 'anchor', '#3f7f96', 11, f.marinas.length || Object.keys(f.tiles).length, 'boats simulated');
    add('wineries', 'Wineries', 'City life', 'wine', '#8a2f4d', 12, count('wineries')); add('breweries', 'Breweries', 'City life', 'beer', '#b9771e', 9, count('breweries')); add('cideries', 'Cideries', 'City life', 'apple', '#b8452f', 12, count('cideries')); add('distilleries', 'Distilleries', 'City life', 'still', '#5f6f8f', 9, count('distilleries'));
    add('courts', 'Courts & playing fields', 'City life', 'court', '#4f8a4a', 2.4, f.courts.length); add('trails', 'Walking & cycling trails', 'Nature', 'walk', '#9a4a24', 99, f.trails.length);
    const visits = (l: string) => (f.visits ?? []).filter((v) => VISIT[v.k]?.[0] === l).length;
    add('markets', 'Farmers markets', 'City life', 'basket', '#5a8f3c', 9, visits('markets')); add('arenas', 'Arenas & curling', 'City life', 'skate', '#4a78a8', 9, visits('arenas')); add('skateparks', 'Skateparks & bike tracks', 'City life', 'board', '#7a6a9c', 5, visits('skateparks'));
    add('camps', 'Campgrounds', 'Nature', 'tent', '#3f7a5a', 12, visits('camps')); add('discgolf', 'Disc golf', 'Nature', 'disc', '#a8763a', 7, visits('discgolf')); add('dogparks', 'Dog parks', 'Nature', 'paw', '#8f6b4a', 4, visits('dogparks'));
    add('libraries', 'Libraries', 'City life', 'book', '#5b6fa8', 9, visits('libraries')); add('halls', 'Community halls', 'City life', 'venue', '#8a5f7a', 8, visits('halls')); add('schools', 'Schools', 'City life', 'flag', '#4f7f8a', 2.6, visits('schools'));
    const has = (l: string) => CITY.layers?.groups?.some((g) => g.ids.includes(l)); if (has(STOPS)) add(STOPS, 'Bus stops', 'Moving', 'bus', '#b8862a', 9, undefined, 'scheduled; larger where a bus comes more often', false);
    if (has(CREEKS)) add(CREEKS, 'Creeks, and where they go', 'Nature', 'drop', '#2f7fa0', 60, undefined, 'larger where more land drains into it', false);
    if (has(FARMS)) add(FARMS, 'Farm stands', 'City life', 'fruit', '#a8552f', 9, undefined, 'farms licensed to sell to the public', false);
    if (has(STAY)) add(STAY, 'Places to stay', 'City life', 'bed', '#5d5aa0', 9, undefined, 'hotels, motels, resorts and hostels, by one rule', false);
    const s = this.en.scene; this.docks = new Docks(this.en, f.tiles); s.add(this.docks.group);
    this.en.city.whenExact(() => { this.trails = new Trails(f.trails, (x, z) => this.en.city.road(x, z)); s.add(this.trails.group); }); return f;
  }
  /** what stands on the map as a mark that can be pressed */
  spots(): Spot[] {
    const f = this.file; if (!f) return [];
    return [...Object.values(this.later).flatMap((l) => l.of.spots()), ...f.makers.map((m, i) => ({ id: `maker:${i}`, n: m.n, x: m.x, z: -m.y, layer: MAKER[m.k][0] })), ...f.marinas.map((m, i) => ({ id: `marina:${i}`, n: m.n, x: m.x, z: -m.y, layer: 'docks' })), ...(f.visits ?? []).map((v, i) => ({ id: `visit:${i}`, n: this.called(v), x: v.x, z: -v.y, layer: VISIT[v.k][0] })), ...f.grounds.flatMap((g, i) => (isPublic(g) ? [{ id: `ground:${i}`, n: this.title(g), x: g.x, z: -g.y, layer: 'courts', size: 7.5 }] : []))];
  }
  names(): Place[] {
    const f = this.file; if (!f) return []; const on = (id: string) => () => !!layer(id)?.on, L: Place[] = [], en = this.en, under = (p: Place): Place => Object.defineProperty(p, 'pad', { enumerable: true, get: () => -16 * en.mpp });   // a name goes a few pixels below its mark, however far off
    f.makers.forEach((m, i) => this.own.has(`maker:${i}`) || L.push(under({ n: m.n, x: m.x, z: -m.y, rank: 41, cls: 'mark', lo: 0, hi: 1.7, when: on(MAKER[m.k][0]) })));
    f.marinas.forEach((m, i) => this.own.has(`marina:${i}`) || L.push(under({ n: m.n, x: m.x, z: -m.y, rank: 33 - Math.min(4, m.b / 200), cls: 'mark', lo: 0, hi: m.b > 100 ? 5 : 2.5, when: on('docks') })));
    f.visits?.forEach((v, i) => { if (v.n && !this.own.has(`visit:${i}`)) L.push(under({ n: v.n, x: v.x, z: -v.y, rank: 42, cls: 'mark', lo: 0, hi: VISIT[v.k][3], when: on(VISIT[v.k][0]) })); });
    f.trails.forEach((t) => { const r = rankOf(t.m); for (const [x, n] of namesAt(t)) L.push({ n: t.n, x, z: -n, rank: 47 - 12 * r, cls: 'trail', lo: 0, hi: 1.4 + 26 * r * r, when: on('trails') }); });
    return L;
  }
  /** the landmarks of the city's own list that are one of the places here: one card tells what both know, whichever way it is opened. The same name, or the same spot under a longer one ("Bay Marina", "Town Bay Marina") */
  private own = new Map<string, Poi>();
  join(marks: Poi[]) {
    const f = this.file; if (!f) return; const l = [...f.makers.map((_, i) => this.maker(i)), ...f.marinas.map((_, i) => this.marina(i)), ...(f.visits ?? []).map((_, i) => this.visit(i)), ...f.trails.map((_, i) => this.trail(i))];
    for (const m of marks) { const off = (x: number, n: number) => Math.hypot(x - m.x, n + m.z), q = l.find((p) => (p.id!.startsWith('trail:') ? p.n === m.n && pathsOf(f.trails[+p.id!.slice(6)]).flat().some(([x, n]) => off(x, n) < 400) : off(p.x, -p.z) < (p.n === m.n ? 400 : p.n.endsWith(` ${m.n}`) || m.n.endsWith(` ${p.n}`) ? 60 : 0))), was = m.card; if (!q || !was) continue; m.id = q.id; m.layers = [...(m.layers ?? []), ...q.layers!]; m.card = () => both(was(), q.card!()); this.own.set(q.id!, m); }
  }
  /** what the search finds: a trail under its length, courts under each of their sports; either opens the one card of the place */
  poi(): Poi[] {
    const f = this.file; if (!f) return []; const near = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y);
    const alone = (p: Poi) => !this.own.has((p.of ?? p).id!);
    return [...f.makers.map((_, i) => this.maker(i)), ...f.marinas.map((_, i) => this.marina(i)), ...f.trails.map((t, i): Poi => { const [x, n] = namesAt(t)[0]; return { n: t.n, k: `Trail, ${far(t.m)}`, x, z: -n, w: 0.5 * rankOf(t.m), of: this.trail(i) }; }),
      ...(f.visits ?? []).map((v, i) => ({ v, i })).sort((a, b) => near(a.v, b.v)).map(({ i }) => this.visit(i)),
      ...f.grounds.map((g, i) => ({ g, i })).sort((a, b) => near(a.g, b.g)).flatMap(({ g, i }): Poi[] => (isPublic(g) ? Object.entries(g.k).map(([k, n]) => ({ n: `${sportWords(k, n)}, ${this.where(g)}`, k: n > 1 ? `${n} ${SPORT[k][2]}` : 'Courts and fields', x: g.x, z: -g.y, w: 0, of: this.ground(i) })) : []))].filter(alone);
  }
  /** Whether a place of the base map is one that this file tells more of, or knows to have closed or changed its name. A trail does not stand in for a park of the same name. */
  replaces(p: { n: string; x: number; z: number }): boolean {
    const f = this.file; if (!f) return false; const n = bareName(p.n), at = (m: string, x: number, y: number) => Math.hypot(p.x - x, p.z + y) < 400 && bareName(m) === n;
    return f.makers.some((m) => at(m.n, m.x, m.y)) || f.marinas.some((m) => at(m.n, m.x, m.y)) || !!f.visits?.some((v) => v.n && at(v.n, v.x, v.y)) || !!f.former?.some(([m, x, y]) => at(m, x, y));
  }
  private where(g: { n?: string; x: number; y: number }) { return g.n || hoodAt(this.en.city.meta.hoods, g.x, g.y) || CITY.name; }
  private title(g: Ground) { const k = Object.keys(g.k); return g.n || (k.length === 1 ? sportWords(k[0], g.k[k[0]]) : 'Courts and playing fields'); }
  /** No figure is told while the heights are still the coarse ones. A height above a lake is one above the lake that is near, by its name; far from any, and where the lake's own level is not the map's, only that above the sea is told */
  private stands(x: number, n: number): [string, string | null] { if (!this.en.city.exact) return ['Elevation', null]; const y = this.en.city.height(x, -n), l = lakeBy(x, n); return ['Elevation', l?.level !== undefined && y - l.level > 3 ? `${tall(y)} above the sea, ${tall(y - l.level)} above ${l.name}` : `${tall(y)} above the sea`]; }
  maker(i: number): Poi {
    const m = this.file!.makers[i]; return { id: `maker:${i}`, n: m.n, k: MAKER[m.k][1], x: m.x, z: -m.y, w: 1, layers: [MAKER[m.k][0]], card: () => ({ dist: 900, site: m.u, open: 'Opening hours, and whether it takes visitors, are not known here: ask before you go.', rows: [['Address', m.a], this.stands(m.x, m.y)], from: this.source.slice(1) }) };
  }
  private called(v: Visit) { const at = v.p || hoodAt(this.en.city.meta.hoods, v.x, v.y); return v.n || (at ? `${VISIT[v.k][2]}, ${at}` : VISIT[v.k][2]); }
  /** a list, with the day it was read: the map is asked for again at every bake, a list only now and then */
  private list(k: string): From { const l = this.file!.lists?.[k]; return l ? [[`${l[0]} (read ${l[2]})`, l[1]]] : []; }
  /** a campground's season as its list has it, on the day it is asked: on now, the next one, or the last that is known */
  private season(o: [string, string][], today = dayKey(Date.now())): string {
    const on = o.find(([, b]) => b >= today), say = (d: string, year = true) => new Date(`${d}T12:00:00Z`).toLocaleDateString(LOCALE, { timeZone: 'UTC', month: 'long', day: 'numeric', ...(year ? { year: 'numeric' } : {}) });
    return !on ? `Its last listed season ended on ${say(o[o.length - 1][1])}` : on[0] <= today ? `In season until ${say(on[1])}, as listed` : `Not in season. The next is listed as ${say(on[0], false)} to ${say(on[1])}`;
  }
  visit(i: number): Poi {
    const v = this.file!.visits![i], [on, kind, , , ask] = VISIT[v.k], fires = v.k === 'campground' && this.file!.fires;
    return { id: `visit:${i}`, n: this.called(v), k: kind, x: v.x, z: -v.y, w: v.n ? 1 : 0.5, layers: [on], card: () => ({ dist: v.k === 'campground' ? 1100 : 700, site: v.u, open: `${v.t ? `${v.t}. This may have changed since` : v.o?.length ? this.season(v.o) : ask}: ask before you go.`, rows: [['Address', v.a], ['Room for', v.c && `${v.c.toLocaleString(LOCALE)} ${v.c === 1 ? 'party' : 'parties'}, as ${v.s || v.b ? 'listed' : 'mapped'}`], ['Can be booked', v.q && (v.q === v.c ? 'All of its sites' : `${v.q} of its ${v.c} sites`)], ['With power', v.e && `${v.e} sites`], ['For groups', v.l && `${v.l} more sites`], ['In the park', v.f?.join(', ')], this.stands(v.x, v.y)], ...(v.d ? { shape: 'representative' as const, drawn: v.d } : v.g ? { drawn: 'The mark stands at its address, which can be some way from its door.' } : {}), ...(fires || v.r ? { acts: ([['Book a site', v.r], ['Fire bans now', fires]] as const).filter(([, u]) => u).map(([n, u]): [string, () => void] => [n, () => { window.open(u as string, '_blank', 'noopener'); }]) } : {}), from: v.s === undefined ? [...this.source, ...this.list(v.b ?? '')] : this.list(v.s) }) };
  }
  marina(i: number): Poi {
    const m = this.file!.marinas[i]; return { id: `marina:${i}`, n: m.n, k: 'Marina', x: m.x, z: -m.y, w: 1, layers: ['docks'], card: () => ({ dist: 900, rows: [['Room for', m.b > 9 ? `about ${(m.b > 100 ? Math.round(m.b / 10) * 10 : m.b).toLocaleString(LOCALE)} boats, reckoned from the docks on the map` : null], ['The lake now', lakeBy(m.x, m.y)?.main === false ? null : this.lake()]], drawn: 'The docks are as mapped. The boats are simulated: nobody publishes which are in.', from: this.source }) };
  }
  ground(i: number): Poi {
    const g = this.file!.grounds[i]; return { id: `ground:${i}`, n: this.title(g), k: `Courts and fields${g.n ? '' : ` · ${this.where(g)}`}`, x: g.x, z: -g.y, w: 0, layers: ['courts'], card: () => ({ dist: 420, rows: [...Object.entries(g.k).map(([k, n]): [string, string] => [SPORT[k][0], `${n} ${SPORT[k][n === 1 ? 1 : 2]}`]), ['Lights', g.l ? 'Some are lit in the evening' : null], ['Surface', g.t ? `${g.t} of artificial turf` : null]], drawn: `The nets, goals, fences and colours are drawn as such courts usually are${g.m ? ", the floodlights where the city's list of lamps has them" : ''}.`, from: this.source }) };
  }
  trail(i: number): Poi {
    const t = this.file!.trails[i], at = namesAt(t), [x, n] = at[at.length >> 1]; let ends: [number, number] | undefined, climb: Climb | null = null;   // the ground is read along the whole of it once, not each time an open card is drawn again
    return { id: `trail:${i}`, n: t.n, k: t.k === 'cycle' ? 'Cycling and walking path' : 'Trail', x, z: -n, w: 0.5 * rankOf(t.m), layers: ['trails'], card: () => { const ground = (a: number, b: number) => this.en.city.height(a, b); if (this.en.city.exact && !ends) { ends = heights(t, ground); climb = climbOf(t, ground); } return { climb, dist: Math.min(9000, Math.max(1500, t.m * 0.5)), open: 'Closures and conditions are not known here.', rows: [['Length, as its owner lists it', t.l && far(t.l)], ['Length on this map', t.s ? null : far(t.m)], ['In', t.w && t.w !== t.n ? t.w : null], ['Rated', t.d && `${t.d}, by its owner`], ['Marks', t.c], ['Not open', t.x && `${far(pathsOf(t, t.x).reduce((s, p) => s + long(p), 0))} of it, dashed here`], ['Surface', t.h === undefined ? null : paved(t.h)], ['Lowest point', ends ? `${tall(ends[0])} above the sea` : null], ['Highest point', ends ? `${tall(ends[1])} above the sea` : null]], drawn: t.s ? undefined : 'All the ways mapped under this name are counted.', from: [...(t.s ? [] : this.source), ...(t.o ? this.list(t.o) : [])] }; } };
  }
  /** the place of a mark, with its card */
  card(id: string): Poi | null { const [k, i] = id.split(':'), n = +i; if (k === 'stop' || k === 'creek' || k === 'stay' || k === 'farm') return this.later[k].of.card(n); return this.own.get(id) ?? (!this.file ? null : k === 'maker' ? this.maker(n) : k === 'marina' ? this.marina(n) : k === 'visit' ? this.visit(n) : k === 'ground' ? this.ground(n) : k === 'trail' ? this.trail(n) : null); }
  /** the trail under the pointer, there; near: how many metres off still counts */
  trailAt(x: number, z: number, near: number): Poi | null { if (!this.trails || !layer('trails')?.on) return null; const i = nearestTrail(this.trails.list, x, z, near); return i < 0 ? null : { ...this.card(`trail:${i}`)!, x, z }; }
  /** The courts are made when somebody first comes near enough to see them (from 9 km off nothing of them shows, and that is where the map opens), on the exact heights. */
  private court(cam: Vector3, dist: number) {
    const on = !!layer('courts')?.on, f = this.file!; if (this.courts) { this.courts.update(on, cam, dist); return; } if (!on || dist > COURTS_FROM || !this.en.city.exact || !f.courts.length) return;
    if (this.drawn.got) { this.courts = new this.drawn.got.Courts(f.courts, (x, z) => this.en.city.height(x, z), f.masts); this.en.scene.add(this.courts.group); this.courts.update(on, cam, dist); } else void this.drawn.want();
  }
  /** picked: the mark whose card is open */
  update(dt: number, picked: string | null) {
    if (!this.file) return; for (const [k, { layer: id }] of Object.entries(this.later)) if (layer(id)?.on) void this.want(k);
    const cam = this.en.rig.cam.position, d = this.en.rig.pose.dist; if (this.trails) { this.trails.selected = picked?.startsWith('trail:') ? +picked.slice(6) : -1; this.trails.update(!!layer('trails')?.on, dt); } this.court(cam, d); this.docks!.update(!!layer('docks')?.on, cam, dt);
  }
}
