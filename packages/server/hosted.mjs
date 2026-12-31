// World server — hosted.mjs
// How a packed release runs behind a proxy: one port on this machine only, one exact public origin, no arguments.
// server/hosted.json (written by tools/pack-release.mjs): { origin, frame: [origins that may show the game in a frame], preview, forwarded, version }.
// preview = sign-in is not connected on this server: players may enter, and their progress stays in their own browser.
// forwarded = the proxy in front adds the player's own address as the last entry of X-Forwarded-For, so limits count per player and not per proxy.
// public = this is the Production server that may be reached from the internet through Tailscale Funnel. Without it (Dev, Staging)
// every request that arrives through Funnel is refused: those stay inside the tailnet.
// edgeKeyHash = the SHA-256 (64 hex digits) of a key that only our own proxy at the public address knows (infra/cloudflare/world-address). A request that
// carries that key in X-Aglitica-Edge is believed about its visitor: X-Aglitica-Visitor is then the player's address, since the proxy before this
// server writes only the public proxy's address into X-Forwarded-For. The key itself is in no file here, and neither header is ever logged or sent back.
// login = the exact https origin of the Aglit login service: turns Production sign-in on (server/auth.mjs). It has no default, and a
// server whose sign-in settings do not fit together does not start. devLogin = the Dev sign-in instead, never on a public server.
import { diagnostics } from './diagnostics.mjs';
import { surveys } from './survey.mjs';
import http from 'node:http';
import path from 'node:path';
import { createHash, timingSafeEqual } from 'node:crypto';
import { readFile, access } from 'node:fs/promises';
import { staticHandler } from './static.mjs';
import { attach as attachLink } from './link/index.mjs';
import { attach as attachDesign, fromEnv as designerFrom } from './design/door.mjs';
import { policy, avatarPolicy, avatarWorker, metricsPolicy } from './csp.mjs';
import { addrKey } from './addr.mjs';
import {petShop} from './pet-shop.mjs';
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

/**
 * How this server learns who a visitor is: (req) => an address as text, to be read with addrKey ('' or junk: nobody to count, callers refuse).
 * Always the last entry of X-Forwarded-For, which the proxy in front writes itself; everything before it could be made up.
 * With edgeKeyHash, a request whose X-Aglitica-Edge is the key behind that hash names its visitor in X-Aglitica-Visitor instead, and
 * must name one. Without the right key both headers count for nothing, whatever they say. Throws when the setting does not fit.
 */
export function visitorOf(cfg) {
  const last = (req) => String(req.headers['x-forwarded-for'] || '').split(',').pop().trim();
  if (cfg.edgeKeyHash === undefined) return last;
  if (typeof cfg.edgeKeyHash !== 'string' || !/^[0-9a-f]{64}$/.test(cfg.edgeKeyHash)) throw new Error('hosted.json: edgeKeyHash must be the SHA-256 of the key as 64 hex digits in lower case. Not starting.');
  if (cfg.forwarded !== true) throw new Error('hosted.json: edgeKeyHash needs "forwarded": true. Not starting.');
  const want = Buffer.from(cfg.edgeKeyHash, 'hex');
  return (req) => {
    const key = req.headers['x-aglitica-edge'];             // sent twice it arrives joined, and then it is not the key
    if (typeof key !== 'string' || !key || key.length > 512 || !timingSafeEqual(createHash('sha256').update(key).digest(), want)) return last(req);
    const who = req.headers['x-aglitica-visitor'];
    return typeof who === 'string' && addrKey(who) ? who.trim() : '';
  };
}

/** Whether these settings ask for live replies. AGLIT_VOICE=off (also 0, no or false) turns them off, whatever else is set. */
export const voiceOn = (env) => !!(env.AGLIT_VOICE_URL && env.AGLIT_VOICE_TOKEN) && !/^(off|0|no|false)$/i.test(String(env.AGLIT_VOICE || '').trim());

/** Room in the whole server, and what one visitor may take of it. The hosting gives this process 1024 open files; each connection is one.
 *  asks: requests being answered · bodies: requests whose body is still arriving. A page load asks for hundreds of small files at once:
 *  they come from memory (static.mjs) and are gone in milliseconds, so three players behind one address stay far below. */
export const ROOM = { connections: 880, checkMs: 2000, asks: 300, bodies: 12 };

