# Building together (team Builders)

Anyone in a world can shape the start area together, straight from the game. Later each player gets a calm homestead of their own,
and groups grow villages on free land. Everything here is our own design: the genre is the reference, never names, characters,
items, screens, art or sounds of other games.

Code: `src/build/` (client), `server/build.mjs` (checks and saving), `tools/map-default.mjs` (the default map). Other teams' files
get only small hooks, agreed in TEAMS.md.

## 1. The start area: one key, the home tools

- **Area.** Lanternrest and the land around it: x -110..70, z 237..381, six tiles of 60 × 72 m, three across and two deep. The
  south edge meets the home lot. Tile edges live in `src/build/area.js`, and the new-game spawn lies inside.
- **One model.** Each tile is a `createPlot()` from `src/home/plot.js`, unchanged. It is pure data with no three.js, so the browser
  and the server replay the same operations: raise, lower, smooth, slope, paint, paths, water, houses and things. In the start area
  the plot's own wild growth is switched off, because the village already has its plants.
- **One tool set.** The home tending view (`tend.js`), with its brushes, catalogue, search field, place, move, turn, resize and
  remove, opens on the tile you stand on. Press **B** (or the Build button on touch) inside the area, and B or Esc to leave.
  The home code reads its lot edges from one place object instead of the `HOME_LOT` constant. That small change is agreed with
  Own world, so the same code serves the home lot, the start area and later the homestead.
- **Ground.** core.js gets a short list of terrain patches instead of one slot, so the home lot and the six tiles each answer
  `heightAt`. Untouched tiles cost nothing: no patch and no extra mesh until a tile is first changed.
- **Live.** Every step is sent as `bld {tile, op}`. The server checks it and sends it to everyone in the room with the builder's
  slot. Others see the change at once and a small "building" tag with the builder's name. A player who joins later gets the whole
  map once (`bldmap`, packed tiles, about 32 KB at most per tile).
- **Alone.** Without the server the map is kept in the browser, as the home lot is today.

## 2. Nothing gets stuck or lost

- **Undo is per player.** The server keeps each player's last 40 steps together with what they replaced. Undo puts back only what
  that step changed. If someone else has changed the same ground or thing since, that step is skipped and the player is told why.
- **Versions.** The server writes the map to its data folder (through `store.mjs`, the only writer) at most once a minute and
  keeps the last 20 versions with time and builders. "Go back" picks one, and going back is itself a new version. A server restart
  loads the newest version.
- **Kept clear.** A fixed list in `src/build/area.js` (circles around quest people, spawn and waypoints, the first quest's spots,
  and strips along the roads in use) is refused for digging, water, raising past 1.5 m and blocking things. The server checks the
  same list, so roads and people stay reachable.
- **Never buried.** After each change the client lifts heroes, slimes and townsfolk onto the new ground (the home `keepHeroFree`
  rule). The server's own height check uses the same patched ground.
- **Limits checked by the server:**
  - per tile, the plot limits: 1200 water cells, 400 things, 60 large ones, 24 lights, 4 houses, 32 KB;
  - per player, 8 steps a second (bursts of 20) and one import a minute;
  - per map, six tiles and 200 KB.
  A change is only an operation from plot.js's fixed list with numbers inside its ranges. Nothing else is read: no code, addresses,
  files or free text, except a player-design id that must already exist in that player's checked designs.

## 3. Export, import and the default map

- **Export map** downloads `start-map.json`: `{ kind: "aglit-start-map", v, tiles: [...] }`, checked the same way as the live map.
- **Import** opens a file as a read-only preview over the start area. **Use it** sends it as one step, which becomes a new version,
  so it can always be undone or gone back from.
- **Save as default** asks the server to keep the current map as a proposal in its data folder. The server never writes into the
  project.
- `node tools/map-default.mjs <file | --proposal URL>` checks the file, prints what changes (tiles, ground, things, houses), and
  only with `--write` puts it into `src/build/default-map.json`, keeping the old file as `default-map.prev.json`.
  `--restore` brings the previous default back. New worlds start from `default-map.json`.
- The owner alone decides the default. In Dev they can say "Change the world" in the chat, and their agent runs this command. Everyone may
  build, but nobody else turns a map into the default.

## 4. Homestead (after 1 to 3)

A gate with a lantern arch south of Lanternrest, marked on the map, leads to "your homestead": land, house, garden, animals and
visits. The present home lot and every saved home move there unchanged, read from the same save. The owner chooses who may change
things: only me, friends, or anyone visiting.

## 5. A switch for each world

Each room has `build: on | off`. It is on in Dev, Staging and private or invited worlds, and off in public shared worlds until
The owner decides. Homesteads work everywhere. When building is off, the start area simply shows the default map.

## 6. Later: villages on free land (after 1 to 4)

A group claims free land by starting a village there. Members bring materials to shared building sites, and houses, a forge,
a market and lights grow from them. The group has members with rights and its own limits. Land falls free again after a long time
unused, with materials given back. Quests, temples, paths and the start area can never be claimed. The server decides claims and
materials. Terraforming the start area stays free of cost.

## Checks

Three players building at once, a reload, a server restart, export, import, a new default and going back. Run
`node tools/validate.mjs` and `node server/check.mjs`, then play the changed part. Keep the game smooth: changed tiles rebuild only
the patch they touch.
