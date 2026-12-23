// Aglit World server — design/_mac/box.mjs
// The closed box around child.mjs, and the gate it talks to. macOS only.
//   box({ send, model, seconds, megabytes }) -> { ask(job) -> Promise<{ text } | { failed }> }
//     send(body, signal) -> Promise<Response>     the one outgoing request; the gate alone holds the key (service.mjs)
// Walls, each enough by itself against a different mistake:
//   1 the request offers the model no tools, so it can only write text      2 the gate builds the outgoing request itself: fixed address, fixed model, one use
//   3 the system's sandbox: nothing may be written, no program started, no address reached but the gate, no personal file read
//   4 empty folder, empty environment, own process group                     5 limits on time, memory and output, then SIGKILL for the whole group
import http from 'node:http';
import { spawn, execFile } from 'node:child_process';
import { mkdtemp, rm, realpath, readFile } from 'node:fs/promises';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const q = (s) => JSON.stringify(s);
/** The sandbox rules: everything is refused that is not named here. */
export function profile({ node, script, port }) {
  return `(version 1)(deny default)
(allow process-exec (literal ${q(node)}))
(allow file-read* (literal ${q(node)}) (literal ${q(script)}) (subpath "/usr/lib") (subpath "/System/Library") (subpath "/System/Volumes/Preboot/Cryptexes") (literal "/dev/null") (literal "/dev/random") (literal "/dev/urandom") (literal "/dev/autofs_nowait") (literal "/"))
(allow file-read-metadata)
(allow file-write-data (literal "/dev/null"))
(allow sysctl-read)
(allow signal (target self))
(allow network-outbound (remote ip "localhost:${port}"))
`;
}
export async function box({ send, model = 'gpt-6.3-astra', seconds = 100, megabytes = 260, output = 20000, script = join(dirname(fileURLToPath(import.meta.url)), 'child.mjs') }) {
  const node = await realpath(process.execPath); script = await realpath(script); await readFile(script);
  return { async ask(job) {
    const pass = randomBytes(24).toString('hex'), want = Buffer.from(pass), stop = new AbortController(), dir = await realpath(await mkdtemp(join(tmpdir(), 'aglit-design-'))); let used = false, kid = null, clock = null, scale = null;
    // The gate: one request, with this pass, and only its two texts are taken over.
    const gate = http.createServer({ maxHeaderSize: 4096, requestTimeout: 10000 }, async (req, res) => {
      const no = (c) => { res.writeHead(c); res.end(); }, got = Buffer.from(String(req.headers['x-pass'] || ''));
      if (used || req.method !== 'POST' || req.url !== '/ask' || got.length !== want.length || !timingSafeEqual(got, want)) { req.resume(); return no(403); } used = true;
      try {
        let raw = ''; req.setEncoding('utf8'); for await (const c of req) { raw += c; if (raw.length > 80000) return no(413); }
        const a = JSON.parse(raw); if (typeof a.system !== 'string' || typeof a.text !== 'string') return no(400);
        const r = await send({ model, instructions: a.system, input: a.text, tools: [], tool_choice: 'none', store: false, max_output_tokens: 9000, text: { format: { type: 'json_schema', name: 'outfit', schema: job.schema, strict: false } } }, stop.signal);
        if (!r.ok) { await r.body?.cancel().catch(() => {}); return no(502); }
        res.writeHead(200, { 'Content-Type': 'application/json' }); let n = 0; for await (const c of r.body) { n += c.length; if (n > 200000) { res.destroy(); return; } res.write(c); } res.end();
      } catch { if (!res.headersSent) no(502); else res.destroy(); }
    });
    try {
      await new Promise((ok, bad) => { gate.once('error', bad); gate.listen(0, '127.0.0.1', ok); }); const port = gate.address().port;
      return await new Promise((done) => {
        let out = '', over = false; const end = (r) => { if (!over) { over = true; done(r); } }, kill = (why) => { end({ failed: why }); try { process.kill(-kid.pid, 'SIGKILL'); } catch { /* gone already */ } };
        kid = spawn('/usr/bin/sandbox-exec', ['-p', profile({ node, script, port }), node, '--max-old-space-size=96', '--disallow-code-generation-from-strings', script], { cwd: dir, env: { LANG: 'C' }, detached: true, stdio: ['pipe', 'pipe', 'ignore'] });
        kid.on('error', () => end({ failed: 'start' })); kid.on('close', (code) => end(code === 0 && out ? { text: out } : { failed: 'exit ' + code }));
        kid.stdout.setEncoding('utf8'); kid.stdout.on('data', (d) => { out += d; if (out.length > output) kill('output'); }); kid.stdin.on('error', () => {});
        kid.stdin.end(JSON.stringify({ port, pass, ask: { system: job.system, text: job.text } }));
        clock = setTimeout(() => kill('time'), seconds * 1000);
        scale = setInterval(() => execFile('/bin/ps', ['-o', 'rss=', '-g', String(kid.pid)], { timeout: 2000 }, (err, s) => { if (!err && String(s).split('\n').reduce((a, x) => a + Number(x), 0) > megabytes * 1024) kill('memory'); }), 700);
      });
    } finally {
      clearTimeout(clock); clearInterval(scale); stop.abort(); if (kid && kid.pid) try { process.kill(-kid.pid, 'SIGKILL'); } catch { /* gone already */ }
      gate.closeAllConnections(); gate.close(); await rm(dir, { recursive: true, force: true });
    }
  } };
}
