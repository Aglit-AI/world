# Carshiv

Carshiv runs through Dwampville all day. They are sure they are late for something and can not remember what. For everything they must not forget they tie a knot into the long pink sash that flies behind them, and what the knots mean is gone as well. Write "they".

| What | Where |
| --- | --- |
| Who they are, and the part for spoken replies | `src/worlds/dwamptopia/settlements/carshiv/who.js` (the server reads it too) |
| The ways, the order of a day, where they are now | `src/worlds/dwamptopia/settlements/carshiv/run.js` |
| Stepping aside, talking on the spot, being late | `src/worlds/dwamptopia/settlements/carshiv/index.js` |
| The body | `src/worlds/dwamptopia/settlements/carshiv/look.js` |
| Patting pockets, running on the spot, hands on knees | `src/worlds/dwamptopia/settlements/carshiv/pose.js` |
| "Somebody holds them up", for other players | `src/worlds/dwamptopia/settlements/carshiv/relay.js`, the server's side |

## Rules

- Where they are depends on the day and the clock only, so everybody in a shared world sees the same. The rounds go to the east, north and west gates, down Lamp Lane and to the Starwell; the day decides the order.
- Whoever talks to them, stands in the way or hits them makes them late. The others are told, and Carshiv makes it up by running a little faster.
- They step aside for people, bikes and new walls. If there is no room, they run on the spot and wait. They never push a player.
- They sleep from evening to morning in the cottage by the east lane. No tasks, no rewards.

After changing a way, run `node src/worlds/dwamptopia/settlements/carshiv/check.mjs`. New houses go into `VILLAGE.buildings`, and the check reads them from there.
