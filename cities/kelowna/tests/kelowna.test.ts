import { describe, expect, it } from 'vitest';
import { driveEvents, onMap } from '../adapters/roads/drivebc.ts';
import { fireEvents, outline } from '../adapters/env/wildfires.ts';
import { CITY } from '../../../shared/city.ts';

const NOW = Date.parse('2026-12-23T16:20:00Z');
// as published on 23 December 2026, the geometry shortened
const snow = { id: 'drivebc.ca/RIDE-112017', status: 'ACTIVE', updated: '2026-12-23T06:32:54-07:00', event_type: 'ROAD_CONDITION', severity: 'MINOR', schedule: { intervals: ['2026-12-23T11:52/'] },
  description: 'Compact snow and Slippery sections between Mission Creek Bridge and Highway 97 (Kelowna). Last update: December 23rd, 2026 at 6:32am PCT. Next update: December 23rd, 2026 at 4:00pm PCT.',
  geography: { type: 'LineString', coordinates: [[-119.14984, 49.86633], [-119.24, 49.87], [-119.3, 49.88], [-119.35, 49.885], [-119.4, 49.89]] }, roads: [{ name: 'Highway 33', direction: 'BOTH', state: 'ALL_LANES_OPEN' }] };

describe('DriveBC', () => {
  it('draws a winter road condition along the part of the highway on the map', () => {
    const [e] = driveEvents([snow], NOW);
    expect(e.title).toBe('Highway 33: compact snow and slippery sections'); expect(e.kind).toBe('traffic'); expect(e.id).toBe('drivebc:RIDE-112017');
    expect(e.detail).toBe('Compact snow and Slippery sections between Mission Creek Bridge and Highway 97 (Kelowna).');
    expect(e.props.path).toEqual([[49.88, -119.3], [49.885, -119.35], [49.89, -119.4]]); expect(e.t).toBe(Date.parse('2026-12-23T13:32:54Z')); expect(e.start).toBe(Date.parse('2026-12-23T11:52Z'));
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

it('keeps the clock BC has kept since March 2026: seven hours behind UTC all year', () => {
  for (const d of ['2026-12-23T20:00Z', '2027-07-01T20:00Z']) expect(new Intl.DateTimeFormat('en-CA', { timeZone: CITY.tz, hour: '2-digit', hour12: false }).format(new Date(d))).toBe('13');
});
