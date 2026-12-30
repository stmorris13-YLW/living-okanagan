import { describe, expect, it } from 'vitest';
import { layerOfEvent, LAYERS } from '../../../web/src/live/layers.ts';
import { driveEvents, onMap } from '../adapters/roads/drivebc.ts';
import { fireEvents, outline } from '../adapters/env/wildfires.ts';
import { sky, weather } from '../adapters/env/weather.ts';
import { CITY } from '../../../shared/city.ts';
import { inBounds } from '../../../shared/model.ts';
import { standsAt } from '../../../web/src/engine/sheet.ts';

const NOW = Date.parse('2026-12-23T16:20:00Z');
// as published on 23 December 2026, the geometry shortened
const snow = { id: 'drivebc.ca/RIDE-112017', status: 'ACTIVE', updated: '2026-12-23T06:32:54-07:00', event_type: 'ROAD_CONDITION', severity: 'MINOR', schedule: { intervals: ['2026-12-23T11:52/'] },
  description: 'Compact snow and Slippery sections between Mission Creek Bridge and Highway 97 (Kelowna). Last update: December 23rd, 2026 at 6:32am PCT. Next update: December 23rd, 2026 at 4:00pm PCT.',
  geography: { type: 'LineString', coordinates: [[-119.14984, 49.86633], [-119.24, 49.87], [-119.3, 49.88], [-119.35, 49.885], [-119.4, 49.89]] }, roads: [{ name: 'Highway 33', direction: 'BOTH', state: 'ALL_LANES_OPEN' }] };

describe('the map', () => {
  it('reaches from SilverStar and Vernon to Penticton, and east to Lumby and Big White', () => {
    for (const [lat, lon] of [[50.267, -119.272], [50.245, -119.332], [50.02, -119.4], [49.888, -119.496], [49.774, -119.737], [49.606, -119.678], [49.4991, -119.5937], [49.4631, -119.6022], [50.25, -118.965], [49.7214, -118.9278], [50.3602, -119.0595], [50.404, -119.02]]) expect([lat, lon, inBounds(lat, lon)]).toEqual([lat, lon, true]);
  });
  it('has the buses of all three transit systems, each from its own feed', () => {
    expect(CITY.transit?.map((t) => t.id)).toEqual(['bct', 'bct-vernon', 'bct-south-okanagan']);
    for (const k of ['vehicles', 'trips', 'gtfs'] as const) expect(new Set(CITY.transit?.map((t) => t[k])).size).toBe(3);
  });
  it('draws Skaha Lake at its own level, lower than Okanagan Lake, and all that lies south of the one with the other', () => {
    expect(CITY.lake?.names).toEqual(['Okanagan Lake']); expect(CITY.lakes?.find((l) => l.names.includes('Skaha Lake'))).toMatchObject({ names: ['Skaha Lake'], level: 337.8, basis: 'surveyed' });
    const inn = (name: string) => { const l = CITY.shores![name]; return new Set(l.flatMap((x, i) => (i % 2 ? [] : [standsAt(x, -l[i + 1], 341.2)]))); };
    expect([...inn('Skaha Lake')]).toEqual([337.8]); expect([...inn('Okanagan Lake')]).toEqual([341.2]);
  });
  it('has Kalamalka and Wood Lakes at one level, with the canal that joins them', () => {
    const l = CITY.lakes?.filter((q) => q.names.includes('Wood Lake')); expect(l).toHaveLength(1);
    expect(l![0]).toMatchObject({ names: ['Kalamalka Lake', 'Wood Lake', 'Oyama Canal'], level: 391.6, basis: 'surveyed' });
  });
});

