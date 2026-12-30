// What the areas of the map are called officially, what they are and whose: static/city/gazetteer.json, made by bake/gazetteer.mjs, against docs/PLACES-AND-BOUNDARIES.md.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { hoodNote, type Gazetteer } from '../../../web/src/ui/gazetteer.ts';

const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8'), g = JSON.parse(read('../static/city/gazetteer.json')) as Gazetteer;
const areas = new Set<string>(JSON.parse(read('../areas.geojson')).features.map((f: { properties: { name: string } }) => f.properties.name));

describe('the list of places', () => {
  it('names areas that exist, each with its kind and whose it is, and calls no outline official without a source', () => {
    expect(Object.keys(g.areas).length).toBeGreaterThan(100);
    for (const [n, e] of Object.entries(g.areas)) { expect(areas.has(n), n).toBe(true); expect(e.kind, n).toMatch(/^(neighbourhood|locality|resort|airport|city|village|district municipality)$/); expect(e.in.length, n).toBeGreaterThan(0); expect(e.in.reduce((t, [, p]) => t + (p ?? 0), 0), n).toBeLessThanOrEqual(102); if (e.outline === 'official') expect(e.by, n).toBeTruthy(); }
    expect(g.outline).toBe('worked out'); for (const s of [g.names, g.borders]) { expect(s.asOf).toMatch(/^20\d\d-\d\d-\d\d$/); expect(s.url).toMatch(/^https:\/\/catalogue\.data\.gov\.bc\.ca\//); }
  });
  it('says official of the outlines that somebody else drew, the same that city.json leaves out', () => { const not = JSON.parse(read('../city.json')).text.outline.not as string[]; expect(Object.entries(g.areas).filter(([, e]) => e.outline === 'official').map(([n]) => n).sort()).toEqual(not.filter((n) => n in g.areas).sort()); });
  it('says what the assessment found by hand: names, kinds and whose', () => {
    const rows = [...read('../../../docs/PLACES-AND-BOUNDARIES.md').matchAll(/^\| ([^|*]+?) \| ([^|]+?) \| ([^|]+?) \| ([^|]+?) \|$/gm)].filter((m) => m[1] in g.areas && /neighbourhood|locality|resort|airport|city|village|municipality/.test(m[3])); expect(rows.length).toBeGreaterThan(95);
    const says = rows.map((m) => { const e = g.areas[m[1]], name = /^none found/.test(m[2]) ? null : m[2].split(':')[0]; return [m[1], name === e.name, m[3].startsWith(e.kind), m[4].startsWith(e.in[0][0].replace(/ electoral area( [A-Z])?$/, '$1'))]; }); expect(says.filter((r) => r.slice(1).includes(false))).toEqual([]);
  });
  it('has nothing of an area that is left to PD-13, and does not say why', () => { for (const n of [...areas].filter((a) => / \d+$/.test(a))) expect(n in g.areas).toBe(false); expect(read('../static/city/gazetteer.json')).not.toMatch(/reserve|PD-13|\d+ \(Access/i); });
});

describe('what the page says of a place', () => {
  const say = (n: string) => hoodNote(g, n);
  it('says what it is and whose', () => { expect(say('Rutland')).toBe('A neighbourhood in Kelowna. Official name: Rutland.'); expect(say('Wilden')).toBe('A neighbourhood in Kelowna. No official name was found.'); });
  it('gives the official name where another is in use', () => expect(say("Carr's Landing")).toBe('A neighbourhood in Lake Country. Official name: Carrs.'));
  it('says where one lies in several, the largest part first', () => { expect(say('Middleton Mountain')).toBe('A neighbourhood. The outline drawn here lies mostly in Coldstream, partly in Vernon and North Okanagan electoral area C. No official name was found.'); expect(say('Winfield')).toBe('A neighbourhood in Lake Country and Kelowna. Official name: Winfield.'); });
  it('calls a municipality by its kind, and its outline no border', () => expect(say('Coldstream')).toBe('A district municipality. The outline is its middle, not its border. Official name: Coldstream.'));
  it('says nothing of a place that is not in the list', () => expect(say('Nowhere')).toBeNull());
});
