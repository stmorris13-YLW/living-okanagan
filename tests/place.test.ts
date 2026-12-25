import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { check, cityFiles, type City } from '../shared/city.ts';
import { Labels, type Place } from '../web/src/ui/labels.ts';
import { again, ASK, cardFor, foldName, foot, HOOD, landmarkCard, MAP, once, placeCard, settled, sites, type Around, type Poi } from '../web/src/ui/place.ts';

// as much of a page as the cards need: there is no browser here
class El {
  kids: (El | string)[] = []; attrs: Record<string, string> = {}; on: Record<string, () => void> = {}; className = ''; hidden = false; disabled = false; href = ''; src = ''; style = { cssText: '' };
  constructor(public tag: string) {}
  append(...l: (El | string)[]) { this.kids.push(...l); } setAttribute(k: string, v: string) { this.attrs[k] = v; } addEventListener(k: string, f: () => void) { this.on[k] = f; }
  get textContent(): string { return this.kids.map((q) => (typeof q === 'string' ? q : q.textContent)).join(''); }
  all(f: (e: El) => boolean): El[] { return this.kids.flatMap((q) => (typeof q === 'string' ? [] : [...(f(q) ? [q] : []), ...q.all(f)])); }
}
beforeAll(() => { vi.stubGlobal('Node', El); vi.stubGlobal('document', { createElement: (t: string) => new El(t), createElementNS: (_: string, t: string) => new El(t), body: { classList: { contains: (c: string) => c === 'bare' && bare } } }); });
let bare = false;
afterAll(() => vi.unstubAllGlobals());
const page = (p: Poi, o: Partial<Around> = {}) => { const e = new El('aside'); e.append(...(placeCard(p, { go() {}, done() {}, fold() {}, ...o }) as unknown as El[])); return e; };
const kinds = (e: El) => e.kids.map((q) => (q as El).className || (q as El).tag), of = (e: El, c: string) => e.all((q) => q.className === c)[0];
const poi = (card?: Poi['card'], more: Partial<Poi> = {}): Poi => ({ n: 'A place', k: 'Park', x: 0, z: 0, w: 1, card, ...more });

