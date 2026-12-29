import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

// The sentence about a neighbourhood's outline is true of those that bake/areas.py works out, and only of them.
it('says who drew an outline only where this map did', () => {
  const o = JSON.parse(readFileSync(new URL('../city.json', import.meta.url), 'utf8')).text.outline as { says: string; not: string[] }, all = new Set(JSON.parse(readFileSync(new URL('../areas.geojson', import.meta.url), 'utf8')).features.map((f: any) => f.properties.name));
  expect(o.says).toBe('Drawn by this map from where the houses stand. Not an official boundary.'); expect(o.not.filter((n) => !all.has(n))).toEqual([]);
  const code = readFileSync(new URL('../bake/areas.py', import.meta.url), 'utf8'), named = [...code.matchAll(/^(?:RESERVES|WIDE) = \{([^}]*)\}/gm)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1])); expect(named).toHaveLength(4); expect(named.filter((n) => !o.not.includes(n))).toEqual([]);
});
