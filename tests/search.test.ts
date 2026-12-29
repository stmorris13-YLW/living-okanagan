import { describe, expect, it } from 'vitest';
import { toX, toZ } from '../shared/geo.ts';
import { apart, byId, fold, idOf, lasts, mayTell, Search, shown, slips, type Sort, type Thing } from '../web/src/ui/search.ts';

const T = (n: string, k = 'Park', more: Partial<Thing> = {}): Thing => ({ n, k, sort: 'place', x: 0, z: 0, w: 1, open() {}, ...more });
const st = (n: string, x = 0) => T(n, 'Street', { sort: 'street', x, w: 0.8 });
const over = (l: Thing[], area?: (x: number, z: number) => string | null, hoods: string[] = []) => { const s = new Search(area); s.learn(l, hoods); return (q: string, live: Thing[] = [], at = { x: 0, z: 0 }) => s.find(q, live, at); };
const names = (f: { hits: { t: Thing }[] }) => f.hits.map((h) => h.t.n);

describe('reading a name', () => {
  it('drops case, accents, apostrophes and points, and reads & as a word', () => {
    expect(fold('Château-d’Eau')).toBe('chateau deau'); expect(fold("O'Reilly Road")).toBe('oreilly road'); expect(fold('Golf & Country Club')).toBe('golf and country club');
    expect(fold('A.B. Smith Tower')).toBe('ab smith tower'); expect(fold('St. John')).toBe('st john'); expect(fold(' JFK/UMass ')).toBe('jfk umass'); expect(fold('…')).toBe('');
  });
  it('counts slips, an exchange of two letters as one', () => { expect(slips('fenwya', 'fenway', 2)).toBe(1); expect(slips('lke', 'lake', 1)).toBe(1); expect(slips('harbour', 'harbour', 1)).toBe(0); expect(slips('abcd', 'wxyz', 2)).toBe(3); expect(slips('a', 'abcd', 2)).toBe(3); });
});

describe('finding', () => {
  it('puts the whole name before its beginning, that before a later word, and that before the inside of one', () => {
    expect(names(over([T('Gladstone'), T('Red Stone'), T('Stone Park'), T('Stone')])('stone'))).toEqual(['Stone', 'Stone Park', 'Red Stone', 'Gladstone']);
    expect(names(over([st('Hill Road'), T('Hill Road Bakery', 'Shop', { w: 1.4 })])('hill road'))[0]).toBe('Hill Road');
    expect(names(over([T('Long Beach Park', 'Beach', { w: 1.8 }), T('Long Beach', 'Bay')])('long beach'))).toEqual(['Long Beach', 'Long Beach Park']);
  });
  it('takes the nearest first where names fit alike', () => { const f = over([st('Main Street', 900), st('Main Street', 100), st('Main Street', 500)]); expect(f('main street').hits.map((h) => h.t.x)).toEqual([100, 500, 900]); expect(f('main street', [], { x: 1000, z: 0 }).hits[0].t.x).toBe(900); });
  it('knows a short word from a long one, in the name or in what is typed', () => {
    const f = over([st('Tremont Street'), st('Hwy 9'), st('Highway 7'), T('Mount Blue'), T('Saint Ann Church'), T('St. Bede Church')]);
    expect([f('tremont st'), f('highway 9'), f('hwy 7'), f('mt blue'), f('st ann'), f('saint bede')].map((q) => names(q)[0])).toEqual(['Tremont Street', 'Hwy 9', 'Highway 7', 'Mount Blue', 'Saint Ann Church', 'St. Bede Church']);
    expect(names(over([T('Weston Station'), T('North Station')])('north station'))).toEqual(['North Station']);   // "n station" is a spelling of our own, and it is inside "Weston Station"
  });
  it('finds a name written in one word or in two, and words in any order', () => { const f = over([T('Red Rock'), T('Bluewater'), T('Museum of Old Ships')]); expect(names(f('redrock'))).toEqual(['Red Rock']); expect(names(f('blue water'))).toEqual(['Bluewater']); expect(names(f('ships museum'))).toEqual(['Museum of Old Ships']); });
  it('puts what is itself the thing asked for before what is only called after it', () => { expect(names(over([T('Long Beach washrooms', 'Washrooms'), T('North Long Beach', 'Beach and park')])('long beach'))).toEqual(['North Long Beach', 'Long Beach washrooms']); });
  it('finds by kind when the name does not say it, after the names that do, whether one or many are asked for', () => {
    const f = over([T('Hill & Sons', 'Winery'), T('Old Winery Lane', 'Street'), T('Elm', 'Chair lift, 4 seats')]); expect(names(f('winery'))).toEqual(['Old Winery Lane', 'Hill & Sons']); expect(names(f('wineries'))).toEqual(['Hill & Sons']); expect(names(f('chairlift'))).toEqual(['Elm']); expect(names(f('hill winery'))).toEqual(['Hill & Sons']);
  });
  it('takes the name of the area after that of the place, and looks areas up only then', () => {
    let asked = 0; const f = over([st('Main Street', 0), st('Main Street', 5000)], (x) => { asked++; return x > 1000 ? 'East End' : 'Downtown'; }, ['East End', 'Downtown']);
    f('main street'); f('nothing like it'); expect(asked).toBe(0); expect(f('main street east end').hits.map((h) => h.t.x)).toEqual([5000]);
  });
  it('offers the nearest names to a misspelt one, and says so', () => {
    const f = over([T('Fenway Park'), T('Harbour View'), T('Silver Lake')]); expect(f('fenwya')).toMatchObject({ as: 'fenway' }); expect(names(f('harbuor veiw'))).toEqual(['Harbour View']); expect(names(f('silver lke'))).toEqual(['Silver Lake']); expect(f('fenway').as).toBeUndefined();
    expect(names(f('silver big lake'))).toEqual(['Silver Lake']);   // one word too many
  });
  it('finds nothing in nonsense', () => { const f = over([T('Fenway Park'), st('Main Street'), T('Zoo')]); for (const q of ['', '  ', '?!', 'qwertyuiop', 'zzzz', 'xk', 'blorf quizzle snarp', '12345']) expect([q, names(f(q))]).toEqual([q, []]); });
  it('gives the street of an address, and says the number is not known', () => { const f = over([st('Water Street'), T('Water Street Bakery', 'Shop')])('1435 water st'); expect(names(f)).toEqual(['Water Street']); expect(f.number).toBe(true); });
  it('finds what the feeds have now among the rest', () => { const f = over([T('Route Cafe')]), bus = T('39 to Forest Hills', 'Bus', { sort: 'live', key: 'x:1', moving: true, also: [['route 39', 0.9]] }); expect(names(f('route 39', [bus]))).toEqual(['39 to Forest Hills']); expect(names(f('bus', [bus]))).toEqual(['39 to Forest Hills']); expect(names(f('route 39'))).toEqual([]); });
});

