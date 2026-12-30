# HUNT.md - Writs: the big-beast layer of Lumenreach

Read CONTRACT.md first, then SYSTEMS.md sections 3, 6, 8.1 and 9 (blocks, rigs, timed defence and score are being built in
parallel in `src/mechanics/systems/`; section 3.7 here says how the two meet). This file specifies the seven new files. **Nothing existing is edited**
except the integration lines in section 13. All content and all numbers live in `src/worlds/dwamptopia/creatures/huntdata.js` (written, validated); modules
read them and never keep private copies. Four builders work in parallel:

| Builder | Writes | Owns |
| --- | --- | --- |
| A | `src/worlds/dwamptopia/creatures/beasts.js` | the animal: rig, animation, brain, attacks, telegraphs, its voice |
| B | `src/worlds/dwamptopia/creatures/hunt.js` | the rules: core entity, hits, parts, tolls, guard, tracking, writs, hazards, tools, camps, gleaning, save |
| C | `src/worlds/dwamptopia/equipment/huntgear.js` | the numbers: forge, harness, temper, suppers, belt, lore, posted writs (no three, no DOM) |
| D | `src/worlds/dwamptopia/creatures/huntui.js`, `src/huntui.css` | the paper: hunt HUD, damage numbers, slate / bench / book panel |

If a sibling is not finished, code against this file. Where this file and the data disagree, the data wins; report it.

---

## 1. Judging the three proposals

Scores out of 10: fight feel / loop depth / technical robustness / originality.

| Proposal | Feel | Loop | Robust | Original | Sum | Taken |
| --- | --- | --- | --- | --- | --- | --- |
| 1 "Quellings", fight-first | 9 | 7 | 7 | 9 | **32** | **Base**: beasts, wounds vocabulary, tolls, Temper, parry habits per hero, tell/answer fairness, quelling instead of killing |
| 3 "One entity, many parts", engine-first | 8 | 7 | 9 | 7 | 31 | Single core entity with a moving focus, rig and solver rules, two frame phases, zone numbers without touching ui.js |
| 2 "Seasons of the trail", loop-first | 7 | 9 | 6 | 7 | 29 | Posted daily writs with modifiers, Field Book ranks that pay off in tracking, sets that lean on perks, Wayfires |

Rejected: one enemy per body part (area skills would hit five times, ui draws five bars), a private damage formula (would fork
hero kits, reactions and passives), replacing the player controller (commitment works through `dashCdT`).

## 2. The game in one page

Pieces of the fallen sky lodge in animals as **galls**; the animal grows huge and miserable. A **writ** from the **Beastwrit
Slate** asks you to **quell** it. Nothing dies: at zero the beast folds up, the party **gleans** the shed plates and galls, it
wakes small-eyed and calm and wanders off.

Loop: *writ → Trail Supper + belt → set out (Wayfire) → read signs until Trailsense is full → Lampward points the way → 4 to 10
minute fight across two or three grounds → it limps to its den → quell → glean → Gallwork (weapons, harness) → next Trail Mark.*

Words to use, everywhere: writ, Slate, quell, glean, gall, Wick (a shared life), Trail Mark I / II / III / Lodestar, Trailsense,
Lampward (pointer flame), sign, Temper (Bright / True / Dulled / Spent), Temperstone, Wayfire, Trail Supper, Gallwork, Harness,
Field Book, toll (status build-up), hard-weather (tougher variant). Blows are **Edge / Haft / Point**.
Never use terms, names, layouts or fanfares from any existing hunting game. No swarm of guiding insects. No quest-board imitation:
the slate is chalk on slate, handwriting, wax thumbprints.

Tone: dry, kind, slightly absurd. Strings are in `HUNT_TEXT` and the data; add new ones only for errors.

**Fight feel targets.** Every attack: readable pose ≥ 0.6 s (0.42 s floor when enraged), ground telegraph, one honest answer, a
recovery you can use. Hits are heavy (hit-stop, recoil, number colour). A fight has 3 to 5 big turning points: first break,
first topple, enrage, exhaustion, limp. The player always knows *why* they were hit.

## 3. Architecture

### 3.1 Import graph
```
main.js -> hunt.js -> beasts.js   (three, core, data, toon, huntdata)
                   -> huntgear.js (core, data, huntdata)
                   -> huntui.js   (core, data, huntdata)
hunt.js itself: three, core, data, toon, huntdata
```
Only hunt.js imports siblings (`import * as beasts`, `* as gear`, `* as huntui`). In `initHunts` it publishes
`G.sys.hunt = api` (section 7.2), `G.sys.beasts = beasts`, `G.sys.huntgear = gear`, `G.sys.huntui = huntui`. Siblings reach each
other **only** through those and through events, always null-checked (`G.sys.hunt && ...`). Sibling `init`s are called inside
try/catch: one broken module must never stop the others or the base game.

Importing huntdata.js registers hunt items / weapons / music cues into data.js tables and hooks `'boot:progress'` so that
`reserveHuntGrounds()` runs between `buildTerrain()` and `world.init()` (it keeps trees and rocks off hunting grounds,
Wayfires and beast trails). No builder has to do anything for this.

### 3.2 Frame order (after integration)
```
input → net begin → world → player → enemies → veyrhowl → slimes → updateHunts(sdt) → combat → quests → net end
      → fx → camera → title cast → updateHunts.late(dt) → audio → ui → render
```
- `updateHunts(sdt)` ("main"): called every frame in every mode, `sdt` already includes time scale and hit-stop. Simulation runs
  only when `G.mode === 'play'`. Order inside: **recover → flush → gear.update → tools/brace/commit → tracking/hazards →
  beasts.updateBeast → focus and projectile routing**.
- `updateHunts.late(dt)`: real dt, every mode. **Put the core back after a whiff → own 'hit' leftovers → props/gleans/camps idle animation →
  camera pull → huntui.update(dt)**.
- If late was not called during the previous frame (compare `G.time.frame`), main runs it itself at its start and warns once.
- `G.time.now` stands still in menus. All timers use accumulated sdt or `G.time.now`; nothing uses wall time except huntui.
- No allocation per frame in any `update`: module-level scratch objects, pools, typed arrays. Loops over ≤ 12 parts.

### 3.3 One beast = ONE entity in G.enemies ("core entity"), proven against combat.js
```js
core = { id: HUNT_TUNE.coreId, defId: 'hunt_' + beastId, group: 'hunt', boss: true, elite: false,
  name, tag: 'beast', level, atk, defense, maxHp, maxPoise: 1e6, x, y, z, yaw, radius, height, hover: 0,
  alive: true, removed: false, hidden: true /* false once the beast is within 70 m or revealed */, aggro: false,
  _dying: true, _deathT: 0, _deathDur: Infinity, _rig: null, state: 'dormant',      // enemies.js then leaves it alone
  campId: null, shield: null, aura: { element: null, t: 0 }, reactT: 0, statuses: {}, knockX: 0, knockZ: 0,
  hitFlash: 0, taunt: null, invuln: false, mesh: null, spawnX, spawnZ, stateT: 0,
  def: { id: 'hunt_' + beastId, name, tag: 'beast', element, resist: { none, ember, rime, volt, bloom, tide, lumen }, drops: [], glint: [0, 0], attacks: [] } }
Object.defineProperty(core, 'hp',       { get: () => Math.max(1, run.beast.hp), set: v => capture(Math.max(1, run.beast.hp) - v) })
Object.defineProperty(core, 'poise',    { get: () => 1e6, set: v => capturePoise(1e6 - v) })
Object.defineProperty(core, 'staggerT', { get: () => 0, set() {} })
```
combat.js therefore does all damage maths (hero kits, crits, reactions, passives, energy) and never kills it: hunt.js owns HP, XP
and loot. `boss: true` makes frozen / rooted turn into slow (ignore `core.statuses`; clear `slow` each frame) and hides ui bars.
`core.unseen` is true while the beast is neither revealed nor aggressive: the minimap must not draw it then (section 13).
**Never set `G.boss.enemy`.** Mirror `hitFlash` to `b.hitFlash` and decay it in hunt.js (0.12 s).

`enemies.clearAll()` (on `'game:start'` and quit) drops the entity: hunt.js re-adds it whenever a live beast's core is not in
`G.enemies` or `core.removed` is true. `enemies.byId(id)` cannot know it, so `initHunts` replaces `G.sys.enemies` with
`Object.assign(Object.create(null), enemiesNamespace, { byId: id => id === coreId ? core : enemiesNamespace.byId(id) })`
(`update/init/clearAll` in main.js use the original namespace and are unaffected).

