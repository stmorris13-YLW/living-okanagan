import { CITY } from '../../../shared/city.ts';
import type { CityEvent, Entity, EntityKind, EventKind } from '../../../shared/model.ts';

/** What can be switched on and off. Anything not listed here still exists in search and the feed. */
export interface Layer { id: string; name: string; /** as in the table, or as the city names it: city.json layers.groups */ group: string; on: boolean; /** a baked overlay this layer shows, see overlays.ts */ overlay?: string; /** its lines open a card when they are pressed */ pressed?: true; kinds?: EntityKind[]; events?: EventKind[]; icon: string; color: string; /** hide glyphs beyond this metres/pixel */ far: number; note?: string; sources?: RegExp; notSources?: RegExp; /** listed only in a city that has this */ only?: 'ski' | 'golf'; /** drawn by the page itself, so there is nothing to count */ drawn?: true; /** how many there are, where they are neither things nor events from a feed */ n?: number }
export const LAYERS: Layer[] = [
  { id: 'subway', name: 'Subway', group: 'Moving', on: true, kinds: ['subway'], icon: 'train', color: '#c9574d', far: 99 },
  { id: 'lightrail', name: 'Light rail & trolleys', group: 'Moving', on: true, kinds: ['lightrail'], icon: 'train', color: '#d1261d', far: 99 },
  { id: 'commuter', name: 'Commuter rail & Amtrak', group: 'Moving', on: true, kinds: ['commuter', 'amtrak'], icon: 'train', color: '#80276C', far: 99 },
  { id: 'bus', name: 'Buses & shuttles', group: 'Moving', on: true, kinds: ['bus', 'silverline', 'shuttle'], icon: 'bus', color: '#e0a526', far: 99 },
  { id: 'air', name: 'Aircraft', group: 'Moving', on: true, kinds: ['aircraft', 'helicopter'], icon: 'plane', color: '#7d9db5', far: 99 },
  { id: 'sea', name: 'Ferries & vessels', group: 'Moving', on: true, kinds: ['ferry', 'vessel'], icon: 'boat', color: '#2f86a6', far: 99 },
  { id: 'traffic', name: 'Ambient traffic', group: 'Moving', on: true, icon: 'car', color: '#8d8a86', far: 99, note: 'simulated', drawn: true },
  { id: 'lifts', name: 'Ski lifts', group: 'Moving', on: true, icon: 'lift', color: '#b04a3f', far: 99, note: 'simulated', only: 'ski' },
  { id: 'stations', name: 'Stations', group: 'Moving', on: true, kinds: ['station'], icon: 'T', color: '#3a3f45', far: 5.5 },
  { id: 'transitalerts', name: 'Transit alerts', group: 'Moving', on: true, events: ['transit-alert', 'elevator-outage'], icon: 'alert', color: '#d98a2b', far: 4 },
  { id: 'groundwater', name: 'Groundwater wells', group: 'Under the city', on: false, kinds: ['gauge'], icon: 'drop', color: '#4d86a8', far: 3, sources: /^groundwater/ },
  { id: 'buoys', name: 'Buoys, tides & currents', group: 'Harbor & sky', on: true, kinds: ['buoy', 'gauge'], icon: 'wave', color: '#3f8fa8', far: 14, notSources: /^river-gauges$/ },
  { id: 'marine', name: 'Notices to mariners', group: 'Harbor & sky', on: true, events: ['marine', 'port-call', 'bridge'], icon: 'anchor', color: '#4d6f8f', far: 7 },
  { id: 'sky', name: 'Sky & satellites', group: 'Harbor & sky', on: true, events: ['astronomy', 'satellite-pass', 'launch'], icon: 'star', color: '#8f86c9', far: 99 },
  { id: 'weatheralerts', name: 'Weather alerts', group: 'Harbor & sky', on: true, events: ['weather-alert', 'flood', 'lightning', 'emergency-alert'], icon: 'alert', color: '#c9574d', far: 99 },
  { id: 'clouds', name: 'Clouds', group: 'Harbor & sky', on: true, icon: 'cloud', color: '#9aa7b3', far: 99, drawn: true },
  { id: 'radar', name: 'Precipitation radar', group: 'Harbor & sky', on: false, icon: 'cloud', color: '#5b93c9', far: 99, drawn: true },
  { id: 'cameras', name: 'Public webcams', group: 'Harbor & sky', on: true, kinds: ['camera'], icon: 'camera', color: '#4f5a63', far: 24 },
  { id: 'roads', name: 'Closures & incidents', group: 'Streets', on: true, events: ['traffic', 'road-closure', 'snow-emergency', 'flight-delay'], icon: 'cone', color: '#d9772b', far: 6 },
  { id: 'speed', name: 'Observed road speeds', group: 'Streets', on: true, kinds: ['roadsegment', 'sign'], icon: 'car', color: '#9a9a4d', far: 99 },
  { id: 'construction', name: 'Street work & construction', group: 'Streets', on: false, events: ['construction', 'public-works'], icon: 'cone', color: '#c9a23f', far: 3.2 },
  { id: 'bikes', name: 'Bike share docks', group: 'Streets', on: true, kinds: ['bikeshare'], icon: 'bike', color: '#2f7fc1', far: 1.4 },
  { id: 'ev', name: 'EV charging & parking', group: 'Streets', on: false, kinds: ['ev', 'parking'], events: ['parking', 'street-cleaning'], icon: 'bolt', color: '#4a9a6a', far: 3.5 },
  { id: 'crashes', name: 'Past crashes', group: 'Streets', on: false, events: ['crash'], icon: 'dot', color: '#a35b4d', far: 5, note: 'historical' },
  { id: 'counters', name: 'Bike & traffic counters', group: 'Streets', on: false, kinds: ['sensor'], icon: 'dot', color: '#7f8a5d', far: 5, sources: /count/ },
  { id: 'sports', name: 'Games & matches', group: 'City life', on: true, events: ['sports'], icon: 'ball', color: '#c9574d', far: 16 },
  { id: 'stage', name: 'Concerts, theater & film', group: 'City life', on: true, events: ['concert', 'theater', 'film', 'fireworks', 'parade', 'festival'], icon: 'note', color: '#b0568f', far: 6 },
  { id: 'culture', name: 'Museums, talks & campus', group: 'City life', on: false, events: ['museum', 'lecture', 'university'], icon: 'book', color: '#6f7fb8', far: 4 },
  { id: 'community', name: 'Neighborhood events & markets', group: 'City life', on: false, events: ['community', 'market', 'demonstration', 'news', 'other'], icon: 'flag', color: '#5f9a7a', far: 4, notSources: /osm/ },
  { id: 'venues', name: 'Venues', group: 'City life', on: true, kinds: ['venue'], icon: 'venue', color: '#8a6f5a', far: 1.5 },
  { id: 'art', name: 'Public art', group: 'City life', on: false, kinds: ['art'], icon: 'art', color: '#b88a4d', far: 3 },
  { id: '311', name: '311 requests', group: 'City life', on: false, events: ['311'], icon: 'dot', color: '#4f8fb8', far: 5 },
  { id: 'dev', name: 'Development & permits', group: 'City life', on: false, events: ['development', 'permit', 'business'], icon: 'crane', color: '#b8864d', far: 5 },
  { id: 'meetings', name: 'Public meetings', group: 'City life', on: false, events: ['public-meeting'], icon: 'gavel', color: '#6d6f7a', far: 8 },
  { id: 'outages', name: 'Outages & water mains', group: 'City life', on: true, events: ['power-outage', 'water-main', 'internet-outage'], icon: 'bolt', color: '#d98a2b', far: 14 },
  { id: 'safety', name: 'Published safety reports', group: 'City life', on: false, events: ['crime-report', 'fire-report'], icon: 'dot', color: '#7a7f88', far: 30, note: 'historical' },
  { id: 'trees', name: 'Trees', group: 'Nature', on: true, icon: 'tree', color: '#4f7d45', far: 99, drawn: true },
  { id: 'runs', name: 'Ski runs', group: 'Nature', on: true, icon: 'slope', color: '#2a74c9', far: 99, only: 'ski' },
  { id: 'golf', name: 'Golf courses', group: 'Nature', on: true, icon: 'golf', color: '#6fae52', far: 99, note: 'golfers simulated', only: 'golf' },
  { id: 'snowstations', name: 'Snow stations', group: 'Nature', on: true, kinds: ['sensor'], icon: 'flake', color: '#5f9fc4', far: 40, sources: /snow/ },
  { id: 'weatherstations', name: 'Weather stations', group: 'Nature', on: true, kinds: ['sensor'], icon: 'sensor', color: '#5b87b5', far: 75, sources: /^(weather-stations|devices)$/ },
  { id: 'waterlevels', name: 'Lakes, rivers & creeks', group: 'Nature', on: true, kinds: ['gauge'], icon: 'drop', color: '#3f8fa8', far: 60, sources: /^river-gauges$/ },
  { id: 'airquality', name: 'Air quality', group: 'Nature', on: true, kinds: ['sensor'], icon: 'cloud', color: '#5f9a7a', far: 75, sources: /^air-quality-health$/ },
  { id: 'parknotices', name: 'Park notices', group: 'Nature', on: true, events: ['park-notice'], icon: 'alert', color: '#8a9a3c', far: 60 },
  { id: 'wildlife', name: 'Wildlife sightings', group: 'Nature', on: false, kinds: ['wildlife'], events: ['wildlife'], icon: 'bird', color: '#5f8f4d', far: 12 },
  { id: 'air-sensors', name: 'Weather & environment sensors', group: 'Nature', on: false, kinds: ['sensor'], events: ['water-quality', 'air-quality', 'earthquake'], icon: 'sensor', color: '#5f9a9a', far: 24, notSources: /count/ },
  { id: 'infra', name: 'Internet & radio', group: 'World', on: false, kinds: ['radio', 'satellite', 'place', 'other'], events: ['other'], icon: 'sensor', color: '#7a6fb0', far: 24, sources: /./ },
];
// a city may call a layer by its own name, and put it in a group of its own: city.json text.layers and layers.groups. One that no group names stays in the group it came with
const place = (l: Layer) => { const n = CITY.text?.layers?.[l.id], k = CITY.text?.layerNotes?.[l.id], g = CITY.layers?.groups?.find((x) => x.ids.includes(l.id)); if (n) l.name = n; if (k) l.note = k; if (g) l.group = g.name; return l; };
LAYERS.forEach(place);
/** What a moving thing is called on its card. A city may use its own word: city.json text.kinds, by kind. */
const KIND_WORDS: Record<string, string> = { subway: 'Subway', lightrail: 'Trolley', commuter: 'Commuter rail', bus: 'Bus', silverline: 'Silver Line', ferry: 'Ferry', shuttle: 'Shuttle', amtrak: 'Amtrak' };
export const kindName = (kind: string): string | undefined => CITY.text?.kinds?.[kind] ?? KIND_WORDS[kind];
const eMap = new Map<string, Layer[]>(), vMap = new Map<string, Layer[]>();
for (const l of LAYERS) { for (const k of l.kinds ?? []) eMap.set(k, [...(eMap.get(k) ?? []), l]); for (const k of l.events ?? []) vMap.set(k, [...(vMap.get(k) ?? []), l]); }
const choose = (ls: Layer[] | undefined, src: string) => ls?.find((l) => (!l.sources || l.sources.test(src)) && (!l.notSources || !l.notSources.test(src)));
export const layerOfEntity = (e: Entity) => choose(eMap.get(e.kind), e.source);
export const layerOfEvent = (e: CityEvent) => choose(vMap.get(e.kind), e.source);
/** What the city says it has not got (layers.hide): off, and out of the list, so it is neither saved nor put into a link, and what a visitor or a link says of it is left alone. */
export const hidden: Layer[] = LAYERS.filter((l) => CITY.layers?.hide?.includes(l.id));
for (const l of hidden) { l.on = false; LAYERS.splice(LAYERS.indexOf(l), 1); }
/** Drop the layers for something this city has not got. */
export function without(what: NonNullable<Layer['only']>) { for (let i = LAYERS.length - 1; i >= 0; i--) if (LAYERS[i].only === what) LAYERS.splice(i, 1); }
const KEY = 'lb.layers';
/** the map's own choice for each layer, before the visitor's */
const first = new Map(LAYERS.map((l) => [l.id, l.on]));
// The wind was on at first until 26 December 2026, and a change to any layer saves them all: an "on" from before then is seldom a choice, so it is forgotten, once.
try { if (!localStorage.getItem('lb.windOff')) { const s = JSON.parse(localStorage.getItem(KEY) ?? '{}'); if (s.wind) { delete s.wind; localStorage.setItem(KEY, JSON.stringify(s)); } localStorage.setItem('lb.windOff', '1'); } } catch { /* private mode */ }
try { const s = JSON.parse(localStorage.getItem(KEY) ?? '{}'); if ('rail' in s) { s.subway ??= s.rail; s.lightrail ??= s.rail; } /* the old combined layer, before subway and light rail were split */ for (const l of LAYERS) if (l.id in s) l.on = !!s[l.id]; } catch { /* private mode */ }
export const layer = (id: string) => LAYERS.find((l) => l.id === id)!;
const saved = (): Record<string, unknown> => { try { const s = JSON.parse(localStorage.getItem(KEY) ?? '{}'); return s && typeof s === 'object' && !Array.isArray(s) ? s : {}; } catch { return {}; } };

