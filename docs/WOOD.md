# Trees and wood (src/wood)

Hit a tree with any weapon and it comes down. Its wood builds houses.

## Playing

- Stand by a tree and attack. Chips fly and the cut grows; an axe comes out by itself. Not while monsters are after you.
- A meadow tree takes about 12 blows with a weapon, 4 with a plain axe, 3 with a skyiron axe. Everybody starts with a plain axe; more are made with `;`.
- It creaks, then falls away from whoever struck last. It knocks monsters under it, never players.
- The trunk becomes 2 to 4 logs of 2 wood each. `F` picks one up. For 12 seconds they belong to whoever helped. Helpers also get sticks and now and then a seed.
- The stump turns green, and after 7 to 11 minutes the tree stands again.
- A seed is planted from the satchel (Use). It is a tree after 6 minutes, and stands for an hour.
- The trees of Dwampville stay. A grove keeps some of its trees, and one player fells at most 40 an hour.

The first felled tree starts the task "A Roof of Your Own": gather 16 wood and 6 sticks, then finish a house in a village.

## Files

- `rules.js` numbers and items. `referee.js` decides everything; its messages (`wd`) are at its top. Both pure.
- The server keeps one referee for each world (`server/wood.mjs`), a game played alone keeps its own in `index.js`.
- `trees.js` where every tree stands, in the order both sides count them. `node tools/trees.mjs` compares it with the island, `--write` writes it anew: run that after moving
  people, chests, roads or trees. Rows that no longer match a tree are ignored; a tree without a row cannot be felled.
- `look.js` chips, cut, stump, logs, axe. The falling tree is a copy lent by `src/rendering/environment/flora.js` (`treeFigure`), so it looks the same and nothing new is compiled.
- `node src/worlds/dwamptopia/settlements/wood/check.mjs` checks the rules, `node server/woodcheck.mjs` the server's side.

## Limits

- A client never names an amount, a direction or a reward. The server counts a blow only when the player just swung, stands close, and at most one each 280 ms.
- At most 160 stumps, 120 logs and 60 planted trees in one world. Planted trees are gone after a restart.
- The server believes which axe a player has, because the satchel lives in the player's save.
