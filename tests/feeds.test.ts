import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { SourceHealth, SourceRecord } from '../shared/model.ts';
import { feedsNow, feedTitle, feedWords, isAmber } from '../web/src/live/feeds.ts';
import type { LiveState } from '../web/src/live/trust.ts';

const NOW = Date.UTC(2026, 11, 30, 4), H = 3600e3;
const rec = (id: string, shows: string[], o: Partial<SourceRecord> = {}): SourceRecord => ({ id, name: `The ${id}`, provider: 'P', docs: 'https://example.org', license: 'Open', class: 'live', status: 'integrated', shows, basis: 'observed', fresh: { late: 90, stopped: 180 }, ...o }) as SourceRecord;
const well = (id: string, o: Partial<SourceHealth> = {}): SourceHealth => ({ id, state: 'ok', failures: 0, entities: 5, events: 0, intervalMs: 15e3, lastSuccess: NOW - 10e3, newestObservation: NOW - 20e3, ...o });
const R = [rec('bus-a', ['bus']), rec('gauges', ['levels', 'lake']), rec('warn', ['alerts']), rec('bolts', ['alerts']), rec('air', ['aqhi']), rec('now', ['weather'])], ids = R.map((r) => r.id);
const L = (off: string[] = []) => [['bus', 'Buses'], ['levels', 'Lakes, rivers & creeks'], ['alerts', 'Weather alerts'], ['aqhi', 'AQHI']].map(([id, name]) => ({ id, name, on: !off.includes(id) }));
const dead = { newestObservation: NOW - 5 * H }, live = (bad: Record<string, Partial<SourceHealth>> = {}): LiveState => ({ health: new Map([...ids, 'asleep'].map((id) => [id, well(id, id === 'asleep' ? { state: 'dormant' } : bad[id])])), entities: new Map(), events: new Map(), now: () => NOW });
const f = (bad?: Parameters<typeof live>[0], off?: string[]) => feedsNow(live(bad), L(off), R);

describe('the line at the foot', () => {
  it('counts what runs, and is green while all is well', () => { expect(f()).toEqual({ all: 6, well: 6, bad: 0, stopped: [], ill: [] }); expect(feedWords(f())).toBe('6 sources live'); expect(isAmber(f())).toBe(false); expect(feedTitle(f(), NOW)).toBe('Data sources'); });
  it('names one feed that has stopped, though the server still gets an answer from it', () => { const x = f({ 'bus-a': dead }); expect(feedWords(x)).toBe('5 of 6 sources live · buses stopped'); expect(isAmber(x)).toBe(true); expect(feedTitle(x, NOW)).toBe('Data sources. The bus-a: stopped, last read 5 h ago.'); });
  it('stays green for a feed that only a layer that is off needs, and still counts it', () => { const x = f({ 'bus-a': { state: 'error', ...dead } }, ['bus']); expect(isAmber(x)).toBe(false); expect(feedWords(x)).toBe('5 of 6 sources live'); });
  it('does not turn for one that is only late', () => expect(isAmber(f({ 'bus-a': { newestObservation: NOW - 2 * H } }))).toBe(false));
  it('says "some" where another feed still fills the layer', () => expect(feedWords(f({ bolts: dead }))).toBe('5 of 6 sources live · some weather alerts stopped'));
  it('names a feed once, by its layer, and by what has no switch when that is off', () => { expect(f({ gauges: dead }).stopped).toEqual(['lakes, rivers & creeks']); expect(f({ gauges: dead }, ['levels']).stopped).toEqual(['level of the lake']); expect(f({ now: dead }).stopped).toEqual(['weather and light']); expect(f({ air: dead }).stopped).toEqual(['AQHI']); });
  it('is green while the server is only starting, and amber when a quarter gives no answer, whatever is on', () => { expect(isAmber(f(Object.fromEntries(ids.map((i) => [i, { state: 'starting', lastSuccess: undefined, newestObservation: undefined }]))))).toBe(false); expect(isAmber(f({ 'bus-a': { state: 'error' }, bolts: { state: 'stale' } }))).toBe(true); });
  it('is short when much has stopped', () => { const x = f(Object.fromEntries(ids.map((i) => [i, { state: 'error', ...dead }]))); expect(feedWords(x)).toBe('0 of 6 sources live · buses, lakes, rivers & creeks and 3 more stopped'); expect(isAmber(x)).toBe(true); });
  it('is asked for by the page (its source text is read, not its look)', () => expect(readFileSync(new URL('../web/src/ui/app.ts', import.meta.url), 'utf8')).toMatch(/isAmber\(f\).*feedWords\(f\)/));
});
