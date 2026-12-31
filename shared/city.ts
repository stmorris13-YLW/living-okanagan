/**
 * The place this build shows. Everything that names it lives in cities/<id>/; the engine reads it here.
 * CITY=<id> picks the folder (boston when unset). The browser bundle and the tests get the file inlined by
 * Vite (`__CITY__`); the server reads it from disk.
 */
export interface Pose { x: number; z: number; dist: number; az: number; tilt: number }
export type RunwayPair = [a: string, alat: number, alon: number, b: string, blat: number, blon: number];
/** A ski hill and when its lifts turn: see "ski" in City. */
export interface SkiHill {
  /** metres east and north of "center": which lifts are this hill's, where there are several hills */ at?: [number, number];
  season: [string, string]; hours: [number, number]; /** other usual hours from a day on, where a hill changes them in its season */ then?: [string, [number, number]];
  lifts?: Record<string, [number, number]>;
  /** night skiing: the lifts that turn on until then, on which days of the week (0 is Sunday), and on which dates besides */ nights?: { until: number; lifts: string[]; days: number[]; also?: string[] };
}

export interface City {
  /** format of this file; the engine refuses one it does not know */
  v: 1;
  /** folder name: lowercase letters, digits and hyphens */
  id: string;
  /** "Boston" */
  name: string;
  /** "Living Boston" */
  title: string;
  /** the wider area in words, "Greater Boston" */
  region: string;
  description: string;
  /** IANA time zone the city keeps */
  tz: string;
  /** origin of the local metric frame: x east and z south of here, in metres */
  center: { lat: number; lon: number };
  /** what is baked and what feeds are clipped to */
  bounds: { south: number; west: number; north: number; east: number };
  /** where ships are followed: [south, west, north, east]. Left out, the bounds are used. */
  sea?: [number, number, number, number];
  /**
   * The lake the city stands on, drawn as its sea: at its own height, with waves, depth and reflections, and ships on it.
   * `names` are its names in OpenStreetMap and Overture, `level` its surface in metres above sea level. A feed that sets
   * env('tide', { levelMsl }) moves it. Bake again after changing it.
   */
  lake?: { names: string[]; level: number };
  /**
   * Other lakes whose level is known, in metres above sea level: from a gauge, surveyed, or estimated, with the `source` it was read in and
   * its date. Lakes that are joined share an entry. A lake that is not here lies half a metre under the ground at its edge. Bake again after changing it.
   * One of them, large and lower than `lake`, may be drawn as that one is, with its waves, depth and beaches: `sheet` is the part of the map where the water
   * and the land behind it are counted from its level, as [west, south, east, north] in metres from the centre. `lake` itself must lie outside it.
   */
  lakes?: { names: string[]; level: number; basis: 'gauge' | 'surveyed' | 'estimated'; source: string; date: string; sheet?: [number, number, number, number] }[];
  /**
   * The shores of the lakes a height or a level is told of, by name: x, n, x, n in metres from the centre, a coarse outline (a few hundred metres off is
   * fine). A place is told its height above the lake it is near, and nothing of a lake 40 km away. Only the first of the names in `lake` has the level that
   * is given there; a further one is drawn with it, and is told no level. Left out, every place is near `lake`.
   */
  shores?: Record<string, number[]>;
  /** where aircraft are asked for: a point and a radius in nautical miles. Left out, the centre and 40. */
  air?: { lat: number; lon: number; nm: number };
  /** the model drawn for a kind of ship, by AIS class: { "cargo": "bulk" } where cargo ships are mostly bulk carriers */
  ships?: Record<string, string>;
  /** the main airport, for runway use and for telling an arrival from an overflight */
  airport?: {
    icao: string; iata: string; name: string; lat: number; lon: number;
    /** height drawn for aircraft on the ground here, metres */
    groundM?: number;
    /** GPS height minus sea-level height here (geoid undulation), metres */
    geoidM?: number;
    /** threshold coordinates of each runway's two ends (OurAirports publishes them) */
    runways?: RunwayPair[];
  };
  /**
   * Transit agencies that publish GTFS-realtime vehicle positions. Each becomes a feed named transit-<id>, with no code:
   * the engine reads `vehicles` every 15 seconds and `gtfs` (the agency's static GTFS zip) once a day for route names.
   * Each needs a source record of that name in the city's registry.
   */
  transit?: {
    id: string; name: string; vehicles: string;
    /** the agency's GTFS-realtime trip updates, for where each live trip ends */
    trips?: string;
    /** while no live feed runs, place rail vehicles where the static timetable has them (basis "scheduled") */
    schedule?: boolean;
    /** a footnote shown with this feed's timetable-placed vehicles */
    note?: string;
    /** the agency's static GTFS zip, or several (an agency and its sister service) */
    gtfs?: string | string[];
    /** the name of a secret in .env that the feed needs, added to the vehicles address as key= */
    key?: string;
    rails?: Rails;
    /** which train runs each route: [route pattern, model ("gotrain", "updmu"), cars]; the first match wins */
    consists?: [string, string, number][];
  }[];
  /**
   * How leaves and grass follow the year. "north" is a northern temperate city, tuned on Boston, and is what a city gets
   * when this is left out. "south" is the same calendar six months on. "evergreen" has no seasons: trees stay in leaf and
   * grass stays green.
   */
  seasons?: 'north' | 'south' | 'evergreen';
  /** when fruit trees and others that flower usually blossom: the days, as "MM-DD", when it begins, when all are in flower, when that ends and when it is over. Left out, they turn with the rest of spring. */
  blossom?: [string, string, string, string];
  /**
   * When the ski lifts turn, for a place whose tiles have some. No lift company publishes which are running at this minute,
   * so the chairs go round by these hours and are marked simulated: first and last day of the season (YYYY-MM-DD), the usual
   * hours of the day (decimal, 9.25 is a quarter past nine), and the hours of lifts that keep their own, by name.
   * A place with more than one ski hill has a list of them, each with "at", and a lift keeps the hours of the hill nearest to it.
   */
  ski?: SkiHill | SkiHill[];
  /**
   * Outdoor ice rinks: where each lies (its middle in metres east and north, its length and width, and the bearing of its length
   * in degrees from north), the first and last day of its season, and its decimal hours, local time. The skaters are simulated from
   * those. Out of season it is the open ground it stands on. "plan" says so where the dates are the operator's intention.
   */
  rinks?: { name: string; at: [number, number]; size: [number, number]; bearing: number; season: [string, string]; hours: [number, number]; plan?: string; link?: string }[];
  /** "natural": the ground and the buildings in the colours they have from the air, rather than those of a map */
  look?: 'natural';
  /** true puts a Share button with the tools, and names the page after what is open (web/src/ui/share.ts). Links open in every city. */
  share?: boolean;
  /** true gives everything one clicks the card of a place: one order, and one line for how it is known, how old that is and who says so (web/src/ui/card.ts) */
  cards?: boolean;
  /**
   * The Instruments panel as a summary of present conditions, with places side by side (web/src/ui/conditions.ts); without it, the plain list.
   * `watch`: the feeds of what may be going on, by id; what to say while they have nothing out; and the official page, as [name, address].
   * `glance`: the instruments told of first, by id. `what` is "c" or "wind" for a weather station and "snow" for a snow station; left out, its first reading.
   * `usual`: the day in other years: its file under static/city (web/src/live/climate.ts), the record of its source, and the middle of each town in it, as [latitude, longitude].
   */
  conditions?: { watch: { source: string; name: string; none: string; page: [string, string] }[]; glance: { name: string; of: string; what?: 'c' | 'wind' | 'snow' }[]; usual?: { file: string; source: string; towns: Record<string, [number, number]>; /** the mean of every year, mended by its source: its file, fetched when it is unfolded (web/src/ui/longyears.ts) */ long?: string } };
  /** true shows a compass, a scale and Back to the view before a flight (web/src/ui/compass.ts, back.ts) */
  compass?: boolean;
  /** true shows a button that asks the visitor's browser where they are, and shows that on the map; it stays in the page (web/src/ui/locate.ts). Without it the page may not ask at all: see `permissions` below. */
  locate?: boolean;
  /** true adds a button that makes a postcard of the view, in the page alone (web/src/ui/postcard.ts) */
  postcard?: boolean;
  /** With this a press on a tree of the city's own inventory opens a card (web/src/live/citytrees.ts): who keeps the list, as in "Recorded by …", and the list's name and page. The list lies in /city/trees/. */
  /** where a visitor can say that a place to stay has closed: a page that takes `title` and `body` in its address (cities/<city>/static/city/stay.json has the places) */ stay?: { report: string; /** the rule by which a place is on the map, on every card */ rule: string; /** a second list beside Overture's: how a card names it, and its page */ list?: { says: string; from: [string, string] } };
  /** the city has photographs of places: cities/<city>/static/city/photos/ */ photos?: true;
  /** the city has words on how much its map knows of each area: cities/<city>/static/city/coverage.json, made again with every map (cities/kelowna/audit/known.py) */ coverage?: true;
  treelist?: { by: string; from: [string, string] };
  /** true where the city has flights over the region, in /city/flights.json (web/src/live/flights.ts) */
  flights?: boolean;
  /** true names the hours of the light (dawn, golden hour, dusk) and shows a season by the sun of its middle, not by today's (web/src/ui/hours.ts) */
  hours?: boolean;
  /**
   * What someone new is offered once they have begun, in their own words: `{ "tours": [{ "says": "I’m visiting", "id": "first-look" }], "day": true }`. The tours are
   * named by their id in tours.json, so their order there does not matter; to look around alone is always offered. `day` offers the light of day after dark, as
   * a preview, and needs `hours`. Left out, the first tour of the list is offered by its name.
   */
  first?: { tours: { says: string; id: string }[]; day?: boolean };
  /**
   * With this the map can be measured: a distance, an area, the height of the ground (web/src/ui/measure.ts). `surveyed`: the neighbourhoods whose ground is from a
   * survey; `survey` and `rest`: what the ground is read from there and elsewhere, in words that follow "Read from"; `right`: how far out a height is, in metres, on
   * level ground and on a slope, first where it is surveyed and then elsewhere. Those have to come from a check against something better than the map.
   */
  measure?: { surveyed: string[]; survey: string; rest: string; right: [[number, number], [number, number]] };
  /**
   * The Layers panel: with this it shows source, basis and age, a filter and the presets (web/src/ui/layers-panel.ts); without it, the plain list.
   * `groups` names the groups and what stands in each, in order; a layer in none keeps the group it came with. `hide` leaves out rows of the
   * table in layers.ts that a feed would fill and this city has none for. A preset switches on its own layers and off the others, but for those in `keep`.
   */
  layers?: { groups?: { name: string; ids: string[] }[]; hide?: string[]; presets?: { name: string; on: string[] }[]; keep?: string[]; /** what some layers leave out, and the pages that tell it: said under the first of them in the panel, and on the cards of all their events */ elsewhere?: { on: string[]; say: string; pages: [string, string][] }[] };
  /** The city's own instruments, each read from an https address that answers with JSON: see Device below and docs/IOT.md. Shown by a feed named `devices`, which needs a source record of that name. */
  devices?: Device[];
  /** how numbers and times are written: "us" (the default) is °F, mph, feet and a 12-hour clock with the month first;
   * "metric" is °C, km/h, metres and a 24-hour clock with the day first. The words stay English either way. */
  units?: 'us' | 'metric';
  view: { open: Pose; openPhone?: Pose };
  /** saved views offered under Places, and the group each stands in there. None has one, and it is a plain list */
  places?: [string, Partial<Pose>, string?][];
  /** the lakes of `labels.water` whose water is sampled, with a list of the samples in /city/lakes.json (web/src/live/lakes.ts) */
  sampled?: string[];
  /** the map of the rocks that the landmarks' `rock` is read from: its name, with how far it can be trusted, and its page */
  rocks?: [string, string];
  /**
   * Places worth pointing out that the map's own records say little about: labelled out to `km` of camera distance (2.5 when left
   * out), found by search and by a press near the name, and told of on one card, which is also that of a building or a hand-built
   * model of the same name.
   */
  landmarks?: { name: string; /** what it is, in a word or two */ kind: string; /** metres east and north of "center" */ at: [number, number]; km?: number; about?: string; link?: [string, string]; /** the rock it is made of, by the map in `rocks` */ rock?: string; /** who else is named in that line, and their page */ rockToo?: [string, string]; /** its shape on the map is a reading of what is known, not a survey */ shape?: 'representative' | /* some of it was measured or mapped, and some is a reading */ 'partly'; /** it lies on the ground, as letters on a hillside do: its card gives no height */ lies?: true; /** what is drawn here without being known, for the small print of its card */ drawn?: string; /** not written by hand: the page is built without its texts, see setAside() */ more?: true }[];
  /** not written by hand: where the page finds the texts put aside, see setAside() */ told?: string;
  labels?: {
    /** names drawn on water and other open ground: [name, x, z, most kilometres of camera distance it shows at] */
    water?: [string, number, number, number][];
    /** mountains, marked at the top: [name, x, z, most kilometres of camera distance it shows at] */
    peaks?: [string, number, number, number][];
    /** squares worth a label, as a regular expression on the name */
    squares?: string;
  };
  text?: {
    /** what the picture shown with a shared link (static/media/social.jpg, 1200 by 630) is of */
    picture?: string;
    searchHint?: string;
    /** short names people use, and the thing each stands for, as the map has it: "KGH" */ short?: Record<string, string>;
    /** the feed of weather warnings, by id, whose silence has to be said, and where the warnings themselves are */ warnings?: { source: string; name: string; url: string };
    /** said of a neighbourhood's outline while it is picked, but for those in `not`, whose outline has another maker */ outline?: { says: string; not: string[] };
    /** where building shapes come from, inside the core model and outside it */
    /** said on the card of a lake: how deep it is and what its bed is like is estimated, or who measured it */ depth?: string;
    buildingCore?: string; buildingRest?: string;
    form?: string;
    /** after the description in About: what moves here, how it is known and how far behind it is, in the words of shared/known.ts */
    about?: string;
    /** the Sources paragraph: strings, and [label, address] pairs for links */
    credits?: (string | [string, string])[];
    /** a short credit line kept on the map at all times, the same way: [["© OpenStreetMap contributors", "https://…"], "City of Toronto"] */
    attribution?: (string | [string, string])[];
    /** a notice every visitor has to answer before exploring (it stays until they do), repeated in About: what this must not be used for */
    notice?: string;
    /** a land acknowledgement, near the top of About: whose territory this is, in the words used there */
    land?: string;
    /** who runs this, and what it is not */
    standing?: string;
    /** the local name of the bike share, and of any layer in the Layers panel by its id */
    bikeshare?: string; layers?: Record<string, string>;
    /** a short note beside a layer in the Layers panel, by its id: { "commuter": "timetable" } */
    layerNotes?: Record<string, string>;
    /** the local word for a kind of vehicle on its card, by kind: { "lightrail": "Streetcar" } */
    kinds?: Record<string, string>;
    /** short paragraphs for About, on what else this city has to find */
    more?: string[];
  };
  /** where the code is, for the About panel */
  repo?: string;
  /** who made this city's site: shown as "by <name>" under the title and in About, linked when there is a `url` */
  by?: { name: string; url?: string };
  /** the address this city is published at. The signup form is shown only there (and on localhost), so a copy elsewhere does not carry it. A postcard carries this address. */
  home?: string;
  /**
   * An email signup, shown in About and at the end of a tour. It is a plain form posted to `action` in a new tab, with one
   * field named `email` and, when `tag` is given, a hidden field named `tag`. `label` is the field's label, `note` a line
   * under it, and `credit` a [text, address] link to the service that sends the mail.
   */
  newsletter?: { action: string; label: string; tag?: string; note?: string; credit?: [string, string] };
  /** false takes away the engine's own credit: "Part of Living World" under the title and in About, and "Built on Living Boston" in About */
  credit?: boolean;
  /** a Google Tag Manager container ("GTM-…") loaded on the page, with its hosts let through the page's security policy */
  gtm?: string;
}

