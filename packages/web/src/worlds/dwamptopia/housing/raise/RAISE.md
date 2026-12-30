# Quick building (src/raise)

Walls, floors, ramps and roofs that stand the moment one places them. They snap to a grid and are solid; nothing here rolls or falls over
by itself. For loose machines see `src/worlds/dwamptopia/equipment/invent/`, for the homestead's houses `src/worlds/dwamptopia/housing/home/`, for village projects `src/worlds/dwamptopia/settlements/village/`.

## Playing

`U` or the Raise button opens and closes it. While it is open: `1` wall, `2` floor, `3` ramp, `4` roof, `R` turn, `X` take down the piece
one looks at, click to place, hold to go on placing while running. `T` changes between wood, stone and iron. `E` mends the piece one looks at.
`F` opens a gap: while it is held the cell of the wall or floor one looks at is marked, letting go opens it, or closes it again. Looking up
builds a storey higher. On a phone all of these lie on the thumb pad and Attack places.

Running with a ramp chosen, one climbs one's own ramps: the next one goes to the top end of the one underfoot.

## Rules

- A cell is 4 x 4 m, a storey 3 m, heights are whole quarter metres. A new building takes its height from the ground, the next pieces from it.
- A piece needs the ground, or an edge in common with another piece. When a piece goes, everything that no longer leads to the ground
  falls after it, one step at a time.
- Walls and floors are 3 x 3 cells; up to six can be open. One column open two cells high is a doorway and gets a door, higher or wider is an
  arch, above the ground it is a window. People push a door open, animals and monsters do not.
- A new piece has 40 % of its health and grows to all of it: wood 120 in 4 s, stone 240 in 10 s, iron 400 in 20 s. Mending costs 1 and gives half back.
- Everybody has 120 wood, 72 stone and 36 iron; a piece costs 2. This stock pays first; of 100 seconds, 20, 12 and 6 come back.
  When the wood in it is used up, `wood` from the bag pays (`MATS.item`): the game says that there is some (`b: 1`), the room answers and collects it
  once a second as `paid`, numbered like a reward. Nobody checks the bag itself, as with gifts to a village. At the homestead building is free. Taking down one's own piece gives its material back, less the damage.
- Limits: 400 pieces for one player, 500 in a square of 48 m, 2500 in a world, 9 a second, 13 m away.
- Kept free: the village square and lanes, quest places, camps, yards, the space where somebody stands. On the homestead also the gate, houses, water and furniture.
- In the open world pieces fall apart after 10 minutes with nobody within 60 m. On the homestead and in a player village they stay.
- In a player village only who may build there can place, break or take down.
- A monster's attack meets the pieces in its way when its wind-up is over: 20 health, elites 40, bosses 80. Homes and villages are left alone.
  Its blows do not reach a hero behind a wall.
- One's own blows do not hurt one's own pieces. Who is shut in can break any wall, three times as fast.
- When the ground under a piece is dug away or heaped over it, it breaks.

## Files

- `rules.js` what a piece is, costs, limits, shapes, where one may stand. `grid.js` the pieces by place, and what holds what. Both pure.
- `referee.js` decides everything. The server has one for each room (`server/raise.mjs`), the browser one for playing alone and one for the homestead. The messages are at its top.
- `index.js` the mode, the aim, the pieces of all three referees in one grid. `look.js` models and drawing, `ui.js`, `sound.js`.
- `node server/raisecheck.mjs` checks the rules.

A client never says what a blow did: the server takes the blow from the fight (`SAY.act`) and finds the piece itself. The same with monsters: from the attack the room has accepted (`relayFoe`).
A piece one places is shown at once and taken back if the server says no.

## For other modules (`G.sys.raise`)

- `solidsNear(x, z, r)`: `[{ id, box: [hx, hy, hz], p: [x, y, z], q: [x, y, z, w] }]`, ids stay while the piece stands. `rev` changes with every change.
- `shields(x, z, p)`: does a wall stand between a blow from (x, z) and feet at p?
- `raisedAt(x, z, r)`: does anything stand there? `topAt(x, z, y)`, `pieceAt(x, y, z)`, `isOn()`. Event `raise:gone { id, x, y, z }`.
- `rules.js piecesNear(rows, x, z, r)`: the same for stored rows, also on the server.

## Not there yet

Stone and iron from the bag: they are not things one gathers yet. An `item` in `MATS` is all it takes.
Guests at a homestead do not see its pieces.
