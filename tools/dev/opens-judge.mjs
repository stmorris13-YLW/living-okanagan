/**
 * Whether a map that was opened is one: what tools/dev/opens.mjs saw, and what is wrong with it. Kept apart so that a test can hold it.
 * An empty list means that it opened.
 */
/** Files a city need not have: the page asks, and is told that there are none. */
export const MAY_LACK = ['future/meta.json', 'past/maps.json', 'years/meta.json', 'r/meta.json', 'r/wiki.json'];
/** Fewer tiles than this are no city, a picture with fewer colours is no picture, and neither is one with one colour on more of it than this is no picture. */
export const LEAST = { tiles: 20, colours: 24, oneColour: 0.9 };

/** @param want what the city's tiles.env asks for: { city, map } */
export function wrong(seen, want) {
  if (seen.fallback) return [`the page does not run: ${seen.fallback}`];
  if (!seen.started) return [`the page did not start within ${seen.waited} s`, ...seen.errors.map((e) => `error on the page: ${e}`)];
  const l = [], some = (a, n = 5) => a.slice(0, n).join(', ') + (a.length > n ? ` and ${a.length - n} more` : '');
  if (seen.city !== want.city) l.push(`the map is of ${seen.city}, not of ${want.city}`);
  if (want.map && seen.map !== want.map) l.push(`the map is ${seen.map}, and tiles.env asks for ${want.map}`);
  const files = [...new Set(seen.refused)].filter((f) => !MAY_LACK.some((m) => f.split(' ').at(-1) === `/city/${m}`)); if (files.length) l.push(`files that did not come: ${some(files)}`);
  if (seen.failed.length) l.push(`tiles that could not be used: ${some(seen.failed)}`);
  if (!seen.whole) l.push(`the view was not whole after ${seen.waited} s`);
  if (seen.tiles < LEAST.tiles) l.push(`only ${seen.tiles} tiles in the view`);
  const none = [['g', 'ground and streets'], ['b', 'buildings']].filter(([k]) => !seen.kinds[k]).map(([, n]) => n); if (none.length) l.push(`nothing close up of: ${none.join(', ')}`);
  if (!seen.heights && !seen.failed.length) l.push('the full heights of the ground did not come');
  if (seen.colours < LEAST.colours || seen.oneColour > LEAST.oneColour) l.push(`the picture is all but empty: ${seen.colours} colours, one of them on ${Math.round(seen.oneColour * 100)} % of it`);
  return [...l, ...[...new Set(seen.errors)].slice(0, 5).map((e) => `error on the page: ${e}`)];
}
