import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error a plain script, with no types of its own
import { differences } from '../tools/dev/layers-judge.mjs';

/**
 * Holds the Layers list of each city: ids, names, groups, order, and what is on at first. What it should be stands in
 * cities/<id>/tests/layers.txt. After a change you meant to make:
 *
 *   npx vitest run tests/layers.test.ts -u
 *
 * then read what git says has changed in those files: every line is something a visitor sees, and an id is never changed.
 * docs/ADDING-A-LAYER.md says more. What the page has in a browser is counted by tools/dev/layers.mjs.
 */
const CITIES = ['boston', 'kelowna', 'seattle', 'toronto'];
const src = (f: string) => readFileSync(new URL('../web/src/' + f, import.meta.url), 'utf8');
/** where a layer is added after start, and how many times each file does it */
const ADDS: Record<string, number> = { 'live/outdoors.ts': 1, 'live/overlays.ts': 1, 'live/play.ts': 1, 'main.ts': 3 };
/** what main.ts waits for before it adds each of its own */
const WAITS: Record<string, string> = { burned: 'burned.json', wind: 'when stations report', warmth: 'when stations report' };
interface Row { id: string; name: string; group: string; on: boolean; only?: string }

/** The rows main.ts adds by hand, read from its text: it cannot be run without a page. */
function byHand(): Row[] {
  const q = "'((?:[^'\\\\]|\\\\.)*)'"; return [...src('main.ts').matchAll(new RegExp(`\\baddLayer\\(\\{ id: ${q}, name: ${q}, group: ${q}, on: (true|false)\\b`, 'g'))].map(([, id, name, group, on]) => ({ id, name, group, on: on === 'true' }));
}

/** Everything the list can hold in a city, as a new visitor gets it: the table, then what its own small files bring. */
async function listOf(city: string): Promise<string> {
  vi.resetModules(); vi.stubEnv('CITY', city); vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} });
  const file = (u: string) => new URL(`../cities/${city}/static${u.split('?')[0]}`, import.meta.url);
  vi.stubGlobal('fetch', async (u: string) => (existsSync(file(u)) ? new Response(readFileSync(file(u))) : new Response('', { status: 404 })));
  const { LAYERS, addLayer } = await import('../web/src/live/layers.ts'), { Outdoors } = await import('../web/src/live/outdoors.ts'), { Overlays } = await import('../web/src/live/overlays.ts'), { arranged } = await import('../web/src/live/layer-list.ts'), { CITY } = await import('../shared/city.ts'), { hidden } = await import('../web/src/live/layers.ts');
  const from = new Map(LAYERS.map((l) => [l.id, l.only ? `where the map has ${l.only}` : ''])), told = (what: string) => { for (const l of LAYERS) if (!from.has(l.id)) from.set(l.id, what); };
  const hand = (r: Row) => { addLayer({ ...r, icon: 'dot', color: '#fff', far: 99 } as any); told(WAITS[r.id] ?? 'main.ts'); }, rows = byHand(), scene = { add() {} };
  // on the page these come in the order they arrive; here always in this one
  if (existsSync(file('/city/burned.json'))) rows.filter((r) => r.id === 'burned').forEach(hand);
  await new Outdoors({ scene, city: { height: () => 0, whenExact() {} } } as any).load(); told('outdoors.json');
  await new Overlays(scene as any, () => 0).load(); told('o/meta.json');
  const { PlayParks } = await import('../web/src/live/play.ts'); await new PlayParks({ scene, city: { height: () => 0, whenExact() {}, clear() {} } } as any).load(); told('play.json');
  rows.filter((r) => r.id !== 'burned').forEach(hand);
  const shown = CITY.layers ? arranged().flatMap((g) => g.layers) : LAYERS;   // a city with groups of its own has them in its own order
  const T = [['id', 'at first', 'group', 'name', 'comes with'], ...shown.map((l) => [l.id, l.on ? 'on' : 'off', l.group, l.name, from.get(l.id)!])], w = [0, 1, 2, 3].map((i) => Math.max(...T.map((r) => r[i].length)));
  return `# The Layers list of ${city}, held by tests/layers.test.ts, which also says how to bring it up to date. Ids are never changed.\n# Layers whose file comes with the tiles, and not with the code, are not here.\n\n${T.map((r) => r.map((c, i) => c.padEnd(w[i] ?? 0)).join('  ').trimEnd()).join('\n')}\n${hidden.length ? `\nnot in this city: ${hidden.map((l) => l.id).join(', ')}\n` : ''}`;
}

describe('the list of layers', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.resetModules(); });

  for (const city of CITIES) it(`is what cities/${city}/tests/layers.txt says`, async () => {
    const f = new URL(`../cities/${city}/tests/layers.txt`, import.meta.url), had = existsSync(f);
    await expect(await listOf(city)).toMatchFileSnapshot(f.pathname); expect(had, `${f.pathname} was not there. It has been written now: read it, and run the test again`).toBe(true);
  });
  it('can only be added to where this test looks', () => {
    const n: Record<string, number> = {}; for (const f of readdirSync(new URL('../web/src/', import.meta.url), { recursive: true }) as string[]) { if (!f.endsWith('.ts')) continue; const k = src(f).replace(/function addLayer\(/, '').match(/\baddLayer\(/g)?.length; if (k) n[f.replaceAll('\\', '/')] = k; }
    expect(n).toEqual(ADDS); expect(byHand().map((r) => r.id).sort()).toEqual(Object.keys(WAITS).sort());
  });
});

describe('two counts of the page', () => {
  const row = (id: string, o = {}) => ({ id, name: id, group: 'Nature', on: true, ...o }), page = (rows: object[], o = {}) => ({ map: 'm1', rows, marks: { all: 5, by: { golf: 3, camps: 2 } }, names: { all: 9, by: {} }, places: { all: 7, cards: 4 }, search: { all: 8, by: {} }, ...o }), was = page(['trees', 'golf', 'camps', 'runs'].map((id) => row(id)));
  it('are the same when nothing has changed', () => { expect(differences(was, structuredClone(was))).toEqual([]); });
  it('tell of a layer renamed, moved, lost, new, or switched off at first', () => {
    const now = (...r: object[]) => differences(was, page(r)), [t, g, c, r] = was.rows as object[];
    expect(now(t, row('golf', { name: 'Golf courses' }), c, r)).toEqual(['layer golf, name: "golf", now "Golf courses"']); expect(now(t, c, g, r)).toEqual(['the order of the layers, from place 2 on: golf, camps, runs, now camps, golf, runs']);
    expect(now(t, c, r)).toEqual(['layer lost: golf "golf"']); expect(now(t, g, row('parks'), c, r)).toEqual(['layer new: parks "parks"']); expect(now(row('trees', { on: false }), g, c, r)).toEqual(['layer trees, on: true, now false']);
  });
  it('tell of marks and cards that have gone', () => { expect(differences(was, page(was.rows, { marks: { all: 2, by: { camps: 2 } }, places: { all: 7, cards: 1 } }))).toEqual(['marks: 5, now 2', 'marks, golf: 3, now 0', 'places for search with a card: 4, now 1']); });
});
