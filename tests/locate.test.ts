import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { exactly, fixOf, Kept, Locate, nearestOf, off, OLD, STALE, whyNot, type Fix } from '../web/src/ui/locate.ts';
import { Share } from '../web/src/ui/share.ts';
import { readLink } from '../web/src/ui/link.ts';
import { permissions } from '../shared/city.ts';
import { BOUNDS } from '../shared/model.ts';
import { toLat } from '../shared/geo.ts';

const lat = (BOUNDS.south + BOUNDS.north) / 2, lon = (BOUNDS.west + BOUNDS.east) / 2, fix = (more: Partial<Fix> = {}): Fix => ({ x: 0, z: 0, acc: 20, at: 0, ...more });

describe('a position', () => {
  it('is only one inside the map', () => {
    expect(fixOf({ latitude: lat, longitude: lon, accuracy: 12 }, 5)).toMatchObject({ acc: 12, at: 5 }); expect(fixOf({ latitude: BOUNDS.north + 0.5, longitude: lon, accuracy: 12 }, 5)).toBeNull();
    expect(fixOf({ latitude: lat, longitude: BOUNDS.west - 0.01, accuracy: 1e5 }, 5)).toBeNull(); expect(fixOf({ latitude: lat, longitude: lon, accuracy: NaN }, 5)!.acc).toBe(1000);
  });
  it('is never said to be more exact than it is', () => {
    expect([3, 12, 25, 26, 61, 340, 1000].map((m) => exactly(m, true))).toEqual(['5 m', '15 m', '25 m', '30 m', '70 m', '350 m', '1,000 m'.replace(',', '')]); expect(exactly(2400, true)).toBe('2.5 km'); expect(exactly(10, false)).toBe('35 ft'); expect(exactly(1609, false)).toBe('1 mi');
  });
  it('gives the way to a thing only when that is farther off than it may be wrong', () => {
    expect(off(fix(), { x: 0, z: -400 })).toMatch(/ north$/); expect(off(fix(), { x: 400, z: 400 })).toMatch(/ southeast$/); expect(off(fix({ acc: 500 }), { x: 400, z: 0 })).toBe('close by'); expect(off(fix(), { x: 30, z: 0 })).toBe('close by');
  });
  it('has the nearest things first', () => { expect(nearestOf([{ x: 9, z: 0 }, { x: 1, z: 0 }, { x: 0, z: 4 }], { x: 0, z: 0 }, 2)).toEqual([{ x: 1, z: 0 }, { x: 0, z: 4 }]); });
});

describe('the header', () => {
  it('lets the page ask where one is only in a city that says so, and never anyone else', () => { expect(permissions({ locate: true })).toContain('geolocation=(self)'); for (const c of [{}, { locate: false }, { locate: 'yes' as any }]) expect(permissions(c)).toBe('camera=(), microphone=(), geolocation=()'); });
});

