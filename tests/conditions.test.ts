import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { CITY, cityFiles, type City } from '../shared/city.ts';
import { toLat, toLon, toX, toZ } from '../shared/geo.ts';
import type { CityEvent, Entity, SourceHealth, SourceRecord } from '../shared/model.ts';
import { METRIC } from '../shared/units.ts';
import { figure, LIMITS, speaks, stations, STEADY, WIND_REACH, type Measure, type Spot, type Station } from '../web/src/live/conditions.ts';
import { nearest, type Met } from '../web/src/live/field.ts';
import type { Live } from '../web/src/live/store.ts';
import { setRecords } from '../web/src/live/trust.ts';
import { away, Conditions, knownOf, nearWords, official, valueOf, windWords, type Around, type Place } from '../web/src/ui/conditions.ts';
import { inside } from '../web/src/engine/inside.ts';
import { Search, type Thing } from '../web/src/ui/search.ts';
import { settle } from '../web/src/ui/settle.ts';

// as much of a page as the panel needs: there is no browser here
class N { parentNode: E | null = null; childNodes: N[] = []; nodeName = '#text'; constructor(public nodeValue: string | null = null) {} get textContent(): string { return this.nodeValue ?? this.childNodes.map((c) => c.textContent).join(''); } get nextSibling() { const l = this.parentNode?.childNodes ?? []; return l[l.indexOf(this) + 1] ?? null; } remove() { if (!this.parentNode) return; const l = this.parentNode.childNodes; l.splice(l.indexOf(this), 1); this.parentNode = null; } }
class E extends N {
  map: Record<string, string> = {}; on: Record<string, (e: object) => void> = {}; hidden = false; checked = false; open = false; value = ''; onclick: unknown = null; scrollTop = 0; style = {};
  constructor(tag: string) { super(null); this.nodeName = tag.toUpperCase(); }
  get attributes() { return Object.entries(this.map).map(([name, value]) => ({ name, value })); } get firstChild() { return this.childNodes[0] ?? null; } get children() { return this.childNodes.filter((c): c is E => c instanceof E); }
  get dataset(): Record<string, string> { const d: Record<string, string> = {}; for (const [k, v] of Object.entries(this.map)) if (k.startsWith('data-')) d[k.slice(5)] = v; return d; }
  get className() { return this.map.class ?? ''; } set className(v: string) { this.map.class = v; } get classList() { return { contains: (c: string) => this.className.split(' ').includes(c), toggle: () => {}, add: () => {}, remove: () => {} }; }
  get isConnected(): boolean { return this === drawer || !!this.parentNode?.isConnected; } override get textContent(): string { return super.textContent; } override set textContent(v: string) { this.replaceChildren(...(v ? [v] : [])); }
  append(...l: (N | string)[]) { for (const c of l) this.insertBefore(typeof c === 'string' ? new N(c) : c, null); } replaceChildren(...l: (N | string)[]) { for (const c of [...this.childNodes]) c.remove(); this.append(...l); }
  insertBefore(n: N, at: N | null) { n.remove(); this.childNodes.splice(at ? this.childNodes.indexOf(at) : this.childNodes.length, 0, n); n.parentNode = this; }
  hasAttribute(k: string) { return k in this.map; } getAttribute(k: string) { return this.map[k] ?? null; } setAttribute(k: string, v: string) { this.map[k] = String(v); } removeAttribute(k: string) { delete this.map[k]; }
  addEventListener(k: string, f: (e: object) => void) { this.on[k] = f; } focus() { doc.activeElement = this; } contains(n: N | null): boolean { for (; n; n = n.parentNode) if (n === this) return true; return false; }
  all(): E[] { return this.children.flatMap((c) => [c, ...c.all()]); } querySelector(t: string) { return this.all().find((e) => e.nodeName === t.toUpperCase()) ?? null; } querySelectorAll(q: string) { if (q !== '[data-k]') throw new Error(q); return this.all().filter((e) => e.dataset.k !== undefined); }
}
let drawer: E; const doc = { activeElement: null as E | null, createElement: (t: string) => new E(t), createElementNS: (_: string, t: string) => new E(t), createTextNode: (s: string) => new N(s), addEventListener: () => {} };
beforeAll(() => { drawer = new E('section'); vi.stubGlobal('Node', N); vi.stubGlobal('Element', E); vi.stubGlobal('HTMLElement', E); vi.stubGlobal('document', doc); vi.stubGlobal('addEventListener', () => {}); vi.useFakeTimers(); });
afterAll(() => { vi.useRealTimers(); vi.unstubAllGlobals(); setRecords([]); });

