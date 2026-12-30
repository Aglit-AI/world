# HOME.md: the homestead (terrain shaping, water, houses, furnishing)

Status: design. Nothing here is built yet. Two builders work from it: **LAND** (sections 4, 5, 9 to 11) and **HOMES** (sections 6 to 8).
Numbers marked *measured* come from `core.js` run in Node. Items marked **CHECK** were not verified and must be tested first.
Units are metres. North is -z.

## 1. Fiction and terms

Wardens once kept a meadow beside every great dwamp. Lamplight soaks into such ground for years and leaves it *lampsoft*: it moves under a
patient hand and stays where it is put. Dwampville's meadow, on the bluff south of the village, has had no keeper since the dwamps failed.
The pink slimes moved in. Now it is yours to look after.

| Term | Meaning |
|---|---|
| **Lamplea** | the homestead: one 60 x 72 m lot |
| **Tending Post** | the dwamp post at the gate; interact to start tending |
| **Tending** | the shaping and building view (raised camera, pointer) |
| **Lift, Sink, Shelf, Ease, Slope** | raise, lower, terrace, smooth, ramp |
| **Trail, Pool, Brook** | path paint, pond, river |
| **Let Be** | puts ground back to its natural shape |
| **Pattern** | a design you know; once known, place it as often as you like |
| **Wild growth** | trees, bushes and rocks already on the lot |

Do not use names, item sets, icons, sounds, phrases, currencies or progression from any other game. No residents to collect, no debt, no
daily chores, no ratings, no crafting bench.

## 2. Place

* Lot: `x -48..12, z 381..453`. It lies on the terrain grid (multiples of 3). One biome (meadow).
* *Measured*: height 5.7 to 13.6, steepest natural slope 0.43 rad. North edge about 11.5 to 12.2, plateau about 13 to z = 430, then falling to
  about 6 at the south edge. Brooks therefore naturally run south.
* *Measured*: no reserved circle touches it. Nearest camp `c_meadow_5` centre is 28 m east; shard `hs_24` 25.7 m west; nearest gather node 5.5 m
  outside, so excluding the lot with pad 3 leaves all 281 gather nodes and their ids unchanged.
* Gate and Tending Post at `(-6, 381)`, on the north edge, about 70 m from spawn. Available from the first minute; no quest required.
* Trail from the village: add one `ROADS` entry `[[8,306],[3,330],[2,346],[-2,362],[-6,381]]`. It passes east of `house_c` (-8,346) and west of
  the Starwell (14,328). *Measured*: slope at most 0.08, no building or villager on it. **CHECK** with `resolveCircle` that no
  fence or prop blocks it.
* The title cast stands at (-28,372) and its camera looks north from z 376 to 387. Keep the trail and gate at x >= -8 and hide the homestead's
  objects and custom land while `G.mode === 'title'`.
* The five herd slimes already live inside the lot. They stay.
* Outside the lot nothing can be shaped. The outermost vertex ring is locked to natural height, so seams always match.

## 3. Player flow

1. A marker on the map and a one-time toast when the hero first enters the village: "The old dwamp meadow south of the village has no keeper."
2. At the Tending Post: prompt **Tend**. The camera rises, the pointer appears, three short hints are shown once.
3. First visit offers *Start with a cottage* (small preset house, trail and pool in one undoable step) or *Start empty*.
4. Shape land, draw water, place a house, change its bays and colours, furnish it.
5. Leave with Esc / B / the Done button. The hero stands where they were, or at the gate if that spot is no longer free. Walk in, sit, watch slimes.
6. Patterns arrive through ordinary play (section 7). Tending works from anywhere on the lot (key **I**), otherwise at the Post.

"Finished" is the player's own judgement. There is no score.

## 4. Terrain tools

Fine grid: 1 m cells, 60 x 72 cells, 61 x 73 vertices (4453), same triangle split as the main terrain (diagonal b-c). *Measured*: resampling the
natural ground on this grid reproduces it to 1e-13 m, so untouched land is identical.

Heights are stored in 0.25 m steps. Shaping is free and unlimited.

