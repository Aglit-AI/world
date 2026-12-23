// Aglit World server — index.mjs
//   node server/index.mjs [--port 8781] [--lan] [--sandbox] [--log]
// A packed release (tools/pack-release.mjs) carries server/hosted.json and then runs as a hosted server: see server/hosted.mjs.
// serves the game and the co-op socket (/ws) on one port, for this computer only. --lan opens it to the local network.
// Another node:http server can host the same rooms: import { attach } from './server/index.mjs'; attach(httpServer).
import http from 'node:http';
import { networkInterfaces, hostname } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Peer, handshake, refuse } from './ws.mjs';
import { Hub } from './rooms.mjs';
import { prepare } from './rules.mjs';
import { staticHandler } from './static.mjs';
import { attach as attachVoice } from './voice/voice.mjs';
import { NET } from '../src/net/protocol.js';

const GAME = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const LOOPBACK = ['localhost', '127.0.0.1', '[::1]'];
const lanAddresses = () => Object.values(networkInterfaces()).flat().filter((a) => a && a.family === 'IPv4' && !a.internal).map((a) => a.address);

/** Beasts that live outside data.js (src/anime/) publish their numbers in a small file of their own. */
async function loadBeasts() {
  try { const { BEAST_DEF } = await import('../src/anime/beasts/veyrhowl-def.js'); return { [BEAST_DEF.id]: BEAST_DEF }; } catch { return {}; }
}
const beasts = await loadBeasts();
let ready = false;

/** 'host:port' of a Host header or an Origin -> { name, port } or null. */
function parseHost(v, scheme) {
  if (typeof v !== 'string' || !v || v.length > 255) return null;
  try { const u = new URL(scheme + '//' + v); return u.pathname === '/' && !u.username && !u.search ? { name: u.hostname.toLowerCase(), port: u.port } : null; } catch { return null; }
}

/**
 * Host co-op rooms on an http.Server that already serves the game's page. Only upgrades for `path` are touched.
 * opts: path = '/ws' · lan = false (also accept this machine's network addresses as host names) · hosts = [] (further host names, for a proxy
 * or tunnel in front) · origin = null (a hosted server: accept pages from exactly this origin and nothing else) · sandbox = false (free teleports and setting the clock) · log = null | (line) => void · maxRooms, maxLinks, maxPerIp.
 * Returns { hub, stats(), close() }.
 */
export function attach(server, opts = {}) {
  if (!ready) { prepare(); ready = true; }
  const { path: at = NET.PATH, lan = false, hosts = [], origin = null, ...rest } = opts;
  const hub = new Hub({ beasts, ...rest });
  const extra = new Set(hosts.map((h) => h.toLowerCase()));
  // The page must come from the host it connects to, and that host must be one of ours: this stops other web pages (Origin)
  // and names that were pointed at this machine from outside (Host).
  const ours = (name) => LOOPBACK.includes(name) || extra.has(name) || (lan && (lanAddresses().includes(name) || name === hostname().toLowerCase()));
  const onUpgrade = (req, socket, head) => {
    let where;
    try { where = new URL(req.url, 'http://x').pathname; } catch { where = ''; }
    if (where !== at) { if (server.listenerCount('upgrade') === 1) refuse(socket, '404 Not Found', 'Nothing here.'); return; }
    socket.on('error', () => socket.destroy());
    const m = /^(https?:)\/\/([^/]+)$/.exec(req.headers.origin || ''), host = m && parseHost(req.headers.host, m[1]), from = m && parseHost(m[2], m[1]);
    if (!host || !from || host.name !== from.name || host.port !== from.port || (origin ? req.headers.origin !== origin : !ours(host.name))) { hub.count('origin refused'); refuse(socket, '403 Forbidden', 'Open the game from this server.'); return; }
    const ip = socket.remoteAddress || '?';
    if (!hub.admits(ip)) { refuse(socket, '503 Service Unavailable', 'Too many connections.'); return; }
    const accept = handshake(req, socket);
    if (accept) hub.add(new Peer(socket, accept, head, { maxMessage: NET.MAX_MESSAGE }), ip);
  };
  server.on('upgrade', onUpgrade);
  return { hub, stats: () => hub.stats(), close: () => { server.off('upgrade', onUpgrade); hub.close(); } };
}

/** The standalone server. Resolves to { server, coop, port, urls, close() } once it listens. */
export async function serve({ port = 8781, lan = false, root = GAME, ...opts } = {}) {
  const server = http.createServer({ maxHeaderSize: 8192, headersTimeout: 10000, requestTimeout: 20000, keepAliveTimeout: 5000 }, staticHandler(root));
  server.on('clientError', (_e, socket) => { if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'); else socket.destroy(); });
  server.maxConnections = 1024;
  const coop = attach(server, { lan, ...opts });
  attachVoice(server, { hosts: lan ? () => [...lanAddresses(), hostname().toLowerCase()] : [], log: opts.log || undefined });     // live replies, where this machine can give them
  await new Promise((ok, no) => { server.once('error', no); server.listen(port, lan ? '0.0.0.0' : '127.0.0.1', ok); }).catch((err) => { coop.close(); throw err; });
  const p = server.address().port;
  return { server, coop, port: p, urls: ['http://127.0.0.1:' + p + '/', ...(lan ? lanAddresses().map((a) => 'http://' + a + ':' + p + '/') : [])],
    close: () => { coop.close(); server.closeAllConnections(); return new Promise((ok) => server.close(ok)); } };
}

// ---- command line ---------------------------------------------------------------------------------------------------------
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const hosted = await (await import('./hosted.mjs')).start(GAME, attach);      // false unless this is a packed release
  const args = process.argv.slice(2), known = new Set(['--port', '--lan', '--sandbox', '--log', '--help']);
  const i = args.indexOf('--port'), port = i < 0 ? 8781 : Number(args[i + 1]);
  const odd = args.find((a, k) => !known.has(a) && !(i >= 0 && k === i + 1));
  if (args.includes('--help') || odd || !Number.isInteger(port) || port < 0 || port > 65535) {
    console.log((odd ? 'Unknown option ' + odd + '\n' : '') + 'node server/index.mjs [--port 8781] [--lan] [--sandbox] [--log]\n' +
      '  --lan      let other devices on this network join (default: this computer only)\n  --sandbox  allow free teleports and setting the clock\n  --log      print when rooms open and close (never names or chat)');
    process.exit(odd ? 1 : 0);
  }
  const lan = args.includes('--lan');
  if (!hosted) try {
    const s = await serve({ port, lan, sandbox: args.includes('--sandbox'), log: args.includes('--log') ? (t) => console.log(new Date().toISOString() + ' ' + t) : null });
    console.log('Aglitica is running.\n  Play here:  ' + s.urls[0]);
    if (lan) console.log(s.urls.length > 1 ? s.urls.slice(1).map((u) => '  On this network:  ' + u).join('\n') + '\n  Anyone on this network who has a room code can join. Set a room password on a shared network.' : '  No network address was found.');
    else console.log('  Only this computer can connect. Add --lan to play with others on your network.');
    let stopping = false;
    for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { if (stopping) process.exit(0); stopping = true; s.close().then(() => process.exit(0)); setTimeout(() => process.exit(0), 2000).unref(); });
  } catch (err) {
    console.error(err.code === 'EADDRINUSE' ? 'Port ' + port + ' is already in use. Choose another with --port.' : err);
    process.exit(1);
  }
}