describe('a First Nations reserve', () => {
  const at: Record<number, string> = { 1: 'Mission 5', 2: 'East End', 3: 'near Mission 5' }, res = T('Mission 5', 'Neighbourhood', { sort: 'area', w: 1.8 }), l = [res, T('East End', 'Neighbourhood', { sort: 'area', w: 1.8 }), T('Oak Park', 'Park', { x: 1 }), st('Elm Drive', 1), st('Ash Drive', 3), T('Elm Park', 'Park', { x: 2 })], f = over(l, (x) => at[x] ?? null, ['Mission 5', 'East End']);
  it('is found by its name as it is written', () => { for (const q of ['mission', 'Mission 5', 'issio', '5 mission']) expect([q, names(f(q))]).toEqual([q, ['Mission 5']]); });
  it('leads to nothing that lies in it', () => { for (const q of ['park mission 5', 'park mission', 'drive mission 5', 'elm drive mission 5', 'ash drive mission']) expect([q, names(f(q)).includes('Oak Park') || names(f(q)).includes('Mission 5')]).toEqual([q, false]); expect(names(f('drive mission 5'))).toEqual([]); expect(names(f('elm park east end'))).toEqual(['Elm Park']); });
  it('is not taken for one in a name that only begins like it', () => { const s = new Search(); s.learn([], ['Mission 5']); const ride = T('Mission 50 km ride', 'Race', { sort: 'event' }), court = T('Tennis court, Mission 5', 'Tennis court', { sort: 'event' }); expect(names(s.find('race', [ride, court]))).toEqual(['Mission 50 km ride']); expect(names(s.find('tennis cuort', [court]))).toEqual([]); });
  it('is not found by its kind, by a slip, in one word or with a word too many', () => { expect(names(f('neighbourhood'))).toEqual(['East End']); for (const q of ['misison', 'mission5', 'mission 5 xyzzy']) expect([q, names(f(q))]).toEqual([q, []]); });
});

