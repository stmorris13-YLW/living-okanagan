import { spawn, type ChildProcess } from 'node:child_process';
import { request } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const PORT = 18000 + (process.pid % 2000), TO = 'https://new.example';
let p: ChildProcess;
/** raw, so that odd paths go out as they are written */
const get = (path: string) => new Promise<{ code: number; to?: string }>((ok, no) => { const r = request({ host: '127.0.0.1', port: PORT, path }, (s) => { s.resume(); ok({ code: s.statusCode!, to: s.headers.location }); }); r.on('error', no); r.end(); });

describe('the forwarder of an old address', () => {
  beforeAll(() => new Promise<void>((ok, no) => {
    p = spawn(process.execPath, ['tools/forward.mjs'], { env: { ...process.env, FORWARD_TO: TO + '/ignored', PORT: String(PORT), HOST: '127.0.0.1' }, stdio: ['ignore', 'pipe', 'inherit'] });
    p.stdout!.once('data', () => ok()); p.once('exit', (c) => no(new Error('stopped: ' + c)));
  }));
  afterAll(() => { p.removeAllListeners('exit'); p.kill(); });
  it('sends a page to the same page at the new address', async () => {
    expect(await get('/')).toEqual({ code: 301, to: TO + '/' });
    expect(await get('/media/social.jpg?x=1')).toEqual({ code: 301, to: TO + '/media/social.jpg?x=1' });
  });
  it('never sends anyone to a third site', async () => {
    for (const path of ['//evil.example/a', 'http://evil.example/a', '/\\evil.example', '/@evil.example', '///evil.example']) expect(new URL((await get(path)).to!).origin).toBe(TO);
  });
  it('answers the host that asks whether it is well', async () => { expect(await get('/healthz')).toEqual({ code: 200, to: undefined }); });
});
