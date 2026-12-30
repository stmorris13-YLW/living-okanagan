import { describe, expect, it } from 'vitest';
import { from, keep, stations, wind } from '../adapters/env/stations.ts';
import { flow, gauges, merge, type Row } from '../adapters/env/water.ts';
import { air, risk } from '../adapters/env/air.ts';
import { alerts, onMap, severity } from '../adapters/env/alerts.ts';
import { skyOver } from '../adapters/env/weather.ts';
import { trace } from '../adapters/env/_trace.ts';
import { RULES } from '../rules.ts';
import type { Entity } from '../../../shared/model.ts';

const NOW = Date.parse('2026-12-23T21:05:00Z'), H = 3600e3, iso = (h: number) => new Date(Math.floor(NOW / H) * H - h * H).toISOString();
const readings = (e: Entity) => Object.fromEntries((e.props.readings as { name: string; value: number }[]).map((r) => [r.name, r.value]));

describe('the last day', () => {
  it('is one value an hour, with a gap where nothing was measured', () => {
    const t = trace([0, 1, 2, 4, 5, 6, 7].map((h): [number, number] => [NOW - 5 * 60e3 - h * H, h]), 'Air', '°C', NOW)!; expect(t.v).toEqual([7, 6, 5, 4, null, 2, 1, 0]); expect(t.t0).toBe(NOW - 5 * 60e3 - 7 * H);
  });
  it('is not drawn from a few readings', () => { expect(trace([[NOW, 1], [NOW - H, 2]], 'Air', '°C', NOW)).toBeUndefined(); });
});

describe('weather stations', () => {
  const f = (id: string, h: number, p: object, at = [-119.42, 49.92, 450]) => ({ geometry: { coordinates: at }, properties: { 'msc_id-value': id, 'stn_nam-value': 'GLENMORE', 'data_pvdr-value': 'BC-MAF', 'date_tm-value': iso(h), ...p } });
  it('give the newest reading of each, against the same hour yesterday', () => {
    const l = [f('A', 0, { air_temp: -3.2, rel_hum: 81.4, avg_wnd_spd_pst10mts: 7.2, avg_wnd_dir_pst10mts: 185, 'wnd_snsr_vert_disp-value': '1.53' }), f('A', 1, { air_temp: -4 }), f('A', 24, { air_temp: 1 })], [e, ...rest] = stations(l, keep(new Map(), l, NOW), NOW);
    expect(rest).toHaveLength(0); expect(e).toMatchObject({ id: 'weather-stations:A', kind: 'sensor', basis: 'observed', alt: 450, t: Date.parse(iso(0)) });
    expect(readings(e)).toEqual({ Air: -3.2, 'Colder than a day ago': 4.2, Wind: 7, Humidity: 81 }); expect(e.props['Wind from the']).toBe('south'); expect(e.props.met).toMatchObject({ c: -3.2, mps: 2, deg: 185, h: 1.53 }); expect(String(e.props.status)).toContain('1.5 m above the ground'); expect(e.props.place).toEqual({ rough: 1000 }); /* published to a hundredth of a degree */
  });
  it('leave out what a station’s own checks threw out, what is old and what is off the map', () => {
    const bad = f('A', 0, { air_temp: -3, avg_wnd_spd_pst10mts: 90, 'avg_wnd_spd_pst10mts-qa': 0 }); expect(readings(stations([bad], new Map(), NOW)[0])).toEqual({ Air: -3 });
    expect(stations([f('A', 5, { air_temp: -3 })], new Map(), NOW)).toEqual([]); expect(stations([f('A', 0, { air_temp: -3 }, [-123, 49.2])], new Map(), NOW)).toEqual([]); expect(stations([f('A', 0, { air_temp: 88 })], new Map(), NOW)).toEqual([]);
  });
  it('prefer the wind at 10 m, and give a calm no direction', () => {
    expect(wind({ avg_wnd_spd_10m_pst10mts: 31, avg_wnd_dir_10m_pst10mts: 180, avg_wnd_spd_pst10mts: 12 })).toEqual({ kmh: 31, deg: 180, ten: true }); expect(wind({ avg_wnd_spd_pst10mts: 0.4, avg_wnd_dir_pst10mts: 90 })).toEqual({ kmh: 0.4, deg: undefined, ten: false }); expect(wind({})).toBeUndefined();
    expect([0, 44, 181, 359].map(from)).toEqual(['north', 'north-east', 'south', 'north']);
  });
});