describe('DriveBC', () => {
  it('draws a winter road condition along the part of the highway on the map', () => {
    const [e] = driveEvents([snow], NOW);
    expect(e.title).toBe('Highway 33: compact snow and slippery sections'); expect(e.kind).toBe('traffic'); expect(e.id).toBe('drivebc:RIDE-112017');
    expect(e.detail).toBe('Compact snow and Slippery sections between Mission Creek Bridge and Highway 97 (Kelowna).');
    expect(e.props.path).toEqual([[49.86633, -119.14984], [49.87, -119.24], [49.88, -119.3], [49.885, -119.35], [49.89, -119.4]]); expect(e.t).toBe(Date.parse('2026-12-23T13:32:54Z')); expect(e.start).toBe(Date.parse('2026-12-23T11:52Z'));
  });
  it('cuts a highway off at the edge of the map', () => {
    const [e] = driveEvents([{ ...snow, geography: { type: 'LineString', coordinates: [[-120.1, 49.79], [-119.9, 49.8], [-119.7, 49.82], [-119.6, 49.85]] } }], NOW);
    expect(e.props.path).toEqual([[49.82, -119.7], [49.85, -119.6]]);
  });
  it('tells a closure from road work', () => {
    const at = { type: 'Point', coordinates: [-119.5, 49.88] };
    expect(driveEvents([{ ...snow, geography: at, roads: [{ name: 'Highway 97', state: 'CLOSED' }] }], NOW)[0]).toMatchObject({ kind: 'road-closure', severity: 2, title: 'Highway 97 closed' });
    expect(driveEvents([{ ...snow, geography: at, event_type: 'CONSTRUCTION' }], NOW)[0]).toMatchObject({ kind: 'construction', title: 'Highway 33: road work' });
  });
  it('leaves out what is over, far ahead or off the map', () => {
    expect(driveEvents([{ ...snow, schedule: { intervals: ['2026-12-20T00:00/2026-12-21T00:00'] } }, { ...snow, schedule: { intervals: ['2026-12-28T00:00/'] } }, { ...snow, status: 'ARCHIVED' }], NOW)).toEqual([]);
    expect(onMap({ type: 'Point', coordinates: [-121.4, 49.3] })).toEqual({});
  });
});

describe('BC wildfires', () => {
  const p = { FIRE_NUMBER: 'K52767', FIRE_STATUS: 'Out of Control', INCIDENT_NAME: 'McDougall Creek', IGNITION_DATE: '2023-08-15Z', CURRENT_SIZE: 13970.4, GEOGRAPHIC_DESCRIPTION: 'West Kelowna ', LATITUDE: 49.95, LONGITUDE: -119.6, FIRE_OF_NOTE_IND: 'Y' };
  const ring = [[-119.7, 49.9], [-119.5, 49.9], [-119.5, 50], [-119.7, 50], [-119.7, 49.9]];
  it('shows a burning fire with its perimeter, and drops one that is out', () => {
    const [e, ...rest] = fireEvents([{ properties: p }, { properties: { ...p, FIRE_NUMBER: 'K1', FIRE_STATUS: 'Out' } }], [{ properties: { FIRE_NUMBER: 'K52767', TRACK_DATE: '2023-08-20Z' }, geometry: { type: 'Polygon', coordinates: [ring] } }], NOW);
    expect(rest).toEqual([]); expect(e).toMatchObject({ title: 'McDougall Creek wildfire: out of control', severity: 3, kind: 'emergency-alert', t: Date.parse('2023-08-20T12:00Z') });
    expect(e.detail).toMatch(/^13,970 hectares, West Kelowna\./); expect((e.props.polygon as unknown[]).length).toBe(5);
  });
  it('takes the largest piece of a perimeter, and none from a fire without one', () => {
    const big = outline({ type: 'MultiPolygon', coordinates: [[[[0, 0], [0.01, 0], [0.01, 0.01], [0, 0]]], [ring]] }); expect(big?.[0]).toEqual([49.9, -119.7]); expect(outline(undefined)).toBeUndefined();
  });
});

it('says that city streets are not among the road works, and links to the page of each town', () => {
  const e = CITY.layers!.elsewhere!; expect(e).toHaveLength(1); expect(e[0].say).toMatch(/city streets are not shown/); for (const id of e[0].on) expect(LAYERS.map((q) => q.id)).toContain(id); expect(layerOfEvent({ kind: 'construction' } as any)?.id).toBe(e[0].on[0]);
  expect(e[0].pages.map((p) => p[0])).toEqual(['Kelowna', 'West Kelowna', 'Penticton', 'Vernon', 'Lake Country', 'Summerland', 'Peachland', 'Coldstream']); expect(new Set(e[0].pages.map((p) => new URL(p[1]).hostname)).size).toBe(8); for (const [n, u] of e[0].pages) expect(u, n).toMatch(new RegExp(`^https://www\\.${n.toLowerCase().replace(/ /g, '')}`));
});
it('keeps the clock BC has kept since March 2026: seven hours behind UTC all year', () => {
  for (const d of ['2026-12-23T20:00Z', '2027-07-01T20:00Z']) expect(new Intl.DateTimeFormat('en-CA', { timeZone: CITY.tz, hour: '2-digit', hour12: false }).format(new Date(d))).toBe('13');
});

