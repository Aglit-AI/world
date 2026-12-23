# Player villages

Players found and build villages together on unclaimed land in the shared world. The server keeps them and decides everything
(`server/village.mjs`, `server/village-store.mjs`); `rules.js` holds what is allowed and what it costs, for both sides; `solids.js` the heights for climbing.

**Found one:** pause menu, Villages, Choose a place. A see-through banner walks ahead of you and says why a place will not do. The banner
costs a few gathered materials and one mask. One village per player, 24 in the world, 110 m apart, away from Dwampville, camps, arenas, shrines,
the temple and Waylamps.

**Build:** go to the banner. Up to four projects wait at a time, and anyone standing there can give materials. The window shows what is
missing and who helped.

| Project | What it does |
|---|---|
| Paths | stamina comes back faster |
| Lanterns | their light slowly heals you outside a fight |
| Well | a drink heals the party, every two minutes |
| Workshop, Cooking place | the forge and the cooking window |
| Boat landing | planks over the water and fish once a day |
| House (four) | somebody moves in, with a gift once a day |
| Wall | fewer raids, smaller ones, and it often holds by itself |

**Growth:** after two finished projects a pedlar comes by day every other day. After three, monsters of the nearest camp sometimes test a
gate while players are there. If nobody beats them in six minutes, one building is damaged: it stops working until someone mends it for
a few materials. Nothing is ever destroyed.

**Who may change things:** the founder chooses everyone, chosen people or only themself. Giving is always open. Only the founder
renames, removes finished buildings and chooses people. When a founder steps down or their journey is forgotten, somebody they chose follows; without
one the village belongs to everyone. After 120 days without a visitor the land is free again.

**What is stored:** the village record and, for people who took part, a random tag with the name they played under. Forgetting a journey deletes
that tag and name. Materials live in each player's own save, so the server cannot count them; it limits what one player gives in an hour.

**Who lives there:** `settlers.js` has the four settlers and the pedlar. Neighbours in one village are different people as long as there are enough.

**New people:** `G.sys.village.registerMover({ id, name, lines, make })` offers somebody who may move in; `make()` returns a figure, as `player.buildVillager` does.

**Check:** `node server/villagecheck.mjs [port]`
