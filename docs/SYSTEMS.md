# SYSTEMS.md — blocks, engineering, timed defence, score

Four systems, one layer, in `src/mechanics/systems/`. CONTRACT.md still applies (units, bus, result objects, no per-frame allocation, toon materials, never throw).
All content is in `src/mechanics/systems/data.js` (pure data, no imports). Check it with `node tools/validate-systems.mjs`. **If this file and data.js disagree on a number, data.js wins.**

Names, shapes, colours, sounds and tunes are ours. Do not make anything look, sound or read like a specific other game: no green glue, no pixel-square block textures, no yellow clock-face rewind, no copied parry sting, no borrowed melody.

---
## 1. What the player gets

| System | In one line | Feeds |
|---|---|---|
| Blocks + signals | Gather, craft at the Tinker's Bench, place on a 1 m grid, dig four quarries, wire things with Glowthread | Callbells wake machine parts; blocks give cover, trap foes |
| Engineering | **Wayshuttle**: a ribbon of lamplight hoists, turns, stitches, unpicks. **Backbell**: rewinds one object | Rigs carry, ram, spray, block hits; stomp Footstones |
| Timed defence | Parry (R / RMB) and dodge against every blow, glint 0.42 s before each true impact, feints never glint; **Cadence** counter opens a **Reprise** | Perfect parry recharges the Backbell; Cadence lifts the score |
| Score | Theme "The Dwamp Left Burning" in every cue; layers rise with Cadence and danger, resolve on a kill | Hears everything over the bus |

Second tool chosen: **rewind**. Our version: history records only while the thing *moves*, so an object that came to rest still remembers how it got there. Ring 1 = walk back, ring 2 = hang in the note, ring 3 = loose with the speed of that moment. It carries riders.

---
## 2. Files and owners

| Builder | Owns (new files) | Also does |
|---|---|---|
| **A Blocks** | `index.js`, `blocks.js`, `signals.js` | the yard, quest flags, gifts, tutorial runner, hooks M, Q, W, K |
| **B Engineering** | `physics.js`, `machines.js` | hooks P1–P4 (hero on blocks and bodies, seat) |
| **C Defence** | `defence.js`, `input.js`, `ui.js`, `systems.css` | bench panel and tool HUD shell, hooks C, E, P5, U |
| **D Score** | `scoredata.js`, `score.js` | hook S; synthesised sounds for all systems: `sfx.js` |

Never edit another builder's file. Hooks into existing modules are listed in §9 with one owner each.

**Imports.** Systems modules may import `three`, `./data.js`, and `../core.js`, `../data.js`, `../toon.js`. Only `index.js` imports the siblings, and it may import `../world.js`. Siblings reach each other through `G.sys.<name>`, always with a guard: `G.sys.machines?.wake(chan, on)`. A missing sibling must cost features, never an exception; that is how you work in parallel.

**`index.js` is the only thing existing modules call.** It sets `G.sys.systems` (façade), `G.sys.blocks`, `.signals`, `.physics`, `.machines`, `.defence`, `.score`, `.sfx`, `.sysInput`, `.sysUi`. It loads siblings with `await import()` in a try/catch each, so one broken file disables one system.

**Day one:** A writes `index.js` first with every façade function of §3 returning its safe default. B, C, D can start before that from the signatures here.

---
## 3. Façade (`G.sys.systems`), called by the hooks

All allocation free. Coordinates in metres. "Safe default" is what it returns when the system is missing.

| Function | Meaning | Safe default |
|---|---|---|
| `init(ctx)` | after `ui.init`; same ctx as other modules | – |
| `pre(sdt)` | mode play, between input and player: reads `sysInput`, swallows taken intents, tool logic, moves the hero with the body he rides | – |
| `update(sdt)` | mode play, after combat: signals → physics → machines → defence | – |
| `late(dt)` | every frame, before audio: remesh budget, visuals, UI, score | – |
| `groundAt(x, z, base, feetY)` | highest support at (x,z) not above `feetY + LIMITS.stepUp`: block top, ramp, body top, quarry floor, else `base` | `base` |
| `groundSlope(x, z, base, feetY)` | 0 on blocks and bodies, 0.785 on ramps, else `base` | `base` |
| `groundNormal(x, z, out, feetY)` | fills `out`, returns true if the support is ours | `false` |
| `surface(x, z, base, feetY)` | step sound id; must be one `core.surfaceAt` already returns | `base` |
| `ceilingAt(x, z, fromY)` | lowest underside above `fromY`, `Infinity` if none | `Infinity` |
| `pushOut(p, r, y0, y1)` | pushes circle `p {x,z}` out of blocks and bodies whose side overlaps y0..y1; ignores tops ≤ y0 + stepUp; returns hit | `false` |
| `ray(ox,oy,oz,dx,dy,dz,max)` | first block/body hit distance or `max` (camera, tools, shots, cover) | `max` |
| `foePush(e, p)` | same for a foe; may smash blocks (§4.5); keeps foes off quarry pits | `false` |
| `shotStop(pr, x0, y0, z0)` | true if the shot's last step hit a block or body; puts `pr` at the contact | `false` |
| `defend(src, atk, kind)` | §6.2: fraction of damage that gets through: 1 none, 0 negated | `1` |
| `beginAttack(e, a, i)` / `nextBeat(e)` / `isFeint(e)` | §6.4 | `a.windup` / `-1` / `false` |
| `drive(sdt)` | true while the hero is seated or lifted by the winch; has set `G.player.pos/vel/yaw` | `false` |
| `pose()` | animation name to force on the hero, or `null` | `null` |
| `musicOn()` | the new score is playing; old decks stay silent | `false` |
| `flag(id)` | sets `G.quests.flags[id]`, hands over `YARD.gifts[id]` once, emits `systems:flag` | – |

