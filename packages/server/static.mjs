// World server — static.mjs
// Serves the game and nothing else: index.html, src/ and assets/, known file types only. Anything that is not on that
// list (dotfiles, server/, tools/, notes, links that lead out of the folder) is answered with 404.
import { createReadStream, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { readFile, realpath, stat } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { brotliCompress, constants, gzip } from 'node:zlib';
import { promisify } from 'node:util';
import path from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.vrm': 'model/gltf-binary',
  '.bin': 'application/octet-stream', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.wav': 'audio/wav',
};
// Prepare one lossless representation per large startup model, one input at
// a time. Dev also serves these files. Recheck the file tag on every request
// so a changed source or a download during preparation gets the raw stream.
const compress = promisify(brotliCompress), gzipModel = promisify(gzip);
const startup = ['world/world.bin', 'tock.vrm', 'maren.vrm', 'niv.vrm', 'sorrel.vrm'];
async function prepareModels(root, models, tagOf, packed) {
  for (const part of startup) {
    const name = 'assets/anime/' + part, file = path.join(root, name);
    try {
      if (await realpath(file) !== file) continue;
      const st = await stat(file);
      if (!st.isFile() || st.size > 8 * 1024 * 1024) continue;
      const raw = await readFile(file);
      const body = packed ? await compress(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: 4 } })
                          : await gzipModel(raw, { level: 4 });
      if (body.length < st.size) models.set(name, { body, tag: tagOf(st) });
    } catch { /* The original file path and errors stay available. */ }
  }
}
function acceptsBrotli(value = '') {
  return value.split(',').some(s => {
    const [coding, quality] = s.trim().toLowerCase().split(/\s*;\s*/);
    return coding === 'br' && (quality === undefined || Number(quality.replace(/^q\s*=\s*/, '')) > 0);
  });
}
// Discover static dependencies once per packed revision. Skip dynamic
// imports, so optional features and distant places stay off the first wave.
export function hintStartup(kept, prefix) {
  const page = kept.get('index.html');
  if (!page) return;
  const pending = new Set(['src/main.js','assets/vendor/three/build/three.module.js']);
  // Don't enqueue hundreds of speculative requests on a cold mobile connection.
  // The browser will discover the rest via the normal module graph.
  let links = '', hints = 0;
  for (const name of pending) {
    if (hints >= 32) break;
    const mod = kept.get(name);
    if (!mod) continue;
    hints++;
    links += '<link rel="modulepreload" href="' + prefix + '/' + name + '">\n';
    for (const [,ref] of mod.body.toString().matchAll(/(?:^|;)\s*(?:import|export)\b\s*(?:[^;'"]*?\bfrom\s*)?['"]([.][a-zA-Z0-9_./-]+\.js)['"]/gm)) {
      const child = path.posix.join(path.posix.dirname(name),ref);
      if (kept.has(child) && !child.startsWith('src/worlds/dwamptopia/')) pending.add(child);
    }
  }
  page.body = Buffer.from(page.body.toString().replace('</head>', links + '</head>'));
  page.tag = page.tag.slice(0,-1) + '-links-' + prefix.slice(3) + '-' + page.body.length + '"';
}
async function prepareText(kept) {
  for (const [name,file] of kept) {
    if (file.body.length < 1400 || !/\.(js|json|css|html)$/.test(name)) continue;
    try {
      const body = await compress(file.body, { params:{ [constants.BROTLI_PARAM_QUALITY]:4 } });
      if (body.length < file.body.length) file.br = body;
    } catch { /* Original bytes remain available. */ }
  }
}
const OPEN = new Set(['src', 'assets']);          // folders at the top of the game that may be read
const CLOSED = new Set(['server', 'tools', 'node_modules']);   // never, at any depth
const SEGMENT = /^[A-Za-z0-9_][A-Za-z0-9_.-]*$/;     // no dotfiles, no '..', no separators, spaces or control characters

/** Request target -> path segments of a file that may be served, or null. */
export function route(target) {
  const raw = String(target).split(/[?#]/, 1)[0];
  if (raw === '/' || raw === '/index.html') return ['index.html'];
  if (raw[0] !== '/' || raw.length > 300) return null;
  let p;
  try { p = decodeURIComponent(raw); } catch { return null; }
  const seg = p.slice(1).split('/');
  if (seg.length < 2 || !OPEN.has(seg[0])) return null;
  for (const s of seg) if (!SEGMENT.test(s) || CLOSED.has(s.toLowerCase())) return null;
  return Object.hasOwn(TYPES, path.extname(p).toLowerCase()) ? seg : null;
}

// A reader that stops reading would hold a file and a socket for ever: sending stops after `stallMs` without progress
// or `totalMs` in all, and at most `maxSending` files go out at the same time, `perVisitor` of them to one address (ipOf names it).
// The rest wait their turn for up to `waitMs`, then hear 503. memory: true (a packed release, whose files never change) reads every
// file up to `small` bytes once at the start: those take no turn, so the hundreds of small files of a page load go out at once.
export function staticHandler(root, { maxSending = 48, perVisitor = 12, waitMs = 20000, stallMs = 15000, totalMs = 120000, ipOf = null, memory = false, clientPrefix = '', small = 2 * 1024 * 1024 } = {}) {
  root = realpathSync(root);
  if (clientPrefix && (!memory || !/^\/r\/[a-f0-9]{24}$/.test(clientPrefix))) throw Error('Invalid packed client prefix');
  const publicPath = clientPrefix && clientPrefix + '/';
  const tagOf = (st) => '"' + st.size.toString(36) + '-' + Math.round(st.mtimeMs).toString(36) + '"';
  const headOf = (name, tag) => ({ 'Content-Type': TYPES[path.extname(name).toLowerCase()], 'Cache-Control': 'no-cache', ETag: tag, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin' });
  const kept = new Map();                             // 'src/main.js' -> { body, tag }
  const keep = (rel) => {
    for (const e of readdirSync(path.join(root, rel), { withFileTypes: true })) {
      const name = rel ? rel + '/' + e.name : e.name;
      // Optional paged content uses the normal bounded disk path. Never
      // enumerate a worldwide collection to prepare a single player's start.
      // artText loads a pack when a region is displayed. Skip the directory
      // itself so startup also avoids walking every translation file.
      if (name === 'assets/geography' || name === 'assets/art-index' || /^src\/locales\/[^/]+\/art$/.test(name)) continue;
      if (!['src/worlds/earth/districts/publicArt.js','src/worlds/earth/districts/outdoorArt.js'].includes(name) && /^src\/worlds\/earth\/districts\/[a-z][a-z0-9]*(Art|Models)\.js$/.test(name)) continue;
      if (e.isDirectory()) { if (rel || OPEN.has(e.name)) keep(name); continue; }
      if (!e.isFile() || !route('/' + name)) continue;      // a link is not a file here, so none is followed
      const file = path.join(root, name), st = statSync(file);
      if (st.size <= small) kept.set(name, { body: readFileSync(file), tag: tagOf(st) });
    }
  };
  const models = new Map();
  if (memory) { keep(''); hintStartup(kept, clientPrefix); void prepareText(kept); }
  void prepareModels(root, models, tagOf, memory);
  // turns for the files that are read from the disk: first come, first served, but nobody holds more than `perVisitor`
  let sending = 0; const held = new Map(), line = [];
  const free = (who) => sending < maxSending && (!who || (held.get(who) || 0) < perVisitor);
  const take = (who) => { sending++; if (who) held.set(who, (held.get(who) || 0) + 1); };
  const give = (who) => {
    sending--; if (who) { const n = held.get(who) - 1; if (n) held.set(who, n); else held.delete(who); }
    for (let i = 0; i < line.length && sending < maxSending;) { if (free(line[i].who)) line.splice(i, 1)[0].go(true); else i++; }
  };
  /** true once it is this visitor's turn (give it back afterwards), false when it took too long or the visitor left. */
  const turn = (who, res) => new Promise((ok) => {
    if (free(who)) { take(who); ok(true); return; }
    const w = { who, go: (yes) => { clearTimeout(w.t); res.off('close', left); if (yes) take(who); ok(yes); } };
    const left = () => { const i = line.indexOf(w); if (i >= 0) line.splice(i, 1); w.go(false); };
    w.t = setTimeout(left, waitMs); w.t.unref?.(); res.once('close', left); line.push(w);
  });
  /** Cuts a transfer that stands still or takes too long. Returns the function that ends the watch. */
  const watching = (res) => {
    // res.setTimeout does not fire while writes sit queued, so watch what really left for the network
    const sock = res.socket, began = Date.now(), sent = () => (sock ? sock.bytesWritten - sock.writableLength : 0);
    let last = sent(), moved = began;
    const t = setInterval(() => {
      const now = Date.now(), b = sent();
      if (b !== last) { last = b; moved = now; }
      if (now - moved >= stallMs || now - began >= totalMs) { res.destroy(); sock?.destroy(); }
    }, Math.max(250, Math.min(2000, stallMs / 4)));
    t.unref?.(); return () => clearInterval(t);
  };
  const plain = (req, res, status, text, extra) => {
    res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff', ...extra });
    res.end(req.method === 'HEAD' ? undefined : text + '\n');
  };
  return async (req, res) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') { plain(req, res, 405, 'Read only.', { Allow: 'GET, HEAD' }); return; }
      if (req.url === '/favicon.ico') { res.writeHead(204); res.end(); return; }
      // A missing CDN file can fall through to this exact release only. Never
      // give a different revision's bytes a permanent cache lifetime.
      const pinned = publicPath && req.url.startsWith(publicPath);
      const seg = route(pinned ? req.url.slice(clientPrefix.length) : req.url);
      if (!seg || (pinned && /\.html$/i.test(seg.at(-1)))) { plain(req, res, 404, 'Not found.'); return; }
      const ready = kept.get(seg.join('/'));
      if (ready) {
        const br = ready.br && acceptsBrotli(req.headers['accept-encoding']);
        const tag = br ? ready.tag.slice(0,-1) + '-br"' : ready.tag;
        const head = headOf(seg.at(-1), tag), body = br ? ready.br : ready.body;
        if (pinned) head['Cache-Control'] = 'public, max-age=31536000, immutable';
        head.Vary = 'Accept-Encoding';
        if (br) head['Content-Encoding'] = 'br';
        if (req.headers['if-none-match'] === tag) { res.writeHead(304, head); res.end(); return; }
        res.writeHead(200, { ...head, 'Content-Length': body.length }); res.end(req.method === 'HEAD' ? undefined : body);
        if (res.socket?.writableLength) res.once('close', watching(res));
        return;
      }
      // the real path must be the one that was asked for: a link inside the folder cannot lead anywhere else
      const want = path.join(root, ...seg), file = await realpath(want).catch(() => null);
      const st = file === want ? await stat(file) : null;
      if (!st || !st.isFile()) { plain(req, res, 404, 'Not found.'); return; }
      const rawTag = tagOf(st), model = models.get(seg.join('/'));
      // Dev requests gzip explicitly because its proxy may consume the
      // Accept-Encoding header. Only the startup allowlist has variants.
      const devGzip = !memory && req.url.endsWith('?model=gzip');
      const useModel = model?.tag === rawTag && (devGzip || (memory && acceptsBrotli(req.headers['accept-encoding'])));
      const variant = useModel ? model.body : null;
      const tag = variant ? rawTag.slice(0, -1) + (devGzip ? '-gz"' : '-br"') : rawTag, head = headOf(file, tag);
      if (pinned) head['Cache-Control'] = 'public, max-age=31536000, immutable';
      if (model && memory) head.Vary = 'Accept-Encoding';
      if (variant && devGzip) head['Content-Type'] = 'application/gzip';
      else if (variant) head['Content-Encoding'] = 'br';
      const length = variant ? variant.length : st.size;
      if (req.headers['if-none-match'] === tag) { res.writeHead(304, head); res.end(); return; }
      if (req.method === 'HEAD') { res.writeHead(200, { ...head, 'Content-Length': length }); res.end(); return; }
      const who = ipOf ? ipOf(req) : '';
      if (!await turn(who, res)) { if (!res.destroyed) plain(req, res, 503, 'Busy. Try again in a moment.', { 'Retry-After': '2' }); return; }
      if (res.destroyed) { give(who); return; }
      res.writeHead(200, { ...head, 'Content-Length': length });
      let done = false;
      const sock = res.socket, cut = () => { res.destroy(); sock?.destroy(); }, unwatch = watching(res);
      const s = variant ? Readable.from([variant]) : createReadStream(file, { end: Math.max(0, st.size - 1) });
      const gone = () => { finish(); s.destroy(); };
      const finish = () => { if (done) return; done = true; give(who); unwatch(); sock?.off('close', gone); };
      s.on('error', cut);
      res.on('close', gone);
      sock?.once('close', gone);
      s.pipe(res);
    } catch {
      if (!res.headersSent) plain(req, res, 500, 'Could not read that.'); else res.destroy();
    }
  };
}
