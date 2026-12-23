// Shows this folder as it is right now, for trying an edit before it is released: reload the page to see the newest files.
//   bash tools/dev.sh        (starts this file with its rights cut down, and again after a change to the server)
//   node tools/dev-server.mjs --origin https://dev.example:8448 [--port 8794] [--frame https://console.example]... [--data <folder>]
// Playing together, the players' limits, the Creator link and the kept journeys are the same modules, set the same way, as in a
// hosted release (server/hosted.mjs). Only live replies from a language model are missing here.
// Never make this public: it shows work nobody has reviewed. It listens on this computer only; inside the team it goes through
// Tailscale Serve, never Funnel, and it refuses requests that arrive through Funnel.
import http from 'node:http';
import path from 'node:path';
import { readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { staticHandler } from '../server/static.mjs';
import { exactOrigin } from '../server/hosted.mjs';
import { attach } from '../server/index.mjs';
import { attach as attachLink } from '../server/link/index.mjs';

const args = process.argv.slice(2), all = (name) => args.flatMap((a, i) => (a === name ? [args[i + 1]] : []));
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), origin = exactOrigin(all('--origin')[0]), data = all('--data')[0];
const port = Number(all('--port')[0] || 8794), csp = ["frame-ancestors 'self'", ...all('--frame').map(exactOrigin)].join(' ');
const files = staticHandler(root), funnel = (req) => req.headers['tailscale-funnel-request'] !== undefined;
const json = (res, body) => { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(JSON.stringify(body)); };
let coop = null, changed = 0;
const server = http.createServer({ maxHeaderSize: 8192, headersTimeout: 10000, requestTimeout: 20000, keepAliveTimeout: 5000 }, (req, res) => {
  res.setHeader('Content-Security-Policy', csp);
  if (funnel(req)) { res.writeHead(403, { Connection: 'close' }); res.end(); return; }
  const at = String(req.url).split('?', 1)[0], get = req.method === 'GET';
  if (get && at === '/auth/status') return json(res, { available: false, signedIn: false, preview: true });
  if (get && at === '/health') return json(res, { ok: true, version: 'work in progress', uptime: Math.round(process.uptime()), newerServerWaiting: changed > 0, ...coop.stats() });
  files(req, res);
});
server.prependListener('upgrade', (req, socket) => { if (funnel(req)) { socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'); socket.destroy(); } });
server.on('clientError', (_e, socket) => { if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'); else socket.destroy(); });
server.maxConnections = 200;
const last = (req) => String(req.headers['x-forwarded-for'] || '').split(',').pop().trim();      // Tailscale Serve adds the player's address
coop = attach(server, { origin, maxLinks: 96, maxPerIp: 16, ipOf: last });
attachLink(server, { origin, ipOf: last });
if (data) { const store = await import('../server/store.mjs'); store.attach(server, { store: store.open(data, { log: (t) => console.log(t) }), origin, ipOf: last, needAddr: true }); }
server.listen(port, '127.0.0.1', () => console.log(new Date().toISOString() + ' Aglitica (work in progress) on http://127.0.0.1:' + port + '/'));

// The page always gets the newest files, but the running server keeps the ones it started with. After a change it stops, for dev.sh to
// start it again: once nobody is playing, or after ten minutes at most. Open games come back by themselves.
const newest = (dir) => readdirSync(dir, { withFileTypes: true }).reduce((t, f) => { const p = path.join(dir, f.name);
  try { return Math.max(t, f.isDirectory() ? newest(p) : /\.m?js$/.test(f.name) ? statSync(p).mtimeMs : 0); } catch { return t; } }, 0);
const look = () => Math.max(newest(path.join(root, 'server')), newest(path.join(root, 'src'))), first = look();
setInterval(() => {
  const now = Date.now(), t = look(); if (t <= first) return; changed ||= now;
  if (now - t > 5000 && (!coop.stats().players || now - changed > 600000)) { console.log(new Date().toISOString() + ' starting again with newer server files'); process.exit(0); }
}, 5000).unref();
