// world.aglit.ai is the game's public address. This Worker passes every request through to the hosted game and
// hands the answer back, so visitors only ever see world.aglit.ai. It keeps nothing and logs nothing.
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

export default {
  async fetch(request, env) {
    const game = exact(env.GAME_ORIGIN);
    if (!game) return away();
    const url = new URL(request.url), here = url.origin;
    const headers = new Headers(request.headers);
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
    if (answer.status === 101) return answer;                       // a live connection: handed over as it is
    const out = new Headers(answer.headers);
    for (const name of ['Location', 'Content-Location', 'Refresh', 'Link']) {
      const v = out.get(name);
      if (v !== null && v.includes(game)) out.set(name, v.split(game).join(here));
    }
    for (const [name, v] of [...out]) if (v.includes(new URL(game).hostname)) out.delete(name);   // never a header that names the game's host
    return new Response(answer.body, { status: answer.status, statusText: answer.statusText, headers: out });
  },
};