const NOW = Date.UTC(2026, 11, 29, 20), MIN = 60e3, H = 60 * MIN;
const rec = (id: string, shows: string[], o: Partial<SourceRecord> = {}) => ({ id, name: `The ${id}`, provider: `${id} office`, docs: `https://${id}.example/`, license: 'Open', status: 'integrated', basis: 'observed', shows, ...o }) as SourceRecord;
const RECS = [rec('weather-stations', ['weatherstations', 'wind'], { fresh: { late: 90, stopped: 180 } }), rec('mountain-snow', ['snowstations'], { fresh: { late: 180, stopped: 360 } }), rec('air-quality-health', ['airquality'], { fresh: { late: 120, stopped: 240 } }), rec('river-gauges', ['waterlevels'], { fresh: { late: 180, stopped: 480 } }), rec('weather-now', ['weather'], { fresh: { late: 90, stopped: 180 } }), rec('weather-alerts', ['weatheralerts'], { asked: 30 }), rec('wildfires-bc', ['weatheralerts'], { asked: 120 }), rec('eccc-lightning', ['weatheralerts'], { asked: 45 }), rec('drivebc', ['roads'], { asked: 20 })];
const health = (id: string, o: Partial<SourceHealth> = {}): SourceHealth => ({ id, state: 'ok', failures: 0, entities: 5, events: 0, intervalMs: 6e4, lastSuccess: NOW - MIN, newestObservation: NOW - 20 * MIN, ...o });
const sensor = (id: string, label: string, x: number, z: number, y: number, props: object, min = 20): Entity => ({ id, kind: id.startsWith('river') ? 'gauge' : 'sensor', source: id.split(':')[0], label, lat: toLat(z), lon: toLon(x), alt: y, t: NOW - min * MIN, basis: 'observed', props: props as Entity['props'] });
const world = (l: Entity[], o: { ill?: SourceHealth[]; events?: CityEvent[]; env?: Record<string, unknown> } = {}) => ({ now: () => NOW, connected: true, entities: new Map(l.map((e) => [e.id, e])), events: new Map((o.events ?? []).map((e) => [e.id, e])), health: new Map([...RECS.map((r) => health(r.id)), ...(o.ill ?? [])].map((h) => [h.id, h])), get: (k: string) => o.env?.[k] }) as unknown as Live;
const wx = (n: string, x: number, y: number, c: number, o: { mps?: number; deg?: number; h?: number; min?: number; cm?: number } = {}) => sensor('weather-stations:' + n, n, x, 0, y, { readings: [{ name: 'Air', value: c, unit: '°C' }, ...(o.cm !== undefined ? [{ name: 'Snow on the ground', value: o.cm, unit: 'cm' }] : [])], met: { c, mps: o.mps, deg: o.deg, h: o.h } }, o.min);
const snow = (n: string, x: number, y: number, cm: number, min = 20) => sensor('mountain-snow:' + n, n + ' snow station', x, 0, y, { readings: [{ name: 'Snow on the ground', value: cm, unit: 'cm' }] }, min);
const aqhi = (n: string, x: number, v: number, min = 20) => sensor('air-quality-health:' + n, 'Air quality, ' + n, x, 0, 350, { readings: [{ name: 'Air Quality Health Index', value: v, unit: '' }], chip: `AQHI ${v}`, risk: 'Low' }, min);
const metsOf = (live: Live): Met[] => [...live.entities.values()].filter((e) => e.props.met).map((e) => ({ id: e.id, name: e.label, x: (toLonX(e)), z: 0, y: e.alt!, at: e.t, ...(e.props.met as object) }));
const toLonX = (e: Entity) => (e.lon - toLon(0)) / (toLon(1) - toLon(0));
const by = (live: Live, mets = metsOf(live)) => stations(live, mets, () => 0, RECS), fig = (m: Measure, x: number, y: number | undefined, live: Live, env?: object) => figure(m, { x, z: 0, y }, by(live), metsOf(live), env);

describe('the station that speaks for a place', () => {
  const st = (name: string, x: number, y: number, o: Partial<Station> = {}): Station => ({ id: name, name, source: 's', x, z: 0, y, t: NOW, v: 1, ...o }), who = (m: Measure, y: number | undefined, l: Station[]) => speaks(m, { x: 0, z: 0, y }, l)?.st.name;
  it('stands within the limits of its measure, and not beyond', () => {
    for (const m of ['temp', 'wind', 'air', 'snow'] as Measure[]) { const { far, up } = LIMITS[m]; expect(who(m, 400, [st('in', far, 400)])).toBe('in'); expect(who(m, 400, [st('out', far + 1, 400)])).toBeUndefined(); expect(who(m, 400, [st('in', 0, 400 + up)])).toBe('in'); expect(who(m, 400, [st('up', 0, 401 + up)])).toBeUndefined(); expect(who(m, 400, [st('down', 0, 399 - up)])).toBeUndefined(); }
  });
  it('is the nearest, with height counted as distance', () => { expect(who('temp', 400, [st('a', 3000, 400), st('b', 2000, 400)])).toBe('b'); expect(who('temp', 600, [st('valley', 4000, 370), st('slope', 5000, 600)])).toBe('slope'); });
  it('is a wind measured at 10 m before one measured lower', () => { expect(who('wind', 400, [st('farm', 500, 400, { h: 1.5 }), st('airport', 4000, 400, { h: 10 })])).toBe('airport'); expect(who('wind', 400, [st('farm', 500, 400, { h: 1.5 }), st('airport', 6000, 400, { h: 10 })])).toBe('farm'); });
  it('is nobody while the height of the place is not known', () => expect(who('temp', undefined, [st('a', 0, 400)])).toBeUndefined());
  it('keeps to the limits of the line at the top of the page for temperature, as the page says', () => { const m = (x: number, y: number): Met[] => [{ id: 'a', name: 'a', x, z: 0, y, c: 1 }]; for (const [x, y] of [[LIMITS.temp.far - 1, 400], [LIMITS.temp.far + 1, 400], [0, 400 + LIMITS.temp.up], [0, 401 + LIMITS.temp.up]]) expect(!!nearest(m(x, y), 0, 0, 400, 'c')).toBe(who('temp', 400, [st('a', x, y)]) === 'a'); });
});

