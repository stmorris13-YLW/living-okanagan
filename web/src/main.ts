import { isOld, Part } from './live/late.ts';
import { Texts } from './live/told.ts';
import { Tours } from './live/tours.ts';
import { Flights } from './live/flights.ts';
import { previewOf } from './ui/hours.ts';
import { Postcard } from './ui/postcard.ts';
import { Future } from './live/future.ts';
import { PastMaps } from './live/pastmaps.ts';
import { Overlays } from './live/overlays.ts';
import './style.css';
import * as THREE from 'three';
import { Engine, SoftwareOnly } from './engine/engine.ts';
import { isPhone } from './engine/device.ts';
import { U } from './engine/env.ts';
import { restsAt, standsAt } from './engine/sheet.ts';
import { applySky, blossom, phenology } from './engine/sky.ts';
import { Weather } from './engine/weather.ts';
import { Live } from './live/store.ts';
import { Fleet } from './live/fleet.ts';
import { Traffic } from './live/traffic.ts';
import { World } from './live/world.ts';
import { addLayer, layer, layerOfEntity, lendLayers, without } from './live/layers.ts';
import { setRecords } from './live/trust.ts';
import { ofThing } from './live/thing-trust.ts';
import { byDay, Golf } from './live/golf.ts';
import { pick } from './ui/pick.ts';
import { CityTrees, pressed } from './live/citytrees.ts';
import { treeUniforms } from './engine/trees.ts';
import { App, VIEWS, type Poi } from './ui/app.ts';
import { Clock } from './ui/clock.ts';
import { Labels, type Place } from './ui/labels.ts';
import { toLat, toLon, toX, toZ } from '../../shared/geo.ts';
import { inBounds } from '../../shared/model.ts';
import { h, hourIn } from './ui/dom.ts';
import { CITY } from '../../shared/city.ts';
import { Wire } from './live/wire.ts';
import { GRADE, Ski, liftKind } from './live/ski.ts';
import { Outdoors } from './live/outdoors.ts';
import { PlayParks } from './live/play.ts';
import { Measure } from './ui/measure.ts';
import { Scout } from './ui/scout.ts';
import { Rinks } from './live/rinks.ts';
import { SLOTS, curve, depths, temps, type Curve, type SnowEnv } from './live/snow.ts';
import { newest, oldest, OLD_SNOW } from './ui/age.ts';
import { gazetteer } from './ui/gazetteer.ts';
import { cardFor, landmarkCard, onPeak, MAP, namesOf, once, settled } from './ui/place.ts';
import { attributionEl } from './ui/attribution.ts';
import { at10m, metOf, nearest, windAt, type Met } from './live/field.ts';
import { WindLayer } from './live/wind.ts';
import { tint, WarmthLayer } from './live/warmth.ts';
import { Chips } from './ui/chips.ts';
import { readLink, viewText } from './ui/link.ts';
import { Share } from './ui/share.ts';
import { fold } from './ui/search.ts';
import type { Pose } from './engine/camera.ts';
import { Locate } from './ui/locate.ts';
import { RadarLoop } from './live/radar.ts';
import { Burned } from './live/burned.ts';
const SQUARES = CITY.labels?.squares ? new RegExp(CITY.labels.squares) : null;

