import { readFileSync } from 'node:fs';
import { brotliCompressSync, constants } from 'node:zlib';

type Times = { mtimeMs: number };
/** Compressed here and now, while somebody waits: well, but not as small as it gets. */
export const squeeze = (b: Buffer): Buffer => brotliCompressSync(b, { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } });
/**
 * A text file as it is sent. The build lays one beside it that is as small as it gets (x.js.br, web/vite.config.ts); it is not used when the file was
 * changed by hand since. A copy of the site may set the times of the two in any order, so a minute is let pass.
 */
export const small = (p: string, of: Times, br: Times | null): Buffer => (br && br.mtimeMs >= of.mtimeMs - 60e3 ? readFileSync(p + '.br') : squeeze(readFileSync(p)));
