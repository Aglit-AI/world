# Inventions

Players carry loose parts, peg them together and get machines that really move: carts, rafts, flyers, cranes and sillier things. Code: `src/invent/`.

## Playing it

* The **workshop** opens with `8`, at the workbench beside Lanternrest, or from Try things. Everybody owns enough parts for a cart, a raft or a small flyer; more are made from materials.
* A part goes into the hero's **arms**, like anything else one carries (`src/carry`). Chalk lines show where it would sit; little chalk crosses are free peg holes.
  `F` pegs it on, `E` turns it, `Q` uses another of its own holes, `Shift` picks the next hole, attack throws it, `X` drops it.
* While building, `F` at a part takes it off its peg and `Z` undoes. Saved inventions can be built again anywhere; missing parts are made from materials.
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
| `look.js`, `sound.js`, `panel.js`, `bench.js` | Figures and chalk, noises, the workshop page, the workbench |
| `plans.js` | Three inventions to begin with |

## Rules worth knowing

* **A loose part is an invention with one part.** There is no second kind of thing.
* **One player moves each invention** (its *mover*): the driver, else its owner, else who is nearest. Others see it 130 ms late.
* **A design is only numbers**, nine per part, checked row by row in `design.js`. Never add text, names, addresses or code to it.
* **Parts are never lost.** A part in the world still counts as owned; free parts are owned minus used. Taking somebody's loose part makes it yours.
* A new part goes at the **end** of the list in `parts.js`: its number is what is saved and sent.
* Limits are in `LIMIT` in `parts.js`: 24 parts and 12 moving pieces each; per player 3 inventions, 6 loose parts and 48 parts in all; per world 24 and 160.
* After ten minutes with nobody near, or when its owner leaves, an invention is put away and can be built again from the workshop.
* Ours alone: ash wood, brass, paper lanterns, bells and slimes. No parts, looks, names or controls from other games.

## Checks

`node src/invent/check.mjs` (physics and designs) and `node server/inventcheck.mjs` (the rules, with pretend players).
