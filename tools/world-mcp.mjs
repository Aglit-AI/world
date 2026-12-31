import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { tools, validate } from './world-tools.mjs';

// Browser long polls and local MCP clients meet only at the same random tab ID.
// Never queue or replay an action when the corresponding tab is absent.
export function worldControl(origin) {
  const waiting = new Map(), calls = new Map();
  const host = new URL(origin).host;
  const files = new Map(['/dev/world-client.mjs','/dev/world-tools.mjs'].map(url =>
    [url, readFileSync(new URL('.' + url.slice(4),import.meta.url))]));
  const page = '<!doctype html><meta charset="utf-8"><meta name="referrer" content="no-referrer"><title>World development preview</title><body><script type="module" src="/dev/world-client.mjs"></script>';
  return async function handle(req,res) {
    const h = req.headers, url = req.url.split('?')[0];
    res.setHeader('Cache-Control','no-store');
    const stop = code => res.writeHead(code).end();
    const send = data => res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(data));
    if (req.socket.remoteAddress !== '127.0.0.1' || h.host !== host ||
        Object.keys(h).some(k => /^(forwarded|x-forwarded-|tailscale-)/.test(k))) return stop(403);
    if (req.method === 'GET' && (files.has(url) || url === '/dev/world-agent')) {
      const html = url === '/dev/world-agent';
      return res.writeHead(200,{'Content-Type':html?'text/html; charset=utf-8':'text/javascript'}).end(html?page:files.get(url));
    }
    const browser = url === '/dev/world-tab';
    if (!browser && url !== '/dev/world-mcp') return stop(404);
    if (req.method !== 'POST') return stop(405);
    if (browser ? h.origin !== origin || h['sec-fetch-site'] !== 'same-origin'
      : h.origin !== undefined || h['sec-fetch-site'] !== undefined) return stop(403);
    const key = /^Bearer ([a-f0-9]{32})$/.exec(h.authorization || '')?.[1];
    if (!key) return stop(401);
    if (h['content-type']?.split(';')[0] !== 'application/json') return stop(415);
    let body = '';
    try {
      req.setEncoding('utf8');
      for await (const chunk of req) {
        body += chunk;
        if (body.length > (browser ? 2000000 : 8192)) return stop(413);
      }
      body = JSON.parse(body);
    } catch { return stop(400); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return stop(400);
    if (browser) {
      if (body.ticket) {
        const call = calls.get(key);
        if (!call || call.ticket !== body.ticket) return stop(409);
        call.finish(body.result);
      }
      if (waiting.has(key) || calls.has(key) || waiting.size >= 32) return stop(409);
      const timer = setTimeout(() => stop(204), 15000);
      waiting.set(key, command => {
        clearTimeout(timer);
        waiting.delete(key);
        send(command);
      });
      const poll = waiting.get(key);
      res.on('close', () => {
        clearTimeout(timer);
        if (waiting.get(key) === poll) waiting.delete(key);
      });
      return;
    }
    const { id,method,params } = body;
    if (body.jsonrpc !== '2.0' || typeof method !== 'string') return stop(400);
    if (id === undefined && method.startsWith('notifications/')) return stop(202);
    if (typeof id !== 'number' && typeof id !== 'string') return stop(400);
    const ok = result => send({jsonrpc:'2.0',id,result});
    const error = (code,message) => send({jsonrpc:'2.0',id,error:{code,message}});
    if (method === 'initialize') return ok({
      protocolVersion:['2024-11-05','2025-03-26','2025-06-18','2025-11-25'].includes(params?.protocolVersion)
        ? params.protocolVersion : '2025-11-25',
      capabilities:{tools:{}}, serverInfo:{name:'world-local-dev',version:'1.0.0'}
    });
    if (method === 'ping') return ok({});
    if (method === 'tools/list') return ok({tools});
    if (method !== 'tools/call') return error(-32601,'Unknown method');
    const name = params?.name, args = params?.arguments ?? {};
    try { validate(name,args); } catch (e) { return error(-32602,e.message); }
    const poll = waiting.get(key);
    if (!poll) return error(-32001,'No ready preview for this ID. Check the tab and try again.');
    const ticket = randomUUID();
    const timer = setTimeout(() => {
      calls.delete(key);
      error(-32002,'Preview did not respond. Check state before repeating an action.');
    },15000);
    calls.set(key,{ticket, finish(result) {
      clearTimeout(timer);
      calls.delete(key);
      if (!Array.isArray(result?.content)) return error(-32003,'Invalid preview response');
      ok(result);
    }});
    poll({ticket,name,args,allowChat:name === 'send_message' && h['x-world-dispatch'] === '1'});
  };
}

