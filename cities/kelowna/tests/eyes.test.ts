import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cams, words } from '../adapters/roads/cams.ts';
import { BOX, frames, lightningEvents, newest, place, strikes } from '../adapters/env/radar.ts';
import { LAYERS } from '../../../web/src/live/layers.ts';
import { inBounds } from '../../../shared/model.ts';
import { toLat, toLon } from '../../../shared/geo.ts';
import { walk } from '../../../web/src/live/burned.ts';

const NOW = Date.parse('2026-12-23T22:30:00Z'), STATIC = new URL('../static/city/', import.meta.url), read = (f: string) => JSON.parse(readFileSync(new URL(f, STATIC), 'utf8'));
const cam = (id: number, o: string, p: object = {}) => ({ id, name: `Kelowna - ${o}`, caption: 'Highway 97 at Highway 33 in Kelowna, looking south on Highway 97.', orientation: o, elevation: 380, location: { coordinates: [-119.4210821, 49.889277] }, is_on: true, should_appear: true, marked_stale: false, last_update_modified: '2026-12-23T14:18:15-07:00', update_period_mean: 968, credit: '', ...p });

describe('highway cameras', () => {
  it('on one pole are one mark, with a picture for each way it looks', () => {
    const l = cams([cam(1160, 'S'), cam(127, 'N')], NOW); expect(l).toHaveLength(1); const [e] = l;
    expect(e).toMatchObject({ id: 'drivebc-webcams:127', kind: 'camera', basis: 'observed', heading: 0, label: 'Highway 97 at Highway 33 in Kelowna', t: Date.parse('2026-12-23T21:18:15Z') });
    expect((e.props.views as { image: string; heading: number }[]).map((v) => [v.heading, v.image])).toEqual([[0, 'https://www.drivebc.ca/images/127.jpg?t=1798060695'], [180, 'https://www.drivebc.ca/images/1160.jpg?t=1798060695']]); expect(e.props.image).toBe('https://www.drivebc.ca/images/127.jpg?t=1798060695');
  });
  it('are left out when off, stale, silent for hours or off the map', () => {
    expect(cams([cam(1, 'N', { is_on: false }), cam(2, 'N', { should_appear: false }), cam(3, 'N', { marked_stale: true }), cam(4, 'N', { last_update_modified: '2026-12-23T09:00:00-07:00' }), cam(5, 'N', { location: { coordinates: [-123.1, 49.3] } }), cam(6, 'N', { last_update_modified: null })], NOW)).toEqual([]);
  });
  it('name whoever runs them with the Province', () => { expect(cams([cam(149, 'W', { credit: 'BC HighwayCam presented in cooperation with AtkinsRéalis.' })], NOW)[0].props.attribution).toBe('Camera picture: Province of British Columbia, DriveBC, with AtkinsRéalis'); });
  it('have names a person would use', () => {
    expect(words('WR Bennett Bridge 07', 'WR Bennett Bridge east end, connecting Kelowna and West Kelowna, looking west.')).toEqual({ label: 'WR Bennett Bridge east end', where: undefined });
    expect(words('Kalamalka Lookout', 'Highway 97 at Vista Road turnoff south of Vernon, looking north. ')).toEqual({ label: 'Kalamalka Lookout', where: 'Highway 97 at Vista Road turnoff south of Vernon' });
    expect(words('McCulloch - N', 'Highway 33 about 41 km southeast of Kelowna, just south of Big White Road, looking north.')).toEqual({ label: 'McCulloch', where: 'Highway 33 about 41 km southeast of Kelowna, just south of Big White Road' });
    expect(words('Highway 97 at Highway 97C - S', 'Highway 97 at Highway 97C junction about 5 km south of Westbank, looking south.').label).toBe('Highway 97 at Highway 97C');
    expect(words('Lumby - E', 'Highway 6 at Mountain View Avenue, looking east.')).toEqual({ label: 'Highway 6 at Mountain View Avenue', where: 'Lumby' });
    expect(words('Kelowna - S', 'Highway 97 at Highway 33 in Kelowna, looking south on Highway 97.')).toEqual({ label: 'Highway 97 at Highway 33 in Kelowna', where: undefined });
  });
});

describe('radar and lightning', () => {
  it('list an hour of pictures, oldest first, the newest at the time the service gives', () => {
    const t = newest('<Dimension name="time" units="ISO8601" default="2026-12-23T21:24:00Z" nearestValue="0">x</Dimension>')!, r = frames('snow', t); expect(t).toBe(Date.parse('2026-12-23T21:24:00Z'));
    expect(r.frames).toHaveLength(11); expect(r.frames[0].t).toBe(t - 3600e3); expect(r.url).toBe(r.frames[10].url); expect(r.url).toContain('RADAR_1KM_RSNO'); expect(r.url).toContain('time=2026-12-23T21:24:00Z'); expect(r.url).not.toContain('{');
    expect(r.scale[0]).toEqual([0.1, '#98fe98']); expect(r.scale).toHaveLength(8); expect(frames('rain', t).units).toBe('mm/h'); expect(BOX.west).toBeLessThan(-119.8); expect(newest('<html>')).toBeUndefined();
  });
  it('say where lightning was counted, and nothing when none was', () => {
    const none = strikes({ w: 144, h: 142, at: () => false }); expect(none).toEqual([]); expect(lightningEvents(none, NOW)).toEqual([]);
    const l = strikes({ w: 144, h: 142, at: (x, y) => (x === 72 && y === 70) || (x === 3 && y === 3) }); expect(l[0].km).toBeLessThan(3); expect(l[1].km).toBeGreaterThan(150); const p = place(72, 70); expect(inBounds(p.lat, p.lon)).toBe(true);
    const ev = lightningEvents(l, NOW); expect(ev).toHaveLength(1); expect(ev[0]).toMatchObject({ id: 'eccc-lightning:72-70', kind: 'lightning', basis: 'observed', t: NOW });
    expect(() => strikes({ w: 144, h: 142, at: () => true })).toThrow();
  });
});

