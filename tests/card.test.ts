import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { cityFiles, type City } from '../shared/city.ts';
import { asOfWords } from '../shared/known.ts';
import type { SourceHealth, SourceRecord } from '../shared/model.ts';
import { ofNotice, ofPlace, ofTelling, ofThing } from '../web/src/live/thing-trust.ts';
import type { LiveState } from '../web/src/live/trust.ts';
import { beside, knownBy, liveCard, plainThing, type Thing } from '../web/src/ui/card.ts';
import { landmarkCard, MAP, placeCard, type Poi } from '../web/src/ui/place.ts';

// as much of a page as the cards need: there is no browser here
class El {
  kids: (El | string)[] = []; attrs: Record<string, string> = {}; className = ''; hidden = false; open = false; href = ''; target = ''; rel = '';
  constructor(public tag: string) {}
  append(...l: (El | string)[]) { this.kids.push(...l); } setAttribute(k: string, v: string) { this.attrs[k] = v; } on: Record<string, (e: object) => void> = {}; addEventListener(k: string, f: (e: object) => void) { this.on[k] = f; }
  get textContent(): string { return this.kids.map((q) => (typeof q === 'string' ? q : q.textContent)).join(''); } get classList() { return { contains: (c: string) => this.className.split(' ').includes(c) }; }
}
beforeAll(() => { vi.stubGlobal('Node', El); vi.stubGlobal('document', { createElement: (t: string) => new El(t), createElementNS: (_: string, t: string) => new El(t) }); });
afterAll(() => vi.unstubAllGlobals());
const kinds = (l: unknown[]) => (l as El[]).map((q) => q.className || q.tag), text = (q: unknown) => (q as El).textContent;

const NOW = Date.UTC(2026, 11, 29, 20), MIN = 60e3, W = { now: NOW };
const rec = (id: string, o: Partial<SourceRecord> = {}) => ({ id, name: `The ${id}`, provider: `${id} office`, docs: `https://${id}.example/`, license: 'Open', status: 'integrated', ...o }) as SourceRecord;
const live = (...h: (Partial<SourceHealth> & { id: string })[]): LiveState => ({ now: () => NOW, entities: new Map(), events: new Map(), health: new Map(h.map((q) => [q.id, { state: 'ok', failures: 0, entities: 5, events: 0, intervalMs: 6e4, lastSuccess: NOW - MIN, ...q } as SourceHealth])) });
const R = [rec('bus', { fresh: { late: 2, stopped: 10 } }), rec('roads', { asked: 20 }), rec('sats', { fresh: { late: 4320, stopped: 7200 } })];