---
## 4. Blocks and signals (A)

### 4.1 Grid and save
Cell (x,y,z) is `[x,x+1)` in world metres, integers, y from `LIMITS.yMin` to `yMax`. `rot` 0–3 quarter turns; front face is +Z at 0, +X at 1, −Z at 2, −X at 3 (yaw = rot·π/2). Runtime chunks 16³ in a Map with numeric keys; 2 bytes per cell (type index, rot+flags). Save: per chunk, run-length string of `typeId` + rot over a small id table (store ids, never indexes, so data.js can grow); quarries save only removed cells. Unknown ids on load are dropped and refunded nothing, with one console line.

`blocks.js` exports: `init, rebuild, late, get(x,y,z) → id|null, rotAt, canPlace(id,x,y,z,rot) → {ok,reason}, place(id,x,y,z,rot,opts), remove(x,y,z,opts), dig(x,y,z,dt), smash(x,y,z,rank) → bool, setParam, getParam`, and the queries behind §3 (`groundAt … ray`). `opts.fixture` = yard cell: cannot be removed or smashed, not saved.
Events: `block:placed {id,x,y,z,rot}`, `block:removed {id,x,y,z,by:'hand'|'foe'|'dig'}`, `block:dug {item,n}`. The payload object is reused: read it synchronously. `signals.js` and `machines.js` listen (wake bodies near a change).

### 4.2 Collision classes (`solid`)
`full` 1 m cube · `half` 0–0.5 · `ramp` rises along the front, height = local z (stairs too, the steps are only drawn) · `post` 0.3 m radius · `thin` 0.15 m wall on the front face (rail 0.9 high, screen 1.0) · `door` thin while closed, none while open · `none`. Physics uses the same boxes; ramps are wedges there.

### 4.3 Placing
Ghost at the aimed face within `placeReach`; green-teal tint = fits, rose = not, plus a word on the HUD why. Cost: 1 from `stock`; taking back returns it. Refuse with `reason`: `occupied, reach, stock, limit, reserved, hero, foe, body, fixture`.
Reserved: `core.isReserved(x, z, -1)` except the village zone; in the village only cells with nothing in `world.resolveCircle(…, 0.8)` and ≥ 2.5 m from any NPC or service prop; the village waypoint keeps 4 m; boss and hunt arenas during a fight **do** allow blocks; `YARD.noBuild`; within 1.2 m of any `G.interactables` entry. A block may float (no support rule): simple, and bridges need it.
Terrain: cells more than half under `heightAt` are refused. The bottom layer draws a skirt 1.5 m down when it hovers over a slope (visual only).
Buried chests, nodes and quest objects can therefore not happen. If a cell overlaps the hero on load, lift the hero to the first free height.

### 4.4 Meshing
Per chunk one opaque merged mesh and one clear one (chimeglass), vertex colours through `toonMat`; hidden faces culled between `full` cubes; pattern details as geometry or one 512 px `canvasTexture` atlas drawn in code (weave, boards, rubble, scallop, leaded, shingle, turf, crumb, band, ribbon, fleck, blade, slab, rope, lattice, device). Bevelled look: darken edge vertices with `shade`, thin `accent` line; ink outline only on silhouettes of the ghost and held things. Live signal state (thread glow, dwamp, petals) goes in instance colour, **not** a remesh. Remesh ≤ 2 chunks a frame in `late`. Whole system ≤ 40 draw calls in view.
Dwamps are glow meshes with a halo; at most 4 real point lights, given to the nearest dwamps.

