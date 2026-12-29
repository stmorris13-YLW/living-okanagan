// What does the page have when all is loaded?  node tools/dev/layers.mjs [url] [--save file] [--with file] [--fail name] [--json] [--wait seconds]
// Counts the rows of the Layers list in their order, the marks of each layer, the names on the map, and what search can find by its sort, with how
// many of those have a card. The live feeds are off (nothing under /api is asked), so two runs of one build on one map give the same numbers.
//   --fail golf.json   that one file of /city answers 500; the names are those after /city/, such as places.json or o/meta.json
//   --save f.json      keeps the result; a file holds one result for each --fail, so a change can be judged with each file missing
//   --with f.json      compares with what was kept for the same --fail, and says what differs
// Ends with 0 when all is well or the same, 1 when something differs, 2 when the page did not load, or the comparison could not be made. docs/ADDING-A-LAYER.md says when to use it.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { launch } from './browser.mjs';
import { differences } from './layers-judge.mjs';

const { values: o, positionals } = parseArgs({ allowPositionals: true, options: { save: { type: 'string' }, with: { type: 'string' }, fail: { type: 'string' }, json: { type: 'boolean' }, wait: { type: 'string', default: '300' } } });
const url = (positionals[0] ?? 'http://localhost:8787').replace(/\/+$/, ''), key = o.fail ? `without ${o.fail}` : 'all', quit = (m) => { console.error(m); process.exit(2); }, until = +o.wait * 1000;
if (!(until > 0)) quit('--wait is a number of seconds');
const read = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch (e) { return quit(`${f} cannot be read: ${e.message}`); } };
const old = o.with ? read(o.with) : null; if (old && !old[key]) quit(`${o.with} has nothing for "${key}", only for: ${Object.keys(old).join(', ')}`);
const kept = o.save && existsSync(o.save) ? read(o.save) : {};