describe('the list', () => {
  const hits = (l: Thing[]) => l.map((t) => ({ t, score: 1, off: 0 })), where = (t: Thing) => (t.x ? 'East' : 'West');
  it('says what each is, and where it is when others have its name', () => {
    expect(shown(hits([T('Elm Park'), T('Elm Park', 'Park', { x: 1 }), T('Oak', 'Zoo'), st('Pine Road')]), 9, where).rows.map((r) => r.s)).toEqual(['Park · West', 'Park · East', 'Zoo', 'Street · West']);
    expect(shown(hits([T('Elm', 'Town', { sort: 'area' }), T('Elm', 'School')]), 9, where).rows.map((r) => r.s)).toEqual(['Town', 'School · West']);
  });
  it('shows a thing once, of one name only a few, and whether there are more', () => {
    expect(shown(hits([st('Elm'), st('Elm'), st('Elm', 1)]), 9, where).rows).toHaveLength(2); const l = shown(hits(['a', 'b', 'c'].map((n) => T(n))), 2); expect([l.rows.length, l.more]).toEqual([2, true]); expect(shown(hits(['a', 'b'].map((n) => T(n))), 2).more).toBe(false);
    expect(shown(hits([1, 2, 3].map((i) => T('Red Line', 'Subway', { sort: 'live', key: '' + i, moving: true, s: `near ${i}` }))), 9).rows).toHaveLength(2);
  });
  it('keeps the one with more to say of two at one place', () => { const a = T('Hall'), b = T('Hall', 'Museum', { x: 90, w: 2 }), c = T('Hall', 'Hall', { x: 9000 }); expect(apart([a, b, c], (t) => t.w)).toEqual([b, c]); });
  it('tells a reserve beside a street, as before, and beside nothing else', () => { expect(['Rutland', 'Mission 5', null].map((a) => mayTell({ sort: 'street' }, a))).toEqual([true, true, true]); expect(['Rutland', 'Mission 5', 'Mission 3A', null].map((a) => mayTell({ sort: 'place' }, a))).toEqual([true, false, false, true]); });
});

describe('a lasting name', () => {
  const at = (n: string, x: number, z: number, sort: Sort = 'place') => T(n, 'Park', { sort, x, z });
  it('is made of the sort, the name and the place, and goes into an address as it is', () => {
    const id = idOf(at("Paul's Hill & Café", 1000, -2000)); expect(id).toMatch(/^place:pauls-hill-and-cafe@-?\d+\.\d{3},-?\d+\.\d{3}$/); expect(encodeURI(id)).toBe(id);
    expect(idOf(T('Bus 9', 'Bus', { sort: 'live', key: 'feed:9' }))).toBe('live:feed:9'); expect(lasts(T('Bus', 'Bus', { sort: 'live', moving: true }))).toBe(false); expect(lasts(T('A concert', 'Concert', { sort: 'event' }))).toBe(false); expect(lasts(at('Hill', 0, 0))).toBe(true);
  });
  it('finds its thing again when the order, the kind in words or the exact place have changed', () => {
    const l = [at('Elm Park', 0, 0), at('Elm Park', 6000, 0), at('Oak Park', 40, 0)], id = idOf(l[1]); expect(byId(id, l)).toBe(l[1]);
    const later = [at('Oak Park', 40, 0), { ...at('Elm Park', 6150, 90), k: 'Nature reserve' }, at('Elm Park', 10, 0)]; expect(byId(id, later)).toBe(later[1]); expect(byId(idOf(l[0]), later)).toBe(later[2]);
  });
  it('takes one that is of another sort now only when it stands where it was, and the same sort first', () => { const id = idOf(at('Elm', 0, 0)); expect(byId(id, [at('Elm', 300, 0, 'trail')])).not.toBeNull(); expect(byId(id, [at('Elm', 900, 0, 'trail')])).toBeNull(); const s = at('Elm', 400, 0); expect(byId(id, [at('Elm', 0, 0, 'trail'), s])).toBe(s); });
  it('gives back the very one it was made of, where another of its name is nearer to the rounded place', () => {
    // the cell of a rounded place is higher than wide: one near its top is further from its middle than one just past its side
    const mid = idOf(at('Elm Road', 0, 0)).split('@')[1].split(',').map(Number), [x, z] = [toX(mid[1]), toZ(mid[0])], a = at('Elm Road', x, z + 52), b = at('Elm Road', x + 44, z); expect(idOf(a)).not.toBe(idOf(b));
    for (const l of [[a, b], [b, a]]) for (const t of l) expect(byId(idOf(t), l)).toBe(t);
  });
  it('says so when there is none any more', () => { expect(byId(idOf(at('Elm', 0, 0)), [at('Elm', 9000, 0), at('Oak', 0, 0)])).toBeNull(); expect(byId('nonsense', [at('Elm', 0, 0)])).toBeNull(); expect(byId('live:feed:9', [T('Bus', 'Bus', { sort: 'live', key: 'feed:8' })])).toBeNull(); });
});
