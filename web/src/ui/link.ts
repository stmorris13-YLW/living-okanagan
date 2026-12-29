import { toLat, toLon, toX, toZ } from '../../../shared/geo.ts';
import type { Pose } from '../engine/camera.ts';
import { fold } from './search.ts';

/**
 * The address of a view, apart from the page so that it can be tested without one; share.ts makes one and opens one.
 *
 *   #x,z,dist,az,tilt                                 the camera alone: what the address bar shows, and all that older links have
 *   ...&layers=wind,-bus&light=17.5&look=snow&thing=place:city-park@49.885,-119.499
 *
 * An older copy of the page reads the first five numbers and leaves the rest. Anyone can write an address, so nothing in one is
 * trusted: numbers are held within bounds, words must be of the expected form, and what is not understood is left out.
 */
export const LOOKS = ['spring', 'summer', 'autumn', 'snow', 'rain', 'fog'] as const;
export type Look = (typeof LOOKS)[number];
export interface Link {
  view: Pose;
  /** the layers that differ from the map's own choice, on or off; left out by a link that says nothing of layers, and then the visitor's own stay */ layers?: Map<string, boolean>;
  /** the hour the light is set to, 0 to 24 */ light?: number;
  /** the season or weather looked at */ look?: Look;
  /** the lasting name of what is open: see idOf in search.ts, and `spot` and `stop` here */ thing?: string;
}
const NUM = '(-?(?:\\d{1,9}(?:\\.\\d{0,9})?|\\.\\d{1,9}))', VIEW = new RegExp(`^${Array(5).fill(NUM).join(',')}`);
const MOST = 4000, LAYER = /^(-?)([\w:][\w:.-]{0,59})$/, THING = /^[a-z]{2,12}:[^\p{C}]{1,240}$/u, hold = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), turn = (d: number) => ((d % 360) + 360) % 360;
const plain = (s: string) => { try { return decodeURIComponent(s); } catch { return ''; } };
/** as few characters as can be are written as %xx, so that a link stays readable; brackets are, since a mail program may end a link at one */
const safe = (s: string) => encodeURIComponent(s).replace(/%(3A|40|2C|2F)/g, (c) => plain(c)).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());

/** The camera alone, in whole metres and degrees. */
/** the farthest view a link may ask for, in metres: some stops of a tour look from there on a phone */
export const FARTHEST = 32e4;
export const viewText = (p: Pose) => `#${[p.x, p.z, p.dist, turn(Math.round(p.az)), p.tilt].map((v) => v.toFixed(0).replace(/^-0$/, '0')).join(',')}`;
export function writeLink(l: Link): string {
  const q: string[] = []; if (l.layers) q.push('layers=' + ([...l.layers].map(([id, on]) => (on ? '' : '-') + safe(id)).join(',') || '0'));   // none: not left empty, since a program may cut an address off at its last sign
  if (l.light != null) q.push('light=' + +l.light.toFixed(2)); if (l.look) q.push('look=' + l.look); if (l.thing) q.push('thing=' + safe(l.thing));
  return [viewText(l.view), ...q].join('&');
}
/** What an address says; null when it does not begin with a view. */
export function readLink(hash: string): Link | null {
  let s = hash.replace(/^#/, ''); if (s.length > MOST) s = s.slice(0, 80).split('&')[0]; if (!s.includes('&') && /%26/i.test(s)) s = plain(s);   // written over by a program on the way
  const [first, ...rest] = s.split('&'), m = VIEW.exec(plain(first)); if (!m) return null; const n = m.slice(1).map(Number);
  const l: Link = { view: { x: hold(n[0], -3e5, 3e5), z: hold(n[1], -3e5, 3e5), dist: hold(n[2], 100, FARTHEST), az: turn(n[3]), tilt: hold(n[4], -10, 89) } }, q = new Map<string, string>();
  for (const r of rest) { const i = r.indexOf('='), k = r.slice(0, i); if (i > 0 && !q.has(k)) q.set(k, plain(r.slice(i + 1))); }
  const y = q.get('layers'), h = q.get('light'), look = LOOKS.find((k) => k === q.get('look')), t = q.get('thing');
  // nobody's link puts the weather alerts away
  if (y != null) { l.layers = new Map(); for (const e of y.split(',').slice(0, 200)) { const a = LAYER.exec(e); if (a && e !== '0' && e !== '-weatheralerts') l.layers.set(a[2], !a[1]); } }
  if (h && /^\d{1,2}(\.\d{1,9})?$/.test(h) && +h <= 24) l.light = +h; if (look) l.look = look; if (t && THING.test(t)) l.thing = t; return l;
}

// ------------------------------------------------------------ names for what search does not list
const slug = (n: string) => fold(n).replaceAll(' ', '-');
/** A building has no number that lasts, so it is known by where it stands, to a metre, and by its name if it has one. */
export const spot = (b: { name: string; x: number; z: number }) => `building:${slug(b.name)}@${toLat(b.z).toFixed(5)},${toLon(b.x).toFixed(5)}`;
export function readSpot(id: string): { x: number; z: number; is: (name: string) => boolean } | null {
  const m = /^building:([^@]*)@(-?\d{1,2}\.\d{1,9}),(-?\d{1,3}\.\d{1,9})$/.exec(id); return m && { x: toX(+m[3]), z: toZ(+m[2]), is: (n) => slug(n) === m[1] };
}
/** A stop of a guided tour: "tour:rail-trail/3", counted from nought. The tour alone is its beginning. */
export const stop = (tour: string, i: number) => `tour:${tour}${i ? '/' + i : ''}`;
export function readStop(id: string): { tour: string; i: number } | null { const m = /^tour:(.+?)(?:\/(\d{1,3}))?$/.exec(id); return m && { tour: m[1], i: +(m[2] ?? 0) }; }

/** The name of the page while something is open, for its tab, its history and a shared link. */
export const titled = (name: string | null | undefined, site: string) => { const n = (name ?? '').replace(/\s+/g, ' ').trim(); return n ? `${n.length > 70 ? n.slice(0, 69).trimEnd() + '…' : n} · ${site}` : site; };
