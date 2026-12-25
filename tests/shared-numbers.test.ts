import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// docs/SHARED-NUMBERS.md hands out the numbers that tiles hold and shaders read. The code may use only what it lists, under the same name.
const read = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const doc = read('docs/SHARED-NUMBERS.md');
const table = (title: string) => new Map([...doc.split(`\n## ${title}\n`)[1]!.split('\n## ')[0]!.matchAll(/^\| (\d+) \| `(\w+)` \| (.+) \|$/gm)].map((m) => [Number(m[1]), { name: m[2]!, main: m[3] === 'on main' }]));
const names = (f: string, list: RegExp, each = /'(\w+)'/g) => [...list.exec(read(f))![1]!.matchAll(each)].map((m) => m[1]!);

describe('numbers the tiles and the shaders share', () => {
  const ground = table('Ground types'), things = table('Things that stand about'), walls = table('Wall colours');
  const mat = names('tools/bake/bake.py', /^MAT = .*?enumerate\(\[([^\]]*)\]\)/m), pal = names('web/src/engine/ground.ts', /^const PAL.*?= \[\n([\s\S]*?)\n\];/m, /\['(\w+)',/g);
  const prop = names('tools/bake/detail.py', /^PROP = .*?enumerate\(\[([^\]]*)\]\)/m), kinds = names('web/src/engine/props.ts', /KINDS = \[([^\]]*)\]/);
  const tint = [...read('tools/bake/solids.py').match(/^TINT = \{([^}]*)\}/m)![1]!.matchAll(/'(\w+)': (\d+)/g)].map((m) => [Number(m[2]), m[1]!] as const);

  it('are the same in the bake and in the page', () => { expect(mat.length).toBeGreaterThan(40); expect(pal).toEqual(mat); expect(kinds).toEqual(prop); });
  it.each([['ground types', mat, ground], ['things that stand about', prop, things]] as const)('were given out first: %s', (_, code, given) => {
    code.forEach((n, i) => expect(`${i} ${n}`).toBe(`${i} ${given.get(i)?.name ?? 'is not in docs/SHARED-NUMBERS.md'}`));
    for (const [i, g] of given) if (g.main) expect(code[i]).toBe(g.name); // nothing published is taken away
    expect([...given.keys()]).toEqual([...given.keys()].map((_, i) => i)); expect(new Set([...given.values()].map((g) => g.name)).size).toBe(given.size);
  });
  it('were given out first: wall colours', () => {
    for (const [i, n] of tint) expect(`${i} ${n}`).toBe(`${i} ${walls.get(i)?.name}`);
    for (const [i, g] of walls) if (g.main) expect(tint).toContainEqual([i, g.name]);
  });
});
