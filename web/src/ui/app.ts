import type { CityEvent, Entity, Observation, SourceHealth, SourceRecord } from '../../../shared/model.ts';
import { MOVING } from '../../../shared/model.ts';
import { toLat, toLon, toX, toZ } from '../../../shared/geo.ts';
import type { Engine } from '../engine/engine.ts';
import type { Live } from '../live/store.ts';
import type { Fleet, Track } from '../live/fleet.ts';
import type { World } from '../live/world.ts';
import { followDist, Legend, legendRows } from './legend.ts';
import { kindName, LAYERS, layer, layerOfEntity, layerOfEvent, nextToFollow, saveLayers, stageLayers, type Layer } from '../live/layers.ts';
import { airSpeed, altitude, areaSqFt, boatSpeed, height, LOCALE, METRIC, snowDepth, speed, temp } from '../../../shared/units.ts';
import { ago, dayKey, fDay, fTime, fWhen, h, plainText, safeUrl, svg, small } from './dom.ts';
import type { Flights } from '../live/flights.ts';
import { choices, firstCard } from './first.ts';
import { backToNow, freshen, lightPart, previewBar } from './hours.ts';
import { SavedList } from './saved.ts';
import type { Ripe } from '../live/farms.ts';
import type { Photo } from '../live/photos.ts';
import { stations } from '../live/conditions.ts';
import { Coverage, weather, type Row } from '../live/coverage.ts';
import { again, cardFor, foldName, foot, HOOD, laid, links, MAP, photoOf, ripePart, placeCard, row, type Kid, type Poi, type Telling } from './place.ts';
import { far } from '../live/outdoors.ts';
import { WATER, type LakeWater } from '../live/lakes.ts';
import { lakePart } from './lakewater.ts';
import { NEAR, type BusNear } from '../live/stops.ts';
import type { Clock } from './clock.ts';
import type { Pose } from '../engine/camera.ts';
import { DisplayOptions } from './options.ts';
import { attributionEl } from './attribution.ts';
import { FLIGHT_DELAY_MS } from '../live/flight.ts';
import { CITY, ENGINE } from '../../../shared/city.ts';
import { restsAt } from '../engine/sheet.ts';
import { recordOf, type BuildingRecord, type RecordsMeta } from '../live/records.ts';
import type { PastMaps } from '../live/pastmaps.ts';
import type { Future } from '../live/future.ts';
import type { Tours } from '../live/tours.ts';
import { toDataLayer, Watch, type How } from './track.ts';
import { beside, drains, knownBy, liveCard, plainThing, sameCard, type Thing as Shown } from './card.ts';
import { ofNotice, ofPlace, ofTelling, ofThing } from '../live/thing-trust.ts';
import { isTrace, spark } from './spark.ts';
import { instruments, readingsPanel } from './readings.ts';
import { Conditions, nearWords } from './conditions.ts';
import { coverage } from './coverage.ts';
import type { Met } from '../live/field.ts';
import { hoodNote, type Gazetteer } from './gazetteer.ts';
import type { Overlays } from '../live/overlays.ts';
import type { RadarLoop } from '../live/radar.ts';
import type { Burned } from '../live/burned.ts';
import { BurnedKey, KEY_BASIS, NetKey, RadarKey, WindKey } from './keys.ts';
import { basisMark, wordList } from './known-lines.ts';
import { feedsNow, feedTitle, feedWords, isAmber } from '../live/feeds.ts';
import { LayersPanel } from './layers-panel.ts';
import { faded, reading, told, unreached } from './age.ts';
import { titled } from './link.ts';
import { MapNav } from './compass.ts';
import { nearestOf } from './locate.ts';
import { Trail } from './back.ts';
import { type View, viewList } from './views.ts';
import { apart, fold, idOf, isReserve, mayTell, Search, shortFor, shown, type Sort, type Thing } from './search.ts';
/** as long as the second tap of a double tap may take, in ms */
const TWICE = 450;
/** how much a stop, a creek, a place to stay or a farm stand counts for beside a street (0.8) and a place (1 or more), where the words fit all of them */
const LATE: Record<string, number> = { stop: 0.5, creek: 0.9, stay: 0.7, farm: 0.7 };
const TEXT = CITY.text ?? {};
/** The signup belongs to the city's own address: a copy published somewhere else does not show it. */
const AT_HOME = (() => { if (!CITY.home) return true; try { return [new URL(CITY.home).hostname, 'localhost', '127.0.0.1'].includes(location.hostname); } catch { return false; } })();

const I = { share: 'M12 15V4M8 7.500L12 3.500l4 4M7 11H5v9h14v-9h-2', dial: 'M5 17.500a8.500 8.500 0 1 1 14 0M12 14l3.500-5M12 15.200a1.200 1.200 0 1 0 0-2.400 1.200 1.200 0 0 0 0 2.400', track: 'M12 3v3.5M12 17.5V21M3 12h3.5M17.5 12H21M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4.500 4.500', layers: 'M12 4l8 4.500-8 4.500-8-4.500zM4 13l8 4.500 8-4.500', places: 'M12 21c-4-5-6-8-6-11a6 6 0 1 1 12 0c0 3-2 6-6 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4', film: 'M4 6h16v12H4zM8 6v12M16 6v12M4 12h16', pulse: 'M3 12h4l3-7 4 14 3-7h4', x: 'M6 6l12 12M18 6L6 18', play: 'M8 5l11 7-11 7z', pause: 'M8 5v14M16 5v14', follow: 'M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 3v4M12 17v4M3 12h4M17 12h4', feed: 'M4 6h16M4 12h16M4 18h10', moon: 'M19 14a8 8 0 1 1-9-9 6.500 6.500 0 0 0 9 9z', bell: 'M6 16V11a6 6 0 1 1 12 0v5l1.500 2h-15zM10 20.500h4', info: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 11v5M12 8v.1', cog: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM8 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5' };
export type { PlaceCard, Poi } from './place.ts';
type Built = { t: 'building'; id?: string; name: string; x: number; z: number; top: number; base: number; rec?: BuildingRecord; recMeta?: RecordsMeta; /** said above the name in place of the neighbourhood */ kick?: string; /** where this shape comes from, when it is not the city's own model */ prov?: string };
export type Sel = { t: 'entity'; id: string } | { t: 'event'; id: string } | Built | { t: 'place'; poi: Poi; /** a tour stop's telling */ tell?: Telling; /** the building it is, where the map has one of its name */ b?: Built } | { t: 'obs'; id: string };
const BASIS: Record<string, string> = { observed: 'Observed', estimated: 'Estimated', scheduled: 'Scheduled, not confirmed', historical: 'Historical record', simulated: 'Simulated' };
const STAT: Record<string, string> = { IN_TRANSIT_TO: 'Next stop', STOPPED_AT: 'Stopped at', INCOMING_AT: 'Arriving at' };
const OCC: Record<string, string> = { EMPTY: 'empty', MANY_SEATS_AVAILABLE: 'many seats', FEW_SEATS_AVAILABLE: 'few seats', STANDING_ROOM_ONLY: 'standing room', CRUSHED_STANDING_ROOM_ONLY: 'packed', FULL: 'full', NOT_ACCEPTING_PASSENGERS: 'not boarding' };
const COMP = (d: number) => ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round((((d % 360) + 360) % 360) / 45) % 8];
const get = (k: string, d: any) => { try { return JSON.parse(localStorage.getItem('lb.' + k) ?? 'null') ?? d; } catch { return d; } }, put = (k: string, v: any) => { try { localStorage.setItem('lb.' + k, JSON.stringify(v)); } catch { /* private mode */ } };

interface Here { button: HTMLElement; render: (into: HTMLElement) => void; kept: { tells: (p: Pose) => boolean; mark: (p: Pose) => void } }

