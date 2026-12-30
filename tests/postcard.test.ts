import { readFileSync } from 'node:fs';
import { CITY } from '../shared/city.ts';
import { describe, expect, it } from 'vitest';
import { credits, small, address, cut, density, fileName, lines, picture, SIZE, when, type Form, type Words } from '../web/src/ui/postcard.ts';

const FORMS: Form[] = ['wide', 'upright'], w: Words = { name: 'Knox Mountain Park', area: 'Kelowna', light: '', at: Date.UTC(2026, 6, 15, 19, 5) };
describe('a postcard', () => {
  it('has room below the picture for its words', () => { for (const f of FORMS) { const s = SIZE[f], p = picture(f); expect(p.w).toBeLessThan(s.w); expect(s.h - s.m - p.h).toBe(s.foot); } });
  it('shows a part of the screen in its own shape, never beyond the edge', () => { for (const f of FORMS) for (const [a, b] of [[1280, 800], [390, 844], [844, 390]]) for (const mid of [undefined, 0, a]) { const c = cut(a, b, f, mid), p = picture(f); expect(c.w / c.h).toBeCloseTo(p.w / p.h, 6); expect(c.x).toBeGreaterThanOrEqual(0); expect(c.x + c.w).toBeLessThanOrEqual(a + 1e-6); expect(c.y).toBeGreaterThanOrEqual(0); expect(c.y + c.h).toBeLessThanOrEqual(b + 1e-6); expect(Math.min(Math.abs(c.w - a), Math.abs(c.h - b))).toBeLessThan(1e-6); } });
  it('asks for no larger a frame than the device may draw', () => { for (const f of FORMS) for (const [a, b] of [[1280, 800], [390, 844], [2560, 1440]]) { const k = density(a, b, cut(a, b, f).w, f, 3e6, 4096); expect(a * k * b * k).toBeLessThanOrEqual(3e6 + 1); expect(Math.max(a, b) * k).toBeLessThanOrEqual(4096); } });
  it('says the day and the hour, and calls a preview a preview', () => { expect(when(w)).toMatch(/15.*2026|2026.*15/); expect(when(w)).not.toMatch(/Preview/); expect(when({ ...w, light: 'dusk in winter snow, 16:40' })).toMatch(/^Preview of dusk in winter snow, 16:40\. Made /); expect(when({ ...w, past: true })).toMatch(/^Recorded /); expect(when({ ...w, year: 2003 })).toMatch(/wildfires up to 2003$/); });
  it('has a plain file name', () => { expect(fileName({ ...w, name: "Carr’s Landing / Été" }, 'wide')).toMatch(/^[a-z0-9-]+-carrs-landing-ete-2026-07-15-wide\.jpg$/); });
  it('breaks its lines, and ends with dots what has no room', () => { const by = (s: string) => s.length; expect(lines('one two three four', 9, by)).toEqual(['one two', 'three', 'four']); expect(lines('one two three four', 9, by, 2)).toEqual(['one two', 'three…']); expect(lines('Verylongwordindeed', 6, by, 1)).toEqual(['Veryl…']); expect(lines('', 5, by)).toEqual([]); });
  it('sends nothing: there is no request in it', () => { expect(readFileSync(new URL('../web/src/ui/postcard.ts', import.meta.url), 'utf8')).not.toMatch(/fetch\(|sendBeacon|XMLHttpRequest|WebSocket/); });
});

describe('what a review found', () => {
  it('writes the credits smaller where there are many, and leaves none out', () => { const by = (n: number) => (s: string) => (s.length * n) / 2, many = Array.from({ length: 60 }, (_, i) => `source${i}`).join(' '); expect(small('one two', 1700, 60, 22, by)).toMatchObject({ size: 22, l: ['one two'] }); const r = small(many, 1700, 60, 22, by); expect(r.size).toBeLessThan(22); expect((r.l.length - 1) * r.step + r.size * 0.8).toBeLessThanOrEqual(60); expect(r.l.join(' ')).toBe(many); });
  it('credits the lines that lie over the map, each once', () => { expect(credits(['City of Kelowna'], ['City of Kelowna, open data'])).toEqual(['City of Kelowna']); expect(credits(['© OpenStreetMap contributors', 'A city'], ['OpenStreetMap', 'BC Transit, open data'])).toEqual(['© OpenStreetMap contributors', 'A city', 'BC Transit, open data']); expect(credits(['A'])).toEqual(['A']); });
  const at = Date.UTC(2026, 11, 29, 20), made = Date.UTC(2026, 11, 30, 20);
  it('says that a recording is one, also in another light', () => { const s = when({ ...w, at, made, past: true, light: 'dusk, 17:36' }); expect(s).toMatch(/^Recorded .*29/); expect(s).toMatch(/shown in a preview of dusk, 17:36$/); });
  it('gives a preview the day on which it was made', () => { expect(when({ ...w, at, made, light: 'dusk, 17:36' })).toMatch(/Made .*30/); });
  it('leaves the visitor’s own position out of the picture, and puts it back after', () => { const e = readFileSync(new URL('../web/src/engine/engine.ts', import.meta.url), 'utf8'), m = readFileSync(new URL('../web/src/main.ts', import.meta.url), 'utf8'); expect(m).toContain("if (locate) en.unseen.push(locate['ring'])"); expect(m).toContain('en.unseen.push(hoodLine)'); const f = e.indexOf('for (const f of this.onFrame) f(dt, now)'), hide = e.indexOf('for (const o of this.unseen) o.visible = false'); expect(f).toBeGreaterThan(0); expect(hide).toBeGreaterThan(f); expect(m).toMatch(/tells: \(\) => .*rig\.pose.*rig\.goal/); });
  it('carries the address of the city, not of the machine it is made on', () => { expect(address('https://living-city.example/')).toBe('living-city.example'); expect(address('https://a.example/map/')).toBe('a.example/map'); if (CITY.postcard) expect(CITY.home).toMatch(/^https:/); });
});