describe('how one live thing is known', () => {
  const bus = (min: number) => ({ source: 'bus', t: NOW - min * MIN, basis: 'observed' as const });
  it('is by its own basis and time, and late by its record', () => {
    expect(ofThing(bus(1), live({ id: 'bus' }), W, R)).toMatchObject({ basis: ['observed'], age: 'read 1 min ago', ill: false, who: 'bus office' });
    expect(ofThing(bus(5), live({ id: 'bus' }), W, R)).toMatchObject({ age: 'late, read 5 min ago', ill: true }); expect(ofThing(bus(30), live({ id: 'bus' }), W, R)).toMatchObject({ age: 'stopped, last read 30 min ago', ill: true });
  });
  it('says so when its source has failed, though the reading is still young', () => expect(ofThing(bus(1), live({ id: 'bus', state: 'error' }), W, R)).toMatchObject({ age: 'late, read 1 min ago, source not answering', ill: true }));
  it('keeps apart when a notice was reported and when its source was asked', () => {
    const e = { source: 'roads', t: NOW - 10 * 1440 * MIN, basis: 'observed' as const }; expect(ofThing(e, live({ id: 'roads' }), W, R)).toMatchObject({ age: 'reported 10 d ago, asked 1 min ago', ill: false });
    expect(ofThing(e, live({ id: 'roads', state: 'error', lastSuccess: NOW - 180 * MIN }), W, R)).toMatchObject({ age: 'reported 10 d ago, source stopped, last answer 3 h ago', ill: true });
  });
  it('ages by the orbit where a place was worked out from one, and tells no time of working out', () => {
    expect(ofThing({ source: 'sats', t: NOW, basis: 'estimated', orbitH: 39 }, live({ id: 'sats' }), W, R).age).toBe('read 2 d ago'); expect(ofThing({ source: 'roads', t: NOW, basis: 'scheduled' }, live({ id: 'roads' }), W, R).age).toBe('asked 1 min ago');
  });
  it('calls no feed late in a recording', () => expect(ofThing(bus(600), live({ id: 'bus', state: 'error' }), { now: NOW, replay: true }, R)).toMatchObject({ ill: false, age: expect.stringMatching(/^read \D*\d+:\d\d/) }));
  it('says of what is only known as it is now that it was read after the time shown', () => expect(ofThing(bus(-180), live({ id: 'bus' }), { now: NOW, replay: true }, R)).toMatchObject({ ill: false, age: expect.stringMatching(/^read .*, after the time shown$/) }));
  it('does not judge what comes out of a recording by its feed of today', () => expect(ofThing({ ...bus(180), basis: 'historical' }, live({ id: 'bus' }), W, R)).toMatchObject({ basis: ['historical'], ill: false, age: expect.stringMatching(/^read /) }));
  it('calls worked out what its record says is worked out, whatever the feed calls it', () => expect(ofThing({ source: 'moon', t: NOW, basis: 'scheduled' }, live(), W, [rec('moon', { basis: 'estimated' })]).basis).toEqual(['estimated']));
  it('invents nothing for a source without a record', () => { const k = ofThing({ source: 'x', t: NOW - MIN, basis: 'observed' }, live(), W, R); expect(k).toMatchObject({ basis: ['observed'], age: 'reported 1 min ago', who: 'x' }); expect(k.trust.sources[0].licence).toBe('not known'); });
  it('tells of a notice how sure it is, and names all it rests on', () => expect(ofNotice({ certainty: 'inferred', t: NOW - 5 * MIN, sources: ['bus', 'roads'] }, live({ id: 'bus' }), W, R)).toMatchObject({ basis: ['estimated'], age: 'noticed 5 min ago', who: 'bus office and 1 more' }));
});

