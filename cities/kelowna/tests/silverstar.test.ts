import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CITY } from '../../../shared/city.ts';
import { hillOf, turning, type Lift } from '../../../web/src/live/ski.ts';

const lift = (n: string, x: number, north: number): Lift => ({ n, k: 'chair_lift', s: 4, v: 5, gap: 30, p: [[x, north, 1600], [x + 500, north, 1800]], t: [], timed: true });
const BW = lift('Ridge Rocket Express', 40500, -18000), SS = lift('Comet Express', 32388, 52383), QUEEN = lift('Silver Queen', 30884, 52167), GONDOLA = lift("Lara's Gondola", 40950, -18650);
/** British Columbia keeps seven hours behind UTC all year since March 2026 */
const on = (l: Lift, t: string) => turning(l, Date.parse(t + '-07:00'));

describe('SilverStar and Big White', () => {
  it('are two hills, and each lift belongs to its own', () => {
    expect(Array.isArray(CITY.ski) && CITY.ski.length).toBe(2); expect(hillOf(40340, -15930)).not.toBe(hillOf(31109, 53669));
    expect(hillOf(BW.p[0][0], BW.p[0][1])?.season[0]).toBe('2026-12-03'); expect(hillOf(SS.p[0][0], SS.p[0][1])?.season[0]).toBe('2026-12-12');
  });
  it('Big White keeps the season and the hours it had', () => {
    expect([on(BW, '2026-12-03T09:15'), on(BW, '2026-12-03T09:14'), on(BW, '2027-02-10T15:59'), on(BW, '2027-02-10T16:00'), on(BW, '2026-12-26T18:00')]).toEqual([true, false, true, false, false]);
    expect([on(GONDOLA, '2026-12-26T07:45'), on(GONDOLA, '2026-12-26T21:59'), on(GONDOLA, '2026-12-26T22:00')]).toEqual([true, true, false]);
  });
  it('SilverStar opens on 12 December, half an hour earlier from February, and lights the Silver Queen on its nights', () => {
    expect([on(SS, '2026-12-11T12:00'), on(SS, '2026-12-12T09:00'), on(SS, '2027-01-31T08:30'), on(SS, '2027-02-01T08:30'), on(SS, '2027-02-01T15:30'), on(SS, '2027-04-05T12:00')]).toEqual([false, true, false, true, false, false]);
    expect([on(QUEEN, '2026-12-26T20:00'), on(QUEEN, '2026-12-29T20:00'), on(QUEEN, '2027-01-05T20:00'), on(SS, '2026-12-26T20:00')]).toEqual([true, true, false, false]);
  });
  it('has the same three views, and a card', () => {
    const names = (CITY.places ?? []).map((p) => p[0]); for (const k of ['village', 'runs', 'summit']) for (const h of ['Big White', 'SilverStar']) expect(names).toContain(`${h} ${k}`);
    const card = CITY.landmarks?.find((l) => l.name === 'SilverStar'); expect(card?.at).toEqual([31407, 52605]); expect(card?.about).not.toMatch(/nation|syilx|okanagan people/i);
  });
  it('gives no reserve a second name where the map grew: Okanagan 1 keeps the one it had', () => {
    const bake = JSON.parse(readFileSync(new URL('../bake.json', import.meta.url), 'utf8')); expect(bake.called['Okanagan 1']).toBe(''); expect(bake.lit).toContain('SilverStar');
    expect((CITY.landmarks ?? []).filter((l) => l.at[1] > 49300).map((l) => l.name).sort()).toEqual(['Silver Star Provincial Park', 'SilverStar', 'Sovereign Lake Nordic Centre']);
  });
});
