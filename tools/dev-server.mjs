// Shows this folder for trying edits before they are released, but only whole versions whose files fit together.
//   bash tools/dev.sh        (starts this file with its rights cut down, and again after a change to the server)
//   node tools/dev-server.mjs --origin https://dev.example:8448 [--port 8794] [--frame https://console.example]... [--data <folder>]
//   node tools/dev-server.mjs --origin http://localhost:8794     (just this computer: local play, no sign-in)
// Many people save files here at once. tools/check/versions.mjs waits until the files stop changing, checks that every module parses
// and every import is there, and only then switches the page to them, all at once; until then the last good version is served. A page
// that is open keeps the version it started with. See what is served and what is held back: /health (version) and /dev/log.
// Playing together, the players' limits, the Creator link and the kept journeys are the same modules, set the same way, as in a
// hosted release (server/hosted.mjs). Live replies from the characters come from Apple's model on this Mac, and only with --origin
// http://localhost:<port>: a Dev server that others reach never runs it. /health says under "voice" whether they work, and if not why.
// Never make this public: it shows work nobody has reviewed. It listens on this computer only (127.0.0.1) and refuses requests that
// arrive through Tailscale Funnel. Plain Node without packages, the same on Windows and Mac.
import { surveys } from '../server/survey.mjs';
import http from 'node:http';
import { execFile } from 'node:child_process';
import path from 'node:path';
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { staticHandler } from '../server/static.mjs';
import { exactOrigin } from '../server/hosted.mjs';
import { policy, inlineHashes, avatarPolicy, avatarWorker } from '../server/csp.mjs';
import { attach } from '../server/index.mjs';
import { attach as attachLink } from '../server/link/index.mjs';
import { createVersions } from './check/versions.mjs';
import { checkFiles, closure } from './check/modules.mjs';

const args = process.argv.slice(2), all = (name) => args.flatMap((a, i) => (a === name ? [args[i + 1]] : []));
const self = fileURLToPath(import.meta.url), root = path.dirname(path.dirname(self)), given = all('--origin')[0], own = /^http:\/\/localhost:\d{2,5}$/.test(given || ''), origin = own ? given : exactOrigin(given), data = all('--data')[0];
// The same content policy as a hosted release (server/csp.mjs). A Dev page carries the badge script and may be newer than the
// index.html read at start, so the page itself is sent with the hashes of exactly its own inline scripts.
const port = Number(all('--port')[0] || 8794), csp = policy(root, all('--frame').map(exactOrigin)), campusCsp = policy(root, all('--frame').map(exactOrigin), true);
const pageCsp = (html) => csp.replace(/script-src [^;]*/, "script-src 'self' " + inlineHashes(html).join(' '));
const stamp = () => new Date().toISOString(), lines = [], note = (t) => { const line = stamp() + ' [server] ' + t; lines.push(line); if (lines.length > 100) lines.shift(); console.log(line); };
const files = staticHandler(root), funnel = (req) => req.headers['tailscale-funnel-request'] !== undefined;
const json = (res, body) => { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(JSON.stringify(body)); };

// The small label on the title and loading screen, Dev only: which version this page has, how old it is, and whether a newer one waits.
const badge = `<div id="dev-version" hidden title="Dev version of this page. Click to load the newest good version." style="position:fixed;left:8px;bottom:6px;z-index:2147483000;font:11px/1.4 system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.5);padding:1px 8px;border-radius:9px;cursor:pointer;user-select:none"></div>
<script>(()=>{const id='__ID__',at=__AT__,el=document.getElementById('dev-version');let note='';
const age=()=>{const m=Math.round((Date.now()-at)/60000);return m<1?'just made':m<90?m+' min old':Math.round(m/60)+' h old'};
const seen=(e)=>{if(!e||!e.getClientRects().length)return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>0};
const show=()=>{const on=seen(document.querySelector('.L-title'))||seen(document.getElementById('boot-screen'));el.hidden=!on;if(on)el.textContent='Dev '+id+' · '+age()+(note?' · '+note:'')};
const ask=()=>fetch('/health',{cache:'no-store'}).then((r)=>r.json()).then((h)=>{const v=h.version||{};note=v.newest&&v.newest.state==='held back'?'newest files held back ('+String(v.newest.problems[0]||'').split(' ')[0]+')':v.id&&v.id!==id?'newer version, click to reload':''}).catch(()=>{});
el.onclick=()=>location.reload();show();ask();setInterval(show,1500);setInterval(ask,30000)})();</script>
`;
const versions = createVersions({ root, log: (t) => console.log(t), badge, pagePolicy: pageCsp });
setInterval(() => versions.tick(), 1000).unref();