const boot = document.querySelector('.boot') as HTMLElement, ink = boot.querySelector('.ink') as SVGPathElement;
const prog = (s: string, k: number) => { const p = boot.querySelector('p')!; if (p.textContent !== s) p.textContent = s; ink.style.strokeDashoffset = String(1 - Math.min(1, k)); };
prog('Laying out the streets', 0.06);
/** Shown when the city cannot run here: the film, and a way to try anyway. */
function fallback(why: string, retry: boolean): never {
  const f = h('div', { class: 'fall' }, h('video', { src: '/media/preview.mp4', poster: '/media/poster.jpg', autoplay: true, muted: true, loop: true, playsInline: true }), h('div', {}, h('h1', {}, CITY.title), h('p', {}, why), retry ? h('button', { onclick: () => { try { sessionStorage.setItem('lb.force', '1'); sessionStorage.removeItem('lb.lost'); } catch { /* ignore */ } location.reload(); } }, 'Try it anyway') : null), attributionEl(CITY));
  // no film, or none that this browser can read: the still stays, where the city has one, and nothing is promised
  f.querySelector('video')!.addEventListener('error', () => { f.querySelector('p')!.textContent = why.replace(/ Here is a short film of .*$/, ''); });
  f.querySelector('video')!.muted = true; document.body.append(f); boot.remove(); (window as any).lb = { fallback: why }; throw new Error(why);
}
const sess = (k: string) => { try { return sessionStorage.getItem('lb.' + k); } catch { return null; } };
if (+(sess('lost') ?? 0) >= 2 && !sess('force')) fallback('This device ran out of graphics memory. Here is a short film of the city instead.', true);
const pref = (k: string, d: any) => { try { return JSON.parse(localStorage.getItem('lb.' + k) ?? 'null') ?? d; } catch { return d; } };
const canvas = document.getElementById('city') as HTMLCanvasElement;
let en!: Engine;
try { en = new Engine(canvas, !!sess('force')); } catch (e) { fallback(e instanceof SoftwareOnly ? 'This browser is drawing without a graphics card, so the live city would crawl. Here is a short film of it.' : 'The live city needs WebGL 2, which this browser does not offer. Here is a short film of it.', e instanceof SoftwareOnly); }
en.setQuality(sess('lost') ? 'mini' : pref('quality', 'auto')); en.post.dof = pref('dof', true) ? 1 : 0; U.uPlain.value = pref('plain', false) ? 1 : 0;
// first view: the city's own choice, with a wider one for a phone if it gives one
const OPENING = isPhone() ? CITY.view.openPhone ?? CITY.view.open : CITY.view.open, OPEN_FROM = { dist: OPENING.dist * 1.22, az: OPENING.az - 16, tilt: OPENING.tilt + 5 };
// a link (ui/link.ts): its view and its layers from the start, the rest once the page is up
const came = location.hash, link = readLink(came); en.rig.calm = !!CITY.compass; en.rig.snap(link ? link.view : { ...OPENING, ...OPEN_FROM }); if (link?.layers) lendLayers(link.layers);
try { await en.city.init((s, k) => prog(s === 'terrain' ? 'Raising the land' : s, 0.12 + 0.36 * k)); } catch (e) { prog('The city files could not be loaded. Retrying shortly.', 0.06); setTimeout(() => location.reload(), 12000); throw e; }
prog('Finding everyone', 0.5);
const live = new Live(), fleet = new Fleet(en), world = new World(en, live, fleet), weather = new Weather(en), labels = new Labels(en), clock = new Clock(live, fleet, world); world.time = () => clock.now();
const traffic = new Traffic(en); traffic.others = () => fleet.onStreets(); fleet.lane = (x, z, hd) => traffic.lane(x, z, hd);
document.body.insertBefore(labels.el, document.getElementById('ui')); labels.on = pref('labels', true);
// what the instruments say: written beside each, drawn as wind over the ground and as warmth on it, and used for the weather where you look
const ground = (x: number, z: number) => Math.max(en.city.height(x, z), standsAt(x, z, U.uTide.value)), chips = new Chips(), wind = new WindLayer(en, ground), warm = new WarmthLayer(ground); document.body.insertBefore(chips.el, document.getElementById('ui')); labels.avoid = () => chips.boxes;
let mets: Met[] = [], metsDirty = true, metsAt = 0; live.onStatic.push(() => (metsDirty = true)); live.onEnv.push((k) => { if (k === 'snow') metsDirty = true; });
function readMets(now: number) {
  if (!metsDirty && now - metsAt < 60e3) return; metsDirty = false; metsAt = now; mets = metOf(live.entities.values(), (x, z) => en.city.height(x, z), live.now());
  // the hills' stations as the snow curve knows them, off the map as well as on it
  for (const s of (live.get('snow') as SnowEnv | undefined)?.stations ?? []) { const x = toX(s.lon), z = toZ(s.lat); if (s.tempC != null && !(s.at && live.now() - s.at > OLD_SNOW) && !mets.some((m) => Math.hypot(m.x - x, m.z - z) < 300)) mets.push({ id: 'mountain-snow:' + s.id, name: s.name, x, z, y: s.z, c: s.tempC, at: s.airAt ?? s.at }); }
  wind.set(mets); warm.set(mets);
  if (wind.any) addLayer({ id: 'wind', name: 'Wind over the ground', group: 'Harbor & sky', on: false, icon: 'wind', color: '#9ab7cc', far: 99, note: 'estimated', drawn: true });
  if (warm.any) addLayer({ id: 'warmth', name: 'Air temperature on the land', group: 'Harbor & sky', on: false, icon: 'thermo', color: '#eb6834', far: 99, note: 'estimated', drawn: true });
  if (wind.any || warm.any) radar();
}
// the two layers that are weather, not things: the clouds overhead and the radar drape
weather.cloudsOn = layer('clouds').on; en.city.treesOn = layer('trees').on;
const loop = new RadarLoop(weather.radar), burned = new Burned((x, z) => !!CITY.lake && en.city.height(x, z) <= restsAt(x, z) + 0.4); let wasWarm = false;
const radar = () => {
  weather.cloudsOn = layer('clouds').on; en.city.treesOn = layer('trees').on; wind.on = clock.isLive && !!layer('wind')?.on;
  // the land carries one picture at a time: whichever was switched on last
  const w = layer('warmth'), b = layer('burned'); if (w?.on && b?.on) (wasWarm ? w : b).on = false; wasWarm = !!w?.on;
  warm.on = clock.isLive && !!w?.on; burned.on = !!b?.on; if (!burned.on) burned.playing = false; if (warm.on || burned.on) weather.cloudsOn = false;
  loop.set(live.get('radar') as any, clock.isLive && layer('radar').on); if (loop.on) weather.cloudsOn = false;   // drawn clouds would hide the measured ones
};
const burnedFile = burned.load(); void burnedFile.then((any) => { if (!any) return; addLayer({ id: 'burned', name: 'Land that has burned', group: 'Nature', on: false, icon: 'flame', color: '#e0561e', far: 99, note: `${burned.file!.from} to ${burned.file!.to}`, drawn: true }); radar(); });
// neighbourhood outline
const hoodLine = new THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xe9c98c, transparent: true, opacity: 0.9, depthTest: false })); hoodLine.renderOrder = 46; hoodLine.frustumCulled = false; hoodLine.visible = false; en.scene.add(hoodLine);
en.unseen.push(hoodLine);
const hoodDash = new THREE.LineDashedMaterial({ color: 0xe9c98c, transparent: true, opacity: 0.9, depthTest: false }), hoodWhole = hoodLine.material; let hoodStep = 0;
/** the dashes of a worked-out outline keep about their length on the screen */ const hoodDashes = () => { if (!hoodLine.visible || hoodLine.material !== hoodDash) return; const s = 2 ** Math.round(Math.log2(Math.max(0.05, en.mpp))); if (s !== hoodStep) { hoodStep = s; hoodDash.dashSize = 9 * s; hoodDash.gapSize = 6 * s; } };
let hood: [number, number][] | null = null, hoodBroken = false; const drawHood = (r: [number, number][] | null, broken = false) => { hood = r; hoodBroken = broken; hoodLine.material = broken ? hoodDash : hoodWhole; hoodLine.visible = !!r; if (!r) return; const P: number[] = []; for (let i = 0; i + 1 < r.length; i++) { const n = Math.max(1, Math.ceil(Math.hypot(r[i + 1][0] - r[i][0], r[i + 1][1] - r[i][1]) / 40)); for (let k = 0; k < n; k++) for (const f of [k / n, (k + 1) / n]) { const x = r[i][0] + (r[i + 1][0] - r[i][0]) * f, z = -(r[i][1] + (r[i + 1][1] - r[i][1]) * f); P.push(x, en.city.height(x, z) + 3, z); } } hoodLine.geometry.dispose(); hoodLine.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (broken) { const D = new Float32Array(P.length / 3); let t = 0; for (let i = 0, k = 0; k < D.length; i += 6, k += 2) { D[k] = t; t += Math.hypot(P[i + 3] - P[i], P[i + 4] - P[i + 1], P[i + 5] - P[i + 2]); D[k + 1] = t; } hoodLine.geometry.setAttribute('lineDistance', new THREE.BufferAttribute(D, 1)); } };
// a ski hill: lifts and runs, where the tiles have them
if (!en.city.meta.ski) without('ski');
const ski = new Ski(en, () => clock.now(), () => ({ lifts: !!layer('lifts')?.on, runs: !!layer('runs')?.on })), skiFile = ski.load(); en.onFrame.push((dt) => ski.update(dt));
// golf courses: what stands on them and who is out, where the tiles have some
if (!en.city.meta.golf) without('golf');
const golf = new Golf(en, { now: () => clock.now(), hour: () => clock.lightHour(), preview: () => clock.preview, setPreview: byDay(clock, () => en.soft > 0.9), on: () => !!layer('golf')?.on, changed: () => app.refreshPanel(true) }), golfFile = golf.load(); en.onFrame.push((dt) => golf.update(dt));
const rinks = new Rinks(en, () => clock.now(), () => ['spring', 'summer', 'autumn'].includes(clock.preview ?? '')); if (CITY.rinks?.length) en.onFrame.push((dt) => rinks.update(dt));
/** The big lake's level for the card of a marina: never without its age, and not at all once its gauge has stopped or the clock shows another time. */
const lakeNow = () => { const e = clock.isLive ? live.env.get('tide') : undefined, m = (e?.value as any)?.levelMsl; if (!e || m === undefined) return; const k = ofThing({ source: e.source, t: e.t, basis: e.basis }, live, { now: clock.now() }); return k.trust.sources[0].state === 'stopped' ? undefined : `${m.toFixed(2)} m above the sea (${[k.age, k.who].filter(Boolean).join(', ')})`; };
const outdoors = new Outdoors(en, lakeNow), outdoorsFile = outdoors.load(); en.onFrame.push((dt) => outdoors.update(dt, world.selected));
// a page left open while the site had a new release: what it has not fetched yet is there no more, so it says once that it wants to be loaded again
let older = false; const renew = () => void share.say('The site has a new version since you opened this page, and some of the map cannot be shown until it is loaded again.', 0, h('button', { class: 'mine', onclick: () => location.reload() }, 'Reload the page')); Part.old = async () => { if (older) return true; const r = await fetch('/', { cache: 'no-store' }); older ||= r.ok && isOld(await r.text(), import.meta.url); if (older) renew(); return older; };
const play = new PlayParks(en), playFile = play.load(), scout = new Scout(play, en, clock, { away: () => { app.close(); app.select(null); }, back: (i) => { const p = play.card(`play:${i}`); if (!p) return; app.select({ t: 'place', poi: p }); setTimeout(() => { if (!scout.on) [...document.querySelectorAll<HTMLElement>('.panel button')].find((b) => /^Look round/.test(b.textContent ?? ''))?.focus({ preventScroll: true }); }, 60); }, marks: (on) => { world.group.visible = on; world.hover = fleet.hover = null; canvas.title = ''; canvas.classList.remove('hit', 'named'); } }); play.scout = (i) => { const was = app.sel; void play.pieces().then((ok) => { if (!ok) { if (older) renew(); else app.say('The playground could not be loaded. Try again in a moment.'); } else if (app.sel === was) scout.start(i); }); }; en.onFrame.push((dt) => { play.update(); scout.update(); });
/** what others than the feeds have put on the map, all of them together */ const spots = () => { world.spots = [...outdoors.spots(), ...play.spots()]; world.invalidate(); };
const future = new Future(en.scene); void future.load().then((any) => { if (any && app.wantsFuture()) void future.show(true); });
const tours = new Tours(en.scene, (x, z) => en.city.height(x, z)); const toursFile = tours.load(); void toursFile.then((any) => { if (any) app.arrived(); });
const past = new PastMaps(en.scene, (x, z) => en.city.height(x, z), () => ({ x: en.rig.pose.x, z: en.rig.pose.z, mpp: en.mpp })); void past.load(); setInterval(() => { if (past.current) past.update(); }, 400);
const dayOf = () => ({ Sat: 1, Sun: 2 })[new Date(clock.now()).toLocaleDateString('en', { timeZone: CITY.tz, weekday: 'short' })] ?? 0, overlays = new Overlays(en.scene, (x, z) => en.city.height(x, z), dayOf); const overlaysFile = overlays.load(); void overlaysFile.then((any) => { if (any) overlays.sync(); });
/** what the weather is thought to be at the height looked at, where that is well above the city's own station; not from so far out that no one hill is looked at */
let aloft: { z: number; tempC?: number; snowM?: number; at?: number } | null = null;
/** what the stations nearest to where you look say, for the line under the title; not from so far out that no one place is looked at */
let nearby: { tempC?: number; place?: string; windMps?: number; windDir?: number; text?: string; at?: number } | null = null;
const builtAt = (x: number, z: number) => en.city.pick(new THREE.Ray(new THREE.Vector3(x, 9000, z), new THREE.Vector3(0, -1, 0)));
const app = new App(en, live, fleet, world, clock, { built: builtAt, aloft: () => aloft, nearby: () => nearby, linked: () => share.linked, share: () => void share.send(), mets: () => (en.city.exact ? mets : mets.filter((m) => m.id.startsWith('mountain-snow:') || live.entities.get(m.id)?.alt != null)), warmScale: () => (warm.on && warm.scale ? { ...warm.scale, since: warm.since } : null), tint, late: outdoors, radar, loop, burned, drawHood, plain: (v) => (U.uPlain.value = v ? 1 : 0), overlays: () => overlays.sync(), lines: overlays, past, future, tours }); app.learnYears(); app.hoods = en.city.meta.hoods; app.labelsOn = () => labels.on; app.setLabels = (v) => { labels.on = v; try { localStorage.setItem('lb.labels', JSON.stringify(v)); } catch { /* ignore */ } };
// a large map begins on coarse heights: what has been placed by them is placed again once the exact ones are here (what waits for those asks for them itself)
if (!en.city.exact) for (const f of [() => { metsDirty = true; wind.again(); warm.again(); burned.again(); }, () => world.invalidate(), () => { drawHood(hood, hoodBroken); tours.draw(); past.again(); overlays.again(); }, () => app.refreshPanel(true)]) en.city.whenExact(f);
fetch('/api/sources', { priority: 'low' }).then((r) => r.json()).then((l) => { app.setNames(l); setRecords(l); app.refreshPanel(false); }).catch(() => {});
// the city's own landmarks have one card, whatever stands there and however it is opened
const texts = CITY.told ? new Texts(CITY.told) : null;
const marks = (CITY.landmarks ?? []).map((m): Poi => ({ n: m.name, k: m.kind, x: m.at[0], z: -m.at[1], w: 1, layers: ['landmarks'], card: () => { if (m.more) void texts?.load(() => app.refreshPanel(true)); return landmarkCard(m, rinks.state(m.name), CITY.rocks, texts?.of(m.name), texts?.wait); } })); app.poi = [...marks];
const placed = namesOf(fetch('/city/places.json?v=' + en.city.version, { priority: 'low' })).then((d) => {
  const inside = (p: { x: number; y: number }) => inBounds(toLat(-p.y), toLon(p.x)); d.places = d.places.filter(inside); d.poi = d.poi.filter(inside);   // no labels past the edge of the map
  const port = CITY.airport, L: Place[] = [], K: Record<string, string> = { museum: 'Museum', attraction: 'Attraction', theatre: 'Theater', library: 'Library', university: 'University', college: 'College', hospital: 'Hospital', stadium: 'Stadium', park: 'Park', station: 'Station', lighthouse: 'Lighthouse', peak: 'Hill', bay: 'Water', monument: 'Monument', memorial: 'Memorial', fort: 'Fort', aerodrome: 'Airport', terminal: 'Airport terminal', place_of_worship: 'Place of worship', hotel: 'Hotel', artwork: 'Public art', townhall: 'City or town hall', courthouse: 'Courthouse' };
  app.poi = d.poi.map((p: any): Poi => ({ n: p.n, k: K[p.k.split('=')[1]] ?? p.k.split('=')[1].replace(/_/g, ' ').replace(/^./, (c: string) => c.toUpperCase()), x: p.x, z: -p.y, w: p.w, from: MAP, also: p.k === 'aeroway=aerodrome' && port && Math.hypot(toX(port.lon) - p.x, toZ(port.lat) + p.y) < 3000 ? port.iata : undefined })); const { rest, kinds } = once<{ n: string; k: string; x: number; y: number }>(d.places, en.city.meta.hoods); app.hoodKinds = kinds; void gazetteer().then((g) => { if (g) app.setGazetteer(g); }); for (const p of rest) app.poi.push({ n: p.n, k: settled(p.k), x: p.x, z: -p.y, w: p.k === 'city' || p.k === 'town' ? 2 : 1, from: MAP, sort: 'area' }); app.streets = d.streets.map((s: any) => [s[0], s[1], -s[2]]); app.towns = d.places.filter((p: any) => p.k !== 'locality').map((p: any) => ({ n: p.n, x: p.x, z: -p.y, far: p.k === 'city' ? 4 : p.k === 'town' ? 2 : p.k === 'village' ? 1.3 : 1 }));
  const towns = new Set(d.places.filter((p: any) => p.k === 'city' || p.k === 'town').map((p: any) => p.n));   // an area with its town's name gives way where the town's label begins
  for (const q of en.city.meta.hoods) L.push({ n: q.n, x: q.x, z: -q.y, rank: 20 - Math.min(9, q.a / 1.2e6), cls: 'hood', lo: 0.9, hi: towns.has(q.n) ? 3 : 13, pad: 20 });
  const names = new Set(en.city.meta.hoods.map((q) => q.n)); for (const p of d.places) { if (p.n === CITY.name) L.push({ n: CITY.name, x: p.x, z: -p.y, rank: 0, cls: 'city', lo: 13, hi: 400 }); else if (p.k === 'city' || p.k === 'town') L.push({ n: p.n, x: p.x, z: -p.y, rank: p.k === 'city' ? 4 : 8, cls: p.k === 'city' ? 'city' : 'town', lo: 3, hi: p.k === 'city' ? 90 : 46 }); else if (p.k === 'island' || p.k === 'islet') L.push({ n: p.n, x: p.x, z: -p.y, rank: 26, cls: 'isl', lo: 0.6, hi: 11 }); else if (!names.has(p.n) && (p.k !== 'square' || SQUARES?.test(p.n)) && ['suburb', 'neighbourhood', 'village', 'quarter', 'square'].includes(p.k)) L.push({ n: p.n, x: p.x, z: -p.y, rank: p.k === 'suburb' ? 24 : 34, cls: 'sub', lo: 0.6, hi: p.k === 'suburb' ? 9 : 4.2 }); }
  for (const [n, x, z, hi] of CITY.labels?.water ?? []) L.push({ n, x, z, rank: 12, cls: 'water', lo: 0.8, hi });
  for (const [n, x, z, hi] of CITY.labels?.peaks ?? []) { L.push({ n, x, z, rank: 24, cls: 'peak', lo: 0, hi }); app.poi.push({ n, k: 'Mountain', x, z, w: 1, of: onPeak(n, x, z, marks) }); }
  // the city's own list of landmarks comes before the map's marks of the same places
  for (const m of CITY.landmarks ?? []) { L.push({ n: m.name, x: m.at[0], z: -m.at[1], rank: 28, cls: 'mark', lo: 0, hi: m.km ?? 2.5, pad: 10 }); app.poi = app.poi.filter((p) => p.n !== m.name || Math.hypot(p.x - m.at[0], p.z + m.at[1]) > 200); } app.poi.push(...marks);
  const top = d.poi.filter((p: any) => p.w && /museum|attraction|stadium|university|library|monument|lighthouse|theatre|park|fort|ship|castle|terminal|zoo|aquarium|college/.test(p.k)).sort((a: any, b: any) => b.a - a.a); const seen = new Set<string>(); let i = 0; for (const p of top) { if (seen.has(p.n) || p.n.length > 34) continue; seen.add(p.n); L.push({ n: p.n, x: p.x, z: -p.y, rank: 40 + i++ * 0.01, cls: 'mark', lo: 0, hi: p.a > 60000 ? 4 : p.a > 6000 ? 2.2 : 1.1, pad: 14 }); if (i > 1400) break; }
  void skiFile.then((f) => {
    if (!f) return; const once = new Map<string, number[][]>();
    layer('lifts').n = f.lifts.filter((l) => l.n).length; layer('runs').n = new Set(f.runs.map((r) => r.n).filter(Boolean)).size;
    for (const l of f.lifts) if (l.n) { const m = l.p[l.p.length >> 1]; L.push({ n: l.n, x: m[0], z: -m[1], rank: 30, cls: 'lift', lo: 0, hi: 7, when: () => !!layer('lifts')?.on }); app.poi.push({ n: l.n, k: liftKind(l), x: m[0], z: -m[1], w: 1, sort: 'lift', layers: ['lifts'], ...(CITY.cards ? { from: MAP.slice(0, 1), drawn: 'What moves on it is simulated: nobody publishes which lifts are turning.' } : {}) }); }
    for (const r of f.runs) { if (!r.n) continue; const i = Math.floor(r.p.length / 4) * 2, x = r.p[i], z = -r.p[i + 1], had = once.get(r.n) ?? []; if (had.some(([a, b]) => Math.hypot(a - x, b - z) < 8000)) continue; once.set(r.n, [...had, [x, z]]);   // two hills may each have a run of one name
      if (!r.g) L.push({ n: r.n, x, z, rank: 44 + r.d * 0.1, cls: 'run r' + r.d, lo: 0, hi: 3.4, when: () => !!layer('runs')?.on }); app.poi.push({ n: r.n, k: `Ski run, ${GRADE[r.d] ?? ''}${r.g ? ', gladed' : ''}${r.l ? ', lit at night' : ''}`, x, z, w: 0, sort: 'run', layers: ['runs'], ...(CITY.cards ? { from: MAP.slice(0, 1) } : {}) }); }
    labels.set(L); app.arrived();
  });
  outdoors.found = () => { spots(); app.arrived(); };
  void outdoorsFile.then((f) => {
    if (!f) return; outdoors.join(marks); app.poi = app.poi.filter((p) => p.card || !outdoors.replaces(p)); app.poi.push(...outdoors.poi());   // the same place, with more to say
    L.push(...outdoors.names().filter((q) => !L.some((p) => p.n === q.n && p.cls === 'mark' && Math.hypot(p.x - q.x, p.z - q.z) < 400))); spots(); labels.set(L); app.arrived();
  });
  overlays.naming((l) => { for (const q of l) L.push({ n: q.n, x: q.x, z: q.z, rank: 11, cls: 'mark', lo: 0, hi: 400, pad: 10, when: () => !!layer(q.layer)?.on }); labels.set(L); });
  void playFile.then((f) => {
    if (!f) return; play.join(marks); app.poi.push(...play.poi()); L.push(...play.names()); spots(); app.lists.push({ title: 'Play parks', items: play.list() }); labels.set(L); app.arrived();
  });
  void golfFile.then((f) => {
    if (!f) return; app.poi = app.poi.filter((p) => p.k !== 'Golf course'); layer('golf').n = f.length;
    const P = f.map((l): Poi => ({ n: l.n, k: l.kind, x: l.x, z: l.z, w: 1, also: 'golf course', layers: ['golf'], card: () => golf.card(l) })); app.poi.push(...P);
    f.forEach((l) => L.push({ n: l.n, x: l.x, z: l.z, rank: 21 - Math.min(3, (l.c?.a ?? 0) / 50), cls: 'golf', lo: 0, hi: (l.c?.a ?? 0) > 60 ? 15 : (l.c?.a ?? 0) > 30 ? 11 : 6, when: () => !!layer('golf')?.on }));
    app.lists.push({ title: 'Golf', items: f.map((l, i) => [P[i], l.f?.closed ? 'closed' : l.f?.parts ? `${l.f.parts.reduce((s, q) => s + (q.holes ?? 0), 0)} holes` : [l.f?.holes ? `${l.f.holes} holes` : l.f?.k?.toLowerCase(), l.f?.par ? `par ${String(l.f.par).split(',')[0]}` : ''].filter(Boolean).join(', ')]) }); labels.set(L); app.arrived();
  });
  for (const s of d.streets) if (s[0].length < 26) L.push({ n: s[0], x: s[1], z: -s[2], rank: 70, cls: 'st', lo: 0, hi: 0.75 }); labels.set(L); app.arrived();
}).catch(() => {});
live.onEntity.push((e) => { if (clock.isLive) fleet.set(e); }); live.onDrop.push((id) => { if (clock.isLive) fleet.drop(id); }); live.onEnv.push((k) => { if (k === 'radar') radar(); });
fleet.show = (t) => { const l = layerOfEntity(t.e); return !l || l.on || t.e.id === fleet.selected; };
/** what the address and a link may say of a view: not where the visitor is */
const mayTell = (p: Pose): Pose => locate?.kept.told(p, readLink(location.hash)?.view, OPENING) ?? p;
/** ends whatever tool has the map; the tools come further down */ let putAway = () => {};
const share: Share = new Share(app, { en, live, clock, tours, built: builtAt, told: (p) => mayTell(p), clear: () => { app.uncover(); scout.end(false); putAway(); }, late: (sort) => outdoors.want(sort, true), named: Promise.all([placed, skiFile, outdoorsFile, playFile, golfFile, toursFile, overlaysFile, burnedFile]).then(() => new Promise((r) => setTimeout(r))) }); { const now = location.hash !== came && readLink(location.hash); if (now) share.open(now, true); else if (link) share.open(link); }   // another link may have come while the city loaded
app.keeps(() => share.chosen(), (l) => share.gone(l), (id) => share.bring(id));
// where the visitor is, once they press for it: main.ts and share.ts only ask it which views would tell that
const locate = CITY.locate ? new Locate({ en, tell: (s, ms) => share.say(s, ms, undefined, 'b-here'), pass: (s) => app.say(s), open: () => app.isOpen('here'), toggle: () => app.toggle('here'), near: (x, z, n) => app.placesNear(x, z, n), area: (x, z) => app.areaOf(x, z), doing: () => app.doing(), go: (t) => { app.close(); t.open(); } }) : null; if (locate) en.unseen.push(locate['ring']); /* round the visitor's own position: never in a picture */
if (locate) { app.locates(locate); document.body.insertBefore(locate.dot, document.getElementById('ui')); }
/** the map by itself, for a tool or a flight */
const clearFor = () => { if (tours.current) app.tour(null, 0); if (app.ambient) app.setAmbient(false); app.close(); app.select(null); world.hover = fleet.hover = null; canvas.title = ''; canvas.classList.remove('hit', 'named'); };
// measuring, in the page alone; it takes the presses on the map for itself while it is on
const measure = CITY.measure ? new Measure({ en, rule: CITY.measure, name: CITY.title ?? CITY.name, clear: () => { flights?.end(); clearFor(); }, busy: () => app.busy, hood: (x, z) => app.hoodAt(x, z), foot: (el) => app.footed(el) }) : null;
if (measure) { app.tool(measure.button); en.onFrame.push(() => measure.update()); }
const flights = CITY.flights ? new Flights({ en, clear: () => { const at = { ...en.rig.goal }; measure?.end(); clearFor(); en.rig.onLeave?.(at); }, busy: () => app.busy || !!document.querySelector('dialog[open]'), over: () => !!tours.current || document.body.matches('.scouting,.ambient,.measuring'), foot: (el) => app.footed(el) }) : null;
if (flights) { app.flies(flights); en.onFrame.push((dt) => flights.update(dt)); }
// a picture of the view to take home; it is made here and sent nowhere
const postcard = CITY.postcard ? new Postcard({ en, name: () => app.viewName(), also: () => overlays.credits(), light: () => previewOf(clock), at: () => clock.now(), past: () => !clock.isLive, year: () => app.year, tells: () => !!locate && (locate.kept.tells(en.rig.pose) || locate.kept.tells(en.rig.goal)), say: (s) => share.say(s, 9000, undefined, 'b-postcard'), before: () => { flights?.pause(); measure?.end(); if (!tours.current) app.close(); } }) : null;
if (postcard) app.tool(postcard.button); putAway = () => { flights?.end(); measure?.end(); };
live.start(); void fleet.load().then(() => { if (fleet.tracksFile && (CITY.transit ?? []).some((f) => f.rails?.wire)) { const w = new Wire(en, fleet.tracksFile); en.onFrame.push(() => w.update()); } return fleet.prefill(); }).catch(() => {});

