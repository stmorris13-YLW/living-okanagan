import type { Engine } from '../engine/engine.ts';
import { CITY } from '../../../shared/city.ts';
import { LOCALE, METRIC, height as tall } from '../../../shared/units.ts';
import type { Place } from '../ui/labels.ts';
import { Courts, type Court } from './courts.ts';
import { Docks, type DockTile } from './docks.ts';
import { plainText } from '../ui/dom.ts';
import { addLayer, layer, type Layer } from './layers.ts';
import { heights, namesAt, nearestTrail, rankOf, Trails, type Trail } from './trails.ts';
import type { Spot } from './world.ts';

/**
 * What there is to do out of doors, for a city whose map has it: courts and fields, named trails, docks with their boats, and where
 * wine, beer, cider and spirits are made. /city/outdoors.json is written by tools/bake/outdoors.py; a city without it goes without.
 */
export interface Ground { n: string; x: number; y: number; k: Record<string, number>; l: number; /** how many are of artificial turf */ t?: number; /** its floodlights stand where they really are */ m?: number }
export interface Marina { n: string; x: number; y: number; /** boats its docks have room for, as mapped */ b: number }
export interface Maker { k: string; n: string; x: number; y: number; a?: string; u?: string }
export interface Visit { k: string; /** none where the map gives none */ n: string; x: number; y: number; /** the park or the lake it is at */ p?: string; a?: string; u?: string; /** pitches of a campground */ c?: number; /** what is known of its days or its closing */ t?: string }
export interface OutdoorsFile { v: string; courts: Court[]; /** floodlights whose place is known: [x, n] */ masts?: [number, number][]; grounds: Ground[]; trails: Trail[]; marinas: Marina[]; /** names the base map may still have for places that closed or are called otherwise now: [name, x, n] */ former?: [string, number, number][]; tiles: Record<string, DockTile>; makers: Maker[]; visits?: Visit[] }
export interface Hood { n: string; a: number; r: [number, number][] }

/** a card as this layer has it, and an entry for the search that opens one */
export interface Card { t: 'place'; name: string; kind: string; x: number; z: number; /** its mark on the map */ id: string; rows: [string, string][]; /** where it was read, and what is not known */ prov: string; /** its own page */ site?: string; /** how far off to look at it from */ dist: number }
export interface Entry { n: string; k: string; x: number; z: number; w: number; card: () => Card }

