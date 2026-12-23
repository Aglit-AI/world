// Aglit World server — link/index.mjs
// The Creator without an account (LINK.md). A player's own AI app speaks MCP over HTTP to a private address; this relays each
// call over the WebSocket of the one game tab that made the address, and returns the tab's answer. No world is kept here and
// nothing is written to disk: a link is a hash in memory that dies on Disconnect, on a new link, on restart, or 30 minutes
// after its tab has gone, or after hours without a call. When every place is taken, the link that has waited longest without a call
// makes way for a new one. The key itself is never stored and never logged.
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { Peer, handshake, refuse } from '../ws.mjs';
import { addrKey, netKey } from '../addr.mjs';
import { NET } from '../../src/net/protocol.js';
import { check } from '../../src/link/check.js';
import { NAME, VERSION, list, isTool, schemaOf } from '../../src/link/tools.js';
import { check as checkDesign } from '../../src/creator/objects.js';

export const TAB = '/link/tab';
export const MCP = '/link/mcp';
export const VERSIONS = ['2026-07-28', '2025-11-25', '2025-06-18', '2025-03-26'];
export const LIMITS = {
  links: 48, linksPerIp: 4, tabs: 96, tabsPerIp: 8,
  body: 64 * 1024, answer: 64 * 1024, perMinute: 60, queue: 3, callMs: 15000,
  linksPerNet: 8, tabsPerNet: 16,                          // per wider network (an IPv6 /48): one visitor with many /64s is still one visitor
  idleMs: 2 * 3600 * 1000,                                 // a link nobody called for this long ends, even while its tab is open
  spareMs: 10 * 60 * 1000,                                 // with every place taken, a link unused for this long makes way for a new one
  goneMs: 30 * 60 * 1000, idleTabMs: 60 * 1000, deadTabMs: 75 * 1000, badKeysPerMinute: 20,
  tabOpensPerMinute: 10, tabOpensPerHour: 120,
  newLinksPerMinute: 12,                                   // per address: links made, on however many tabs
  framesPerSecond: 20, frameBurst: 60, backlog: 1024 * 1024,   // per tab socket: what it may send, pings too, and what may wait for it unread
};
const LOOPBACK = ['localhost', '127.0.0.1', '[::1]'];
const HEAD = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff' };
const INSTRUCTIONS = 'You are editing one player\'s own lot in Dwamptopia. Call get_world first. Coordinates are metres: x 0..60, z 0..72. ' +
  'Every change is one undo step the player can see and take back. Keep labels short.';
const hash = (s) => createHash('sha256').update(s).digest();
const KEY = /^[A-Za-z0-9_-]{43}$/;

function parseHost(v, scheme) {
  if (typeof v !== 'string' || !v || v.length > 255) return null;
  try { const u = new URL(scheme + '//' + v); return u.pathname === '/' && !u.username && !u.search ? { name: u.hostname.toLowerCase(), port: u.port } : null; } catch { return null; }
}

/**
 * Add The Creator link to an http.Server that already serves the game. opts: origin = null | exact https origin of a hosted
 * game · hosts = [] | () => [] extra host names a local server is known by · ipOf = null | (req) => player's address from a
 * trusted proxy · log = null | (line) => void · limits = {} to override LIMITS (tests).
 */