describe('water gauges', () => {
  const rows = (id: string, v: (h: number) => [number | null, number | null]): Row[] => Array.from({ length: 25 }, (_, h) => ({ STATION_NUMBER: id, DATETIME: iso(h), LEVEL: v(h)[0], DISCHARGE: v(h)[1] }));
  const at = (r: Row[], usual = {}) => gauges(merge(new Map(), r, NOW), NOW, usual);
  it('give the lake’s level above the sea, against what is usual', () => {
    const months = Array(12).fill(null); months[11] = [1.41, 1.55]; const [e] = at(rows('08NM083', (h) => [1.02 + h * 0.0005, null]), { '08NM083': { of: 'level', from: 2000, to: 2024, months } });
    expect(e.label).toBe('Okanagan Lake at Kelowna'); expect(readings(e)).toEqual({ 'Level above the sea': 341.26, 'Change in a day': -1.2 }); expect(e.props.usual).toEqual([341.646, 341.786]); expect(e.props['Usual in December']).toBe('341.65 to 341.79 m'); expect(e.props.chip).toBeUndefined();
  });
  it('give a creek its flow, and a lake with no known zero nothing to write on the map', () => {
    const [a] = at(rows('08NM116', (h) => [0.5, 1.9 - h * 0.02])); expect(readings(a)).toEqual({ Flow: 1.9, 'Change in a day': 0.48 }); expect((a.props.trace as any).v).toHaveLength(25);
    const [b] = at(rows('08NM143', () => [4.58, null])); expect(readings(b)['Level on the gauge']).toBe(4.58); expect(b.props.chip).toBe('');
  });
  it('drop a gauge that has gone silent, and never count a reading twice', () => {
    expect(at(rows('08NM116', () => [1, 2]).filter((_, h) => h > 9))).toEqual([]); const r = rows('08NM116', () => [1, 2]); expect(merge(merge(new Map(), r, NOW), r, NOW).get('08NM116')).toHaveLength(25);
  });
  it('round as a person would', () => { expect([23.4, 1.94, 0.163, 0.0042].map(flow)).toEqual([23, 1.9, 0.16, 0.004]); });
});

describe('air quality', () => {
  const o = (h: number, aqhi: number) => ({ geometry: { coordinates: [-119.48, 49.88] }, properties: { location_id: 'JAFUV', location_name_en: 'Central Okanagan', aqhi, observation_datetime: iso(h) } });
  const p = (ahead: number, aqhi: number, issued: number) => ({ properties: { location_id: 'JAFUV', aqhi, forecast_datetime: iso(-ahead), publication_datetime: iso(issued) } });
  it('gives the index in its own words, with the worst of the newest forecast', () => {
    const [e] = air([o(1, 2.2), o(0, 4.4)], [p(3, 7, 2), p(6, 5, 2), p(4, 10, 14), p(40, 9, 2)], NOW); expect(e).toMatchObject({ label: 'Air quality, Central Okanagan', props: { chip: 'AQHI 4', risk: 'Moderate', 'Highest forecast in 24 hours': '7 (high)' } }); expect(e.props.advice).toMatch(/heart or breathing/);
  });
  it('has the four bands, and says nothing from an old reading', () => { expect([1, 3, 4, 6, 7, 10, 11].map(risk)).toEqual(['Low', 'Low', 'Moderate', 'Moderate', 'High', 'High', 'Very high']); expect(air([o(6, 3)], [], NOW)).toEqual([]); });
});

describe('weather alerts', () => {
  const box = (w: number, s: number, e: number, n: number) => ({ type: 'Polygon', coordinates: [[[w, s], [e, s], [e, n], [w, n], [w, s]]] });
  const f = (name: string, g: object, p = {}) => ({ geometry: g as any, properties: { alert_code: 'SPS', alert_type: 'statement', alert_name_en: 'special weather statement', alert_text_en: 'Snow at the summits.', feature_id: name, feature_name_en: name, publication_datetime: iso(2), expiration_datetime: iso(-10), ...p } });
  it('show one alert for all the regions it covers, placed on the map', () => {
    const [a, ...rest] = alerts([f('Central Okanagan', box(-119.6, 49.7, -119.2, 50)), f('North Okanagan', box(-119.4, 50.1, -118.9, 50.3)), f('Coast', box(-124, 48, -123, 49))], NOW); expect(rest).toHaveLength(0);
    expect(a).toMatchObject({ title: 'Special weather statement', place: 'Central Okanagan; North Okanagan', severity: 1, basis: 'observed' }); expect(a.lat).toBeCloseTo(49.85, 0);
  });
  it('link to the official page for where they are, not for Kelowna', () => { const [a] = alerts([f('North Okanagan', box(-119.4, 50.1, -118.9, 50.3))], NOW); expect(a.url).toBe(`https://weather.gc.ca/en/location/index.html?coords=${a.lat!.toFixed(3)},${a.lon!.toFixed(3)}`); expect(a.lat).toBeCloseTo(50.2, 1); });
  it('leave out what has ended, and weigh a warning over a statement', () => {
    expect(alerts([f('A', box(-119.6, 49.7, -119.2, 50), { status_en: 'ended' }), f('B', box(-119.6, 49.7, -119.2, 50), { expiration_datetime: iso(1) })], NOW)).toEqual([]);
    expect([{ alert_type: 'statement' }, { alert_type: 'warning' }, { risk_colour_en: 'Red' }].map(severity)).toEqual([1, 2, 3]); expect(onMap(box(-124, 48, -123, 49) as any)).toBeUndefined();
  });
});

