# world.aglit.ai

A small Cloudflare Worker that owns the address `world.aglit.ai`. It caches public forecast cells at the edge and passes all gameplay requests through to the hosted game
and hands the answer back, so players only ever see `world.aglit.ai`. It belongs to this repository and is not part
of any other service.

- `worker.js`: the Worker entry point. Deploy from this tree with the shared forecast module in server/weather.mjs. No visitor logging or persistent storage.
- `wrangler.toml`: its name and its one route.
- `GAME_ORIGIN`: a secret of the Worker, the exact https origin of the game. It is not in Git and must never reach a
  visitor: the Worker never redirects to it and removes any answer header that names it.
- `EDGE_KEY`: a secret shared with the game server. With it the server believes the visitor address the Worker passes
  on (`X-Aglitica-Visitor`), so limits count per player. Without it every player looks like the same address.

## Deploy

From this folder, signed in to the Cloudflare account that holds the `aglit.ai` zone:

```
wrangler deploy
wrangler secret put GAME_ORIGIN     # only when the game's address changes
wrangler secret put EDGE_KEY        # only when the shared key changes
```

Without `GAME_ORIGIN`, or when the game cannot be reached, the Worker answers 503 "The game is not available right now."
