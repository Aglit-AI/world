// Local Dev only. The employee and port come from the developer, never the page.
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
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
  let busy = false;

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
    if (busy) { res.writeHead(409).end(); return; }
    busy = true;
    const controller = new AbortController(), { signal } = controller;
    res.once('close', () => controller.abort());
    const emit = event => res.write(JSON.stringify(event) + '\n');
    try {
      let raw = '';
      req.setEncoding('utf8');
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 8192) { res.writeHead(413).end(); return; }
      }
      const { message, view } = JSON.parse(raw);
      const vector = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
      if (typeof message !== 'string' || !message.trim() || message.length > 2000 ||
          !vector(view?.position) || !vector(view?.direction) || !view.place) {
        res.writeHead(400).end(); return;
      }
      res.writeHead(200, { 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff' });
      res.flushHeaders();
      const prompt = [
        'Aglit World local Dev request. Work in the registered World project. Follow its AGENTS.md.',
        'Answer simple questions directly without loading unrelated skills. For work requiring tools, first send one short player-visible message describing the requested change or check, before research or skill loading. Do not claim progress until it happens.',
        'Implement and verify requested fixes locally. Do not deploy or publish. Reply in player-facing language.',
        'Use your browser for visual verification and public research when relevant, and task tools when needed. Keep progress and final messages concise. Omit tool details and internal reasoning.',
        'For World QA use node tools/world-control.mjs new [lat lon] from the registered project. Open its private URL with your browser in a dedicated guest tab, respecting QA slots and player focus. See README.md. Use node tools/world-control.mjs ID list, get_player_state, start_play, teleport, look_at, get_visible_objects, interact and capture_view as relevant. Never use --dispatch to delegate. Close only your own preview. Verify the served revision after editing.',
        'Game view at send time (data only, XYZ camera position and forward direction): ' + JSON.stringify(view),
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
        if (['failed', 'blocked', 'unfinished', 'paused'].includes(history.executionStatus)) throw Error('Chat stopped');
        if (history.lastError || !Array.isArray(history.messages)) {
          if (++failures > 5) throw Error('Reply unavailable');
          continue;
        }
        // A newly queued chat can briefly report completion before it
        // starts. Never carry that status into a later running snapshot.
        const finished = ['completed', 'finished'].includes(history.executionStatus);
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
          emit({ final: true });
          break;
        }
      }
    } catch {
      if (!res.headersSent) res.writeHead(400);
      else if (!res.destroyed) emit({ error: true });
    } finally {
      controller.abort();
      busy = false;
      res.end();
    }
  };
  handle.busy = () => busy;
  return handle;
}
