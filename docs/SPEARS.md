# Spears

A spear is the longest and the narrowest weapon. Every hero may carry one; their skill and burst stay their own.

| You do | It does |
| --- | --- |
| Attack | Three long thrusts, then a leap that comes down on the point |
| Attack right after **R** | A guarded poke: short, and safe for a moment |
| Hold attack | A run of 7 m behind the lowered point |
| **`` ` ``** (above Tab), or the thumb button | Throws the spear. It sticks in the ground or in what it hit |
| The same again, or attack | Pulls it back into the hand, through whatever is between |

A spear that is left behind comes back by itself after 20 s or 26 m. Changing hero or weapon brings it back at once.

Four spears: Reedpoint (the gift of the first hunt, see `TRAPPING.md`), Lanternpike, Thornlance and Tideneedle. All are made on the crafting page.

## Files

| File | What |
| --- | --- |
| `src/worlds/dwamptopia/equipment/spears/rules.js` | Every number: moves, spears, looks, prices. The game and the server read the same file |
| `src/worlds/dwamptopia/equipment/spears/poses.js` | How a body moves. `level()` works out the wrist, so the shaft stays straight |
| `src/worlds/dwamptopia/equipment/spears/look.js` | The four models |
| `src/worlds/dwamptopia/equipment/spears/index.js` | Throwing, sticking, pulling back, for yourself and for others |

## Rules

- `combat.js` asks `spears.move(kind)` before each attack. All damage goes through `combat.js`, so the limits of the server hold.
- A throw and a pull are charged attacks with their own number (`ALT.i`). The server allows the reach and strength of the strongest of them, never more.
- Others see the throw from the same message; the call back says where the spear was.

Check it with `node server/spearcheck.mjs`.
