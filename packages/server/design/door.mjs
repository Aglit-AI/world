// World server — design/door.mjs
// Lucas' designer as the page sees it. OFF unless AGLIT_DESIGN=team and the address and token of a designer are given (fromEnv). This server
// never holds a credential of the model: it only knows the one address and token of design/_mac/service.mjs.
//   GET  /design/status            { live, why }
//   POST /design/ask { hero, wish, now }   -> { job }             409: this player's last wish is still being drawn; 429: enough for today
//   GET  /design/job?id=<job>      { state: 'waiting', place } | { state: 'drawing' } | { state: 'done', design } | { state: 'no', why }
//   POST /design/stop { job }      the player does not want it any more
// A finished design is checked here once more (src/characters/wardrobe/design.js) and once again by every page that shows it.
import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { cleanAsk, WHYS } from './form.mjs';
import { unpack } from '#game/characters/wardrobe/design.js';

export const LIMITS = Object.freeze({ line: 6, perDay: 8, allPerDay: 60, waitMs: 8 * 60000, drawMs: 230000, keepMs: 20 * 60000, jobs: 200 });
const LOOPBACK = ['localhost', '127.0.0.1', '::1', '[::1]'], DAY = 86400000;

/** The designer on its Mac. */
export function remote({ url, token }) {
  const at = (p) => new URL(p, url), head = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }; let last = false, askedAt = 0;
  const small = async (r) => { let s = ''; const dec = new TextDecoder(); for await (const c of r.body) { s += dec.decode(c, { stream: true }); if (s.length > 4096) throw new Error('too long'); } return JSON.parse(s); };
  const look = async () => { askedAt = Date.now(); try { const r = await fetch(at('/status'), { headers: head, signal: AbortSignal.timeout(4000), redirect: 'error' }); last = r.ok && (await small(r)).live === true; } catch { last = false; } };
  return { live() { if (Date.now() - askedAt > 15000) look(); return last; }, async draw(ask, signal) { const r = await fetch(at('/design'), { method: 'POST', headers: head, body: JSON.stringify(ask), signal, redirect: 'error' }); return r.ok ? small(r) : { failed: true }; } };
}
/** The one server setting. Anything but exactly this is off. */
export function fromEnv(env) { return env.AGLIT_DESIGN === 'team' && env.AGLIT_DESIGN_URL && env.AGLIT_DESIGN_TOKEN ? remote({ url: env.AGLIT_DESIGN_URL, token: env.AGLIT_DESIGN_TOKEN }) : null; }