### 4.5 Foes and blocks
`foePush`: `full/half/post/thin/door` stop foes when the top is > 0.6 m above their feet. Flyers pass above 2 m. Rank = 2 if `e.boss || e.hunt`, 1 if `e.elite || e.radius >= 0.9`, else 0. A foe of rank ≥ `tough` that pushes into a block for 0.35 s, or strikes toward it, smashes up to `SMASH.perHitMax` cells; one block item falls back as a pickup (`grant` directly if quests' pickup is not reachable). Small foes walled in for 6 s hop over (set position, small dust) so nobody is stuck forever.
Cover: `defend` calls `ray` from attacker chest to hero chest; a block that is not smashed by that rank stops melee, lunge, shoot, beam. A block that is smashed takes the hit instead of the hero and breaks. Slams, rings, rain, lobs ignore cover.

### 4.6 Quarries
`index.js` pushes `{type:'flat', id, x, z, r, fall, h}` into `TERRAIN_ZONES` **at import time, before `core.buildTerrain()`**. In `init`, find the scene group named `terrain`, and for each chunk touching the 18×18 m square give that mesh its own cloned index without the triangles inside it (the index attribute is **shared by all chunks**; clone first). The square is a multiple of 3 m so whole triangles go. Fill cells from `h-1` down to `h-depth` from `strata`, then `seams` with `core.makeRng(seed)`.
Dig: hold secondary; `sinks / digMul` seconds a cell; `gives` goes straight to `grant(item, n, 'dig')`. Outside quarries the ground does not dig: say so once with a toast. Nothing may be dug sideways out of the square; its outer wall is drawn as solid rock.
`core.heightAt` still answers the rim height inside a pit. Only the hero uses the wrapped version, so foes are kept out by `foePush`.
**Way out:** `WINCH` interactable follows the hero while he stands deeper than `minDeep`; it lifts him to the nearest rim point through `drive()`.

### 4.7 Signals
Fixed clock `LIMITS.tick` = 0.1 s, at most 3 ticks a frame, rest dropped. Booleans only.
Nets: Glowthread and every touching face form a net (flood fill, cached, rebuilt only when a cell of it changes). Thread joins its 4 neighbours, and one cell up or down a step. Devices with `'*'` faces join on all six. **Tugcord on = it conducts like thread; off = it separates.**
Each tick: (1) read every net's value from last tick's outputs, (2) compute all gates into `next`, (3) swap, (4) apply changes. Because gates only see last tick, any loop oscillates at the clock and never recurses. Never evaluate a gate while flooding.
Outputs act on the rising edge (`flinger, jabstone, holdfast`) or follow the level (`hush_door, paper_lamp, riser, callbell`). Unwired dwamps are on. Doors do not close on a hero, foe or body: they wait. Riser top is a kinematic body (`physics.addKinematic`) so it carries riders. `sandglass` beat period = 2 × sec.
Footstone weight: hero 40, body mass, foe 30 / 90 / 200 by rank. Prowlwatch reads `G.enemies` (alive, not hidden). Daywatch reads `G.time.hours` (day 6–18.5).
Damage: `combat.damageEnemy(e, {heroId: activeHeroId(), mult, element:'none', kind:'proc', poise, noAura:true, x, y, z})`; snare: `combat.applyStatus(e, 'rooted', dur, 1)`.
Exports: `init, rebuild, tick(sdt), powered(x,y,z), use(x,y,z)`. Event `signal:edge {id,x,y,z,on}` (doors, bells, launchers only).
`callbell` → `G.sys.machines?.wake(chan, on, x, y, z, range)` on every change **and** once a second while on.
Sleep signals more than 120 m from the hero (state kept, no ticks).

---
## 5. Engineering (B)

### 5.1 Solver (`physics.js`)
Plain JS on flat Float64Arrays, struct of arrays, no objects in the loop.
- Fixed `physStep` 1/60 with `substeps` 4, soft-step sequential impulses, warm starting, max 3 steps a frame; leftover time is dropped.
- Shapes: box, sphere, cylinder (rim points + axis; wheels as a cylinder against ground use one deepest point and a disc normal). A rig = **one compound body**: stitched parts share a rigid body with summed mass and inertia. Only `axle`, `hinge`, `rope` are real joints, between compounds.
- Broad phase: uniform 4 m hash. Statics: terrain (sample points on the body against raw `heightAt` with normal; in a quarry the cells instead), block cells overlapping the AABB, `world.resolveCircle` discs for scenery (sphere bound of the body, once a step).
- Contact cap 4 per shape pair, 600 overall; friction 0.6; restitution 0.05; Baumgarte limited to 3 m/s.
- Water: buoyancy per part from `float` (volume × factor), drag, surface at y 0.
- **Safety, all mandatory:** clamp to `linMax/angMax` every substep; a non-finite value restores the last good transform, zeroes velocity and sleeps the body; anything below −20 or beyond the world edge returns to its last resting place; new overlaps separate at ≤ 3 m/s; the hero receives at most `heroPushMax` and never vertical speed above 14; a body deeper than half its size in the hero turns off hero contact until clear.
- Sleep by island after `sleepT`; wake on impulse, tool, signal, nearby block change.
- `bodiesMax` 60: spawning beyond it is refused (`limit`), never silently deletes.

Exports: `init, rebuild, step(sdt), addBody(def) → id, removeBody, addKinematic(def), setKinematic(id,x,y,z), impulse(id,ix,iy,iz,px,py,pz), get(id) → shared view {x,y,z,qx,qy,qz,qw,vx,vy,vz,wx,wy,wz,mass}, ray, topAt(x,z,feetY), pushCircle, weightAt(x,y,z), queryBox`.
Acceptance: the six `PATTERNS`; a 10-crate stack settles and sleeps; 10 minutes of random pushes in node with no NaN; 60 awake bodies ≤ 2.5 ms a frame.

### 5.2 Parts and rigs (`machines.js`)
Parts come from `stock` through the shuttle's shelf (cycle with nothing aimed), placed 3 m ahead. `snaps` = local point + outward normal. Two parts stitch when a pair of snap points is within `snapDist` and the normals oppose within 40°; the held part eases into exact alignment; roll snaps to 45°.
Power: seat and jars of a rig pool their `store`. Running parts drain `power` a second; idle rigs refill at `refill`. Empty = parts stop, no penalty.
A part runs when (its rig is driven and `chan` is 0) or (a Callbell of its colour is on in range). Interact on a part cycles its colour; the mark in `CHANNELS` is drawn on it, so colour is never the only sign.
- **wheel** torque while driven; wheels ahead of the stool steer ±32°. **fan** force along +Z. **sail** lift = `lift`·v²·sin(attack) up to `stall`, with drag. **spring** impulse on call. **thruster** `burnSec`, then brews for `brewSec`; never consumed. **hinge** limited. **rope** max distance, rendered as a sagging ribbon.
- **seat**: Interact to sit; move = drive and lean, jump = springs and thrusters, dash = stand up. Camera distance +2. Emits `rig:drive {on}`. The hero can parry while seated. A hit of ≥ 15 % max HP unseats.
- **spout** every `tick`: foes in arc `arc`, `reach` → `damageEnemy(kind:'proc', element, mult)`; `ram` multiplies impact.

### 5.3 Rigs and beasts
Impact: relative speed over `hurtSpeed` → `damageEnemy({mult: clamp(mass·(v−4)/400, .2, 4)·ram, poise: 20·v/8·ram, heavy: v>9, kind:'proc'})`, 0.6 s per body and foe. Foes under rank 2 are pushed; rank 2 stops the rig.
Foe strikes: on `enemy:attack {phase:'strike'}` and `beast:strike`, bodies inside the reach get an impulse; each stitch beyond 9 m/s of change has a chance `rank·0.25` to snap. **Parts are never destroyed**; loose ones stay.
Weight on a beast's back, tail or a trap is just bodies: no special rules.

### 5.4 Wayshuttle
Aim assist cone 6°, reach and mass from `TOOLS.shuttle.base` + upgrades. Held body follows a point ahead of the hero through a critically damped spring (≤ `carry` m/s, force capped, gravity off), never closer than `holdMin`, never through blocks. Beam: flat braided ribbon with a slow travelling twist and `beads` small lantern beads, from hand to object; the object gets a dashed cream stitched outline. A possible join shows a gold knot; primary stitches it. Turn = 45° step about the axis most facing the camera; hold turn + cycle = other axis. Unpick: shake the look `shakeTurns` times or hold the key: the held part comes off with everything beyond it.
It cannot hold foes, NPCs, the hero's own floor, or bodies over `mass`.

### 5.5 Backbell
Ring buffer per body, 15 Hz, `history` seconds **of motion** (no samples while asleep). States `idle → back → hang → idle`. While `back`/`hang` the body is kinematic, still pushes others, carries the hero, and strikes foes on its path at `foeMult`. Loose: velocity of that moment (reversed), clamped. Works on bodies, risers' tops, deflected shots (sends them home). Cooldown `coolSec` from the end; `defence:perfect` gives back half.
Exports: `init, rebuild, pre(sdt), update(sdt), late(dt), wake(chan,on,x,y,z,range), spawnPart(id,x,y,z,yaw), rigOf(bodyId), seated()`. Events: `rig:stitch {a,b,parts}`, `rig:unpick {}`, `rig:hit {enemy,speed}`, `bell:ring {phase}`, `part:spawn {id}`.
Save: up to `rigsSaved` rigs and `partsSaved` parts within 90 m of the hero, asleep, on save (`save` is synchronous: keep the slice current twice a second, not on demand). The rest return to `stock`: nothing is lost.

---
## 6. Timed defence (C)

### 6.1 Clock and windows
Use an own clock that adds `sdt` so freeze-frames never eat a window. Setting `G.settings.parryAssist` (`gentle|steady|strict`, default steady) picks the row in `ASSIST`.
Press parry → window opens at once (`parry` s); first `perfect` s = perfect. No hit inside → `whiff` s before the next try, movement stays free. The press cancels a normal attack, not an ultimate. Parry works on foot, in the air, seated; not while climbing, swimming, gliding or stunned.
Facing: hero turns to the attacker; no facing requirement.

### 6.2 `defend(src, atk, kind)`
Called inside combat after the geometry test, before the iframe line. `src` enemy or null, `atk` shape options or projectile, `kind` `'hit'|'ring'|'shot'|'burst'` (ring and burst are never parryable). Order: seat/rig cover → block cover → parry → dodge note → 1.
For `hit` the attack kind is `atk.kind` (hook E5; hunt code passes it in `opts.kind`), never `src._atk`: rain and ring hazards land after `_atk` has moved on. A missing kind counts as `melee`. `DEFENCE.answers` says what works. Dodge = existing dash iframes, extended to `ASSIST.dodge`; if the dash began inside the glint it is a *clean* dodge: short slow (0.25 s via `G.time.scale`, always restored), Cadence kept.
`gentle`: a press within 0.25 s before the window returns `soften`.

On parry: `G.time.hitstop`, flash (`screen:flash`, short), gold-cream ring burst, `sfx.parry(n, perfect)`, hero step back 0.4 m, `iframeT ≥ 0.12`, energy, `poise` to the attacker via `damageEnemy({amount:1, poise, kind:'proc', noAura:true})`; shots fly back (`deflect`). Boss and beast never get stun-locked: poise only.

### 6.3 Cadence and Reprise
+1 parry, +2 perfect, max 12; fades after 7 s without a parry or clean dodge; a hit taken halves it (rounded down). At 3 / 6 / 10 the next parry-end or the current moment opens a **Reprise** for `openSec`: a gold ring closes round the hero; attack answers with a lunge to `reach`, iframes, `damageEnemy({mult, poise, heavy:true, kind:'charged', element: hero})`. It spends the Cadence. Not taken: the Cadence stays and opens again on the next parry.
In a hunt the Reprise hits the part nearest the hero: pass `x,y,z` of the contact, and `G.sys.hunt?.partAt?.(e,x,y,z)` if it exists.

### 6.4 Glints and strings
**Rule: every true impact is announced exactly `glintLead` (0.42 s) before it lands. A feint never glints. Nothing else may glint.**
Per foe in windup: time to impact = `_wu − stateT`, plus travel for `lunge` (active), `swoop`, `burrow`; for shots distance ÷ speed; for `spin` each tick; for swept beams the moment it reaches the hero. If less than the lead is left when the attack starts, glint at once. Three cue kinds differ by colour, shape and sound (`DEFENCE.cues`): *parry*, *dodge*, *jump*. Off-screen attackers show the glint at the screen edge. At most 3 glints at a time; the hero's target first.
**Strings** (`STRINGS`): `beginAttack(e,a,i)` is asked at the start of each attack and returns the wind-up seconds. If a string's `opener` matches (chance, `minLevel`, all beats allowed in the boss's phase) it starts and returns beat 0's `w`. When an attack ends, `nextBeat(e)` returns the attack index of the next beat or −1; the string ends early if the hero is > 1.5× the attack's far range, the foe was staggered, or `_atk` was cleared. `isFeint(e)`: the pose plays, then the foe goes straight to the next beat without `strike`. After the last beat add `rest − recover` to the recovery.
`tell` shapes the pose (`quick` snaps, `held` stops at 80 % and trembles, `false` droops): multiply the anim's `wu` curve, no new clips. `mul` scales damage through `defend`'s return value.
Fairness: no two different foes may have true impacts within 0.25 s of each other while the hero has a target: delay the later one's strike by lengthening its `_wu`.

