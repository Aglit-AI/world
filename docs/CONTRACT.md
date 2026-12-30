> **DECISIONS THAT OVERRIDE OLDER TEXT AND BRIEFS (2026-12-22)**
> * **Continuous movement (2026-12-27)** Only explicit, player-confirmed travel in Maps may teleport the player. All other interactions must preserve continuous movement, including interiors, exits, elevators, mounts, journal, parties, artwork and streamed updates. Never snap, skip floors, or mask a relocation with a fade. Other destination links may focus Maps for review. Verify both directions through each connected route.
> * The user asked for the VRM anime heroes in this game. Keep `src/characters/`, `assets/anime/` and the import-map entries for
>   `three/addons/` and `@pixiv/three-vrm`. Any "all art procedural" or "no addons" rule no longer applies to them.
>   Only one copy of three may load; a failed VRM load falls back to the code-built figure; the heroes must be visibly
>   restyled as our own Sorrel, Niv, Tock and Maren.
> * `src/mechanics/systems/` and the hunt files (`huntdata.js`, `beasts.js`, `hunt.js`) are deliberate work in progress. Do not remove them.
> * `audio.js`: keep the reverb damping Q of -3.0103 (it stops a feedback loop that grew without limit).
> * WORLD LOOK: the user prefers the lab island (`../charlab/world/`: terrain.js, scenery.js, sky.js) to this game's world. Its
>   look is the target here: bring over its ground painting, scenery density, tree and rock shapes, sky and light, keeping this
>   game's own map, heights, colliders, quests and biomes. The lab stays as a test page and is not the place for new game features.
> * TITLE AND ACCOUNTS (user, 2026-12-22): no Continue or New Game. The title offers only "Continue with Google" and "Continue
>   with Apple" (Aglit's own login) plus Settings; `src/account.js` owns it. The game server will answer `/auth/status`
>   ({available, signedIn, name}) and `/auth/login?provider=`; do not invent another login, name prompt or account system.
>   "Play together" belongs in the pause menu and for signed-in players, not as a way round sign-in. Saves will follow the
>   account; in a local copy without sign-in the buttons open the save in this browser.
> * SHOWN INSIDE THE AGLIT CONSOLE: the hosted game also runs in a cross-origin iframe there. Once a public https address exists, add
>   `.aglit/surface.json` with exactly {"title": "World", "url": "https://<host>/<path>/"}. The game's host must not send
>   X-Frame-Options or a frame-ancestors rule that excludes the Console. The frame is hidden with display:none, not unloaded, so when hidden
>   the game must silence its sound and stop rendering but keep the multiplayer connection. A movable message box can cover the bottom
>   centre on wide screens: keep vital controls out of there. The socket's Origin check compares against the game's own host. Sign-in
>   pages may refuse to load in a frame, so signing in must also work from a pop-up or a new tab.
> * SIGN-IN INSIDE THE CONSOLE FRAME: never redirect the frame itself to a login page. When framed, open sign-in in a pop-up from the
>   player's click and pass only a "finished" signal back with postMessage to the game's exact own origin (check event.origin and
>   event.source, never send tokens), then re-read /auth/status. If the pop-up is blocked, offer a new tab. Outside a frame a normal
>   redirect is fine. Cookies can be blocked or partitioned in a cross-origin frame: test it there, not only in a normal tab.
> * THE CREATOR (user decision): every player has their OWN custom world where they can spawn whatever they want, free of cost and unlocks.
>   "The Creator" is the in-world face of the MCP connector: the player asks their AI agent (connected through MCP) to make things in
>   their world or to style their character, and the game shows The Creator doing it live, with undo. It is one system: the build menu,
>   the spawn menu and the MCP tools all call the same validated world operations and the same data model (HOME.md, MCP.md). No second
>   format, no code from agents or players, only the player's own world and character. The Creator is LUCAS (user decision, replaces any other figure): Aglit's own young-boy avatar.
>   Look at the pictures in ../dev/lucas/lucas.png (face) and ../dev/lucas/sheet.png (whole body, poses) and match them in 3D in the heroes' style:
>   messy navy hair with violet light in it, big bright blue eyes, small calm smile, white zip hoodie with sky-blue lining and trim and a small
>   dark "A" on the chest, dark T-shirt with a small </> mark, navy track pants with a thin blue side line, chunky white and blue trainers.
>   Child proportions, clearly shorter than the heroes; curious, kind, plain-spoken; crosses his arms while thinking, throws both arms up when
>   something is finished. Start from an existing rigged body and the costume tools (tock.vrm is closest), not from a primitive figure. The
>   pictures are references: do not ship them in the game. When no
>   agent is connected the game says so plainly and explains how to connect; it never fakes replies. The story island and its quests stay
>   protected: free spawning belongs to the custom world.
> * TUTORIAL (user decision): new players get a short, playable, skippable and replayable tutorial, covering moving, fighting, building,
>   spawning and asking The Creator. It teaches only what works in the build it ships with.
> * ASKED ABOUT, NOT ORDERED: attack animations through the MCP connector. Do not build it now, but do not design it out. If it is added, an
>   upload changes only how an attack looks: movement data checked for size, length and bones, no code, no outside links. Damage, reach,
>   timing and cooldowns stay with the game or come from fixed balanced options, and the server decides hits.
> * LOOK OF THE INTERFACE (user decision: "still feels a bit AI generated"): no cream rounded card behind everything. The play screen has text
>   and thin bars straight on the picture; dialogue is a dark, square-cornered panel. Fonts: Philosopher for names and headings, Alegreya Sans
>   for text, Fredoka only for the logo (use the --f-* variables). Few labels: nothing that repeats what is already visible. Uneven, specific
>   details beat even decoration; plain, particular sentences beat grand ones.
> * HUNTS WITH FRIENDS (user decision): the big-beast hunts are meant to be played together. When src/hunt* is wired into the game, do it
>   through src/net/: one beast shared by the room, the server owns its health, parts, targets and stage; everyone near gets their own
>   rewards. A hunt must also work alone. Dodging is tap Shift; the timed parry (paused build in tools/_parrywip) belongs to the same fights.
> * HOSTING IS TAILSCALE ONLY for now: nothing on Cloudflare, no world.aglit.ai, no public address. Never write the Tailscale name into the repo.
> * HUNTS ARE WIRED IN (main.js, ui.js, index.html; HUNT.md section 13). Single player for now; sharing them through src/net/ is next.
> * THE GAME IS CALLED "WORLD" (user decision): in everything a player reads. Save keys, file names and event
>   names that start with `lumenreach` stay, or players lose their saves. The company and its login are still "Aglit".
> * A PET SLIME FOR EVERYONE (user decision): every player has their own slime from the first minute, old saves too, and can change how it
>   looks and is called. It is free, never hurt, and is not a fighter. `src/worlds/dwamptopia/creatures/slimes.js` owns slimes.
> * YOUR HOUSE: a button at the top right and the map take the player to their house and back (`src/worlds/dwamptopia/housing/home/travel.js`, which uses
>   `G.sys.homemade.enter/leave` when present). A new player must find a small finished house on their lot, not an empty field.
> * THE STARTING VILLAGE must look like a place people live (user: "a little weird looking"): see the village brief in ../dev/briefs/village.md.
> * THE OPENING (user decision): after signing in for the first time, a short opening, then the player chooses which hero to start with.
>   It says that The Creator can change how the character looks. It then hands over to the tutorial.
> * CONTINUE LOCAL (user, 2026-12-22; replaces "only Google and Apple" above): a third title button, always there when signed out. It
>   opens the journey kept in this browser, without an account. Signing in later must offer to move that journey into the account:
>   ask first, never replace a journey the account already has, and keep the browser's copy until the move is confirmed. For a test,
>   click `.btn.local`; Google and Apple no longer open the local save.
> * THE CREATOR WITHOUT AN ACCOUNT (user, 2026-12-22): a local player can also connect their own AI app over MCP and let it edit the
>   world open in their tab. LINK.md describes it.
> * ONE PROJECT, ONE OWNER PER FILE (user, 2026-12-22): all work happens in the shared World project, branch dev-swarm. No copies, no
>   second source. A team edits only what it owns; for anything else it asks the owner in TEAMS.md. `src/main.js`, `src/ui.js`,
>   `src/ui.css`, `src/worlds/dwamptopia/content/data.js`, `src/core.js`, `index.html`, `server/index.mjs` and `server/hosted.mjs` are shared: at most a few lines at a
>   time, re-read right before, committed right after, never left changed while you do something else.
> * PUBLIC ACCESS (user, 2026-12-22, final): only Production is public, through Tailscale Funnel on the one computer that hosts it, and only
>   after the user approves that release. Dev and Staging stay inside the team's network, never Funnel. No Cloudflare. No route may ever
>   let a visitor run code: the packed server contains nothing that starts a program.
> * NO LEVELS (user, 2026-12-22): hero levels, XP and skill levels are removed. Strength comes from weapons and armour the player builds
>   and upgrades with materials. GEAR.md is the design; older text about levels no longer counts. New work must not use level or XP.
> * MULTIPLAYER BY DEFAULT (user, 2026-12-22): everyone starts in a shared world without a room code; private and alone are choices. The game
>   still starts alone when the server is away. Quests, saves and homes stay each player's own. Every new feature must work with others around.
> * NO WISHES (user, 2026-12-22): players forge and design weapons from materials; bosses drop materials for every weapon type; weapons wear and
>   break. Starseeds pay the Creator for custom looks, weapons and animations. Materials also build villages together on unclaimed land.
>   Custom things are checked data, never code, and a request can never buy strength.
> * This Mac is overloaded (8 cores, 16 GB): one browser tab per agent, close it when done, no extra headless browsers.
> * Several agents share these files: small targeted edits only, re-read the spot first, no whole-file rewrites.
> * CO-OP: `server/` (Node, standard library only) and `src/net/` (browser). `server/PROTOCOL.md` is the contract between them. `core.js` and
>   `data.js` are also imported by the server: keep them free of three.js and the DOM. Single-player never needs the server.

# Lumenreach: Shards of the Hollow Sky — build contract

Everything a module builder needs. Modules are built **in parallel by people who cannot talk to each other**: if this file,
`src/core.js`, `src/worlds/dwamptopia/content/data.js` or `src/rendering/toon.js` says something, it is true; if they do not say it, do not assume it.
`core.js`, `data.js` and `toon.js` already exist and are finished: **read them, never edit them.**

Contents: 1 Game design · 2 Tech rules · 3 Conventions · 4 Art direction + `toon.js` · 5 Shared state `G` · 6 `core.js` API ·
7 `data.js` map · 8 Lifecycle and frame order · 9 Events · 10 Modules (API + definition of done) · 11 Self-check tools

---------------------------------------------------------------------------------------------------------------------

## 1. Game design (short)

**Premise.** Long ago the sky over the island of Lumenreach cracked and a piece fell out: the *Hollow*. Lantern Wardens keep
the *Waydwamps* lit to hold up what is left. The dwamps are failing; rookie Warden **Sorrel** sets out, gathers three
companions and climbs to the fallen sky-temple, the **Hollow Crown**, where the star that used to fill the Hollow —
**Noctyra** — sits cold and dark, pulling the sky down like a blanket. Light-hearted tone, warm ending.

**World.** One continuous island, 1200 × 1200 m, sea all around (sea level y = 0). Six biomes (data `BIOMES`):
Sunmeadow Vale (meadow, start, village of **Dwampville** at −20, 300), Pinecrown Highlands (west), Glimmerfen (glowing
marsh, south-east), Cinderscar (ember badlands, east), Mount Halcyon (frozen peak, north, summit 198 m) and the Hollow
Crown (centre: a 96 m plateau with the ruined sky-temple boss arena, reached by a causeway ramp on its south face,
climbing, or an updraft). Day/night (40 real minutes per day, src/rendering/daylight/) and weather.

**Vocabulary (use these names in all UI text).** Waydwamp = teleport waypoint · Resonance Shrine = puzzle shrine ·
Wicker Cache / Gilded Coffer / Starbound Reliquary = chest tiers · Hollow Shard = floating collectible, offered at the
**Skyloom** for max stamina · Glint = money · Starseeds = Star Call currency (earned only in play; there is no purchase
UI of any kind) · Windkite = glider · Star Call at the **Starwell** = draw system · rarities Plain / Sturdy / Fine /
Lustrous / Radiant · elements **Ember, Rime, Volt, Bloom, Tide, Lumen**.

**Party.** Four heroes, switch with 1–4 (Sorrel from the start; Niv, Tock, Maren join in main quests 1–3):

| Hero | Element | Weapon | Skill (E) | Ultimate (Q) |
|---|---|---|---|---|
| Sorrel | Ember | sword | Kindle Rush: dash-slash line, blade infused with Ember 8 s | Daybreak Verdict: leap slam + burning field |
| Niv | Rime | bow | Snowglobe Decoy: taunting decoy that pulses Rime, then bursts | Aurora Volley: 6 s rain of ice arrows on an area |
| Tock | Volt | focus (catalyst) | Pocket Storm: drone that follows the active hero and zaps | Grand Orrery: burst + orbiting thunder-moons |
| Maren | Bloom | glaive | Verdant Ward: briar ring + party shield | Garden of Returning: big heal-and-thorn field |

