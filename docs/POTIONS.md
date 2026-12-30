# Potions and healing

`src/worlds/dwamptopia/equipment/potions/list.js` holds every number; the item, recipe and shop tables in `src/worlds/dwamptopia/content/data.js` and the server read it from there.

| Potion | What it does | Rest | Brew two from | Gen |
|---|---|---|---|---|
| Dewpetal Draught | 35% of full health at once | healing, 14 s | 3 Sunberry, 1 Puff Spore | 90 |
| Slowbell Cordial | 6% a second for 10 s | healing, 14 s | Fen Lotus, Ridge Honeycomb, Lurker Scale | 110 |
| Petalburst Flask | thrown up to 16 m; 28% to everybody within 5 m | healing, 14 s | Glowcap, 2 Sunberry, 2 Puff Spore | 160 |
| Larkwater | all stamina back, stamina costs 20% less for 20 s | others, 20 s | Frostmint, Wisp Filament | 90 |
| Coalsip | attack +22% for 20 s | others, 20 s | 2 Ashpepper, Rimefang Tooth | 150 |
| Shellmilk | defence +40% for 20 s | others, 20 s | 3 Meadow Wheat, Shell Plate | 150 |

- Recipes are known from the start and brewed at any cookpot. Gen sells a few of each a day.
- **Tab** uses the chosen potion, **5** picks the next (Shift+5 the one before). The button beside the skills does the same: click to use, hold or
  right-click for the next. On a phone it sits among the thumb buttons. During a big-beast hunt Tab and 5 belong to the tool belt, so potions rest.
- A flask goes to a hurt friend in view, else to your own feet when you are hurt, else 8 m ahead.
- Maren heals too: Verdant Ward (E) gives 12% to her whole party and every friend within 9 m, Garden of Returning (Q) 4% a second to all who stand in it.
- Green numbers are health really gained (over friends: the share of their full health). The pale part of a health bar is healing still to come.

## Who decides

Alone, `src/worlds/dwamptopia/equipment/potions/index.js`. In a shared world `server/heals.mjs`: the client names a potion or casts a skill, the server checks the id, rest, range and who
is standing, works out the share, never more than is missing, and tells everybody near. The potion leaves the satchel when that answer arrives.
Remaining limit: outside a friendly-fire bout (`FRIENDLYFIRE.md`) each browser holds its own heroes' health, so there a changed one can say what it likes about it.
Inside a bout the server counts for itself. So two things the server cannot check, because heroes' health and satchels live with their own client (`server/PROTOCOL.md`, part 1): how much health a player says
they have, and whether they really own the potion. The rests keep both from mattering much. Food, Waydwamps and hunt tools still heal only their own player, on their own client.

New kinds: add a row to `list.js`; a new `kind` also needs a branch in `use()` and in `server/heals.mjs`. Checks: `server/healchecks.mjs`, run by `node server/check.mjs PORT`.