describe('the sky at each airport', () => {
  const page = (at: string, words: string) => ({ properties: { currentConditions: { timestamp: { en: at }, condition: { en: words } } } });
  it('is what was observed there, and nothing when it is old or not said', () => {
    expect(skyOver(page(iso(0), 'Light Snow'), 'P', 49.4, -119.6, NOW)).toMatchObject({ name: 'P', text: 'Light Snow' }); expect(skyOver(page(iso(5), 'Light Snow'), 'P', 49.4, -119.6, NOW)).toBeUndefined(); expect(skyOver(page(iso(0), ''), 'P', 49.4, -119.6, NOW)).toBeUndefined();
  });
});

describe('what is worth saying', () => {
  const e = (source: string, id: string, alt: number, list: [string, number, string][], props = {}): Entity => ({ id: `${source}:${id}`, kind: source === 'river-gauges' ? 'gauge' : 'sensor', source, label: id, lat: 49.9, lon: -119.4, alt, t: NOW - H / 2, basis: 'observed', props: { readings: list.map(([name, value, unit]) => ({ name, value, unit })), ...props } });
  const floor = (c: number[], more = {}) => c.map((v, i) => e('weather-stations', 'Floor ' + i, 400 + i * 10, [['Air', v, '°C']], { met: { c: v, ...more } })), hill = (id: string, z: number, c: number, snow = 0) => e('mountain-snow', id + ' snow station', z, [['Snow', 90, 'cm'], ['Change in 24 hours', snow, 'cm'], ['Air', c, '°C']]);
  const say = (id: string, all: Entity[]) => { const out: any[] = []; RULES.find((r) => r.id === id)!.run({ now: NOW, entities: (k: string) => all.filter((x) => x.kind === k), emit: (o: any) => out.push(o) } as any); return out; };
  it('an inversion: the hills warmer than the valley floor, and the reason marked as inferred', () => {
    const l = say('upside-down', [...floor([-8, -7, -7, -6, -7]), hill('Mission Creek', 1780, 2), hill('Brenda Mine', 1460, 0)]); expect(l.map((o) => [o.id, o.certainty])).toEqual([['upside-down', 'observed'], ['lid', 'inferred']]); expect(l[0].text).toBe('It is warmer up high than in the valley: 2 °C at Mission Creek, 1,780 m up, and −7 °C on the valley floor.');
    expect(say('upside-down', [...floor([-3, -3, -3, -3, -3]), hill('A', 1780, -8), hill('B', 1460, -6)])).toEqual([]); expect(say('upside-down', [...floor([-8, -8, -8, -8, -8]), hill('A', 1780, 2)])).toEqual([]);
  });
  const day = (a: number, b: number) => ({ t0: NOW - 24 * H, v: Array.from({ length: 25 }, (_, i) => a + ((b - a) * i) / 24) });
  it('a creek that reads more: rising in the mild, perhaps ice in the cold', () => {
    const creek = e('river-gauges', 'Mission Creek, East Kelowna', 0, [['Flow', 3, 'm³/s']], { trace: day(1.5, 3) }); expect(say('water', [creek, ...floor([4, 5, 6])])[0]).toMatchObject({ certainty: 'observed', text: 'Mission Creek is rising: 3 m³/s, from 1.5 a day ago.' }); const cold = say('water', [creek, ...floor([-6, -7, -8])])[0]; expect(cold.certainty).toBe('inferred'); expect(cold.text).toContain('can be ice');
  });
  it('the lake outside its usual range, and nothing while it is inside', () => {
    const lake = (v: number) => e('river-gauges', 'Okanagan Lake at Kelowna', 0, [['Level above the sea', v, 'm']], { usual: [341.65, 341.79] }); expect(say('water', [lake(341.26)])[0].text).toBe('Okanagan Lake is 39 cm below its usual range for December, at 341.26 m above the sea.'); expect(say('water', [lake(341.7)])).toEqual([]);
  });
  it('wind only between instruments at the same height, new snow and poor air', () => {
    const w = (id: string, mps: number, h: number) => e('weather-stations', id, 400, [], { met: { mps, deg: 180, h } }); expect(say('wind', [w('Penticton Airport', 8.6, 10), w('Summerland', 0.5, 10), w('Orchard', 0, 1.5)])[0].text).toBe('Windy at Penticton Airport: 31 km/h from the south, while Summerland has almost none.'); expect(say('wind', [w('Orchard', 12, 1.5)])).toEqual([]);
    expect(say('new-snow', [hill('Big White', 1870, -4, 22), hill('B', 1500, -4, 3)])[0].text).toBe('22 cm more snow at Big White than a day ago.'); const aq = (v: number) => e('air-quality-health', 'Air quality, Central Okanagan', 0, [['Air Quality Health Index', v, '']], { risk: 'High' }); expect(say('air', [aq(8)])[0].text).toBe('The Air Quality Health Index is 8 in the Central Okanagan: high risk.'); expect(say('air', [{ ...aq(8), t: aq(8).t - 4 * 3600e3 }])).toEqual([]); expect(say('air', [aq(2)])).toEqual([]);
  });
});