/** a day of that December as the city writes it */
const D = (d: number) => asOfWords(`2026-12-${d}`);
const B = [
  rec('osm', { provider: 'OpenStreetMap contributors', status: 'baked', shows: ['names', 'landmarks', 'docks'], basis: 'recorded', asOf: null }), rec('om', { provider: 'Overture Maps Foundation', status: 'baked', shows: ['names'], basis: 'recorded', asOf: null }),
  rec('om-out', { provider: 'Overture Maps Foundation', status: 'baked', shows: ['docks', 'wineries'], basis: 'recorded', asOf: '2026-12-16' }), rec('parks', { provider: 'BC Parks, Province of British Columbia', status: 'baked', shows: ['landmarks'], basis: 'recorded', asOf: '2026-12-29' }),
  rec('landmark-pages', { provider: 'the owners', status: 'baked', shows: ['landmarks'], basis: 'recorded', asOf: null, license: 'Facts only' }), rec('own', { provider: 'Us', status: 'baked', shows: ['docks'], basis: 'simulated' }),
];
describe('how a place is known', () => {
  const of = (l: string[], from?: Poi['from']) => ofPlace(l, from, live(), NOW, B), ids = (l: string[], from?: Poi['from']) => of(l, from).trust.sources.map((s) => s.id);
  it('is by the sources its card names, and no others of its layer', () => {
    expect(of(['landmarks'], [['BC Parks', 'https://bcparks.ca/a']])).toMatchObject({ basis: ['recorded'], age: `describes ${D(29)}`, who: 'BC Parks, Province of British Columbia' }); expect(ids(['names'], MAP)).toEqual(['osm', 'om']);
    expect(of(['docks'], [['OpenStreetMap'], ['Overture Maps (2026-12)']])).toMatchObject({ basis: ['recorded'], age: `describes ${D(16)}; for a part, not known` });
  });
  it('names whoever the card names, where the record names another first', () => { const two = [rec('sites', { status: 'baked', asOf: null, provider: 'City of A; District of B', shows: ['landmarks'], basis: 'recorded' })]; expect(ofPlace(['landmarks'], [['District of B', 'https://b.example/park']], live(), NOW, two)).toMatchObject({ who: 'District of B', trust: { sources: [{ url: 'https://b.example/park', provider: 'District of B' }] } }); });
  it('knows a list by its address, and a page read for one place by the day its card tells', () => { const l = [rec('schools', { status: 'baked', asOf: '2026-12-29', shows: ['schools'], basis: 'recorded', docs: 'https://lists.example/ed' })], as = (n: string, u: string) => ofPlace(['schools'], [[n, u]], live(), NOW, l);
    expect(as('Schools of the Province (read 2026-12-29)', 'https://lists.example/ed')).toMatchObject({ who: 'schools office', age: `describes ${D(29)}` }); expect(as('City of A (read 2026-12-28)', 'https://a.example/')).toMatchObject({ who: 'City of A', basis: ['recorded'], age: `describes ${D(28)}`, trust: { sources: [{ licence: 'not known' }] } }); });
  it('names a page by its own name and address, with a date that is not known', () => { const k = of(['landmarks'], [['The City', 'https://city.example/a']]); expect(k).toMatchObject({ who: 'The City', age: 'date not known' }); expect(k.trust.sources[0]).toMatchObject({ url: 'https://city.example/a', licence: 'Facts only' }); });
  it('does not lend a landmark that names no page the sources of the others', () => { const k = of(['landmarks']); expect(k).toMatchObject({ basis: ['recorded'], age: '', who: '', trust: { sources: [] } }); expect(k.all).toBeUndefined(); expect(text(knownBy(k, NOW, {}))).toBe('Recorded source and date not known'); });
  it('finds what a place in two layers has from each', () => expect(ids(['landmarks', 'wineries'], [['BC Parks'], ['Overture Maps (2026-12)']])).toEqual(['parks', 'om-out']));
  it('does not say which where the card does not, and tells no date they do not share', () => { expect(of(['names'])).toMatchObject({ who: 'one or more of 2 sources' }); expect(of(['wineries'])).toMatchObject({ who: 'Overture Maps Foundation', age: `describes ${D(16)}` }); expect(of(['nothing'])).toMatchObject({ basis: [], age: '', who: '' }); });
});

describe('the line under the name', () => {
  it('has basis, age and source, and says what is not known', () => {
    expect(text(knownBy(ofThing({ source: 'bus', t: NOW - 3 * MIN, basis: 'observed' }, live({ id: 'bus' }), W, R), NOW))).toBe('Observed late, read 3 min ago bus office');
    expect(text(knownBy(ofPlace(['landmarks', 'names'], undefined, live(), NOW, B), NOW))).toBe('Recorded date not known one or more of 4 sources'); expect(text(knownBy(ofTelling('Somebody'), NOW, {}))).toBe('Basis and date not known Somebody'); expect(text(knownBy(ofTelling(), NOW))).toBe('Source, basis and date not known');
  });
  it('opens to every source with its licence, and stays open while its card does', () => {
    const k = ofPlace(['landmarks', 'names'], undefined, live(), NOW, B), one = {}, d = () => knownBy(k, NOW, one) as unknown as El; expect(d().tag).toBe('details'); expect(d().textContent).toContain('Which of them this one comes from is not noted.'); expect(d().textContent).toContain('Licence: Facts only');
    expect(d().open).toBe(false); d().on.toggle({ target: { open: true } }); expect(d().open).toBe(true); expect((knownBy(k, NOW, {}) as unknown as El).open).toBe(false); d().on.toggle({ target: { open: false } }); expect(d().open).toBe(false);
  });
  it('does not have the card made again when only its age has changed', () => { const l = (min: number) => liveCard({ kick: ['Bus'], name: '8' }, knownBy(ofThing({ source: 'bus', t: NOW - min * MIN, basis: 'observed' }, live({ id: 'bus' }), W, R), NOW)); expect(beside(l(1))).toBe(beside(l(9))); });
});

