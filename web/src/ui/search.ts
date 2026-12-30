import { toLat, toLon, toX, toZ } from '../../../shared/geo.ts';
import { plainText } from './dom.ts';

/**
 * What search knows and how it chooses, apart from the page so that it can be tested without one. app.ts says what there is to find
 * (places, streets, areas, water, tours, and whatever the feeds have now) and what opening it does; this file reads the words.
 */
export type Sort = 'place' | 'street' | 'area' | 'water' | 'trail' | 'run' | 'lift' | 'tour' | 'stop' | 'creek' | 'stay' | 'farm' | 'live' | 'event';
export interface Thing {
  /** its name, and in words what it is */ n: string; k: string; /** what more to say under its name: the stop a bus is near */ s?: string; sort: Sort; x: number; z: number;
  /** how much it counts for when others fit the words as well */ w: number;
  /** found by these words too: how much each counts beside the name */ also?: [string, number][];
  /** the name its source gives it, for what has no lasting place: a camera, a tour, an event */ key?: string;
  /** it comes and goes: a bus, a flight */ moving?: boolean;
  /** `stay`: the card alone, and the view left as it is */ open: (stay?: boolean) => void;
}
export interface Hit { t: Thing; score: number; off: number }
export interface Found { hits: Hit[]; /** set when nothing has the words as typed: the words these are for */ as?: string; /** the number of a house was left out */ number?: boolean }

// ------------------------------------------------------------ words
const LETTERS: Record<string, string> = { ł: 'l', ɬ: 'l', ø: 'o', œ: 'oe', æ: 'ae', ß: 'ss', đ: 'd', ı: 'i', ə: 'e', ʷ: 'w' };
/** A name as search compares it: lower case, no accents, "&" as a word, apostrophes and the points of initials gone, anything else that is not a letter or a number a space. */
export const fold = (s: string) => plainText(s).replace(/[łɬøœæßđıəʷ]/g, (c) => LETTERS[c]).replace(/['’‘ʼ`´]/g, '').replace(/&/g, ' and ').replace(/(^|[^\p{L}\p{N}])((?:\p{L}\.)+\p{L})(?![\p{L}\p{N}])/gu, (_, a, b) => a + b.replaceAll('.', '')).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** ways to write one word: the map has "Hwy 33" and "Highway 97" */
const SAME = [['st', 'street'], ['st', 'saint'], ['ste', 'sainte'], ['ave', 'avenue'], ['av', 'avenue'], ['rd', 'road'], ['dr', 'drive'], ['blvd', 'boulevard'], ['cres', 'crescent'], ['ct', 'court'], ['crt', 'court'], ['ln', 'lane'], ['pl', 'place'], ['sq', 'square'], ['hwy', 'highway'], ['pkwy', 'parkway'], ['ter', 'terrace'], ['mt', 'mount'], ['mtn', 'mountain'], ['n', 'north'], ['s', 'south'], ['e', 'east'], ['w', 'west'], ['centre', 'center'], ['theatre', 'theater'], ['harbour', 'harbor'], ['elem', 'elementary']];
const ALT = new Map<string, string[]>(); for (const [a, b] of SAME) for (const [p, q] of [[a, b], [b, a]]) ALT.set(p, [...(ALT.get(p) ?? []), q]);
const product = <T>(l: T[][], most: number) => l.reduce<T[][]>((all, o) => all.flatMap((a) => o.map((x) => [...a, x])).slice(0, most), [[]]);
/** the query as typed, then with its short words written out and the long ones cut; a single word is left as it is */
const ways = (q: string) => { const l = q.split(' '); return l.length < 2 ? [q] : product(l.map((x) => [x, ...(ALT.get(x) ?? [])]), 8).map((a) => a.join(' ')); };
const one = (w: string) => (w.length > 4 && w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w);
// what is searched has a space before it, so that a word begins wherever a space and its letters are
const edge = (f: string) => ' ' + f, starts = (l: string[], t: string) => l.every((x) => t.includes(x));
/** How well one spelling of the query fits a name: the whole of it, its beginning, the beginning of a later word (of those the name of fewer words first: "Oak Hill" before "Oak Hill car park"), somewhere inside (`loose`, not for a spelling of our own: "n station" is in "Weston Station"), or every word in any order. `l`: its words, each with a space before it. */
const fit = (q: string, l: string[], t: string, loose: boolean) => { const i = t.indexOf(q); return i === 0 && t.length === q.length ? 7 : i >= 0 ? (i ? 2 : 3) + (0.4 * l.length) / (t.split(' ').length - 1) : loose && t.includes(q.slice(1)) ? 1 : l.length > 1 && starts(l, t) ? 0.2 : 0; };
/** slips between two words, an exchange of neighbours counted as one; more than `most` is not worked out */
export function slips(a: string, b: string, most: number): number {
  if (Math.abs(a.length - b.length) > most) return most + 1; let p: number[] = [], c = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) r[j] = Math.min(c[j] + 1, r[j - 1] + 1, c[j - 1] + +(a[i - 1] !== b[j - 1]), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? p[j - 2] + 1 : 99); if (Math.min(...r) > most) return most + 1; p = c; c = r; }
  return c[b.length];
}

