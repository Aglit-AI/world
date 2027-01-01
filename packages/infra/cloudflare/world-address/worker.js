import { bucket, moduleBytes } from '../../../web/tools/previous-modules.mjs';
import { relayCities, reportCity } from './virtual.js';
import { forecast } from '../../../server/weather.mjs';
import { appLinks } from '../../../web/tools/app-links.mjs';
// world.aglit.ai is the game's public address. This Worker passes gameplay requests through to the hosted game and
// hands the answer back, so visitors only ever see world.aglit.ai. Only public weather responses use the shared cache.
// GAME_ORIGIN is a secret of this Worker: the one exact https origin of the game. It is not written in the repository
// and must never reach a visitor: not in a redirect, a header or an error text.
const exact = (value) => {
  const text = String(value || '').trim();
  try {
    const url = new URL(text);
    return url.protocol === 'https:' && !url.username && !url.password && url.origin === text ? url.origin : '';
  } catch { return ''; }
};
const plain = { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const away = () => new Response('The game is not available right now.\n', { status: 503, headers: plain });

// Only the public game's guest save and login belong here. Preserve duplicate
// login cookies so the server can reject ambiguous sessions.
const worldCookie = pair => /^__Host-aglitica(?:-login)?=/.test(pair);
const forwarded = [
  'Accept', 'Accept-Encoding', 'Accept-Language', 'Content-Type', 'Content-Encoding',
  'Cache-Control', 'If-None-Match', 'If-Modified-Since', 'Range', 'If-Range',
  'Origin', 'Referer', 'Sec-Fetch-Site', 'Sec-Fetch-Dest', 'Sec-Fetch-Mode', 'X-Journey-Owner',
  'Upgrade', 'Sec-WebSocket-Key', 'Sec-WebSocket-Version', 'Sec-WebSocket-Extensions', 'Sec-WebSocket-Protocol',
];

// Best-effort, per-isolate protection for distinct floor-plan reads. Normal
// repeat opens are free. No persistence, third-party calls or checks on the
// static CDN path. A shared campus connection may serve many players.
const planReads = new Map();
function allowPlan(request, path) {
  const visitor = request.headers.get('CF-Connecting-IP');
  if (!visitor) return true;
  const now = Date.now();
  let row = planReads.get(visitor);
  if (!row || now >= row.until) {
    if (!row && planReads.size >= 2048) planReads.delete(planReads.keys().next().value);
    row = { until: now + 60000, seen: new Set() };
    planReads.set(visitor, row);
  }
  if (row.seen.has(path)) return true;
  if (row.seen.size >= 48) return false;
  row.seen.add(path);
  return true;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url), here = url.origin;
    // Static assets normally answer first. Keep verification independent of the
    // game server if the edge skips a dot directory or an extensionless file.
    const association = appLinks.get(url.pathname.slice(1));
    if (association !== undefined) {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
      }
      return new Response(request.method === 'HEAD' ? null : association, {
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' }
      });
    }
    // Only absent immutable modules reach the Worker. Use the asset binding
    // directly, without cookies, range headers or a recursive Worker request.
    const prior = /^(\/r\/[0-9a-f]{24})\/(src\/[a-zA-Z0-9_./-]+\.js)$/.exec(url.pathname);
    if (prior && env.ASSETS && (request.method === 'GET' || request.method === 'HEAD')) {
      const [, prefix, name] = prior;
      const pack = await env.ASSETS.fetch(here + prefix + '/' + bucket(name));
      if (pack.status === 200) {
        const body = moduleBytes(new Uint8Array(await pack.arrayBuffer()), name);
        if (body) {
          const headers = new Headers();
          for (const key of ['Content-Security-Policy', 'Cross-Origin-Resource-Policy', 'Referrer-Policy', 'X-World-Client'])
            if (pack.headers.has(key)) headers.set(key, pack.headers.get(key));
          headers.set('Content-Type', 'text/javascript; charset=utf-8');
          headers.set('X-Content-Type-Options', 'nosniff');
          headers.set('Cache-Control', 'public, max-age=31536000, immutable');
          return new Response(request.method === 'HEAD' ? null : body, { headers });
        }
      }
    }
    if(url.pathname==='/reports/cities')return reportCity(request,env);
    const game = exact(env.GAME_ORIGIN);
    if (!game) return away();
    if (url.pathname.startsWith('/floor-plans/')) {
      if (request.headers.get('Sec-Fetch-Site') === 'cross-site') return new Response(null,{status:403,headers:plain});
      if (url.pathname.length > 256) return new Response(null,{status:414,headers:plain});
      if (!allowPlan(request,url.pathname)) return new Response(null,{status:429,headers:{...plain,'Retry-After':'60'}});
    }
    // Consume locally before cache lookup. This header is excluded from
    // the game origin allowlist, the shared cache key and the forecast URL.
    if(request.headers.has('X-World-Cities')&&['/weather','/aircraft','/buses','/channels/earth','/channels/dream'].includes(url.pathname)){
      ctx.waitUntil(relayCities(request,env).catch(()=>{}));
    }
    // Public forecasts only. Auth, saves, WebSockets and private data
    // never enter the shared cache. The game host stays offline.
    if (url.pathname === '/weather') {
      if (request.method !== 'GET' || request.headers.get('Sec-Fetch-Site') === 'cross-site') return new Response(null,{status:403});
      const key = new Request(url.href);
      const hit = await caches.default.match(key).catch(()=>null);
      if (hit) return hit;
      const [status,data={}] = await forecast(url.pathname+url.search);
      const response = Response.json(data,{status,headers:{'Cache-Control':status===200?'public, max-age='+data.ttl:'no-store',
        'X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}});
      if(status===200 && data.ttl>0)ctx.waitUntil(caches.default.put(key,response.clone()).catch(()=>{}));
      return response;
    }
    // Start empty so bearer tokens and private Console headers stay at the edge.
    const headers = new Headers();
    for (const name of forwarded) {
      const value = request.headers.get(name);
      if (value !== null) headers.set(name, value);
    }
    if(url.pathname==='/pet-shop/webhook'&&request.method==='POST'&&request.headers.has('Stripe-Signature'))
      headers.set('Stripe-Signature',request.headers.get('Stripe-Signature'));
    const cookies = (request.headers.get('Cookie') || '').split(';').map(pair => pair.trim()).filter(worldCookie);
    if (cookies.length) headers.set('Cookie', cookies.join('; '));
    // The game accepts its own origin only. A page of ours becomes the game's own page; any other site stays a stranger.
    const from = headers.get('Origin');
    if (from !== null) headers.set('Origin', from === here ? game : 'null');
    const ref = headers.get('Referer');
    if (ref !== null) { if (ref === here || ref.startsWith(here + '/')) headers.set('Referer', game + ref.slice(here.length)); else headers.delete('Referer'); }
    // The visitor's own address, for the game's per-visitor limits. The game believes it only together with EDGE_KEY.
    headers.set('X-Aglitica-Visitor', request.headers.get('CF-Connecting-IP') || '');
    if (env.EDGE_KEY) headers.set('X-Aglitica-Edge', String(env.EDGE_KEY)); else headers.delete('X-Aglitica-Edge');
    let answer;
    try {
      answer = await fetch(game + url.pathname + url.search, {
        method: request.method, headers, redirect: 'manual',
        body: request.method === 'GET' || request.method === 'HEAD' ? undefined : request.body,
      });
    } catch { return away(); }
    // Keep live upgrades intact unless the handshake needs cookie filtering.
    if (answer.status === 101 && !answer.headers.has('Set-Cookie')) return answer;
    const out = new Headers(answer.headers);
    if (out.has('Set-Cookie')) {
      // Read each field separately, since Expires dates can contain commas.
      const fields = out.getSetCookie ? out.getSetCookie() : out.getAll('Set-Cookie');
      out.delete('Set-Cookie');
      for (const field of fields) {
        if (worldCookie(field) && !/;\s*domain\s*=/i.test(field)) out.append('Set-Cookie', field);
      }
    }
    for (const name of ['Location', 'Content-Location', 'Refresh', 'Link']) {
      const v = out.get(name);
      if (v !== null && v.includes(game)) out.set(name, v.split(game).join(here));
    }
    for (const [name, v] of [...out]) if (v.includes(new URL(game).hostname)) out.delete(name);   // never a header that names the game's host
    if (answer.status === 101) return new Response(null, { status: 101, headers: out, webSocket: answer.webSocket });
    return new Response(answer.body, { status: answer.status, statusText: answer.statusText, headers: out });
  },
};