/** engine: remote(), or null for off. playerOf(req): something that tells players apart. allowed(req): may this player use it (the team on Staging). */
export function attach(target, { engine = null, hosts = [], origin = null, playerOf = (req) => req.socket.remoteAddress || '?', allowed = () => true } = {}) {
  const jobs = new Map(), line = [], spent = new Map(); let running = null, all = [];
  const json = (res, code, body) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(JSON.stringify(body)); };
  function ours(req, need) {
    const from = req.headers.origin, site = req.headers['sec-fetch-site']; if (site && site !== 'same-origin') return false; if (!from) return !need; if (origin) return from === origin;
    try { const u = new URL(from); return u.origin === from && u.host === String(req.headers.host).toLowerCase() && (LOOPBACK.includes(u.hostname) || (typeof hosts === 'function' ? hosts() : hosts).includes(u.hostname)); } catch { return false; }
  }
  const today = (who) => { const now = Date.now(), l = (spent.get(who) || []).filter((t) => now - t < DAY); if (l.length) spent.set(who, l); else spent.delete(who); return l.length; };
  const open = (j) => j.state === 'waiting' || j.state === 'drawing';
  function sweep() { const now = Date.now(); for (const [id, j] of jobs) if (!open(j) && now - j.at > LIMITS.keepMs) jobs.delete(id); all = all.filter((t) => now - t < DAY); for (const w of [...spent.keys()]) today(w); }
  function finish(j, state, more = {}) { if (!open(j)) return; Object.assign(j, { state, at: Date.now(), ask: null }, more); const i = line.indexOf(j); if (i >= 0) line.splice(i, 1); }
  async function next() {
    if (running || !line.length) return; const j = running = line.shift(); if (Date.now() - j.at > LIMITS.waitMs) { finish(j, 'no', { why: 'busy' }); running = null; return next(); }
    j.state = 'drawing'; j.stop = new AbortController(); const t = setTimeout(() => j.stop.abort(), LIMITS.drawMs);
    try { const r = await engine.draw(j.ask, j.stop.signal), d = r && typeof r.design === 'string' && unpack(r.design); if (d) finish(j, 'done', { design: r.design }); else finish(j, 'no', { why: r && WHYS.includes(r.no) ? r.no : 'failed' }); }
    catch { finish(j, 'no', { why: 'failed' }); } finally { clearTimeout(t); running = null; next(); }
  }
  async function read(req) { if (!/^application\/json\b/.test(req.headers['content-type'] || '')) return null; const p = []; let n = 0; for await (const c of req) { n += c.length; if (n > 4096) return null; p.push(c); } try { const b = JSON.parse(Buffer.concat(p).toString('utf8')); return b && typeof b === 'object' && !Array.isArray(b) ? b : null; } catch { return null; } }
  function handle(req, res) {
    const url = String(req.url), at = url.split('?', 1)[0]; if (!at.startsWith('/design/')) return false;
    (async () => {
      const get = req.method === 'GET'; if (!ours(req, !get)) { req.resume(); return json(res, 403, { error: 'Open the game from this server.' }); }
      const may = !!engine && allowed(req) === true, live = may && engine.live(), who = playerOf(req);
      if (get && at === '/design/status') return json(res, 200, { live, left: may ? Math.max(0, LIMITS.perDay - today(who)) : 0 });
      if (!may) { req.resume(); return json(res, 404, { error: 'Not found.' }); }
      if (get && at === '/design/job') { const j = jobs.get(new URLSearchParams(url.split('?')[1] || '').get('id')); if (!j || j.who !== who) return json(res, 404, { error: 'No such drawing.' }); return json(res, 200, { state: j.state, ...(j.state === 'waiting' ? { place: line.indexOf(j) + 1 } : {}), ...(j.design ? { design: j.design } : {}), ...(j.why ? { why: j.why } : {}) }); }
      if (get || !['/design/ask', '/design/stop'].includes(at)) { req.resume(); return json(res, 404, { error: 'Not found.' }); }
      const b = await read(req); if (!b) { res.setHeader('Connection', 'close'); return json(res, 400, { error: 'Not a message.' }); }
      if (at === '/design/stop') { const j = typeof b.job === 'string' ? jobs.get(b.job) : null; if (j && j.who === who) { finish(j, 'no', { why: 'stopped' }); if (j.stop) j.stop.abort(); } return json(res, 200, {}); }
      const ask = cleanAsk(b); if (!ask) return json(res, 400, { error: 'Between 1 and 140 plain characters.' }); if (!live) return json(res, 503, { why: 'off' }); sweep();
      for (const j of jobs.values()) if (j.who === who && open(j)) return json(res, 409, { why: 'one' });
      if (today(who) >= LIMITS.perDay || all.length >= LIMITS.allPerDay) return json(res, 429, { why: 'day' }); if (line.length >= LIMITS.line || jobs.size >= LIMITS.jobs) return json(res, 503, { why: 'busy' });
      const id = randomUUID(), now = Date.now(); jobs.set(id, { id, who, ask, state: 'waiting', at: now }); spent.set(who, [...(spent.get(who) || []), now]); all.push(now); line.push(jobs.get(id)); next(); return json(res, 200, { job: id });
    })().catch(() => { if (!res.headersSent) json(res, 500, { error: 'Something went wrong.' }); else res.destroy(); });
    return true;
  }
  const close = () => { if (running && running.stop) running.stop.abort(); jobs.clear(); line.length = 0; };
  if (target instanceof http.Server) { const before = target.listeners('request'); target.removeAllListeners('request'); target.on('request', (req, res) => { if (!handle(req, res)) for (const f of before) f.call(target, req, res); }); target.on('close', close); }
  else if (typeof target === 'function') return Object.assign((req, res) => { if (!handle(req, res)) return target(req, res); }, { close });
  return { handle, close, busy: () => !!running || line.length > 0 };
}