// Whose word counts for a layer. The visitor's own choice lies at the bottom, and it alone is saved. Over it stand the layers of a link, for
// this visit, and over those what a stop of a tour shows or puts away, for as long as it lasts. A layer the visitor switches is out of both.
// A switch anywhere on the page sets `on`; what the page itself set is kept in `shown`, and so a switch is told from the page's own doing.
const mine = new Map<string, boolean>(), shown = new Map<string, boolean>();
let link: Map<string, boolean> | null = null, scene = new Map<string, boolean>(); /** switched by the visitor since the link was opened, and since the stop began */ const past = new Set<string>(), over = new Set<string>();
const sent = (id: string) => link!.get(id) ?? first.get(id)!, lent = (id: string) => !!link && !past.has(id);
/** without the tour */ const under = (id: string) => (lent(id) ? sent(id) : mine.get(id)!);
const show = (l: Layer) => { l.on = scene.has(l.id) && !over.has(l.id) ? scene.get(l.id)! : under(l.id); shown.set(l.id, l.on); };
const settle = () => { for (const l of LAYERS) if (l.on !== shown.get(l.id)) { mine.set(l.id, l.on); shown.set(l.id, l.on); past.add(l.id); over.add(l.id); } };
for (const l of LAYERS) { mine.set(l.id, l.on); shown.set(l.id, l.on); }

