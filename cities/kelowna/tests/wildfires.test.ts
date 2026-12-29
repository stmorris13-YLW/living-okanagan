import { afterEach, describe, expect, it } from 'vitest';
import { saidIn } from '../../../server/src/core/adapter.ts';
import { feed, net, restore, type Answer } from '../../../tests/_feeds.ts';

/** The Province's map server refuses a good question now and then, and answers it a moment later (docs/FEED-FAILURES.md). */
const FILE = new URL('../adapters/env/wildfires.ts', import.meta.url).pathname, NOW = Date.parse('2026-08-15T20:00:00Z');
// as the server words a refusal, read on 29 December 2026; the reason is that of a layer it does not know
const REPORT = `<?xml version="1.0" encoding="UTF-8"?><ows:ExceptionReport xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:ows="http://www.opengis.net/ows/1.1" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" version="2.0.0" xsi:schemaLocation="http://www.opengis.net/ows/1.1 https://openmaps.gov.bc.ca/geo/schemas/ows/1.1.0/owsAll.xsd">
  <ows:Exception exceptionCode="InvalidParameterValue" locator="typeName">
    <ows:ExceptionText>Feature type pub:NOT_A_LAYER unknown</ows:ExceptionText>
  </ows:Exception>
</ows:ExceptionReport>`;
const refused: Answer = { status: 400, headers: {}, body: REPORT }, fire = { FIRE_NUMBER: 'K52767', FIRE_STATUS: 'Out of Control', INCIDENT_NAME: 'McDougall Creek', IGNITION_DATE: '2026-08-10Z', CURRENT_SIZE: 100, LATITUDE: 49.95, LONGITUDE: -119.6 };
const points: Answer = { json: { features: [{ properties: fire }] } }, ring = [[-119.7, 49.9], [-119.5, 49.9], [-119.5, 50], [-119.7, 50], [-119.7, 49.9]];
const polys: Answer = { json: { features: [{ properties: { FIRE_NUMBER: 'K52767', TRACK_DATE: '2026-08-12Z' }, geometry: { type: 'Polygon', coordinates: [ring] } }] } };
const good = (u: string) => (/PNTS/.test(u) ? points : polys);

afterEach(restore);
describe('BC wildfires, when the map server refuses', () => {
  it('asks again within the same poll, and shows the fire', async () => {
    let left = 2; const n = net((u) => (/PNTS/.test(u) && left-- > 0 ? refused : good(u)), NOW), f = await feed(FILE, 'wildfires-bc'); expect(await f.poll()).toBeLessThan(12e3);
    expect(f.r.health).toMatchObject({ state: 'ok', failures: 0 }); expect(n.asked.length).toBe(4); const [e] = f.s.events.values(); expect(e.title).toBe('McDougall Creek wildfire: out of control'); expect(e.props.polygon).toHaveLength(5);
  });
  it('gives up after three, keeps what it had and passes on the reason', async () => {
    const n = net(good, NOW), f = await feed(FILE, 'wildfires-bc'); await f.poll(); n.asked.length = 0; n.say = () => refused; await f.poll();
    expect(n.asked.length).toBe(6); expect(f.s.events.size).toBe(1); expect(f.r.health).toMatchObject({ state: 'stale', failures: 1, error: 'HTTP 400 openmaps.gov.bc.ca: Feature type pub:NOT_A_LAYER unknown' });
  });
  it('does not press a server that says when to come back', async () => {
    const n = net(() => ({ status: 503, headers: { 'retry-after': '30' } }), NOW), f = await feed(FILE, 'wildfires-bc'); await f.poll(); expect(n.asked.length).toBe(2);
  });
  it('shows a new fire although no perimeters come, keeps the outlines it knows, and says that something failed', async () => {
    const n = net(good, NOW), f = await feed(FILE, 'wildfires-bc'); await f.poll();
    n.say = (u) => (/PNTS/.test(u) ? { json: { features: [{ properties: fire }, { properties: { ...fire, FIRE_NUMBER: 'K1', INCIDENT_NAME: 'K1' } }] } } : refused); await f.poll();
    const e = [...f.s.events.values()]; expect(e.map((x) => !!x.props.polygon)).toEqual([true, false]); expect(f.r.health).toMatchObject({ state: 'stale', failures: 1 });
    n.say = (u) => (/PNTS/.test(u) ? { json: { features: [] } } : refused); await f.poll(); expect(f.s.events.size).toBe(0);
  });
});

describe('what an error page says', () => {
  it('leaves out the markup', () => {
    expect(saidIn(REPORT)).toBe('Feature type pub:NOT_A_LAYER unknown');
    expect(saidIn('<!DOCTYPE HTML PUBLIC "-//IETF//DTD HTML 2.0//EN">\n<html><head>\n<title>503 Service Unavailable</title>\n<style>p{a:b}</style></head><body>\n<p>Try later.</p>')).toBe('503 Service Unavailable Try later.');
    expect(saidIn('{"error": "a < b"}')).toBe('{"error": "a < b"}'); expect(saidIn('')).toBe('');
  });
});
