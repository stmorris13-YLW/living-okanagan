// Are a site and its feeds well?  node tools/dev/site.mjs [url] [--json] [--only-ill]
// Asks /api/health and /api/sources once each (health once or twice more if a sleeping server has to wake up), and nothing else: it is no load.
// Ends with 0 when all is well, 1 when a feed is silent and the rest works, 2 when the site itself is not well. docs/PERFORMANCE.md says more.
// With --only-ill a silent feed is told and counts as 0, for a check that nobody watches: any other number is then a fault, this program's own among them.
import { WAKING, site } from './perf-judge.mjs';
const args = process.argv.slice(2), url = (args.find((a) => !a.startsWith('--')) ?? 'http://localhost:8787').replace(/\/+$/, '');
const get = async (p, ms) => { const t = performance.now(), r = await fetch(url + p, { signal: AbortSignal.timeout(ms) }); if (!r.ok) throw new Error(`${p} answered ${r.status}`); return { d: await r.json(), ms: Math.round(performance.now() - t) }; };
let health, sources, end;
try {
  health = await get('/api/health', 20000).catch(async () => { await new Promise((r) => setTimeout(r, 5000)); return get('/api/health', 60000); }); for (let i = 0; i < 2 && health.d?.uptimeS < WAKING; i++) { await new Promise((r) => setTimeout(r, (WAKING + 5 - health.d.uptimeS) * 1000)); health = await get('/api/health', 30000); }
  sources = await get('/api/sources', 30000).catch(() => null); } catch (e) { end = { state: 'ill', ill: [`no answer: ${e.cause?.code ?? e.message}`], look: [], notes: [] }; }
end ??= site(health.d, sources?.d, Date.now(), true);
if (args.includes('--json')) console.log(JSON.stringify({ url, at: new Date().toISOString(), ...end, health: health?.d ?? null, ms: health?.ms ?? null }));
else {
  const h = health?.d; console.log(`${url}: ${{ well: 'well', look: 'works, but look at this', ill: 'NOT WELL' }[end.state]}`); for (const l of [...end.ill, ...end.look]) console.log(`  ! ${l}`); for (const l of end.notes) console.log(`    ${l}`);
  if (h) console.log(`    ${h.sources?.ok} of ${h.sources?.total} feeds work, ${h.entities} things and ${h.events} events on the map, server memory ${h.rssMb} MB, answered in ${health.ms} ms`);
}
process.exitCode = { well: 0, look: args.includes('--only-ill') ? 0 : 1, ill: 2 }[end.state];
