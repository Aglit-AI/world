// Aglit World server — design/_mac/service.mjs
// The designer behind Lucas, on a Mac, for a game server that must never hold a credential of the model:
//   AGLIT_DESIGN_TOKEN=… AGLIT_DESIGN_KEY_FILE=<file> node server/design/_mac/service.mjs [--host 127.0.0.1] [--port 8791]
// It answers two requests, both only with the token: GET /status, and POST /design { hero, wish, now }. The answer is { design: packed },
// { no: why } or { failed: true }. One request at a time; a second one hears 503. It logs counts and reasons, never a wish or an answer.
// NOTHING STARTS IT BY ITSELF. It is not part of a packed release (the folder's name begins with _).
import http from 'node:http';
import { createHash, timingSafeEqual } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { box } from './box.mjs';
import { cleanAsk, job, read } from '../form.mjs';

export const ADDRESS = 'https://api.openai.com/v1/responses';
/** send: see box.mjs. day: requests to the model in 24 hours, second tries included. */
export async function service({ token, send, day = 120, log = () => {}, ...limits }) {
  if (!token || token.length < 24) throw new Error('design: the token needs at least 24 characters.');
  const sum = (s) => createHash('sha256').update(s).digest(), want = sum('Bearer ' + token), cell = await box({ send, ...limits }); let busy = false; const spent = [];
  const left = () => { const now = Date.now(); while (spent.length && now - spent[0] > 86400000) spent.shift(); return day - spent.length; };
  async function design(ask) {
    let faults = [];
    for (let i = 0; i < 2; i++) {                                      // once more with the checker's words, then Lucas gives up
      if (left() < 1) return { failed: true }; spent.push(Date.now()); const r = await cell.ask(job({ ...ask, faults })); if (r.failed) { log('design: no answer (' + r.failed + ')'); return { failed: true }; }
      const a = read(r.text); if (!a.faults) { log('design: ' + (a.no ? 'declined, ' + a.no : 'made') + (i ? ' at the second try' : '')); return a; } faults = a.faults; log('design: ' + faults.length + ' faults');
    }
    return { failed: true };
  }
  return http.createServer({ maxHeaderSize: 4096, headersTimeout: 5000, requestTimeout: 10000 }, async (req, res) => {
    const end = (code, body) => { if (!res.headersSent) { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); } };
    if (!timingSafeEqual(sum(String(req.headers.authorization || '')), want)) { req.resume(); return end(401, {}); }
    if (req.method === 'GET' && req.url === '/status') return end(200, { live: left() > 1, busy });
    if (req.method !== 'POST' || req.url !== '/design') { req.resume(); return end(404, {}); } if (busy) { req.resume(); return end(503, {}); } busy = true;
    try { let raw = ''; req.setEncoding('utf8'); for await (const c of req) { raw += c; if (raw.length > 4096) return end(413, {}); } let b = null; try { b = JSON.parse(raw); } catch { /* answered below */ } const ask = cleanAsk(b); if (!ask) return end(400, {}); end(200, await design(ask)); }
    catch { end(500, { failed: true }); } finally { busy = false; }
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const arg = (n, d) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]; }, host = arg('--host', '127.0.0.1'), port = Number(arg('--port', 8791)), file = process.env.AGLIT_DESIGN_KEY_FILE || '';
  const s = file && await stat(file).catch(() => null); if (!s || (s.mode & 0o077)) { console.error('AGLIT_DESIGN_KEY_FILE must name a file that only this account can read.'); process.exit(1); }
  const key = (await readFile(file, 'utf8')).trim(), send = (body, signal) => fetch(ADDRESS, { method: 'POST', redirect: 'error', signal, headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  (await service({ token: process.env.AGLIT_DESIGN_TOKEN, send, log: (l) => console.log(l) })).listen(port, host, () => console.log('Designer on ' + host + ':' + port));
}