/**
 * Streetcars of a transit feed on their rails (needs "tram_tracks" in bake.json): each light-rail car is placed on the
 * nearest rail and replayed `delayS` seconds behind the present, moving only between two real reports along the track.
 */
export interface Rails {
  /** the model drawn: "flexity" (five modules), or the engine's "trolley" when left out */
  model?: string;
  /** overhead wire and poles along the track, close up */
  wire?: boolean;
  /** how far behind the present cars are replayed, in seconds (10 to 300; 90 when left out) */
  delayS?: number;
  /** a pattern for the fleet numbers that are rail cars; any other vehicle on a rail route (a replacement bus) is a bus */
  vehicles?: string;
}

/** An instrument of the city's own: where it stands, the address it answers at, and where in the answer its numbers are. */
export interface Device {
  /** lowercase letters, digits and hyphens */
  id: string; name: string;
  /** shown to everyone: for one at a home, two decimals are enough (about 1 km) */
  lat: number; lon: number;
  /** answers with JSON */
  url: string;
  /** the name of a secret in .env, sent as "Authorization: Bearer …" */
  key?: string;
  /** minutes between readings: 1 to 1440, 5 when left out */
  every?: number;
  /** where the time it was measured is in the answer: "last_updated". Left out, the time it was read is shown, and said to be that */
  time?: string;
  /** who runs it, shown on its card */
  by?: string;
  /** metres above the ground of its wind sensor, for the wind drawn over the map: 10 when left out */
  windHeightM?: number;
  /** `path` leads to a number: "main.temp", "feeds.0.field1". It is multiplied by `times`, then `plus` is added. `as` lets the map's wind and warmth use it. */
  readings: { name: string; path: string; unit?: string; times?: number; plus?: number; as?: 'air' | 'wind' | 'windFrom' }[];
}

