# Crossing the sea

Two ways over water, both decided by the server and open to everybody.

- **Petalskiff** (key **9**, or the boat button on a touch screen): at a shore it calls a boat, beside one it steps aboard, aboard it steps off.
  Four seats; the first aboard has the helm. Steer with the movement keys, stick or gamepad, sprint for full sail. The next one aboard takes over when the helm leaves.
  Stepping off looks for dry ground within 9.5 m, then ice, then water one can stand in. Far from all of them the hero climbs over the side and swims.
- **Glasstide** (key **-**, or the crystal button): turns up to 10 m of water in front of the hero to ice. It cracks after 12.5 s, or early under a fourth person, and melts 2.5 s later.
  A swimmer under new ice is lifted onto it.

A hero who tires in the water wakes on the last dry spot, as before (`drown()` in player.js). Nothing is lost.

| File | What |
|---|---|
| `rules.js` | every number, and the questions about water: where a boat floats, where ice may be, where one can land. Shared with the server |
| `referee.js` | who sails, who is aboard, what is frozen. The server loads it; a player alone runs the same code in the browser. The messages are listed at its top |
| `index.js` | asks, steers, draws the answers, keys and buttons |
| `boat.js`, `water.js`, `ice.js`, `sound.js` | the boat, its wake and the swells, the ice, all sounds, made in code |
| `islets.js` | Tuffet Rock and Kettle Islet: bench, lantern post and the Tidecup. Ground, names and chests are in `data.js` |

**Heights.** The sea is at 0. Land and water are only ever asked through `heightAt` and `inWorld`, so new islands need no change here. A channel to sail needs 0.7 m of water and about 6 m of width.

**Hooks for others.** `player.floors`: functions `(x, z, y) -> height` a hero can stand on. `player.deck`: `{ x, y, z, yaw }` pins the hero to a seat.
On the server `room.decks`: functions `(x, z) -> boolean`, places over deep water where standing is allowed. Without one of these, ice or a seat, the server sends back anybody who stands on deep water.

Check: `node server/seacheck.mjs 8791`. Try it: `F9`, then "Go to the shore".