Each also has a 3–4 hit normal chain (LMB), a charged attack (hold LMB, costs stamina) and a plunge (attack while falling).

**Elements.** A hit with an element leaves an *aura* on the target for 9 s. A different element on an aura consumes it and
triggers one of 15 named reactions (data `REACTIONS`: Thawburst, Flashfire, Wildfire, Scald, Sunflare, Shatterarc,
Frostbriar, Glaciate, Prism, Sporestorm, Conduct, Starpulse, Overgrowth, Radiant Bloom, Mirrormist). Tide and Lumen come
from enemies (foes made of them carry the aura themselves and renew it 5 s after a reaction), rain and standing in water
(Tide), Glowmist (Lumen) and reactions rather than from heroes. Enemy elemental shields break fast to the elements they
are weak to.

**Traversal.** Run, sprint, dash (tap sprint, brief invulnerability), jump, glide (after the Windkite is granted in MQ1),
climb any steep surface, swim. Sprint, dash, climb, glide, swim and charged attacks use the shared stamina ring.

**Progression.** Hero XP/levels (max 40), weapons (20, levels to 20, rarities 1–5, passives), relics (2 slots: charm,
sigil), skill/ultimate ranks (to 6), cooking (10 recipes) and food buffs, shops, the Skyloom (shards → stamina), Star Call
with pity (Radiant guaranteed within 40 calls, Lustrous within 8).

**Enemies.** Gloomkin (rusher / slinger / Lampbreaker elite, with Ember, Rime and Bloom variants), Shellbacks (shielded,
4 elements), Driftwisps (flyers), Puffcaps (exploders), Rimefang Stalkers (flankers), Mire Lurkers (ambushers),
Glasswright Sentinels (elites, 3 variants). World boss **Bramblemaw** (2 phases), final boss **Noctyra** (3 phases).
29 camps, levels 1–27 by region.

**Quests.** 6 main quests (`mq1`–`mq6`), 8 side quests, 3 "Warden's rounds" per in-game day (ids and the save key
keep the older name `commissions`).

---------------------------------------------------------------------------------------------------------------------

## 2. Tech rules

* Plain ES modules, **no build step**, no bundler, no minification. `three` r160 via the import map in `index.html`
  (`import * as THREE from 'three'`). No other libraries, **no three addons** (`toon.js` has `mergeGeometries`).
* A module may import **only** `'three'`, `'./core.js'`, `'./data.js'`, `'./toon.js'`. **Never import another gameplay
  module.** Cross-module calls go through `G.sys.<name>.<fn>()` (the module namespaces, registered by `main.js`) or events.
* All art is procedural (geometry, vertex colours, canvas textures). All audio is WebAudio synthesis. No remote assets
  except the Google Fonts stylesheet in `data.UI_THEME.fontUrl`.
* Sandboxed iframe: no `alert/confirm/prompt`; pointer lock, audio start and fullscreen only inside a click/tap/key
  handler and wrapped in `try/catch`; `localStorage` only through the helpers in `core.js`; no network requests.
* Performance target 60 fps on a laptop: `InstancedMesh` for anything repeated, shared geometries and cached materials
  (`toonMat` caches), object pools (`core.makePool`), **no allocations in per-frame hot loops** (reuse scratch vectors;
  many `core` helpers take an `out` argument or return shared objects — copy what you keep).
* Robustness: every `G.sys.*` call that is optional in your logic must tolerate the other module doing nothing. Never
  throw from `update`. Event listeners that throw are caught and logged by the bus.
* `package.json` exists only so Node treats `.js` as ES modules for the tools in `tools/`. It is not a build.

---------------------------------------------------------------------------------------------------------------------

## 3. Conventions

* Units: metres, seconds, radians. **Y up. +X east, +Z south**; the map's north is −Z. World spans −600…600 on x and z.
* **Yaw**: rotation about +Y; forward vector = `(sin yaw, 0, cos yaw)`. yaw 0 faces +Z (south), yaw π faces north.
  All models are built **facing +Z with feet/base at the origin**, so `object.rotation.y = yaw` just works.
  `core.yawTo(ax, az, bx, bz)` gives the yaw from a to b.
* **Camera**: `G.cam.yaw` is the direction the camera *looks* (same formula). `right = (−cos yaw, 0, sin yaw)`.
  Camera-relative movement: `dir = forward * intent.moveZ + right * intent.moveX`. Looking right **decreases** yaw:
  `G.cam.yaw -= intent.lookX; G.cam.pitch += intent.lookY` (pitch > 0 = camera above the hero looking down).
* **Ground** is `core.heightAt(x, z)` — the single source of truth (terrain only; no walkable roofs or bridges anywhere).
  Water is the plane y = 0; water depth = `core.waterDepthAt`. Static obstacles (trees, rocks, walls, pillars) are 2D
  circles resolved by `G.sys.world.resolveCircle`.
* Positions: the hero uses `G.player.pos {x,y,z}` (feet). Enemies, NPCs, interactables, projectiles use flat fields
  `x, y, z` (feet/base; projectiles: centre).
* Colours in data are CSS hex strings. three colour management is on (`renderer.outputColorSpace = SRGBColorSpace`,
  `toneMapping = NoToneMapping`); `new THREE.Color('#hex')` converts correctly.
* Timers: `G.time.now` = seconds of simulated time this session (cooldowns, animation). `G.time.playSec` = total played
  seconds, **saved** — use it for anything that must survive a reload (respawns). `G.time.hours` 0–24, `G.time.day` ≥ 1.
* IDs are the strings in `data.js`. A *ref* is `'itemId' | 'weapon:<id>' | 'relic:<id>' | 'recipe:<id>' | 'glint' |
  'starseeds' | 'shards'` (`core.parseRef`, `core.refInfo`, `core.grant`).
* Function results for player-initiated operations: `{ ok: true, ... }` or `{ ok: false, reason: 'Short sentence.' }`.
  The UI shows `reason` as a toast.

---------------------------------------------------------------------------------------------------------------------

## 4. Art direction (mandatory) and `src/rendering/toon.js`

A **cel-shaded anime look of our own**: toon shading with 2–3 hard light bands, deep-indigo ink outlines on characters,
enemies and key props, a coloured rim light, bright saturated painterly palettes (all in `data.js`), soft gradient sky
with fluffy stylised clouds, stylised water with foam bands, expressive character proportions (large heads, big eyes
drawn on canvas-texture faces, hair/cloth/capes with simple secondary motion), flashy stylised elemental effects and a
clean, elegant UI. Every design (heroes, enemies, props, icons, UI, music) is original to this game: follow the `model`
specs and `notes` in `data.js`; do not imitate the characters, creatures, UI layout, icons or music of any existing game
or show.

**All lit surfaces use `toonMat`; all outlines use `addOutline` / `outlineTree` / `instancedOutline`.** Do not create
`MeshStandardMaterial`/`MeshLambertMaterial`/`MeshPhongMaterial`. Effects use `glowMat` (additive, unlit).

```js
import { INK, toonMat, glowMat, toonGradient, setRimColor, outlineMat, outlineGeometry, addOutline, outlineTree,
         instancedOutline, bakeColor, part, mergeGeometries, canvasTexture, softDotTexture, disposeTree } from './toon.js';
```

| Export | Signature | Notes |
|---|---|---|
| `INK` | `'#241f3d'` | outline colour |
| `toonMat` | `(color, opts?) → MeshToonMaterial` | opts `{ ramp:'soft3'\|'hard2'\|'terrain', rim=0.35, emissive, emissiveIntensity, vertexColors, map, transparent, opacity, alphaTest, side, depthWrite, fog, unique }`. **Cached and shared** unless `unique`/`map`: never mutate a shared one (use `unique:true` for hit-flash / fading). |
| `glowMat` | `(color, opts?) → MeshBasicMaterial` | additive, no depth write, no fog. opts `{ opacity, additive, side, depthTest, map, unique }` |
| `toonGradient` | `(ramp?) → DataTexture` | the shared band ramp |
| `setRimColor` | `(color)` | **world.js only** (follows the sky) |
| `outlineMat` | `(thickness=0.03, color=INK)` | back-face hull material, object-space thickness |
| `outlineGeometry` | `(geo) → BufferGeometry` | smooth-normal copy so hulls stay closed on hard edges (cached) |
| `addOutline` | `(mesh, thickness=0.03, color?) → Mesh` | adds the hull as a child |
| `outlineTree` | `(root, thickness=0.03, color?) → root` | outlines every opaque Mesh below root (skips `userData.noOutline`, transparent, additive, instanced); call after scales are set |
| `instancedOutline` | `(instancedMesh, thickness=0.04, color?) → InstancedMesh` | shares `instanceMatrix`; add it next to the source and keep `.count` equal |
| `bakeColor` | `(geo, color) → geo` | fills the `color` vertex attribute |
| `part` | `(geo, color, {x,y,z,rx,ry,rz,sx,sy,sz,s}) → BufferGeometry` | transformed, coloured clone: building block for merged props |
| `mergeGeometries` | `(geos[]) → BufferGeometry` | non-indexed merge (position, normal, uv, color). Use with `toonMat('#fff', { vertexColors:true })` |
| `canvasTexture` | `(w, h, draw(ctx,w,h), {pixel, repeat}?) → CanvasTexture` | faces, signs, decals |
| `softDotTexture` | `() → Texture` | shared soft round sprite |

