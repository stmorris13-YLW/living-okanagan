// What a visit weighs (docs/PERFORMANCE.md): the city's own lists, compressed as they are sent. A file that outgrows its limit is made smaller, split, or fetched only when it is asked for;
// or the user agrees to a higher limit. The user agreed to these on 29 December 2026. The land and the squares of the map come from the map release, and are measured by hand.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, gzipSync } from 'node:zlib';
import { build, type Rollup } from 'vite';
import { expect, it } from 'vitest';
import { CITY } from '../../../shared/city.ts';
import { COURTS_FROM } from '../../../web/src/live/outdoors.ts';

const root = new URL('../static/', import.meta.url), kB = (f: string) => gzipSync(readFileSync(new URL(f, root)), { level: 6 }).length / 1000;
/** fetched on every visit, before anybody asks for anything. Seen in a browser on 29 December 2026; a new one belongs here too */
const FIRST = ['city/outdoors.json', 'city/burned.json', 'city/tours/tours.json', 'courses.json', 'city/o/meta.json', 'city/gazetteer.json'];
const LIMIT = { first: 230, one: 160, later: 70 };
const all = ['', 'city/', 'city/o/', 'city/tours/', 'city/trees/', 'city/photos/'].flatMap((d) => readdirSync(new URL(d, root)).filter((f) => f.endsWith('.json')).map((f) => d + f)), later = all.filter((f) => !FIRST.includes(f));

it('a first visit fetches lists of 230 kB at most, none over 160', () => { for (const f of FIRST) { expect(all).toContain(f); expect(kB(f), f).toBeLessThan(LIMIT.one); } expect(FIRST.reduce((n, f) => n + kB(f), 0)).toBeLessThan(LIMIT.first); });
it('what a layer or a panel fetches when it is asked for is 70 kB at most', () => { expect(later.length).toBeGreaterThan(15); expect(later.map((f) => [f, Math.round(kB(f))] as const).filter(([, n]) => n > LIMIT.later)).toEqual([]); });
it('and is not fetched before: the lists of stops, creeks, lake samples and climate are named only where they are asked for', () => {
  const src = (f: string) => readFileSync(new URL(`../../../web/src/${f}`, import.meta.url), 'utf8'); for (const [f, w] of [['live/stops.ts', '/city/stops.json'], ['live/creeks.ts', '/city/creeks.json'], ['live/lakes.ts', '/city/lakes.json'], ['live/citytrees.ts', '/city/trees/'], ['live/stay.ts', '/city/stay.json'], ['live/farms.ts', '/city/farms.json'], ['live/photos.ts', '/city/photos/index.json']]) expect(src(f).split(w), f).toHaveLength(3);   // once in its comment, once where it is fetched
  // when their layer is on, when something is typed in the search, and when a link names one; nobody else asks
  expect(src('live/outdoors.ts')).toMatch(/if \(layer\(id\)\?\.on\) void this\.want\(k\)/); expect(src('ui/app.ts').match(/late\?\.want\(/g)).toHaveLength(1); expect(src('ui/app.ts')).toMatch(/if \(typed\) \{ const coming = this\.hooks\.late\?\.want\(\);/); expect(src('ui/app.ts').match(/late\?\.bus\(/g)).toHaveLength(1); expect(src('ui/app.ts')).toMatch(/bus = s\.tell \? null/); for (const f of ['photo', 'ripe']) expect(src('ui/app.ts').match(new RegExp(`late\\?\\.${f}\\(`, 'g'))).toHaveLength(1); expect(src('ui/app.ts').match(/late\?\.samples\(/g)).toHaveLength(2); expect(src('ui/share.ts').match(/o\.late\?\.\(/g)).toHaveLength(1); expect(src('main.ts').match(/outdoors\.want\(/g)).toHaveLength(1); expect(src('main.ts')).not.toMatch(/(stops|creeks|lakes|climate)\.json/);
});

/** The page itself, built as for the site but not written, and counted as it is sent: compressed, all but the letters, which are already. The limit is the user's, of 29 December 2026 */
it('the page, its program, its styles and the letters it begins with are 450 kB at most', async () => {
  const { output } = (await build({ configFile: fileURLToPath(new URL('../../../web/vite.config.ts', import.meta.url)), logLevel: 'silent', build: { write: false } })) as Rollup.RollupOutput;
  const size = (f: Rollup.OutputAsset | Rollup.OutputChunk) => { const b = Buffer.from(f.type === 'chunk' ? f.code : f.source); return (/\.woff2$/.test(f.fileName) ? b : brotliCompressSync(b)).length / 1000; };
  // what is fetched before anybody presses anything, seen in a browser on 31 December 2026: the letters of the page, of its headings, and of the lakes' names. A part of the program that is loaded later is not counted
  const first = output.filter((f) => (f.type === 'chunk' ? !f.isDynamicEntry : /\.(css|html)$|worker.*\.js$|(instrument-sans-latin-wght-normal|newsreader-latin-(500-normal|400-italic))-[^.]*\.woff2$/.test(f.fileName)));
  expect(first.map((f) => f.fileName.replace(/-.{8}\./, '.')).sort()).toEqual(['assets/index.css', 'assets/index.js', 'assets/instrument-sans-latin-wght-normal.woff2', 'assets/newsreader-latin-400-italic.woff2', 'assets/newsreader-latin-500-normal.woff2', 'assets/tile.worker.js', 'index.html']);
  // the map opens too far off to need the courts, which would come with every visit else
  for (const v of [CITY.view.open, CITY.view.openPhone!]) expect(v.dist).toBeGreaterThan(COURTS_FROM);
  // and this much does wait: how a playground and a court are drawn, and what the cards of the landmarks say
  const later = output.filter((f) => f.type === 'chunk' && f.isDynamicEntry).map((f) => f.fileName.replace(/-.{8}\./, '.')); expect(later).toEqual(expect.arrayContaining(['assets/courts.js', 'assets/playgear.js'])); const main = output.find((f) => f.type === 'chunk' && !f.isDynamicEntry) as Rollup.OutputChunk; expect(main.code).toContain('Stuart Park Ice Rink'); expect(main.code).not.toContain('Spirit of Sail, by Robert Dow Reid');
  expect(first.reduce((n, f) => n + size(f), 0)).toBeLessThan(450);
}, 60e3);