export function attach(server, { origin = null, hosts = [], ipOf = null, log = null, limits = {} } = {}) {
  const L = { ...LIMITS, ...limits };
  const links = new Map();         // sha256(key) hex -> link
  const byToken = new Map();       // sha256(resume token) hex -> link
  const peers = new Set();         // open tab sockets
  const tabs = new Map();          // addrKey -> open tab sockets
  const badKeys = new Map();       // addrKey -> wrong keys this minute
  const opens = new Map();         // addrKey -> times of tab sockets asked for in the last hour, oldest first
  const made = new Map();          // addrKey -> times of links made in the last minute, oldest first
  const counts = { calls: 0, refused: 0, badKey: 0, opened: 0 };
  let callId = 0, toolsJson = null;
  const say = (t) => { if (log) log('link: ' + t); };
  const named = () => (typeof hosts === 'function' ? hosts() : hosts).map((h) => String(h).toLowerCase());
  // one name per visitor: IPv4 alone, IPv6 by its /64, so a new address in the same /64 does not reset a limit
  const addr = (req) => (ipOf && addrKey(ipOf(req))) || addrKey(req.socket.remoteAddress) || '?';
  /** True when this address may ask for one more tab socket now; counts the try. */
  const mayOpen = (ip, now) => {
    let list = opens.get(ip);
    if (list) while (list.length && list[0] <= now - 3600000) list.shift();
    else { list = []; opens.set(ip, list); }
    let minute = 0; for (let i = list.length - 1; i >= 0 && list[i] > now - 60000; i--) minute++;
    if (minute >= L.tabOpensPerMinute || list.length >= L.tabOpensPerHour) return false;
    list.push(now); return true;
  };
  const perIp = (ip) => { let n = 0; for (const k of links.values()) if (k.ip === ip) n++; return n; };
  const perNet = (set, net) => { let n = 0; if (net) for (const k of set) if (k.net === net) n++; return n; };
  /** With every place taken: the link that has gone longest without a call, taken from the address or network that holds the most. */
  const spare = (now) => {
    const held = new Map(); for (const k of links.values()) { const g = k.net || k.ip; held.set(g, (held.get(g) || 0) + 1); }
    let best = null, most = 0;
    for (const k of links.values()) {
      if (now - k.usedAt < L.spareMs) continue;
      const n = held.get(k.net || k.ip); if (n > most || (n === most && k.usedAt < best.usedAt)) { best = k; most = n; }
    }
    return best;
  };
  /** True when this address may make one more link now; counts it. */
  const mayMake = (ip, now) => {
    const list = (made.get(ip) || []).filter((t) => t > now - 60000); made.set(ip, list);
    if (list.length >= L.newLinksPerMinute) return false;
    list.push(now); return true;
  };
  /** A tab that does not read what it is sent is cut off before the answers pile up here. */
  const stuck = (peer) => { if (peer.backlog <= L.backlog) return false; counts.refused++; peer.terminate(); return true; };
  const tell = (peer, m) => { if (peer && peer.open && !stuck(peer)) peer.send(JSON.stringify(m)); };

  function kill(link, why) {
    if (!link || link.dead) return;
    link.dead = true;
    links.delete(link.id); byToken.delete(link.token);
    for (const p of link.pending.values()) { clearTimeout(p.timer); p.done({ text: why, isError: true }); }
    link.pending.clear();
    for (const w of link.queue.splice(0)) w.done({ text: why, isError: true });
    tell(link.peer, { t: 'closed', why });
    if (link.peer) link.peer.link = null;
    link.peer = null;
  }

  // ---- the tab's WebSocket ---------------------------------------------------------------------------------------------
  function fromTab(peer, raw) {
    if (typeof raw !== 'string') return peer.close(1003, 'Text only.');
    let m; try { m = JSON.parse(raw); } catch { return peer.close(1007, 'Not JSON.'); }
    if (!m || typeof m !== 'object' || Array.isArray(m)) return peer.close(1007, 'Not a message.');
    if (m.t === 'open') {
      if (!mayMake(peer.ip, Date.now())) return tell(peer, { t: 'refused', why: 'Too many new links from here. Wait a minute.' });
      kill(peer.link, 'A new link was made.');
      if (perIp(peer.ip) >= L.linksPerIp || perNet(links.values(), peer.net) >= L.linksPerNet) return tell(peer, { t: 'refused', why: 'Too many links from this address.' });
      if (links.size >= L.links) { const old = spare(Date.now()); if (old) { kill(old, 'This link was not used for a while and made room for another player. Make a new one when you need it.'); say('made way (' + links.size + ' open)'); } }
      if (links.size >= L.links) return tell(peer, { t: 'refused', why: 'The server has too many links open. Try again later.' });
      const key = randomBytes(32).toString('base64url'), token = randomBytes(32).toString('base64url');
      const link = { id: hash(key).toString('hex'), token: hash(token).toString('hex'), ip: peer.ip, net: peer.net, peer, goneAt: 0, usedAt: Date.now(),
        minute: [], busy: false, queue: [], pending: new Map(), dead: false, calls: 0 };
      links.set(link.id, link); byToken.set(link.token, link); peer.link = link; counts.opened++;
      say('opened (' + links.size + ' open)');
      return tell(peer, { t: 'opened', key, token, path: MCP + '/' + key });
    }
    if (m.t === 'resume') {
      const link = typeof m.token === 'string' && KEY.test(m.token) ? byToken.get(hash(m.token).toString('hex')) : null;
      if (!link || link.dead) return tell(peer, { t: 'gone' });
      if (peer.link && peer.link !== link) kill(peer.link, 'A new link was made.');
      if (link.peer && link.peer !== peer) { const old = link.peer; old.link = null; old.close(4000, 'Opened in another place.'); }
      link.peer = peer; link.goneAt = 0; peer.link = link;
      return tell(peer, { t: 'resumed', calls: link.calls });
    }
    if (m.t === 'close') { kill(peer.link, 'The player disconnected The Creator.'); return; }
    if (m.t === 'done') {
      const link = peer.link, p = link && link.pending.get(m.id);
      if (!p) return;
      clearTimeout(p.timer); link.pending.delete(m.id);
      const r = m.result && typeof m.result === 'object' ? m.result : {};
      const text = typeof r.text === 'string' && r.text ? r.text.slice(0, 4000) : 'Done.';
      const data = r.data && typeof r.data === 'object' && !Array.isArray(r.data) ? r.data : undefined;
      return p.done({ text, data, isError: r.isError === true });
    }
    peer.close(1008, 'Unknown message.');
  }

  function onUpgrade(req, socket, head) {
    let where; try { where = new URL(req.url, 'http://x').pathname; } catch { where = ''; }
    if (where !== TAB) { if (where !== NET.PATH && !server.listeners('upgrade').some((f) => f !== onUpgrade)) refuse(socket, '404 Not Found', 'Nothing here.'); return; }
    socket.on('error', () => socket.destroy());
    const mm = /^(https?:)\/\/([^/]+)$/.exec(req.headers.origin || ''), host = mm && parseHost(req.headers.host, mm[1]), from = mm && parseHost(mm[2], mm[1]);
    if (!host || !from || host.name !== from.name || host.port !== from.port || (origin ? req.headers.origin !== origin : !(LOOPBACK.includes(host.name) || named().includes(host.name)))) {
      counts.refused++; refuse(socket, '403 Forbidden', 'Open the game from this server.'); return;
    }
    const ip = addr(req);
    if (!mayOpen(ip, Date.now())) { counts.refused++; refuse(socket, '429 Too Many Requests', 'Too many tries. Wait a minute.', { 'Retry-After': '60' }); return; }
    if (peers.size >= L.tabs || (tabs.get(ip) || 0) >= L.tabsPerIp || perNet(peers, netKey(ip)) >= L.tabsPerNet) { refuse(socket, '503 Service Unavailable', 'Too many connections.'); return; }
    const accept = handshake(req, socket);
    if (!accept) return;
    const peer = new Peer(socket, accept, head, { maxMessage: L.answer + 4096, maxFrames: 16 });
    peer.ip = ip; peer.net = netKey(ip); peer.link = null; peer.born = Date.now();
    peers.add(peer); tabs.set(ip, (tabs.get(ip) || 0) + 1);
    let left = L.frameBurst, at = Date.now();
    peer.onFrame = () => {                                   // every frame counts, pings too: each one costs work here and an answer
      const now = Date.now(); left = Math.min(L.frameBurst, left + (now - at) * L.framesPerSecond / 1000); at = now;
      return !stuck(peer) && (left -= 1) >= 0;
    };
    peer.onMessage = (d) => fromTab(peer, d);
    peer.onError = () => {};
    peer.onClose = () => {
      peers.delete(peer);
      const n = (tabs.get(ip) || 1) - 1; if (n) tabs.set(ip, n); else tabs.delete(ip);
      const link = peer.link; peer.link = null;
      if (link && link.peer === peer) {
        link.peer = null; link.goneAt = Date.now();
        for (const p of link.pending.values()) { clearTimeout(p.timer); p.done({ text: 'The game tab closed before it answered.', isError: true }); }
        link.pending.clear();
      }
    };
  }

  // ---- MCP over HTTP ---------------------------------------------------------------------------------------------------
  const send = (res, code, body, extra = {}) => {
    if (res.headersSent) return;
    const text = body === null ? '' : JSON.stringify(body);
    res.writeHead(code, { ...HEAD, ...(body === null ? {} : { 'Content-Type': 'application/json' }), ...extra });
    res.end(text);
  };
  const rpcError = (res, code, id, err, message, data) => send(res, code, { jsonrpc: '2.0', id: id ?? null, error: { code: err, message, ...(data ? { data } : {}) } });

  function find(req, rest) {
    const a = String(req.headers.authorization || '');
    const key = rest || (a.startsWith('Bearer ') ? a.slice(7).trim() : '');
    if (!KEY.test(key)) return null;
    const h = hash(key), link = links.get(h.toString('hex'));
    if (!link || link.dead) return null;
    return timingSafeEqual(Buffer.from(link.id, 'hex'), h) ? link : null;
  }

  function read(req) {
    return new Promise((ok) => {
      const parts = []; let n = 0, over = false;
      req.on('data', (c) => { if (over) return; n += c.length; if (n > L.body) { over = true; parts.length = 0; ok({ over: true }); return; } parts.push(c); });
      req.on('end', () => { if (!over) ok({ text: Buffer.concat(parts).toString('utf8') }); });
      req.on('error', () => { if (!over) { over = true; ok({ over: true, broken: true }); } });
    });
  }

  /** One call to the tab, one at a time per link, a short queue behind it. */
  function relay(link, name, args) {
    return new Promise((done) => {
      const go = () => {
        if (link.dead) return done({ text: 'The Creator was disconnected.', isError: true });
        if (!link.peer || !link.peer.open) { done({ text: 'The game tab is closed. Open the game again; the link comes back by itself.', isError: true }); const next = link.queue.shift(); if (next) next.go(); return; }
        link.busy = true; link.calls++;
        const id = ++callId;
        const finish = (r) => { link.busy = false; done(r); const next = link.queue.shift(); if (next) next.go(); };
        const timer = setTimeout(() => { link.pending.delete(id); finish({ text: 'The game did not answer in time. It may be paused in a background tab.', isError: true }); }, L.callMs);
        timer.unref();
        link.pending.set(id, { timer, done: finish });
        tell(link.peer, { t: 'call', id, name, args });
      };
      if (link.busy) link.queue.push({ go, done }); else go();
    });
  }

  async function call(link, params, version) {
    const name = params.name;
    if (typeof name !== 'string' || !isTool(name)) return { error: { code: -32602, message: 'Unknown tool: ' + String(name).slice(0, 60) } };
    const args = params.arguments === undefined ? {} : params.arguments;
    let problem = check(schemaOf(name), args);
    if (!problem && name === 'save_object_design' && args.design !== undefined) {
      const r = checkDesign(args.design);
      if (!r.ok) problem = 'design.' + String(r.at || '') + ': ' + String(r.problem || 'not allowed');
    }
    const r = problem ? { text: problem, isError: true } : await relay(link, name, args);
    const result = { content: [{ type: 'text', text: r.text }], isError: !!r.isError };
    if (r.data) result.structuredContent = r.data;
    if (version === VERSIONS[0]) result.resultType = 'complete';
    return { result };
  }

  function handle(req, res) {
    const at = String(req.url).split('?', 1)[0];
    if (at !== MCP && !at.startsWith(MCP + '/')) return false;
    // never read cookies here; a browser page of any origin is refused, the player's own app sends neither header
    if (req.headers.origin !== undefined || req.headers['sec-fetch-site'] !== undefined) { counts.refused++; send(res, 403, { error: 'Not from a web page.' }); return true; }
    if (req.method !== 'POST') { send(res, 405, { error: 'POST only.' }, { Allow: 'POST' }); return true; }
    const ip = addr(req);
    if ((badKeys.get(ip) || 0) >= L.badKeysPerMinute) { send(res, 429, { error: 'Too many wrong links.' }, { 'Retry-After': '60' }); return true; }
    const link = find(req, at.slice(MCP.length + 1));
    if (!link) { counts.badKey++; badKeys.set(ip, (badKeys.get(ip) || 0) + 1); send(res, 404, { error: 'This link is not open. Make a new one in the game.' }); return true; }
    if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) { send(res, 415, { error: 'Send application/json.' }); return true; }
    const now = Date.now();
    while (link.minute.length && link.minute[0] < now - 60000) link.minute.shift();
    if (link.minute.length >= L.perMinute) { send(res, 429, { error: 'Too many calls this minute.' }, { 'Retry-After': String(Math.max(1, Math.ceil((link.minute[0] + 60000 - now) / 1000))) }); return true; }
    link.minute.push(now); link.usedAt = now;

    (async () => {
      const got = await read(req);
      if (got.over) { if (!got.broken) send(res, 413, { error: 'Too large.' }, { Connection: 'close' }); return; }
      let msg; try { msg = JSON.parse(got.text); } catch { return rpcError(res, 400, null, -32700, 'Parse error.'); }
      if (Array.isArray(msg)) return rpcError(res, 400, null, -32600, 'Batches are not supported.');
      if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') return rpcError(res, 400, null, -32600, 'Invalid request.');
      const id = msg.id, method = msg.method, params = msg.params && typeof msg.params === 'object' && !Array.isArray(msg.params) ? msg.params : {};
      const header = req.headers['mcp-protocol-version'];
      const version = typeof header === 'string' ? header : method === 'initialize' ? null : VERSIONS[VERSIONS.length - 1];
      if (version !== null && !VERSIONS.includes(version)) return rpcError(res, 400, id, -32022, 'Unsupported protocol version.', { supported: VERSIONS, requested: String(version).slice(0, 20) });
      const meta = params._meta && typeof params._meta === 'object' ? params._meta['io.modelcontextprotocol/protocolVersion'] : undefined;
      if (meta !== undefined && meta !== version) return rpcError(res, 400, id, -32020, 'Protocol version header does not match the request.');
      if (version === VERSIONS[0] && id !== undefined) {
        if (req.headers['mcp-method'] !== method) return rpcError(res, 400, id, -32020, 'Mcp-Method header does not match.');
        if (method === 'tools/call' && req.headers['mcp-name'] !== params.name) return rpcError(res, 400, id, -32020, 'Mcp-Name header does not match.');
      }
      if (id === undefined) return send(res, 202, null);
      if (typeof id !== 'string' && typeof id !== 'number') return rpcError(res, 400, null, -32600, 'Invalid id.');
      counts.calls++;
      const ok = (result) => send(res, 200, { jsonrpc: '2.0', id, result });
      const info = { name: NAME, title: 'Dwamptopia · The Creator', version: VERSION };
      const caps = { tools: { listChanged: false } };
      if (method === 'initialize') {
        const want = params.protocolVersion;
        return ok({ protocolVersion: VERSIONS.includes(want) && want !== VERSIONS[0] ? want : VERSIONS[1], capabilities: caps, serverInfo: info, instructions: INSTRUCTIONS });
      }
      if (method === 'server/discover') return ok({ supportedVersions: VERSIONS, capabilities: caps, serverInfo: info, instructions: INSTRUCTIONS });
      if (method === 'ping') return ok({});
      if (method === 'tools/list') { if (!toolsJson) toolsJson = list(); return ok({ tools: toolsJson }); }
      if (method === 'tools/call') {
        if (link.busy && link.queue.length >= L.queue) return send(res, 429, { jsonrpc: '2.0', id, error: { code: -32000, message: 'Busy with earlier calls. Wait a moment.' } }, { 'Retry-After': '2' });
        const r = await call(link, params, version);
        if (r.error) return send(res, 200, { jsonrpc: '2.0', id, error: r.error });
        const body = JSON.stringify({ jsonrpc: '2.0', id, result: r.result });
        if (Buffer.byteLength(body) > L.answer) return ok({ content: [{ type: 'text', text: 'The answer was too large. Ask for less (use near or limit).' }], isError: true });
        if (res.headersSent) return;
        res.writeHead(200, { ...HEAD, 'Content-Type': 'application/json' });
        return res.end(body);
      }
      return rpcError(res, 404, id, -32601, 'Method not found.');
    })().catch(() => { if (!res.headersSent) send(res, 500, { error: 'Something went wrong.' }); else res.destroy(); });
    return true;
  }

  // ---- time limits that always free the memory ---------------------------------------------------------------------------
  const sweep = setInterval(() => {
    const now = Date.now();
    badKeys.clear();
    for (const [ip, list] of made) if (!list.some((t) => t > now - 60000)) made.delete(ip);
    for (const [ip, list] of opens) { while (list.length && list[0] <= now - 3600000) list.shift(); if (!list.length) opens.delete(ip); }
    for (const link of [...links.values()]) {
      if ((!link.peer && link.goneAt && now - link.goneAt > L.goneMs) || now - link.usedAt > L.idleMs) { kill(link, 'The link ran out.'); say('ran out (' + links.size + ' open)'); }
      while (link.minute.length && link.minute[0] < now - 60000) link.minute.shift();
    }
    for (const peer of [...peers]) {
      if (!peer.link && now - peer.born > L.idleTabMs) peer.close(1000, 'Idle.');
      else if (now - peer.lastSeen > L.deadTabMs) peer.terminate();
      else peer.ping();
    }
  }, Math.min(25000, L.idleTabMs));
  sweep.unref();

  server.on('upgrade', onUpgrade);
  const before = server.listeners('request'); server.removeAllListeners('request');
  server.on('request', (req, res) => { if (!handle(req, res)) for (const f of before) f.call(server, req, res); });
  const close = () => { clearInterval(sweep); for (const l of [...links.values()]) kill(l, 'The server stopped.'); server.off('upgrade', onUpgrade); };
  server.on('close', close);
  return { handle, close, stats: () => ({ links: links.size, tabs: peers.size, ...counts }) };
}