Guidelines: outline thickness ≈ 0.025–0.035 for characters (1.6 m tall), 0.04–0.06 for big enemies/props, none on
terrain, grass, water, particles. Terrain and large structures: `ramp:'terrain', rim:0.12`. Characters/enemies/props:
default ramp. Lighting (world.js) must be one `DirectionalLight` (sun/moon) + one `HemisphereLight`; with physically
based units in r160 the lit band reproduces the palette colour when *sun intensity + hemisphere ≈ π* (e.g. sun 2.2, hemi
1.0, both scaled by the sky key's `light`). Meshes of characters, enemies and props set `castShadow = true`; world.js
decides whether shadows are enabled.

---------------------------------------------------------------------------------------------------------------------

## 5. Shared state `G` (`import { G } from './core.js'`)

One object, mutated in place. **Owner** = the only module allowed to write the field (everyone may read).
The persistent slices (`party, inv, quests, world, starcall, commissions, stats`) are **replaced** by
`newGame()`/`applySave()`: never cache references to them or their children across a `'game:start'`.

| Field | Shape | Owner |
|---|---|---|
| `G.mode` | `'boot' \| 'title' \| 'play' \| 'dialogue' \| 'menu' \| 'dead'` | anyone, **only via `core.setMode(mode)`** (ui: menu/title, quests: dialogue, combat: dead, main: boot/title/play) |
| `G.menu` | id of the open menu while `mode === 'menu'` (`'pause','map','character','inventory','quests','starcall','shop','cooking','forge','loom','commissions','settings'`) | ui |
| `G.time` | `{ now, dt, frame, hours, day, phase, scale, playSec, hitstop }` | main (`now, dt, frame, playSec`), world (`hours, day, phase`), combat (`hitstop`: seconds of slow-motion left) |
| `G.three` | `{ renderer, scene, camera, canvas }` | main |
| `G.sys` | `{ world, player, input, combat, enemies, fx, audio, quests, ui }` module namespaces | main |
| `G.intent` | see `core.createIntent()` | input |
| `G.settings` | `{ master, music, sfx, sens, invertY, quality:'low'\|'medium'\|'high', shake, dmgNumbers, touch:'auto'\|'on'\|'off', autoTarget, showFps }` | ui (then emit `'settings:changed'`) |
| `G.env` | `{ biome, weather, weatherT, wetness 0..1, night 0..1, light, windX, windZ, sunX, sunY, sunZ, area, inVillage, indoors }` | world (`area`: quests) |
| `G.cam` | `{ yaw, pitch, dist, x, y, z, fx, fy, fz, shake, focus, fov }` — position, unit forward; `shake` = current amplitude in metres (fx raises it, player decays and applies it); `focus` = `{x,y,z}` point to frame during dialogue or null (quests sets) | player (`shake`: fx, `focus`: quests) |
| `G.player` | `{ heroId, pos{x,y,z}, vel{x,y,z}, yaw, state, grounded, moving, sprinting, speed, airTime, fallStart, stamina, maxStamina, staminaLockT, action, combo, comboT, iframeT, hitstunT, switchCdT, dashCdT, targetId, lockOn, aimX, aimY, aimZ, safeX, safeZ, model }` | player. Exceptions — combat writes `action` contents it returned, `combo, comboT, targetId, aimX/Y/Z, iframeT, hitstunT` and may subtract `stamina` (charged attacks, Jolt) |
| `G.player.state` | `'ground' \| 'air' \| 'glide' \| 'climb' \| 'swim' \| 'dash' \| 'action' \| 'plunge' \| 'hitstun' \| 'dead'` | player |
| `G.partyFx` | `{ shield: null \| { hp, maxHp, t, element }, buffs: [{ id, name, stats, dur, t, icon, heroId }], statuses: { [id]: { t, power } }, infuse: { [heroId]: { element, t } } }` — runtime, not saved | combat (`buffs` only through `core.addBuff`) |
| `G.combat` | `{ inCombat, lastT, hits }` (`hits` = running combo counter for the HUD) | combat |
| `G.boss` | `{ active, id, enemy, phase, name, title }` | enemies |
| `G.enemies` | live `Enemy[]` (§10.5) | enemies (array membership); combat writes the combat fields of each enemy |
| `G.projectiles` | live `Projectile[]` (§10.4) | combat |
| `G.npcs` | live `Npc[]` (§10.8) | quests |
| `G.interactables` | live `Interactable[]` (§10.8) | quests |
| `G.focus` | the `Interactable` currently offered (`F`) or null | quests |
| `G.strikeTargets` | `[{ id, element?, x, y, z, r, onStrike(info) }]` (`element` set = lasting effects of that element count too) things hero attacks can hit besides enemies (shrine pillars/totems) | quests (combat calls `onStrike`) |
| `G.dialogue` | `{ active, id, npcId, index, speaker, name, color, text, choices: null \| [{ text }] }` | quests |
| `G.party` *(saved)* | `{ members: heroId[] (slot order, unlocked only), active: index, heroes: { [id]: { id, unlocked, level, xp, hp, energy, weapon: uid, relics: { charm: uid\|null, sigil: uid\|null }, skillLv, ultLv, skillCd, ultCd } } }` | `hp, energy, skillCd, ultCd`: combat · `active`: player · `weapon, relics, skillLv, ultLv`: quests · `level, xp, unlocked, members`: core helpers only |
| `G.inv` *(saved)* | `{ glint, starseeds, shards, items: { [id]: n }, weapons: [{ uid, id, level }], relics: [{ uid, id, level }], recipes: { [id]: true }, nextUid }` | **only through `core.grant / removeItem / spend`**; quests may change `level` of instances and remove sold instances |
| `G.quests` *(saved)* | `{ active: { [id]: { step, prog: number[], base: any } }, done: { [id]: true }, tracked: id\|null, flags: { [name]: true } }` | quests |
| `G.world` *(saved)* | `{ waypoints:{id:true}, chests:{id:true}, shards:{id:true}, shardsTotal, shrines:{id:true}, camps:{id: playSec when cleared}, campsEver:{id:true}, gather:{nodeId: playSec when it regrows}, questObjects:{id:true}, loomLevel, bosses:{id:{ kills, day }}, shop:{ shopId:{ index: left } }, shopDay, areas:{id:true}, lastWaypoint }` | quests, except `camps, campsEver, bosses`: enemies |
| `G.starcall` *(saved)* | `{ pity5, pity4, total, history: [{ ref, n, tier, t }] (latest 40) }` | quests |
| `G.commissions` *(saved)* | `{ day, list: [{ id, prog, done, claimed }], bonusClaimed }` | quests |
| `G.stats` *(saved)* | `{ kills, chests, reactions, calls, deaths, cooked, bossKills }` | whoever causes it (kills/reactions/deaths: combat; chests/calls/cooked: quests; bossKills: enemies) |

Quest flags used by data: `windkite` (gliding allowed — **player.js must check `G.quests.flags.windkite`**),
`niv_joined, tock_joined, maren_joined, crown_open, star_relit, epilogue`.

---------------------------------------------------------------------------------------------------------------------

## 6. `src/core.js` API (complete list of exports)

**Bus** `on(name, fn) → unsubscribe` · `off(name, fn)` · `once(name, fn)` · `emit(name, payload)` (synchronous).

**Constants** `C` (frozen; movement speeds, stamina costs, ranges, camera limits, timings — read the block in core.js),
`TAU`.

**Math** `clamp, clamp01, lerp, invLerp, remap(v,a,b,c,d), smoothstep(e0,e1,x), damp(a,b,rate,dt), approach(a,b,step),
wrapAngle, angleDelta(a,b), lerpAngle, dampAngle(a,b,rate,dt), dist2(ax,az,bx,bz), distSq2, dist3, yawTo(ax,az,bx,bz),
easeOutCubic, easeInOut, easeOutBack, inArc(ox,oz,yaw,range,arc,px,pz,pad=0), inLine(ox,oz,yaw,length,width,px,pz,pad=0),
fmtInt(n), fmtClock(hours)`.

**RNG / noise** `hashStr(str)`, `makeRng(seed) → rng()` with `.range(a,b) .int(a,b) .pick(arr) .chance(p) .sign()
.weighted(list, key='w')`, `rand` (shared gameplay RNG, same extras), `hash2(ix,iz,seed)`, `valueNoise2(x,z,seed)`,
`fbm2(x,z,octaves=4,seed=0,lacunarity=2,gain=0.5)`, `ridge2(x,z,octaves=3,seed=0)` — all in [0,1].

**Pool** `makePool(create, reset?) → { get(), release(o), releaseAll(), active[], free[] }`.

**Terrain**
* `TERRAIN = { N:400, CELL:3, NV:401, heights: Float32Array(NV*NV), biome: Uint8Array(NV*NV), ready, minH, maxH }` —
  vertex `(ix, iz)` is at `x = -600 + ix*3, z = -600 + iz*3`, index `iz*NV + ix`.
* `buildTerrain(onProgress?)` (main calls it once at boot, ~0.3 s) · `heightAt(x,z)` · `normalAt(x,z,out?) → {x,y,z}` ·
  `slopeAt(x,z)` radians · `biomeAt(x,z) → biome id` · `biomeWeights(x,z,out?) → Float64Array(6)` in `BIOME_IDS` order
  (slow; mesh building only) · `waterDepthAt(x,z)` · `surfaceAt(x,z) → 'water'|'sand'|'stone'|'wood'|'snow'|'mud'|'grass'` ·
  `inWorld(x,z,pad=0)` · `raycastTerrain(ox,oy,oz,dx,dy,dz,maxDist) → distance | -1` · `terrainHeightRaw(x,z)` (tools) ·
  `updraftAt(x,z) → UPDRAFTS entry | null` · `reservedZones() → [{x,z,r,id}]` · `isReserved(x,z,pad=0)` (no scenery here) ·
  `gatherNodes() → [{ id, item, x, z, model, respawn, yield:[min,max], biome }]` (deterministic, cached).
* **Triangulation rule** (world.js must match so the visible ground equals `heightAt`): cell corners
  `a=(ix,iz) b=(ix+1,iz) c=(ix,iz+1) d=(ix+1,iz+1)`, triangles `(a,c,b)` and `(b,c,d)` (shared diagonal b–c).

**State** `G`, `createIntent()`, `clearIntentEdges(intent)`, `setMode(mode)` (emits `'mode:changed'`).

**Rules**
* `xpToNext(level)`, `reactionBase(level)`, `defFactor(def, attackerLevel)`, `reactionFor(elA, elB) → REACTIONS entry | null`,
  `shieldMult(attackElement, shieldElement)` (2.2 weak / 1 / 0.25 same / 0.5 physical), `skillScale(lv)`,
  `ultCost(heroId)`, `cooldownOf(heroId, 'skill'|'ult')`.
* `enemyDef(id)`, `enemyStats(def, level, out?) → { level, maxHp, atk, def, xp, glintMin, glintMax }`.
* `heroStats(heroId) → { heroId, level, maxHp, atk, def, baseAtk, weaponAtk, crit, critDmg, physBonus, elemAll,
  elem:{ember,rime,volt,bloom,tide,lumen}, energyRate, healBonus, staminaSave, skillCdr, moveSpd }` — includes weapon,
  relics, always-on and HP-conditional weapon passives and active `G.partyFx.buffs`. Cached object per hero, refreshed
  on each call.
* `weaponByUid(uid)`, `relicByUid(uid)`, `weaponAtk(inst)`, `weaponSubMul(inst)`, `relicMul(inst)`, `equippedBy(uid) → heroId|null`.
* `activeHeroId()`, `activeHero()`, `anyHeroAlive()`, `maxStamina()`, `staminaCostMul()` (multiply every stamina cost by it).
* `addBuff({ id, name, stats, dur, icon?, heroId? })` (emits `'buff:added'`).
* Inventory: `parseRef(ref) → shared {kind,id}`, `refInfo(ref) → { kind, id, name, rarity, icon, desc, color }`,
  `itemCount(id)`, `hasItems([[id,n]…], times=1)`, `removeItem(id, n=1) → bool`, `spend('glint'|'starseeds'|'shards', n) → bool`,
  `grant(ref, n=1, source='', { silent }?) → instance | null` (emits `'item:gained'`, `'inv:changed'`), `recipeKnown(id)`.
* Progress: `grantXp(heroId, amount)` (emits `'xp:gained'`, `'hero:levelup'`), `grantPartyXp(amount)`,
  `unlockHero(heroId)` (emits `'hero:unlocked'`).
* Conditions & quests: `checkCond(cond)` (keys: `questActive (+step | stepMin), questDone, questNotDone,
  questNotStarted, flag, notFlag, hasItem:[id,n], heroUnlocked, level, loomLevel, bossDefeated, waypoint, campCleared`;
  arrays = AND), `questState(id) → 'done'|'active'|'available'|'locked'`, `questStep(id)`, `objectiveTarget(obj)`,
  `objectiveMarker(obj) → shared {x,z} | null`, `speakerInfo(id) → { id, name, color }`, `phaseForHour(h)`.

**Save** `newGame()`, `serialize()`, `applySave(data) → bool`, `saveToStorage() → bool` (emits `'save:done'`),
`loadFromStorage()`, `clearStorage()`, `getBootSave()` (hot snapshot `window.claude?.hot?.data`, else localStorage),
`isUsableSave(d)` (shape and version), `staleSaveText()` (a stored save of another version; copied to `<key>.bak` before the
first write), `installHotSnapshot()` (`window.claude?.hot?.snapshot(() => serialize())`), `saveSettings()`, `loadSettings()`.
The saved player position is `G.player.safeX/safeZ` (last safe ground), so a reload never drops you in mid-air.

---------------------------------------------------------------------------------------------------------------------

## 7. `src/worlds/dwamptopia/content/data.js` map (all content; read the comments above each block for field meanings)

`GAME` · `ELEMENT_IDS, ELEMENTS, PHYSICAL` · `STATUSES` · `REACTIONS, REACTION_BY_PAIR, pairKey` · `BIOME_IDS, BIOMES`
(palettes, vegetation rules, music seeds, weather odds) · `SCALES, MUSIC_CUES` · `SKY_KEYS, DAY_PHASES, WEATHER` ·
`WORLD` (size, spawn, title camera) · `VILLAGE` (buildings + service prop spots) · `TEMPLE` · `TERRAIN_ZONES` · `UPDRAFTS` ·
`AREAS` · `LEVELS, WEAPON_UPGRADE, RELIC_UPGRADE, SKILL_UPGRADE, LOOM, RARITY, CURRENCIES` · `HERO_IDS, HEROES` (model
spec + full kits) · `WEAPONS` · `RELICS` · `ITEMS` · `RECIPES` · `SHOPS` · `ENEMIES, BOSSES, enemyDef` · `NPCS` ·
`DIALOGUES, SPEAKERS` · `QUEST_ORDER, QUESTS` · `COMMISSIONS` · `STAR_CALL` · `CHEST_TIERS` · `GATHER` · `UI_THEME, TIPS` ·
placements `WAYPOINTS (12), SHRINES (6), CAMPS (29), CHESTS (67), SHARDS (60), QUEST_OBJECTS (6), STRUCTURES (13)` and
lookups `WAYPOINT_MAP, SHRINE_MAP, CAMP_MAP, CHEST_MAP, SHARD_MAP, QUEST_OBJECT_MAP, STRUCTURE_MAP`.

Placement entries carry only `x, z`; y is always `core.heightAt(x, z)` (shards: `max(ground, 0) + yOff`).
Icons: data uses short `icon` keys (`'ember'`, `'ore'`, `'sword'`, `'charm'`, …). ui.js draws them procedurally (inline
SVG/canvas); an unknown key must fall back to a rarity-coloured gem with the first letter of the name.

---------------------------------------------------------------------------------------------------------------------

## 8. Lifecycle and frame order (`main.js` drives; everyone else follows)

Every gameplay module exports `init(ctx)` and `update(dt)` (plus what §10 lists).
`ctx = { G, scene, camera, renderer, canvas, uiRoot }` (same objects as `G.three`; `uiRoot` = `#ui-root`).

**Boot** (main.js):
1. `loadSettings()`; create renderer on `#game-canvas`, scene, `PerspectiveCamera(C.CAM_FOV, aspect, 0.1, 1500)`; fill
   `G.three`; assign **all** `G.sys.*` namespaces (before any init).
2. `emit('boot:progress', { label, frac })` as it goes; `buildTerrain()`.
3. `init(ctx)` in this order: **world, fx, player, input, combat, enemies, quests, audio, ui**.
   Inside `init` a module may use core/data/toon and add its own objects to the scene, but must **not call other
   modules** (`G.sys.*`) — do that from `'game:start'` handlers, `update`, or later events.
4. `newGame()` (so the title screen shows a valid world), `setMode('title')`, `emit('boot:ready', { hasSave })`.
5. On `'ui:newGame'`: `newGame()`; on `'ui:continue'`: `applySave(getBootSave())` (falls back to new game). Then
   `installHotSnapshot()`, **`emit('game:start', { isNew })`**, `setMode('play')`.

**`'game:start'` is the (re)build signal.** It can fire more than once per session (New Game after playing, respawn does
not fire it). On it each module throws away its live entities and rebuilds from `G`: player builds the active hero model
and snaps the camera; enemies clears `G.enemies`; quests rebuilds NPCs/interactables/landmark props and auto-starts
quests with `autoStart`; combat clears projectiles, zones, cooldowns; ui refreshes everything.

**Frame** (main.js; `dt = min(rawDt, C.MAX_DT)`; `sdt = dt * (G.time.hitstop > 0 ? 0.08 : 1)`):

| Step | Call | title | play | dialogue | menu | dead |
|---|---|---|---|---|---|---|
| 1 | `input.update(dt)` | ✓ | ✓ | ✓ | ✓ | ✓ |
| 2 | `world.update(dt)` | ✓ | ✓ | ✓ | – | ✓ |
| 3 | `player.update(sdt)` | – | ✓ | ✓ (no control) | – | ✓ (death pose) |
| 4 | `enemies.update(sdt)` | – | ✓ | – | – | – |
| 5 | `combat.update(sdt)` | – | ✓ | – | – | – |
| 6 | `quests.update(dt)` | – | ✓ | ✓ | – | – |
| 7 | `fx.update(dt)` | ✓ | ✓ | ✓ | – | ✓ |
| 8 | `player.updateCamera(dt)` | ✓ (title orbit) | ✓ | ✓ | – | ✓ |
| 9 | `audio.update(dt)` | ✓ | ✓ | ✓ | ✓ | ✓ |
| 10 | `ui.update(dt)` | ✓ | ✓ | ✓ | ✓ | ✓ |
| 11 | `renderer.render(scene, camera)` | ✓ | ✓ | ✓ | ✓ | ✓ |
| 12 | `input.endFrame()` | ✓ | ✓ | ✓ | ✓ | ✓ |

main.js advances `G.time.now`, `G.time.frame`, `G.time.dt` every non-menu frame, `G.time.playSec` in play/dialogue, and
decays `G.time.hitstop`. Modules must gate on `G.mode` themselves where it matters (player ignores movement/combat
intents unless `mode === 'play'`; quests reads `intent.interact/confirm` in dialogue to advance lines).
main.js autosaves every `C.AUTOSAVE_SEC` in play, on `'save:request'` (throttled 2 s), on `visibilitychange` hidden and
on `pagehide`; pauses the loop clock when the tab is hidden.

---------------------------------------------------------------------------------------------------------------------

## 9. Events (name · payload · emitter → main listeners)

Payload objects may be reused by the emitter: copy what you keep. Positions are world metres.

**Boot / flow**
| Event | Payload | Emitter → listeners |
|---|---|---|
| `boot:progress` | `{ label, frac }` | main → ui |
| `boot:ready` | `{ hasSave }` | main → ui (title screen) |
| `game:start` | `{ isNew }` | main → all |
| `mode:changed` | `{ mode, prev }` | core.setMode → all |
| `ui:newGame` / `ui:continue` / `ui:respawn` / `ui:quitToTitle` | `{}` | ui → main |
| `save:request` | `{}` | anyone → main |
| `save:done` | `{ ok }` | core → ui |
| `settings:changed` | `{ key, value }` | ui → audio, input, world, main |
| `menu:open` | `{ menu, arg? }` (`'shop'` arg = shopId) | quests → ui |
| `ui:open` / `ui:close` | `{ menu }` | ui → audio |
| `ui:click` / `ui:hover` / `ui:error` | `{}` | ui → audio |
| `toast` | `{ text, kind:'info'\|'reward'\|'warn'\|'quest'\|'area', icon? }` | anyone → ui |
| `screen:flash` | `{ color, alpha, dur }` | combat, fx, enemies → ui |

**Environment** (world)
| Event | Payload | Emitter → listeners |
|---|---|---|
| `env:biome` | `{ biome, prev }` | → audio, ui |
| `env:phase` | `{ phase, prev }` (`night/dawn/day/dusk`) | → audio, enemies |
| `env:weather` | `{ weather, prev }` | → audio, fx, combat |
| `env:newDay` | `{ day }` | → quests (shops, commissions), enemies (boss respawn) |
| `env:lightning` | `{ x, z }` | → audio, fx |

**Player** (player)
| Event | Payload | Emitter → listeners |
|---|---|---|
| `player:state` | `{ state, prev }` | → audio, fx, ui |
| `player:jump` | `{}` · `player:land` `{ speed, hard }` · `player:dash` `{}` · `player:splash` `{ x, y, z }` | → audio, fx |
| `player:footstep` | `{ surface, sprint, x, y, z }` | → audio, fx (dust) |
| `player:teleport` | `{ x, y, z }` | → fx, enemies, world |
| `party:switch` | `{ from, to, index, forced }` | → combat, ui, audio, fx |
| `stamina:empty` | `{}` | → ui, audio |

**Combat** (combat)
| Event | Payload | Emitter → listeners |
|---|---|---|
| `action:start` | `{ heroId, kind, index, anim, dur, element }` | → audio, fx, ui |
| `action:swing` | `{ heroId, kind, index, hit, x, y, z, yaw, shape, element }` (each hit frame, whether or not it connects) | → fx (slash arcs), audio |
| `action:denied` | `{ kind, reason:'cooldown'\|'energy'\|'stamina' }` | → ui, audio |
| `hit` | `{ target:'enemy'\|'hero', enemy\|null, heroId\|null, x, y, z, amount, crit, element, kind:'normal'\|'charged'\|'plunge'\|'skill'\|'ult'\|'reaction'\|'dot'\|'proc'\|'enemy'\|'fall'\|'env', heavy, shield (hit absorbed by a shield), killed, blocked (0 damage: invulnerable) }` | → ui (damage numbers), fx, audio, enemies (hit flash) |
| `reaction` | `{ id, name, color, x, y, z, enemy, a, b, heroId }` | → fx, ui (floating label), audio, quests |
| `aura:applied` | `{ enemy, element }` | → fx, ui |
| `status:applied` | `{ target:'enemy'\|'hero', enemy\|null, id, dur }` | → fx, ui, audio |
| `shield:break` | `{ enemy, element, x, y, z }` | → fx, audio |
| `shield:gain` `{ hp, element }` · `shield:lost` `{ broken }` | (hero ward) | → ui, fx, audio |
| `enemy:killed` | `{ enemy, defId, tag, x, y, z, level, elite, boss, campId, heroId }` | → enemies (death, camp state), quests (objectives), audio, fx, ui |
| `drop:spawn` | `{ x, y, z, glint, starseeds, items: [{ ref, count }] }` | → quests (creates pickups) |
| `hero:healed` | `{ heroId, amount, x, y, z }` | → ui, fx |
| `hero:down` `{ heroId }` · `hero:revived` `{ heroId }` · `party:wiped` `{}` | | → ui, audio, player, enemies (boss reset) |
| `energy:full` | `{ heroId }` | → ui, audio |
| `skill:ready` | `{ heroId, which:'skill'\|'ult' }` | → ui, audio |
| `combat:enter` / `combat:exit` | `{}` | → audio, ui |
| `proj:spawn` `{ proj }` · `proj:hit` `{ proj, x, y, z }` | | → fx, audio |
| `buff:added` | `{ buff }` (core.addBuff) | → ui |

**Enemies** (enemies)
| Event | Payload | Emitter → listeners |
|---|---|---|
| `enemy:spawn` `{ enemy }` · `enemy:despawn` `{ enemy }` | | → ui |
| `enemy:aggro` | `{ enemy }` | → audio, ui (alert mark) |
| `enemy:attack` | `{ enemy, attack (def), phase:'windup'\|'strike' }` | → audio, fx |
| `camp:cleared` | `{ campId, x, z, first }` | → quests (chest unlock, objectives), ui, audio |
| `boss:start` | `{ id, name, title, enemy }` | → ui (boss bar), audio |
| `boss:phase` | `{ id, phase, name, line }` | → ui, audio, fx |
| `boss:defeated` | `{ id, x, y, z }` | → quests, ui, audio, fx |
| `boss:reset` | `{ id }` | → ui, audio |

**Quests / items** (quests unless noted)
| Event | Payload | Emitter → listeners |
|---|---|---|
| `quest:started` `{ id }` · `quest:step` `{ id, step }` · `quest:progress` `{ id, step, objective, cur, max }` · `quest:completed` `{ id, rewards }` · `quest:tracked` `{ id }` | | → ui, audio |
| `dialogue:open` `{ id, npcId }` · `dialogue:line` `{ speaker, name, color, text, choices }` · `dialogue:close` `{ id }` | | → ui, audio, player (camera) |
| `item:gained` | `{ ref, kind, id, count, name, rarity, source, uid }` (core.grant) | → ui (toast), audio |
| `inv:changed` | `{ id }` (core) | → ui |
| `xp:gained` `{ heroId, amount }` · `hero:levelup` `{ heroId, level, prev }` · `hero:unlocked` `{ heroId, index }` (core) | | → ui, audio, fx, player |
| `equip:changed` | `{ heroId }` | → ui, player (weapon model colours), combat |
| `upgrade:done` | `{ kind:'weapon'\|'relic'\|'skill'\|'ult', id, level }` | → ui, audio |
| `chest:opened` | `{ id, tier, x, y, z }` | → fx, audio, ui |
| `shard:collected` | `{ id, total, x, y, z }` | → fx, audio, ui |
| `waypoint:activated` `{ id, x, y, z }` · `teleport` `{ id, x, z }` | | → fx, audio, ui |
| `shrine:started` `{ id }` · `shrine:progress` `{ id, cur, max, ok }` · `shrine:failed` `{ id }` · `shrine:solved` `{ id, x, y, z }` | | → fx, audio, ui |
| `loom:upgraded` | `{ level, stamina }` | → ui, audio, fx, player (max stamina) |
| `gather:done` | `{ item, x, y, z }` | → audio, fx |
| `pickup:collected` | `{ x, y, z, glint }` | → audio |
| `cook:done` `{ recipe, count }` · `shop:bought` `{ shop, ref, count }` · `item:used` `{ id, heroId }` | | → audio, ui |
| `starcall:result` | `{ results: [{ ref, n, tier, name, rarity }], constellation }` | → ui (presentation), audio |
| `commission:done` `{ id }` · `commission:claimed` `{ id }` | | → ui, audio |
| `area:entered` | `{ id, name, subtitle }` | → ui (banner), audio |

---------------------------------------------------------------------------------------------------------------------

## 10. Modules

Each section: owned files, exports (exact names), behaviour that others rely on, definition of done.

### 10.1 `index.html` + `src/ui.css` (owner: UI builder)

Must contain: the import map (`{ "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js" } }`),
the Google Fonts `<link>` from `UI_THEME.fontUrl`, `<canvas id="game-canvas">` filling the viewport, `<div id="ui-root">`
above it (pointer-events none except on interactive children), a static `<div id="boot-screen">` visible before any JS
runs (title + a progress bar ui.js updates and then removes), CSS variables for the `UI_THEME.colors`, and
`<script type="module" src="src/main.js"></script>`. `html, body { margin:0; height:100%; overflow:hidden;
touch-action:none; user-select:none }`. No other scripts.

### 10.2 `src/main.js`

Exports nothing (entry point). Does exactly §8. Also:
* Renderer: `antialias: true`, `outputColorSpace = SRGBColorSpace`, `toneMapping = NoToneMapping`, pixel ratio
  `min(devicePixelRatio, quality high 2 / medium 1.5 / low 1)`; re-applies on `'settings:changed'` (`quality`) and resize.
* Listens: `ui:newGame`, `ui:continue`, `ui:quitToTitle` (save, `setMode('title')`), `save:request`,
  `ui:respawn` → `G.sys.combat.reviveAll(0.5)`; teleport to `G.world.lastWaypoint` (or `WORLD.spawn`) with
  `G.sys.player.teleport`; `setMode('play')`.
* Debug hooks (always on): `window.__game = G; window.__core = core; window.__data = data;` and
  `window.__dbg = { unlockAll(), give(ref, n), tp(x, z), time(h), level(n), killAll() }` built from the public APIs.
* A WebGL-unavailable fallback message inside `#boot-screen` instead of a blank page.

Done when: boots to the title with no console errors even if any other module's `update` throws once (wrap each module
call in try/catch that logs the first error per module and keeps the loop alive); New Game and Continue work; reload
restores position, party, inventory, quests, time; resizing works; hidden-tab pause works.

