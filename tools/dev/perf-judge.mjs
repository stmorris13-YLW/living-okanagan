// What a measured run may be compared with, when a change counts as worse, and when a site is well. Only sums: no browser, no network,
// so tests/perf.test.ts holds it. What the numbers mean, and where the limits come from: docs/PERFORMANCE.md.

/** The browser draws without a graphics card: the same words as guessTier in web/src/engine/device.ts. */
export const software = (gpu) => /swiftshader|llvmpipe|softpipe|basic render|software/i.test(gpu ?? '');

/**
 * What is judged, in the order it is printed. Worse is a rise of more than `share` of what it was and of more than `least`: a small number
 * may double without anyone noticing, and a big one moves a little by itself. `card`: means something only with a graphics card.
 * `browser`: only where the browser is the same, which has its own habits with memory.
 */
export const LIMITS = {
  files: { what: 'map files fetched', share: 0.05, least: 5 },
  fileKB: { what: 'map, kB', share: 0.05, least: 150 },
  codeKB: { what: 'page, kB', share: 0.05, least: 50 },
  calls: { what: 'draw calls', share: 0.05, least: 12 },
  triangles: { what: 'triangles', share: 0.05, least: 40e3 },
  shapes: { what: 'shapes held', share: 0.05, least: 15 },
  textures: { what: 'textures held', share: 0.1, least: 2 },
  tileMB: { what: 'tiles held, MB', share: 0.05, least: 2 },
  heapMB: { what: 'memory of the page, MB', share: 0.1, least: 10, browser: true },
  faults: { what: 'errors and failed files', share: 0, least: 0 },
  loadMs: { what: 'time to the whole view, ms', share: 0.4, least: 1500, card: true },
  frameMs: { what: 'time of a frame, ms', share: 0.2, least: 1.5, card: true },
};

/** Only like is compared with like. Everything here has to be the same in both runs. */
export const SAME = { city: 'the city', map: 'the map', page: 'the page (built, or from the dev server)', tier: 'the quality', size: 'the size of the picture', kind: 'the kind of machine' };
export const unlike = (a, b) => [...(a.v === b.v ? [] : ['the form of the results']), ...Object.keys(SAME).filter((k) => a[k] !== b[k]).map((k) => `${SAME[k]}: ${a[k]} and ${b[k]}`)];
/** one word for the graphics card, and with one also the processor: speeds are read on such a machine */
export const kindOf = (m) => (software(m.gpu) ? 'no graphics card' : `${m.gpu}, ${m.cpu} x${m.cores}`);

const pose = (v) => JSON.stringify([v.pose, v.light ?? null, v.season ?? null]);
/** Two runs, the earlier first: what got worse, what got better, and what could not be compared, view by view. */
export function compare(was, now, limits = LIMITS) {
  const why = unlike(was, now), out = { like: !why.length, why, worse: [], better: [], left: [], views: 0 }; if (why.length) return out;
  for (const a of was.views) {
    const b = now.views.find((v) => v.name === a.name); if (!b) { out.left.push(`${a.name}: not measured this time`); continue; }
    if (pose(a) !== pose(b)) { out.left.push(`${a.name}: the view itself was changed`); continue; } out.views++;
    for (const [k, l] of Object.entries(limits)) {
      if ((l.card && now.kind === 'no graphics card') || (l.browser && was.browser !== now.browser)) continue;
      const x = a[k], y = b[k]; if (!Number.isFinite(x) || !Number.isFinite(y)) { if (Number.isFinite(x)) out.left.push(`${a.name}: ${l.what} not measured this time`); continue; }
      const by = y - x, row = { view: a.name, key: k, what: l.what, was: x, now: y, share: x ? by / x : null };
      if (Math.abs(by) > l.least && Math.abs(by) > l.share * x) out[by > 0 ? 'worse' : 'better'].push(row);
    }
  }
  for (const b of now.views) if (!was.views.some((a) => a.name === b.name)) out.left.push(`${b.name}: new, nothing to compare with`);
  return out;
}

/** Among kept runs, those this one may be compared with: the newest, and the first, which shows a slow creep no single step gives away. */
export function before(kept, now) {
  const l = kept.filter((k) => k.at < now.at && !unlike(k, now).length).sort((a, b) => a.at.localeCompare(b.at)); return { last: l.at(-1) ?? null, first: l.length > 1 ? l[0] : null };
}

/** How far apart runs of one and the same state lie: for each number, the widest gap in any view, as such and as a share. */
export function spread(runs) {
  const out = {}; for (const k of Object.keys(LIMITS)) for (const v of runs[0].views) {
    const n = runs.map((r) => r.views.find((x) => x.name === v.name)?.[k]).filter(Number.isFinite); if (n.length < 2) continue;
    const gap = Math.max(...n) - Math.min(...n), o = (out[k] ??= { gap: 0, share: 0, view: v.name }); if (gap > o.gap) Object.assign(o, { gap, view: v.name }); if (gap) o.share = Math.max(o.share, gap / Math.max(1e-9, Math.min(...n)));
  } return out;
}

/** seconds a server has after its start before it is asked how its feeds are: a sleeping site is woken by the question itself */
export const WAKING = 75;
const span = (ms) => (ms < 90e3 ? `${Math.round(ms / 1e3)} s` : ms < 5400e3 ? `${Math.round(ms / 60e3)} min` : `${Math.round(ms / 3600e3)} h`);
/**
 * A site and its feeds, from what /api/health and /api/sources answered. `ill`: visitors see something broken. `look`: a feed is silent
 * and the rest works. `waited`: a server that had only just started was given its time, twice. A feed without its key is not a fault, and one that has just missed a turn is still shown from its last answer.
 */
export function site(health, sources, now, waited = false) {
  const ill = [], look = [], notes = [], feeds = (Array.isArray(sources) ? sources : []).filter((s) => s.health);
  if (typeof health?.uptimeS !== 'number') return { state: 'ill', ill: ['/api/health did not answer as this project\'s server does'], look, notes };
  if (!Array.isArray(sources)) ill.push('/api/sources did not give its list');
  if (!health.sources?.total) ill.push('no feed is switched on'); else if (!health.ok) { if (health.uptimeS >= WAKING) ill.push('no feed works'); else if (waited) ill.push('the server starts again and again, and no feed gets to answer'); else look.push('the server has only just started, and no feed has answered yet'); }
  const on = feeds.filter((s) => s.health.state !== 'dormant'), young = health.uptimeS < 900, silent = [];
  for (const s of on) {
    const h = s.health, last = h.lastSuccess ?? s.lastSuccess, age = last ? now - last : null, said = last ? `last answer ${span(age)} ago` : 'no answer yet', due = Math.max(3 * h.intervalMs, 1800e3);
    if (h.state === 'error') silent.push(`${s.name}: failing, ${said}${h.error ? ` (${String(h.error).slice(0, 120)})` : ''}`);
    else if (h.state === 'starting' ? !young : age > due) silent.push(`${s.name}: ${said}, and it is asked every ${span(h.intervalMs)}`);
    else if (h.state !== 'ok') notes.push(`${s.name}: ${h.state}, ${said}`);
  }
  if (on.length > 3 && silent.length > on.length / 3) ill.push(`${silent.length} of ${on.length} feeds are silent`); look.push(...silent);
  const off = feeds.length - on.length; if (off) notes.push(`${off} ${off === 1 ? 'feed waits' : 'feeds wait'} for a key`); if (young) notes.push(`the server started ${span(health.uptimeS * 1e3)} ago`);
  return { state: ill.length ? 'ill' : look.length ? 'look' : 'well', ill, look, notes };
}
