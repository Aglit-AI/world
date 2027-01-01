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
import { worldControl } from './world-mcp.mjs';
import { localAgent } from './local-agent.mjs';
import { fieldInference } from './field-inference.mjs';
import { busFeed } from '../../server/bus-feed.mjs';
import { aircraft } from '../../server/aircraft.mjs';
import { spacecraft } from '../../server/spacecraft.mjs';
import { weather } from '../../server/weather.mjs';
import { surveys } from '../../server/survey.mjs';
import http from 'node:http';
import { execFile } from 'node:child_process';
import path from 'node:path';
import { constants, readFileSync, statSync, watch } from 'node:fs';
import { open, realpath } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { staticHandler } from '../../server/static.mjs';
import {petShop} from '../../server/pet-shop.mjs';
import { exactOrigin } from '../../server/hosted.mjs';
import { policy, inlineHashes, avatarPolicy, avatarWorker } from '../../server/csp.mjs';
import { attach } from '../../server/index.mjs';
import { attach as attachLink } from '../../server/link/index.mjs';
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
let activeAgentStreams = 0;
const agent = own ? localAgent(origin, port, root) : null;
const controls = agent && port === 8801 ? worldControl(origin) : null;
const badge = `<div id="dev-version"${agent ? ' data-local-agent data-revision="__ID__"' : ''} hidden title="Dev version of this page. Click to load the newest good version." style="position:fixed;left:8px;bottom:6px;z-index:2147483000;font:11px/1.4 system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.5);padding:1px 8px;border-radius:9px;cursor:pointer;user-select:none"></div>
<script>(()=>{const id='__ID__',at=__AT__,el=document.getElementById('dev-version');let note='',expired=false;
const age=()=>{const m=Math.round((Date.now()-at)/60000);return m<1?'just made':m<90?m+' min old':Math.round(m/60)+' h old'};
const seen=(e)=>{if(!e||!e.getClientRects().length)return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>0};
const show=()=>{const on=expired||seen(document.querySelector('.L-title'))||seen(document.getElementById('boot-screen'));el.hidden=!on;if(on)el.textContent='Dev '+id+' · '+age()+(note?' · '+note:'')};
const ask=()=>fetch('/health',{cache:'no-store'}).then((r)=>r.json()).then((h)=>{const v=h.version||{};if(expired)return;note=v.newest&&v.newest.state==='held back'?'newest files held back ('+String(v.newest.problems[0]||'').split(' ')[0]+')':v.id&&v.id!==id?'newer version, click to reload':''}).catch(()=>{});
window.addEventListener('world:missing-scenery',()=>{expired=true;note='Scenery unavailable · click to reload';show()});
el.onclick=()=>location.reload();show();ask();setInterval(show,1500);setInterval(ask,30000)})();</script>
`;
// The shared World Dev host also restarts during active walks. Preserve only
// opened builds so later imports resolve against the original module graph.
// The supervised Dev process has write permission only inside --data.
const historyRoot=data||(own?path.join(root,'tools','_local'):null);
const historyPath=historyRoot&&(own||origin==='https://world.dev.aglit.ai')
  ?path.join(historyRoot,'dev-versions-'+port):null;
const versions = createVersions({ root, historyPath, log: (t) => console.log(t), badge, pagePolicy: pageCsp });
// Several Dev origins share one checkout. On Mac, avoid walking the whole
// tree on every idle second. Poll during edits and periodically for lost events.
let pathsChanged = null, idleChecks = 0, polling = true;
if (process.platform === 'darwin') {
  const changed = file => {
    if (!file) pathsChanged = null;
    else pathsChanged?.add(file);
  };
  const fallback = () => { polling = true; };
  try {
    const options = { persistent:false };
    watch(path.join(root,'src'), {...options,recursive:true}, (_,file) => changed(file && 'src/'+file)).on('error',fallback);
    watch(root, options, (_,file) => { if (!file || file === 'index.html') changed(file); }).on('error',fallback);
    polling = false;
  } catch { fallback(); }
}
setInterval(() => {
  const audit = polling || ++idleChecks >= 60;
  if (!audit && pathsChanged?.size === 0 && !versions.pending) return;
  if (audit) idleChecks = 0;
  const batch = pathsChanged;
  pathsChanged = new Set();
  versions.tick(false, audit ? null : batch);
}, 1000).unref();