### 6.5 API for the hunt code (stable; HUNT builders may call it today with `?.`)
```js
const D = G.sys.defence;
D.cue({ src, inSec, x, y, z, answer: 'parry'|'dodge'|'jump', kind, part });  // announce ONE true impact; returns id. Glints at inSec-0.42 (or now)
D.cancelCue(id);                       // staggered, part broken, interrupted
D.registerStrings(list);               // same shape as STRINGS, for foes run by enemies.js
D.playRhythm(src, 'gallop', { onBeat(i, isFeint) {}, onEnd() {} }, scale);   // HUNT_RHYTHMS tempo; cues for you; onBeat fires AT the impact time
D.stop(src);
D.cadence();                           // number, for AI taste only
```
Deal the damage with `combat.enemyAttack(e, shape, opts)` as usual, with `opts.kind` set to a key of `DEFENCE.answers`: parry, dodge and cover then work by themselves. A foe that cues by itself sets `e.ownCues = true` and the poller leaves it alone. Weight comes from long recoveries and `opts.heavy`, not from skipping the glint.
Events (payload reused): `defence:parry {enemy, perfect, cadence, x,y,z}`, `defence:perfect` (same), `defence:clean {enemy}`, `defence:whiff`, `defence:cadence {n, prev, tier}`, `defence:reprise {enemy, tier, mult}`, `defence:glint {enemy, answer, inSec}`.
Read from the hunt if present, all optional: `hunt:start {enemy}`, `hunt:enrage {on}`, `hunt:break {part}`, `hunt:stagger`, `hunt:end {result}`, `beast:strike {enemy,x,z,r}`. HUNT.md did not exist when this was written. **If it names them differently, adapt in one table at the top of `index.js` (`HUNT_EVENTS`)** and re-emit these names.