describe('the weather at Kelowna Airport', () => {
  const v = (n: unknown) => ({ value: { en: n } });
  // as published on 23 December 2026
  const page = { properties: { currentConditions: { timestamp: { en: '2026-12-23T17:00:00Z' }, relativeHumidity: v(80), wind: { speed: v('calm') }, pressure: v(102.9), temperature: v(-6.3), dewpoint: v(-9.2), condition: { en: 'Cloudy' } } } };
  const snow = { features: [{ properties: { 'date_tm-value': '2026-12-23T17:17:00.000Z', snw_dpth: 1, 'snw_dpth-qa': 100 } }] }, now = Date.parse('2026-12-23T17:20:00Z');
  it('reads the observation, with the snow on the ground', () => {
    const w = weather(page, snow, now); expect(w.t).toBe(Date.parse('2026-12-23T17:00:00Z'));
    expect(w.value).toMatchObject({ tempC: -6.3, feelsC: -6.3, dewC: -9.2, humidity: 80, windMps: 0, pressureHpa: 1029, cloud: 1, wx: 'cloudy', snowDepthM: 0.01, precipMmH: 0, text: 'Cloudy' });
    expect(w.value).not.toHaveProperty('gustMps'); expect(weather(page, undefined, now).value).not.toHaveProperty('snowDepthM');
  });
  it('turns wind into metres a second and prefers the wind chill', () => {
    const c = { ...page.properties.currentConditions, wind: { speed: v(36), gust: v(54), bearing: v(224.7) }, windChill: v(-14) };
    expect(weather({ properties: { currentConditions: c } }, undefined, now).value).toMatchObject({ windMps: 10, gustMps: 15, windDir: 225, feelsC: -14 });
  });
  it('refuses an old observation or none', () => {
    expect(() => weather(page, snow, now + 4 * 3600e3)).toThrow(/recent/); expect(() => weather({}, snow, now)).toThrow(/recent/);
  });
  it("draws every condition in the station's words", () => {
    // the words in use across Canada that day, and some summer ones
    const want: Record<string, string> = { Sunny: 'clear', Clear: 'clear', 'Mainly Sunny': 'clear', 'Mainly Clear': 'clear', 'Partly Cloudy': 'clear', 'Mostly Cloudy': 'cloudy', Cloudy: 'cloudy', Mist: 'fog', Fog: 'fog', 'Freezing Fog': 'fog', Smoke: 'fog', Haze: 'fog',
      'Light Snow': 'snow', 'Light Snowshower': 'snow', 'Snow Grains': 'snow', 'Light Snow and Drifting Snow': 'snow', 'Heavy Snow': 'snow', 'Light Rain': 'rain', Rain: 'rain', 'Light Rainshower': 'rain', 'Light Drizzle': 'rain', 'Light Freezing Rain': 'sleet', 'Light Rain and Snow': 'sleet', 'Ice Pellets': 'sleet', Thunderstorm: 'thunder', 'Thunderstorm with Light Rainshowers': 'thunder',
      'Drifting Snow': 'clear', 'Blowing Snow': 'clear', 'Ice Crystals': 'clear' };
    for (const [w, wx] of Object.entries(want)) expect([w, sky(w).wx]).toEqual([w, wx]);
    expect(sky('Light Snow')).toMatchObject({ snowMmH: 5, rainMmH: 0 }); expect(sky('Heavy Snow').snowMmH).toBe(30); expect(sky('Rain').rainMmH).toBe(4); expect(sky('')).toEqual({}); expect(sky('Something new').wx).toBeUndefined();
  });
});
