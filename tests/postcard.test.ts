import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cut, density, fileName, lines, picture, SIZE, when, type Form, type Words } from '../web/src/ui/postcard.ts';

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