// -------------------------------------------------------------- the world follows the data
const S = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }; const cur = { snow: new Float32Array(SLOTS), frost: new Float32Array(SLOTS), wet: 0, cloud: 0.3, precip: 0, snowf: 0, vis: 16000 };
/** a look at another season is a look at a fair day in it, whatever falls today */
const FINE = { wx: 'clear', precipMmH: 0, rainMmH: 0, snowMmH: 0, cloud: 0.2, visibilityM: 24000 };
const PREV: Record<string, any> = { snow: { wx: 'snow', snowMmH: 3, precipMmH: 2, cloud: 0.72, visibilityM: 11000, snowDepthM: 0.15, tempC: -3, windMps: 5 }, rain: { wx: 'rain', precipMmH: 5, rainMmH: 5, cloud: 1, visibilityM: 8000, tempC: 11, windMps: 7 }, fog: { wx: 'fog', visibilityM: 700, cloud: 1, tempC: 8, windMps: 1 }, spring: { ...FINE, cloud: 0.25, tempC: 14 }, summer: { ...FINE, tempC: 27 }, autumn: { ...FINE, tempC: 11 } };
let typical = 0.5; const TRAFFIC = [0.10, 0.06, 0.05, 0.05, 0.08, 0.2, 0.46, 0.78, 0.84, 0.66, 0.58, 0.6, 0.64, 0.64, 0.7, 0.8, 0.9, 0.92, 0.76, 0.58, 0.46, 0.38, 0.28, 0.18];
let skyT = 0, wasLive = true;
/** the city's one weather, with the sky and the wind of the place looked at laid over it where those are measured */
function localWeather(base: any): any {
  const F = en.rig.focus, y = en.city.height(F.x, F.z), close = !clock.preview && en.rig.pose.dist < 45000; nearby = null; if (!close) return base; const w = { ...base }; let said = clock.isLive ? live.env.get('weather')?.t : undefined;
  const skies: any[] = (clock.env('skies') as any[]) ?? []; if (skies.length > 1) { const d = (s: any) => Math.hypot(toX(s.lon) - F.x, toZ(s.lat) - F.z), s = skies.reduce((a, b) => (d(b) < d(a) ? b : a)); for (const k of ['wx', 'cloud', 'rainMmH', 'snowMmH', 'precipMmH', 'visibilityM', 'text']) w[k] = s[k]; said = s.t; }
  if (!clock.isLive) return w; const a = windAt(mets, F.x, F.z, y); if (a.sure > 0.25) { w.windMps = Math.hypot(a.u, a.v); w.windDir = ((Math.atan2(-a.u, a.v) * 180) / Math.PI + 360) % 360; }
  const c = nearest(mets, F.x, F.z, y, 'c'), v = nearest(mets.filter((m) => at10m(1, m.h) === 1), F.x, F.z, y, 'mps', 14000); if (c) nearby = { tempC: c.c, place: c.name, text: w.text, windMps: v?.mps, windDir: v?.deg, at: oldest([c.at, w.text ? said : undefined, (v?.mps ?? 0) > 2.7 ? v!.at : undefined]) }; return w;
}
function sky(dt: number) {
  const w: any = { ...localWeather(clock.weather() ?? {}), ...(clock.preview ? PREV[clock.preview] : {}) }, f: any = clock.env('forecast'), t = clock.lightTime(), k = 1 - Math.exp(-dt * 1.2); const ph = phenology(t), recent = (f?.historyDays ?? []).slice(-5).reduce((s: number, d: any) => s + (d.snowMm ?? d.snow ?? 0), 0); 
  // snow by height: the city's own station low down, and the snow stations above it (live/snow.ts). What falls is snow or rain by the warmth at the height looked at
  const mountain: SnowEnv | null = clock.preview ? null : ((clock.env('snow') as any) ?? null), z0 = w.stationM ?? CITY.airport?.groundM ?? U.uSnowY.value.x, here = en.city.height(en.rig.focus.x, en.rig.focus.z), warm = temps(w.tempC != null ? [z0, w.tempC] : null, mountain), tHere = warm ? warm(Math.max(here, z0)) : (w.tempC ?? 5);
  const falling = (w.precipMmH ?? 0) > 0 || (w.snowMmH ?? 0) > 0 || w.wx === 'snow' || w.wx === 'rain', snowingLow = (w.snowMmH ?? 0) > 0 || w.wx === 'snow', snowing = snowingLow || (falling && here > z0 + 150 && tHere < 0.5);
  const lying = Math.max(w.snowDepthM ?? 0, snowingLow && (w.tempC ?? 5) < 1 ? 0.006 : 0, (w.snowDepthM ?? 0) > 0 ? Math.min(0.02, recent / 1000) : 0), depth: Curve = clock.preview === 'snow' ? (z) => 0.15 + Math.max(0, z - z0) * 0.0009 : clock.preview ? () => 0 : depths([z0, lying], mountain), frost = curve((clock.preview === 'snow' ? [[z0, 60], [z0 + 1000, 500]] : clock.preview ? [] : mountain?.frost ?? []) as [number, number][]);
  const read = newest(mountain?.stations), gone = read != null && clock.now() - read > OLD_SNOW;   // too old for a figure; what is drawn stays
  aloft = en.city.exact && mountain?.stations?.length && here > z0 + 200 && !en.rig.follow && en.rig.pose.dist < 40000 ? { z: here, tempC: warm && !gone ? tHere : undefined, snowM: gone ? undefined : depth(here), at: read } : null;
  if (en.city.top) { const y0 = Math.max(en.city.base, CITY.lake?.level ?? 0), step = Math.max(20, (en.city.top - y0) / (SLOTS - 1)), ez = 1 - Math.exp(-dt * 1.2); U.uSnowY.value.set(y0, step); for (let i = 0; i < SLOTS; i++) { cur.snow[i] += (depth(y0 + step * i) - cur.snow[i]) * ez; cur.frost[i] += (Math.max(0, frost?.(y0 + step * i) ?? 0) - cur.frost[i]) * ez; } U.uSnowAt.value.set(cur.snow); U.uFrost.value.set(cur.frost); }
  const pr = w.precipMmH ?? 0, wet = snowing ? 0.25 : Math.min(1, pr > 0 ? 0.55 + pr * 0.15 : w.wx === 'rain' || w.wx === 'thunder' ? 0.5 : 0);
  cur.wet += (wet - cur.wet) * (wet > cur.wet ? k : k * 0.15); cur.cloud += ((w.cloud ?? 0.3) - cur.cloud) * k; cur.vis += ((w.visibilityM ?? 16000) - cur.vis) * k; const season = clock.preview === 'spring' ? { leaf: 0.7, autumn: 0, spring: 1, grass: 0.9 } : clock.preview === 'summer' ? { leaf: 1, autumn: 0, spring: 0, grass: 1 } : clock.preview === 'autumn' ? { leaf: 0.95, autumn: 1, spring: 0, grass: 0.8 } : clock.preview === 'snow' ? { leaf: 0, autumn: 1, spring: 0, grass: 0.2 } : ph;
  const s = applySky(t, { ...w, cloud: cur.cloud, visibilityM: cur.vis }, { ...season, wet: cur.wet, bloom: clock.preview === 'spring' ? (CITY.blossom ? 1 : 0) : season === ph ? blossom(t) : 0 }); en.night = s.night; en.soft = 1 - S(-1, 9, s.alt); en.exposure = 1.16 + 0.55 * (1 - S(2, 30, s.alt)) + 0.2 * S(0, -10, s.alt) + 0.3 * S(-6, 1, s.alt) * (1 - S(6, 18, s.alt)); U.uHour.value = hourIn(t); weather.rain = snowing ? 0 : Math.min(1, pr > 0 ? 0.25 + pr * 0.11 : w.wx === 'rain' || w.wx === 'thunder' ? 0.22 : 0); weather.snow = snowing ? Math.min(1, 0.25 + (w.snowMmH ?? 0.5) * 0.2) : 0; const lt: any = clock.env('lightning'); weather.lightning = clock.preview ? 0 : w.wx === 'thunder' || lt?.active ? 1 : 0; const tide: any = clock.env('tide'); U.uTide.value += ((tide?.levelMsl ?? CITY.lake?.level ?? 0) - U.uTide.value) * k; const sea: any = clock.env('sea'); if (sea?.waveM != null && !clock.preview) U.uWave.value = Math.min(1, U.uWave.value * 0.5 + sea.waveM * 0.2);
  // representative traffic volume: typical curve by hour, pulled toward observed road speeds when a feed provides them
  const hr = hourIn(clock.now()), i = Math.floor(hr), base = TRAFFIC[i % 24] + (TRAFFIC[(i + 1) % 24] - TRAFFIC[i % 24]) * (hr - i), dow = new Date(clock.now()).getDay(); typical += (base * (dow === 0 || dow === 6 ? 0.78 : 1) - typical) * k; let obs = 0, n = 0; for (const e of live.entities.values()) if (e.kind === 'roadsegment' && typeof e.props.ratio === 'number') { obs += e.props.ratio as number; n++; } U.uTraffic.value = n > 5 ? typical * 0.5 + (1.15 - obs / n) * 0.6 : typical; traffic.on = !!layer('traffic')?.on; U.uXray.value += (fleet.xray - U.uXray.value) * (1 - Math.exp(-dt * 4)); weather.update(dt, w);
}
en.onFrame.push((dt, now) => { clock.tick(dt); if (clock.isLive !== wasLive) { wasLive = clock.isLive; radar(); } readMets(now); sky(dt); fleet.update(now, dt, live.skew); traffic.update(dt); world.update(dt); wind.update(dt, en.night); warm.update(dt); burned.update(dt); loop.update(dt); overlays.update(en.mpp); hoodDashes(); chips.update(world.shown, en.rig.pose.az, canvas.clientWidth, canvas.clientHeight, clock.isLive && !clock.preview && en.mpp < 60, world.selected, live.now()); labels.update(); app.tick(now); locate?.update(); if ((en.city.loadedOnce || (now > 6500 && en.city.stats().tiles >= 45)) && !boot.classList.contains('out')) openUp(7); else if (!boot.classList.contains('out')) prog(live.connected ? 'Building the city' : 'Finding everyone', 0.5 + 0.5 * Math.min(1, en.city.stats().tiles / 70)); if (now - skyT > 1500) { skyT = now; const n = viewText(mayTell(en.rig.goal)); if (n !== location.hash && !share.keeps(n) && !app.ambient && !scout.on && boot.classList.contains('out')) history.replaceState(null, '', n); } });
// Dismissing the loading screen and landing the opening view are one step. When tiles are slow, the 15 s
// fallback used to drop the screen alone, leaving the camera at its pulled-back start and the welcome unshown.
function openUp(flySeconds: number) {
  boot.classList.add('out'); setTimeout(() => boot.remove(), 1400);
  if (!share.linked) en.rig.flyTo(OPENING, flySeconds, true);
  setTimeout(() => app.welcome(), CITY.text?.notice ? 0 : share.linked ? 2500 : 5200);
}
setTimeout(() => { if (!boot.classList.contains('out')) openUp(2.5); }, 15000);

