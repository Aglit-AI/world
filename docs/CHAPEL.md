# The Church of the Kept Light

A small church outside the north gate of Dwampville, and Matt Ryan, who looks after it. The custom is our own: a small light burns for everybody
who is on the road, and nobody lets the great lamp go out. It uses no sign, prayer or text of any real religion. Matt gives no tasks, sells nothing and heals nobody.

| What | Where |
| --- | --- |
| Place, sizes, walls, bell hours (pure numbers, also for the server) | `src/worlds/dwamptopia/settlements/chapel/plan.js` |
| The building | `src/worlds/dwamptopia/settlements/chapel/model.js` (a kind of `anime/env/village.js`), put down by `raise.js` from `world.js` |
| Windows and the colours they throw on the floor | `src/worlds/dwamptopia/settlements/chapel/glass.js` |
| Bell, rope, greeting | `src/worlds/dwamptopia/settlements/chapel/index.js` |
| Matt: day, lines, how he talks | `src/worlds/dwamptopia/settlements/chapel/matt.js` (one of the folk, see `FOLK.md`) |
| Matt: body | `src/characters/folk/looks-chapel.js` |

- **Walls:** `SOLIDS` in `plan.js` is the only list. The world, climbing and the server (`climb/referee.js`) all read it, so change sizes there.
- **Bell:** five strokes at 7:00, seven at 19:00, and one more that Matt cannot help. It follows the shared clock, so nothing is sent. It sounds in G, the key of the village song, through `soundAt`, and only in free play: silent in a talk, a menu or a fight, never late after a jump of the clock.
- **Light on the floor:** no extra lamp. A shader looks back along the sun and asks which pane it meets. Clouds and night dim it.
- **Through the door:** `doorWay()` leads somebody who fell behind his day round the door posts, not into the wall.
- **Check:** `node src/worlds/dwamptopia/settlements/chapel/check.mjs`.
