# MCP.md: the World connector

Status: design, 2026-12-22. Nothing here is built. It lets an assistant (Claude, or any other MCP client) work on the signed-in player's own world:
shape land, build, design objects, write music, set the mood, and bring in an avatar. HOME.md owns the homestead's data and rules; this file adds to
them and never replaces them. The decisions at the top of CONTRACT.md win over both files. Items marked **CHECK** were not verified. "Hook" means a change someone else's
module must make (section 11). Reviewed the same day against the running code, including the first `src/worlds/dwamptopia/housing/home/plot.js` (18:13).

Contents: 1 Decisions · 2 What was checked · 3 User stories · 4 Tools · 5 Guides, resources, prompts · 6 Sign-in and permission · 7 Storage, versions, live
changes · 8 Avatar uploads · 9 Object and music formats · 10 Who sees what · 11 Modules and hooks · 12 Limits, audit, security · 13 Test plan · 14 Build order · 15 Open decisions

## 1. Decisions

| # | Decision | Why |
|---|---|---|
| 1 | One endpoint, `https://world.aglit.ai/mcp`, Streamable HTTP, stateless, answering protocol `2026-07-28` and the older `2025-11-25` and `2025-06-18` | Some Claude connections still open with the old `initialize` handshake |
| 2 | No dependency. JSON-RPC over POST, a small schema checker, `node:crypto`, `node:sqlite`. World work runs in a worker thread | The surface used is small. `node:sqlite` is still marked experimental in Node 22, so it sits behind one file and the Node version is pinned. One `plot.apply` took 25 ms on this Mac (*measured*), and the same process runs the rooms 15 times a second |
| 3 | The world is HOME.md's slice (`G.world.home`), changed only through `plot.apply(op)` | One data model. Server and browser run the same pure code |
| 4 | Designs, songs, mood and worn avatar live beside it in one new document, `homemade` | HOME.md caps its slice at 32 kB and these do not fit |
| 5 | Every change to the world is one undoable step with a revision number, and can be tried with `dry_run` first. A deleted avatar waits 7 days in a bin | An assistant can show first, and any mistake is one call from gone |
| 6 | Avatars arrive through our own upload page. No base64 in tool arguments, no "fetch this URL" | Base64 of a 15 MB file would have to pass through the model. Fetching player-supplied URLs is what makes request forgery possible |
| 7 | The connector can never publish, share, invite, report, buy or change privacy. With sharing on, a new or changed homemade thing still stays private until the player shares that version in the game | Those stay human actions, so a tricked assistant cannot show others anything, or smuggle private text out through a name |
| 8 | Background music is note data played by `audio.js`. No audio file uploads in the first version | Section 9.4 |
| 9 | Private by default. Others see homemade content only inside a shared room, after each viewer agrees | Section 10 |
| 10 | Everything is free and unlocked in the player's own world: every pattern, creature and option | User decision (CONTRACT.md). It overrides the learning and costs in HOME.md section 7 |
| 11 | **The Creator** is the face of this connector in the game: it shows real changes as they arrive and never answers by itself | User decision. MCP cannot push a message to an assistant, so the player asks in the assistant's own app (section 7.5) |
| 12 | "The player's own world" is Lamplea, the 60 × 72 m lot, in the first version. The rest of the island cannot be touched | The only world HOME.md defines. A separate, larger world is open decision 1 |

## 2. What was checked

Read on 2026-12-22. Check again before coding: both sides change often.

