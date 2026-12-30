# World co-op protocol (version 4)

Wire format shared by `src/net/protocol.js` (constants, id tables, binary codecs; imported by both sides) and `server/`.
All limits come from the game's own `data.js` / `core.js` through `server/rules.mjs`.

    node server/index.mjs [--port 8781] [--lan] [--sandbox] [--log]     serves the game and ws://…/ws on one port
    node server/check.mjs [port]                                        plays against it with scripted clients (< 1 min)

```js
import { attach } from './server/index.mjs';                    // inside another node:http server that serves the page
const coop = attach(httpServer, { log: console.log });          // opts: path '/ws', lan false, hosts [], sandbox false, maxRooms 64, maxLinks 96, maxPerIp 16, roomsPerIp 3, idleMs 30 min, ipOf
coop.stats(); coop.close();                                     // only upgrades for `path` are touched; other 'upgrade' listeners keep working
```

## 1. Who decides what

| Thing | Decided by |
|---|---|
| Rooms, codes, seats, names, clock, weather | server |
| Which monsters exist, their ids, max HP, HP, shield, death, camp clears, boss wake / phase / sleep, who is rewarded | server |
| Where a monster is and what it does | the client that *simulates* its group (chosen by the server), checked for speed, leash and cooldowns |
| Whether a monster's attack hits a hero, and the hero's HP | that hero's own client (each client runs the attack against its own hero only) |
| Hero position | own client, checked for speed and jumps |
| Damage a hero deals | own client computes it, server caps, rate-limits and applies it |
| Story, inventory, chests, loot, XP, save | own client; nothing of it is sent except the gear needed for the damage limits |

**Groups.** Monsters come in groups `g`: a camp (`c_meadow_1`), a boss (`boss:bramblemaw`) or a called foe (`call:7`). One client
simulates a whole group. Shrine trials, NPCs, pick-ups, gather nodes and chests are not shared.

## 2. Connection

`ws(s)://<the page's own host>/ws`. The `Origin` host and port must equal the `Host` header and be a loopback name (plus this machine's
addresses with `--lan`, plus `hosts`). No extensions. Text frames are JSON objects with a `t` field; binary frames are snapshots.
The first message must be `any`, `make`, `join` or `back`, within 15 s. One connection = one seat; open a new socket for the next room.

Close codes: `1000` left (seat freed at once) · `1001` server closing · `1008/1009` flood / too big · `4000` no room chosen ·
`4001` this seat was opened somewhere else (do not reconnect) · `4002` removed by the one who looks after the room (barred for ten minutes) ·
`4003` thrown out for bad messages (seat gone) · `4004` nobody moved, spoke or fought in the room for 30 minutes, so it closed. Any other end keeps the seat 60 s.

**Addresses.** With `ipOf` (a hosted server behind its gateway) only the address the gateway reports counts; a connection without a valid one is
refused with 400 and never counted under the gateway's own address. IPv6 addresses count per /64. One address may hold `maxPerIp` connections and
open `roomsPerIp` rooms; more answer `no busy`.

### Client → server, before a seat