| Tool | Rule |
|---|---|
| Lift / Sink | brush radius 1, 2, 3, 5; +-0.25 per tick at the centre, linear falloff; 8 ticks/s while held |
| Shelf | takes the height under the first press, rounded to 0.5, and sets the brush area to it: terraces with crisp banks |
| Ease | moves each vertex half way to its 3 x 3 mean, then rounds |
| Slope | drag from A to B, width 2 to 4: linear grade. Refuses above 0.7 rise per metre with "Too steep. Start further back." |
| Trail | paint only: earth, pebbles, flagstone, planks, tilled soil, clear; brush 1 to 3 cells |
| Pool | brush 2 to 5 cells: first levels the touched vertices to the lowest one's 0.5 step, then marks water |
| Brook | drag a line, width 2, 3 or 4 (below) |
| Let Be | brush: vertices back to untouched, water and paint removed |

Limits, enforced by `plot.js` for every tool:
* effective height between natural - 3.5 and natural + 12. The lower limit matters: the co-op server rejects a hero more than 4 m under its ground.
* vertices under a house and 1 m around it are locked ("The house stands here."). Water and paint cannot enter that area.
* the border ring is locked; water stays at least one cell inside it.
* placed objects ride with the ground. An object left in water that is not marked `wet` is put in the undo step and removed with a toast.

**Brook.** Resample the drag at 0.5 m. If the end is higher than the start, reverse it. Level at each point = the lowest natural or shaped height so
far along the line, rounded down to 0.5, never rising. Set all vertices within width/2 + 1 of the line to that level, then mark the cells within
width/2. If a point would break the lower limit, stop there and say so. A brook ending in a pool joins it. A line across a shelf edge makes a
waterfall without any extra tool.

**Walking on shaped land.** The hero walks 1.0 rise per cell, jumps about 1.8. `slopeAt` samples +-1.2 m, which blurs a 1 m bank, and slopes between
0.84 and 0.96 rad can be neither walked nor climbed. Inside the lot `slopeAt` therefore samples +-0.5 m and returns 0.97 for anything between
0.84 and 0.97. Every bank is then walkable or climbable and no pit can hold the hero. **CHECK this first**, with pits of 1, 1.25, 2, 3 and 6 m,
straight and diagonal, before building anything on top.

Ground under walls, floors and ramps the player raised at home (`src/worlds/dwamptopia/housing/raise/`) stays as it is: `plot.setGuard` refuses the change and the
preview says why. Undo and redo are not asked.

## 5. Water

The player marks water cells and shapes land; levels are always derived, never stored. `H` is the stored dry height, `E` the height everyone
else sees.

1. Drop water cells that are not part of any 2 x 2 block of water cells.
2. `q(cell)` = lowest `H` of its four corners, rounded down to 0.5.
3. Group 4-connected cells with equal `q`. A group under 4 cells takes the lowest neighbouring group's `q`. Repeat until stable (at most 8 passes).
4. Surface of a cell = `q - 0.10`. All corners of a cell are at or above `q`, so water can never stand above its bank.
5. `E = H`, except: a vertex whose four cells are all water with one level is carved to `q - 0.6`, or `q - 1.0` when all its neighbours are carved
   too; a vertex between water cells of different level is carved to `highest q - 0.25` (the lip). Never below natural - 3.5.
6. Where two water cells of different level share an edge: drop 0.5 = riffle (foam strip); drop 1.0 or more = waterfall.

Water is at most 0.9 deep, under `SWIM_DEPTH` (1.15): the hero wades. Swimming stays tied to sea level and `player.js` needs no change. Removing water gives
the dry land back because `H` was never touched.

Limits: 1200 water cells, 12 different levels, 24 fall runs. Beyond that the tool refuses with a reason.

**Waterfall look.** Join shared edges into runs. One sheet per run: top row at the lip, moved outward by the averaged edge normal, 6 rows down, profile
`y = -drop * (d / 1.05)^2` so it stays in front of the bank. Small toon shader using the `LOOK` uniforms: two scrolling bands of the region's water colours,
hard-edged foam at top and foot. A foam ring, up to 12 mist sprites per run and one shared looping sound at the nearest run.