### 10.3 `src/worlds/dwamptopia/geography/world.js`

```js
export function init(ctx)
export function update(dt)
export function resolveCircle(x, z, r, out)      // out = {x, z, hit}; pushes a circle out of static obstacles
export function addObstacle(o)                    // o = {x, z, r} → numeric handle (dynamic blocker: gate, props)
export function removeObstacle(handle)
export function makeProp(kind, opts)              // → THREE.Object3D (see table)
export function getMapCanvas()                    // → HTMLCanvasElement 512×512, whole island, north up
export function setTime(hours)                    // jump the clock (keeps the day unless it wraps → day+1, 'env:newDay')
export function setQuality(q)                     // 'low' | 'medium' | 'high'
```

Owns: terrain meshes (from `core.TERRAIN`, chunked e.g. 8×8 with frustum culling, vertex colours blended from
`biomeWeights` + slope/height tints: cliffs by slope, sand near sea level, snow on the peak; `toonMat` vertexColors,
ramp `'terrain'`), the sea (one animated stylised plane at y=0 with foam bands where the ground is within ~1 m of the
surface, slightly transparent), sky dome with gradient from `SKY_KEYS`, sun, moon, stars, fluffy cloud meshes, fog,
the two scene lights and optional sun shadow following the hero, day/night (`G.time.hours` advances by `src/rendering/daylight/clock.js`, `24 / C.DAY_LENGTH` on average
h per second in play/dialogue/dead; frozen-ish slow drift on the title), weather state machine per biome odds
(`BIOMES[b].weather`, `WEATHER`) with its particles (rain/snow/ash/motes following the camera) and lightning, instanced
vegetation and rocks per `BIOMES[b].veg` (skip `core.isReserved`, water, slopes > 0.7 rad; simple wind sway is welcome),
the village from `VILLAGE` (houses by `kind`, signs, dwamps, fences, plaza paving), the Hollow Crown ruins from `TEMPLE`
(pillar ring with colliders, cracked floor, floating rubble, causeway paving and arch), `STRUCTURES` by kind (`windmill`
with turning sails, `workshop`, `boardwalk`, `forgeRuin`, `tent`, `stall`, `lighthouse`, `jetty` — a pier running from its
point along its yaw over the water —, `ruinArch`), dressing for every `CAMPS` entry (campfire + 2–4 biome props inside
the radius, non-blocking), visible swirls for `UPDRAFTS`, and the map canvas.

