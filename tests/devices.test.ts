import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { deviceEntity, pick } from '../server/src/adapters/env/devices.ts';
import { sensors } from '../server/src/core/sensors.ts';
import { check, type Device } from '../shared/city.ts';
import type { Entity } from '../shared/model.ts';

const NOW = Date.parse('2026-12-23T21:00:00Z');
const roof: Device = { id: 'roof', name: 'Library roof', lat: 47.6, lon: -122.33, url: 'https://example.org/a.json', time: 'last.at', by: 'The library', windHeightM: 14, readings: [{ name: 'Air', path: 'last.t', unit: '°F', as: 'air' }, { name: 'Wind', path: 'last.w', unit: 'km/h', as: 'wind' }, { name: 'From', path: 'last.d', unit: '°', as: 'windFrom' }] };
describe('a city’s own devices', () => {
  it('are read from where city.json says each number is', () => {
    const e = deviceEntity(roof, { last: { at: '2026-12-23T20:57:00Z', t: '50', w: 18, d: 270 } }, NOW)!;
    expect(e).toMatchObject({ id: 'devices:roof', kind: 'sensor', source: 'devices', label: 'Library roof', basis: 'observed', t: NOW - 180e3, props: { 'Run by': 'The library' } }); expect(e.props.readings).toEqual([{ name: 'Air', value: 50, unit: '°F' }, { name: 'Wind', value: 18, unit: 'km/h' }, { name: 'From', value: 270, unit: '°' }]);
    const m = e.props.met as any; expect(m.c).toBeCloseTo(10); expect(m.mps).toBeCloseTo(5); expect(m).toMatchObject({ deg: 270, h: 14 });
  });
  it('scale and shift a raw number, and say when the time is only that of the asking', () => {
    const e = deviceEntity({ ...roof, time: undefined, readings: [{ name: 'Level', path: 'feeds.0.field1', unit: 'm', times: -0.01, plus: 3 }] }, { feeds: [{ field1: '125' }] }, NOW)!; expect(e.props.readings).toEqual([{ name: 'Level', value: 1.75, unit: 'm' }]); expect(e.t).toBe(NOW); expect(String(e.props.status)).toContain('gives no time');
  });
  it('are left off the map when the answer is old, has no time it should have, or none of the numbers', () => {
    const at = (o: object) => deviceEntity(roof, { last: { at: '2026-12-23T20:57:00Z', t: 1, ...o } }, NOW); expect(at({})).toBeDefined(); expect(at({ at: '2026-12-23T18:00:00Z' })).toBeUndefined(); expect(at({ at: 'soon' })).toBeUndefined(); expect(at({ t: 'unavailable' })).toBeUndefined(); expect(deviceEntity(roof, null, NOW)).toBeUndefined();
  });
  it('reach only what the answer itself holds', () => { expect(pick({ a: [{ b: 2 }] }, 'a.0.b')).toBe(2); expect(pick({ a: 1 }, 'constructor.name')).toBeUndefined(); expect(pick('text', 'length')).toBeUndefined(); });
  it('are checked before a city starts', () => {
    const base = JSON.parse(readFileSync(new URL('../cities/seattle/city.json', import.meta.url), 'utf8')), why = (o: object) => { try { check({ ...base, devices: [{ ...roof, ...o }] }, 'seattle'); return ''; } catch (e) { return (e as Error).message; } };
    expect(why({})).toBe(''); expect(why({ url: 'http://example.org/a.json' })).toContain('https'); expect(why({ lat: 10 })).toContain('bounds'); expect(why({ key: 'sk-secret-value' })).toContain('.env'); expect(why({ id: 'Roof 1' })).toContain('"id"'); expect(why({ readings: [] })).not.toBe(''); expect(why({ readings: [{ name: 'Wind', path: 'w', as: 'wind', unit: 'knots' }] })).not.toBe('');
  });
});
describe('the example in docs/IOT.md', () => {
  it('is a device a city would start with, and a source record with every field', () => {
    const blocks = [...readFileSync(new URL('../docs/IOT.md', import.meta.url), 'utf8').matchAll(/```json\n([\s\S]*?)```/g)].map((m) => m[1]), { devices } = JSON.parse(`{${blocks[0]}}`), base = JSON.parse(readFileSync(new URL('../cities/seattle/city.json', import.meta.url), 'utf8'));
    expect(() => check({ ...base, devices: devices.map((d: Device) => ({ ...d, lat: 47.6, lon: -122.33 })) }, 'seattle')).not.toThrow(); expect(deviceEntity(devices[0], { observed: '2026-12-23T20:59:00Z', outside: { temp: 3, wind: 18, dir: 90 } }, NOW)?.props.met).toEqual({ c: 3, mps: 5, deg: 90, h: 14 });
    const rec = JSON.parse(blocks[1]), like = JSON.parse(readFileSync(new URL('../registry/engine.json', import.meta.url), 'utf8')), one = (Array.isArray(like) ? like : like.sources).find((r: { status: string }) => r.status === 'integrated'); for (const k of Object.keys(one)) if (!['limitations', 'adapter', 'activation', 'notes', 'credential', 'attribution', /* optional, see docs/ADAPTERS.md */ 'shows', 'basis', 'asOf', 'fresh', 'asked', 'credit'].includes(k)) expect(rec).toHaveProperty(k);
  });
});
describe('/api/sensors', () => {
  const e = (id: string, source: string, props: object): Entity => ({ id: `${source}:${id}`, kind: 'sensor', source, label: id, lat: 1, lon: 2, t: NOW, basis: 'observed', props: props as Entity['props'] }), r = [{ name: 'Air', value: 1, unit: '°C' }];
  const all = [e('one', 'a', { readings: r, 'Run by': 'Someone', met: { c: 1 }, trace: { name: 'Air', unit: '°C', t0: NOW, v: [1, null] } }), e('two', 'b', { readings: r }), e('bus', 'b', { route: 1 })], reg = [{ id: 'a', name: 'A', provider: 'P', license: 'Open', docs: 'https://example.org', limitations: 'none' }, { id: 'c', name: 'C' }] as any, ask = (q: object) => sensors(all, reg, q, { city: 'Town', now: NOW }) as any;
  it('lists what has readings, with whose it is and on what terms', () => { const d = ask({}); expect(d.sensors.map((s: any) => s.id)).toEqual(['a:one', 'b:two']); expect(d.sources).toEqual({ a: { name: 'A', provider: 'P', licence: 'Open', docs: 'https://example.org', limits: 'none' } }); expect(d.sensors[0]).toMatchObject({ runBy: 'Someone', time: '2026-12-23T21:00:00.000Z' }); expect(d.sensors[0].day).toBeUndefined(); });
  it('gives one instrument with its last day, or one source', () => { expect(ask({ id: 'a:one' }).sensors[0].day).toMatchObject({ everyMinutes: 60, values: [1, null] }); expect(ask({ source: 'b' }).sensors).toHaveLength(1); expect(ask({ id: 'x' }).sensors).toEqual([]); });
});