**Water surface.** `waterMat({ ground: homeGround, level })`, one merged mesh per level. **CHECK** that a second ground and a non-zero level work.

## 6. Houses

Up to 4. Built from the packed kit the way `src/anime/env/village.js` `house()` does it: 2 m bays, walls 3.1 high.

| Choice | Options |
|---|---|
| Footprint | 2 to 5 bays wide, 2 to 4 deep; quarter turns; whole-metre position |
| Storeys | 1 or 2. The upper storey is outside only: the ground is a heightfield, so nobody can stand upstairs. Say so in the UI |
| Walls | plaster, plaster on stone base, timber grid, stone |
| Each bay | wall, door, wide window, narrow window, open arch; windows may have shutters and a flower box |
| Roof | ridge along either axis; 4 colours (`roof`, `roof2`, `roof3`, `roof4`) |
| Extras | porch, chimney, dormer, lean-to, balcony, eave vines, lantern by the door |
| Inside | 4 floors, 5 wall colours, from palette slots |

* Placing shows a ghost with the door side marked. It levels the footprint plus 1 m to one height, 0.25 above the median ground. Refused if a corner would move
  more than 1.5 m, on water, over another house, within 2 m of the lot edge or within 5 m of the gate.
* At least one door or arch at ground level, with free ground in front of it, is required. The editor will not remove the last one; `validate` repairs a loaded house
  by turning the middle front bay into an arch.
* Doorways are always open to walk through; a door leaf is only drawn, swung open when the hero is within 3 m.
* Moving, turning, restyling and removing are one undo step each. Furniture inside moves with the house. Removing the house leaves its furniture on the ground.
* If the hero stands where a house is placed, move them to 1.5 m in front of the door.

**Inside with this camera: the cutaway.** While the hero is inside (footprint test with 0.3 m hysteresis), the roof and upper storey hide and every ground wall
between camera and hero becomes a 0.5 m stub. Which walls face the camera is re-checked four times a second with 10 degrees of hysteresis. Wall colliders are 0.3 m boxes; thin
boxes do not pull the camera in. Outside, the house is one merged closed version; the open version is built only for the house being entered or furnished and
freed on leaving. In tending view the selected house is shown open. `G.env.indoors` softens weather sound (audio already reads it); `world.js` clears
it every frame, so set it in `home.update`, after world.
**CHECK** what the wall pieces look like from inside. If the back is missing, add a flat inner panel per bay.

## 7. Patterns and catalogue

All shaping, all house options except those marked below, and every *Known* entry are free from the start. A pattern is learned **once** with Glint and ordinary
materials, or by reaching something in the world; placing it is then unlimited. No stock, no refunds, no timers.

**Try everything** (switch in the tending panel, saved): every pattern can be placed at once. Turning it off keeps what stands; unknown patterns simply cannot be
placed again.

| Group | Entries | Learned by |
|---|---|---|
| Rest | Wickwork Bed, Jelly Stool, Slime Cushion, Long Bench | Known |
| | Warden's Cot, Star-chart Rug, Loom-thread Rug | materials |
| Table | Round Table, Work Table, Kettle Hearth, Crockery Shelf | Known |
| | Honeycomb Larder, Tea Tray (stands on tables) | materials |
| Store | Crate, Barrel, Sack, Boot Rack | Known |
| | Shard Case, Coffer Shelf | first Hollow Shards, first coffer |
| Light | Lantern, Post Dwamp, Dwamp Moth Jar | Known |
| | Skyglass Window Dwamp, Puff-spore Lantern | materials |
| | Little Waydwamp | light three Waydwamps |
| Garden | round tree, pine, bush, flowering bush, two flower beds, fern, grass tuft, mushrooms, stones, stepping stones | Known |
| | Shellback Planter, Mothlight Trellis, twisted tree | materials |
| Edges | Wood Fence, Gate, Hedge, Low Stone Wall | Known |
| | Bunting, Banner, Snail Post | materials |
| Water | Plank Crossing (sits level with the banks; see below), Reed Clump, Lily Pads | Known |
| | Wellspout, Skyglass Chime | materials |
| Showpiece | Windkite Stand, Bell Gate, Market Stall, Wagon | materials or a story step |
| | Two boss keepsakes (Bramblemaw, Noctyra) | defeating that boss |

