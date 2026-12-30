import { CITY } from '../../../shared/city.ts';
import { MOVING } from '../../../shared/model.ts';
import type { Layer } from '../live/layers.ts';

/**
 * What a press on the map opens where several things lie over one another. The first of these that has something there wins; the nearest of
 * its own kind goes first. Written out for people in ARCHITECTURE.md, "What a click selects"; a test holds the two together.
 */
export const ORDER = [
  /** a mark that stands on the map: a thing or an event from a feed, or a place of the outdoors file */ 'mark',
  /** a bus, a train, a plane, a boat */ 'vehicle',
  /** a line or a dot of an overlay, which is drawn over the city and shows through it */ 'line',
  /** a planned building, if it stands before the one that is there */ 'planned',
  'building',
  /** a tree of the city's own list, if it stands before the building behind it */ 'tree',
  /** the written name of a place that has a card */ 'name',
  /** the golf course that is pressed on */ 'course',
  'trail',
] as const;
export type What = (typeof ORDER)[number];
/** What is under the pointer, each asked only when nothing before it was there. What stands up from the ground gives how far off it is. */
export type Under = { [K in What]: () => unknown } & { building: () => { dist: number } | null; planned: () => { dist: number } | null; tree: () => { dist: number } | null };
type Hit<U extends Under> = { [K in What]: { what: K; hit: NonNullable<ReturnType<U[K]>> } }[What];

/** `covered`: the press put away a panel that lay over the map, as on a phone. What stands out from the map still counts; the ground under the panel does not. */
export function pick<U extends Under>(at: U, covered = false): Hit<U> | null {
  const got = (what: What, hit: unknown) => (hit == null ? null : ({ what, hit } as Hit<U>)), top = got('mark', at.mark()) ?? got('vehicle', at.vehicle()); if (top || covered) return top;
  const over = got('line', at.line()); if (over) return over;
  let best: What | null = null, hit: { dist: number } | null = null; for (const w of ['planned', 'building', 'tree'] as const) { const v = at[w]() as { dist: number } | null; if (v && (!hit || v.dist < hit.dist)) { best = w; hit = v; } } if (best) return got(best, hit);
  return got('name', at.name()) ?? got('course', at.course()) ?? got('trail', at.trail());
}

/** What is drawn, has a switch, and opens nothing when it is pressed, and why. An overlay opens nothing unless its list says what its card is: see `opens`. */
export const NOT_PRESSED: Record<string, string> = {
  traffic: 'simulated: no car is a thing one could tell of', lifts: 'found by search', runs: 'found by search', clouds: 'only drawn',
  radar: 'a picture on the land, with a key', wind: 'a picture on the land', warmth: 'a picture on the land, with a key', burned: 'a picture on the land, with a key',
};
/** What of a layer a press opens: undefined for one that nobody has decided about, which a test does not let pass. */
export function opens(l: Pick<Layer, 'id' | 'kinds' | 'events' | 'overlay' | 'pressed'>): What | null | undefined {
  if (l.overlay) return l.pressed ? 'line' : null; if (l.id in NOT_PRESSED) return null; if (l.id === 'trails') return 'trail'; if (l.id === 'golf') return 'course'; if (l.id === 'trees') return CITY.treelist ? 'tree' : null;   // a city without a list of its trees only draws them
  return l.kinds?.some((k) => MOVING.has(k)) ? 'vehicle' : l.kinds || l.events || PLACES.includes(l.id) ? 'mark' : undefined;
}
/** the layers of the outdoors file, whose places stand on the map as marks */
const PLACES = ['docks', 'wineries', 'breweries', 'cideries', 'distilleries', 'courts', 'markets', 'arenas', 'skateparks', 'camps', 'busstops', 'creeks', 'stay', 'farms', 'discgolf', 'dogparks', 'libraries', 'halls', 'schools', 'play'];