### 6.6 Nanny Knock
Not an enemy: an own object in `defence.js` using `cue` + a private hit test (`reach`), 0 damage, small push. Plays `SPARRING.sets`; three clean parries step up. Sets `sys_parry` at the third parry, `sys_reprise` on a Reprise. Interact starts and stops her.

---
## 7. Score (D)

Written notes, no random melody. `scoredata.js`: each cue = sections of bars; each bar has `{chord, parts:{piano:[[t,midi,dur,vel]…], bass, strings, choir, perc…}}`, on layers 0–4. At least: field 48 bars, village 32, hunt 32, boss 32 + phase lift, skirmish 24, high 32, low 32, title 24, resolve 5, hush 8. Real two- and three-part writing: contrary motion under the tune, suspensions at phrase ends, a bass line that sings.
Theme: `THEME` in data.js is fixed; the field states single phrases, the village the whole tune in major, hunt and boss carry it in strings on layer 2, `resolve` finishes it.
**Instruments** (Web Audio, own bus): piano = 5–6 partials with slight stretch, hammer noise, velocity to brightness, felt damping; strings = 3 detuned saws, slow attack, moving low-pass; choir = pulse through 3 vowel formants, slow vibrato, wordless; bass; hand drums and low drums (synth, or CC0 hits copied from `scratchpad/assets/sfx-*`). Pre-render notes to buffers in idle time (piano every 3 semitones, 2 velocities) so play costs one source and one gain.
**Player:** look-ahead 0.35 s, ticked from `late(dt)`; ≤ 28 voices; one tempo clock per deck; layer changes only on a bar line, cue changes on a bar line with a 1-bar overlap (hunt start: next beat, with a drum pick-up). Field: play a passage, then 8–20 s of silence with ambience only.
**State:** cue by `CUE_FOR`, priority boss > hunt > combat > village > biome. Night: −1 layer, softer, slower by 6 %.
Intensity → layers: base 2 (tune) in fights; Cadence ≥ 3 adds *heat*, ≥ 6 or enraged adds *blaze*, falling back over 2 bars. Each parry also plays one note of the current chord, climbing with the Cadence, quantised to the nearest 16th within 60 ms, else at once. Part break: one struck chord and a half-bar drum stop. Reprise: tutti hit. Kill or `hunt:end`: `resolve`. Death: `hush`.
Recordings: CC0 files from `scratchpad/assets/music` may cover *skirmish* only, copied to `lumenreach/assets/systems/` with a `CREDITS.txt`; servers cannot see `scratchpad/assets`. Prefer the written score.
**Never touch the reverb damping in audio.js (Q = −3.0103 is deliberate).** In any feedback loop you build: low-pass Q −3.0103 dB, loop gain < 0.9.
`score.js`: `init, late(dt), cue(), layer(), hit(name)`. `sfx.js`: `play(name, {x,y,z,vol,pitch})` for `cueBright, cueLow, cueHop, parry, perfect, reprise, place, take, dig, crack, stitch, unpick, hoist, bellBack, bellHang, bellLoose, thread, knot, door, dwamp, fling, jab, motor, fan, fizz, spring, splash, craft, denied`. All callers use `G.sys.sfx?.play?.(…)`. Parry sound: struck glass over a low wooden knock, pitch rising with the Cadence. Hidden tab: stop scheduling, resume on the next bar.

