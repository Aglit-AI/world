// world.aglit.ai sends players to the hosted game. This Worker does nothing else: it reads nothing from the
// request, keeps nothing, and never passes the visitor's path or query on to another host.
// GAME_ORIGIN is a secret of this Worker: the one exact https origin of the game. It is not written in the repository.
const exact = (value) => {
  const text = String(value || '').trim();
  try {
    const url = new URL(text);
    return url.protocol === 'https:' && !url.username && !url.password && url.origin === text ? url.origin : '';
  } catch { return ''; }
};

export default {
  fetch(request, env) {
    const plain = { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Not allowed.\n', { status: 405, headers: { ...plain, Allow: 'GET, HEAD' } });
    const origin = exact(env.GAME_ORIGIN);
    if (!origin) return new Response('The game is not available right now.\n', { status: 503, headers: plain });
    return new Response(null, { status: 302, headers: { Location: origin + '/', 'Cache-Control': 'no-store' } });
  },
};