describe('a stop of a tour', () => {
  it('names the pages its facts are from and the day they were read, where it has them', () => {
    const k = ofTelling('Us', { from: [['A Guide', 'https://guide.example/a'], ['A Park', 'https://park.example/']], read: '2026-12-30' }, live()); expect(k).toMatchObject({ basis: ['recorded'], age: expect.stringMatching(/^read .*2026/) }); expect(k.trust.sources.map((s) => [s.name, s.url])).toEqual([['A Guide', 'https://guide.example/a'], ['A Park', 'https://park.example/']]);
    const e = knownBy(k, NOW, {}); expect(text(e)).toContain('A Guide'); expect(text(e)).not.toContain('not known'); expect(ofTelling('Us', { from: [], read: '2026-12-30' }, live())).toEqual(ofTelling('Us'));
  });
});
describe('the one structure', () => {
  const by = () => knownBy(ofTelling('X'), NOW, {}), full: Thing = { kick: ['Bus'], name: '8', top: ['picture'], say: ['It says.'], rows: ['fact'], parts: ['trace'], acts: ['Follow'], note: 'Small.' };
  it('has one order for a live thing and for a place', () => {
    const l = kinds(liveCard({ ...full, top: [] }, by(), () => {})), p = kinds(placeCard({ n: 'A', k: 'Park', x: 0, z: 0, w: 1, card: () => ({ text: 'It says.', rows: [['a', 1]] }) }, { go() {}, done() {}, fold() {}, known: by() })); expect(l).toEqual(['kick', 'h2', 'how known', 'say', 'acts', 'rest', 'fold']); expect(p).toEqual(l);
  });
  it('keeps the room for what is near inside the facts, and the note in the small print', () => { const r = (liveCard(full, by()) as unknown as El[]).find((q) => q.className === 'rest')!; expect(r.kids.map((q) => (typeof q === 'string' ? q : q.className || q.tag))).toEqual(['dl', 'trace', 'async', 'foot']); expect((r.kids.at(-1) as El).textContent).toBe('Small.'); });
  it('leaves the card of a city without it as it was', () => expect(plainThing(full, 'by' as unknown as Node).map((q) => (typeof q === 'string' ? q : (q as unknown as El).className || (q as unknown as El).tag))).toEqual(['kick', 'h2', 'picture', 'It says.', 'dl', 'trace', 'acts', 'by', 'note']));
});

describe('Kelowna, with its own records', () => {
  const dir = new URL('../cities/kelowna/registry/', import.meta.url), recs = readdirSync(dir).filter((f) => !f.startsWith('_') && f.endsWith('.json')).flatMap((f) => { const d = JSON.parse(readFileSync(new URL(f, dir), 'utf8')); return (Array.isArray(d) ? d : d.sources ?? []) as SourceRecord[]; }), all = (cityFiles('kelowna') as City).landmarks ?? [];
  it('is the only city that shows it so far', () => { const root = new URL('../cities/', import.meta.url); expect(readdirSync(root).filter((c) => existsSync(new URL(c + '/city.json', root)) && (cityFiles(c) as City).cards)).toEqual(['kelowna']); });
  it('tells of every landmark how it is known, and names its own page where it has one', () => {
    expect(all.length).toBeGreaterThan(200); for (const m of all) { const k = ofPlace(['landmarks'], landmarkCard(m).from, live(), NOW, recs); expect([m.name, k.basis]).toEqual([m.name, ['recorded']]); if (m.link) { const first = (w: string) => w.split(/[ ,(]/)[0]; expect([m.name, k.trust.sources.length, k.all, first(k.who)]).toEqual([m.name, 1, undefined, first(landmarkCard(m).from![0][0])]); } else expect([m.name, k.who, k.trust.sources.length]).toEqual([m.name, '', 0]); }
  });
  it('has a record for each layer a place can be in', () => { for (const l of ['landmarks', 'names', 'streets', 'buildings', 'runs', 'lifts', 'golf', 'trails', 'docks', 'courts', 'wineries', 'breweries', 'cideries', 'distilleries', 'markets', 'arenas', 'skateparks', 'camps', 'discgolf', 'dogparks', 'libraries', 'halls', 'schools']) expect([l, ofPlace([l], undefined, live(), NOW, recs).basis.length > 0]).toEqual([l, true]); });
});