/** What the players' journeys may take, from AGLIT_DATA_MB and AGLIT_FREE_MB (space on the volume that must stay free); the store's own values without them. */
export function storeLimits(env) {
  const mb = (name, least) => {
    const v = env[name]; if (v === undefined || v === '') return undefined;
    if (!/^\d{1,8}$/.test(v) || Number(v) < least) throw new Error(name + ' must be a whole number of megabytes, ' + least + ' or more. Not starting.');
    return Number(v) * 1048576;
  };
  return { maxBytes: mb('AGLIT_DATA_MB', 16), freeBytes: mb('AGLIT_FREE_MB', 0) };
}

/** Counts what each visitor has going on. enter(req, res) -> false when that is too much; the caller then answers 429. */
export function visitors(nameOf, L = ROOM) {
  const all = new Map(), up = new Map();
  const add = (m, k, n) => { const v = (m.get(k) || 0) + n; if (v) m.set(k, v); else m.delete(k); };
  return { all, up, enter(req, res) {
    const who = nameOf(req); if (!who) return true;
    const sock = req.socket, body = req.headers['transfer-encoding'] !== undefined || Number(req.headers['content-length']) > 0;
    if ((all.get(who) || 0) >= L.asks || (body && (up.get(who) || 0) >= L.bodies)) return false;
    let here = true; add(all, who, 1);
    const gone = () => { if (here) { here = false; add(all, who, -1); } };
    res.once('close', gone);
    if (body) {
      // counted until the whole body is here. An answer that did not wait for it ends the connection, or the rest would hold it uncounted
      add(up, who, 1);
      let coming = true; const done = () => { if (coming) { coming = false; add(up, who, -1); sock.off('close', done); } };
      req.once('end', done); sock.once('close', done);
      res.once('close', () => { if (coming && !req.complete) { sock.end(); setTimeout(() => sock.destroy(), 1000).unref(); } });
    }
    return true;
  } };
}

// Hosted only. Set WORLD_AGENT_OWNER_PLAYER_ID in the private production process
// environment. Have the login service operator independently verify the owner,
// then transfer the exact playerId issued for this World production client from
// the trusted identity record directly into secret storage. Never log it or use
// a profile name, journey identifier, browser value or the first signed-in user.
// Without an independently verified mapping leave it unset. Dev's visitor relay
// lives separately in tools/dev-server.mjs and must never be imported here.
export function hostedAgent(origin, owner, accountOf) {
  const host = new URL(origin).host;
  const configured = typeof owner === 'string' && /^p_[a-f0-9]{64}$/.test(owner);
  return (req, res) => {
    const deny = status => res.writeHead(status, { 'Cache-Control': 'no-store' }).end();
    const h = req.headers;
    if (req.method !== 'POST' || req.url !== '/dev/aglit' || h.host !== host ||
        h.origin !== origin || h['sec-fetch-site'] !== 'same-origin' ||
        h['content-type'] !== 'application/json' || h['x-world-agent'] !== '1') return deny(403);
    // Proxies carry routing metadata only. Never accept alternate credentials.
    if (Object.keys(h).some(k => /^(?:authorization$|proxy-authorization$|forwarded$|x-(?:forwarded-(?!for$|proto$|port$)|auth|user|player|account|aglit-|world-player|journey-owner))/.test(k)))
      return deny(403);
    const player = accountOf(req);
    if (!player) return deny(401);
    if (!configured || player !== owner) return deny(403);
    // No provider yet. Do not read the body or relay cookies, tokens or requests.
    return deny(503);
  };
}