Writes `G.env` (`biome` = `biomeAt(hero)`, `weather`, `wetness`, `night`, `light`, wind, sun direction, `inVillage`),
`G.time.hours/day/phase`; emits the `env:*` events; calls `setRimColor` and sets scene fog/background each frame.
Colliders: trees (r ≈ 0.5), big rocks/boulders/spires, building footprints (approximate with circles or oriented boxes
internally), temple pillars, village well/stalls. Use a uniform spatial hash; `resolveCircle` is called several times per
frame per character and must not allocate. Grass, flowers, reeds, small rocks, lily pads: no collision.

`getMapCanvas()`: 512×512 painted once at init — canvas (px, py) ↔ world `x = -600 + px/512*1200, z = -600 + py/512*1200`;
biome colours with soft height shading, sea, and nothing else (no icons; ui.js overlays those).

**`makeProp(kind, opts)`** — returns a new outlined object, base at origin, facing +Z, **not added to the scene** (the
caller positions and adds it). Every prop has `userData.radius` (collision radius, 0 = walk-through),
`userData.height`, `userData.setState(name)` and `userData.tick(dt, t)` (idle animation; the caller invokes it for
visible props). Unknown state names are ignored.

| kind | opts | states | Look (original designs) |
|---|---|---|---|
| `waypoint` | – | `dormant`, `active` | Waydwamp: a tall leaning stone lantern-post holding a hanging glass dwamp; dormant = dark with a faint ember, active = gold flame + slow ring of light |
| `chest` | `{ tier }` | `locked`, `closed`, `open` | wicker basket-trunk / gilded round-lid coffer / star-studded indigo reliquary; locked = wrapped in a dim ribbon of light |
| `shard` | – | `idle`, `hidden` | a hand-sized splinter of dark glass with stars inside, spinning, bobbing, with a soft halo |
| `shrine` | `{ type }` | `idle`, `active`, `solved` | low round dais with a bell-shaped stone in the middle |
| `pillar` | – | `off`, `lit`, `wrong` | chime pillar ~2.4 m with a hanging bell-crystal (radius 0.5) |
| `totem` | `{ element }` | `off`, `lit` | stone brazier/totem with the element's icon colour (radius 0.5) |
| `mote` | – | `idle`, `hidden` | small glowing ember mote |
| `loom` | – | `idle`, `weave` | the Skyloom: a tall wooden loom frame strung with threads of light (radius 1.6) |
| `cookpot` | – | `idle`, `cooking` | big kettle over a fire (radius 0.8) |
| `anvil` | – | `idle`, `strike` | anvil + small forge (radius 0.8) |
| `starAltar` | – | `idle`, `call` | the Starwell: a round stone well full of slowly turning starlight (radius 1.4) |
| `board` | – | `idle` | commission notice board (radius 0.7) |
| `gather` | `{ model, item }` | `ready`, `depleted` | per `GATHER.model`: berryBush, wheat, nest, pineCone, hive, glowcap, lotus, fishRipple, emberroot, pepperBush, frostmint, pearTree, oreVein |
| `pickup` | `{ color }` | `idle` | small bouncing loot orb |
| `questObject` | `{ model }` | `idle`, `used`, `open` | `brollyCrate`, `lampmoth` (tiny glowing moth, fluttering), `reedPile`, `crownGate` (double stone door 7 m wide with two round sockets; `open` = swung open; radius 0 — quests adds an obstacle) |
| `packSnail` | – | `idle` | Mr. Pemberton: a cart-sized snail carrying crates (radius 1.3) |

Done when: island renders at 60 fps with all biomes clearly different; `heightAt` matches the visible ground everywhere
(walk a hero-height marker across a ridge to check); sea, sky, sun/moon/stars, clouds, day/night, all six weathers work;
village, temple, structures, camps, updraft swirls exist; no scenery inside reserved zones; all prop kinds/states exist;
map canvas correct; no per-frame allocations; quality setting scales vegetation density / shadows / view distance.

### 10.4 `src/worlds/dwamptopia/battles/combat.js`

```js
export function init(ctx)
export function update(dt)
export function tryAction(kind)          // 'normal' | 'charged' | 'skill' | 'ult' | 'plunge' → ActionInfo | null
export function cancelAction()           // drop pending hits of the current action (player interrupted it)
export function pickTarget(maxRange)     // → Enemy | null (also sets G.player.targetId)
export function damageEnemy(enemy, spec) // → { dealt, killed, crit, reaction }  (shared result object)
export function enemyAttack(enemy, shape, opts) // → boolean (true if the hero was hit)
export function hurtHero(spec)           // { frac? (of max HP) | amount?, kind:'fall'|'env', element? } ignores DEF and iframes, ward absorbs → amount dealt
export function heal(target, spec)       // target: heroId | 'active' | 'all'; spec { frac?, flat?, source? } → amount
export function reviveHero(heroId, frac) // → bool
export function reviveAll(frac)          // every hero alive with frac of max HP, clears debuffs
export function addShield(spec)          // { hp, dur, element } party ward (replaces a weaker one)
export function applyAura(enemy, element)            // element contact without damage (rain etc.); may trigger reactions
export function applyStatus(enemy, id, dur, power)   // enemy status (STATUSES rules, boss conversion)
export function spawnProjectile(spec)    // → Projectile
export function addEnergy(heroId, amount)            // heroId | 'all'
export function cooldownInfo(heroId, out)            // out = { skill, skillMax, ult, ultMax, energy, energyMax }
```

**Action protocol (player ↔ combat).** player.js decides *when* an action may start (state, input); combat decides *if*
(cooldown, energy, stamina) and *what*. `tryAction(kind)`:
* `normal`: index = `G.player.combo` (reset to 0 when `G.time.now > G.player.comboT`); after starting, sets
  `combo = (index + 1) % chain.length` and `comboT = now + dur + C.COMBO_RESET`.
* `charged`: needs `G.player.stamina >= charged.stamina * staminaCostMul()`; subtracts it and sets
  `G.player.staminaLockT = C.STAMINA_REGEN_DELAY`. `skill`: needs `skillCd <= 0`; sets it to `cooldownOf`.
  `ult`: needs `energy >= ultCost` and `ultCd <= 0`; spends all energy. `plunge`: resolves `HEROES[h].plunge` instantly
  as a heavy circle at the hero's feet. Failure → `emit('action:denied')`, return `null`.
* Picks a target (`pickTarget`: locked target, else best enemy by distance and angle to the stick/camera direction within
  ~14 m for melee, 32 m for bow/focus; none if `G.settings.autoTarget` is false and no lock) and fills
  `G.player.targetId`, `G.player.aimX/Y/Z`.
* Returns **`ActionInfo = { kind, index, heroId, anim, dur, cancel, motion: {t0,t1,dist,hop}|null, iframes: [t0,t1]|null,
  faceYaw: number|null, t: 0 }`** (a reused object is fine) and emits `'action:start'`. player.js stores it in
  `G.player.action`, turns the hero to `faceYaw` when not null, plays `anim`, advances `action.t`, applies `motion`, and
  clears it at `t >= dur` (or earlier after `cancel` when the player moves/acts).
* combat schedules the action's `hits` at their `t` using the hero's **current** position/yaw at each hit time, emits
  `'action:swing'` for each, sets `G.player.iframeT` from `iframes`, then runs `effects`. All hit times are ≤ `cancel`.
* If the action ends early (hit-stun, death, forced switch) player.js calls `cancelAction()`; persistent effects already
  started (fields, drone, decoy, orbit, shield, infusion) stay.

