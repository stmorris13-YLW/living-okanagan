// The places to stay as the page has them (cities/kelowna/bake/stay.py): the rule holds, and what a person took out stays out.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { CITY } from '../../../shared/city.ts';
import { Stays, type StayFile } from '../../../web/src/live/stay.ts';

const read = (f: string) => JSON.parse(readFileSync(new URL('../' + f, import.meta.url), 'utf8')), F = read('static/city/stay.json') as StayFile, own = read('stay.json') as { out: string[][]; closed: string[][] }, S = new Stays(); S.file = F;
const flat = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, '');

describe('the places to stay', () => {
  it('are hotels, motels, resorts, inns and hostels, each once and with an address', () => {
    expect(F.stays.length).toBeGreaterThan(100); expect([...new Set(F.stays.map((s) => s[1]))].filter((k) => !['hotel', 'motel', 'resort', 'inn', 'hostel'].includes(k))).toEqual([]);
    for (const c of [0, 7]) expect(new Set(F.stays.map((s) => s[c])).size).toBe(F.stays.length); expect(F.stays.filter((s) => !s[4]).map((s) => s[0])).toEqual([]);
    for (const [i, a] of F.stays.entries()) for (const b of F.stays.slice(i + 1)) expect(Math.hypot(a[2] - b[2], a[3] - b[3]), `${a[0]} and ${b[0]}`).toBeGreaterThan(5);
  });
  it('are no homes, and none that was taken out or has closed', () => {
    for (const s of F.stays) expect(s[0]).not.toMatch(/\bB ?& ?B\b|bed and breakfast|guest ?house|vacation|cottage|rental|villas\b/i);
    for (const [n, a] of [...own.out, ...own.closed]) expect(F.stays.filter((s) => flat(s[4]).startsWith(flat(a.split(' ').slice(0, 2).join(' ')))).map((s) => s[0]), n).toEqual([]);
  });
  it('stand in no order that favours a name', () => { const l = F.stays.map((s) => s[0]); expect(l).not.toEqual([...l].sort()); expect(F.stays.map((s) => s[7])).toEqual(F.stays.map((s) => s[7]).sort()); });
  it('have only a page of their own, and nothing of a telephone or an e-mail', () => { for (const s of F.stays) if (s[5]) expect(s[5], s[0]).toMatch(/^https?:\/\/[^?#]+$/); expect(JSON.stringify(F)).not.toMatch(/tripadvisor|facebook|mailto|@|\d{3}[-. ]\d{3}[-. ]\d{4}/); });
  it('say who lists them, that nobody checked, the rule, and how to say that one has closed', () => {
    const p = S.card(F.stays.findIndex((s) => s[0] === 'Royal Anne Hotel'))!, c = p.card!(); expect([p.k, p.sort]).toEqual(['Hotel', 'stay']); expect(c.text).toBe('Listed by Overture Maps, release of 16 December 2026, and by the Province’s HelloBC, as of June 2025.'); expect(c.open).toMatch(/not checked that it is open/); expect(c.drawn).toBe(CITY.stay!.rule);
    const open = vi.fn(); vi.stubGlobal('window', { open }); c.last![0][1](); expect(open.mock.calls[0][0]).toMatch(/^https:\/\/github\.com\/.*\/issues\/new\?title=Closed%3A\+Royal\+Anne\+Hotel&/); vi.unstubAllGlobals();
    const h = S.card(F.stays.findIndex((s) => s[6] === 2))!.card!(); expect(h.text).toBe('Listed by the Province’s HelloBC, as of June 2025.'); expect(h.from!.map((f) => f[0]).join()).not.toMatch(/Overture/);
  });
});
