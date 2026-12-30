// World server — index.mjs
//   node server/index.mjs [--port 8781] [--lan] [--host <name>]... [--data <folder>] [--voice] [--sandbox] [--log]
// A packed release (tools/pack-release.mjs) carries server/hosted.json and then runs as a hosted server: see server/hosted.mjs.
// serves the game and the co-op socket (/ws) on one port, for this computer only. --lan opens it to the local network.
// Another node:http server can host the same rooms: import { attach } from './server/index.mjs'; attach(httpServer).
import { buildingDemand } from './building-demand.mjs';
import { busFeed } from './bus-feed.mjs';
import { spacecraft } from './spacecraft.mjs';
import { aircraft } from './aircraft.mjs';
import { surveys } from './survey.mjs';
import http from 'node:http';
import { addrKey } from './addr.mjs';
import { networkInterfaces, hostname } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Peer, handshake, refuse } from './ws.mjs';
import { Hub } from './rooms.mjs';
import { prepare } from './rules.mjs';
import { whoOf } from './village-store.mjs';
import { weather } from './weather.mjs';
import { staticHandler } from './static.mjs';
import { attach as attachVoice } from './voice/voice.mjs';
import { attach as attachDesign } from './design/door.mjs';
import { attach as attachLink, TAB as LINK_TAB } from './link/index.mjs';
import { NET } from '#game/net/protocol.js';

const GAME = fileURLToPath(new URL('../', import.meta.resolve('#game/main.js')));
const LOOPBACK = ['localhost', '127.0.0.1', '[::1]'];
const lanAddresses = () => Object.values(networkInterfaces()).flat().filter((a) => a && a.family === 'IPv4' && !a.internal).map((a) => a.address);

/** Beasts that live outside data.js (src/characters/) publish their numbers in a small file of their own. */
async function loadBeasts() {
  try { const { BEAST_DEF } = await import('#game/worlds/dwamptopia/creatures/rigs/veyrhowl-def.js'); return { [BEAST_DEF.id]: BEAST_DEF }; } catch { return {}; }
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
 * or tunnel in front) · ipOf = null | (req) => the player's address when a trusted proxy in front reports it · notice = null | (line) => void, told once when
 * a page on an unknown host name is refused · origin = null (a hosted server: accept pages from exactly this origin and nothing else) · sandbox = false (free teleports and setting the clock) · log = null | (line) => void · maxRooms, maxLinks, maxPerIp.
 * Returns { hub, stats(), close() }.
 */
export function attach(server, opts = {}) {
  if (!ready) { prepare(); ready = true; }
  const { path: at = NET.PATH, lan = false, hosts = [], origin = null, ipOf = null, notice = null, ...rest } = opts;
  const hub = new Hub({ beasts, ...rest });
  const extra = new Set(hosts.map((h) => h.toLowerCase()));
  let told = false;
  // The page must come from the host it connects to, and that host must be one of ours: this stops other web pages (Origin)
  // and names that were pointed at this machine from outside (Host).
  const ours = (name) => LOOPBACK.includes(name) || extra.has(name) || (lan && (lanAddresses().includes(name) || name === hostname().toLowerCase()));
  const onUpgrade = (req, socket, head) => {
    let where;
    try { where = new URL(req.url, 'http://x').pathname; } catch { where = ''; }
    // the link's own path is answered by the link; every other path gets a refusal here, so no socket is left hanging
    if (where !== at) { if (where !== LINK_TAB || server.listenerCount('upgrade') === 1) refuse(socket, '404 Not Found', 'Nothing here.'); return; }
    socket.on('error', () => socket.destroy());
    const m = /^(https?:)\/\/([^/]+)$/.exec(req.headers.origin || ''), host = m && parseHost(req.headers.host, m[1]), from = m && parseHost(m[2], m[1]);
    if (!host || !from || host.name !== from.name || host.port !== from.port || (origin ? req.headers.origin !== origin : !ours(host.name))) {
      hub.count('origin refused');
      if (!origin && notice && !told && host && from && host.name === from.name && host.port === from.port) { told = true; notice('A page was opened under a host name this server does not know, so playing together was refused. If the name is this server\'s own, start it with --host <name>.'); }
      refuse(socket, '403 Forbidden', 'Open the game from this server.'); return;
    }
    // behind the gateway everybody arrives from its one address: only the address it reports counts, and without one nobody comes in (IPv6 per /64)
    const ip = ipOf ? addrKey(String(ipOf(req) || '')) : addrKey(socket.remoteAddress || '') || '?';
    if (!ip) { hub.count('no address'); refuse(socket, '400 Bad Request', 'No address.'); return; }
    if (!hub.admits(ip)) { refuse(socket, '503 Service Unavailable', 'Too many connections.'); return; }
    const accept = handshake(req, socket);
    if (accept) {
      const link = hub.add(new Peer(socket, accept, head, { maxMessage: NET.MAX_MESSAGE }), ip);
      link.who = whoOf(req);
      link.account = opts.accountOf?.(req) || null;
      link.chatCheck = link.account && opts.chatCheck?.(req);
      link.challenge();
    }
  };
  server.on('upgrade', onUpgrade);
  const localQueue = opts.sandbox && opts.localBuildingQueue;
  const stopDemand = buildingDemand(server, hub, localQueue || opts.data || process.env.AGLIT_DATA_DIR, !!localQueue);
  return { hub, stats: () => hub.stats(), close: () => { server.off('upgrade', onUpgrade); stopDemand(); hub.close(); } };
}