// -------------------------------------------------------------- pointing at things
const at = (e: PointerEvent | MouseEvent) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; }; let hov = 0;
canvas.addEventListener('pointermove', (e) => { if (e.buttons || scout.on || performance.now() - hov < 40) return; hov = performance.now(); const [x, y] = at(e), m = world.pick(x, y), t = m ? null : fleet.pick(x, y, en.rig.cam, canvas.clientWidth, canvas.clientHeight); world.hover = m?.id ?? null; fleet.hover = t?.e.id ?? null; canvas.classList.toggle('hit', !!(m || t)); canvas.title = m ? (m.ev?.title ?? m.e?.label ?? m.spot?.n ?? '') : t ? t.e.label : ''; });
/** The place with a card whose name is written under the pointer, or near it: a finger is given more room. Names are the last thing asked about, after whatever stands there. */
const told = (p: Place) => cardFor(app.poi, p.n, p.x, p.z) ?? (p.cls === 'peak' ? app.poi.find((q) => q.of && q.n === p.n && q.x === p.x && q.z === p.z)?.of : null) ?? app.lakeAt(p.n, p.x, p.z), named = (x: number, y: number) => { const p = labels.at(x, y, matchMedia('(pointer: coarse)').matches ? 15 : 5, (q) => !!told(q)); return p && told(p); };
canvas.addEventListener('pointermove', (e) => { if (!e.buttons && !scout.on) canvas.classList.toggle('named', !!named(...at(e))); });
canvas.addEventListener('click', (e) => { if (scout.on) return; if (!en.rig.wasDrag && locate?.hit(...at(e), matchMedia('(pointer: coarse)').matches ? 22 : 15)) locate.openList(); else if (!en.rig.wasDrag) {
  const run = ++presses, covered = app.covers, t = treesAt(e), tree = () => { const q = treesAt(e); return !!q && !!cityTrees!.hit(q.ray.origin, q.ray.direction, q.g, (a, b) => en.city.height(a, b), treeUniforms.uCut.value); };
  // what the visitor is at: from the press on, but for the selection, which the press itself may take away; that from when the page says that it is looking
  const at0 = () => JSON.stringify([en.rig.goal, app.doing().split('|').slice(0, 3), measure?.on, scout.on]), was = at0(); let doing: string | null = null;
  void pressed(t && cityTrees!.want(t.g, t.ray.direction), { open: () => app.tap(e.clientX, e.clientY, en.city.ground(en.rig.ray(e.clientX, e.clientY)), () => choose(e)), empty: () => !app.sel && !covered /* it only put a panel away */, still: () => run === presses && (doing === null || (doing === app.doing() && was === at0())), found: tree, looking: () => { if (was !== at0()) { presses++; return; } doing = app.doing(); app.say('Looking up the trees here'); }, none: () => { const q = treesAt(e); app.say(q && cityTrees!.knows(q.g, q.ray.direction) ? 'No tree found here' : 'The list of trees could not be had'); } });
} });
/** What a press opens where things lie over one another: the order is in ui/pick.ts. Close to the ground, the first press in a square of the city's trees waits a moment for their list, and tries again if it comes late (live/citytrees.ts). */
const cityTrees = CITY.treelist ? new CityTrees() : null; let presses = 0;
const treesAt = (e: MouseEvent) => { if (!cityTrees || !layer('trees')?.on || en.mpp > 0.8) return null; const ray = en.rig.ray(e.clientX, e.clientY), g = en.city.ground(ray); return g && { ray, g }; };
const choose = (e: MouseEvent) => {
  const [x, y] = at(e), covers = app.covers; if (covers) app.close(); const ray = en.mpp < 5 ? en.rig.ray(e.clientX, e.clientY) : null, ground = () => en.city.ground(en.rig.ray(e.clientX, e.clientY));
  const q = pick({
    mark: () => world.pick(x, y), vehicle: () => fleet.pick(x, y, en.rig.cam, canvas.clientWidth, canvas.clientHeight),
    line: () => overlays.at(x, y, en.rig.cam, canvas.clientWidth, canvas.clientHeight, matchMedia('(pointer: coarse)').matches ? 13 : 6),
    building: () => { const b = ray && en.city.pick(ray); return b && { ...b, dist: ray!.origin.distanceTo(b.point) }; }, planned: () => ray && future.pick(ray), name: () => named(x, y),
    tree: () => { const t = treesAt(e), h = t && cityTrees!.hit(t.ray.origin, t.ray.direction, t.g, (a, b) => en.city.height(a, b), treeUniforms.uCut.value); return h && { ...h, poi: cityTrees!.card(h.trees)! }; },
    course: () => { const g = layer('golf')?.on && en.mpp < 14 ? ground() : null, l = g && golf.hit(g.x, g.z); return l && app.poi.find((p) => p.card && p.x === l.x && p.z === l.z); },
    trail: () => { const w = en.mpp < 60 ? ground() : null; return w && outdoors.trailAt(w.x, w.z, Math.max(4, en.mpp * 9)); },
  }, covers);
  if (!q) { if (!covers) app.select(null); return; }
  if (q.what === 'mark') { const m = q.hit, c = m.spot ? outdoors.card(m.id) ?? play.card(m.id) : null; app.select(m.spot ? c && { t: 'place', poi: c } : { t: m.ev ? 'event' : 'entity', id: m.id }); }
  else if (q.what === 'vehicle') app.select({ t: 'entity', id: q.hit.e.id });
  else if (q.what === 'planned') { const { m } = q.hit; app.select({ t: 'building', name: m.n, x: (m.b[0] + m.b[2]) / 2, z: (m.b[1] + m.b[3]) / 2, top: m.b[5], base: m.b[4], kick: m.s ? 'Under construction' : 'Approved, not yet built', prov: future.credit ? `Form: ${future.credit}` : undefined, rec: { d: m.p } }); }
  else if (q.what === 'building') { const b = q.hit; app.select({ t: 'building', id: b.id, name: b.name, x: b.x, z: b.z, top: b.top, base: b.base }); }
  else if (q.what === 'tree') app.select({ t: 'place', poi: q.hit.poi });
  else app.select({ t: 'place', poi: q.hit });
};
canvas.addEventListener('dblclick', (e) => { if (scout.on) return; const p = en.city.ground(en.rig.ray(e.clientX, e.clientY)); const [x, y] = at(e), t = fleet.pick(x, y, en.rig.cam, canvas.clientWidth, canvas.clientHeight); if (t) { app.select({ t: 'entity', id: t.e.id }); app.follow(); } else if (p) en.rig.flyTo({ x: p.x, z: p.z, dist: Math.max(400, en.rig.goal.dist * 0.5) }, undefined, true); });
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (performance.now() - en.pictured < 8000) { setTimeout(() => location.reload(), 2500); return; } /* a picture was too much, not the map */ try { sessionStorage.setItem('lb.lost', String(+(sess('lost') ?? 0) + 1)); sessionStorage.removeItem('lb.force'); } catch { /* ignore */ } setTimeout(() => location.reload(), 1200); });
en.start(); (window as any).lb = { e: en, U, live, fleet, traffic, world, app, clock, labels, weather, wind, warm, chips, loop, burned, golf, outdoors, play, scout, share, locate, measure, flights, postcard };