### 3.4 Focus: which part is being hit
`b.caps` (Float32Array, 7 per part: ax,ay,az,bx,by,bz,r, world space) is written by beasts.js every update.
`setFocus(partIndex, blow, kind)` moves the core onto that part: x/z = capsule point nearest the hero, `y` = clamp(lowest point of
the capsule, hero.y − 1.0, hero.y + 3.0) (combat accepts melee targets between −1.5 and +3.5 m), `radius = clamp(cap.r, 0.45, 2.2)`,
`height = max(1.2, 2 × cap.r)`, and fills `core.def.resist` (3.5).

- **Idle focus** (each main): the aimed part if the player chose one (Y) and it is alive, else the reachable part nearest the
  hero, with `HUNT_TUNE.focusHold` hysteresis. Hidden parts (`when` flag not set, severed) are skipped. `kind = 'normal'`.
- **Melee**, in `on('action:swing', e)` (fires synchronously before combat collects targets): skip when `e.shape.type === 'proj'`.
  Test every live capsule against `e.shape` (use core `inArc / inLine`, circle at `offset` ahead; pad = cap.r; sample both capsule
  ends and the point nearest the hero). Reachable when its lowest point is within `reach.melee` (`reach.plunge` for plunges) above
  and `reach.below` under the hero's feet. Pick: aimed part if touched; else the smallest (angle to facing + 0.15 × distance).
  A plunge prefers `back` parts; a vault (7.3) takes its back part. Touched → setFocus. Nothing touched → `core.y` drops 200 m, out of combat's height window (−1.5 to +3.5 m), so every shape misses;
  **late() puts `core.y` back** (player.js reads it next frame before main runs). Never use a negative radius: combat squares it and then hits everything.
- **Projectiles**: in main, for each `G.projectiles` with `owner === 'hero'` and `alive`: segment (position → position + v × sdt)
  against all capsules (+ its radius). First one that will hit gets the focus and core is placed at the contact point; if a second
  projectile would hit a *different* part this frame, set its speed aside for one frame (keep it 1 frame back) so each is
  resolved on its own part.
- Skills / ultimates / fields that hit without a swing keep the idle focus. That is why `zoneShare` is lower for them.
- Out-of-reach (aloft, stilts): core y is clamped, so lock-on works, but a melee swing only lands if a capsule is reachable.

### 3.5 Damage a hit does
`Z` = part zone for the blow: `gauge state zone override` (if active and part unbroken) → `open` (if toppled / tripped / bound /
asleep and defined) → `after` (if broken) → `zone`. Index = `BLOWS.indexOf(blow)`; blow = `blowOverride[hero + ':' + anim]`,
`blowOverride[hero + ':' + kind]`, else `blow[weaponType]`. Track anim from `'action:start'`.
```
share = zoneShare[kind] ?? zoneShareDefault
E     = element 'none' ? 1 : beastElem(element) * (part.el?.[element] ?? 1)
Q     = lerp(1, Z, share) * E                                  // decides the number's colour and recoil
X     = open state ? openMul * (1 + perk.open) : 1             // tripped, toppled, bound, held
      * (normal|charged|plunge ? 1 + temperTier.atk : 1)
      * (Q >= 1.2 ? 1 + perk.tender + (dazzled ? TOLLS.lumen.tender : 0) : 1)
      * (first hit on unaware beast ? sneakMul : asleep ? max(wakeMul, drowse ? TOLLS.bloom.mul : 0) : 1)
      * (riposte ? guard.sorrel.mul : 1) * (hero < 40% HP ? 1 + perk.lowDmg : 1)
core.def.resist[element] = 1 - Q * X      for 'none' and all six elements, every time the focus or a state changes
```
`beastElem(el)`: `beast.elem[el]`; for the Hollowhart, from its current `weather` entry: own element 0.35, `best` 1.35, others 0.95.
The hp setter adds to `cap.dmg`; `on('hit', e)` with `e.enemy === core` finalises it with kind, element, hero, crit. Damage
captured without a following 'hit' (dots) is flushed at the next main as kind `'dot'`.
Stillfrost is not part of `X`: finalise multiplies only the **first direct heavy blow** on a `held` beast by `TOLLS.rime.mul`, and that blow ends the hold (`wake`).

**finalise(dmg, info)** in order: subtract HP; `beasts.noteDamage`; part damage; flinch / trip accumulators; toll build-up; daze;
temper wear + recoil; hit-stop (`HUNT_TUNE.stop`, via `G.time.hitstop = Math.max(...)`); lore; emit `'hunt:hit'`; then quell check.