**Hit resolution.** Shapes per data (`arc`, `circle`, `line` via `core.inArc/inLine` with the enemy radius as `pad`;
vertical reach: enemy feet within −1.5…+3.5 m of the hero's feet, flyers included). `proj` shapes call
`spawnProjectile`. Every hero hit also tests `G.strikeTargets` (sphere `r`) and calls
`t.onStrike({ element, heroId, kind })` once per swing/projectile.

**Damage, hero → enemy** (`damageEnemy(enemy, { heroId, mult | amount, element, kind, poise, heavy, noAura?, x?, y?, z? })`):
```
st     = heroStats(heroId)
raw    = amount ?? st.atk * mult * (kind is skill/ult ? skillScale(skillLv|ultLv) : 1)
bonus  = element === 'none' ? st.physBonus : st.elem[element]
crit   = rand() < st.crit ? 1 + st.critDmg : 1            (reaction / dot damage never crits)
dmg    = raw * (1 + bonus) * crit * reactionMult
         * defFactor(enemy.defense * (1 - defDown.power), st.level) * (1 - (def.resist[element] ?? 0)) * rand.range(0.95, 1.05)
```
Order: (1) if `enemy.invuln` → emit blocked hit, stop. (2) enemy shield up → `shield.hp -= dmg * shieldMult(element,
shield.element)`, no HP damage, no aura; at 0: `'shield:break'`, `staggerT = 3`, aura cleared. (3) aura/reaction:
no aura → set aura `{ element, t: C.AURA_DUR }` (`'aura:applied'`); same element → refresh; different → `reactionFor`,
clear aura, apply the reaction (per-enemy cooldown `C.REACTION_ICD`; if on cooldown just overwrite the aura).
(4) subtract HP, add poise damage (`poise` ≥ `enemy.poise` remaining → `staggerT = 0.6`, refill poise; elites/bosses:
1.2 s and only by poise), set `enemy.hitFlash = 1`, knock-back away from the hero by the weight of blow and target (src/worlds/dwamptopia/battles/push/)
(`enemy.knockX/knockZ`, m/s, enemies.js decays it). (5) emit `'hit'`. (6) `hp <= 0` → `enemy.alive = false`, XP
(`enemyStats.xp` to the active hero, `LEVELS.offFieldXp` share to the others), energy (`C.ENERGY_KILL`), roll drops
(`def.drops`, glint range, `def.starseeds`) → `'drop:spawn'`, `G.stats.kills++`, **emit `'enemy:killed'`** (enemies.js
plays the death and removes it). Heavy hits: `G.time.hitstop = 0.07`, `G.sys.fx.shake(0.25)`; frozen targets hit by
`heavy` lose Frozen and take a shatter burst (`STATUSES.frozen.shatterScale × reactionBase`).

**Reactions** exactly as the `REACTIONS` field comments in data.js say (mult, burst, statuses, spread, special). Burst and
special damage = `reactionBase(st.level) * scale * (1 + st.elem[element])`, kind `'reaction'`, does not apply auras.
`'reaction'` event + `G.stats.reactions++`. Statuses per `STATUSES` (`bossImmune` → `bossAs` conversion; Frozen
re-apply lock). Burn ticks every `tick` s. Enemy statuses live in `enemy.statuses[id] = { t, power }`; enemies.js
honours them (see 10.5).

**Energy.** Normal hit `C.ENERGY_NORMAL`, charged `C.ENERGY_CHARGED`, first hit of a skill `skill.energy`, kills
`C.ENERGY_KILL`, reaction specials; × `st.energyRate`; off-field heroes get `LEVELS.offFieldEnergy` of it. Cap = ult
cost; reaching it emits `'energy:full'`. Cooldowns tick for all heroes (on or off field); `'skill:ready'` when one ends.

**Enemy → hero.** `enemyAttack(enemy, shape, { dmg, element='none', knock=4, heavy=false, grounded=false })` with
`shape = { type:'circle', x, z, radius } | { type:'arc', x, z, yaw, range, arc } | { type:'line', x, z, yaw, length, width }
| { type:'ring', x, z, radius, width }` (ring = annulus `radius ± width/2`). Tests the active hero (radius
`C.HERO_RADIUS`; with `grounded:true` only if the hero's feet are < 0.5 m above the ground — rings and novas are jumped
over; vertical: |Δy| < 3). Misses if `G.player.iframeT > 0` (emit a `blocked` hit so the UI can show "Dodged").
Damage `= enemy.atk * dmg * (1 - atkDown.power) * defFactor(heroDef, enemy.level) * rand.range(0.95,1.05)`; ward
(`G.partyFx.shield`) absorbs first; then `hp`, `G.player.iframeT = C.HIT_IFRAME`, `G.player.hitstunT = heavy ? 0.5 : 0.22`,
push through `src/worlds/dwamptopia/battles/push/` (weaker when braced or warded, limited), element → `ELEMENTS[el].heroStatus` into `G.partyFx.statuses`
(Jolt drains stamina once), `'hit'` with `target:'hero'`, `fx.shake`. Hero at 0 HP: `'hero:down'`,
`G.sys.player.switchTo(nextAliveIndex, true)`; none alive → `G.stats.deaths++`, `'party:wiped'`, `setMode('dead')`.
Decoy (Niv): while alive, enemies within `tauntRadius` get `enemy.taunt = { x, z, t }` (enemies.js targets that point;
attacks aimed there hit nothing).

**Projectiles.** `spawnProjectile({ owner:'hero'|'enemy', heroId?, src? (enemy), x, y, z, dx, dy, dz (unit) | lob:{ tx, tz,
flight }, speed, radius, life, gravity=0, homing=0 (rad/s), targetId?, pierce=0, aoe=0, element, visual, mult | dmg,
kind, poise, heavy })` → pooled `Projectile { id, owner, heroId, src, x, y, z, vx, vy, vz, radius, life, age, gravity,
homing, targetId, pierce, aoe, element, visual, kind, alive }` in `G.projectiles`. They die on terrain
(`y < heightAt`), on `world.resolveCircle` hit (ignore for lobbed), on target hit (hero projectiles vs enemies and strike
targets; enemy projectiles vs the active hero), or at `life`. Emit `'proj:spawn'` / `'proj:hit'`. fx.js draws them from
`G.projectiles` (visual keys used by data: `arrow, frostArrow, voltOrb, voltOrbBig, pebble, tideGlob, glassShard,
starBolt, meteor`, plus `spore` for Sporestorm seekers).

**Hero kits.** Implement every `effects` kind documented in data.js (`infuse, field, decoy, drone, orbit, shield`) so
all four heroes' skills and ultimates work as their `desc` says, and every weapon passive kind (`procHit, nthHit,
afterSkill, afterUlt, onKill, onReaction, onSwitchIn`; `lowHp/highHp/always` are already inside `heroStats`).
Visuals through `G.sys.fx.spawn(...)` (§10.6) — combat never creates meshes.

**Environment.** While `WEATHER[G.env.weather].wet`: every 4 s `applyAura(enemy, 'tide')` to aggro'd enemies within
40 m, and the hero gets Soaked while swimming. `G.combat.inCombat` = any aggro'd enemy within 40 m or a hit dealt/taken
in the last `C.COMBAT_EXIT` s (events on change). `G.combat.hits` counts consecutive hero hits (reset after 3 s).
HP regen: none. Food and items are quests.js (it calls `heal`, `reviveHero`, `core.addBuff`).

Done when: all 4 kits (normal chains, charged, plunge, skill, ult) behave per data; all 15 reactions fire with their
effects; shields, statuses, DoTs, energy, cooldowns, drops, XP, wipes and revives work; projectiles are pooled; nothing
allocates per frame; `G.strikeTargets` are hit; weapon passives work; debug `__dbg.killAll()` is safe mid-frame.

### 10.5 `src/worlds/dwamptopia/creatures/enemies.js`

```js
export function init(ctx)
export function update(dt)
export function spawnAt(defId, x, z, level, opts)   // opts { group:'camp'|'summon'|'trial'|'boss', campId?, aggro? } → Enemy
export function despawn(enemy)                      // silent removal (no drops)
export function byId(id)                            // → Enemy | null
export function clearAll()                          // remove every live enemy (used on game:start / respawn)
```

**Enemy** (object in `G.enemies`):
```
{ id (unique int ≥ 1), defId, def, name, tag, level, elite, boss,
  x, y, z, yaw, radius, height, hover,               // y = feet (flyers: ground + hover)
  hp, maxHp, atk, defense,                           // from core.enemyStats (defense = stats.def)
  poise, maxPoise,
  shield: null | { element, hp, maxHp },
  aura: { element: null | id, t },  reactT,          // combat-owned
  statuses: {},                                      // combat-owned: id → { t, power }
  staggerT, knockX, knockZ, hitFlash,                // combat sets; enemies decays and applies
  taunt: null | { x, z, t },                         // combat sets
  invuln, hidden,                                    // enemies sets (boss intro; lurker submerged = untargetable)
  state, stateT, aggro, alive, removed,
  campId, group, spawnX, spawnZ,
  mesh }                                             // THREE.Group, enemies-owned
```
combat.js owns `hp, shield.hp, aura, reactT, statuses, staggerT (sets), knockX/Z (sets), hitFlash (sets), taunt, alive`.
enemies.js must: skip AI while `staggerT > 0` or a `stun`-kind status is present (frozen: also tint the model icy and
freeze its animation), not move while `rooted`, scale move speed by `1 - slow.power`, show the aura element as a small
coloured mote over the head (or leave it to the UI bar), flash white on `hitFlash`, slide by `knockX/Z`, and treat
`taunt` as the target position. `hidden` or `!alive` enemies must be ignored by targeting (combat checks both).

**Spawning.** Camps from `CAMPS`: when the hero is within `C.ENEMY_ACTIVE_RANGE` of a camp that is not cleared
(`G.world.camps[id]` unset, or `playSec - clearedAt >= camp.respawn` → delete the entry and respawn), spawn its
`spawns` at deterministic spots inside `camp.r` at `camp.level` (elites keep the level). Despawn (silently, restoring
nothing) beyond `C.ENEMY_DESPAWN_RANGE` when not aggro'd. When every spawned member of a camp is dead: set
`G.world.camps[id] = G.time.playSec`, `G.world.campsEver[id] = true`, emit `'camp:cleared' { first }`.
Night (`'env:phase'`): +1 Driftwisp per meadow/highlands camp is a nice touch, optional.
Enemies leash: beyond `def.leash` from spawn they drop aggro, walk home and heal to full.
On `'party:wiped'` and `'player:teleport'`: every enemy drops aggro and heals to full; summons and trial spawns despawn.
Movement uses `core.heightAt` for y, `core.slopeAt` to avoid walls (> `C.MAX_WALK_SLOPE`), stays out of water deeper
than 0.8 m (except lurkers and flyers), and `G.sys.world.resolveCircle` for obstacles; simple separation between enemies.

**AI archetypes and attack kinds**: exactly the lists in the data.js `ENEMIES` header comment. Attack flow: choose by
`range` band, `cd` and `weight` → **windup** (`emit('enemy:attack', phase 'windup')`, show a telegraph via
`G.sys.fx.spawn('telegraph', …)` for every AoE/line/ring/lob with `dur = windup`, the model plays an anticipation pose)
→ **strike** (`G.sys.combat.enemyAttack(...)` / `spawnProjectile(...)`, `phase 'strike'`) → `active` → `recover`.
Windups must be readable; nothing hits without a telegraph or a clear wind-up animation.
Exploders: if killed before the fuse ends they only pop harmlessly.

**Bosses** (`BOSSES`): dormant model present in the arena when available (`checkCond(requires)` and
`!G.world.bosses[id]` or `G.time.day - bosses[id].day >= respawnDays`). Fight starts when the hero enters `arena.r`:
`G.boss = { active:true, … }`, `'boss:start'`, intro (`invuln` for `phases[0].intro` s, show `line` as a toast of kind
`'area'`). Phase change when `hp/maxHp <= phases[i].at`: `invuln` for `intro`, `'boss:phase'`, optional `shield`,
attack set and `speedMul` switch, Noctyra's glow colour changes (`model.colors.p2/p3`), `dimArena` → ask
`fx.spawn('darkDome', …)`. Leaving `arena.leash` or `'party:wiped'` → full reset + `'boss:reset'`. On `'enemy:killed'`
of the boss: `G.world.bosses[id] = { kills+1, day }`, `G.stats.bossKills++`, `G.boss.active = false`,
`'boss:defeated'`, `emit('save:request')`.

**Models.** Procedural, toon-shaded, outlined, built from `def.model` (`kind`, `scale`, `colors`, `notes`): kinds
`gloomkin, shellback, wisp, puffcap, rimefang, lurker, sentinel, bramblemaw, noctyra`. Part-based animation (idle bob,
walk cycle, wind-up, strike, stagger, death squash-and-pop). Shielded enemies show the crystal shell and hide it when
`shield.hp <= 0`. Build one template per `defId` and clone (shared geometry/materials; a `unique` material only where a
per-enemy flash/tint is needed). No DOM here: bars are drawn by ui.js from `G.enemies`.

Done when: all 21 enemy defs + 2 bosses spawn, look distinct and fight per archetype with telegraphed attacks; camps
spawn/despawn/respawn and report clears; statuses/taunt/knockback/stagger respected; both bosses run all phases and
attack kinds, reset and respawn correctly; 20 simultaneous enemies stay at 60 fps.

### 10.6 `src/rendering/fx.js`

```js
export function init(ctx)
export function update(dt)
export function spawn(type, o)        // → handle (int, 0 if nothing persistent)
export function kill(handle)          // end a persistent effect early (fades out)
export function shake(amp, dur)       // raises G.cam.shake (metres, × G.settings.shake); dur optional
```
Common `o` fields (all optional): `x, y, z, element (id|'none'), color (hex, overrides element colour), scale, radius,
dur, yaw, dirX, dirY, dirZ, tx, ty, tz (end point), follow (any object with x,y,z or pos{x,y,z}: effect tracks it),
count`. Element colours come from `ELEMENTS[id].color/color2`.

| type | Meaning (who asks) |
|---|---|
| `hitSpark` | impact burst at x,y,z (`hit` events: fx does this itself) |
| `slash` | crescent swipe for a melee swing: `yaw`, `radius`, `arc`, element (`action:swing`: fx itself) |
| `elemBurst` | spherical elemental pop, `radius` (reactions, explosions) |
| `ring` | expanding ground ring to `radius` over `dur` (slams, novas; with `speed` grows continuously) |
| `pillar` | vertical column of light/fire/ice at x,z for `dur` |
| `beam` | straight beam from x,y,z to tx,ty,tz, `radius` = half width, for `dur` |
| `chain` | jagged lightning from x,y,z to tx,ty,tz (Conduct, drone zaps) |
| `zone` | persistent ground circle `radius` for `dur` (fields, heal zones, decoy pulse area); returns a handle |
| `telegraph` | **warning decal on the ground**: `shape:'circle'|'cone'|'line'|'ring'`, `radius`, `arc`, `length`, `width`, `yaw`, `dur` — fills up over `dur` then vanishes; red-orange by default, element-tinted rim |
| `trail` | ribbon following `follow` for `dur` (dashes, projectiles do this automatically) |
| `aura` | looping motes around `follow` in the element colour; handle |
| `shieldBubble` | translucent ward around `follow`; handle |
| `orbit` | `count` orbs circling `follow` at `radius`; handle |
| `drone` | Tock's Stormbrolly cloud hovering above `follow`; handle |
| `decoy` | Niv's snowglobe at x,y,z; handle |
| `crystal` | Prism shield crystal at x,y,z; handle |
| `heal` | rising green-gold motes on `follow` or point |
| `levelUp`, `unlock` | celebratory burst on `follow` |
| `pickup`, `chestOpen`, `shardCollect`, `waypointLight`, `shrineSolve`, `teleport` | landmark feedback at a point |
| `dust`, `splash`, `landing` | traversal puffs |
| `arrowRain` | falling streaks inside `radius` for `dur` (Aurora Volley) |
| `meteor` | falling fireball landing at x,z after `dur` |
| `darkDome` | dims the surroundings inside `radius` (Noctyra phase 3); handle |
| `lightning` | sky bolt at x,z |
| `text` | floating world label: `text`, colour (reaction names if ui does not draw them — **ui.js draws reaction labels; fx may ignore `text`**) |

fx.js **listens by itself** to: `hit` (sparks sized by `heavy/crit`, element coloured), `action:swing` (slash arcs),
`reaction` (signature burst per reaction id, in `REACTIONS[id].color`), `status:applied`, `shield:break`,
`enemy:killed` (pop + motes), `hero:healed`, `hero:levelup`, `hero:unlocked`, `party:switch` (swap flash),
`player:land/dash/splash/footstep` (dust), `chest:opened`, `shard:collected`, `waypoint:activated`, `teleport`,
`shrine:solved`, `boss:phase`, `env:lightning`, `loom:upgraded`. Others call `spawn` only for what the table marks.
It also renders every entry of `G.projectiles` each frame (pooled meshes keyed by `proj.id`, per `visual`, with a short
trail; unknown visual → element-coloured orb) and decays nothing in `G` except what it owns.
Particle system: one or two pooled `InstancedMesh`/`Points` batches (soft dots + shards), ≤ ~1500 live particles,
additive `glowMat`; ground decals as flat rings/discs slightly above `heightAt`. Unknown `type` → no-op returning 0.
Cheap "post": none required beyond fog (world) — optional vignette is ui.js CSS.

Done when: every type renders something clearly readable and in the game's bright style; all automatic listeners work;
projectiles are visible for all visual keys; handles can be killed; `follow` targets that disappear (enemy removed)
end the effect; zero per-frame allocations; 60 fps during an ultimate with 15 enemies.

### 10.7 `src/characters/player.js` and `src/mechanics/controls/input.js` (one builder)

**player.js**
```js
export function init(ctx)
export function update(dt)
export function updateCamera(dt)
export function teleport(x, z, yaw)          // ground snap, zero velocity, camera snap, 'player:teleport'
export function switchTo(index, forced)      // party slot 0..3 → bool
export function knockback(dirX, dirZ, speed) // horizontal impulse (unit dir), ignored while iframes
export function buildHumanoid(model, opts)   // → Humanoid (also used by quests.js for NPCs)
export function weaponTip(out)               // out {x,y,z}: world position of the active hero's weapon tip / focus
```
`Humanoid = { root: THREE.Group, height, setAnim(name, { speed?, once? }), update(dt, moveSpeed01), setFace(mood),
setWeaponVisible(bool), headPos(out) }` built from the MODEL SPEC in data.js (`HEROES[id].model` / `NPCS[id].model`):
anime proportions, canvas-texture face (eyes per `eyes.style/color`, brows, mouth; blink timer; `setFace('neutral'|
'happy'|'hurt'|'talk')`), hair by `style` with a little sway, outfit pieces by `style`, cape/scarf/skirt with simple
secondary motion, `extras`, weapon by `type` and colours, ink outlines (`outlineTree`). Part-based animation, no
skinning. **Animation names every Humanoid must accept** (unknown → idle): `idle, walk, run, sprint, jump, fall, glide
(Windkite visible), climb, swim, dash, hit, death, talk, wave, n1, n2, n3, n4, charged, skill, ult, plunge, land`
(attack poses differ per `weapon.type`: sword / bow / focus / glaive). `opts = { npc: true }` may build a lighter model
(no weapon, fewer segments).

Controller (mode `'play'`; in other modes: no input, keep animating; `'dead'`: death pose):
* Reads `G.intent`. Movement relative to `G.cam.yaw` (§3). Speeds and costs from `C`, × `heroStats(active).moveSpd`,
  × `(1 − slow)` for hero statuses `chill`/`snare` in `G.partyFx.statuses` (`snare` also blocks dash). Every stamina
  cost × `core.staminaCostMul()`; regen `C.STAMINA_REGEN`/s after `C.STAMINA_REGEN_DELAY` (× 0.5 while `soaked`), not
  while climbing/gliding/swimming/sprinting. `G.player.maxStamina = core.maxStamina()` (refresh on `loom:upgraded`).
* Ground: follows `heightAt`; cannot walk up slopes > `C.MAX_WALK_SLOPE` (slides down them); obstacles via
  `G.sys.world.resolveCircle`; stays inside `core.inWorld`.
* Jump (`C.JUMP_SPEED`), gravity, air control; **glide** when `intent.jump` pressed in the air (or jump held 0.25 s
  while falling) and `G.quests.flags.windkite`: fall speed `C.GLIDE_FALL`, forward `C.GLIDE_SPEED`, stamina drain; inside
  `core.updraftAt` rise at `updraft.strength` up to `ground + updraft.h`; ends on landing, `intent.drop`, jump again or
  no stamina. **Climb**: pushing into ground steeper than `C.CLIMB_SLOPE` (or touching it in the air) attaches; move
  along the surface at `C.CLIMB_SPEED` (use `normalAt`), jump = climb-leap (`C.COST_CLIMB_JUMP`), `intent.drop` lets
  go, top-out when the slope ahead flattens, fall when stamina hits 0. **Swim** when water depth > `C.SWIM_DEPTH`
  (feet at `-C.SWIM_DEPTH + 0.2`), sprint = fast swim; stamina 0 in water → `G.sys.combat.hurtHero({ frac: 0.12,
  kind:'env' })` and `teleport(safeX, safeZ)`. **Dash** on `intent.dash` (ground, `C.COST_DASH`, `C.DASH_CD`):
  `C.DASH_TIME` at `C.DASH_SPEED`, sets `G.player.iframeT = C.DASH_IFRAME`; holding sprint afterwards = sprint.
  Fall damage: landing faster than `C.FALL_DMG_SPEED` → `hurtHero({ frac: (v − threshold) * C.FALL_DMG_PER, kind:'fall' })`
  (none when gliding or landing in water). Plunge: `intent.attack` in the air with ≥ `C.PLUNGE_MIN_HEIGHT` below →
  state `'plunge'` (fast dive), on landing `G.sys.combat.tryAction('plunge')`.
* Updates `safeX/safeZ` when grounded on dry walkable ground and not in combat.
* Combat input (ground only): `intent.attack` → `tryAction('normal')` when `action` is null or `action.t >= action.cancel`;
  `intent.attackHeld && intent.attackHeldT >= C.CHARGE_HOLD` (once per hold) → `tryAction('charged')`;
  `intent.skill` → `'skill'`; `intent.ult` → `'ult'`. Then follow the action protocol in §10.4 (store `ActionInfo`,
  face `faceYaw`, play `anim`, apply `motion`, clear on end; `cancelAction()` if interrupted before `cancel`).
  `hitstunT > 0` → state `'hitstun'`, no control.
* `switchTo(index, forced)`: valid slot, different hero, hero alive, and (`forced` or (`switchCdT <= 0` and not inside an
  action's iframes)) → swap the visible model (keep position/velocity/state), `G.party.active`, `G.player.heroId`,
  `switchCdT = C.SWITCH_CD`, `cancelAction()`, `'party:switch'`. `intent.switchTo` calls it. Keep all four hero models
  built lazily and cached. Rebuild weapon colours on `'equip:changed'` (weapon look may vary by rarity colour only).
* Emits `player:*` events (footsteps with `core.surfaceAt`, on the walk cycle).

Camera (`updateCamera`): third-person orbit around the hero's chest (`pos.y + 1.35`), `G.cam.yaw/pitch/dist` from
`intent.lookX/lookY/zoom` (limits in `C`), smooth follow, pulled in by `core.raycastTerrain` so it never goes under the
ground (min 0.4 m above `heightAt`), FOV kick when sprinting/gliding (± 6°), shake from `G.cam.shake` (random offset,
decay ~6/s). `intent.lockOn` toggles `G.player.lockOn` (camera eases to keep `targetId` in view). Dialogue: ease to
frame `G.cam.focus` and the hero together. Title: slow orbit per `WORLD.titleCam`. Writes `G.cam.x/y/z/fx/fy/fz` and the
THREE camera.

**input.js**
```js
export function init(ctx)
export function update(dt)                  // fills G.intent (levels, edges, look deltas) from all devices
export function endFrame()                  // core.clearIntentEdges(G.intent)
export function requestPointerLock()        // call from a user-gesture handler; safe no-op on failure
export function exitPointerLock()
export function wasCaptured()                       // mouse play with working capture: ui.js takes the lock back after menus / choices
export function setVirtualStick(x, y)       // touch stick, −1..1 (x right, y forward)
export function setVirtualButton(name, down) // 'attack','skill','ult','jump','sprint','interact','drop','lockOn','switch1'..'switch4','map','pause'
export function addVirtualLook(dx, dy)      // radians (touch drag on the look area)
```
Bindings — keyboard/mouse: `WASD` move · mouse look (pointer lock; **fallback when lock is unavailable: hold right mouse
button and drag**; arrow keys also turn the camera) · wheel zoom · `LMB` attack / hold = charged · `E` skill · `Q`
ultimate · `Space` jump/glide/climb-leap · `Shift` dash (tap) / sprint (hold) · `F` interact & confirm · `1–4` switch ·
`X` drop / cancel glide · `T` or middle mouse lock-on · `M` map · `C` character · `B` inventory · `J` quests · `G` Star
Call · `Esc`/`P` pause · `Enter` confirm. Gamepad (standard mapping): left stick move, right stick look, A jump, B dash/
sprint, X attack, Y skill, RB ultimate, LB interact, d-pad switch, Start pause, Back map, R3 lock-on.
Rules: mouse buttons count only when the event target is the canvas; clicking the canvas in mode `'play'` requests
pointer lock; losing pointer lock in mode `'play'` (the browser eats Esc) sets `intent.menu = 'pause'`; keys are ignored
while an `<input>` has focus; `lookX/lookY` include `G.settings.sens` and `invertY`; `intent.menu` is set in every mode
(ui decides); `intent.device` follows the last device used; all listeners are added once; `blur` releases every key.

Done when: all traversal states work and feel responsive at 60 fps; stamina rules hold; the four heroes are visibly
different, animate every listed animation and switch instantly; camera never clips into terrain; touch and gamepad
drive the same intents; NPC humanoids build from every `NPCS[*].model`; no per-frame allocations.

### 10.8 `src/worlds/dwamptopia/adventure/quests.js` (logic only: no DOM; meshes come from `world.makeProp` / `player.buildHumanoid`)

```js
export function init(ctx)
export function update(dt)
// dialogue
export function startDialogue(dialogueId, npcId)   // → bool
export function advance()                           // next line / close (ui click, F, Space, Enter)
export function choose(index)                       // pick a choice
// quests
export function startQuest(id)   export function trackQuest(id)
// world interactions
export function interact()                          // use G.focus (also called on intent.interact)
export function teleport(waypointId)                // → { ok, reason }
export function offerShards()                       // spend shards at the Skyloom → { ok, levels, reason }
// items & gear
export function useItem(itemId, heroId)             // food / xp items → { ok, reason }
export function cook(recipeId, count)               // → { ok, reason }
export function buy(shopId, index, count)           // → { ok, reason }
export function shopStock(shopId)                   // → [{ index, item (ref), price, left, info }]
export function sell(ref, count, uid)               // items by ref+count, weapons/relics by uid → { ok, glint, reason }
export function equipWeapon(heroId, uid)            // type must match; swaps with the previous owner
export function equipRelic(heroId, slot, uid)       // uid null = unequip
export function weaponUpgradeCost(uid)              // → { glint, items:[[id,n]], maxed }
export function upgradeWeapon(uid)                  // → { ok, level, reason }
export function relicUpgradeCost(uid)   export function upgradeRelic(uid)
export function skillUpgradeCost(heroId, which)     // which 'skill' | 'ult' → { glint, items, maxed }
export function upgradeSkill(heroId, which)
// star call & commissions
export function starCall(count)                     // 1 or STAR_CALL.cost.multiCount → { ok, results, constellation, reason }
export function claimCommission(id)   export function claimCommissionBonus()
```

**Entities.**
`Interactable = { id, kind, x, y, z, radius, prompt, label, enabled, auto, obj, ref }` in `G.interactables`;
kinds: `npc, waypoint, chest, shard, shrine, gather, pickup, loom, cookpot, anvil, starAltar, board, questObject, mote`.
`G.focus` = the nearest `enabled`, non-`auto` interactable within `C.INTERACT_RANGE + radius` (prefer the one closest to
the hero's facing); ui shows `[F] prompt — label`. `auto` ones (shards within `C.SHARD_RANGE` of the hero's chest,
pickups, motes) trigger on proximity. Pickups from `'drop:spawn'` pop out, land, then fly to the hero inside
`C.MAGNET_RANGE` and `core.grant` their contents (source `'drop'`).
`Npc = { id, def, x, y, z, yaw, humanoid, visible, marker }` in `G.npcs` (`marker`: `'quest'` offers a quest,
`'turnin'` advances one, `'shop'`, `null`) — built from `NPCS` (hero stand-ins use `HEROES[def.hero].model`), shown only
while `checkCond(def.showWhen)`; they idle, turn to face the hero when near, play `talk` while speaking, and show a
bark bubble (toast-free: put `npc.bark = { text, t }` on the entity for ui.js) now and then. Brindle's `pet`.
Landmark props are created from the placement lists with `G.sys.world.makeProp` on `'game:start'`, positioned at
`heightAt`, added to the scene, state set from `G.world`, hidden beyond `C.LANDMARK_VIS_RANGE` (check a few per frame),
and ticked while visible. Add `world.addObstacle` for props with `userData.radius > 0` and for the closed Crown Gate
(remove when the `crown_open` flag is set).

**Talking to an NPC** picks, in order: (1) an active quest's current `talk` objective for this NPC → its dialogue (the
objective completes when the dialogue ends); (2) a quest with `giver === npc`, state `'available'`, with an `offer`
dialogue → that dialogue (its choice starts the quest); (3) the first `def.talk` entry whose `when` holds.
`mq1` has `autoStart` (started on a new game; later main quests are started by dialogue actions).
Dialogue runner: `setMode('dialogue')`, fill `G.dialogue`, `G.cam.focus` on the NPC's head, emit `dialogue:*`; advance on
`intent.interact/confirm/attack` or `advance()`; choices by `choose(i)` or `intent.switchTo` 1–4; at the end run
`actions` (all kinds listed above `DIALOGUES` in data.js; `openShop/openMenu` → `emit('menu:open', …)` after closing),
then `next`, then `setMode('play')`.

**Quest state machine.** Objective types and semantics: the comment above `QUESTS` in data.js. `G.quests.active[id] =
{ step, prog[], base }` (`prog[i]` = current count for objective i, `base` = baselines captured when the step began).
Step complete → run `onComplete` actions and **immediately** advance (`'quest:step'`) or finish; if the step has `say`,
that dialogue then plays (its actions run when it ends). Finish:
grant `rewards` (`grantPartyXp`, `grant` glint/starseeds/items, source `'quest'`), `done[id] = true`,
`'quest:completed'`, then `startQuest(quest.next)` if set, `emit('save:request')`. `startQuest` called from a dialogue
action or `next` ignores `requires`; the `take` action removes up to n and never fails. Track the newest main quest by
default. Commissions: roll on a new day (and
on game start if `G.commissions.day !== G.time.day`) from `COMMISSIONS.pool` (seed = day), track, `claimCommission`.

**Interactions.**
* Waydwamp: dormant → `[F] Light` → `G.world.waypoints[id] = true`, `'waypoint:activated'`, reward 4 Starseeds;
  active → `[F] Rest`: `combat.reviveAll(1)` … only if not in combat, sets `G.world.lastWaypoint`, `save:request`.
  `teleport(id)` requires the dwamp lit, mode menu/play, not in combat → `player.teleport`, sets `lastWaypoint`.
* Chest: hidden/`locked` while its `lock` is unmet (camp not cleared since spawn → `G.world.camps[id]`/`campsEver`,
  shrine unsolved, boss undefeated); `[F] Open` → loot per `CHEST_TIERS` (+1–2 gather items of the biome for
  wicker/gilded), `G.world.chests[id] = true`, `'chest:opened'`, `G.stats.chests++`. Opened chests stay open forever.
* Hollow Shard: auto-collect → `grant('shards', 1, 'shard')`, `G.world.shards[id] = true`, `'shard:collected'`.
* Skyloom `offerShards()`: every `LOOM.perLevel` shards = +1 `loomLevel` (max `LOOM.maxLevel`), `LOOM.rewards`,
  milestones, `'loom:upgraded'`.
* Gather node (`core.gatherNodes()`): `[F] Gather` → `grant(item, yield)`, `G.world.gather[id] = playSec + respawn`.
* Service props at `VILLAGE.props` → `emit('menu:open', { menu })` (`loom`, `cooking`, `forge`, `starcall`,
  `commissions`). Cookpots also at camps are not required.
* Quest objects (`QUEST_OBJECTS`): exist while `showWhen` holds; `[F] prompt` needs `requires` (else toast `lockedText`);
  using one sets `G.world.questObjects[id]`, state `used`, completes `interact` objectives. `crown_gate` → flag
  `crown_open` comes from the `mq6_gate` dialogue; then state `open`.
* **Shrines** (`SHRINES`; reward: unlock chest `ch_<shrineId>`, `reward.starseeds/items`, `G.world.shrines[id]`):
  `sequence` — `pillars` pillar props on a circle (radius 5.5) around the altar, registered in `G.strikeTargets`;
  `[F] Listen` plays the `order` (each pillar `lit` 0.6 s, with `'shrine:progress'`); the player must strike them in that
  order; wrong → all `wrong`, reset, `'shrine:failed'`. `element` — one totem per entry (circle radius 5), each lights
  when struck with **its** element; all must be lit within `time` s of the first or they go out. `timetrial` —
  `[F] Begin` spawns `motes` auto-collect motes on a loop within `radius` (reachable ground + 1.2 m, a few on small
  hops), `time` s countdown shown via `'shrine:progress'`. `trial` — `[F] Begin` spawns `waves` in sequence with
  `G.sys.enemies.spawnAt(…, { group:'trial' })` at `level`; all dead within `time` → solved; wipe/leave 40 m/timeout →
  failed (despawn).
* Areas: entering an `AREAS` radius sets `G.env.area` and emits `'area:entered'` (banner once per visit; first visit
  recorded in `G.world.areas`).

**Economy.** `useItem`: food per `ITEMS[id].use` (`heal` → `combat.heal`, `revive` → `combat.reviveHero`, `buff` →
`core.addBuff`; refuse when pointless: full HP, nobody fallen), xp items → `core.grantXp`. `cook`: known recipe +
ingredients. Shops: stock per day in `G.world.shop`, restock on `'env:newDay'`; buying `recipe:` teaches it. `sell`:
`floor(price * 0.3)` or `sell` field; key items and equipped gear cannot be sold; weapons/relics sell for
`rarity² × 60`. Upgrades per `WEAPON_UPGRADE / RELIC_UPGRADE / SKILL_UPGRADE` with `LEVELS` caps. Star Call exactly per
the `STAR_CALL` comment (pity counters in `G.starcall`, history capped at 40, `G.stats.calls`), results granted with
source `'starcall'`, `'starcall:result'`.

Done when: the whole main chain `mq1 → mq6` can be completed start to finish, all 8 side quests and commissions work,
every interaction above works and persists across save/load, no objective can dead-end (already-met conditions count),
all shrine types are solvable, and `update` stays cheap (throttle proximity scans; no per-frame allocations).

### 10.9 `src/audio/audio.js`

```js
export function init(ctx)
export function unlock()            // create/resume the AudioContext; call from a user gesture (ui does)
export function update(dt)
export function play(name, opts)    // one-shot SFX by name; opts { x, z (distance attenuation), vol, pitch }
export function setMusic(cue)       // force a cue id or null = automatic
```
All synthesis (oscillators, noise buffers, filters, envelopes, a small convolution-free delay/reverb). Volumes from
`G.settings.master/music/sfx` (`'settings:changed'`). Never throws if WebAudio is missing; silent until `unlock()`.
**Music** is generative and original: a bar clock with chord progressions and melodic phrases drawn from
`BIOMES[b].music` (`root`, `scale` → `SCALES`, `bpm`, `lead`, `mood`), one distinct theme per biome, `MUSIC_CUES.village`
inside Dwampville (`G.env.inVillage`), the `night` modifier at night, a `combat` layer cross-faded in while
`G.combat.inCombat`, boss cues from `BOSSES[id].music` on `'boss:start'` (back on defeat/reset), `title` on the title
screen, a short `victory` sting on `'boss:defeated'` and `'quest:completed'`. Cross-fade 2–3 s between states; weather
and ambience beds (`BIOMES[b].ambience`: birdsong, wind, frogs, embers, coldwind, hollow; rain/snow/thunder).
**SFX** for every event in §9 that lists audio (footsteps per `surface`, jump/land/dash/glide loop/climb/swim, swings per
weapon type, hits per element + crit + heavy, each reaction (15 short signatures may share 5–6 timbres with different
pitches), statuses, shield break, enemy windup/strike/death, pickups, chest tiers, shard, waypoint, shrine progress/
fail/solve, level up, hero unlocked, UI open/close/click/hover/error, dialogue blips per speaker pitch, toast, Star Call
(rising tones per tier), cooking, teleport, low stamina, hero down, party wiped). SFX names are internal except those
others may pass to `play`: `'ui:click', 'ui:error', 'coin', 'sparkle', 'chime'`.

Done when: music plays and changes with biome/time/village/combat/boss without clicks; every listed event has a sound;
volumes and mute work; ≤ 32 simultaneous voices; no audio before the first gesture; no console errors without WebAudio.

### 10.10 `src/ui.js` (+ `src/ui.css`, `index.html`)

```js
export function init(ctx)
export function update(dt)
export function openMenu(id, arg)     // same ids as G.menu
export function closeMenu()
export function skipTyping()          // completes the line being typed → true; quests.js asks before advance()
export function toast(text, kind)     // also triggered by the 'toast' event
```
**Visual identity — "lantern paper"** (`UI_THEME`): warm cream paper panels with deep-indigo ink text, lantern-gold
accents, soft rounded "paper-lantern" shapes (pills, 22 px radii, one notched corner on big panels), thin constellation
line-work (dots joined by hairlines) as decoration, gentle drop shadows, Fredoka for headings/numbers and Nunito for
body. Element and rarity colours from data. Smooth but quick transitions (120–220 ms). No dark glass HUD, no diamond
party frames, no copied layouts or icons from other games: design every icon as a simple original glyph.
DOM only, inside `#ui-root`; per-frame updates must touch only `transform`/`opacity`/text that changed.

Screens and HUD:
* **Boot/title**: `boot:progress` bar; on `boot:ready` the title (game name, tagline, a random `TIPS` line) with
  *New Game*, *Continue* (if `hasSave`), *Settings*; New Game over an existing save asks for confirmation in a DOM
  dialog. Button handlers call `G.sys.audio.unlock()` and `G.sys.input.requestPointerLock()` then emit `ui:newGame` /
  `ui:continue`.
* **HUD** (mode play): party list (portrait chip in hero colours, HP bar, energy pip, key number, active highlight,
  fallen state, switch cooldown), active hero HP + ward bar + level, **stamina ring** near the hero (only when below
  max), skill and ultimate buttons with radial cooldown (`combat.cooldownInfo`) and energy fill, buff/status icons with
  timers (`G.partyFx`), minimap (rotating with the camera, from `world.getMapCanvas()`, markers: hero arrow, lit/dormant
  Waydwamps, NPC markers, tracked objective via `core.objectiveMarker`, aggro'd enemies, unopened visible chests within
  60 m, boss), clock/weather chip, quest tracker (tracked quest name, step text, `prog/target` per objective, distance),
  interaction prompt from `G.focus`, currency chips, combo counter (`G.combat.hits`), toasts (queue, max 4), item-gained
  feed, area banner, level-up and quest-complete fanfares, low-HP vignette, "Dodged" / reaction name labels,
  **damage numbers** (pooled DOM, world→screen with `G.three.camera`, coloured by element, bigger on crit; off if
  `G.settings.dmgNumbers` is false), **enemy bars** (pooled, for alive non-hidden enemies within `C.BAR_RANGE` that are
  aggro'd or damaged: name, level, HP, shield bar in the shield element colour, aura dot, status pips), **boss bar** (top
  centre on `boss:start`: name, title, phase pips, HP, shield), NPC bark bubbles and markers (`G.npcs[*].marker/bark`),
  objective beacon at the screen edge.
* **Dialogue box** (mode dialogue): speaker name plate in the speaker colour, typewriter text (click/`advance()` skips
  then advances), choices as buttons (1–4), calls `G.sys.quests.advance()/choose(i)`.
* **Menus** (mode menu; open via `G.intent.menu`, the `menu:open` event, or HUD buttons; `Esc`/`intent.cancel` closes;
  opening calls `setMode('menu')`, sets `G.menu`, `G.sys.input.exitPointerLock()`; closing → `setMode('play')`):
  pause (resume, settings, save, quit to title), **character** (per hero: stats from `heroStats`, XP bar, weapon and
  two relic slots with pickers and upgrade, skill/ultimate descriptions with upgrade buttons, use XP items),
  **inventory** (tabs: weapons, relics, food — use on a chosen hero —, materials, key items; sell), **map** (full
  island from `getMapCanvas()` with pan/zoom, all markers, legend; click a lit Waydwamp → *Travel* → `quests.teleport`),
  **quests** (main/side lists by `core.questState`, steps, rewards, track button), **Star Call** (original
  presentation: you raise a paper lantern into the Hollow; stars fall one by one and are joined into a hand-drawn
  constellation named from `STAR_CALL.constellations`; the brightest star's colour shows the best tier; then result
  cards flip. Shows cost, Starseed balance, both pity counters as "calls until a guaranteed Lustrous/Radiant", the
  drop table with rates, history. **No currency packs, no purchase or payment UI, no real-money wording.**),
  **shop** (`quests.shopStock/buy`), **cooking**, **forge**, **Skyloom**, **commissions**, **settings** (volumes,
  sensitivity, invert Y, quality, shake, damage numbers, touch controls, auto-target, show FPS; each change writes
  `G.settings`, emits `'settings:changed'`, calls `core.saveSettings()`).
* **Death screen** on `party:wiped`: "The dwamps went dark…" + *Rekindle at the last Waydwamp* → `emit('ui:respawn')`.
* **Touch controls** (shown when `G.settings.touch === 'on'`, or `'auto'` and a touch event was seen): left virtual
  stick, right-side look drag area, buttons attack (hold = charged), skill, ultimate, jump, sprint/dash, interact
  (appears with `G.focus`), four hero chips, map and pause — all through the `G.sys.input.setVirtual*` API.
* `screen:flash` overlay; FPS counter if enabled; keyboard hint strip that adapts to `G.intent.device`.

Done when: every screen above exists, is keyboard/mouse and touch operable, never blocks the canvas when closed, reads
only from `G`/core/data and acts only through `G.sys.*` functions and events; nothing overlaps at 1280×720 or on a
390×844 phone in landscape and portrait is at least usable; HUD costs < 1 ms per frame.

---------------------------------------------------------------------------------------------------------------------

## 11. Self-check tools (Node ≥ 18, run from the project folder)

* `node tools/validate.mjs` — data cross-references, placements on dry land, new-game/save round trip, rule helpers.
* `node tools/map.mjs` — ASCII map of biomes/sea and key heights.
* `node --import ./tools/stub/register.mjs tools/smoke-toon.mjs` — runs `toon.js` logic against a stub of three.
* `node --check src/<yourfile>.js` — syntax. Pure-logic parts of your module can be exercised in Node the same way
  `validate.mjs` does (import `../src/core.js`, call `core.buildTerrain()`, `core.newGame()`).
* `tools/gen-placements.sh` and `tools/build-data.sh` regenerate `src/worlds/dwamptopia/content/data.js` from `tools/parts/*` — architect only.

Open `index.html` through any static file server (ES modules do not load from `file://`).