---
## 8. Input, UI, save

### 8.1 `input.js`
Own listeners (never edits `src/mechanics/controls/input.js`), table `BINDINGS`. Each frame fills `G.sysIntent = {parry, belt, beltHeld, primary, primaryHeld, secondary, secondaryHeld, turn, cycle, shake, device}` (edges unless `Held`).

| | Keyboard / mouse | Pad | Touch |
|---|---|---|---|
| Parry (no tool) | R, or RMB while the mouse is locked | LT | round button left of Attack |
| Tool belt | V tap: hands ↔ last tool; hold 0.25 s: ring | RT | button above Parry |
| Use / stitch / ring | LMB | X | Attack |
| Take back / dig / let go / hush | RMB, X | LT | Parry |
| Turn | Z | LS click | Turn |
| Next block, nearer/farther | wheel, H, 1–4 pick from the hot row | D-pad | Next |
| Unpick | shake the look, K | shake RS, RS click | hold Next |

While a tool is out, `pre()` clears the `takes` intents in `G.intent`. Parry with a tool out: `R` and nothing else, and it puts the tool away. **Entering combat (`combat:enter`-type state: `G.combat.inCombat`) with a tool out does not put it away**, but a hit does. E, Q, F, Space, Shift keep their meaning always. RMB without pointer lock stays camera drag: use R.
Reserved for systems, hunt code please avoid: **R V Z H K, RMB, LT, RT**. Free for hunt: L, N, O, U, Y, I, Tab, 5–0.

### 8.2 `ui.js` + `systems.css`
Own root `<div id="sys-ui">` inside `#ui-root`; css linked from code. Use the lantern-paper variables and classes (`.panel .btn .chip .tile kbd`), same button prompts by device. Never write into nodes of `src/ui.js`.
- **Tool strip** bottom centre above the hints: tool icon, hot row of 6 with counts, verbs with keys. Hidden with no tool out.
- **Belt ring** on hold: hands, pick, shuttle, backbell; locked ones not shown.
- **Bench** (`openBench()`): mode `menu`, `G.menu = 'sys:bench'`, tabs from `BENCH_TABS`, recipe tiles, cost have/need, craft ×1 ×5, Patterns page (exploded picture from `PATTERNS`). Esc or B arrives as `G.intent.cancel` → `setMode('play')`. Ignore other menu keys. `craft(id, n) → {ok, reason}` lives in `index.js`: checks `needs`, bench or `hand`, spends with `core.removeItem`, adds to `stock`, sets `sys_craft`, emits `systems:craft {id,n}`.
- **Cadence** mark right of centre, small lanterns that light one by one; Reprise ring round the hero (world space); perfect flash ≤ 0.28 s and alpha ≤ 0.35; with `settings.shake` 0 no flash.
- **Lesson card** top left under the tracker: `TUTORIAL` title, text, keys. One at a time, never blocks input.
- Satchel shows materials already (they are ITEMS). Blocks and parts show only on the bench and in the strip.