/** What a card says of a landmark: long, and wanted only once its card is open. The name, the kind and where it stands are on the map from the start. */
const TOLD = ['about', 'link', 'rock', 'rockToo', 'drawn'] as const;
export type Told = Partial<Pick<NonNullable<City['landmarks']>[number], (typeof TOLD)[number]>>;
/**
 * A city as the page is built with it, and what is put aside for a file of its own (/city/landmarks.json, web/vite.config.ts), by the landmark's name: hundreds of texts
 * would otherwise come with every visit. A name that two landmarks share keeps its texts in the page, as it could not be told which is meant.
 */
export function setAside(c: City): { city: City; told: Record<string, Told> } {
  const n = new Map<string, number>(), told: Record<string, Told> = {}; for (const m of c.landmarks ?? []) n.set(m.name, (n.get(m.name) ?? 0) + 1);
  const landmarks = c.landmarks?.map((m) => { const l = TOLD.filter((k) => m[k] !== undefined); if (!l.length || n.get(m.name)! > 1) return m; told[m.name] = Object.fromEntries(l.map((k) => [k, m[k]])); const rest = { ...m, more: true as const }; for (const k of l) delete rest[k]; return rest; });
  return { city: landmarks ? { ...c, landmarks } : c, told };
}

/** The engine's own credit, which every city shows in About unless its file says `"credit": false`. */
export const ENGINE = { title: 'Living Boston', repo: 'https://github.com/RealMithrandir/living-boston', world: ['Living World', 'https://world.pja.fyi'] as [string, string] };

