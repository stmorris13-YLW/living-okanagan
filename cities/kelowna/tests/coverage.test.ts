// What the map knows of each area, in words (docs/COVERAGE-CONFIDENCE-ASSESSMENT.md). The figures are made by cities/kelowna/audit/known.py.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CITY } from '../../../shared/city.ts';
import { Coverage, type CoverFile } from '../../../web/src/live/coverage.ts';

const read = (p: string) => readFileSync(new URL('../' + p, import.meta.url), 'utf8'), F = JSON.parse(read('static/city/coverage.json')) as CoverFile, C = new Coverage(); C.file = F;
const areas = (JSON.parse(read('areas.geojson')).features as { properties: { name: string } }[]).map((f) => f.properties.name);

describe('what the map knows of an area', () => {
  it('was compared for the map that is released now', () => {
    const pin = /^CITY_FILE=(.+)$/m.exec(read('tiles.env'))![1];
    expect(F.map, 'a new map needs new words: run cities/kelowna/audit/measure.py, then grade.py and known.py there (docs/COVERAGE-AUDIT.md, "Run it again")').toBe(pin);
  });
  it('is told of areas that are on the map, each answer with its reason', () => {
    expect(CITY.coverage).toBe(true); expect(Object.keys(F.areas).length).toBeGreaterThan(95); expect(Object.keys(F.areas).filter((n) => !areas.includes(n))).toEqual([]);
    for (const [n, l] of Object.entries(F.areas)) { expect(l, n).toHaveLength(F.groups.length); for (const r of l) if (r) { expect(['well', 'part', 'little', 'not known'], n).toContain(r[0]); expect(['high', 'medium', 'low', 'not known', null], n).toContain(r[1]); expect(r[2], n).toMatch(/^\S.*\.$/); } }
  });
  it('says nothing of a reserve, of a place that stands largely on one, or of one with very few houses, and nothing of why', () => {
    for (const n of ['Tsinstikeptum 9', 'Tsinstikeptum 10', 'Okanagan 1', 'Penticton 1', 'Parker Cove', 'Skaha Hills', 'BX Creek Estates', 'Ewings Landing', 'Joe Rich', 'SilverStar']) { expect(areas, n).toContain(n); expect(C.of(n), n).toBeNull(); }
    expect(read('static/city/coverage.json')).not.toMatch(/reserve/i);
  });
  it('has the City’s survey where the City has one, and a guess where nobody has', () => {
    const at = (n: string, g: string) => C.of(n)!.find(([q]) => q === g)![1]; expect(at('North End', 'Buildings').slice(0, 2)).toEqual(['well', 'high']); expect(at('Penticton', 'Buildings').slice(0, 2)).toEqual(['part', 'low']);
    expect(at('Penticton', 'Street lights')[1]).toBe('low'); expect(at('Downtown Kelowna', 'Ground')[1]).toBe('high');
  });
});
