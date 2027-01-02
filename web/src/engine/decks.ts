/**
 * The decks of bridges whose height the bake was told (meta.json "decks", from tools/bake/solids.py, `Deck`). The cars of the map drive on the road as it is drawn;
 * what is placed by the height of the ground, such as a bus, would go through the water under a bridge without this.
 */
export interface DeckMeta { /** one end and the other, metres east and north */ line: [[number, number], [number, number]]; /** how far to the left of that the middle of the deck is */ middle: number; /** half its width */ half: number; /** how far along, and how high above the sea */ heights: [number, number][] }

/** how high the deck is at a place, or null where no bridge is */
export function deckAt(decks: DeckMeta[] | undefined, x: number, z: number): number | null {
  for (const d of decks ?? []) {
    const [[ax, an], [bx, bn]] = d.line, L = Math.hypot(bx - ax, bn - an), ux = (bx - ax) / L, un = (bn - an) / L, px = x - ax, pn = -z - an, s = px * ux + pn * un, o = pn * ux - px * un;
    if (s < 0 || s > L || Math.abs(o - d.middle) > d.half) continue; const H = d.heights; let i = 0; while (i < H.length - 2 && H[i + 1][0] < s) i++;
    const [[s0, h0], [s1, h1]] = [H[i], H[i + 1]]; return h0 + (h1 - h0) * Math.max(0, Math.min(1, (s - s0) / (s1 - s0)));
  }
  return null;
}
