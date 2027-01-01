// Four places for the winter, and the tour of the valley in January (Q144). visitors.test.ts holds the tour to the rules of the other visitor tours.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { toLat, toLon, toX, toZ } from '../../../shared/geo.ts';
import { CITY } from '../../../shared/city.ts';
import type { Tour } from '../../../web/src/live/tours.ts';

const card = (n: string) => { const l = CITY.landmarks!.filter((m) => m.name === n); expect(l, n).toHaveLength(1); return l[0]!; };
const tour = (JSON.parse(readFileSync(new URL('../static/city/tours/tours.json', import.meta.url), 'utf8')).tours as Tour[]).find((t) => t.id === 'january')!;

it('each of the four stands where its open record has it', () => {
  // City of Kelowna, address points (each at the edge of its building, and the mark on it); Province, recreation site REC4567. Read on 1 January 2027
  for (const [n, lat, lon, off] of [['Kelowna Community Theatre', 49.889273, -119.496316, 35], ['Kelowna Visitor Centre', 49.887526, -119.498303, 10], ['Kelowna Nordic', 49.779784, -119.170534, 10]] as const) {
    const [x, y] = card(n).at; expect(Math.hypot(toX(lon) - x, -toZ(lat) - y), n).toBeLessThan(off);
  }
  // no open record of the centre's own place was found: the mark is at the car park where the road named after the lake ends, and the card says so
  const s = card('Sovereign Lake Nordic Centre'); expect(s.about).toMatch(/car park where Sovereign Lake Road ends, not at the lodge/); expect(Math.hypot(s.at[0] - 28189, s.at[1] - 52340)).toBeLessThan(700);
});
it('the cards give no price, opening hours or day, and the three places to ski share one kind, so that one search finds them', () => {
  for (const n of ['Kelowna Community Theatre', 'Kelowna Visitor Centre', 'Kelowna Nordic', 'Sovereign Lake Nordic Centre']) expect(card(n).about, n).not.toMatch(/\$|\b\d{1,2}(:\d\d)? ?[ap]\.?m\b|\b20\d\d\b/i);
  expect(CITY.landmarks!.filter((m) => m.kind === 'Cross-country ski trails').map((m) => m.name).sort()).toEqual(['Kelowna Nordic', 'Sovereign Lake Nordic Centre', 'Telemark']);
});
it('each stop of January leads to a place with a card, or to marks it switches on', () => {
  const near: Record<string, [string, number] | string[]> = { 'Skating at Stuart Park': ['Stuart Park Ice Rink', 30], 'Big White': ['lifts', 'runs'], 'Kelowna Nordic': ['Kelowna Nordic', 30], 'Myra Canyon on snowshoes': ['Myra-Bellevue Provincial Park', 9000], Telemark: ['Telemark', 30], 'Wine country in winter': ['wineries'], 'SilverStar and Sovereign Lake': ['SilverStar', 2500], 'Indoors, downtown': ['Kelowna Community Theatre', 30] };
  expect(tour.stops.map((s) => s.n)).toEqual(Object.keys(near));
  for (const s of tour.stops) { const q = near[s.n]!; if (typeof q[1] !== 'number') { expect(s.l, s.n).toEqual(q); continue; } const [x, y] = card(q[0] as string).at; expect(Math.hypot(toX(s.at![1]) - x, -toZ(s.at![0]) - y), s.n).toBeLessThan(q[1]); }
  expect([toLat(0), toLon(0)]).toEqual([CITY.center.lat, CITY.center.lon]);
});
it('names no dated event, which would stand there long after it is over, and keeps the word on drinking and driving', () => {
  const said = tour.stops.map((s) => s.t).join(' '); expect(said).not.toMatch(/festival|\b20\d\d\b|January \d/i); expect(tour.stops.find((s) => s.l?.includes('wineries'))!.t).toMatch(/drinking and driving\. In BC you must be 19 or older/);
});