declare const __CITY__: City | undefined;
// held in a name so the bundler does not take the paths below for assets to ship
const HERE = import.meta.url;

function read(): City {
  if (typeof __CITY__ !== 'undefined') return __CITY__;
  const id = cityId(); return check(cityFiles(id), id);
}

/**
 * A city's settings as its files have them, not yet checked: city.json and, joined to it, the views and landmarks of its parts,
 * each in cities/<id>/places/<part>.json so that two parts can be worked on at once: { order, group, places, landmarks }. What is in
 * city.json comes first, then the parts by their "order", and by name where that is the same. A part's
 * "group" is that of each of its views that names none itself. tools/bake/geo.py does the same, but for the groups.
 */
export function cityFiles(id: string): any {
  const p = (globalThis as any).process, fs = p?.getBuiltinModule?.('node:fs'), url = p?.getBuiltinModule?.('node:url');
  if (!fs || !url) throw new Error('The city file could not be read: this needs Node 20.19 or newer, or a Vite build.');
  const at = (f: string): string => url.fileURLToPath(new URL(`../cities/${id}/${f}`, HERE)), f = at('city.json');
  if (!fs.existsSync(f)) throw new Error(`No city "${id}": ${f} is missing. Set CITY to a folder under cities/.`);
  const load = (name: string) => { try { return JSON.parse(fs.readFileSync(at(name), 'utf8')); } catch (e) { throw new Error(`cities/${id}/${name}: ${(e as Error).message}`); } };
  const names = fs.existsSync(at('places')) ? (fs.readdirSync(at('places')) as string[]).filter((n) => n.endsWith('.json')).sort() : [];
  return withParts(load('city.json'), names.map((n) => [`cities/${id}/places/${n}`, load(`places/${n}`)]));
}

