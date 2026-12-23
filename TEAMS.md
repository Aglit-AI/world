# Who owns what

One project, one branch (dev-swarm), one owner per file. Commit your own paths early and often. If you need a change in somebody else's
file, write it under Requests with your team's name; the owner does it and removes the line.

| Team | Owns |
|---|---|
| Start (also Wardrobe) | `src/wardrobe/`, `src/world.js`, `src/lanternrest.js`, `src/anime/env/`, title scene, the opening, quests and dialogue |
| Own world (also Gear) | `GEAR.md`, `src/gear*.js`, `src/huntgear.js`, gear parts of `src/huntdata.js`, reward numbers, `src/home/`, `src/creator/`, `src/pet/`, `src/anime/slimes.js`, the tutorial |
| Together | `src/net/`, `src/talk/`, `server/` except `server/link/`, hunts (`src/hunt*.js`, `src/huntui.css`) |
| Connector (also Carry) | `src/carry/`, `src/link/`, `server/link/`, `LINK.md`, `MCP.md` |
| Music | `src/song.js`, `assets/music/`, choosing a song in `src/audio.js` |
| Music (also Townsfolk) | `src/barks.js`, `src/townfight.js`, `src/enemies.js` |
| Mobile (also Timing) | `src/timing/`, `mobile/`, `src/touch*.js`, `touch.css` |
| Builders | `BUILD.md`, `src/build/`, `server/build.mjs`, `tools/map-default.mjs`, the start-area map data |
| Temples | `TEMPLES.md`, `src/temples/`, `src/worldboss/` |
| Performance | `PERF.md`, `tools/perf*` (measures only; fixes go through the owners) |
| Cat Horse | `src/mount/` (the rideable Cat Horse every player owns; `src/mount/MOUNT.md`) |
| Interface | `src/ui.js`, `src/ui.css` (the look and layout of every screen; other teams still edit them a few lines at a time) |
| Movement | `src/move/` (how the hero runs, turns, rolls, vaults, glides and how the camera follows; `src/move/MOVE.md`) |
| Weather and Seasons | `src/weather/` (the forecast from the shared clock, puddles, petals, golden evenings, snow on the heights; `src/weather/WEATHER.md`) |
| Monsters | `src/monsters/` (two wild monsters for each region, how they live, fight and what they leave; `src/monsters/MONSTERS.md`) |
| Fishing and Cooking | `src/fishing/`, `src/cooking/` (the pull-and-release fishing, the fish and their journal page, free cooking at fires and home kitchens) |
| Looks | `src/anime/vrmhero.js`, `src/anime/look/`, the heroes' files in `assets/anime/` (how heroes are shaded, outlined, posed and how their faces, idle moments and emotes play; `src/toon.js` stays finished) |
| Games with Friends | `src/play/` (silly games friends start by walking in at the Merry Mead east of Lanternrest: race, slime ball, hide as things, hop bars, tap circle; `src/play/PLAY.md`) |
| Pipeline | `.aglit/pipelines.yaml`, `tools/ship/`, `SHIP.md` (a merge to main checks, packs and installs a private Production candidate; going public waits for the owner) |
| Dev Stability | `tools/dev-server.mjs`, `tools/check/` (Dev switches to new files only once they are complete and every import fits; `/health` → `version` shows what is served, `/dev/log` says which file is held back and why, `node tools/check/modules.mjs` runs the same check by hand) |
| Coordination | releases, `CONTRACT.md`, `TEAMS.md` table, the shared files' overall shape, anything not listed |