### 8.3 Save
Slice `G.world.systems` = `freshSave()` (created when absent or when `v` is missing). `G.world` is saved whole and unknown keys survive, so no core edit and **old saves load unchanged**. Never cache the slice: `const S = () => G.world.systems`. On `game:start`: create if absent → fill missing keys from `freshSave()` → `blocks.rebuild` → `signals.rebuild` → `physics.rebuild` → `machines.rebuild` → yard → interactables. Register that handler in `init`, which runs after `quests.init`, so `G.interactables` has just been refilled. Saves made with the systems still load without them. Budget: slice ≤ 300 kB of JSON; show a kind toast at 80 % of `blocksMax`.

---
## 9. Hooks in existing modules

Only at integration, one small Edit each, after re-reading the spot. Anchor on the code, not on line numbers: others are editing. Always `const sy = G.sys.systems;` and fall through when missing.

| # | File | Edit | By |
|---|---|---|---|
| M1 | main.js `boot`, before `core.buildTerrain()` | `const systems = await import('./systems/index.js').catch((e) => { console.error('[main] systems', e); return null; }); if (systems) G.sys.systems = systems;` | A |
| M2 | main.js `boot`, after `ui init` | `if (systems) guard('systems init', systems.init, ctx);` | A |
| M3 | main.js `frame` | after input: `pre(sdt)` in play; after combat: `update(sdt)` in play; before audio: `late(dt)`. All through `guard` and `G.sys.systems &&` | A |
| W1 | world.js | `export` before `const GATHER_MODELS`; index.js adds six entries (`GATHER_LOOKS`) before `world.init` | A |
| Q1 | quests.js `liveValue` | `case 'flag': return G.quests.flags[o.flag] ? 1 : 0;` | A |
| Q2 | quests.js `interact` | before `switch (it.kind)`: `if (typeof it.use === 'function') return !!it.use(it);` | A |
| Q3 | quests.js `GATHER_PROMPT` | `Object.assign(GATHER_PROMPT, …)` is not reachable: add the six words of `GATHER_PROMPTS` | A |
| K1 | core.js `objectiveMarker` | `case 'flag': src = o; break;` | A |
| P1 | player.js imports | import the five as `heightAt as heightAt0` …, add local wrappers with the old names that pass `P.pos.y` to the façade; `raycastTerrain` = min(terrain, `ray`) | B |
| P2 | player.js `resolveXZ` | after the world push: `pushOut(_res, HERO_RADIUS, P.pos.y, P.pos.y + 1.6)` | B |
| P3 | player.js `groundMove`, `stepAir` | blocked test also needs `gh1 - gh0 > LIMITS.stepUp` when the support is ours; in the air stop upward speed at `ceilingAt` | B |
| P4 | player.js before `switch (S.base)` | `if (sy && sy.drive(dt)) { /* seated */ } else switch …`; keep the code after the switch running | B |
| P5 | player.js animation choice | `const po = sy && sy.pose(); if (po) …` ahead of the locomotion choice | C |
| C1 | combat.js `enemyAttack` | before `if (p.iframeT > 0)`: `const k = sy ? sy.defend(enemy, o, shape.type === 'ring' ? 'ring' : 'hit') : 1; if (k <= 0) return false;` and multiply `dmg` by `k`; the `grounded` test uses `sy.groundAt(x, z, heightAt(x, z), pos.y)` | C |
| C2 | combat.js `enemyProjStrike` | same with `(pr.src, pr, radius > 0 ? 'burst' : 'shot')` | C |
| C3 | combat.js `tickProjectiles`, "ground / water" | treat `sy.shotStop(pr, x0, y0, z0)` like touching the ground, for both owners | C |
| E1 | enemies.js `startAttack` | after `e._atk = a`: `e._wu = sy ? sy.beginAttack(e, a, i) : a.windup;` | C |
| E2 | enemies.js `telegraph`, `windup`, the `an.wu` line; audio.js `sfx('windup'…)` | `a.windup` → `e._wu || a.windup` (the only four uses) | C |
| E3 | enemies.js `windup` end, `toRecover` | feint: `sy.isFeint(e) ? toRecover(e) : strike(e, a)`; in `toRecover` after the cooldown line: `const n = sy ? sy.nextBeat(e) : -1; if (n >= 0) { startAttack(e, n); return; }` | C |
| E5 | enemies.js `strikeHero` | `_hitOpts.kind = a.kind;` beside the other `_hitOpts` lines | C |
| E4 | enemies.js `stepMove` | after `resolve`: `if (sy && !noResolve) sy.foePush(e, r)` before copying `r` to `e` | A |
| U1 | ui.js `objLabel` | `case 'flag': return o.label;` | C |
| U2 | ui.js `SETTINGS` | `['parryAssist', 'Parry timing', 'choice', ['gentle', 'steady', 'strict']],` and the default in core settings if unknown keys are dropped | C |
| S1 | audio.js | `export function musicPort() { return ac ? { ac, dry: musicIn, wet: musicWetIn } : null; }` | D |
| S2 | audio.js `updateMusic`, before `computeWant()` | `if (G.sys.systems && G.sys.systems.musicOn()) { if (deck) { retireDeck(deck, false); deck = null; } return; }`; same test silences `sting` | D |

