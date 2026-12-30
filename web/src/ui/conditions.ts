import { CITY } from '../../../shared/city.ts';
import { toX, toZ } from '../../../shared/geo.ts';
import { asOfWords } from '../../../shared/known.ts';
import type { CityEvent, Entity, SourceRecord } from '../../../shared/model.ts';
import { altitude, LOCALE, METRIC, snowDepth, speed, temp } from '../../../shared/units.ts';
import { bare, CALM, figure, LIMITS, reading, readAt, SNOW, snowOf, SNOW_REACH, speaks, stations, WIND_REACH, type Figure, type Measure, type Near, type Spot, type Station } from '../live/conditions.ts';
import { beside, dayOf, type Climate } from '../live/climate.ts';
import { at10m, type Met } from '../live/field.ts';
import { layerOfEntity } from '../live/layers.ts';
import type { SnowEnv } from '../live/snow.ts';
import type { Live } from '../live/store.ts';
import { ofThing, type Known } from '../live/thing-trust.ts';
import { ageOf, ageWords, sourceRecords, trustOf, type LiveState } from '../live/trust.ts';
import { knownBy } from './card.ts';
import { ago, fWhen, h, safeUrl } from './dom.ts';
import { basisMark, shortName, sourceWords } from './known-lines.ts';
import { faded } from './age.ts';
import { against, airChart, airTold, instruments } from './readings.ts';
import { longYears, type LongYears } from './longyears.ts';
import { settle } from './settle.ts';
import { digits } from './spark.ts';

/**
 * The Instruments panel of a city with `conditions` in its city.json: what is going on, what a few instruments say, then all of them by what
 * they measure; and beside that, two or three places compared. Every figure has its age and source and leads to its instrument. Which
 * station speaks for a place, and when none does, is decided in web/src/live/conditions.ts.
 */
export interface Place { /** the same for the same place */ id: string; n: string; k: string; x: number; z: number; /** it is water, by what it is */ wet?: boolean }
export interface Around {
  live: Live; drawer: HTMLElement; mets: () => Met[];
  /** the height of the land, in metres; undefined until it is known */ height: (x: number, z: number) => number | undefined;
  /** the time the map shows is not now: which one */ then: () => number | null; back: () => void;
  /** the light or the weather on the map is a trial */ trial: () => boolean;
  warm: () => boolean; setWarm: (on: boolean) => void;
  /** to an instrument, an event or a point */ go: (id: string) => void; event: (id: string) => void; fly: (x: number, z: number) => void;
  /** places by name, the best first */ find: (q: string) => Place[]; /** the middle of the map */ here: () => Place; /** whether a point is on open water: it may have to be looked up */ wet: (x: number, z: number) => Promise<boolean>;
}
export const MOST = 3;
const minus = (s: string) => s.replace('-', '−'), COMP = ['the north', 'the north-east', 'the east', 'the south-east', 'the south', 'the south-west', 'the west', 'the north-west'];
export const windWords = (mps: number, deg?: number) => (mps < CALM ? 'Calm' : `${speed(mps)}${deg === undefined ? '' : ` from ${COMP[Math.round((((deg % 360) + 360) % 360) / 45) % 8]}`}`);
/** how far off, along the ground: "6.2 km", "350 m"; "3.9 mi" and "0.2 mi" where the city counts in miles */
export const away = (m: number) => { const n = (v: number) => (v < 10 ? v.toFixed(1).replace(/\.0$/, '') : Math.round(v).toLocaleString(LOCALE)); return METRIC ? (m < 950 ? `${Math.round(m / 50) * 50} m` : `${n(m / 1000)} km`) : `${n(m / 1609.344)} mi`; };
/** the same where the place of the station is given only to a kilometre or so: never closer than that */
const roughly = (m: number, rough: number) => (m < rough / 3 ? `within ${away(rough)}` : `about ${Math.max(1, Math.round(m / (METRIC ? 1000 : 1609.344))).toLocaleString(LOCALE)} ${METRIC ? 'km' : 'mi'} away`);
/** "6.2 km away, 40 m lower": the height is told once it is 20 m */
export const nearWords = (n: Near) => (n.st.rough ? roughly(n.far, n.st.rough) : n.far < 25 ? 'here' : `${away(n.far)} away`) + (n.up !== undefined && Math.abs(n.up) >= 20 ? `, ${altitude(Math.abs(n.up))} ${n.up > 0 ? 'higher' : 'lower'}` : '');
const PAST = 'The map shows another time';

/** how long a press holds the panel still: a browser may keep to itself that it ended */
const HELD = 10e3;
/** An event's own page, if it is where the official page is: an address out of a feed is not called official for its word alone. */
export function official(url: unknown, page: string): string | undefined { try { const u = new URL(String(url)); return u.protocol === 'https:' && u.host === new URL(page).host ? u.href : undefined; } catch { return undefined; } }