describe('a figure for a place', () => {
  const valley = [wx('A', 0, 400, 2, { mps: 3, deg: 180, h: 10, cm: 0 }), wx('B', 6000, 420, 3, { mps: 3, deg: 180, h: 10 }), wx('C', 9000, 450, 2.5)], hills = [wx('H', 20000, 1300, -4), wx('I', 24000, 1800, -7), snow('S', 20000, 1300, 40), snow('T', 24000, 1800, 80)];
  it('is read where a station is near, with how far and how much lower it is', () => { const f = fig('temp', 1000, 500, world(valley)); expect(f).toMatchObject({ is: 'read', v: 2, near: { st: { name: 'A' } } }); if (f.is === 'read') { expect(f.near.far).toBeCloseTo(1000, 0); expect(f.near.up).toBe(-100); } });
  it('is worked out between valley and mountain, and says from how many and how old', () => {
    const f = fig('temp', 10000, 900, world([...valley, ...hills, wx('Old', 5000, 430, 9, { min: 100 })])); expect(f).toMatchObject({ is: 'worked', n: 6, since: NOW - 100 * MIN, from: ['weather-stations'] }); if (f.is === 'worked') { expect(f.v).toBeLessThan(2); expect(f.v).toBeGreaterThan(-4); }
  });
  it('is left out where no station is near enough, with the nearest named', () => { expect(fig('temp', 40000, 400, world(valley))).toMatchObject({ is: 'far', near: { st: { name: 'C' } } }); expect(fig('wind', 0, 1500, world(valley))).toMatchObject({ is: 'far', near: { st: { name: 'A' }, up: -1100 } }); });
  it('is a wind between stations a little farther than one may stand', () => { const f = fig('wind', 13000, 420, world(valley)); expect(f).toMatchObject({ is: 'worked', n: 2 }); if (f.is === 'worked') { expect(f.v).toBeCloseTo(3, 1); expect(f).not.toHaveProperty('deg'); } });
  const W = (id: string, x: number, mps: number, deg?: number, y = 400, h = 10): Met => ({ id: 'weather-stations:' + id, name: id, x, z: 0, y, mps, deg, h, at: NOW - 20 * MIN }), blow = (l: Met[], p: Partial<Spot> = {}) => figure('wind', { x: 0, z: 0, y: 400, ...p }, stations(world([]), l, () => 0, RECS), l);
  it('is no wind where they blow against each other, though a mean of them would be calm', () => {
    expect(blow([W('n', -6000, 8, 0), W('s', 6000, 8, 180)])).toMatchObject({ is: 'far', mixed: true }); expect(blow([W('n', -6000, 8, 0), W('e', 6000, 8, 90)])).toMatchObject({ is: 'far', mixed: true });
    const same = blow([W('n', -6000, 8, 0), W('e', 6000, 8, 50)]); expect(same).toMatchObject({ is: 'worked', n: 2 }); if (same.is === 'worked') { expect(same.v / 8).toBeGreaterThan(STEADY); } expect(blow([W('n', -6000, 0.2), W('s', 6000, 0.3, 180)])).toMatchObject({ is: 'worked' });
  });
  it('is no wind from one station alone, nor from one far above or below, nor against one that does not tell from where', () => {
    expect(blow([W('only', 7000, 8, 0)]).is).toBe('far'); expect(blow([W('near', 7000, 8, 0), W('beyond', WIND_REACH + 1, 8, 0)]).is).toBe('far'); expect(blow([W('ridge', 3000, 14, 270, 1300), W('ridge2', 4000, 14, 270, 1300)]).is).toBe('far'); expect(blow([W('down', 3000, 14, 270, 400), W('down2', 4000, 14, 270, 400)], { y: 1300 }).is).toBe('far');
    expect(blow([W('dumb', 6000, 6), W('calm', 7000, 0.3), W('calm2', 7500, 0.3)])).toMatchObject({ is: 'far', mixed: true });
  });
  it('waits while the height is not known, and does not say that none is near', () => { for (const m of ['temp', 'wind'] as Measure[]) expect(fig(m, 0, undefined, world(valley))).toEqual({ is: 'waits' }); expect(fig('temp', 0, undefined, world([]))).toEqual({ is: 'silent' }); });
  it('of snow is none on open water, and waits while that is not known', () => { const l = world(valley), at = (wet?: boolean | null, m: Measure = 'snow') => figure(m, { x: 0, z: 0, y: 400, wet }, by(l), metsOf(l)).is; expect([at(true), at(null), at(false), at()]).toEqual(['water', 'waits', 'read', 'read']); expect([at(true, 'temp'), at(null, 'temp')]).toEqual(['read', 'read']); });
  it('has the age of its own reading where a station said something newer', () => {
    const e = snow('S', 0, 400, 65); (e.props.readings as { t?: number }[])[0].t = NOW - 5 * H; expect(fig('snow', 0, 400, world([e]))).toMatchObject({ is: 'read', near: { st: { t: NOW - 5 * H, state: 'late' } } });
    (e.props.readings as { t?: number }[])[0].t = NOW - 7 * H; const v = by(world([e])); expect(v.snow).toEqual([]); expect(v.gone.snow).toMatchObject([{ name: 'S', t: NOW - 7 * H }]);
  });
  it('keeps apart what has stopped or run out, though the page still has it', () => { const old = wx('Old', 0, 400, 1, { mps: 2, deg: 0, min: 200 }), out = { ...wx('Out', 0, 400, 1, { mps: 2, deg: 0, min: 100 }), expires: NOW - 1 }, l = world([old, out]), v = by(l, metsOf(l).slice(0, 1)); expect([v.temp, v.wind]).toEqual([[], []]); expect(v.gone.temp.map((s) => s.name)).toEqual(['Old', 'Out']); expect(v.gone.wind.map((s) => s.name)).toEqual(['Old', 'Out']); });
  it('of snow follows the height, within reach of the stations that stand for the hills', () => {
    const env = { stations: [{ id: 'S' }, { id: 'T' }] }, l = world([...valley, ...hills]), f = fig('snow', 12000, 1550, l, env); expect(f).toMatchObject({ is: 'worked', n: 3, from: ['weather-stations', 'mountain-snow'] }); if (f.is === 'worked') expect(f.v).toBeCloseTo(0.6, 2);
    expect(fig('snow', 12000, 2300, l, env).is).toBe('far'); expect(fig('snow', 60000, 1550, l, env).is).toBe('far'); expect(fig('snow', 12000, 1550, l, { stations: [{ id: 'S' }] }).is).toBe('far');
  });
  it('of the air is never worked out', () => { const l = world([aqhi('K', 0, 2), aqhi('V', 50000, 3)]); expect(fig('air', 5000, 400, l)).toMatchObject({ is: 'read', v: 2 }); expect(fig('air', 25000, 400, l).is).toBe('far'); });
  it('does not come from a station that has stopped; one that is late may speak, and is marked', () => {
    expect(fig('temp', 0, 400, world([wx('Old', 0, 400, 9, { min: 181 }), wx('New', 3000, 400, 1)]))).toMatchObject({ is: 'read', v: 1 }); expect(fig('temp', 0, 400, world([wx('Late', 0, 400, 9, { min: 100 })]))).toMatchObject({ is: 'read', near: { st: { state: 'late' } } }); expect(fig('temp', 0, 400, world([wx('Old', 0, 400, 9, { min: 181 })]))).toEqual({ is: 'silent' });
  });
});

