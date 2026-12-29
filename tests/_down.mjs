// Loaded before the server by tests/on-demand.test.ts: every address answers what the test wrote, and nobody is asked anything.
// Waits are a hundred times shorter, so that a provider that never answers is given up on at once.
import { readFileSync } from 'node:fs';
const wait = AbortSignal.timeout; AbortSignal.timeout = (ms) => wait.call(AbortSignal, ms / 100);
globalThis.fetch = async (url, o = {}) => {
  const [, a] = Object.entries(JSON.parse(readFileSync(process.env.ANSWERS, 'utf8'))).find(([k]) => String(url).includes(k)) ?? [];
  if (!a) throw new TypeError('fetch failed');
  if (a.silent) return await new Promise((_, no) => { const hold = setTimeout(() => {}, 60e3); o.signal.addEventListener('abort', () => { clearTimeout(hold); no(o.signal.reason); }); });
  return new Response(a.b64 ? Buffer.from(a.b64, 'base64') : a.body ?? '', { status: a.status ?? 200, headers: { 'content-type': a.type ?? 'application/json' } });
};
