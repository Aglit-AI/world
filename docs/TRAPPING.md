# Traps and hushing

A hero can lay a snare, a pit or a net anywhere on dry, fairly level ground. Everybody in the world sees it.

| Trap | Holds | For | Made from |
| --- | --- | --- | --- |
| Loopvine Snare | one creature that walks | 7 s, strong ones about half | 2 wheat, 1 puff spore (makes 2) |
| Leaf-Lid Pit | one that walks, heavy ones too | 11 s | 2 cracked masks, 2 wheat |
| Springnet | up to three, flyers too | 5 s, strong ones about half | 1 cracked mask, 1 lamp oil, 3 wheat |

- One belt holds traps and potions. **Tab** uses the chosen one, **holding Tab** opens the row (then a number), **5** takes the next. On a phone the button with the loop is for traps and potions have their own.
- Every journey starts with three snares, a pit and two nets. More are made in the crafting list (**;**), under tools.
- A great foe is held for 2.5 s, then 1.5, 0.9, and after that it tears the trap apart. It forgets after five minutes. Other creatures learn too, more slowly.
- A player has at most three traps out. The oldest folds up and goes back into the bag, as does one nobody stepped on.

## Hushing: more than a kill gives

1. Fight until it limps, pants and hangs its head. A turning loop of vine over it says it is tired: 40 % health for small ones, 28 % for strong ones. At that moment it stops for breath: time to lay a trap.
2. Lead it into a trap. The loop becomes a bun.
3. **Tab** gives it a Hush Bun (one sunberry and one wheat make two, three are in the bag at the start). It naps, a bud of leaves closes and drifts away.

A hushed monster counts like a beaten one, and it leaves a second round of its things with the rare piece always in it. Everybody who helped gets both.
Wild animals need no fight: trap one, give it a bun, and it comes home as a pet (`src/wildlife/pets.js`, page 0). Great foes are too proud. Use the opening instead.

## Who decides

`src/worlds/dwamptopia/creatures/trapping/referee.js` decides who laid what, where, what it caught and for how long. The server runs one for each world. A game played alone runs the same file by itself. A player only ever says "I lay this kind here" and "this animal stands on that trap" and "this bun is for that one". No message names a time or a reward.

| File | What |
| --- | --- |
| `rules.js` | the numbers, items and recipes |
| `referee.js` | the rules in action, and the server's side of them |
| `index.js` | the keys, laying, and showing what is held |
| `look.js` | the three traps in 3D |
| `hush.js` | the sign, the bun, the bud and the card |
| `animals.js` | wild animals, on the server |
| `belt.js` | the button, the row of three, the thumb button |

Monsters stand still through the ordinary `stagger` status. Check it with `node server/trapcheck.mjs [port]`.

## The first hunt

West of the village (-66, 350) stands a hunter's stake with a loop. Walking up to it shows three pictures: lay a snare, lead something in and wear it down, give it the bun. If nothing is near, the server sends one small foe. The gift is a spear. `src/worlds/dwamptopia/creatures/trapping/first.js`; progress is `G.quests.flags.firsthunt` (1 to 3, 4 = done).