About 55 entries. Costs: 150 to 1200 Glint plus 2 to 6 of one or two existing materials (`data.js` ITEMS). Conditions use the forms `core.checkCond` already knows. At
start-up `catalog.js` drops any cost or condition whose id does not exist and makes that pattern Known, so a renamed item can never lock content.

* **Models.** Use pieces already packed in `assets/anime/world` (bench, table, lantern, banner, bucket, vase, barrel, crate, stall, wagon, fence, plants, rocks) and
  small code-built shapes with `slotMat` for the rest. Every entry has a code-built fallback. The unpacked CC0 folders `../assets/env-props` and `env-village` contain beds and
  shelves, but the user said "just download it without using it". It is unclear what "it" was, so do not pack or use them without a clear yes.
* **Placing.** 0.25 m steps, 22.5 degree turns, snap to walls and tables. Height always comes from the ground or the supporting table. Chairs and beds can be used: the hero
  sits or lies until any movement.
* **Plank Crossing** is decoration over a brook: the hero wades under it. A walkable bridge is not possible on a heightfield. For a dry crossing, leave a causeway.
* **Limits.** 400 objects, 60 of them with a collider over 0.3 m radius, 24 light sources drawn as glow sprites, no real lights.
* Colliders are circles or one box each. Refuse a placement that would block the last door of a house (0.9 m clear).

## 8. Life

* **Slimes.** `hop()` asks `G.sys.home?.slimeSpot?.(s, out)` for a target. They like cushions, stools, pool edges and flower beds, gather near a lit lantern at night and
  rest more then. A slime inside a new house or raised bank is moved to free ground. They never block a doorway. Their old code runs unchanged when home is missing.
* **Named villagers stay at their posts**; quests and shops need them. They are never copied or moved.
* **Callers.** Once a house and a seat exist, by day (8 to 19 h) one unnamed villager, at most two, comes from the gate, walks to a seat, a pool or a showpiece, looks, says one line
  and leaves. Built with the existing villager builder from `player.js` (**CHECK** its signature). Straight-line walk with `resolveCircle`; stuck for 6 s = fade out. Pure decoration, never saved,
  off while tending and in co-op rooms.
* Do not add anyone to `NPCS`: core flattens terrain under every NPC outside the village and that would change the island.

## 9. Data

`G.world.home`, saved with the existing key `lumenreach.save.v1`. `serialize()` writes `G.world` whole and loading keeps unknown keys, so neither
`saveVersion` nor the save code changes. Old saves have no slice and get the default lot. An older build ignores it.

```js
{ v: 1, rev: 0,
  h: '',              // 4453 bytes, run-length + base64. 255 = untouched, else absolute height = value * 0.25
  c: '',              // 4320 bytes, same packing. bits 0-3 paint (0 none), bit 7 water
  wild: '',           // bit set: which wild growth was cleared
  houses: [{ i, x, z, y, q, w, d, s, wall, roof, ridge, floor, paper, bays: 'wwDw…', add: 0 }],
  items: [[type, x4, z4, rot, tint, house]],   // type = append-only number in catalog.js; x4, z4 = quarter metres from the lot corner
  known: {}, free: 0, met: 0 }
```

* Size: under 6 kB in ordinary use, hard cap 32 kB. Strings are re-encoded at the end of a stroke, not per frame.
* `validate(raw)` never throws and returns a clean object: wrong type or length = default for that field; heights clamped; border untouched; numbers finite and in range; unknown types,
  overlapping houses and objects beyond the limits dropped; a door guaranteed. It reports what it dropped to the console.
* A slice with a newer `v` is left untouched in the save, the lot is shown natural and tending is disabled with a message. Never overwrite it.
* Create the slice when `game:start` finds none, not in `newGame`.
* If validation drops anything, copy the raw slice once to `G.world.homeBak` (same cap) before writing.