/** The page around it, with a device that answers when told to. */
function page(city = { exact: true }) {
  const calls: string[] = [], said: string[] = [], shown = { now: '' }, doing = { now: '' }, el = (): any => ({ dataset: {}, style: {}, classList: { toggle() {} }, setAttribute() {}, append() {}, appendChild: (e: any) => e, replaceChildren() {}, addEventListener() {}, contains: () => false, matches: () => false, innerHTML: '' });
  const doc: any = { hidden: false, body: el(), createElement: el, createElementNS: el, addEventListener: (_: string, f: () => void) => (doc.seen = f), activeElement: null, getElementById: el };
  let ok: any, no: any, open = false, t = 1e6; vi.stubGlobal('document', doc); vi.stubGlobal('innerWidth', 1600); vi.stubGlobal('innerHeight', 900); vi.stubGlobal('Node', class {});
  vi.stubGlobal('navigator', { geolocation: { watchPosition: (a: any, b: any) => { ok = a; no = b; calls.push('ask'); return calls.length; }, clearWatch: () => calls.push('stop') } });
  const goal = { x: 9e4, z: 9e4, dist: 5000, az: 30, tilt: 50 }, flights: any[] = [], en: any = { scene: { add() {} }, city: { ...city, height: () => 300, whenExact() {} }, mpp: 1, r: { domElement: { clientWidth: 1600, clientHeight: 900 } }, rig: { goal, cam: { fov: 20, aspect: 1.7, matrixWorldInverse: null }, flyTo: (p: any, _: any, quiet: boolean) => { flights.push([p, quiet]); Object.assign(goal, p); } } };
  const l = new Locate({ en, pass() {}, tell: (s) => { shown.now = s; said.push(s); return () => { if (shown.now === s) shown.now = ''; }; }, open: () => open, toggle: () => { open = !open; }, near: () => [], area: () => null, go() {}, doing: () => doing.now }, () => t); vi.spyOn(l as any, 'high').mockReturnValue(300);
  const at = (dx = 0, acc = 15, age = 0) => ok({ timestamp: t - age, coords: { latitude: lat, longitude: lon + dx, accuracy: acc } });
  return { l, calls, said, shown, doing, goal, flights, doc, at, press: () => (l as any).press(), refuse: (code: number) => no({ code }), wait: (ms: number) => { t += ms; }, late: () => ok, isOpen: () => open, state: () => (l as any).state, fix: () => (l as any).fix as Fix | null, setOpen: (v: boolean) => { open = v; } };
}
beforeEach(() => vi.unstubAllGlobals()); afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('the button', () => {
  it('asks for nothing until it is pressed', () => { const p = page(); p.l.update(); p.doc.seen(); expect(p.calls).toEqual([]); p.press(); expect(p.calls).toEqual(['ask']); });
  it('leaves the map as it was when it is refused, and says so', () => { for (const code of [1, 2, 3]) { const p = page(), was = { ...p.goal }; p.press(); p.refuse(code); expect(p.state()).toBe('off'); expect(p.goal).toEqual(was); expect(p.said).toEqual([whyNot(code)]); expect(p.said[0]).toContain('The map is as it was'); expect(p.isOpen()).toBe(false); } });
  it('says so where the browser has no such thing', () => { const p = page(); vi.stubGlobal('navigator', {}); p.press(); expect(p.state()).toBe('off'); expect(p.said).toHaveLength(1); });
  it('flies nobody away who is outside the map, and tells them', () => { const p = page(), was = { ...p.goal }; p.press(); p.at(40); expect(p.goal).toEqual(was); expect(p.said[0]).toMatch(/outside this map/); expect(p.state()).toBe('off'); expect(p.calls.at(-1)).toBe('stop'); });
  it('flies there and opens the list; then brings back, and pressed there it is off', () => {
    const p = page(); p.press(); p.at(); expect(p.flights).toHaveLength(1); expect(p.isOpen()).toBe(true); expect(p.goal.x).toBeCloseTo(p.fix()!.x, 6); p.goal.x += 20000; p.press(); expect(p.flights).toHaveLength(2); expect(p.state()).toBe('on');
    p.press(); expect(p.state()).toBe('off'); expect(p.fix()).toBeNull(); expect(p.isOpen()).toBe(false); expect(p.calls.at(-1)).toBe('stop');
  });
  it('takes away what it said last when it is pressed again', () => { const p = page(); p.press(); p.refuse(2); expect(p.shown.now).toBe(whyNot(2)); p.press(); expect(p.shown.now).toBe(''); });
  it('is off when pressed while the device is still looking, and a late answer changes nothing', () => { const p = page(), was = { ...p.goal }; p.press(); const late = p.late(); p.press(); late({ timestamp: 1e6, coords: { latitude: lat, longitude: lon, accuracy: 9 } }); expect(p.state()).toBe('off'); expect(p.goal).toEqual(was); });
  it('takes nobody from what they have begun meanwhile, and goes there when pressed', () => { const p = page(), was = { ...p.goal }; p.press(); p.doing.now = 'search'; p.at(); expect(p.goal).toEqual(was); expect(p.isOpen()).toBe(false); expect(p.state()).toBe('on'); p.press(); expect(p.flights).toHaveLength(1); expect(p.isOpen()).toBe(true); });
  it('goes back, and not off, for one who has only gone farther out', () => { const p = page(); p.press(); p.at(); p.goal.dist = 60000; p.press(); expect(p.state()).toBe('on'); expect(p.goal.dist).toBe(1500); });
  it('comes closer when a rough position becomes a good one, but not once the map has been moved', () => {
    const p = page(); p.press(); p.at(0, 3000); const far = p.goal.dist; p.at(0, 20); expect(p.goal.dist).toBeLessThan(far); expect(p.flights[1][1]).toBe(true); const q = page(); q.press(); q.at(0, 3000); q.goal.x += 500; q.at(0, 20); expect(q.flights).toHaveLength(1);
  });
});

describe('a position that is old', () => {
  it('is asked for anew, and then goes', () => { const p = page(); p.press(); p.at(); p.wait(STALE + 1); try { p.l.update(); } catch { /* there is no picture here */ } expect(p.calls.filter((c) => c === 'ask')).toHaveLength(2); p.wait(OLD); p.l.update(); expect(p.state()).toBe('off'); expect(p.fix()).toBeNull(); expect(p.said).toHaveLength(1); });
  it('is as old as the device says, and not taken when that is too old', () => { const p = page(); p.press(); p.at(0, 15, OLD + 1); expect(p.fix()).toBeNull(); p.at(0, 15, 8000); expect(p.fix()!.at).toBe(1e6 - 8000); p.at(0, 15, 1e12); expect(p.fix()!.at).toBe(1e6); });
  it('is not asked for while the page is out of sight, and an old one is not shown again after that', () => {
    const p = page(); p.press(); p.at(); p.doc.hidden = true; p.doc.seen(); expect(p.calls.at(-1)).toBe('stop'); p.wait(OLD + 1); p.doc.hidden = false; p.doc.seen(); expect(p.fix()).toBeNull(); expect(p.calls.at(-1)).toBe('ask'); p.at(); expect(p.fix()).not.toBeNull();
  });
});