describe('the card of a place', () => {
  it('has one order, whatever the place is', () => {
    const e = page(poi(() => ({ shape: 'representative', text: 'One.\n\nTwo.', open: 'Daily.', acts: [['Fly', () => {}, true]], site: 'https://a.example/', rows: [['Holes', 18], ['Par', null]], drawn: 'Simulated.', from: [['The City', 'https://b.example/'], ['A book']] })));
    expect(kinds(e)).toEqual(['kick', 'h2', 'say', 'open', 'acts', 'rest', 'fold']); expect(of(e, 'kick').textContent).toBe('Park · representative shape'); expect(of(e, 'say').kids).toHaveLength(2);
    expect(of(e, 'acts').kids.map((q) => (q as El).textContent)).toEqual(['Fly', 'Go there', 'Website']); expect(kinds(of(e, 'rest'))).toEqual(['dl', 'async', 'foot']);
    expect(of(e, 'rest').all((q) => q.tag === 'dt').map((q) => q.textContent)).toEqual(['Holes']); expect(of(e, 'foot').kids.map((q) => (q as El).textContent)).toEqual(['Simulated.', 'From The City, A book']);
  });
  it('says only what is known, and who has the name of a place with nothing more', () => {
    const e = page(poi(undefined, { from: MAP })); expect(kinds(e)).toEqual(['kick', 'h2', 'acts', 'rest', 'fold']); expect(of(e, 'foot').textContent).toBe('Name and kind from OpenStreetMap or Overture Maps');
    expect(of(page(poi()), 'foot')).toBeUndefined(); expect(foot(null, [], [null])).toBeNull();
  });
  it('says so when the hours are not known, and nothing when they do not matter', () => {
    expect(of(page(poi(() => ({ open: null }))), 'open').textContent).toBe(ASK); expect(of(page(poi(() => ({}))), 'open')).toBeUndefined();
  });
  it('asks again after a button is pressed, and never makes a link of what is not one', () => {
    let n = ''; const e = page(poi(() => ({ acts: [['Fly', () => { n += 'f'; }]], site: 'javascript:alert(1)', from: [['X', 'data:x']] })), { go: () => { n += 'g'; }, done: () => { n += 'd'; } });
    const [fly, go] = of(e, 'acts').kids as El[]; fly.on.click(); go.on.click(); expect(n).toBe('fdg'); expect(e.all((q) => q.tag === 'a')).toHaveLength(0);
  });
  it('tells a stop of a tour whole, with its credit, and offers nothing to fold or press', () => {
    const e = page(poi(undefined, { k: 'A tour · stop 1 of 2' }), { tell: { text: 'Long.', next: 'The bridge', img: ['/a.jpg', 'A bridge', 'Somebody'], more: 'https://c.example/', credit: 'The Park Service', said: true } });
    expect(kinds(e)).toEqual(['kick', 'h2', 'stopimg', 'say', 'rest']); expect(of(e, 'foot').kids.map((q) => (q as El).textContent)).toEqual(['On to the next stop: The bridge', 'More about this place', 'Text, picture and narration: The Park Service (picture: Somebody)']);
  });
  it('puts what is known of the building under the facts of the place, in one list', () => {
    const r = new El('div'); r.append('12 m'); const e = page(poi(() => ({ rows: [['Built', 1978]] })), { rows: [r as unknown as Node], foot: [['Footprint: the map']] }); expect(of(e, 'rest').kids).toHaveLength(3); expect((of(e, 'rest').kids[0] as El).kids).toHaveLength(2); expect(of(e, 'foot').textContent).toBe('Footprint: the map');
  });
  it('names what a short card opens, if there is anything', () => { expect([foldName(true, true, true), foldName(false, true, true), foldName(false, true, false, false), foldName(false, false, true), foldName(false, false, false)]).toEqual(['Facts and sources', 'Nearby and sources', 'Nearby', 'Read more', null]); });
  it('keeps the keyboard on the same control of a redrawn card', () => {
    expect(again(['', 'Stop flying', 'Go there'], 1, 'Fly the course')).toBe(1); expect(again(['', 'Go there'], 2, 'Go there')).toBe(1); expect(again(['', 'Go there'], 1, 'Go there')).toBe(1); expect(again([''], 4, 'Gone')).toBe(0);
  });
  it('lists each site a card was read on once', () => { expect(sites(['https://www.a.example/1', 'https://a.example/2', 'nonsense', 'https://b.example/'])).toEqual([['a.example', 'https://a.example/2'], ['b.example', 'https://b.example/']]); });
});

