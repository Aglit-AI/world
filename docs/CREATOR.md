# CREATOR.md: own world, spawning, The Creator, hero styling, tutorial

Status: design, 2026-12-22. Nothing here is built. HOME.md owns the land, houses and furniture. MCP.md owns the connector, the `homemade` document and its limits. This file adds the
player's side of both and never a second format. Where it needs more than those files give, the addition is written there in a section marked "Addition from CREATOR.md".

*Measured* = tried in the running game that day, on a very busy Mac (load 120), so times are upper bounds. **CHECK** = not verified; test it before building on it.
Lot metres: x 0..60, z 0..72 from the north-west corner (world -48, 381). `x4, z4` are quarter metres.

Three builders: **WORLD** (sections 2, 3), **CREATOR** (4, 5), **TUTORIAL** (6). Section 7 is shared, 8 has the checklists.

## 1. Decisions

| # | Decision | Why |
|---|---|---|
| 1 | The player's own world **is Lamplea with everything free**. No second map | One terrain, one save, one set of coordinates for hand and assistant, no loading, and the way there is a walk. A larger world later changes only sizes |
| 2 | Free spawning works only on the lot. The rest of the island cannot be named by any operation | The story stays intact by construction, not by a check |
| 3 | Everything goes through **one door**, `G.sys.homemade.run(bundle)`: Bring panel, Hand, Creator, wardrobe, test driver. Land strokes keep using `home.apply`, which that door also uses | One set of rules and one undo line |
| 4 | Two manners only, as in MCP.md: **calm** (never fights) and **spar** (peaceful until struck, then fights). Nothing on the lot attacks first | Two are enough to understand, and a garden stays safe |
| 5 | Losing a spar costs nothing: the bout ends, the hero is healed, nobody falls | The own world has no punishment |
| 6 | Defeated creatures get up again after 6 s. No experience, items, energy, quest or statistics | They are part of the place, not a harvest |
| 7 | Time, weather, light and music are a **shown mood** on the lot; the real clock and weather run on | Quests, shops and combat read the real ones |
| 8 | The Creator is a window on real connector events with fixed lines. There is no chat box | MCP cannot pass a wish to an assistant. A box would be a false promise |
| 9 | Hero styling rebuilds the costume on the **real VRM hero** with new colours, one of six other cuts, and up to three worn things | *Measured* to work, see section 5 |
| 10 | Browser files live in `src/buildings/creator/` instead of the `src/homemade/` of MCP.md 11.1. The name `G.sys.homemade` stays | The brief for the builders |

"Edit the VM" in the user's request is read as: styling must work on the VRM heroes. It does.

## 2. The own world (WORLD)

### 2.1 Coming and going