### 3.6 Damage numbers without touching ui.js
ui.js spawns a number only if `G.settings.dmgNumbers`. In the hp setter: remember the setting, set it false. In hunt.js's own
`'hit'` listener (registered later than ui's, so it runs after): restore it, then emit `'hunt:hit'`; huntui draws the number if the
setting is on. If a capture is still open at main or late, restore there too. Restore before `serialize`: also on
`'save:request'`, `'settings:changed'`, `'mode:changed'`. A leak here would switch the player's setting off, so keep the
remembered value in one variable and make restore idempotent.

### 3.7 Living with `src/mechanics/systems/` (SYSTEMS.md)
All calls are optional-chained; the hunt must be complete without that layer, and better with it.
- **Parry is the guard.** The hunt has no guard key. Every strike goes through `combat.enemyAttack(core, shape, opts)` with `opts.kind = ANSWER_KIND[op.op]`; its hook asks `systems.defend`, so parry, clean dodge and cover behind blocks work by themselves.
  Set `core.ownCues = true` and `core.hunt = true` (block-smashing rank 2).
- **Cues.** beasts.js announces every true impact once, at wind start or as soon as its time is known: `id = G.sys.defence?.cue?.({ src: core, inSec, x, y, z, answer: ANSWERS[kind], kind, part })` with `kind = ANSWER_KIND[op]`
  (`null` = no cue). Beasts call the wrapper `G.sys.hunt.cue(b, op, inSec, x, y, z) → id`. Cancelled attack → `G.sys.hunt.cancelCue(id)`. Each op that lands separately gets its own cue; never cue a pose that will not hit. Nothing else in the hunt may look like a glint.
- **Aliases** emitted by hunt.js for that layer, beside our own events: `hunt:start {enemy: core}` (engage), `hunt:end {result:'quelled'|'failed'|'lost'}`, `hunt:stagger {}` (flinch, trip, topple, bound), `beast:strike {enemy, x, z, r}` (each strike). `hunt:enrage` carries `on`, `hunt:break` carries `part`.
- **Reprise** calls `G.sys.hunt.partAt(enemy, x, y, z)`: returns the nearest active part index and makes it the focus, so the following `damageEnemy` lands there. It returns −1 for any other enemy.
- **Blocks.** Beasts are not run by enemies.js, so call `G.sys.systems?.foePush?.(b.proxy, p)` after each move (`b.proxy = { boss: true, hunt: true, x, y, z, radius, id }`, body centre). A push during a `charge` counts as a stone unless the block broke. Quarry pits (18 m squares) are never entered.
- **Reserved ground.** `reserveHuntGrounds()` is undone for grounds and trails right after `world.init` (`releaseHuntGrounds`), because blocks may not be placed on reserved ground. Players building walls in an arena is wanted.
- **Score.** If `G.sys.systems?.musicOn?.()` is true, do not call `audio.setMusic` at all; the score follows the aliases.
- **Keys** R V Z H K, RMB, LT and RT are theirs. Ours are in section 9.
- **Screen space** theirs: bottom centre (tool strip), right of centre (Cadence), under the tracker top left (lesson card). Ours: under the minimap (writ card), beside the skill cluster (belt, Temper).

## 4. Data guide (huntdata.js)

`HUNT_TUNE` (commented in place), `BLOWS/BLOW_NAMES/BLOW_TEXT`, `TOLLS`, `PERKS`, `HUNT_SLATE`, `HUNT_BENCH`, `HUNT_AREAS`, `HUNT_CAMPS`,
`HUNT_ROUTES` + `routeBetween(a,b)`, `placeOf(id)`, `HAZARD_KINDS`, `HUNT_HAZARDS`, `BEASTS`, `BEAST_IDS`, `TIER_NAMES`, `TIER_SHORT`, `MATS`,
`HUNT_ITEMS`, `GALL_TRADE`, `ANSWER_KIND`, `ANSWERS`, `STAT_NAMES`, `statText`, `perkText`, `HUNT_WEAPONS`, `FORGE_TREE`, `LINE_NAMES`, `ARMOR_SLOTS`, `ARMOR_SLOT_NAMES`,
`ARMOR_SETS`, `ARMOR_PIECES`, `ARMOR_UPGRADE`, `HUNT_TOOLS`, `TOOL_IDS`, `BELT_ORDER`, `SUPPERS`, `KETTLE_ROTA`, `HUNTS`, `HUNT_IDS`, `MARKS`,
`POSTED`, `MODIFIERS`, `LORE`, `CONDITION`, `HUNT_KEYS`, `HUNT_KEY_LABELS`, `HUNT_MUSIC`, `HUNT_TEXT`, helpers `matOf(beast,slot)`,
`partOf(beast,part)`, `qualityIndex(mul)`, `dropTable(beast,source)`, `sourcesOf(item)`, `fightStats(writ,mod,out)`, `registerHuntContent()`,
`reserveHuntGrounds()`, `releaseHuntGrounds()`.

| Beast | Tier / Lv | Ground | What the fight is about |
| --- | --- | --- | --- |
| Thatchback Delver | I / 5 | Sunmeadow | crack the plate, bait charges into boulders |
| Galehorn Cairnram | I / 10 | Pinecrown | a Charge gauge that turns blows to Volt; horns stick in rock |
| Wisplure Skulk | II / 14 | Glimmerfen | a false lantern, submerging, a severable tail |
| Kilnback Rumbler | II / 19 | Cinderscar | Heat gauge: stoked is dangerous but soft; make it flip |
| Hushwing Greatmoth | III / 24 | Frostspine | aloft / grounded rhythm; wing panes; silence |
| Skyglass Stilter | III / 27 | Crown Rise | break one leg to bring everything down to your height |
| The Hollowhart | Lodestar / 30 | four grounds | wears the weather of the ground it stands on |

**Rewards.** `core.grant('weapon:hw_…')` works like any weapon. Drops: `dropTable(beastId, source)` rows `[slot, weight, n]`,
source `body | shed | reward | tail | <part.drop>`; `matOf(beastId, slot)` gives the item. Slot `p` only from broken parts, `t`
only from the severed tail.

## 5. beasts.js (builder A)

### 5.1 Exports
```js
init(ctx)                                   // ctx from main; build shared materials; no beast meshes yet
prewarm(beastId)                            // optional: build geometry ahead (called when a writ is taken)
createBeast(beastId, opts) -> b             // opts { x, z, yaw, area, hard, scale, speedMul, angerMul, rageDurMul, stages:{partId:n}, severed:{partId:true} }
removeBeast(b)                              // dispose everything incl. telegraphs, loose tail, sounds
updateBeast(b, dt)                          // brain → motion → attack → solver → writes b.caps. dt = sdt
command(b, name, arg) -> boolean            // section 5.6; false when refused in the current state
noteDamage(b, info)                         // { dmg, frac (of max HP), element, heroId, partIndex, sneak }: anger, gauge.onHitElement, notice the hero
applyBreak(b, partIndex, stage)             // swap to the broken variant, debris puff, flags from onBreak.set
applySever(b, partIndex)                    // hide the segments, spawn the loose ballistic tail (b.loose)
capPoint(b, partIndex, k, out) -> out       // point on a part capsule, k 0..1
```
### 5.2 The shared beast object `b`
Created by beasts.js. "W" = who writes; everybody else only reads.
```js
b = {
  id, data /* BEASTS[id] */, scale, hard, speedMul,                                 // W beasts
  x, y, z, yaw, vx, vz, groundY,                                                    // W beasts (y = ground under body, or flight height)
  state: 'idle'|'travel'|'feed'|'alert'|'fight'|'flinch'|'trip'|'topple'|'bound'|'held'|'sleep'|'limp'|'quelled'|'leave'|'gone',
  stateT, stateDur,                                                                 // W beasts; seconds in / length of the state (0 = open)
  aware: false, targetKind: 'hero',                                                 // W beasts
  atk: null, phase: null /* 'wind'|'act'|'rec' */, phaseT: 0, phaseDur: 0, atkSerial: 0,   // W beasts
  area, dest: null, aloft: false, buried: false, open: false /* trip|topple|bound|held|flipped|sleep */,  // W beasts
  rage: false, rageT: 0, anger: 0, vigor: 100, winded: false, windedT: 0,           // W beasts
  gauge: 0, gaugeState: null /* entry of data.gauge.states */, weather: null /* Hart: entry of data.weather */, // W beasts
  flags: {},                                                                        // W beasts: onBreak.set + headOut + flipped; `part.when` names a flag that must be true
  dazzleT: 0, waterlogT: 0, slowMul: 1,                                             // W beasts
  caps: Float32Array(7 * parts.length),                                             // W beasts, valid after createBeast
  parts: [{ id, data, index, stage: 0, broken: false, severed: false, active: true /* `when` satisfied and not severed */, glow: 0 }], // stage/broken/severed W beasts via applyBreak
  loose: null /* { x,y,z, resting } severed tail */, root /* THREE.Object3D */,      // W beasts
  frac: 1, hitFlash: 0, hitPart: -1,                                                // W hunt
}
```
### 5.3 Rig and look (from `data.rig`, `data.look`, `data.palette`, `rig.features`)
No skinning. Rigid merged, vertex-coloured segments (`toon.part`, `toon.mergeGeometries`) under one Object3D per joint; joint
spheres 1.08 × so bends never gap; one `toonMat` body material + one `glowMat`; `addOutline` 0.05 to 0.07. Follow `look` closely: each beast must be
recognisable as a black silhouette. +Z is forward in rig space.

- `spine [[len, rx, ry]…]` chest to rump; `neck [[len, r]…]`; `head {len, r, jaw, under}`; `tail {n, len, r0, r1, stiff, + club / paddle /
  plume / ribbons / weight+hang}`; `legs [{id, at 0..1 along the spine, side, out, upper, lower, foot, bend ±1 knee direction, splay}]`;
  `hip` height; `stride`; `bob`; `sway`; `retract` (Kilnback head in shell); `wings {front, hind, flapHz, fold}`.
- `part.bone`: `head neck chest back belly rump tail foreL foreR hindL hindR wingL wingR` or `feature:<name>`. chest = first spine segment,
  back = whole spine top, belly = spine underside, rump = last segment. A leg part uses bone = leg id. Hushwing: part `legs` (bone `foreL`)
  covers all six legs as one capsule under the thorax. `part.r`, `part.len` size the capsule; multiply by `b.scale`.
- Broken and severed variants are built up front and toggled by `visible`; `features` text says how each looks.
- **Solver order**: root → spine follow-the-leader → body plane from foot heights → clip channels → two-bone IK legs (replant when
  drift > 0.45 stride, swing 0.28 to 0.5 s, never both feet of a pair) → verlet tail → head look (yaw ±70°, pitch ±35°, eased; not during committed attacks) →
  springs → write caps. Feet must not slide when standing or turning.
- **Budget**: ≤ 58 meshes, ≤ 116 draw calls with outlines, ≤ 26k triangles including outlines, ≤ 1.2 ms per update. Only meshes with a bounding radius above 0.6 m cast shadows (adds up to about 42 draws to each shadow pass, for the Hushwing); outlines never do.
  Beyond 80 m: half-rate solver, no springs, no outlines. Beyond 140 m hidden.
- Anger: eyes and gall brighten, breath puffs, faster bob. Winded: head low, tongue / vents, visible panting. Limp: one leg short-steps.
  Damage reads on the body: hitFlash tints `b.hitPart` only. Hard variants: palette 12% darker, larger galls.

### 5.4 Attacks
`atk { id, name, clip, weight, range:[min,max] from body edge, face:'front'|'rear'|'any', half (rad half-angle for face), wind, act, rec, cd, dmg,
element, knock, heavy, tire (vigor), gate, stuck, flip, ops, tell, answer }`.
Timeline: **wind** (pose + telegraph; tracks the target until the last 0.25 s, then the yaw is locked) → **act** (ops fire at `op.t`) → **rec** (+ `stuck`
seconds held in place; no turning).
`wind × (rage ? anger.wind : 1) × (winded ? vigor.wind : 1) × (waterlog ? 1.15 : 1) × gaugeState.wind`, never under `minWind`. Damage × `anger.dmg` in rage × `gaugeState.dmg`; a
`gaugeState.element` replaces `'none'`. `rec × vigor.rec` when winded. Hard variants multiply movement speed by `hard.speed`.

`gate`: `below` HP fraction ≤; `rage`; `gauge` ≥; `state: 'ground' | 'aloft'`; `weather` = element of `b.weather`. All present keys must hold.
Weakening (`onBreak.weaken[atk]`): `dmg` ×, `reach` × (range, radius, length), `drop` op indices skipped, `rec` + seconds. `disable` removes the attack. Two broken
paws multiply. `flip {p, dur}`: after the attack, with probability p it lies on its back `dur` s (`flags.flipped`, `open`).

Strikes: call `G.sys.hunt.strike(b, shape, spec)` (7.2). Latch after any result other than `'miss'`, so one op instance hits once
(ticking ops: once per tick). Telegraph with `G.sys.fx.spawn('telegraph', { shape:'circle'|'cone'|'line'|'ring', x,y,z, radius, arc, length, width, yaw, dur, element, follow })`;
the decal must match the strike shape exactly, start at wind start (or `t − 0.7 s` for later ops), end on impact. If the attack is cancelled, `fx.kill(handle)`.

**Ops.** Origin from `at`: `body` centre; `front` / `rear` = `fwd` m ahead / behind the centre; `head`, `tail`, `back`, `feature:<x>` = that bone's ground projection (projectiles:
its real position); `hero` = target now; `last` = where the previous op of this attack landed. `side` m to the right, `yaw` added to body yaw. `dmg` on an op × `atk.dmg`.

