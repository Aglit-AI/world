# world.aglit.ai

A small Cloudflare Worker that owns the address `world.aglit.ai` and sends visitors to the hosted game (a 302 to its
front page). It belongs to this repository and is not part of any other service.

- `worker.js`: the whole Worker. No storage, no logging of visitors, no request data passed on.
- `wrangler.toml`: its name and its one route.
- `GAME_ORIGIN`: a secret of the Worker, the exact https origin of the game. It is set once and is not in Git.

## Deploy

From this folder, signed in to the Cloudflare account that holds the `aglit.ai` zone:

```
wrangler deploy
wrangler secret put GAME_ORIGIN     # only when the game's address changes
```

Without the secret the Worker answers 503 "The game is not available right now."

## Why a redirect

The game is reached through Tailscale Funnel, which only answers for its own name, so a DNS alias cannot work. A
Worker that passed traffic through would make every visitor look like the same address to the game's per-visitor
limits; that needs a change in the game first (the server would have to trust the address the Worker passes on).
