import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Tour } from '../../../web/src/live/tours.ts';
import { choices } from '../../../web/src/ui/first.ts';

const read = (f: string) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8')), { tours } = read('../static/city/tours/tours.json') as { tours: Tour[] }, city = read('../city.json');
const OURS = ['first-look', 'wine-country', 'ale-trail', 'january'], of = (id: string) => tours.find((t) => t.id === id)!, all = OURS.flatMap((id) => of(id).stops), said = (id: string) => of(id).stops.map((s) => s.t).join(' ');
const HOSTS = ['www.tourismkelowna.com', 'visitpenticton.com', 'bcaletrail.ca', 'www.bottleneckdrive.com', 'bcparks.ca'];

describe('the tours for visitors', () => {
  it('draw no line between stops, say when their pages were read, and claim no endorsement', () => {
    for (const id of OURS) { const t = of(id); expect(t.route, id).toBe(false); expect(t.path).toBeUndefined(); expect(t.read).toMatch(/^2\d{3}-\d\d-\d\d$/); expect(t.credit).toContain('not endorsed'); }
    expect(OURS.map((id) => of(id).stops.length)).toEqual([8, 7, 4, 8]);
  });
  it('link each stop to an official guide, and name the pages of its facts', () => {
    for (const s of all) { expect(s.from?.length, s.n).toBeGreaterThan(0); for (const [name, url] of s.from!) { expect(name.length).toBeGreaterThan(3); expect(HOSTS, url).toContain(new URL(url).host); } expect(s.from!.map((f) => f[1]), s.n).toContain(s.u); }
    expect(readFileSync(new URL('../registry/sources.json', import.meta.url), 'utf8')).toContain('"id": "visitor-guides"');
  });
  it('switch on the wineries and the breweries', () => { for (const s of of('wine-country').stops) expect(s.l, s.n).toEqual(['wineries']); for (const s of of('ale-trail').stops) expect(s.l, s.n).toEqual(['breweries']); });
  it('ask for a ride without drinking and driving, and give the age, at the first and the last stop', () => {
    for (const id of ['wine-country', 'ale-trail']) for (const s of [of(id).stops[0], of(id).stops.at(-1)!]) { expect(s.t, s.n).toMatch(/drinking and driving/); expect(s.t, s.n).toMatch(/\b19\b/); }
    for (const s of of('first-look').stops) if (s.n.includes('Wine Trail')) { expect(s.t).toMatch(/drinking and driving/); expect(s.t).toMatch(/\b19\b/); }
  });
  it('give no opening hours, prices, travel times or favourites, and pick out no maker by name', () => {
    for (const s of all) { expect(s.t, s.n).not.toMatch(/\$|\b\d{1,2}(:\d\d)? ?[ap]\.?m\b|\bminutes?\b|\b(an|\d+) hours?\b|\b(best|finest|favourite|must-see|award|famous|unforgettable)\b/i); expect(s.t.length, s.n).toBeLessThan(620); }
    // a word of a maker's name that is also a place, a grape or a plain word says nothing
    const makers = (read('../static/city/outdoors.json').makers as { n: string }[]).map((m) => m.n); for (const s of all) for (const n of makers) expect(s.t.toLowerCase().includes(n.toLowerCase()), `${s.n}: ${n}`).toBe(false);
  });
  it('give Myra Canyon its two tunnels, not the 22 of one guide', () => { expect(said('first-look')).toMatch(/over 18 bridges, .* and through two tunnels/); expect(said('first-look')).not.toContain('22'); });
  it('say so where a place has a season', () => { for (const n of ['Knox Mountain Park', 'Kalamalka Lake', 'Big White', 'Myra Canyon', 'The Naramata Bench', 'Penticton']) expect(of('first-look').stops.find((s) => s.n === n)!.t, n).toMatch(/season|winter|summer|spring|warm months|May/); });
});

describe('a first visit', () => {
  it('offers the visitor and the resident a tour that is there, chosen by its id', () => {
    const l = choices(city.first.tours, tours); expect(l.map((c) => [c.says, c.tour.id])).toEqual([['I’m visiting', 'first-look'], ['I live here', 'valley-now']]); expect(city.first.day).toBe(true);
  });
});
