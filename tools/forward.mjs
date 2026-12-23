// Sends every visitor of an old address to the same page at the new one:  FORWARD_TO=https://new.example node tools/forward.mjs
// Browsers keep what follows the # themselves, so shared views still open where they should. Needs nothing installed.
import { createServer } from 'node:http';
const to = new URL(process.env.FORWARD_TO ?? '').origin;
createServer((q, r) => {
  if (q.url === '/healthz') { r.writeHead(200, { 'content-type': 'text/plain' }).end('ok'); return; }
  // the path alone is taken from the request, so nothing in it can name another site
  let path = '/'; try { const u = new URL(q.url, 'http://x'); path = u.pathname.replace(/^\/+/, '/') + u.search; } catch { /* the front page will do */ }
  // kept for an hour, not for good, so the old address can be put to use again
  r.writeHead(301, { location: to + path, 'cache-control': 'public, max-age=3600', 'access-control-allow-origin': '*' }).end();
}).listen(+(process.env.PORT ?? 8787), process.env.HOST ?? '0.0.0.0', () => console.log('forwarding to ' + to));