/** a sport's name, and what its ground is called: one, and more than one */
const SPORT: Record<string, [string, string, string]> = { tennis: ['Tennis', 'court', 'courts'], pickleball: ['Pickleball', 'court', 'courts'], basketball: ['Basketball', 'court', 'courts'], volleyball: ['Beach volleyball', 'court', 'courts'], soccer: ['Soccer', 'field', 'fields'], gridiron: ['Football', 'field', 'fields'], baseball: ['Baseball', 'diamond', 'diamonds'], softball: ['Softball', 'diamond', 'diamonds'], track: ['Running', 'track', 'tracks'] };
export const sportWords = (k: string, n: number) => `${SPORT[k]?.[0] ?? k} ${SPORT[k]?.[n === 1 ? 1 : 2] ?? ''}`.trim();
const MAKER: Record<string, [layer: string, name: string]> = { winery: ['wineries', 'Winery'], meadery: ['wineries', 'Meadery'], brewery: ['breweries', 'Brewery'], cidery: ['cideries', 'Cidery'], distillery: ['distilleries', 'Distillery'] };
/** a place to go: its layer, what it is, what stands for a name it has not got, how far off its own name is written (km), and what is not known of it */
const VISIT: Record<string, [layer: string, kind: string, plain: string, hi: number, ask: string]> = {
  market: ['markets', 'Farmers market', 'Farmers market', 2.2, 'The days it is held are not known here'], campground: ['camps', 'Campground', 'Campsites', 2.6, 'Its season, and whether it has room or takes visitors, are not known here'],
  arena: ['arenas', 'Arena', 'Arena', 1.8, 'When the ice is in, and open to all, is not known here'], curling: ['arenas', 'Curling club', 'Curling rink', 1.4, 'When it is open is not known here'], skatepark: ['skateparks', 'Skatepark', 'Skatepark', 1.4, 'Hours are not known here'], bmx: ['skateparks', 'Bike track', 'Bike track', 1.4, 'Whether it is open to all is not known here'],
  discgolf: ['discgolf', 'Disc golf course', 'Disc golf course', 1.8, 'The place is that of its listing, and the holes are not on the map'], dogpark: ['dogparks', 'Dog park', 'Dog park', 1.4, 'Its rules and hours are not known here'],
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
  file: OutdoorsFile | null = null; trails: Trails | null = null; private courts: Courts | null = null; private docks: Docks | null = null; private source = '';
  constructor(private en: Engine, /** the water of the big lake now, metres above the sea, where a gauge gives it */ private lake: () => number | undefined = () => undefined) {}
  async load(): Promise<OutdoorsFile | null> {
    try { const r = await fetch('/city/outdoors.json', { priority: 'low', cache: 'no-cache' }); if (!r.ok) return null; this.file = (await r.json()) as OutdoorsFile; } catch { return null; }
    const f = this.file, h = (x: number, z: number) => this.en.city.height(x, z), count = (l: string) => f.makers.filter((m) => MAKER[m.k]?.[0] === l).length; this.source = `OpenStreetMap and Overture Maps (${f.v.slice(0, 7)})`;
    const add = (id: string, name: string, group: Layer['group'], icon: string, color: string, far: number, n: number, note?: string) => { if (n) addLayer({ id, name, group, on: true, icon, color, far, note, drawn: true, n }); };
    add('docks', 'Docks & marinas', 'Harbor & sky', 'anchor', '#3f7f96', 11, f.marinas.length || Object.keys(f.tiles).length, 'boats simulated');
    add('wineries', 'Wineries', 'City life', 'wine', '#8a2f4d', 12, count('wineries')); add('breweries', 'Breweries', 'City life', 'beer', '#b9771e', 9, count('breweries')); add('cideries', 'Cideries', 'City life', 'apple', '#b8452f', 12, count('cideries')); add('distilleries', 'Distilleries', 'City life', 'still', '#5f6f8f', 9, count('distilleries'));
    add('courts', 'Courts & playing fields', 'City life', 'court', '#4f8a4a', 2.4, f.courts.length); add('trails', 'Walking & cycling trails', 'Nature', 'walk', '#9a4a24', 99, f.trails.length);
    const visits = (l: string) => (f.visits ?? []).filter((v) => VISIT[v.k]?.[0] === l).length;
    add('markets', 'Farmers markets', 'City life', 'basket', '#5a8f3c', 9, visits('markets')); add('arenas', 'Arenas & curling', 'City life', 'skate', '#4a78a8', 9, visits('arenas')); add('skateparks', 'Skateparks & bike tracks', 'City life', 'board', '#7a6a9c', 5, visits('skateparks'));
    add('camps', 'Campgrounds', 'Nature', 'tent', '#3f7a5a', 12, visits('camps')); add('discgolf', 'Disc golf', 'Nature', 'disc', '#a8763a', 7, visits('discgolf')); add('dogparks', 'Dog parks', 'Nature', 'paw', '#8f6b4a', 4, visits('dogparks'));
    const s = this.en.scene; this.courts = new Courts(f.courts, h, f.masts); this.trails = new Trails(f.trails, h); this.docks = new Docks(this.en, f.tiles); s.add(this.courts.group, this.trails.group, this.docks.group); return f;
  }
  /** what stands on the map as a mark that can be pressed */
  spots(): Spot[] {
    const f = this.file; if (!f) return [];
    return [...f.makers.map((m, i) => ({ id: `maker:${i}`, n: m.n, x: m.x, z: -m.y, layer: MAKER[m.k][0] })), ...f.marinas.map((m, i) => ({ id: `marina:${i}`, n: m.n, x: m.x, z: -m.y, layer: 'docks' })), ...(f.visits ?? []).map((v, i) => ({ id: `visit:${i}`, n: this.called(v), x: v.x, z: -v.y, layer: VISIT[v.k][0] })), ...f.grounds.flatMap((g, i) => (isPublic(g) ? [{ id: `ground:${i}`, n: this.title(g), x: g.x, z: -g.y, layer: 'courts', size: 7.5 }] : []))];
  }
  names(): Place[] {
    const f = this.file; if (!f) return []; const on = (id: string) => () => !!layer(id)?.on, L: Place[] = [], en = this.en, under = (p: Place): Place => Object.defineProperty(p, 'pad', { enumerable: true, get: () => -16 * en.mpp });   // a name goes a few pixels below its mark, however far off
    f.makers.forEach((m) => L.push(under({ n: m.n, x: m.x, z: -m.y, rank: 41, cls: 'mark', lo: 0, hi: 1.7, when: on(MAKER[m.k][0]) })));
    f.marinas.forEach((m) => L.push(under({ n: m.n, x: m.x, z: -m.y, rank: 33 - Math.min(4, m.b / 200), cls: 'mark', lo: 0, hi: m.b > 100 ? 5 : 2.5, when: on('docks') })));
    f.visits?.forEach((v) => { if (v.n) L.push(under({ n: v.n, x: v.x, z: -v.y, rank: 42, cls: 'mark', lo: 0, hi: VISIT[v.k][3], when: on(VISIT[v.k][0]) })); });
    f.trails.forEach((t) => { const r = rankOf(t.m); for (const [x, n] of namesAt(t)) L.push({ n: t.n, x, z: -n, rank: 47 - 12 * r, cls: 'trail', lo: 0, hi: 1.4 + 26 * r * r, when: on('trails') }); });
    return L;
  }
  poi(): Entry[] {
    const f = this.file; if (!f) return [];
    return [...f.makers.map((m, i): Entry => ({ n: m.n, k: MAKER[m.k][1], x: m.x, z: -m.y, w: 1, card: () => this.maker(i) })), ...f.marinas.map((m, i): Entry => ({ n: m.n, k: 'Marina', x: m.x, z: -m.y, w: 1, card: () => this.marina(i) })), ...f.trails.map((t, i): Entry => { const [x, n] = namesAt(t)[0]; return { n: t.n, k: `Trail, ${far(t.m)}`, x, z: -n, w: 0.5 * rankOf(t.m), card: () => this.trail(i) }; }),
      ...(f.visits ?? []).map((v, i) => ({ v, i })).sort((a, b) => Math.hypot(a.v.x, a.v.y) - Math.hypot(b.v.x, b.v.y)).map(({ v, i }): Entry => ({ n: this.called(v), k: VISIT[v.k][1], x: v.x, z: -v.y, w: v.n ? 1 : 0.5, card: () => this.visit(i) })),
      ...f.grounds.map((g, i) => ({ g, i })).sort((a, b) => Math.hypot(a.g.x, a.g.y) - Math.hypot(b.g.x, b.g.y)).flatMap(({ g, i }): Entry[] => (isPublic(g) ? Object.entries(g.k).map(([k, n]) => ({ n: `${sportWords(k, n)}, ${this.where(g)}`, k: n > 1 ? `${n} ${SPORT[k][2]}` : 'Courts and fields', x: g.x, z: -g.y, w: 0, card: () => this.ground(i) })) : []))];
  }
  /** Whether a place of the base map is one that this file tells more of, or knows to have closed or changed its name. A trail does not stand in for a park of the same name. */
  replaces(p: { n: string; x: number; z: number }): boolean {
    const f = this.file; if (!f) return false; const n = bareName(p.n), at = (m: string, x: number, y: number) => Math.hypot(p.x - x, p.z + y) < 400 && bareName(m) === n;
    return f.makers.some((m) => at(m.n, m.x, m.y)) || f.marinas.some((m) => at(m.n, m.x, m.y)) || !!f.visits?.some((v) => v.n && at(v.n, v.x, v.y)) || !!f.former?.some(([m, x, y]) => at(m, x, y));
  }
  private where(g: { n?: string; x: number; y: number }) { return g.n || hoodAt(this.en.city.meta.hoods, g.x, g.y) || CITY.name; }
  private title(g: Ground) { const k = Object.keys(g.k); return g.n || (k.length === 1 ? sportWords(k[0], g.k[k[0]]) : 'Courts and playing fields'); }
  private stands(x: number, n: number): [string, string] { const y = this.en.city.height(x, -n), l = CITY.lake?.level; return ['Height', l !== undefined && y - l > 3 ? `${tall(y)} above the sea, ${tall(y - l)} above the lake` : `${tall(y)} above the sea`]; }
  maker(i: number): Card { const m = this.file!.makers[i]; return { t: 'place', id: `maker:${i}`, name: m.n, kind: MAKER[m.k][1], x: m.x, z: -m.y, dist: 900, rows: [...(m.a ? [['Address', m.a] as [string, string]] : []), this.stands(m.x, m.y)], site: m.u, prov: `Listed by ${this.source.replace('OpenStreetMap and ', '')}. Opening hours, and whether it takes visitors, are not known here: ask before you go.` }; }
  private called(v: Visit) { const at = v.p || hoodAt(this.en.city.meta.hoods, v.x, v.y); return v.n || (at ? `${VISIT[v.k][2]}, ${at}` : VISIT[v.k][2]); }
  visit(i: number): Card { const v = this.file!.visits![i], [, kind, , , ask] = VISIT[v.k]; return { t: 'place', id: `visit:${i}`, name: this.called(v), kind, x: v.x, z: -v.y, dist: v.k === 'campground' ? 1100 : 700, rows: [...(v.t ? [['Good to know', v.t] as [string, string]] : []), ...(v.a ? [['Address', v.a] as [string, string]] : []), ...(v.c ? [['Room for', `${v.c.toLocaleString(LOCALE)} parties, as mapped`] as [string, string]] : []), this.stands(v.x, v.y)], site: v.u, prov: `From ${this.source}. ${v.t ? 'It may have changed since' : ask}: ask before you go.` }; }
  marina(i: number): Card { const m = this.file!.marinas[i], l = this.lake(); return { t: 'place', id: `marina:${i}`, name: m.n, kind: 'Marina', x: m.x, z: -m.y, dist: 900, rows: [...(m.b > 9 ? [['Room for', `about ${(m.b > 100 ? Math.round(m.b / 10) * 10 : m.b).toLocaleString(LOCALE)} boats, reckoned from the docks on the map`] as [string, string]] : []), ...(l !== undefined ? [['The lake now', `${l.toFixed(2)} m above the sea`] as [string, string]] : [])], prov: `Docks from ${this.source}. The boats are simulated: nobody publishes which are in.` }; }
  ground(i: number): Card { const g = this.file!.grounds[i]; return { t: 'place', id: `ground:${i}`, name: this.title(g), kind: `Courts and fields${g.n ? '' : ` · ${this.where(g)}`}`, x: g.x, z: -g.y, dist: 420, rows: [...Object.entries(g.k).map(([k, n]): [string, string] => [SPORT[k][0], `${n} ${SPORT[k][n === 1 ? 1 : 2]}`]), ...(g.l ? [['Lights', 'Some are lit in the evening'] as [string, string]] : []), ...(g.t ? [['Surface', `${g.t} of artificial turf`] as [string, string]] : [])], prov: `From ${this.source}. The nets, goals, fences and colours are drawn as such courts usually are${g.m ? ", the floodlights where the city's list of lamps has them" : ''}.` }; }
  trail(i: number, at?: [number, number]): Card {
    const t = this.file!.trails[i], [lo, hi] = heights(t, (x, z) => this.en.city.height(x, z)), [x, n] = at ?? namesAt(t)[namesAt(t).length >> 1];
    return { t: 'place', id: `trail:${i}`, name: t.n, kind: t.k === 'cycle' ? 'Cycling and walking path' : 'Trail', x, z: -n, dist: Math.min(9000, Math.max(1500, t.m * 0.5)), rows: [['Length on this map', far(t.m)], ['Surface', paved(t.h)], ['Lowest point', `${tall(lo)} above the sea`], ['Highest point', `${tall(hi)} above the sea`]], prov: `From ${this.source}. All the ways mapped under this name are counted. Closures and conditions are not known here.` };
  }
  /** the card of a mark */
  card(id: string): Card | null { const [k, i] = id.split(':'), n = +i; return !this.file ? null : k === 'maker' ? this.maker(n) : k === 'marina' ? this.marina(n) : k === 'visit' ? this.visit(n) : k === 'ground' ? this.ground(n) : k === 'trail' ? this.trail(n) : null; }
  /** the card of the trail under the pointer; near: how many metres off still counts */
  trailAt(x: number, z: number, near: number): Card | null { if (!this.trails || !layer('trails')?.on) return null; const i = nearestTrail(this.trails.list, x, z, near); return i < 0 ? null : this.trail(i, [x, -z]); }
  /** picked: the mark whose card is open */
  update(dt: number, picked: string | null) {
    if (!this.file) return; const cam = this.en.rig.cam.position, d = this.en.rig.pose.dist; this.trails!.selected = picked?.startsWith('trail:') ? +picked.slice(6) : -1; this.trails!.update(!!layer('trails')?.on, dt); this.courts!.update(!!layer('courts')?.on, cam, d); this.docks!.update(!!layer('docks')?.on, cam, dt);
  }
}
