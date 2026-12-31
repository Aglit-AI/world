// Keeps whole, checked versions of the game for the Dev server, so a page never gets half-saved files or files that do not match.
//  * It checks index.html and src/ on each tick. Once nothing has changed for a few seconds it reads every file, checks that they
//    fit together (modules.mjs) and only then switches to them, all at once. Until then the last good version is served.
//  * A new problem holds the affected edits back and says which file and why (log() and status()). A problem the served version
//    already had does not hold anything back, so one old fault cannot stop everyone else's work.
//  * Each version has an address of its own (/v/<id>/src/...). A page loads its modules from the version it started with, so a page
//    that is already open keeps getting matching files, also for parts it loads later. Reloading gets the newest good version.
//  * assets/ is not copied: /v/<id>/assets/... is the live assets folder.
// Plain Node, no packages; works the same on Windows and Mac.
import { readdirSync, readFileSync, statSync, lstatSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { revisionCache } from './revision-cache.mjs';
import path from 'node:path';
import { gzip, gzipSync } from 'node:zlib';
import { route } from '../../../server/static.mjs';
import { checkFiles, includeVendorModules } from './modules.mjs';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.vrm': 'application/octet-stream', '.glb': 'model/gltf-binary' };
const TEXT = /\.(?:m?js|json|html)$/;
const hash = (b) => createHash('sha256').update(b).digest('hex');
const ID = /^[a-f0-9]{10}$/;

export function createVersions({ root, quietMs = 3000, keep = 80, inUseMs = 6 * 3600e3, log = (t) => console.log(t), badge = '', pagePolicy = null, historyPath = null } = {}) {
  const versions = new Map();          // id -> { id, at, files: Map(rel -> { buf, hash, type }), problems, used }
  let current = null, seen = '', seenAt = 0, tried = '', held = null, waiting = false;
  const lines = [], say = (t) => { const line = new Date().toISOString() + ' [versions] ' + t; lines.push(line); if (lines.length > 300) lines.shift(); log(line); };

  const archive = historyPath ? revisionCache(historyPath,hash,say) : null;
  // Keep the on-disk state separate from the last good version. An edit
  // held back by validation must still be considered on the next save.
  let index = new Map(), disk = new Map(), lastReads = 0, scans = 0;
  const order = (a,b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0;
  const stamp = (rel,s) => [rel,s.mtimeMs,s.ctimeMs,s.size,s.ino];
  const list = () => {
    scans++;
    const out = [];
    const add = (rel) => { if (!route('/' + rel)) return; try { const s = statSync(path.join(root, ...rel.split('/'))); if (s.isFile()) out.push(stamp(rel,s)); } catch { /* gone again */ } };
    add('index.html');
    const walk = (rel) => { let d; try { d = readdirSync(path.join(root, ...rel.split('/')), { withFileTypes: true }); } catch { return; }
      for (const e of d) { const r = rel + '/' + e.name; if (e.name.startsWith('.')) continue; if (e.isDirectory()) walk(r); else add(r); } };
    walk('src'); out.sort(order);
    index = new Map(out.map(row => [row[0],row]));
    return out;
  };
  const sign = (l) => l.map((f) => f.join(':')).join('\n');

  function refresh(paths) {
    if (!paths || paths.size > 128) return list();
    for (const rel of paths) {
      // New/deleted directories, ambiguous notifications and symlinks
      // need the full walk's routing and directory exclusions.
      if (!index.has(rel)) return list();
      try {
        const s = lstatSync(path.join(root,rel));
        if (!s.isFile()) return list();
        index.set(rel,stamp(rel,s));
      } catch { return list(); }
    }
    return [...index.values()];
  }

  function build(l, sig) {
    let before = current && versions.get(current), files = new Map();
    const next = new Map();
    let reads = 0;
    for (const row of l) {
      const rel = row[0], key = row.join(':'), cached = disk.get(rel);
      if (cached?.key === key) {
        files.set(rel,cached.file);
        next.set(rel,cached);
        continue;
      }
      reads++;
      let buf; try { buf = readFileSync(path.join(root, ...rel.split('/'))); } catch { return 'moving'; }
      const h = hash(buf), old = before && before.files.get(rel);
      files.set(rel, old && old.hash === h ? old : { buf, hash: h, type: TYPES[path.extname(rel).toLowerCase()] || 'application/octet-stream' });
      next.set(rel,{key,file:files.get(rel)});
    }
    if (sign(list()) !== sig) return 'moving';                         // something was saved while we read: wait for quiet again
    disk = next;
    lastReads = reads;
    function inspect(candidate) {
      const texts = new Map();
      for (const [rel,f] of candidate) texts.set(rel, TEXT.test(rel) ? f.buf.toString('utf8') : '');
      includeVendorModules(root, texts);
      const issues = checkFiles(texts);
      if (!texts.has('index.html')) issues.unshift({ file:'index.html', line:0, msg:'index.html is missing', key:'index.html | missing' });
      return issues;
    }
    let problems = inspect(files);
    if (!before && problems.length && archive) {
      const prior = archive.latest(files, rel => (rel === 'index.html' || rel.startsWith('src/')) && route('/'+rel));
      if (prior) {
        for (const [rel,f] of prior) f.type ??= TYPES[path.extname(rel).toLowerCase()] || 'application/octet-stream';
        if (!inspect(prior).length) before = { files:prior, problems:[] };
      }
    }
    const known = new Set(before ? before.problems.map(p => p.key) : []);
    const rejected = new Set(), reasons = new Map();
    // An unchanged importer can report a broken export or a deleted module.
    // Restore the changed side, then recheck for dependent edits before serving.
    if (before) {
      const pending = new Set([...files.keys(), ...before.files.keys()]);
      for (const rel of pending) if (files.get(rel)?.hash === before.files.get(rel)?.hash) pending.delete(rel);
      for (let pass = 0; ; pass++) {
        const fresh = problems.filter(p => !known.has(p.key));
        if (!fresh.length) break;
        const rollback = new Set();
        for (const p of fresh) {
          reasons.set(p.key,p);
          const rel = pending.has(p.file) ? p.file : p.dependency;
          if (pending.has(rel)) rollback.add(rel);
        }
        // Bound work on the server for long dependency chains or ambiguous re-exports.
        if (!rollback.size || pass >= 6) {
          for (const rel of pending) rejected.add(rel);
          files = new Map(before.files);
          problems = before.problems;
          break;
        }
        for (const rel of rollback) {
          pending.delete(rel);
          rejected.add(rel);
          if (before.files.has(rel)) files.set(rel,before.files.get(rel));
          else files.delete(rel);
        }
        problems = inspect(files);
      }
    }
    if (rejected.size) {
      files = new Map([...files].sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0));
      const same = held && held.problems.map(p => p.key).join('\n') === [...reasons.keys()].join('\n');
      held = { since:same ? held.since : Date.now(), problems:[...reasons.values()], changed:[...rejected] };
      if (!same) for (const p of held.problems) say('HELD BACK: ' + p.file + (p.line ? ':' + p.line : '') + ' ' + p.msg);
    } else if (held) {
      say('the held-back files fit together again');
      held = null;
    }
    const changed = [...files.keys()].filter(r => !before || before.files.get(r)?.hash !== files.get(r).hash);
    const removed = before ? [...before.files.keys()].filter(r => !files.has(r)) : [];
    const id = hash([...files].map(([r, f]) => r + ' ' + f.hash).join('\n')).slice(0, 10);
    if (id === current) return 'same';
    versions.set(id, { id, at: Date.now(), files, problems, used: Date.now() });
    // Only the current revision serves the entry document. Keep older
    // module graphs for active players, not their large generated import maps.
    if (before) { delete before.html; delete before.gzip; }
    const prev = current; current = id;
    const what = [...changed, ...removed.map((r) => r + ' (removed)')];
    say('serving ' + id + (prev ? ' instead of ' + prev : '') + ': ' + files.size + ' files' + (prev ? ', changed ' + (what.slice(0, 8).join(', ') || 'nothing') + (what.length > 8 ? ' and ' + (what.length - 8) + ' more' : '') : '') +
      (problems.length ? ' (' + problems.length + ' older problem(s) still open: ' + problems.slice(0, 3).map((p) => p.file + ' ' + p.msg).join('; ') + ')' : ''));
    trim(); return 'served';
  }
  function trim() {
    const now = Date.now(), old = [...versions.values()].filter((v) => v.id !== current).sort((a, b) => a.used - b.used);
    while (versions.size > keep && old.length) { const v = old.shift(); if (now - v.used < inUseMs && versions.size <= keep * 2) break; versions.delete(v.id); }
  }
  function tick(force = false, paths) {
    if (paths?.size === 0 && waiting && !force && Date.now()-seenAt < quietMs) return;
    const l = refresh(paths), sig = sign(l), now = Date.now();
    if (sig !== seen) { seen = sig; seenAt = now; }
    if (sig === tried) { waiting = false; return; }
    waiting = true; if (!force && now - seenAt < quietMs) return;
    const r = build(l, sig); if (r === 'moving') { seenAt = Date.now(); return; }
    tried = sig; waiting = false;
  }
  tick(true);

  // The document pins each import independently. A cached parent resolves its
  // children through THIS page's map, even if a child changed in a later edit.
  // Entry scripts and modules resolving assets/workers from their own URL stay
  // on /v/. The prefix fallback also keeps unlisted relative imports pinned.
  function moduleMap(v, json) {
    const map = JSON.parse(json), prefix = '/v/' + v.id + '/';
    map.imports['/m/assets/'] = '/assets/';
    map.imports['/m/src/'] = prefix + 'src/';
    for (const [rel, f] of v.files) {
      if (!/^src\/[\w./-]+\.js$/.test(rel) || rel === 'src/main.js' || rel === 'src/session.js') continue;
      f.localURL ??= /\bimport\s*\.\s*meta\b/.test(f.buf.toString('utf8'));
      if (f.localURL) continue;
      const key = '/m/' + rel;
      map.imports[prefix + rel] = map.imports[key] = key + '?h=' + f.hash;
    }
    return JSON.stringify(map).replace(/</g, '\\u003c');
  }
  const page = (v) => {                // index.html, pointed at this version, plus the small Dev badge
    if (v.html) return v.html;
    const html = v.files.get('index.html').buf.toString('utf8')
      // Match the model loader's opt-in gzip URL, including on a cold Dev start.
      .replace('href="assets/anime/world/world.bin"', 'href="assets/anime/world/world.bin?model=gzip"')
      .replace(/(\b(?:src|href)=["'])(?:\.\/)?src\//g, '$1v/' + v.id + '/src/')
      .replace(/<\/body>/i, (badge ? badge.replace(/__ID__/g, v.id).replace(/__AT__/g, String(v.at)) : '') + '</body>');
    const mapped = badge ? html.replace(/(<script type="importmap">)([\s\S]*?)(<\/script>)/i,
      (_, open, json, close) => open + moduleMap(v, json) + close) : html;
    v.html = Buffer.from(mapped);
    return v.html;
  };
  const send = (req, res, code, type, body, cache) => {
    res.writeHead(code, { 'Content-Type': type, 'Content-Length': body.length, 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin' });
    res.end(req.method === 'HEAD' ? undefined : body);
  };
  // A content-addressed module is shared by every revision that uses it.
  // Compress once off the event loop, coalesce concurrent requests, and
  // let the compressed body expire with the underlying source buffer.
  const compressed = new WeakMap();
  function sendModule(req, res, buf) {
    const cache = 'public, max-age=86400, immutable';
    res.setHeader('Vary', 'Accept-Encoding');
    const accepts = (req.headers['accept-encoding'] || '').split(',').some(s => s.trim().toLowerCase() === 'gzip');
    if (!accepts || buf.length < 1024) return send(req,res,200,TYPES['.js'],buf,cache);
    let job = compressed.get(buf);
    if (!job) {
      job = new Promise(resolve => gzip(buf, {level: 3}, (err, body) =>
        resolve(err || body.length >= buf.length ? null : body)));
      compressed.set(buf, job);
    }
    job.then(body => {
      if (res.destroyed || res.writableEnded) return;
      if (body) res.setHeader('Content-Encoding','gzip');
      send(req,res,200,TYPES['.js'],body || buf,cache);
    });
  }
  /** Answers '/', '/index.html', '/src/...' and '/v/<id>/...'; returns false for anything else (assets, the game server). */
  function handle(req, res, live) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return false;
    const at = String(req.url).split(/[?#]/, 1)[0];
    let v = current && versions.get(current), rel = null;
    if (at === '/' || at === '/index.html') {   // the content policy allows exactly the inline scripts of the page sent, badge included
      // A precondition on the current root only. Never load a retained
      // document or choose a different version for an ordinary navigation.
      const pins=new URLSearchParams(String(req.url).split('?').slice(1).join('?')).getAll('qaVersion');
      if(pins.length){
        if(pins.length!==1||!ID.test(pins[0])||req.headers['sec-fetch-dest']!=='iframe'||
           req.headers['sec-fetch-site']!=='same-origin'||req.method!=='GET'||at!=='/'){
          send(req,res,400,TYPES['.txt'],Buffer.from('Use the hosted guest QA launcher.'),'no-store');return true;
        }
        if(!v||v.id!==pins[0]){
          send(req,res,409,TYPES['.txt'],Buffer.from('QA build changed before launch.'),'no-store');return true;
        }
      }
      if (!v) return false;
      res.setHeader('X-World-Version',v.id);
      v.used = Date.now(); const body = page(v);
      if (archive && (!v.saved || v.used - v.saved > inUseMs/2)) {
        v.saved=v.used;
        setImmediate(()=>archive.remember(v));
      }
      if (pagePolicy) res.setHeader('Content-Security-Policy', pagePolicy(body.toString('utf8')));
      res.setHeader('Vary', 'Accept-Encoding');
      const gzip = (req.headers['accept-encoding'] || '').split(',').some(s => s.trim() === 'gzip');
      if (gzip) {
        v.gzip ??= gzipSync(body, {level: 3});
        res.setHeader('Content-Encoding', 'gzip');
      }
      send(req, res, 200, TYPES['.html'], gzip ? v.gzip : body, 'no-store'); return true;
    }
    // Match /v/ for live vendor imports, including already open pages.
    if (at.startsWith('/m/assets/')) { req.url = req.url.slice(2); live(req, res); return true; }
    if (at.startsWith('/m/')) {
      const match = /^\/m\/(src\/[\w./-]+\.js)\?h=([a-f0-9]{64})$/.exec(req.url);
      if (match && route('/' + match[1])) {
        const [, name, digest] = match;
        let file = v?.files.get(name);
        if (file?.hash !== digest) {
          const prior = [...versions.values()].find(item => item.files.get(name)?.hash === digest);
          file = prior ? prior.files.get(name) : archive?.readDigest(name, digest);
        }
        if (file) {
          sendModule(req, res, file.buf);
          return true;
        }
      }
      send(req, res, 404, TYPES['.txt'], Buffer.from('Unavailable module. Please reload.\n'), 'no-store');
      return true;
    }
    const m = /^\/v\/([^/]+)(\/.*)$/.exec(at);
    if (m) {
      if (m[2].startsWith('/assets/')) { req.url = m[2] + (String(req.url).includes('?') ? '?' + String(req.url).split('?').slice(1).join('?') : ''); live(req, res); return true; }
      v = ID.test(m[1]) ? versions.get(m[1]) : null; rel = m[2].slice(1);
      if (!v && archive && ID.test(m[1]) && rel.startsWith('src/') && route('/'+rel)) {
        const f=archive.read(m[1],rel,versions.get(current)?.files.get(rel));
        if(f){
          res.setHeader('X-World-Version',m[1]);
          res.setHeader('ETag','"'+f.hash.slice(0,20)+'"');
          send(req,res,200,TYPES[path.extname(rel).toLowerCase()] || 'application/octet-stream',f.buf,'public, max-age=86400, immutable');
          return true;
        }
      }
      if (!v) { send(req, res, 404, TYPES['.txt'], Buffer.from('This version of the game is no longer kept on Dev. Please reload the page.\n'), 'no-store'); return true; }
    } else if (at.startsWith('/src/')) rel = at.slice(1);
    else return false;
    if (!v || !route('/' + rel)) return false;
    const f = v.files.get(rel); v.used = Date.now();
    if (!f) { send(req, res, 404, TYPES['.txt'], Buffer.from('Not in this version: ' + rel + '\n'), 'no-store'); return true; }
    res.setHeader('X-World-Version',v.id);
    const tag = '"' + f.hash.slice(0, 20) + '"';
    if (req.headers['if-none-match'] === tag) { res.writeHead(304, { ETag: tag }); res.end(); return true; }
    res.setHeader('ETag', tag);
    send(req, res, 200, f.type, f.buf, m ? 'public, max-age=86400, immutable' : 'no-cache'); return true;
  }
  function status() {
    const v = current && versions.get(current), now = Date.now();
    return {
      id: current, builtAt: v ? new Date(v.at).toISOString() : null, ageSeconds: v ? Math.round((now - v.at) / 1000) : null, files: v ? v.files.size : 0,
      olderProblems: v ? v.problems.slice(0, 20).map((p) => p.file + (p.line ? ':' + p.line : '') + ' ' + p.msg) : [],
      newest: held ? { state: 'held back', since: new Date(held.since).toISOString(), problems: held.problems.slice(0, 20).map((p) => p.file + (p.line ? ':' + p.line : '') + ' ' + p.msg), changed: held.changed.slice(0, 20) }
        : { state: waiting ? 'waiting for the files to stop changing' : 'served' },
      kept: versions.size, lastReads, scans,
    };
  }
  return { tick, handle, status, get pending() { return waiting; }, log: () => lines.join('\n') + '\n', get current() { return current; } };
}
