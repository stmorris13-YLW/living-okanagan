// How heavy the map is, and where the frame time goes. What the numbers mean: docs/PERFORMANCE.md.
//   node tools/dev/perf.mjs views [--only 1,4] [--out f.json] [--keep] [--against f.json] [--url u] [--tier high] [--size 1280x720] [--pictures dir]
//       the city's ten fixed views (CITY; cities/<id>/perf.json), compared with the last kept run of the same kind.
//       --only measures some and joins them to --out, so a long run can be done in pieces; --keep puts it with the results in git
//   node tools/dev/perf.mjs compare was.json now.json     two runs;   node tools/dev/perf.mjs spread a.json b.json ..   how far runs of one state differ
//       these end with 0 when nothing got worse, 1 when something did, 2 when it could not be told
//   node tools/dev/perf.mjs "x,z,dist,az,tilt" [light] [w] [h] [dpr] [url] [parts]     where the frame time of one view goes: needs a graphics card
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, screen } from './browser.mjs';
import { LIMITS, before, compare, kindOf, software, spread } from './perf-judge.mjs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), city = process.env.CITY ?? 'boston', json = (f) => JSON.parse(readFileSync(f, 'utf8'));
const save = (f, d) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify({ ...d, views: undefined }, null, 1).replace(/\n}$/, ',\n "views": [\n') + d.views.map((v) => '  ' + JSON.stringify(v)).join(',\n') + '\n ]\n}\n'); };
const uncapped = ['--disable-frame-rate-limit', '--disable-gpu-vsync'];

/** The city's own list of views; a city without one is measured on the first ten of its saved places. */
function views() {
  const own = join(ROOT, 'cities', city, 'perf.json'), c = json(join(ROOT, 'cities', city, 'city.json')), f = existsSync(own) ? json(own) : { views: (c.places ?? []).slice(0, 10).map(([name, p]) => ({ name, pose: [p.x, p.z, p.dist, p.az, p.tilt], light: 13 })) };
  if (f.views.length !== 10 || new Set(f.views.map((v) => v.name)).size !== 10) throw new Error(`cities/${city}/perf.json must name ten views, each once: it has ${f.views.length}`); return { title: c.title, at: f.at ?? '2026-07-15T19:00:00Z', views: f.views };
}

/**
 * One view on a page of its own, from nothing to all of it, as a first visit there. So that two runs see the same: the day and the
 * quality are fixed, and the page is told that the server is away, so that no bus or shower of the moment is counted. Once a view is whole
 * the page goes on fetching the distant land of the entire map; that is the same for every view and depends on time, so it is held back.
 */
