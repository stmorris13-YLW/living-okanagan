// What the server sends of a text file: the one the build made, unless its file was changed since (server/src/core/small.ts).
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { brotliDecompressSync } from 'node:zlib';
import { afterAll, expect, it } from 'vitest';
import { small, squeeze } from '../server/src/core/small.ts';

const dir = mkdtempSync(join(tmpdir(), 'small-')), p = join(dir, 'a.js'), at = (mtimeMs: number) => ({ mtimeMs }), read = (b: Buffer) => brotliDecompressSync(b).toString();
afterAll(() => rmSync(dir, { recursive: true }));
writeFileSync(p, 'the file'); writeFileSync(p + '.br', squeeze(Buffer.from('what the build made')));

it('sends what the build made, whichever of the two a copy of the site wrote first', () => { for (const t of [0, 5, -900]) expect(read(small(p, at(1e6), at(1e6 + t)))).toBe('what the build made'); });
it('compresses the file itself where the build made nothing, or where it was changed since', () => { expect(read(small(p, at(1e6), null))).toBe('the file'); expect(read(small(p, at(1e6), at(1e6 - 120e3)))).toBe('the file'); });