describe('how it is written', () => {
  it('in the units of the city', () => {
    expect(valueOf('temp', -3.6)).toBe(METRIC ? '−4°' : '26°'); expect(valueOf('temp', -0.3)).toBe(METRIC ? '0°' : '31°'); expect(valueOf('snow', 0.65)).toBe(METRIC ? '65 cm' : '26 in'); expect(windWords(4.2, 138)).toBe(METRIC ? '15 km/h from the south-east' : '9 mph from the south-east'); expect(windWords(0.3, 90)).toBe('Calm');
    expect([away(340), away(6240), away(43200), away(5000)]).toEqual(METRIC ? ['350 m', '6.2 km', '43 km', '5 km'] : ['0.2 mi', '3.9 mi', '27 mi', '3.1 mi']);
  });
  it('an estimate is never written as a reading is', () => { for (const [m, v] of [['temp', 3], ['temp', -2], ['wind', 5], ['wind', 0], ['snow', 0.5], ['snow', 0], ['snow', 0.002]] as [Measure, number][]) { const w = valueOf(m, v, 90, undefined, true); expect(w).not.toBe(valueOf(m, v, 90)); expect(w).toMatch(/^(About|Probably) /); } expect(valueOf('snow', 0.002, undefined, undefined, true)).toBe('Probably none'); });
  it('the station has its distance, and its height where that differs', () => { const n = (far: number, up?: number) => nearWords({ st: {} as Station, far, up }); expect(n(6240, -42)).toBe(METRIC ? '6.2 km away, 40 m lower' : '3.9 mi away, 100 ft lower'); expect(n(6240, 5)).toBe(METRIC ? '6.2 km away' : '3.9 mi away'); expect(n(10)).toBe('here'); });
  it('a station whose place is given to about 1 km is never "here", nor so many metres off', () => { const n = (far: number) => nearWords({ st: { rough: 1000 } as Station, far, up: 0 }); expect([n(0), n(300), n(350), n(1300), n(6240)]).toEqual(METRIC ? ['within 1 km', 'within 1 km', 'about 1 km away', 'about 1 km away', 'about 6 km away'] : ['within 0.6 mi', 'within 0.6 mi', 'about 1 mi away', 'about 1 mi away', 'about 4 mi away']); });
  it('an address is called official only where the official page is, and safe', () => { const p = 'https://www.drivebc.ca/'; expect(official('https://www.drivebc.ca/x?y=1', p)).toBe('https://www.drivebc.ca/x?y=1'); for (const u of ['http://www.drivebc.ca/x', 'https://evil.example/x', 'https://www.drivebc.ca.evil.example/', 'https://www.drivebc.ca@evil.example/', 'javascript:alert(1)', '', undefined]) expect(official(u, p), String(u)).toBeUndefined(); });
  it('a source that failed says so with the time of its last word', () => { const l = world([], { ill: [health('air-quality-health', { state: 'error', entities: 0, newestObservation: NOW - 7 * H })] }); expect(knownOf(['airquality'], l, RECS)).toMatchObject({ age: 'stopped, last read 7 h ago', ill: true, who: 'air-quality-health office' }); expect(knownOf(['airquality'], l, [])).toMatchObject({ basis: [], ill: false, who: '' }); });
});

