# The Creator without an account

A player can let an AI app on their own computer edit their own world, with no sign-in. The open game tab does the work. The server only passes messages through.

## The idea in one paragraph

The player clicks **Connect The Creator** in the game and confirms. The tab opens a WebSocket to the game server and gets a private link back, shown once, with a command to copy (`claude mcp add --transport http world <link>`). The player's AI app speaks MCP over HTTP to that link. The server checks each call against the tool schema, sends it down the WebSocket to that one tab, and returns the tab's short answer. In the tab, the same schema is checked again. The call is then turned into the game's own checked changes (`G.sys.homemade.run`, by `'creator'`), so every limit, refusal and undo step in `src/creator` and `src/home` still applies. The server keeps no world and writes nothing to disk.

## Two ways in

1. **Link (works now).** MCP Streamable HTTP, one endpoint, `POST /link/mcp/<key>`, JSON answers only. No sessions and no GET stream (GET gets 405). It answers `server/discover` (2026-07-28) and also the older `initialize` handshake (2025-11-25, 2025-06-18, 2025-03-26), plus `ping`, `tools/list` and `tools/call`. The version header, `Mcp-Method` and `Mcp-Name` are checked as the spec requires. The key may also come as `Authorization: Bearer <key>`.
2. **WebMCP (only where present).** While connected, if `window.toolManager?.registerTool` exists, the tab registers the same tools there too, and unregisters them on Disconnect. Found in December 2026: Chrome 149 behind a flag or origin trial, Edge 150 by origin trial, Opera's AI browsers, the ChatGPT desktop app, and Brave from January 2027. Not in Firefox or Safari. No polyfill is loaded and no trial token is added; without the API nothing happens.

## Tools (one set, `src/link/tools.js`)

All places are in lot metres: x from 0 to 60, z from 0 to 72, with the gate at the front (z = 0). Turns go from 0 to 15, in sixteenths of a circle. Answers are a line or two of text plus `structuredContent`.

| Tool | Does |
|---|---|
| `get_world` | Lot size, houses, counts, budget left, mood, whether editing is possible now |
| `get_map` | A coarse text map of height, water and paint, by area |
| `list_placed` | Things, creatures and own designs, with refs (`thing:12@r40`) |
| `search_patterns` | Search the catalogue by words |
| `shape_land` | lift, shelf, ease, slope, trail, natural, tidy |
| `draw_water` | pond or brook |
| `place_things` | Up to 40 things by catalogue id or `my:<design>` |
| `change_things` | Move, turn, resize or tint things |
| `remove_things` | Remove things |
| `save_house` | Add, change or remove one of up to 4 houses |
| `spawn_creatures` | Add, change or remove creatures |
| `save_object_design` | Save or delete an own object design, checked by `objects.check` |
| `set_mood` | Hour and weather |
| `set_look` | The slime (`pet.setLook`) or a hero's clothes (look op) |
| `list_changes` | What The Creator changed since connecting |
| `undo` | The last Creator change, or `all` |

`thing:` refs carry the world revision. If the world has changed since then, the call is refused, so an index can never point at the wrong thing. Avatar and audio uploads are not in this version.

## Safety

- **The key.** 256 random bits (`crypto.randomBytes(32)`, base64url). It is shown once and belongs to one tab and one world. It dies on Disconnect, when a new link is made, on server restart, or 30 minutes after its tab has gone. The server stores only its SHA-256 and compares in constant time. It is never logged and never put in a query string. Answers carry `Cache-Control: no-store`, `Referrer-Policy: no-referrer` and `X-Content-Type-Options: nosniff`.
- **Who.** Only the player's click opens a link. The WebSocket `/link/tab` takes the same same-origin check as the co-op socket. The MCP path refuses any request with an `Origin` or `Sec-Fetch-Site` header, so web pages cannot call it, and it never reads cookies. It can reach only that tab's own world. The tab refuses while visiting, in a shared room or hunt, or when the save is newer. Nothing on this path reaches accounts, settings, other players, save files or the computer.
- **Input.** A strict schema is checked in the server and again in the tab (`src/link/check.js`): no unknown keys, bounded numbers, short strings, and text cleaned to one line. Assistant text is only ever set with `textContent`. No HTML, no addresses and no scripts are loaded from it.
- **Limits.** 64 kB per call and per answer. 60 calls a minute per link. One call at a time with a queue of 3, otherwise 429 with `Retry-After`. A 15-second answer limit. At most 48 links on the server and 4 per address. Wrong keys are counted per address. All timers are unref'd and every map entry has an expiry, so memory is always freed. Objects and budgets come from MCP.md and `src/buildings/creator/doc.js`. The relay does no work on the game loop beyond one small message per call.
- **Memory, measured.** One open link with its tab costs about 7 kB of server heap. 101 links on a bare server came to 63 MB resident in total, most of which is Node itself. The 48-link cap therefore stays far under the 512 MB of the host and uses at most 48 of its roughly 128 streams.
- **The player sees it.** While connected, a thin dark panel shows "The Creator is connected", each change as it lands, **Undo all** and **Disconnect**. Undo all steps back to before The Creator's first change. That uses the one undo line, so the player's own later edits go too, and the panel says so. Slime looks are outside that line, so the tab keeps the slime look from before connecting.

## For the hosting team

Behind a sign-in proxy, two paths must pass untouched:

- `POST /link/mcp/*`, with no cookies (the key is the authority)
- the WebSocket upgrade `GET /link/tab`, which comes from the game page itself

Nothing else is added. No code in the proxy changes.

## Files

- `server/link/index.mjs`: the relay. Hooked in with one line each in `server/index.mjs` and `server/hosted.mjs`.
- `src/link/`:
  - `tools.js` (shared): the tool list
  - `check.js` (shared): the schema checker
  - `index.js`: the tab side
  - `panel.js` and `link.css`: the panel
- `src/main.js` gets one load line after the own world.
