# Hours: the ringers' powers

Owner: `src/worlds/dwamptopia/adventure/hours/`. The people of Dwampville keep time by bells and light. A ringer knows that an hour is only a sound and a
flame, and that both can be handled with care. Everything here is our own: names, looks, sounds, rules and yards.

One tool, the **hour bell**, and one store, the **hour candle** (100 marks of wax). `.` takes the bell out, `.` again changes
the power, click or `F` uses it, `.` a third time puts it away. On a phone: one square button takes it out and
changes the power, a second uses it where you look. Before anything happens the ground shows what will happen.

| Power | What it does | For | Built |
|---|---|---|---|
| **Long Note** | A ring drawn as sheet music. Things inside run on slow time; the ringer and every other person do not. | reaching, fighting, timing | yes |
| **Kept Moment** | Folds the last four seconds of a thing into a paper lantern. Hung elsewhere, a paper double does those seconds once more, forwards, and carries whoever stands on it. | moving, solving, building | yes |
| **Fair Wind** | Two things are tied by a ribbon; the wind takes haste from one and gives it to the other. The sum never changes. | solving | later |
| **Small Day** | A patch as wide as a cartwheel lives through one whole day in ten breaths: dew, frost, bloom, dry ground. | building, growing | later |

## Long Note
- Radius 5.5 m, up to 16 m away. Full for 4 s, then the sound dies away over 2.5 s and speed comes back gently, never at once.
- A sound is carried by the wind: the ring drifts slowly. The preview shows where it begins and where it ends.
- Slow time is a slow clock, not a brake: a thing keeps its real speed and has it back when the note ends. Nothing is stored up.
- A bell that rings inside a Long Note also sounds longer.
- Look: five thin staff lines in teal ink round the ground, notes drifting downwind. Sound: one low bell with a long tail.

## Kept Moment
- Aim at something that has just moved. Its last four seconds appear as a row of small dark lanterns, the path it will walk.
- Use: the moment is kept. The thing itself goes on as if nothing happened. Look where it should begin (up is higher),
  wheel for nearer or further, `Q`/`E` to turn it, use: hung.
- The double unfolds for a breath, plays its moment **forwards, once**, waits a breath, and folds up and floats away.
- It is solid to things and can be stood on. It never pushes people, so nobody can be shut in.
- Look: white paper with red brush lines and a candle inside. Sound: paper, then a small chime.

## Cost and rest
Each use burns 45 wax. Wax comes back at 5 a second. After a use the bell hums for 2.5 s. A kept moment lasts 45 s in the hand.

## Rules in the shared world (referee.js; the same code runs alone)
- The game asks, the server decides. It moves the yards itself and records every path itself: a player never sends a path.
- One note and one double for each player, eight doubles in a world, both only within reach of where the server sees the player.
- People are never slowed, moved or held.
- Somebody else's invention is touched only when its owner has said yes (`Shift .` with the bell out, off at first) and nobody else sits in it.
  Loose parts by the workbench belong to nobody and are open to all.
- Monsters walk at under half speed for 2.5 s, then shrug off every note for 14 s. Big ones lose a quarter for 1.2 s, bosses a
  tenth for 0.8 s. Attacks keep their timing, so parrying stays fair.

## Six yards
Old practice yards of the ringers. Each has a sleeping bell; make it sound any way you like: by hand, or with anything heavy.

| Yard | Where | What is there | Some ways |
|---|---|---|---|
| Halfway Hoist | meadow | A board that rises only half as high as the bell | hang its rise at your feet at the top; let its double knock the bell from below |
| Hasty Cart | meadow | A door that is open while something stands on the plate; a cart crosses it too fast | a long note on the plate; a double of the cart; roll the stone there |
| Falling Stair | marsh | Slabs drop through a gap | slow them and climb over; drop a double on the bell |
| Giddy Wheel | badlands | Boards on a wheel too quick to ride | slow it and ride; hang a board's round beside the bell |
| Stray Clapper | crown | A clapper swings beside its bell, never on it | hang its swing further over |
| Two Tongues | highlands | Two bells that must sound together | make the first sound longer; let a double ring one; bring a friend |

A yard pays each helper once. The save remembers it.

## Files
`rules.js` numbers and small sums · `yards.js` the six yards as data · `clock.js` slow bodies, paths and doubles on
`src/worlds/dwamptopia/equipment/invent/physics.js` · `referee.js` who may do what, for the server and for playing alone · `index.js` the game's side ·
`look.js` how it looks · `sound.js` how it sounds · `server/hourscheck.mjs` pretend players.