describe('what is told of it', () => {
  const opening = { x: 1, z: 2, dist: 3000, az: 4, tilt: 50 };
  const link = (p: ReturnType<typeof page>, sel: any, hash: string, poi: any[] = []) => {
    vi.stubGlobal('location', { hash, origin: 'https://a.test', pathname: '/' }); vi.stubGlobal('addEventListener', () => {}); const things = poi.map((q) => ({ ...q, sort: 'place' }));
    const app: any = { sel, things: () => things, lively: () => [], poi, hood: '', year: null }, s = new Share(app, { en: { rig: { goal: p.goal } } as any, live: {} as any, clock: { isLive: true } as any, tours: {} as any, built: () => null, named: Promise.resolve(), told: (v) => p.l.kept.told(v, readLink(hash)?.view, opening) }).make();
    return { ...s, view: readLink(new URL(s.url).hash)!.view };
  };
  const told = (v: { x: number; z: number }, f: { x: number; z: number }) => Math.hypot(v.x - f.x, v.z - f.z) < 1000;
  it('is nothing in a view that is near it, also once it is switched off', () => {
    const k = new Kept(); expect(k.tells({ x: 0, z: 0 })).toBe(false); k.add(fix()); expect(k.tells({ x: 700, z: 700 })).toBe(true); expect(k.tells({ x: 1500, z: 0 })).toBe(false); k.add(fix({ x: 5000 })); expect(k.tells({ x: 0, z: 0 })).toBe(true); expect(k.tells({ x: 5000, z: 0 })).toBe(true);
    const p = page(); p.press(); p.at(); const f = p.fix()!; p.press(); expect(p.state()).toBe('off'); expect(p.l.kept.tells(f)).toBe(true);
  });
  it('is not in a shared link: that has the view from before, or the place that is open', () => {
    const p = page(); p.press(); p.at(); const f = p.fix()!; expect(told(p.goal, f)).toBe(true);
    const before = link(p, null, '#70000,60000,2600,318,42'); expect(before.view).toMatchObject({ x: 70000, z: 60000 }); expect(before.not.join()).toMatch(/Where you are is not in the link/);
    const none = link(p, null, ''); expect(none.view).toMatchObject({ x: 1, z: 2 }); expect(before.url + none.url).not.toContain(toLat(f.z).toFixed(3));
    const home = link(p, null, `#${f.x.toFixed(0)},${f.z.toFixed(0)},2600,318,42`); expect(home.view, 'the address had it before the button was pressed').toMatchObject({ x: 1, z: 2 });
    const museum = { n: 'Museum', k: 'Museum', x: f.x + 400, z: f.z, w: 1 }, open = link(p, { t: 'place', poi: museum }, '', [museum]); expect(open.view.x).toBeCloseTo(museum.x, -1); expect(open.not.join()).toContain('centred on Museum');
    p.goal.x += 30000; const away = link(p, null, ''); expect(away.view.x).toBeCloseTo(p.goal.x, -1); expect(away.not).toEqual([]);
  });
  it('is not in the address, whatever that had, and not on a later day by a view saved there', () => {
    const k = new Kept(), at = { ...opening, x: 5000, z: 5000 }, was = { ...opening, x: 9000 }; expect(k.told(at, was, opening)).toBe(at); k.add(fix({ x: 5000, z: 5000 })); expect(k.told(at, was, opening)).toBe(was); expect(k.told(at, at, opening)).toBe(opening); expect(k.told(at, undefined, opening)).toBe(opening); expect(k.told(was, at, opening)).toBe(was);
    const later = new Kept(); later.mark(at); expect(later.told(at, undefined, opening)).toBe(opening);
  });
  it('is held by one file, which sends, stores and writes nothing', () => {
    const src = join(import.meta.dirname, '..', 'web', 'src'), files = (readdirSync(src, { recursive: true }) as string[]).filter((f) => f.endsWith('.ts')), text = (f: string) => readFileSync(join(src, f), 'utf8');
    expect(files.filter((f) => /geolocation/i.test(text(f)))).toEqual([join('ui', 'locate.ts')]);
    expect(text(join('ui', 'locate.ts'))).not.toMatch(/fetch\(|sendBeacon|XMLHttpRequest|WebSocket|EventSource|localStorage|sessionStorage|indexedDB|cookie|history\.|\blocation\.|dataLayer|console\.|\.src\b|toLat|toLon/);
    const main = text('main.ts'); expect(main.match(/history\.(replace|push)State/g)).toHaveLength(1); expect(main).toMatch(/n = viewText\(mayTell\(en\.rig\.goal\)\);[^;]*\) history\.replaceState\(null, '', n\)/); expect(main.match(/viewText\(/g)).toHaveLength(1); expect(main).toMatch(/CITY\.locate \? new Locate/);
  });
});