/** Join the parts, [file, what it holds] by name, to a city. */
export function withParts(city: any, parts: [string, any][]): any {
  const lists = ['places', 'landmarks'], from = new Map<string, string>(), out = { ...city };
  for (const [f, q] of parts) {
    const bad = (m: string): never => { throw new Error(`${f}: ${m}`); };
    if (!q || typeof q !== 'object' || Array.isArray(q)) bad('must hold one JSON object');
    for (const k of Object.keys(q)) if (k !== 'order' && k !== 'group' && !lists.includes(k)) bad(`"${k}" does not belong here: only "order", "group", "places" and "landmarks" do`);
    if (q.order !== undefined && typeof q.order !== 'number') bad('"order" is a number');
    if (q.group !== undefined && (typeof q.group !== 'string' || !q.group)) bad('"group" is the name of a group of views');
    for (const k of lists) if (q[k] !== undefined && !Array.isArray(q[k])) bad(`"${k}" is a list`);
  }
  const all: [string, any][] = [['city.json', city], ...[...parts].sort(([, a], [, b]) => (a.order ?? 0) - (b.order ?? 0))];
  // a card is found by its name, so two of one name in two files would hide one
  for (const [f, q] of all) for (const m of Array.isArray(q?.landmarks) ? q.landmarks : []) { const g = from.get(m?.name); if (g && g !== f) throw new Error(`${f}: the landmark "${m.name}" is in ${g} too`); from.set(m?.name, f); }
  if (parts.length) for (const k of lists) { const l = all.flatMap(([, q]) => (k === 'places' && q.group ? (q[k] ?? []).map((v: any) => (v[2] ? v : [v[0], v[1], q.group])) : q[k] ?? [])); if (l.length) out[k] = l; }
  return out;
}