const b = await launch(1280, 800), page = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(), errs = new Set(), name = (u) => new URL(u).pathname.replace(/^\/city\//, ''); let failed = 0, open = 0, moved = Date.now();
page.on('pageerror', (e) => errs.add(e.message.slice(0, 300)));
page.on('request', () => { open++; moved = Date.now(); }); for (const e of ['requestfinished', 'requestfailed']) page.on(e, () => { open--; moved = Date.now(); });
await page.addInitScript(() => {
  localStorage.setItem('lb.met', 'true'); localStorage.setItem('lb.quality', '"mini"'); sessionStorage.setItem('lb.force', '1');
  // the list is private to the page: it is recognised the first time the page looks a layer up in it
  const find = Array.prototype.find; Array.prototype.find = function (...a) { if (this[0]?.icon && this[0].group && 'on' in this[0] && 'far' in this[0]) { window.layerList = this; Array.prototype.find = find; } return find.apply(this, a); };
});
await page.route((u) => u.pathname.startsWith('/api/'), (r) => r.abort());
// These bring layers, and on the page they come in any order. Here each waits until the one before it has put its layers in, so that the order can be compared.
const turn = ['burned.json', 'outdoors.json', 'o/meta.json'], rows = () => page.evaluate(() => window.layerList?.length ?? 0).catch(() => 0), done = new Map(turn.map((t) => { let go; const p = new Promise((r) => (go = r)); return [t, { p, go }]; }));
await page.route((u) => u.pathname.startsWith('/city/'), async (r) => {
  const n = name(r.request().url()), i = turn.indexOf(n); if (i > 0) await Promise.race([done.get(turn[i - 1]).p, page.waitForTimeout(60000)]).catch(() => {});
  if (n === o.fail) { failed++; await r.fulfill({ status: 500, contentType: 'text/plain', body: 'made to fail' }).catch(() => {}); if (i >= 0) done.get(n).go(); return; }
  if (i < 0) return void r.continue().catch(() => {});
  const was = await rows(), a = await r.fetch().catch(() => null); if (!a) { await r.abort().catch(() => {}); done.get(n).go(); return; } await r.fulfill({ response: a }).catch(() => {});
  if (a.ok()) for (let k = 0; k < 150 && (await rows()) === was; k++) await page.waitForTimeout(200).catch(() => {}); done.get(n).go();
});

const count = () => page.evaluate(() => {
  const { app, world, labels, e } = window.lb, by = (l, f) => { const m = {}; for (const x of l) m[f(x)] = (m[f(x)] ?? 0) + 1; return Object.fromEntries(Object.entries(m).sort(([a], [c]) => (a < c ? -1 : 1))); };
  return { exact: !!e.city.exact, map: e.city.version, rows: window.layerList.map((l) => ({ id: l.id, name: l.name, group: l.group, on: l.on, ...(l.n ? { n: l.n } : {}) })), marks: { all: world.marks.size, by: by(world.marks.values(), (m) => m.layer.id) },
    names: { all: labels.list.length, by: by(labels.list, (p) => p.cls.split(' ')[0]) }, places: { all: app.poi.length, cards: app.poi.filter((p) => p.card || p.of).length }, search: { all: app.things().length, by: by(app.things(), (t) => t.sort) } };
});
let got, last = '', same = Date.now();
try {
  await page.goto(url + '/', { waitUntil: 'commit' }); await page.waitForFunction(() => window.lb?.fallback || (window.lb?.app && window.layerList), null, { timeout: until });
  if (await page.evaluate(() => window.lb.fallback)) throw new Error('the page shows its film instead of the map');
  // loaded: the exact heights are in, nothing has been asked for or has come for a while, and the numbers stand still
  for (const t0 = Date.now(); ; await page.waitForTimeout(1000)) {
    got = await count(); const s = JSON.stringify(got); if (s !== last) { last = s; same = Date.now(); }
    if (got.exact && Date.now() - same > 8000 && (Date.now() - moved > 8000 || open <= 0)) break;
    if (Date.now() - t0 > until) throw new Error(`not at rest after ${o.wait} s: ${got.exact ? '' : 'the exact heights are not in, '}${open} requests open`);
  }
  if (o.fail && !failed) throw new Error(`the page never asked for /city/${o.fail}, so nothing was made to fail`);
} catch (e) { await b.close(); quit(`${url}: ${e.message}${errs.size ? '\n' + [...errs].join('\n') : ''}`); }
await b.close(); delete got.exact;

const list = (m) => Object.entries(m).map(([k, n]) => `${k} ${n}`).join(', ');
if (o.json) console.log(JSON.stringify({ url, for: key, ...got, errors: [...errs] }, null, 1));
else {
  console.log(`${url}, map ${got.map}, feeds off, ${key}\n${got.rows.length} layers, in order:`); for (const l of got.rows) console.log(`  ${l.id.padEnd(16)}${(l.on ? 'on' : 'off').padEnd(5)}${l.group.padEnd(16)}${l.name}${l.n ? ` (${l.n})` : ''}`);
  console.log(`${got.marks.all} marks: ${list(got.marks.by)}\n${got.names.all} names on the map: ${list(got.names.by)}\n${got.places.all} places for search, ${got.places.cards} with a card\n${got.search.all} things search can find: ${list(got.search.by)}`);
}
for (const e of errs) console.error(`error on the page: ${e}`);
if (old) { const d = differences(old[key], got); console.error(d.length ? `Not as in ${o.with}:\n${d.map((l) => '  ' + l).join('\n')}` : `The same as in ${o.with}`); process.exitCode = d.length ? 1 : 0; }
if (o.save) { kept[key] = got; writeFileSync(o.save, `{\n${Object.entries(kept).map(([k, r]) => `${JSON.stringify(k)}: {\n${Object.entries(r).map(([f, v]) => ` ${JSON.stringify(f)}: ${f === 'rows' ? `[\n${v.map((l) => '  ' + JSON.stringify(l)).join(',\n')}\n ]` : JSON.stringify(v)}`).join(',\n')}\n}`).join(',\n')}\n}\n`); console.error(`Kept in ${o.save} as "${key}"`); }
