import { defineConfig, type Plugin } from 'vite';
import { createHash } from 'node:crypto';
import { cpSync, createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { brotliCompress, constants } from 'node:zlib';
import { CITY, ENGINE, setAside, tagHead } from '../shared/city.ts';
import { COARSE, coarse } from '../server/src/core/coarse.ts';
const root = fileURLToPath(new URL('.', import.meta.url)), repo = join(root, '..');
const cityDir = join(repo, 'cities', CITY.id), cityStatic = join(cityDir, 'static'), out = join(root, '../dist');
const tiles = join(process.env.TILES_DIR ? resolve(repo, process.env.TILES_DIR) : join(root, 'public'), 'city');
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
// a plain horizon for a city that has not drawn its own skyline for the loading screen
const BOOT = '<svg viewBox="0 0 560 150" aria-hidden="true"><path class="ghost" pathLength="1" d="M0 128H560"/><path class="ink" pathLength="1" d="M0 128H560"/><path class="sea" d="M40 138q14-5 28 0t28 0M150 141q14-5 28 0t28 0 28 0M300 138q14-5 28 0t28 0M420 141q14-5 28 0t28 0 28 0"/></svg>';
// what the cards of the landmarks say is a file of its own, asked for by the first card that is opened; its address changes with what is in it, so that a browser may keep it
const aside = setAside(CITY), TOLD = 'landmarks.json', told = Object.keys(aside.told).length ? JSON.stringify(aside.told) : '';
const toldAt = told ? `/city/${TOLD}?v=${createHash('sha256').update(told).digest('hex').slice(0, 10)}` : undefined;
/** the parts of the program that are fetched when somebody first needs them (Part in web/src/live/late.ts) */
const LATER = /\/web\/src\/live\/(courts|playgear)\.ts$/;
const br = promisify(brotliCompress);
/** Every text of the built page as small as it gets, beside itself (x.js.br), for the server to send: done once here, where nobody waits for it. */
async function squeeze(dir: string) {
  const l = (readdirSync(dir, { recursive: true }) as string[]).map((f) => join(dir, f)).filter((f) => /\.(js|css|svg|json|webmanifest)$/.test(f) && statSync(f).isFile());
  await Promise.all(l.map(async (f) => { const s = readFileSync(f); writeFileSync(f + '.br', await br(s, { params: { [constants.BROTLI_PARAM_SIZE_HINT]: s.length } })); }));   // the strongest setting is the one it takes when none is named
}
const MIME: Record<string, string> = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.json': 'application/json', '.ico': 'image/x-icon', '.txt': 'text/plain' };

/** The city in use (CITY, boston when unset): its facts inlined for the browser, its words in the page, its own static files served and shipped. */
const city: Plugin = {
  name: 'city',
  config: () => ({ define: { __CITY__: JSON.stringify({ ...aside.city, told: toldAt, /* only the server asks them, and their addresses are nobody else's business */ devices: undefined }) } }),
  transformIndexHtml(html) {
    const boot = existsSync(join(cityDir, 'boot.svg')) ? readFileSync(join(cityDir, 'boot.svg'), 'utf8').trim() : BOOT;
    // what search engines and link previews read: the site and who made it, as schema.org data (%PUBLIC_URL% is filled in by the server)
    const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: CITY.title, description: CITY.description, url: '%PUBLIC_URL%/', ...(CITY.by ? { author: { '@type': 'Person', name: CITY.by.name, ...(CITY.by.url ? { url: CITY.by.url } : {}) } } : {}), ...(CITY.credit !== false ? { isPartOf: { '@type': 'WebSite', name: ENGINE.world[0], url: ENGINE.world[1] } } : {}) }).replace(/</g, '\\u003c');
    // the same credit About gives, for a reader without scripts
    const link = (t: string, u?: string) => (u ? `<a href="${esc(u)}">${esc(t)}</a>` : esc(t)), on = CITY.credit !== false;
    const by = [CITY.by ? `By ${link(CITY.by.name, CITY.by.url)}.` : '', on && CITY.repo !== ENGINE.repo ? `Built on ${link(ENGINE.title, ENGINE.repo)}.` : '', on ? `Part of ${link(...ENGINE.world)}.` : ''].filter(Boolean).join(' ');
    // the still on that page is a picture of the map, so whose map it is stands there too
    const own = (CITY.text?.attribution ?? []).map((x) => (typeof x === 'string' ? esc(x) : link(x[0], x[1]))).join(' · '), said = [own, by].filter(Boolean).map((x) => `<p>${x}</p>`).join('');
    return html.replaceAll('%CITY_TITLE%', esc(CITY.title)).replaceAll('%CITY_NAME%', esc(CITY.name)).replaceAll('%CITY_REGION%', esc(CITY.region)).replaceAll('%CITY_DESC%', esc(CITY.description)).replaceAll('%CITY_PICTURE%', esc(CITY.text?.picture ?? CITY.title)).replaceAll('%CITY_LD%', () => ld).replaceAll('%CITY_BY%', () => said).replaceAll('%CITY_BOOT%', boot).replaceAll('%CITY_TAGS%', () => tagHead(CITY));
  },
  configureServer(s) {
    // the baked tiles, kept gzipped on disk
    s.middlewares.use('/city', (req, res, next) => {
      const rel = (req.url ?? '').split('?')[0]; if (told && rel === `/${TOLD}`) { res.setHeader('content-type', 'application/json'); res.end(told); return; } let p = join(tiles, rel);
      const z = p + '.gz', own = normalize(join(cityStatic, 'city', rel)); if (!existsSync(z) && !existsSync(p) && own.startsWith(cityStatic) && existsSync(own)) p = own;   // small ones the city keeps with its code
      if (existsSync(z)) { res.setHeader('content-encoding', 'gzip'); res.setHeader('content-type', 'application/octet-stream'); createReadStream(z).pipe(res); }
      else if (existsSync(p) && p.includes('.')) { res.setHeader('content-type', p.endsWith('.json') ? 'application/json' : 'application/octet-stream'); createReadStream(p).pipe(res); }
      else if (rel === `/${COARSE}`) void coarse(tiles).then((b) => { if (b) { res.setHeader('content-encoding', 'gzip'); res.setHeader('content-type', 'application/octet-stream'); } else res.statusCode = 404; res.end(b ?? undefined); });
      else { res.statusCode = 404; res.end(); }
    });
    // the city's own pictures and film
    s.middlewares.use((req, res, next) => {
      const rel = normalize(decodeURIComponent((req.url ?? '').split('?')[0])).replace(/^([/\\])+/, ''), p = join(cityStatic, rel);
      if (!rel || rel.includes('..') || !p.startsWith(cityStatic) || !existsSync(p) || !statSync(p).isFile()) return next();
      const ext = /\.[a-z0-9]+$/i.exec(p)?.[0].toLowerCase() ?? ''; res.setHeader('content-type', MIME[ext] ?? 'application/octet-stream'); createReadStream(p).pipe(res);
    });
  },
  // only when the page is written, and where: a test builds it without writing anything
  async writeBundle(o) { const to = o.dir ?? out; if (existsSync(cityStatic)) cpSync(cityStatic, to, { recursive: true }); if (told) { mkdirSync(join(to, 'city'), { recursive: true }); writeFileSync(join(to, 'city', TOLD), told); } await squeeze(to); },
};

export default defineConfig({
  root,
  publicDir: join(root, 'static'),
  build: { outDir: out, emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 1200,
    // what the parts that come later share with the page stays in one file with it: apart, the two are 6 kB more to send
    rolldownOptions: { output: { codeSplitting: { groups: [{ name: (id) => (LATER.test(id) ? null : 'index'), includeDependenciesRecursively: false }] } } } },
  server: { port: 5173, host: true, proxy: { '/api': 'http://localhost:8787' } },
  plugins: [city],
});
