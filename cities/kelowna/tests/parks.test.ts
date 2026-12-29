import { describe, expect, it } from 'vitest';
import { address, notices, type Notice } from '../adapters/env/parks.ts';
import PARKS from '../places/provincial.json' with { type: 'json' };

const NOW = Date.parse('2026-12-29T20:00:00Z'), page = (n: string) => `https://bcparks.ca/${n}/`;
const n = (o: Partial<Notice> & { of?: string[]; kind?: string; way?: string }): Notice => ({ id: 1, title: 'A trail is closed', description: '<div>Closed &amp; fenced until further notice.</div>', advisoryDate: '2025-10-01T08:00:00.000Z', effectiveDate: null, endDate: null, expiryDate: null, updatedDate: null, isSafetyRelated: false, protectedAreas: (o.of ?? ['bear-creek-park']).map((p) => ({ url: page(p) })), accessStatus: { accessStatus: o.way ?? 'Open' }, eventType: { eventType: o.kind ?? 'Trail closure' }, advisoryStatus: { code: 'PUB' }, ...o });
const of = (...l: Notice[]) => notices(l, PARKS.landmarks, NOW);

describe('the notices of BC Parks', () => {
  it('puts one mark on each park, with its page, its words and the day of each notice', () => {
    const e = of(n({}), n({ title: 'Boil water advisory', kind: 'Boil water advisory', updatedDate: '2026-05-06T18:00:00Z', isSafetyRelated: true }), n({ of: ['fintry-park'], title: 'Dock out of use', kind: 'Dock closure' })); expect(e.map((x) => x.title)).toEqual(['Bear Creek Provincial Park: 2 notices', 'Fintry Provincial Park: Dock out of use']);
    expect(e[0]).toMatchObject({ id: 'bc-parks-notices:bear-creek-park', kind: 'park-notice', basis: 'observed', url: page('bear-creek-park'), detail: 'Boil water advisory: Closed & fenced until further notice.', t: Date.parse('2026-05-06T18:00:00Z') });
    expect(e[0].props).toEqual({ '6 May 2026': 'Boil water advisory', '1 October 2025': 'A trail is closed' }); expect(e[0].lat).toBeCloseTo(49.93, 2); expect(e[0].lon).toBeCloseTo(-119.52, 2);
  });
  it('leaves out what is over, not begun or not published', () => {
    expect(of(n({ endDate: '2026-12-01T00:00:00Z' }), n({ expiryDate: '2026-12-29T19:59:00Z' }), n({ effectiveDate: '2027-01-05T00:00:00Z' }), n({ advisoryStatus: { code: 'ARQ' } }), n({ of: ['woodley-range-ecological-reserve'] }))).toEqual([]);
    expect(of(n({ expiryDate: '2027-04-01T05:00:00Z' }))).toHaveLength(1);
  });
  it('leaves standing rules and all word of campfires to the page of the park', () => {
    expect(of(n({ kind: 'Pets', title: 'Dogs on a leash' }), n({ kind: 'Campfires', title: 'x' }), n({ kind: 'Regulations', title: 'Campfire ban in effect' }), n({ kind: 'Public safety', title: 'Campfires prohibited' }), n({ kind: 'Public safety', title: 'Open burning not allowed' }))).toEqual([]);
    expect(of(n({ description: 'A fire ban is in effect. The trail is closed.' }))[0].detail).toBeUndefined();
    expect(of(n({ title: 'Trail closed after a wildfire', kind: 'Wildfire damage' }))).toHaveLength(1);
  });
  it.each(['A fire&nbsp;ban is in effect', 'A fire <strong>ban</strong> is in effect', 'Fires are prohibited until 15 October', 'No fires permitted', 'Fires allowed in rings only', 'Category 1 fires are prohibited', 'Camp&nbsp;fires are allowed again', 'No open flames', 'Fires permitted again', 'Restrictions on fires'])('says nothing of fires being allowed or not: %s', (s) => {
    expect(of(n({ kind: 'Public safety', title: s }))).toEqual([]); expect(of(n({ description: s }))[0].detail).toBeUndefined();
  });
  it.each(['Trail closed after a fire', 'Closed due to fire. No access.', 'Wildfire damage: trees may fall', 'Bridge damaged by fire, access restricted'])('but tells what a fire has closed: %s', (s) => expect(of(n({ title: s }))).toHaveLength(1));
  it('leaves parking to the page of the park, closed areas too', () => { expect(of(n({ kind: 'Parking', title: 'Boulder parking area closed December 4' }), n({ kind: 'Parking', title: 'No parking overnight' }))).toEqual([]); });
  it('passes over an entry that is not a notice, and keeps the others', () => { const odd = [null, 7, 'x', {}, { title: 5, protectedAreas: [] }, { ...n({}), protectedAreas: 'x' }, { ...n({}), protectedAreas: [null] }, { ...n({}), description: 4 }] as unknown as Notice[]; expect(of(...odd, n({ title: 'Sound' })).map((e) => e.title)).toEqual(['Bear Creek Provincial Park: Sound']); });
  it('is gone when its notice ends, if that comes first', () => { expect(of(n({ endDate: '2026-12-29T21:00:00Z' }))[0].expires).toBe(NOW + 3600e3); expect(of(n({}))[0].expires).toBe(NOW + 6 * 3600e3); });
  it('tells a closed park from a closed outhouse', () => {
    const w = (o: Parameters<typeof n>[0]) => of(n(o))[0].severity; expect(w({ way: 'Full closure' })).toBe(2); expect(w({ way: 'Under evacuation order' })).toBe(2); expect(w({ way: 'Trail access affected', kind: 'Trail construction' })).toBe(1); expect(w({ kind: 'Boil water advisory' })).toBe(1); expect(w({ kind: 'Trail construction', title: 'Work on a trail' })).toBe(0); expect(w({ kind: 'Facility closure', title: 'Grassy Glades outhouse closed' })).toBe(0);
  });
  it('shows five and says how many more', () => { const e = of(...Array.from({ length: 7 }, (_, i) => n({ title: `Notice ${i}`, advisoryDate: `2026-0${i + 1}-01T20:00:00Z` })))[0]; expect(Object.keys(e.props)).toHaveLength(5); expect(e.detail).toMatch(/2 more on the page of the park\.$/); });
  it('asks for the parks that have a card, and for no others', () => {
    const q = new URL(address(PARKS.landmarks)).searchParams, asked = [...q].filter(([k]) => k.startsWith('filters')).map(([, v]) => v); expect(asked).toEqual(PARKS.landmarks.map((p) => p.link[1]));
    // no card for these until the user has spoken with the Okanagan Indian Band
    expect(asked.join()).not.toMatch(/ellison|kekuli|campbell-brown/i);
  });
});