* **Walk in** through the gate at (-6, 381), or pause menu → **My world** (`ACT.myworld`, beside *Play together*). The button calls `enter()`.
* `enter()`: remember `[x, z, yaw]` in `G.world.ownWorld.back`, switch `home.setFree(1)` on, then `home.visit(false)`. It lands at the gate, looking in.
* `leave()`: back to that place; without one, or if it is not free, to the village spawn. Shown as **Back to the island** while the hero stands on the lot.
* Refused, with the reason on the button: in combat or a boss fight ("Finish this fight first."), in a co-op room, `G.sys.net?.live` ("Your own world opens when you leave the room."), home not loaded ("Your world could not be opened this time. The island is fine."), saved by a newer game (home's own text).
* While the hero is on the lot (`home.owns`, 2 m hysteresis) an **own bar** stands under the purse at the right: *Tend*, *Bring*, *The Creator*, *Back to the island*. 44 px targets, one column, icons with labels. Never bottom centre. Hidden while tending, in menus and dialogues; under 560 px width it folds into one button.
* No new global key. **I** opens Tending as today. In Tending, **/** opens Bring and **0–9** stay with the land tools. A pad reaches everything through the pause menu, and Bring from the tending bar.
* First arrival toast: "This meadow is yours. Bring anything you like. Nothing here can hurt the island."

### 2.2 What is saved

| Saved | Where |
|---|---|
| land, water, paint, houses, placed things with size | `G.world.home` (HOME.md section 9, with the addition there) |
| creatures, own designs, mood, music, looks, worn avatar | `homemade`, key `lumenreach.homemade.v1` (MCP.md 7.1, with the addition there) |
| way back, first-time hints | `G.world.ownWorld = { back: [x, z, yaw], met: bits }` |

Not saved: a creature's exact step or health, the undo line, tutorial guests. `homemade` is written 2 s after a change, at `save:request` and at `pagehide`; a full or blocked storage gives one toast ("This browser could not save the newest changes to your world.") and play goes on.
`game:start { isNew: true }` starts an empty `homemade` and keeps the former one once under `lumenreach.homemade.bak`. `lumenreach.save.v1` and `saveVersion` do not change.

### 2.3 Bring: the spawn panel

One searchable panel in Tending, a registered tool `{ id:'bring', group:'things', key:'Slash' }` whose `enter()` opens it. If the furnishing panel of HOMES already lists things, Bring reuses its entries and pictures; there is **one list, never two**.

| Tab | What is in it, from the real game |
|---|---|
| Things | every entry of `ITEMS_HOME` (rest, table, store, light, garden, edges, water, showpiece) |
| Homes | five starting houses, each a `house put` with preset fields: *Lamp Cottage* 3×2, *Long Hall* 5×2, *Two-Storey* 3×3, *Stone Den* 2×2, *Open Barn* 4×3 with arches |
| Company | pink slimes, 21 foes, Veyrhowl, eight villager looks. Each card shows the switch Calm / Spar |
| Sky | hour slider, six weathers, five lights, seven game themes or silence. *As on the island* resets each |
| Mine | the player's own designs, then four starters of ours (3.4) |
| Scenes | five small bundles in one undo step: *Picnic Corner*, *Lantern Walk*, *Reed Pond*, *Snail Market*, *Slime Nursery*. First thing to cut if time is short |

* **Search** filters all tabs at once over name, group and a short list of plain words per entry ("lamp, light, glow, night"). Case and accents ignored, every word must match the start of a word. No result: "Nothing here is called that. The Creator can shape new things when an assistant is connected."
* Choosing an entry folds the panel to a strip and puts it in the hand: a ghost follows the pointer; press places; it stays in the hand until Esc / B / *Done*. Blocked spots show the pattern and reason of HOME.md.
* Size uses the tending bar's own size control (`sizes: [0.5, 0.75, 1, 1.25, 1.5, 2]`), turn uses R / Y / the button, tint uses `options`.
* Layout: a sheet on the right, 360 px, full height minus the top bar; under 700 px width a sheet from below, at most 60 % high. Cards 88 px, two or more columns, keyboard and D-pad focus. Pictures come from one 96 px offscreen render per entry, at most one per frame, kept in memory; until then the group's icon.
* Fonts, colours and borders as `#lea-bar`. Search text is never stored or sent.

**Hand**: tool `{ id:'hand', group:'things' }`. Tap anything placed (thing, house, creature); a small ring of buttons: *Move, Turn, Bigger, Smaller, Copy, Calm/Spar, Remove*. Delete or Backspace removes. If `decor.js` or `house.js` already ship selecting and moving, extend theirs; do not add a second one.
Copy puts a copy in the hand. *Remove* needs no question, because undo is one press. *Clear this world* (typed confirmation as in HOME.md) is one undo step.

### 2.4 Creatures

`src/buildings/creator/kinds.js` (pure): `{ id, name, words, group, draws, tris, pick, boss:false }`. Foes come from `ENEMIES`; names from there too.

| Kind | Draws, triangles (*measured*, traversal of the built figure) |
|---|---|
| slime | 6, 5.2 k |
| puffcap_popper / mire_lurker | 10, 2.5 k / 10, 6.8 k |
| scrappers, bulwarks, lampbreaker, sentinels | 14–15, 1.9–5.2 k |
| rimefang_stalker / driftwisp | 19, 4.1 k / 20, 2.3 k |
| veyrhowl (one at a time) | 39, 129 k |
| villager looks | **CHECK** with `renderer.info`. A full VRM hero is 66 draws, 55 k; townsfolk have lighter far versions |

Twelve mixed foes added about 100 draws to a frame, and under 0.2 ms of AI. Limit: **24 creatures, 180 draws in all, 1 Veyrhowl, 4 villagers**. (MCP.md said 12; its addition explains the change.)

* **Live figures are made from the record**, two per frame when the hero steps onto the lot, removed when they leave. A check once a second repairs any difference: `calmAll` removes `summon` foes at teleports and wipes, so a missing one is simply made again.
* Foes: `enemies.spawnAt(kind, x, z, level of the active hero, { group:'summon' })`, then `_made = n`, `_manner`. Lurkers appear in the open (`hidden = false`). Veyrhowl through `veyrhowl.summon`. Slimes through a small new export. Story bosses and the `hunt.js` beasts are not listed until those files are wired into the game.
* They wander within 4.5 m of their place and never leave the lot by more than 1 m. If the ground under them becomes a house or deep water, use the nearest free point; if none within 6 m, they wait unseen and the Hand shows them as "waiting for room".
* **Spar**: struck, the creature fights for real. It calms down when the hero is 18 m away, after 8 s without a blow, or when the lot's mode changes. Several can spar at once.
* **Soft landing** (hook E3): during a bout a blow that would take the last health leaves 1, ends all bouts, heals the party and says "That round goes to the Puffcap. Good spar."
* **Villager looks** are nobody from the story: eight declarative cuts for the existing tailor in `villagers.js`: Lamp Trimmer, Reed Cutter, Kite Mender, Snail Drover, Bell Keeper, Night Baker, Moth Counter, Rain Listener. They stroll, sit if a seat is near, and turn to the hero. No dialogue, shop or quest. Named townsfolk are never copied.
* Size 0.75 to 1.5 for calm ones; sparring ones are always 1, because reach and hits follow the normal body. Changing to Spar resets the size and says so.
* In co-op rooms creatures and mood are off (MCP.md M5).

### 2.5 Mood

`set mood` writes `homemade.mood` and `homemade.music`. `mood.js` turns them into `G.env.show` (hook W1) while the hero, or the tending view, is on the lot, with a 2 s blend at the edge. Particles, fog, light, sky and sounds follow; `G.time` and `G.env.weather` stay true. Only the game's own themes and *silence* are offered now; songs arrive with MCP.md package 5 and appear in the same list.

### 2.6 One undo line

`home.undo()` knows only land, houses and things. A creature or a mood lies in the other document. So the order is kept in one list:

```js
history = [{ id, label, by, home: true|false, before: homemade|null, after: homemade|null }]   // at most 40, in memory
```
* A hand edit on the land arrives as `home:edit { label }` and adds `{ home: true }`. A document edit adds `before/after` (whole small documents, shared by reference). A bundle with both adds one entry.
* `undo()` steps the plot back if `home`, and puts back `before`. `redo()` the reverse. `home.undo` and `home.redo` ask this list first (hook P10), so **Z**, the buttons and The Creator all do the same.
* Undoing an older change from The Creator's list means "undo back to here"; the button says how many changes that is. When the server's own history exists (MCP.md 7.2), it uses `undo_changes` for that one change instead.
* Cleared at `game:start`. If the plot has no step left, the entry is dropped without harm.

## 3. Operations and data (WORLD writes, all use)

### 3.1 Bundles

```js
{ label: 'Six flower beds', by: 'hand' | 'creator' | 'test', ops: [ op, … ] }        // at most 200 ops, 64 kB
run(bundle, { dry = false }) -> { ok, code, reason, at, id, change, budget, slice, doc }   // at = index of the op that failed
```
`op` is an operation of `plot.js` (HOME.md) or one for the `homemade` document. The latter are new and are also what `POST /api/home/ops` carries (added to MCP.md):

| op | Fields |
|---|---|
| `creature` | `a:'put', v:[0, kind, x4, z4, manner, size4, turn, name]` · `a:'set', n, v:{…}` · `a:'del', n` |
| `design` | `a:'put', id, v: object, replace` · `a:'del', id` |
| `mood`, `music` | `v:{ only the changed fields }`, `null` = as on the island |
| `look` | `hero, v:{ only the changed fields }` or `v:null` = own look |
| `wear` | `hero, v: avatar id or null` (only when avatars exist) |

* One hand edit: checked and applied directly. More than one op, or `dry`: worked out on a **scratch plot** first, `createPlot((i, j) => home.plot.base[j * 61 + i])`, made once (about 20 ms), loaded with the current slice. Any refusal **or any `code`** (cut, skipped, washed away) means nothing is applied; `lost` things are reported in the plan.
* The result is taken over with `home.take(slice, { rect, label, stage })` (hook P8).
* Placing many things must be one `items` op (MCP.md P2): every single `item` op solves all water again.
* `doc.js` is pure, does not throw, clamps and drops like `plot.validate`, and rejects unknown op names, unknown fields, prototype keys, non-finite numbers and text over 40 characters (`cleanText`). A document with a newer `v` is shown read-only.

### 3.2 Limits and their words

| Limit | Message |
|---|---|
| 400 things, 60 large ones, 24 lights | "Your world holds 400 things. Take one away to bring another." / "60 large things is all this ground can carry." / "24 lights are lit. Put one out first." |
| 24 creatures or 180 draws | "That is all the company this meadow can keep moving. Send someone home first." |
| 1 Veyrhowl, 4 villagers, 4 houses | "One Veyrhowl fills the whole sky already." / "Four villagers are visiting." / home's text |
| own designs: 24 different standing, 60,000 triangles, 40 kept | "Too many different homemade things stand here at once." |
| bundle or document size | "That is too much for one change. Try it in parts." |
| **slow frames** | when the average over 5 s on the lot is above 28 ms and creatures or homemade things are more than a quarter of the draws: far creatures pause and hide beyond 35 m, outlines off, and once: "Resting the far side of your world to keep things smooth." Records are untouched |

A small meter in Bring shows things, company and lights as used / limit.

### 3.3 Size of placed things

`items` rows get an optional seventh number, `size4` = size × 4, from 2 to 8; missing means 4 (normal). Collider, seat and light heights scale with it; the 60-large-things rule uses the scaled radius. Entries with `fixed: true` in `catalog.js` (seats, beds, fences, the gate, plank crossing) take only the normal size. If the plot has no `SIZES` export yet, the size control stays hidden.

### 3.4 Own designs and starters

The format, palette and limits are MCP.md 9.1 and nothing else. CREATOR writes `objects.js` (pure: check, count, expand) and `draw.js`. Players place, tint nothing, resize, copy and remove designs like other things, and rename or delete them in *Mine*. Making one is The Creator's work; there is no design editor in this version, and the panel says "New shapes come from The Creator."
Four starters, ours, written in the same format in `starters.js`, so the format is proven without an assistant: *Moon Lantern* (the example in MCP.md), *Whirligig Post* (spins), *Hum Bowl* (chimes when touched), *Stacked Teapots*. Placing one first adds it to the player's designs, in the same bundle.

### 3.5 API of `src/buildings/creator/index.js` (= `G.sys.homemade`)

```js
init(ctx) -> bool      update(dt)      status() -> plain object for tests
enter()  leave()  canEnter() -> { ok, reason }      inside -> bool      bout -> bool      softLanding()
run(bundle, opts)      undo() redo() undoTo(id)     canUndo canRedo      history -> [{ id, label, by }]
doc -> homemade (read only)      budget() -> { things:[n,max], large, lights, creatures, draws, designs, tris }
entries() -> [{ tab, id, name, words, cost }]        search(text) -> entries
hold(entryId)          openBring(tab, text)         openCreator(tab)       openWardrobe(heroId)
guest(kind, x4, z4, { manner }) -> handle { alive, enemy, remove() }       // tutorial only: shown, never recorded, at most 2
build(n) -> THREE.Object3D | null       itemOf(type) -> { size, collider, … } | null        musicWant() -> cue | null
```
Events: `creator:changed { id, label, by, home, doc, creatures:[n], looks:[hero] }`, `creator:inside { inside }`, `creator:state { state }`, `creator:refused { code, reason }`, `creature:down { n, kind }`, `creator:look { hero, ok }`.
WORLD first delivers this file with `doc.js`, `kinds.js` and working `run`, `undo`, `guest`, and loads the other files with `import()` in a `try`, each independent of the rest.

## 4. The Creator (CREATOR)

### 4.1 Who it is

Lampsoft ground moves under a patient hand. Long before the Wardens had gates and posts, the meadow of Dwampville shaped a hand of its own: **a figure of lampsoft clay that never quite finished itself**. It cannot decide anything. It waits for someone to lend it a thought, and then it is the best pair of hands on the island.

* **Shape** (code-built with `toon.js`, about 1.5 m, at most 3,500 triangles and 8 draws): a round-shouldered body turned like a pot, with visible finger grooves and one patch of darker clay; it rests on a turning disc instead of feet. The head is an upturned bowl over a hollow with **a light inside**, no face. Moss and one bent sapling grow on its left shoulder. Two loose ribbon arms: one ends in a broad thumb, the other in a flat shaping leaf. Colours: clay, sand, walnut, sage, and the light in butter.
* **The light tells the truth**: dark = no assistant connected; steady = connected; bright, with the disc turning = a call is running now. The test driver's light is violet, with a ribbon reading TEST.
* Place: lot (35.5, 3.5), beside the Tending Post, on `heightAt`. If something stands there, the nearest free spot within 6 m. It has a 0.5 m collider only while nothing is being shown. It may glide to a place on the lot; it never leaves the lot and is not in the title scene or in rooms.
* Sound: three soft clay taps and a wooden hum from the existing synth. No speech sounds.

### 4.2 How it is called

Interact at the figure (prompt **Ask**), *The Creator* in the own bar, the tending top bar or the pause menu. Anywhere else on the island the button offers *Go to my world*. The panel is a sheet like Bring, with three pages: **Now**, **Changes**, **Wardrobe**. Pointer lock and `G.uiHold` as other panels; Esc, B and *Close* leave it.

### 4.3 States and all fixed text

State comes only from `link.js`. Nothing else may set it.

| State | When | Text on *Now* |
|---|---|---|
| `closed` | `/api/connector` is missing or says `open: false`. **This is today's state** | **The clay is resting.** "The Creator is how an AI assistant can work in your world. You would ask your assistant, in its own app, and the work would appear here. This connection is not open yet, so nobody is guiding these hands." Then *How it will work* and *Bring things yourself* |
| `signed_out` | open, but the player has no sign-in | "Sign in first. Then your assistant can be connected to your world and nobody else's." |
| `alone` | open, nobody connected | **Nobody is guiding these hands yet.** "Connect an assistant to your world, then ask it for something. You can undo everything it does." *How to connect* · *Bring things yourself* |
| `quiet` | connected | **Connected: {name}** "Ask in {name}'s own app. I will show it here as it happens." and four wishes with *Copy* |
| `working` | a call is running | the fixed line for that tool, below |
| `offline` | the stream broke | "The connection dropped. Trying again. Your world is safe and you can keep building." |
| `test` | test driver | ribbon on every page: **TEST DRIVER. This is not an AI assistant.** |

*How it will work* / *How to connect*: "1. Open your assistant's settings and add a custom connector. 2. Paste the address shown here. 3. Sign in with your Aglit account and choose what it may do. 4. Ask it for something." The address row appears only when the server gives one; until then: "The address will appear here when the connection opens." The game never invents an address, a date or an assistant.
{name} is the connection's own claim: `cleanText`, 40 characters, `textContent`, with "calls itself" before unknown clients. Wishes to copy: "Make a pond with reeds and three calm puffcaps." · "Build a lantern shaped like a crescent moon." · "Turn the south slope into garden terraces." · "Give Sorrel a deep blue coat and a gold scarf."

Working lines, by tool, never by content: reading tools "Looking around." · land "Shaping the ground." · water "Finding the water's way." · paint "Laying a path." · things "Setting things down." · house "Raising walls." · creatures "Calling company." · design "Forming something new." · song, music "Trying a tune." · mood "Changing the light." · look, avatar "Threading a needle." · undo, restore "Putting it back." A line stays at least 1.2 s and ends when the call ends.

### 4.4 A plan and a change

**Plan** (`preview` event, from a `dry_run`): ghosts of new things and creatures in butter, land and water outlines with the tending preview material, things that would go striped, a 20 s orbit offer *Show me*. Card: "**A plan: {label}**", up to 8 lines of the list, "Nothing has changed yet. Say yes or no in {name}'s app." Buttons *Show me*, *Hide*. It goes away when applied, replaced, expired or hidden. The game does not approve it, because the preview belongs to that connection.

**Change** (`change` event): the data is taken over at once in memory as one undo step, then **shown** growing:
1. Work out the difference between the old and new documents: land, water, houses, things, creatures, designs, mood, looks.
2. At most 8 stages in this order: land and water; each house; things in up to 4 groups, nearest to the change's start first; creatures and mood. Each stage is a complete valid slice through `home.take(slice, { stage: true })`; the last one is the real result and the only one that is saved or enters the undo line.
3. The Creator glides to the place of each stage and presses its thumb down; a ring of clay dust, a tap sound. Stage time 0.35 to 0.7 s, all together never over 5 s.
4. If the player starts a stroke, opens a menu, walks away or undoes, or a stage fails to validate: jump to the final result at once. The show can never change the outcome.
5. No camera move by itself. If the place is not in view, the card offers *Show me*.

Card, at the right under the own bar (never bottom centre): "**{label}**", then the plain list, "by {name}", *Keep*, *Undo*, *Show me*. *Keep* only closes the card; without an answer it closes after 20 s and the change stays. Several changes within 10 s become one card with a count, still undone one by one in *Changes*.

**The list** is written by the game from the difference, never by the assistant: "Placed 6 Flower Beds." "Moved 2 things." "Took away 1 Bench." "Raised the ground in one place, by up to 1.5 m." "New pond, 38 m²." "3 Puffcaps came, calm." "New design: Moon Lantern." "Evening light, rain." "Sorrel: new colours for coat and scarf." Names of the player's own designs in quotation marks. Over 8 lines: "and 5 more".

**Changes** page: the last 40, newest first, with *Undo* or *Undo back to here (3 changes)*. **Refused calls** stay quiet; the page has a line "2 requests did not fit" that opens their reasons.
**While closed**: one card on the next visit: "While you were away: 3 changes." with *See the list*.

### 4.5 Messages

`link.js` accepts exactly the events of MCP.md 7.4 with the additions there. It is the only file that knows where they come from.

```js
link.start()   link.stop()   link.state   link.receive(event)          // the test driver calls receive() too
{ type:'assistant', connected, name, last, doing: tool | null }
{ type:'preview', id, label, by, slice, doc, lost:[…], until }         { type:'preview_gone', id }
{ type:'change', rev, change_id, by, tool, label, rect, home, homemade }
{ type:'refused', tool, code, reason }     { type:'listen', … }  { type:'avatar', … }  { type:'gone', … }
```
Order for one call: assistant app → `POST /mcp` tool call → server checks and turns it into ops with **`src/creator/tools.js`** → applies → SSE `assistant doing`, then `change` or `preview` or `refused` → `link.receive` → validated again here with `plot.validate` and `doc.validate` → shown.
`tools.js` is pure and shared: `toOps(tool, args, { slice, doc }) -> { label, ops } | { problems }`. The server later imports the same file; the driver uses it today. An event over 512 kB, of an unknown type, or with a document that `validate` had to repair is dropped with one console line and "Something arrived that I could not use. Nothing changed."
Hand edits go the other way with `POST /api/home/ops` when signed in; that sync is MCP.md package 4 and not needed now.
Before the server exists: `GET /api/connector` gives 404, the state is `closed`, and it is asked again only when the panel opens. No polling, no console errors.

### 4.6 Test driver

`src/creator/testdriver.js`, loaded only if the host is `localhost`, `127.0.0.1` or `[::1]` **and** the address has `?driver=1`. It plays the server in the page: `driver.call(tool, args)` runs `tools.js` and `run(…, { dry: true })` and sends the resulting events to `link.receive`, with `by: 'Test driver'`. It cannot be reached from settings, a save or an event, and everything it touches carries the TEST ribbon. It shows no invented assistant sentences.
Its page has a button per case: *pond, reeds and three puffcaps (plan, then change)* · *moon lantern, then a silver one* · *terraces* · *rainy evening* · *style Sorrel* · *own look again* · *undo* · *does not fit (500 things)* · *washes a fence away* · *two changes at once* · *connection drops half way* · *hostile text* (`<img onerror>`, 5,000 characters, right-to-left marks) · *broken event*. `window.__driver.all()` runs them in order and returns a pass table.

## 5. Styling the VRM heroes (CREATOR)

### 5.1 What really works

| Wish | Possible | How, and what was seen |
|---|---|---|
| colours of hair, eyes, main cloth, trim, legs, shoes, accent, scarf or cape | **yes** | The tailors in `costumes.js` paint every garment from the hero's palette. *Measured*: a second Sorrel with green coat, pink scarf, ice hair, violet eyes; correct shading and ink lines |
| another outfit | **yes, six cuts** | The villager tailor (`villagers.js`) dressed Sorrel's own body in a long embroidered coat and hat. *Measured*: ready in 3.7 to 4.4 s, blade in hand, attack animation and hits normal |
| worn things | **yes** | `sk.attach` has metre-scaled places on head, neck, chest, hips, arms, legs. **CHECK** with springs and capes |
| parts of the hero's own outfit on or off, other hair shape, body or face | no | All of it is one baked costume. Say so in the panel: "Her own outfit is one piece. Choose another cut to change its shape." |
| any model | uploaded avatar only | MCP.md section 8 and hooks A1 to A7. Until then the entry reads "Bringing your own avatar is not possible yet." |

Going back is instant: the own body is kept, and swapping two finished bodies took 2.6 ms (*measured*).

### 5.2 How

`looks.js`: `apply(heroId)` reads `doc.look[heroId]` and shows it; `null` = own look.
1. Build `look` = a deep copy of `HEROES[id].model` with the palette names put in. **Never change `HEROES`.**
2. `createVrmHero` on a hidden stand-in with `{ npc: true, look }` and, for another cut, `set: { file, head, walk:'walk', idleAlt:null, folk: F }`. `npc: true` matters: the registered skin stays the hero's own, so friends' figures (`net/figure.js` copies it) keep the standard look.
3. When ready: hang on the worn things, then `takeOff(hero, old)`, `wear(hero, new)` between two frames, not during an attack, dash or cutscene. Free the previous styled body (geometry, own textures); keep the own one.
4. Anything wrong, or 20 s without a result: the current body stays, `creator:look { ok:false }`, "The needle slipped. Nothing changed." The record stays, and the next visit tries once more.

Preparing blocks: the costume step took 1.2 s of main thread on the busy Mac. So it runs only from the wardrobe or a Creator change, one at a time, never in combat, with "Threading a needle…" and after the pending bodies of the boot queue. At load, styled heroes start in their own look and change when idle. The portrait is taken again (hook V3).
The eight colour keys: `hair, eyes, main, trim, legs, shoes, accent, scarf` → `hair.color` (with `hair.shade` 35 % darker), `eyes.color`, `outfit.top`, `trim`, `bottom`, `boots`, `accent`, `scarf.color` or `cape.color`. A hero without a scarf or cape does not show that row. Values are the 30 palette names of MCP.md 9.1, nothing else. An uploaded avatar is never recoloured.
**Cuts** (`cuts.js`, data for the villager tailor, body file of the same hero): *Wayfarer* (long coat, brim hat), *Lamplighter* (robe, sash, lamp motif), *Orchard* (rolled sleeves, apron, kerchief), *Frostwalk* (coat, hood, scarf), *Signal Officer* (buttoned front, collar, one pauldron), *Festival* (skirt or long shirt, bow, star motif). Hero hair stays if the tailor allows it, **CHECK**; otherwise the cut names its hair. Prove each cut on all four bodies; leave out a pair that clips rather than ship it.
**Worn things**: at most 3 per hero, a design in the format of MCP.md 9.1 with `solid: none`, at most 12 parts after repeats, 1,500 triangles, 0.6 m, behaviours only `sway`, `spin`, `glow_at_night`. Places: `hat, hair_left, hair_right, neck, chest, back, hip_left, hip_right, shoulder_left, shoulder_right`. Size 0.5 to 1.5. Six of ours: *Moth Comb, Puffcap Cap, Skyglass Pin, Snail Pack, Kite-tail Ribbon, Lamp Charm*.

### 5.3 Wardrobe page

Hero chips · colour rows · cuts · worn things · **Own look** (always visible, one press). Changes are tried on with *Try on* and recorded as one step; Undo works as everywhere. The camera turns to the hero's front at 2.6 m, the hero stands beside the sheet, drag turns them. Heroes not yet met are not shown. Available everywhere on the island outside combat, because it is the player's own character. Stats, reach, voice and moves never change.

## 6. Tutorial: "First Light" (TUTORIAL)

### 6.1 Rules

* **When**: `game:start { isNew: true }`, 1.5 s after the hero stands at the village spawn. No quest, dialogue or flag of `quests.js` is used or changed; *A Lantern for the Road* stays tracked, and the last card points to Elder Wick. An old save never starts it.
* **Own bubble**: it teaches in the village square and on Lamplea, 70 m south, with a guest that gives nothing. What the player builds stays.
* **Card** `#lesson`: under the quest tracker at the left, measured from `.hud-tl` every half second; while tending under `#lea-top`, left; at most 17.5em wide and 40 % of the height; on a phone above the stick zone. Never bottom centre, never over the action buttons. z between HUD and panels. It has: step dots, title, one or two sentences, *Skip this step*, *End tutorial*, and after a while *Next*. `role="status"`; it never takes focus from play.
* **A step finishes** when real play shows it. Then a tick, one warm line for 1.6 s, the next step.
* **Never stuck**: after 20 s a hint; after 45 s without progress a large *Next*; a missing module, vanished guest or thrown error passes the step by itself with "We will leave that for another day." Being elsewhere, in a fight or a dialogue folds the card to "Tutorial · Resume" and stops its clocks. Dying, pausing and tabbing away are fine.
* **Skip**: *End tutorial* at any time → "All right. You can play it again from Settings." No question back.
* **Again**: Settings row *Tutorial* → *Play from the start*, also for old saves. Reload: "Welcome back. We were at: {title}." with *Go on* / *End*.
* Steps that a build cannot do are left out before the dots are drawn. Nothing teaches a feature that is not there.

### 6.2 State

`G.world.tutorial = { v:1, state:'on'|'ended'|'done', at:'strike', done:{ move:1 }, later:{ switch:1 } }`. Unknown or damaged = `ended`. Written with `save:request` after each step.

### 6.3 Steps and all text

Keys in braces are filled for the device in use (`G.intent.device`) and change live. Times are targets; together about five minutes.

| id | Shown if | Finishes when |
|---|---|---|
| `hello` | new game | a button |
| `move` | always | 6 m walked (teleports not counted) **and** `G.cam.yaw` turned 60° in all |
| `leap` | always | one `player:jump` and 1 s of sprint |
| `meadow` | home ready | hero on the lot, by foot or *Take me there* |
| `strike` | `guest` works | 3 `hit` events of the hero on the guest, or guest down |
| `spark` | `guest` works | any `reaction` event |
| `trade` | two or more heroes | `party:switch { forced:false }`, then a `reaction` or 3 more hits |
| `tend` | `home.canEdit()` | tending opened, then a change with `land` |
| `place` | catalogue has entries | number of placed things or houses grows |
| `bring` | Bring loaded | a creature or a thing recorded by the Bring tool, `creator:changed` |
| `creator` | Creator panel loaded | panel open for 3 s; if connected, also one real `change`, or *Next* at once |
| `end` | always | a button |

`trade` cannot run for a new player, who has only Sorrel. It then waits as a **later lesson**: offered once, 5 s after Niv joins and no dialogue is open, on the next foe; not after *End tutorial*. `spark` works with Sorrel alone, because foes of Tide carry their element by themselves: guest `mire_lurker`, Ember on Tide = Scald. **CHECK** that a sparring guest gets its Tide (`tickInnate` needs `aggro`) and does not burrow; else use `tidewisp`.

**hello.** Title "First Light". "New to the island? Five minutes, and you will know your way around. Everything you build on the way is yours to keep." [Show me] [I will find out myself]

**move.** "Stretch your legs." "Walk with {move} and look around with {look}." Hint: "Try a slow circle round the square." Done: "There you go."

**leap.** "Off the ground." "Hold {run} to run. Press {jump} to jump." Hint: "Run first, then jump. It carries you further." Done: "Light feet."

**meadow.** "A place of your own." "South of the square lies Lamplea, a meadow that shapes itself under your hands. Follow the trail to its gate." [Take me there] Hint: "The leaf on the map marks it." Done: "This is your world. Nobody can change it but you."

**strike.** "A friendly bout." "This Gloomkin came to spar, not to harm. Press {attack} three times." Hint: "Face it and step closer. You cannot lose here." Done: "Well struck. It enjoyed that."

**spark.** "Fire meets water." "A Lurker is full of Tide. Hit it, then use your skill with {skill} and watch the two elements clash." Hint: "If your skill is resting, wait for its ring to fill." Done, with the reaction's own name: "{Scald}! Every pair of elements does something different."

**trade.** "Better together." "Every companion brings an element. Leave yours on the foe, then change with {switch} and strike again." Hint: "The portraits at the side show who is ready." Done: "One lights the fuse, the next is the spark."

**tend.** "Move the earth." "Press {tend} to rise above the meadow, choose Lift and hold on the ground." Hint: "Changed your mind? {undo} takes back your last stroke." Done: "The ground remembers what you did."

**place.** "Set something down." "Open Things, choose a lantern and press where it should stand. Turn it with {turn}." Hint: "Everything here is free. Take the one you like." Done: "Already looks lived in."

**bring.** "Some company." "Open Bring and choose Company. Calm ones wander. Sparring ones fight back when you strike them. Set one on the grass." Hint: "Type a word at the top to search. Try slime." Done: "It seems to like it here."

**creator**, not connected. "The unfinished one." "This clay figure is The Creator. When an AI assistant is connected to your world, it builds here what you ask for. Nobody is connected now, and that is fine: you can bring everything yourself." [Meet The Creator] [Next] Done: "It will wait."
**creator**, connected: "The Creator works for {name}. Ask in {name}'s own app for a small pond, and watch the clay. Or go on; you can do it any time." [Next] Done: "You asked, it built. Undo is always there."
**creator**, test driver: the connected text with "Test driver" as the name.

**end.** "That is all you need." "Your meadow stays as you left it. Elder Wick is waiting outside the Warden Hall, and he has a lantern for you." [Take me to the village] [Stay here]

Returning: "Welcome back. We were at: {title}." Passed over: "We will leave that for another day." Ended: "All right. You can play it again from Settings." Settings row: "Tutorial" [Play from the start].

| | Keyboard and mouse | Pad | Touch |
|---|---|---|---|
| move / look | W A S D / the mouse | left stick / right stick | the left side / a drag on the right |
| run / jump | Shift / Space | B / A | push the stick to its edge / Jump |
| attack / skill | left click / E | X / Y | the sword / the round skill button |
| switch | 1 to 4 | the D-pad | a portrait |
| tend / undo / turn | I / Z / R | *Tend* in the pause menu / left stick press / Y | Tend / Undo / Turn |

**CHECK** each against `input.js` and `tend.js` in the build that ships. `tend.js` shows its own welcome card at the first tending; the step waits behind it, and its cottage counts for `place`.

### 6.4 Module

```js
// src/mechanics/tutorial/index.js, G.sys.tutorial       steps.js = data and text       card.js = the card       later.js = trade
init(ctx) -> bool   update(dt)   start({ fresh })   end()   skipStep()   resume()   status() -> { state, at, steps, waited }
step = { id, title, text(d), hint(d), good(d), when(env) -> bool, enter(s), test(s, dt) -> bool, leave(s), place: [x, z] | null }
```
It only listens and reads. Its actions are: put up and remove a guest, a map marker, teleport on the player's press, open a panel on the player's press. All cleaned up in `leave`, `end`, and at mode `title`. Budget: under 0.1 ms a frame, no allocation per frame, the DOM touched only on change.

## 7. Files, hooks, order

```
src/buildings/creator/  WORLD:   index.js  doc.js*  kinds.js*  bring.js  hand.js  creatures.js  mood.js
              CREATOR: objects.js*  starters.js*  tools.js*  draw.js  link.js  testdriver.js  figure.js  show.js  panel.js  looks.js  cuts.js*
src/mechanics/tutorial/ TUTORIAL: index.js  steps.js  card.js  later.js                        * pure: no three.js, no DOM, no G
```

Each hook is a few lines, made by the named builder right after re-reading the spot, and works unchanged when `G.sys.homemade` is missing. If the owner already added it, use theirs.

| # | File | Edit | By |
|---|---|---|---|
| C1 | `main.js`, after the home import | same `try`/`import()` with an 8 s limit for `./creator/index.js` → `G.sys.homemade`, then `./tutorial/index.js` → `G.sys.tutorial`; one `guard` line each in `frame` after `home` | WORLD, TUTORIAL |
| P8 | `home/plot.js`, `index.js` | `take(cleanSlice, { step })`: like `load`, but remembers the state before as one undo step (`remember(snap())`) instead of clearing, and returns `changeFrom`. `home.take(slice, { rect, label, stage })` validates, takes, follows; `stage: true` neither saves nor adds a step. This is MCP.md's `home.load(…)` | WORLD |
| P10 | `home/index.js` | `setUndo(router)`: `undo`/`redo` ask the router if set; `undoOwn`/`redoOwn` are today's functions. `apply` outside a stroke and `endStroke` emit `home:edit { label }` | WORLD |
| P2 | `home/plot.js` | the `items` op of MCP.md, water solved once | WORLD |
| P6, P11 | `home/plot.js` `cleanItem`, `carry` | own designs from 10000 through `itemOf`; optional seventh `size4`; `export const SIZES = [2, 8]`. `carry` must keep the seventh number, it drops it today | WORLD |
| P7, P12 | `home/decor.js` | `G.sys.homemade?.build(n)`; use `size4` for matrix, collider, seat and light | WORLD, after HOMES' first version |
| P13 | `home/tend.js` | `GROUPS` gets `company: 'Company'` only if Bring needs its own tab; a *Creator* button in `#lea-top` | WORLD |
| E1 | `enemies.js` `setAggro`; `combat.js` target choice, `damageEnemy`, start of `onEnemyKilled` | `_made` calm: never aggro, never aimed at, no damage. `_made` spar: aggro only from a blow. Killed `_made`: no reward, no `stats`, no `enemy:killed`; `creature:down` and the death look instead. *Measured* today: a summoned foe gives experience, a kill count and quest progress | WORLD |
| E3 | `combat.js` `damageHero` | it already has `minHp`: first line `if (G.sys.homemade && G.sys.homemade.bout) minHp = Math.max(minHp \|\| 0, 1);`, and after the hit `if (minHp && h.hp <= 1 && G.sys.homemade?.bout) G.sys.homemade.softLanding();`. `bout` is true only while a `_made` foe is fighting on the lot | WORLD |
| S1 | `anime/slimes.js` | `bring(x, z, { size })`, `dismiss(s)` | WORLD |
| V2 | `anime/villagers.js` | `registerFolk(id, F)`; `dressFolk` takes `sk.set.folk` when given | WORLD adds, CREATOR uses |
| V1 | `anime/costumes.js` `dress`, `vrmhero.js` `baseColours`, `createVrmHero` | read `sk.look \|\| HEROES[sk.id].model`; `opts.look`, `opts.set` kept on `sk`. This replaces `restyle` of MCP.md A6 | CREATOR |
| V3 | `anime/portraits.js` | `retake(heroId, sk)`; styled portraits are not written to `lumenreach.faces` | CREATOR |
| W1 | `world.js` | `G.env.show` for hours, weather, light in `PAINT`, fog and particles only | WORLD |
| U2, U4 | `audio.js` `computeWant`, ambience | `G.sys.homemade?.musicWant()` after boss and combat; bed from `G.env.show` | WORLD |
| I1 | `ui.js` | pause menu: *My world*, *The Creator*; settings: *Tutorial* | WORLD, CREATOR, TUTORIAL one line each |

**Budget** at default quality, on top of HOME.md's 120 draws and 1.5 ms: creatures 180 draws and 0.5 ms; own designs 24 draws and 60 k triangles; The Creator 8 draws and 0.1 ms; ghosts one draw per kind; panels no work when closed; a hand edit under 10 ms; a Creator change under 30 ms in any one frame, except house building; nothing drawn when the hero is over 90 m from the lot. No new download, at most 0.2 s more loading.

**Order.** 1. WORLD: `doc.js`, `run`, undo line, hooks P8, P10, guests. 2. In parallel: WORLD Bring, creatures, E1; CREATOR `tools.js`, driver, panel, show; TUTORIAL with steps up to `leap`, using `status()` for the rest. 3. CREATOR styling. 4. WORLD mood, sizes, scenes. 5. TUTORIAL complete run.
**If time runs short** cut in this order: scenes, villager looks, worn things, cuts beyond three, light presets. Never cut undo, the limits, the honest `closed` state, *Own look*, *End tutorial*.

**Safety.** All text by players or assistants through `cleanText` (40 characters, no control or direction marks) and `textContent`. No HTML, address, code, formula or file name in any record. Fixed lists for every kind, colour, place, tool. Every module file guarded, with its own `failed` flag, so one broken file costs one feature. Nothing here writes quests, inventory, levels, statistics, `G.time` or `G.env.weather`.

## 8. Done means

Test at `http://localhost:8765/index.html` in one own tab, closed afterwards; `window.__dbg.step(n)` in hidden tabs. Never port 8770. A test game there writes `lumenreach.save.v1` for that address only.

**WORLD**
- [ ] Enter from the pause menu and on foot, leave to the exact place; refused in combat, boss fight and room with the right words.
- [ ] Save compared before and after an hour's worth of building: quests, inventory, levels, kills, time and weather untouched; an old save opens; a new game starts empty and keeps the backup.
- [ ] Every entry of every tab can be brought, moved, turned, copied, removed, reloaded; search finds "lamp", "slime", "rain"; sizes scale collider and seat.
- [ ] 60 mixed edits by hand and bundle, all undone and redone: both documents identical text at each end.
- [ ] 24 creatures: calm ones cannot be hit or hit; spar ones fight and get up; the soft landing works; a kill gives nothing (compare the save); none leaves the lot; all gone outside and back on return.
- [ ] Each limit reached by hand and by bundle shows its message and changes nothing. Budget numbers written down on a quiet machine.
- [ ] Damaged, oversized and newer `homemade`, full storage: play goes on. With `init` forced to throw, home and game work as before.
- [ ] Mouse, pad and touch at 390 × 844, 733 × 773, 1920 × 1080; nothing bottom centre but the tending bar.

**CREATOR**
- [ ] Without a server: `closed`, light dark, no polling, no console error, no address, and one press to Bring.
- [ ] `?driver=1` works only on local names, carries the TEST ribbon everywhere, and `__driver.all()` passes, hostile and broken events included.
- [ ] Plan ghosts match the later result; growing takes at most 5 s and ends with exactly the event's documents, also when interrupted at each stage; one undo removes all of it.
- [ ] The list is right for every kind of change and written by the game.
- [ ] Colours on all four heroes, each cut on each body it is offered for, worn things while running, gliding and fighting; seen from the front, side and back.
- [ ] *Own look* at once; a forced failure keeps the body; ten restyles do not grow `renderer.info.memory`; `HEROES` unchanged; friends see the standard look; portrait follows.
- [ ] Longest frame while restyling written down.

**TUTORIAL**
- [ ] A new player finishes in 4 to 7 minutes with mouse, pad and touch, without outside help.
- [ ] Every step: done by real play, skipped, left alone for 45 s, and with its module missing. It never blocks.
- [ ] Reload in each step resumes there; *End* at each step cleans up guest, marker and card; Settings starts it again; an old save is left alone.
- [ ] Starting the story in the middle works, and the quest log is the same as without the tutorial.
- [ ] After Niv joins, `trade` is offered once; not after *End tutorial*.
- [ ] The card covers no control at the three sizes above, in play and in tending. All text fits at 390 px.