| op | fields | behaviour |
| --- | --- | --- |
| arc | range, arc, fwd, yaw, step, grounded | cone hit; `step` = lunge metres before it |
| circle | radius, fwd, side, lock, foot | round hit; `at:'hero'` tracks until `lock` s before impact; `foot` plants a real foot there |
| line | length, width, centered | rectangle ahead (`centered`: around the origin) |
| ring | r0, speed, maxR, width, grounded | expanding shockwave; hit when \|dist − r\| < width / 2 (jump over if grounded). `speed < 1`: one static annulus |
| charge | dist, speed, width, steer, yaw, retarget, crash, air | runs in its heading, steering ≤ `steer` rad/s; hits a circle of width / 2 at the chest. Body meets a ground `stone` (area.stones, r 1.7), an unspent cairn or slope > 0.75 → `crash`: `'topple'` topples for `crashDur`; `'stick'` = bound in the rock for `crashDur` (Cairnram: only if horns are unbroken, else topple); none = stops. `retarget` re-aims at start. `air` ignores stones |
| leap | air, lock, radius, maxDist, height, blink | ballistic jump onto the target spot frozen `lock` s before landing; `blink` fades out and in |
| burrow | speed, dur, lock, radius, lure | `buried`: no caps active, molehill / ripple trail follows the target, position freezes `lock` s before it bursts out. `lure`: lantern stays visible and leads |
| lob | n, spread, flight, aoe, gap, visual | n lobbed shots via `hunt.shot` around the target |
| shoot | n, gap, spread, speed, radius, life, homing, visual, radial, waves, spin | straight shots; `radial` = full circle of n, `waves` repeats every gap, turned by `spin` |
| rain | n, radius, spreadR, gap, delay, clear | n circles at random spots around the origin, each telegraphed `delay` s; `clear` = metres round the beast's centre that no circle reaches |
| steps | n, gap, delay, radius, foot, numbered | n circles that follow the hero's path; `foot` real steps, `numbered` = decals light one after the other |
| beam | length, width, sweep, dur, tick | line from the head sweeping `sweep` rad across, strike every tick |
| spin | radius, dur, tick, speed, crash:'flip' | spins and drifts at the hero; meets a stone → `flags.flipped` + open for `crashDur` |
| cloud | n, radius, spread, dur, stamina, slow, toll | lingering patches: `hunt.field({kind:'cloud',…})` |
| pools | n, radius, spread, dur, tick, dmg | burning / wet patches: `hunt.field({kind:'pool',…})` |
| flash | range, arc, stun | if the hero faces the source (±1.0 rad), in range and in the cone: `hunt.stun(stun)`; answer is looking away or dodging |
| pull | radius, strength, dur, then | draws the hero in at up to `strength` m/s (`hunt.pull`), then a circle of radius `then` |

**Clips** (whole-body channel curves over wind/act/rec, authored in beasts.js): swipe slam charge body burrow shake rear kick roar leap snap tail spit cast beam stomp spin flap dive stab step. Overshoot into
the wind pose, hold it, snap to contact in ≤ 0.12 s, settle slowly. Contact frame = op time.

### 5.5 Brain
- **Unaware**: walk `areas` in order along `routeBetween(area, next)` (steer to polyline points, look-ahead 4 m, `heightAt`, never leave the route by > 6 m), staying
  90 to 150 s in each, playing `habits`; `feedAt` → feed. `noticing`: sight cone `senses.sight × (1 − hush)` × 0.25 in smoke, hearing `senses.hear` (sprinting / attacking × 2). `mood`: `defends` = warning roar when
  closer than 12 m for 2 s or struck; `hunts` = attacks on sight; `ignores` = until struck.
- **Fight**: pause `calmRest` / `anger.rest`, then chains (`p` per decision, not per second; `rage` only; a follow-up is dropped if the hero is out of its reach or its facing, so follow-ups should be frontal or `any`) or weighted choice among attacks that pass gate, cooldown, range, face; × 0.35 for the last one used. No candidate → reposition
  (walk / run to the best range, turn at `speed.turn`). It never attacks from outside the camera's reach without a sound cue.
- **Smoke**: hero in smoke, more than 3 m off and not having struck for 1.5 s → it goes for the last place it saw (`B.hid`); 6 s of that ends the chase. Sight in smoke = `HUNT_TOOLS.smokewick.use.sight`.
- **Anger**: `noteDamage` adds `frac`; it decays only after 12 s without damage or while unaware; at `anger.need × growth^n × angerMul` → rage `dur × rageDurMul` s, opens with roar. Rage ends → winded (`vigor.afterRage`). Attacks spend `tire`; vigor 0 → winded `windedDur`.
- **Moves on** at HP 0.72 and 0.45 (Hart: `phases` at 0.80, 0.58, 0.36, so it wears all four coats), after current recovery: disengage, travel to the next area, wait there. At `limpAt` → `limp` to `lair` at `limpSpeed`, then sleep
  (`b.healRate = sleepRegen` max HP/s, ≤ `sleepMax` s: about 10% if nobody comes; hunt.js applies `healRate`, for sleep and for feeding). `forget` s without contact beyond 45 m → back to roaming. Never enters water deeper than 0.8 m or crosses the village radius; fight leash = area r + 14 m.
- **Gauge**: `rise[atkId]` on act start, `onHitElement` per hit, `idle` per s, 0..max; `blocked` = flag that keeps it at 0. States: highest `at` reached or `below`. Hushwing `air`: `aloft` s up, `grounded` s down, `liftWind`; flinch on a wing or
  dazzle while aloft → fall, topple `wingCrashDur`. It never flies while limping.
- Flag effects: `deaf` hearing × 0.4; `halfBlind` sight × 0.6, aim error 0.15 rad; `breathless` vigor regen × 0.6; `leaky` heat idle × 0.5; `heavyStep` speed × 0.85; `maneless` rage × 0.8; `headOut` = Kilnback head not retracted (retracts while spinning, venting and 1.5 s after a head flinch).
  Others are visual.

### 5.6 Commands (hunt → beasts)
`flinch {partIndex,dur}` · `trip {dur, side}` · `topple {dur, why:'daze'|'crash'|'plunge'|'leg'|'fall'|'hazard'}` · `bound {dur, by:'snarevine'|'joltcoil'|'volt'|'vine'}` · `held {dur}` · `sleep {dur}` · `wake {}` ·
`alert {x,z}` · `enrage {}` · `dazzle {dur}` (falls if aloft) · `waterlog {dur}` · `lure {x,z,dur}` (refused in rage or fight) · `repel {}` · `travel {area}` · `lose {}` · `quell {}` · `leave {}` (stand, shake, look at hero 2 s, walk 30 m, fade → `gone`).
Flinch cancels the current attack only during wind or rec; trip and stronger always cancel. While `quelled`, nothing else is accepted but `leave`.