/** The folder under cities/ in use. */
export function cityId(): string {
  if (typeof __CITY__ !== 'undefined') return __CITY__.id;
  const p = (globalThis as any).process; let id = p?.env?.CITY;
  // the .env file is read later than this module, so look there for this one name
  if (!id) try { const fs = p?.getBuiltinModule?.('node:fs'), url = p?.getBuiltinModule?.('node:url'); id = /^\s*CITY\s*=\s*['"]?([a-z0-9-]+)/m.exec(fs.readFileSync(url.fileURLToPath(new URL('../.env', HERE)), 'utf8'))?.[1]; } catch { /* no .env */ }
  id ||= 'boston';
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) throw new Error(`CITY must be lowercase letters, digits and hyphens, not "${id}"`);
  return id;
}

/** Say plainly what is wrong with a city file. */
export function check(c: any, id: string): City {
  const bad = (m: string): never => { throw new Error(`cities/${id}/city.json: ${m}`); };
  if (!c || typeof c !== 'object') bad('must hold one JSON object');
  if (c.v !== 1) bad(`"v" is ${JSON.stringify(c.v)}; this engine reads version 1`);
  if (c.id !== id) bad(`"id" is ${JSON.stringify(c.id)} but the folder is "${id}"`);
  for (const k of ['name', 'title', 'region', 'description', 'tz']) if (typeof c[k] !== 'string' || !c[k]) bad(`"${k}" is required`);
  const num = (v: unknown, lo: number, hi: number) => typeof v === 'number' && v >= lo && v <= hi;
  if (!num(c.center?.lat, -90, 90) || !num(c.center?.lon, -180, 180)) bad('"center" needs lat and lon');
  const b = c.bounds ?? {};
  if (!num(b.south, -90, 90) || !num(b.north, -90, 90) || !num(b.west, -180, 180) || !num(b.east, -180, 180) || b.south >= b.north || b.west >= b.east) bad('"bounds" needs south < north and west < east');
  if (c.center.lat < b.south || c.center.lat > b.north || c.center.lon < b.west || c.center.lon > b.east) bad('"center" must lie inside "bounds"');
  try { new Intl.DateTimeFormat('en', { timeZone: c.tz }); } catch { bad(`"tz" is not a time zone name: ${c.tz}`); }
  if (!c.view?.open || !['x', 'z', 'dist', 'az', 'tilt'].every((k) => typeof c.view.open[k] === 'number')) bad('"view.open" needs x, z, dist, az and tilt');
  const web = (v: unknown) => { try { return typeof v === 'string' && new URL(v).protocol === 'https:'; } catch { return false; } };
  if (c.units !== undefined && c.units !== 'us' && c.units !== 'metric') bad('"units" is "us" or "metric"');
  if (c.by !== undefined && (typeof c.by?.name !== 'string' || !c.by.name || (c.by.url !== undefined && !web(c.by.url)))) bad('"by" needs a name, and its "url" must be an https address');
  if (c.home !== undefined && !web(c.home)) bad('"home" must be an https address');
  if (c.repo !== undefined && !web(c.repo)) bad('"repo" must be an https address');
  const n = c.newsletter;
  if (n !== undefined && (!web(n?.action) || typeof n.label !== 'string' || !n.label || (n.tag !== undefined && !/^[a-z0-9-]+$/.test(n.tag)) || (n.credit !== undefined && !(Array.isArray(n.credit) && typeof n.credit[0] === 'string' && web(n.credit[1]))))) bad('"newsletter" needs an https "action" and a "label"; "tag" is lowercase letters, digits and hyphens; "credit" is [text, https address]');
  if (c.credit !== undefined && typeof c.credit !== 'boolean') bad('"credit" is true or false');
  if (c.gtm !== undefined && !(typeof c.gtm === 'string' && /^GTM-[A-Z0-9]+$/.test(c.gtm))) bad('"gtm" is a Tag Manager container id, like "GTM-ABC1234"');
  if (c.lake !== undefined && !(Array.isArray(c.lake?.names) && c.lake.names.length && c.lake.names.every((n: unknown) => typeof n === 'string' && n) && num(c.lake.level, -500, 2000))) bad('"lake" needs its "names" and its "level" in metres above sea level');
  const said = new Set<string>(c.lake?.names ?? []), text = (v: unknown) => typeof v === 'string' && !!v.trim();
  if (c.lakes !== undefined && !Array.isArray(c.lakes)) bad('"lakes" is a list');
  for (const l of c.lakes ?? []) {
    if (!Array.isArray(l?.names) || !l.names.length || !l.names.every(text) || !num(l.level, -500, 9000) || !['gauge', 'surveyed', 'estimated'].includes(l.basis) || !text(l.source) || !text(l.date)) bad('each of "lakes" needs its "names", its "level" in metres above sea level, its "basis" (gauge, surveyed or estimated), its "source" and its "date"');
    for (const n of l.names) { if (said.has(n)) bad(`"lakes": ${n} has two levels`); said.add(n); }
    if (l.sheet !== undefined && !(c.lake && Array.isArray(l.sheet) && l.sheet.length === 4 && l.sheet.every((v: unknown) => num(v, -500000, 500000)) && l.sheet[0] < l.sheet[2] && l.sheet[1] < l.sheet[3])) bad('"sheet" of a lake is [west, south, east, north] in metres from the centre, in a city that has a "lake"');
    else if (l.sheet !== undefined && l.level >= c.lake.level) bad('a lake with a "sheet" lies lower than "lake"');
  }
  if ((c.lakes ?? []).filter((l: any) => l.sheet).length > 1) bad('only one of "lakes" can have a "sheet"');
  if (c.shores !== undefined && (!c.shores || typeof c.shores !== 'object' || Array.isArray(c.shores))) bad('"shores" is a list of outlines by the name of the lake');
  for (const [n, l] of Object.entries(c.shores ?? {})) { if (!Array.isArray(l) || l.length < 6 || l.length % 2 || !l.every((v) => num(v, -500000, 500000))) bad(`"shores": ${n} needs at least three points, each as metres east and metres north of the centre`); if (!said.has(n)) bad(`"shores": ${n} is in neither "lake" nor "lakes"`); }
  const fi = c.first, words = (v: unknown) => typeof v === 'string' && !!v.trim();
  if (fi !== undefined && !(Array.isArray(fi?.tours) && fi.tours.length > 0 && fi.tours.length <= 4 && fi.tours.every((t: any) => words(t?.says) && typeof t.id === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.id)) && (fi.day === undefined || typeof fi.day === 'boolean'))) bad('"first" needs "tours", one to four of { "says", "id" }, with the id of a tour in tours.json; "day" is true or false');
  if (fi?.day && c.hours !== true) bad('"first": "day" needs "hours": the preview has to be labelled, with a way back');
  const no = c.text?.notice;
  if (no !== undefined && !(typeof no === 'string' && no.trim())) bad('"text.notice" is a sentence or two of text');
  const land = c.text?.land;
  if (c.text?.about !== undefined && !(typeof c.text.about === 'string' && c.text.about.trim())) bad('"text.about" is a sentence or two of text');
  if (land !== undefined && !(typeof land === 'string' && land.trim())) bad('"text.land" is a sentence or two of text');
  const sh = c.text?.short, wa = c.text?.warnings;
  if (sh !== undefined && !(sh && typeof sh === 'object' && !Array.isArray(sh) && Object.values(sh).every((x) => typeof x === 'string' && x))) bad('"text.short" is { short name: name on the map }');
  if (wa !== undefined && !(wa && typeof wa.source === 'string' && typeof wa.name === 'string' && web(wa.url))) bad('"text.warnings" is { source, name, url }');
  const at = c.text?.attribution; if (c.postcard && !(Array.isArray(at) && at.length)) bad('"postcard" needs "text.attribution": the picture has to carry the credits');
  if (at !== undefined && !(Array.isArray(at) && at.every((x: unknown) => (typeof x === 'string' && x) || (Array.isArray(x) && typeof x[0] === 'string' && x[0] && web(x[1]))))) bad('"text.attribution" is a list of strings and [text, https address] pairs');
  for (const f of c.transit ?? []) {
    const r = f?.rails; if (r === undefined) continue;
    if (typeof r !== 'object' || r === null) bad(`"transit" "${f.id}": "rails" must be an object`);
    if (r.model !== undefined && typeof r.model !== 'string') bad(`"transit" "${f.id}": "rails.model" is a model name`);
    if (r.wire !== undefined && typeof r.wire !== 'boolean') bad(`"transit" "${f.id}": "rails.wire" is true or false`);
    if (r.delayS !== undefined && !num(r.delayS, 10, 300)) bad(`"transit" "${f.id}": "rails.delayS" is between 10 and 300 seconds`);
    if (r.vehicles !== undefined) { try { new RegExp(r.vehicles); } catch { bad(`"transit" "${f.id}": "rails.vehicles" is not a regular expression`); } }
  }
  for (const f of c.transit ?? []) {
    if (f?.key !== undefined && !/^[A-Z][A-Z0-9_]*$/.test(f.key)) bad(`"transit" "${f.id}": "key" names a secret in .env, like METROLINX_KEY`);
    for (const k of f?.consists ?? []) {
      let ok = Array.isArray(k) && typeof k[1] === 'string' && Number.isInteger(k[2]) && k[2] > 0 && k[2] <= 16;
      try { new RegExp(k[0]); } catch { ok = false; }
      if (!ok) bad(`"transit" "${f.id}": "consists" entries are [route pattern, model, cars from 1 to 16]`);
    }
  }
  if (c.ships !== undefined && (typeof c.ships !== 'object' || Object.values(c.ships).some((v) => typeof v !== 'string'))) bad('"ships" maps a kind of ship to a model name, such as { "cargo": "bulk" }');
  const hrs = (v: unknown) => Array.isArray(v) && v.length === 2 && num(v[0], 0, 24) && num(v[1], 0, 24) && v[0] < v[1], day = (v: unknown) => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && Number.isFinite(Date.parse(v));
  const names = (v: unknown) => Array.isArray(v) && v.length > 0 && v.every((q) => typeof q === 'string' && q), hill = (s: any): boolean => Array.isArray(s?.season) && s.season.length === 2 && s.season.every(day) && s.season[0] < s.season[1] && hrs(s.hours) && Object.values(s.lifts ?? {}).every(hrs)
    && (s.at === undefined || (Array.isArray(s.at) && s.at.length === 2 && s.at.every(Number.isFinite))) && (s.then === undefined || (Array.isArray(s.then) && s.then.length === 2 && day(s.then[0]) && hrs(s.then[1])))
    && (s.nights === undefined || (num(s.nights?.until, 0, 24) && names(s.nights.lifts) && Array.isArray(s.nights.days) && s.nights.days.every((d: unknown) => Number.isInteger(d) && num(d, 0, 6)) && (s.nights.also ?? []).every(day)));
  if (c.ski !== undefined && !(Array.isArray(c.ski) ? c.ski.length > 0 && c.ski.every((s: any) => hill(s) && s.at) : hill(c.ski))) bad('"ski" needs a "season" of two dates (YYYY-MM-DD) and "hours" of two decimal hours, the earlier first; "lifts" gives hours by name, "then" other hours from a date on, "nights" the lifts, the hour and the days (0 is Sunday) of night skiing. Of several hills each needs "at"');
  if (c.landmarks !== undefined && !(Array.isArray(c.landmarks) && c.landmarks.every((m: any) => typeof m?.name === 'string' && m.name && typeof m.kind === 'string' && m.kind && Array.isArray(m.at) && m.at.length === 2 && m.at.every(Number.isFinite) && (m.km === undefined || m.km > 0) && (m.about === undefined || typeof m.about === 'string') && (m.drawn === undefined || typeof m.drawn === 'string') && (m.shape === undefined || m.shape === 'representative' || m.shape === 'partly') && (m.link === undefined || (Array.isArray(m.link) && typeof m.link[0] === 'string' && web(m.link[1])))))) bad('"landmarks" is a list, each with a "name", a "kind" and its place "at" [metres east, metres north]; "km", "about", "link" [text, https address], "drawn" and "shape" ("representative" or "partly") are optional');
  if (c.look !== undefined && c.look !== 'natural') bad('"look" is "natural", or left out');
  if (c.rinks !== undefined && !(Array.isArray(c.rinks) && c.rinks.every((r: any) => typeof r?.name === 'string' && r.name && [r.at, r.size].every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)) && r.size[0] >= r.size[1] && r.size[1] > 4 && Number.isFinite(r.bearing) && Array.isArray(r.season) && r.season.length === 2 && r.season.every(day) && r.season[0] < r.season[1] && hrs(r.hours)))) bad('"rinks" is a list of rinks, each with a "name", its middle "at" [metres east, metres north], its "size" [length, width], the "bearing" of its length, a "season" of two dates (YYYY-MM-DD) and "hours" of two decimal hours, the earlier first');
  if (c.devices !== undefined) {
    if (!Array.isArray(c.devices)) bad('"devices" is a list'); const ids = new Set<string>(), text = (v: unknown) => typeof v === 'string' && !!v.trim();
    for (const d of c.devices) {
      const w = `"devices" "${d?.id}"`; if (typeof d?.id !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.id) || ids.has(d.id)) bad(`${w}: "id" is lowercase letters, digits and hyphens, and each is used once`); ids.add(d.id);
      if (!text(d.name)) bad(`${w}: needs a "name"`); if (!num(d.lat, b.south, b.north) || !num(d.lon, b.west, b.east)) bad(`${w}: "lat" and "lon" must lie inside "bounds"`);
      if (!web(d.url)) bad(`${w}: "url" must be an https address`); if (d.key !== undefined && !/^[A-Z][A-Z0-9_]*$/.test(d.key)) bad(`${w}: "key" names a secret in .env, like ROOF_TOKEN; the secret itself never goes in this file`);
      if (d.every !== undefined && !num(d.every, 1, 1440)) bad(`${w}: "every" is between 1 and 1440 minutes`); if (d.time !== undefined && !text(d.time)) bad(`${w}: "time" is where the time is in the answer`); if (d.by !== undefined && !text(d.by)) bad(`${w}: "by" is a name`); if (d.windHeightM !== undefined && !num(d.windHeightM, 0.5, 200)) bad(`${w}: "windHeightM" is between 0.5 and 200`);
      if (!Array.isArray(d.readings) || !d.readings.length || d.readings.length > 10) bad(`${w}: needs 1 to 10 "readings"`);
      for (const r of d.readings) { if (!text(r?.name) || !text(r.path)) bad(`${w}: each reading needs a "name" and a "path"`); if ([r.times, r.plus].some((v) => v !== undefined && !num(v, -1e6, 1e6)) || (r.unit !== undefined && typeof r.unit !== 'string')) bad(`${w}: "times" and "plus" are numbers and "unit" is text`); const u = r.as === 'air' ? ['°C', '°F'] : r.as === 'wind' ? ['m/s', 'km/h', 'mph', 'kn'] : r.as === 'windFrom' ? ['°'] : r.as === undefined ? null : bad(`${w}: "as" is "air", "wind" or "windFrom"`); if (u && !u.includes(r.unit)) bad(`${w}: a reading used as "${r.as}" needs its "unit" to be one of ${u.join(', ')}`); }
    }
  }
  if (c.blossom !== undefined && !(Array.isArray(c.blossom) && c.blossom.length === 4 && c.blossom.every((d: unknown, i: number, l: unknown[]) => typeof d === 'string' && /^(0\d|1[0-2])-[0-3]\d$/.test(d) && (!i || String(l[i - 1]) < d)))) bad('"blossom" is four days in their order, each as "MM-DD"');
  if (c.seasons !== undefined && !['north', 'south', 'evergreen'].includes(c.seasons)) bad('"seasons" is "north", "south" or "evergreen"');
  return c as City;
}

