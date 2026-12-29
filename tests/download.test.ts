import { describe, expect, it } from 'vitest';
import { download } from '../web/src/engine/download.ts';

const sent = (...parts: number[][]) => new Response(new ReadableStream({ start(c) { for (const p of parts) c.enqueue(Uint8Array.from(p)); c.close(); } }));
describe('a file that is told of while it comes', () => {
  it('comes whole and in order, and the telling only goes forward', async () => { const k: number[] = []; expect([...new Uint8Array(await download(sent([1, 2], [3], [4, 5, 6]), 6, (q) => k.push(q)))]).toEqual([1, 2, 3, 4, 5, 6]); expect(k).toEqual([2 / 6, 0.5, 1]); });
  it('never tells of more than the whole, when the file is longer than thought', async () => { const k: number[] = []; await download(sent([1, 2, 3], [4]), 3, (q) => k.push(q)); expect(k).toEqual([1, 1]); });
  it('fails where the server says no, and does not take its page for the land', async () => { await expect(download(new Response('gone', { status: 503 }), 4, () => {})).rejects.toThrow('503'); });
});