/** the best first, and of those that fit alike the nearest */
const order = (l: Hit[]) => l.sort((a, b) => b.score - a.score || a.off - b.off || 0), words = (q: string) => q.split(' ');

/** The short names of a thing, as search takes them: `short` is the city's list, "KGH" to the name it stands for. */
export const shortFor = (n: string, short: Record<string, string> = {}): [string, number][] => Object.entries(short).filter(([, full]) => full === n).map(([s]) => [s, 0.9]);

/** Whether an area is a First Nations reserve, which the map names with its number. Until the communities have been asked the map says no more of them than it did
 *  (docs/GEOGRAPHIC-PROGRAMME.md, First Nations): search finds one by its name as written, and finds nothing else by it. */
export const isReserve = (area: string) => / \d+[A-Z]?$/.test(area);

// ------------------------------------------------------------ the search
interface Row { t: Thing; /** a First Nations reserve, or named after the one it is in */ res: boolean; f: string; also: [string, number][]; k: string; area?: string }
/** The whole name as typed comes before anything else. Beside it: a name written in one word or two, a word written another way, a word of the name that is also what the thing is ("gyro beach" is the beach before its washrooms), and what is found by its kind alone, or by where it is: less than anything in a name. */
const WHOLE = 16, JOINED = 0.6, OTHERWISE = 0.75, SAID = 1.6, KIND = 0.1, AREA = 0.05, SMALL = new Set(['the', 'a', 'of', 'and', 'at', 'in', 'on', 'to', 'by']);
export class Search {
  private rows: Row[] = []; private vocab = new Map<string, number>(); private seen = new Map<string, string>(); private hoods = ''; private reserves: string[] = [];
  /** the neighbourhood, or the nearest one, that a point is in: asked for only when it is needed */
  constructor(private area: (x: number, z: number) => string | null = () => null) {}
  get size() { return this.rows.length; }
  /** Learn what stands still. `hoods`: the names of the areas, so that one can be typed after a name. */
  learn(l: Thing[], hoods: string[] = []) { this.vocab.clear(); this.reserves = hoods.filter(isReserve).map((n) => edge(fold(n)) + ' '); this.rows = l.map((t) => this.row(t)); for (const r of this.rows) if (!r.res) for (const x of words(r.f.slice(1))) this.vocab.set(x, (this.vocab.get(x) ?? 0) + 1); this.hoods = edge(hoods.filter((n) => !isReserve(n)).map(fold).join(' ')); }
  /** a name that was read before is not read again: the feeds have the same ones at every key */
  private read(s: string) { let f = this.seen.get(s); if (f === undefined) { if (this.seen.size > 2e4) this.seen.clear(); this.seen.set(s, (f = fold(s))); } return f; }
  private row(t: Thing, read = fold): Row { return { t, res: t.sort === 'area' ? isReserve(t.n) : this.reserves.some((n) => (edge(read(t.n)) + ' ').includes(n)), f: edge(read(t.n)), also: (t.also ?? []).filter(([s]) => s).map(([s, w]) => [edge(read(s)), w]), k: edge(read(t.k)) }; }
  /** where a thing is, as a word of the query may say it: not by a reserve's name */
  private place(t: Thing) { const a = this.area(t.x, t.z); return edge(a && !isReserve(a) ? fold(a) : ''); }
  /** Whether a thing may be set beside another: not a reserve, nor what is named after one or stands in one, whichever words found it. Nor a bus stop or a creek, which are found only once their lists have come. */
  comparable(t: Thing) { const a = this.area(t.x, t.z); return !['tour', 'stop', 'creek'].includes(t.sort) && !this.row(t).res && !(a && isReserve(a)); }
  /** The best first; of those that fit alike the nearest to `at`. `live`: what the feeds have now. */
  find(text: string, live: Thing[] = [], at = { x: 0, z: 0 }): Found {
    const q = fold(text); if (!q) return { hits: [] }; const rows = [...this.rows, ...live.map((t) => this.row(t, (s) => this.read(s)))];
    const free = rows.filter((r) => !r.res); let hits = this.scan(ways(q), rows, at); const m = /^\d+[a-z]? (.+)$/.exec(q), stops = m && hits.every((h) => h.t.sort === 'stop') ? hits : []; if (hits.length > stops.length) return { hits };   // "1000 dilworth drive" is a house before it is the stop "1000 Blk Dilworth Dr"
    const street = () => { const l = m ? this.scan(ways(m[1]), rows, at).filter((h) => h.t.sort === 'street' && h.score > KIND) : []; return l.length ? { hits: [...l, ...stops], number: true } : null; };
    if (stops.length) return street() ?? { hits: stops };
    if (words(q).length > 1 && (hits = this.scan(ways(q), free, at, true)).length) return { hits };
    const { as: likely, by } = this.mend(q, live), some = by.length > 1 ? this.sift(free, by, 0) : free; for (const as of likely) { hits = this.scan([as], some, at); if (hits.length) return { hits, as }; }
    const house = street(); if (house) return house;
    // one word too many: "wac bennett bridge" is two things, neither called that
    const l = words(q).filter((x) => !SMALL.has(x)); if (l.length > 2 && l.length < 7) { const best = new Map<Thing, Hit>(), few = this.sift(free, l.map((x) => [x]), 1); for (const x of l) for (const h of this.scan([l.filter((y) => y !== x).join(' ')], few, at)) if (h.score > KIND * 2 && h.score > (best.get(h.t)?.score ?? 0)) best.set(h.t, h); hits = order([...best.values()]); if (hits.length) return { hits, as: q }; }
    return { hits: [] };
  }
  /** `where`: whether a word may be that of the place it is in, "main street penticton"; asked for only when nothing else has them all */
  private scan(ways: string[], rows: Row[], at: { x: number; z: number }, where = false): Hit[] {
    const Q = ways.map((q, i) => ({ q: edge(q), l: words(q).map(edge), k: words(q).map((x) => (x.length > 2 ? edge(one(x)) : '?')), w: i ? OTHERWISE : 1 })), tight = ways[0].replaceAll(' ', ''), hits: Hit[] = [];
    for (const r of rows) {
      let s = 0;
      if (r.res) s = fit(Q[0].q, Q[0].l, r.f, true);   // by its name as it is written, as it always was, and in no other way
      else if (where) for (const { l, k, w } of Q) { const left = l.filter((x, i) => !r.f.includes(x) && !r.k.includes(k[i])); if (left.length && l.some((x) => x.length > 3 && !left.includes(x)) && starts(left, this.hoods) && starts(left, (r.area ??= this.place(r.t)))) s = Math.max(s, w * AREA); }
      else {
        for (const { q, l, k, w } of Q) { const f = fit(q, l, r.f, w === 1); if (f) s = Math.max(s, f === 7 && w === 1 ? WHOLE : w * f * (f < 7 && l.length > 1 && k.some((x) => r.k.includes(x)) ? SAID : 1)); for (const [g, v] of r.also) s = Math.max(s, w * v * fit(q, l, g, w === 1)); }
        if (!s && tight.length > 4 && r.f.charCodeAt(1) === tight.charCodeAt(0)) { const f = r.f.replaceAll(' ', ''); if (f.startsWith(tight)) s = JOINED * (f === tight ? 7 : 3); }   // "bigwhite", "peach land"
        if (!s) for (const { l, k, w } of Q) if (l.every((x, i) => r.f.includes(x) || r.k.includes(k[i]))) s = Math.max(s, w * KIND);   // "wineries", "knox trail"
        if (!s && tight.length > 4 && r.k.charCodeAt(1) === tight.charCodeAt(0) && r.k.replaceAll(' ', '').startsWith(one(tight))) s = KIND;   // "chairlifts"
      }
      if (s) hits.push({ t: r.t, score: s * r.t.w, off: Math.hypot(r.t.x - at.x, r.t.z - at.z) });
    }
    return order(hits);
  }
  /** The rows that a query can find at all, before many like it are tried one by one: those with one of the words of each place in it (`by`), but for `miss` places, or beginning with one written together with the next. */
  private sift(rows: Row[], by: string[][], miss: number): Row[] {
    const B = by.map((l) => l.map((x) => [x, one(x)])), first = by.slice(0, miss + 1).flat();
    return rows.filter((r) => { let m = 0; for (const l of B) if (!l.some(([x, y]) => r.f.includes(x) || r.k.includes(y) || r.also.some(([g]) => g.includes(x))) && ++m > miss) return first.some((x) => r.f.charCodeAt(1) === x.charCodeAt(0) && r.f.replaceAll(' ', '').startsWith(x)); return true; });
  }
  /** What a misspelt query may have meant, the likeliest first, and the words tried in each place (`by`): words of the names here that are a slip away, or two for a long one. */
  private mend(q: string, live: Thing[]): { as: string[]; by: string[][] } {
    const all = q.split(' '), V = new Map(this.vocab); for (const t of live) for (const x of this.read(t.n).split(' ')) V.set(x, (V.get(x) ?? 0) + 1);
    const near = all.map((x): [string, number, number][] => {
      if (/^\d/.test(x) || x.length < (all.length > 1 ? 3 : 4)) return [[x, 0, 0]]; const most = x.length > 7 ? 2 : 1, l: [string, number, number][] = []; let known = false;
      for (const [v, n] of V) { if (v.startsWith(x)) { known = true; continue; } if (x.length < 6 && v[0] !== x[0]) continue; let d = slips(x, v, most); if (d > most && x.length > 4 && v.length > x.length) d = slips(x, v.slice(0, x.length), most) + 0.5; if (d <= most) l.push([v, d, n]); }
      l.sort((a, b) => a[1] - b[1] || b[2] - a[2]); return [...(known ? [[x, 0, 0] as [string, number, number]] : []), ...l.slice(0, 5)];
    });
    return near.some((l) => !l.length) ? { as: [], by: [] } : { by: near.map((l) => l.map((x) => x[0])), as: product(near, 60).map((l) => ({ s: l.map((x) => x[0]).join(' '), d: l.reduce((a, x) => a + x[1], 0) })).filter((x) => x.s !== q).sort((a, b) => a.d - b.d).slice(0, 12).map((x) => x.s) };
  }
}
/** The area to tell beside a thing. Streets have always told theirs; for anything else a reserve is not told. */
export const mayTell = (t: Pick<Thing, 'sort'>, area: string | null) => t.sort === 'street' || !area || !isReserve(area);
/** What to show of what was found: a thing once, and of one name only a few. `where` tells apart those that share a name. */
export function shown(hits: Hit[], most: number, where: (t: Thing) => string | null = () => null): { rows: { t: Thing; s: string }[]; more: boolean } {
  const names = new Map<string, number>(), done = new Set<string>(), rows: { t: Thing; s: string }[] = [], many = new Map<string, number>(), key = (t: Thing) => fold(t.n), twin = (t: Thing) => (t.sort === 'area' ? 'area ' : '') + key(t);
  for (const { t } of hits) { const n = twin(t); names.set(n, (names.get(n) ?? 0) + 1); if (t.sort === 'area') names.set(key(t), (names.get(key(t)) ?? 0) + 1); }   // a town and a school may share a name: the school says where it is, the town need not
  for (const { t } of hits) {
    const n = key(t), c = many.get(n) ?? 0; if (c >= (t.moving ? 2 : t.sort === 'stop' ? 9 : 4)) continue; const s = [t.k, t.s, t.sort === 'street' || (!t.s && names.get(twin(t))! > 1) ? where(t) : ''].filter(Boolean).join(' · '); if (done.has(n + '|' + s)) continue;
    if (rows.length >= most) return { rows, more: true }; done.add(n + '|' + s); many.set(n, c + 1); rows.push({ t, s });
  }
  return { rows, more: false };
}
/** One thing for each place: two lists may have the same one, and what stays is the one with more to say (`more`, higher first). */
export function apart<T extends { n: string; x: number; z: number }>(l: T[], more: (t: T) => number, near: (t: T) => number = () => 300): T[] {
  const by = new Map<string, T[]>(), out = new Set(l); for (const t of [...l].sort((a, b) => more(b) - more(a))) { const n = fold(t.n), o = by.get(n) ?? []; if (o.some((q) => Math.hypot(q.x - t.x, q.z - t.z) < Math.max(near(q), near(t)))) out.delete(t); else by.set(n, [...o, t]); } return [...out];
}

