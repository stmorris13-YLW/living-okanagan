// Does the map open? Opens a running site on one view close to the ground, waits until it is whole, and looks at what it holds and draws.
// The view is the second of the city's ten (cities/<id>/perf.json): the first is so far out that it asks for no street and no single building.
//   CITY=kelowna node tools/dev/opens.mjs [url] [--picture f.png] [--wait seconds]
// It ends with 0 when the map opened, and 1, with what is wrong, when it did not. It says nothing of speed: that is perf.mjs. GitHub runs it on
// every pull request that is more than documents (.github/workflows/check.yml). Not for the live site: a visit there costs 10 MB.
import { existsSync, readFileSync } from 'node:fs';
import { launch } from './browser.mjs';
import { wrong } from './opens-judge.mjs';
const args = process.argv.slice(2), opt = (k) => { const i = args.indexOf(k); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const picture = opt('--picture'), wait = +(opt('--wait') ?? 100), url = args[0] ?? 'http://localhost:8787/', city = process.env.CITY ?? 'boston';
const perf = new URL(`../../cities/${city}/perf.json`, import.meta.url), at = existsSync(perf) ? '#' + JSON.parse(readFileSync(perf, 'utf8')).views[1].pose.join(',') : '';
const env = new URL(`../../cities/${city}/tiles.env`, import.meta.url), map = existsSync(env) ? /^CITY_FILE=.*-([0-9a-f]{10})\.tar\.gz/m.exec(readFileSync(env, 'utf8'))?.[1] : undefined;
const seen = { started: false, whole: false, waited: wait, errors: [], refused: [], failed: [], tiles: 0, kinds: {}, colours: 0, oneColour: 1, heights: false }, t0 = Date.now(), left = () => Math.max(1000, wait * 1000 - (Date.now() - t0));
const b = await launch(1100, 700);
try {
  const p = await b.newPage({ viewport: { width: 1100, height: 700 } }), path = (u) => new URL(u).pathname;
  p.on('pageerror', (e) => seen.errors.push(e.message.slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error' && /THREE\.|Shader Error/.test(m.text())) seen.errors.push(m.text().replace(/\s+/g, ' ').slice(0, 200)); /* what cannot be drawn is said only there */ });
  p.on('response', (r) => { if (r.status() >= 400 && path(r.url()).startsWith('/city/')) seen.refused.push(`${r.status()} ${path(r.url())}`); });
  p.on('requestfailed', (r) => { if (path(r.url()).startsWith('/city/') && r.failure()?.errorText !== 'net::ERR_ABORTED') seen.refused.push(`${r.failure()?.errorText} ${path(r.url())}`); });
  await p.addInitScript(() => { localStorage.setItem('lb.met', 'true'); sessionStorage.setItem('lb.force', '1'); /* it is drawn without a graphics card here, which the page refuses otherwise */ });
  await p.goto(url + at, { waitUntil: 'commit' });
  seen.started = await p.waitForFunction(() => window.lb?.fallback || (window.lb?.app && !document.querySelector('.boot')), null, { timeout: left() }).then(() => true, () => false);
  if (seen.started && !(seen.fallback = await p.evaluate(() => lb.fallback))) {
    // whole: nothing more to come for this view, for a while, and the full heights in the place of the coarse ones. A tile that fails is asked for again and again
    seen.whole = await p.waitForFunction(() => { const c = lb.e.city, s = c.stats(), bad = [...c.tiles.values()].some((t) => t.fails > 2); lb.calm = s.pending || s.queue || c.inflight || !c.exact ? 0 : (lb.calm ?? 0) + 1; return bad || lb.calm > 20; }, null, { timeout: left(), polling: 50 }).then(() => true, () => false);
    Object.assign(seen, await p.evaluate(() => {
      const e = lb.e, c = e.city, gl = e.r.getContext(), info = e.r.info; lb.clock.setLight(13); /* the same light at any hour */ e.manual = true; for (let i = 0; i < 3; i++) e.frame(0.1, performance.now() + i * 100); e.sDirty = true; e.frame(1 / 60, performance.now()); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); e.manual = false;
      const n = new Map(); let all = 0; for (let y = 4; y < h; y += 8) for (let x = 4; x < w; x += 8) { const i = (y * w + x) * 4, k = (px[i] >> 4) * 256 + (px[i + 1] >> 4) * 16 + (px[i + 2] >> 4); n.set(k, (n.get(k) ?? 0) + 1); all++; }
      return { city: c.meta.city ?? 'boston', map: c.meta.v, tiles: c.stats().tiles, kinds: [...c.tiles.values()].reduce((n, t) => (t.state === 2 ? { ...n, [t.kind]: (n[t.kind] ?? 0) + 1 } : n), {}), heights: c.exact === true, failed: [...c.tiles].filter(([, t]) => t.fails).map(([k]) => k), colours: n.size, oneColour: Math.max(...n.values()) / all, calls: info.render.calls, triangles: info.render.triangles };
    }));
    if (picture) await p.screenshot({ path: picture, timeout: 60000 }).catch((e) => console.log(`no picture: ${e.message.split('\n')[0]}`));
  }
} finally { await b.close(); }
const l = wrong(seen, { city, map }); console.log(JSON.stringify({ ...seen, seconds: Math.round((Date.now() - t0) / 1000) }));
if (l.length) { for (const w of l) console.log(`${process.env.GITHUB_ACTIONS ? '::error::' : ''}${w}`); process.exitCode = 1; } else console.log(`The map of ${city} opened: ${seen.tiles} tiles, map ${seen.map}`);
