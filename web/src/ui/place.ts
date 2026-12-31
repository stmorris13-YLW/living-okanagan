import type { City, Told } from '../../../shared/city.ts';
import type { Ripe } from '../live/farms.ts';
import { licence, type Photo } from '../live/photos.ts';
import { fold } from './search.ts';
import { METRIC } from '../../../shared/units.ts';
import type { Climb } from '../live/climb.ts';
import { climbPart } from './climb.ts';
import { h, safeUrl, svg } from './dom.ts';

/** Where a thing was read: the words, and the page if there is one. */
export type From = [name: string, url?: string][];
/** What is known of a place beside its name and kind. One shape for every kind of place; what is left out is not shown. */
export interface PlaceCard {
  /** the shape on the map is our own reading of what is known of the place, not a survey; or only some of what is drawn there is: said beside its kind, where a short card shows it too */ shape?: 'representative' | 'partly';
  /** it lies on the ground, so how high its model comes says nothing of it */ lies?: boolean;
  /** what to say of it, a blank line between paragraphs */ text?: string;
  /** when it is open, in words; null where that is not known and a visitor has to ask; left out where the question does not arise */ open?: string | null;
  /** what can be done here, before "Go there" and "Website"; true for the first thing to press */ acts?: [string, () => void, true?][];
  /** and what is seldom wanted, after them */ last?: [string, () => void][];
  /** its own site */ site?: string;
  rows?: [string, string | number | null | undefined][];
  /** how much a way climbs, with the heights along it: an estimate, and shown as one */ climb?: Climb | null;
  /** what is drawn here without being known: simulated, guessed, our own model */ drawn?: string;
  /** where the facts were read */ from?: From;
  /** how far off to look at it from, in metres */ dist?: number;
}
/** A place that can be searched for and opened. */
export interface Poi { n: string; k: string; x: number; z: number; w: number; /** found by these words too */ also?: string; /** the sort of thing it is, for a name that lasts, where it is no plain place: see idOf in search.ts */ sort?: 'area' | 'run' | 'lift' | 'stop' | 'creek' | 'stay' | 'farm'; /** the number its source gives it, where that lasts */ key?: string; /** what more the search says under its name */ s?: string; /** its mark on the map */ id?: string; /** what more is known, asked for again while its card is open */ card?: () => PlaceCard; /** who has the name and kind, for a place with no card to say so */ from?: From; /** the place this is another way to find: that one's card is opened */ of?: Poi; /** the layers, or parts of the ground, whose source records answer for it; left out, that of the names on the map */ layers?: string[]; /** as in PlaceCard, for a place with no card */ drawn?: string }
/** What a tour says at one of its stops. */
export interface Telling { text: string; next?: string | null; /** address, description, credit */ img?: [string, string, string] | null; /** a page to read */ more?: string | null; credit?: string; /** the pages its facts are from, and the day they were read */ pages?: { from: [name: string, url: string][]; read: string }; /** the last stop */ end?: boolean; /** a live thing told with it, by id */ live?: string; /** the tour has recordings */ said?: boolean }

export type Kid = Node | string | null | undefined | false;
export const ASK = 'Opening hours are not known here: ask before you go.';
/** the map's own data: a name and a kind come from one or the other, and the map no longer knows which */
export const MAP: From = [['OpenStreetMap', 'https://www.openstreetmap.org/copyright'], ['Overture Maps', 'https://overturemaps.org/']];
const OUT = 'M8 16L18 6M10 6h8v8', FOLD = 'M6 9l6 6 6-6';