describe('one place, one card', () => {
  const l = [poi(undefined, { n: 'Hall' }), poi(() => ({}), { n: 'Hall', x: 90 }), poi(() => ({}), { n: 'Hall', x: 30 }), poi(() => ({}), { n: '' })];
  it('finds the card of a building by its name, the nearest one', () => { expect(cardFor(l, 'Hall', 0, 0)).toBe(l[2]); expect(cardFor(l, 'Hall', 5000, 0)).toBeNull(); expect(cardFor(l, '', 0, 0)).toBeNull(); expect(cardFor(l, 'Other', 0, 0)).toBeNull(); });
  it('gives a landmark its text, its source and, as its text or the city says so, a shape that is not a survey', () => {
    const m = { name: 'Sails', kind: 'Public art', at: [0, 0] as [number, number], link: ['City', 'https://a.example/'] as [string, string] };
    expect(landmarkCard({ ...m, about: 'White sails. The shape here is our own reading of published sizes.' })).toMatchObject({ shape: 'representative', text: 'White sails. The shape here is our own reading of published sizes.', from: [['City', 'https://a.example/']] });
    expect(landmarkCard({ ...m, about: 'A lookout. The shape here is representative, our own reading.' }).shape).toBe('representative'); expect(landmarkCard({ ...m, about: 'The boats are representative.' })).toMatchObject({ shape: 'partly', text: 'The boats are representative.' }); expect(landmarkCard({ ...m, drawn: 'The windows are representative.' }).shape).toBe('partly'); expect(landmarkCard({ ...m, about: 'A tower.' }).shape).toBeUndefined();
    expect(landmarkCard({ ...m, shape: 'representative', drawn: 'Guessed.' })).toMatchObject({ shape: 'representative', drawn: 'Guessed.' }); expect(landmarkCard({ ...m, lies: true }).lies).toBe(true); expect(landmarkCard(m, 'Open now').open).toBe('Open now'); expect(landmarkCard(m, null).open).toBeUndefined();
  });
  it('says in its first line, in every city, what its text calls representative, so that a short card says it too', () => {
    const root = new URL('../cities/', import.meta.url), all = readdirSync(root).filter((c) => existsSync(new URL(c + '/city.json', root))).flatMap((c) => (cityFiles(c) as City).landmarks ?? []); expect(all.length).toBeGreaterThan(0);
    for (const m of all) { const e = page({ n: m.name, k: m.kind, x: 0, z: 0, w: 1, card: () => landmarkCard(m) }), first = of(e, 'kick').textContent, said = `${m.about ?? ''} ${m.drawn ?? ''}`;
      expect([m.name, /representative/.test(first)]).toEqual([m.name, !!m.shape || /\brepresentative\b|shape here is our own/i.test(said)]); expect(e.textContent).toContain(m.about ?? ''); expect(e.textContent).toContain(m.drawn ?? ''); }
  });
  it('has settings that are checked', () => {
    const base = JSON.parse(readFileSync(new URL('../cities/toronto/city.json', import.meta.url), 'utf8')), ok = (more: object) => check({ ...base, landmarks: [{ name: 'A', kind: 'Statue', at: [1, 2], ...more }] }, 'toronto');
    expect(ok({ shape: 'representative', drawn: 'Guessed.' }).landmarks).toHaveLength(1); expect(() => ok({ shape: 'surveyed' })).toThrow(/landmarks/); expect(() => ok({ drawn: 3 })).toThrow(/landmarks/);
  });
  it('is found by a press on its name, or near it, while the name is shown', () => {
    const l = new Labels({} as never), name = (n: string, q: [number, number] | undefined, on = true) => { const p = { n, x: 0, z: 0 } as Place; (l as any).cur.set(n, { p, q, classList: { contains: () => on } }); (l as any).widths.set(n, 60); return p; }, any = () => true;
    const park = name('Park', [100, 100]), hall = name('Hall', [100, 130]); name('Gone', [300, 100], false); name('Behind', undefined);
    expect(l.at(125, 104, 5, any)).toBe(park); expect(l.at(134, 100, 5, any)).toBe(park); expect(l.at(140, 100, 5, any)).toBeNull(); expect(l.at(140, 100, 15, any)).toBe(park); expect(l.at(100, 117, 15, any)).toBe(hall); expect(l.at(100, 100, 15, (p) => p !== park)).toBeNull();
    expect(l.at(300, 100, 15, any)).toBeNull(); bare = true; expect(l.at(100, 100, 5, any)).toBeNull(); bare = false; l.on = false; expect(l.at(100, 100, 5, any)).toBeNull();
  });
  it('lists a neighbourhood once, and says when it is a town', () => {
    const hoods = [{ n: 'Rutland', x: 0, y: 0 }, { n: 'Peachland', x: 9000, y: 0 }, { n: 'Mission', x: 0, y: 9000 }], p = (n: string, k: string, x: number, y: number) => ({ n, k, x, y }), a = [p('Rutland', 'suburb', 40, 0), p('Peachland', 'town', 9001, 0), p('Mission', 'hamlet', 0, 40000), p('Glenrosa', 'neighbourhood', 5, 5)];
    const { rest, kinds: k } = once(a, hoods); expect(rest).toEqual([a[2], a[3]]); expect([...k]).toEqual([['Peachland', 'Town']]); expect([settled('neighbourhood'), settled('city')]).toEqual([HOOD, 'City']);
  });
});
