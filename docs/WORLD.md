# The wide world

Ten thousand years from now. The first island, Lumenreach, turns out to be one island of many: the continents of the old world, broken into shards and drifted apart, with sea in every crack.

## The story of the line

The sky cracked once. The crack ran round the whole world, through sea and land, and the lands on both sides began to slide away from each other. What stopped them was the sky itself: it dripped into the crack, cooled, and held. Those drops are the arches of **the Mend**, a line of leaning stone stitches that stands in the sea from the north ice to the south ice. Sailors pass between the stitches. They say you should never count them, because the world might notice how few there are.

## Size and coordinates

- Metres, `+x` east, `+z` south. One degree of the old map is 30 m (`M_PER_DEG`). The whole map is about 12 100 by 5 400 m (`WORLD_BOX`).
- **Lumenreach keeps its square, x and z from -600 to 600, to the centimetre.** Its heights, camps, homes, buildings and saves are untouched: `src/core.js` answers inside the square as before and asks `TERRAIN.far` only outside it.
- Positions on the wire take 24 bits for x and z (protocol 3), 2 cm steps as before.

## Sea level and limits

- **The sea is at height 0** (`C.SEA_LEVEL`), everywhere. The bed of the open sea is 16 m down; shores slope up to it.
- **Where a hero or a boat may be:** the island's square, and the open sea around it, two boxes that overlap (`OPEN` in `lands.js`): x -2330 to 640 with z -1010 to 900, and x -640 to 2160 with z -900 to 900. Ask `inWorld(x, z, pad)`, never compare with 600: the boxes grow when a land opens.
- Beyond them stands the Hem Fog. The browser stops a hero 3 m inside the edge; the server refuses positions closer than 2 m to it.
- The wire could carry places up to 167 km away and heights up to 655 m, so it sets no limit of its own.
- From the island's beaches it is about 1 000 m of sea to either new shore. The Mend crosses the western half near x -905, with room for a boat between the feet of its arches.

## Threadgates: how one gets there

`src/earth/gates.js`: a gate on the village square, one in Waxwick, one in Drumleaf. Using one opens the map of the whole world; its "Travel to" buttons work from anywhere, map key included. The journey is `move/teleport.js`, and the server checks it like any other. A land that opens gets a gate in `GATES`.

## Plots: a whole land, shaped in another folder

`src/earth/plots.js` lets a folder bring a complete land: a box of the map in which its own function alone decides the ground, shore included. Round the box the wild ground sinks into the sea. A plot is one object, in the land's own metres (`u` east, `v` south, measured from `x, z`):

| Field | What it is |
|---|---|
| `id, name, line` | the land: key, name, one sentence for the map |
| `x, z, u0, u1, v0, v1` | where `u = v = 0` lies in the world, and the box |
| `height(u, v)` | metres above the sea, -16 at the edge of the box. Pure: no time, no `Math.random`, no three.js, because the server asks it too |
| `places` | `{ id, kind: 'town', 'mark' or 'wild', name, subtitle, u, v, r }`; ids start with a prefix of their own |
| `paths` | trodden earth, `[[[u, v], ...], ...]` |
| `gate` | `{ u, v, yaw }`, the Threadgate on level ground; people step out 2.6 m in front (`yaw` 0 looks south) |
| `look` | colours, as in `looks.js` |
| `strait` | optional box `{ x0, z0, x1, z1 }` of clear sea that joins it to the rest, for boats |
| `load` | `() => import('./folder/index.js')`, which gives `init(ctx, plot)` and `update(dt, p, night, ground)` |

Joining takes two lines in `plots.js`: the import and the name in `LIST`. That opens the fog, lets the server accept heroes there, sets the gate and puts the button and the places on the map.

**Quillrise** (`src/worlds/dwamptopia/geography/lands/quillrise/`) is the first: `x: -4000, z: -1800` on the old west coast of Windlea, box -90 to 1560 by -520 to 520, strait `{ x0: -2560, z0: -1290, x1: -2200, z1: -950 }`. Its height is `land.js`, what is built `blocks.js` (walls) and `tower.js`, `plaza.js`, `places.js` (looks), its wood `trees.js`, its camps, chests and animals `life.js`. Test it with `node src/worlds/dwamptopia/geography/lands/quillrise/check.mjs`.

## One function for the ground

`src/worlds/dwamptopia/geography/lands/` is plain data and arithmetic, with no three.js in these three files, so browser and server get the same numbers:

- `outlines.js`: the old coasts, outlines written by hand from general geography as longitude and latitude, rough on purpose. No data set was copied.
- `lands.js`: which coasts make which land, how far it drifted, its name, the open sea, places, level ground and paths.
- `shape.js`: breaks the coasts into shards about 330 m wide, turns and pushes each one, and lays each land's own relief on top.

`heightAt`, `slopeAt`, `biomeAt`, `biomeWeights` and `inWorld` work everywhere. The six region ids stay as they are; a land borrows the nearest one for footsteps, haze and weather, and brings its own colours.

## Open and closed

| Land | Old coast | State |
|---|---|---|
| Lumenreach | the first island | open |
| Honeystone | Africa, Madagascar | first shores open |
| Rainmantle | South America | first shores open |
| Quillrise | none, a whole land off Windlea's west coast | open |
| Windlea | North America | closed |
| Cloverholm | Europe, Asia, Britain, Japan | closed |
| The Farsteps | the islands south-east of Asia, New Zealand | closed |
| Rustwater | Australia | closed |
| Northhem | Greenland | closed |
| Southhem | Antarctica | closed |

A closed land is not empty land with a sign. It lies behind **the Hem Fog**, a bank of cloud on the sea that turns boats and swimmers round, and on the map it is only a chalk outline on bare cloth, not sewn on yet. To open one: give it a relief, colours, plants, a settlement, creatures and a landmark, then widen `OPEN` in `lands.js`.

## Loading by area

- Ground is made in squares of 240 m with 4 m cells, on first use. At most 150 squares are kept; the ones used longest ago are forgotten.
- The picture near the player comes from a window of those squares that moves along. Squares outside it give their memory back.
- Work is spread over frames, so arriving at a new shore does not stop the picture.

## Boats and ice

`src/worlds/dwamptopia/geography/sailing/` (SEA.md) owns skiffs and freezing. It asks for land and water only through the functions above, so new lands need no change there.

Check: `node server/earthcheck.mjs`. A skiff at a calm sail takes about two minutes to Waxwick; a hero alone walks to Drumleaf over ice in a little over three.

## Measured (23 December, 1280 by 720, high quality, one desktop Mac)

| Where | Pictures a second | Graphics time | Draw calls | Triangles |
|---|---|---|---|---|
| Village, wide world left out, 60 s after loading | 60 | 15.2 ms | 795 | 2.3 M |
| Village, with it | 60 | 15.3 ms | 866 | 2.5 M |
| Six places in Honeystone and Rainmantle | 60 | 9.9 to 11.7 ms | 118 to 331 | 0.9 to 1.2 M |

- On the first island the wide world costs about 70 draw calls, 0.2 M triangles and 1 MB of shapes. The memory of the page is the same within the noise.
- In the first 40 seconds after loading the village runs at 28 to 46 pictures a second, with or without the wide world.
- A tour of both lands and back: never more than 150 squares of ground are kept, and the far ground is given back 40 s after coming home. Phones are not measured yet.