export const row = (k: string, v: unknown): HTMLElement | null => (v == null || v === '' ? null : h('div', { class: 'row' }, h('dt', {}, k), h('dd', {}, v as Kid)));
const link = (t: string, u?: string): Kid => (safeUrl(u) ? h('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, t) : t);
export const links = (l: From, between = ', '): Kid[] => l.flatMap(([n, u], i) => [i ? between : null, link(n, u)]);
/** The sites a list of pages belongs to, each once. */
export const sites = (l: string[]): From => [...new Map(l.filter((u) => safeUrl(u)).map((u) => [new URL(u).hostname.replace(/^www\./, ''), u]))];

/** The small print a card ends with, a paragraph to a line; nothing at all when there is nothing to say. */
export function foot(...lines: (Kid[] | '' | 0 | null | undefined | false)[]): HTMLElement | null {
  const l = lines.filter((q): q is Kid[] => !!q && q.some(Boolean)); return l.length ? h('div', { class: 'foot' }, ...l.map((q) => h('p', {}, ...q))) : null;
}

/** What the card needs of the app: what its buttons do, and what is known of the building the place is. */
export interface Around { go: () => void; done: () => void; fold: () => void; /** how it is known, how old that is and who says so: see card.ts */ known?: Kid; tell?: Telling; /** a photograph of the place */ photo?: Kid; live?: Kid[]; end?: Kid[]; rows?: Node[]; parts?: Kid[]; foot?: Kid[][] }
/** The parts of any card. What is left out is not there. */
export interface Laid {
  /** what it is */ kick: Kid[]; name: string; /** a class for the name */ as?: string; known?: Kid;
  /** its picture, or whatever is looked at first */ top?: Kid[]; /** in sentences */ say?: Kid[]; open?: string | null; /** a live thing told with it */ live?: Kid[];
  /** what can be done; an empty list keeps its room */ acts?: Kid[]; /** the facts */ rows?: Kid[]; /** more of them, under names of their own */ parts?: Kid[];
  /** the small print: see foot() */ small?: Kid; end?: Kid[]; /** opens and closes the rest, on a phone; left out for a card that is always whole */ fold?: () => void;
}
/**
 * The one order of every card, whatever was clicked: what it is and its name, how it is known, how old that is and who says so, its picture,
 * what to say of it, what can be done, the facts, what is near (the empty "async", filled later), and the small print.
 */
export function laid(o: Laid): Node[] {
  const rows = (o.rows ?? []).filter(Boolean), say = (o.say ?? []).filter(Boolean);
  return ([
    h('p', { class: 'kick' }, ...o.kick), h('h2', o.as ? { class: o.as } : {}, o.name), o.known, ...(o.top ?? []),
    say.length ? h('div', { class: 'say' }, ...say) : null, o.open ? h('p', { class: 'open' }, o.open) : null, ...(o.live ?? []),
    o.acts ? h('div', { class: 'acts' }, ...o.acts) : null,
    h('div', { class: 'rest' }, rows.length ? h('dl', {}, ...rows) : null, ...(o.parts ?? []), h('div', { class: 'async' }), o.small), ...(o.end ?? []),
    o.fold ? h('button', { class: 'fold', hidden: true, onclick: o.fold }, h('span'), svg(FOLD, 13)) : null,
  ] as Kid[]).filter(Boolean) as Node[];
}
/** A photograph of a place, with what its licence asks for: who made it, the licence, and that it was changed. A picture that does not come takes its words with it. */
export const photoOf = ([, , , file, width, height, what, by, terms, year, page, cut]: Photo): HTMLElement => h('figure', { class: 'photo' },
  h('img', { src: `/city/photos/${file}.webp`, alt: what, width, height, loading: 'lazy', decoding: 'async', onerror: (e: Event) => (e.target as HTMLElement).parentElement?.remove() }),
  h('figcaption', {}, `${what}, ${year}. `, link(`Photograph: ${by}`, page), ', ', link(terms.toLowerCase().startsWith('public') ? 'public domain' : terms, licence(terms)), cut ? ', cut and made smaller' : ', made smaller'));
/** When fruit is usually ripe here: "usually" in every line, as nothing here knows this year. */
export const ripePart = (r: Ripe): Kid[] => [h('h3', {}, 'Usually ripe'), h('dl', {}, ...r.rows.map(([f, when]) => row(f, when))), h('p', { class: 'quiet' }, `Averages for this part of the valley, which change from year to year; not what is for sale today. Fruit trees usually blossom from ${r.blossom.replace(' to ', ' until ')}.`)];
/** The card of a place: when it is open is said under what is told of it, and the small print is what is drawn without being known and who says so. */
export function placeCard(p: Poi, o: Around): Node[] {
  const c = p.card?.() ?? {}, t = o.tell, say = (t?.text ?? c.text ?? '').split(/\n\n+/).filter(Boolean), open = c.open === null ? ASK : c.open, site = safeUrl(c.site);
  const rows = [...(c.rows ?? []).map(([k, v]) => row(k, v)), ...(o.rows ?? [])].filter(Boolean) as Node[];
  const small = t ? foot(t.next && ['On to the next stop: ', t.next], t.more && safeUrl(t.more) && [link('More about this place', t.more)], t.credit && [`${t.said === false ? `Text${t.img ? ' and picture' : ''}` : `Text${t.img ? ', picture' : ''} and narration`}: ${t.credit}${t.img?.[2] ? ` (picture: ${t.img[2]})` : ''}`])
    : foot(c.drawn && [c.drawn], c.from?.length && ['From ', ...links(c.from)], !p.card && p.drawn && [p.drawn], !p.card && p.from && ['Name and kind from ', ...links(p.from, ' or ')], ...(o.foot ?? []));
  return laid({
    kick: [p.k + (c.shape ? ` · ${c.shape === 'partly' ? 'partly representative' : 'representative shape'}` : '')], name: p.n, known: o.known,
    top: [t?.img && h('img', { class: 'stopimg', src: t.img[0], alt: t.img[1] || '', loading: 'lazy', onerror: (e: Event) => (e.target as HTMLElement).remove() }), o.photo],
    say: say.map((q) => h('p', {}, q)), open, live: o.live,
    acts: t ? undefined : [...(c.acts ?? []).map(([n, f, first]) => h('button', { class: first ? 'pri' : '', onclick: () => { f(); o.done(); } }, n)), h('button', { onclick: o.go }, 'Go there'), site ? h('a', { href: site, target: '_blank', rel: 'noopener noreferrer' }, 'Website', svg(OUT, 11, 'out')) : null, ...(c.last ?? []).map(([n, f]) => h('button', { onclick: () => { f(); o.done(); } }, n))],
    rows, parts: [c.climb && climbPart(c.climb), ...(o.parts ?? [])], small, end: o.end, fold: t ? undefined : o.fold,
  });
}
/** What the button that opens a short card is called, by what it opens; null when there is nothing to open. */
export const foldName = (facts: boolean, near: boolean, cut: boolean, small = true): string | null => (facts ? 'Facts and sources' : near ? (small ? 'Nearby and sources' : 'Nearby') : cut ? 'Read more' : null);

/** The place that has a card for a building, by its name: the nearest of that name, and no farther than `near` metres. */
export function cardFor(l: Poi[], name: string, x: number, z: number, near = 500): Poi | null {
  let best: Poi | null = null, d = near; if (name) for (const p of l) if (p.card && p.n === name) { const q = Math.hypot(p.x - x, p.z - z); if (q <= d) { d = q; best = p; } } return best;
}
/** The landmark that a peak's name stands for: the peak itself, or the park on it. Its point may be at a trailhead, some way from the top. */
export const onPeak = (n: string, x: number, z: number, marks: Poi[]): Poi | undefined => marks.filter((m) => fold(m.n).startsWith(fold(n)) && Math.hypot(m.x - x, m.z - z) < 800).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
/** The card of a landmark from the city's own list. Whose form is drawn is said in "shape", and beside its kind; a test holds the text and the field together. */
export function landmarkCard(m: NonNullable<City['landmarks']>[number], open?: string | null, rocks?: City['rocks'], /** its texts, where they are a file of their own; null while they are not here, with what is said until then */ told?: Told | null, wait?: string): PlaceCard {
  if (m.more) m = { ...m, ...told, ...(told ? {} : { about: wait }) };
  return { shape: m.shape, text: m.about, open: open ?? undefined, drawn: m.drawn, lies: m.lies, ...(m.rock ? { rows: [['Rock', m.rock]] } : {}), from: m.link || m.rock ? [...(m.link ? [m.link] : []), ...(m.rock && rocks ? [rocks, ...(m.rockToo ? [m.rockToo] : [])] : [])] : undefined };
}
/** The card of a place that two lists tell of: what the first says goes first, and nothing the second knows is left out. */
export function both(a: PlaceCard, b: PlaceCard): PlaceCard {
  return { ...b, ...Object.fromEntries(Object.entries(a).filter(([, v]) => v !== undefined)), rows: [...(a.rows ?? []), ...(b.rows ?? [])], drawn: [a.drawn, b.drawn].filter(Boolean).join(' '), from: [...new Map([...(a.from ?? []), ...(b.from ?? [])].map((q) => [q[0], q])).values()] };
}
/** the word as the city spells it */
export const HOOD = METRIC ? 'Neighbourhood' : 'Neighborhood';
type Named = { n: string; k: string; x: number; y: number };
/** what the map calls a settlement, in a word for a card */
/** The base map's names, or none: the city's own places, trails, golf courses and ski runs are listed with them and must not wait for a file that failed. */
export const namesOf = async (r: Promise<Response>): Promise<{ places: any[]; poi: any[]; streets: any[] }> => {
  const d = await r.then((a) => (a.ok ? a.json() : null)).catch(() => null), l = (v: unknown) => (Array.isArray(v) ? v : []); return { places: l(d?.places), poi: l(d?.poi), streets: l(d?.streets) };
};
export const settled = (k: string) => (k === 'neighbourhood' ? HOOD : k[0].toUpperCase() + k.slice(1));
/** The settlements that are not also one of the city's neighbourhoods, which search has already; and what a neighbourhood is when it is a town or a village of its own. */
export function once<T extends Named>(places: T[], hoods: { n: string; x: number; y: number }[], near = 3000): { rest: T[]; kinds: Map<string, string> } {
  const of = new Map(hoods.map((q) => [q.n, q])), kinds = new Map<string, string>();
  const rest = places.filter((p) => { const q = of.get(p.n); if (!q || Math.hypot(p.x - q.x, p.y - q.y) > near) return true; if (['city', 'town', 'village', 'hamlet'].includes(p.k)) kinds.set(p.n, settled(p.k)); return false; }); return { rest, kinds };
}
/** Which control of a redrawn card has the keyboard: the one that stands where it was, unless the same words are now elsewhere. */
export const again = (now: string[], i: number, was: string): number => (now[i] === was || !now.includes(was) ? Math.min(i, now.length - 1) : now.indexOf(was));
