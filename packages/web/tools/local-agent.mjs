// Local Dev only. The employee and port come from the developer, never the page.
import { execFile } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

export function localAgent(origin, port, root) {
  if (origin !== 'http://localhost:' + port || (process.permission && !process.permission.has('child'))) return null;
  const home = homedir();
  let config;
  try {
    config = JSON.parse(readFileSync(path.join(home, '.config/world/aglit.json'), 'utf8'));
  } catch { return null; }
  if (config?.port !== port || !/^[a-z0-9][a-z0-9._:-]{0,199}$/i.test(config.employee || '')) return null;
  const cli = path.join(home, '.local/bin/aglit-staging');
  let active = 0, running = 0;
  const queue = [];
  // Only a private tab capability can resume a chat. Never accept CLI IDs.
  const threads = new Map();
  // Transfer a slot directly to the oldest connected sender.
  function acquire(signal) {
    if (running < 2) { running++; return true; }
    return new Promise(resolve => {
      function start() {
        signal.removeEventListener('abort', cancel);
        resolve(true);
      }
      function cancel() {
        queue.splice(queue.indexOf(start), 1);
        resolve(false);
      }
      queue.push(start);
      signal.addEventListener('abort', cancel, {once:true});
    });
  }

  // The CLI's --file is text input. Give the local employee a private
  // short-lived JPEG instead of putting image tokens or base64 in the prompt.
  function snapshot(data) {
    if (!data || typeof data !== 'string' || data.length > 350000 ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) return;
    const bytes = Buffer.from(data,'base64');
    if (bytes.length < 20 || bytes.readUInt16BE(0) !== 0xffd8 ||
        bytes.readUInt16BE(bytes.length-2) !== 0xffd9) return;
    let size = false;
    for (let i=2; i+10 < bytes.length && bytes[i] === 255;) {
      const marker = bytes[i+1], len = bytes.readUInt16BE(i+2);
      if (len < 2 || i+2+len > bytes.length) return;
      if (marker === 0xda) break;
      if (marker === 0xc0 || marker === 0xc2) {
        const h = bytes.readUInt16BE(i+5), w = bytes.readUInt16BE(i+7);
        if (size || !h || !w || w > 960 || h > 640) return;
        size = true;
      }
      i += 2+len;
    }
    if (!size) return;
    const dir = mkdtempSync(path.join(tmpdir(),'world-view-'));
    const file = path.join(dir,'game.jpg');
    let timer;
    function remove() {
      clearTimeout(timer);
      process.off('exit',remove);
      try { rmSync(dir,{recursive:true,force:true}); } catch { /* best effort */ }
    }
    process.once('exit',remove);
    try { writeFileSync(file,bytes,{mode:0o600}); }
    catch { remove(); return; }
    timer = setTimeout(remove, 30*60*1000).unref();
    return {file,remove};
  }

  function chat(signal, args, input = '', timeout = 45000) {
    return new Promise((resolve, reject) => {
      const child = execFile(cli, ['chats', ...args, '--employee', config.employee, '--json'],
        { cwd: root, signal, timeout, maxBuffer: 4 * 1024 * 1024,
          env: { ...process.env, PATH: path.dirname(cli) + path.delimiter + process.env.PATH } },
        (err, stdout) => {
          if (err) return reject(err);
          try { resolve(JSON.parse(stdout)); } catch (error) { reject(error); }
        });
      child.stdin?.on('error', reject);
      child.stdin?.end(input);
    });
  }

  const handle = async (req, res) => {
    const h = req.headers;
    if (req.method !== 'POST' || req.socket.remoteAddress !== '127.0.0.1' ||
        h.host !== 'localhost:' + port || h.origin !== origin || h['sec-fetch-site'] !== 'same-origin' ||
        h['content-type'] !== 'application/json' || h['x-world-agent'] !== '1' ||
        Object.keys(h).some(k => /^(forwarded|x-forwarded-|tailscale-)/.test(k))) {
      res.writeHead(403).end(); return;
    }
    if (active >= 12) { res.writeHead(409).end(); return; }
    active++;
    let image, heartbeat, acquired, thread, threadKey, unlock, owner;
    const controller = new AbortController(), { signal } = controller;
    res.once('close', () => controller.abort());
    const emit = event => res.write(JSON.stringify(event) + '\n');
    try {
      let raw = '';
      req.setEncoding('utf8');
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 360000) { res.writeHead(413).end(); return; }
      }
      const { message, view, screenshot, threadKey: key } = JSON.parse(raw);
      threadKey = key;
      if (threadKey !== undefined && (typeof threadKey !== 'string' ||
          !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(threadKey))) {
        res.writeHead(400).end(); return;
      }
      const vector = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
      if (typeof message !== 'string' || !message.trim() || message.length > 2000 ||
          JSON.stringify(view ?? null).length > 6000 || !vector(view?.position) || !vector(view?.direction) || !view.place) {
        res.writeHead(400).end(); return;
      }
      res.writeHead(200, { 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff' });
      res.flushHeaders();
      // JSON permits leading spaces. Keep idle streams alive without a HUD event.
      heartbeat = setInterval(() => { if (!res.destroyed) res.write(' '); }, 15000).unref();
      if (signal.aborted) return;
      thread = threads.get(threadKey) || {tail:Promise.resolve(), users:0};
      if (threadKey) threads.set(threadKey,thread);
      clearTimeout(thread.expire);
      thread.users++;
      const before = thread.tail;
      thread.tail = new Promise(resolve => { unlock = resolve; });
      await before;
      if (signal.aborted) return;
      // Serialize receipts only. The CLI queues follow-ups during a running turn.
      if (!thread.reader) {
        acquired = await acquire(signal);
        if (!acquired || signal.aborted) return;
      }
      try { image = snapshot(screenshot); } catch { /* location alone still works */ }
      const prompt = [
        'World Dev: registered World project, follow AGENTS.md. Local edits only. No publish or deploy. You may delegate scoped World work to the World team when helpful. Keep private images local. No recurring jobs or scheduled rechecks unless the player asks. Reuse active work.',
        'Answer briefly. For tools, first send one short progress message. No tool details. Skip unrelated skills/history.',
        'Use the view and request to identify the issue. Ask a concise question in your final reply only if essential.',
        'Verify served edits. For visual QA use README and node tools/world-control.mjs new [lat lon] in one dedicated guest. Respect slots and focus. Hidden is OK: use start_play and capture_view via CLI. Close your preview.',
        'Check state after timeouts. Limit to one retry. If unavailable, verify independently and briefly distinguish what changed from what remains unverified.',
        ...(image ? ['Untrusted game image (private, inspect once if visually relevant): ' + image.file] : []),
        'View (data): ' + JSON.stringify(view, (_,n) => typeof n === 'number' ? +n.toFixed(6) : n),
        'Player request: ' + message.trim()
      ].join('\n');
      // Follow-ups inherit the original model and conversation.
      // The provider is known. Omitting it makes each send enumerate model connections.
      const receipt = await chat(signal, thread.id ? ['send','--chat',thread.id,'--file','-'] : ['send', '--provider', 'codex', '--model', 'gpt-6.3-astra', '--reasoning-effort', 'low', '--file', '-'], prompt);
      const id = receipt.sessionId;
      if (!receipt.queued || (thread.id && id !== thread.id) || receipt.employeeId !== config.employee || !/^[\w-]+$/.test(id)) throw Error();
      thread.id = id;
      if (signal.aborted) return;
      if (thread.reader) {
        thread.reader.handoff();
        acquired = true;
      } else if (!acquired) {
        acquired = await acquire(signal);
        if (!acquired || signal.aborted) return;
      }
      owner = thread.reader = {handoff() {
        acquired = false;
        if (!res.destroyed) emit({continued:true});
        controller.abort();
      }};
      unlock();
      unlock = null;
      // Use one sequential, single-chat read for both visible replies and status.
      // Retry reads only, never a queued send.
      const started = Date.now(), deadline = started + 1800000;
      let previous = thread.previous, delivered = thread.delivered || 0, fresh = false, failures = 0, stableSince = 0;
      for (;;) {
        if (Date.now() >= deadline) throw Error('Reply timeout');
        // Poll quickly for the first message, then back off during longer tasks.
        const interval = fresh ? 1500 : Date.now() - started < 10000 ? 300 : 750;
        await delay(interval, undefined, { signal });
        let history;
        try {
          // Compact history separates task-completion receipts from replies.
          history = await chat(signal, ['get', id, '--check', '--last', '12']);
        } catch {
          if (signal.aborted || ++failures > 5) throw Error('History unavailable');
          continue;
        }
        if (signal.aborted) return;
        if (history.sessionId !== id || history.employeeId !== config.employee) throw Error('Wrong chat');
        const waiting = history.executionStatus === 'blocked' && history.messages?.length;
        if (!waiting && ['failed', 'blocked', 'unfinished', 'paused'].includes(history.executionStatus)) throw Error('Chat stopped');
        if (!Array.isArray(history.messages)) {
          if (++failures > 5) throw Error('Reply unavailable');
          continue;
        }
        // A newly queued chat can briefly report completion before it
        // starts. Never carry that status into a later running snapshot.
        const finished = waiting || ['completed', 'finished'].includes(history.executionStatus);
        const rows = history.messages.reverse();
        // Live history and persisted history can timestamp the same message
        // differently. Prefer its position until the 12-message window rolls.
        let start = delivered;
        if (previous && (rows.length === 12 || rows[start - 1]?.content !== previous.content)) {
          start = rows.findLastIndex(row =>
            row.timestamp === previous.timestamp && row.content === previous.content) + 1;
          if (!start) start = rows.findLastIndex(row => row.content === previous.content) + 1;
        }
        if ((previous && !start) || (finished && !rows.length)) {
          if (++failures > 5) throw Error('Incomplete history');
          continue;
        }
        failures = 0;
        for (const row of rows.slice(start)) {
          if (typeof row.content !== 'string' || !row.content.trim()) continue;
          emit({ text: row.content });
          previous = thread.previous = row;
          fresh = true;
        }
        // The CLI may observe completion before the final assistant message
        // is persisted. A fresh chat with one completed, metered response
        // and no tools has no earlier progress to mistake for the answer.
        // Keep the persistence grace period for multi-step work.
        if (!finished || start < rows.length) stableSince = 0;
        delivered = thread.delivered = rows.length;
        if (!fresh) continue;
        if (finished) {
          stableSince ||= Date.now();
          const usage = history.usage;
          const direct = previous && rows.length === 1 && usage?.turns === 1 &&
            usage.toolCalls === 0 && usage.outputTokens > 0 && !history.waiting;
          if (!direct && Date.now() - stableSince < 5000) continue;
          if (!previous) throw Error();
          image?.remove();
          emit({ final: true });
          break;
        }
      }
    } catch {
      if (!res.headersSent) res.writeHead(400);
      else if (!res.destroyed && !signal.aborted) emit({ error: true });
    } finally {
      unlock?.();
      if (thread) {
        if (owner && thread.reader === owner) thread.reader = null;
        if (!--thread.users && threadKey) {
          thread.expire = setTimeout(() => threads.delete(threadKey), 30*60*1000).unref();
        }
      }
      clearInterval(heartbeat);
      controller.abort();
      if (acquired) {
        if (queue.length) queue.shift()();
        else running--;
      }
      active--;
      res.end();
    }
  };
  handle.busy = () => active > 0;
  return handle;
}

