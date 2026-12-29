import { spawn, type ChildProcess } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { cityId } from '../shared/city.ts';

/**
 * What the server fetches only when a visitor asks: camera and radar pictures, old maps, a tour's recordings, words from
 * Wikipedia. The real server, with all feeds off, in front of providers that are down, silent or wrong (docs/FEED-FAILURES.md).
 */
/** a free one, so that the tests of two cities can run side by side */
const PORT = await new Promise<number>((ok) => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address() as AddressInfo; s.close(() => ok(port)); }); }),  BASE = `http://127.0.0.1:${PORT}`, ROOT = join(import.meta.dirname, '..'), work = mkdtempSync(join(tmpdir(), 'lo-ondemand-')), ANSWERS = join(work, 'answers.json');
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).toString('base64'), JPG = Buffer.from([0xff, 0xd8, 0xff]).toString('base64');
const say = (a: Record<string, { status?: number; body?: string; b64?: string; type?: string; silent?: true }>) => writeFileSync(ANSWERS, JSON.stringify(a));
const get = async (p: string) => { const r = await fetch(BASE + p); return { status: r.status, keep: r.headers.get('cache-control') ?? '', type: r.headers.get('content-type') ?? '', text: await r.text() }; };
let server: ChildProcess, said = '';

beforeAll(async () => {
  const file = (f: string, v: unknown) => { mkdirSync(join(work, 'city', f, '..'), { recursive: true }); writeFileSync(join(work, 'city', f), JSON.stringify(v)); };
  file('meta.json', { city: cityId() }); file('past/maps.json', { maps: [{ id: 'old-map', url: 'https://maps.example/{z}/{x}/{y}', z: [0, 18] }] });
  file('tours/tours.json', { tours: [{ id: 'walk', stops: [{ a: 'https://sound.example/1.mp3', i: ['https://pictures.example/1.jpg', '', ''] }] }] });
  file('r/wiki.json', { Q1: ['One', 'One.jpg'], Q2: ['Two', null], Q3: ['Three', 'Three.jpg'], Q4: ['Four', null] }); say({});
  server = spawn(process.execPath, ['--import', 'tsx', '--import', './tests/_down.mjs', 'server/src/main.ts'], { cwd: ROOT, env: { ...process.env, ANSWERS, PORT: String(PORT), HOST: '127.0.0.1', DISABLE_ADAPTERS: '.', TILES_DIR: work, DATA_DIR: relative(ROOT, join(work, 'data')) }, stdio: ['ignore', 'pipe', 'pipe'] });
  for (const s of [server.stdout!, server.stderr!]) s.on('data', (d) => { said += d; });
  for (let i = 0; i < 100; i++) { if (await fetch(BASE + '/api/health').then(() => true, () => false)) return; await new Promise((r) => setTimeout(r, 100)); } throw new Error('the server did not start: ' + said);
}, 20000);
afterAll(() => { server.kill(); rmSync(work, { recursive: true, force: true }); });

describe('with every feed off', () => {
  it('the server answers, and says that no source is live', async () => {
    expect(JSON.parse((await get('/api/health')).text)).toMatchObject({ ok: false, sources: { ok: 0, total: 0 } }); expect(JSON.parse((await get('/api/snapshot')).text)).toMatchObject({ up: [], ev: [], env: [], health: [] });
    expect((await get('/city/meta.json')).status).toBe(200); expect(JSON.parse((await get('/api/sources')).text).length).toBeGreaterThan(5); expect((await get('/api/predictions?stop=1')).status).toBe(200);
  });
  it('relays only pictures that a live feed names', async () => { expect((await get('/api/img?u=' + encodeURIComponent('https://pictures.example/1.jpg'))).status).toBe(403); });
});

describe('a provider that is down for a moment', () => {
  const ALL = ['/city/past/old-map/3/1/1.png', '/city/tours/audio/walk/0.mp3', '/city/tours/img/walk/0.jpg', '/city/wiki/Q1.jpg'], HOSTS = ['maps.example', 'sound.example', 'pictures.example', 'commons.wikimedia.org'];
  it.each([['no connection', undefined], ['no answer', { silent: true as const }], ['"busy" (503)', { status: 503 }], ['"too many" (429)', { status: 429 }]])('is not remembered as having nothing: %s', async (_, a) => {
    say(a ? Object.fromEntries(HOSTS.map((h) => [h, a])) : {}); for (const p of ALL) expect([p, await get(p)]).toEqual([p, expect.objectContaining({ status: 502, keep: 'no-store' })]);
  });
  it('is asked again, and then kept', async () => { say({ 'maps.example': { b64: PNG }, 'pictures.example': { b64: JPG } }); expect(await get(ALL[0])).toMatchObject({ status: 200, type: 'image/png', keep: 'public, max-age=2592000' }); expect(await get(ALL[2])).toMatchObject({ status: 200, type: 'image/jpeg' }); });
  it('and one that has no such picture is believed, for a while', async () => { say({ 'maps.example': { status: 404 } }); expect(await get(ALL[0])).toMatchObject({ status: 404, keep: 'public, max-age=86400' }); });
  it('and a web page is not taken for a picture', async () => { say({ 'maps.example': { body: '<html>sorry</html>', type: 'image/png' } }); expect((await get(ALL[0])).status).toBe(404); });
});

describe('words from Wikipedia', () => {
  const words = { body: JSON.stringify({ extract: 'A building.', description: 'building', content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/One' } } }) }, maker = { body: JSON.stringify({ query: { pages: { 1: { imageinfo: [{ extmetadata: { Artist: { value: 'Someone' }, LicenseShortName: { value: 'CC BY 4.0' } } }] } } } }) };
  it('half of them are not kept for a day: the card does without, and the next one opened has the whole', async () => {
    say({ 'en.wikipedia.org': { status: 503 }, 'commons.wikimedia.org': maker }); expect(await get('/city/wiki/Q1.json')).toMatchObject({ status: 502, keep: 'no-store' });
    say({ 'en.wikipedia.org': words, 'commons.wikimedia.org': maker }); const b = await get('/city/wiki/Q1.json'); expect(b.keep).toBe('public, max-age=86400'); expect(JSON.parse(b.text)).toMatchObject({ text: 'A building.', by: 'Someone', licence: 'CC BY 4.0' });
    say({}); expect(JSON.parse((await get('/city/wiki/Q1.json')).text).text).toBe('A building.');   // kept here for a day
  });
  it('none, while it is busy, is not "there is no article"', async () => { say({ 'en.wikipedia.org': { status: 429 } }); expect(await get('/city/wiki/Q2.json')).toMatchObject({ status: 502, keep: 'no-store' }); say({ 'en.wikipedia.org': { status: 404 } }); expect((await get('/city/wiki/Q4.json')).status).toBe(404); });
  it('something else in their place is no answer', async () => { say({ 'en.wikipedia.org': { body: '<html>sorry</html>', type: 'text/html' }, 'commons.wikimedia.org': maker }); expect(await get('/city/wiki/Q3.json')).toMatchObject({ status: 502, keep: 'no-store' }); });
});