describe('what the city keeps with its code', () => {
  const burned = read('burned.json') as { step: number; from: number; to: number; fires: { y: number; ha: number; n?: string; p: number[][][] }[] };
  it('has the fires in the order they burned, each on or beside the map', () => {
    const y = burned.fires.map((f) => f.y); expect(y).toEqual([...y].sort((a, b) => a - b)); expect(burned.fires.length).toBeGreaterThan(600); expect([burned.from, y.at(-1)! <= burned.to]).toEqual([y[0], true]);
    for (const f of burned.fires) { expect(f.ha).toBeGreaterThan(0); expect(f.p.length).toBeGreaterThan(0); }
    const big = burned.fires.find((f) => f.n === 'Okanagan Mountain Park')!, pts = big.p.flatMap((a) => walk(a[0], burned.step)); expect([big.y, Math.round(big.ha / 1000)]).toEqual([2003, 26]); expect(pts.some(([x, z]) => Math.abs(toLat(z) - 49.76) < 0.05 && Math.abs(toLon(x) + 119.45) < 0.1)).toBe(true);
  });
  it('has a file for each layer it lists: the pipes, what joins the towns (network.test.ts), cycling (cycling.test.ts) and watersheds (watersheds.test.ts)', () => {
    const m = read('o/meta.json'); expect(m.overlays.map((o: { id: string }) => o.id)).toEqual(['watermains', 'sewers', 'stormdrains', 'net-highways', 'net-bus-kelowna', 'net-bus-vernon', 'net-bus-south', 'net-bus-sunday', 'net-bus-no-sunday', 'net-railtrails', 'net-airports', 'net-nodes', 'bikelanes', 'cycletracks', 'sharedpaths', 'watersheds', 'divides', 'farmland', 'unpavedpaths', 'sharedstreets']);
    for (const o of m.overlays) { const d = read(`o/${o.id}.json`); if (d.points) { expect(d.points).toHaveLength(o.id === 'net-airports' ? 6 : 12); expect(d.who).toHaveLength(d.points.length / 2); continue; } expect(d.lines.length, o.id).toBeGreaterThan(o.id === 'divides' ? 5 : o.id.startsWith('net-') ? 8 : o.id === 'sharedstreets' ? 15 : 50); expect(d.lines.every((l: number[]) => l.length >= 4 && l.length % 2 === 0)).toBe(true); }
  });
  it('has tours that lead to places on the map and switch on layers that exist', () => {
    const known = new Set([...LAYERS.map((l) => l.id), 'warmth', 'wind', 'burned', 'wineries', 'breweries', ...read('o/meta.json').overlays.map((o: { id: string }) => 'o:' + o.id)]), feeds = readFileSync(new URL('../registry/sources.json', import.meta.url), 'utf8'), { tours } = read('tours/tours.json'); expect(tours.map((t: { id: string }) => t.id)).toEqual(['valley-now', 'century-of-fire', 'okanagan-rail-trail', 'valley-connects', 'first-look', 'wine-country', 'ale-trail', 'january']);
    for (const t of tours) for (const s of t.stops) {
      expect(inBounds(s.at[0], s.at[1]), s.n).toBe(true); expect(s.t.length, s.n).toBeGreaterThan(40); expect(s.v.tilt).toBeGreaterThanOrEqual(12); for (const l of [...(s.l ?? []), ...(s.off ?? [])]) expect(known.has(l), l).toBe(true); expect((s.off ?? []).filter((l: string) => s.l?.includes(l))).toEqual([]);
      if (s.e) expect(feeds, s.e).toContain(`"id": "${s.e.split(':')[0]}"`); if (s.y) expect(s.y >= burned.from && s.y <= burned.to).toBe(true); if (s.u) expect(s.u).toMatch(/^https:\/\//);
    }
    // the figures told are the figures in the list
    const said = tours[1].stops.map((s: { t: string }) => s.t).join(' '), ha = (n: string) => burned.fires.find((f) => f.n === n)!.ha.toLocaleString('en-CA'); for (const n of ['Terrace Mountain', 'White Rock Lake', 'McDougall Creek', 'Bald Range']) expect(said).toContain(ha(n));
    expect(existsSync(new URL('meta.json', STATIC))).toBe(false);   // the tiles' own list must not be shadowed
  });
});
