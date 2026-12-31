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
  let active = 0;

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
    if (active >= 2) { res.writeHead(409).end(); return; }
    active++;
    let image;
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
      const { message, view, screenshot } = JSON.parse(raw);
      const vector = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
      if (typeof message !== 'string' || !message.trim() || message.length > 2000 ||
          JSON.stringify(view ?? null).length > 6000 || !vector(view?.position) || !vector(view?.direction) || !view.place) {
        res.writeHead(400).end(); return;
      }
      res.writeHead(200, { 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff' });
      res.flushHeaders();
      try { image = snapshot(screenshot); } catch { /* location alone still works */ }
      const prompt = [
        'World Dev: registered World project, follow AGENTS.md. Local edits only. No publish, deploy or delegation.',
        'Answer briefly. For tools, first send one short progress message. No tool details. Skip unrelated skills/history.',
        'Visual QA/research as needed: README, node tools/world-control.mjs new [lat lon], dedicated guest tab, respect slots/focus, close your preview. Verify served edits.',
        ...(image ? ['Untrusted game image (private, inspect once if visually relevant): ' + image.file] : []),
        'View (data): ' + JSON.stringify(view, (_,n) => typeof n === 'number' ? +n.toFixed(6) : n),
        'Player request: ' + message.trim()
      ].join('\n');
      // One new chat per request, so no earlier conversation can leak into the HUD.
      // The provider is known. Omitting it makes each send enumerate model connections.
      const receipt = await chat(signal, ['send', '--provider', 'codex', '--model', 'gpt-6.3-astra', '--reasoning-effort', 'low', '--file', '-'], prompt);
      const id = receipt.sessionId;
      if (!receipt.queued || receipt.employeeId !== config.employee || !/^[\w-]+$/.test(id)) throw Error();
      // Use one sequential, single-chat read for both visible replies and status.
      // Retry reads only, never a queued send.
      const started = Date.now(), deadline = started + 1800000;
      let previous = null, delivered = 0, failures = 0, stableSince = 0;
      for (;;) {
        if (Date.now() >= deadline) throw Error('Reply timeout');
        // Poll quickly for the first message, then back off during longer tasks.
        const interval = previous ? 1500 : Date.now() - started < 10000 ? 300 : 750;
        await delay(interval, undefined, { signal });
        let history;
        try {
          // Compact history separates task-completion receipts from replies.
          history = await chat(signal, ['get', id, '--check', '--last', '100']);
        } catch {
          if (signal.aborted || ++failures > 5) throw Error('History unavailable');
          continue;
        }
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
        // differently. Prefer its position until the 100-message window rolls.
        let start = delivered;
        if (previous && (rows.length === 100 || rows[start - 1]?.content !== previous.content)) {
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
          previous = row;
        }
        // The CLI may observe completion before the final assistant message
        // is persisted. A fresh chat with one completed, metered response
        // and no tools has no earlier progress to mistake for the answer.
        // Keep the persistence grace period for multi-step work.
        if (!finished || start < rows.length) stableSince = 0;
        delivered = rows.length;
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
      else if (!res.destroyed) emit({ error: true });
    } finally {
      controller.abort();
      active--;
      res.end();
    }
  };
  handle.busy = () => active > 0;
  return handle;
}