**Undo.** 40 steps, redo too, in memory. A step stores only changed vertices, cells and records. One stroke = one step. **Clear area** (brush) and **Reset Lamplea** (typed confirmation in the existing
modal) are also single undo steps, and a reset keeps known patterns.

**Co-op later.** All changes go through `plot.apply(op)`, where `op` is plain JSON (`{t:'lift',x,z,r,n}`, `{t:'brook',pts,w}`, `{t:'house',…}`…). Ops are deterministic, contain no random numbers and never
read `G`. A server can replay ops or send one snapshot, and a visitor can show another player's lot with `home.show(snapshot, { readOnly: true })`. Do not edit `server/` or `src/net/` now.

## 10. Modules and hooks

New files in `src/worlds/dwamptopia/housing/home/`:

| File | Owner | Content |
|---|---|---|
| `plot.js` | LAND | pure (no three, no DOM, no `G`): state, codec, `validate`, `apply(op)`, undo, `H`, `E`, water levels, fall runs |
| `land.js` | LAND | lot mesh, home ground bake, lawn, water, falls, bank dressing, wild growth |
| `tend.js` | LAND | tending view: camera, pointer, brushes, tool bar, undo; own styles in a `<style>` element |
| `index.js` | LAND | the facade below, collider grid, events, guards |
| `catalog.js` | HOMES | pure: entries, costs, conditions, limits, wall and roof tables |
| `house.js` | HOMES | building, cutaway, ghost, house editor panel |
| `decor.js` | HOMES | instanced objects, placing, tables, seats, catalogue panel |
| `life.js` | HOMES | slime spots, callers |

`plot.js` imports `catalog.js` for validation, so HOMES delivers a first `catalog.js` early; LAND starts with a stub holding the same exports: `ITEMS_HOME`, `HOUSE`, `itemByType(n)`.

```js
// index.js, reachable as G.sys.home
init(ctx) -> bool            update(dt)            input(dt)            camera(dt) -> bool (true = it wrote the camera)
owns(x, z, pad = 0) -> bool  waterAt(x, z) -> depth or 0               collide(x, z, r, out) -> bool
slimeSpot(slime, out) -> bool                      openTending() / closeTending()          tending -> bool
apply(op) -> { ok, reason }  undo() redo()         stepOut()            show(snapshot, opts)     status() -> plain object for tests
// house.js, decor.js, life.js each export
init(home, ctx)   rebuild(change)   update(dt)   colliders(add)   panel(el)   pick(ray) -> { kind, id, dist } | null
// change = { all, land: rect | null, houses: [ids], items: bool }
```

Edits to existing files. LAND makes all of them, each re-read just before editing, a few lines each:

| # | File | Edit |
|---|---|---|
| H1 | `core.js` | `export const HOME_LOT = { x0:-48, z0:381, x1:12, z1:453 }`; `TERRAIN.patch: null` |
| H2 | `core.js` `heightAt` | after the ready check: `const p = TERRAIN.patch; if (p && x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1) return p.at(x, z);` `p.at` reads the fine grid and allocates nothing |
| H3 | `core.js` `slopeAt` | inside the patch: +-0.5 m sampling and the 0.84 to 0.97 rule of section 4 |
| H4 | `core.js` `surfaceAt` | `'water'` where the patch reports water. Leave `waterDepthAt` (swimming) alone |
| H5 | `core.js` `isReserved` | also true inside `HOME_LOT` plus pad. Do not add a circle to `reservedZones()` |
| H6 | `world.js` `ROADS` | the trail in section 2. **CHECK** scenery elsewhere is unchanged |
| H7 | `world.js` `resolveCircle` | exported `setExtraColliders(fn)`, called once per pass before the dynamic circles |
| H8 | `world.js` | export a helper that removes whole coarse cells from a terrain chunk by cloning its index, and one that restores it |
| H9 | `cohesion.js` `lkTri` | `(p + uHG.x)/uHG.y` becomes `(p - uGR.xy)/uHG.y`; same value for the main ground |
| H10 | `main.js` | after world and stage are ready: `try { const h = await import('./home/index.js'); if (h.init(ctx)) G.sys.home = h; } catch (e) { console.error('[home]', e); }`. A static import would let a syntax error stop the game |
| H11 | `main.js` `frame` | after input: `home input`; after world: `home`; camera: run `player.updateCamera` only if `home.camera` did not return true. All in `guard` |
| H12 | `quests.js` `interact` | before the switch: `if (typeof it.use === 'function') return !!it.use(it);` This is hook Q2 of SYSTEMS.md. Add it once |
| H13 | `slimes.js` `hop` | ask `slimeSpot` first |
| H14 | `ui.js` | home marker in `mapMarkersHtml` |

