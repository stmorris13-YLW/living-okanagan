// Vernon's landmarks: those of the agreed list that are ready, each at its place with a card that says where it is from, and the views that lead to them.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cityFiles, type City } from '../../../shared/city.ts';

const city = cityFiles('kelowna') as City, list = readFileSync(new URL('../../../docs/VERNON-LANDMARKS.md', import.meta.url), 'utf8');
/** the names on the map, by their number in the list */
const CARDS: Record<number, string> = {
  1: 'Vernon Courthouse', 2: 'Polson Park', 3: 'Vernon Train Station', 4: 'Rattlesnake Point', 5: 'St. James Catholic Church', 6: 'Okanagan Science Centre', 7: 'Luc Girouard Cabin', 8: 'Okanagan Landing Station House',
  9: 'Grey Canal Trail', 10: 'Bank of Commerce', 11: 'Downtown murals', 12: 'Powerhouse Theatre', 13: "Saint Mary's Ukrainian Orthodox Church", 16: 'Kal Beach', 19: 'Davison Orchards',
};
const card = (n: string) => city.landmarks!.filter((m) => m.name === n), cards = Object.entries(CARDS).map(([i, n]) => { expect(card(n), n).toHaveLength(1); return [+i, card(n)[0]!] as const; });
const rows = new Map([...list.matchAll(/^\| (\d+) \| (.+?) \| (-?\d+), (-?\d+) \|/gm)].map((m) => [+m[1]!, { name: m[2]!, at: [+m[3]!, -m[4]!] }]));

describe("Vernon's landmarks", () => {
  it('stand where the agreed list has them', () => { expect(rows.size).toBe(19); for (const [i, c] of cards) expect([c.name, c.at]).toEqual([c.name, rows.get(i)!.at]); });
  it('say what the list says, with the source it names', () => {
    for (const [, c] of cards) { expect(list.includes(`"${c.about}"`), c.name).toBe(true); expect(c.link![1], c.name).toMatch(/^https:\/\//); expect(list.includes(`(${c.link![1]})`), c.name).toBe(true); }
    expect(new Set(cards.map(([, c]) => c.link![1])).size).toBe(cards.length);
  });
  it('leave out those that wait for a word from the communities', () => {
    for (const [i, r] of rows) if (r.name.includes('(waits')) { expect(CARDS[i], r.name).toBeUndefined(); expect(card(r.name.replace(/ \(waits.*/, '')), r.name).toHaveLength(0); }
  });
  it('are led to by three views', () => { for (const n of ['Downtown Vernon', 'Rattlesnake Point', 'Okanagan Landing']) expect(city.places!.filter(([p]) => p === n), n).toHaveLength(1); });
});
