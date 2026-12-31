// What counts as a map that opened: tools/dev/opens-judge.mjs. The opening itself needs a browser and the map: GitHub does it (check.yml).
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain script, with no types of its own
import { LEAST, wrong } from '../tools/dev/opens-judge.mjs';

/** as downtown Kelowna came out on 31 December 2026 */
const GOOD = { started: true, whole: true, waited: 100, errors: [], refused: ['404 /city/future/meta.json', '404 /city/years/meta.json'], failed: [], tiles: 92, kinds: { g: 17, b: 10, m: 32 }, colours: 383, oneColour: 0.05, heights: true, city: 'kelowna', map: 'bf6e420a76' }, WANT = { city: 'kelowna', map: 'bf6e420a76' };
const said = (over: object, want = WANT) => (wrong({ ...GOOD, ...over }, want) as string[]).join('\n');

describe('a map that is opened', () => {
  it('is well when all of it came, and what a city may lack is no fault', () => expect(said({})).toBe(''));
  it('is not when the page refuses, or never begins', () => { expect(said({ fallback: 'no graphics' })).toBe('the page does not run: no graphics'); expect(said({ started: false, errors: ['404 for height.bin'] })).toBe('the page did not start within 100 s\nerror on the page: 404 for height.bin'); });
  it('is not when it is another map, or another city\'s', () => { expect(said({ map: 'c71a60c715' })).toMatch(/tiles\.env asks for bf6e420a76/); expect(said({ city: 'boston' })).toMatch(/of boston, not of kelowna/); expect(said({ map: 'x' }, { city: 'kelowna', map: undefined as any })).toBe(''); });
  it('is not when a file or a tile is missing or broken, and names each once', () => { expect(said({ refused: ['404 /city/g/0_0.bin', '404 /city/g/0_0.bin'], failed: ['g0_0'], heights: false })).toBe('files that did not come: 404 /city/g/0_0.bin\ntiles that could not be used: g0_0'); expect(said({ failed: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] })).toMatch(/a, b, c, d, e and 2 more/); });
  it('is not when it stays unfinished, or has no streets or buildings close up', () => { expect(said({ whole: false })).toMatch(/not whole after 100 s/); expect(said({ heights: false })).toMatch(/full heights/); expect(said({ kinds: { l: 40 } })).toMatch(/nothing close up of: ground and streets, buildings/); expect(said({ tiles: LEAST.tiles - 1 })).toMatch(/only \d+ tiles/); });
  it('is not when the picture is empty, or the page stumbled', () => { expect(said({ colours: 3, oneColour: 0.99 })).toMatch(/all but empty/); expect(said({ errors: ['x is not a function'] })).toBe('error on the page: x is not a function'); });
});

it('is opened on every pull request that is more than documents, with the map that is released', () => {
  const yml = readFileSync('.github/workflows/check.yml', 'utf8'), job = /\n {2}map:\n([\s\S]*?)\n\n/.exec(yml)![1]!; for (const s of ['sh tools/get-city.sh', 'npm test', 'node tools/dev/opens.mjs']) expect(job).toContain(s);
  const docs = new RegExp(/grep -qvE '([^']+)'/.exec(job)![1]!); for (const f of ['docs/WORK-QUEUE.md', 'README.md', '.claude/hooks/x.mjs']) expect(f, f).toMatch(docs); for (const f of ['web/src/main.ts', 'cities/kelowna/tiles.env', 'cities/kelowna/README.md', 'docs/coverage.json', 'package.json', '.github/workflows/check.yml']) expect(f, f).not.toMatch(docs);
  // a file moved into docs/ counts where it was, and a document that a test with the map reads is more than a document
  expect(job).toContain('git diff --no-renames --name-only'); const also = new RegExp(`^${/grep -qxE '([^']+)'/.exec(job)![1]!}$`), dir = 'cities/kelowna/tests/';
  const needMap = readdirSync(dir).filter((f) => f.endsWith('.ts')).map((f) => readFileSync(dir + f, 'utf8')).filter((s) => /skipIf|runIf|it\.skip|describe\.skip/.test(s)), read = new Set(needMap.flatMap((s) => [...s.matchAll(/['"`][./]*(docs\/[\w-]+\.md)['"`]/g)].map((m) => m[1]!)));
  expect(read.size).toBeGreaterThan(1); for (const f of read) expect(f, f).toMatch(also);
  expect(readFileSync('tools/dev/opens.mjs', 'utf8')).toMatch(/p\.on\('console'.*Shader Error/);
});