Register the Tending Post in `G.interactables` on every `game:start`, after quests has rebuilt its list.

**Order in `init`:** copy the main ground textures for the lot, build the lot mesh, then clear the main lawn with `ground.splat` (lot rectangle only), cut the main terrain, set `TERRAIN.patch` last. Any error: restore the index, `patch = null`,
remove objects, leave `G.sys.home` unset. The lot is then bare natural grassland and everything else works.

**Tending and input.** `G.mode` stays `'play'` so autosave and the world continue. While tending:
* set `G.uiHold = true` and call `input.exitPointerLock()`. Restore the previous `uiHold` on exit.
* a full-screen transparent layer above the canvas takes mouse and touch; the canvas gets none, so nothing attacks or grabs the pointer.
* a capture-phase `keydown` listener on `window` handles its keys and stops propagation. This matters: `hunt.js`, `huntui.js`, `trybox.js`, `main.js` and `input.js` all listen on `window`. Let `keyup` through, or a held key sticks.
* `home.input` runs after `input.update`, reads the pad itself, then clears movement, action, menu and switch fields of `G.intent`.
* leave tending at once when the hero is hurt, a dialogue or menu opens, or `G.mode` changes. Tending gives no protection from damage.

| | Mouse and keyboard | Pad | Touch |
|---|---|---|---|
| use tool | left button | A or X held | one finger |
| move view | WASD, middle drag | left stick (moves the cursor at screen centre) | two fingers |
| turn, tilt | right drag, Q E | right stick | twist |
| zoom | wheel | LT RT | pinch |
| tool, size | 1 to 9, [ ] | D-pad, LB RB | bar |
| turn object | R | Y | button |
| undo, redo | Z, Shift Z | left / right stick press | buttons |
| leave | Esc | B | Done |

These keys apply only while tending, so they do not clash with R V Z H K, reserved by SYSTEMS.md for normal play. Outside tending the feature uses only **I**, and only on the lot. Tool bar: 44 px targets, readable at 390 px width, labels as well as icons,
paper and ink look of `ui.css`, icons drawn as SVG. A brush ring follows the ground; blocked spots show a pattern and a reason, not only red.

**Camera.** Pivot inside the lot, pitch 35 to 70 degrees, distance 8 to 45, at least 1 m above `heightAt`. Return through the player's camera with a snap.

**Never trapped.** After every change: if the hero is grounded set `pos.y` to at least the ground; if `resolveCircle` moves the hero more than 0.05 m or they stand under a house wall, use the nearest free point within 6 m, else the gate. **Step out** in the tending bar
always leads to the gate through `player.teleport`.

## 11. Land rendering and budget

* **Lot mesh**: 8640 triangles, one draw, `terrainMat(homeGround)`. Normals from the fine grid, border normals from the main ground.
* **homeGround**: 512 x 512 textures over a 72 x 72 m window (x -48..24, z 381..453). Start from the copied main textures, repaint only changed land: grass, bank rock above 0.7 rad, trail paints, wet edge 1 m round water, house contact. One bake per stroke end, at most
  10 per second while dragging. The outer 1.5 m always equals the main ground.