/** A figure as it is written: an estimate is "about", and has no more digits than a reading. */
export function valueOf(m: Measure, v: number, deg?: number, st?: Station, about = false): string {
  const s = m === 'temp' ? minus(temp(v).replace(/^-0/, '0')) : m === 'wind' ? windWords(v, deg) : m === 'snow' ? (v <= 0 ? 'None' : snowDepth(v)) : `${v > 10 ? '10+' : v}${st?.word ? `, ${st.word.toLowerCase()} risk` : ''}`;
  if (about && m === 'snow' && /^0 /.test(s)) return 'Probably none'; return about && !/^(None|Calm)$/.test(s) ? `About ${s}` : about ? `Probably ${s.toLowerCase()}` : s;
}
const NAMES: Record<Measure, string> = { temp: 'Air temperature', wind: 'Wind', air: 'Air quality index', snow: 'Snow on the ground' }, SHOWS: Record<Measure, string[]> = { temp: ['weatherstations', 'snowstations'], wind: ['weatherstations'], air: ['airquality'], snow: ['snowstations', 'weatherstations'] };
/** Who measures it here, as one thing: the sources of these layers that live, with what they measured themselves and nothing of what is worked out from it. */
export function knownOf(layers: string[], live: LiveState, recs: SourceRecord[] = sourceRecords()): Known {
  const t = trustOf('*', live, recs.filter((r) => r.asOf === undefined && r.shows?.some((s) => layers.includes(s))).map((r) => ({ ...r, shows: ['*'], basis: 'observed' as const }))); return { basis: t.sources.length ? t.basis : [], age: ageWords(t, live.now()), ill: !!t.ill.length, who: sourceWords(t), trust: t };
}