async function measure(b, v, o) {
  const [w, h] = o.size.split('x').map(Number), ctx = await b.newContext({ viewport: { width: w, height: h } }), p = await ctx.newPage(), faults = [], files = [], pages = [];
  p.on('pageerror', (e) => faults.push(e.message.slice(0, 200))); p.on('requestfinished', (r) => files.push(r)); p.on('requestfailed', (r) => faults.push(`${new URL(r.url()).pathname}: ${r.failure()?.errorText}`)); p.on('domcontentloaded', () => pages.push(1));
  await p.addInitScript(({ tier, at }) => {
    localStorage.setItem('lb.met', 'true'); localStorage.setItem('lb.quality', JSON.stringify(tier)); sessionStorage.setItem('lb.force', '1');
    const D = Date, off = D.parse(at) - D.now(); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } };
    window.EventSource = class { addEventListener() {} close() {} }; const get = window.fetch; window.fetch = (u, i) => (new URL(u?.url ?? u, location.href).pathname.startsWith('/api/') ? Promise.reject(new TypeError('no server while measuring')) : get(u, i));
    let lb; Object.defineProperty(window, 'lb', { get: () => lb, set: (x) => { lb = x; if (x.e) Object.defineProperty(x.e.city, 'loadedOnce', { get: () => false, set: () => {}, configurable: true }); } });
  }, { tier: o.tier, at: o.at });
  try {
    await p.goto(`${o.url}#${v.pose.join(',')}`, { waitUntil: 'commit' }); await p.waitForFunction(() => window.lb?.app || window.lb?.fallback, null, { timeout: 90000 });
    const it = await p.evaluate(() => ({ no: lb.fallback, gpu: lb.e?.gpu, map: lb.e?.city.meta.v ?? lb.e?.city.meta.built, city: lb.e?.city.meta.city, title: document.title })); if (it.no) throw new Error('the page does not run here: ' + it.no);
    if (it.title !== o.title) throw new Error(`${o.url} shows "${it.title}", and CITY=${city} is "${o.title}"`);
    // without a card one frame takes seconds, and files are taken in frame by frame: leave the drawing out until all are there
    const slow = software(it.gpu); await p.evaluate(({ v, slow }) => { const e = lb.e; if (slow) { lb.undrawn = [e.shadow, e.reflect, e.post.render]; e.shadow = e.reflect = () => {}; e.post.render = () => {}; } lb.clock.preview = v.season ?? null; lb.clock.setLight(v.light ?? 13); }, { v, slow });
    const whole = () => p.waitForFunction(() => { const c = lb.e.city, s = c.stats(), k = s.pending + s.queue + c.inflight; lb.calm = k ? 0 : (lb.calm ?? 0) + 1; return lb.calm > 20; }, null, { timeout: o.wait, polling: 50 });
    await whole(); const loadMs = await p.evaluate(() => Math.round(performance.now() - 1000));
    // the full heights come after the coarse ones, once the view is there: no part of its time, but of what a visit fetches and holds
    // (they wait for `loadedOnce`, which is held back above, or for a minute since `began`: so let the minute be over)
    await p.evaluate(() => { lb.e.city.began = -Infinity; }); await p.waitForFunction(() => { lb.calm = 0; return lb.e.city.exact !== false; }, null, { timeout: o.wait, polling: 100 }); await whole();
    let frameMs; if (!slow) { const l = []; for (let i = 0; i < 9; i++) { await p.waitForTimeout(600); l.push(await p.evaluate(() => lb.e.frameMs)); } frameMs = l.sort((a, b) => a - b)[4]; }
    // from here frame by frame: the sky and the snow settle undrawn, then a few whole frames, each with its shadows and reflections
    const d = await p.evaluate(({ slow, picture }) => {
      const e = lb.e, now = performance.now(), info = e.r.info; e.manual = true; const own = slow ? lb.undrawn : [e.shadow, e.reflect, e.post.render]; e.shadow = e.reflect = () => {}; e.post.render = () => {}; for (let i = 0; i < 200; i++) e.frame(0.1, now + i * 100);
      [e.shadow, e.reflect, e.post.render] = own; const px = new Uint8Array(4), gl = e.r.getContext(), ms = []; let calls = 0, triangles = 0, url;
      for (let i = 0; i < 4; i++) { const t = performance.now(); e.sDirty = true; e.frame(1 / 60, now + 20000 + i * 16); if (picture && i === 3) url = e.canvas.toDataURL('image/jpeg', 0.85); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); ms.push(performance.now() - t); calls = Math.max(calls, info.render.calls); triangles = Math.max(triangles, info.render.triangles); }
      const bytes = [...e.city.tiles.values()].reduce((s, t) => s + (t.state === 2 ? t.bytes : 0), 0); return { calls, triangles, shapes: info.memory.geometries, textures: info.memory.textures, tileMB: +(bytes / 1e6).toFixed(1), ms: ms.sort((a, b) => a - b)[1], url, tier: e.tier };
    }, { slow, picture: !!o.pictures });
    await whole().catch(() => { throw new Error('the view was not whole when it was drawn'); }); if (pages.length > 1) throw new Error('the page loaded itself again while it was measured');
    const heapMB = await p.evaluate(async () => { for (let i = 0; i < 3; i++) { window.gc?.(); await new Promise((r) => setTimeout(r, 200)); } return +(performance.memory.usedJSHeapSize / 1e6).toFixed(1); });
    const kinds = {}, n = { files: 0, map: 0, code: 0, dev: false }; for (const r of files) {
      const path = new URL(r.url()).pathname, bytes = (await r.sizes()).responseBodySize, res = await r.response(); if (path.startsWith('/@vite/')) n.dev = true; if (!path.startsWith('/city/')) { n.code += bytes; continue; }
      if (!res?.ok()) continue; /* a city without tours, say, answers that there are none: no fault */ n.files++; n.map += bytes; const k = /^\/city\/([a-z])\/-?\d/.exec(path)?.[1] ?? 'other'; kinds[k] = (kinds[k] ?? 0) + 1;
    }
    if (d.url) { mkdirSync(o.pictures, { recursive: true }); writeFileSync(join(o.pictures, `${v.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`), Buffer.from(d.url.split(',')[1], 'base64')); }
    return { at: { map: it.map, gpu: it.gpu, tier: d.tier, page: n.dev ? 'dev server' : 'built' }, view: { name: v.name, pose: v.pose, light: v.light, season: v.season, files: n.files, fileKB: Math.round(n.map / 1e3), codeKB: Math.round(n.code / 1e3), calls: d.calls, triangles: d.triangles, shapes: d.shapes, textures: d.textures, tileMB: d.tileMB, heapMB, faults: faults.length, loadMs, frameMs: +(frameMs ?? d.ms).toFixed(1), tiles: kinds, ...(faults.length ? { said: [...new Set(faults)].slice(0, 5) } : {}) } };
  } finally { await ctx.close(); }
}

