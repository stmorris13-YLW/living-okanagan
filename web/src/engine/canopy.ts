/**
 * Plants the woods of a tile. The bake says only what grows in each 10 m cell (tools/bake/woods.py): one byte, 0 for
 * nothing, or 1 + a place in meta.json "canopy". From that every page grows the same trees in the same places, so a
 * mountainside of forest costs a few hundred bytes. They are drawn like the surveyed ones: [x, y, z, group * 1000 + dm].
 */
export interface Wood { /** share of the cells with a tree */ d: number; /** lowest and tallest, metres */ h: [number, number]; /** [group of tools/bake/solids.py TREE, share] */ mix: [number, number][]; /** how far a tree may stand from the middle of its cell, 0 to 1 */ j: number }

const N = 100, CELL = 10;
/** a repeatable number from 0 to 1 for a cell of the world, and a purpose */
export function chance(x: number, z: number, k: number): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(k, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245); h = Math.imul(h ^ (h >>> 16), 1597334677); return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
/** the cells of a tile in a shuffled order, so that the first part of a tile's trees is a thinner wood and not a corner of it */
let order: Uint16Array | null = null;
function shuffled(): Uint16Array {
  if (order) return order; const o = Uint16Array.from({ length: N * N }, (_, i) => i);
  for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(chance(i, 7, 91) * (i + 1)), t = o[i]; o[i] = o[j]; o[j] = t; } return (order = o);
}

/**
 * grid: 100 x 100 bytes, row 0 in the north; cx, cz: the middle of the tile; height(x, z): the ground above the sea;
 * base: what tile heights are counted from.
 */
export function plant(grid: Uint8Array, kinds: Wood[], cx: number, cz: number, height: (x: number, z: number) => number, base = 0): Int16Array {
  const out = new Int16Array(N * N * 4), x0 = cx - 500, z0 = cz - 500; let n = 0;
  for (const i of shuffled()) {
    const w = kinds[grid[i] - 1]; if (!w) continue; const c = i % N, r = (i / N) | 0, wx = Math.round(x0 / CELL) + c, wz = Math.round(z0 / CELL) + r;
    if (chance(wx, wz, 1) >= w.d) continue;
    const x = (c + 0.5 + (chance(wx, wz, 2) - 0.5) * w.j) * CELL - 500, z = (r + 0.5 + (chance(wx, wz, 3) - 0.5) * w.j) * CELL - 500;
    let t = chance(wx, wz, 4) * w.mix.reduce((s, m) => s + m[1], 0), g = w.mix[0][0]; for (const [k, s] of w.mix) { g = k; if ((t -= s) < 0) break; }
    const u = chance(wx, wz, 5), h = w.h[0] + (w.h[1] - w.h[0]) * (u * 0.6 + chance(wx, wz, 6) * 0.4);   // most stand near the middle height
    out[n] = Math.round(x * 16); out[n + 1] = Math.round((height(cx + x, cz + z) - base) * 16); out[n + 2] = Math.round(z * 16); out[n + 3] = g * 1000 + Math.min(350, Math.max(20, Math.round(h * 10))); n += 4;
  }
  return out.slice(0, n);
}
