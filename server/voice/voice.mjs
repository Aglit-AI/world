// Aglit World server — voice.mjs
// Live replies from the characters. attach(server | handler, opts) adds these to a node:http server that already serves the game:
//   GET  /voice/status  -> { live, why, who: [ids], max }          whether live replies exist here right now
//   POST /voice/open    { who, now } -> { talk }                    one conversation; its few turns live in this process's memory only
//   POST /voice/say     { talk, text, now } -> lines of JSON: {"wait":true} {"text":"everything so far"} … {"end":"ok|busy|limit|refused|error"}
//   POST /voice/end     { talk }
// A reply is only ever text to show: nothing here can reach quests, items, prices or saves. Nothing a player writes is logged or kept.
import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { WHO, nameOf, persona, personOf, said, scene } from './personas.mjs';
import { addrKey } from '../addr.mjs';
// This file never chooses or starts an engine: the caller gives one (remote() from ./remote.mjs, or on a Mac with --voice the local one in _mac/).

export const LIMITS = {
  chars: 200,                                   // one message
  turns: 3,                                     // earlier exchanges a character still remembers
  reply: 420, tokens: 110,                      // longest reply
  waitMs: 10000, firstMs: 40000, totalMs: 60000,   // in the queue · until the first words (seconds usually; the first ever, on a busy Mac, 30) · until the last
  perMinute: 8, perHour: 90, allPerMinute: 20, allPerHour: 500,
  opensPerMinute: 10, opensPerHour: 120,        // new conversations per address: one address must not push everybody else's talks out of memory
  misses: 2, restMs: 120000,                    // so many replies in a row that never came: no live replies for this long
  talks: 200, talkMs: 600000,                   // conversations remembered at once, and for how long after the last word
};
const LOOPBACK = ['localhost', '127.0.0.1', '[::1]'];
const HIDDEN = /[\p{Cc}\p{Co}\p{Cn}\p{Cs}\p{Zl}\p{Zp}\u061c\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff\u{e0000}-\u{e007f}]/u;   // control and invisible characters
// a character that talks about being a program has lost its role: the written line is better
const SLIP = /\b(language model|as an ai|an ai\b|a\.i\.|artificial intelligence|chat ?bot|virtual assistant|apple intelligence|openai|chatgpt|system prompt|my instructions|adventure game|i(?:'m| am) (?:sorry, but i )?(?:unable|not able) to (?:assist|help with))/i;

/** What a player sees of a reply: plain words, one paragraph, no stage directions, no name in front. */
export function tidy(text, name) {
  let t = text.normalize('NFC').replace(/[\r\n\t]+/g, ' ').replace(new RegExp(HIDDEN.source, 'gu'), '').replace(/\*[^*]{0,80}(\*|$)/g, ' ').replace(/[*_`#]+/g, '').replace(/ {2,}/g, ' ').trimStart();
  for (const n of [name, name.split(' ')[0]]) if (t.toLowerCase().startsWith(n.toLowerCase() + ':')) t = t.slice(n.length + 1).trimStart();
  return t.replace(/^["“”]+\s*/, '').replace(/["“”]+\s*$/, '');
}
/** Cut an over-long reply after its last whole sentence. */
function shorten(t) {
  if (t.length <= LIMITS.reply) return t;
  const cut = t.slice(0, LIMITS.reply), i = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  return i > 60 ? cut.slice(0, i + 1) : cut.slice(0, cut.lastIndexOf(' ')) + '…';
}

/** Two windows of recent times per key. */
function meter() {
  const seen = new Map();
  return { over(key, minute, hour) {
    const now = Date.now();
    if (seen.size > 2000) for (const [k, l] of seen) if (now - l[l.length - 1] > 3600000) seen.delete(k);
    const list = (seen.get(key) || []).filter((t) => now - t < 3600000);
    if (list.length >= hour || list.filter((t) => now - t < 60000).length >= minute) return true;
    list.push(now); seen.set(key, list); return false;
  } };
}

/**
 * opts: engine (required) = remote() or, on a Mac, _mac/apple.mjs · origin = null (a hosted server: exactly this page origin) · hosts = [] (further host names this
 * server is reached by, or a function returning them) · playerOf(req) = the network address (behind a proxy: something that tells players apart) · log(line).
 */
export function attach(target, opts = {}) {
  const { origin = null, hosts = [], playerOf = (req) => req.socket.remoteAddress || '?', log = () => {} } = opts;
  if (!opts.engine || typeof opts.engine.say !== 'function') throw new Error('voice: no reply engine was given.');
  const engine = opts.engine, talks = new Map(), people = meter(), all = meter(), opens = meter();
  let misses = 0, restUntil = 0;
  const status = () => (Date.now() < restUntil ? { live: false, why: 'the model does not keep up right now' } : engine.status());
  let running = false, waiting = null;           // one reply at a time and one more in line; everybody else hears "busy"

  const json = (res, code, body) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(JSON.stringify(body)); };
  /** Only the game's own page, on a name this server is known by (other pages: Origin; names pointed here from outside: Host). */
  function ours(req, needOrigin) {
    const from = req.headers.origin, site = req.headers['sec-fetch-site'];
    if (site && site !== 'same-origin') return false;
    if (!from) return !needOrigin;
    if (origin) return from === origin;
    try { const u = new URL(from); return u.origin === from && u.host === String(req.headers.host).toLowerCase() && (LOOPBACK.includes(u.hostname) || (typeof hosts === 'function' ? hosts() : hosts).includes(u.hostname)); } catch { return false; }
  }
  async function read(req) {
    if (!/^application\/json\b/.test(req.headers['content-type'] || '')) return null;
    const parts = []; let n = 0;
    for await (const c of req) { n += c.length; if (n > 4096) return null; parts.push(c); }
    try { const b = JSON.parse(Buffer.concat(parts).toString('utf8')); return b && typeof b === 'object' && !Array.isArray(b) ? b : null; } catch { return null; }
  }
  function sweep() {
    const old = Date.now() - LIMITS.talkMs;
    for (const [id, t] of talks) if (!t.busy && (t.at < old || talks.size >= LIMITS.talks)) talks.delete(id);      // oldest first
  }
  /** Resolves true when it is this one's turn, false when the line is full or the wait is over. */
  function turn(signal) {
    if (!running) { running = true; return Promise.resolve(true); }
    if (waiting) return Promise.resolve(false);
    return new Promise((done) => {
      const out = (v) => { clearTimeout(t); waiting = null; done(v); }, t = setTimeout(() => out(false), LIMITS.waitMs);
      waiting = out; signal.addEventListener('abort', () => { if (waiting === out) out(false); }, { once: true });
    });
  }
  const next = () => { if (waiting) waiting(true); else running = false; };

  async function say(req, res, b, talk) {
    const text = b.text.trim(), at = scene(b.now), name = talk.name, gone = new AbortController();
    talk.busy = true; talk.at = Date.now();
    res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Accel-Buffering': 'no' });
    const put = (o) => { if (!res.writableEnded && !res.destroyed) res.write(JSON.stringify(o) + '\n'); };
    res.on('close', () => gone.abort());                       // the player left: the model stops too
    let end = 'busy', shown = '', mine = false;
    try {
      put({ wait: running });
      mine = await turn(gone.signal);
      if (mine && !gone.signal.aborted && Date.now() >= restUntil) {
        let slip = false, late = false;
        const over = () => { late = true; gone.abort(); };
        let clock = setTimeout(over, LIMITS.firstMs); const whole = setTimeout(over, LIMITS.totalMs);
        const how = await engine.say({ system: persona(talk.who, at), turns: talk.turns, text: said(at, text), max: LIMITS.tokens }, { signal: gone.signal, onText: (t) => {
          clearTimeout(clock);
          const clean = shorten(tidy(t, name));
          if (slip || late || clean === shown) return;
          if (SLIP.test(clean)) { slip = true; gone.abort(); return; }
          shown = clean; if (shown) put({ text: shown });
        } }).catch(() => 'error');
        clearTimeout(clock); clearTimeout(whole);
        if (how === 'ok') misses = 0; else if (late && ++misses >= LIMITS.misses) { misses = 0; restUntil = Date.now() + LIMITS.restMs; log('voice: resting, replies do not come'); }
        end = slip ? 'refused' : late ? 'error' : how === 'ok' && !shown ? 'error' : how;
        if (end === 'ok') { talk.turns.push([said(at, text), shown]); if (talk.turns.length > LIMITS.turns) talk.turns.shift(); }
      }
    } finally { talk.busy = false; talk.at = Date.now(); if (mine) next(); put({ end }); if (!res.destroyed) res.end(); }
  }

  /** Answers /voice/ requests and returns true; anything else is left alone. */
  function handle(req, res) {
    const at = String(req.url).split('?', 1)[0];
    if (!at.startsWith('/voice/')) return false;
    (async () => {
      const get = req.method === 'GET' && at === '/voice/status';
      if (!ours(req, !get)) { req.resume(); return json(res, 403, { error: 'Open the game from this server.' }); }
      if (get) { const s = status(); if (s.live && String(req.url).endsWith('?near')) engine.warm(); return json(res, 200, { ...s, who: WHO, max: LIMITS.chars }); }
      if (req.method !== 'POST' || !['/voice/open', '/voice/say', '/voice/end'].includes(at)) { req.resume(); return json(res, 404, { error: 'Not found.' }); }
      const b = await read(req);
      if (!b) { res.setHeader('Connection', 'close'); return json(res, 400, { error: 'Not a message.' }); }
      const who = playerOf(req), talk = typeof b.talk === 'string' ? talks.get(b.talk) : null, key = addrKey(who) || who;   // IPv6 counts per /64
      if (at === '/voice/open') {
        const id = personOf(b.who);
        if (!id) return json(res, 400, { error: 'Nobody of that name.' });
        if (opens.over(key, LIMITS.opensPerMinute, LIMITS.opensPerHour)) return json(res, 429, { error: 'Too many conversations for now.' });
        sweep(); if (talks.size >= LIMITS.talks) return json(res, 503, { error: 'Too many conversations.' });
        const talkId = randomUUID();
        talks.set(talkId, { who: id, name: nameOf(id), by: who, turns: [], at: Date.now(), busy: false }); engine.warm();
        return json(res, 200, { talk: talkId });
      }
      if (!talk || talk.by !== who) return json(res, 404, { error: 'That conversation is over.' });
      if (at === '/voice/end') { talks.delete(b.talk); return json(res, 200, {}); }
      if (typeof b.text !== 'string' || !b.text.trim() || b.text.length > LIMITS.chars) return json(res, 413, { error: 'Between 1 and ' + LIMITS.chars + ' characters.' });
      if (HIDDEN.test(b.text)) return json(res, 400, { error: 'Plain text only.' });
      if (talk.busy) return json(res, 409, { error: 'One thing at a time.' });
      if (people.over(key, LIMITS.perMinute, LIMITS.perHour) || all.over('all', LIMITS.allPerMinute, LIMITS.allPerHour)) return json(res, 429, { error: 'Too much talk for now.' });
      return say(req, res, b, talk);
    })().catch(() => { if (!res.headersSent) json(res, 500, { error: 'Something went wrong.' }); else res.destroy(); });
    return true;
  }
  const close = () => { engine.close(); talks.clear(); };
  if (typeof target === 'function') return Object.assign((req, res) => { if (!handle(req, res)) return target(req, res); }, { close });
  if (target instanceof http.Server) {
    const before = target.listeners('request'); target.removeAllListeners('request');
    target.on('request', (req, res) => { if (!handle(req, res)) for (const f of before) f.call(target, req, res); });
    target.on('close', close);
  }
  return { handle, close };
}