export async function start(root, attach, serverDir = path.join(root, 'server')) {
  let text;
  try { text = await readFile(path.join(serverDir, 'hosted.json'), 'utf8'); } catch (err) {
    if (err.code !== 'ENOENT') throw err;
    // the packer leaves out server/check.mjs: a packed build without its settings must not quietly become an open local server
    if (await access(path.join(serverDir, 'check.mjs')).then(() => false, () => true)) throw new Error('This is a packed release but server/hosted.json is missing. Not starting.');
    return false;
  }
  const cfg = JSON.parse(text), origin = exactOrigin(cfg.origin), frame = (cfg.frame || []).map(exactOrigin), preview = cfg.preview === true, open = cfg.public === true;
  const login = loginOf(cfg, process.env.AGLIT_DATA_DIR);
  // from the internet: nothing on a private server; on the public one no sign-in paths unless Production sign-in is set up
  const refused = (req) => req.headers['tailscale-funnel-request'] !== undefined && (!open || (!login && String(req.url).startsWith('/auth/')));
  // the proxy in front adds the player's address last; everything before that could be made up. Behind our own public proxy: visitorOf
  const last = visitorOf(cfg);
  const visitor = cfg.forwarded === true ? (req) => addrKey(last(req)) : () => '';      // '' = asked on this machine itself, such as a health check: not counted
  const limits = storeLimits(process.env), count = visitors(visitor);
  const port = Number(process.env.PORT || 8080), files = staticHandler(root, { memory: true, ipOf: visitor, clientPrefix: cfg.clientPrefix }), csp = policy(root, frame, false, open && cfg.environment === 'production'), campusCsp = policy(root, frame, true);
  // Only the public game entry document can be embedded by Production Console.
  const gameCsp = open && cfg.environment === 'production' && origin === 'https://world.aglit.ai'
    ? policy(root, ['https://console.aglit.ai'], false, true)
    : csp;
  const json = (res, body) => { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(JSON.stringify(body)); };
  const receiveDiagnostic=diagnostics(origin,root);
  const receiveSurvey=surveys({data:process.env.AGLIT_DATA_DIR,origin,ipOf:visitor,accountOf:req=>accountOf?.(req)});
  const agent = hostedAgent(origin, open && cfg.environment === 'production' && login
    ? process.env.WORLD_AGENT_OWNER_PLAYER_ID : undefined, req => accountOf?.(req));
  let shop;
  const server = http.createServer({ maxHeaderSize: 8192, headersTimeout: 10000, requestTimeout: 20000, connectionsCheckingInterval: ROOM.checkMs, keepAliveTimeout: 5000 }, (req, res) => {
    if (req.url.split('?', 1)[0] === '/dev/aglit') return agent(req, res);
    if (req.method==='GET' && (req.url==='/channels/earth'||req.url==='/channels/dream'))
      return hub.channelCounts(res,req.url==='/channels/earth');
    if(req.url==='/pet-shop'||req.url.startsWith('/pet-shop/')){
      if(shop)return shop.handle(req,res);
      res.writeHead(503,{'Cache-Control':'no-store'});return res.end();
    }
    if (req.url === '/diagnostics') return receiveDiagnostic(req,res);
    if (req.url === '/survey') return receiveSurvey(req,res);
    const at = String(req.url).split('?', 1)[0], get = req.method === 'GET';
    // the public answer says only that it runs and which version; a hosted build has no counters page at all
    if (get && at === '/health') return json(res, { ok: true, version: String(cfg.version || '') });
    if (get && at === '/auth/status' && preview) return json(res, { available: false, signedIn: false, preview: true });   // a sign-in proxy in front answers this itself
    return files(req, res);
  });
  // Opt-in per deployment. Raising a channel limit never raises total
  // admission or removes the headroom for HTTP requests and reconnects.
  const maxLinks=cfg.multiplayer?.maxLinks ?? 64;
  const earthSeats=cfg.multiplayer?.earthSeats ?? 32;
  if (!Number.isInteger(maxLinks) || maxLinks<1 || maxLinks>10000 ||
      !Number.isInteger(earthSeats) || earthSeats<1 || earthSeats>200)
    throw new Error('Invalid hosted multiplayer limits');
  server.maxConnections = ROOM.connections + Math.max(0,maxLinks-64);
  // Outermost: the link and store handlers listen on the same server and may answer before the handler above, so the
  // Funnel refusal and the content policy sit on emit itself, ahead of every listener, whatever order they were added in.
  const emit = server.emit.bind(server);
  server.emit = (ev, req, out, ...rest) => {
    if (ev === 'request' || ev === 'checkContinue' || ev === 'checkExpectation') {
      const page=req.url.split('?')[0];
      // The game itself keeps its existing script and connection policy.
      out.setHeader('Content-Security-Policy', avatarWorker(page) ? avatarPolicy : page === '/src/analytics/visits.html' ? metricsPolicy : page === '/src/worlds/earth/districts/index.html' ? campusCsp :
        (page === '/' || page === '/index.html') ? gameCsp : csp);
      if (refused(req)) { out.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', Connection: 'close' }); out.end('Not public.\n'); return true; }
      // only /health itself is an answer for everybody; whatever is ever added below it stays inside
      if (String(req.url).startsWith('/health/')) { out.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', Connection: 'close' }); out.end('Not found.\n'); return true; }
      if (!count.enter(req, out)) { out.writeHead(429, { 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': '2', Connection: 'close' }); out.end('Too many requests at once.\n'); return true; }
    } else if ((ev === 'upgrade' || ev === 'connect') && refused(req)) { out.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'); out.destroy(); return true; }
    return emit(ev, req, out, ...rest);
  };
  server.on('clientError', (_e, socket) => { if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'); else socket.destroy(); });
  // without that header every player would share the proxy's address: then nobody may connect rather than everybody under one allowance
  // Allow 50 occupied public channels plus headroom while preserving the per-world and per-address limits.
  // joinRate: new connections per address, one every two seconds after the first twelve, so that reconnecting does not renew what one connection may do
  let accountOf, store;
  const { hub } = attach(server, { origin, enforceTeleportCooldown: cfg.environment === 'production', version: String(cfg.version || ''), chatCheck: req => accountOf?.chatCheck(req), accountOf: req => accountOf?.(req),
    profileOf: id => store.readProfile(id), guestName: (...args) => store?.guestName(...args),
    maxLinks, earthSeats, maxPerIp: 4, roomsPerIp: 3, maxRooms: 64, privateRooms: 6, joinRate: [0.5, 12], ipOf: cfg.forwarded === true ? last : () => '' });
  attachLink(server, cfg.forwarded === true ? { origin, ipOf: last } : { origin });     // The Creator link (LINK.md 6 lists the paths a proxy must pass)
  // Lucas' drawings (server/design/): off unless AGLIT_DESIGN=team and a designer are given; never on the public game without the owner's decision
  attachDesign(server, { origin, engine: designerFrom(process.env), playerOf: (req) => last(req) || req.socket.remoteAddress || '?' });
  // players' journeys, kept in the one data folder the hosting gives (its own small disk); without it they stay in each browser
  if (process.env.AGLIT_DATA_DIR) {
    const { open: openStore, attach: attachStore } = await import('./store.mjs');
    const { retireChannelOwner } = await import('./edits.mjs');
    store = openStore(process.env.AGLIT_DATA_DIR, { ...limits, log: t => console.log(t) });
    hub.opts.channelStore = store.villages;
    shop=petShop({store,accountOf:req=>accountOf?.(req),origin,live:open&&cfg.environment==='production'});
    hub.opts.ownsPet=shop.owns;
    const { guestOf } = attachStore(server, { store, origin, ipOf: last, needAddr: true,
      accountOf: req => accountOf?.(req) });
    // Only the public World installation using the same-machine service.
    // A remote voice engine (or a Dev preview) must never receive login grants.
    // The public proxy rewrites Origin to the private installation address.
    // Bind to the operator's production login, never to a browser hostname.
    const { AGLIT_VOICE_URL: url, AGLIT_VOICE_TOKEN: token } = process.env;
    const localIdentity = open && cfg.environment === 'production' && login === 'https://console.aglit.ai' &&
      /^http:\/\/127\.0\.0\.1:[1-9]\d{0,4}\/?$/.test(url) && token?.length >= 24
      ? { origin: new URL(url).origin, token } : undefined;
    // Close live and reserved seats for this profile. A normal network
    // disconnect would otherwise hold the old seat for a reconnect.
    const onDeleted = (player, name) => {
      receiveSurvey.unlinkPlayer(player).catch(()=>console.warn('World survey account unlink failed'));
      for (const room of hub.rooms.values()) {
        retireChannelOwner(room, player);
        for (const seat of room.seated()) {
          if (seat.link ? seat.link.account === player : seat.name === name)
            room.expel(seat, 1000, 'Signed out', 'left', hub.now());
        }
      }
    };
    if (login) accountOf = attachAuth(server, { store, origin, ipOf: last, guestOf, onDeleted, login, localIdentity, environment: String(cfg.environment || ''), open });
    else if (cfg.devLogin === true && !open && cfg.forwarded === true) accountOf = attachAuth(server, { store, origin, ipOf: last, guestOf, onDeleted });
  }
  await new Promise((ok, no) => { server.once('error', no); server.listen(port, '127.0.0.1', ok); });
  console.log('World (hosted) listens on 127.0.0.1:' + port);
  return true;
}