/** A layer that arrives after start (a baked overlay): placed before the last row, with the choice the visitor saved for it, or what a link or a tour says of it. */
export function addLayer(l: Layer) { if (LAYERS.some((x) => x.id === l.id)) return; settle(); first.set(l.id, l.on); const s = saved(); mine.set(l.id, l.id in s ? !!s[l.id] : l.on); show(l); const i = LAYERS.findIndex((x) => x.id === 'infra'); LAYERS.splice(i < 0 ? LAYERS.length : i, 0, place(l)); }
/** Keeps what was chosen for layers that are not here now: some come later in a visit, and in some visits not at all. `late` is a new choice for such ones; undefined forgets it. */
export const saveLayers = (late: Record<string, boolean | undefined> = {}) => { settle(); try { localStorage.setItem(KEY, JSON.stringify({ ...saved(), ...late, ...Object.fromEntries(LAYERS.map((l) => [l.id, mine.get(l.id)])) })); } catch { /* private mode */ } };
/** Show what a stop of a tour asks for, by layer id, in place of what the last one did; for a layer that comes later too. An empty map ends it. */
export function stageLayers(m: Map<string, boolean>) {
  settle(); over.clear(); scene = new Map(m);
  // the land carries one picture at a time (main.ts), so the other one steps back for the stop
  for (const [a, b] of [['warmth', 'burned'], ['burned', 'warmth']]) if (scene.get(a) && !scene.has(b)) scene.set(b, false);
  LAYERS.forEach(show);
}
/** Show a link's layers: those that differ from the map's own choice, on or off. Null gives the visitor's back. */
export function lendLayers(m: Map<string, boolean> | null) { settle(); past.clear(); link = m; LAYERS.forEach(show); }
/** The layers of a link are not as the visitor has them. */
export const lentOthers = () => { settle(); return LAYERS.some((l) => lent(l.id) && sent(l.id) !== mine.get(l.id)); };
/** The map's own choice for a layer; undefined for one that is not here. */
export const firstOf = (id: string) => first.get(id);
/**
 * The visitor chooses for many layers at once: true, false, or undefined for the map's own choice of one that is not here yet. All of it is
 * the visitor's own, in a visit that began with a link or in a tour too, and is saved. What comes back undoes it, unless another link was opened since. Putting a link's layers away is no such thing.
 */
