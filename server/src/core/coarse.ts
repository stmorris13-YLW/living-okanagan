import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { gunzip, gzip } from 'node:zlib';
import { decodeHeight, encodeHeight, left, thin, worthThinning } from '../../../shared/heights.ts';

/** The name of the small file of heights, under /city/. It stands in no map: it is made here from the whole one. */
export const COARSE = 'height_4.bin';
const zip = promisify(gzip), unzip = promisify(gunzip), KEPT = fileURLToPath(new URL('../../../data/heights/', import.meta.url));
/** One made beforehand (tools/get-city.sh), for a server that has little of a processor to itself; under the version and the size of the whole file, so that it can only be of the same map. */
const kept = (dir: string, m: { v?: string }) => (m.v ? join(KEPT, `${m.v.replace(/\W/g, '')}-${statSync(join(dir, 'height.bin.gz')).size}.gz`) : null);
async function meta(dir: string) {
  const m = join(dir, 'meta.json'); if (!existsSync(join(dir, 'height.bin.gz'))) return null;
  const of = JSON.parse(String(existsSync(m) ? readFileSync(m) : await unzip(await readFile(m + '.gz')))) as { gw: number; gh: number; v?: string }; return worthThinning(of.gw, of.gh) ? of : null;
}
async function make(dir: string, { gw, gh }: { gw: number; gh: number }): Promise<Buffer> {
  const raw = await unzip(await readFile(join(dir, 'height.bin.gz'))); if (raw.length !== 2 * gw * gh + (raw.toString('latin1', 0, 4) === 'LBH2' ? 4 : 0)) throw new Error(`${dir}/height.bin.gz is not ${gw} x ${gh} heights`);
  const whole = decodeHeight(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length) as ArrayBuffer, gw, gh);
  return zip(encodeHeight(thin(whole, gw, gh), left(gw), left(gh)), { level: 9 });
}
const got = new Map<string, Promise<Buffer | null>>();
/** Every fourth height of the map in `dir`, gzipped; null where the whole file is small, or there is none. Read or made once, when first asked for. */
export function coarse(dir: string): Promise<Buffer | null> {
  let p = got.get(dir); if (!p) got.set(dir, (p = (async () => { const m = await meta(dir); if (!m) return null; const f = kept(dir, m); return f && existsSync(f) ? readFile(f) : make(dir, m); })().catch((e) => { console.error('coarse heights:', e); return null; }))); return p;
}
/** Makes it and keeps it for the server; tells where, or null where there is nothing to keep. */
export async function keep(dir: string): Promise<string | null> {
  const m = await meta(dir), f = m && kept(dir, m); if (!m || !f) return null; const b = await make(dir, m); mkdirSync(KEPT, { recursive: true }); writeFileSync(f + '.part', b); renameSync(f + '.part', f); return f;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) keep(process.argv[2]).then((f) => { if (f) console.log(`coarse heights kept in ${f}`); }, (e) => { console.error('coarse heights:', e); process.exitCode = 1; });