| t | fields | answer |
|---|---|---|
| `any` | `v` 4, `name`, `clock? {h, d}`, + *me* | `welcome` in a shared world, or `no` (`busy` when every world is full) |
| `make` | `v` 4, `name`, `pass?` (≤ 32), `clock? {h, d}` (the opener's hour and day), + *me* | `welcome` or `no` |
| `join` | `v`, `room` (any case, spaces and dashes ignored), `name`, `pass?`, `with?` (the inviter's `ticket`), + *me* | `welcome` or `no` |
| `back` | `v`, `room`, `seat` (from `welcome`), `prof?`, `open?` | `welcome` or `no` |

**Numbered channels.** Automatic arrival tries public channels 1–50 in order. Explicit selections never overflow. Earth and Dream have independent rosters. Aggregate seat counts include reservations. Hosted defaults are 64 links and 32 seats per public Earth channel. Optional `hosted.json` fields `multiplayer.maxLinks` and `multiplayer.earthSeats` bound admission separately (maximum 10000 and 200). These ceilings do not certify capacity. Each channel currently has one process owner. A slot is local to a channel and reusable after departure.

**Private parties.** Send `any` with `createParty:true` to request a server-generated invite. Pass the returned string channel as `channel` in `any` to join the same map. Never put this bearer secret in the query string. Parties share host capacity, subject to the one-byte slot range (0–254) and normal admission controls. Once the final seat and any reservations expire, the old code cannot recreate the room. The six-person travel group for waypoint proposals is independent.

**Earth visibility.** A public welcome lists only the joining player. After initial placement or rapid relocation, visibility waits two seconds and consumes a discovery credit shared across connections from that address. The server checks the surrounding 250 m grid cells and sends up to 24 avatars inside 180 m. Background players leave visibility. `in` adds a nearby card and `out` with `why:range` drops it. Nearby clients can record the rounded in-game coordinates they receive. The server cannot prove where an untrusted game client really is.

**Earth snapshots.** Advertise `earthDelta:1` on arrival and reconnect to accept type 5 changes using the type 4 layout. Replace rows by slot for type 5. Type 4 replaces the whole set, including an empty set. A full frame follows changes in membership and periodically refreshes the baseline. Discard all cached rows at welcome.

**Chat.** The client starts with `chatOn:true` and sends `ears {on:1}` on welcome unless the player has turned chat off for this session. No public global broadcast is accepted. Private party messages stay in the party. Remote direct messages use an opaque author for `globalMute` without disclosing another channel's roster.
Guests and current signed-in accounts can post nearby messages and quick phrases in public worlds. Expired or revoked accounts must reconnect. The welcome flags are `canBroadcast` and `directChat`. Send `direct:true` with `ears` for private chat. Address one player with @Name#TAG. Bare @Lucas goes to the private guide and report service outside the room socket. The server refuses incomplete, ambiguous and unavailable player destinations, and all photo payloads. Neither private participant shows a public speech bubble.

Free text is never stored or logged. Web addresses, emails and phone numbers are hidden, and common slurs and plain threats are refused. That filter reads single words only: it misses other languages,
new spellings, meaning, and words spread over several lines. Mute, hide and report are the real defence. A mute is kept by address for 6 hours, so it also covers others at that address.
Names are cleaned of markup and contact details. Guests use the fixed #TRAV tag. Name collisions add a number before the tag, starting at 2. Signed-in players can reserve a name and choose a custom tag. Hosted limits: 16 connections in all, 8 per world, 4 per address (IPv6 per /64), 3 worlds opened per address.

*me* = `prof`, `open`, `hero` (hero id on the field), `x`, `z` (where the save puts the hero).
* `prof`: one row per **unlocked** hero `{ id, lv, w: [weaponId, level, design?] \| null, c: [relicId, level] \| null, s: [relicId, level] \| null, sk, ul }`
  (`c` charm, `s` sigil, `sk`/`ul` skill and ultimate rank). The server feeds it to `core.heroStats` to know the most each hit can do.
  A forged weapon (`fw_…`) comes with its `design` (type and materials); the server works out its strength from them (`rules.mjs`, `fitcheck.mjs`).
  A hero missing here cannot act, hit or be shown: send `prof` again after an unlock, level-up, upgrade or gear change.
* `open`: boss ids this player's own story allows right now (`checkCond(def.requires)` and respawn days).

`no { code, m }`: `code` = `full · room · pass · version · rate · busy · shut · seat · seated · chat · call`, `m` = a sentence to show. The socket stays open.
Room codes are 8 letters from `NET.CODE_ALPHABET`.

### `welcome`

`{ v, room, lock, shut, you (slot 0–7), seat (secret, keep in sessionStorage), hold (ms), now (room clock ms), sandbox, at: [x,y,z], players: [card], env, owed: [kill | camp messages], world (1 in a shared world), ticket (put in invite links as `with`) }`

**The one who looks after the room** (`host`) may send `remove { p }` (closes that player with 4002 and bars their address for ten minutes) and
`door { shut?, fresh? }`: `shut` 1 lets nobody new join (seated players and their `back` keep working), `fresh` 1 gives the room a new code so the old
one stops working. Everyone hears `door { room, shut }`: keep the new code for `back`. 1 per second, shared with `remove`.

*card* = `{ p slot, n name, l: [[heroIndex, level, weaponId | null, weaponType]], h heroIndex, x, y, z, idle? 1, f? 1 (came by the same invite as you) }`. Any hero may carry any weapon: its type decides reach, combo length and damage limits. After `welcome` come a `mob` for every group nearby.
Everything known before a `welcome` (monsters, players) is to be thrown away: it always describes the whole state.

## 3. Snapshots (binary, 15 Hz)

`encodeState` / `decodeSnapshot` in `src/net/protocol.js`. Positions in 2 cm steps, yaw in 1.4° steps.

* **Up** `{ seq, x, y, z, yaw, speed, state, hero, flags, hp, enemies }` = 14 bytes + 11 per monster. Keep sending when standing still (at least once a second);
  1.5 s of silence hands your monsters to someone else. `flags` (PF): GROUNDED, SPRINT, COMBAT, **BUSY** (menu or dialogue open: you are the second choice
  for simulating), **AWAY** (tab hidden: set it from `visibilitychange`, you will not simulate and get 1 snapshot a second).
  `enemies`: only monsters of groups you simulate, only when changed. State `return` mends the monster 60 %/s and arriving in `idle`/`hidden` heals it fully.
* **Down** `{ time (room ms), ack (your last seq), players, enemies }` = 9 + 12 per player + 11 per monster.
  `players`: every other player within 180 m, always: *missing = out of sight, hide it*.
  `enemies`: only those that changed since your last snapshot and that you do not simulate: *missing = unchanged*. They leave through `gone` or `kill`.
  Play both back about `NET.INTERP_MS` (140 ms) in the past, by `time`.
* `map { l: [[slot, x, z, heroIndex, hp%]] }` once a second: players too far for snapshots (map pins).

## 4. Between players

| t | up | down | limit |
|---|---|---|---|
| `prof` | `prof`, `open?` | `p`, `l` | 1/s, burst 5 |
| `act` | `k` normal·charged·skill·ult·plunge, `i` chain index, `h` heroIndex, `y` yaw, `a? [x,y,z]` aim | same + `p`, to players within 180 m | 5/s, burst 10; skill and ult at least half their cooldown apart |
| `chat` | `m` ≤ 140 characters, `to?` near·friends·direct, `photo?` | `p`, `m`, `w` near·friends·direct, `n?`, `photo?` in a shared world (to the sender too; `no chat` when nobody hears it) | 1 per 2 s, burst 5; per address 1/s, burst 8; per world 3/s, burst 15; the same line once in 30 s |
| `hush` | `p` slot, `on` 0·1 | nothing; that player's words are no longer sent to you | shared with `report` |
| `ears` | `on` 0·1 | nothing; 0 = chat off | shared with `report` |
| `say` | `id` from `PHRASES` | `p`, `id` (the client shows its own words) | shared with `emote` |
| `report` | `p` slot | nothing; enough reports from different players in a shared world remove that player (4002) and bar the address | 1/s, shared with `revive` |
| `emote` | `id` from `EMOTES` | `p`, `id` | burst 3 |
| `emo` | `n`: the place of a drawing in `src/mechanics/gestures/faces.js` | `p`, `n` to players within 110 m | 1/s, burst 4 |
| `gest` | `a`: `do`, `ask`, `yes`, `no`, with `id` of a movement and `to` a seat | see `src/mechanics/gestures/relay.js` | 2/s, burst 6 |
| `carshiv` | `l` seconds late 0 to 600, `h` 1 while somebody holds Carshiv up | the same to the others; see `src/worlds/dwamptopia/settlements/carshiv/relay.js` | 2/s, burst 8 |
| `bike` | somebody holds up one of the two on bikes: `i` 0·1 which, `l` ≤ 900 seconds late, `h` 0·1 still held | `i`, `l`, `h` to everybody; never later than the time that has really passed; told again to whoever comes in | 2/s, burst 8 |
| `whit` / `wfeed` / `wpet` | a hit on a wild animal `i, k, h, el, n, f` · food `f` offered to animal `i` · the pet with me `k?, b?` | `wild` with `a`: `all`, `hit`, `won`, `fed`, `mine`, `back`, or `no` to the asker (`server/wilds.mjs`); `wpet` to the others and `pt` on the card | as weapon hits · 1/s, burst 3 · 0.5/s, burst 4 |
| `wmove` | `l`: up to 12 `[animal, x, z]`, tenths of a metre from its place: animals my game decides for | `wild` with `a: 'at'` and the same `l` to players within 130 m; one game at a time per animal | 7/s, burst 14 |
| `vil` | `a` found·site·drop·give·mend·take·name·rule·trust·leave and its fields: player villages in the shared worlds (list at the top of `server/village.mjs`) | `vil` with `a`: `all`, `one`, `gone`, `built`, `raid`, `no` with words to show, and the numbered `new`, `gave`, `gift`: only then does the game take or add materials | 2/s, burst 10; 240 materials an hour |
| `fit` | what others can see on a player, each part whole: `l?` wardrobe looks per hero, `w?` forged weapons per hero as `[shape, wrap, head colour, trim colour, element]`, `f?` fishing `0` or `[phase 1 waiting·2 bite·3 fight·4 catch held up, x, y, z, fish id]` within 40 m | `p` and the cleaned parts, to the others; a player's card carries the same as `ft` (`src/characters/wardrobe/relay.js`). It changes no fight, drop or money | 3/s, burst 8 |
| `shape` | `s` a creature id (`src/worlds/dwamptopia/creatures/shapes/ids.js`) or 0 for the hero, `k?` a slime's look, cleaned again, its name dropped | `p`, `s`, `k?` to the others; a player's card carries the same as `sh`. Only what is seen changes | 1/s, burst 5 |
| `ride` | `k?` Cat Horse look (`src/mechanics/mount/look.js`, cleaned again, its name dropped), `r` 0 at home · 1 riding · 2 out | `p`, `k`, `r` to the others; a player's card carries the same as `rd` | 2/s, burst 4 |
| `vh` | my hero `h` hit villager `i`: `k` action kind, `el`, `n` damage, `f` 1 when critical, `y` where the blow pushes | `vh` with `a`: `all` to a newcomer, then to everyone `hit`, `down` (back in `ms`), `mend`, `back`, or `run` for a child, who is never hurt (`src/worlds/dwamptopia/settlements/townlife/referee.js`). `saw`: who saw a villager killed and comes after the culprit `p`, only shouts or runs; `calm`: that is over. The culprit sends `b: 1` after a fair beating. One health and one return for all; same damage limits as monsters; nothing is paid | as weapon hits |
| `tp` | `why`, `x`, `z`, `p?` | `p`, `x`, `y`, `z` (snap, do not glide) | 1 per 10 s, no burst (safe recovery exempt) |
| `travel` (Earth) | `id`, `lat`, `lon` | `id`, `wait` (ms, zero grants the landing) | 1 per 10 s, no burst |
| `revive` | `p` slot of a fallen player within 6 m, after kneeling there (player flag 64, `LIFT`) for `LIFT_TIME` seconds; the server counts them | `p` who gets up, `by` (to everyone; the fallen one's own client stands its party up) | 1/s, burst 4 (shared with the next two) |
| `mark` | `x`, `z` | `p`, `x`, `z` (to the sender too): a pointer on the map and in the world | |
| `lure` | `l: [monster ids]`, `x`, `z` | same, to the clients that simulate them: a decoy calls these monsters for about a second | ½ each |
| `heal` | `id` from `src/worlds/dwamptopia/equipment/potions/list.js`, `x?`, `z?` where a flask lands | `p`, `id`, `x?`, `z?`, `on?` 1 a later part, `n?` parts to come, `l: [[slot, share, benched?]]`: these players' heroes gain this share of full health. Or, to the sender alone, `healno { id, code: rest·full·far·down, left? }`: not used | per group of potions, 14 or 20 s |
| `jichen` | nothing: please heal us (server/healer.mjs) | `p`, `l: [slot]` whose whole parties are well again, or `no: 'rest' \| 'fight' \| 'far' \| 'down'`, `left?` seconds |
| `ff` | `on` 1 or 0: friendly fire on or off | `p`, `on`, `in?` seconds until it counts, `left?` (only to the asker) refused, it stays on for so many seconds. A card with `d: 1` has it on | 4/s |
| `blow` | `p` whom, `k` move, `h` hero, `i` step, `n` which blow of it (-1 its lasting area). No amount | to the one who is hit: `n` number, `p` by whom, `k`, `h`, `f` share of full health, `w` 1 heavy, `x`, `z` push | each blow of a move once per player |
| `guard` | `k` 0 parry pressed, 1 dash: friendly fire believes only presses it saw | | about 1/s |
| `took` | `n` that number, `r` 0 hit, 1 dodged, 2 parried (friendly fire: the last two only with a `guard` in time) | as `struck`: `p` by whom, `q` whom, `r`, `f`; to `q` also `h`, `l` what that hero has left. `fell { p, q, h, out }`: hero `h` of `q` is down in this friendly bout | one per `blow` heard |
| `ping` | `c` any number | `pong { c, now }` | 2/s |
| `leave` | | closes with 1000 | |

Healing skills need no message: they follow from an accepted `act` and arrive as `heal` with `id` skill or ult (`server/heals.mjs`).

Server only: `in { …card }` joined · `out { p, why: left·lost·removed }` · `idle { p, on }` connection lost / back (seat still held) ·
`env { h, d, w: { biome: weatherId }, f: { biome: [was, since] }, at }` on change and every 10 s; `f` only while a weather is changing (100 s: `src/rendering/daylight/blend.js`) (each biome has its own weather: use the one the hero stands in;
advance `h` locally with `advance()` from `src/rendering/daylight/clock.js`: hours are not equally long) · `fix { x, y, z }` your position was refused: **put the hero there at once**.

`tp.why`: `lamp` (within 9 m of any Waylamp; also for respawning) · `home` (world spawn) · `friend` (`p` = slot, within 9 m of them) · `safe` (≤ 80 m, back to
`safeX/safeZ`) · `free` (anywhere on the island, in every room: the game's own jumps use it, such as leaving a temple, stepping out of the house or travelling to a place on the map; it moves only the sender, 1 a second). **Send it before the next state message** or the jump is undone.
`time { h }` sets the hour for everybody in the room and is taken in sandbox rooms only (`--sandbox`); everywhere else it is ignored without an answer.
Text is stripped of control, bidirectional and invisible characters and cut to length. It is *not* HTML-escaped: show it with `textContent` only.

## 5. Monsters

*row* = `{ i id, d defId, n camp slot (−1 = none), lv, x?, y?, z?, w yaw, s state, f flags (EF), hp, mh max, sh shield, sm shield max, se shield element, o? owner id, au? [element, ms left], st? [[status, s left, power, slot]] }`,
bosses also `ph` phase, `on` fighting, `iv` ms invulnerable. Without `x` nobody has placed it yet: use the camp's own spot number `n` (`campSpots` order in enemies.js).
In a room the client spawns **only** what `mob` says; `scanCamps`, `scanBosses`, `G.world.camps` and local healing are off. Indices are positions in the tables of `protocol.js`.

| t (down) | meaning |
|---|---|
| `mob { g, sim, l: [row], more? }` | group came near (`more`: these were added to it). `sim` = slot that simulates it, −1 nobody |
| `gone { g, e? }` | forget the group (or only monster `e`) without a death |
| `sim { g, p, l? }` | slot `p` simulates from now on. If it is you, `l` has every monster as the server knows it: continue from there. If you were it: stop |
| `h { l: [[e, slot, kind, el, amount, flags, aura, poise, rx, hp, shield]] }` | accepted hits, your own too. `hp`/`shield` are the truth. `aura` −1 unchanged, 0 none, else element. The simulating client applies stagger from `poise` and knock-back away from `slot` |
| `h`, last two columns | `…, shield, push, lift`: how hard this hit pushes the monster away from the one who struck it, in m/s (0 none). Decided once by the server (server/push.mjs, limits in src/worlds/dwamptopia/battles/push/rules.js); only the simulating client applies it |
| `hp { l: [[e, hp, shield, max, shieldMax]], se? }` | correction, healing, growth: take as is |
| `sts { l: [[e, status, dur, power, slot]] }` | statuses applied. Only the client that caused a burn deals its ticks |
| `foe { e, i, y, x, z, s }` | the monster starts attack `i` of `def.attacks` facing `y` at target `x, z`; `s` seeds its random parts |
| `kill { e, g, d, lv, x, y, z, by, who: [slots], add?, fuse? }` | dead. If you are in `who`: XP, drops, quest progress, energy as for your own kill (`add`: a summoned one). `fuse`: it blew itself up, nobody is rewarded |
| `camp { id, who }` | camp cleared: players in `who` record it (`G.world.camps*`, `camp:cleared`) |
| `boss { g, on, r: row }` | woke up / next phase (`on` 1, intro runs for `r.iv` ms) or went back to sleep (`on` 0) |

| t (up) | fields | rules |
|---|---|---|
| `hit` | `l: [[e, kind, heroIndex, el, amount, flags, aura, poise, rx]]`, ≤ 32 rows, all whole numbers | see below. `amount` as `damageEnemy` computed it (shield multiplier included), `aura` what is on the target afterwards, `rx` reaction index or −1 |
| `sts` | `l: [[e, status, dur, power]]`, ≤ 32 | only statuses heroes can cause, cut to the longest and strongest in data.js; 20/s |
| `foe` | `e, i, y, x, z, s` (whole number < 2³²) | simulating client only, 2.5/s per monster. Send at wind-up |
| `adds` | `e, i, l: [[index in attack.adds, x, z]]` | after its `foe`; per monster ≤ `max` alive, half the cooldown apart. Answer: `mob … more` (level, id, HP by the server) |
| `ward` | `e, i` | after its `foe`: a Shellback regrows its shield → `hp` |
| `fuse` | `e, i` | after its `foe`: an exploder went off → `kill … fuse` |
| `call` | `d` defId, `x`, `z` | a practice foe (L key, try box) of the hero's level, also `veyrhowl` (one per room); within 45 m, 3 per player |

**Hits** count when: the monster is known and awake; for normal/charged/skill/ult/plunge an `act` of that hero and kind came before and could still be landing blows (+2 s);
the hero is in reach (weapon reach + 6 m, or 100 m for skills, ults, reactions, burns); at most so many per second per monster and kind; and the amount is at most what this
hero could do with every buff, a crit and the best reaction (more is cut, over 3 × is refused as forged). A refused hit is answered with `hp`.

**Rewards**: everyone whose accepted hits (shield included) landed in the last 90 s and who is within 150 m, or whose connection is down (they get it in `owed`).
**HP** grows by half for every further player within 125 m, keeping the share that is left; it shrinks again only after a full heal.
**Camps** appear at 95 m, come back after `camp.respawn`, partial kills are remembered. **Bosses** appear when a player whose `open` names them is near, for everyone.

### Shared building in the start area (server/build.mjs, BUILD.md)

Each room has its own land, copied from the default map on the room's first change and shaped with the home lot's land tools; tiles `n` 0–5, op coordinates in tile metres. A change in one room never reaches another room, a public world or the default map. An op is only data from the fixed list in
`cleanOp` (src/buildings/construction/map.js): `lift`, `shelf`, `ease`, `trail`, `pool`, `natural`, `slope`, `brook`. Anything else is refused; stray fields are dropped.

| Client → server | Fields | Notes |
|---|---|---|
| `bld` | `open: 1 \| 0` | the build view opened or closed → `bldwho` to the room (on only where building is on) |
| `bld` | `s: 1 \| 0` | a stroke starts or ends: one undo step |
| `bld` | `n`, `op` | one change, within 60 m of the player → `bldset` to everyone in the same room |
| `bld` | `want: 1` | send the whole map again (costs 10) |
| `bldundo` | `redo: 0 \| 1` | undo or redo one of this player's own steps (costs 2) → `bldsteps` |

| Server → client | Fields | Notes |
|---|---|---|
| `bldmap` | `rev, on, who: [slot], sets` | right after `welcome`, and again whenever the sender's view went wrong (refused, far, too fast) |
| `bldset` | `by, rev, sets` | changed ground in this room; `by` is the builder's seat |
| `bldwho` | `p, on` | someone opened or closed the build view |
| `bldno` | `code, m` | refused: `off` (building is off in this world), `far`, `slow` (this player or room is too fast), `busy` (the server's building budget is spent), or a land reason |
| `bldsteps` | `undo, redo` | whether this player has steps left to undo and redo |

A set is `{ n, x0, z0, x1, z1, m, c }`: a rectangle of the tile in vertices with its packed heights and cells. Building is on in private rooms and on servers started with
`sandbox` or `buildWorlds`, on in shared worlds too, unless the server sets `buildWorlds: false`. Limits: 20 changes/s per player (burst 40), 60 per room (burst 120), and for the whole server
150 ms of building work a second (burst 400 ms), charged with the measured time of each change; a change copies only the tiles it touches and their neighbours.
Undo belongs to one player in one room (40 steps) and is forgotten on leaving or rejoining. While the server checks movement for a room, the start-area ground is
that room's land (`buildScope` in rooms.mjs). Nothing is written to disk: a room's land and its last 10 versions live in memory until the room closes; the default
map changes only through Allen's own export and `tools/map-default.mjs`.

### Visits at home (server/visits.mjs, HOME.md "Guests")

All are `{ t: 'visit', a, … }`. From a client: `home` `{ i, n, d }` piece i of n of the own house (JSON as saved, 7000 characters a piece,
120000 in all; checked with the rules of the save) · `ask` `{ p }`, `{ name }` or `{ near: 1 }` · `yes` / `nope` `{ p }` answers an invitation
of seat p · `code` `{ c }` goes in with a code · `out` leaves · `bye` `{ p }` sends a guest home · `at` `{ x, y, z, w yaw, v speed, s state, f }`
where one stands in the house.

From the server: `open` `{ c code, max }` · `ask` `{ p, n, ms }` · `sent` `{ l }` · `yes` / `nope` `{ p }` · `home` `{ p, n, s house }` on arrival and after
changes · `who` `{ p owner, l guests }` · `end` `{ m }` · `go` `{ room, with, c }` the house is in another open world: join it, then send `code` · `no` `{ m }`.

While a player is in a house with company, their snapshots hold the company at 15 Hz, with places in the house and without the HOME flag.
Everybody else still sees the waiting seat. Nearby words are heard by the company.

### Time powers and the bell yards (server/hours.mjs, src/worlds/dwamptopia/adventure/hours/HOURS.md)

One message, `hr`, with `a` for what it is about. Up: `note {x,z}`, `keep {k,i}` (a yard's thing or an invention), `hang {x,y,z,r}`, `drop`, `ring {y,n}`, `push {i,r}`, `mine {on}`. Down: the same acts for everybody, `y` for where a yard's things are, `wax` for what is left, `no {why}` for a refusal.

The server runs the yards and writes down every path itself: a player only names a thing and a place, never a path or a speed. Limits: one note and one double each, wax and a rest between uses, reach, a kept moment fades. Players are never slowed, moved or held. Monsters slow for a moment, bosses hardly, and shrug off the next notes. Another player's invention only after its owner said yes (`mine`), and never with somebody else in it. Check: `node server/hourscheck.mjs`.

### Making, mending and breaking (src/worlds/dwamptopia/equipment/craft/referee.js, GEAR.md)

One message, `gear`. Up: `{ k: made·mend·broke, w: weapon·armour·tool, id, d?, v?, i? }`: `d` the design of a player's own weapon, `v` the wear the
client shows in thousandths, `i` the number of the question. Down, to the sender alone: `{ i, k, l: [[item, n]] }` what it costs, or what a break gives
back; or `{ i, no: far·fight·rate·none }`. Limit 1/s, burst 6. Every amount comes from the tables in `src/worlds/dwamptopia/equipment/craft/`; amounts in a message are ignored.

The server checks: that the thing exists and can be made; that a design holds only known parts (it works out the id itself); that a repair happens at a
forge, a cookpot or a camp and at least 6 s after the last blow; and the wear of weapons, which it counts from the blows it accepted. `v` can only make a repair dearer.
A weapon used for three times its life without a repair, a break or a new one strikes like the hero's starting weapon until then.

**What the server cannot check yet.** The satchel is kept by the player's own game and save, so the server does not know:
whether the player holds the materials for something made or mended, or whether they were really taken;
whether a broken thing was really given up, or the half that comes back was added only once;
whether a weapon named in `prof` was ever made (its strength is worked out from its parts, so it is never stronger than those parts allow);
the wear of armour and tools, how many of the same weapon somebody owns, and what `made` or `broke` claims, which reset its count.
A changed client can therefore own materials it did not earn. It cannot give them to others through this message, get more strength than the best
gear has, or make the server run or store anything it sent. Closing this needs satchels kept by the server.

### Inventions that move (src/worlds/dwamptopia/equipment/invent/referee.js, INVENT.md)

One message, `inv`, with `a` for what it is about; every form is listed at the top of `src/worlds/dwamptopia/equipment/invent/referee.js`. A design is a list of rows of nine whole numbers,
one row per part: `[kind, parent, x, y, z, qx, qy, qz, qw]` in centimetres and thousandths. Nothing else is accepted: no names, text, addresses or code.
Exactly one player moves an invention, its *mover*: who drives it, else its owner while near, else the nearest player. The mover sends `at` (poses, oil, controls)
about 12 times a second; the server checks speed (18 m/s, a small reserve), height (45 m), distance to the mover and between the parts, and sends `back` when they cannot be.
Limits: 24 parts and 12 moving pieces each, 3 inventions and 6 loose parts and 48 parts in all per player, 24 inventions and 160 parts per world. Ten minutes with nobody near, and it is put away.
What a player owns and pays for stays in their own save, as with all materials.

### Skiffs and ice (src/worlds/dwamptopia/geography/sailing/referee.js, src/worlds/dwamptopia/geography/sailing/SEA.md)

One message, `sea`, with `a` for what it is about; every form is listed at the top of `src/worlds/dwamptopia/geography/sailing/referee.js`. A player asks to call a skiff, board, step off or freeze and sends no more
than a direction or a skiff's number: place, size, lifetime and count are the server's. A skiff is where its helm's 15 Hz position is; passengers are put on their seats whatever they send.
`seaStep` is asked about every position: over water deeper than 1.7 m nobody stands except aboard, on ice or on something in `room.decks`. A skiff goes 13.2 m/s at most and only where it floats.
Limits: one skiff per player, four aboard, gone after 4 minutes empty; ice 10 m long, 15 s, one per 2.2 s (burst 2), 6 per player, 24 per world, none near houses, arenas or the village.

### Great beasts together (server/hunts.mjs, src/worlds/dwamptopia/creatures/hunts/, HUNT.md)

One hunter's page, the leader, moves the beast; the other pages follow it. The server names the leader (the taker first, another hunter after 2.5 s of silence) and keeps the health, the last stand, the wear behind broken parts, the length of a trap and who is paid. A page's word is cleaned by `src/worlds/dwamptopia/creatures/hunts/wire.js` and held to the beast's own numbers.

- Client: `hopen` (I took a writ; asked again for the same beast it gives the same hunt as it stands), `hjoin`, `hleave`, `hpos` (leader only: place, state, attack, aim, parts), `hhit` (a blow with its wear and tolls), `hdo` (a tool used, a trap sprung, a blow turned).
- Server: `hunt`, `hin`, `hparty`, `hhp`, `hpos`, `htg`, `hh` (to the leader), `hdo`, `hend`, `hreward` (paid to each helper alone, kept until confirmed).
- Limits: four to a hunt, four hunts to a room; join within 40 m, strike within 45 m; one blow takes at most 5 % of the health, one hunter at most 1.2 % a second with 10 % saved up; every further hunter adds half the beast's health.
- A leader is held to the beast: 22 m a second (40 m saved up), at most 90 m from its grounds and the ways between them, 1.2 new attacks a second, no last blow above half health, mending only asleep or eating, and it cannot shorten the time. One that leads it off its grounds, or lets a hurt beast go 40 s without an attack, loses the lead and is asked last from then on.

## 6. Flows

* **Join**: `make`/`join` → `welcome` → `mob`… ; others get `in`. Start the 15 Hz state loop at once: the first state makes you eligible to simulate.
* **Leave**: `leave` or close 1000 → others get `out`, groups go to the next nearest player.
* **Hand-over**: checked twice a second and on every join, leave and loss. A group moves when its client left, was silent 1.5 s, went AWAY, went beyond 150 m, or is
  more than 60 m away while someone else is 25 m closer. Messages of a client that no longer simulates are ignored, so there is no overlap to handle.
* **Reconnect**: on any close except 1000, 4001, 4003 open a new socket and send `back` (retry e.g. after 0.5, 1, 2, 4 … s, up to 60 s). Same slot, position and pending
  rewards. After a page reload the same works with `room` and `seat` from sessionStorage. `no { code: 'seat' | 'room' }` = offer to `join` afresh.

## 7. Limits

Message ≤ 8 KB, 60 messages/s (burst 120), 40 KB/s. Sustained speed about 15 m/s over the ground plus 21 m for a dash or shove, up 16 m/s, down 60 m/s (all from `C`, relics, buffs, updrafts).
Impossible or malformed messages add trouble points (malformed or forged 10, too fast ½–2), ½ point is forgiven per second, 60 closes with 4003.
Per address: 64 connections, 12 rooms then 1 per 5 s, 24 wrong codes then 1 per 2.5 s. A reader more than 1 MB behind is cut off; from 64 KB its snapshots are skipped.
Nothing is written to disk; `--log` prints only counts of rooms and connections.