const git = (...a) => { try { return execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' }).trim(); } catch { return ''; } };
const num = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(2)} M` : n >= 1e4 ? `${Math.round(n / 1e3)} k` : String(n));
function table(run) {
  const cols = Object.entries(LIMITS); console.log(['view'.padEnd(28), ...cols.map(([k]) => k.padStart(9))].join(' ')); for (const v of run.views) console.log([v.name.slice(0, 28).padEnd(28), ...cols.map(([k, l]) => ((num(v[k] ?? NaN) + (l.card && run.kind === 'no graphics card' ? '*' : '')).padStart(9)))].join(' '));
  if (run.kind === 'no graphics card') console.log('* not real: this machine draws without a graphics card. These two are kept, and never judged.');
}
/** says what a comparison found, and gives the number the program ends with */
function tell(was, now, name) {
  const c = compare(was, now); if (!c.like) { console.log(`Not compared with ${name}: another kind of run.\n  ${c.why.join('\n  ')}`); return 2; }
  const line = (r) => `  ${r.view}: ${r.what} ${num(r.was)} → ${num(r.now)}${r.share === null ? '' : ` (${r.share > 0 ? '+' : ''}${(r.share * 100).toFixed(0)} %)`}`;
  console.log(`Compared with ${name}: ${c.views} ${c.views === 1 ? 'view' : 'views'}.${c.worse.length ? '\nWORSE, beyond the limit:\n' + c.worse.map(line).join('\n') : ' Nothing worse beyond the limits.'}${c.better.length ? '\nBetter:\n' + c.better.map(line).join('\n') : ''}${c.left.length ? '\nNot compared:\n  ' + c.left.join('\n  ') : ''}`);
  return c.worse.length ? 1 : c.views && !c.left.length ? 0 : 2;
}

async function run(args) {
  const o = { url: 'http://localhost:5173/', tier: 'high', size: '1280x720', wait: 120000 }; for (let i = 0; i < args.length; i++) { const k = args[i].replace(/^--/, ''); if (k === 'keep') o.keep = true; else if (['only', 'out', 'against', 'url', 'tier', 'size', 'pictures'].includes(k) && args[i + 1]) o[k] = args[++i]; else throw new Error(`what is ${args[i]}? The first lines of this file say what can be asked`); }
  const c = views(); Object.assign(o, { title: c.title, at: c.at }); const pick = o.only ? o.only.split(',').map((n) => { const v = c.views[+n - 1]; if (!v) throw new Error(`there is no view ${n}`); return v; }) : c.views;
  const changed = git('status', '--porcelain', '--', 'web', 'shared', 'cities', 'package-lock.json', ':!cities/*/perf.json'); /* what the page is made of */
  const at = new Date().toISOString(), head = { v: 1, city, at, commit: git('rev-parse', '--short', 'HEAD') + (changed ? ' and changes not committed' : '') }; let out = o.out && existsSync(o.out) && o.only ? json(o.out) : null;
  for (const v of pick) for (let more = 1; more >= 0; more--) {
    const b = await launch(...o.size.split('x').map(Number), ['--js-flags=--expose-gc', '--enable-precise-memory-info', ...(screen ? uncapped : [])]);
    try {
      const r = await measure(b, v, o), m = { gpu: r.at.gpu, cpu: os.cpus()[0]?.model.trim() ?? '?', cores: os.cpus().length, memoryGB: Math.round(os.totalmem() / 1e9), system: `${os.platform()} ${os.arch()}` };
      const now = { ...head, map: r.at.map, page: r.at.page, tier: r.at.tier, size: o.size, kind: kindOf(m), machine: m, browser: b.version(), views: [] };
      if (!out) out = now; else { const why = ['city', 'commit', 'map', 'page', 'tier', 'size', 'kind', 'browser'].filter((k) => out[k] !== now[k]); if (why.length) throw new Error(`cannot be joined to ${o.out ?? 'this run'}, which has another ${why.join(', ')}`); }
      out.views = [...out.views.filter((x) => x.name !== v.name), r.view].sort((a, b) => c.views.findIndex((x) => x.name === a.name) - c.views.findIndex((x) => x.name === b.name)); if (o.out) save(o.out, out); console.log(`measured ${v.name}`); more = 0;
    } catch (e) { if (!more || /cannot be joined|shows "/.test(e.message)) throw e; console.log(`${v.name}: ${e.message.split('\n')[0]}. Once more`); /* a dev server that had to prepare something first, or a moment's pause */ }
    finally { await b.close(); }
  }
  console.log(`\n${c.title}, map ${out.map}, ${out.commit}, ${out.page}, quality ${out.tier}, ${out.size}\nMachine: ${out.kind}. ${out.machine.gpu}; ${out.machine.cpu}, ${out.machine.cores} cores, ${out.machine.memoryGB} GB; ${out.machine.system}; Chromium ${out.browser}\n`); table(out); console.log('');
  const kept = join(ROOT, 'tools/perf/kept', city), all = existsSync(kept) ? readdirSync(kept).filter((f) => f.endsWith('.json')).map((f) => ({ ...json(join(kept, f)), file: `tools/perf/kept/${city}/${f}` })) : []; let end = 0;
  const like = (r) => ({ ...r, views: r.views.filter((v) => out.views.some((x) => x.name === v.name)) });
  if (o.against) end = tell(like(json(o.against)), out, o.against); else { const { last, first } = before(all, out); if (!last) console.log('Nothing kept yet that this may be compared with: the same city, map, page, quality, size and kind of machine.'); else { end = tell(like(last), out, last.file); if (first) { if (compare(like(first), out).worse.length) { console.log('\nSince the first kept run of this kind:'); tell(like(first), out, first.file); } } } }
  if (out.views.length < 10) console.log(`\n${out.views.length} of ten views so far.`);
  if (o.keep) { if (out.views.length < 10) throw new Error('only a whole run is kept: ten views'); const f = join(kept, `${out.at.slice(0, 16).replace(':', '')}-${out.commit.slice(0, 7)}.json`); save(f, out); console.log(`\nKept as ${f.slice(ROOT.length)}`); }
  return end;
}

/** where the frame time of one view goes: the same view again and again, each time without one part */
async function parts([pose = '260,-400,4300,58,24', light = '13.2', w = '1533', h = '827', dpr = '2', url = 'http://localhost:5173/', which = 'shadow,ao,msaa,trees,bld,base,overlay,sea,water,far,farov,fleet,world,labels,half']) {
  const b = await launch(+w, +h, uncapped), ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr }), p = await ctx.newPage();
  await p.addInitScript(() => { localStorage.setItem('lb.met', 'true'); localStorage.setItem('lb.quality', '"high"'); });
  await p.goto(url, { waitUntil: 'commit' }); await p.waitForFunction(() => (window.lb?.app && !document.querySelector('.boot')) || window.lb?.fallback, null, { timeout: 90000 }); const no = await p.evaluate(() => lb.fallback); if (no) { await b.close(); throw new Error(`frame time cannot be measured here: ${no}`); }
  await p.evaluate(([pose, light]) => { const [x, z, dist, az, tilt] = pose.split(',').map(Number); lb.e.rig.snap({ x, z, dist, az, tilt }); lb.clock.setLight(+light); }, [pose, light]);
  await p.waitForTimeout(4000); await p.waitForFunction(() => lb.e.city.pending === 0 && lb.e.city.stats().queue === 0, null, { timeout: 60000 }).catch(() => {});
  const m = async (name, js, undo) => { if (js) await p.evaluate(js); await p.waitForTimeout(2600); const s = await p.evaluate(() => [lb.e.frameMs.toFixed(1), lb.e.r.info.render.calls, (lb.e.r.info.render.triangles / 1e6).toFixed(2), lb.e.r.domElement.width + 'x' + lb.e.r.domElement.height]); console.log(name.padEnd(14), s.join('  ')); if (undo) await p.evaluate(undo); };
  await m('all');
  for (const t of which.split(',')) {
    if (t === 'shadow') await m('no shadow', 'lb.s=lb.e.shadow;lb.e.shadow=()=>{}', 'lb.e.shadow=lb.s');
    else if (t === 'ao') await m('no ao', 'lb.e.post.aoOn=false', 'lb.e.post.aoOn=true');
    else if (t === 'msaa') await m('no msaa', 'lb.e.post.samples=0;lb.e.resize()', 'lb.e.post.samples=4;lb.e.resize()');
    else if (t === 'trees') await m('no trees', 'lb.e.city.showTrees=false', 'lb.e.city.showTrees=true');
    else if (t === 'fleet') await m('no fleet', 'lb.fleet.group.visible=false;lb.fleet.lines.visible=false', 'lb.fleet.group.visible=true;lb.fleet.lines.visible=true');
    else if (t === 'world') await m('no glyphs', 'lb.world.group.visible=false', 'lb.world.group.visible=true');
    else if (t === 'labels') await m('no labels', 'lb.labels.on=false', 'lb.labels.on=true');
    else if (t === 'half') await m('half res', 'lb.e.scale=.5;lb.e.resize()', 'lb.e.scale=1;lb.e.resize()');
    else await m('no ' + t, `lb.e.city.mats.${t}.visible=false`, `lb.e.city.mats.${t}.visible=true`);
  }
  await b.close();
}

const [what, ...rest] = process.argv.slice(2);
try {
  if (what === 'views') process.exitCode = await run(rest);
  else if (what === 'compare' && rest.length === 2) process.exitCode = tell(json(rest[0]), json(rest[1]), rest[0]);
  else if (what === 'spread' && rest.length > 1) { const s = spread(rest.map(json)); for (const [k, l] of Object.entries(LIMITS)) if (s[k]) console.log(l.what.padEnd(28), `at most ${num(+s[k].gap.toFixed(1))} apart (${s[k].view}), ${(s[k].share * 100).toFixed(1)} %`.padEnd(64), `limit ${l.share * 100} % and ${num(l.least)}`); }
  else if (!what || /^-?[\d.]+,/.test(what)) await parts(process.argv.slice(2));
  else throw new Error('the first lines of this file say what can be asked');
} catch (e) { console.error(`perf: ${e.message}`); process.exitCode = 2; }
