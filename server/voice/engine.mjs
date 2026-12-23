// Aglit World server — engine.mjs
// Where live replies come from. An engine is { status() -> { live, why }, warm(), say(job, { signal, onText }) -> Promise<end>, close() }:
//   job = { system, turns: [[said, answered]], text, max }, onText(everything so far), end = 'ok' | 'refused' | 'busy' | 'error' | 'cancelled'.
//   apple()   Apple's on-device model on this Mac, through helper.swift (built once into a cache folder outside the game)
//   remote()  the same model on another Mac that runs service.mjs: for a game server inside a virtual machine or on Linux
// Another provider is one more function of this shape, passed to attach() as `engine`. None that costs money is included or called.
import { spawn, execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { access, mkdir, readFile, rename, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'helper.swift');
const CACHE = path.join(os.homedir(), 'Library', 'Caches', 'AglitWorld', 'voice');
const ENV = { PATH: '/usr/bin:/bin:/usr/sbin:/sbin', HOME: os.homedir(), TMPDIR: os.tmpdir() };     // nothing else of ours reaches the helper
const run = (cmd, args, ms) => new Promise((ok, no) => execFile(cmd, args, { env: ENV, timeout: ms, maxBuffer: 1 << 20 }, (err, out, bad) => (err ? no(Object.assign(err, { text: String(bad || err.message) })) : ok(String(out)))));

/** Path of the built helper; compiles it when this source has not been built here before. */
async function build(cache) {
  const src = await readFile(SOURCE), id = createHash('sha256').update(src).update(os.release().split('.')[0] + os.arch()).digest('hex').slice(0, 16);
  const bin = path.join(cache, 'reply-helper-' + id);
  if (await access(bin).then(() => true, () => false)) return bin;
  await run('/usr/bin/xcode-select', ['-p'], 5000).catch(() => { throw new Error('Apple\'s command line tools are not installed'); });   // asked first: swiftc alone would open an install window
  await mkdir(cache, { recursive: true, mode: 0o700 });
  const tmp = bin + '.' + process.pid + '.tmp';
  try { await run('/usr/bin/nice', ['-n', '10', '/usr/bin/swiftc', '-parse-as-library', '-suppress-warnings', '-O', SOURCE, '-o', tmp], 600000); await rename(tmp, bin); }
  catch (err) { await rm(tmp, { force: true }); throw new Error('the helper did not compile: ' + String(err.text || err.message).split('\n').find((l) => l.includes('error')) ); }
  return bin;
}

/** opts: helper = a program to run instead of the built one (path, or [path, ...args]) · cache = folder for the built helper · log(line) */
export function apple({ helper = null, cache = CACHE, log = () => {} } = {}) {
  let state = 'off', why = 'not started', child = null, starting = null, job = null, seq = 0, closed = false, diedAt = [], againAt = 0, warmAt = 0, ending = 0, stuck = null;
  const set = (s, w = '') => { if (s !== state || w !== why) log('voice: ' + s + (w ? ' (' + w + ')' : '')); state = s; why = w; };
  const send = (o) => { try { child.stdin.write(JSON.stringify(o) + '\n'); return true; } catch { return false; } };
  const finish = (end) => { const j = job; job = null; if (j) j.done(end); };

  async function start() {
    if (closed) return;
    if (!helper && (process.platform !== 'darwin' || Number(os.release().split('.')[0]) < 25)) { set('off', 'needs macOS 26 or later'); return; }
    diedAt = diedAt.filter((t) => Date.now() - t < 60000);
    if (diedAt.length >= 3) { set('off', 'the helper keeps stopping'); return; }
    set('starting');
    let cmd;
    try { cmd = helper ? [].concat(helper) : [await build(cache)]; } catch (err) { set('off', err.message); closed = true; return; }     // the next server start tries again
    if (closed) return;
    await new Promise((ready) => {
      const c = child = spawn(cmd[0], cmd.slice(1), { env: ENV, stdio: ['pipe', 'pipe', 'ignore'] });
      let buf = '';
      const gone = (reason) => { if (child !== c) return; child = null; clearTimeout(slow); clearTimeout(stuck); ending = 0; if (state !== 'off') { diedAt.push(Date.now()); set('off', reason); } finish('error'); ready(); };
      const slow = setTimeout(() => { set('off', 'the helper did not answer'); c.kill(); }, 60000);
      c.on('error', (err) => gone(err.code === 'ENOENT' ? 'the helper is missing' : 'the helper could not start')); c.on('exit', () => gone('the helper stopped')); c.stdin.on('error', () => {});
      c.stdout.setEncoding('utf8');
      c.stdout.on('data', (d) => {
        buf += d; if (buf.length > 65536) { c.kill(); return; }
        for (let i; (i = buf.indexOf('\n')) >= 0;) {
          const line = buf.slice(0, i); buf = buf.slice(i + 1);
          let m; try { m = JSON.parse(line); } catch { continue; }
          if ('live' in m) { clearTimeout(slow); if (m.live) set('ready'); else { againAt = Date.now() + 300000; set('off', 'Apple\'s model: ' + String(m.why).slice(0, 80)); } ready(); }
          else if (ending && m.id === ending) { if (m.end) { ending = 0; clearTimeout(stuck); } }
          else if (job && m.id === job.id) { if (typeof m.text === 'string') job.onText(m.text); else if (m.end) finish(m.end); }
        }
      });
    });
  }
  const wake = () => { if (state === 'off' && !closed && !starting && !child && Date.now() > againAt) starting = start().finally(() => { starting = null; }); return starting; };

  return {
    status() { wake(); return { live: state === 'ready', why: state === 'ready' ? '' : state === 'starting' ? 'starting' : why }; },
    /** Load the model ahead of a likely question: the first reply after a long rest is otherwise several times slower. */
    warm() { if (state === 'ready' && !job && Date.now() - warmAt > 30000) { warmAt = Date.now(); send({ warm: true }); } },
    /** One at a time: the caller queues. */
    async say({ system, turns, text, max }, { signal, onText }) {
      await wake();
      if (state !== 'ready' || job) return job ? 'busy' : 'error';
      if (signal.aborted) return 'cancelled';
      return new Promise((done) => {
        const id = ++seq;
        // a reply that does not stop when told would hold up everybody after it: then the helper is replaced
        const stop = () => { ending = id; const c = child; clearTimeout(stuck); stuck = setTimeout(() => { if (c && c === child) c.kill('SIGKILL'); }, 5000); send({ cancel: id }); finish('cancelled'); };
        job = { id, onText, done: (end) => { signal.removeEventListener('abort', stop); done(end); } };
        signal.addEventListener('abort', stop, { once: true });
        if (!send({ id, system, turns, text, max, temperature: 0.7 })) finish('error');
      });
    },
    close() { clearTimeout(stuck); closed = true; state = 'off'; why = 'closed'; if (child) child.kill(); },
  };
}

/** A Mac that runs service.mjs. The token is this server's alone: it is never sent to a page. */
export function remote({ url, token }) {
  const at = (p) => new URL(p, url), head = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
  let last = { live: false, why: 'starting' }, askedAt = 0, warmAt = 0;
  const ask = async () => {
    askedAt = Date.now();
    try { const r = await fetch(at('/status'), { headers: head, signal: AbortSignal.timeout(4000), redirect: 'error' }); const s = r.ok ? await r.json() : null; last = s ? { live: s.live === true, why: String(s.why || '').slice(0, 100) } : { live: false, why: 'the reply service refused this server' }; }
    catch { last = { live: false, why: 'the reply service does not answer' }; }
  };
  return {
    status() { if (Date.now() - askedAt > 15000) ask(); return last; },
    warm() { if (Date.now() - warmAt < 30000) return; warmAt = Date.now(); fetch(at('/warm'), { method: 'POST', headers: head, signal: AbortSignal.timeout(4000), redirect: 'error' }).then((r) => r.body?.cancel()).catch(() => {}); },
    async say(job, { signal, onText }) {
      try {
        const r = await fetch(at('/say'), { method: 'POST', headers: head, body: JSON.stringify(job), signal, redirect: 'error' });
        if (!r.ok) return r.status === 503 ? 'busy' : 'error';
        let end = 'error';
        await lines(r.body, (m) => { if (typeof m.text === 'string') onText(m.text); else if (m.end) end = String(m.end); });
        return end;
      } catch { return signal.aborted ? 'cancelled' : 'error'; }
    },
    close() {},
  };
}
async function lines(body, each) {
  const dec = new TextDecoder(); let buf = '';
  for await (const chunk of body) {
    buf += dec.decode(chunk, { stream: true }); if (buf.length > 65536) throw new Error('too long');
    for (let i; (i = buf.indexOf('\n')) >= 0;) { const l = buf.slice(0, i); buf = buf.slice(i + 1); if (l) each(JSON.parse(l)); }
  }
}
