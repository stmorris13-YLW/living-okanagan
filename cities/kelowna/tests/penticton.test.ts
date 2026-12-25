// Penticton's landmarks: the ten the user agreed to, each at its place with a card that says where it is from, and the views that lead to them.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { City } from '../../../shared/city.ts';

const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const city = JSON.parse(read('../city.json')) as City, list = read('../../../docs/PENTICTON-LANDMARKS.md');
/** the names on the map, in the order of the list */
const TEN = ['PENTICTON sign', 'SS Sicamous', 'The Peach', 'Gyro Bandshell', 'Ikeda Japanese Garden', 'Penticton Post Office', "St. Saviour's Anglican Church", 'Ellis and Shatford Schools', 'Kettle Valley Railway Station', 'Leir House'];
const cards = TEN.map((n) => { const l = city.landmarks!.filter((m) => m.name === n); expect(l, n).toHaveLength(1); return l[0]!; });

describe("Penticton's landmarks", () => {
  it('stand where the agreed list has them', () => {
    const at = [...list.matchAll(/^\| \d+ \| .+? \| (-?\d+), (\d+)/gm)].map((m) => [+m[1]!, -m[2]!]); expect(at).toHaveLength(10); expect(cards.map((c) => c.at)).toEqual(at);
  });
  it('have a card with a text and a source of their own, which the list names too', () => {
    for (const c of cards) { expect(c.about!.length, c.name).toBeGreaterThan(80); expect(c.link![1], c.name).toMatch(/^https:\/\/www\.(penticton|sssicamous)\.ca\/./); expect(list.includes(`(${c.link![1]})`), c.name).toBe(true); }
    expect(new Set(cards.map((c) => c.link![1])).size).toBe(10);
  });
  it('say so where the shape on the map is in part our own reading', () => { for (const n of ['PENTICTON sign', 'SS Sicamous', 'The Peach']) expect(cards[TEN.indexOf(n)]!.about, n).toMatch(/our own reading/); });
  it('are led to by three views', () => { for (const n of ['PENTICTON sign', "Penticton's lakefront", 'Skaha Beach']) expect(city.places!.filter(([p]) => p === n), n).toHaveLength(1); });
});