| Fact | Source |
|---|---|
| Current protocol is `2026-07-28`: no sessions, no handshake, `server/discover` required, `_meta` on every request, `resultType` on every result, headers `MCP-Protocol-Version`, `Mcp-Method`, `Mcp-Name` checked against the body, no GET stream | [changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog), [transport](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http) |
| Authorization: OAuth 2.1, protected resource metadata (RFC 9728), `resource` parameter, tokens bound to this server, Client ID Metadata Documents (CIMD) preferred, dynamic registration deprecated | [authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization), [registration](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/client-registration) |
| Claude: starts sign-in only on HTTP 401; redirect `https://claude.ai/api/mcp/auth_callback`; Claude Code uses `http://localhost:<any port>/callback` and `127.0.0.1`; PKCE S256; picks CIMD only if metadata lists both `client_id_metadata_document_supported: true` and `none`; 10 s for token endpoints, 30 s for refresh | [Claude authentication](https://claude.com/docs/connectors/building/authentication) |
| Discovery: a request without `protocolVersion` or `clientCapabilities` in `_meta` gets 400 with `-32602`; list, read and discover results need `ttlMs` and `cacheScope`; a missing resource is `-32602` | [overview](https://modelcontextprotocol.io/specification/2026-07-28/basic/index), [caching](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/caching) |
| Claude: a 403 challenge should list every scope still needed, not only the missing one; the consent page should name the **host** of the client's address, because the name in its document is its own claim | [lazy authentication](https://claude.com/docs/connectors/building/lazy-authentication) |
| Claude limits: about 150,000 characters per result (25,000 tokens in Claude Code), 240 s per call. Resource subscriptions unsupported | [Claude building](https://claude.com/docs/connectors/building) |
| Claude can hand a file to a tool (experimental files extension), but **only for connectors listed in its directory**, with approved hosts. A connector added by URL gets no files | [Claude files](https://claude.com/docs/connectors/building/files) |
| Directory rules: read and write in separate tools, `title` plus `readOnlyHint` or `destructiveHint` on every tool, names up to 64 characters, no tools that generate images, video or audio with AI models, no descriptions that tell the assistant how to behave | [review criteria](https://claude.com/docs/connectors/building/review-criteria) |
| ChatGPT prefers CIMD, needs S256, and uses a stable redirect only if `iss` is in every authorization response | [OpenAI authentication](https://developers.openai.com/apps-sdk/build/auth) |
| VRM 1.0 `meta`: missing permissions mean the strictest value (`onlyAuthor`, no redistribution, no modification). VRM 0.x uses `allowedUserName`, `licenseName` and others | [VRM 1.0 meta](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/meta.md), [VRM licence](https://vrm.dev/en/licenses/1.0/) |

Our song tools store notes that the assistant writes and generate nothing with a model, so the audio rule should not apply. **CHECK** with the reviewers before a directory listing.

## 3. User stories

**A garden on a slope.**
> *Player:* Make the south slope into three garden terraces with a stream down the middle.
> *Assistant:* `get_map` → sees the ground fall from about 13 m to 6 m between z 48 and z 72. `shape_land` with three `level` steps, `dry_run: true` → "3 terraces at 11.5, 9.5 and 7.5. 2 objects would move with the ground."
> *Assistant:* Three terraces, each 2 m lower than the last. A fence and a lamp ride down with the ground. Shall I?
> *Player:* Yes.
> *Assistant:* `apply_preview`, then `draw_water` (brook), then `place_things` (flower beds). The open game shows each step as it happens.

**A thing that does not exist yet.**
> *Player:* I want a crescent moon lantern that glows at night and hums when I touch it.
> *Assistant:* `get_guide("objects")`, `save_object_design` (dry run) → "7 parts, 2 m tall, 1 glow, within all limits". Saves it and places two by the gate.
> *Player:* Bigger, and silver.
> *Assistant:* `save_object_design` again with the same `design` and `replace: true`. Both lanterns change at once. `undo_changes` brings the old one back.

**Music.**
> *Player:* Something slow for rainy evenings, like a music box.
> *Assistant:* `save_song` (dry run) → "bar 3 of `flute` holds 14 of 16 steps". Fixes it, saves it, and says: "Your game has a Listen button now. I can't hear it myself, so tell me what to change."
> *Player:* The tune is too busy, and make the bells softer.
> *Assistant:* `get_song`, `save_song` with half the notes and `replace: true`, then `set_music` for night.

**My own avatar.**
> *Player:* Use my VRM.
> *Assistant:* `start_avatar_upload` → "Open this page, choose the file, and confirm that you may use it." Later `list_avatars` → "ready; made by 'mika'; credit required; only you see it, because its licence forbids passing it on". Then `wear_avatar`.

**Company and clothes.**
> *Player:* Put three calm puffcaps by the pond and give Niv a rose-coloured cloak.
> *Assistant:* `spawn_creatures` with `manner: "calm"`, then `style_hero` with `main: "rose"`. The Creator lifts its lantern in the game while each arrives.

**Undo.** *"I hate it, put it back how it was this morning."* → `list_changes`, `restore_version`.

**Not possible, and said plainly:** building outside the homestead, making a bridge to walk on, changing another player's world or the story island, giving items or levels, calling the story bosses, making the world public.

## 4. Tools

30 tools. All act on the player the token belongs to. There is no player, owner or world argument anywhere, so nobody else's world can be named.

**Coordinates.** `x` runs 0 to 60 east and `z` 0 to 72 south, in metres from the north-west corner of the lot (world `-48, 381`). Heights are absolute metres as in HOME.md, in 0.25 steps. The gate is at
`x 42, z 0`; the ground within 3 m of it, and the outermost ring, cannot be changed. `turn` is degrees clockwise seen from above, 0 = facing south, in steps of 22.5. **CHECK** the turn direction against `decor.js`.

**References.** A placed thing is named by what and where it is: `post_lamp@12.25,40.5`, `my:moon_lantern@44,3`. `plot.js` gives a new house the lowest free number, so number 1 can become a different house; a house reference
therefore carries its place too: `house:2@20,30`. Creatures have numbers that are never used again: `creature:7`. If the thing was moved meanwhile, the reference fails cleanly with `not_found` and the nearest match, and nothing else is touched. Two equal
things on the same spot are refused by this server.

**Common arguments** on tools that change the world (the history and avatar tools take only those shown in their schemas):

| Argument | Meaning |
|---|---|
| `dry_run` | Check and describe, change nothing. Returns `preview_id` and a short `label`, valid 30 minutes for `apply_preview`, for the same connection only |
| `if_rev` | Refuse with `changed_since` if the touched area or records changed after this revision. Without it the change applies to the newest state |
| `request_key` | Any string of up to 64 characters. The same key within 24 hours returns the first result instead of doing it twice (a broken connection forces clients to ask again). It counts per connection and tool; the same key with other arguments is `bad_input` |

**Common result** (`outputSchema` of every changing tool). `content[0]` holds the same JSON as text for clients that ignore structured results.

```json
{
  "type": "object",
  "properties": {
    "ok": { "type": "boolean" },
    "summary": { "type": "string" },
    "rev": { "type": "integer" },
    "change_id": { "type": "string" },
    "preview_id": { "type": "string" },
    "label": { "type": "string", "description": "short name of a preview; apply_preview needs it" },
    "created": { "type": "array", "items": { "type": "string" } },
    "moved": { "type": "array", "items": { "type": "string" } },
    "removed": { "type": "array", "items": { "type": "string" } },
    "skipped": { "type": "array", "items": { "type": "object", "properties": { "path": { "type": "string" }, "reason": { "type": "string" } } } },
    "budget": { "type": "object", "description": "used / limit pairs, only those this change touched" },
    "map": { "type": "object", "description": "get_map output for the changed area, after the change" },
    "code": { "type": "string" },
    "problems": { "type": "array", "items": { "type": "object", "properties": { "path": { "type": "string" }, "message": { "type": "string" }, "hint": { "type": "string" } } } }
  },
  "required": ["ok", "summary"]
}
```

A call either applies completely or not at all. The one exception is `place_things` and `change_things` with `partial: true`, which report the rest in `skipped`. `plot.apply` itself is softer: it cuts heights to the limit, skips locked ground and answers
`ok: true` with a `code`, and it silently repairs a house without a door. The server therefore works on a copy of the world, treats any `code` as a refusal, and keeps the copy only when every step was clean.
Things washed away by new water (`lost`) are named in `removed`. Reading tools have their own `outputSchema`, always an object with `ok`, `rev` and `summary`. Left-out settings stay as they are; `null` means "back to the game's own".

### 4.1 Shared schema parts

Written once here. The server copies them into each tool at start-up, because some clients do not follow `$ref`.

```json
{
  "$defs": {
    "x": { "type": "number", "minimum": 0, "maximum": 60 },
    "z": { "type": "number", "minimum": 0, "maximum": 72 },
    "point": { "type": "array", "items": { "type": "number" }, "minItems": 2, "maxItems": 2, "description": "[x, z]" },
    "turn": { "type": "number", "minimum": 0, "maximum": 337.5, "multipleOf": 22.5 },
    "id": { "type": "string", "pattern": "^[a-z][a-z0-9_]{1,31}$" },
    "ref": { "type": "string", "maxLength": 80 },
    "dry_run": { "type": "boolean", "default": false },
    "if_rev": { "type": "integer", "minimum": 0 },
    "request_key": { "type": "string", "maxLength": 64 },
    "area": {
      "type": "object",
      "description": "circle: x, z, r. rect: x0, z0, x1, z1. path: points, width. polygon: points.",
      "properties": {
        "shape": { "enum": ["circle", "rect", "path", "polygon"] },
        "x": { "$ref": "#/$defs/x" }, "z": { "$ref": "#/$defs/z" },
        "r": { "type": "number", "minimum": 0.5, "maximum": 40 },
        "x0": { "$ref": "#/$defs/x" }, "z0": { "$ref": "#/$defs/z" }, "x1": { "$ref": "#/$defs/x" }, "z1": { "$ref": "#/$defs/z" },
        "points": { "type": "array", "items": { "$ref": "#/$defs/point" }, "minItems": 2, "maxItems": 40 },
        "width": { "type": "number", "minimum": 1, "maximum": 12 }
      },
      "required": ["shape"], "additionalProperties": false
    }
  }
}
```

### 4.2 Reading (scope `world:read`, `readOnlyHint: true`)

```json
[
  { "name": "get_world", "title": "Look at my world",
    "description": "Overview of the player's homestead: size, revision, houses, counts and limits, music, mood, hero looks, worn avatars, who can see it, and the link that opens the game there.",
    "inputSchema": { "type": "object", "additionalProperties": false } },
  { "name": "get_map", "title": "Read the map",
    "description": "Grid of the homestead or a part of it: ground heights in metres, plus one letter per cell for water, paths, houses, objects and creatures. Rows run north to south, columns west to east. With cell 1 or 2 give a window of at most 24 by 24 cells.",
    "inputSchema": { "type": "object", "properties": {
      "cell": { "enum": [1, 2, 3, 6], "default": 3 },
      "x0": { "$ref": "#/$defs/x" }, "z0": { "$ref": "#/$defs/z" }, "x1": { "$ref": "#/$defs/x" }, "z1": { "$ref": "#/$defs/z" },
      "layers": { "type": "array", "items": { "enum": ["height", "ground", "things", "buildable"] }, "default": ["height", "ground", "things"] } }, "additionalProperties": false } },
  { "name": "list_placed", "title": "List placed things",
    "description": "Things, houses and creatures on the homestead with their references, positions and turns. Filter by area or pattern.",
    "inputSchema": { "type": "object", "properties": { "area": { "$ref": "#/$defs/area" }, "pattern": { "type": "string", "maxLength": 40 }, "cursor": { "type": "string", "maxLength": 80 } }, "additionalProperties": false } },
  { "name": "search_patterns", "title": "Search patterns",
    "description": "Everything that can be placed: built-in patterns with size and tints, the player's own object designs (group mine), and creatures (group creatures).",
    "inputSchema": { "type": "object", "properties": { "text": { "type": "string", "maxLength": 60 }, "group": { "enum": ["rest", "table", "store", "light", "garden", "edges", "water", "showpiece", "mine", "creatures"] }, "cursor": { "type": "string", "maxLength": 80 } }, "additionalProperties": false } },
  { "name": "get_object_design", "title": "Read an object design",
    "description": "One of the player's own object designs in full, or a list of all of them when no design is given.",
    "inputSchema": { "type": "object", "properties": { "design": { "$ref": "#/$defs/id" } }, "additionalProperties": false } },
  { "name": "get_song", "title": "Read a song",
    "description": "One of the player's songs in full, with length and a bar-by-bar outline, or a list of all songs and when each one plays.",
    "inputSchema": { "type": "object", "properties": { "song": { "$ref": "#/$defs/id" } }, "additionalProperties": false } },
  { "name": "list_avatars", "title": "List my avatars",
    "description": "The player's uploaded avatars: state (waiting, checking, needs_player, ready, rejected, removed, in_bin), reasons, size, licence, and who can see each one.",
    "inputSchema": { "type": "object", "additionalProperties": false } },
  { "name": "list_changes", "title": "List recent changes",
    "description": "Recent changes to the world, newest first, with what made them (the game or an assistant), and the saved versions that can be restored.",
    "inputSchema": { "type": "object", "properties": { "limit": { "type": "integer", "minimum": 1, "maximum": 50, "default": 15 }, "cursor": { "type": "string", "maxLength": 80 } }, "additionalProperties": false } },
  { "name": "get_guide", "title": "Read a building guide",
    "description": "Format reference with a worked example: land, houses, objects, music or avatars.",
    "inputSchema": { "type": "object", "properties": { "topic": { "enum": ["land", "houses", "objects", "music", "avatars"] } }, "required": ["topic"], "additionalProperties": false } }
]
```

`get_map` at 6 m on untouched land. The heights are real, read from `core.js`:

```json
{
  "ok": true, "rev": 0, "cell": 6, "x": [0, 6, 12, 18, 24, 30, 36, 42, 48, 54, 60],
  "rows": [
    { "z": 0,  "height": [12, 11.75, 11.75, 11.75, 11.75, 11.75, 11.75, 11.5, 11.5, 11.75, 12.25], "ground": ".......G..." },
    { "z": 24, "height": [13, 13, 13, 13.25, 13.25, 13.25, 13.25, 13, 12.75, 13, 13], "ground": "..........." },
    { "z": 48, "height": [12.75, 12.5, 12.75, 12.75, 12.75, 13, 13.25, 13.5, 13.5, 13.5, 13.25], "ground": "..........." },
    { "z": 60, "height": [10.25, 10.25, 10.25, 10.25, 10.25, 10.25, 10.75, 11, 11, 11, 11], "ground": "..........." },
    { "z": 72, "height": [6.25, 5.75, 5.75, 5.75, 5.75, 6, 6, 6, 6, 6, 6.25], "ground": "..........." }
  ],
  "legend": { ".": "grass", "G": "gate", "e": "earth path", "p": "pebbles", "f": "flagstone", "k": "planks", "t": "tilled soil", "~": "water", "H": "house", "D": "door", "T": "wild tree, bush or rock", "o": "object", "O": "several objects", "c": "creature" },
  "notes": ["Falls about 7 m to the south edge from z 48.", "The outer ring of the lot cannot be changed."]
}
```
(Eight of thirteen rows left out here.) The full 3 m map is 25 by 21 numbers, about 2,500 tokens. A height is measured at the point itself; it is the dry ground, so a pond shows its bank, not its bed. A letter describes the square around the point, half a cell to
each side, and the most important thing wins: door, house, creature, several objects, object, water, wild growth, path. The layer `buildable` is a second line of letters: `.` free, `#` locked (edge, gate or house), `s` too steep.

### 4.3 Land, water, paths (scope `world:build`)

```json
[
  { "name": "shape_land", "title": "Shape the land",
    "description": "Raise, lower, level, smooth or slope ground, return it to its natural shape, or clear wild trees, bushes and rocks. Steps run in order as one change. raise and lower need area and by; level needs area; slope needs from and end; the others need area. Objects ride with the ground. Ground at houses, the gate and the outer ring, and heights beyond 3.5 m below or 12 m above natural are refused. reset also removes water and paint and brings wild growth back.",
    "annotations": { "readOnlyHint": false, "destructiveHint": true, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": {
      "steps": { "type": "array", "minItems": 1, "maxItems": 24, "items": { "type": "object", "properties": {
        "do": { "enum": ["raise", "lower", "level", "smooth", "slope", "reset", "clear_growth"] },
        "area": { "$ref": "#/$defs/area" },
        "by": { "type": "number", "minimum": 0.25, "maximum": 12, "description": "raise, lower: metres" },
        "to": { "type": "number", "minimum": 0, "maximum": 40, "multipleOf": 0.25, "description": "level: height in metres; left out = the median height of the area" },
        "edge": { "enum": ["crisp", "soft"], "default": "crisp", "description": "soft fades over 3 m outside the area" },
        "from": { "$ref": "#/$defs/point", "description": "slope: start" }, "end": { "$ref": "#/$defs/point", "description": "slope: end" },
        "width": { "type": "number", "minimum": 2, "maximum": 4, "description": "slope only" } },
        "required": ["do"], "additionalProperties": false } },
      "dry_run": { "$ref": "#/$defs/dry_run" }, "if_rev": { "$ref": "#/$defs/if_rev" }, "request_key": { "$ref": "#/$defs/request_key" } },
      "required": ["steps"], "additionalProperties": false } },
  { "name": "draw_water", "title": "Draw ponds and brooks",
    "description": "Add pools and brooks or remove water. pool and remove need area; brook needs points. A pool is level and lies at the lowest ground of its area. A brook runs downhill along its points and falls where the land steps down. Water is shallow enough to wade.",
    "annotations": { "readOnlyHint": false, "destructiveHint": true, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": {
      "steps": { "type": "array", "minItems": 1, "maxItems": 12, "items": { "type": "object", "properties": {
        "do": { "enum": ["pool", "brook", "remove"] },
        "area": { "$ref": "#/$defs/area" },
        "points": { "type": "array", "items": { "$ref": "#/$defs/point" }, "minItems": 2, "maxItems": 24 },
        "width": { "enum": [2, 3, 4], "description": "brook only" } },
        "required": ["do"], "additionalProperties": false } },
      "dry_run": { "$ref": "#/$defs/dry_run" }, "if_rev": { "$ref": "#/$defs/if_rev" }, "request_key": { "$ref": "#/$defs/request_key" } },
      "required": ["steps"], "additionalProperties": false } },
  { "name": "paint_ground", "title": "Paint paths and ground",
    "description": "Paint earth, pebbles, flagstone, planks or tilled soil, or clear paint back to grass. Paint does not change height.",
    "annotations": { "readOnlyHint": false, "destructiveHint": true, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": {
      "strokes": { "type": "array", "minItems": 1, "maxItems": 24, "items": { "type": "object", "properties": {
        "surface": { "enum": ["earth", "pebbles", "flagstone", "planks", "tilled", "clear"] }, "area": { "$ref": "#/$defs/area" } }, "required": ["surface", "area"], "additionalProperties": false } },
      "dry_run": { "$ref": "#/$defs/dry_run" }, "if_rev": { "$ref": "#/$defs/if_rev" }, "request_key": { "$ref": "#/$defs/request_key" } },
      "required": ["strokes"], "additionalProperties": false } }
]
```

| Tool step | `plot.js` op |
|---|---|
| raise, lower, level, smooth, pool, remove, paint, over any area | new op `patch` (hook P2): the server works out every vertex and cell, `plot.js` checks them against the same limits |
| slope, brook, clear_growth, reset | `slope { a, b, w }`, `brook { pts, w }`, `tidy`, `natural`, as they exist. `reset` over another shape than a circle uses `patch` |

`plot.js` has no op that removes only water: `natural` also undoes the shaping. The brushes are round, and every op solves all water again, so building an area from many brush ops would be both wrong at the rim and slow (60 ops, 1.5 s).

### 4.4 Placing, houses, creatures (scope `world:build`)

```json
[
  { "name": "place_things", "title": "Place things",
    "description": "Place built-in patterns or the player's own designs (my:name). Height comes from the ground or the table below. Give x and z, or line for fences and rows. Every pattern is free. Refused spots: the gate, water unless the pattern may stand in it, and anything that would block the last door of a house.",
    "annotations": { "readOnlyHint": false, "destructiveHint": false, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": {
      "things": { "type": "array", "minItems": 1, "maxItems": 60, "items": { "type": "object", "properties": {
        "pattern": { "type": "string", "maxLength": 40 }, "x": { "$ref": "#/$defs/x" }, "z": { "$ref": "#/$defs/z" }, "turn": { "$ref": "#/$defs/turn" },
        "tint": { "type": "string", "maxLength": 24 },
        "line": { "type": "object", "properties": { "from": { "$ref": "#/$defs/point" }, "to": { "$ref": "#/$defs/point" }, "every": { "type": "number", "minimum": 0.5, "maximum": 20 } }, "required": ["from", "to"], "additionalProperties": false } },
        "required": ["pattern"], "additionalProperties": false } },
      "partial": { "type": "boolean", "default": false },
      "dry_run": { "$ref": "#/$defs/dry_run" }, "if_rev": { "$ref": "#/$defs/if_rev" }, "request_key": { "$ref": "#/$defs/request_key" } },
      "required": ["things"], "additionalProperties": false } },
  { "name": "change_things", "title": "Move or restyle things",
    "description": "Move, turn or tint things and creatures that are already placed. Returns their new references. Houses are moved with save_house.",
    "annotations": { "readOnlyHint": false, "destructiveHint": true, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": {
      "things": { "type": "array", "minItems": 1, "maxItems": 60, "items": { "type": "object", "properties": {
        "ref": { "$ref": "#/$defs/ref" }, "x": { "$ref": "#/$defs/x" }, "z": { "$ref": "#/$defs/z" }, "turn": { "$ref": "#/$defs/turn" }, "tint": { "type": "string", "maxLength": 24 } }, "required": ["ref"], "additionalProperties": false } },
      "partial": { "type": "boolean", "default": false },
      "dry_run": { "$ref": "#/$defs/dry_run" }, "if_rev": { "$ref": "#/$defs/if_rev" }, "request_key": { "$ref": "#/$defs/request_key" } },
      "required": ["things"], "additionalProperties": false } },
  { "name": "remove_things", "title": "Remove things",
    "description": "Remove placed things, houses or creatures by reference, or everything of the listed patterns in an area. Give refs, or area together with patterns. Furniture stays when its house is removed. More than 40 things at once need a dry run first.",
    "annotations": { "readOnlyHint": false, "destructiveHint": true, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": {
      "refs": { "type": "array", "items": { "$ref": "#/$defs/ref" }, "maxItems": 100 },
      "area": { "$ref": "#/$defs/area" }, "patterns": { "type": "array", "items": { "type": "string", "maxLength": 40 }, "maxItems": 20 },
      "dry_run": { "$ref": "#/$defs/dry_run" }, "if_rev": { "$ref": "#/$defs/if_rev" }, "request_key": { "$ref": "#/$defs/request_key" } },
      "additionalProperties": false } },
  { "name": "save_house", "title": "Build or change a house",
    "description": "Build a house, or change one when house is given; settings left out keep their value, or for a new house are 3 wide, 2 deep, one storey, plaster and one door. x and z are the middle of the house in whole metres. Sizes count bays of 2 m. bays lists the ground-floor bays, exactly 2 x (wide + deep) of them, clockwise from the front left. At least one door or arch with free ground in front is required. At most 4 houses.",
    "annotations": { "readOnlyHint": false, "destructiveHint": true, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": {
      "house": { "$ref": "#/$defs/ref" }, "x": { "$ref": "#/$defs/x" }, "z": { "$ref": "#/$defs/z" }, "turn": { "enum": [0, 90, 180, 270] },
      "wide": { "type": "integer", "minimum": 2, "maximum": 5 }, "deep": { "type": "integer", "minimum": 2, "maximum": 4 }, "storeys": { "enum": [1, 2] },
      "walls": { "enum": ["plaster", "plaster_stone", "timber", "stone"] }, "bays": { "type": "array", "minItems": 8, "maxItems": 18, "items": { "enum": ["wall", "door", "wide_window", "narrow_window", "arch"] } },
      "roof": { "enum": ["roof", "roof2", "roof3", "roof4"] }, "ridge": { "enum": ["along", "across"] },
      "floor": { "type": "integer", "minimum": 0, "maximum": 3 }, "paper": { "type": "integer", "minimum": 0, "maximum": 4 },
      "extras": { "type": "array", "uniqueItems": true, "items": { "enum": ["porch", "chimney", "dormer", "lean_to", "balcony", "vines", "door_lantern"] } },
      "dry_run": { "$ref": "#/$defs/dry_run" }, "if_rev": { "$ref": "#/$defs/if_rev" }, "request_key": { "$ref": "#/$defs/request_key" } },
      "additionalProperties": false } },
  { "name": "spawn_creatures", "title": "Spawn creatures",
    "description": "Put creatures on the homestead. calm ones wander and never fight. spar ones stand peacefully until the hero strikes them, then fight back. They stay until removed and give no experience, items or quest progress. Kinds are listed by search_patterns, group creatures. At most 12 at a time.",
    "annotations": { "readOnlyHint": false, "destructiveHint": false, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": {
      "creatures": { "type": "array", "minItems": 1, "maxItems": 12, "items": { "type": "object", "properties": {
        "kind": { "type": "string", "maxLength": 40 }, "x": { "$ref": "#/$defs/x" }, "z": { "$ref": "#/$defs/z" }, "manner": { "enum": ["calm", "spar"], "default": "calm" } }, "required": ["kind", "x", "z"], "additionalProperties": false } },
      "dry_run": { "$ref": "#/$defs/dry_run" }, "if_rev": { "$ref": "#/$defs/if_rev" }, "request_key": { "$ref": "#/$defs/request_key" } },
      "required": ["creatures"], "additionalProperties": false } }
]
```
`plot.js` stores bays as letters where `W` is a wide window, `D` a door and `o` an arch. Letters that differ only in case, or mean something else than they suggest, invite mistakes, so the tool uses words and the server translates. It counts them itself, because `plot.js` fills
a short list with walls. **CHECK** which side is the front at `turn` 0.

**Creature kinds**: the 21 in `ENEMIES` of `data.js`, the pink `slime`, and `veyrhowl` (one at a time). The story bosses are left out, because beating them moves the story on. Levels follow the hero on the field. Today every kill pays: `combat.js` gives 30 % of the experience even for
called foes, and `quests.js` counts each `enemy:killed`. Without hook E1 free spawning would be a way to level up without playing, so this tool waits for it.
Creatures stay inside the lot, are not aimed at by anything outside it, and vanish while the hero is elsewhere, so they never mix with the story island's own.

### 4.5 Own designs, music, mood (scope `world:build`)

`object` and `song` are described in section 9. In `tools/list` their schemas stay short and point to `get_guide`; the full check happens on the server, which names the exact part or bar that is wrong.

```json
[
  { "name": "save_object_design", "title": "Save an object design",
    "description": "Create an object design from simple shapes, palette colours and listed behaviours. An existing design is changed only with replace: true, and all placed copies change with it. The format is described in get_guide, topic objects.",
    "annotations": { "readOnlyHint": false, "destructiveHint": true, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": { "design": { "$ref": "#/$defs/id" },
      "object": { "type": "object", "properties": { "name": { "type": "string", "maxLength": 40 }, "parts": { "type": "array", "minItems": 1, "maxItems": 48, "items": { "type": "object" } }, "solid": { "enum": ["none", "round", "box"] }, "does": { "type": "array", "maxItems": 3, "items": { "type": "object" } } }, "required": ["name", "parts"] },
      "replace": { "type": "boolean", "default": false },
      "dry_run": { "$ref": "#/$defs/dry_run" }, "if_rev": { "$ref": "#/$defs/if_rev" }, "request_key": { "$ref": "#/$defs/request_key" } },
      "required": ["design", "object"], "additionalProperties": false } },
  { "name": "delete_object_design", "title": "Delete an object design",
    "description": "Delete one of the player's object designs. Refused while copies stand in the world unless remove_placed is true.",
    "annotations": { "readOnlyHint": false, "destructiveHint": true, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": { "design": { "$ref": "#/$defs/id" }, "remove_placed": { "type": "boolean", "default": false }, "dry_run": { "$ref": "#/$defs/dry_run" }, "if_rev": { "$ref": "#/$defs/if_rev" }, "request_key": { "$ref": "#/$defs/request_key" } }, "required": ["design"], "additionalProperties": false } },
  { "name": "save_song", "title": "Save a song",
    "description": "Save a piece of background music as notes for the game's own instruments. Returns length, wrong bars, busiest moment and notes outside the scale. An existing song is changed only with replace: true. The player can listen in the open game, also after a dry run. The format is described in get_guide, topic music.",
    "annotations": { "readOnlyHint": false, "destructiveHint": true, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": { "song": { "$ref": "#/$defs/id" },
      "music": { "type": "object", "properties": { "title": { "type": "string", "maxLength": 40 }, "bpm": { "type": "number", "minimum": 40, "maximum": 180 }, "key": { "type": "string", "maxLength": 3 }, "scale": { "enum": ["major", "majorPent", "minorPent", "dorian", "lydian", "phrygian", "aeolian", "wholeTone"] }, "steps": { "enum": [12, 16], "default": 16 }, "swing": { "type": "number", "minimum": 0, "maximum": 0.6 }, "space": { "type": "number", "minimum": 0, "maximum": 1 }, "mood": { "type": "object" }, "parts": { "type": "object" }, "order": { "type": "array", "items": { "type": "string" }, "maxItems": 32 } }, "required": ["title", "bpm", "key", "scale"] },
      "replace": { "type": "boolean", "default": false },
      "dry_run": { "$ref": "#/$defs/dry_run" }, "if_rev": { "$ref": "#/$defs/if_rev" }, "request_key": { "$ref": "#/$defs/request_key" } },
      "required": ["song", "music"], "additionalProperties": false } },
  { "name": "delete_song", "title": "Delete a song",
    "description": "Delete one of the player's songs. Moments that used it go back to the game's own music.",
    "annotations": { "readOnlyHint": false, "destructiveHint": true, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": { "song": { "$ref": "#/$defs/id" }, "dry_run": { "$ref": "#/$defs/dry_run" }, "if_rev": { "$ref": "#/$defs/if_rev" }, "request_key": { "$ref": "#/$defs/request_key" } }, "required": ["song"], "additionalProperties": false } },
  { "name": "set_music", "title": "Choose the background music",
    "description": "Choose what plays on the homestead. indoors wins over rain, rain over night, night over always. Values: my: and the name of a song, a game theme (game:village, game:meadow, game:highlands, game:marsh, game:badlands, game:peak, game:crown), silence, or null for the game's own choice. Moments left out stay as they are. Fights always use the game's music.",
    "annotations": { "readOnlyHint": false, "destructiveHint": true, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": {
      "always": { "type": ["string", "null"], "maxLength": 40 }, "night": { "type": ["string", "null"], "maxLength": 40 }, "rain": { "type": ["string", "null"], "maxLength": 40 }, "indoors": { "type": ["string", "null"], "maxLength": 40 },
      "volume": { "type": "number", "minimum": 0, "maximum": 1 }, "dry_run": { "$ref": "#/$defs/dry_run" }, "if_rev": { "$ref": "#/$defs/if_rev" }, "request_key": { "$ref": "#/$defs/request_key" } }, "additionalProperties": false } },
  { "name": "set_world_mood", "title": "Set time, weather and light",
    "description": "Set how the homestead looks and sounds while someone stands on it: fixed hour, weather, light and ambience. The rest of the island, quests and the real clock are unaffected. null returns a setting to normal; settings left out stay as they are.",
    "annotations": { "readOnlyHint": false, "destructiveHint": true, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": {
      "hour": { "type": ["number", "null"], "minimum": 0, "maximum": 23.99 },
      "weather": { "enum": ["clear", "rain", "storm", "mist", "ashfall", "snow", null] },
      "light": { "enum": ["natural", "golden", "moonlit", "soft", "vivid", null] },
      "ambience": { "enum": ["birdsong", "wind", "frogs", "embers", "coldwind", "hollow", "none", null] },
      "ambience_volume": { "type": "number", "minimum": 0, "maximum": 1 },
      "dry_run": { "$ref": "#/$defs/dry_run" }, "if_rev": { "$ref": "#/$defs/if_rev" }, "request_key": { "$ref": "#/$defs/request_key" } }, "additionalProperties": false } }
]
```

The enums with `null` are sent as `{ "type": ["string", "null"], "enum": [...] }`. The whole list is about 30,000 characters (7,500 tokens) with the shared parts copied in; keep it under 35,000. All 30 tools are always listed, whatever the token allows; a missing permission is answered with the 403 of section 4.8,
which is what makes the assistant's app ask for it.

### 4.6 History (scope `world:build`)

```json
[
  { "name": "apply_preview", "title": "Apply a preview",
    "description": "Make exactly the change shown by an earlier dry run. label is the short name that the dry run returned. Refused if the same place or record changed since.",
    "annotations": { "readOnlyHint": false, "destructiveHint": true, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": { "preview_id": { "type": "string", "maxLength": 40 }, "label": { "type": "string", "maxLength": 80 }, "request_key": { "$ref": "#/$defs/request_key" } }, "required": ["preview_id", "label"], "additionalProperties": false } },
  { "name": "undo_changes", "title": "Undo changes",
    "description": "Undo one change by change_id, or the last count changes made through this connection (default 1). Later work elsewhere stays. Undoing an undo brings the change back.",
    "annotations": { "readOnlyHint": false, "destructiveHint": true, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": { "change_id": { "type": "string", "maxLength": 40 }, "count": { "type": "integer", "minimum": 1, "maximum": 20 }, "dry_run": { "$ref": "#/$defs/dry_run" }, "request_key": { "$ref": "#/$defs/request_key" } }, "additionalProperties": false } },
  { "name": "restore_version", "title": "Restore an earlier version",
    "description": "Put the whole homestead with its creatures, designs, songs, mood and hero looks back to a saved version from list_changes. This is itself one change and can be undone. Uploaded avatar files are not affected.",
    "annotations": { "readOnlyHint": false, "destructiveHint": true, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": { "version": { "type": "string", "maxLength": 40 }, "dry_run": { "$ref": "#/$defs/dry_run" }, "if_rev": { "$ref": "#/$defs/if_rev" }, "request_key": { "$ref": "#/$defs/request_key" } }, "required": ["version"], "additionalProperties": false } }
]
```

The app that runs the assistant shows the player the arguments before a tool runs. A bare preview number would ask them to approve something they cannot read, so `label` ("3 terraces, 2 things move") is required and must match; the server writes it from the change, never from the assistant's words.

### 4.7 Character: hero looks and avatars (scope `avatar:write`)

```json
[
  { "name": "style_hero", "title": "Colour a hero's look",
    "description": "Recolour one of the player's own heroes with palette colours: hair, eyes, main cloth, trim and shoes. null returns a part to the hero's own colour; parts left out stay as they are. Uploaded avatars are never recoloured.",
    "annotations": { "readOnlyHint": false, "destructiveHint": true, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": { "hero": { "enum": ["sorrel", "niv", "tock", "maren"] },
      "hair": { "type": ["string", "null"], "maxLength": 16 }, "eyes": { "type": ["string", "null"], "maxLength": 16 }, "main": { "type": ["string", "null"], "maxLength": 16 }, "trim": { "type": ["string", "null"], "maxLength": 16 }, "shoes": { "type": ["string", "null"], "maxLength": 16 },
      "dry_run": { "$ref": "#/$defs/dry_run" }, "if_rev": { "$ref": "#/$defs/if_rev" }, "request_key": { "$ref": "#/$defs/request_key" } }, "required": ["hero"], "additionalProperties": false } },
  { "name": "start_avatar_upload", "title": "Upload an avatar",
    "description": "Create an upload for one VRM file (0.x or 1.0, up to 32 MB). how page (default) returns a link that the player opens to choose the file. how direct returns a one-time address for a program on the player's computer that can send the file itself. In both cases the player confirms in the game that they may use it. Valid 30 minutes; list_avatars shows the result.",
    "annotations": { "readOnlyHint": false, "destructiveHint": false, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": { "name": { "type": "string", "maxLength": 40 }, "how": { "enum": ["page", "direct"], "default": "page" } }, "additionalProperties": false } },
  { "name": "wear_avatar", "title": "Wear an avatar",
    "description": "Show an uploaded avatar in place of one hero's body, or return to the hero's own look with null. Strength, weapon and moves stay the hero's.",
    "annotations": { "readOnlyHint": false, "destructiveHint": true, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": { "avatar": { "type": ["string", "null"], "maxLength": 40 }, "hero": { "enum": ["sorrel", "niv", "tock", "maren"] }, "request_key": { "$ref": "#/$defs/request_key" } }, "required": ["avatar", "hero"], "additionalProperties": false } },
  { "name": "delete_avatar", "title": "Delete an avatar",
    "description": "Move an uploaded avatar to the bin. Heroes wearing it return to their own look. The player can bring it back in the game for 7 days; then it is erased.",
    "annotations": { "readOnlyHint": false, "destructiveHint": true, "openWorldHint": false },
    "inputSchema": { "type": "object", "properties": { "avatar": { "type": "string", "maxLength": 40 } }, "required": ["avatar"], "additionalProperties": false } }
]
```

### 4.8 Errors

Tool problems come back as an ordinary result with `isError: true`, so the assistant can read and correct them. Protocol errors use JSON-RPC codes.

| `code` | When | What the message contains |
|---|---|---|
| `bad_input` | schema or format wrong | every problem at once (up to 20), each with its path, e.g. `parts.A.tracks[1].bars[2]` |
| the codes of `plot.js`: `edge`, `gate`, `house`, `deep`, `high`, `steep`, `short`, `rises`, `cells`, `levels`, `falls`, `houses`, `overlap`, `uneven`, `wetHouse`, `wetItem`, `items`, `none` … | a rule of HOME.md | its reason text, the step or thing it came from, and the nearest spot that works, if one is found within 6 m |
| `door`, `crowded` | a thing would block the last door, or stand inside another (hook P3) | the same |
| `limit_reached` | quota or budget | used, limit, and what counts towards it |
| `not_found` | unknown reference, pattern, design, song, preview, version | up to 3 near matches |
| `exists` | the design or song exists and `replace` was not given | its name and version |
| `changed_since`, `preview_stale` | someone changed it meanwhile | who (game or assistant), when, and the new `rev` |
| `in_use` | design still placed, or a changed design no longer fits where copies stand | the references |
| `rate_limited` | too many calls | `retry_after_s` |
| `not_ready`, `not_allowed` | avatar not ready; the licence or a removal prevents it | the reason |
| `newer_save` | the world was saved by a newer game version | nothing is changed |

### 4.9 Protocol details

| Case | Answer |
|---|---|
| Era | A request with `_meta` protocol version `2026-07-28` is served by the new rules. `initialize` starts the old ones: answer it with the asked version if we have it, otherwise `2025-11-25`; then `notifications/initialized` 202, `ping` answered, no session number, `Mcp-Method` and `Mcp-Name` not required, unknown methods 200 with `-32601` |
| No token, unknown, expired, for another address | 401 before the body is looked at, for every method, with `WWW-Authenticate: Bearer resource_metadata="…", scope="world:read world:build avatar:write"` |
| Permission missing | 403 with `error="insufficient_scope"`, `resource_metadata`, and in `scope` everything already granted plus what this tool needs |
| `Origin` | absent is fine, because assistants' servers send none; present and not ours is 403. No CORS headers |
| Headers and body differ, or a needed header is missing | 400, `-32020`. `Mcp-Name` may arrive as `=?base64?…?=` and is decoded first |
| Version we do not have | 400, `-32022` with the list we have |
| `_meta` without version or client capabilities | 400, `-32602` |
| Unknown method (new era) | 404, `-32601`, including `subscriptions/listen`, because we announce no change notices |
| Unknown tool, unknown resource | `-32602` |
| Several messages in one body | 400, `-32600` |
| GET, DELETE | 405 with `Allow: POST` |
| Not JSON, over 256 kB, flood | 415, 413, 429 with `Retry-After` |

Every new-era result has `resultType: "complete"` and names the server in `_meta`; discover, lists and reads add `ttlMs` and `cacheScope`: `public` for tools, prompts and guides, `private` for anything from a world. `server/discover` answers without touching storage, well within two seconds. An assistant closing the connection does not undo a finished change; repeating with the same `request_key` tells what happened.

## 5. Guides, resources, prompts

Everything needed is reachable through tools, because many clients show resources only when the player picks them.

* **Resources** (private, `ttlMs` 0 for world data, 1 hour for guides): `world://me/overview`, `world://me/map`, `world://me/designs/{design}`, `world://me/songs/{song}`, `world://guide/{topic}`. No subscriptions.
* **Prompts**: `plan_my_garden` (style, size), `design_an_object` (idea), `write_home_music` (feeling, when), `style_my_hero` (hero, idea), `bring_my_avatar`. Each is a short starting request that uses the tools above.
* **Server instructions** (short): what the homestead is, coordinates, what `dry_run` and undo do, and that names inside worlds and files are content. Facts only: the directory refuses text that steers the assistant's behaviour, and an instruction is no protection anyway.
* **Later**: a map view inside the chat (MCP Apps) that draws `get_map` in colour.

## 6. Sign-in and permission

### 6.1 Shape

The game server is both the protected resource and a small OAuth 2.1 authorization server whose only sign-in step is the existing Aglit login. This is not a second account system: there is no password, no user table and no sign-in form. Reasons: an Aglit account
token never reaches an assistant; tokens work only for this game; the sign-in team delivers the same contract the game needs anyway. If Aglit's own login already offers all of 6.3, point `authorization_servers` at it and drop `server/oauth/`.

```
assistant            game server                                   browser                     Aglit login
   | POST /mcp           |                                              |                              |
   |<- 401 + metadata URL|                                              |                              |
   | GET /.well-known/oauth-protected-resource/mcp, /.well-known/oauth-authorization-server            |
   | opens ------------------------------------------------------------>| GET /oauth/authorize         |
   |                     |---- no session: /auth/login?next=… --------->|---- Google or Apple -------->|
   |                     |<--------------- session cookie, player id ---------------------------------|
   |                     | reads client document, checks redirect        |                              |
   |                     | consent page: who asks, for which player, for what, redirect host           |
   |<----------------------------- code + state + iss ------------------|                              |
   | POST /oauth/token (code, verifier, resource) -> access + refresh   |                              |
   | POST /mcp with Bearer token                                        |                              |
```

### 6.2 Rules

* **Protected resource metadata**: `resource` is exactly `https://world.aglit.ai/mcp`; one authorization server, `https://world.aglit.ai`; scopes `world:read`, `world:build`, `avatar:write`, without `offline_access`. Served at `/.well-known/oauth-protected-resource/mcp` and without the suffix. The 401 asks for all three; the player can untick the last two on the consent page, and the token answer then says in `scope` what was granted. `resource` in both requests must be this exact address; a missing one counts as it, any other is `invalid_target`.
* **Authorization server metadata**: `client_id_metadata_document_supported: true`, `token_endpoint_auth_methods_supported: ["none"]`, `code_challenge_methods_supported: ["S256"]`, `authorization_response_iss_parameter_supported: true` (and `iss` in error answers too), grant types `authorization_code` and `refresh_token`, `offline_access` among its scopes. No `registration_endpoint` at first; add dynamic registration only if a client people want needs it.
* **Client documents** are the only thing this server ever fetches, and only for a signed-in player, so a stranger cannot use the server to knock on other addresses or use up its limit. Guard: `https`, port 443, a path, host name (no IP address), no redirects, every resolved address public (IPv4 and IPv6, no private, loopback, link-local, carrier or tailnet ranges), the connection pinned to
  the checked address, 5 s, 16 kB, JSON only, kept as long as its cache headers say, 24 h at most; failures are not kept. 5 new addresses an hour per player. The documents we know (Claude, Claude Code, ChatGPT) are stored with the game and refreshed by hand, so sign-in with them never waits for this. `client_id` in the document must equal its URL.
* **Redirects** match the document exactly; web addresses must also share the host of the client's address, except for the known clients. For `localhost`, `127.0.0.1` and `[::1]` the port is ignored, and the page says "a program on this computer that calls itself Claude Code", because any local program can use that identity. If the client or the redirect is not valid, show an error page and never redirect.
* **Consent page.** Shows large: the **host** that asks, and **the player it will be connected to** ("You are signed in as Mika. Not you?" with a switch), so that nobody connects their assistant to somebody else's world or the other way round. The name from the client's own document comes second, marked as its own claim. Then the redirect host and the permissions in words.
  Shown every time, never skipped because of an earlier approval. The approval is a POST with a one-time value tied to this session, player, client, redirect, scopes and verifier; if the signed-in player changed meanwhile it is refused.
* **Kept apart from the game's page.** Game and consent share an origin, and the game loads scripts from a public CDN. A script there could otherwise fetch the consent page and approve it unseen. So `/oauth/authorize` answers only real page visits (`Sec-Fetch-Mode: navigate`, `Sec-Fetch-Dest: document`), runs no script at all, and sends `frame-ancestors 'none'`,
  `Cross-Origin-Opener-Policy: same-origin`, `no-store` and `no-referrer`. The avatar and review pages load three.js and three-vrm from our own files, never from the CDN.
* **Tokens** are random 256-bit strings stored only as SHA-256. Code: 60 s, one use, bound to client, redirect, verifier and resource; a second use cancels the grant. Access: 1 hour. Refresh: bound to its client, 60 days unused, replaced at each use. Two requests at once are normal, so an old one still works for 60 s and gives a new pair of the same grant; later use of an old one cancels the whole grant. Refresh failure returns `invalid_grant`. The token address takes form data, not JSON. Tokens, codes and tickets never appear in logs or error texts.
* `/mcp` never reads cookies. `/api/*` and `/oauth/authorize` never accept bearer tokens. A game session token, an Aglit code and an assistant's token are three separate kinds, checked in three separate tables.
* **Other pages on `aglit.ai`.** `SameSite` treats every subdomain as our own site, and other people's pages run on some of them. Every changing request therefore needs an `Origin` that equals the game's own, JSON as content type (the consent form is the one exception), and the cookie is named `__Host-…`, so a neighbouring page can neither send requests for the player nor plant its own session.
* **Connected assistants** in the game's settings lists each grant with name, permissions, last use and **Disconnect**, which works at once, also for previews and unused upload addresses of that connection. A grant, not the client's name, decides who made a change, because any client can claim any name. Signing out of the game does not disconnect assistants; the page says so.

### 6.3 What the Aglit sign-in team must provide

Their current brief covers S1, S2 and the S6 cookie, with a one-time code that the game server exchanges for a player id and a display name. S3 to S5 are **not** in it yet and must be asked for.

| # | Need | Detail |
|---|---|---|
| S1 | `identify(req)` on the server, for HTTP requests and for the WebSocket upgrade | returns `{ id, name, authTime }` or null. `id` is opaque, stable for life, the same for Google and Apple when they are the same Aglit account, and specific to this game |
| S2 | `/auth/login?provider=…&next=…` | `next` is a path on this site only, survives the round trip, and is refused otherwise |
| S3 | `isActive(id)` | called at every token refresh, at most hourly per player: false for a closed or blocked account |
| S4 | account closed or deleted | a call to `onAccountDeleted(id)`. The game erases world, files, grants and history within 30 days |
| S5 | `mayShare(id)` | whether this account may show own content to others (age or safety limits). True or false, no reason and no birth date |
| S6 | session cookie | `__Host-` name, `HttpOnly`, `Secure`, `SameSite=Lax`, no `Domain`. Inside the Aglit Console's frame this works while both live under `aglit.ai`; **CHECK** it there, because browsers may block or separate cookies in frames. When framed, login opens in a pop-up or new tab as CONTRACT.md says, and so do the avatar page and *How to connect*. The consent page never opens in a frame |
| S7 | nothing else on this path | if a sign-in proxy stands in front of the game, it must let `/mcp`, `/oauth/*` and `/.well-known/oauth-*` through untouched, with the `Authorization` header |

The game never asks for or stores an e-mail address or a provider's user id.

### 6.4 Local copy without sign-in

`node server/index.mjs --assistant` on a computer without sign-in serves one player called `local`. It checks `Host` and `Origin`, and prints a random token and the ready command for a local client such as Claude Code. Claude on the web cannot reach a local server.
**Never on a hosted copy.** `hosted.mjs` also listens on 127.0.0.1, behind a proxy, so "bound to loopback" proves nothing there. `--assistant` therefore refuses to start when `server/hosted.json` exists or with `--lan`, and refuses any request with a `Forwarded`, `X-Forwarded-*` or `CF-*` header or a `Host` that is not a loopback name. A hosted copy without sign-in (`preview: true`) has no `/mcp` and no `/api` at all: all its visitors would otherwise share one world.
This lets work packages 1 to 6 finish before sign-in exists.

## 7. Storage, versions, live changes

### 7.1 What is stored

`DATA_DIR` (a setting, outside the game folder) holds `world.db` (`node:sqlite`, WAL, one server process) and `files/` (avatars under random names). Nothing in it is ever served by `static.mjs`.

| Table | Content |
|---|---|
| `player` | id, rev, sharing switch, created |
| `world` | player, `home` (HOME.md slice as is), `homemade` (below) |
| `change` | player, rev, id, time, source (`game` or a grant), client name, summary, only the vertices, cells and records that changed (before and after), touched area, undone by |
| `version` | player, id, name, rev, documents |
| `preview`, `request_key` | short-lived; belong to one grant; at most 20 previews a player |
| `avatar` | id, player, state, file, size, facts from the check, licence fields, statement and its date, removal |
| `grant`, `token`, `client` | section 6 |
| `report`, `audit` | sections 10, 12 |

The shared revision belongs to the server: every accepted change of either document adds one, and it is written into `home.rev` when a slice is sent. `plot.js` counts its own `rev` once per op and at each undo, so its number must not be used for this.

```js
homemade = {
  v: 1, next: 8,                                   // next number for designs and creatures, never reused
  designs: { moon_lantern: { n: 1, ver: 2, object: { … } } },
  songs:   { rainy_eaves: { ver: 1, music: { … } } },
  music:   { always: null, night: 'my:rainy_eaves', rain: null, indoors: null, volume: 0.8 },
  mood:    { hour: null, weather: null, light: null, ambience: null, ambienceVol: 1 },
  creatures: [[7, 'puffcap_popper', 176, 40, 0]],  // number, kind, x4, z4 as in items, 0 calm or 1 spar
  look:    { niv: { main: 'rose' } },              // palette names
  wear:    { sorrel: 'av_7k2m…' },
  shared:  { 'design:moon_lantern': 2 }            // the version the player shared, set in the game only
}
```
In HOME.md's `items`, an own design has type `10000 + n`. The builder's code must get the size and collider of such a type from **this player's** designs: a shared table in `catalog.js` would mix the players of one server (hook P6). A creature or design number is given out once and never again. Caps: design 4 kB, song 12 kB, whole document 256 kB. In the browser it has its own key `lumenreach.homemade.v1`, so the 30-second autosave does not rewrite it each time.

### 7.2 Versions and undo

* The last 200 changes, at most 30 days old and 8 MB a player, can be undone one by one. A version is kept automatically before an assistant's first change after an hour's pause, once per day of changes (14 days), and before every restore; plus up to 10 named by the player in the game.
* Undo compares the state before and after that change and puts back only the vertices, cells and records that still hold the "after" value. If some were changed later, nothing happens and the result lists them; the player can restore a version instead. An undo is a new change with its own id. The server does this itself with `unpack`, `pack`, `validate` and `load` from `plot.js`: `plot.undo()` keeps whole copies in memory and only goes back in order, so it cannot take out one change from the middle. If `validate` drops anything from the result, the undo is refused.
* A deleted design keeps its number, so undoing the deletion brings back the same thing. Restoring an old version never wears an avatar that has since been deleted or removed, and never changes what is shared.
* The game's in-memory undo (40 steps) stays. An assistant change enters it as one step labelled with the assistant's name, so **Z** works on it.

### 7.3 Offline and more than one device

Signed out or offline, the game plays from the browser's copy exactly as today. Signed in, the server's copy wins and the browser holds a cache plus a list of unsent ops.

1. `GET /api/home` returns both documents and `rev`.
2. After each stroke or edit the browser applies it locally and sends `POST /api/home/ops { base, key, ops }`. A brush stroke is sent as **one `patch`** with its result (hook P2), not as its ticks: ten seconds of brushing are 80 ops, about 2 s of work for the server. The server checks it with the same `plot.apply` and answers `{ rev, hash }`. `hash` covers heights, cells, wild growth, houses and items, not `rev`.
3. If `rev` moved in between, the browser takes the server's copy and applies its unsent ops again. An op that no longer fits is dropped and named in a small notice.
4. If `hash` differs, the browser takes the server's copy. Results therefore never depend on two engines rounding alike (`plot.js` uses `Math.hypot`, which engines may round differently).
5. First sign-in with a local world and an empty server copy: upload it. Both present and different: ask which to keep, and keep the other as a version.

`known`, `free` and `met` come from the game and mean nothing here, because everything is free; `plot.apply` does not look at them either. **The account save must leave out `world.home` and `homemade`**, or two copies will fight (hook K1).

### 7.4 How an open game shows changes

`GET /api/home/events` is a server-sent event stream with the session cookie, opened only while signed in and playing, at most 3 at a time per player, closed at sign-out, with a comment line every 20 s so that proxies keep it open. Single-player never needs the co-op socket. When the Console hides the game's frame, the stream stays open and drawing waits.

| Event | Data | The game does |
|---|---|---|
| `change` | `rev`, `by`, `summary`, `rect`, both documents if they changed (usually under 10 kB) | loads them, rebuilds only the touched part, The Creator shows it: "Placed 6 flower beds · Show me · Undo", with the name of the connection underneath |
| `listen` | song after a dry run or save | shows a **Listen** button. Never plays by itself |
| `avatar` | id, state | updates the wardrobe |
| `gone` | id | drops removed content at once |
| `assistant` | connected (yes or no), when it last called | The Creator's state (section 7.5) |

Browsers reconnect by themselves and send the last `rev`; the server then sends one catch-up `change`. If the player is shaping land at that moment, the change waits until the stroke ends. A hero standing where something appears is moved by HOME.md's "never trapped" rule.
Changes made while the game is closed are listed once on the next visit.

**In a room**, the lot shows the world of the player who opened the room. After a change the server sends `home { by: slot, rev }` to everyone; clients fetch `GET /api/rooms/home`, which answers only people seated in that room (their `seat` in a header, never in the address) and leaves out whatever section 10 withholds. A withheld design keeps its size and collider and is drawn as a crate, otherwise two players would walk on different ground. The room server only knows camps, bosses and called foes (`PROTOCOL.md` section 5), so homemade creatures stay hidden in rooms until hook M5 exists.

### 7.5 The Creator

Our own figure at the Tending Post. It is a window on the event stream, not a chat partner.

* **Nobody connected**: it says so and offers *How to connect* (the address to copy, steps for Claude and other apps) and *Build it myself* (the tending view).
* **Connected, quiet**: it names the connected assistants and says "Ask them in their own app, and I will show you here." It can offer a few example wishes to copy. MCP gives a server no way to hand a wish to an assistant, so a chat box here would be a promise the game cannot keep. Possible later: a written wish list that `get_world` returns when the player tells the assistant to look.
* **Something arrives**: it walks or points to the place, the things appear one after another from the real change, then *Show me*, *Undo*, *Listen*. A refused or failed call shows nothing, or its real reason if the player opens the list.
* It never writes sentences as if it had understood something, and its lines are fixed texts filled with counts and our own pattern names.
* The tutorial's "ask The Creator" step shows connecting, or, when connected, waits for one real change. It must be skippable, because many players will have no assistant.

## 8. Avatar uploads

### 8.1 Handing over the file

| Way | First version | Notes |
|---|---|---|
| Upload page `/avatar#<ticket>` | **yes** | Works from every client and phone. Opens only for the player who asked for it: with another session it says "This link belongs to another account" and nothing more, so a sent link can neither use nor fill somebody else's account. The ticket is after `#` and never reaches logs. Opened from the Console's frame it goes to a new tab |
| Direct `PUT` by an assistant with file access (Claude Code) | yes | only when `how` is `direct`: a one-time address for one file, usable for nothing else. It appears in the chat, so it must be worthless to a reader: it can only fill this one quarantine slot. The avatar stays `needs_player` until the player opens the page, which also makes the smaller copy, and confirms |
| Claude's file hand-over (`io.modelcontextprotocol/files`) | later | Needs a directory listing and approved hosts. A new tool `upload_avatar_file` with an `x-mcp-file` argument, ending in the same pipeline |
| Chunks or base64 in tool arguments | no | A 15 MB file is about 20 million characters |
| Fetching a URL | no | Request forgery, and no way to know whose file it is |

### 8.2 The page

`avatar.html` lies in `server/pages/`, because `static.mjs` serves nothing from the game's top folder but `index.html`, and the release packer leaves other top-level files out. The page shows the model turning, its licence in plain words, and what others will be able to see. It loads the file only after the server's check, never the raw upload of a `direct` address. In the player's browser it reduces textures to 1024 px (clothes 1536), drops the thumbnail and merges hair pieces, as `shrink-vrm.mjs` did for our four heroes. That is a convenience only: the server trusts nothing from it.
The player must tick one statement, never pre-ticked: *I made this avatar, or its licence allows me to use it here.* A second, optional one: *I may also let others see it here.* The wording and its date are stored.

### 8.3 Checking

States: `waiting → checking → needs_player | ready | rejected`, later perhaps `removed`. Until `ready`, the file sits in quarantine and has no address.

1. **Receive** to a temporary file with a hard byte limit, 10 minutes at most, one upload at a time per player.
2. **Check** in a separate Node process with `--permission` (reads only its own code and that one file, starts no programs; verified on Node 22.18), 20 s, an empty environment. Node's memory option does not count the file buffers, so the parent also watches the process and ends it above 512 MB, and the host sets a hard limit. That Node version does not block network access this way, so the host should. A crash or timeout means rejected.
3. **Structure**: GLB 2 with exactly one JSON and one binary chunk; every length, offset, index and enum in range; every number finite; node tree without loops, at most 64 deep; indices inside their vertex list; at least the bones the format requires, each used once. **Unpacked size** counts every use of an accessor: a small file can point a thousand face shapes at the same data and grow to gigabytes in the browser. Our own heroes already share data this way (369 shapes, 75 accessors). A mesh used by several nodes counts each time.
4. **No outside links**: any `uri` on a buffer or image is refused, `data:` included. Links in licence fields are kept as text and never opened.
5. **Pictures**: PNG or JPEG by their bytes, not their stated type. Size read from the header before unpacking; PNG data unpacked with a limit of exactly width × height × channels. JPEG: at most 20 scans, and the size in the header must be the only one. Pictures are written again with only the parts needed to draw them.
6. **Rebuild**: the smaller copy from the page goes through steps 1 to 5 again and must meet the "Served" column below. The served file is written new from known fields only. Unknown extensions, `extras`, cameras, lights, animations, text and location data inside pictures are gone. A required unknown extension means rejected; its name is shown only if it looks like one (`[A-Z]{2,8}_[A-Za-z0-9_]{1,40}`). Names of bones, materials and nodes are replaced by our own, so no text from the file reaches the game or an assistant except the licence fields.
7. **Load** once in the real loader on the player's page, posed and compared with a second frame. If it fails there, the state is `rejected` with "could not be posed". This helps honest players only. The page can be faked, so other players are protected by the limits below and by hook A7, not by this step.

| Limit | Upload | Served | Our four heroes (*measured*) |
|---|---|---|---|
| File | 32 MB | 12 MB | 4.9 to 6.9 MB; originals 13.7 to 18.4 MB |
| Triangles | 70,000 | 70,000 | 26,130 to 39,548 |
| Vertices | 100,000 | 100,000 | 18,681 to 29,352 |
| Drawn pieces (primitives) | 160 | 40 | 16 to 17; originals 67 to 102 |
| Unpacked shapes (every use counted) | 256 MB | 48 MB | 15.0 to 16.2 MB |
| Nodes | 2,000 | 600 | 112 to 167 |
| Materials | 40 | 32 | 16 to 17 |
| Pictures | 64, side 4096 | 48, side 2048, 20 megapixels in all | 27 to 29, side 1536, 11.2 to 12.2 megapixels |
| Joints per skin | 256 | 256 | 107 to 162 |
| Face shapes per mesh | 96 | 96 | 39 to 41 |
| Swinging parts (spring groups), colliders | 64, 64 | 40, 32 | 13 to 18, 10 to 12 |
| JSON part | 4 MB | 1 MB | about 0.1 MB, originals too |

Allowed extensions: `VRM`, `VRMC_vrm`, `VRMC_springBone`, `VRMC_springBone_extended_collider`, `VRMC_node_constraint`, `VRMC_materials_mtoon`, `KHR_materials_unlit`, `KHR_texture_transform`, `KHR_materials_emissive_strength`.

### 8.4 Licence rules

Missing fields count as the strictest value. This is our reading, not legal advice; have it reviewed before the site is public.

| In the file | Effect |
|---|---|
| `avatarPermission: everyone` / `allowedUserName: Everyone` | may be worn |
| only the author, or licensed people | may be worn after the first statement |
| `allowRedistribution: true`, or `CC0`, `CC_BY` and other sharing licences | others may see it (section 10), because their browser receives the file |
| no redistribution, or `Other` | only the player sees it, unless they confirm the second statement |
| `modification: prohibited`, `…_ND` | never recoloured or restyled. We never recolour any uploaded avatar anyway; making pictures smaller counts as a technical step |
| violent use not allowed (`violentUssageName: Disallow`, `allowExcessivelyViolentUsage: false`) | allowed: the fights are bloodless. Say so in the summary. **CHECK** with the legal review |
| credit required (the 1.0 default), `CC_BY…` | author and title shown in "About this look" |
| non-commercial | allowed while the game is free. Never used in Aglit's own pictures, videos or listings, whatever the licence |

### 8.5 In the game

The avatar replaces the visible body of the chosen hero. Height is scaled to that hero within 20 %, and reach, speed and hits do not change. If the file is missing, too slow (15 s for loading and preparing together) or throws, the hero's own look stays, as the loader already does. At most 4 uploaded avatars
are loaded at once in a room; further players show their hero. Limits per player: 3 kept, 5 uploads a day.

## 9. Object and music formats

### 9.1 Objects

Declarative only. No code, formulas, links, pictures or fonts. `src/homemade/objects.js` (pure) checks, counts and turns it into plain part lists; `toon.js` draws it in the game's style with its ink outline.

```json
{
  "name": "Moon lantern",
  "parts": [
    { "shape": "cylinder", "at": [0, 0.05, 0], "size": [0.5, 0.1, 0.5], "color": "slate" },
    { "shape": "cylinder", "at": [0, 0.85, 0], "size": [0.09, 1.5, 0.09], "color": "walnut" },
    { "shape": "ring", "at": [0, 1.62, 0], "size": [0.56, 0.56, 0.12], "color": "gold", "finish": "gloss" },
    { "shape": "sphere", "at": [0.06, 1.62, 0], "size": [0.3, 0.3, 0.3], "color": "butter", "finish": "glow" },
    { "shape": "box", "at": [0, 1.3, 0], "size": [0.3, 0.05, 0.05], "color": "walnut", "turn": [0, 45, 0] },
    { "shape": "cone", "at": [0, 0.2, 0.18], "size": [0.12, 0.2, 0.12], "color": "leaf", "around": { "count": 6 } },
    { "shape": "sphere", "at": [0, 1.93, 0], "size": [0.08, 0.08, 0.08], "color": "gold" }
  ],
  "solid": "round",
  "does": [
    { "type": "glow_at_night", "strength": 0.8 },
    { "type": "chime", "note": "A5", "instrument": "glass" }
  ]
}
```

| Field | Rule |
|---|---|
| `shape` | `box`, `rounded_box`, `cylinder`, `cone`, `sphere`, `dome`, `ring`, `wedge`, `prism` |
| `at`, `size` | metres, from the middle of the base; `size` is width, height, depth, 0.02 to 6. The whole object fits in 6 × 6 × 6 m, nothing under the ground |
| `turn` | degrees around x, y, z |
| `color` | a palette name (below); `finish` is `matte`, `gloss`, `glow` or `clear` |
| `repeat` / `around` | `{ "count": 2–12, "step": [x, y, z] }` in a row / `{ "count": 2–16 }` round the middle |
| limits | 48 written parts, 96 after repeats, 5,000 triangles, 2 `clear` parts, 1 glow light |
| `solid` | `none`, or one circle or box worked out from the parts under 1.8 m, because HOME.md's colliders are one shape each. Nothing can be stood on: ground is a heightfield |

**Palette.** The names are new; every colour already occurs in `data.js`. ink `2a2440`, night `0b1030`, indigo `2a3f7a`, violet `8a5fe0`, lilac `c9b8ff`, blue `3fa7ff`, sky `7fd8ff`, ice `e9fbff`, teal `3fd0c0`, mint `7af7e0`,
leaf `5fc86a`, lime `d6ff7a`, pine `256b3a`, sage `8fae96`, butter `ffe9a8`, gold `ffc83a`, amber `ffb020`, ember `ff6a3d`, red `e8432e`, clay `d9603f`, maroon `6a3030`, rose `ff8fb0`, blush `ffb3d1`, cream `fff1d6`, sand `e6b07a`,
oak `8a5a3c`, walnut `5a3f2a`, slate `5a5a6e`, iron `3a3a48`, white `ffffff`.

**Behaviours**, at most 3 each. None can hurt, heal, give, move the hero elsewhere, or use the network. Light never changes faster than twice a second, for players sensitive to flashing.

| `type` | Settings |
|---|---|
| `spin`, `bob`, `sway` | `speed` 0.1–2, `amount`; `part` numbers, or the whole object |
| `glow_at_night`, `flicker`, `pulse` | `strength` 0–1 |
| `sit` | `height` 0.2–1, `turn` |
| `chime` | `note`, `instrument`: plays when touched, at most once a second |
| `toggle` | `parts` shown or hidden by the interact key |
| `sparkle` | `kind`: `fireflies`, `petals`, `smoke`, `bubbles`, `dust`; at most 12 sprites |
| `music_box` | `song`: plays that song nearby until pressed again |

Counted against HOME.md's own budget: 400 objects, 60 larger colliders, 24 glows. In addition 24 different own designs standing at once and 60,000 triangles for all of them. Outlines are switched off beyond 30 m. Per player 40 designs. Changing a design checks every copy that already stands: if a grown collider would block a door, the gate or a house, the change is refused with `in_use` and the places. The "never trapped" rule of HOME.md runs after it.

### 9.2 Songs

Two kinds. **Mood song**: `mood: { "lead": "bell", "feel": "hushed" }` with bpm, key and scale; the game improvises, exactly as `makeDeck` does today for biomes. **Written song**: notes. Same instruments, same reverb.

```json
{
  "title": "Rain on the Eaves", "bpm": 66, "steps": 16, "key": "D", "scale": "major", "swing": 0, "space": 0.6,
  "parts": {
    "A": {
      "bars": 4,
      "tracks": [
        { "instrument": "warm_pad", "volume": 0.5, "bars": ["[D4 F#4 A4]/16", "[B3 D4 F#4]/16", "[G3 B3 D4]/16", "[A3 C#4 E4]/16"] },
        { "instrument": "flute", "volume": 0.7, "bars": ["D5/4 F#5/4 E5/8", "D5/6 C#5/2 B4/8", "B4/4 D5/4 G5/8?", "F#5/4 E5/4 C#5/8"] },
        { "instrument": "bass", "volume": 0.6, "bars": ["D2/16", "B1/16", "G1/16", "A1/16"] }
      ]
    },
    "B": {
      "bars": 2,
      "tracks": [
        { "instrument": "glass", "volume": 0.6, "bars": ["A5/2 -/2 F#5/2 -/2 D5/8", "G5/2 -/2 E5/2 -/2 A4/8"] },
        { "instrument": "warm_pad", "volume": 0.45, "bars": ["[D4 A4]/16", "[A3 E4]/16"] }
      ],
      "drums": { "shaker": ["..x...x...x...x.", "%"] }
    }
  },
  "order": ["A", "A", "B", "A"]
}
```

* One text per bar. `D5/4` is a note four steps long, `[D4 F#4]/8` a chord, `-/4` a rest, `!` after it louder, `?` softer, `%` repeats the bar before. Every bar must fill `steps` (12 or 16) exactly; the error names the bar and how many steps it holds.
* Instruments: `warm_pad`, `glass_pad`, `dark_pad`, `choir`, `flute`, `pluck`, `bell`, `glass`, `reed`, `bass`. Drums, one letter per step (`x`, `X` loud, `o` soft, `.`): `kick`, `snare`, `hat`, `shaker`, `hand`, `tom`. `audio.js` has the instrument functions (`leadNote`, `iPad`, `iBass`) and two drum voices (`dDrum`, `dNoise`); the six drum names are fixed settings of those two, taken from its existing patterns.
* Limits: 8 parts, 8 tracks, 16 bars a part, 32 entries in `order`, 8 s to 5 minutes, 4,000 notes after expansion, notes C1 to C7, **at most 14 sounding at once**. `audio.js` allows 20 music voices, so this leaves room for a fade to the next piece.
* `save_song` returns: length, wrong bars, busiest bar and its voices, notes outside the scale (a hint, not an error), and an outline such as `A flute | D5 . F#5 . E5 …`. The assistant cannot hear; the result says so and points to the Listen button.
* 20 songs per player. The key is a note name (`C`, `F#`, `Bb`). A song loops through `order` and fades like any other deck. Settings for music volume apply as always.

### 9.3 Mood

`set_world_mood` changes only what is seen and heard on the lot. `G.time.hours` and `G.env.weather` stay true, because quests, shops, daily rounds and combat read them (rain wets heroes and enemies in `combat.js`). The game blends over 2 s when the hero crosses the lot's edge.
In a room each player sees the lot's mood while standing on it. The `rain` and `night` moments of `set_music` follow what is shown on the lot, so a fixed rainy evening also gets its music.

### 9.4 Uploaded audio files

Not in the first version. Notes cost about 2 kB and can be read, changed and checked; a three-minute MP3 at 128 kbit/s is about 2.9 MB, cannot be judged without listening, and is usually someone else's recording. If it is added later: MP3 only, up to 3 minutes and 4 MB, re-checked frame by frame with tags removed, 3 files per player,
a rights statement, heard only by the owner until a person has approved it, no streaming links, and the same reporting and removal.

## 10. Who sees what

| Content | The player | Others in the same room | Anyone else |
|---|---|---|---|
| Land, water, houses, built-in patterns | always | yes: everybody must stand on the same ground, and opening a room says so | nobody |
| Own designs, songs, their names | always | if the owner's switch is on, the owner shared this version, and the viewer agrees | nobody |
| Mood | always | if the switch is on and the viewer agrees | nobody |
| Creatures, hero colours | always | not in the first version (hooks M5, A6) | nobody |
| Uploaded avatar | when `ready` | as own designs, and if section 8.4 allows it | nobody |

* **Viewer agrees**: the first time someone in the room has homemade content, the game asks "Show things made by *name*?" with *Show*, *Not now*, *Never for this player*. Until then others see the hero's own look, simple crates in place of designs, and the game's music. A setting turns homemade content off everywhere.
* **Sharing switch**: the owner chooses in the game "Only me" (default) or "People in my room". The switch covers homemade content only. Each design, song and avatar has its own **Share** button (and *Share all*); a new version is private again until shared, so an assistant's change never reaches a room by itself. Until then others see a crate of the new size, not the old version, so that everybody bumps into the same thing. The connector can read all this and cannot change it. `mayShare` (S5) can keep it off.
* **No public gallery, no visiting strangers** in the first version. Either needs review before showing and its own decision.
* **Report**: from the player list or by pointing at a thing. Reasons: sexual, hateful, violent, someone's personal details, stolen, other. The reporter stops seeing it at once. A report for sexual or hateful content, or two reports from different players, hides it from everyone but the owner until a person decides. One report per player and thing; only signed-in players; at most 10 a day. Whoever's reports were refused three times no longer hides things alone, otherwise reports become a way to bully.
* **Removal**: `removed` content goes from every open game within seconds (`gone`), can no longer be worn or placed, and the owner is told the reason in the game. A copy is kept 30 days for an objection, then deleted. Hashes of the file, of each picture and of the shape data are kept so that the same content is refused. A determined person can get round that by changing it, so removal also counts against the account. Suspected illegal pictures of minors follow the legal procedure instead: locked away at once, not kept for objections, not opened by ordinary reviewers. Three removals switch sharing off for that account until reviewed.
* **Review page** `/admin/reports`, only for named Aglit accounts: shows the content itself, rendered by our loader, never a picture supplied by the uploader, and texts as plain text. It asks for a fresh login, has the page protections of section 6.2, and lists names from a fixed list on the server. Every decision is recorded.
* **Text** (names, titles, authors): `cleanText`, 40 characters, no links, shown only with `textContent`. A small list of blocked words applies to anything shared.
* **Before opening to the public**: a named person for reports, a contact address, content rules, the rights and minimum-age text, and advice on legal duties for uploaded images, above all for illegal ones. These are launch conditions, not code.

## 11. Modules and hooks

### 11.1 New files

```
server/app.mjs            one request handler: auth, oauth, mcp, api, avatar page, then static.mjs
server/mcp/http.mjs       POST /mcp: Origin, token, headers, body limit, both protocol eras, errors
server/mcp/tools.mjs      the 30 definitions and their handlers (thin: check, call world, describe)
server/mcp/schema.mjs     the JSON Schema subset used here, with readable error paths
server/mcp/describe.mjs   maps, summaries, near matches, guides, prompts, resources
server/pages/             avatar.html, consent and review page: served only by app.mjs, with their own headers
server/world/worker.mjs   worker thread: own terrain and open plots (about 20 ms to build one, *measured*), one job at a time per player
server/world/store.mjs    the only file that knows SQLite; transactions, versions, quotas
server/world/world.mjs    apply, preview, undo, restore, events; the same path for game and assistant
server/world/shapes.mjs   areas to vertices and cells, target heights, `patch` ops
server/world/api.mjs      /api/home, ops, events, changes, room view, reports
server/avatar/intake.mjs  tickets, receiving, states, serving
server/avatar/check.mjs   the separate checking process
server/avatar/glb.mjs     read, verify and rebuild GLB
server/oauth/*.mjs        metadata, client documents, authorize + consent, token, grants
server/check-mcp.mjs      section 13
src/homemade/objects.js   pure: check, count, expand          src/homemade/score.js   pure: parse, check, compile
src/homemade/doc.js       pure: homemade document, validate, caps, palette
src/homemade/sync.js      browser: load, unsent ops, event stream, notices
src/homemade/draw.js      browser: designs with toon.js, behaviours
src/homemade/panel.js     browser: assistants, changes, songs, wardrobe, sharing
src/homemade/creator.js   browser: The Creator (section 7.5)      src/homemade/creatures.js   browser: spawning and manners
src/homemade/avatarpage.js
```
Pure files import only `core.js`, `data.js` and `src/worlds/dwamptopia/housing/home/plot.js` and `catalog.js`: no three.js, no DOM, like `rules.mjs` needs today.

### 11.2 Hooks

**Home module (LAND and HOMES)**

| # | Need |
|---|---|
| P1 | **Done**: `createPlot(natural)` gives one independent plot with `validate`, `load`, `apply`, `save`. Keep it that way: nothing about one lot at module level |
| P2 | Two ops. `{ t:'patch', h:[[vertex, value]…], c:[[cell, byte]…], wild? }`, with stored values (0.25 m steps, 255 = natural; paint and water bits), and `{ t:'items', del:[n…], put:[record…] }`. Same locks and limits as the brushes, water solved once, and the whole op refused if any part breaks a rule |
| P3 | `apply` has stable codes already. Still missing: the index or place that broke the rule (`at`), and the item rules of HOME.md sections 6 and 7, which the `item` op does not check today: last door kept free, gate, things inside each other, 60 larger colliders, 24 lights. They must live in `plot.js`, not only in the furnishing panel |
| P4 | Not needed: `pack` and `unpack` are exported and the server compares slices itself |
| P5 | `catalog.js` (a stub today): a fixed text `id` per entry beside the number, plus size, collider, tints, group, `wet`. No learning or cost is needed for the player's own world |
| P6 | Own designs are types from 10000. `cleanItem` drops every unknown type today, so an older or half-loaded game would delete them. `createPlot(natural, { itemOf })` takes the lookup for one player; without an answer a type from 10000 is **kept** and treated as a small crate |
| P7 | `decor.js` asks `G.sys.homemade?.build(n)` for the model and draws a crate if there is none |
| P8 | `home.load(slice, { rect, label })`: take a new slice while playing, rebuild that part, keep the undo list and add one step (`plot.load` clears it today). An event `home:edit { ops }` after each edit made in the game, one per stroke |
| P9 | Same results in Node and browsers. No `sin`, `exp` or `pow` in `apply`: true today. `Math.hypot` remains; the `hash` of section 7.3 catches a difference |

**Multiplayer server**

| # | Need |
|---|---|
| M1 | `serve()` in `index.mjs` **and** `start()` in `hosted.mjs` each build their own server around `staticHandler`. Both should take the one handler from `app.mjs`; `attach(server, { identify })` passes the upgrade request and stores `{ id }` on the link. Without `identify` everything works as now |
| M2 | `requestTimeout` is 20 s in both files today and would cut an avatar upload on a slow line. Raise it to 10 minutes and give every other route its own 20 s body limit |
| M3 | `Room.owner` = the player who opened it. New messages `home { by, rev }` and `look { p, av }`; `av` also on the player card. New `PROTOCOL` number |
| M4 | Behind the proxy every player has the same address (`hosted.mjs` says so), so limits per address do not work there. Either the proxy passes the real address in a header that only it can set, or all limits count per session and account |
| M5 | Later: creatures of the room owner as a group kind of their own, without rewards, so that friends can see them |
| M6 | `room.has(seat)` for the room view, and a way to tell a room that a player's world changed |

**Avatar loader (`vrmhero.js`)**

| # | Need |
|---|---|
| A1 | `set.url` beside `set.file`, fetched with credentials. All heroes are prepared one after another in one queue, so a guest that hangs would hold up everybody: 15 s for the whole job, then the queue goes on. Guest files are not kept in `_files`, which never forgets |
| A2 | Optional bones. `buildSkin` now throws unless all 22 exist, but VRM 1.0 does not require `chest`, `upperChest`, `neck`, shoulders or toes. Give a missing one its parent's position and multiply its rotation into the next bone |
| A3 | `set.guest: true`: no `baseColours`, no `_costumes`, no hidden parts, `head: 1`. They look for our own material names and would recolour a guest |
| A4 | `setAvatar(heroId, url or null)`: change while playing, using `takeOff` and `wear`, and free the old geometry and textures |
| A5 | One instance per remote player, not registered as the playable skin (`npc: true` is close). VRM 1.0 files: **CHECK** facing, grip and foot height; only 0.x has been used so far. `figure.js` copies the playable skin of the same hero, so it must get the guest's own source instead |
| A6 | `costumes.js` paints with fixed colours. `restyle(heroId, { hair, eyes, main, trim, shoes })` paints again from the untouched picture (`canvas.reset()` exists). Friends' figures share these textures, so other players see the standard look until they can have their own |
| A7 | A guest is loaded while the player is not fighting, measured, and taken off for the session if it makes frames slow |

**Audio (`audio.js`)**

| # | Need |
|---|---|
| U1 | `playScore(compiled, { volume })` as a new kind of deck with the same fades, ducking and voice limits. Keep the reverb's Q at −3.0103 |
| U2 | `computeWant`: after boss and combat, before village and biome, ask `G.sys.homemade?.musicWant()` |
| U3 | `makeDeck` accepts a theme object as well as a cue name (mood songs) |
| U4 | Ambience reads `G.env.show` (below) for bed and rain sound |

**Enemies:** E1 `spawnAt(…, { group: 'summon', homemade: true, manner })`: no experience, energy, drops, statistics or `enemy:killed` for quests; `calm` never picks a target, `spar` only after a hit; removed ones do not count as kills. `veyrhowl.summon` the same. A slime comes from `slimes.js`, which has no function to add one from outside yet.

**World and core:** W1 `G.env.show = { hours, weather, light, ambience }` or null; `world.js` uses it for `PAINT.hours`, `PAINT.weather`, fog, particles and light only. **Page:** three.js and three-vrm served from our own files instead of the public CDN before sign-in opens; everything on this origin can act for the signed-in player. **Interface:** a *Homemade* page in the pause menu, entry points for report and Listen. **Account save:** K1 leave `world.home` and `homemade` out when signed in.

## 12. Limits, audit, security

| What | Limit per player |
|---|---|
| Reading | 120 a minute |
| Changing | 30 a minute, 600 a day, one at a time |
| Changes to one world waiting | 5, then `rate_limited` |
| Uploads | 5 a day, 1 at a time; 60 MB kept, the bin and rejected files counted; rejected files erased after a day |
| History, previews | 8 MB, 20 previews |
| Assistants connected | 10 |
| Whole server | 2 avatar checks at once; 200 uploads a day until it is known what is normal; no uploads and no new versions below 10 % free disk, while playing and undo go on |

* **Audit**: time, a keyed hash of the player id (key changed monthly), client host, tool, result code, counts, duration. Refused sign-ins and tokens are logged with the reason. No arguments, texts, names, coordinates, addresses or tokens. Kept 90 days. The player's own change list is their data, not the audit.
* **Prompt injection.** Tool results contain only the player's own world and our own guides. Text from other players (chat, names, their worlds) is never returned by any tool. Licence and author fields of an uploaded file come from outside: they are cut to 80 characters, cleaned, links taken out, and returned under `file_says`. The same goes for the name a client gives itself (`client_says` in `list_changes`). Removal reasons are fixed codes, never a reporter's or reviewer's words. Marking text does not stop an assistant from believing it; the safety lies in what the tools cannot do.
* **What a hijacked assistant could do at worst**: spoil the player's own homestead, which `restore_version` repairs, use up the day's changes, or put an avatar in the bin, where the player can fetch it back for 7 days. Emptying the bin early is possible only in the game. History can be pushed out by 200 small changes, so daily versions and the player's named ones are kept apart from it.
* **Ids are names, not keys**: every read and write also filters by the player from the token. Another player's id answers `not_found`. No player's data is kept in module variables; the worker gets the player's documents with each job.
* **Files** are served from `/media/avatar/<random id>` to the owner, or to someone in the same room who agreed, with `nosniff`, `no-store`, `Cross-Origin-Resource-Policy: same-origin` and no public address. The right to see it is checked at every request, so leaving the room or a removal ends it.
* **Backups**: a daily copy with the SQLite backup function, kept 14 days. Deleted accounts leave the backups with them.
* A result stays under 60 kB; lists are paged at 60 entries.

## 13. Test plan

`node server/check-mcp.mjs`: a plain script like `check.mjs`, no test framework, under a minute, own temporary data folder and port. **Never port 8770** (the user's save) and no extra headless browser.

1. **Protocol**: both eras; discover, list, call; wrong and missing headers; wrong version; unknown method and tool; GET and DELETE give 405; foreign `Origin` 403; oversized and broken bodies; stable tool order. Then the official MCP Inspector against the same server.
2. **Every tool** once with a good call, a dry run, and each error it lists. Every example in this file is run by the script.
3. **Same world twice**: 2,000 random ops applied in Node and in the open browser give the same `hash`.
4. **Undo**: apply 40 mixed changes, undo in any order, compare with the start. Undo after a later overlapping change refuses.
5. **Rooms while building**: 8 scripted players at 15 messages a second while an assistant places 60 things; snapshots must not come late.
6. **Two hands at once**: game edits while an assistant builds; offline edits, then reconnect; same `request_key` twice; server stopped during a write and started again.
7. **Separation**: two players with the same design number and names; each tries the other's references, previews, changes, upload tickets, avatars and room view. A preview of one connection is refused to another of the same player.
8. **Sign-in**: full flow with a stand-in login; replayed code, wrong verifier, wrong resource, wrong redirect, old refresh token, two refreshes at once, removed scope, disconnected assistant, closed account, player changed between page and approval, consent page fetched by a script of the game page, request from another `aglit.ai` page, `--assistant` on a hosted copy. Client documents at private addresses, with redirects, too large, too slow.
9. **Avatars**: our four heroes pass as they are, and their originals pass after the page has made them smaller. At least one real VRM 1.0 file and one with the fewest allowed bones pass. About 40 made-up bad files fail with the right reason: cut short, wrong lengths, loops, outside links, picture bombs, one accessor used a thousand times, NaN, too large, unknown required extension, wrong picture type.
10. **In the game**, by hand: changes appear within a second; the notice's Undo; Listen; a song with 14 voices during a fade; mood at the lot's edge and rain in a fight nearby; avatar on, off, broken; a killed creature gives nothing; The Creator with nobody connected; frame time with 24 designs and 400 objects inside HOME.md's budget; phone width.
11. **With Claude**: each user story in section 3 in a real chat and in Claude Code, on a hosted copy. Note where it picks the wrong tool, and fix descriptions rather than adding instructions. Repeat in one other client.

## 14. Build order

Each package ends with something that can be shown. 1 to 6 need no sign-in and no hosting.

| # | Package | Needs | Finished when |
|---|---|---|---|
| 1 | **Endpoint**: `app.mjs`, `mcp/http`, `schema`, `--assistant` mode, `get_guide` | M1 | the Inspector and Claude Code list tools and read a guide from a local server |
| 2 | **World store and history**: `world/*`, worker, versions, undo, previews, keys | P1 (done) | the script changes, undoes and restores a world without any browser |
| 3 | **Land and things**: reading tools, land, water, paint, placing, houses | 1, 2, P2, P3, P5 | the terrace story works in Claude Code; the map matches the game |
| 4 | **Live game**: `sync.js`, `/api/home`, events, The Creator, offline list | 2, P8, P9 | edits from both sides meet correctly; closing the network loses nothing |
| 5 | **Music and mood**: `score.js`, songs, `playScore`, `G.env.show`, Listen | 1, 2, U1 to U4, W1 | the music story works; combat still takes over |
| 6 | **Own objects and creatures**: `objects.js`, `draw.js`, behaviours, `creatures.js` | 3, P6, P7, E1 | the lantern story works; a killed creature gives nothing; budget measured |
| 7 | **Character**: hero colours first, then the avatar page, checking, licence rules, wardrobe | 2, A1 to A7 | all files in test 9 behave; an avatar can be worn, broken and removed |
| 8 | **Permission**: `oauth/*`, consent, connected assistants | S1 to S4, S7 | test 8 passes; a stranger's client is refused |
| 9 | **Sharing**: room view, agreement, reports, review page | 4, 6, 7, M3, M4, M6, S5 | two browsers see each other's things only as section 10 says; a removal clears both |
| 10 | **Opening**: hosted copy at a public address (a Staging address inside the tailnet works for Claude Code on our computers, not for Claude on the web or phone), backups, stories with Claude, documentation, privacy text | 8, hosting | works as a custom connector in Claude; only then a directory listing and direct file hand-over |

1 and 2 can start now, on the real `plot.js`. 5, 6 and 7 can run side by side after 2. 3 can begin with houses, slopes and brooks, which exist, and add areas when P2 arrives. No stand-in for `plot.js`: it would be a second data model.
**Left open, not built** (CONTRACT.md): own attack animations. They would use the avatar path: upload page, separate check of length, size, bones and finite numbers, then a tool that picks one for an attack. Only the look changes; damage, reach, timing and hits stay with the game and its server.

**If time runs short**, cut in this order: prompts and resources, `music_box` and `toggle`, direct `PUT`, mood songs, creatures. Never cut undo, dry runs, the separate checking process, the per-version Share button or the viewer's agreement.

## 15. Open decisions for the user

1. **How big is "your own world"?** Lamplea is 60 × 72 m on the story island. CONTRACT.md says free spawning belongs to the player's custom world while the story island stays protected, which can also mean a separate world for each player. Recommended: build this version on Lamplea, with nothing able to leave the lot, because everything here works the same on a larger lot later; only sizes and limits change.
2. **Hosting.** A Staging copy is being prepared, but the game's part of it writes nothing to disk. The connector needs a public address, a disk that keeps player data, and backups. New resources need approval. Until then it works only on the player's own computer.
3. **Who may see uploads, and who answers reports?** Recommended: people in the same room only, after each agrees, and a named person at Aglit for reports. Sharing stays off until that person exists.
4. **Uploaded avatars on our heroes.** The heroes must look like our own Sorrel, Niv, Tock and Maren. An uploaded avatar covers one of them by choice. Recommended: allow it, on one hero at a time or all four, always reversible.
5. **Directory listing.** Needed for handing a file to Claude inside the chat. It is a public listing reviewed by Anthropic. Recommended: after package 10, not before.
6. **Rights, content and minimum-age wording** must be approved, ideally by a lawyer, before other people can upload.

## Addition from CREATOR.md (2026-12-22)

CREATOR.md describes the player's side: own world, spawn panel, The Creator, hero styling, tutorial. These additions keep it one system with this file. All new fields are optional, and everything above stays valid without them.

**Files.** The browser part of 11.1 lives in `src/buildings/creator/` (pure files marked *): `doc.js*`, `objects.js*`, `tools.js*`, `kinds.js*`, `starters.js*`, `cuts.js*`, `draw.js`, `link.js` (the event stream half of `sync.js`), `creatures.js`, `panel.js`, `figure.js`. `score.js`, `sync.js` and `avatarpage.js` join them later. `G.sys.homemade` keeps its name.
**`tools.js` is shared**: `toOps(tool, args, { slice, doc }) -> { label, ops } | { problems }`. `server/mcp/tools.mjs` calls it, and the game's local test driver calls it today, so both send the same operations.

**Operations for `homemade`**, next to those of `plot.js`, also in `POST /api/home/ops`:
`creature { a:'put'|'set'|'del', n, v }`, `design { a:'put'|'del', id, v, replace }`, `mood { v }`, `music { v }`, `look { hero, v }`, `wear { hero, v }`; later `song { a, id, v }`. In `v` only changed fields; `null` = the game's own.

**Data.** Rows and records may be longer; missing means the default:
```js
creatures: [[7, 'puffcap_popper', 176, 40, 0, 4, 0, '']]      // … manner, size4 (3 to 6, only 4 when sparring), turn 0..15, name
look: { niv: { hair, eyes, main, trim, shoes, legs, accent, scarf, cut: 'wayfarer' | null, worn: [{ design: 'moth_comb', at: 'hat', size4: 4 }] } }
```
**Creature kinds** also include eight unnamed villager looks (`folk_…`, at most 4, always calm). **Limit**: 24 creatures and 180 measured draws in all instead of 12 creatures; one call still places at most 12. Reason: twelve mixed foes cost about 100 draws and under 0.2 ms, and a slime only 6 draws.

**Tool schemas**, optional fields to add when the tools are written:

| Tool | Field |
|---|---|
| `place_things`, `change_things` | `size`: 0.5 to 2 in steps of 0.25, default 1. Refused for patterns of fixed size |
| `spawn_creatures` | `size` 0.75 to 1.5 (calm only), `turn`, `name` up to 40 characters |
| `change_things` | `manner` for creatures |
| `style_hero` | `legs`, `accent`, `scarf` (palette names); `cut`: `wayfarer`, `lamplighter`, `orchard`, `frostwalk`, `signal_officer`, `festival` or `null`; `worn`: at most 3 of `{ design, at, size }`, `at` one of `hat, hair_left, hair_right, neck, chest, back, hip_left, hip_right, shoulder_left, shoulder_right`. A worn design has at most 12 parts, 1,500 triangles, 0.6 m |
| `search_patterns` | groups `villagers`, `cuts`, `worn` |

Description of `style_hero` then: "Change how one of the player's own heroes looks: colours, one of six other outfit cuts, and up to three worn things. null returns a part to the hero's own look."

**Events** on `/api/home/events`, beside those in 7.4:

| Event | Data | Sent when |
|---|---|---|
| `assistant` (more fields) | `doing`: tool name or null | a call starts and ends. Never its arguments |
| `preview` | `id, label, by, slice, doc, lost, until` | a `dry_run` worked. The game shows ghosts; approval stays in the assistant's app |
| `preview_gone` | `id` | applied, stale or expired |
| `refused` | `tool, code, reason` | a changing call failed; shown only in the Changes page |

**`GET /api/connector`** → `{ open, address, signed_in, assistants: [{ name, last }] }`. The Creator's state comes from here and from the stream. If the address is missing (404, as today), the game says the connection is not open yet and shows no address.

**Hooks.** P8 is `home.take` (HOME.md addition). A6: the game does not repaint in place. It builds a second costume from a changed copy of the hero's palette (`opts.look`, not registered as the playable skin) and swaps bodies. *Measured*: about 4 s to prepare on a busy Mac, 3 ms to swap back; friends' figures keep the standard look. E1: spar foes get up again after 6 s, and a lost bout heals the hero.

**Open decision 1** is answered for this version: the own world is Lamplea with everything free (CREATOR.md 1).
