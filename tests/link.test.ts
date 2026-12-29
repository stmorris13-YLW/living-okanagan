import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readLink, readSpot, readStop, spot, stop, titled, viewText, writeLink, type Link } from '../web/src/ui/link.ts';
import { toX, toZ } from '../shared/geo.ts';

const view = { x: 412, z: -1830, dist: 2600, az: 318, tilt: 42 }, short = '#412,-1830,2600,318,42';

describe('the address of a view', () => {
  it('is the same five numbers as before, and opens the same view', () => {
    expect(viewText(view)).toBe(short); expect(readLink(short)).toEqual({ view }); expect(viewText({ x: -0.3, z: 0.4, dist: 900.6, az: -42, tilt: 30.4 })).toBe('#0,0,901,318,30'); expect(viewText({ ...view, az: 359.7 })).toBe('#412,-1830,2600,0,42');
    expect(readLink('#12.5,-.5,2600,-42,30')!.view).toEqual({ x: 12.5, z: -0.5, dist: 2600, az: 318, tilt: 30 });
    expect(readLink('#412,-1830,360,90,-3')!.view.tilt).toBe(-3);   // a camera's own view may look up, and is written so
  });
  it('is still read by the page as it was, which takes the five numbers and leaves the rest', () => { expect(/^#([-\d.]+),([-\d.]+),([\d.]+),([-\d.]+),([\d.]+)/.exec(writeLink({ view, look: 'snow', thing: 'tour:a' }))!.slice(1).map(Number)).toEqual(Object.values(view)); });
  it('comes back whole', () => {
    const all: Link[] = [{ view }, { view, layers: new Map() }, { view, layers: new Map([['wind', true], ['bus', false], ['o:old-shore', true]]), light: 17.55, look: 'autumn', thing: 'place:city-park@49.885,-119.499' }, { view, light: 0 }, { view, light: 24, thing: 'live:drivebc:a&b=c#d %41/é(1)' }, { view, thing: 'place:kłlilxʷ@49.100,-119.500' }];
    for (const l of all) { const s = writeLink(l); expect(readLink(s)).toEqual(l); expect(s).toMatch(/^#[\w\-.~:@,/&=%]+$/); expect(new URL('https://a.example/' + s).hash).toBe(s); }
    expect(writeLink(all[2])).toBe(short + '&layers=wind,-bus,o:old-shore&light=17.55&look=autumn&thing=place:city-park@49.885,-119.499');
  });
  it('says so when no layer differs, which is not the same as saying nothing', () => { expect(writeLink({ view, layers: new Map() })).toBe(short + '&layers=0'); expect(readLink(short + '&layers=0')!.layers!.size).toBe(0); expect(readLink(short + '&layers=')!.layers!.size).toBe(0); expect(readLink(short)!.layers).toBeUndefined(); });
  it('puts no weather alert away', () => expect(readLink(short + '&layers=-weatheralerts,-roads')!.layers).toEqual(new Map([['roads', false]])));
  it('is read after a program has written it over', () => { const l: Link = { view, layers: new Map([['wind', true]]), thing: 'place:a@49.885,-119.499' }; expect(readLink('#' + encodeURIComponent(writeLink(l).slice(1)))).toEqual(l); expect(readLink(writeLink(l).replaceAll(',', '%2C'))).toEqual(l); });
});

describe('an address nobody made', () => {
  it('that has no view in it opens none', () => { for (const s of ['', '#', '#about', '#1,2,3', '#a,b,c,d,e', '#--1,2,3,4,5', '#1.2.3,4,5,6,7', '#NaN,0,1,1,1', '#Infinity,0,1,1,1', '#1e9,0,1,1,1', '#%,%,%', '#&thing=place:a', '#' + '9'.repeat(5000)]) expect(readLink(s), s.slice(0, 30)).toBeNull(); });
  it('keeps every number within bounds', () => { const l = readLink('#999999999,-999999999,0,99999,999')!; expect(l.view).toEqual({ x: 3e5, z: -3e5, dist: 100, az: 279, tilt: 89 }); expect(readLink('#0,0,999999999,-1,-90')!.view).toEqual({ x: 0, z: 0, dist: 32e4, az: 359, tilt: -10 }); });
  it('is left out where it is not understood, and the rest is read', () => {
    for (const bad of ['light=25', 'light=-1', 'light=noon', 'light=1e1', 'light=', 'look=storm', 'look=__proto__', 'thing=', 'thing=x', 'thing=<img src=x>', 'thing=place:%00a', 'thing=%E0%A4%A', 'thing=place:' + 'a'.repeat(300), 'more=1', '=', '&&', 'constructor=1']) expect(readLink(`${short}&${bad}`), bad).toEqual({ view });
    expect(readLink(`${short}&layers=wind,<b>,,-,--bus,-bus,${'a'.repeat(99)}&layers=air`)!.layers).toEqual(new Map([['wind', true], ['bus', false]])); expect(readLink(`${short}&layers=${Array.from({ length: 500 }, (_, i) => 'a' + i).join(',')}`)!.layers!.size).toBeLessThanOrEqual(200);
    expect(readLink(`${short}&thing=place:${'a'.repeat(9000)}`)).toEqual({ view }); expect(readLink(`${short}&light=8&light=9`)!.light).toBe(8);
  });
});

describe('names beside those of search', () => {
  it('knows a building by its place and its name', () => {
    const b = { name: 'One Water Street', x: toX(-119.49512), z: toZ(49.89312) }, id = spot(b), r = readSpot(id)!; expect(id).toBe('building:one-water-street@49.89312,-119.49512'); expect(Math.hypot(r.x - b.x, r.z - b.z)).toBeLessThan(1); expect([r.is('One Water Street'), r.is('Another'), r.is('')]).toEqual([true, false, false]);
    expect(readSpot(spot({ ...b, name: '' }))!.is('')).toBe(true); expect(readSpot('building:a@1,2')).toBeNull(); expect(readSpot('place:a@49.89312,-119.49512')).toBeNull();
  });
  it('knows a stop of a tour', () => { expect([stop('rail', 0), stop('rail', 3)]).toEqual(['tour:rail', 'tour:rail/3']); expect([readStop('tour:rail'), readStop('tour:rail/3'), readStop('place:x')]).toEqual([{ tour: 'rail', i: 0 }, { tour: 'rail', i: 3 }, null]); });
  it('calls the page after what is open', () => { expect(titled('City Park', 'Here')).toBe('City Park · Here'); expect(titled(null, 'Here')).toBe('Here'); expect(titled(' ', 'Here')).toBe('Here'); expect(titled('a'.repeat(200), 'Here').length).toBeLessThan(80); });
});

const box = new Map<string, string>(), KEY = 'lb.layers';
vi.stubGlobal('localStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v), removeItem: (k: string) => void box.delete(k) });
const late = (id: string, on: boolean) => ({ id, name: id, group: 'Places' as const, on, icon: 'dot', color: '#fff', far: 9 }) as any, kept = () => JSON.parse(box.get(KEY)!);

describe('the layers of a link', () => {
  beforeEach(() => { box.clear(); vi.resetModules(); box.set('lb.windOff', '1'); });
  it('stand for this visit, for those that come late too, and are not saved as the visitor’s', async () => {
    box.set(KEY, JSON.stringify({ bus: false, radar: true, wineries: false })); const { addLayer, layer, lendLayers, saveLayers } = await import('../web/src/live/layers.ts');
    lendLayers(new Map([['air', false], ['wind', true]])); addLayer(late('wind', false)); addLayer(late('wineries', true));
    expect(['bus', 'radar', 'air', 'wind', 'wineries'].map((i) => layer(i).on)).toEqual([true, false, false, true, true]);
    layer('sea').on = false; saveLayers(); expect(kept()).toMatchObject({ bus: false, radar: true, air: true, wind: false, wineries: false, sea: false });
  });
  it('give way to what the visitor switches, and only there', async () => {
    const { layer, lendLayers, saveLayers } = await import('../web/src/live/layers.ts'); lendLayers(new Map([['air', false], ['radar', true]]));
    layer('air').on = true; saveLayers(); layer('air').on = false; saveLayers(); expect(kept()).toMatchObject({ air: false, radar: false });
    lendLayers(null); expect([layer('air').on, layer('radar').on]).toEqual([false, false]);
  });
  it('are those that differ from the map’s own choice, whoever sends them', async () => {
    box.set(KEY, JSON.stringify({ bus: false, 'o:sewers': true })); const { addLayer, changedLayers, lendLayers } = await import('../web/src/live/layers.ts'); addLayer(late('o:sewers', false)); expect(changedLayers()).toEqual(new Map([['bus', false], ['o:sewers', true]]));
    lendLayers(new Map([['air', false], ['gone', true]])); expect(changedLayers()).toEqual(new Map([['air', false]]));
  });
});

describe('the layers of a tour', () => {
  beforeEach(() => { box.clear(); vi.resetModules(); box.set('lb.windOff', '1'); });
  const stop = (o: Record<string, boolean>) => new Map(Object.entries(o));
  it('are neither saved nor sent, and what lay under them comes back', async () => {
    box.set(KEY, JSON.stringify({ radar: true })); const { changedLayers, layer, saveLayers, stageLayers } = await import('../web/src/live/layers.ts');
    stageLayers(stop({ clouds: false, radar: false, wildlife: true })); expect(['clouds', 'radar', 'wildlife'].map((i) => layer(i).on)).toEqual([false, false, true]);
    saveLayers(); expect(kept()).toMatchObject({ clouds: true, radar: true, wildlife: false }); expect(changedLayers()).toEqual(stop({ radar: true }));
    stageLayers(stop({ radar: false })); expect(['clouds', 'radar', 'wildlife'].map((i) => layer(i).on)).toEqual([true, false, false]);
    stageLayers(new Map()); expect(layer('radar').on).toBe(true);
  });
  it('give way to what the visitor switches on the way', async () => {
    const { chooseLayers, layer, saveLayers, stageLayers } = await import('../web/src/live/layers.ts'); stageLayers(stop({ clouds: false, trees: false }));
    layer('clouds').on = true; saveLayers(); chooseLayers(stop({ trees: false })); stageLayers(new Map()); saveLayers(); expect(kept()).toMatchObject({ clouds: true, trees: false }); expect(layer('trees').on).toBe(false);
  });
  it('take back a choice undone, in the tour and after it', async () => {
    const { chooseLayers, layer, stageLayers } = await import('../web/src/live/layers.ts'), scene = stop({ clouds: false }); stageLayers(scene);
    chooseLayers(stop({ clouds: true }))(); expect(layer('clouds').on).toBe(false); expect(kept().clouds).toBe(true);
    const undo = chooseLayers(stop({ clouds: false })); stageLayers(new Map()); undo(); expect(layer('clouds').on).toBe(true); expect(kept().clouds).toBe(true);
  });
  it('do not pass for a choice where a link’s layers stand', async () => {
    box.set(KEY, JSON.stringify({ clouds: false })); const { layer, lendLayers, lentOthers, saveLayers, stageLayers } = await import('../web/src/live/layers.ts');
    lendLayers(new Map()); expect(layer('clouds').on).toBe(true); expect(lentOthers()).toBe(true); stageLayers(stop({ clouds: false })); layer('sea').on = false; saveLayers(); stageLayers(new Map()); saveLayers(); expect(kept()).toMatchObject({ clouds: false, sea: false });
  });
  it('reach a layer that comes late', async () => {
    const { addLayer, layer, stageLayers } = await import('../web/src/live/layers.ts'); stageLayers(stop({ 'o:net': true })); addLayer(late('o:net', false)); expect(layer('o:net').on).toBe(true); stageLayers(new Map()); expect(layer('o:net').on).toBe(false);
  });
  it('stay while one’s own layers are asked for in place of the link’s', async () => {
    box.set(KEY, JSON.stringify({ roads: false, trees: false })); const { layer, lendLayers, saveLayers, stageLayers } = await import('../web/src/live/layers.ts');
    lendLayers(new Map()); stageLayers(stop({ roads: false, trees: true, clouds: false })); lendLayers(null); saveLayers();
    expect(['roads', 'trees', 'clouds'].map((i) => layer(i).on)).toEqual([false, true, false]); expect(kept()).toMatchObject({ roads: false, trees: false, clouds: true }); stageLayers(new Map()); expect(layer('trees').on).toBe(false);
  });
  it('put the other picture on the land away, and give it back', async () => {
    const { addLayer, changedLayers, layer, saveLayers, stageLayers } = await import('../web/src/live/layers.ts'); addLayer(late('burned', false)); addLayer(late('warmth', false)); layer('warmth').on = true; saveLayers();
    stageLayers(stop({ burned: true })); expect([layer('warmth').on, layer('burned').on]).toEqual([false, true]); saveLayers(); expect(kept()).toMatchObject({ warmth: true, burned: false }); expect(changedLayers()).toEqual(stop({ warmth: true })); stageLayers(new Map()); expect([layer('warmth').on, layer('burned').on]).toEqual([true, false]);
  });
  it('are shown whole at the next stop, though a choice from the last one is undone there', async () => {
    const { chooseLayers, layer, stageLayers } = await import('../web/src/live/layers.ts'); stageLayers(stop({ wildlife: true })); const undo = chooseLayers(stop({ radar: true, wildlife: true })); stageLayers(stop({ radar: true })); undo(); expect(layer('radar').on).toBe(true); stageLayers(new Map()); expect([layer('radar').on, layer('wildlife').on]).toEqual([false, false]);
  });
  it('are told from a switch that leads to the same: off and on again, or to what a link has', async () => {
    const { layer, lendLayers, saveLayers, stageLayers } = await import('../web/src/live/layers.ts'); stageLayers(stop({ clouds: false })); layer('clouds').on = true; saveLayers(); layer('clouds').on = false; saveLayers(); expect(kept().clouds).toBe(false);
    lendLayers(stop({ trees: false })); stageLayers(stop({ trees: true })); layer('trees').on = false; saveLayers(); expect(kept().trees).toBe(false);
  });
});

it('a choice undone reaches a layer that came after it', async () => {
  box.clear(); vi.resetModules(); box.set('lb.windOff', '1'); const { addLayer, chooseLayers, layer } = await import('../web/src/live/layers.ts');
  const undo = chooseLayers(new Map([['o:net', true]])); addLayer(late('o:net', false)); expect(layer('o:net').on).toBe(true); undo(); expect(layer('o:net').on).toBe(false); expect(kept()['o:net']).toBe(false);
});