export class App {
  root = document.getElementById('ui')!; sel: Sel | null = null; private panel = h('aside', { class: 'panel', hidden: true, 'aria-label': 'Details' }); private drawer = h('section', { class: 'drawer', id: 'drawer', hidden: true }); private open = ''; private feedEl = h('ol', { class: 'feed' }); private clockEl = h('span', { class: 'clock' }); private dateEl = h('span', { class: 'date' }); private wxEl = h('span', { class: 'wx' }); private status = h('button', { class: 'status', title: 'Data sources', 'aria-expanded': 'false', 'aria-controls': 'drawer', onclick: () => this.toggle('sources') }); private bar = h('div', { class: 'tbar' }); private toast = h('div', { class: 'toast', role: 'status' }); poi: Poi[] = []; streets: [string, number, number][] = []; hoods: { n: string; x: number; y: number; a: number; r: [number, number][] }[] = []; /** those that are a town or a village of their own */ hoodKinds = new Map<string, string>(); ambient = false; private feedOpen: boolean = get('feed', innerWidth > 760 && innerHeight > 520); private panelT = 0; private lastPanel = ''; notify: boolean = get('notify', false); hood: string | null = null;
  constructor(private en: Engine, private live: Live, private fleet: Fleet, private world: World, private clock: Clock, private hooks: { /** the building of the map that stands at a point */ built?: (x: number, z: number) => { id: string; name: string; x: number; z: number; top: number; base: number } | null; /** the weather well above the city's own station, when that is what is being looked at: worked out between stations */ aloft?: () => { z: number; tempC?: number; snowM?: number; at?: number } | null; /** what the nearest stations say, where some are near */ nearby?: () => { tempC?: number; place?: string; windMps?: number; windDir?: number; text?: string; at?: number } | null; /** the stations the wind and warmth are worked out from */ mets?: () => Met[]; /** a link has been opened in this visit */ linked?: () => boolean; /** send a link of what is shown (share.ts) */ share?: () => void; /** the scale of the temperature laid over the land, while it is shown */ warmScale?: () => { mid: number; reach: number; since?: number } | null; tint?: (k: number) => [number, number, number]; radar: () => void; /** the radar pictures being played */ loop?: RadarLoop; /** wildfire by year */ burned?: Burned; drawHood: (r: [number, number][] | null, /** worked out by the map, so drawn as "about here" */ broken?: boolean) => void; plain: (on: boolean) => void; overlays?: () => void; /** the overlays themselves, for their key */ lines?: Overlays; past?: PastMaps; future?: Future; tours?: Tours; /** what search finds only once its lists have been fetched: asking for them, and what has come */ late?: { want: () => Promise<unknown>; /** some lists are still on their way */ busy: () => boolean; lates: () => Poi[]; /** the buses near a place, once the stops have come */ bus: (p: Poi) => BusNear | null; samples: (p: Poi) => LakeWater | null; photo: (p: Poi) => Photo | null; ripe: (p: Poi) => Ripe | null } }) {
    this.opts = new DisplayOptions(en, this.panel); this.nav = new MapNav(en.rig, en.r.domElement, (r, o) => en.city.ground(r, o), () => this.north(), () => this.goBack()); for (const [k, v] of [['role', 'region'], ['aria-label', 'The view']]) this.nav.el.setAttribute(k, v);
    const btn = (id: string, icon: string, label: string, fn?: () => void) => h('button', { class: 'ib', id: 'b-' + id, title: label, 'aria-label': label, ...(fn ? {} : { 'aria-expanded': 'false', 'aria-controls': 'drawer' }), onclick: fn ?? (() => this.toggle(id)) }, svg(icon));
    this.root.append(h('header', { class: 'mast' }, h('h1', {}, CITY.title), this.byline(), h('p', {}, this.clockEl, this.dateEl), h('p', {}, this.wxEl), this.warnEl), this.attrib(),
      h('nav', { class: 'rail', 'aria-label': 'Tools' }, btn('search', I.search, 'Search  /'), btn('layers', I.layers, 'Layers  L'), btn('places', I.places, 'Places & saved views  P'), btn('readings', I.dial, CITY.conditions ? 'Conditions now  I' : 'Instruments  I'), btn('time', I.moon, 'Time of day & playback  T'), btn('ambient', I.film, 'Ambient mode  M', () => this.setAmbient(!this.ambient)), btn('settings', I.cog, 'Settings'), btn('about', I.info, 'About  ?'), CITY.share ? btn('share', I.share, 'Share this view', () => this.hooks.share?.()) : ''),
      h('section', { class: 'feedbox', 'aria-label': 'City activity' }, h('button', { class: 'feedhead', 'aria-expanded': String(this.feedOpen), onclick: (e: Event) => { this.feedOpen = !this.feedOpen; put('feed', this.feedOpen); (e.currentTarget as HTMLElement).setAttribute('aria-expanded', String(this.feedOpen)); this.feedEl.hidden = !this.feedOpen; } }, 'City activity', h('i')), this.feedEl), h('button', { class: 'dx', 'aria-label': 'Close', onclick: () => { const from = this.opener(this.open); this.close(); from?.focus({ preventScroll: true }); } }, svg(I.x, 14)), this.drawer, this.panel, this.bar, this.status, this.keys(), CITY.compass ? this.nav.el : CITY.locate || CITY.measure || CITY.postcard ? this.corner : '', this.toast); document.getElementById('b-readings')!.hidden = !CITY.conditions;
    this.panel.setAttribute('aria-labelledby', 'panel-name'); for (const e of [this.bar, this.panel, this.drawer]) this.dock.observe(e); addEventListener('resize', () => this.stand()); this.feedEl.hidden = !this.feedOpen; live.onObs.push(() => this.renderFeed()); live.onEvents.push((a, snap) => { this.renderFeed(); if (!snap && this.notify) this.pushNotes(a); }); live.onState.push(() => this.renderStatus()); setInterval(() => { this.renderStatus(); this.renderFeed(); if (this.open === 'sources' || this.open === 'places') return; }, 15000); setInterval(() => this.renderMast(), 1000); clock.onChange.push(() => { this.conditions?.turned(); this.first?.turned(); this.renderMast(); this.renderBar(); if (this.open === 'time' && !(CITY.hours && freshen(this.drawer, clock))) this.renderTime(); }); live.onEnv.push(() => this.renderMast());
    document.getElementById('b-ambient')?.setAttribute('aria-pressed', 'false'); this.setLetters(get('letters', true) !== false); en.rig.onLeave = (p) => { if (!this.ambient && !this.hooks.tours?.current) this.leaving(p); }; en.rig.onFollowLost = () => this.refreshPanel(true); addEventListener('keydown', (e) => this.key(e)); if (CITY.cards) this.watchPress(); let idle: any; const wake = () => { document.body.classList.remove('idle'); clearTimeout(idle); if (this.ambient) idle = setTimeout(() => document.body.classList.add('idle'), 3500); }; addEventListener('pointermove', wake); addEventListener('keydown', wake); addEventListener('pointerdown', wake);
    document.addEventListener('visibilitychange', () => (document.hidden ? this.watch.pause() : this.watch.resume())); addEventListener('pagehide', () => this.watch.pause());
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && this.ambient) this.setAmbient(false); }); en.rig.onSent = () => { if (this.still || this.tapped) { this.free(); this.centre(); } }; en.rig.onUser = () => { if (this.still) this.still = 'left'; if (this.ambient) this.cineHold = performance.now() + 25000; }; this.renderMast(); this.renderBar(); this.renderStatus();
  }
  private cineHold = 0; private opts: DisplayOptions; private nav: MapNav; private trail = new Trail();
  private corner = h('div', { class: 'mapnav', role: 'region', 'aria-label': 'The view' }); private here: Here | null = null;
  /** Where am I (locate.ts): its button stands by the compass, and its drawer opens like the others. */
  /** The visitor's own list (saved.ts). */
  private saved: SavedList | null = null; keeps(what: () => { id?: string; n?: string }, gone: (ids: string[]) => string[], bring: (id: string, p: Pose) => void) {
    const again = () => { if (this.open === 'places') this.renderPlaces(); if (this.sel) this.refreshPanel(true); }, tells = (p: Pose) => !!this.here?.kept.tells(p);
    this.saved = new SavedList({ read: () => get('views', []), write: (l) => { put('views', l); return JSON.stringify(get('views', null)) === JSON.stringify(l); }, say: (t) => this.say(t), pose: () => this.en.rig.goal, near: () => this.nearName(), tells, mark: (p) => this.here?.kept.mark(p), open: () => (this.sel ? what() : null), gone, fly: (p) => this.en.rig.flyTo(p), bring: (q) => { if (this.hooks.tours?.current) this.tour(null, 0); this.close(); this.select(null); this.en.rig.flyTo(q.p); bring(q.id!, q.p); }, redraw: again });
  }
  /** A tool that works on the map itself stands with the compass and the scale. */
  tool(b: HTMLElement) { const c = CITY.compass ? this.nav.el : this.corner; c.insertBefore(b, c.children[1] ?? null); }
  /** what such a tool puts at the foot of the page: a card on a phone stands on it */ private foot: HTMLElement | null = null;
  footed(el: HTMLElement | null) { if (this.foot) this.dock.unobserve(this.foot); this.foot = el; if (el) this.dock.observe(el); this.stand(); }
  locates(l: Here) { this.here = l; (CITY.compass ? this.nav.el : this.corner).append(l.button); }
  private north() { const id = this.riding; this.riding = null; this.en.rig.north(); if (id) this.refreshPanel(true); }
  /** The map is about to go elsewhere: this is the view to come back to. */
  leaving(p: Pose = this.en.rig.goal) { this.trail.leave(p); this.nav.canBack(true); }
  /** To the view before the last flight. A tour has a Back of its own. */
  private goBack() { if (this.ambient || this.hooks.tours?.current) return; const rig = this.en.rig, p = this.trail.back(rig.goal), after = !!rig.follow; this.nav.canBack(this.trail.size > 0); if (!p) return; this.riding = null; rig.flyTo(p, undefined, true); if (after) this.refreshPanel(true); }
  say(s: string) { this.toast.textContent = s; this.toast.classList.add('on'); clearTimeout((this.toast as any).t); (this.toast as any).t = setTimeout(() => this.toast.classList.remove('on'), 2800); }
  /** A press on the map takes the keyboard from whatever had it. The next Tab goes on from the card that the press opened, or else from where the keyboard was, and not from the top of the page. Whatever is pressed or gets the keyboard in between ends that. */
  private pressed: { from: Element | null; sel: Sel | null } | null = null;
  private onward() { const p = this.pressed, name = p && this.sel !== p.sel && this.sel && !this.panel.hidden ? this.panel.querySelector('h2') : null, to = name ?? p?.from; this.pressed = null; if (to instanceof HTMLElement && to !== document.body && to.isConnected && to.getClientRects().length) to.focus({ preventScroll: true }); }
  private watchPress() {
    addEventListener('pointerdown', (e) => { this.pressed = e.target === this.en.canvas ? { from: document.activeElement === document.body && this.pressed ? this.pressed.from : document.activeElement, sel: this.sel } : null; }, true);
    addEventListener('focusin', () => { this.pressed = null; }); addEventListener('keydown', (e) => { if (e.key === 'Tab' && document.activeElement === document.body && !this.root.querySelector('.veil')) this.onward(); else if (!/^(Shift|Arrow)/.test(e.key)) this.pressed = null; });
  }
  private key(e: KeyboardEvent) { if (this.root.querySelector('.veil')) return; if ((e.target as HTMLElement).closest('input,textarea')) { if (e.key === 'Escape') this.close(); return; } if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'Escape' && this.opts.back()) return; if (!this.en.rig.letters && e.key !== 'Escape') return; const k = e.key.toLowerCase(); if (k === '/') { e.preventDefault(); this.toggle('search'); } else if (k === '?') this.toggle('about'); else if (k === 'l') this.toggle('layers'); else if (k === 'i' && (this.sensors || CITY.conditions)) this.toggle('readings'); else if (k === 'p') this.toggle('places'); else if (k === 't') this.toggle('time'); else if (k === 'm') this.setAmbient(!this.ambient); else if (k === 'h') document.body.classList.toggle('bare'); else if (k === 'u') this.underground(!this.fleet.xray); else if (k === 'n') { if (CITY.compass) this.north(); else this.en.rig.flyTo({ az: 0 }, 0.8, true); } else if (k === 'b' && CITY.compass) this.goBack(); else if (k === 'escape') { if (this.ambient) this.setAmbient(false); else if (this.open) this.close(); else this.select(null); } }
  /** Single letters and signs as commands, or not: who speaks to the computer sets them off by talking. The tools are then named without their keys. */
  private setLetters(on: boolean) { this.en.rig.letters = on; this.nav.letters(on); for (const b of this.root.querySelectorAll<HTMLElement>('.rail .ib')) { const full = (b.dataset.t ??= b.title), t = on ? full : full.replace(/ {2}.*/, ''); b.title = t; b.setAttribute('aria-label', t); } }
  underground(on: boolean) { this.fleet.xray = on ? 1 : 0; this.say(on ? 'Underground view' : 'Surface view'); }
  // ------------------------------------------------------------ masthead
  private warnEl = h('p', { class: 'nowarn', role: 'status' }); private warnWas = '';
  /** an empty map must not look like "no warnings" when nobody can tell */
  private renderWarn() {
    const w = TEXT.warnings, now = this.live.now(), u = w && this.clock.isLive ? unreached(this.live.health.get(w.source), now) : null, key = u ? `Weather warnings can’t be reached.${u.since ? ` Last answer: ${fWhen(u.since, now)}.` : ''}` : ''; if (key === this.warnWas) return; this.warnWas = key;
    this.warnEl.replaceChildren(...(u ? [key + ' ', this.a(`See ${w!.name}`, w!.url)] : []));
  }
  private renderMast() {
    const t = this.clock.now(); this.clockEl.textContent = fTime(t); this.dateEl.textContent = new Date(t).toLocaleDateString(LOCALE, { timeZone: CITY.tz, weekday: 'long', month: 'long', day: 'numeric' }); const w = this.clock.weather(), tide = this.live.get('tide'), p: string[] = [], up = this.hooks.aloft?.(); this.renderWarn(); if (up) { this.wxEl.textContent = `${up.tempC != null ? `About ${temp(up.tempC)} ` : ''}${up.snowM && up.snowM > 0.005 ? `${up.tempC != null ? 'and about' : 'About'} ${snowDepth(up.snowM)} of snow ` : ''}at ${altitude(up.z)}`.replace(/^at/, 'At') + ((up.tempC != null || up.snowM) && this.clock.isLive && told(up.at, t) ? ` · ${told(up.at, t)}` : ''); return; } const at = this.hooks.nearby?.(); if (at) { this.wxEl.textContent = [at.tempC != null ? `${temp(at.tempC)}${at.place ? ` at ${at.place}` : ''}` : '', at.text ?? '', at.windMps != null && at.windMps > 2.7 ? `${COMP(at.windDir ?? 0)} wind ${speed(at.windMps)}` : '', told(at.at, t)].filter(Boolean).join(' · '); return; } if (w?.tempC != null) p.push(temp(w.tempC)); if (w?.text) p.push(String(w.text)); else if (w?.wx) p.push(w.wx); if (w?.windMps > 5) p.push(`${COMP(w.windDir ?? 0)} wind ${speed(w.windMps)}`); if (p.length && this.clock.isLive) { const o = told(this.live.env.get('weather')?.t, t); if (o) p.push(o); } if (tide?.trend && this.clock.isLive) p.push(`tide ${tide.trend}`); this.wxEl.textContent = p.join(' · ').replace(/^(-?\d+°) · (.)/, (_m, a, b) => `${a} · ${b.toUpperCase()}`);
  }
  private radarKey: RadarKey | null = null; private burnedKey: BurnedKey | null = null; private windKey?: WindKey; private netKeys: NetKey[] = [];
  /** what is laid over the land has its key at the foot of the page */
  private keys() {
    const off = (id: string) => () => { const l = LAYERS.find((x) => x.id === id); if (l) { l.on = false; this.layerChange(); } if (this.open === 'layers') this.renderLayers(); };
    this.radarKey = this.hooks.loop ? new RadarKey(this.hooks.loop, off('radar')) : null; this.burnedKey = this.hooks.burned ? new BurnedKey(this.hooks.burned, off('burned')) : null; return h('div', { class: 'keys' }, this.radarKey?.el ?? null, (this.windKey = new WindKey(off('wind'))).el, this.warmKey, this.burnedKey?.el ?? null);
  }
  /** the keys to lines, one for each that the city's list of them has: they come with that list, after the page */
  private lineKeys() {
    const o = this.hooks.lines; if (!o) return; for (let i = this.netKeys.length; i < o.keys.length; i++) { const k = o.keys[i], q = new NetKey(o, k, () => { for (const l of LAYERS) if (l.overlay && k.ids.includes(l.overlay)) l.on = false; this.layerChange(); if (this.open === 'layers') this.renderLayers(); }); (this.netKeys.at(-1)?.el ?? this.warmKey).after(q.el); this.netKeys.push(q); } for (const q of this.netKeys) q.update();
  }
  private sensors = 0; private warmKey = h('div', { class: 'warmkey', hidden: true }); private warmWas = '';
  /** the button for the instruments appears with the first few of them, and the key to the temperature colours while they are on */
  private renderInstruments() {
    const n = this.clock.isLive ? instruments(this.live.entities.values()).length : 0; if ((n > 2) !== (this.sensors > 0) && !CITY.conditions) document.getElementById('b-readings')!.hidden = n <= 2; this.sensors = n > 2 ? n : 0;
    this.windKey?.update(!!LAYERS.find((x) => x.id === 'wind')?.on, this.hooks.mets?.().filter((m) => m.mps !== undefined).length ?? 0);
    const s = this.hooks.warmScale?.() ?? null, old = s?.since === undefined ? '' : faded(s.since, this.live.now()), key = s ? `${s.mid} ${s.reach} ${old}` : ''; if (key === this.warmWas) return; this.warmWas = key; this.warmKey.hidden = !s; if (!s) return; const at = (k: number) => temp(s.mid + k * s.reach).replace('-', '−'), t = this.hooks.tint!;
    this.warmKey.replaceChildren(h('span', {}, 'Air temperature ', basisMark(KEY_BASIS.warmth)), h('i', { style: `background:linear-gradient(90deg,${Array.from({ length: 13 }, (_, i) => `rgb(${t(i / 6 - 1).map(Math.round).join(',')})`).join(',')})` }), h('b', {}, at(-1)), h('b', {}, at(0)), h('b', {}, at(1)), old ? h('span', {}, `Oldest reading ${old} ago`) : '');
  }
  private renderStatus() { this.renderInstruments(); const f = feedsNow(this.live), s = this.status; s.className = 'status ' + (!this.live.connected ? 'off' : isAmber(f) ? 'warn' : 'ok'); s.title = feedTitle(f, this.live.now()); const moving = `${this.fleet.tracks.size.toLocaleString()} moving`, cars = layer('traffic').on ? ['street cars simulated'] : []; s.replaceChildren(h('i'), h('span', {}, !this.live.connected ? 'Reconnecting…' : (f.stopped.length ? [feedWords(f), moving, ...cars] /* what is wrong comes first */ : [moving, ...(this.sensors ? [`${this.sensors} instruments`] : []), feedWords(f), ...cars]).join(' · '))); }
  // ------------------------------------------------------------ feed
  private feedItems() {
    const now = this.clock.now(), out: { t: number; id: string; text: string; sub: string; w: number; act: () => void; c: string; icon: string }[] = []; const list = this.clock.isLive ? [...this.live.obs.values()] : this.clock.pastObs;
    for (const o of list) if (!this.hood || (o.lat != null && this.inHood(o.lon!, o.lat))) out.push({ t: o.t, id: o.id, text: o.text, sub: o.certainty === 'observed' ? '' : o.certainty === 'correlation' ? 'Coincidence in the data' : 'Inferred', w: o.weight, act: () => this.select({ t: 'obs', id: o.id }, true), c: 'o-' + o.certainty, icon: o.kind });
    for (const e of this.live.events.values()) { if (e.t > now + 60e3) continue; if (e.severity < 1 && !(this.world.isLive(e, now) && (!e.end || !e.start || e.end - e.start < 5 * 3600e3) && ['sports', 'concert', 'theater', 'festival', 'fireworks', 'parade', 'market', 'satellite-pass'].includes(e.kind))) continue; if (e.basis === 'historical' || (e.start && e.start > now + 3 * 3600e3) || (e.end && e.end < now)) continue; if (now - Math.max(e.t, e.start ?? 0) > 36 * 3600e3 && e.severity < 2) continue; const l = layerOfEvent(e); if (!l || (!l.on && e.severity < 2)) continue; if (this.hood && (e.lat == null || !this.inHood(e.lon!, e.lat))) continue; out.push({ t: Math.min(now, Math.max(e.t, e.start && e.start <= now ? e.start : 0)), id: e.id, text: e.title, sub: e.place && !e.title.includes(e.place) ? e.place : '', w: 0.3 + e.severity * 0.18 + (this.world.isLive(e, now) ? 0.1 : 0), act: () => this.select({ t: 'event', id: e.id }, true), c: 'sev' + e.severity, icon: l.icon }); }
    const seen = new Set<string>(); return out.sort((a, b) => b.w * 2.4 - (now - b.t) / 7.2e6 - (a.w * 2.4 - (now - a.t) / 7.2e6)).filter((x) => { const k = x.text.slice(0, 46); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 24).sort((a, b) => b.t - a.t);
  }
  private feedKey = '';
  renderFeed() { if (this.feedEl.hidden) return; const items = this.feedItems(), now = this.clock.now(), key = items.map((i) => i.id + i.text).join('|') + this.hood; if (key !== this.feedKey) { const had = new Set([...this.feedEl.children].map((c) => (c as any).k)); this.feedKey = key; this.feedEl.replaceChildren(...items.map((i) => { const li = h('li', { class: i.c + (had.size && !had.has(i.id) ? ' new' : '') }, h('button', { onclick: i.act }, h('time', {}, ago(now - i.t)), h('span', {}, i.text, i.sub ? h('em', {}, i.sub) : null))); (li as any).k = i.id; (li as any).ts = i.t; return li; })); if (!items.length) this.feedEl.append(h('li', { class: 'quiet' }, 'Nothing notable right now.')); const w = this.whatHood(); if (w) this.feedEl.append(h('li', { class: 'quiet' }, w)); const o = this.outlineNote(); if (o) this.feedEl.append(h('li', { class: 'quiet' }, `The outline of ${this.hood}: ${o}`)); } else for (const li of this.feedEl.children) { const tm = li.querySelector('time'); if (tm) tm.textContent = ago(now - (li as any).ts); } }
  // ------------------------------------------------------------ selection
  /** what visitors watch, for the city's Tag Manager container (see track.ts) */
  private watch = new Watch(toDataLayer);
  select(s: Sel | null, fly = false, how: How = 'map') {
    if (s?.t === 'place' && s.poi.of) s = { ...s, poi: s.poi.of };
    if (s?.t === 'building' && s.id) { const p = cardFor(this.poi, s.name, s.x, s.z); if (p) s = { t: 'place', poi: p, b: s }; }   // one place, one card, however it is opened
    const inside = this.panel.contains(document.activeElement), back = inside ? this.back : null; this.back = s ? back : null; if (this.offer) { if (s) this.offer.remove(); else this.root.append(this.offer); }
    const e = s?.t === 'entity' ? this.live.entities.get(s.id) ?? this.fleet.tracks.get(s.id)?.e : undefined;
    this.watch.start(e ? { id: e.id, kind: e.kind, label: e.label, layer: layerOfEntity(e)?.name ?? '' } : null, how);
    this.sel = s; this.fleet.selected = s?.t === 'entity' ? s.id : null; this.world.selected = s?.t === 'entity' || s?.t === 'event' ? s.id : s?.t === 'place' ? s.poi.id ?? null : null; this.world.invalidate(); this.lastPanel = ''; if (!s) { this.panel.hidden = true; this.entitle(null); if (!this.tapping) this.free(); const text = this.renderStop(); (back?.isConnected ? back : inside ? text : null)?.focus({ preventScroll: true }); if (this.en.rig.follow) this.en.rig.follow = null; return; } if (this.tapping) this.still = 'ask'; else this.free(); const p = this.where(s); if (fly && s.t === 'entity' && this.fleet.tracks.has(s.id) && MOVING.has(this.fleet.tracks.get(s.id)!.kind)) { this.follow(); } /* a moving thing is followed from the start, at its height, not flown to the ground under it */ else if (fly && p) { const d = this.en.rig.goal.dist; this.en.rig.flyTo({ x: p[0], z: p[1], dist: (s.t === 'place' && s.poi.card?.().dist) || Math.min(d, s.t === 'entity' && MOVING.has((this.live.entities.get(s.id)?.kind ?? 'other') as any) ? 1800 : 2600) }); if (s.t === 'entity' && this.fleet.tracks.has(s.id)) setTimeout(() => this.follow(), 60); } this.refreshPanel(true); this.renderStop(); this.centre();
  }
  /** Choosing something by a tap on the map. For the time of a double tap the picture stays still and the card lets a finger through, so that the second tap finds the same thing. After it the picture moves only if the card came to lie over what was tapped. */
  tap(x: number, y: number, ground: { x: number; z: number } | null, choose: () => void) {
    this.free(); this.tapped = { x, y, ground, t: performance.now(), w: innerWidth, drawer: this.covers, shift: this.en.rig.shifted }; this.root.classList.add('tapped'); clearTimeout(this.stillT); this.stillT = setTimeout(() => { this.root.classList.remove('tapped'); this.centre(); }, TWICE + 10);
    this.tapping = true; try { choose(); } finally { this.tapping = false; }
  }
  private tapping = false; private tapped: { x: number; y: number; ground: { x: number; z: number } | null; t: number; w: number; /* a panel was open, and goes */ drawer: boolean; shift: [number, number] } | null = null; private still: '' | /* the card may still cover it */ 'ask' | /* the visitor has moved the map since */ 'left' = ''; private stillT: any;
  /** The map is on its way elsewhere, or something else was chosen: where the finger was no longer counts. */
  private free() { this.still = ''; this.tapped = null; this.root.classList.remove('tapped'); }
  private where(s: Sel): [number, number] | null { if (s.t === 'entity') { const t = this.fleet.tracks.get(s.id); if (t) return [t.x, t.z]; const e = this.live.entities.get(s.id); return e ? [toX(e.lon), toZ(e.lat)] : null; } if (s.t === 'event') { const e = this.live.events.get(s.id); if (!e) return null; const v = e.props.venue ? this.world.venues.get(String(e.props.venue)) : null; return e.lat != null ? [toX(e.lon!), toZ(e.lat)] : v ? [toX(v.lon), toZ(v.lat)] : null; } if (s.t === 'obs') { const o = this.live.obs.get(s.id) ?? this.clock.pastObs.find((x) => x.id === s.id); return o?.lat != null ? [toX(o.lon!), toZ(o.lat)] : null; } return s.t === 'place' ? [s.poi.x, s.poi.z] : [s.x, s.z]; }
  // ---- ride along: the camera sits low behind a vehicle and turns as it turns, until the visitor takes the camera back
  private riding: string | null = null; private rideTimer: ReturnType<typeof setInterval> | null = null; private rideOpened = false;
  ride() {
    if (this.sel?.t !== 'entity') return; const id = this.sel.id, rig = this.en.rig, t0 = this.fleet.tracks.get(id); if (!t0) return;
    // high enough to see over the roofs beside a street; a plane or a ferry has open air and wants more room
    const air = t0.kind === 'aircraft' || t0.kind === 'helicopter', sea = t0.kind === 'ferry' || t0.kind === 'vessel';
    this.free(); rig.startFollow(() => this.fleet.pos(id)); rig.goal.dist = air ? 420 : sea ? 260 : 240; rig.goal.tilt = air ? 18 : sea ? 24 : 38; this.riding = id; this.watch.ride();
    if (!this.rideTimer) { this.en.r.domElement.addEventListener('pointerdown', () => { this.riding = null; }); this.rideTimer = setInterval(() => {
      const t = this.riding ? this.fleet.tracks.get(this.riding) : null; if (!t || !rig.follow) { if (this.riding) { this.riding = null; this.refreshPanel(true); } if (this.rideOpened) { this.rideOpened = false; this.underground(false); } return; }
      rig.goal.az = rig.pose.az + ((((t.hd - rig.pose.az) % 360) + 540) % 360) - 180;         // the short way round
      // while the vehicle is in a tunnel the ground is opened up so it can be seen, and closed again when it comes out
      const under = t.u === 1; if (under && !this.fleet.xray) { this.underground(true); this.rideOpened = true; } else if (!under && this.rideOpened) { this.rideOpened = false; this.underground(false); }
    }, 120); }
    this.refreshPanel(true); this.centre();
  }
  follow() { if (this.sel?.t !== 'entity') return; const id = this.sel.id; this.free(); this.en.rig.startFollow(() => this.fleet.pos(id)); this.en.rig.goal.dist = followDist(this.fleet.tracks.get(id)?.kind ?? '', this.en.rig.goal.dist); this.refreshPanel(true); this.centre(); }
  /** The floating legend beside the vehicle being followed (web/src/ui/legend.ts). */
  private floating = new Legend(document.body);
  private legendFor(): void {
    const id = this.en.rig.follow && this.sel?.t === 'entity' ? this.sel.id : null, t = id ? this.fleet.tracks.get(id) : undefined;
    if (!id || !t || !this.clock.isLive || !this.fleet.show(t)) { this.floating.update(null, null, this.en.rig.cam, 0, 0); return; }
    const e = this.live.entities.get(id) ?? t.e, feed = (CITY.transit ?? []).find((f) => e.source === 'transit-' + f.id || e.source === 'schedule-' + f.id);
    const rows = legendRows(e, { now: Date.now() + this.live.skew, kind: kindName(e.kind), model: t.model, delayS: e.kind === 'lightrail' && feed?.rails ? feed.rails.delayS ?? 90 : e.kind === 'aircraft' || e.kind === 'helicopter' ? FLIGHT_DELAY_MS / 1000 : undefined, note: feed?.note, coastS: t.coast != null ? t.coast / 1000 : undefined });
    this.floating.update(rows, this.fleet.pos(id), this.en.rig.cam, this.en.canvas.clientWidth, this.en.canvas.clientHeight, 18 + Math.min(60, (this.fleet.scaleOf(t, this.en.mpp) * 12) / Math.max(0.05, this.en.mpp)));
  }
  tick(now: number) { if (CITY.compass) this.nav.update(now); if (this.first && this.engaged) this.answered(); this.legendFor(); this.lineKeys(); this.radarKey?.update(this.clock.now()); this.burnedKey?.update(); if (now - this.panelT > 900) { this.panelT = now; this.refreshPanel(false); } if (this.ambient && now > this.cineHold && now > this.cineNext) this.cinematic(now); }
  private row = row;
  refreshPanel(force: boolean) {
    const s = this.sel; if (!s) return; let body: (Node | null)[] = []; if (s.t === 'entity') { const past = CITY.cards && !this.clock.isLive ? this.fleet.tracks.get(s.id)?.e : undefined, e = past ?? this.live.entities.get(s.id) ?? this.fleet.tracks.get(s.id)?.e; if (e) this.last = e; if (!e && CITY.cards) body = this.gone(s); else if (!e) { this.panel.replaceChildren(this.xbtn(), h('p', { class: 'gone' }, 'No longer reporting.')); return; } else body = this.entity(e, s); } else if (s.t === 'event') { const e = this.live.events.get(s.id); if (!e) { this.select(null); return; } body = this.event(e, s); } else if (s.t === 'obs') { const o = this.live.obs.get(s.id) ?? this.clock.pastObs.find((x) => x.id === s.id); if (!o) { this.select(null); return; } body = this.obs(o, s); } else body = this.place(s);
    if (CITY.cards && (s.t === 'entity' || s.t === 'building' || (s.t === 'place' && !s.tell))) { const kick = body.find((n) => (n as HTMLElement)?.classList?.contains('kick'))?.textContent ?? '', b = s.t === 'building' ? this.saved?.button(s, 'Building', body.find((n) => (n as HTMLElement)?.tagName === 'H2')?.textContent ?? '') : this.saved?.button(s, isReserve(kick) ? '' : kick); if (b) (body.find((n) => (n as HTMLElement)?.classList?.contains('acts')) as HTMLElement | undefined)?.append(b); }
    const p = this.panel, keep = p.querySelector('.async'), key = beside(body) + (this.en.rig.follow ? 1 : 0); if (!force && key === this.lastPanel) { sameCard(p, body); return; } this.lastPanel = key; p.hidden = false;
    // the keyboard stays on the control it was on, or goes to the name when another thing has been opened from here
    const same = this.shown === s, y = p.scrollTop, inside = p.contains(document.activeElement), l = this.controls(), i = l.indexOf(document.activeElement as HTMLElement), was = l[i]?.textContent ?? ''; this.shown = s; if (!same) this.whole = false;
    p.replaceChildren(this.xbtn(), ...(body.filter(Boolean) as Node[])); const name = p.querySelector('h2'); if (name) { name.id = 'panel-name'; name.tabIndex = -1; } this.entitle(name?.textContent); p.classList.toggle('place', !!CITY.cards || s.t === 'place' || s.t === 'building'); p.classList.toggle('alive', !!CITY.cards && s.t !== 'place' && s.t !== 'building'); p.classList.toggle('built', s.t === 'building'); p.classList.toggle('told', s.t === 'place' && !!s.tell);
    const slot = p.querySelector('.async'); if (keep && (!force || (same && slot))) { if (slot) slot.replaceWith(keep); else p.append(keep); } else if (s.t === 'entity' || s.t === 'event' || s.t === 'place' || s.t === 'building') this.extra(s);
    this.fit(); p.scrollTop = force ? 0 : y; if (inside) (same && i >= 0 ? this.controls()[again(this.controls().map((b) => b.textContent ?? ''), i, was)] : name)?.focus({ preventScroll: true });
    if (s.t === 'building') this.opts.offer(s.id, () => this.sel === s);
  }
  /** the page is called after what is open, for its tab and a shared link */
  private entitle(name?: string | null) { if (CITY.share) document.title = titled(name, CITY.title); }
  /** the visitor is at something: a card, a panel, a tour, ambient mode */
  get busy() { return !!this.sel || !!this.open || this.ambient || !!this.hooks.tours?.current; }
  private shown: Sel | null = null; private controls() { return [...this.panel.querySelectorAll<HTMLElement>('button,a,input,summary')]; }
  /** On a phone the card of a place opens short, and a button opens the rest (style.css: .short and .fold). What there is to open is known once the card stands there, and again when what is near has come. */
  private whole = false;
  private fit() {
    const p = this.panel, b = p.querySelector<HTMLElement>('.fold'); if (!b) { p.classList.remove('short', 'bare'); return; }
    let name: string | null = 'Less'; if (!this.whole) { p.classList.add('short'); const say = p.querySelector('.say'); name = foldName(p.classList.contains('alive') ? p.querySelectorAll('.rest>dl .row').length > 3 || !!p.querySelector('.rest>.sparkbox') : !!p.querySelector('.rest dl'), !!p.querySelector('.rest .near'), !!say && say.scrollHeight > say.clientHeight + 2, !!p.querySelector('.foot')); }
    p.classList.toggle('short', !this.whole && !!name); p.classList.toggle('bare', !name); b.hidden = !name; b.firstElementChild!.textContent = name ?? ''; b.setAttribute('aria-expanded', String(this.whole));
  }
  /** What opened the card, when that was a drawer: it gets the keyboard back when the card closes. */
  private back: HTMLElement | null = null; private offer: HTMLElement | null = null;
  /** The bar at the foot of the screen, a tour's or the time's: on a phone a card stands on it (style.css: --dock). */
  private dock = new ResizeObserver(() => this.stand()); private stand() { const b = this.foot ?? document.getElementById('tourbar') ?? (this.bar.hidden ? null : this.bar); const high = (e: HTMLElement | null) => { const t = e?.getBoundingClientRect().height ?? 0; return t ? `${Math.ceil(t) + 8}px` : '0px'; }; document.body.style.setProperty('--dock', high(b)); /* the time's bar above a tour's */ document.body.style.setProperty('--over', high(b && b !== this.bar && !this.bar.hidden ? this.bar : null)); this.centre(); }
  /** On a phone the middle of the map is that of what a panel leaves of it, so that a place is seen beside its card, in a tour and when following a bus too. */
  private centre() {
    if (document.body.classList.contains('scouting')) return; /* a look round a playground has a bar of its own to make room for */
    const rig = this.en.rig, t = this.tapped; if (t && performance.now() < t.t + TWICE) return; /* tap() asks again */
    const e = !small() ? null : !this.drawer.hidden ? this.drawer : !this.panel.hidden ? this.panel : null, r = e?.getBoundingClientRect(), W = innerWidth, H = innerHeight; if (!r?.width) { rig.shift(0, 0); return; }
    const [x0, x1, y0, y1] = H <= 430 && W > 560 ? [0, r.left, 0, H] : e === this.drawer ? [0, W, r.bottom, H] : [0, W, 62, r.top];
    if (this.still && t && e === this.panel) {
      const stale = t.drawer || t.w !== W, hidden = t.x > x1 - 16 || t.y > y1 - 16, ask = this.still === 'ask'; if (!stale && !(ask && hidden)) { rig.shift(...t.shift); return; }
      const s = this.sel, at = s && s.t !== 'place' ? this.where(s) : null, g = at ? { x: at[0], z: at[1] } : t.ground; this.free(); if (ask && g) rig.flyTo({ x: g.x, z: g.z }, undefined, true);
    }
    rig.shift((x0 + x1 - W) / 2, (y0 + y1 - H) / 2);
  }
  /** what is open or going on, as one word to compare with what it was before */
  doing() { const s = this.sel; return [this.open, this.ambient, this.hooks.tours?.current?.id ?? '', s ? s.t + ('id' in s ? s.id : 'poi' in s ? s.poi.n : '') : ''].join('|'); }
  isOpen(id: string) { return this.open === id; }
  /** Whether a tap on the map is to put a panel away first, as on a phone. */
  get covers() { return !!this.open && small(); }
  private xbtn() { return h('button', { class: 'x', 'aria-label': 'Close', onclick: () => this.select(null) }, svg(I.x, 14)); }
  private prov(source: string, t: number, basis: string) { const now = this.clock.now(), a = now - t, hs = this.live.health.get(source); return h('p', { class: 'prov' + (basis !== 'observed' ? ' soft' : '') }, h('b', {}, BASIS[basis] ?? basis), a > -60e3 && a < 400 * 86400e3 ? ` · ${ago(a)} ago` : '', ` · ${this.srcName(source)}`, hs?.state === 'stale' || hs?.state === 'error' ? h('em', {}, ' · source not responding') : ''); }
  /** How it is known, how old that is and who says so, of one live thing; in a city without `cards` as it was. */
  private by(e: Entity | CityEvent, t = e.t, s?: Sel) { return CITY.cards ? knownBy(ofThing({ source: e.source, t, basis: e.basis, orbitH: e.props.elementsAgeH as number | undefined }, this.live, this.when()), this.clock.now(), s) : this.prov(e.source, t, e.basis); }
  private when() { return { now: this.clock.now(), replay: !this.clock.isLive }; }
  private lay(t: Shown, by: Node, whole = false) { return CITY.cards ? liveCard(t, by, whole ? undefined : () => this.unfold()) : plainThing(t, by); }
  /** a thing that was open and has gone keeps its name, and says so */
  private last: Entity | null = null; private gone(s: Extract<Sel, { t: 'entity' }>) { const e = this.last?.id === s.id ? this.last : null; return liveCard({ kick: [e ? layerOfEntity(e)?.name ?? e.kind : 'Live'], name: e?.label ?? 'Not here now', say: [h('p', {}, 'No longer reporting.')] }, e ? this.by(e, e.t, s) : knownBy(ofTelling(), 0)); }
  private unfold() { this.whole = !this.whole; this.fit(); if (!this.whole) this.panel.scrollTop = 0; }
  private names = new Map<string, string>(); private srcName(id: string) { return this.names.get(id) ?? id; } setNames(l: SourceRecord[]) { for (const r of l) this.names.set(r.id, r.name); }
  private entity(e: Entity, s: Sel): (Node | null)[] {
    const p = e.props as any, air = e.kind === 'aircraft' || e.kind === 'helicopter', mv = MOVING.has(e.kind), rows: (Node | null)[] = []; let title = e.label, kick = layerOfEntity(e)?.name ?? e.kind; const tr = this.fleet.tracks.get(e.id);
    if (air) { kick = p.typeName ?? p.type ?? (e.kind === 'helicopter' ? 'Helicopter' : 'Aircraft'); rows.push(p.from || p.to ? this.row('Route', [p.from, p.to].filter(Boolean).join(' → ')) : null, this.row('Altitude', p.onGround ? 'On the ground' : e.alt != null ? `${altitude(e.alt)}${p.vr > 1.5 ? ', climbing' : p.vr < -1.5 ? ', descending' : ''}` : null), this.row('Speed', e.speed ? airSpeed(e.speed) : null), this.row('Heading', e.heading != null ? COMP(e.heading) : null), this.row('Callsign', p.callsign !== title ? p.callsign : null)); }
    else if (e.kind === 'vessel') { kick = p.class ? `${p.class[0].toUpperCase()}${p.class.slice(1)} vessel` : 'Vessel'; rows.push(this.row('Status', p.status), this.row('Destination', p.dest), this.row('Speed', e.speed != null ? boatSpeed(e.speed) : null), this.row('Length', p.length ? `${Math.round(p.length)} m` : null)); }
    else if (mv) { kick = kindName(e.kind) ?? e.kind; title = ['Red', 'Orange', 'Blue'].includes(p.route) ? `${p.route} Line` : /^Green/.test(p.route) ? `Green Line ${p.route.slice(-1)}` : p.route === 'Mattapan' ? 'Mattapan trolley' : e.label; rows.push(this.row('Toward', p.to), this.row(STAT[p.status] ?? 'Stop', p.next ?? p.stop), this.row('Note', p.note), this.row('Crowding', OCC[p.occupancy]), this.row('Car', p.vehicle), this.row('Train', p.train), this.row('Speed', e.speed ? speed(e.speed) : null), tr?.u === 1 ? this.row('Position', 'Underground') : null); }
    else if (e.kind === 'bikeshare') { kick = TEXT.bikeshare ?? 'Bike share'; rows.push(this.row('Bikes', `${p.bikes ?? 0}${p.ebikes ? `, ${p.ebikes} electric` : ''}`), this.row('Open docks', p.docks), this.row('Status', p.status)); }
    else if (e.kind === 'station') { kick = 'Station'; rows.push(h('div', { class: 'lines' }, ...(p.names ?? p.lines ?? []).map((n: string, i: number) => h('span', { style: `--c:${/^#[0-9a-f]{3,8}$/i.test(p.colors?.[i] ?? '') ? p.colors[i] : '#777'}` }, n))), this.row('Accessible', p.accessible == null ? null : p.accessible ? 'Yes' : 'No')); }
    else { for (const r of (p.readings ?? []).slice(0, 10)) rows.push(this.row(r.name, reading(r, this.clock.now()))); for (const [k, v] of Object.entries(p)) if (!['readings', 'chip', 'color', 'image', 'url', 'layer', 'venue', 'colors', 'lines', 'names', 'modes', 'stopId', 'path', 'attribution', 'lat', 'lon'].includes(k) && (typeof v === 'string' || typeof v === 'number') && rows.length < 10) rows.push(this.row(k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()), String(v))); if (e.kind === 'gauge') rows.push(this.row('Watershed', drains(p.drains))); if (e.kind === 'venue') kick = 'Venue'; }
    // a camera may look several ways, each with its own picture
    const views = e.kind === 'camera' && Array.isArray(p.views) ? (p.views as { image: string; heading: number; t: number }[]).filter((v) => v && safeUrl(v.image)) : [], seen = views[Math.min(this.viewOf(e.id), views.length - 1)], facing = seen ? (seen.heading >= 0 ? seen.heading : undefined) : e.kind === 'camera' ? e.heading : undefined;
    if (facing != null) rows.unshift(this.row('Looking', COMP(facing)));
    const img = safeUrl(seen?.image ?? p.image), url = safeUrl(p.url), act = (label: string, on: boolean, fn: () => void, title = '') => h('button', { class: on ? 'on' : '', title, onclick: fn }, label);
    return this.lay({ kick: [kick], name: title, top: [img ? h('figure', {}, h('img', { src: '/api/img?u=' + encodeURIComponent(img) + '&t=' + Math.floor(Date.now() / 60000), alt: e.label, loading: 'lazy' }), p.attribution ? h('figcaption', {}, p.attribution) : null) : null, views.length > 1 ? h('div', { class: 'chips ways', role: 'group', 'aria-label': 'Which way to look' }, ...views.map((v, i) => act(COMP(v.heading).replace(/^./, (c) => c.toUpperCase()), v === seen, () => { this.view = { id: e.id, i }; if (this.looking === e.id) this.look(e, v.heading); this.refreshPanel(true); }))) : null], rows, parts: [isTrace(p.trace) ? spark(p.trace, Array.isArray(p.usual) ? p.usual : undefined) : null], acts: mv ? [this.en.rig.follow ? h('button', { onclick: () => { this.en.rig.follow = null; this.refreshPanel(true); } }, 'Stop following') : h('button', { class: 'pri', onclick: () => this.follow() }, 'Follow'), h('button', { onclick: () => this.ride(), title: 'Follow from just behind, turning as it turns' }, this.riding === e.id ? 'Riding' : 'Ride along'), url ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, 'More') : null] : [facing != null ? h('button', { class: 'pri', title: 'Stand where the camera stands and look where it looks', onclick: () => this.look(e, facing) }, 'Look the same way') : null, h('button', { onclick: () => { this.looking = ''; this.fly(e.lon, e.lat); } }, 'Go there'), url ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, 'More') : null], note: air ? (METRIC ? 'Altitude is compressed in the scene above 250 m.' : 'Altitude is compressed in the scene above 800 ft.') + ' Routes are community schedules and can be wrong.' : null, foot: Array.isArray(p.drains?.from) && ['The creek and the size of its watershed: ', ...links([p.drains.from])] }, this.by(e, seen?.t ?? e.t, s));
  }
  private event(e: CityEvent, s: Sel): (Node | null)[] {
    const l = layerOfEvent(e)?.id, left = l ? CITY.layers?.elsewhere?.find((q) => q.on.includes(l)) : undefined, p = e.props as any, now = this.clock.now(), url = safeUrl(e.url), when = e.start ? (p.allDay ? fDay(e.start) : fWhen(e.start, now)) + (e.end && e.end > e.start + 60e3 && e.end - e.start < 40 * 86400e3 && !p.allDay ? ` – ${dayKey(e.end) === dayKey(e.start) ? fTime(e.end) : fWhen(e.end, now)}` : '') : null; const skip = ['venue', 'path', 'polygon', 'state', 'color', 'layer', 'home', 'away', 'score', 'allDay', 'league', 'period', 'url', 'image', 'approx']; const kick = e.kind === '311' ? '311 request' : (e.kind[0].toUpperCase() + e.kind.slice(1)).replace(/-/g, ' ');
    return this.lay({ kick: [p.league ?? kick, this.world.isLive(e, now) ? h('b', { class: 'live' }, 'now') : null], name: e.title, top: [p.home && p.away && p.score ? h('p', { class: 'score' }, String(p.score), p.period ? h('em', {}, String(p.period)) : null) : null], say: [e.detail ? h('p', { class: 'detail' }, e.detail) : null], rows: [this.row('When', when), this.row('Where', e.place), ...Object.entries(p).filter(([k, v]) => !skip.includes(k) && (typeof v === 'string' || typeof v === 'number')).slice(0, 5).map(([k, v]) => this.row(k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()), String(v))), p.approx ? this.row('Location', 'Approximate by design') : null], acts: [this.where({ t: 'event', id: e.id }) ? h('button', { onclick: () => this.select({ t: 'event', id: e.id }, true) }, 'Go there') : null, url ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, 'Source') : null], note: e.kind === 'crime-report' || e.kind === 'fire-report' || e.kind === 'crash' ? 'A published record of the past, delayed and generalized. It is not an active emergency.' : null, foot: left && [`${left.say} The pages of the towns: `, ...links(left.pages)] }, this.by(e, e.t, s));
  }
  private obs(o: Observation, s: Sel): (Node | null)[] { const C = { observed: 'Observed fact', correlation: 'Correlation: these happened together. One may not have caused the other', inferred: 'Inferred explanation: a plausible guess, not a reported fact' } as const; const ev = o.evidence.map((id) => this.live.events.get(id) ?? this.live.entities.get(id)).filter(Boolean) as (CityEvent | Entity)[]; return this.lay({ kick: ['City activity'], name: o.text, as: 'obs', say: [h('p', { class: 'cert ' + o.certainty }, C[o.certainty])], parts: [ev.length ? h('div', { class: 'ev' }, h('h3', {}, 'Based on'), ...ev.slice(0, 8).map((e) => h('button', { onclick: () => this.select('title' in e ? { t: 'event', id: e.id } : { t: 'entity', id: e.id }, true) }, 'title' in e ? e.title : e.label))) : null] }, CITY.cards ? knownBy(ofNotice(o, this.live, this.when()), this.clock.now(), s) : h('p', { class: 'prov' }, `${fWhen(o.t, this.clock.now())} · ${o.sources.map((s) => this.srcName(s)).join(', ')}`), true); }
  /** What a live thing says now, inside another card: its picture or its readings, and how old they are. */
  private alive(id: string): (Node | null)[] {
    const e = this.live.entities.get(id); if (!e) return []; const p = e.props as any, img = e.kind === 'camera' ? safeUrl(p.image) : undefined;
    return [h('div', { class: 'stoplive' }, h('h3', {}, e.label), img ? h('figure', {}, h('img', { src: '/api/img?u=' + encodeURIComponent(img), alt: e.label, loading: 'lazy' }), p.attribution ? h('figcaption', {}, p.attribution) : null) : null,
      h('dl', {}, ...(p.readings ?? []).slice(0, 5).map((r: any) => this.row(r.name, reading(r, this.clock.now())))), isTrace(p.trace) ? spark(p.trace, Array.isArray(p.usual) ? p.usual : undefined) : null, this.by(e))];
  }
  private place(s: Extract<Sel, { t: 'building' | 'place' }>): (Node | null)[] {
    if (s.t === 'building') { const b = this.building(s); if (CITY.cards) return laid({ kick: [s.kick ?? b.hood ?? 'Building'], name: b.title, known: knownBy(s.kick ? ofTelling(s.prov?.replace(/^Form: /, '')) : ofPlace(['buildings'], undefined, this.live, this.live.now()), this.live.now(), s), acts: [h('button', { onclick: () => this.select(s, true) }, 'Go there')], rows: b.rows, parts: b.parts, small: foot(...b.foot) }); return [h('p', { class: 'kick' }, s.kick ?? b.hood ?? 'Building'), h('h2', {}, b.title), h('dl', {}, ...b.rows), ...b.parts, h('div', { class: 'async' }), foot(...b.foot)]; }
    const p = s.poi, card = p.card?.(), q = card && !s.b ? this.hooks.built?.(p.x, p.z) : null; if (q && q.name === p.n) { s.b = { t: 'building', id: q.id, name: q.name, x: q.x, z: q.z, top: q.top, base: q.base }; if (this.shown === s) this.learn(s, s.b); }   // its tile may come after the card
    const b = s.b ? this.building(s.b, card?.lies) : null, bus = s.tell ? null : this.hooks.late?.bus(p), lake = s.tell ? null : this.hooks.late?.samples(p), photo = s.tell ? null : this.hooks.late?.photo(p), ripe = s.tell ? null : this.hooks.late?.ripe(p);
    return placeCard(p, { go: () => this.select(s, true), done: () => this.refreshPanel(true), fold: () => this.unfold(), known: CITY.cards ? knownBy(s.tell ? ofTelling(s.tell.credit, s.tell.pages, this.live) : ofPlace(p.layers ?? ['names'], card?.from ?? p.from, this.live, this.live.now()), this.live.now(), s) : null, tell: s.tell, photo: photo && photoOf(photo), live: s.tell?.live ? this.alive(s.tell.live) : [], end: s.tell?.end ? this.tourEnd() : [], rows: b?.rows, parts: [...(b?.parts ?? []), ...(ripe ? ripePart(ripe) : []), ...(bus ? this.busPart(bus) : []), ...(lake ? lakePart(lake) : [])], foot: [...(lake ? [['For swimming, and for what must not get into a lake: ', ...links(lake.ask)]] : []), ...((card?.shape === 'representative' ? b?.foot.slice(0, -1) : b?.foot) ?? []), ...(ripe ? [['Seasons: ', ...links(ripe.from)]] : []), ...(bus ? [['Buses: ', ...links(bus.from)]] : [])] });
  }
  /** The nearest bus stop of a place: its name, how far it is and how often a bus comes. Nothing of it on reserve land (stops.ts). */
  private busPart(b: BusNear): Kid[] { return [h('h3', {}, b.title), ...b.stops.flatMap((q) => [h('button', { class: 'near', onclick: () => this.goTo(q.at) }, h('span', {}, q.at.n), h('em', {}, far(Math.round(q.m / 10) * 10))), h('p', { class: 'quiet' }, q.say)]), h('p', { class: 'quiet' }, `Of the stops on this map, in a straight line${b.stops[0].m > NEAR ? ', which may cross water: the way on foot is longer' : ''}. By the timetable: a bus may be late.`)]; }
  /** What is known of a building: for its own card, or for the card of the place it is. The last line of its small print is where its shape comes from. */
  private building(s: Built, lies = false): { title: string; hood: string | null; rows: Node[]; parts: Node[]; foot: (Node | string | null)[][] } {
    // some models are named by their address in capitals: the record's spelling of it reads better
    const r = s.rec, hood = this.hoodAt(s.x, s.z), plain = /^\d/.test(s.name) && s.name === s.name.toUpperCase() ? '' : s.name, title = plain || r?.l?.[0] || r?.h?.[0] || r?.a || s.name || 'Building', n = (v: number) => Math.round(v).toLocaleString(LOCALE);
    const link = (text: string, url?: string | null) => (url && safeUrl(url) ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, text) : text);
    const rows: (Node | null)[] = [lies ? null : this.row('Height', height(s.top - s.base)), s.base > -2 ? this.row('Ground', `${height(s.base)} above sea level`) : null];
    // a full record is long, so it is told in parts: the building, who holds it, its past, its energy and what is planned
    const parts: [string, (Node | null)[]][] = [];
    if (r) {
      const hid = r.h?.[4], hurl = hid && s.recMeta?.links?.h ? s.recMeta.links.h.replace('{id}', encodeURIComponent(hid)) : null, e = r.e, d = r.d, yr = s.recMeta?.year ? ` (${s.recMeta.year})` : '';
      rows.unshift(
        r.a && r.a !== title ? this.row('Address', r.a) : null,
        this.row('Built', r.y ? `${r.c ? 'c. ' : ''}${r.y}${r.m ? `, remodelled ${r.m}` : ''}` : r.h?.[1] ? `${r.h[1]}` : null),
        this.row('Use', r.u ? `${r.u}${r.n ? `, ${n(r.n)} home${r.n === 1 ? '' : 's'}` : ''}` : null),
        this.row('Type', r.t), this.row('Floors', r.f), this.row('Floor area', r.s ? areaSqFt(r.s) : null),
        r.r ? this.row('Rooms', [r.r[0] ? `${r.r[0]} bedroom${r.r[0] === 1 ? '' : 's'}` : null, r.r[1] || r.r[2] ? `${r.r[1] + r.r[2] / 2} bath${r.r[1] + r.r[2] / 2 === 1 ? '' : 's'}` : null].filter(Boolean).join(', ')) : null,
        this.row('Walls', r.w), this.row('Heating', r.q));
      parts.push(['Ownership', [
        this.row('Owner', r.o),
        r.v ? this.row(`Assessed${yr}`, `$${n(r.v[0])}${r.v[1] && r.v[2] ? ` · land $${n(r.v[1])}, building $${n(r.v[2])}` : ''}`) : null,
        r.x ? this.row(`Tax${yr}`, `$${n(r.x)}`) : null]]);
      parts.push(['History', [
        r.l ? this.row('Landmark', h('span', {}, link(r.l[0], r.l[3]), `${/pending/i.test(r.l[1]) ? ', pending' : ''}${r.l[2] ? `, designated ${r.l[2]}` : ''}`)) : null,
        r.h && (r.h[0] || r.h[2] || r.h[3]) ? this.row('Inventory', h('span', {}, link([r.h[0] && r.h[0] !== title ? r.h[0] : null, r.h[2], r.h[1] && r.h[1] !== r.y ? `built ${r.h[1]}` : null].filter(Boolean).join(' · ') || 'Inventory record', hurl))) : null,
        r.h?.[3] ? this.row('By', r.h[3]) : null,
        r.h?.[5] ? this.row('Listed', r.h[5]) : null]]);
      parts.push([e ? 'Energy and plans' : 'Plans', [
        e && (e[3] != null || e[2] != null) ? this.row('Energy', [e[3] != null ? `${n(e[3])} t CO₂e${e[0] ? ` in ${e[0]}` : ''}` : null, e[2] != null ? `${e[2]} kBtu per sq ft` : null, e[4] ? `Energy Star ${e[4]}` : null].filter(Boolean).join(' · ')) : null,
        d ? this.row(/complete/i.test(d[1]) ? 'Project' : 'Planned', h('span', {}, link(d[0], d[2]), [d[1] ? `, ${d[1].toLowerCase()}` : '', d[3] ? `, ${n(d[3])} homes` : '', d[4] ? `, ${areaSqFt(d[4])}` : ''].join(''))) : null]]);
    }
    const src = r && s.recMeta?.sources ? [...new Set((['y', 'e', 'l', 'd', 'h'] as const).filter((k) => (k === 'y' ? true : r[k])).map((k) => s.recMeta!.sources![k]).filter(Boolean))] : [];
    return { title, hood, rows: rows.filter(Boolean) as Node[], parts: parts.filter(([, l]) => l.some(Boolean)).flatMap(([name, l]) => [h('h3', { class: 'part' }, name), h('dl', {}, ...(l.filter(Boolean) as Node[]))]), foot: [
      src.length ? [`Record: ${src.join('; ')}.${s.recMeta?.by === 'parcel' ? ' Kept by lot, so every building on the lot shows the same record.' : ''}`] : [],
      [s.prov ?? (TEXT.buildingCore && hood ? TEXT.buildingCore : TEXT.buildingRest ?? 'Footprint: OpenStreetMap and Overture. Height: recorded where known, otherwise estimated from the kind of building')]] };
  }
  /** What Wikipedia says about the building on a card, with its picture, each credited as their licences ask. */
  private async wiki(w: NonNullable<BuildingRecord['wk']>, box: HTMLElement, still: () => boolean) {
    try {
      const r = await fetch(`/city/wiki/${w[0]}.json`); if (!r.ok || !still() || !box.isConnected) return;
      const d = (await r.json()) as { name: string | null; text: string | null; about: string | null; url: string | null; picture: boolean; by: string | null; licence: string | null; page: string | null };
      const a = (text: string, href: string | null) => (href && safeUrl(href) ? h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, text) : text);
      box.prepend(h('div', { class: 'wiki' }, h('h3', {}, d.text ? 'From Wikipedia' : 'On Wikimedia Commons'),
        d.picture ? h('figure', {}, h('img', { src: `/city/wiki/${w[0]}.jpg`, alt: d.name ?? w[1], loading: 'lazy', onerror: (e: Event) => (e.target as HTMLElement).closest('figure')?.remove() }), h('figcaption', {}, a(['Picture', d.by ? `: ${d.by}` : '', d.licence ? `, ${d.licence}` : ''].join(''), d.page))) : null,
        d.text ? h('p', { class: 'stoptext' }, d.text) : null,
        d.url ? h('p', { class: 'credits' }, a(`Read “${d.name ?? w[1]}” on Wikipedia`, d.url), ' · text under CC BY-SA 4.0') : null));
    } catch { /* the card stands without it */ }
  }
  private async extra(s: Sel) {
    const p = this.where(s); if (!p || s.t === 'obs') return; const box = this.panel.querySelector<HTMLElement>('.async') ?? h('div', { class: 'async' }); if (!box.isConnected) this.panel.append(box);
    if (s.t === 'building') this.learn(s, s); else if (s.t === 'place' && s.b) this.learn(s, s.b); const e = s.t === 'entity' ? this.live.entities.get(s.id) : null;
    if (e?.kind === 'station' && e.props.stopId) { const draw = async () => { if (!box.isConnected) return; try { const r = await fetch('/api/predictions?stop=' + encodeURIComponent(String(e.props.stopId))); if (r.ok) { const l = (await r.json()) as any[]; box.replaceChildren(h('h3', {}, 'Departures'), ...(l.length ? l.slice(0, 9).map((x) => h('div', { class: 'dep' }, h('i', { style: `--c:${/^#[0-9a-f]{3,8}$/i.test(x.color ?? '') ? x.color : '#888'}` }), h('span', {}, x.headsign ?? x.route), h('b', { class: x.basis === 'scheduled' ? 'sch' : '', title: x.basis === 'scheduled' ? 'Timetable only' : 'Predicted' }, x.status ? h('em', {}, x.status) : null, x.minutes == null ? '' : x.minutes <= 0 ? 'now' : x.minutes < 60 ? `${x.minutes} min` : fTime(x.t ?? Date.now() + x.minutes * 60000)))) : [h('p', { class: 'quiet' }, 'No departures predicted.')])); } } catch { /* shown on next refresh */ } setTimeout(draw, 30000); }; void draw(); return; }
    if (e && MOVING.has(e.kind)) return; const vk = e?.kind === 'venue' ? String(e.props.venue) : null, now = this.clock.now(), evs = [...this.live.events.values()].filter((x) => (vk ? x.props.venue === vk : false)).sort((a, b) => (a.start ?? a.t) - (b.start ?? b.t)).slice(0, 8); if (evs.length) box.append(h('h3', {}, 'On here'), ...evs.map((x) => h('button', { class: 'near', onclick: () => this.select({ t: 'event', id: x.id }) }, h('span', {}, x.title), h('em', {}, x.start ? (x.props.allDay ? fDay(x.start) : fWhen(x.start, now)) : ''))));
    if (!vk && this.clock.isLive) { try { const r = await (await fetch(`/api/near?lat=${toLat(p[1]).toFixed(5)}&lon=${toLon(p[0]).toFixed(5)}&r=320`)).json(), self = 'id' in s ? s.id : ''; const l = [...r.entities.filter((x: Entity) => !MOVING.has(x.kind) && x.id !== self && ['station', 'venue', 'camera', 'gauge', 'bikeshare', 'art'].includes(x.kind)).slice(0, 4), ...r.events.filter((x: CityEvent) => x.id !== self && !['311', 'permit', 'construction', 'crash'].includes(x.kind) && (!x.end || x.end > now)).slice(0, 5)]; if (l.length && box.isConnected) box.append(h('h3', {}, 'Nearby'), ...l.map((x: any) => h('button', { class: 'near', onclick: () => this.select({ t: x.title ? 'event' : 'entity', id: x.id }, true) }, h('span', {}, x.title ?? x.label), h('em', {}, `${x.d} m`)))); this.fit(); } catch { /* optional */ } }
  }
  /** The public record of a building, once, for the card that is open. */
  private learn(s: Sel, b: Built) { if (b.id && !b.rec) void recordOf(b.id).then((r) => { if (r && this.sel === s) { b.rec = r.rec; b.recMeta = r.meta; this.refreshPanel(false); const box = this.panel.querySelector<HTMLElement>('.async'); if (r.rec.wk && box) void this.wiki(r.rec.wk, box, () => this.sel === s); } }); }
  fly(lon: number, lat: number, dist = 1500) { this.en.rig.flyTo({ x: toX(lon), z: toZ(lat), dist: Math.min(this.en.rig.goal.dist, dist) }); }
  // ------------------------------------------------------------ drawers
  toggle(id: string) { if (this.open === id) this.close(); else { this.close(); this.open = id; this.drawer.hidden = false; this.drawer.className = 'drawer d-' + id; const b = this.opener(id); b?.classList.add('on'); if (b?.hasAttribute('aria-expanded')) b.setAttribute('aria-expanded', 'true'); this.drawer.setAttribute('aria-label', (b?.title ?? 'Panel').replace(/ {2}.*/, '') /* without its key */); ({ search: () => this.renderSearch(), layers: () => this.renderLayers(), places: () => this.renderPlaces(), readings: () => this.renderReadings(), time: () => this.renderTime(), sources: () => void this.renderSources(), settings: () => this.renderSettings(), about: () => this.renderAbout(), here: () => this.here?.render(this.drawer) } as any)[id]?.(); if (!this.drawer.contains(document.activeElement)) this.headed(); } }
  /** the button that a drawer belongs to */
  private opener(id: string): HTMLElement | null { return id === 'sources' ? this.status : document.getElementById('b-' + id); }
  /** The keyboard goes to the name of the drawer that is open, so that the next Tab goes on inside it. */
  private headed() { const q = this.drawer.querySelector('h2'); if (q) { q.tabIndex = -1; q.focus({ preventScroll: true }); } }
  /** Makes what is in the drawer again, and leaves the keyboard on the control it was on. */
  private held(draw: () => void) {
    const d = this.drawer, at = document.activeElement as HTMLElement, l = () => [...d.querySelectorAll<HTMLElement>('button,a,input,select,summary')], name = (e?: HTMLElement) => e?.getAttribute('aria-label') ?? e?.textContent ?? '', had = d.contains(at), i = l().indexOf(at), was = name(at);
    draw(); if (!had || d.contains(document.activeElement)) return; if (i < 0) this.headed(); else l()[again(l().map(name), i, was)]?.focus({ preventScroll: true });
  }
  close() {
    // what a drawer opens as it closes takes the keyboard, and gives it back when it is closed itself
    const from = this.open ? this.opener(this.open) : null, was = this.sel, held = this.drawer.contains(document.activeElement); if (from) queueMicrotask(() => { if (!this.sel || this.sel === was || this.open) return; this.back = from; this.panel.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true }); });
    this.open = ''; this.drawer.hidden = true; this.drawer.replaceChildren(); from?.classList.remove('on'); if (from?.hasAttribute('aria-expanded')) from.setAttribute('aria-expanded', 'false'); if (held) from?.focus({ preventScroll: true });
  }
  /** The count beside a layer: for a layer of things that can be followed, a button that follows one, then the next. */
  private count(l: Layer, c: number): Node {
    if (!this.followable(l.id).length) return h('b', {}, c ? c.toLocaleString() : '');
    const what = l.name.toLowerCase(), tip = `Follow one of the ${what}; click again for the next`, n = c.toLocaleString();
    return h('button', { type: 'button', class: 'cnt', title: tip, 'aria-label': `${n}. ${tip}` /* what is seen on it is in its name */, onclick: (ev: Event) => { ev.preventDefault(); ev.stopPropagation(); this.followIn(l); } }, svg(I.track, 14), h('b', {}, n));
  }
  /** what in a layer can be followed: things drawn on the map now, in order of their ids (fleet numbers, call signs) */
  private followable(id: string) { return [...this.live.entities.values()].filter((e) => layerOfEntity(e)?.id === id && (!MOVING.has(e.kind) || this.fleet.tracks.has(e.id))).map((e) => e.id).sort(); }
  private lastFollowed = new Map<string, string>();
  private followIn(l: Layer) {
    const id = nextToFollow(this.followable(l.id), this.lastFollowed.get(l.id)); if (!id) return;
    this.lastFollowed.set(l.id, id); if (!l.on) { l.on = true; this.layerChange(); this.renderLayers(); }
    this.select({ t: 'entity', id }, true, 'random');
  }
  // ---- a camera's own view: which of its pictures is shown, and the model seen from the same place
  private view = { id: '', i: 0 }; private looking = ''; private viewOf(id: string) { return this.view.id === id ? this.view.i : 0; }
  /** Stand where a camera stands and look where it looks, so that the picture and the model can be compared. */
  look(e: Entity, heading: number) {
    this.looking = e.id; const x = toX(e.lon), z = toZ(e.lat), a = (heading * Math.PI) / 180, far = 360, fx = x + Math.sin(a) * far, fz = z - Math.cos(a) * far, y = (u: number, v: number) => Math.max(this.en.city.height(u, v), restsAt(u, v));
    const tilt = (Math.asin(Math.max(-0.1, Math.min(0.5, (y(x, z) + 42 - y(fx, fz)) / far))) * 180) / Math.PI; this.en.rig.flyTo({ x: fx, z: fz, dist: far, az: heading, tilt });
  }
  private layersPanel: LayersPanel | null = null;
  private renderLayers() { (this.layersPanel ??= new LayersPanel({ live: this.live, drawer: this.drawer, changed: () => this.layerChange(), count: (l, c) => this.count(l, c), view: () => [this.sw('Underground', !!this.fleet.xray, (v) => this.underground(v)), this.sw('Names', this.labelsOn(), (v) => this.setLabels(v)), this.sw('Trails', this.fleet.trails, (v) => (this.fleet.trails = v)), this.sw('Plain model', !!get('plain', false), (v) => { put('plain', v); this.hooks.plain(v); })] })).render(); }
  labelsOn: () => boolean = () => true; setLabels: (v: boolean) => void = () => {}; /** the layers were changed from outside */ layersShown() { this.layerChange(); if (this.open === 'layers') this.renderLayers(); } private layerChange() { saveLayers(); this.renderStatus(); this.world.invalidate(); this.hooks.radar(); saveLayers(); /* of two pictures of the land it leaves one */ this.hooks.overlays?.(); this.renderFeed(); }
  private sw(name: string, v: boolean, fn: (v: boolean) => void) { return h('label', { class: 'ly' }, h('input', { type: 'checkbox', checked: v, onchange: (e: Event) => fn((e.target as HTMLInputElement).checked) }), h('i'), h('span', {}, name), h('b')); }
  private allRows = new Set<string>();
  private conditions: Conditions | null = null;
  /** A city with `conditions` has them as a summary, with places side by side; it stands while its feeds are silent, and says so. */
  private renderConditions(go: (id: string) => void, w?: Layer) {
    const near = (x: number, z: number, not = '') => this.areaOf(x, z, not), fold = () => { if (small()) this.close(); };
    (this.conditions ??= new Conditions({ live: this.live, drawer: this.drawer, mets: () => this.hooks.mets?.() ?? [], height: (x, z) => (this.en.city.exact ? this.en.city.height(x, z) : undefined), then: () => (this.clock.isLive ? null : this.clock.now()), back: () => this.clock.goLive(), trial: () => !!this.clock.preview || this.clock.lightOffset != null,
      warm: () => !!w?.on, setWarm: (on) => { if (w) { w.on = on; this.layerChange(); this.renderInstruments(); } }, go, event: (id) => { fold(); this.select({ t: 'event', id }, true); }, fly: (x, z) => { fold(); this.fly(toLon(x), toLat(z), 3000); },
      find: (q) => { this.learnt(); return shown(this.search.find(q, [], this.en.rig.goal).hits.filter((f) => this.search.comparable(f.t)), 6, (t) => near(t.x, t.z, t.n)).rows.map(({ t, s }) => ({ id: idOf(t), n: t.n, k: s, x: t.x, z: t.z, ...(t.sort === 'water' ? { wet: true } : {}) })); }, wet: (x, z) => this.en.city.onWater(x, z),
      here: () => { const { x, z } = this.en.rig.goal, a = near(x, z); return { id: `at:${Math.round(x)},${Math.round(z)}`, n: a ? `A point ${a.startsWith('near ') ? a : `in ${a}`}` : 'A point on the map', k: 'The middle of the map when added', x, z }; } })).render();
  }
  private renderReadings() {
    const w = LAYERS.find((l) => l.id === 'warmth'), y = this.drawer.scrollTop, find = (id: string) => this.live.entities.get(id), go = (id: string) => { const m = this.hooks.mets?.().find((x) => x.id === id); if (find(id)) { const l = layerOfEntity(find(id)!); if (l && !l.on) { l.on = true; this.layerChange(); } if (small()) this.close(); this.select({ t: 'entity', id }, true); } else if (m) this.fly(toLon(m.x), toLat(m.z)); };
    if (CITY.conditions) { this.renderConditions(go, w); return; }
    this.held(() => this.drawer.replaceChildren(...readingsPanel({ list: instruments(this.live.entities.values()), mets: this.hooks.mets?.() ?? [], warm: !!w?.on, setWarm: (on) => { if (w) { w.on = on; this.layerChange(); this.renderInstruments(); } }, go, all: this.allRows, again: () => this.renderReadings(), now: this.live.now(), repo: CITY.repo }))); this.drawer.scrollTop = y;
  }
  /** what search has read of all that stands still; read again when more of it has come */
  private search = new Search((x, z) => this.whereabouts(x, z)); private known = false; /** the settlements, and how far each one's name carries */ towns: { n: string; x: number; z: number; far: number }[] = []; private searchAgain: (() => void) | null = null;
  /** more to find has come: places, trails, golf courses, tours */
  arrived() { this.known = false; if (this.asks) this.askFirst(); if (this.open === 'search') this.searchAgain?.(); if (this.open === 'here') this.here?.render(this.drawer); }
  /** the neighbourhood a point is in, or the nearest settlement */
  private whereabouts(x: number, z: number, not = '', /** a ski run is told by the village at the foot of its hill */ hill = false): string | null {
    const q = this.hoodAt(x, z); if (q && q !== not) return q; let b = '', bd = 25e3; if (hill) for (const d of this.hoods) { const m = Math.hypot(d.x - x, d.y + z); if (m < Math.min(bd, 5000)) { bd = m; b = d.n; } } if (b) return b;
    for (const t of this.towns) { const d = Math.hypot(t.x - x, t.z - z) / t.far; if (d < bd && t.n !== not) { bd = d; b = t.n; } } return b && `near ${b}`;
  }
  /** the same in words that may be told: a reserve is not named */
  areaOf(x: number, z: number, not = '') { const a = this.hoodAt(x, z); return a && isReserve(a) ? null : this.whereabouts(x, z, not); }
  /** What a picture of this view is called: what is open or, from close by, what is nearest; else the area. No reserve is named. */
  viewName(): { name: string; area: string } {
    const p = this.en.rig.pose, area = p.dist < 12e3 ? (this.areaOf(p.x, p.z) ?? '') : '', s = this.sel, shut = (x: number, z: number) => isReserve(this.hoodAt(x, z) ?? ''), poi = s?.t === 'place' && !s.tell && s.poi.k !== HOOD && !s.poi.layers?.some((l) => l.startsWith('o:')) && Math.hypot(s.poi.x - p.x, s.poi.z - p.z) < p.dist * 0.5 && !shut(s.poi.x, s.poi.z) ? s.poi : null, near = poi ?? (p.dist < 1300 ? this.placesNear(p.x, p.z, 1)[0] : undefined);
    const hit = near && (poi || Math.hypot(near.x - p.x, near.z - p.z) < p.dist * 0.15) ? near.n : '', in_ = /^near /i.test(area) ? '' : area;   // out on a lake or up a mountain: by that, not by a town some way off
    const big = (n: string) => (CITY.labels?.water ?? []).some(([m, , , hi]) => m === n && hi * 250 > p.dist);   // a pond names no wide view
    const wide = hit || in_ ? '' : this.things().filter((t) => (t.sort === 'water' ? big(t.n) : t.sort === 'area' && (p.dist < 12e3 || /\b(city|town|village|resort)\b/i.test(t.k))) && !isReserve(t.n) && !shut(t.x, t.z)).map((t) => [Math.hypot(t.x - p.x, t.z - p.z), t.n] as const).filter(([d]) => d < Math.max(3000, p.dist * 0.4)).sort((a, b) => a[0] - b[0])[0]?.[1];
    return { name: hit || in_ || wide || CITY.title, area: hit && in_ !== hit ? in_ : '' };
  }
  /** The places nearest to a point: none that is a reserve, or in one. */
  placesNear(x: number, z: number, most: number): Thing[] { this.learnt(); return nearestOf(this.things().filter((t) => t.sort === 'place' && this.search.comparable(t)), { x, z }, most); }
  /** A lake or a bay by the name written on it. Where its water is sampled, its card tells of that. */
  private water(n: string, x: number, z: number, hi: number): Poi { const p: Poi = { n, k: WATER, x, z, w: 1, ...(CITY.sampled?.includes(n) ? { layers: ['lakewater'] } : {}), card: () => ({ lies: true, dist: Math.min(16000, Math.max(2600, hi * 400)), drawn: /\b(creek|river|brook)\b/i.test(n) ? undefined : TEXT.depth, from: this.hooks.late?.samples(p)?.from }) }; return p; }
  /** The lake whose written name is pressed, where its card has more to say than the name. */
  lakeAt(n: string, x: number, z: number): Poi | null { const q = CITY.sampled?.includes(n) ? CITY.labels?.water?.find((w) => w[0] === n && w[1] === x && w[2] === z) : null; return q ? this.water(...q) : null; }
  /** All that stands still and has a name. */
  things(): Thing[] {
    const at = (p: Poi): Thing => ({ n: p.n, k: p.k, sort: p.sort ?? ((p.of ?? p).id?.startsWith('trail:') ? 'trail' : 'place'), ...(p.key ? { key: p.key } : {}), ...(p.s ? { s: p.s } : {}), x: p.x, z: p.z, w: 1 + p.w * 0.4, also: [...(p.also ? [[p.also, 0.8] as [string, number]] : []), ...shortFor(p.n, TEXT.short)], open: (stay) => this.goTo(p, stay) }), l = this.poi.map(at), tell = new Map(l.map((t, i) => [t, (this.poi[i].card || this.poi[i].of ? 10 : 0) + this.poi[i].w]));
    const wet = new Map<string, Thing>(); for (const [n, x, z, hi] of CITY.labels?.water ?? []) if (!wet.has(n)) wet.set(n, { ...at(this.water(n, x, z, hi)), sort: 'water' });
    return [...apart(l.filter((t) => t.sort === 'place'), (t) => tell.get(t)!, (t) => (/^(Hill|Mountain)$/.test(t.k) ? 1000 : 300)), ...l.filter((t) => t.sort !== 'place'), ...wet.values(), ...(this.hooks.late?.lates() ?? []).map((p) => ({ ...at(p), w: LATE[p.sort!] ?? 1 })),
      ...this.streets.map(([n, x, z]): Thing => ({ n, k: 'Street', sort: 'street', x, z, w: 0.8, open: (stay) => this.goTo({ n, k: 'Street', x, z, w: 0, from: MAP, layers: ['streets'] }, stay) })),
      ...this.hoods.map((d): Thing => ({ n: d.n, k: this.hoodKinds.get(d.n) ?? HOOD, ...(this.gaz?.areas[d.n]?.name && this.gaz.areas[d.n].name !== d.n ? { also: [[this.gaz.areas[d.n].name!, 1]] as Thing['also'] } : {}), sort: 'area', x: d.x, z: -d.y, w: 1.8, open: (stay) => this.explore(d.n, stay) })),
      ...(this.hooks.tours?.tours ?? []).map((t): Thing => ({ n: t.title, k: 'Guided tour', sort: 'tour', key: t.id, x: t.stops[0].x, z: t.stops[0].z, w: 1, open: () => this.tour(t.id, 0) }))];
  }
  /** What the feeds have now, under the names they are known by. */
  lively(): Thing[] {
    const cap = (s: string) => s[0].toUpperCase() + s.slice(1), l: Thing[] = [];
    for (const e of this.live.entities.values()) {
      const p = e.props as any, mv = MOVING.has(e.kind), n = mv && e.kind !== 'aircraft' && e.kind !== 'vessel' ? `${['Red', 'Orange', 'Blue'].includes(p.route) ? p.route + ' Line' : /^Green/.test(p.route ?? '') ? 'Green Line ' + p.route.slice(-1) : e.label}${p.to ? ' to ' + p.to : ''}` : e.label;
      l.push({ n, k: mv ? kindName(e.kind) ?? cap(e.kind) : layerOfEntity(e)?.name ?? cap(e.kind), s: p.typeName ?? (!mv ? undefined : p.stop && !/^\d+$/.test(p.stop) ? `near ${p.stop}` : p.next ? `next stop ${p.next}` : undefined), sort: 'live', key: e.id, moving: mv, x: toX(e.lon), z: toZ(e.lat), w: mv ? 0.95 : e.kind === 'station' ? 1.3 : e.kind === 'venue' ? 1.5 : 1, also: [[String(p.callsign ?? ''), 1], [String(p.typeName ?? ''), 0.7], [mv && p.route ? `route ${p.route}` : '', 0.9], [e.kind, 0.03]], open: (stay) => this.select({ t: 'entity', id: e.id }, !stay, stay ? 'link' : 'search') });
    }
    for (const e of this.live.events.values()) l.push({ n: e.title, k: layerOfEvent(e)?.name ?? 'Event', get s() { return [e.place, e.start ? fWhen(e.start) : ''].filter(Boolean).join(' · '); }, sort: 'event', key: e.id, x: e.lon != null ? toX(e.lon) : Infinity, z: e.lat != null ? toZ(e.lat) : Infinity, w: 0.85, also: [[e.place ?? '', 0.6]], open: () => this.select({ t: 'event', id: e.id }, true) });
    return l;
  }
  private learnt() { if (!this.known) { this.known = true; const l = this.things(), creeks = new Set(l.filter((t) => t.sort === 'creek').map((t) => t.n)), by = (sort: Sort, of: Sort) => { const m = new Map<string, Thing[]>(), want = new Set(l.filter((t) => t.sort === of).map((t) => fold(t.n))); if (want.size) for (const t of l) if (t.sort === sort) { const f = fold(t.n); if (want.has(f)) (m.get(f) ?? m.set(f, []).get(f)!).push(t); } return (t: Thing) => !!m.size && !!m.get(fold(t.n))?.some((o) => Math.hypot(o.x - t.x, o.z - t.z) < 300); }, place = by('place', 'stay'), farm = by('farm', 'farm'); this.search.learn(l.filter((t) => (t.sort !== 'water' || !creeks.has(t.n)) /* a creek with a card stands for its name on the map */ && (t.sort !== 'stay' || !place(t)) /* and a landmark for the hotel it is */ && (t.sort !== 'place' || !farm(t)) /* and a farm for the market it is on the map */), this.hoods.map((d) => d.n)); } }
  private renderSearch() {
    const inp = h('input', { type: 'search', placeholder: 'A place, route, flight, vessel or event', 'aria-label': 'Search', autocomplete: 'off', spellcheck: false, enterkeyhint: 'go' }), out = h('ul', { class: 'res', 'aria-label': 'Results' }), say = h('p', { class: 'hint', role: 'status' }), hint = TEXT.searchHint ?? 'Try a street, a place, a flight or a route.'; let first: Thing | null = null, room = 14, busy = false, near = false, /* something came while the results had the keyboard */ stale = false;
    const go = (t: Thing) => { this.close(); t.open(); }, run = () => {
      stale = false; const typed = inp.value.trim(), now = this.en.rig.goal; if (typed) { const coming = this.hooks.late?.want(); busy = !!this.hooks.late?.busy(); if (busy) void coming!.then(() => { if (busy && this.open === 'search' && inp.isConnected) this.searchAgain?.(); }); } this.learnt();
      const f = this.search.find(typed, typed ? this.lively() : [], now), l = shown(f.hits, room, (t) => (mayTell(t, this.hoodAt(t.x, t.z)) ? this.whereabouts(t.x, t.z, t.n, t.sort === 'run' || t.sort === 'lift') : null)); first = l.rows[0]?.t ?? null; near = !!f.as;
      say.className = f.as || f.number || !first ? 'hint' : 'hint sr'; say.textContent = !typed ? hint : !first ? (busy ? `Looking for “${typed}”…` : `Nothing here is called “${typed}”.`) : f.as ? busy ? `Still looking for “${typed}”. The nearest to it so far:` : `Nothing here is called “${typed}”. The nearest to it:` : f.number ? 'House numbers are not known here. The street:' : `${l.rows.length}${l.more ? ' or more' : ''} found`;
      out.replaceChildren(...l.rows.map(({ t, s }) => h('li', {}, h('button', { 'data-id': idOf(t), onclick: () => go(t) }, h('span', {}, t.n), h('em', {}, s)))), ...(l.more ? [h('li', {}, h('button', { class: 'lk', onclick: () => { const n = room; room += 40; run(); out.querySelectorAll('button')[n]?.focus(); } }, 'Show more'))] : []), ...(typed && !first && !busy ? [h('li', { class: 'hint' }, hint)] : []));
    };
    inp.addEventListener('input', () => { room = 14; run(); this.drawer.scrollTop = 0; }); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && first && !(busy && near)) go(first); if (e.key === 'ArrowDown') { e.preventDefault(); out.querySelector('button')?.focus(); } });
    out.addEventListener('keydown', (e) => { const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!d) return; e.preventDefault(); const l = [...out.querySelectorAll('button')], i = l.indexOf(document.activeElement as HTMLButtonElement) + d; if (i < 0) inp.focus(); else l[i]?.focus(); });
    this.searchAgain = () => { if (out.contains(document.activeElement)) stale = true; else run(); }; inp.addEventListener('focus', () => { if (stale) run(); }); this.drawer.replaceChildren(inp, say, out); run(); inp.focus();
  }
  // ------------------------------------------------------------ places
  private renderPlaces() { this.held(() => { this.renderViews(); this.renderLists(); }); }
  goTo(p: Poi, stay = false) { this.select({ t: 'place', poi: p }, !stay); }
  /** lists of places of one kind, set by the layers that have them */
  lists: { title: string; items: [Poi, string][] }[] = [];
  private renderLists() { for (const l of this.lists) this.drawer.append(h('div', { class: 'dh' }, h('h2', {}, l.title)), ...l.items.map(([p, s]) => h('button', { class: 'near', onclick: () => { this.close(); this.goTo(p); } }, h('span', {}, p.n), h('em', {}, s)))); }
  private camList(): Node[] {
    const l = [...this.live.entities.values()].filter((e) => e.kind === 'camera').sort((a, b) => a.label.localeCompare(b.label)); if (!l.length) return [];
    return [h('div', { class: 'dh' }, h('h2', {}, 'Live cameras')), ...l.map((e) => h('button', { class: 'near', onclick: () => {
      const y = layerOfEntity(e), v = Array.isArray(e.props.views) ? (e.props.views as { heading: number }[]) : [], d = v[0]?.heading ?? e.heading ?? -1;
      if (y && !y.on) { y.on = true; this.layerChange(); } if (small()) this.close(); this.select({ t: 'entity', id: e.id }); if (d >= 0) this.look(e, d); else this.fly(e.lon, e.lat);
    } }, h('span', {}, e.label), h('em', {}, `${ago(this.clock.now() - e.t)} ago`)))];
  }
  /** Flights over the region (flights.ts), listed with the tours. */
  private flights: Flights | null = null; flies(f: Flights) { this.flights = f; }
  private flightList(): Node[] {
    const f = this.flights; if (!f) return []; if (!f.list.length) { void f.load().then(() => { if (f.list.length && this.open === 'places') this.renderPlaces(); }); return []; }
    return [h('div', { class: 'dh' }, h('h2', {}, 'Flights')), ...f.list.map((c) => h('button', { class: 'near tour' + (f.now === c ? ' on' : ''), title: c.about, onclick: () => f.start(c.id) }, h('span', {}, c.title, h('small', {}, c.about)), h('em', {}, `${f.minutes(c)} min`)))];
  }
  private tourList(): Node[] {
    const T = this.hooks.tours; if (!T?.tours.length) return [];
    return [h('div', { class: 'dh' }, h('h2', {}, 'Tours')), ...T.tours.map((t) => h('button', { class: 'near tour' + (T.current === t ? ' on' : ''), onclick: () => { this.close(); this.tour(t.id, 0); } }, h('span', {}, t.title), h('em', {}, `${t.stops.length} stops${t.stops.some((q) => q.a) ? ' · narrated' : ''}`))), h('p', { class: 'quiet' }, [...new Set(T.tours.map((t) => t.credit.replace(/\.$/, '')))].filter((c, _, l) => !l.some((o) => o !== c && o.startsWith(c))).join('. ') + '.')];
  }
  /** `linked`: a link opens it, so there is no view to come back to. */
  tour(id: string | null, i: number, linked = false) {
    const T = this.hooks.tours; if (!T) return; const old = document.getElementById('tourbar');
    if (id == null) { this.stop = null; T.start(null); if (old) document.body.removeChild(old); this.stand(); if (this.sel?.t === 'place' && this.sel.tell) this.select(null); this.stage([]); return; }
    if (T.current?.id !== id) { if (!T.current && !linked) this.leaving(); T.start(id); } const t = T.current; if (!t) return; i = Math.max(0, Math.min(t.stops.length - 1, i)); T.at = i; const s = t.stops[i];
    const said = t.stops.some((q) => q.a); this.stage(s.l ?? [], s.y, [...T.away(), ...(s.off ?? [])]);
    const v = (small() && s.phone) || s.v; this.en.rig.flyTo({ x: s.x, z: s.z, dist: v?.dist ?? 520, tilt: v?.tilt ?? 52, ...(v?.az != null ? { az: v.az } : {}) });
    const card: Sel = { t: 'place', poi: { n: s.n, k: `${t.title} · stop ${i + 1} of ${t.stops.length}`, x: s.x, z: s.z, w: 0 }, tell: { text: s.t, next: i + 1 < t.stops.length ? s.d : null, img: s.i ? [T.image(t, i)!, s.i[1], s.i[2]] : null, more: s.u, credit: t.credit, end: i + 1 >= t.stops.length, live: s.e, said, pages: s.from && t.read ? { from: s.from, read: t.read } : undefined } }; this.stop = { card, title: t.title, at: `${i + 1} of ${t.stops.length}` }; this.select(card, !s.v);
    const bar = old ?? h('div', { id: 'tourbar', role: 'region', 'aria-label': 'Tour' }); if (!old) { document.body.append(bar); this.dock.observe(bar); } const held = bar.contains(document.activeElement) ? document.activeElement!.textContent : null;
    const src = T.audio(t, i), au = src ? (h('audio', { src, controls: true, autoplay: true, preload: 'auto' }) as HTMLAudioElement) : null;
    // when a stop's narration ends, move on by itself after a breath, unless the visitor has taken over
    if (au) au.addEventListener('ended', () => { if (T.current === t && T.at === i && i + 1 < t.stops.length && this.tourAuto) setTimeout(() => { if (T.current === t && T.at === i) this.tour(id, i + 1); }, 2500); });
    bar.replaceChildren(...[this.stopName,
      h('button', { disabled: i === 0, onclick: () => this.tour(id, i - 1) }, 'Back'), au ?? (said ? h('span', { class: 'quiet' }, 'No narration for this stop') : null),
      h('button', { disabled: i + 1 >= t.stops.length, onclick: () => this.tour(id, i + 1) }, 'Next'),
      !said ? null : h('label', { class: 'auto', title: 'Move on when the narration ends' }, h('input', { type: 'checkbox', checked: this.tourAuto, onchange: (e: Event) => { this.tourAuto = (e.target as HTMLInputElement).checked; } }), 'Auto'),
      h('button', { onclick: () => this.tour(null, 0) }, 'End')].filter((q): q is HTMLElement => !!q)); if (held) { const l = [...bar.querySelectorAll('button')].filter((q) => !q.disabled); (l.find((q) => q.textContent === held) ?? l[l.length - 1]).focus(); }
    this.renderStop();
  }
  /** Whose tour it is and where it stands. Once the stop's card is closed, or another lies in its place, this is the way back to its words. */
  private stop: { card: Sel; title: string; at: string } | null = null; private stopName = h('div', { class: 'tt' });
  private renderStop(): HTMLElement | null {
    const q = this.stop; if (!q) return null; const away = this.sel !== q.card, name = (q.card as { poi: Poi }).poi.n;
    const go = away ? h('button', { 'aria-label': `Show the text of this stop, ${name}`, onclick: () => { this.select(q.card); this.panel.querySelector('h2')?.focus({ preventScroll: true }); } }, h('b', {}, q.title), h('span', {}, `${q.at} · Show the text`)) : null;
    this.stopName.replaceChildren(...(go ? [go] : [h('b', {}, q.title), h('span', {}, `${q.at} · ${name}`)])); return go;
  }
  private tourAuto = true; private onStage = false;
  /** Switch on what a stop shows and put away what would hide it, and put back what the last one changed. None of it is remembered as the visitor's own choice. */
  private stage(want: string[], year?: number, away: string[] = []) {
    const to = new Map([...away.map((id) => [id, false] as const), ...want.map((id) => [id, true] as const)]); if (year != null) to.set('burned', true); if (!to.size && !this.onStage) return; this.onStage = to.size > 0; stageLayers(to);
    const b = this.hooks.burned; if (b && year != null) { b.playing = false; b.show(year); }
    this.world.invalidate(); this.hooks.radar(); this.hooks.overlays?.(); if (this.open === 'layers') this.renderLayers();
  }
  /** Under the last stop of a tour: who made the site, and its signup. */
  private tourEnd(): Node[] { const by = CITY.by, f = this.signup('bd-email-tour'); return by && f ? [h('p', { class: 'credits end' }, 'That was the last stop. ', CITY.title, ' is by ', by.url ? this.a(by.name, by.url) : by.name, '.'), f] : []; }
  private renderViews() { const go = (p: Partial<Pose>) => this.en.rig.flyTo(p); this.drawer.replaceChildren(...(this.saved?.part() ?? []), ...this.flightList(), ...this.tourList(), h('div', { class: 'dh' }, h('h2', {}, 'Views')), ...viewList(VIEWS, go, this.en.rig.goal), ...this.camList(), h('div', { class: 'dh' }, h('h2', {}, HOOD + 's'), this.hood ? h('button', { onclick: () => this.explore(null) }, 'Leave ' + this.hood) : null), h('div', { class: 'chips' }, ...this.hoods.map((d) => d.n).sort().map((n) => h('button', { class: this.hood === n ? 'on' : '', onclick: () => this.explore(n) }, n))), ...(this.whatHood() ? [h('p', { class: 'quiet' }, this.whatHood()!)] : []), ...(this.outlineNote() ? [h('p', { class: 'quiet', role: 'status' }, `The outline of ${this.hood}: ${this.outlineNote()}`)] : []), ...this.knownHere()); }
  /** what the map knows of the area picked: fetched when one is picked, in a city that has it (live/coverage.ts) */
  private cover = CITY.coverage ? new Coverage() : null; private coverOpen = false; private coverWaits = false;
  private knownHere(): Node[] {
    const c = this.cover, d = c && this.hoods.find((x) => x.n === this.hood); if (!c || !d) return []; void c.load(() => { if (this.open === 'places' && this.hood) this.renderPlaces(); }); const l = c.of(d.n); if (!l) return [];
    const ground = (x: number, z: number) => (this.en.city.exact ? this.en.city.height(x, z) : undefined), now = (): Row => (!this.en.city.exact ? ['not known', null, 'The heights are still loading.'] : weather({ x: d.x, z: -d.y, y: ground(d.x, -d.y) }, stations(this.live, this.hooks.mets?.() ?? [], (x, z) => ground(x, z) ?? 0), nearWords));
    if (!this.en.city.exact && !this.coverWaits) { this.coverWaits = true; this.en.city.whenExact(() => { if (this.open === 'places' && this.hood) this.renderPlaces(); }); }
    return [coverage(l, now, c.file!, this.coverOpen, (o) => { this.coverOpen = o; })];
  }
  /** who drew the outline of the neighbourhood picked, where that has to be said */
  private outlineNote() { return this.hood && this.workedOut(this.hood) ? TEXT.outline!.says : null; }
  /** what the neighbourhood picked is, and in whose bounds */ private whatHood() { const w = this.gaz && this.hood ? hoodNote(this.gaz, this.hood) : null; return w && `${this.hood}: ${w[0].toLowerCase()}${w.slice(1)}`; }
  /** the map drew this outline itself, and says so */ private workedOut(n: string) { const o = TEXT.outline; return !!o && !o.not.includes(n); }
  /** the names, kinds and municipalities of the neighbourhoods, where the city has them */ private gaz: Gazetteer | null = null;
  setGazetteer(g: Gazetteer) { this.gaz = g; for (const [n, p] of Object.entries(g.areas)) if (p.kind !== 'neighbourhood') this.hoodKinds.set(n, p.kind[0].toUpperCase() + p.kind.slice(1)); this.arrived(); this.feedKey = ''; if (this.open === 'places') this.renderPlaces(); }
  explore(n: string | null, stay = false) { const d = this.hoods.find((x) => x.n === n); this.hood = d ? d.n : null; this.hooks.drawHood(d ? d.r : null, !!d && this.workedOut(d.n)); if (d && !stay) { this.en.rig.flyTo({ x: d.x, z: -d.y, dist: Math.min(14000, Math.max(2200, Math.sqrt(d.a) * 2.6)), tilt: 44 }); this.say(d.n); } this.renderFeed(); if (this.open === 'places') this.renderPlaces(); this.feedKey = ''; }
  private poly(r: [number, number][], x: number, n: number) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > n !== r[j][1] > n && x < ((r[j][0] - r[i][0]) * (n - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; }
  hoodAt(x: number, z: number) { return this.hoods.find((d) => this.poly(d.r, x, -z))?.n ?? null; } private inHood(lon: number, lat: number) { const d = this.hoods.find((q) => q.n === this.hood); return !!d && this.poly(d.r, toX(lon), -toZ(lat)); }
  private nearName() { const p = this.en.rig.goal, shut = (x: number, z: number) => isReserve(this.hoodAt(x, z) ?? ''), a = shut(p.x, p.z) ? null : this.hoodAt(p.x, p.z); let b = 'View', bd = 1e9; for (const q of this.poi) if (q.w && !shut(q.x, q.z)) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; b = q.n; } } return a && bd > 500 ? a : b; }
  // ------------------------------------------------------------ time
  private renderTime() { this.held(() => { this.renderClock(); this.renderYear(); this.renderBurned(); this.renderPast(); this.renderFuture(); }); }
  private renderBurned() {
    const b = this.hooks.burned, f = b?.file; if (!b || !f) return; const l = LAYERS.find((x) => x.id === 'burned'); if (!l) return;
    this.drawer.append(h('div', { class: 'dh' }, h('h2', {}, 'Wildfire, year by year'), h('button', { onclick: () => { l.on = true; b.show(f.from); b.playing = false; this.layerChange(); b.play(); if (small()) this.close(); } }, `Play from ${f.from}`)), h('p', { class: 'quiet' }, `${f.fires.length} mapped fires on the land around you. The first decades hold only the larger ones.`));
  }
  // ---- one control for the city in a year: what stood then, on the map of the time; past today, what is to come
  /** null is now; a number is a past year; Infinity is what is approved or rising. */
  year: number | null = null; private span: { from: number; to: number } | null = null; private playing: ReturnType<typeof setInterval> | null = null; private yearEls: { inp: HTMLInputElement; label: HTMLElement } | null = null;
  private yearText(y: number | null) { return y == null ? 'Today' : y === Infinity ? 'To come' : String(y); }
  private renderYear() {
    const s = this.span; if (!s) return; const FROM = 1800, now = s.to, v = this.year == null ? now : this.year === Infinity ? now + 1 : this.year;
    const label = h('b', {}, this.yearText(this.year)), inp = h('input', { type: 'range', min: String(FROM), max: String(now + 1), step: '1', value: String(v), 'aria-label': 'Year', oninput: (e: Event) => this.setYear(+(e.target as HTMLInputElement).value, false), onchange: (e: Event) => this.setYear(+(e.target as HTMLInputElement).value, true) }) as HTMLInputElement;
    this.yearEls = { inp, label };
    this.drawer.append(h('div', { class: 'dh' }, h('h2', {}, 'The city in a year'), h('button', { onclick: () => { this.playYears(FROM); this.renderTime(); } }, this.playing ? 'Stop' : `Play from ${FROM}`)), h('div', { class: 'yearrow' }, inp, label),
      h('p', { class: 'quiet' }, 'Buildings appear in the year they were built, on the map of that time. Buildings whose age is not recorded always show. One step past today shows what is approved or rising.'));
  }
  /** Show a year. While the slider is being dragged only the buildings change; the map under them is chosen when it settles. */
  private setYear(v: number, settle: boolean) {
    const s = this.span; if (!s) return; this.year = v > s.to ? Infinity : v >= s.to ? null : v; const y = this.year, past = y != null && y !== Infinity;
    void this.en.city.showYear(past ? y : null); if (this.yearEls?.label.isConnected) { this.yearEls.label.textContent = this.yearText(y); if (+this.yearEls.inp.value !== v) this.yearEls.inp.value = String(v); }
    if (!settle) return;
    const p = this.hooks.past; if (p && !past) p.show(null); else if (p) void p.best(this.en.rig.pose.x, this.en.rig.pose.z, y as number).then((m) => { if (this.year === y) { p.show(m?.id ?? null); this.pastNote(); } });
    void this.hooks.future?.show(y === Infinity || (y == null && this.wantsFuture())); this.pastNote();
  }
  private playYears(from: number) {
    if (this.playing) { clearInterval(this.playing); this.playing = null; return; } const s = this.span; if (!s) return; let y = from; this.setYear(y, true);
    this.playing = setInterval(() => { y++; if (y >= s.to) { clearInterval(this.playing!); this.playing = null; this.setYear(s.to, true); if (this.open === 'time') this.renderTime(); return; } this.setYear(y, y % 5 === 0); }, 110);
  }
  /** Whether the visitor asked to see the city to come, kept between visits. */
  wantsFuture() { return get('future', false) === true; }
  /** Called once the engine is up: learn whether this city can show itself in a year. */
  learnYears() { void this.en.city.yearSpan().then((s) => { this.span = s; }); }
  private renderFuture() {
    const f = this.hooks.future; if (!f?.models.length) return; const rising = f.models.filter((m) => m.s).length;
    this.drawer.append(h('div', { class: 'dh' }, h('h2', {}, 'The city to come')),
      this.sw('Show buildings that are approved or rising', f.on, (v) => { put('future', v); void f.show(v); }),
      h('p', { class: 'quiet' }, `${f.models.length} buildings: ${f.models.length - rising} approved in blue, ${rising} under construction in amber. They stand among today's buildings, including any they will replace. ${f.credit}.`));
  }
  /** While a map of the past is on the ground, say which and whose it is, with a way back. */
  private pastNote() {
    const p = this.hooks.past, m = p?.current, y = this.year, old = document.getElementById('pastnote');
    if (!m && y == null) { if (old) document.body.removeChild(old); return; }
    const el = old ?? h('div', { id: 'pastnote', role: 'status' }); if (!old) document.body.append(el);
    const text = y === Infinity ? ` Buildings approved or rising · ${this.hooks.future?.credit ?? ''}` : m ? ` ${m.photo ? 'Air photograph' : m.name.replace(/\s*\([^)]*\)\s*$/, '')}${y != null && m.year !== y ? ` (${m.year})` : ''} · ${m.credit}` : ' No map of that time for the place in view';
    el.replaceChildren(h('b', {}, y != null ? this.yearText(y) : String(m!.year)), h('span', {}, text), h('button', { title: 'Back to today', 'aria-label': 'Back to today', onclick: () => this.today() }, 'Today'));
  }

  today() { if (this.playing) { clearInterval(this.playing); this.playing = null; } this.year = null; void this.en.city.showYear(null); this.hooks.past?.show(null); void this.hooks.future?.show(this.wantsFuture()); this.pastNote(); if (this.open === 'time') this.renderTime(); }

  /** The ground as it was mapped or photographed in an earlier year, for the place in view. */
  private renderPast() {
    const p = this.hooks.past; if (!p?.maps.length) return; const here = p.at(this.en.rig.pose.x, this.en.rig.pose.z), cur = p.current, l = cur && !here.includes(cur) ? [...here, cur] : here;
    const sel = h('select', { 'aria-label': 'A map of an earlier year', onchange: (e: Event) => { p.show((e.target as HTMLSelectElement).value || null); this.pastNote(); this.renderTime(); } }, h('option', { value: '' }, 'Today'), ...l.map((m) => h('option', { value: m.id, selected: m === cur }, `${m.year} · ${m.photo ? 'Air photograph' : m.name.replace(/\s*\([^)]*\)\s*$/, '')}`.slice(0, 70))));
    this.drawer.append(h('div', { class: 'dh' }, h('h2', {}, 'The ground in the past')), h('div', { class: 'past' }, sel), h('p', { class: 'quiet' }, cur ? `${cur.name}. ${cur.credit}.` : here.length ? `${here.length} maps and air photographs cover the place in view, from ${here[0].year}. Move the view for other places.` : 'No earlier maps cover the place in view.'));
  }
  private renderClock() { const c = this.clock, hr = c.lightHour(); this.drawer.replaceChildren(...(CITY.hours ? lightPart(c) : [h('div', { class: 'dh' }, h('h2', {}, 'Light'), h('button', { class: c.lightOffset == null ? 'on' : '', onclick: () => { c.setLight(null); this.renderTime(); } }, 'Real time')), h('input', { type: 'range', min: 0, max: 24, step: 0.05, value: String(hr), 'aria-label': 'Time of day for lighting', oninput: (e: Event) => { c.setLight(+(e.target as HTMLInputElement).value); (this.drawer.querySelector('.lt') as HTMLElement).textContent = 'Preview: lighting only. Vehicles and events stay live.'; } }), h('p', { class: 'quiet lt' }, c.lightOffset == null ? `Following the real sun over ${CITY.name}.` : 'Preview: lighting only. Vehicles and events stay live.'), h('div', { class: 'dh' }, h('h2', {}, 'Season & weather preview')), h('div', { class: 'chips' }, ...([['Actual', null], ['Spring', 'spring'], ['Summer', 'summer'], ['Autumn', 'autumn'], ['Snow', 'snow'], ['Rain', 'rain'], ['Fog', 'fog']] as const).map(([n, k]) => h('button', { class: c.preview === k ? 'on' : '', onclick: () => { c.preview = k; c.fire(); this.renderTime(); } }, n)))]), h('div', { class: 'dh' }, h('h2', {}, 'Playback')), c.range.frames ? h('p', { class: 'quiet' }, `Recorded since ${fWhen(c.range.from)}.`) : h('p', { class: 'quiet' }, 'History is recording; check back in a few minutes.'), h('div', { class: 'chips' }, ...([['Live', 0], ['30 min ago', 30], ['2 h ago', 120], ['12 h ago', 720], ['Start', -1]] as const).filter(([, m]) => m <= 0 || Date.now() - m * 60e3 > c.range.from - 5 * 60e3).map(([n, m]) => h('button', { class: (m === 0) === c.isLive && m === 0 ? 'on' : '', disabled: !c.range.frames && m !== 0, onclick: () => (m === 0 ? c.goLive() : c.seek(m < 0 ? c.range.from : Date.now() - m * 60e3)) }, n)))); void c.refreshRange(); }
  private renderBar() { const c = this.clock; this.bar.hidden = c.isLive && !c.preview && c.lightOffset == null; if (this.bar.hidden) return; if (c.isLive && CITY.hours) { this.bar.className = 'tbar mini told'; this.bar.replaceChildren(...previewBar(c)); return; } if (c.isLive) { this.bar.className = 'tbar mini'; this.bar.replaceChildren(h('span', {}, 'Previewing ' + [c.preview, c.lightOffset != null ? 'light at ' + fTime(c.lightTime()) : ''].filter(Boolean).join(', ')), h('button', { onclick: () => { c.preview = null; c.setLight(null); c.fire(); } }, 'Back to now')); return; } if (this.bar.dataset.m !== 'pb' || !this.bar.querySelector('input')) { this.bar.dataset.m = 'pb'; this.bar.className = 'tbar'; const rng = h('input', { type: 'range', min: String(c.range.from), max: String(c.range.to), step: '1000', 'aria-label': 'Playback position', oninput: (e: Event) => c.seek(+(e.target as HTMLInputElement).value) }); this.bar.replaceChildren(h('button', { class: 'pp', 'aria-label': 'Play or pause', onclick: () => { c.paused = !c.paused; c.fire(); } }), rng, h('span', { class: 'pt' }), ...[1, 10, 60].map((s) => h('button', { class: 'sp', 'data-s': String(s), onclick: () => { c.speed = s; c.fire(); } }, s + '×')), h('button', { class: 'pri', onclick: () => (CITY.hours ? backToNow(c) : c.goLive()) }, 'Live')); } const q = (s: string) => this.bar.querySelector(s) as any; q('.pp').replaceChildren(svg(c.paused ? I.play : I.pause, 16)); q('input').value = String(c.now()); q('.pt').textContent = fWhen(c.now(), Date.now()) + (CITY.hours && (c.preview || c.lightOffset != null) ? ', light is a preview' : ''); this.bar.querySelectorAll('.sp').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.s === String(c.speed))); }
  // ------------------------------------------------------------ sources
  private srcQ = '';
  private async renderSources() {
    this.drawer.replaceChildren(h('div', { class: 'dh' }, h('h2', {}, 'Data sources'))); let l: (SourceRecord & { health: SourceHealth | null; lastSuccess: number | null; reliability: number | null })[]; try { l = await (await fetch('/api/sources')).json(); } catch { this.drawer.append(h('p', { class: 'quiet' }, 'The source registry could not be loaded.')); return; } if (this.open !== 'sources') return; const now = this.live.now(), st = (r: (typeof l)[0]) => r.health?.state ?? (r.status === 'baked' ? 'baked' : 'none'), ord: Record<string, number> = { error: 0, stale: 1, starting: 2, ok: 3, dormant: 4, baked: 5, none: 6 }; l.sort((a, b) => ord[st(a)] - ord[st(b)] || a.name.localeCompare(b.name)); const c = (f: (r: (typeof l)[0]) => boolean) => l.filter(f).length;
    const list = h('div', { class: 'src' }), draw = () => list.replaceChildren(...l.filter((r) => !this.srcQ || `${r.name} ${r.provider} ${r.category} ${r.status} ${r.class}`.toLowerCase().includes(this.srcQ)).slice(0, 400).map((r) => h('details', { class: 's-' + st(r) }, h('summary', {}, h('i'), h('span', {}, r.name), h('em', {}, r.health?.lastSuccess ? ago(now - r.health.lastSuccess) : st(r) === 'dormant' ? 'needs key' : r.status === 'integrated' ? '–' : r.status)), h('dl', {}, ...([this.row('Provider', r.provider), this.row('Class', r.class), this.row('Status', r.health?.error ? `${st(r)}: ${r.health.error}` : st(r) === 'none' ? r.status : st(r)), this.row('Newest data', r.health?.newestObservation ? `${ago(now - r.health.newestObservation)} old` : null), this.row('Response', r.health?.latencyMs ? `${r.health.latencyMs} ms` : r.observedLatency), this.row('Reliability', r.reliability != null ? `${(r.reliability * 100).toFixed(0)}% of polls` : null), this.row('Updates', r.updateFrequency), this.row('Access', [r.auth, r.pricing].filter(Boolean).join('; ')), this.row('Limits', r.rateLimit), this.row('License', r.license), this.row('Tested', r.tested ? `${r.tested.at}: ${r.tested.result}` : null), this.row('Caveats', r.limitations), this.row('To activate', r.activation)].filter(Boolean) as Node[])), safeUrl(r.docs) ? h('a', { href: safeUrl(r.docs), target: '_blank', rel: 'noopener noreferrer' }, 'Documentation') : null)));
    this.drawer.append(h('p', { class: 'quiet' }, `${c((r) => st(r) === 'ok')} live, ${c((r) => st(r) === 'stale' || st(r) === 'error')} failing, ${c((r) => st(r) === 'dormant')} waiting for a key, ${c((r) => r.status === 'baked')} baked into the city. ${l.length} investigated in all.`), h('input', { type: 'search', placeholder: 'Filter sources', 'aria-label': 'Filter sources', value: this.srcQ, oninput: (e: Event) => { this.srcQ = (e.target as HTMLInputElement).value.toLowerCase(); draw(); } }), list); draw();
  }
  private renderSettings() { this.held(() => this.settings()); }
  private settings() { const q = get('quality', 'auto'); this.drawer.replaceChildren(h('div', { class: 'dh' }, h('h2', {}, 'Rendering')), h('div', { class: 'chips' }, ...(['auto', 'high', 'medium', 'low', 'mini'] as const).map((k) => h('button', { class: q === k ? 'on' : '', onclick: () => { put('quality', k); this.en.setQuality(k); this.renderSettings(); } }, k === 'mini' ? 'Lightest' : k[0].toUpperCase() + k.slice(1) + (k === 'auto' ? ` (${this.en.tier})` : '')))), this.sw('Miniature focus', this.en.post.dof > 0, (v) => { this.en.post.dof = v ? 1 : 0; put('dof', v); }), this.sw('Notifications', this.notify, async (v) => { if (v && 'Notification' in window && Notification.permission !== 'granted') v = (await Notification.requestPermission()) === 'granted'; this.notify = v; put('notify', v); if (this.open === 'settings') this.renderSettings(); }), h('p', { class: 'quiet diag', title: 'Graphics in use' }, this.en.diag()), h('p', { class: 'quiet' }, 'Notifications cover severe weather, emergency alerts and major disruptions while this tab is open.'), h('div', { class: 'dh' }, h('h2', {}, 'Controls')), this.sw('Keyboard shortcuts', this.en.rig.letters, (v) => { put('letters', v); this.setLetters(v); this.renderSettings(); }), h('dl', { class: 'kbd' }, ...((matchMedia('(pointer: coarse)').matches ? [['Drag', 'Move'], ['Pinch', 'Zoom'], ['Twist', 'Turn'], ['Two fingers', 'Up or down to tilt'], ['Double tap', 'Come closer; on a vehicle, ride along']] : [['Drag', 'Pan'], ['Right-drag', 'Rotate and tilt'], ['Scroll, pinch', 'Zoom'], ['Arrow keys', 'Move'], ...(!this.en.rig.letters ? [] : [['W A S D', 'Move'], ['Q E, R F', 'Turn, tilt'], ['N', 'Face north'], ...(CITY.compass ? [['B', 'Back to the view before']] : []), ['U', 'Underground'], ['M', 'Ambient mode'], ['H', 'Hide interface'], ['/', 'Search']])]).map(([a, b]) => this.row(a, b)).filter((r): r is HTMLElement => !!r)))); }
  private renderAbout() { const touch = matchMedia('(pointer: coarse)').matches; this.drawer.replaceChildren(h('div', { class: 'dh' }, h('h2', {}, 'About')), h('p', {}, `${CITY.description} ${TEXT.about ?? 'The trains, buses, ferries and planes are real and moving where they were last reported, a few seconds behind. The sun, tide and weather follow the real ones.'}`), ...(TEXT.land ? [h('div', { class: 'dh' }, h('h2', {}, 'Land acknowledgement')), h('p', {}, TEXT.land)] : []), ...(TEXT.notice ? [h('div', { class: 'dh' }, h('h2', {}, 'Please read')), h('p', {}, TEXT.notice)] : []), h('div', { class: 'dh' }, h('h2', {}, 'How it knows')), wordList(), h('p', { class: 'quiet' }, `${touch ? 'Tap' : 'Click'} anything to see its source and age. ${TEXT.form ?? 'City form is from open map data; colors, windows and trees are stylized.'}`), ...(TEXT.more?.length ? [h('div', { class: 'dh' }, h('h2', {}, 'More to find')), ...TEXT.more.map((t) => h('p', { class: 'credits' }, t))] : []), h('div', { class: 'dh' }, h('h2', {}, 'Getting around')), h('p', { class: 'credits' }, touch ? 'Drag to move, pinch to zoom, twist to turn, drag two fingers up or down to tilt. Tap anything. Double-tap a vehicle to ride along.' : 'Drag to move, right-drag to turn and tilt, scroll to zoom. Click anything. Double-click a vehicle to ride along.' + (this.en.rig.letters ? ' Press / to search, U for underground, M for ambient mode.' : '')), h('div', { class: 'dh' }, h('h2', {}, 'Sources')), h('p', { class: 'credits' }, ...(TEXT.credits ?? ['Map: © ', ['OpenStreetMap contributors', 'https://www.openstreetmap.org/copyright'], ' and Overture Maps Foundation. ']).map((c) => (typeof c === 'string' ? c : this.a(c[0], c[1])))), h('p', { class: 'credits' }, h('button', { class: 'lk', onclick: () => { this.close(); this.toggle('sources'); } }, 'All sources and their status')), h('div', { class: 'dh' }, h('h2', {}, 'Independent experiment')), h('p', { class: 'credits' }, TEXT.standing ?? 'An independent experiment. Not affiliated with or endorsed by any data provider. Not for navigation, safety or travel decisions.'), ...this.made()); }
  /** The credit line kept on the map, in every picture taken of it: the city's data, and what it is built on and part of. */
  private attrib() { return attributionEl(CITY) ?? ''; }
  /** Under the title: who made this city's site, and the list of cities it is part of. It is in every picture taken of the page, where About is not. */
  private byline() {
    const by = CITY.by, parts = [by ? ['by ', by.url ? this.a(by.name, by.url) : by.name] : null, CITY.credit !== false ? ['Part of ', this.a(...ENGINE.world)] : null].filter(Boolean) as (Node | string)[][];
    return parts.length ? h('p', { class: 'by' }, ...parts.flatMap((x, i) => (i ? [' · ', ...x] : x))) : null;
  }
  /** Who made this city's site, what it is built on and part of, and where the code is. The engine's own credit stays unless the city file says "credit": false. */
  private made(): Node[] {
    const by = CITY.by, on = CITY.credit !== false, line = [by ? ['By ', by.url ? this.a(by.name, by.url) : by.name, '. '] : null, on && CITY.repo !== ENGINE.repo ? ['Built on ', this.a(ENGINE.title, ENGINE.repo), '. '] : null, on ? ['Part of ', this.a(...ENGINE.world), '. '] : null, CITY.repo ? ['The code is open: ', this.a('source on GitHub', CITY.repo), '. Found something wrong? ', this.a('Report it', CITY.repo + '/issues'), '.'] : null].filter(Boolean) as (Node | string)[][];
    return line.length ? [h('div', { class: 'dh' }, h('h2', {}, 'Who made this')), h('p', { class: 'credits' }, ...line.flat()), this.signup('bd-email')].filter(Boolean) as Node[] : [];
  }
  /** The city's email signup, when it has one: a plain form that posts in a new tab, so the map stays where it is. */
  private signup(id: string) {
    const n = CITY.newsletter; if (!n || !AT_HOME) return null;
    return h('form', { class: 'nl', action: n.action, method: 'post', target: '_blank' }, h('label', { for: id }, n.label),
      h('div', {}, h('input', { type: 'email', name: 'email', id, required: true, autocomplete: 'email' }), n.tag ? h('input', { type: 'hidden', name: 'tag', value: n.tag }) : null, h('input', { type: 'submit', value: 'Subscribe' })),
      n.note || n.credit ? h('p', { class: 'quiet' }, n.note ? n.note + ' ' : null, n.credit ? this.a(n.credit[0], n.credit[1]) : null) : null);
  }
  /** One small card, once. */
  welcome() { const need = !!TEXT.notice, key = need ? 'agreed' : 'met'; if (get(key, need ? '' : false) === (need ? TEXT.notice : true) || (this.ambient && !need)) { this.askFirst(); return; } if (this.ambient) this.setAmbient(false); const veil = need ? h('div', { class: 'veil' }) : null, go = () => { put(key, need ? TEXT.notice : true); c.remove(); veil?.remove(); }, c = h(need ? 'dialog' : 'section', { class: 'card', 'aria-label': need ? 'Welcome. Please read' : 'Welcome' }, h('p', {}, (need ? 'The vehicles here follow live reports. ' : 'Every train, bus, ferry and plane here is real and moving now. ') + (matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Click') + ' one to ride along.'), h('p', { class: 'quiet' }, matchMedia('(pointer: coarse)').matches ? 'Drag to move, pinch to zoom, two fingers to turn and tilt.' : 'Drag to move, right-drag to turn and tilt, scroll to zoom.', ' Street cars are simulated.'), TEXT.notice ? h('p', { class: 'notice' }, TEXT.notice) : '', h('p', { class: 'acts' }, h('button', { class: 'pri', onclick: () => { go(); if (CITY.first) this.askFirst(); else this.offerTour(); if (need) this.begin(); } }, need ? 'I agree' : 'Explore'), need ? '' : h('button', { onclick: () => { go(); this.toggle('about'); } }, 'About'))); if (veil) this.root.append(veil); this.root.append(c); if (c instanceof HTMLDialogElement) this.ask(c); if (!TEXT.notice) setTimeout(() => { if (c.isConnected) { c.classList.add('bye'); setTimeout(go, 900); } }, 26000); }
  /** A notice that has to be answered: the browser holds the keyboard in it and puts all else out of reach until then. Escape is no answer. */
  private ask(c: HTMLDialogElement) {
    const show = () => { c.tabIndex = -1; c.showModal?.(); c.focus({ preventScroll: true }); }; c.addEventListener('keydown', (e) => { if (e.key === 'Escape') e.preventDefault(); }); c.addEventListener('close', () => { if (c.isConnected) show(); }); show();
  }
  /** Where the keyboard goes once the notice is gone: to the card that a link opened, else to the offer of a tour, else to the first of the tools. */
  private begin() { const e = !this.panel.hidden ? this.panel.querySelector('h2') : this.first?.el ?? (this.offer?.isConnected ? this.offer : document.getElementById('b-search')); e?.focus({ preventScroll: true }); }
  /**
   * Someone new is asked where to begin, in a city that has choices for them (first.ts). Not over what a link opened: then the next visit asks. It waits for the tours
   * if they are still on their way, stays until it is answered, and to begin with anything else is an answer.
   */
  private first: { el: HTMLElement; turned: () => void } | null = null; private asks = false;
  private askFirst() {
    if (!CITY.first || this.first || get('toured', false) || this.hooks.linked?.()) return; const l = choices(CITY.first.tours, this.hooks.tours?.tours ?? []); this.asks = !l.length; if (!l.length || this.engaged) return;
    this.first = firstCard(l, this.clock, (id) => { const had = this.first?.el.contains(document.activeElement); this.answered(); if (id) { this.tour(id, 0); if (had) this.panel.querySelector('h2')?.focus({ preventScroll: true }); } else if (had) this.begin(); }); this.root.append(this.first.el);
  }
  /** at something, or at a tool that has the foot of the page */ private get engaged() { return this.busy || !!this.foot; }
  private answered() { put('toured', true); this.first?.el.remove(); this.first = null; this.asks = false; }
  /** A link opens over the page: what it shows is not covered, and nothing was answered. */
  uncover() { this.first?.el.remove(); this.first = null; this.asks = false; }
  /** Someone new is offered the first tour, once. */
  private offerTour() {
    const t = this.hooks.tours?.tours[0]; if (!t || get('toured', false)) return; put('toured', true); const bye = () => { const had = c.contains(document.activeElement); c.remove(); if (this.offer === c) this.offer = null; if (had) this.begin(); }, c = h('section', { class: 'card', 'aria-label': 'Tour', tabIndex: -1 }, h('p', {}, h('b', {}, t.title), `. ${t.about}`), h('p', { class: 'acts' }, h('button', { class: 'pri', onclick: () => { bye(); this.tour(t.id, 0); } }, 'Take the tour'), h('button', { onclick: bye }, 'Look around by myself')));
    // it waits while the card of something is open, and its half minute begins again after
    const wait = () => setTimeout(() => { if (this.offer !== c) return; if (!c.isConnected || c.querySelector(':focus-visible')) { wait(); return; } c.classList.add('bye'); setTimeout(bye, 900); }, 30000); this.offer = c; if (!this.sel) this.root.append(c); wait();
  }
  private a(t: string, u: string) { return h('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, t); }
  private pushNotes(a: CityEvent[]) { if (!('Notification' in window) || Notification.permission !== 'granted') return; for (const e of a.filter((x) => x.severity >= 3 || (x.severity === 2 && ['weather-alert', 'emergency-alert', 'transit-alert', 'flood'].includes(x.kind))).slice(0, 3)) { const n = new Notification(e.title, { body: e.detail?.slice(0, 160), tag: e.id }); n.onclick = () => { focus(); this.select({ t: 'event', id: e.id }, true); }; } }
  // ------------------------------------------------------------ ambient
  private cineNext = 0; private cineLast = '';
  setAmbient(on: boolean) { if (on && !this.ambient && !this.hooks.tours?.current) this.leaving(); this.ambient = on; document.getElementById('b-ambient')?.setAttribute('aria-pressed', String(on)); document.body.classList.toggle('ambient', on); document.body.classList.remove('idle'); this.close(); if (on) { this.select(null); document.documentElement.requestFullscreen?.().catch(() => {}); this.cineNext = 0; this.cineHold = 0; } else { this.en.rig.drift = 0; this.en.rig.follow = null; if (document.fullscreenElement) void document.exitFullscreen(); this.capt.classList.remove('on'); } }
  private capt = this.root.appendChild(h('p', { class: 'caption' }));
  private caption(s: string) { this.capt.classList.remove('on'); setTimeout(() => { this.capt.textContent = s; if (this.ambient) this.capt.classList.add('on'); }, 700); }
  private cinematic(now: number) {
    const R = Math.random, rig = this.en.rig, opts: [string, number][] = [['view', 3], ['train', 2], ['plane', 2], ['boat', 2], ['obs', 2], ['venue', this.world.activeVenues.size ? 2 : 0]]; let pick = 'view', tot = opts.reduce((s, o) => s + (o[0] === this.cineLast ? 0 : o[1]), 0), r = R() * tot; for (const [n, w] of opts) { if (n === this.cineLast) continue; r -= w; if (r <= 0) { pick = n; break; } } this.cineLast = pick; rig.follow = null; this.cineNext = now + 22000 + R() * 12000; const some = <T>(a: T[]) => a[Math.floor(R() * a.length)];
    const trk = (f: (t: Track) => boolean, dist: number, tilt: number) => { const t = some([...this.fleet.tracks.values()].filter(f)); if (!t) return false; rig.flyTo({ x: t.x, z: t.z, dist, tilt, az: t.hd + (R() < 0.5 ? 35 : -35) }, 5); setTimeout(() => { if (this.ambient && this.cineLast === pick && performance.now() > this.cineHold) { rig.startFollow(() => this.fleet.pos(t.e.id)); rig.drift = 1.2; } }, 5100); const p = t.e.props as any; this.caption(t.kind === 'aircraft' ? `${t.e.label}${p.typeName ? ', ' + p.typeName : ''}${p.from && p.to ? `, ${p.from} to ${p.to}` : ''}` : `${p.route && ['Red', 'Orange', 'Blue'].includes(p.route) ? p.route + ' Line' : t.e.label}${p.to ? ' to ' + p.to : ''}`); return true; };
    if (pick === 'train' && trk((t) => (t.kind === 'subway' || t.kind === 'lightrail' || t.kind === 'commuter') && t.u !== 1 && Math.hypot(t.x, t.z) < 11000, 900 + R() * 900, 28)) return; if (pick === 'plane' && trk((t) => t.kind === 'aircraft' && t.y > 8 && t.y < 900 && Math.hypot(t.x, t.z) < 18000, 1500 + R() * 1200, 22)) return; if (pick === 'boat' && trk((t) => (t.kind === 'ferry' || t.kind === 'vessel') && Math.hypot(t.x, t.z) < 16000, 900 + R() * 700, 24)) return;
    if (pick === 'obs') { const o = some([...this.live.obs.values()].filter((q) => q.lat != null)); if (o) { rig.flyTo({ x: toX(o.lon!), z: toZ(o.lat!), dist: 2400, tilt: 36, az: R() * 360 }, 6); this.caption(o.text); rig.drift = 1; return; } } if (pick === 'venue') { const [k, evs] = some([...this.world.activeVenues]) ?? []; const v = k ? this.world.venues.get(k) : null; if (v && evs) { rig.flyTo({ x: toX(v.lon), z: toZ(v.lat), dist: 1500, tilt: 32, az: R() * 360 }, 6); this.caption(`${evs[0].title}, ${v.label}`); rig.drift = 1.4; return; } }
    const [n, p] = some(VIEWS); rig.flyTo({ ...p, az: p.az! + (R() - 0.5) * 30 }, 7); this.caption(n); setTimeout(() => { if (this.ambient) rig.drift = R() < 0.5 ? 0.9 : -0.9; }, 7200);
  }
}
export const VIEWS: View[] = CITY.places ?? [];
