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

## Free static delivery and local play

The public game package fingerprints the client files under `/r/<fingerprint>/`.
The origin serves those same URLs when there is no matching asset. Development pages and unversioned URLs still revalidate. The first package below supplies the entry page, script hashes and public policies. A second package keeps lazy imports available to tabs on the previous release.

Build the asset directory offline from the repository root, using verified public packages. This reads the same package used by the release process. It never publishes anything.

```sh
node tools/pack-cdn.mjs "$NEW_STATIC_DIR" "$CURRENT_PACKAGE" "$PREVIOUS_PACKAGE"
```

Omit the last argument on first use. Only the generated directory is suitable for upload. Never point Wrangler at the release directory. Keep the existing Worker name, route and secrets. Do not enable Worker-first routing or a single-page fallback. Public files must match before the proxy runs. Missing routes including `/ws`, `/auth`, `/save` and `/health` must reach the existing Worker. No user or account responses belong in the export.

For local verification, run `wrangler dev --local --assets "$NEW_STATIC_DIR"` in this folder without origin credentials. Open the site in a fresh browser window. Play should reach Berkeley and show local play even when the dynamic endpoints return 503. Confirm the entry page revalidates, the fingerprinted files are immutable, and the first local save succeeds. Players still need internet for a cold load and external map data. Multiplayer, remote saves and sign-in need the game host.

The registered Public step in [SHIP.md](../../../../docs/SHIP.md) publishes both parts under one manual approval. Deploying the proxy alone could drop the static assets. Keep the Worker name, route and existing bindings unchanged. No secret values or private settings belong in the client directory or Worker source.
