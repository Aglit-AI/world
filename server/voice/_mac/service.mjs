// Aglit World server — service.mjs
// The reply service for a game server that cannot run Apple's model itself (Linux, or any virtual machine). It runs on the Mac:
//   AGLIT_VOICE_TOKEN=… node server/voice/_mac/service.mjs [--host 127.0.0.1] [--port 8790]
// It takes one job at a time from whoever holds the token, streams plain text back, keeps nothing and logs only its own state.
// It knows no characters: the game server sends the persona. Give it the one address the virtual machine reaches, never a public one.
import http from 'node:http';
import { createHash, timingSafeEqual } from 'node:crypto';
import { apple } from './apple.mjs';

const arg = (n, d) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]; };
const token = process.env.AGLIT_VOICE_TOKEN || '', host = arg('--host', '127.0.0.1'), port = Number(arg('--port', 8790));
if (token.length < 24) { console.error('Set AGLIT_VOICE_TOKEN to a random text of at least 24 characters, the same on the game server.'); process.exit(1); }
const sum = (s) => createHash('sha256').update(s).digest(), want = sum('Bearer ' + token);
const engine = apple({ log: (l) => console.log(l) });
let busy = false;
const str = (v, n) => typeof v === 'string' && v.length <= n;
const good = (j) => j && str(j.system, 6000) && str(j.text, 600) && Array.isArray(j.turns) && j.turns.length <= 4 && j.turns.every((t) => Array.isArray(t) && t.length === 2 && t.every((s) => str(s, 700)));

// The sandboxed game can reach this host service but has no internet access.
// Only the two fixed World operations can leave this process. They never enter
// the model queue, carry local headers upstream, or write grants to disk.
let identities = 0;
const sealed = v => typeof v === 'string' && /^[A-Za-z0-9_-]{60,1400}$/.test(v);
async function identify(req, res, end, exchange) {
  if (host !== '127.0.0.1' || req.socket.remoteAddress !== host || req.method !== 'POST' ||
      req.headers.origin || req.headers.cookie || req.headers['content-type'] !== 'application/json' ||
      !(Number(req.headers['content-length']) <= 2048)) return end(400, {});
  if (identities >= 12) return end(503, {});
  identities++;
  try {
    let raw = '';
    for await (const part of req) {
      raw += part;
      if (raw.length > 2048) return end(413, {});
    }
    let input;
    try { input = JSON.parse(raw); } catch { return end(400, {}); }
    if (input?.target !== 'world' || Object.keys(input).length !== (exchange ? 4 : 2)) return end(400, {});
    if (exchange ? (!sealed(input.code) || input.check !== true || typeof input.verifier !== 'string' ||
      !/^[A-Za-z0-9_-]{43}$/.test(input.verifier)) : !sealed(input.check)) return end(400, {});
    const body = exchange ? { target: 'world', code: input.code, verifier: input.verifier, check: true }
      : { target: 'world', check: input.check };
    const result = await fetch(exchange ? 'https://console.aglit.ai/auth/game/exchange' : 'https://console.aglit.ai/auth/game/check', {
      method: 'POST', redirect: 'error', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body), signal: AbortSignal.timeout(7000),
    });
    if (!exchange && result.status === 204) { res.writeHead(204, { 'Cache-Control': 'no-store' }); return res.end(); }
    if (!exchange || result.status !== 200 || !result.headers.get('content-type')?.startsWith('application/json')) {
      await result.body?.cancel();
      return end([400, 403, 429].includes(result.status) ? result.status : 503, {});
    }
    const chunks = [];
    let bytes = 0;
    for await (const part of result.body) {
      bytes += part.length;
      if (bytes > 8192) return end(503, {});
      chunks.push(part);
    }
    const answer = JSON.parse(Buffer.concat(chunks).toString());
    if (Object.keys(answer).length !== 3 || !sealed(answer.check) || typeof answer.playerId !== 'string' ||
        !/^p_[a-f0-9]{64}$/.test(answer.playerId) || typeof answer.displayName !== 'string' ||
        !/^Player [A-F0-9]{6}$/.test(answer.displayName)) return end(503, {});
    return end(200, answer);
  } catch {
    return end(503, {});
  } finally { identities--; }
}

const server = http.createServer({ maxHeaderSize: 4096, headersTimeout: 5000, requestTimeout: 10000 }, async (req, res) => {
  const end = (code, body) => { if (res.headersSent) return; res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };
  if (!timingSafeEqual(sum(String(req.headers.authorization || '')), want)) { end(401, {}); return; }
  if (req.url === '/auth/game/exchange' || req.url === '/auth/game/check') return identify(req, res, end, req.url === '/auth/game/exchange');
  if (req.method === 'GET' && req.url === '/status') { end(200, engine.status()); return; }
  if (req.method !== 'POST' || (req.url !== '/say' && req.url !== '/warm')) { end(404, {}); return; }
  if (req.url === '/warm') { req.resume(); engine.warm(); end(200, {}); return; }
  if (busy) { end(503, {}); return; }
  busy = true;
  const stop = new AbortController(), late = setTimeout(() => stop.abort(), 85000);
  res.on('close', () => stop.abort());
  try {
    let raw = ''; req.setEncoding('utf8');
    for await (const c of req) { raw += c; if (raw.length > 16000) { end(413, {}); return; } }
    let job = null; try { job = JSON.parse(raw); } catch { /* answered below */ }
    if (!good(job)) { end(400, {}); return; }
    res.writeHead(200, { 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store' });
    let why = '';
    const how = await engine.say({ system: job.system, turns: job.turns, text: job.text, max: Math.min(Number(job.max) || 110, 200), temperature: job.temperature >= 0 && job.temperature <= 1 ? job.temperature : 0.7 }, { signal: stop.signal, onWhy: (w) => { why = w; }, onText: (text) => res.write(JSON.stringify({ text }) + '\n') });
    res.end(JSON.stringify(why ? { end: how, why } : { end: how }) + '\n');
  } catch { res.destroy(); } finally { clearTimeout(late); busy = false; }
});
setInterval(() => engine.warm(), 45000).unref();            // the helper lets the model go after 90 quiet seconds: it never gets that quiet here
server.listen(port, host, () => { console.log('Reply service on ' + host + ':' + server.address().port); engine.status(); });
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { engine.close(); process.exit(0); });
