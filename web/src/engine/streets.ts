/** What a street and a path are made of, by their numbers in ground.ts and tools/bake/bake.py (docs/SHARED-NUMBERS.md): footpath, service, street, avenue, highway, busway, kerbside, trail, cycleway. */
const WAYS = new Set([28, 29, 30, 31, 32, 39, 44, 46, 47]), PAVEMENT = 27;

/**
 * Where the streets begin in what a tile lays over its ground: a place in its list of corners `i`, or the end of it if there are none.
 * `a` holds four bytes a corner, the first of them what it is made of.
 *
 * A tile's streets and pavements reach a little over its edge. Drawn tile by tile, the pavement of one lies over the road of the next,
 * as a pale band across it. So the page draws every tile up to this place first, and the rest of every tile after that. The bake puts
 * what a tile holds in the order it is to be drawn: areas, pavements, then paths and streets and what runs over them.
 */
export function streetsFrom(a: Uint8Array, i: Uint16Array | Uint32Array): number {
  let from = i.length; const kind = (k: number) => a[i[k]! * 4]!;
  for (let k = i.length - 3; k >= 0; k -= 3) { const m = kind(k); if (m === PAVEMENT) break; if (WAYS.has(m)) from = k; }
  return from;
}
