# Kevins

Every slime with a default look is named Kevin. Near the start village stands Kevin Works, a machine that makes more of them. About one in twenty comes out green: a Tong.

## In the game

- **The machine** makes a Kevin by itself every 42 seconds while somebody is near and its yard is not full. Pull the lever, or feed the funnel something edible, and it makes one now.
- **A Kevin** hops about, naps and climbs onto other Kevins. Pick him up and set him down, and he follows you for a while. Throw him, and he bounces.
- **Feeding** him twice makes him yours. He walks with you, and at home he looks after himself among the others there. Ask one at home to come along or stay.
- **A Tong** gets a fanfare that everybody near the machine hears. The Creator is somebody else and keeps his role.
- **Too many?** The oldest Kevins hop into the pond, or wander off and wave. One that somebody holds, or that follows somebody, stays.

## In Dwampville

A new world starts with six Kevins and one Tong in the village and a yard that is half full. Tong is right ahead of the place where a new hero starts. Each of them keeps to a small patch beside a lane. When one is beaten, carried off or taken home, the machine throws a new one over the roofs: a Kevin after a minute and a half, Tong after two minutes. Names show within 14 metres.

## Flying

Kevins and Tongs that are with a hero fly along on wings (`src/pets/soar.js`). Nobody can hit or feed one in the air. A wild one that has followed long enough lets go and sails down to the ground. Followers only move in at home when the hero lands there, not when they fly over it.

## Fighting them

Every loose slime can be fought like any other foe: those from the machine, green Tongs, and the five in the lamp meadow. Nobody can hurt a slime that somebody holds, a player's own pet, a slime that lives with a player, or one that somebody placed in their own world.

- A slime never starts a fight. Hurt, it hops back at whoever did it, three times at most. A circle on the ground shows where it will land.
- A long throw hurts it a little when it lands. It is not cross about that.
- Beaten, it swells up, goes pfft like a balloon and flies home to the machine. It leaves Bounce Jelly, and a Tong also leaves a Green Giggle. Everybody who took part gets their own.
- The machine soon makes another one. A slime of the meadow is back after four minutes. The meadow is each player's own, so the game itself decides those five.
- Drops have a limit for each player and for each of the two places, so beating slimes all day does not pay all day.

## The files

| File | What it does |
| --- | --- |
| `src/worlds/dwamptopia/settlements/kevins/rules.js` | The rules and all numbers. The server and a player alone use the same class. |
| `src/worlds/dwamptopia/settlements/kevins/town.js` | The ones in the village: where they are and when a new one comes. |
| `src/worlds/dwamptopia/settlements/kevins/tags.js` | The names above them. |
| `src/worlds/dwamptopia/settlements/kevins/fight.js` | The rules of a fight: health, hopping back, drops and their limits. |
| `src/worlds/dwamptopia/settlements/kevins/foes.js` | Fights on screen: the bar, hits, the flight home. |
| `src/worlds/dwamptopia/settlements/kevins/items.js` | What a slime leaves behind. |
| `src/worlds/dwamptopia/settlements/kevins/index.js` | Everything on screen: places, carrying, prompts, the ones that live with you. |
| `src/worlds/dwamptopia/settlements/kevins/machine.js` | The machine and its moving parts. |
| `src/worlds/dwamptopia/settlements/kevins/crowd.js` | Draws all Kevins with instanced meshes, so forty cost about as much as one. |
| `src/worlds/dwamptopia/settlements/kevins/look.js`, `sound.js`, `talk.js` | Looks, sounds made in code, and the few words above their heads. |
| `server/kevins.mjs` | One set of rules for each shared world. |

## How it stays the same for everybody

The server decides what comes out, who holds or befriended which one, how much health each has, what a beaten one leaves, and how often a player may use the machine. It sends one short row when a Kevin changes what he does. `placeAt(row, time)` turns that row into a place, so every screen shows him in the same spot without messages about movement.

The ones that live with a player are in the save, under `G.world.kevins`.

## Check it

- `node server/kevinscheck.mjs`: the rules, on a clock of its own.
- `server/kevinsnet.mjs`: two players on a real server.
