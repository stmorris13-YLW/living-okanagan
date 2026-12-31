// The first visit (web/src/ui/first.ts): what someone new is offered, and the light of day after dark.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { check, CITY, cityFiles } from '../shared/city.ts';
import { choices, firstCard } from '../web/src/ui/first.ts';
import { dark, seeDay } from '../web/src/ui/hours.ts';
import { hourIn } from '../web/src/ui/dom.ts';
import { sunMoon } from '../web/src/engine/sky.ts';
import { Clock } from '../web/src/ui/clock.ts';
import type { Tour } from '../web/src/live/tours.ts';

// as much of a page as the card needs: there is no browser here
class El {
  kids: (El | string)[] = []; attrs: Record<string, string> = {}; className = ''; tabIndex = 0; on: Record<string, (e: object) => void> = {}; private said = '';
  constructor(public tag: string) {}
  append(...l: (El | string)[]) { this.kids.push(...l); } setAttribute(k: string, v: string) { this.attrs[k] = v; } addEventListener(k: string, f: (e: object) => void) { this.on[k] = f; }
  get textContent(): string { return this.said || this.kids.map((q) => (typeof q === 'string' ? q : q.textContent)).join(''); } set textContent(v: string) { this.said = v; }
  all(tag: string): El[] { return this.kids.flatMap((k) => (typeof k === 'string' ? [] : [...(k.tag === tag ? [k] : []), ...k.all(tag)])); }
}
const DAY = Date.UTC(2026, 11, 30, 19), noonish = DAY + (12.8 - hourIn(DAY)) * 3600e3, late = DAY + (22 - hourIn(DAY)) * 3600e3;
const clock = (t: number) => new Clock({ now: () => t, entities: new Map() } as any, {} as any, {} as any);
const tour = (id: string, n = 3) => ({ id, title: `Tour ${id}`, about: '', credit: '', stops: Array.from({ length: n }, () => ({})) }) as unknown as Tour;
const first = CITY.first;
beforeAll(() => { vi.stubGlobal('Node', El); vi.stubGlobal('document', { createElement: (t: string) => new El(t) }); vi.stubGlobal('fetch', async () => ({ json: async () => ({ from: 0, to: 0, frames: 0 }) })); });
afterAll(() => { CITY.first = first; vi.unstubAllGlobals(); });

describe('what someone new is offered', () => {
  const L = [tour('fires'), tour('now', 8), tour('look')], W = [{ says: 'I visit', id: 'look' }, { says: 'I live here', id: 'now' }];
  it('is chosen by the id of a tour, wherever it stands in the list, and only when it is there', () => {
    expect(choices(W, L).map((c) => c.tour.id)).toEqual(['look', 'now']); expect(choices(W, [...L].reverse()).map((c) => c.tour.id)).toEqual(['look', 'now']); expect(choices(W, L.slice(0, 2)).map((c) => c.says)).toEqual(['I live here']); expect(choices(W, [])).toEqual([]); expect(choices(undefined, L)).toEqual([]);
  });
  it('is a button each, and one to look around alone; Escape is that too', () => {
    CITY.first = { tours: W }; const said: (string | null)[] = [], c = firstCard(choices(W, L), clock(noonish), (id) => said.push(id)).el as unknown as El, b = c.all('button');
    expect(b.map((q) => q.textContent)).toEqual(['I visit Tour: Tour look, 3 stops', 'I live here Tour: Tour now, 8 stops', 'Look around by myself']); for (const q of b) q.on.click({}); c.on.keydown({ key: 'Escape', stopPropagation() {} }); c.on.keydown({ key: 'a', stopPropagation() {} }); expect(said).toEqual(['look', 'now', null, null]);
    expect(c.attrs['aria-label']).toBeTruthy(); expect(c.tabIndex).toBe(-1);
  });
});
describe('the light of day after dark', () => {
  const card = (c: Clock, day = true) => { CITY.first = { tours: [], day }; const f = firstCard([], c, () => {}); c.onChange.push(f.turned); return f.el as unknown as El; };
  it('is offered only after dark, and only where the city says so', () => { expect(dark(clock(late))).toBe(true); expect(dark(clock(noonish))).toBe(false); expect(card(clock(late)).all('button')).toHaveLength(2); expect(card(clock(noonish)).all('button')).toHaveLength(1); expect(card(clock(late), false).all('button')).toHaveLength(1); });
  it('is a preview that says so, leaves live time alone, and is put back by the same button', () => {
    const c = clock(late), e = card(c), b = e.all('button')[1], says = () => e.all('p').at(-1)!; expect(b.textContent).toBe('See it by day'); expect(says().textContent).toContain('dark'); expect(says().attrs.role ?? (says() as unknown as { role?: string }).role).toBe('status');
    b.on.click({}); expect(c.isLive).toBe(true); expect(c.now()).toBe(late); expect(sunMoon(c.lightTime()).sun.alt).toBeGreaterThan(10); expect(b.textContent).toBe('Back to now'); expect(says().textContent).toMatch(/preview/i);
    b.on.click({}); expect(c.lightOffset).toBeNull(); expect(c.lightTime()).toBe(late); expect(b.textContent).toBe('See it by day'); expect(says().textContent).toContain('dark');
  });
  it('is the preview of the Time drawer: the season stays', () => { const c = clock(late); c.preview = 'autumn'; seeDay(c); expect(c.preview).toBe('autumn'); expect(c.lightOffset).not.toBeNull(); });
});
describe('the setting', () => {
  const file = (first: unknown, more: object = {}) => () => check({ ...cityFiles(CITY.id), first, ...more }, CITY.id);
  it('is checked', () => {
    const ok = [{ says: 'I visit', id: 'a-look' }]; expect(file({ tours: ok })).not.toThrow(); expect(file({ tours: ok, day: true }, { hours: true })).not.toThrow(); expect(file({ tours: ok, day: true }, { hours: false })).toThrow('hours');
    for (const bad of [{}, { tours: [] }, { tours: [{ says: '', id: 'a' }] }, { tours: [{ says: 'x', id: 'A b' }] }, { tours: ok, day: 'yes' }]) expect(file(bad), JSON.stringify(bad)).toThrow('"first"');
  });
});
