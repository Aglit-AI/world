// Shows this folder as it is right now, for trying an edit before it is released: reload the page to see the newest files.
//   node tools/dev-server.mjs [--port 8794] [--frame https://console.example]...
// Never make this public: it shows work nobody has reviewed. It listens on this computer only; inside the team it goes through
// Tailscale Serve, never Funnel. It reads game files through the game's own allow-list (server/static.mjs), writes nothing,
// starts nothing and has no rooms, so playing with friends does not work here.
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { staticHandler } from '../server/static.mjs';
import { exactOrigin } from '../server/hosted.mjs';

const args = process.argv.slice(2), all = (name) => args.flatMap((a, i) => (a === name ? [args[i + 1]] : []));
const port = Number(all('--port')[0] || 8794), csp = ["frame-ancestors 'self'", ...all('--frame').map(exactOrigin)].join(' ');
const files = staticHandler(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
const server = http.createServer({ maxHeaderSize: 8192, headersTimeout: 10000, requestTimeout: 20000 }, (req, res) => {
  res.setHeader('Content-Security-Policy', csp);
  if (req.headers['tailscale-funnel-request']) { res.writeHead(403); res.end(); return; }      // public traffic is refused even if someone turns Funnel on
  if (req.method === 'GET' && String(req.url).split('?', 1)[0] === '/auth/status') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end('{"available":false,"signedIn":false,"preview":true}'); return;
  }
  files(req, res);
});
server.maxConnections = 100;
server.listen(port, '127.0.0.1', () => console.log('Aglitica (work in progress) on http://127.0.0.1:' + port + '/'));
