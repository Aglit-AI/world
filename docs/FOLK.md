# The townsfolk

Twenty people joined the first nine, one group for each part of the island. Everything they need is in two folders.

| What | Where |
| --- | --- |
| Who they are: name, day, words, requests, story, shop | `src/worlds/dwamptopia/settlements/folk/village.js`, `water.js`, `high.js`, `road.js` (listed in `cast.js`) |
| How a day goes, ways round houses | `src/worlds/dwamptopia/settlements/folk/day.js`, `src/worlds/dwamptopia/settlements/folk/paths.js` |
| Moving, talking together, noticing things | `src/worlds/dwamptopia/settlements/folk/index.js` |
| News that is true today | `src/worlds/dwamptopia/settlements/folk/news.js` |
| Tents and the ferry boat | `src/worlds/dwamptopia/settlements/folk/camp.js` |
| Ash and Cindy, who ride bikes | who: `src/worlds/dwamptopia/settlements/folk/riders.js`; `src/worlds/dwamptopia/settlements/riders/`: `ways.js` (their rounds), `loop.js` (where they are when), `bike.js` (the bike alone), `pose.js` (a body on it), `index.js` (riding, ringing, stopping) |
| Their bodies | `src/characters/folk/`: `parts.js` (hair, hats, things to carry), `builds.js` (body shapes, emblems), `looks*.js` (one entry each) |

## Rules

- Where somebody is depends only on the clock, their plan and the weather. Nothing is sent, and everybody in a shared world sees the same.
- Riders are the one exception: whoever stops one makes that rider late, and the message `bike` (`src/worlds/dwamptopia/settlements/riders/relay.js`) tells the others. Check their rounds with `node src/worlds/dwamptopia/settlements/riders/check.mjs`.
- They join `NPCS` after the land is built. An NPC in `data.js` gets a flat place in the terrain; adding people there changes the world and must be done on the server too.
- Requests change every day and are the same for everyone. A story is told one part a day. Both are kept in `G.quests.flags` (`folk_...`).
- `townfight.js` takes over when monsters come or somebody is hit. `fighter`, `timid` and `child` in an entry say how they react.
- Children are `child: true`: they never fight, and their clothes and poses stay modest.

## Add somebody

1. Read `skills/character-design/SKILL.md` and write the six lines.
2. Add a look in `src/anime/folk/looks*.js` and look at it beside others: `src/characters/tools/folk-stage.html?ids=pella,your_id`.
3. Add the person to one of the files in `src/worlds/dwamptopia/settlements/folk/` with the same id.
4. Run `node src/worlds/dwamptopia/settlements/folk/check.mjs`, then see them in the game (`src/characters/tools/folk-game.js`), beside an existing villager.