export class Conditions {
  private body = h('div', { class: 'cond' }); private tab: 'now' | 'side' = 'now'; private chosen: Place[] = [];
  private tabs = (['now', 'side'] as const).map((id) => h('button', { onclick: () => { this.tab = id; this.draw(true); } }, id === 'now' ? 'The valley' : 'Places side by side'));
  /** groups and lists a visitor has opened, for as long as the page is open */ private open = new Map<string, boolean>(); private all = new Set<string>(); private of = new Map<string, object>();
  /** a finger or the mouse is down on it: nothing moves until it is up */ private pressed = 0;
  /** instruments that spoke since the page was opened */ private heard = new Map<string, { e: Entity; layer: string }>(); private last = 0; private was: number | null = null;
  constructor(private o: Around) {
    this.body.addEventListener('pointerdown', () => { this.pressed = Date.now(); }); for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => setTimeout(() => { this.pressed = 0; }));
    this.note(); /* by the clock and not by counting: on a slow phone the ticks come late */ setInterval(() => { this.turned(); if (Date.now() - this.last < 4800) return; this.last = Date.now(); this.note(); if (this.body.isConnected) this.draw(); }, 1000);
  }
  /** The map went to another time, or came back: at once, even under a finger, for no reading of now may stand there. */
  turned() { if (!this.body.isConnected) return; const then = this.o.then(); if ((then === null) !== (this.was === null)) this.draw(true); else if (then !== null) this.draw(); }
  private note() { for (const e of instruments(this.o.live.entities.values())) this.heard.set(e.id, { e, layer: layerOfEntity(e)?.id ?? '' }); }
  render() {
    if (!this.body.isConnected) { this.inp.value = ''; this.body.replaceChildren(); this.o.drawer.replaceChildren(h('div', { class: 'dh' }, h('h2', {}, 'Conditions now')), h('div', { class: 'chips cond', role: 'group', 'aria-label': 'What to show' }, ...this.tabs), this.body); }
    this.draw(true);
  }
  private draw(now = false) {
    if (Date.now() - this.pressed < HELD && !now) return; const y = this.o.drawer.scrollTop, then = (this.was = this.o.then()); this.tabs.forEach((b, i) => { const on = (i === 0) === (this.tab === 'now'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    settle(this.body, h('div', {}, ...(then !== null ? this.past(then) : [...this.top(), ...(this.tab === 'now' ? this.valley() : this.side())]))); this.o.drawer.scrollTop = y;
  }
  /** Readings of now are none of another time, so none is told there. */
  private past(t: number): Node[] { return [h('div', { 'data-k': 'past' }, h('p', { class: 'story', role: 'status' }, `${PAST}. What the instruments say is of now, so it is not told here.`), t > 0 /* else the clock has not got there yet */ ? h('p', { class: 'story', 'data-k': 'then' /* it ticks, so it is not read out */ }, `It shows ${fWhen(t, this.o.live.now())}.`) : null, h('button', { class: 'lk', onclick: () => { this.tabs[this.tab === 'now' ? 0 : 1].focus({ preventScroll: true }); this.o.back(); this.draw(true); } }, 'Back to now'))]; }
  private top(): Node[] {
    const l: string[] = []; if (!this.o.live.connected) l.push('No connection just now. These are the last readings that came.'); if (this.o.trial()) l.push('The light or the weather on the map is a trial. What stands here is what the instruments say now.');
    return l.map((s, i) => h('p', { class: 'ill', 'data-k': 'top' + i }, s));
  }
  /** what a card's line of sources stays open for */ private once(k: string) { let q = this.of.get(k); if (!q) this.of.set(k, (q = {})); return q; }
  private thing(source: string, t: number) { return ofThing({ source, t, basis: 'observed' }, this.o.live, { now: this.o.live.now() }); }
  /** The age of a reading that is one of now no more: its source calls it stopped, or it has run out. */
  private over(source: string, t: number, expires?: number): string | null { const k = this.thing(source, t), now = this.o.live.now(), stopped = k.trust.sources[0].state === 'stopped'; return stopped ? k.age : expires && expires < now ? `stopped, last read ${ago(now - t)} ago` : null; }
  private small(k: Known, who = true): Node[] { return [k.basis.length ? basisMark(k.basis[0]) : null, k.age ? h('span', { class: k.ill ? 'ill' : '' }, k.age) : null, who && k.who ? h('span', {}, k.who) : null].filter((x): x is HTMLSpanElement => !!x).flatMap((n, i) => (i ? [document.createTextNode(' '), n] : [n])); }
  private row(id: string, name: string, v: string, small: Node[], go: () => void, more?: string | null, ill = false) { return h('button', { class: 'near rd', 'data-k': id, onclick: go }, h('span', {}, name, more ? h('small', {}, more) : null, h('small', { class: 'known' }, ...small)), h('em', { class: ill ? 'ill' : '' }, v)); }
  /** what has no figure to press */ private none(id: string, name: string, v: string, small: Node[], end?: Node | null) { return h('div', { class: 'near rd', 'data-k': id }, h('span', {}, name, h('small', { class: 'known' }, ...small), end ?? null), h('em', { class: 'not' }, v)); }
  private feed(source: string): { words: string; ok: boolean; stopped: boolean; who: string } {
    const r = sourceRecords().find((x) => x.id === source), a = r ? ageOf(r, this.o.live) : null; return { words: a ? ageWords({ ...a, quiet: undefined }, this.o.live.now()) : 'source not known', ok: a?.state === 'current', stopped: a?.state === 'stopped', who: r ? shortName(r.provider) : '' };
  }

  // ------------------------------------------------------------ the valley
  private valley(): Node[] { return [this.watch(), this.glance(), ...this.years(), ...this.groups(), h('p', { class: 'credits end', 'data-k': 'end' }, 'As they arrive, and not checked here. ', h('a', { href: '/api/sensors', target: '_blank', rel: 'noopener' }, 'All of it as open data'), CITY.repo ? [' · ', h('a', { href: CITY.repo.replace(/\/+$/, '') + '/blob/main/docs/IOT.md', target: '_blank', rel: 'noopener noreferrer' }, 'Add your own')] : null)]; }
  private page = (name: string, url: unknown, of: string) => (safeUrl(url) ? h('a', { class: 'off', href: safeUrl(url), target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${name}: the official page, ${of}` }, name) : null);
  /** Alerts, fires, lightning and roads. "None" is said only while the source answers. What a source itself holds for minor waits behind a button. */
  private watch() {
    const { live } = this.o, now = live.now(), out: Node[] = [];
    for (const w of CITY.conditions?.watch ?? []) {
      const l = [...live.events.values()].filter((e) => e.source === w.source && e.basis !== 'historical' && !(e.end && e.end < now) && !(e.start && e.start > now + 12 * 3600e3) && !(e.expires && e.expires < now)).sort((a, b) => b.severity - a.severity || b.t - a.t), f = this.feed(w.source), k = 'w:' + w.source;
      const head = h('div', { class: 'wh', 'data-k': k }, h('b', {}, w.name), h('em', { class: f.ok ? '' : 'ill' }, l.length ? `${l.length} ${f.stopped ? 'at its last answer' : 'reported'}` : f.ok ? w.none : 'Not known now'), h('small', { class: f.ok ? '' : 'ill' }, f.words), this.page(w.page[0], w.page[1], w.name));
      out.push(head, ...this.some(k, l.map((e) => this.notice(e, w.page)), Math.min(3, Math.max(1, l.filter((e) => e.severity > 0).length)), 0));
    }
    return h('section', { class: 'rds', 'data-k': 'watch' }, h('h3', {}, 'Going on'), ...out);
  }
  private notice(e: CityEvent, page: [string, string]) {
    const own = official(e.url, page[1]), what = [e.place, e.detail].filter(Boolean).join('. ');
    return h('div', { class: 'ev1', 'data-k': 'e:' + e.id }, h('button', { class: 'near rd', onclick: () => this.o.event(e.id) }, h('span', {}, e.title, what ? h('small', { class: 'clip' }, what) : null, h('small', { class: 'known' }, ...this.small(this.thing(e.source, e.t))))), own && own !== page[1] ? this.page(page[0], own, e.title) : null);
  }
  private some(id: string, rows: Node[], n: number, over = 1): Node[] { return rows.length <= n + over || this.all.has(id) ? rows : [...rows.slice(0, n), h('button', { class: 'lk more', 'data-k': 'more:' + id, onclick: () => { this.all.add(id); this.draw(true); this.to((rows[n] as HTMLElement).dataset.k); } }, `Show all ${rows.length}`)]; }
  /** the keyboard goes on from what a press brought, since the button is gone */
  private to(k?: string) { const e = [...this.body.querySelectorAll<HTMLElement>('[data-k]')].find((x) => x.dataset.k === k); (e?.nodeName === 'BUTTON' ? e : e?.querySelector<HTMLElement>('button'))?.focus({ preventScroll: true }); }

  private glance() {
    const { live } = this.o, out: Node[] = [], skies = (live.get('skies') as { name: string; lat: number; lon: number; t: number; text: string }[] | undefined) ?? [], put = (id: string, name: string, e: Entity | undefined, v: string | undefined, source: string, more?: string | null, t = e?.t ?? 0) => {
      const gone = e && v !== undefined ? this.over(e.source, t, e.expires) : null; if (gone) { out.push(this.none(id, name, 'No reading', [h('span', { class: 'ill' }, gone), document.createTextNode(' '), h('span', {}, this.feed(source).who)])); return; }
      if (!e || v === undefined) { const f = this.feed(source); out.push(this.none(id, name, 'No reading', [h('span', { class: 'ill' }, `${f.ok ? 'This one is silent. Its source: ' : ''}${f.words}`), document.createTextNode(' '), h('span', {}, f.who)])); return; }
      const k = this.thing(e.source, t); out.push(this.row(id, name, v, this.small(k), () => this.o.go(e.id), more, k.ill));
    };
    for (const s of skies) { const gone = this.over('weather-now', s.t); if (gone) { out.push(this.none('sky:' + s.name, `Sky, ${s.name}`, 'No reading', [h('span', { class: 'ill' }, gone), document.createTextNode(' '), h('span', {}, this.feed('weather-now').who)])); continue; } const k = this.thing('weather-now', s.t); out.push(this.row('sky:' + s.name, `Sky, ${s.name}`, s.text, this.small(k), () => this.o.fly(toX(s.lon), toZ(s.lat)), null, k.ill)); }
    if (!skies.length && sourceRecords().some((r) => r.id === 'weather-now')) put('sky', 'Sky', undefined, undefined, 'weather-now');
    for (const g of CITY.conditions?.glance ?? []) {
      const e = live.entities.get(g.of), m = e?.props.met as Partial<Met> | undefined, r = e && reading(e), d = e && snowOf(e), use = e && a(e), source = g.of.split(':')[0];
      put(`g:${g.of}:${g.what ?? ''}`, g.name, e, !e ? undefined : g.what === 'c' ? (typeof m?.c === 'number' ? minus(temp(m.c)) : undefined) : g.what === 'wind' ? (typeof m?.mps === 'number' ? windWords(m.mps, m.deg) : undefined) : g.what === 'snow' ? (d === undefined ? undefined : valueOf('snow', d)) : r ? firstOf(e) : undefined, source, g.what === 'snow' && e?.alt ? `${altitude(e.alt)} above the sea` : !g.what ? use : null, e && (g.what === 'snow' ? readAt(e, SNOW) : g.what ? e.t : readAt(e)));
    }
    return h('section', { class: 'rds', 'data-k': 'glance' }, h('h3', {}, 'At a glance'), ...out);
  }

  /** The day in other years, town by town, and the air now where a station speaks for the middle of the town. Its file is fetched when the panel is first opened. */
  private climate: Climate | null = null; private asked = 0;
  private years(): Node[] {
    const U = CITY.conditions?.usual, C = this.climate, now = this.o.live.now(); if (!U) return [];
    if (!C) { if (Date.now() - this.asked > 60e3) { this.asked = Date.now(); void fetch(`/city/${U.file}`).then((r) => (r.ok ? r.json() : null)).then((c: Climate | null) => { this.climate = c; if (c && this.body.isConnected) this.draw(); }, () => {}); } return []; }
    const by = stations(this.o.live, this.o.mets(), (x, z) => this.o.height(x, z) ?? 0), i = dayOf(now), t = (c: number) => minus(temp(c)), rec = sourceRecords().find((r) => r.id === U.source), rows = Object.entries(U.towns).flatMap(([n, [lat, lon]]) => {
      const d = C.towns[n]?.days[i]; if (!d) return []; const [high, low, highest, hy, lowest, ly, of] = d, x = toX(lon), z = toZ(lat), y = this.o.height(x, z), one = speaks('temp', { x, z, y }, by.temp)?.st, odd = one && beside(one.v, d);
      return [h('div', { class: 'near rd', 'data-k': 'y:' + n }, h('span', {}, n, h('small', {}, `Highest on this date ${t(highest)} in ${hy}, lowest ${t(lowest)} in ${ly}, of ${of} years measured`), one ? h('small', {}, `Now ${t(one.v)} at ${one.name}${odd ? `, ${odd}` : ''}`) : null), h('em', {}, high === null || low === null ? 'Not known' : `${t(high)} / ${t(low)}`))];
    });
    return rows.length ? [h('section', { class: 'rds', 'data-k': 'years' }, h('h3', {}, 'This day in other years'), h('p', { class: 'story' }, `The usual high and low, from ${C.usual[0]} to ${C.usual[1]}, and the records.`), ...this.some('years', rows, 2), h('p', { class: 'credits', 'data-k': 'years-from' }, basisMark('historical'), ` read ${asOfWords(C.read)}, `, safeUrl(C.source[1]) ? h('a', { href: safeUrl(C.source[1]), target: '_blank', rel: 'noopener noreferrer' }, rec ? shortName(rec.provider) : C.source[0]) : C.source[0], '. Each town\'s record is joined from several stations.'), this.long(U.long))] : [];
  }
  /** Every year since the records began: fetched when it is unfolded, and kept so when the panel is drawn again. */
  private far: LongYears | null = null; private longEl: HTMLElement | null = null;
  private long(file?: string): Node | null {
    if (!file) return null; if (this.longEl) return this.longEl.isConnected ? h('details', { 'data-k': 'long', 'data-still': '' }) : this.longEl;   // on the page it stays where it is, with the keyboard in it: settle.ts goes by the key
    const box = h('div', {}, h('p', { class: 'story' }, 'Fetching the record…')), d = h('details', { class: 'longbox', 'data-k': 'long', 'data-still': '' }, h('summary', {}, 'Every year since the records began'), box) as HTMLDetailsElement;
    d.addEventListener('toggle', () => { if (!d.open || this.far) return; void fetch(`/city/${file}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((f: LongYears) => { this.far = f; box.replaceChildren(longYears(f)); }, () => box.replaceChildren(h('p', { class: 'story' }, 'The record could not be fetched. Close this and open it again to try once more.'))); }); return (this.longEl = d);
  }

  /** All instruments, by what they measure. A group stays when its source has gone quiet, and says so. */
  private groups(): Node[] {
    const { live, mets } = this.o, now = live.now(), by = stations(live, mets(), (x, z) => this.o.height(x, z) ?? 0), layers = new Map<string, Entity[]>(); for (const e of instruments(live.entities.values())) { const id = layerOfEntity(e)?.id; if (id) layers.set(id, [...(layers.get(id) ?? []), e]); }
    /** what has stopped, by name, the last to be heard first */
    const lost = (l: { name: string; t: number }[]) => l.sort((p, q) => q.t - p.t).slice(0, 8).map((q) => `${q.name}, last read ${ago(now - q.t)} ago`).join('; ') + (l.length > 8 ? `; and ${l.length - 8} more` : '');
    const out: Node[] = [], group = (id: string, name: string, from: string[], rows: Node[], n: number, top: Node[] = [], still: { name: string; t: number }[] = []) => {
      const k = knownOf(from, live); if (!rows.length && !top.length && !still.length && !k.trust.sources.length) return; const gone = [...this.heard.values()].filter((q) => from.includes(q.layer) && !live.entities.has(q.e.id) && (id !== 'wind' || (q.e.props.met as Partial<Met> | undefined)?.mps !== undefined) && (id !== 'snow' || snowOf(q.e) !== undefined));
      out.push(h('details', { class: 'views', 'data-k': 'g:' + id, open: this.open.get(id) ?? false, ontoggle: (e: Event) => this.open.set(id, (e.target as HTMLDetailsElement).open) }, h('summary', {}, h('span', {}, name), h('em', { class: k.ill || !(rows.length || top.length) ? 'ill' : '' }, rows.length ? `${rows.length} reporting${k.ill ? ', source late' : ''}` : 'no reading')),
        h('div', { role: 'group', 'aria-label': name }, knownBy(k, now, this.once(id)), ...top, ...this.some(id, rows, n), rows.length || top.length ? null : h('p', { class: 'ill' }, 'Nothing to read now.'), still.length ? h('p', { class: 'ill', 'data-k': 'still' }, `Stopped: ${lost(still)}.`) : null, gone.length ? h('p', { class: 'ill', 'data-k': 'gone' }, `Silent since you came: ${lost(gone.map((q) => ({ name: bare(q.e.label), t: id === 'snow' ? readAt(q.e, SNOW) : id === 'temp' ? readAt(q.e, 'Air') : q.e.t })))}.`) : null)));
    };
    const row = (s: Station, v: string, more?: string | null) => { const k = this.thing(s.source, s.t); return this.row('r:' + s.id, s.name, v, this.small(k, false), () => this.o.go(s.id), more, k.ill); };
    const air = by.temp.map((s) => ({ ...s, c: s.v, at: s.t })), sig = air.map((m) => m.id + m.c + m.t + !!faded(m.at, now)).join();
    group('temp', 'Air temperature', SHOWS.temp, by.temp.sort((p, q) => q.v - p.v).map((s) => row(s, minus(temp(s.v)), altitude(s.y))), 4, air.length > 2 ? [...airTold(air, (m) => !!faded(m.at!, now)).map((t) => h('p', { class: 'story' }, t)), h('div', { 'data-k': 'chart:' + sig, 'data-still': '' }, airChart(air, (m) => this.o.go(m.id), (m) => `, read ${ago(live.now() - m.at!)} ago`, (m) => !!faded(m.at!, now))), h('p', { class: 'story' }, 'The dots are observed. The line between them is estimated.'), h('label', { class: 'ly', 'data-k': 'warm' }, h('input', { type: 'checkbox', checked: this.o.warm(), onchange: (e: Event) => this.o.setWarm((e.target as HTMLInputElement).checked) }), h('i'), h('span', {}, 'Colour the land by it'))] : [], by.gone.temp);
    group('wind', 'Wind', SHOWS.wind, by.wind.sort((p, q) => q.v - p.v).map((s) => row(s, windWords(s.v, s.deg), low(s))), 5, [], by.gone.wind);
    const wet = (layers.get('waterlevels') ?? []).map((e) => ({ e, over: !!this.over(e.source, readAt(e), e.expires) })), water = wet.filter((x) => !x.over).map(({ e }) => ({ e, a: against(reading(e)!.value, e.props.usual as [number, number] | undefined) }));
    group('water', 'Lakes, rivers and creeks', ['waterlevels'], water.map(({ e }) => { const k = this.thing(e.source, e.t); return this.row('r:' + e.id, e.label, firstOf(e), this.small(k, false), () => this.o.go(e.id), a(e), k.ill); }), 6, water.length ? [h('p', { class: 'story' }, `${water.filter((x) => x.a?.mark === '▼').length} below usual for the month, ${water.filter((x) => x.a?.mark === '●').length} usual, ${water.filter((x) => x.a?.mark === '▲').length} above. For ${water.filter((x) => !x.a).length} it is not known.`)] : [], wet.filter((x) => x.over).map(({ e }) => ({ name: e.label, t: readAt(e) })));
    group('air', 'Air quality', SHOWS.air, by.air.map((s) => row(s, valueOf('air', s.v, undefined, s))), 5, [], by.gone.air);
    group('snow', 'Snow on the ground', SHOWS.snow, by.snow.sort((p, q) => q.v - p.v).map((s) => row(s, valueOf('snow', s.v), altitude(s.y))), 5, [], by.gone.snow);
    // what a city measures besides, under the names of its own layers; a weather station with neither air nor wind has none
    const told = (e: Entity) => { const m = e.props.met as Partial<Met> | undefined; return m?.c !== undefined || m?.mps !== undefined || snowOf(e) !== undefined || !!reading(e, 'Air') || !!reading(e, 'Air Quality Health Index'); }, main = Object.values(SHOWS).flat(), rest = new Map<string, Entity[]>();
    for (const [id, l] of layers) if (id !== 'waterlevels') { const k = main.includes(id) ? '' : id, q = k ? l : l.filter((e) => !told(e)); if (q.length) rest.set(k, [...(rest.get(k) ?? []), ...q]); }
    for (const [id, l] of rest) {
      const on = l.map((e) => ({ e, over: !!this.over(e.source, readAt(e), e.expires) })), rows = on.filter((x) => !x.over).sort((p, q) => p.e.label.localeCompare(q.e.label)).map(({ e }) => { const k = this.thing(e.source, readAt(e)); return this.row('r:' + e.id, e.label, firstOf(e), this.small(k, false), () => this.o.go(e.id), reading(e)!.name, k.ill); });
      group(id || 'other', id ? layerOfEntity(l[0])!.name : 'Other instruments', id ? [id] : [...new Set(l.map((e) => layerOfEntity(e)!.id))], rows, 4, [], on.filter((x) => x.over).map(({ e }) => ({ name: e.label, t: readAt(e) })));
    }
    return out;
  }

  // ------------------------------------------------------------ places side by side
  private results = h('ul', { class: 'res', 'aria-label': 'Places found' }); private said = h('p', { class: 'quiet', role: 'status' });
  private inp = h('input', { type: 'search', placeholder: 'Add a place', 'aria-label': 'Add a place to compare', autocomplete: 'off', spellcheck: false, value: '', oninput: () => this.look(), onkeydown: (e: Event) => { const k = (e as KeyboardEvent).key, b = this.results.querySelector('button'); if (k === 'Enter') b?.click(); else if (k === 'ArrowDown' && b) { e.preventDefault(); b.focus(); } } });
  private pick = h('div', { 'data-k': 'pick', 'data-still': '' }, this.inp, h('button', { class: 'lk more', onclick: () => this.add(this.o.here()) }, 'Add the middle of the map'), this.said, this.results);
  private look() {
    const q = this.inp.value.trim(), l = q ? this.o.find(q) : []; this.said.textContent = !q ? '' : l.length ? `${l.length} found` : 'Nothing to compare by that name.' /* the same for whatever is not offered */;
    this.results.replaceChildren(...l.map((p) => h('li', {}, h('button', { onclick: () => this.add(p) }, h('span', {}, p.n), h('em', {}, p.k)))));
  }
  /** which of them are on open water; null while that is not known */ private wets = new Map<string, boolean | null>();
  private ask(p: Place) {
    if (p.wet || typeof this.wets.get(p.id) === 'boolean') return; this.wets.set(p.id, null);
    this.o.wet(p.x, p.z).then((v) => { this.wets.set(p.id, v); if (this.body.isConnected) this.draw(); }, () => setTimeout(() => { if (this.chosen.includes(p)) this.ask(p); }, 15e3));
  }
  private add(p: Place) {
    const there = this.chosen.some((c) => c.id === p.id), full = this.chosen.length >= MOST; if (!there && !full) { this.chosen.push(p); this.ask(p); } this.inp.value = ''; this.results.replaceChildren(); this.draw(true);
    this.said.textContent = there ? `${p.n} is there already.` : full ? `No more than ${MOST}. Take one away first.` : `${p.n} added.`; if (!this.inp.isConnected) return; this.inp.focus({ preventScroll: true });
  }
  private drop(p: Place) { this.chosen = this.chosen.filter((c) => c !== p); this.draw(true); this.said.textContent = `${p.n} taken away.`; this.inp.focus({ preventScroll: true }); }
  private side(): Node[] {
    const { live, mets, height } = this.o, m = mets(), by = stations(live, m, (x, z) => height(x, z) ?? 0), env = live.get('snow') as SnowEnv | undefined, spots = this.chosen.map((p): Spot => ({ x: p.x, z: p.z, y: height(p.x, p.z), wet: p.wet ?? this.wets.get(p.id) })), n = this.chosen.length;
    const head = h('tr', { 'data-k': 'names' }, ...this.chosen.map((p) => h('th', { scope: 'col', 'data-k': p.id }, h('button', { class: 'pl', title: 'Show it on the map', onclick: () => this.o.fly(p.x, p.z) }, p.n), h('small', {}, p.k), h('button', { class: 'lk', 'aria-label': `Take ${p.n} away`, onclick: () => this.drop(p) }, 'Take away'))));
    const lines = (Object.keys(NAMES) as Measure[]).flatMap((k) => { const f = spots.map((s) => figure(k, s, by, m, env)); const who = this.who(k, f); return [this.title(k, NAMES[k], n, who.join('; ')), h('tr', { 'data-k': 'v:' + k }, ...f.map((q, i) => h('td', { 'data-k': this.chosen[i].id }, ...this.cell(k, q, this.twin(f, i), who.length > 1, speaks(k, spots[i], by.gone[k])))))]; });
    const land = trustOf('land', live), alt = [this.title('height', 'Height above the sea', n), h('tr', { 'data-k': 'v:height' }, ...spots.map((s, i) => h('td', { 'data-k': this.chosen[i].id }, s.y === undefined ? h('p', { class: 'not' }, 'Not known yet') : h('button', { class: 'fig', onclick: () => this.o.fly(this.chosen[i].x, this.chosen[i].z) }, altitude(s.y)), h('small', { class: 'known' }, basisMark('recorded'), ' ', h('span', {}, 'the land of the map')))))];
    return [this.pick.isConnected ? h('div', { 'data-k': 'pick' }) : this.pick /* it stays where it stands, with what is typed in it */, ...(n ? [h('table', { class: 'side', 'data-k': 'table' }, h('caption', { class: 'sr' }, 'Present conditions at the places you chose'), h('thead', {}, head), h('tbody', {}, ...lines, ...alt))] : [h('p', { class: 'story', 'data-k': 'hint' }, `Choose two or three places. Each figure is that of a station near enough, or is worked out between stations and says so.`)]), ...(n === 1 ? [h('p', { class: 'story', 'data-k': 'one' }, 'Add another to compare.')] : []), this.rules(), ...(n && land.sources.length ? [h('div', { 'data-k': 'land' }, h('h3', {}, 'The land'), knownBy({ basis: land.basis, age: ageWords(land, live.now()), who: sourceWords(land), trust: land }, live.now(), this.once('land')))] : [])];
  }
  private title(k: string, name: string, n: number, who = '') { return h('tr', { class: 'mt', 'data-k': 't:' + k }, h('th', { scope: 'rowgroup', colSpan: n }, h('b', {}, name), who ? h('small', {}, who) : null)); }
  private office = (id: string) => { const r = sourceRecords().find((x) => x.id === id); return r ? shortName(r.provider) : 'source not known'; };
  /** whose readings stand in a row: told once, over it, and in each figure too where they are not all of one */
  private who(m: Measure, f: Figure[]) { return [...new Set(f.flatMap((q) => (q.is === 'read' ? [this.office(q.near.st.source)] : q.is === 'worked' ? [...new Set(q.from)].map(this.office) : q.is === 'silent' ? knownOf(SHOWS[m], this.o.live).trust.sources.map((s) => shortName(s.provider)) : [])))]; }
  /** the first of the places that has this figure from the same station */
  private twin(f: Figure[], i: number) { const q = f[i], j = q.is === 'read' ? f.findIndex((o) => o.is === 'read' && o.near.st.id === q.near.st.id) : -1; return j >= 0 && j < i ? this.chosen[j].n : null; }
  private cell(m: Measure, f: Figure, twin: string | null, tell: boolean, /** one near enough that has stopped */ lost?: Near): Node[] {
    const now = this.o.live.now(), small = (...k: (Node | string)[]) => h('small', {}, ...k), stopped = (name: string, t: number) => h('small', { class: 'ill' }, `${name} has stopped, last read ${ago(now - t)} ago`), gone = lost && (f.is !== 'read' || lost.far < f.near.far) ? [stopped(lost.st.name, lost.st.t)] : [];
    if (f.is === 'water') return [h('p', { class: 'not' }, 'No figure on water'), small('It is measured on land')];
    if (f.is === 'waits') return [h('p', { class: 'not' }, 'Not known yet'), small('Waiting for the land of this place')];
    if (f.is === 'silent') { const k = knownOf(SHOWS[m], this.o.live); return [h('p', { class: 'not' }, 'No reading now'), h('small', { class: 'ill' }, k.age || 'source not known'), ...gone]; }
    const { near } = f, st = near.st; if (f.is === 'far') { const ill = knownOf(SHOWS[m], this.o.live); return [h('p', { class: 'not' }, 'No station near enough'), small('The nearest is ', h('button', { class: 'lk', 'data-k': 's:' + st.id, onclick: () => this.o.go(st.id) }, st.name), ` ${nearWords(near)}`), ...(f.mixed ? [small('The winds round it differ too much to work one out')] : []), ...gone, ...ill.trust.ill.map((q) => h('small', { class: 'ill' }, `${q.name}: ${ageWords(q, now)}`)) /* one nearer may be among what is silent */]; }
    const est = f.is === 'worked', v = valueOf(m, f.v, f.is === 'read' ? f.deg : undefined, st, est), go = h('button', { class: 'fig' + (est ? ' est' : ''), 'aria-label': `${v}. Show ${st.name} on the map`, 'data-k': 's:' + st.id, onclick: () => this.o.go(st.id) }, v);
    if (est) return [go, h('small', { class: 'known' }, basisMark('estimated')), small(`Between ${f.n} stations${m === 'wind' ? '' : m === 'snow' ? ', by height' : ', by height and distance'}. The nearest: ${st.name}, ${nearWords(near)}`), small(`Oldest reading ${ago(now - f.since)} ago`), ...gone, ...knownOf(SHOWS[m], this.o.live).trust.ill.map((q) => h('small', { class: 'ill' }, `${q.name}: ${ageWords(q, now)}`)) /* what it lacks */];
    const k = this.thing(st.source, st.t); return [go, h('small', { class: 'known' }, basisMark('observed')), small(`${st.name}, ${nearWords(near)}`), h('small', { class: k.ill ? 'ill' : '' }, k.age), ...(tell ? [small(k.who)] : []), ...(m === 'wind' && low(st) ? [small(`${low(st)}, where it is lighter`)] : []), ...(twin ? [small(`The same station as for ${twin}, so the same figure`)] : []), ...gone];
  }
  /** The limits, in the words of the one place where they are written down. */
  private rules() {
    return h('details', { class: 'views', 'data-k': 'rules', open: this.open.get('rules') ?? false, ontoggle: (e: Event) => this.open.set('rules', (e.target as HTMLDetailsElement).open) }, h('summary', {}, h('span', {}, 'How a station is chosen')), h('div', { class: 'more-src' }, ...(Object.keys(NAMES) as Measure[]).map((k) => h('p', {}, h('b', {}, NAMES[k]), `: no further than ${away(LIMITS[k].far)}, and no more than ${altitude(LIMITS[k].up)} higher or lower. ${LIMITS[k].why}`)),
      h('p', {}, `Of those the nearest speaks, with a difference in height counted as distance; but a wind measured at the usual 10 m above the ground goes before a nearer one measured lower. Some stations give their place only to a kilometre or so: their distance is told as “about”.`), h('p', {}, `Where none is near enough, temperature, wind and snow are worked out between stations if these allow it: snow only within ${away(SNOW_REACH)} of one and never on open water, wind only from two or more within ${away(WIND_REACH)} that blow much the same way, and then without its direction, which would be a guess. Air quality never is. A station that has stopped is not used.`)));
  }
}
const low = (s: { h?: number }) => (at10m(1, s.h) === 1 ? null : `Measured ${METRIC ? `${Math.round(s.h! * 10) / 10} m` : `${Math.round(s.h! * 3.281)} ft`} above the ground`);
/** the first reading of an instrument, as people write it */
const firstOf = (e: Entity) => { const r = reading(e)!, chip = /^AQHI (.+)$/.exec(String(e.props.chip ?? ''))?.[1]; return chip ? `${chip}${typeof e.props.risk === 'string' ? `, ${e.props.risk.toLowerCase()} risk` : ''}` : `${digits(r.value, r.value > 100 ? 1 : r.value < 1 ? 0.1 : 1)} ${r.unit}`.trim(); };
const a = (e: Entity) => { const r = reading(e), q = r && against(r.value, e.props.usual as [number, number] | undefined); return q ? `${q.mark} ${q.word} for the month` : null; };