### 5.7 Sound
Own small synth on its own AudioContext, resumed on the first pointer/key event, volume `G.settings.master * G.settings.sfx`, distance falloff to 90 m: roar from `voice {base, formant, rough, len, shape}`, breath, footfalls
(shake via `fx.shake(HUNT_TUNE.shake.step × falloff)` within `stepShakeRange`), attack whoosh. No context → silent, no error.

**Done when**: all 7 beasts build and animate headlessly with the three stub (`node --import ./tools/stub/register.mjs`); every attack of every beast runs start to end with strikes at the right place; every part
breaks / severs; 20 minutes simulated for each beast without NaN, without leaving its routes, without allocation growth; feet do not slide; screenshots match `look`.

## 6. huntgear.js (builder C)

Pure rules over the save slice. Every action returns `{ ok: true, ... } | { ok: false, reason }` with a player-readable reason from `HUNT_TEXT.cannot`; success emits `'hunt:gear'` and `'save:request'`.
```js
init()                                      // listeners: 'game:start' → applyGearBuffs(); 'equip:changed'; 'party:switch'
slice() -> G.world.hunt                     // = G.sys.hunt.slice()
// weapons
forgeNodes(heroId) -> [{ node, state:'owned'|'ready'|'short'|'locked', from: uid|null, cost:{glint,items}, missing:[[id,n]] }]
forge(weaponId, fromUid = null) -> { ok, uid }   // fromUid must be an unequipped-or-own instance of a parent: change inst.id in place (uid + level kept). null = outright: glint and items × node.outright, ceil. 'locked' until the beast was quelled once
// harness
harnessNodes() -> [{ piece, state, level, cost, missing }]
craftPiece(pieceId), temperPiece(pieceId), wear(heroId, slot, pieceId|null)      // one forged piece may be worn by all heroes
gearOf(heroId, out) -> { def, res:{el}, stats, perks, sets:[{set,count}] }        // cached until 'hunt:gear'
resistOf(heroId, element) -> -0.5..0.6       // harness + resistAll
perk(heroId, key) -> number                  // harness + worn weapon + (run supper) + party-wide keys (wick, glean, sense, trap, tools: best of the party)
applyGearBuffs()                             // addBuff({ id:'hunt_armor_' + hero, name:'Harness', stats:{ def, ...set stats }, dur: 1e9, heroId }) for each hero; removes it when empty
trade(beastId) -> 1 gall for GALL_TRADE.chips chips (+ glint, + extra for tier 4); beast must have been quelled
// temper
temperOf(heroId) -> 0..100;  temperTier(heroId) -> HUNT_TUNE.temper.tiers entry
wearTemper(heroId, zoneMul) -> { tier, dropped:boolean };  hone(heroId, amount);  fullTemper()     // wearTemper: wearByZone × weapon class × hunt.wear × (1 + perk wear)
// suppers and belt
supperToday() -> supperId;  eatSupper(id) -> {ok};  clearSupper()     // stats via addBuff id 'hunt_supper' (dur 1e9), perks from slice.supper
beltList() -> [{ id, count, max }];  beltCount(id);  beltTake(id) -> bool;  beltCycle(dir) -> id;  restock();  craftTool(id) -> {ok}
// writs and lore
postedWrits(day) -> [writ, writ]             // deterministic from day and mark (makeRng); id 'p_<day>_<i>'; only beasts already quelled; writ shape of HUNTS plus { posted:true, mod: MODIFIERS id }
writOf(id) -> writ | null                    // HUNTS[id] or a posted one
writState(id) -> { state:'open'|'done'|'locked', reason, hardGoing:boolean }
rewardsOf(writ, first, breaks) -> { glint, starseeds, xp, items }     // repeats pay 60% glint; posted: POSTED × MODIFIERS.reward + chips
lore(beastId) -> { pts, rank, next }          // LORE.ranks
addLore(beastId, kind, key) -> { gained, rankUp }     // LORE.points; 'attackSeen' / 'partFirst' / 'tollFirst' count once per key
update(dt)                                    // cheap; re-applies missing buffs (newGame clears partyFx.buffs)
```
Weapon and harness costs spend through `core.spend / removeItem / grant` only. A weapon being reforged keeps its owner's equipment; afterwards emit `'equip:changed'` and `'inv:changed'`.

**Done when**: a node script crafts every weapon along both lines, every piece to level 5, wears and removes them, round-trips a save (`serialize` → `applySave` → `'game:start'`) with identical `heroStats`, and no action ever leaves a negative
count or half-spent cost.

## 7. hunt.js (builder B)

### 7.1 Exports
```js
export function initHunts(ctx)          // siblings' init, G.sys.*, listeners, wrappers. Must not touch the save slice (newGame runs after)
export function updateHunts(sdt)        // main phase
updateHunts.late = function (dt) {}     // late phase (assigned as a property)
```
### 7.2 `G.sys.hunt`
```js
{ slice(), get run(), get beast() /* b or null */, get core(),
  // for beasts.js
  target(out) -> { x, y, z, vx, vz, kind:'hero'|'decoy'|'chime' },
  strike(b, shape, { op, dmg, element, knock, heavy, grounded, atk }) -> 'hit'|'guarded'|'dodged'|'miss',
  cue(b, op, inSec, x, y, z) -> id, cancelCue(id), partAt(enemy, x, y, z) -> partIndex | -1,
  shot(b, spawnSpec) , field({ kind:'cloud'|'pool', x, z, radius, dur, tick, dmg, element, stamina, slow, toll }),
  stun(sec), pull(x, z, speed), stones() -> [{ x, z, r }] of the current area, crash(b, stone, x, z),
  hushOf() -> 0..1, smokeAt(x, z) -> boolean,
  // for huntui.js and the integrator
  canAccept(writId) -> {ok, reason}, accept(writId), setOut(), abandon(), canSetOut(),
  aim() -> partIndex | -1, cycleAim(dir), bracing() -> boolean, honing() -> 0..1, useSelected(), pulse(),
  timeLeft() -> s, wicksLeft(), trail() -> 0..1, revealed(), lampward(out) -> { x, z, known } | null, condition() -> CONDITION entry,
  signs() , gleans(), camps(), hazards(),    // live lists for map markers
  wound(amount, { partIndex, source, x, y, z })  // direct damage outside combat.js (hazards, bombs, Flashover)
  openPanel(tab), debug: { start(writId), reveal(), hurt(frac), breakPart(id), state(cmd, arg) } }
```
**strike**: resolves parry, brace, resistance and hit in one place. (0) Test the shape against the hero yourself first (same rules as enemyAttack: circle / arc / line / ring, hero radius, height difference < 3 unless ring, `grounded` misses at ≥ 0.5 m above ground). Outside → `'miss'`, nothing else happens.
(1) Bracing (Maren) and the blow comes from within `arc / 2` of facing: `dmg × chip`, `knock 0`, `heavy false`, stamina cost; the result is then `'guarded'`. (2) `dmg × (1 − gear.resistOf(active hero, element))`; if that resistance ≥ 0.4 pass element `'none'` so no elemental status lands.
(3) `combat.enemyAttack(core, shape, { dmg, element, knock, heavy, grounded, kind: ANSWER_KIND[op] })` while listening to the synchronous `'hit'` with `target === 'hero'`: event not blocked → `'hit'`; blocked → `'dodged'`; **no event although the hero was inside** → `'guarded'` (parried or covered). Never return `'miss'` there: a charge would hit again next frame. Without `G.sys.defence`: if the fallback window is open and the kind's answer is `'parry'`, skip (3) and return `'guarded'`.
`core.atk` carries the level; pass `y` in the shape when the origin is far above ground, because enemyAttack compares heights with `core.y`. Emit `'hunt:struck'` and `'beast:strike'`. A parried `charge`, `leap` or `arc` with `heavy` ends that op and adds 0.4 s to the recovery.

