import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { CityEvent, Entity, SourceHealth, SourceRecord } from '../shared/model.ts';
import { ageOf, ageWords, setRecords, trustOf, type LiveState } from '../web/src/live/trust.ts';

const NOW = Date.UTC(2026, 11, 29, 2, 15), MIN = 60e3, H = 60 * MIN;
const rec = (id: string, o: Partial<SourceRecord>): SourceRecord => ({ id, name: `The ${id}`, provider: 'P', docs: 'https://example.org', license: 'Open', class: 'live', status: 'integrated', ...o }) as SourceRecord;
const baked = (id: string, o: Partial<SourceRecord>) => rec(id, { status: 'baked', class: 'static', basis: 'recorded', ...o });
const well = (id: string, o: Partial<SourceHealth> = {}): SourceHealth => ({ id, state: 'ok', failures: 0, entities: 5, events: 0, intervalMs: 15e3, lastSuccess: NOW - 10e3, newestObservation: NOW - 20e3, ...o });
const live = (h: SourceHealth[] = [], e: Partial<Entity>[] = [], v: Partial<CityEvent>[] = []): LiveState => ({ health: new Map(h.map((x) => [x.id, x])), entities: new Map(e.map((x, i) => [`e${i}`, { props: {}, ...x } as Entity])), events: new Map(v.map((x, i) => [`v${i}`, { props: {}, ...x } as CityEvent])), now: () => NOW });

describe('the age of a live source', () => {
  const bus = rec('bus', { shows: ['bus'], basis: 'observed', fresh: { late: 2, stopped: 10 }, asked: 10 }), state = (o: Partial<SourceHealth>, r = bus) => ageOf(r, live([well(r.id, o)])).state;
  it('is that of its newest reading, not of its last answer', () => { expect(state({})).toBe('current'); expect(state({ newestObservation: NOW - 2 * MIN })).toBe('current'); expect(state({ newestObservation: NOW - 3 * MIN })).toBe('late'); expect(state({ newestObservation: NOW - 11 * MIN })).toBe('stopped'); });
  it('is that of its last answer while it has nothing out: a night without buses is no fault', () => {
    expect(ageOf(bus, live([well('bus', { entities: 0, newestObservation: NOW - 3 * H })]))).toEqual({ state: 'current', asked: NOW - 10e3, quiet: true });
    expect(state({ entities: 0, newestObservation: NOW - 3 * H, lastSuccess: NOW - 5 * MIN, state: 'error' })).toBe('late'); expect(state({ entities: 0, newestObservation: NOW - 3 * H, lastSuccess: NOW - 11 * MIN, state: 'error' })).toBe('stopped');
  });
  it('but one that always has readings is not excused when it has none', () => expect(state({ entities: 0, newestObservation: NOW - 4 * H }, rec('stations', { fresh: { late: 90, stopped: 180 } }))).toBe('stopped'));
  it('is only asked after where it may have nothing to say, however old its newest notice', () => { const r = rec('alerts', { asked: 30 }); expect(state({ newestObservation: NOW - 240 * H }, r)).toBe('current'); expect(state({ state: 'stale', failures: 1, lastSuccess: NOW - 29 * MIN }, r)).toBe('current'); expect(state({ state: 'error', lastSuccess: NOW - 31 * MIN }, r)).toBe('stopped'); });
  it('is never current when the server has given the source up', () => expect(state({ state: 'error' })).toBe('late'));
  it('is as the server sees it where the record has no limits', () => { const r = rec('x', {}); expect([state({}, r), state({ state: 'stale' }, r), state({ state: 'error' }, r)]).toEqual(['current', 'late', 'stopped']); });
  it('is unknown before it was reached, and stopped when it cannot be', () => { expect(ageOf(bus, live())).toEqual({ state: 'unknown' }); expect(state({ state: 'starting', lastSuccess: undefined, newestObservation: undefined })).toBe('unknown'); expect(state({ state: 'error', lastSuccess: undefined, newestObservation: undefined })).toBe('stopped'); });
  it('of satellites is that of their orbits', () => {
    const r = rec('celestrak', { fresh: { late: 4320, stopped: 7200 } }), sat = (h: number) => ({ source: 'celestrak', kind: 'satellite' as const, t: NOW, props: { elementsAgeH: h } });
    expect(ageOf(r, live([well('celestrak')], [sat(50), sat(39)]))).toEqual({ state: 'current', read: NOW - 39 * H }); expect(ageOf(r, live([well('celestrak')], [sat(80)])).state).toBe('late'); expect(ageOf(r, live([well('celestrak')], [], [{ source: 'celestrak', t: NOW - 121 * H }])).state).toBe('stopped');
  });
});