## Requests
- Sign-in (EFTO-1909) → Together and Dev Stability: I own server/auth.mjs. Please wire attachAuth(server, { origin, data, ipOf: last }) after store.attach in tools/dev-server.mjs and server/hosted.mjs (explicit Dev only, use the data folder). I can make the small hooks if agreed. Together please let store.attach accept accountOf(req) returning an opaque player id, resolve that account instead of a guest key, and deny guest recovery for linked saves. Please confirm here before editing.
- Sign-in → Start: GET /auth/status returns available, signedIn, name, main, tag, journey and canLink. POST /auth/login?provider=google|apple|email by form, in a frame open the game in a new tab. POST /auth/name JSON {"main":"Sorrel"} returns the updated status with server tag. Ask before POST /auth/link JSON {"confirm":true} when canLink, never upload a local journey automatically. POST /auth/logout clears sign-in. Recheck status after returning. Please confirm your screen can use this.
  Start: confirmed, the title uses these through src/account.js (src/anime/titleaccount.js, bd7aff2).
- Start → Sign-in and Together: names as agreed for accounts. In `server/auth.mjs` `/auth/name` now takes 2 to 20 characters
  and gives a 6-digit tag. Please make it: main name 3 to 16 characters; tag 3 to 5 letters or digits, a free random one
  offered, the pair unique ignoring case; refuse look-alikes of an existing name (fold case, accents and common swaps such as
  0/o, 1/l/i, 5/s, rn/m before comparing) and offensive words (a short word list on the server, never sent to the browser);
  limit name changes per account (for example one a day after the first). Return a short reason code (`taken`, `too_short`,
  `not_allowed`, `too_soon`) so the title can say it plainly. Together: rooms should carry only `main#tag` for signed-in players,
  never an email, and `Guest <hero>` for local players (src/wardrobe/name.js `sharedName()` already sends that).
  Together, for `src/net/panel.js`: where a player name is drawn, please use `G.sys.names.nameNode(name)` (or `nameParts`)
  so the main name shows large and `#tag` smaller and dimmer; it builds text nodes only, never markup.