describe('what stands on the page', () => {
  const el = (tag: string, k: string | null, ...kids: (N | string)[]) => { const e = new E(tag); if (k) e.setAttribute('data-k', k); e.append(...kids); return e; };
  it('is brought up to date where it is, so that nothing pressed or focused is lost', () => {
    const a = el('button', 'a', '1'), b = el('button', 'b', '2'), was = el('div', null, a, b); b.focus();
    settle(was as never, el('div', null, el('button', 'b', '3'), el('button', 'c', '4'), el('button', 'a', '1')) as never); expect(was.childNodes[0]).toBe(b); expect(was.childNodes[2]).toBe(a); expect(was.textContent).toBe('341'); expect(doc.activeElement).toBe(b);
    settle(was as never, el('div', null, el('button', 'c', '4')) as never); expect(was.textContent).toBe('4');
  });
  it('is let be where it says so, and keeps what the visitor opened', () => {
    const s = el('div', 'chart', 'old'); s.setAttribute('data-still', ''); const d = el('details', 'd', 'x'); d.setAttribute('open', ''); const was = el('div', null, s, d); settle(was as never, el('div', null, el('div', 'chart', 'new'), el('details', 'd', 'y')) as never); expect(was.textContent).toBe('oldy'); expect(d.hasAttribute('open')).toBe(true);
  });
});

describe('what may be compared', () => {
  it('is nothing that is a reserve, is named after one or stands in one, whatever was typed', () => {
    const T = (n: string, x: number, o: Partial<Thing> = {}): Thing => ({ n, k: 'Pitch', sort: 'place', x, z: 0, w: 1, open() {}, ...o }), l = [T('Somewhere 9', 0, { sort: 'area' }), T('Soccer field, Somewhere 9', 5000), T('Shop', 10, { also: [['store', 1]] }), T('Tour', 5000, { sort: 'tour' }), T('Other field', 5000), T('Highway 97', 5000, { sort: 'street' })];
    const s = new Search((x) => (x < 100 ? 'Somewhere 9' : 'Midtown')); s.learn(l, ['Somewhere 9', 'Midtown']); const got = (q: string) => s.find(q).hits.filter((h) => s.comparable(h.t)).map((h) => h.t.n);
    for (const q of ['somewhere 9', 'somewhere', 'soccer field', 'shop', 'store', 'tour']) expect(got(q), q).toEqual([]); expect(got('field')).toEqual(['Other field']); expect(got('highway 97')).toEqual(['Highway 97']);
  });
  it('a point is on water if a tile has it in one of its triangles', () => { const p = [0, 5, 0, 0, 100, 5, 0, 0, 0, 5, 100, 0], i = [0, 1, 2]; expect(inside(p, i, 20, 20)).toBe(true); expect(inside(p, [0, 2, 1], 20, 20)).toBe(true); expect(inside(p, i, 80, 80)).toBe(false); expect(inside([], [], 0, 0)).toBe(false); });
});

/** the selectors of a sheet, one by one, with those inside @media */
const selectors = (css: string) => [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{/g)].map((m) => m[1].trim()).filter((q) => !q.startsWith('@')).flatMap((q) => q.split(/,(?![^(]*\))/)).map((q) => q.trim());
it('every rule of the panel keeps to the panel: no other word of the page is dressed by it', () => {
  const css = readFileSync(new URL('../web/src/style.css', import.meta.url), 'utf8'), at = css.indexOf('/* present conditions, and places side by side'); expect(at).toBeGreaterThan(0); const end = css.indexOf('\n/*', at + 3), ours = selectors(css.slice(at, end < 0 ? undefined : end));
  expect(ours.length).toBeGreaterThan(50); expect(ours.filter((q) => !/^(:where\(\.cond\)|\.cond)[ .]/.test(q))).toEqual([]); expect(selectors(css).filter((q) => /\.off\b/.test(q) && !/cond|status/.test(q))).toEqual([]);
});