describe('a layer', () => {
  const R = [baked('list', { shows: ['trees', 'x'], asOf: '2026-12-23' }), baked('laser', { shows: ['trees'], asOf: '2018' }), baked('canopy', { shows: ['trees'], basis: 'estimated', asOf: null }), baked('own', { shows: ['lifts'], basis: 'simulated', asOf: undefined }), baked('map', { shows: ['lifts'], asOf: null, credit: '© Mapmakers' }), rec('tried', { status: 'verified', shows: ['trees'] }),
    rec('st', { shows: ['stations', 'wind'], basis: { stations: 'observed', wind: 'estimated' }, fresh: { late: 90, stopped: 180 } }), rec('a', { shows: ['bus'], basis: 'observed', fresh: { late: 2, stopped: 10 } }), rec('b', { shows: ['bus'], basis: 'observed', fresh: { late: 2, stopped: 10 } }), rec('key', { status: 'needs-key', shows: ['bus'] })];
  it('of written sources tells the time they describe, and that a part is not known', () => { const t = trustOf('trees', live(), R); expect(t.sources.map((s) => s.id)).toEqual(['list', 'laser', 'canopy']); expect(t).toMatchObject({ basis: ['recorded', 'estimated'], asOf: '2018/2026-12-23', partly: true, ill: [] }); expect(t.state).toBeUndefined(); expect(ageWords(t, NOW)).toMatch(/^describes 2018 to .*2026; for a part, not known$/); });
  it('carries what a card has to name', () => expect(trustOf('lifts', live(), R)).toEqual({ id: 'lifts', basis: ['recorded', 'simulated'], ill: [], asOf: null, sources: [{ id: 'own', name: 'The own', provider: 'P', url: 'https://example.org', licence: 'Open', basis: 'simulated' }, { id: 'map', name: 'The map', provider: 'P', url: 'https://example.org', licence: 'Open', credit: '© Mapmakers', basis: 'recorded', asOf: null }] }));
  it('may know the same source in two ways', () => { const l = live([well('st')]); expect(trustOf('stations', l, R).basis).toEqual(['observed']); expect(trustOf('wind', l, R).basis).toEqual(['estimated']); });
  it('is as well as its worst source, and says which one that is', () => {
    const ok = trustOf('bus', live([well('a'), well('b', { newestObservation: NOW - 40e3 }), well('key', { state: 'dormant' })]), R); expect(ok).toMatchObject({ state: 'current', read: NOW - 20e3, ill: [] }); expect(ok.sources).toHaveLength(2); expect(ageWords(ok, NOW)).toBe('read 20s ago');
    const t = trustOf('bus', live([well('a'), well('b', { newestObservation: NOW - 3 * H })]), R); expect(t.state).toBe('stopped'); expect(t.read).toBe(NOW - 3 * H); expect(t.ill.map((s) => s.id)).toEqual(['b']); expect(ageWords(t, NOW)).toBe('The b: stopped, last read 3 h ago');
    expect(ageWords(trustOf('bus', live([well('a', { newestObservation: NOW - 5 * MIN }), well('b', { newestObservation: NOW - 3 * H })]), R), NOW)).toBe('The b: stopped, last read 3 h ago, and 1 more');
  });
  it('without a record takes the sources of what is in it now, or has none', () => {
    const l = live([well('feed')], [{ source: 'feed', kind: 'subway', basis: 'observed' }]); expect(trustOf('subway', l, [rec('feed', {})])).toMatchObject({ basis: ['observed'], state: 'current', sources: [{ id: 'feed' }] });
    const none = trustOf('subway', live(), [rec('feed', {})]); expect(none).toEqual({ id: 'subway', sources: [], basis: [], ill: [] }); expect(ageWords(none, NOW)).toBe('');
  });
  it('uses the records the page was given', () => { expect(trustOf('trees', live()).sources).toEqual([]); setRecords(R); expect(trustOf('trees', live()).sources).toHaveLength(3); setRecords([]); });
});
it('ages are told in words', () => {
  const w = (a: Parameters<typeof ageWords>[0]) => ageWords(a, NOW);
  expect([w({ state: 'current', asked: NOW - 3 * MIN, quiet: true }), w({ state: 'current', asked: NOW - 3 * MIN }), w({ state: 'late', read: NOW - 2 * H }), w({ state: 'stopped', asked: NOW - 2 * H }), w({ state: 'stopped' }), w({ state: 'unknown' }), w({ asOf: '2021' }), w({ asOf: null }), w({})])
    .toEqual(['nothing reported, asked 3 min ago', 'asked 3 min ago', 'late, read 2 h ago', 'stopped, last answer 2 h ago', 'no answer so far', 'not known yet', 'describes 2021', 'date not known', '']);
});
it('the page is given the records whole, and keeps them', () => { const f = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8'); expect(f('../web/src/main.ts')).toMatch(/fetch\('\/api\/sources'.*setRecords\(l\)/); expect(f('../server/src/main.ts')).toMatch(/registry\.map\(\(r\) => \{.*return \{ \.\.\.r, health/); });