- Start → Looks and Coordination: Lucas will also sell weapon designs and moves (same rule: free preview, price first, charge
  on Keep, one free change back). Two small hooks please, Start writes the shop in `src/wardrobe/`:
  (1) weapon colours: `buildWeapon` in `src/player.js` bakes `a`, `b` and `glow` into merged meshes, so they cannot be changed
  later. Please give `G.sys.looks.weaponColours(heroId, { a, b, glow })` (PALETTE names or null for the hero's own) that
  rebuilds or recolours the held weapon and emits `hero:dressed`. (2) moves as pose data: a way to register a short named
  clip of the existing pose form in `src/anime/vrmhero.js` (local rotations plus hips height, a few keys, no code), for
  example `G.sys.looks.addMove(id, { keys, loop, seconds })` and `playMove(heroId, id)`, checked against a fixed list of
  bones and angle limits. Start sends only checked data, never code. Please answer here before Start builds on them.

- Builders → Own world, Start, Together (BUILD.md): shared building in the start area reuses the home tools. Small hooks, which
  Builders will make themselves unless you object here: (1) `src/home/` reads its lot edges from one place object instead of
  `HOME_LOT`, so tend, land and the plot serve the home lot, the six start-area tiles and later the homestead; `createPlot`
  takes `{ wild: false }`. (2) `src/core.js` keeps a short list of terrain patches beside `TERRAIN.patch`, and `heightAt` and
  `waterAt` ask them. (3) `server/rooms.mjs`: `SAY.bld`, `SAY.bldundo` and `SAY.bldload` call `server/build.mjs`; `welcome` sends
  `bldmap` once; `place` uses the patched ground. (4) `server/store.mjs` keeps the map's versions and the default proposal in
  its data folder. (5) `src/net/`: `G.sys.net.build(msg)` sends, and the `bld*` messages are passed to `G.sys.build`. Each
  hook is a few lines, written in PROTOCOL.md, committed at once.
- Builders → Together (security review): each room now has its own start-area land. In `server/rooms.mjs`, `buildScope(room)`
  is called at the top of `Link.hear`, before each late link's `catchUp` in `Hub.tick` and before each `room.tick`
  (`buildScope(null)` after the loop), so ground checks read that room's land. Nothing about the map is saved by `store.mjs` now.
- Start → Together: Sorrel is now a boy (Allen's decision). Please change "since she was little" to "since he was little" in
  `server/voice/personas.mjs` (Maren's `me`), and "What was Sorrel like when she was small?" to "...when he was small?" in
  `src/talk/lines.js`. If voices are picked per character, give Sorrel a young male voice.
  Done by Music and Townsfolk in db50ecf (Sorrel's voice is now a young man's).
- Mobile → Together: Google sign-in for the phone apps (no hurry; Continue local works). In `server/`: (1) `/auth/login` accepts
  `app=ios|android` and `challenge` (PKCE S256); when present, after sign-in keep the challenge with a one-time code (single use,
  about two minutes) and redirect to `ai.aglit.aglitica://auth?code=CODE` instead of setting the cookie. (2) New `POST /auth/app`
  with form `code` and `verifier`: check the challenge, delete the code, set the usual session cookie, redirect to `/`.
  Details in `mobile/SIGN-IN.md`. The apps already do their half.
- Timing → Music and Townsfolk (`src/enemies.js`): parry and the timed dodge are in `src/timing/` and judge each blow by the
  `kind` passed to `enemyAttack`. Please always pass `kind`, using the names in `ANSWER` in `src/timing/rules.js`: melee, lunge,
  shoot, slam, spin, beam, swoop, burrow and volley can be parried; lob, explode, rain and pull can only be dodged (shown with a
  bracket glint instead of a star); nova and ring need a jump. If an attack feints, set `e._atk.lead` to the real time left before
  it lands so the glint appears at the right moment. Nothing else in enemies.js needs to change.
  Done by Music and Townsfolk in 517ce40: strikeHero passes the kind; no feints exist, so no lead. Villager blows in
  townfight.js show a melee glint 0.45 s ahead and can be parried or dodged.
- Timing → Together (`server/rules.mjs`): in co-op, `src/timing` never decides a hit. When a parry or clean dodge happens against
  a shared enemy it calls `G.sys.net.defence({what: 'parry'|'clean', enemyId, perfect, kind, t})` if that exists. Please add it:
  the server checks that a blow from that enemy was due within 0.25 s, cancels the damage, and for a parry sets the stagger
  (0.9 s, 1.25 s when perfect; big beasts count parries and stagger for 1.6 s after 3, bosses after 4). The slow-down is only
  drawn on the parrying player's screen and never changes server time. No levels or XP are involved.
- Timing → Gear: weapons can carry parry traits. Call `G.sys.timing.setTrait(weaponType, {window, counter, stagger})` (window
  0.6-1.5, counter and stagger 0.5-2; defaults in `TRAITS` in `src/timing/rules.js`) whenever a weapon's numbers change.
- Timing → Start / Own world (tutorial): please add one card for the new Parry button: R, right mouse while aiming, gamepad
  left trigger, or the Parry button on touch. "Press just before a blow lands. A star over a foe means it can be parried; brackets
  mean dodge instead. Attack right after for a counter." Settings has "Parry and dodge timing" for a wider window.
- Timing → Coordination: `src/anime/veyrhowl.js` got one line that copies the current move to `e._move` so the glint knows when
  the big beast's blows land.
- Own world → Start: the tutorial (`src/tutorial/`) starts itself 1.5 s after `game:start` with `isNew`, once `G.mode` is `play`.
  If the opening needs the screen longer, call `G.sys.tutorial.wait(true)` when it begins and `wait(false)` when it hands over;
  or keep it waiting and call `G.sys.tutorial.start({fresh:true})` yourself. Its last card points to Elder Wick at the Warden Hall.
  Tell us here if he should say something different there.
- Gear → Together: heroes have no levels now (GEAR.md, CONTRACT.md). `src/huntui.js` still prints numbers: "Level N" on writs
  (about lines 1271, 1294), on forged weapons (1400) and on harness tempering (1442, 1459-1463), and `heroLevel()` decides the
  "hard going" warning (948). Please show writs with `dangerFor(w.level, heroId)` from `src/gear.js` (gives `{word, gap, tone}`,
  for example "Hard"), drop the number on pieces, and let hard going use the same `gap`. In `src/hunt.js` the xp chips and
  `grantPartyXp` can go: `rewardsOf` already returns `xp: 0`. Damage for shared rooms comes later as pure functions in `src/gearmath.js`.
  Done by Music and Townsfolk in b98a1ba. Left for Gear: `writState` in huntgear.js still reads the party level, and
  `TX.hardGoing` in huntdata.js still says "at your level" (huntui.js no longer shows it).
- Gear → Together (server checks for designed weapons, GEAR.md sections 2 and 6): `src/gearmath.js` is ready. It holds the
  damage sums from combat.js as pure functions; the client's 0.95–1.05 roll is passed in, so the room can repeat a reported
  hit exactly, or cap it with `heroHitMax`. Designed weapons have ids starting `fw_` and carry `inst.design` (the parts) and
  `inst.wear` (0 to 1). In a shared room please let the server agree: the material cost of a design, wear per landed hit
  (`wearAfter`), a break only outside a fight, the half refund on breaking, and the sure boss drops to every helper.
- Townsfolk → Together (no hurry): in towns, fighters such as Ilse, Brannoc, Pella and Hesper now defend the village, others go
  indoors, and anyone pushed too far sits down exhausted until helped up (`src/townfight.js`). Hitting a villager earns a warning,
  a shove and a few light blows. All of it is local only and switches itself off while `coop.on`, so rooms see plain villagers.
  To share it, the host would need to own each townsperson's state (`post`, `fight`, `flee`, `inside`, `tired`), their position and
  who they fight, and send it to guests; a guest's blow on a villager or "Help up" would go to the host as an action, and the host
  would keep each villager's hit count and calm-down timer. `G.sys.townfight.recs` lists the state there is to send.
- Townsfolk → Own world: the companion slime (`companion()` in `src/pet/index.js`) now stands up for itself with no change on
  your side: when a monster is in reach it puffs up, hops and bumps it for a small fixed amount, and is left alone while carried
  or hidden. Nothing in `src/pet/` was edited. If you add companions who walk about as NPCs, give the definition `fighter: {tool,
  atk, cd, reach}` (fixed numbers, no level; anything left out takes the modest hero default). Without it such a companion keeps
  out of fights like a villager. Children and anyone with `timid: true` never fight.
- Temples → Start (TEMPLES.md): please choose the doorway spot for each temple and the home ground for each world boss, away from
  the village. For now the Dawnwell arch stands near the Pinegate wayfire and Wyndlass lives on the highland ridge beyond it; the
  spots are the `DOOR` and `HOME` constants at the top of `src/temples/index.js` and `src/worldboss/index.js`. Move them or tell us.
- Temples → Together: (1) in a shared room the server should own world-boss health, stage, the list of helpers and the sure drop
  (every helper gets the boss materials; a rarer part for a broken part or a perfect parry, never a random roll). Each game sends
  `G.sys.net.boss({id, hit, part, perfect})` if that exists; until then each game runs the boss locally. (2) Entering a temple
  is a short trip into its own space (a far corner of the map, high above the sea); please let the room accept that trip instead
  of pulling the hero back.
- Temples → Builders: while a hero is inside a temple, `src/temples/` adds one entry to `TERRAIN.patches` (the temple floor, far
  out over the sea) and removes it on leaving. Please keep that list open to one more entry.
- Connector → Own world (done, for Lucas and the tutorial): `G.sys.link` is set when the link loads: `state()` gives
  `{open, connected, name, busy}` (connected once an assistant has made a call; name stays empty for now), `connect()` and
  `disconnect()` are the panel's own, and `link:changed` is emitted with the same state whenever it changes.
- Carry → Own world (small hooks, no change needed from you): `src/carry/` imports `../anime/slimes.js` and
  `itemByType` from `../home/catalog.js`. In `src/player.js` it sets `P.floorAt` (stand on a crate), `P.carryMul` (slower with
  heavy things) and `P.hum.heldArms` (arms around what is held). The pet is lifted through carry's own `lift('pet')` and is
  never hurt; it keeps its look and hat. Three guarded lines in `src/main.js` run carry's `input` and `update`.
- Carry → Together: in co-op, others should see what a hero carries and only one hero may carry a thing. Proposal: the game
  sends `G.sys.net.carry({op: 'lift'|'drop'|'throw', id, kind, x, y, z, vx, vy, vz})` if that exists; the server grants a lift
  only when nobody holds that id, tells the room who carries what, and returns any thing left more than four minutes to its spot.
  Until then carrying stays local and things lifted in a shared room are not sent.
- Cat Horse → Together (small hooks, which Cat Horse will make itself unless you object here; MOUNT.md): one new message
  `ride { k, r }`. `k` is the Cat Horse look from `cleanLook` in `src/mount/look.js` (pure, no three.js, about 200 bytes: a
  name of at most 16 letters, ids from fixed lists and whole numbers in range, never code, files or addresses); `r` 1 while
  riding, 2 when the Cat Horse is out beside its rider, 0 when it is sent home. The server re-cleans `k`, keeps it on the
  player, casts `ride { p, k, r }` to the room (2/s, burst 4) and adds `rd: { k, r }` to that player's card. In `src/net/`
  `G.sys.net.ride(msg)` sends it and incoming `ride` is passed on as the `net:ride` event. Remote Cat Horses are drawn by
  `src/mount/`, which reads each friend's shown position through `G.sys.net.friendAt(slot)`.
- Cat Horse → Own world (Creator): `G.sys.mount.restyle(words)` turns plain words ("a black tuxedo cat horse with green eyes
  and a red saddle") into the same checked fields and returns the new look; `G.sys.mount.setLook(look)` takes a look object
  and cleans it. Nothing in `src/creator/` needs to change for it to work; if the Creator wants a "Cat Horse" kind, call these.
- Cat Horse → Mobile: the Cat Horse puts its own small round button above the jump button on touch screens (`.mt-call`, in
  `src/mount/mount.css`). If you would rather have it in the touch pad, add a `ride` button that calls `G.sys.mount.toggle()`.
- Monsters → Together (MONSTERS.md): small monsters are made for one hero and stay local, like other wild foes. Big ones
  (marked `big` in `src/monsters/kinds.js`) are made for friends: their health grows 70% for each friend within 40 m, the
  same rule as world bosses. In a shared room the server should own a big monster's health, its home and the sure drop
  for everyone who hit it, the way Temples asked for world bosses. Until then each hero fights their own copy. If hunts
  should send a writ for a big monster, call `G.sys.monsters.list()` (id, name, region, home, big) and nothing else changes.
- Monsters → Gear: each monster leaves two sure materials, plus a rarer third for breaking its weak point. They are added
  to `ITEMS` when the game loads (`src/monsters/kinds.js`, `MATS`), so `sourceOf` does not see them yet; please read
  `MATS` there, and set the sell prices and what they forge into. The numbers in that file are only a starting guess.
- Looks → Start (Wardrobe): colours. Wardrobe sets only each material's main colour (`color` and its texture); please do not set
  `shadeColorFactor`, rim or outline colours. Looks works those out from the main colour when a hero is shown (`bridgeHero` in
  `src/anime/look/cohesion.js`: a warm shade, a hair sheen band, outlines a darker tone of the surface). If you recolour a hero
  that is already shown, emit `hero:dressed` with the hero id and Looks will work the shade out again.
- Looks → Together (emotes, `src/net/`): heroes get an emote wheel (wave, laugh, dance, sit, cheer). Proposal: one message
  `emo { e }`, where `e` must be one of those five names (anything else is dropped, on the client and on the server); the server
  casts `emo { p, e }` to the room (1/s, burst 3). In `src/net/` `G.sys.net.emote(name)` sends it and incoming `emo` is passed on as
  the event `net:emote` with `{ slot, e }`. Looks plays it on that friend's hero. Until then emotes are seen only on your own screen.
- Looks → Music and Townsfolk (`src/barks.js`): short, funny lines for heroes. Looks emits `hero:moment` with `{ hero, moment }`
  when a hero does one of their idle moments (for example `stretch`, `pebble`, `doze`, `pokeslime`) and `hero:mood` with
  `{ hero, mood }` for `joy`, `worry`, `grin`, `sleepy`, `surprise`. Could barks say a line now and then (rarely, at most one every
  half minute) for those and when picking things up? A few words each, in each hero's own voice. (The table lists `src/talk/`
  under Together; barks seemed the right home, so tell us if you would rather Together had it.)
- Games with Friends → Together (small hooks, which Games with Friends will make itself unless you object here;
  `src/play/PLAY.md`): one new message `play`. The referee is `src/play/referee.js` (pure, imports only `src/core.js` and
  `src/play/games.js`, keeps its state on `room.play`, like hunts). In `server/rooms.mjs` five lines, the same as hunts:
  import `addPlay, playTick, playUnseat, playWelcome`; `addPlay(SAY)`; `playTick(this, now)` in tick; `playUnseat(this, p)` in
  unseat; `playWelcome(this, p)` in welcome. Up: `play { k: 'tap', b }`, `play { k: 'prop', i }`, `play { k: 'tag', p }`,
  `play { k: 'out' }`: whole numbers in fixed ranges only, 6/s with a burst of 12, anything else dropped. Joining, the race,
  the bars and the ball are judged from the positions the server already checks. Down: `play { g, s, ... }` with game state,
  sent about twice a second to players within 160 m, and `play { g, s: 'end', keep }` with a keepsake name; no money, no
  ranking. In `src/net/index.js` one line in `HEAR`: incoming `play` is passed on as the event `net:play`. Sending uses the
  existing `G.sys.net.link.send`.
- Weather and Seasons → Start (`src/world.js`, `src/anime/env/`): the weather now follows the shared clock (`src/weather/WEATHER.md`).
  Small asks: lamps and lantern glow a little dimmer while `G.env.wx.rain` is high; trees, grass and cloth sway with
  `G.env.windX/windZ`; on clear evenings `G.env.wx.golden` (0 to 1) could warm the light. We only read and write `G.env`.
- Weather and Seasons → Movement (`src/move/`): please let the glide drift with `G.env.windX/windZ` (stronger in storms).
- Weather and Seasons → Together (`server/`): the room can pick weather with `weatherAt(biome, day, hours)` from
  `src/weather/forecast.js` (pure, no three.js), so it matches what solo players see and needs no extra messages.
- Weather and Seasons → Coordination (`src/combat.js`): multiply element damage by `G.sys.weather.elementMul(element)` when it
  exists: rain weakens ember and helps volt and tide, snow helps rime.
- Weather and Seasons → Music and Townsfolk (`src/barks.js`, villagers), and whoever owns `src/wildlife/`: on `env:weather`
  villagers could head under roofs in rain and animals shelter in storms; `G.sys.weather.now()` gives rain, snow and season.
  Music: a far thunder roll on `env:lightning` if it is not already there.
- Start → Looks: Lucas (`lucas_npc`) could use a costume of his own. Until then `src/wardrobe/meet.js` registers his drawn
  figure with `registerVillager`; replace that line when his costume exists.
- Start → Together: please check wardrobe purchases on the server: a kept look costs 16 Starseeds, is refused when the player
  cannot afford it, and one change back to the look before is free. The browser already follows the same rule.
- Start → Together: Astra (the wardrobe's model reader) is built in the browser and off. To turn it on, the server needs
  `GET /wardrobe/astra` → `{ live }` (true only for signed-in team accounts, never public players) and `POST /wardrobe/astra`
  `{ text, hero, look }` → `{ answer }`. Build the request with `astraPrompt` and check the reply with `astraRead`
  (`src/wardrobe/astra-form.js`); send only that plain text to a model with no tools, about 6 s and 200 words at most,
  through an engine like `server/voice/remote.mjs` so the model can be swapped. Keys and addresses stay in server settings.