`validate.mjs`, index.html, input.js, toon.js, fx.js and all hunt files: no edit.

---
## 10. Order in a frame
`input.update` → **`systems.pre`** (sysInput → seat/tools → carry hero with his floor → open parry window) → world → player → enemies (E hooks) → combat (C hooks) → **`systems.update`** (signals tick → physics steps → machines → defence poll and cues → block smashing) → quests → fx → camera → **`systems.late`** (remesh → visuals → UI → score) → audio → ui → render.
In menu, dialogue, title: only `late`. Freeze-frame slows `sdt`, so everything stays in step.

## 11. Budgets (laptop, integrated GPU, 60 fps)
| | ms per frame | other |
|---|---|---|
| blocks | 0.5, 2.0 while remeshing | ≤ 40 draw calls, ≤ 150k triangles in view |
| signals | 0.3 on tick frames | 400 parts |
| physics + machines | 2.5 with 60 awake | 0 when all asleep |
| defence | 0.1 | 3 glints |
| UI | 0.2, DOM writes only on change | |
| score | 0.3 | ≤ 28 voices; pre-render ≤ 4 ms slices |

---
## 12. First ten minutes (Tinker's Yard, x 20–32, z 308–320)

The yard is on the free ground east of the smithy; the main quest is untouched and both can run at once. Layout in `YARD`: fixtures, ghosts, loose bodies, slab, post, heaps, gifts. Step texts in `TUTORIAL`, quest `sq_yard`, person **Tuppence Flint** (Brannoc's daughter).

| Min | Beat | Learns | Ends on |
|---|---|---|---|
| 0:00 | Hammering from the east (3D sound, card after 4 s), gold offer mark | where | quest started |
| 0:40 | Heaps by the fence | gather | 4 Lampwood, 2 Ragstone |
| 1:20 | Bench: Steps and Lampwood Blocks | craft | `sys_craft` |
| 2:00 | Build up to the loft, 3 m high; faint ghost stairs as a hint, any way counts | place, turn, take back | `sys_loft` → gift: Tugcord, 8 Glowthread |
| 3:20 | Everwick beside the shed; cord, thread, door | signals | `sys_door` (door opened **by signal**) |
| 4:30 | Wayshuttle on its stand; panel and four Idlewheels lie around | hoist, stitch | `sys_shuttle`, `sys_cart` (2 wheels) |
| 5:45 | Caskdrum onto the Footstone, the dwamp lights | weight, unpick, signals meet bodies | `sys_plate` |
| 6:45 | Backbell; the slab has sunk from the perch: stand on it and ring | rewind, riding | `sys_backbell`, `sys_ride` |
| 7:45 | Nanny Knock: one, two, three, then a fib | glint, parry, feint | `sys_parry` |
| 8:45 | The ring closes: attack | Cadence, Reprise; the music climbs with each parry and resolves | `sys_reprise` |
| 9:30 | Gifts for a powered cart; mark on **Larkfoot Cut** outside the north gate | where next | `sys_done` |

Never stuck: heaps refill in 60 s, "Tidy the Yard" restores loose bodies and the slab, Steps and Blocks can be bought with what the heaps give, every flag is set by the *result*, not by the suggested way. The slab starts level with the perch as a kinematic body and sinks over 4 s when `sys_backbell` is set, which records its path. Flags already true are skipped, so a player who did it early is not asked again. Existing saves get the offer the same way.

---
## 13. Cut, on purpose
Ceiling-pass tool · digging anywhere outside four quarries · falling sand, flowing water, block fire · analogue signal strength · trading or multiplayer · saved blueprints (six fixed Patterns instead) · breaking machine parts for good · picking up foes · steerable wings (lean only) · parrying beams that sweep more than once (one glint per pass) · parrying area blasts, rain and pulls (dodge or jump) · foes using machines · weather acting on signals beyond day and night · a new song for every biome (field, high, low share the six).

## 14. Definition of done, per builder
1. `node --check` on every file, `node tools/validate-systems.mjs` OK, plus a node test for the pure parts (nets and gates, chunk packing, solver, string timing, bar sums).
2. In the browser at `http://127.0.0.1:8765/`, own tab: your lesson steps played through with `__dbg.step`, console clean, new game **and** a save made without the systems.
3. With each other system removed from `G.sys`, yours still runs.
4. **Port 8770 is the user's game and reloads on every saved `.js`.** Write to a temp file outside `lumenreach/`, check it, then `mv` it in once. Never open 8770.