* **Lawn**: a second `grassField` with reduced density, visible within 60 m; no blades on water, paint, floors or banks. **CHECK** its cost. If it exceeds 0.8 ms use the bake without blades on low quality.
* **Bank dressing**: rocks from the kit on faces over 1.5 m, at most 160 instances, positions from a hash of the cell so they never jump.
* **Wild growth**: about 60 seeded trees, bushes and rocks, tap to clear, Let Be brings them back. It replaces the scattered scenery that H5 removes from the lot.
* Whole homestead: at most 120 draws and 250 k triangles with 4 houses and 400 objects; at most 1.5 ms per frame on the Mac at default quality; a stroke update under 8 ms; nothing drawn beyond 260 m, houses only as closed versions beyond 40 m; no allocation per frame.
* Load adds at most 0.4 s and no new download.

## 12. Relation to the paused block system (SYSTEMS.md)

* They do different jobs. Blocks: machines and quarries on a 1 m block grid, anywhere allowed. Homestead: land, water, houses and furniture, only on the lot.
* No block building on the lot: its `canPlace` must refuse when `G.sys.home?.owns(x, z, 2)`. H5 already makes `isReserved` say so. Quarries and the Tinker's Yard are far outside the lot.
* Shared once: hook Q2/H12, the terrain-cutting helper H8 and the collider hook H7. Whoever comes second reuses them.
* Do not use its materials (`lampwood`, `ragstone`, `slip_clay` …): they are not registered in the game. If the block system ships later, patterns can add them as extra ways to learn.

## 13. Done means

Test at `http://localhost:8765` in one own tab, closed afterwards. Use `window.__dbg.step(n)` for hidden-tab frames. Never use port 8770: the user's save is there.

**LAND**
- [ ] Untouched lot looks and measures the same as before; no visible seam at the border by day and night.
- [ ] `gatherNodes()` identical before and after (281 nodes); village, camps, quests, map and spawn unchanged.
- [ ] Every tool works with mouse, pad and touch; limits give a reason; hero walks, jumps and climbs shaped land; the pit test passes.
- [ ] Pool, brook across two shelves and a 6 m waterfall look right; water never floats or spills; wading works; removing water restores the land.
- [ ] Undo and redo through 40 mixed steps return the exact same encoded strings.
- [ ] Save, reload, old save without the slice, damaged slice, newer `v`, new game, return to title: all correct.
- [ ] With `init` forced to throw, the game starts and plays with no home.
- [ ] No attack, menu, hunt or try-box action fires while tending; pointer lock and `uiHold` are restored after.
- [ ] Budget of section 11 measured and written down.

**HOMES**
- [ ] A new player can place, restyle, enter and furnish a cottage within three minutes without instructions.
- [ ] All footprints from 2 x 2 to 5 x 4, all quarter turns, 1 and 2 storeys build without gaps; roof fits.
- [ ] Cutaway shows the hero from every camera angle in the smallest and largest house; no flicker when turning.
- [ ] Hero can always leave: door kept free, last door protected, furniture cannot seal a room.
- [ ] Every catalogue entry places, turns, saves, reloads and removes; fallback shapes work with the kit missing.
- [ ] Patterns can be learned with real materials; costs are taken once; Try everything works both ways.
- [ ] Slimes use cushions and avoid walls; callers come, sit and leave; both stop cleanly when things are removed.
- [ ] 4 houses and 400 objects stay inside the budget and the 32 kB cap.
- [ ] Names, look, icons and phrases are our own.

**Order.** LAND: H1 to H5 and the pit test, `plot.js`, lot mesh and bake, tending with Lift/Shelf/undo/save, water, falls, polish. HOMES: `catalog.js`, one fixed house with cutaway (can start on natural land), house editor, decor, patterns, life.

**If time runs short** cut in this order: callers, balcony and dormer, bank dressing, mist, the second lawn's blades. Never cut undo, validation, Step out or the init fallback.

## Addition from CREATOR.md (2026-12-22)

Small additions so that hand, Bring panel and The Creator share this one plot. Nothing above changes meaning; without them everything here works as written. Details and owners: CREATOR.md sections 2, 3 and 7.

