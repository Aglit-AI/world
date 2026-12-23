// Aglit World server — hosted.mjs
// How a packed release runs behind a proxy: one port on this machine only, one exact public origin, no arguments.
// server/hosted.json (written by tools/pack-release.mjs): { origin, frame: [origins that may show the game in a frame], preview, forwarded, version }.
// preview = sign-in is not connected on this server: players may enter, and their progress stays in their own browser.
// forwarded = the proxy in front adds the player's own address as the last entry of X-Forwarded-For, so limits count per player and not per proxy.
// public = this is the Production server that may be reached from the internet through Tailscale Funnel. Without it (Dev, Staging)
// every request that arrives through Funnel is refused: those stay inside the tailnet.
// login = the exact https origin of the Aglit login service: turns Production sign-in on (server/auth.mjs). It has no default, and a
// server whose sign-in settings do not fit together does not start. devLogin = the Dev sign-in instead, never on a public server.
import http from 'node:http';
import path from 'node:path';
import { readFile, access } from 'node:fs/promises';
import { staticHandler } from './static.mjs';
import { attach as attachVoice } from './voice/voice.mjs';
import { attach as attachLink } from './link/index.mjs';
import { remote } from './voice/remote.mjs';
import { policy } from './csp.mjs';
import { attachAuth, DEV_LOGIN } from './auth.mjs';

/** An https origin written exactly the way browsers send it, or an error. */
export function exactOrigin(v) {
  if (typeof v !== 'string' || !v.startsWith('https://') || new URL(v).origin !== v) throw new Error('Not an exact https origin.');
  return v;
}

/** The login address of these settings, '' without Production sign-in, or an error that says what does not fit. */
export function loginOf(cfg, dataDir) {
  if (cfg.login === undefined) return '';
  const login = exactOrigin(cfg.login), need = (ok, why) => { if (!ok) throw new Error('hosted.json: login ' + why + ' Not starting.'); };
  need(cfg.devLogin !== true, 'and devLogin exclude each other.');
  need(cfg.preview !== true, 'and preview exclude each other.');
  need(login !== DEV_LOGIN, 'is the Dev address.');
  need(login !== cfg.origin, 'is the game itself.');
  need(cfg.forwarded === true, 'needs "forwarded": true, so that limits count per visitor.');
  need(cfg.public !== true || cfg.environment === 'production', 'on a public server needs "environment": "production".');
  need(!!dataDir, 'needs AGLIT_DATA_DIR for the players\' journeys.');
  return login;
}

export async function start(root, attach) {
  let text;
  try { text = await readFile(path.join(root, 'server', 'hosted.json'), 'utf8'); } catch (err) {
    if (err.code !== 'ENOENT') throw err;
    // the packer leaves out server/check.mjs: a packed build without its settings must not quietly become an open local server
    if (await access(path.join(root, 'server', 'check.mjs')).then(() => false, () => true)) throw new Error('This is a packed release but server/hosted.json is missing. Not starting.');
    return false;
  }
  const cfg = JSON.parse(text), origin = exactOrigin(cfg.origin), frame = (cfg.frame || []).map(exactOrigin), preview = cfg.preview === true, open = cfg.public === true;
  const login = loginOf(cfg, process.env.AGLIT_DATA_DIR);
  // from the internet: nothing on a private server; on the public one no sign-in paths unless Production sign-in is set up
  const refused = (req) => req.headers['tailscale-funnel-request'] !== undefined && (!open || (!login && String(req.url).startsWith('/auth/')));
  const port = Number(process.env.PORT || 8080), files = staticHandler(root), csp = policy(root, frame);
  const json = (res, body) => { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(JSON.stringify(body)); };
  const server = http.createServer({ maxHeaderSize: 8192, headersTimeout: 10000, requestTimeout: 20000, keepAliveTimeout: 5000 }, (req, res) => {
    const at = String(req.url).split('?', 1)[0], get = req.method === 'GET';
    // the public answer says only that it runs and which version; a hosted build has no counters page at all
    if (get && at === '/health') return json(res, { ok: true, version: String(cfg.version || '') });
    if (get && at === '/auth/status' && preview) return json(res, { available: false, signedIn: false, preview: true });   // a sign-in proxy in front answers this itself
    return files(req, res);
  });
  // Outermost: the link, voice and store handlers listen on the same server and may answer before the handler above, so the
  // Funnel refusal and the content policy sit on emit itself, ahead of every listener, whatever order they were added in.
  const emit = server.emit.bind(server);
  server.emit = (ev, req, out, ...rest) => {
    if (ev === 'request' || ev === 'checkContinue' || ev === 'checkExpectation') {
      out.setHeader('Content-Security-Policy', csp);
      if (refused(req)) { out.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', Connection: 'close' }); out.end('Not public.\n'); return true; }
      // only /health itself is an answer for everybody; whatever is ever added below it stays inside
      if (String(req.url).startsWith('/health/')) { out.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', Connection: 'close' }); out.end('Not found.\n'); return true; }
    } else if ((ev === 'upgrade' || ev === 'connect') && refused(req)) { out.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'); out.destroy(); return true; }
    return emit(ev, req, out, ...rest);
  };
  server.on('clientError', (_e, socket) => { if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'); else socket.destroy(); });
  // the proxy in front adds the player's address last; everything before that could be made up
  const last = (req) => String(req.headers['x-forwarded-for'] || '').split(',').pop().trim();
  // without that header every player would share the proxy's address: then nobody may connect rather than everybody under one allowance
  // limits agreed with Hosting for worlds filled by default: 16 players in all, 8 per world (NET.MAX_PLAYERS), 4 per address, 3 worlds opened per address
  attach(server, { origin, maxLinks: 16, maxPerIp: 4, roomsPerIp: 3, maxRooms: 8, ipOf: cfg.forwarded === true ? last : () => '' });
  attachLink(server, cfg.forwarded === true ? { origin, ipOf: last } : { origin });     // The Creator link (LINK.md 6 lists the paths a proxy must pass)
  // live replies come from the reply service on a Mac (server/voice/_mac/service.mjs); without these two settings the characters keep to their written lines
  const { AGLIT_VOICE_URL: url, AGLIT_VOICE_TOKEN: token } = process.env;
  if (url && token) attachVoice(server, { origin, engine: remote({ url, token }), playerOf: (req) => last(req) || req.socket.remoteAddress || '?' });
  // players' journeys, kept in the one data folder the hosting gives (its own small disk); without it they stay in each browser
  if (process.env.AGLIT_DATA_DIR) {
    const { open: openStore, attach: attachStore } = await import('./store.mjs');
    const store = openStore(process.env.AGLIT_DATA_DIR, { log: t => console.log(t) });
    let accountOf;
    const { guestOf } = attachStore(server, { store, origin, ipOf: last, needAddr: true,
      accountOf: req => accountOf?.(req) });
    if (login) accountOf = attachAuth(server, { store, origin, ipOf: last, guestOf, login, open });
    else if (cfg.devLogin === true && !open && cfg.forwarded === true) accountOf = attachAuth(server, { store, origin, ipOf: last, guestOf });
  }
  await new Promise((ok, no) => { server.once('error', no); server.listen(port, '127.0.0.1', ok); });
  console.log('Aglitica (hosted) listens on 127.0.0.1:' + port);
  return true;
}
