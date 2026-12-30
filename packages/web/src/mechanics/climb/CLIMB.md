# Walls, roofs and edges (src/climb)

Everything built has a real height. Feet pass over what is lower, stand on what carries them, and hands take the rest.

| What stands ahead | What happens |
|---|---|
| up to 0.45 m (a stair, a kerb) | feet step onto it |
| up to 1.45 m, a wall, fence, hedge or rock | a run vaults over it, or onto it when it is thicker than 1 m |
| up to 1.45 m, furniture, wells, stalls | only a jump gets on it, so nobody hops onto a table by accident |
| edge within 2 m of the feet, in a jump | the hands catch it: on forward or Space pulls up, back or X lets go, sideways moves along |
| higher | jump at it and climb, with stamina; Space leaps, back and Space kicks off |
| `smooth` (palace pillars, poles) | "Too smooth to climb.", unless the edge itself is in reach |
| trees, people | not climbed |

Riding: a Cat Horse jumps over things and does not climb. Creature shapes the same. With something in the arms only the run
over low things works. Monsters and animals keep walking round every solid: they call `world.resolveCircle` without a height.

A roof with a ridge ends flush with the wall at its gables: an overhang there is a flat ceiling for whoever climbs the gable.

## Files

- `solids.js` the shapes and all questions about them (pure, also used by the server). The top of the file explains a solid.
  A ramp is a box with `tilt` and `thick`: it is walked up and down, and one can stand under its high end.
- `moves.js` vault, hang, pull, wall (pure). Numbers are in `CLIMB`. `poses.js` holds the body shapes.
- `index.js` the hooks for player.js: `P.climb.step`, `P.climb.late`, `P.stepUp`.
- `referee.js` the server's check of every position: over a wall is fine, through it is not. `static.js` is made by a tool, see below.
- `check.mjs` plays the rules in node: `node src/mechanics/climb/check.mjs`.

## Adding something solid

- Island (world.js): `addStaticBox(x, z, width, depth, yaw, height, kind)`, `addStaticCircle(x, z, r, height, kind)`; `addTop(...)` for a roof.
  A height may also be `{ y, lo, h, ridge: 'x' | 'z', rise, dome }`. Then write `static.js` again: in the game's console
  `JSON.stringify(G.sys.climb.bake())`, one row per solid.
- Home: `add.box(..., ref, { lo, top, kind })` in a module's `colliders`. Catalogue things get theirs from `topOf` in home/rules.js.
- A module of its own: `addSource({ near(x, z, r, visit) { ... visit(solid) } })`, solids made with `box` and `round` from `climb/index.js`.
  Its `world.setExtraColliders` or obstacle entry stays, for monsters.
- `world.addObstacle({ x, z, r, h })`: with h one can stand on it.
