import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { byDay, often, size, Stops, type StopsFile } from '../../../web/src/live/stops.ts';

const F = JSON.parse(readFileSync(new URL('../static/city/stops.json', import.meta.url), 'utf8')) as StopsFile, at = (sys: number, name: RegExp, route: string) => F.stops.filter((s) => s[0] === sys && name.test(s[1])).flatMap((s) => s[4].filter((l) => l[0] === route).map((l) => l[2]));

describe('the bus stops of the valley', () => {
  // read on BC Transit's own pages on 29 December 2026: docs/BUS-SERVICE.md, "The ten stops". Two pages have a few more, marked "only on Fridays"
  it.each<[number, RegExp, string, number[]]>([
    [0, /^Queensway Exchange Bay C$/, '1', [42, 42, 32, 16]], [0, /^Rutland Exchange Bay D$/, '8', [71, 71, 43, 33]], [0, /^Boucherie Mountain Exchange Bay A$/, '97', [68, 70, 38, 32]], [0, /^Westbank Exchange Bay C$/, '22', [15, 15, 12, 9]], [0, /Berry Exc$/, '23', [41, 41, 29, 15]],
    [1, /^Downtown Exchange$/, '9', [31, 35, 25, 18]], [1, /^Downtown Exchange$/, '1', [12, 12, 10, 5]], [1, /^Learmouth & Park$/, '61', [5, 5, 0, 0]], [2, /^Wharton at Kelly$/, '30', [5, 5, 5, 0]], [2, /^Warren & Atkinson \(Cherry Lane\)$/, '5', [24, 24, 20, 4]],
  ])('agrees with the timetable, system %i, %s, route %s', (sys, name, route, days) => expect(at(sys, name, route)).toContainEqual(days));
  it('is whole: three systems with their dates, each stop on the map with at least one bus and its first and last', () => {
    expect(F.systems.map((s) => s.n)).toEqual(['Kelowna Regional', 'Vernon Regional', 'South Okanagan-Similkameen']); expect(F.stops.length).toBeGreaterThan(1400);
    for (const s of F.systems) { expect(s.from < F.days[0] && F.days[3] <= s.to).toBe(true); expect(s.u).toMatch(/^https:\/\/www\.bctransit\.com\//); }
    for (const [sys, n, x, y, lines, ends] of F.stops) { expect(F.systems[sys], n).toBeTruthy(); expect(Math.abs(x) < 80e3 && Math.abs(y) < 80e3).toBe(true); expect(lines.length).toBeGreaterThan(0); for (let i = 0; i < 4; i++) expect(!!ends[i], `${n} ${i}`).toBe(lines.some((l) => l[2][i] > 0)); }
  });
  it('says days that are alike once', () => { expect(byDay(['71', '71', '43', '33'])).toBe('71 Mon to Fri, 43 Sat, 33 Sun'); expect(byDay(['5', '5', '5', '5'])).toBe('5 every day'); expect(byDay(['5', '7', 'none', 'none'])).toBe('5 Mon to Thu, 7 Fri, none Sat to Sun'); });
  it('says how often the best route comes, and never adds two up', () => {
    expect(often(['8', 'x', [71, 71, 43, 33], 48])).toBe('A bus about every 15 minutes by route 8, Monday to Thursday from 7:00 to 19:00.'); expect(often(['22', 'x', [15, 15, 12, 9], 10])).toMatch(/^A bus about every 70 minutes/); expect(often(['61', 'x', [5, 5, 0, 0], 1])).toMatch(/^1 bus by route 61/); expect(often(['15', 'night', [2, 2, 2, 0], 0])).toBeNull(); expect(often(undefined)).toBeNull();
  });
  it('makes a card that names the system and the timetable, and says when that has run out', () => {
    const S = new Stops(); S.file = F; const i = F.stops.findIndex((s) => s[1] === 'Rutland Exchange Bay D'), p = S.card(i, '2027-01-10')!, c = p.card!(); expect(p.k).toBe('Bus stop · Kelowna Regional'); expect(c.site).toBe('https://www.bctransit.com/kelowna/');
    expect(Object.fromEntries(c.rows!)).toMatchObject({ 'Route 8': 'University - To UBCO: 71 Mon to Fri, 43 Sat, 33 Sun', Timetable: '27 December 2026 to 24 April 2027' }); expect(c.text).toBe('A bus about every 13 minutes by route 8, Monday to Thursday from 7:00 to 19:00.'); expect(c.open).toMatch(/Holidays differ/); expect(S.card(i, '2027-04-25')!.card!().open).toMatch(/ended on 24 April 2027/);
    expect(S.spots()).toHaveLength(F.stops.length); expect(size(F.stops[i])).toBe(11); expect(S.card(99999)).toBeNull();
  });
});
