# Inventions

Players carry loose parts, peg them together and get machines that really move: carts, rafts, flyers, cranes and sillier things. Code: `src/worlds/dwamptopia/equipment/invent/`.

## Playing it

* **Loose parts** lie beside the workbench in Dwampville: a deck, slime wheels, lid wheels, a bell-pull seat, bellows and a sky lantern. They belong to nobody. Pick one up with `F` and bring it near another part: a bright outline shows where it goes, `F` or a tap of attack pegs it on. What you pick up or build on is yours; a new one is laid out after a while.
* **The stand**: from the first peg on, an invention stands still, straight and a hand above the ground, whatever hangs on it. `X` (or the Let go button) sets it down on its wheels; `X` again while building puts it back. Parts come off only on the stand. Sitting down at a bell-pull lets go too.
* A **ready-made cart** stands beside the parts. Anybody may drive it, nobody can take it apart, and it returns to its place when it is left far away. The workshop can build the same one.
* The **workshop** opens with the Invent button in the top row, with `8`, at the workbench beside Dwampville, or from Try things. Everybody owns enough parts for a cart, a raft or a small flyer; more are made from materials.
* A part goes into the hero's **arms**, like anything else one carries (`src/carry`). Chalk lines show where it would sit; little chalk crosses are free peg holes.
  `F` pegs it on, `E` turns it, `Q` uses another of its own holes, `Shift` picks the next hole, holding attack throws it, `X` drops it. Wheels look for the sides of a deck first, seats and lanterns for the top.
* On the stand, `F` at a part takes it off its peg and `Z` undoes. Saved inventions can be built again anywhere; missing parts are made from materials.
* The **bell-pull seat** drives: `W S` go, `A D` steer, `Space` and `Shift` up and down (lanterns, winches), hold attack to turn a tune table, `E` rings the bell (a winch's bell takes hold or lets go). Benches carry company.
* **Lamp oil** runs out and fills again by itself, faster beside a lit Waylamp. Wick jars hold more.
* On a touch screen the same things are buttons at the right.

## Files

| File | What it is |
|---|---|
| `physics.js` | The solver: boxes, cylinders and balls, ground, walls, water, joints, sleep. Fixed steps of 1/60 s. No library. Pure |
| `parts.js` | The parts, their holes, costs and forces, and every limit. Pure |
| `design.js` | An invention as rows of whole numbers, and the only code that reads or changes one. Pure |
| `machine.js` | A design brought to life: bodies, motors, bellows, lanterns, oil. Pure |
| `referee.js` | Who may build, sit, move and take apart what. Runs on the server and in a game played alone. Pure |
| `index.js` | The game side: hands, seats, the hero on and beside an invention, sending and showing |
| `bag.js` | What the save keeps (`G.world.invent`): owned parts, saved and put-away inventions |
| `yard.js` | The loose parts and the ready-made cart beside the workbench |
| `look.js`, `sound.js`, `panel.js`, `bench.js` | Figures and chalk, noises, the workshop page, the workbench |
| `plans.js` | Three inventions to begin with |

## For other modules

`G.sys.invent.each(fn)` calls `fn(machine, id, thing)` for every invention. `machine.all` holds its bodies: `b.x` place, `b.q` turn, `b.v` and `b.w` speeds (call `b.turn()` after setting a turn), and `b.rate`, how fast the body's own clock runs (1 or unset is ordinary time). Only the player at `thing.m` moves it. `machine.poses()` is a row to record. The time powers in `src/worlds/dwamptopia/adventure/hours/` use this.

`G.sys.invent.takesX()` says whether `X` means Let go right now; other uses of `X` stand back then. Quick-built pieces (`G.sys.raise.solidsNear`, `src/worlds/dwamptopia/housing/raise/`) are solid for inventions: they stand on floors, roll up ramps and stop at walls. A wheel over a piece touches only its top (`rungs` in `physics.js`), so seams between pieces do not stop it, and slimes push harder uphill (`dig` in `machine.js`).

## Rules worth knowing

* **A loose part is an invention with one part.** There is no second kind of thing.
* **One player moves each invention** (its *mover*): the driver, else its owner, else who is nearest. Others see it 130 ms late.
* **On the stand** is `h: 1` in the referee and `it.h` in the game: its mover keeps it asleep (`lift` in `index.js`) and it is never driven.
* **A design is only numbers**, nine per part, checked row by row in `design.js`. Never add text, names, addresses or code to it.
* **Parts are never lost.** A part in the world still counts as owned; free parts are owned minus used. Taking somebody's loose part makes it yours.
* A new part goes at the **end** of the list in `parts.js`: its number is what is saved and sent.
* Limits are in `LIMIT` in `parts.js`: 24 parts and 12 moving pieces each; per player 3 inventions, 6 loose parts and 48 parts in all; per world 24 and 160.
* After ten minutes with nobody near, or when its owner leaves, an invention is put away and can be built again from the workshop.
* Ours alone: ash wood, brass, paper lanterns, bells and slimes. No parts, looks, names or controls from other games.

## Checks

`node src/worlds/dwamptopia/equipment/invent/check.mjs` (physics and designs) and `node server/inventcheck.mjs` (the rules, with pretend players).
