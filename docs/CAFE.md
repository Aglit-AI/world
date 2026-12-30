# Seb's Cafe

A small coffee house on the lane to the observatory in Dwampville. The whole front folds away, so one walks straight up to the counter.

- `src/worlds/dwamptopia/settlements/cafe/plan.js`: place, size, walls, tables and chairs as plain numbers. The world, the server and the townsfolk read it. `COUNTER_SPOT` is where the one behind the counter stands, `WAY_IN` the way there from the lane, `BIKE_SPOT` the place beside the bicycle stand.
- `src/worlds/dwamptopia/settlements/cafe/house.js`: the picture, merged with the village. `src/worlds/dwamptopia/settlements/cafe/raise.js` puts it on its ground.
- `src/worlds/dwamptopia/settlements/cafe/index.js`: steam, chalk on the slates, the panes of the cake case, chairs to sit on, ordering, and the "Back soon" sign.
- `src/worlds/dwamptopia/settlements/cafe/menu.js`: coffee, tea and cake. Each is weaker than a dish that already exists and uses the same kind of bonus, so there is nothing to balance.

Cindy works here when she is not riding (`src/worlds/dwamptopia/settlements/folk/riders.js`, `src/worlds/dwamptopia/settlements/riders/`). The cafe only looks whether she stands at `COUNTER_SPOT`: if not, the sign and the honesty box stand on the counter, and one can still buy. Nobody has said who Seb is; there is only the name on the sign.

Check: `node src/worlds/dwamptopia/settlements/cafe/check.mjs`. If a wall or a table moves, it says what is in the way.
