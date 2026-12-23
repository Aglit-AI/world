// Aglit World server — static.mjs
// Serves the game and nothing else: index.html, src/ and assets/, known file types only. Anything that is not on that
// list (dotfiles, server/, tools/, notes, links that lead out of the folder) is answered with 404.
import { createReadStream, realpathSync } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import path from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.vrm': 'model/gltf-binary',
  '.bin': 'application/octet-stream', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.wav': 'audio/wav',
};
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
// or `totalMs` in all, and at most `maxSending` files go out at the same time (the rest hear 503 and try again).
export function staticHandler(root, { maxSending = 48, stallMs = 15000, totalMs = 120000 } = {}) {
  root = realpathSync(root);
  let sending = 0;
  const plain = (req, res, status, text, extra) => {
    res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff', ...extra });
    res.end(req.method === 'HEAD' ? undefined : text + '\n');
  };
  return async (req, res) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') { plain(req, res, 405, 'Read only.', { Allow: 'GET, HEAD' }); return; }
      if (req.url === '/favicon.ico') { res.writeHead(204); res.end(); return; }
      const seg = route(req.url);
      if (!seg) { plain(req, res, 404, 'Not found.'); return; }
      // the real path must be the one that was asked for: a link inside the folder cannot lead anywhere else
      const want = path.join(root, ...seg), file = await realpath(want).catch(() => null);
      const st = file === want ? await stat(file) : null;
      if (!st || !st.isFile()) { plain(req, res, 404, 'Not found.'); return; }
      const tag = '"' + st.size.toString(36) + '-' + Math.round(st.mtimeMs).toString(36) + '"';
      const head = { 'Content-Type': TYPES[path.extname(file).toLowerCase()], 'Cache-Control': 'no-cache', ETag: tag, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin' };
      if (req.headers['if-none-match'] === tag) { res.writeHead(304, head); res.end(); return; }
      if (req.method !== 'HEAD' && sending >= maxSending) { plain(req, res, 503, 'Busy. Try again in a moment.', { 'Retry-After': '2' }); return; }
      res.writeHead(200, { ...head, 'Content-Length': st.size });
      if (req.method === 'HEAD') { res.end(); return; }
      sending++;
      let done = false;
      // res.setTimeout does not fire while writes sit queued, so watch what really left for the network
      const sock = res.socket, began = Date.now();
      const sent = () => (sock ? sock.bytesWritten - sock.writableLength : 0);
      const cut = () => { res.destroy(); sock?.destroy(); };
      let last = sent(), moved = began;
      const watch = setInterval(() => {
        const now = Date.now(), b = sent();
        if (b !== last) { last = b; moved = now; }
        if (now - moved >= stallMs || now - began >= totalMs) cut();
      }, Math.max(250, Math.min(2000, stallMs / 4)));
      watch.unref?.();
      const s = createReadStream(file, { end: Math.max(0, st.size - 1) });
      const gone = () => { finish(); s.destroy(); };
      const finish = () => { if (done) return; done = true; sending--; clearInterval(watch); sock?.off('close', gone); };
      s.on('error', cut);
      res.on('close', gone);
      sock?.once('close', gone);
      s.pipe(res);
    } catch {
      if (!res.headersSent) plain(req, res, 500, 'Could not read that.'); else res.destroy();
    }
  };
}
