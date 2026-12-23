// Aglit World server — remote.mjs
// Live replies from Apple's model on another Mac that runs _mac/service.mjs: for a game server inside a virtual machine or on Linux.
// An engine is { status() -> { live, why }, warm(), say(job, { signal, onText, onWhy }) -> Promise<end>, close() }:
//   job = { system, turns: [[said, answered]], text, max }, onText(everything so far), end = 'ok' | 'refused' | 'busy' | 'error' | 'cancelled'; onWhy(reason) comes before an error.
// This is the only engine the released game carries: it starts no program and talks only to the one address it is given.
// The Mac engine (_mac/apple.mjs, which builds and runs a helper) stays out of the released package.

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
    async say(job, { signal, onText, onWhy = () => {} }) {
      try {
        const r = await fetch(at('/say'), { method: 'POST', headers: head, body: JSON.stringify(job), signal, redirect: 'error' });
        if (!r.ok) { onWhy('the reply service answered ' + r.status); return r.status === 503 ? 'busy' : 'error'; }
        let end = 'error', why = 'the reply service stopped in the middle';
        await lines(r.body, (m) => { if (typeof m.text === 'string') onText(m.text); else if (m.end) { end = String(m.end); why = String(m.why || ''); } });
        if (end === 'error' || end === 'busy') onWhy(why);
        return end;
      } catch { if (signal.aborted) return 'cancelled'; onWhy('the reply service does not answer'); return 'error'; }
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

/** No live replies: what a server without a reply service uses. */
export function silent(why = 'no reply service') {
  return { status: () => ({ live: false, why }), warm() {}, async say() { return 'error'; }, close() {} };
}
