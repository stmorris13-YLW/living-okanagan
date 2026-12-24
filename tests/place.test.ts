import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { again, ASK, cardFor, foldName, foot, MAP, placeCard, sites, type Around, type Poi } from '../web/src/ui/place.ts';

// as much of a page as the cards need: there is no browser here
class El {
  kids: (El | string)[] = []; attrs: Record<string, string> = {}; on: Record<string, () => void> = {}; className = ''; hidden = false; disabled = false; href = ''; src = ''; style = { cssText: '' };
  constructor(public tag: string) {}
  append(...l: (El | string)[]) { this.kids.push(...l); } setAttribute(k: string, v: string) { this.attrs[k] = v; } addEventListener(k: string, f: () => void) { this.on[k] = f; }
  get textContent(): string { return this.kids.map((q) => (typeof q === 'string' ? q : q.textContent)).join(''); }
  all(f: (e: El) => boolean): El[] { return this.kids.flatMap((q) => (typeof q === 'string' ? [] : [...(f(q) ? [q] : []), ...q.all(f)])); }
}
beforeAll(() => { vi.stubGlobal('Node', El); vi.stubGlobal('document', { createElement: (t: string) => new El(t), createElementNS: (_: string, t: string) => new El(t) }); });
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
});
