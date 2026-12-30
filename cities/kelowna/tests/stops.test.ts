import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { byId, idOf, Search, shown, type Thing } from '../../../web/src/ui/search.ts';
import { byDay, NEAR, NEAREST, often, rides, size, Stops, type StopsFile } from '../../../web/src/live/stops.ts';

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
  it('tells a place its nearest stop, and one with far more buses if that is near too', () => {
    const S = new Stops(); expect(S.near(0, 0)).toBeNull(); S.file = { ...F, land: [] }; let two = 0, none = 0; expect(S.near(0, 90e3)).toBeNull();
    for (let x = -20e3; x < 20e3; x += 370) for (let y = -10e3; y < 10e3; y += 410) {
      const b = S.near(x, -y, '2026-12-30'), d = F.stops.map((s) => Math.hypot(s[2] - x, s[3] - y)), m = Math.min(...d); if (!b) { none++; expect(m).toBeGreaterThan(NEAREST); continue; }
      expect(b.stops[0].m).toBeCloseTo(m, 6); expect(b.title).toBe(m <= NEAR ? 'Near a bus' : 'Nearest bus stop'); expect(b.from.every(([n, u]) => /BC Transit \(timetable read \d{4}-\d\d-\d\d\)$/.test(n) && /^https:/.test(u!))).toBe(true);
      const n = (at: { n: string; x: number; z: number }) => F.stops.find((s) => s[1] === at.n && s[2] === at.x && s[3] === -at.z)![4][0][3]; if (b.stops[1]) { two++; expect(b.stops[1].m).toBeLessThanOrEqual(NEAR); expect(n(b.stops[1].at)).toBeGreaterThanOrEqual(2 * n(b.stops[0].at)); }
    }
    expect(two).toBeGreaterThan(20); expect(none).toBeGreaterThan(1000);
    const q = F.stops.find((s) => s[1] === 'Queensway Exchange Bay C')!; expect(S.near(q[2], -q[3], '2026-12-30')!.stops[0]).toMatchObject({ m: 0, say: expect.stringMatching(/by route 1, Monday to Thursday from 7:00 to 19:00/) }); expect(S.near(q[2], -q[3], '2027-06-01')!.stops[0].say).toBe('The timetable read here ended on 24 April 2027.');
  });
  it('says nothing of the bus on reserve land, in the towns too', () => {
    const S = new Stops(); S.file = F; expect(F.land.length).toBeGreaterThan(3); let n = 0; const b = JSON.parse(readFileSync(new URL('../static/city/stops.json', import.meta.url), 'utf8')) as StopsFile; const T = new Stops(); T.file = { ...b, land: [] };
    for (const p of F.land) for (let i = 0; i < p.length; i += 2) for (const [dx, dy] of [[40, 0], [-40, 0], [0, 40], [0, -40]]) if (T.near(p[i] + dx, -(p[i + 1] + dy)) && !S.near(p[i] + dx, -(p[i + 1] + dy))) n++; expect(n).toBeGreaterThan(20);
  });
  it('names no stop within the outlines of that land: not in the search, so not in a link, and not on the card of a place', () => {
    const inside = (p: number[], x: number, y: number) => { let on = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > y !== p[j + 1] > y && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) on = !on; return on; };
    const S = new Stops(); S.file = F; const quiet = F.stops.filter((s) => F.land.some((p) => inside(p, s[2], s[3]))), names = new Set(quiet.map((s) => `${s[1]} ${s[2]} ${-s[3]}`)); expect(quiet.length).toBeGreaterThan(50);
    expect(S.poi()).toHaveLength(F.stops.length - quiet.length); expect(S.poi().some((p) => names.has(`${p.n} ${p.x} ${p.z}`))).toBe(false); expect(S.spots()).toHaveLength(F.stops.length);   // their marks are as they were
    let none = 0; for (const s of quiet) for (const [dx, dy] of [[300, 0], [-300, 0], [0, 300], [0, -300], [60, 0], [-60, 0]]) { const b = S.near(s[2] + dx, -(s[3] + dy), '2026-12-30'); if (!b) none++; else for (const q of b.stops) expect(names.has(`${q.at.n} ${q.at.x} ${q.at.z}`)).toBe(false); } expect(none).toBeGreaterThan(50);
    expect(S.near(quiet[0][2], -quiet[0][3], '2026-12-30')).toBeNull();   // the nearest is one of them: another would not be the nearest
  });
  it('says nothing of the bus where a place has no one point', () => {
    for (const k of ['Winery', 'Public school', 'Hill park', 'Mountain park', 'Trailhead', 'Park by the lake', 'Lake and regional park']) expect(rides({ k }), k).toBe(k !== 'Lake and regional park'); for (const k of ['Hill', 'Mountain', 'Extinct volcano', 'Water', 'Street', 'Trail, 1.1 km', 'Trail along the creeks', 'Ecological reserve', 'Motor race, each May', 'Wineries along Boucherie Road']) expect(rides({ k }), k).toBe(false);
    expect(rides({ k: 'Bus stop', sort: 'stop' })).toBe(false); expect(rides({ k: 'Neighbourhood', sort: 'area' })).toBe(false); expect(rides({ k: 'x', id: 'trail:4' })).toBe(false);
  });
  it('says days that are alike once', () => { expect(byDay(['71', '71', '43', '33'])).toBe('71 Mon to Fri, 43 Sat, 33 Sun'); expect(byDay(['5', '5', '5', '5'])).toBe('5 every day'); expect(byDay(['5', '7', 'none', 'none'])).toBe('5 Mon to Thu, 7 Fri, none Sat to Sun'); });
  it('says how often the best route comes, and never adds two up', () => {
    expect(often(['8', 'x', [71, 71, 43, 33], 48])).toBe('A bus about every 15 minutes by route 8, Monday to Thursday from 7:00 to 19:00.'); expect(often(['22', 'x', [15, 15, 12, 9], 10])).toMatch(/^A bus about every 70 minutes/); expect(often(['61', 'x', [5, 5, 0, 0], 1])).toMatch(/^1 bus by route 61/); expect(often(['15', 'night', [2, 2, 2, 0], 0])).toBeNull(); expect(often(undefined)).toBeNull();
  });
  it('tells the longest wait instead of an even number of minutes where buses run at the peaks only', () => {
    expect(often(['4', 'x', [11, 11, 0, 0], 10, [527, 922]])).toBe('10 buses by route 4, Monday to Thursday from 7:00 to 19:00, none between 8:47 and 15:22.'); expect(often(['4', 'x', [9, 9, 0, 0], 9, [0, 600]])).toMatch(/, none before 10:00\.$/); expect(often(['4', 'x', [9, 9, 0, 0], 9, [960, 0]])).toMatch(/, none after 16:00\.$/);
    const l = F.stops.filter((s) => /^K\.L\.O\. Rd at Benvoulin Rd West/.test(s[1])).flatMap((s) => s[4].filter((x) => x[0] === '4')); expect(l).toHaveLength(2); for (const x of l) expect(often(x)).toMatch(/none between 8:\d\d and 15:\d\d/);
  });
  it('names the days of a route that does not run on all of Monday to Thursday', () => {
    const l = F.stops.flatMap((s) => s[4].filter((x) => x[0] === '50').map((x) => x[5])); expect(l.length).toBeGreaterThan(5); expect(new Set(l)).toEqual(new Set(['Mon and Wed'])); const S = new Stops(); S.file = F; const c = S.card(F.stops.findIndex((s) => s[1] === 'Penticton General Hospital' && s[4].length === 1))!.card!();
    expect(c.text).toBe('1 bus by route 50, on Mon and Wed only, from 7:00 to 19:00.'); expect(Object.fromEntries(c.rows!)).toMatchObject({ 'Route 50': 'Princeton: 1 on Mon and Wed only, 1 Fri, none Sat to Sun', 'First and last': '12:20 to 12:20 on Mon and Wed only, 12:20 to 12:20 Fri, none Sat to Sun' });
  });
  const things = () => { const S = new Stops(); S.file = F; return S.poi().map((p): Thing => ({ n: p.n, k: p.k, s: p.s, sort: p.sort!, key: p.key, x: p.x, z: p.z, w: 0.5, also: [[p.also!, 0.8]], open() {} })); };
  it('gives each stop a name that lasts: its system and its number there, whatever its place in the list', () => {
    const l = things(), ids = l.map(idOf); expect(new Set(ids).size).toBe(l.length); for (const id of ids) expect(id).toMatch(/^stop:(kelowna|vernon|south-okanagan-similkameen)-\d{6}$/);
    const turned = [...l].reverse(); for (const [i, id] of ids.entries()) if (i % 50 === 0) expect(byId(id, turned)).toBe(l[i]); expect(byId('stop:kelowna-000000', l)).toBeNull();
  });
  it('are found by name and by number, and those of one name are told apart', () => {
    const l = things(), s = new Search(); s.learn(l); const rows = shown(s.find('downtown exchange').hits, 14).rows.filter((r) => r.t.n === 'Downtown Exchange'); expect(rows).toHaveLength(7); expect(new Set(rows.map((r) => r.s)).size).toBe(7);
    const t = l.find((q) => q.n === 'Rutland Exchange Bay D')!; expect(s.find(t.key!.split('-').pop()!).hits[0].t.n).toBe(t.n); expect(shown([{ t, score: 1, off: 0 }], 1).rows[0].s).toMatch(/^Bus stop · route 8, University - To UBCO.* · \d{6}$/); expect(s.comparable(t)).toBe(false);
  });
  it('makes a card that names the system and the timetable, and says when that has run out', () => {
    const S = new Stops(); S.file = F; const i = F.stops.findIndex((s) => s[1] === 'Rutland Exchange Bay D'), p = S.card(i, '2027-01-10')!, c = p.card!(); expect(p.k).toBe('Bus stop · Kelowna Regional'); expect(c.site).toBe('https://www.bctransit.com/kelowna/');
    expect(Object.fromEntries(c.rows!)).toMatchObject({ 'Route 8': 'University - To UBCO: 71 Mon to Fri, 43 Sat, 33 Sun', Timetable: '27 December 2026 to 24 April 2027' }); expect(c.text).toBe('A bus about every 13 minutes by route 8, Monday to Thursday from 7:00 to 19:00.'); expect(c.open).toMatch(/Holidays differ/); expect(S.card(i, '2027-04-25')!.card!().open).toMatch(/ended on 24 April 2027/);
    expect(Object.fromEntries(c.rows!)['Stop number']).toBe(F.stops[i][6]); expect(S.spots()).toHaveLength(F.stops.length); expect(size(F.stops[i])).toBe(11); expect(S.card(99999)).toBeNull();
  });
});