/** The standalone server. Resolves to { server, coop, port, urls, close() } once it listens. */
export async function serve({ port = 8781, lan = false, root = GAME, memory = false, hosts = [], data = null, voice = false, ...opts } = {}) {
  const files = staticHandler(root, { memory });
  // no sign-in here: the page may open the save kept in this browser, on whichever device it runs (src/account.js)
  const receiveSurvey=surveys({data:data||path.join(root,'tools','_local'),hosts:()=>names()});
  const answer = (req, res) => {
    if (req.method==='GET' && (req.url==='/channels/earth'||req.url==='/channels/dream'))
      return coop.hub.channelCounts(res,req.url==='/channels/earth');
    if (req.url.startsWith('/weather?')) return weather(req,res);
    if(req.method==='GET'&&req.url==='/buses'&&req.headers['sec-fetch-site']==='same-origin'){
      return Promise.resolve(busFeed()).then(body=>{
        if(res.destroyed)return;
        res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});
        res.end(JSON.stringify(body));
      });
    }
    if(req.method==='GET'&&req.url==='/spacecraft')return spacecraft(res);
    if (req.url.startsWith('/aircraft?')) return aircraft(req,res);
    if (req.url === '/survey') return receiveSurvey(req,res);
    if (req.method !== 'GET' || String(req.url).split('?', 1)[0] !== '/auth/status') return files(req, res);
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    return res.end('{"available":false,"signedIn":false,"preview":true}');
  };
  const server = http.createServer({ maxHeaderSize: 8192, headersTimeout: 10000, requestTimeout: 20000, keepAliveTimeout: 5000 }, answer);
  server.on('clientError', (_e, socket) => { if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'); else socket.destroy(); });
  server.maxConnections = 1024;
  const coop = attach(server, { lan, hosts, data: data ? path.resolve(data) : null, land: data ? path.join(path.resolve(data), 'shared-land.json') : null, ...opts }), named = hosts.map((h) => h.toLowerCase());
  const names = () => [...named, ...(lan ? [...lanAddresses(), hostname().toLowerCase()] : [])];
  // live replies from Apple's model on this Mac, only when asked for and only for this computer; the released package has no _mac folder
  if (voice) attachVoice(server, { engine: (await import('./voice/_mac/apple.mjs')).apple({ log: opts.log || undefined }), hosts: names, log: opts.log || undefined });
  attachDesign(server, { hosts: names });                                        // answers that Lucas has no designer here
  if (data) {
    const storage = await import('./store.mjs');
    const store = storage.open(path.resolve(data), { log: opts.log || undefined });
    coop.hub.opts.channelStore = store.villages;
    storage.attach(server, { store, hosts: names, log: opts.log || undefined });
  }
  const link = attachLink(server, { hosts: names, log: opts.log || null });     // The Creator without an account: a player's own AI app works on their own world through their tab (LINK.md)
  await new Promise((ok, no) => { server.once('error', no); server.listen(port, lan ? '0.0.0.0' : '127.0.0.1', ok); }).catch((err) => { coop.close(); throw err; });
  const p = server.address().port;
  return { server, coop, port: p, urls: ['http://127.0.0.1:' + p + '/', ...(lan ? lanAddresses().map((a) => 'http://' + a + ':' + p + '/') : [])],
    close: () => { coop.close(); link?.close?.(); server.closeAllConnections(); return new Promise((ok) => server.close(ok)); } };
}

// ---- command line ---------------------------------------------------------------------------------------------------------
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const hosted = await (await import('./hosted.mjs')).start(GAME, attach, path.dirname(fileURLToPath(import.meta.url)));      // false unless this is a packed release
  const args = process.argv.slice(2), known = new Set(['--port', '--lan', '--host', '--data', '--voice', '--sandbox', '--log', '--help']);
  const hosts = args.flatMap((a, k) => (a === '--host' ? [args[k + 1] || ''] : [])), badHost = hosts.some((h) => !/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/i.test(h));
  const i = args.indexOf('--port'), port = i < 0 ? 8781 : Number(args[i + 1]);
  const d = args.indexOf('--data'), data = d < 0 ? null : args[d + 1] || '';
  const odd = args.find((a, k) => !known.has(a) && !(i >= 0 && k === i + 1) && args[k - 1] !== '--host' && !(d >= 0 && k === d + 1));
  const lonely = args.includes('--voice') && (args.includes('--lan') || hosts.length) ? '--voice is for this computer only and cannot be used with --lan or --host.\n' : '';
  if (args.includes('--help') || odd || badHost || lonely || data === '' || !Number.isInteger(port) || port < 0 || port > 65535) {
    console.log((odd ? 'Unknown option ' + odd + '\n' : badHost ? '--host needs a plain host name, without http:// or a port.\n' : lonely || (data === '' ? '--data needs a folder.\n' : '')) + 'node server/index.mjs [--port 8781] [--lan] [--host <name>]... [--data <folder>] [--voice] [--sandbox] [--log]\n' +
      '  --lan      let other devices on this network join (default: this computer only)\n  --host     a further name this server is reached by, such as its DNS name; may be repeated\n' +
      '  --data     keep players\' journeys in this existing folder as well as in their browsers\n  --voice    live replies from Apple\'s model on this Mac (this computer only)\n' +
      '  --sandbox  allow free teleports and setting the clock\n  --log      print when rooms open and close (never names or chat)');
    process.exit(odd || badHost || lonely || data === '' ? 1 : 0);
  }
  const lan = args.includes('--lan');
  if (!hosted) try {
    const s = await serve({ port, lan, hosts, data, voice: args.includes('--voice'), notice: (t) => console.log('  ' + t), sandbox: args.includes('--sandbox'), log: args.includes('--log') ? (t) => console.log(new Date().toISOString() + ' ' + t) : null });
    console.log('World is running.\n  Play here:  ' + s.urls[0]);
    if (lan) console.log(s.urls.length > 1 ? s.urls.slice(1).map((u) => '  On this network:  ' + u).join('\n') + '\n  Anyone on this network who has a room code can join. Set a room password on a shared network.' : '  No network address was found.');
    else console.log('  Only this computer can connect. Add --lan to play with others on your network.');
    let stopping = false;
    for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { if (stopping) process.exit(0); stopping = true; s.close().then(() => process.exit(0)); setTimeout(() => process.exit(0), 2000).unref(); });
  } catch (err) {
    console.error(err.code === 'EADDRINUSE' ? 'Port ' + port + ' is already in use. Choose another with --port.' : err);
    process.exit(1);
  }
}