export function chooseLayers(m: Map<string, boolean | undefined>): () => boolean {
  settle(); const kept = saved(), at = link, stop = scene, was = new Map([...m.keys()].map((id) => [id, { mine: mine.get(id), past: past.has(id), over: over.has(id) }])), late: Record<string, boolean | undefined> = {};
  for (const [id, v] of m) { if (!LAYERS.some((l) => l.id === id)) late[id] = v; else if (v !== undefined) mine.set(id, v); else continue; past.add(id); over.add(id); }
  LAYERS.forEach(show); saveLayers(late);
  return () => {
    if (link && link !== at) return false; settle(); const gone: Record<string, boolean | undefined> = {};
    for (const [id, w] of was) {
      if (!w.past) past.delete(id); if (scene === stop && !w.over) over.delete(id);
      if (id in late) { gone[id] = kept[id] as boolean | undefined; if (first.has(id)) mine.set(id, gone[id] ?? first.get(id)!); } else mine.set(id, w.mine!);   // one that was late may be here by now
    }
    LAYERS.forEach(show); saveLayers(gone); return true;
  };
}
/** The layers that are not as the map itself has them, for a link: without what a tour does, which the link's tour does again. */
export const changedLayers = () => { settle(); return new Map(LAYERS.filter((l) => under(l.id) !== first.get(l.id)).map((l) => [l.id, under(l.id)])); };

/** Which thing in a layer to follow next: a random one first, then each in turn (ids sorted), carrying on from where the
 *  last one would sit if it has since gone. */
export function nextToFollow(ids: string[], last: string | undefined, rnd: () => number = Math.random): string | undefined {
  if (!ids.length) return undefined;
  if (last === undefined) return ids[Math.min(ids.length - 1, Math.floor(rnd() * ids.length))];
  return ids.find((id) => id > last) ?? ids[0];
}
