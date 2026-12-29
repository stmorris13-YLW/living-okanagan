import { describe, expect, it } from 'vitest';
import { columns, daily, frost, mountain, steady, STATIONS } from '../adapters/env/mountain.ts';

const NOW = Date.parse('2026-12-23T18:47:00Z'), H = 3600e3;
// the last hours of SD.csv as published on 23 December 2026, with two of its columns and one from farther away
const HEAD = 'DATE(UTC),1A01P Yellowhead Lake,2F05P Mission Creek,2F19P Oyama Lake\n';
const SD = HEAD + '2026-12-22 16:00,70.0,78.0,20.0\n2026-12-22 17:00,70.0,78.0,20.0\n2026-12-23 13:00,67.0,76.0,19.0\n2026-12-23 14:00,67.0,75.0,19.0\n2026-12-23 15:00,67.0,75.0,19.0\n2026-12-23 16:00,67.0,75.0,19.0\n2026-12-23 17:00,67.0,75.0,18.0\n2026-12-23 18:00,,,\n';
const TA = HEAD + '2026-12-23 16:00,-9.0,-11.0,-14.5\n2026-12-23 17:00,-9.0,-9.9,-12.9\n';

describe('snow on the hills', () => {
  it('reads each station out of the table for the whole province', () => {
    const c = columns(SD, ['2F05P', '2F19P', '2F09P']); expect([...c.keys()]).toEqual(['2F05P', '2F19P']); expect(c.get('2F05P')!.at(-1)).toEqual([Date.parse('2026-12-23T17:00Z'), 75]);
    expect(() => columns('<html>Not found</html>', ['2F05P'])).toThrow('table');
  });
  it('is not moved by one odd echo, and says nothing from an old reading', () => {
    const r = [70, 71, 380, 70, 71].map((v, i): [number, number] => [NOW - (5 - i) * H, v]); expect(steady(r, NOW)).toEqual({ t: NOW - H, v: 71 }); expect(steady(r, NOW + 20 * H)).toBeUndefined(); expect(steady(undefined, NOW)).toBeUndefined();
  });
  it('gives depth and air at each station, and shows those that stand on the map', () => {
    const m = mountain({ depth: SD, air: TA }, NOW); expect(m.t).toBe(Date.parse('2026-12-23T17:00Z')); expect(m.value.stations.map((s) => [s.name, s.z, s.depthM, s.tempC])).toEqual([['Mission Creek', 1780, 0.75, -9.9], ['Oyama Lake', 1360, 0.19, -12.9]]);
    expect(m.entities.map((e) => e.id)).toEqual(['mountain-snow:2F05P', 'mountain-snow:2F19P']); const e = m.entities[0]; expect(e).toMatchObject({ kind: 'sensor', basis: 'observed', label: 'Mission Creek snow station', alt: 1780 });
    expect(e.props.readings).toEqual([{ name: 'Snow on the ground', value: 75, unit: 'cm' }, { name: 'Change in 24 hours', value: -3, unit: 'cm' }, { name: 'Air', value: -9.9, unit: '°C' }, { name: 'Height', value: 1780, unit: 'm' }]);
  });
  it('tells the age of depth and of air apart, when one of its sensors has fallen silent', () => {
    const at = (h: number) => Date.parse('2026-12-23T00:00Z') + h * H, dead = SD.replace(/(2026-12-23 1[4-7]:00,\d+\.0),[\d.]+/g, '$1,'), a = mountain({ depth: dead, air: TA }, NOW), s = a.value.stations[0], e = a.entities[0], r = (n: string) => (e.props.readings as { name: string; t?: number }[]).find((q) => q.name === n)!;
    expect([s.depthAt, s.airAt, s.at, e.t]).toEqual([at(13), at(17), at(17), at(17)]); expect([r('Snow on the ground').t, r('Air').t]).toEqual([at(13), undefined]);
    const b = mountain({ depth: SD, air: TA.replace(/2026-12-23 17.*\n/, '') }, NOW), f = b.entities[0]; expect([b.value.stations[0].depthAt, b.value.stations[0].airAt, f.t]).toEqual([at(17), at(16), at(17)]); expect((f.props.readings as { name: string; t?: number }[]).map((q) => [q.name, q.t]).filter(([, t]) => t)).toEqual([['Air', at(16)]]);
  });
  it('uses a station beyond the map for the hills but does not draw it', () => { const m = mountain({ depth: SD.replace('2F05P Mission Creek', '2E07P Grano Creek') }, NOW); expect(m.value.stations.map((s) => s.id)).toEqual(['2F19P', '2E07P']); expect(m.entities.map((e) => e.id)).toEqual(['mountain-snow:2F19P']); });
  it('shows a station on a cold valley floor, but leaves it out of the hills', () => { const m = mountain({ depth: SD.replace('2F05P Mission Creek', '2E08P Beaverdell'), air: TA.replace('2F05P Mission Creek', '2E08P Beaverdell') }, NOW); expect(m.value.stations.map((s) => s.id)).toEqual(['2F19P']); expect(m.entities.map((e) => e.id)).toEqual(['mountain-snow:2F19P', 'mountain-snow:2E08P']); });
  it('fails rather than guess when no station has reported lately', () => { expect(() => mountain({ depth: SD }, NOW + 3 * 24 * H)).toThrow('no recent reading'); });
  it('adds up the cold that freezes a lake, and lets a thaw take it back', () => {
    expect(frost([8, 3, -2, -5, 1, -4])).toBe(10); expect(frost([-10, 20, 5])).toBe(0);
    const t0 = Date.parse('2026-12-01T00:00Z'), hours = Array.from({ length: 24 * 8 + 5 }, (_, i): [number, number] => [t0 + i * H, i < 48 ? 4 : -6]); expect(daily(hours)).toEqual([4, 4, -6, -6, -6, -6, -6, -6]);
    const csv = 'DATE(UTC),2F05P Mission Creek\n' + hours.map(([t, v]) => `${new Date(t).toISOString().slice(0, 16).replace('T', ' ')},${v}`).join('\n'), m = mountain({ depth: csv.replaceAll(',-6', ',60').replaceAll(',4', ',50'), air: csv, valley: [2, 1, null, -3, -4, -1, 2] }, t0 + (24 * 8 + 5) * H);
    expect(m.value.frost).toEqual([[433, 6], [1780, 36]]);
  });
  it('knows its stations by the numbers the Province gives them', () => { expect(new Set(STATIONS.map((s) => s.id)).size).toBe(STATIONS.length); for (const s of STATIONS) { expect(s.id).toMatch(/^\d[A-Z]\d\d[A-Z]*P$/); expect(s.z).toBeGreaterThan(433); } });
});