// Each optional local map source gets one bounded worker. Never pass any
// client-supplied filenames, URLs or options to the interpreter.
function mapSource(script,valid,timeout){
  const recent=new Map();
  let working;
  return (lat,lon)=>{
    // Restricted previews cannot spawn optional local survey helpers.
    if(process.permission&&!process.permission.has('child'))return null;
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
let coop = null, voice = null, serverPending = false, serverHeld = null;
const receiveSurvey=surveys({data:data||path.join(root,'tools','_local'),origin:own?null:origin,ipOf:req=>last(req)});
// Read the private export directly, outside the versioned game files.
const fieldFile=path.join(root,'tools','_local','fieldFacades.json');
const facadeLimit=4*1024*1024;
let facadeRead,fieldCache;
const facadeKeys=new Set(['rim','height','experimental','wall','glass','top','surfaceRGB','learned','openings','finish']);
const tuple=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
const rgb=a=>tuple(a,3)&&a.every(v=>v>=0&&v<=255);
function prediction(row){
  if(!Array.isArray(row)||row.length!==3)return false;
  const [lat,lon,p]=row;
  if(!Number.isFinite(lat)||Math.abs(lat)>90||!Number.isFinite(lon)||Math.abs(lon)>180||
     !p||typeof p!=='object'||Array.isArray(p)||!Object.keys(p).every(k=>facadeKeys.has(k)))return false;
  if(p.experimental!==1||!Number.isFinite(p.height)||p.height<=0||
     !Array.isArray(p.rim)||!p.rim.length||!p.rim.every(ring=>
       Array.isArray(ring)&&ring.length>=3&&ring.every(point=>tuple(point,2))))return false;
  // Surface colours, windows and doors are indexed by ring and wall.
  const edge=a=>Array.isArray(a)&&Number.isInteger(a[0])&&Number.isInteger(a[1])&&
    a[0]>=0&&a[0]<p.rim.length&&a[1]>=0&&a[1]<p.rim[a[0]].length;
  return rgb(p.wall)&&rgb(p.glass)&&rgb(p.top)&&
    Array.isArray(p.finish)&&p.finish.every(Number.isFinite)&&
    Array.isArray(p.surfaceRGB)&&p.surfaceRGB.every(a=>edge(a)&&a.length===3&&rgb(a[2]))&&
    Array.isArray(p.learned)&&p.learned.every(a=>edge(a)&&a.length===3&&
      Array.isArray(a[2])&&a[2].every(window=>tuple(window,4)))&&
    Array.isArray(p.openings)&&p.openings.every(a=>edge(a)&&tuple(a,5));
}
// The experimental campus set lives outside the versioned public assets.
const campusFile=path.join(root,'tools','_local','campusFacades.json');
let campusRead,campusCache;
function campusPrediction(row){
  if(!Array.isArray(row)||row.length!==3||!row.slice(0,2).every(Number.isFinite))return false;
  const p=row[2];
  const numeric=(v,d)=>Number.isFinite(v)||(d>0&&Array.isArray(v)&&v.every(n=>numeric(n,d-1)));
  return p&&rgb(p.wall)&&rgb(p.glass)&&rgb(p.top)&&Object.entries(p).every(([k,v])=>
    k==='openings'?Array.isArray(v)&&v.every(o=>Array.isArray(o)&&tuple(o.slice(0,5),5)&&
      o.length<=7&&(o.length<6||['map','inferred','predicted'].includes(o[5]))&&
      (o.length<7||['porch','arch'].includes(o[6]))):facadeKeys.has(k)&&numeric(v,5));
}
async function readFacades(campus=false){
  const facadeFile=campus?campusFile:fieldFile;
  const facadeCache=campus?campusCache:fieldCache;
  if(await realpath(facadeFile)!==facadeFile)return null;
  const file=await open(facadeFile,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
  try{
    const info=await file.stat({bigint:true});
    if(!info.isFile()||info.size>facadeLimit)return null;
    const key=[info.dev,info.ino,info.size,info.mtimeNs,info.ctimeNs].join('/');
    if(facadeCache?.key===key)return facadeCache;
    const bytes=Buffer.alloc(Number(info.size));
    let offset=0;
    while(offset<bytes.length){
      const {bytesRead}=await file.read(bytes,offset,bytes.length-offset,offset);
      if(!bytesRead)return null;
      offset+=bytesRead;
    }
    if((await file.stat({bigint:true})).ctimeNs!==info.ctimeNs)return null;
    const rows=JSON.parse(bytes.toString('utf8'));
    if(!Array.isArray(rows)||!rows.every(campus?campusPrediction:prediction))return null;
    // Only send validated values, including when the input had duplicate keys.
    const body=Buffer.from(JSON.stringify(rows));
    if(body.length>facadeLimit)return null;
    const etag='"'+createHash('sha256').update(body).digest('hex')+'"';
    const result={key,etag,bytes:body};
    if(campus)campusCache=result;
    else fieldCache=result;
    return result;
  }finally{await file.close()}
}
async function fieldFacades(req,res,infer=false){
  const deny=status=>{res.writeHead(status,{'Cache-Control':'no-store'});res.end()};
  const h=req.headers;
  if(!own||req.method!==(infer?'POST':'GET')||req.socket.remoteAddress!=='127.0.0.1'||
     h.forwarded!==undefined||h['x-forwarded-for']!==undefined||h.host!==new URL(origin).host)return deny(404);
  if(h['sec-fetch-site']!=='same-origin'||h['x-world-map']!=='1'||(h.origin&&h.origin!==origin))return deny(403);
  if(infer)return h.origin===origin?fieldInference(req,res,prediction):deny(403);
  if(req.url==='/dev/campus-facades'){
    campusRead??=readFacades(true).catch(()=>null).finally(()=>{campusRead=null});
    return sendFacades(req,res,await campusRead,deny);
  }
  facadeRead??=readFacades().catch(()=>null).finally(()=>{facadeRead=null});
  return sendFacades(req,res,await facadeRead,deny);
}
function sendFacades(req,res,data,deny){
  const h=req.headers;
  if(res.destroyed)return;
  if(!data)return deny(404);
  const headers={'Cache-Control':'private, no-cache','ETag':data.etag,'Content-Type':'application/json','X-Content-Type-Options':'nosniff'};
  const match=h['if-none-match']?.split(',').some(t=>t.trim()==='*'||t.trim().replace(/^W\//,'')===data.etag);
  res.writeHead(match?304:200,headers);
  res.end(match?undefined:data.bytes);
}
// Private local preview only. One expiring, coarse map cell, never a path or player ID.
let captureCell;
function captureOptIn(req,res){
  const fail=code=>{res.writeHead(code,{'Cache-Control':'no-store'});res.end()};
  if(!own||req.headers.host!==new URL(origin).host||req.socket.remoteAddress!=='127.0.0.1')return fail(403);
  if(captureCell?.until<=Date.now())captureCell=undefined;
  if(req.method==='GET'&&req.headers['x-wtw-reader']==='1'&&!req.headers.origin&&!req.headers['sec-fetch-site'])
    return json(res,captureCell?{x:captureCell.x,y:captureCell.y}:{});
  if(req.method!=='POST'||req.headers.origin!==origin||req.headers['sec-fetch-site']!=='same-origin')return fail(403);
  const token=req.headers['x-wtw-tab'],cell=req.headers['x-wtw-cell'];
  if(!/^[0-9a-f]{32}$/.test(token||''))return fail(400);
  if(captureCell&&captureCell.token!==token)return fail(409);
  if(cell==='off')captureCell=undefined;
  else{
    if(!/^\d{1,6},\d{1,6}$/.test(cell||''))return fail(400);
    const [x,y]=cell.split(',').map(Number);
    if(x>=262144||y>=262144)return fail(400);
    captureCell={x,y,token,until:Date.now()+18000};
  }
  return fail(204);
}

// Offline region predictions stay outside static files and version snapshots.
async function regionalPlan(req,res){
  const deny=()=>{res.writeHead(404,{'Cache-Control':'no-store'});res.end()};
  const name=req.url.slice('/dev/wtw-regions/'.length);
  if(!own||req.method!=='GET'||req.headers.host!==new URL(origin).host||
    req.socket.remoteAddress!=='127.0.0.1'||req.headers['sec-fetch-site']!=='same-origin'||
    !/^(?:regions|[0-9a-f]{64}\.plans)\.json$/.test(name))return deny();
  const file=path.join(root,'tools','_local','.private','region-preview',name);
  let handle;
  try{
    if(await realpath(file)!==file)return deny();
    handle=await open(file,constants.O_RDONLY|constants.O_NOFOLLOW);
    const info=await handle.stat();
    if(!info.isFile()||info.size<2||info.size>250000)return deny();
    const bytes=Buffer.alloc(info.size);
    if((await handle.read(bytes,0,info.size,0)).bytesRead!==info.size)return deny();
    res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});
    res.end(bytes);
  }catch{if(!res.headersSent)deny()}finally{await handle?.close().catch(()=>{})}
}
let shop,accountOf;
const server = http.createServer({ maxHeaderSize: 8192, headersTimeout: 10000, requestTimeout: 20000, keepAliveTimeout: 5000 }, (req, res) => {
  if (/^\/dev\/world-(?:agent|client\.mjs|tools\.mjs|tab|mcp)(?:\?|$)/.test(req.url)) {
    if (!controls || funnel(req)) return res.writeHead(404).end();
    return controls(req,res);
  }
  if (req.url === '/dev/aglit') {
    if (!own && origin === 'https://world.dev.aglit.ai' && data && !funnel(req)) {
      // The Dev host opts in outside the checkout. Never forward
      // cookies, caller-supplied headers, destination URLs or CLI arguments.
      const h=req.headers, deny=code=>res.writeHead(code,{'Cache-Control':'no-store'}).end();
      if(req.method!=='POST'||h.host!==new URL(origin).host||h.origin!==origin||
         h['sec-fetch-site']!=='same-origin'||h['content-type']!=='application/json'||
         h['x-world-agent']!=='1')return deny(403);
      try{
        if(readFileSync(path.join(data,'world-agent-access.txt'),'utf8').trim()!=='dev-visitors')return deny(403);
      }catch{return deny(403)}
      const upstream=http.request({hostname:'127.0.0.1',port:8801,path:'/dev/aglit',method:'POST',
        headers:{Host:'localhost:8801',Origin:'http://localhost:8801','Sec-Fetch-Site':'same-origin',
          'Content-Type':'application/json','X-World-Agent':'1'}},reply=>{
        res.writeHead(reply.statusCode,{'Content-Type':'application/x-ndjson','Cache-Control':'no-store',
          'X-Accel-Buffering':'no','X-Content-Type-Options':'nosniff'});
        res.flushHeaders();
        reply.on('error',()=>res.destroy()).pipe(res);
      });
      upstream.on('error',()=>{if(!res.destroyed)res.headersSent?res.destroy():deny(502)});
      activeAgentStreams++;
      res.once('close',()=>{activeAgentStreams--;upstream.destroy()});
      req.on('error',()=>upstream.destroy()).pipe(upstream);
      return;
    }
    if (!agent || funnel(req)) return res.writeHead(404).end();
    return agent(req, res);
  }
  if(req.url.startsWith('/dev/wtw-regions/'))return regionalPlan(req,res);
  // Also guard previous Dev snapshots that contained originalTiles.
  if(!own||req.headers.host!==new URL(origin).host||req.socket.remoteAddress!=='127.0.0.1'){
    let pathname;
    try{pathname=decodeURIComponent(String(req.url).split('?',1)[0])}catch{pathname=''}
    if(pathname.toLowerCase().includes('/originaltiles/')){
      res.writeHead(404,{'Cache-Control':'no-store'});res.end();return;
    }
  }
  if (req.url === '/dev/wtw') return captureOptIn(req,res);
  if (req.url === '/dev/field-facades'||req.url === '/dev/campus-facades') return fieldFacades(req,res);
  if (req.url === '/dev/field-inference') return fieldFacades(req,res,true);
  if (req.url.startsWith('/aircraft?')) return aircraft(req,res);
  if (req.method === 'GET' && req.url === '/spacecraft') return spacecraft(res);
  if (req.url.startsWith('/weather?')) return weather(req,res);
  if (req.method==='GET' && (req.url==='/channels/earth'||req.url==='/channels/dream'))
    return coop.hub.channelCounts(res,req.url==='/channels/earth');
  if (req.url === '/survey') return receiveSurvey(req,res);
  const at = String(req.url).split('?', 1)[0], get = req.method === 'GET';
  if (get && (req.url === '/dev/buses' || req.url === '/buses')) {
    if (req.headers['x-world-map'] !== '1' || req.headers['sec-fetch-site'] !== 'same-origin') {
      res.writeHead(403);res.end();return;
    }
    return Promise.resolve(busFeed()).then(result=>{if(!res.destroyed)json(res,result)});
  }
  if (get && own && maps.has(at)) {
    const q=new URLSearchParams(req.url.slice(at.length+1)),lat=Number(q.get('lat')),lon=Number(q.get('lon'));
    if(req.headers.host!==new URL(origin).host || req.headers['sec-fetch-site']!=='same-origin' ||
       req.headers['x-world-map']!=='1'||!q.get('lat')||!q.get('lon')||!(Math.abs(lat)<=85&&Math.abs(lon)<=180)){
      res.writeHead(403);res.end();return;
    }
    return Promise.resolve(maps.get(at)(lat,lon)).then(result=>{if(!res.destroyed)json(res,result)});
  }
  if(at==='/pet-shop'||at.startsWith('/pet-shop/')){
    if(shop)return shop.handle(req,res);
    res.writeHead(503,{'Cache-Control':'no-store'});return res.end();
  }
  if (get && at === '/auth/status') return json(res, { available: false, signedIn: false, preview: true });
  if (get && at === '/health') return json(res, { ok: true, version: versions.status(), log: '/dev/log', uptime: Math.round(process.uptime()), newerServerWaiting: serverPending, serverHeldBack: serverHeld, voice: voice ? voice.state() : { live: false, why: 'only the local game on this computer has live replies' }, ...coop.stats() });
  if (get && at === '/dev/log') { res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(versions.log() + lines.join('\n') + '\n'); return; }
  if (versions.handle(req, res, files)) return;
  files(req, res);
});
// Outermost, as in server/hosted.mjs: the game, link and store listeners may answer before the handler above, so the Funnel
// refusal and the content policy sit on emit itself, ahead of every listener, whatever order they were added in.
const emit = server.emit.bind(server);
server.emit = (ev, req, out, ...rest) => {
  if (ev === 'request' || ev === 'checkContinue' || ev === 'checkExpectation') {
    out.setHeader('Content-Security-Policy', avatarWorker(req.url.split('?')[0]) ? avatarPolicy : req.url.split('?')[0] === '/src/worlds/earth/districts/index.html' ? campusCsp : csp);
    if (funnel(req)) { out.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8', Connection: 'close' }); out.end('Not public.\n'); return true; }
  } else if ((ev === 'upgrade' || ev === 'connect') && funnel(req)) { out.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'); out.destroy(); return true; }
  return emit(ev, req, out, ...rest);
};
server.on('clientError', (_e, socket) => { if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'); else socket.destroy(); });
server.maxConnections = 200;
// With --origin http://localhost:<port> only this computer plays: no proxy adds an address, and sign-in, which needs https, stays off.
const last = own ? (req) => req.socket.remoteAddress : (req) => String(req.headers['x-forwarded-for'] || '').split(',').pop().trim();      // Tailscale Serve adds the player's address
coop = attach(server, { origin, data, accountOf:req=>accountOf?.(req), localBuildingQueue: own ? path.join(root,'tools','_local') : null, maxLinks: 96, maxPerIp: 16, sandbox: true, ipOf: last, land: data ? path.join(data, 'shared-land.json') : null });
attachLink(server, { origin, ipOf: last });
if (own) {
  try {
    const [{ attach: attachVoice }, { apple }] = await Promise.all([import('../../server/voice/voice.mjs'), import('../../server/voice/_mac/apple.mjs')]);
    // On a Mac short of memory macOS refuses its model. <data>/reply-helper.json may then name a command that runs the same helper on another Mac.
    let helper = null; if (data) try { helper = JSON.parse(readFileSync(path.join(data, 'reply-helper.json'), 'utf8')); } catch { /* the usual case: this Mac's own */ }
    const engine = apple({ log: note, helper }); voice = attachVoice(server, { engine, log: note });      // no origin given: only pages of localhost and 127.0.0.1 on this very port
    engine.status(); server.on('close', () => voice.close()); process.on('exit', () => voice.close());
  } catch (err) { const why = 'live replies could not start: ' + err.message; voice = { state: () => ({ live: false, why }), close() {}, talking: () => false }; note('voice: ' + why); }
}
(await import('../../server/design/door.mjs')).attach(server, { ...(own ? {} : { origin }) });      // Lucas has no designer here: the page is told so
if (data) {
  const { open: openStore, attach: attachStore } = await import('../../server/store.mjs');
  const store = openStore(data, { log: t => console.log(t) });
  shop=petShop({store,accountOf:req=>accountOf?.(req),origin,live:false});
  coop.hub.opts.ownsPet=shop.owns;
  coop.hub.opts.profileOf = id => store.readProfile(id);
  coop.hub.opts.guestName = (...args) => store.guestName(...args);
  const { guestOf } = attachStore(server, { store, origin, ipOf: last, needAddr: true,
    accountOf: req => accountOf?.(req) });
  if (!own) {
    const { attachAuth } = await import('../../server/auth.mjs');
    accountOf = attachAuth(server, { store, origin, ipOf: last, guestOf });
  }
}
server.listen(port, '127.0.0.1', () => console.log(stamp() + ' World (work in progress) on ' + origin + '/, serving version ' + versions.current));

// dev.sh relaunches the server as soon as a quiet, valid server edit is ready,
// even during active play or voice. Keep serving the last good graph on errors.
// Client-only changes still go through the independent version manager.
const me = path.relative(root, self).split(path.sep).join('/'), starts = [me, 'tools/world-client.mjs', 'tools/check/modules.mjs', 'tools/check/versions.mjs','tools/check/revision-cache.mjs'];
const sig = (rels) => rels.map((r) => { try { const s = statSync(path.join(root, ...r.split('/'))); return r + ':' + s.mtimeMs + ':' + s.size; } catch { return r + ':gone'; } }).join('\n');
// Keep validation on the full graph. Without --data, this launcher never
// opens the store. It only calls attach from index and exactOrigin from
// hosted, not their standalone launchers. Drop those dynamic edges only
// from the restart signature. Any other route to a module still counts.
function watchPaths(snapshot) {
  if (data) return [...snapshot.keys()];
  const followDynamic = (from, spec) =>
    !(from === me && spec === '../../server/store.mjs') &&
    !((from === '../server/index.mjs' || from === '../server/hosted.mjs') && spec === './store.mjs');
  return [...closure(root, starts, { snapshot, followDynamic }).keys()];
}
let watched = closure(root, starts), paths = watchPaths(watched), seenSig = sig(paths), quietSince = 0, checkedSig = '';
const first = seenSig, before = new Set(checkFiles(watched, { scope: () => true }).map((p) => p.key));
setInterval(() => {
  const now = Date.now(), s = sig(paths);
  if (s !== seenSig) {
    seenSig = s; quietSince = now;
    serverPending = s !== first;
    serverHeld = null;
    return;
  }
  // A server fix requested from chat must not cut off its own final reply.
  if (s === first || now - quietSince < 5000 || activeAgentStreams || agent?.busy()) return;
  if (s !== checkedSig) {
    const next = closure(root, starts), fresh = checkFiles(next, { scope: () => true }).filter((p) => !before.has(p.key));
    for (const [rel, text] of next) if (text === undefined && watched.get(rel) !== undefined) fresh.push({ file: rel, line: 0, msg: 'is missing', key: rel + ' | missing' });
    watched = next; paths = watchPaths(watched); seenSig = checkedSig = sig(paths);
    if (!fresh.length) {
      note('starting again with newer server files');
      process.exit(0);
    } else {
      const why = fresh.slice(0, 5).map((p) => p.file + (p.line ? ':' + p.line : '') + ' ' + p.msg);
      if (!serverHeld || serverHeld.join('\n') !== why.join('\n')) note('newer server files held back, keeping the running server: ' + why.join('; '));
      serverHeld = why; serverPending = false;
    }
  }
}, 5000).unref();