// Each optional local map source gets one bounded worker. Never pass any
// client-supplied filenames, URLs or options to the interpreter.
function mapSource(script,valid,timeout){
  const recent=new Map();
  let working;
  return (lat,lon)=>{
    const key=lat.toFixed(5)+','+lon.toFixed(5),known=recent.get(key);
    if(known&&known.until>Date.now())return known.value;
    if(working)return working.key===key?working.value:null;
    const value=new Promise(resolve=>{
      execFile('python3',['-B',path.join(root,'tools',script),lat.toFixed(7),lon.toFixed(7)],
        {timeout,maxBuffer:2*1024*1024,env:{...process.env,OPENBLAS_NUM_THREADS:'1',OMP_NUM_THREADS:'1'}},
        (err,text)=>{
          let result=null;
          if(!err)try{result=JSON.parse(text)}catch{}
          if(!valid(result))result=null;
          if(recent.size>=6)recent.delete(recent.keys().next().value);
          recent.set(key,{until:Date.now()+(result?900000:30000),value:result});
          working=null;resolve(result);
        });
    });
    working={key,value};
    return value;
  };
}
const maps=new Map([
  ['/dev/survey',mapSource('roof-raster.py',r=>Array.isArray(r?.top)&&Array.isArray(r?.ground),16000)],
  ['/dev/transit',mapSource('transit.py',r=>Array.isArray(r?.stops),24000)]
]);
let coop = null, voice = null, changed = 0, serverHeld = null;
const receiveSurvey=surveys({data:data||path.join(root,'tools','_local'),origin:own?null:origin,ipOf:req=>last(req)});
const server = http.createServer({ maxHeaderSize: 8192, headersTimeout: 10000, requestTimeout: 20000, keepAliveTimeout: 5000 }, (req, res) => {
  if (req.url === '/survey') return receiveSurvey(req,res);
  const at = String(req.url).split('?', 1)[0], get = req.method === 'GET';
  if (get && own && maps.has(at)) {
    const q=new URLSearchParams(req.url.slice(at.length+1)),lat=Number(q.get('lat')),lon=Number(q.get('lon'));
    if(req.headers.host!==new URL(origin).host || req.headers['sec-fetch-site']!=='same-origin' ||
       req.headers['x-world-map']!=='1'||!q.get('lat')||!q.get('lon')||!(Math.abs(lat)<=85&&Math.abs(lon)<=180)){
      res.writeHead(403);res.end();return;
    }
    return Promise.resolve(maps.get(at)(lat,lon)).then(result=>{if(!res.destroyed)json(res,result)});
  }
  if (get && at === '/auth/status') return json(res, { available: false, signedIn: false, preview: true });
  if (get && at === '/health') return json(res, { ok: true, version: versions.status(), log: '/dev/log', uptime: Math.round(process.uptime()), newerServerWaiting: changed > 0, serverHeldBack: serverHeld, voice: voice ? voice.state() : { live: false, why: 'only the local game on this computer has live replies' }, ...coop.stats() });
  if (get && at === '/dev/log') { res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(versions.log() + lines.join('\n') + '\n'); return; }
  if (versions.handle(req, res, files)) return;
  files(req, res);
});
// Outermost, as in server/hosted.mjs: the game, link and store listeners may answer before the handler above, so the Funnel
// refusal and the content policy sit on emit itself, ahead of every listener, whatever order they were added in.
const emit = server.emit.bind(server);
server.emit = (ev, req, out, ...rest) => {
  if (ev === 'request' || ev === 'checkContinue' || ev === 'checkExpectation') {
    out.setHeader('Content-Security-Policy', avatarWorker(req.url.split('?')[0]) ? avatarPolicy : req.url.split('?')[0] === '/src/berkeley/index.html' ? campusCsp : csp);
    if (funnel(req)) { out.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', Connection: 'close' }); out.end('Not public.\n'); return true; }
  } else if ((ev === 'upgrade' || ev === 'connect') && funnel(req)) { out.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'); out.destroy(); return true; }
  return emit(ev, req, out, ...rest);
};
server.on('clientError', (_e, socket) => { if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'); else socket.destroy(); });
server.maxConnections = 200;
// With --origin http://localhost:<port> only this computer plays: no proxy adds an address, and sign-in, which needs https, stays off.
const last = own ? (req) => req.socket.remoteAddress : (req) => String(req.headers['x-forwarded-for'] || '').split(',').pop().trim();      // Tailscale Serve adds the player's address
coop = attach(server, { origin, maxLinks: 96, maxPerIp: 16, sandbox: true, ipOf: last, land: data ? path.join(data, 'shared-land.json') : null });
attachLink(server, { origin, ipOf: last });
if (own) {
  try {
    const [{ attach: attachVoice }, { apple }] = await Promise.all([import('../server/voice/voice.mjs'), import('../server/voice/_mac/apple.mjs')]);
    // On a Mac short of memory macOS refuses its model. <data>/reply-helper.json may then name a command that runs the same helper on another Mac.
    let helper = null; if (data) try { helper = JSON.parse(readFileSync(path.join(data, 'reply-helper.json'), 'utf8')); } catch { /* the usual case: this Mac's own */ }
    const engine = apple({ log: note, helper }); voice = attachVoice(server, { engine, log: note });      // no origin given: only pages of localhost and 127.0.0.1 on this very port
    engine.status(); server.on('close', () => voice.close()); process.on('exit', () => voice.close());
  } catch (err) { const why = 'live replies could not start: ' + err.message; voice = { state: () => ({ live: false, why }), close() {}, talking: () => false }; note('voice: ' + why); }
}
(await import('../server/design/door.mjs')).attach(server, { ...(own ? {} : { origin }) });      // Lucas has no designer here: the page is told so
if (data) {
  const { open: openStore, attach: attachStore } = await import('../server/store.mjs');
  const store = openStore(data, { log: t => console.log(t) });
  let accountOf;
  const { guestOf } = attachStore(server, { store, origin, ipOf: last, needAddr: true,
    accountOf: req => accountOf?.(req) });
  if (!own) {
    const { attachAuth } = await import('../server/auth.mjs');
    accountOf = attachAuth(server, { store, origin, ipOf: last, guestOf });
  }
}
server.listen(port, '127.0.0.1', () => console.log(stamp() + ' Aglitica (work in progress) on http://127.0.0.1:' + port + '/, serving version ' + versions.current));

// The running server keeps the modules it started with: this file, server/ and the game files those import. After one of them changes
// it stops, for dev.sh to start it again, once nobody is playing or talking to a character or after ten minutes at most, and only when the changed files fit
// together; otherwise it keeps running and says why. Edits to other game files need no restart.
const me = path.relative(root, self).split(path.sep).join('/'), starts = [me, 'tools/check/modules.mjs', 'tools/check/versions.mjs'];
const sig = (rels) => rels.map((r) => { try { const s = statSync(path.join(root, ...r.split('/'))); return r + ':' + s.mtimeMs + ':' + s.size; } catch { return r + ':gone'; } }).join('\n');
let watched = closure(root, starts), seenSig = sig([...watched.keys()]), quietSince = 0, checkedSig = '';
const first = seenSig, before = new Set(checkFiles(watched, { scope: () => true }).map((p) => p.key));
setInterval(() => {
  const now = Date.now(), s = sig([...watched.keys()]);
  if (s !== seenSig) { seenSig = s; quietSince = now; return; }
  if (s === first || now - quietSince < 5000) return;
  if (s !== checkedSig) {
    const next = closure(root, starts), fresh = checkFiles(next, { scope: () => true }).filter((p) => !before.has(p.key));
    for (const [rel, text] of next) if (text === undefined && watched.get(rel) !== undefined) fresh.push({ file: rel, line: 0, msg: 'is missing', key: rel + ' | missing' });
    watched = next; seenSig = checkedSig = sig([...watched.keys()]);
    if (!fresh.length) { if (serverHeld) note('the held-back server files fit together again'); serverHeld = null; changed ||= now; }
    else {
      const why = fresh.slice(0, 5).map((p) => p.file + (p.line ? ':' + p.line : '') + ' ' + p.msg);
      if (!serverHeld || serverHeld.join('\n') !== why.join('\n')) note('newer server files held back, keeping the running server: ' + why.join('; '));
      serverHeld = why; changed = 0;
    }
  }
  if (!serverHeld && changed && ((!coop.stats().players && !(voice && voice.talking())) || now - changed > 600000)) { note('starting again with newer server files'); process.exit(0); }
}, 5000).unref();
