import { vi } from 'vitest';
import type { Adapter } from '../server/src/core/adapter.ts';
import type { Db } from '../server/src/core/db.ts';
import type { Runner } from '../server/src/core/runtime.ts';
import type { Store } from '../server/src/core/store.ts';

/**
 * A stand-in for the internet, for the tests of what happens when a feed fails. Nobody is asked anything and no time passes:
 * `fetch` answers what the test says, and the clock is turned by hand.
 */
export type Answer = /** no connection */ 'down' | /** accepts the question and never answers */ 'silent' | /** starts to answer and never ends */ 'drip'
  | /** a status, with no more than its number to say */ number | { status: number; headers: Record<string, string>; body?: string } | { text: string } | { json: unknown } | { bytes: Buffer };
export interface Net { /** the answer to each address from now on */ say: (url: string, sent: Headers) => Answer; asked: string[] }

export const HTML = { text: '<!DOCTYPE html><html><head><title>Service unavailable</title></head><body>We will be right back.</body></html>' };

export function net(say: Net['say'], at: number): Net {
  vi.useFakeTimers({ now: at, toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'] });
  const n: Net = { say, asked: [] };
  // the real one runs on a clock that cannot be turned by hand
  vi.spyOn(AbortSignal, 'timeout').mockImplementation((ms) => { const c = new AbortController(); setTimeout(() => c.abort(new DOMException('The operation was aborted due to timeout', 'TimeoutError')), ms); return c.signal; });
  vi.stubGlobal('fetch', async (url: string, o: RequestInit = {}) => {
    n.asked.push(url); const a = n.say(url, new Headers(o.headers)), s = o.signal!;
    if (a === 'down') throw new TypeError('fetch failed');
    if (a === 'silent') return await new Promise((_, no) => s.addEventListener('abort', () => no(s.reason)));
    if (a === 'drip') return new Response(new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('{"features":[')); s.addEventListener('abort', () => c.error(s.reason)); } }));
    if (typeof a === 'number') return new Response(a === 204 || a === 304 ? null : 'no', { status: a });
    if ('status' in a) return new Response(a.status === 304 ? null : a.body ?? '', { status: a.status, headers: a.headers });
    return new Response('text' in a ? a.text : 'bytes' in a ? new Uint8Array(a.bytes) : JSON.stringify(a.json));
  });
  vi.spyOn(console, 'warn').mockImplementation(() => {}); vi.spyOn(console, 'log').mockImplementation(() => {});
  return n;
}
export function restore() { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.resetModules(); }

/** A feed as the server runs it, freshly loaded: feeds remember things between polls, and one test must not see another's. */
export async function feed(file: string, id: string, env: Record<string, string> = {}, db: Db | null = null): Promise<{ r: Runner; s: Store; /** one poll, with the clock turned until it is over; says how long it took */ poll(): Promise<number>; /** time goes by, and the server sweeps */ later(ms: number): void }> {
  const { Runner: R } = await import('../server/src/core/runtime.ts'), { Store: S } = await import('../server/src/core/store.ts');
  const a = ([(await import(file)).default].flat() as Adapter[]).find((x) => x.id === id); if (!a) throw new Error(`no feed ${id} in ${file}`);
  const s = new S(), r = new R(a, s, db, env as NodeJS.ProcessEnv);
  return {
    r, s, later: (ms) => { vi.setSystemTime(Date.now() + ms); s.sweep(); r.checkStale(); },
    async poll() {
      const t0 = Date.now(); let over = false, end = 0; const p = r.tick().finally(() => { over = true; end = Date.now(); });
      for (let i = 0; i < 400 && !over; i++) { for (let k = 0; k < 20 && !over; k++) await new Promise<void>((f) => setImmediate(f)); if (!over) await vi.advanceTimersByTimeAsync(1000); }
      if (!over) throw new Error(`${id}: the poll never ended`); await p; clearTimeout((r as unknown as { timer: NodeJS.Timeout }).timer); /* the test says when it asks again */ return end - t0;
    },
  };
}