export const CITY: City = read();

/** The page's tags for a city's Tag Manager container: /datalayer.js sets up the queue (the policy allows no inline script), then the container loads. */
export const tagHead = (c: City) => (c.gtm ? `<script src="/datalayer.js"></script><script async src="https://www.googletagmanager.com/gtm.js?id=${c.gtm}"></script>` : '');

/** The page's content security policy: the city's signup form, and Tag Manager's hosts when it has a container. */
/** What the page may ask a visitor's browser for: where they are, in a city that switched that on, and nothing else. Nobody it might embed may ask for it. */
export const permissions = (c: Pick<City, 'locate'>) => `camera=(), microphone=(), geolocation=(${c.locate === true ? 'self' : ''})`;
export function csp(c: City): string {
  const g = c.gtm ? ['https://www.googletagmanager.com', 'https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://*.googletagmanager.com'] : [];
  return [`default-src 'self'`, `script-src 'self' https://static.cloudflareinsights.com${c.gtm ? ' https://www.googletagmanager.com' : ''}`, `worker-src 'self' blob:`, `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: blob:${g.slice(1).map((h) => ' ' + h).join('')}`, `media-src 'self'`, `font-src 'self' data:`, `connect-src 'self' https://cloudflareinsights.com${g.slice(1).map((h) => ' ' + h).join('')}`,
    `frame-ancestors 'self'`, `base-uri 'none'`, `form-action ${c.newsletter ? new URL(c.newsletter.action).origin : "'none'"}`].join('; ');
}
