# Building together (team Builders)

Anyone in a world can shape the start area together, straight from the game. Later each player gets a calm homestead of their own,
and groups grow villages on free land. Everything here is our own design: the genre is the reference, never names, characters,
items, screens, art or sounds of other games.

Code: `src/build/` (client), `server/build.mjs` (checks and saving), `tools/map-default.mjs` (the default map). Other teams' files
get only small hooks, agreed in TEAMS.md.

## 0. What works now (2026-12-22; replaces what older parts say)

**Start.** The labelled button **Shape land** in the top row of the normal screen (mouse, touch) or **G**. It opens the home's tool
bar over the 80 × 80 m around you: Raise, Lower, Flatten, Smooth, Ramp, Paint ground, Path, Water, Stream, Waterfall, Plant, Place,
Restore, with Undo and Redo in words. A preview shows every change before it is made. On your own lot the same button opens the
home tools. A hint tells a new player once.

**Keys.** `G` Shape land, `=` House: away from home it brings the hero there, at home it opens the building tools. Both are shown on
the button. The same key or Esc closes the tools; inside, the other one changes to its tools. Number keys (and the letters shown on
the tools) choose a tool, Shift with a number one of its kinds, `[` and `]` the size, `Z` undoes. Nothing happens while somebody types.

**On a phone** (upright up to 760 px wide, sideways up to 480 px high; the conditions of `src/touch.css`): Done, Undo and Redo at the
top, four tools and More by the thumb, the size and the kinds of the tool in hand above or beside them. More opens a drawer with every
tool in groups; a tool with a list (Plant, Place, Furnish, Refit) shows it there too. One finger uses the tool, two move, turn and zoom.
The view moves so that the shaped spot stays in the free part of the screen, and a touch on the land closes the drawer. A tool describes
itself for this with `short`, `turns`, `asks`, `shut` and `choice` (`registerTool` in `src/home/tend.js`).

**Where.** The six tiles of the start area and all open land of the first island: `src/build/area.js` lays a grid of 297 further
60 × 72 m tiles over it (numbers from 100). A tile is only made when somebody shapes it, at most 24 in one world. Houses, lanes,
shores, quest places, temples and gather spots are kept as they are (`keepFor`). The tool bar follows the pointer over the edge of
a tile, and the shared edge of two tiles always moves together, so there are no cracks. The wide world beyond the first island is
not shapeable.

**Files.** `area.js` the grid · `map.js` tiles, checks, undo, load and save · `ground.js` land, water and falls; lawn and wild plants
follow · `things.js` plants and things · `tools.js` Plant and Place · `ui.js` the word buttons and one-time hints · `index.js` ties
them to the game · `server/build.mjs` checks and passes on · `server/landbook.mjs` keeps a shared world's land.

**Kept.** The land of a shared world stays when the last player leaves and is written to `shared-land.json` in the server's data
folder (if it has one), so it is there after a restart. A private room's land goes with the room. Alone, it is in this browser.

**Your own default map.** More > **Export as a file** saves `aglitica-land.json`. Then:

- `node tools/map-default.mjs aglitica-land.json` checks it and says what is in it;
- add `--write` to make it the default (`src/build/default-map.json`; the old one is kept as `default-map.prev.json`);
- `node tools/map-default.mjs --restore` brings the old one back.

New worlds start from the default. A shared world that already has kept land goes on with its own. Files are read as data only: size,
version, every height, surface and thing must be within the limits of `map.js`. Playing alone, More > **Open a file** lays one down.

**Not built:** opening a file in a shared world, going back to an earlier version from the game, houses on shared land.

## 1 to 3. The first plan

The start area as six home-like tiles, undo per player, versions, a fixed list of kept places, and export with a default map were
planned here and are described above as built.

## 4. Homestead (after 1 to 3)

A gate with a lantern arch south of Dwampville, marked on the map, leads to "your homestead": land, house, garden, animals and
visits. The present home lot and every saved home move there unchanged, read from the same save. The owner chooses who may change
things: only me, friends, or anyone visiting.

## 5. A switch for each world

Everybody may shape the land, in shared worlds too. A server started with `buildWorlds: false` turns it off in its shared worlds;
the land then simply shows as it is.

## 6. Later: villages on free land (after 1 to 4)

A group claims free land by starting a village there. Members bring materials to shared building sites, and houses, a forge,
a market and lights grow from them. The group has members with rights and its own limits. Land falls free again after a long time
unused, with materials given back. Quests, temples, paths and the start area can never be claimed. The server decides claims and
materials. Terraforming the start area stays free of cost.

## Checks

Three players building at once, a reload, a server restart, export, import, a new default and going back. Run
`node tools/validate.mjs` and `node server/check.mjs`, then play the changed part. Keep the game smooth: changed tiles rebuild only
the patch they touch.
