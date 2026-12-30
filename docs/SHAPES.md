# Being a creature (src/worlds/dwamptopia/creatures/shapes/)

A player can be a creature instead of a hero, alone and in a shared world. Only what is seen and heard changes: the hero stays underneath, with their own speed, stamina, reach and damage, so no creature is stronger than another and the server's limits stay as they are.

- **Choosing one:** on the title under the four heroes, or Heroes menu. The page shows the creature live; "Your hero" at the top of the list goes back.
- **Saved** with the journey as `G.world.shape`: `null`, or `{ s: id, k? }` with a slime's look in `k`.
- **On a Cat Horse** the hero shows until they get off.

## Files

| File | What it does |
|---|---|
| `ids.js` | the known ids and the one check for a choice (pure, the server uses it) |
| `kinds.js` | one entry per creature: figure, size, camera, width, turning, motions, sounds |
| `avatar.js` | one worn creature: loads the figure, follows a state, times the motions to the hero's hits |
| `wolf.js`, `slime.js` | Veyrhowl and the slimes |
| `limbs.js` | moves every figure made of pivoting parts; `wild.js`, `monster.js` and `wallow.js` bring the figures |
| `index.js` | my creature, my friends' creatures, saving, telling the others |
| `picker.js` | the page |
| `relay.js` | the server's side; `node src/worlds/dwamptopia/creatures/shapes/check.mjs PORT` checks it |

## A new creature

1. Add its id at the end of its row in `ids.js`. Ids are saved, so never rename one.
2. Add its entry in `kinds.js`, at the same place in the order.
3. If its figure has a body, head, legs, tail or wings that pivot, hand them to `limbed()` and it can already walk, jump, swim, climb, glide and fight.
