import { describe, expect, it, vi } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CITY_DIR, loadAdapters, loadRegistry, ROOT } from '../../../server/src/core/load.ts';
import { CITY } from '../../../shared/city.ts';
import { asOfWords, BASES, GROUND, isAsOf } from '../../../shared/known.ts';
import type { SourceRecord } from '../../../shared/model.ts';
import { hidden, LAYERS, layerOfEntity, layerOfEvent } from '../../../web/src/live/layers.ts';
import { Outdoors } from '../../../web/src/live/outdoors.ts';
import { Overlays } from '../../../web/src/live/overlays.ts';
import { PlayParks } from '../../../web/src/live/play.ts';
import { ageWords, trustOf } from '../../../web/src/live/trust.ts';

// Every layer, overlay and part of the ground this city draws names its source, and each record says what it has to. What the city
// draws is read from the city's own files and from the page's own code, not from a list kept here: a new overlay without a record fails.
const reg = loadRegistry(), used = reg.filter((r) => ['integrated', 'baked'].includes(r.status)), city = (f: string) => JSON.parse(readFileSync(join(CITY_DIR, 'static/city', f), 'utf8'));
const src = (f: string) => readFileSync(join(ROOT, f), 'utf8'), shown = new Set(used.flatMap((r) => r.shows ?? []));
const feedLayers = new Set(LAYERS.filter((l) => l.kinds || l.events).map((l) => l.id)), first = new Set(LAYERS.map((l) => l.id));

