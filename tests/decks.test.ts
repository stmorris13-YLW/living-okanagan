import { describe, expect, it } from 'vitest';
import { deckAt, type DeckMeta } from '../web/src/engine/decks.ts';

/** a bridge 100 m long, due east, its middle 5 m north of its line, that climbs from 10 to 30 and comes down to 12 */
const d: DeckMeta = { line: [[1000, -200], [1100, -200]], middle: 5, half: 13, heights: [[0, 10], [40, 30], [100, 12]] };
describe('the deck of a bridge', () => {
  it('is as high as the bake says, along it, z counted south', () => { expect([0, 20, 40, 70, 100].map((s) => deckAt([d], 1000 + s, 200))).toEqual([10, 20, 30, 21, 12]); });
  it('is as wide as it is, about its middle', () => { expect([-7.9, 17.9].map((o) => deckAt([d], 1040, 200 - o))).toEqual([30, 30]); expect([-8.1, 18.1].map((o) => deckAt([d], 1040, 200 - o))).toEqual([null, null]); });
  it('ends where it ends, and is nowhere on a map without one', () => { expect(deckAt([d], 999, 200)).toBeNull(); expect(deckAt([d], 1101, 200)).toBeNull(); expect(deckAt(undefined, 1040, 200)).toBeNull(); expect(deckAt([], 1040, 200)).toBeNull(); });
  it('runs the other way too', () => { const b: DeckMeta = { ...d, line: [[1100, -200], [1000, -200]], middle: -5 }; expect(deckAt([b], 1100, 200)).toBe(10); expect(deckAt([b], 1060, 195)).toBe(30); expect(deckAt([b], 1060, 215)).toBeNull(); });
});