// ------------------------------------------------------------ lasting names
/**
 * A name for a thing that a link or a bookmark can keep: "place:knox-mountain-park@49.913,-119.487". The map gives its places no numbers
 * of their own, and their order changes with every release, so it is made of what lasts: the sort of thing, its name, and where it is, in
 * degrees to three places (about 100 m). What a feed or a file has numbered keeps that number: "live:cameras:42", "tour:rail-trail", "stop:kelowna-103079".
 */
export const idOf = (t: Pick<Thing, 'n' | 'sort' | 'x' | 'z' | 'key'>) => (t.key !== undefined ? `${t.sort}:${t.key}` : `${t.sort}:${fold(t.n).replaceAll(' ', '-')}@${toLat(t.z).toFixed(3)},${toLon(t.x).toFixed(3)}`);
/** whether it will still mean something next month: not for a bus or an event */
export const lasts = (t: Pick<Thing, 'sort' | 'moving'>) => !t.moving && t.sort !== 'event';
/** how far a thing may have moved between two releases of the map and still be the same, in metres; and one that is of another sort now */
const REACH = 2000, OTHER = 500;
/** The thing an identifier means on the map as it is now: the one it was made of, or the nearest of its name about where it was. Null when there is none any more. */
export function byId<T extends Pick<Thing, 'n' | 'sort' | 'x' | 'z' | 'key'>>(id: string, l: Iterable<T>): T | null {
  const m = /^(\w+):(.+)@(-?[\d.]+),(-?[\d.]+)$/.exec(id); let best: T | null = null, d = Infinity;
  for (const t of l) {
    if (t.key !== undefined) { if (id === `${t.sort}:${t.key}`) return t; continue; } if (!m) continue;
    const same = t.sort === m[1], off = Math.hypot(t.x - toX(+m[4]), t.z - toZ(+m[3])); if (off > (same ? REACH : OTHER)) continue; const q = off + (same ? 0 : REACH); if ((q < d || off < 200) && fold(t.n).replaceAll(' ', '-') === m[2]) { if (idOf(t) === id) return t; if (q < d) { d = q; best = t; } }   // of two close together, the rounded place can be nearer to the other
  }
  return best;
}
