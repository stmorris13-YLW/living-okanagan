// West Kelowna's landmarks: the twenty the user agreed to, each at its place with a card that says where it is from, and the views that lead to them.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cityFiles, type City } from '../../../shared/city.ts';

const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const city = cityFiles('kelowna') as City, list = read('../../../docs/WESTSIDE-LANDMARKS.md'), west = JSON.parse(read('../places/west.json')) as Pick<City, 'landmarks' | 'places'>;
const rows = [...list.matchAll(/^\| \d+ \| (.+?) \| (-?\d+), (-?\d+) \|/gm)].map((m) => ({ name: m[1]!, at: [+m[2]!, -m[3]!] }));

describe("West Kelowna's landmarks", () => {
  it('stand where the agreed list has them', () => { expect(rows).toHaveLength(20); expect(west.landmarks!.map((c) => ({ name: c.name, at: c.at }))).toEqual(rows); });
  it('have each one card on the map, with a text and a source that the list names too', () => {
    for (const c of west.landmarks!) {
      expect(city.landmarks!.filter((m) => m.name === c.name), c.name).toHaveLength(1); expect(c.about!.length, c.name).toBeGreaterThan(80);
      expect(c.link![1], c.name).toMatch(/^https:\/\//); expect(list.includes(`(${c.link![1]})`), c.name).toBe(true);
    }
  });
  it('say so where the shape on the map is in part our own reading', () => { for (const c of west.landmarks!) expect(/our own reading/.test(c.about!), c.name).toBe(c.shape === 'representative'); });
  it('are led to by views', () => { for (const n of ['Mount Boucherie', 'Gellatly Bay', 'Boucherie Road wineries', 'Mission Hill', "Julia's Junction", 'Kalamoir shore', 'Rose Valley', 'Telemark']) expect(city.places!.filter(([p]) => p === n), n).toHaveLength(1); });
  it('have five places drawn close up', () => {
    const spots = JSON.parse(read('../detail.geojson')).features as { properties: { name: string } }[]; for (const n of ['Westbank Centre', 'Boucherie Road', 'Mission Hill', 'Gellatly Bay', 'Telemark']) expect(spots.filter((f) => f.properties.name === n), n).toHaveLength(1);
  });
});
