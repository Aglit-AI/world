// Aglit World server — hosted.mjs
// How a packed release runs behind a proxy: one port on this machine only, one exact public origin, no arguments.
// server/hosted.json (written by tools/pack-release.mjs): { origin, frame: [origins that may show the game in a frame], preview, forwarded, version }.
// preview = sign-in is not connected on this server: players may enter, and their progress stays in their own browser.
// forwarded = the proxy in front adds the player's own address as the last entry of X-Forwarded-For, so limits count per player and not per proxy.
import http from 'node:http';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { staticHandler } from './static.mjs';
import { attach as attachVoice } from './voice/voice.mjs';
import { attach as attachLink } from './link/index.mjs';
import { remote } from './voice/remote.mjs';

/** An https origin written exactly the way browsers send it, or an error. */
export function exactOrigin(v) {
  if (typeof v !== 'string' || !v.startsWith('https://') || new URL(v).origin !== v) throw new Error('Not an exact https origin.');
  return v;
}

export async function start(root, attach) {
  let text;
  try { text = await readFile(path.join(root, 'server', 'hosted.json'), 'utf8'); } catch (err) { if (err.code === 'ENOENT') return false; throw err; }
  const cfg = JSON.parse(text), origin = exactOrigin(cfg.origin), frame = (cfg.frame || []).map(exactOrigin), preview = cfg.preview === true;
  const port = Number(process.env.PORT || 8080), files = staticHandler(root), csp = "frame-ancestors 'self'" + frame.map((f) => ' ' + f).join('');
  const json = (res, body) => { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(JSON.stringify(body)); };
  let coop = null;
  const server = http.createServer({ maxHeaderSize: 8192, headersTimeout: 10000, requestTimeout: 20000, keepAliveTimeout: 5000 }, (req, res) => {
    res.setHeader('Content-Security-Policy', csp);
    const at = String(req.url).split('?', 1)[0], get = req.method === 'GET';
    if (get && at === '/health') return json(res, { ok: true, game: 'Aglitica', version: String(cfg.version || ''), uptime: Math.round(process.uptime()), ...coop.stats() });
    if (get && at === '/auth/status' && preview) return json(res, { available: false, signedIn: false, preview: true });   // a sign-in proxy in front answers this itself
    return files(req, res);
  });
  server.on('clientError', (_e, socket) => { if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'); else socket.destroy(); });
  // the proxy in front adds the player's address last; everything before that could be made up
  const last = (req) => String(req.headers['x-forwarded-for'] || '').split(',').pop().trim();
  // without that header every player shares the proxy's address, so the per-address limit is then the server's own limit
  coop = attach(server, cfg.forwarded === true ? { origin, maxLinks: 256, maxPerIp: 16, ipOf: last } : { origin, maxLinks: 256, maxPerIp: 256 });
  attachLink(server, cfg.forwarded === true ? { origin, ipOf: last } : { origin });     // The Creator link (LINK.md 6 lists the paths a proxy must pass)
  // live replies come from the reply service on a Mac (server/voice/_mac/service.mjs); without these two settings the characters keep to their written lines
  const { AGLIT_VOICE_URL: url, AGLIT_VOICE_TOKEN: token } = process.env;
  if (url && token) attachVoice(server, { origin, engine: remote({ url, token }), playerOf: (req) => last(req) || req.socket.remoteAddress || '?' });
  // players' journeys, kept in the one data folder the hosting gives (its own small disk); without it they stay in each browser
  if (process.env.AGLIT_DATA_DIR) { const store = await import('./store.mjs'); store.attach(server, { store: store.open(process.env.AGLIT_DATA_DIR, { log: (t) => console.log(t) }), origin, ipOf: last, needAddr: true }); }
  await new Promise((ok, no) => { server.once('error', no); server.listen(port, '127.0.0.1', ok); });
  console.log('Aglitica (hosted) listens on 127.0.0.1:' + port);
  return true;
}