### 7.3 Wounds
- Part damage = dealt × (1 + partDmg perk) while `part.active`. `brk[stage]` × K reached (K = this fight's max HP / `BEASTS[id].hp`, used for every part threshold) → `applyBreak`, `'hunt:break'`, trip of `breakStuns` s, `onBreak.topple` → topple. `sever` counts Edge and Point only → `applySever`, tail becomes a glean point.
- `flinch` / `trip` thresholds × K × growth^times. Open beasts do not accumulate.
- **Tolls**: per finalised hit with an element: `toll.build[kind] × stars[beast.toll[el]] × (1 + perk toll)`, + `weapon.hunt.toll.add` on normal / charged / plunge hits (its own element, even on 'none' blows). `need × growth^n`, decays. Effects: burst = `wound(frac × maxHp)` + partDmg on the focus part; hold → `held`; bind → `bound`; sleep → `sleep`;
  slow → `waterlog`; dazzle → `dazzle`. **Daze** from heavy blows and any Haft blow on the head part.
- **Vault and cling**: player.js starts a plunge only from `C.PLUNGE_MIN_HEIGHT` (3 m) up and a jump peaks at 1.84 m, so hunt.js adds the **vault**: attack pressed in the air within `cling.reach` of a `back: true` part and no more than `cling.up` below or above it → `combat.tryAction('plunge')` on that part, then the hero hops off (`cling.hop`); once per `cling.gap` s.
  Plunges and vaults on a back add `cling.plunge × (1 + perk cling)`, decaying `cling.decay`/s; at `cling.need × toppleGrowth^times` → topple. No hanging on. Nothing in player.js changes.
- **Quell** at HP ≤ 0: hit-stop 0.45 s, `command('quell')`, music `victory`, `'hunt:quelled'`.

### 7.4 Hero side
- **Commitment**: on `'action:start'` with `commit[kind] === 1` while a beast fight is on: `G.player.dashCdT = max(dashCdT, t + margin)`, t = the largest `hits[].t` of `HEROES[hero].normal[index]` / `.charged` (the event carries no hit times). Recovery stays cancellable by dodge.
- **Dodge** (parry may interrupt a swing, a dodge may not: that is the choice): on `'player:dash'` (emitted after player.js set its own i-frames): `G.player.iframeT += iframeBonus + perk iframe`. Dodged within `perfect` s of the dash start → `perfectStamina` back, `'hunt:perfect'`.
- **Parry rewards** (`HUNT_TUNE.guard`), on `'defence:parry' {enemy, perfect}` with `enemy === core`: the poise it deals arrives through `capturePoise` and becomes Daze (`× parryDaze × (1 + perk guard)`); a perfect parry of a `heavy` attack also flinches the part that struck. Then the active hero's habit: Sorrel `riposte` (damage × `mul` for `dur`), Niv `spring`
  (stamina back, part damage up), Tock `static` (toll), Maren `brace`: while the parry key (`HUNT_KEYS.brace`, or RMB with pointer lock) is still **held** `after` seconds after the press, she stands braced: walk × `move`, see strike step 1, ends on release, on any action, or with empty stamina (then full damage and 0.5 s hitstun). Read that key passively: never preventDefault it, never act on the press.
  `'defence:clean'` costs the beast `cleanVigor`. **Only if `G.sys.defence` is missing**: the press opens hunt.js's own window (`guard.fallback`) with the same rewards.
- **Recoil**: normal / charged Edge blow with Q < 0.4, or on a tier with `recoil` and Q < 0.8 → `combat.cancelAction()`, `hitstunT = recoilStun`, spark, sound `hit:blocked`. Never on Haft or Point.
- **Hone** (6, or Temperstone on the belt): `strokes × stroke` s, each stroke `gain`; walking 35%; any action or hit cancels.
- **Tools** (Tab uses `beltSel`, 5 / Shift+5 cycles; ignored while a systems tool is out: `G.world.systems?.tool` not `'hands'`): `cast` s with effect at `use.at`, `use.move` walk factor, interrupted by hits before `at` (item kept). `use.kind`: hone heal stamina trap flash lure repel smoke bomb mark home. Traps: ≤ 2 placed, `arm` s, beast body over it → `bound {hold × worn^n × (1 + perk trap)}`.
- **Roar**: hero within `roarR` and not dodging / guarding / perk roar → cower: `hitstunT = cower`.
- **Aim** (Y): cycles active parts on screen plus "nearest" (−1).
- **Camera**: `G.cam.dist` is the player's zoom (player.js clamps it to `C.CAM_DIST_MIN..C.CAM_DIST_MAX`). On `'hunt:engage'` store it and ease it once, over 1 s in late(), to `min(C.CAM_DIST_MAX, max(current, C.CAM_DIST + min(camera.max, camera.base + camera.pull × beast.height)))`; after that leave it alone (the wheel still works); ease back to the stored value when the fight ends, unless the player zoomed meanwhile.

### 7.5 Tracking
On arrival at the writ's grounds place `trail.signs[0..1]` signs from a seeded RNG (`run.seed`): along the beast's routes between camp, `start` and its current area, ground slope < 0.5, dry. Kinds: `print` (+8, read by walking within `readR`), `mark` (+15, F), `shed` (+15, F, gives `dropTable(beast,'shed')`), `feed` (+25, F).
Text from `beast.signs`. × (1 + perk sense). Field Book rank 3 starts at `trailStart` 45, rank 4 at 100. The beast also leaves live prints (one InstancedMesh, 64). Watching it within `watchR` on screen gives +2/s. Trail ≥ `lampwardMin`: Lampward points at the nearest unread sign; at 100: `'hunt:revealed'`, Lampward and map show the beast. N = pulse: signs within `senseR` glow 3 s. Signs glow softly by themselves within 14 m.

### 7.6 Writ flow
`run.phase`: `'taken'` → `'track'` → `'fight'` (first aware) → `'quelled'` → `'done'`; or `'failed'`.
- **accept**: refuse without `HUNT_SLATE.unlock` (use `core.checkCond`), in combat, during a story boss, if a run exists. Builds the run, spends nothing.
- **setOut**: `slice.camps[camp]` lit → `player.teleport` beside the fire. Else `quests.teleport(camp.waypoint)` if that Waydwamp is lit, and the Lampward leads to the Wayfire. `writ.hours` → `world.setTime(hours[0] + 0.3)`. Modifier weather → set `G.env.weather`, emit `'env:weather' {weather, prev}`, keep `G.env.weatherT ≥ 30` while the writ runs, cut it to ≤ 20 s when it ends. Never in a shared room.
- The clock starts (`phase = 'track'`) on setOut or within 90 m of the camp or an area of the beast; a writ with `hours` starts by walking only inside them (one toast otherwise). Runs only in mode play.
- **Wayfire** (interactable): light (once, stored), rest = all heroes full, `gear.restock()`, `fullTemper()`, one supper per writ. Refuse while the beast is `aware` within 40 m.
- **Wicks**: `wicksLeft = writ.wicks (or modifier) + perk wick − downs`. Each `'hero:down'` costs one. In that listener, if every hero is down and Wicks are left: `combat.reviveHero(id, 1)` synchronously (the wipe is decided right after), then next main teleport to the Wayfire, everyone ≥ 50%. Wicks 0 or time 0 → `failed`: message, beast `leave`, normal game goes on (a real wipe then uses the base respawn).
- **Quelled**: `quellTime` s to glean (`gleanBody` + perk glean pieces at the body, 1 per broken part added at the break as `reward` rolls, tail separately), then `result` panel, then `leave`. Pay `gear.rewardsOf`, `core.grantPartyXp(xp)`, `core.grant(...)`, tally, marks (`MARKS`), size stamp.
- Losing or giving up keeps everything already gathered.
- `'game:start'`: ensure slice; if `run` exists rebuild signs from the seed and spawn the beast from `run.beast` at rest. Register the `'ui:respawn'` listener lazily on the **first** `'game:start'` (main.js registers its own after `initHunts`; ours must run after it).

### 7.7 World dressing
Slate, bench, 6 Wayfires, hazards (`HAZARD_KINDS`: `hits`, `needs`, `warn`, `dmgFrac` of max HP, `toll`, `heroDmg` × core.atk) as toon props; area `stones` as one InstancedMesh + `world.addObstacle({x,z,r:1.7})`; light grass tufts. Interactables: push
`{ id, kind:'hunt', x, y, z, radius, prompt, label, enabled:true, auto:false, obj:null, ref }` into `G.interactables` **after** `'game:start'` was handled by quests.js (it empties the list; our listener registers later, so pushing inside it is right). On `G.intent.interact && G.focus && G.focus.kind === 'hunt'` handle it (quests.js ignores the kind).
Hazards that react to heroes: `G.strikeTargets.push({ id, x, y, z, r, onStrike({ element, heroId, kind }) })`. Body collision for the hero: wrap `G.sys.world` with an object whose `resolveCircle(x, z, r, out)` adds beast capsules **only when `r === C.HERO_RADIUS`** (the camera uses the same function).

### 7.8 Save slice (JSON only; ids, never object references)
```js
G.world.hunt = { v: 1, mark: 1, seen: false,
  tally: { [beastId]: { quelled, failed, best /* s */, min, max /* scale */ } }, done: { [writId]: { n, best } }, posted: { day, done: { [id]: true } },
  camps: { [campId]: true }, lore: { [beastId]: { pts, seen: { [key]: true } } },
  armor: { owned: { [pieceId]: level }, worn: { [heroId]: { crest, mantle, treads } } },
  belt: { [toolId]: count }, beltSel: 'suntonic', temper: { [heroId]: 0..100 }, supper: null,
  run: null | { writId, beastId, mod, hard, seed, phase, t, limit, wicks, downs, campId, trail, signs: [bool], supperEaten, breaks, gleans: [...],
    beast: { hp, maxHp, x, z, area, scale, anger, vigor, gauge, stages: {}, severed: {}, tolls: {}, counts: {} } } }
```
`slice()` re-reads `G.world.hunt` every call, creates missing fields, repairs wrong types and unknown ids. Never cache it: `newGame` and `applySave` replace `G.world`.

**Done when**: with stub siblings, a node script (`tools/stub`) takes a writ, sets out, reads signs to 100, fights through scripted hits (every kind, every hero), breaks and severs, quells, gleans and gets paid; fails by Wicks and by time; survives save → load in every phase; `G.settings.dmgNumbers` is never changed after any of it; with no run active, `updateHunts` costs < 0.05 ms and base-game combat is untouched.

## 8. huntui.js + huntui.css (builder D)

```js
init(ctx)            // link huntui.css if no such <link> exists; build DOM under ctx.uiRoot in '.L-hunt' (own layer, z-index 3; under .L-menu)
update(dt)           // called by hunt late(), real dt, every mode
open(tab, arg)       // 'writs' | 'kettle' | 'belt' | 'gallwork' | 'harness' | 'book'
close()
result(payload)      // end-of-writ page from 'hunt:complete' / 'hunt:failed'
isOpen() -> bool
```
- **Menu mode**: open = `G.menu = 'hunt'; core.setMode('menu')` + `G.sys.input.exitPointerLock()`; close = `core.setMode('play')` + re-lock if it was locked. ui.js ignores menu input while its own menu is closed. Close on `G.intent.cancel` (Esc). Never open unless mode is `'play'`.
- **HUD** (mode play, run active): right side under the minimap: writ card (name, beast or "?", Wicks as little dwamps, clock that turns `--danger` under 2 min, Trailsense as a chain of footprints that ink in); right: condition word (`CONDITION`) next to a small body plan, no numeric beast HP ever; Lampward = a small flame on a ring round the hero-side minimap edge or world marker; belt slot (icon, count, neighbours), Temper gauge
  by the skill cluster; aim label on the reticle; gauge name + state text; toll icons filling.
- **Numbers**: pool of `floatMax` spans from `'hunt:hit'`, colour / scale from `HUNT_TUNE.quality[qualityIndex(q)]`, crit gets a star tick, only if `G.settings.dmgNumbers`. Project with `ctx.camera` (matrix cached per frame).
- **Panel**: the slate for Writs (chalk, dark `--night` board, paper notes pinned with wax; hand-tilted ≤ 1.5°), other tabs on cream paper with ui.css variables (`--ink --paper --gold …`, `--f-display`, `--r-panel`, `--line`, `--shadow`). Beast portraits: draw a silhouette on canvas from `rig` + `features` (spine ellipses, legs, tail, wings); unknown = blurred ink blot.
  Forge = two rivers of nodes (earth, sky) meeting at the Hart; show missing materials with `sourcesOf` hints only for sources the Field Book has revealed (`LORE.ranks[].shows`). Book pages reveal by rank; hidden lines are inked over, not absent.
- Keyboard and mouse everywhere, arrows + Enter, visible focus, 44 px targets, ≥ 4.5:1 text contrast, works 900 × 600 to 4K (`em` sizes like ui.css), `prefers-reduced-motion` respected. All strings escaped.
- Icons: glyph names in the data exist in ui.js but are not exported. Draw own small SVGs for the hunt set; fall back to first letter in a disc.

**Done when**: every tab renders for a fresh save and for a full save without errors, crafting from the panel works through `G.sys.huntgear` only, HUD DOM writes happen only when a value changes.

## 9. Keys
`HUNT_KEYS` codes, own `keydown`/`keyup` listeners in hunt.js (ignore repeats, ctrl/alt/meta, and any mode but play): **Tab** use tool (preventDefault while a run is active), **5** next tool (Shift: previous), **6** hone, **Y** aim, **N** pulse, parry held = brace. None is used by `src/mechanics/controls/input.js` or `src/systems/input.js`.
F stays shared through `G.focus`. Touch: huntui shows buttons for tool, next and hone when `ui-root` has `touch-on`.

## 10. Events (all through core `emit`; payload objects may be reused: copy what you keep)
| Event | Payload | From |
| --- | --- | --- |
| `hunt:accepted` / `hunt:setout` | `{writId, beastId}` | hunt |
| `hunt:sign` | `{kind, x, z, text, gain, trail}` | hunt |
| `hunt:revealed` / `hunt:engage` | `{beastId}` | hunt |
| `hunt:state` | `{state, prev}` | beasts |
| `hunt:roar` | `{x, y, z, r, why:'warn'\|'rage'\|'phase'}` | beasts |
| `hunt:attack` | `{atkId, phase:'wind'\|'act'\|'end', serial}` | beasts |
| `hunt:enrage` | `{beastId, on}` (also with `on:false` when rage ends) | beasts |
| `hunt:winded` / `hunt:limp` / `hunt:move` | `{beastId, area}` | beasts |
| `hunt:weather` | `{element, name, line}` | beasts (Hart) |
| `hunt:crash` | `{x, z, kind}` | beasts |
| `hunt:hit` | `{partIndex, partId, amount, q, zone, blow, kind, element, crit, heroId, x, y, z, open}` (q = multiplier for colour, x y z = world) | hunt |
| `hunt:struck` | `{result, atkId, dmg, element}` | hunt |
| `hunt:flinch` / `hunt:trip` / `hunt:topple` | `{partId, dur, why}` | hunt |
| `hunt:break` / `hunt:sever` | `{partId, part /* = partId */, stage, name, say}` | hunt |
| `hunt:start` `hunt:end` `hunt:stagger` `beast:strike` | aliases for `src/systems`, see 3.7 | hunt |
| `hunt:toll` | `{id, dur}` | hunt |
| `hunt:guard` | `{result:'parry'\|'perfect'\|'brace'\|'break', heroId}` · `hunt:perfect {}` (perfect dodge) | hunt |
| `hunt:temper` | `{heroId, tier, value}` | huntgear |
| `hunt:tool` | `{id, phase:'start'\|'use'\|'cancel', count}` | hunt |
| `hunt:wick` | `{left, heroId}` | hunt |
| `hunt:quelled` | `{beastId, time}` | hunt |
| `hunt:glean` | `{itemId, n, source}` | hunt |
| `hunt:complete` | `{writId, beastId, time, best, newBest, first, items:[[id,n]] /* what the writ paid */, gleaned:[[id,n]] /* picked up on the way */, glint, xp, starseeds, mark, size, breaks, extraPaid}` | hunt |
| `hunt:failed` | `{writId, beastId, reason:'wicks'\|'time'\|'gone', time, items:[[id,n]] /* kept */, breaks, out /* false: handed back before setting out, no result page */}` | hunt |
| `hunt:gear` | `{what, id}` · `hunt:lore {beastId, gained, rank, rankUp}` | huntgear |

Banners use the existing `'toast' {text, kind:'info'|'reward'|'quest'|'warn', icon}`. Sounds use existing `audio.play(name, {x,z,vol,pitch})` names (`ui:open`, `ui:error`, `sparkle`, `chime`, `upgrade`, `hit:blocked`, `shield:break`, `ward:gain`, `quest:step`, `camp:cleared`…); unknown names are silent.
Music: `audio.setMusic('hunt_trail')` when revealed or within 80 m, `beast.music` while aware, `null` afterwards, `'victory'` on quell.

## 11. Perks: who applies them
hunt.js: glean, sense, partDmg, toll, tender, open, roar, guard, iframe, heal, trap, hush, lowDmg, cling, wick, gall (extra chance on a glean to become `g`). huntgear.js: wear, tools (restock), resistAll.

## 12. Balance (computed by the validator)
At fitting level and gear with about 40% uptime: tier I 3 to 5 min, II 5 to 7, III 7 to 9, Lodestar 9 to 14. A standard hit takes 15 to 21% HP (26% in the optional last writ, whose worst single hit is 54%; elsewhere ≤ 39%). One weapon plus a full harness of a beast takes about 5 quellings. Tune only in huntdata.js and re-run `node tools/validate-hunt.mjs -v`.

Missing from the validator (its owner may add it): rages per fight. With damage arriving steadily there should be 2 to 4: count n while `sum(anger.need × growth^i) + n × (share dealt during anger.dur) < 1 − limpAt`; 0 is an error.

## 13. Integration (one person, after all four are done)

Match the quoted lines, not line numbers: other people edit these files. Each quoted line occurs exactly once (checked against the files on 2026-12-22).

**A. `src/main.js`, four insertions (required)**

1. After `import * as ui from './ui.js';` add
   ```js
   import { initHunts, updateHunts } from './hunt.js';
   ```
   It must be a static import: hunt weapons have to be registered before a save is applied.
2. In `boot()`, directly after `guard('ui init', ui.init, ctx);` (so before `guard('try box', …)` and `core.newGame()`) add
   ```js
   guard('hunts init', initHunts, ctx);
   ```
3. In `frame()`, directly before `if (G.mode === 'play' || live) guard('combat', combat.update, sdt);` (after the slimes line) add, with **no** mode condition,
   ```js
   guard('hunts', updateHunts, sdt);
   ```
4. In `frame()`, after the closing brace of `if (G.mode !== 'menu' || live) { fx, camera, title cast }` and directly before `guard('audio', audio.update, dt);` add, also without a condition,
   ```js
   guard('hunts late', updateHunts.late, dt);
   ```

**B. `src/ui.js`, two one-line changes**

5. Required, or the minimap gives away a beast nobody has tracked yet. In the minimap loop over `G.enemies` replace
   `if (!e.alive || e.hidden || !(e.aggro || e.boss)) continue;` with
   ```js
   if (!e.alive || e.hidden || e.unseen || !(e.aggro || e.boss)) continue;
   ```
6. Cosmetic: harness and supper are buffs of 1e9 s, and `refreshBuffs` would print "16666666:40" under them. Replace `setTxt(tm[i], fmtTime(t));` with
   ```js
   setTxt(tm[i], t > 1e6 ? '' : fmtTime(t));
   ```

**C. `index.html` (optional)**

7. After `<link rel="stylesheet" href="src/ui.css">` add `<link rel="stylesheet" href="src/huntui.css">`. Without it huntui.js links the sheet itself, a moment later.

**D. Nothing else.** No change to `player.js`, `combat.js`, `enemies.js`, `quests.js`, `world.js`, `fx.js`, `audio.js`, `input.js`, `core.js` or `data.js`. New files that must ship: `src/worlds/dwamptopia/creatures/huntdata.js`, `src/worlds/dwamptopia/creatures/beasts.js`, `src/worlds/dwamptopia/creatures/hunt.js`, `src/worlds/dwamptopia/equipment/huntgear.js`, `src/worlds/dwamptopia/creatures/huntui.js`, `src/huntui.css`.

**E. Check, in this order**

8. `node --check` on the edited files, then `node tools/validate.mjs`, `node tools/validate-systems.mjs`, `node tools/validate-hunt.mjs` (`--plain` tests without the quarries).
9. In the browser, console open: `__dbg.unlockAll()`, `__game.quests.done.mq1 = true`, then `__game.sys.hunt.debug.start('w_furrow')`. No `[main] hunts … failed` and no `[hunt] …` line may appear.
10. Before the beast is found there is no red dot on the minimap; after `__game.sys.hunt.debug.reveal()` there is one.
11. Swing at the air 5 m from the beast: no number, no damage. Jump beside its back and attack: a hit, and after three in a row it goes down.
12. `__game.sys.hunt.debug.hurt(1)` quells it; glean; the result page lists "gleaned" and "rewards" separately. Save, reload, continue.

**Shared rooms (`src/worlds/dwamptopia/creatures/hunts/`, `server/hunts.mjs`)**: the taker of a writ hunts, and friends help. Whoever comes within 90 m sees the beast; their first blow, trap, bomb or spear makes them a hunter (four at most), without a button. One page leads the beast's brain, the others follow its place, state, attacks and aim (`follow.js`) and judge only their own hero. When the leading page goes quiet for 2.5 s (gone, line lost, menu open) the server names another hunter's page, so a hunt goes on without its taker. The server keeps the health (half as much again for every further hunter, never less again), the 5 % of the last stand, the wear behind broken parts, the length of a trap, and who is paid (`hreward`). A friend gleans the body, gets a roll for the beast and for each part, and half the writ's glint; the stamp is the taker's. If a friend was away when it fell, their share goes straight into the bag. Boulders and other scenery are each page's own. The room's clock and weather win over the writ's.

**Debug keys**: `__dbg.killAll()` also quells a running beast.

**Existing things relied on** (verified in source):

| Module | Used |
| --- | --- |
| core | `G on emit C clamp lerp damp inArc inLine makeRng makePool heightAt slopeAt biomeAt waterDepthAt gatherNodes reservedZones heroStats addBuff grant(ref,n,source) removeItem hasItems([[id,n]]) itemCount spend('glint',n) refInfo weaponByUid equippedBy grantPartyXp(n) checkCond(cond) defFactor setMode serialize applySave` |
| combat | `damageEnemy(enemy, spec)`, `enemyAttack(enemy, shape, {dmg,element,knock,heavy,grounded}) → bool`, `hurtHero({frac\|amount,kind,element})`, `heal(target,{frac,flat,source})`, `reviveHero(id, frac)`, `reviveAll(frac)`, `spawnProjectile({owner:'enemy',src,x,y,z,dx,dy,dz\|lob:{tx,tz,flight},speed,radius,life,aoe,homing,element,visual,dmg,knock,heavy})`, `cancelAction()`, `addEnergy(id,n)` |
| player | `teleport(x,z,yaw)`, `knockback(dirX,dirZ,speed)`, fields `G.player.{pos,yaw,stamina,iframeT,hitstunT,dashCdT,targetId}` |
| world | `resolveCircle(x,z,r,out)`, `addObstacle({x,z,r}) → handle`, `removeObstacle(h)`, `setTime(hours)`, `makeProp(kind,opts)` |
| fx | `spawn(type,o) → handle`, `kill(handle)`, `shake(amp,dur)`; types telegraph ring dust splash landing elemBurst hitSpark beam zone lightning darkDome heal |
| audio | `play(name,opts)`, `setMusic(cue\|null)` |
| quests | `teleport(waypointId)`, `useItem` |
| input | `requestPointerLock()`, `exitPointerLock()` |
| systems (all optional) | `defence.cue/cancelCue`, events `defence:parry {enemy, perfect, cadence, x, y, z}`, `defence:clean {enemy}`, `systems.foePush(e, p)`, `systems.musicOn()`, `sfx.play(name, {x,y,z,vol,pitch})` |
| events | `boot:progress game:start action:start action:swing hit hero:down party:switch party:wiped equip:changed mode:changed save:request ui:respawn env:weather player:teleport` |

**If something is missing**: feature-detect at init and degrade, never throw. No `'action:swing'` → keep the idle focus. No `resolveCircle` wrapper possible → no body collision. `boot:progress` renamed → call `reserveHuntGrounds()` before `world.init`. No `G.projectiles` → projectiles use idle focus. `G.settings.dmgNumbers` gone → huntui draws none.
`G.sys.enemies` cannot be replaced → lock-on loses the beast, the rest works.

**Frame order with both layers**: input → systems.pre → world → player → enemies → veyrhowl → slimes → **hunts** → combat → systems.update → quests → fx → camera → **hunts late** → systems.late → audio → ui → render. `systems.init` and `initHunts` may run in either order.

**While building**: port 8770 is the user's running game and reloads whenever a `.js` changes. Write each module completely, `node --check` a copy, then put it in place once. Never open 8770; use your own server and tab. Several agents share the existing files: touch none of them.

**Rendering** goes through `src/rendering/environment/stage.js` (light, post). Use toon.js materials only and do not add lights or passes.

**Warning**: once a save contains a hunt weapon or material, the hunt files cannot simply be removed (heroStats looks the weapon up). To retire the layer, keep importing huntdata.js.