describe.runIf(CITY.conditions)('the panel', () => {
  const K: Place = { id: 'k', n: 'Kay', k: 'Town', x: 0, z: 0 }, B: Place = { id: 'b', n: 'Bee', k: 'Hill', x: 60000, z: 0 }, C: Place = { id: 'c', n: 'Cee', k: 'Town', x: 500, z: 0 };
  function panel(live: Live, o: Partial<Around> = {}) {
    setRecords(RECS); drawer.replaceChildren(); let next = K; const went: string[] = [], p = new Conditions({ live, drawer: drawer as never, mets: () => metsOf(live), height: () => 400, then: () => null, back: () => {}, trial: () => false, warm: () => false, setWarm: () => {}, go: (id) => went.push(id), event: (id) => went.push(id), fly: (x) => went.push('fly ' + Math.round(x)), find: () => [], here: () => next, wet: () => Promise.resolve(false), ...o }); p.render();
    const press = (t: string) => { const b = drawer.all().find((e) => e.nodeName === 'BUTTON' && e.textContent.startsWith(t)); if (!b) throw new Error('no button ' + t); b.on.click({}); }, row = (k: string) => drawer.all().find((e) => e.dataset.k === k)!;
    return { p, went, press, row, text: () => drawer.textContent, side: (...l: Place[]) => { press('Places side'); for (const q of l) { next = q; press('Add the middle'); } } };
  }
  const airport = (min = 20) => sensor('weather-stations:1123939', 'Kelowna Airport', 0, 0, 430, { readings: [{ name: 'Air', value: 1, unit: '°C' }], met: { c: 1, mps: 2, deg: 0, h: 10 } }, min);
  const event = (id: string, source: string, o: Partial<CityEvent> = {}): CityEvent => ({ id, kind: 'weather-alert', source, title: 'Snowfall <b>warning</b>', t: NOW - H, severity: 2, basis: 'observed', props: {}, ...o });
  it('says none only while the source answers', () => {
    expect(panel(world([])).row('w:weather-alerts').textContent).toMatch(/None in force.*asked 1 min ago/); const q = panel(world([], { ill: [health('weather-alerts', { state: 'error', lastSuccess: NOW - 3 * H })] })).row('w:weather-alerts').textContent; expect(q).toMatch(/Not known now.*stopped, last answer 3 h ago/); expect(q).not.toContain('None');
  });
  it('tells an alert as text, and links to the official page', () => {
    const { text, press, went, row } = panel(world([], { events: [event('weather-alerts:1', 'weather-alerts', { url: 'javascript:alert(1)' }), event('weather-alerts:2', 'weather-alerts', { title: 'Over', end: NOW - 1 })] })); expect(text()).toContain('Snowfall <b>warning</b>'); expect(text()).not.toContain('Over'); press('Snowfall'); expect(went).toEqual(['weather-alerts:1']);
    const hrefs = drawer.all().map((e) => (e as never as { href?: string }).href ?? e.map.href).filter(Boolean); expect(hrefs).toContain(CITY.conditions!.watch[0].page[1]); expect(hrefs.every((u) => /^(https:|\/api)/.test(u!))).toBe(true); expect(row('w:weather-alerts').textContent).toContain('1 reported');
  });
  it('gives every figure its age and source, and leads to its instrument', () => { const { row, press, went } = panel(world([airport()])); const t = row('g:weather-stations:1123939:c').textContent; expect(t).toMatch(/Observed.*read 20 min ago.*weather-stations office/); press('Air, Kelowna'); expect(went).toEqual(['weather-stations:1123939']); });
  it('says of a silent instrument and of a failed source that there is no reading', () => {
    const { row } = panel(world([airport(120)], { ill: [health('mountain-snow', { state: 'error', entities: 0, lastSuccess: undefined, newestObservation: undefined })] })); expect(row('g:river-gauges:08NM083:').textContent).toMatch(/No reading/); expect(row('g:river-gauges:08NM083:').textContent).toContain('This one is silent'); expect(row('g:mountain-snow:2F05P:snow').textContent).toMatch(/no answer so far.*No reading/); expect(row('g:weather-stations:1123939:c').textContent).toContain('late, read 2 h ago'); expect(row('g:snow').textContent).toContain('no reading');
  });
  it('sets places side by side: the station, its distance, one that is shared, and none', () => {
    const q = panel(world([airport(), aqhi('Mid', 0, 2)])); q.side(K, C, B); const t = q.row('v:temp').textContent; expect(t).toContain('Kelowna Airport'); expect(t).toContain('The same station as for Kay'); expect(t).toContain('No station near enough'); expect(t).toContain('60 km away'); expect(q.row('v:snow').textContent).toContain('No reading now'); expect(q.row('v:height').textContent).toContain('Recorded');
    q.press('1°'); expect(q.went).toEqual(['weather-stations:1123939']); q.side({ ...K, id: 'd', n: 'Dee' }); expect(q.text()).toContain('No more than 3'); expect(q.row('d')).toBeUndefined();
  });
  it('changes over as soon as the map goes to another time, even under a finger, and back', () => {
    let then: number | null = null; const q = panel(world([airport()]), { then: () => then }), cond = drawer.all().find((e) => e.className === 'cond')!; expect(q.text()).toContain('Kelowna Airport');
    cond.on.pointerdown({}); then = NOW - 7 * H; q.p.turned(); expect(q.text()).toContain('The map shows another time'); expect(q.text()).not.toMatch(/Observed|Kelowna Airport/); then = null; q.p.turned(); expect(q.text()).toContain('Kelowna Airport');
  });
  it('leaves out an address that is not the official page\'s, and shows one line at least of what is minor', () => {
    const far = 'https://weather.gc.ca/en/location/index.html?coords=50.267,-119.272', q = panel(world([], { events: [event('weather-alerts:1', 'weather-alerts', { url: far }), event('wildfires-bc:1', 'wildfires-bc', { url: 'https://evil.example/x' }), ...['a', 'b', 'c'].map((i) => event('drivebc:' + i, 'drivebc', { title: 'Slippery ' + i, severity: 0 }))] }));
    const hrefs = drawer.all().map((e) => (e as never as { href?: string }).href ?? e.map.href).filter(Boolean); expect(hrefs).toContain(far); expect(hrefs.join()).not.toContain('evil'); expect(q.text()).toContain('Slippery a'); expect(q.text()).not.toContain('Slippery b');
    q.press('Show all 3'); expect(q.text()).toContain('Slippery c'); expect(doc.activeElement!.textContent).toContain('Slippery b');
  });
  it('gives no figure of an instrument that has stopped, and names it', () => {
    const s = snow('2F05P', 0, 1780, 65, 450), q = panel(world([airport(200), s, sensor('river-gauges:08NM083', 'Okanagan Lake', 0, 0, 342, { readings: [{ name: 'Level', value: 341.6, unit: 'm' }] }, 500), aqhi('JAFUV', 0, 2, 300)], { env: { skies: [{ name: 'Kelowna', lat: 49, lon: -119, t: NOW - 4 * H, text: 'Cloudy' }] } }));
    for (const k of ['g:mountain-snow:2F05P:snow', 'g:weather-stations:1123939:c', 'g:weather-stations:1123939:wind', 'g:river-gauges:08NM083:', 'g:air-quality-health:JAFUV:', 'sky:Kelowna']) expect(q.row(k).textContent, k).toMatch(/stopped, last read \d+ h ago.*No reading/); expect(q.text()).not.toMatch(/65 cm|341\.6|Cloudy/);
    for (const [k, n] of [['g:snow', '2F05P'], ['g:temp', 'Kelowna Airport'], ['g:wind', 'Kelowna Airport'], ['g:water', 'Okanagan Lake'], ['g:air', 'JAFUV']]) { expect(q.row(k).textContent, k).toContain('no reading'); expect(q.row(k).textContent, k).toContain(`Stopped: ${n}, last read`); }
    q.side(K); expect(q.row('v:temp').textContent).toMatch(/No reading now.*Kelowna Airport has stopped, last read 3 h ago/);
  });
  it('gives none either once the connection has been gone for hours', () => { const l = { ...world([airport()]), connected: false, now: () => NOW + 9 * H } as unknown as Live, q = panel(l); expect(q.text()).toContain('No connection just now'); expect(q.row('g:weather-stations:1123939:c').textContent).toMatch(/last read 9 h ago.*No reading/); expect(q.row('g:temp').textContent).toContain('Stopped: Kelowna Airport'); expect(q.text()).not.toContain('1°'); });
  it('gives the age of the depth, and not of the air beside it', () => { const s = snow('2F05P', 0, 1780, 65, 1); (s.props.readings as { t?: number }[])[0].t = NOW - 5 * H; expect(panel(world([s])).row('g:mountain-snow:2F05P:snow').textContent).toMatch(/late, read 5 h ago.*65 cm/); });
  it('says of a place on water that snow is not told there, and of land that has not come that it waits', async () => {
    let y: number | undefined; const s = snow('Shore', 0, 400, 12), q = panel(world([airport(), s]), { height: () => y, wet: (x) => Promise.resolve(x === 0) }); q.side(K, C); expect(q.row('v:temp').textContent).toContain('Waiting for the land of this place'); expect(q.row('v:temp').textContent).not.toContain('No station near enough');
    y = 400; await Promise.resolve(); await Promise.resolve(); q.p.render(); const t = q.row('v:snow').children.map((c) => c.textContent); expect(t[0]).toBe('No figure on waterIt is measured on land'); expect(t[1]).toContain('12 cm');
  });
  it('puts the keyboard on after Back to now, and keeps the running time out of what is read aloud', () => {
    let then: number | null = NOW - 7 * H; const q = panel(world([airport()]), { then: () => then, back: () => { then = null; } }), said = () => drawer.all().filter((e) => e.map.role === 'status' && e.isConnected).map((e) => e.textContent), a = said(); then += H; q.p.turned(); expect(said()).toEqual(a); expect(a.join()).toContain('The map shows another time'); q.press('Back to now'); expect(doc.activeElement!.textContent).toBe('The valley');
  });
  it('goes on after a press whose end nobody told', () => { const l = world([airport()]), q = panel(l), cond = drawer.all().find((e) => e.className === 'cond')!, tick = vi.spyOn(Date, 'now'); let t = Date.now(); tick.mockImplementation(() => t); cond.on.pointerdown({}); l.entities.clear(); t += 6000; vi.advanceTimersByTime(1000); expect(q.text()).not.toContain('Silent since'); t += 6000; vi.advanceTimersByTime(1000); tick.mockRestore(); expect(q.text()).toContain('Silent since you came: Kelowna Airport'); });
  it('answers alike for whatever it does not offer', () => { const q = panel(world([])); q.press('Places side'); const inp = drawer.all().find((e) => e.nodeName === 'INPUT' && e.map['aria-label']?.startsWith('Add a place'))!; inp.value = 'Somewhere 9'; inp.on.input({}); expect(q.text()).toContain('Nothing to compare by that name.'); expect(q.text()).not.toContain('Somewhere'); });
  it('has a group for what a city measures besides', () => { const q = panel(world([{ ...sensor('my-buoy:1', 'A buoy', 0, 0, 342, { readings: [{ name: 'Waves', value: 0.3, unit: 'm' }] }), kind: 'buoy' }, sensor('weather-stations:hum', 'A hygrometer', 0, 0, 342, { readings: [{ name: 'Humidity', value: 40, unit: '%' }] })])); expect(q.row('g:buoys').textContent).toMatch(/1 reporting.*A buoyWaves.*0.3 m/); expect(q.row('g:other').textContent).toMatch(/Other instruments1 reporting.*A hygrometerHumidity.*40 %/); });
  it('puts the day beside other years, and says when the air is out of the ordinary', async () => {
    const days = Array.from({ length: 366 }, () => [0.2, -5.4, 9.8, 2011, -34.8, 1990, 125]), file = { source: ['Weather office', 'https://weather.example/'], read: '2026-12-29', usual: [1991, 2020], towns: { Kelowna: { since: 1899, to: '2026-12-28', days } } };
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify(file))); const [lat, lon] = CITY.conditions!.usual!.towns.Kelowna, at = (c: number) => { const e = sensor('weather-stations:1123939', 'Kelowna Airport', 0, 0, 430, { readings: [{ name: 'Air', value: c, unit: '°C' }], met: { c, h: 10 } }); return { ...e, lat, lon }; };
    for (const [c, say] of [[-3, ''], [4, ', above the usual high'], [11, ', higher than any on this date'], [-9, ', below the usual low'], [-36, ', lower than any on this date']] as const) {
      const l = world([at(c)]), q = panel(l, { mets: () => [{ id: 'weather-stations:1123939', name: 'Kelowna Airport', x: toX(lon), z: toZ(lat), y: 430, c, at: NOW } as Met] }); expect(q.row('years')).toBeUndefined(); await vi.waitFor(() => expect(q.row('y:Kelowna')).toBeTruthy());
      expect(q.row('y:Kelowna').textContent).toBe(`KelownaHighest on this date 10° in 2011, lowest −35° in 1990, of 125 years measuredNow ${String(c).replace('-', '−')}° at Kelowna Airport${say}0° / −5°`); expect(q.row('years-from').textContent).toMatch(/Historical read 29 December 2026.*joined from several stations/);
    }
    const q = panel(world([])); await vi.waitFor(() => expect(q.row('y:Kelowna')).toBeTruthy()); expect(q.row('y:Kelowna').textContent).not.toContain('Now'); vi.stubGlobal('fetch', async () => new Response('', { status: 404 })); const none = panel(world([])); await Promise.resolve(); expect(none.row('years')).toBeUndefined(); expect(none.row('glance')).toBeTruthy();
  });
  it('names no time while the clock has not got there', () => { const q = panel(world([]), { then: () => 0 }); expect(q.text()).toContain('The map shows another time. What'); });
  it('keeps up by the clock where ticks come late, and names what fell silent since', () => {
    const l = world([airport()]), q = panel(l), tick = vi.spyOn(Date, 'now'); let t = Date.now(); tick.mockImplementation(() => t); vi.advanceTimersByTime(1000); l.entities.clear(); t += 6000; vi.advanceTimersByTime(1000); tick.mockRestore(); expect(q.text()).toContain('Silent since you came: Kelowna Airport');
  });
  it('tells nothing of now while the map shows another time', () => { const q = panel(world([airport()]), { then: () => NOW - 7 * H }); expect(q.text()).toContain('The map shows another time'); expect(q.text()).not.toMatch(/Observed|1°|Kelowna Airport/); });
});

describe('the cities', () => {
  const root = new URL('../cities/', import.meta.url), all = readdirSync(root).filter((c) => existsSync(new URL(c + '/city.json', root))).map((c) => [c, cityFiles(c) as City] as const);
  it('keep the panel they had, but for Kelowna', () => { expect(all.length).toBeGreaterThan(1); expect(all.filter(([, c]) => c.conditions).map(([c]) => c)).toEqual(['kelowna']); });
  it('watch feeds that have a record, with a page to go to', () => { const recs = JSON.parse(readFileSync(new URL('kelowna/registry/sources.json', root), 'utf8')) as SourceRecord[] | { sources: SourceRecord[] }, ids = new Set((Array.isArray(recs) ? recs : recs.sources).map((r) => r.id)); const c = all.find(([n]) => n === 'kelowna')![1].conditions!; for (const w of c.watch) { expect(ids.has(w.source), w.source).toBe(true); expect(w.page[1]).toMatch(/^https:\/\//); } for (const g of c.glance) expect(ids.has(g.of.split(':')[0]), g.of).toBe(true); });
});