* **Everything is free in the player's own world** (CONTRACT.md). Entering through *My world* switches *Try everything* on. Costs and learning of section 7 then have no effect; do not spend more work on them.
* **Size.** A row of `items` may have a seventh number, `size4` = size x 4, whole, 2 to 8. Missing means 4, and 4 is not written, so existing rows and saves stay as they are. `cleanItem` and `carry` keep it; collider, seat and light height scale with it; the 60-large-things rule uses the scaled radius. A catalogue entry with `fixed: true` has only the normal size. `plot.js` then exports `SIZES = [2, 8]`.
* **`take(slice, { step })`** beside `load`: accepts a clean slice while playing, remembers the state before as one undo step, returns the change. `home.take(slice, { rect, label, stage })` uses it (MCP.md P8). With `stage: true` it only shows: no save, no undo step.
* **One undo line.** Creatures, mood and looks are in another document. `home.setUndo({ undo, redo })` lets that line answer first; `undoOwn()` and `redoOwn()` are the plot's own steps. `home:edit { label }` is emitted once per finished stroke and per `apply` outside a stroke.
* **Bring** and **Hand** register as tending tools in the group `things`. If the furnishing panel already lists, selects or moves things, they use it: one list, one hand.
* Creatures brought by the player are drawn and counted separately: 24 creatures, 180 draws, on top of the 120 of section 11.

## What exists now, for decor.js and life.js (written by the spawn builder, 2026-12-22)

`G.sys.homemade` (src/buildings/creator/) is loaded after `src/worlds/dwamptopia/housing/home/`, so ask for it at call time, never while loading.

* **Item types of 10000 and above are the player's own designs. `src/buildings/creator/draw.js` draws them, blocks them and lights them. `decor.js` skips them** in drawing, colliders, seats and picking (`if (q[0] >= OWN) continue;`, `OWN` from `plot.js`).
* **Bring is the one list, Hand is the one hand.** Bring already lists every entry of `ITEMS_HOME` (group names from `GROUPS_HOME`) and every house of `HOMES`, with search, limits, turning, sizes and one undo step each. It starts to show the catalogue as soon as `decor.js` exports `rebuild`. Hand chooses, drags, turns, sizes, copies and removes any row of `items`. Please do not register a second list or hand; a `furnish` tool only for tables, walls and rooms is fine.
* For pictures and the ghost in the hand, `decor.js` may export `figure(type, tint = 0)` -> a new `THREE.Object3D` standing at the origin, front along +z. Without it a card shows an icon and the ring alone marks the place.
* New calls: `home.attach(name, module)`, `home.take`, `home.setUndo`, `home.undoOwn/redoOwn`, `home.canUndo/canRedo`, `home.touched()`; `items { set, del, put }` in `plot.js`; optional tool fields of `tend.registerTool`: `own`, `sizeLabel`, `bad`, `radius`, `take`, `pad`, `back`; `tend.use(id)`, `tend.setSize(v)`, `tend.hush()`.

## Guests (2026-12-22, src/worlds/dwamptopia/housing/visit/, server/visits.mjs)

- **Invite** is a labelled button at your house and in the list of players (also beside each name). The window shows the players of
  this world, a field for a name, **Invite everybody nearby** (60 m), your eight-letter code and the people of the island. A hint
  tells a new player once.
- The invited player sees a card with **Accept** (Enter) and **Not now** for a minute. Accepting brings them to your gate, the house
  is drawn with `home.show(slice, { readOnly: true, name })`, and everybody in it sees each other move. **Leave** or the home button
  brings them back to where they were. A code also works from another open world, which the guest then joins.
- **Up to seven guests at once**, which is everybody else a world holds (eight players). `node server/visitcheck.mjs PORT` measures it.
- Your changes reach guests about two seconds later. The house stays open while you play in that world, also when you go out.
- The server checks a house like the save does and keeps nothing of it. Players you muted cannot invite you.
- **Not shown to guests:** your own designs (item numbers from 10000), your creatures and your mood of sky.
- **People of the island** (`src/worlds/dwamptopia/housing/home/townsfolk.js`, walked by `life.js`): eight neighbours without a quest or shop. Up to four visit
  by day and four live here, turning in at night. Kept in `G.world.homefolk`. They are seen only by you.
