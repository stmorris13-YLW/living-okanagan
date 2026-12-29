import { existsSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { gunzip, gzip } from 'node:zlib';
import { decodeHeight, encodeHeight, left, thin, worthThinning } from '../../../shared/heights.ts';

/** The name of the small file of heights, under /city/. It stands in no map: it is made here from the whole one. */
export const COARSE = 'height_4.bin';
const made = new Map<string, Promise<Buffer | null>>();
async function make(dir: string): Promise<Buffer | null> {
  const f = join(dir, 'height.bin.gz'), m = join(dir, 'meta.json'), z = m + '.gz'; if (!existsSync(f)) return null;
  const { gw, gh } = JSON.parse(String(existsSync(m) ? readFileSync(m) : await promisify(gunzip)(await readFile(z)))) as { gw: number; gh: number }; if (!worthThinning(gw, gh)) return null;
  const raw = await promisify(gunzip)(await readFile(f)); if (raw.length !== 2 * gw * gh + (raw.toString('latin1', 0, 4) === 'LBH2' ? 4 : 0)) throw new Error(`${f} is not ${gw} x ${gh} heights`);
  const whole = decodeHeight(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length) as ArrayBuffer, gw, gh);
  return promisify(gzip)(encodeHeight(thin(whole, gw, gh), left(gw), left(gh)), { level: 9 });
}
/** Every fourth height of the map in `dir`, gzipped; null where the whole file is small, or there is none. Made once, when first asked for. */
export function coarse(dir: string): Promise<Buffer | null> {
  let p = made.get(dir); if (!p) made.set(dir, (p = make(dir).catch((e) => { console.error('coarse heights:', e); return null; }))); return p;
}