// the page adds its own layers to the list as it reads the city's files
vi.stubGlobal('fetch', async (u: string) => { const f = join(CITY_DIR, 'static', new URL(u, 'http://x').pathname); return existsSync(f) ? new Response(readFileSync(f)) : new Response('', { status: 404 }); });
const scene = { add() {}, remove() {} } as any;
await new Outdoors({ scene, city: { height: () => 0, whenExact() {} } } as any).load(); await new Overlays(scene, () => 0).load(); await new PlayParks({ scene, city: { height: () => 0, whenExact() {}, clear() {} } } as any).load(); vi.unstubAllGlobals();
const added = LAYERS.filter((l) => !first.has(l.id)).map((l) => l.id), byMain = [...src('web/src/main.ts').matchAll(/addLayer\(\{ id: '([\w:-]+)'/g)].map((m) => m[1]);
/** layers the page draws by itself, with no feed behind them that carries its own source */
const drawn = [...[...first].filter((id) => !feedLayers.has(id)), ...added, ...byMain];
const exists = new Set([...first, ...drawn, ...Object.keys(GROUND)]);

/** Which layers a feed's file can fill: the kinds written in it, put in a layer by the page's own code. */
const KINDS = new Set([...LAYERS, ...hidden].flatMap((l) => l.kinds ?? []) as string[]), EVENTS = new Set([...LAYERS, ...hidden].flatMap((l) => l.events ?? []) as string[]);
function fills(file: string, ids: string[]) {
  const words = new Set([...readFileSync(file, 'utf8').matchAll(/\bkind\b[^\n]*?[:=][^\n,;]*/g)].flatMap((m) => [...m[0].matchAll(/'([\w-]+)'/g)].map((x) => x[1])));
  return [...new Set(ids.flatMap((source) => [...words].flatMap((kind) => [KINDS.has(kind) && layerOfEntity({ kind, source } as any)?.id, EVENTS.has(kind) && layerOfEvent({ kind, source } as any)?.id])))].filter(Boolean) as string[];
}

describe('what the map shows names its source', () => {
  it('reads the layers from what the city has', () => { expect(added).toContain('o:sewers'); expect(added).toContain('wineries'); expect(byMain).toEqual(expect.arrayContaining(['wind', 'warmth', 'burned'])); expect(drawn).toEqual(expect.arrayContaining(['traffic', 'trees', 'golf'])); });
  it('for every layer the page draws, and every overlay', () => expect(drawn.filter((id) => !shown.has(id))).toEqual([]));
  it('for every part of the ground', () => expect(Object.keys(GROUND).filter((id) => !shown.has(id))).toEqual([]));
  it('for every layer a feed can fill', async () => {
    const files = new Map<string, SourceRecord[]>(); for (const r of used) if (r.adapter?.endsWith('.ts') && r.status === 'integrated') files.set(r.adapter, [...(files.get(r.adapter) ?? []), r]);
    const bad = [...files].flatMap(([f, rs]) => { const says = new Set(rs.flatMap((r) => r.shows ?? [])); return fills(join(ROOT, f), rs.map((r) => r.id)).filter((id) => !says.has(id)).map((id) => `${f}: ${id}`); });
    expect(bad).toEqual([]); expect(fills(join(ROOT, 'cities/kelowna/adapters/roads/drivebc.ts'), ['drivebc']).sort()).toEqual(['construction', 'roads']);
    const ids = new Set(used.map((r) => r.id)); expect((await loadAdapters()).filter((a) => !a.requires?.length && ids.has(a.id) && !reg.find((r) => r.id === a.id)!.shows?.length).map((a) => a.id)).toEqual([]);
  });
  it('and no record names a layer that does not exist, or none at all', () => { expect(reg.flatMap((r) => (r.shows ?? []).filter((id) => !exists.has(id)).map((id) => `${r.id}: ${id}`))).toEqual([]); expect(used.filter((r) => !r.shows?.length).map((r) => r.id)).toEqual(['bc-municipalities', 'visitor-guides']); });   // one is only counted with: in which town a bus stop stands; the pages of the other are named by each stop of a tour, and are the source of no layer
  it('and nothing gives something to a layer the city says it has not got', () => { expect(hidden.length).toBeGreaterThan(20); expect(reg.flatMap((r) => (r.shows ?? []).filter((id) => hidden.some((l) => l.id === id)).map((id) => `${r.id}: ${id}`))).toEqual([]); });
  it('keeps the parts of the ground apart from the layers', () => expect(Object.keys(GROUND).filter((id) => first.has(id) || drawn.includes(id))).toEqual([]));
});

describe('each record in use', () => {
  it('says how what it shows is known', () => expect(used.flatMap((r) => r.shows!.filter((id) => !BASES.includes((typeof r.basis === 'object' ? r.basis[id] : r.basis)!)).map((id) => `${r.id}: ${id}`)).concat(used.filter((r) => typeof r.basis === 'object' && Object.keys(r.basis).some((id) => !r.shows!.includes(id))).map((r) => r.id))).toEqual([]));
  it('says what time it describes, if it is baked: null where nobody knows', () => { expect(used.filter((r) => r.status === 'baked' && r.asOf === undefined && r.basis !== 'simulated').map((r) => r.id)).toEqual([]); expect(reg.filter((r) => typeof r.asOf === 'string' && !isAsOf(r.asOf)).map((r) => `${r.id}: ${r.asOf}`)).toEqual([]); });
  it('says when it is late, if it is live', async () => {
    const live = used.filter((r) => r.status === 'integrated' && r.asOf === undefined), ad = new Map((await loadAdapters()).map((a) => [a.id, a]));
    expect(live.filter((r) => !r.fresh && !r.asked).map((r) => r.id)).toEqual([]); expect(used.filter((r) => r.fresh && !(r.fresh.late > 0 && r.fresh.late < r.fresh.stopped)).map((r) => r.id)).toEqual([]);
    expect(live.filter((r) => (r.asked ?? r.fresh!.stopped) * 60e3 < 2 * (ad.get(r.id)?.intervalMs ?? 0)).map((r) => r.id)).toEqual([]);   // two polls at least
  });
  it('gives the dates that the city\'s own files give', () => {
    const at = (id: string) => reg.find((r) => r.id === id)!.asOf, b = city('burned.json'), u = Object.values(JSON.parse(readFileSync(join(CITY_DIR, 'adapters/env/_usual.json'), 'utf8')) as Record<string, { from: number; to: number }>);
    expect(at('overture-outdoors')).toBe(city('outdoors.json').v.slice(0, 10)); expect(at('bcws-fire-perimeters')).toBe(`${b.from}/${b.to}`); expect(at('hydat-monthly-means')).toBe(`${Math.min(...u.map((x) => x.from))}/${Math.max(...u.map((x) => x.to))}`);
    const all = (s: readonly (readonly [string, string])[]) => `${s.map((x) => x[0]).sort()[0]}/${s.map((x) => x[1]).sort().at(-1)}`; expect(at('lift-hours')).toBe(all([CITY.ski!].flat().map((x) => x.season))); expect(at('rink-hours')).toBe(all(CITY.rinks!.map((x) => x.season)));
  });
});

describe('credits', () => {
  // written by hand in city.json, and held to the words in the records: capitals, dashes and brackets aside
  const plain = (s: string) => ` ${s.toLowerCase().replace(/[^\p{L}\p{N}©]+/gu, ' ').trim()} `, said = plain((CITY.text!.credits as (string | string[])[]).map((x) => (Array.isArray(x) ? x[0] : x)).join(''));
  it('show the words each source asks for', () => expect(used.filter((r) => r.credit && !said.includes(plain(r.credit))).map((r) => `${r.id}: ${r.credit}`)).toEqual([]));
  it('are in the record of every source in use whose terms are not free of them', () => expect(used.filter((r) => !r.credit && !/public domain|^own |^CC0|^No licence stated/i.test(r.license)).map((r) => r.id)).toEqual([]));
});

it('answers for every layer that has something here, before any feed has', () => {
  const none = { health: new Map(), entities: new Map(), events: new Map(), now: () => 0 }, all = [...new Set([...drawn, ...Object.keys(GROUND)])].map((id) => trustOf(id, none, reg));
  expect(all.filter((t) => !t.sources.length || !t.basis.length).map((t) => t.id)).toEqual([]);
  const say = (id: string) => { const t = trustOf(id, none, reg); return [t.basis.join(', '), ageWords(t, 0)]; };
  expect(say('o:sewers')).toEqual(['recorded', `describes ${asOfWords('2026-12-23')}`]); expect(say('burned')).toEqual(['historical', 'describes 1919 to 2026']); expect(say('traffic')).toEqual(['simulated', '']); expect(say('runs')).toEqual(['recorded', 'date not known']); expect(say('wind')).toEqual(['estimated', 'not known yet']);
  expect(say('lifts')[0]).toBe('recorded, scheduled, simulated'); expect(say('subway')).toEqual(['', '']);
});
