# The spectacle of great fights

One look for every great foe and beast: `import * as epic from '../epic/index.js';`

Nothing here changes a rule, a hit or a health. Each player's game draws it from what that game already knows, so nothing is sent
through the shared world. Call it where the blow is *seen*, on the lead's screen and on the others'.

Quality, reduced flashes and the shake setting are followed inside. Do not ask for them again.

## Once, when it happens

| Call | What it does |
| --- | --- |
| `epic.impact(x, z, { power, color, stone, dusty, r, crack, still })` | A blow on the ground, all in one: ring, cracks, dust, stones, sparks, camera. `power` 0.3 a stamp, 0.7 a heavy blow, 1.2 the greatest |
| `epic.ring(x, z, { r, dur, color, wait })` | A shock ring |
| `epic.cracks(x, z, { r, dur, color, wait })` | Cracks that glow and cool |
| `epic.dust(x, z, { r, power, n, color, up })` | Dust along the ground |
| `epic.sparks(x, y, z, { n, power, color, dx, dy, dz })` | Sparks from a point |
| `epic.debris(x, z, { r, n, power, color })` | Stones that bounce |
| `epic.embers(x, z, { r, n, color, h, rise })` | Lights that drift up |
| `epic.kick(power)` | The camera drops, springs back and widens |
| `epic.hold(power)` | A short stop; from 0.8 also a slow moment, only when alone |
| `epic.flash(color, amount)` | Coloured light over the whole land |
| `epic.shot({ from, to, look, lookTo, dur })` | The camera shows a place once. A hit, or an attack of the player, ends it |
| `epic.card(name, title, { color, dur })` | The foe's name, large |

## Every frame, for as long as it lasts

These end by themselves when the calls stop, so a death, a journey or a lost connection never leaves them behind.

| Call | What it does |
| --- | --- |
| `epic.mood({ sun, shade, haze, low, high, rim, dark, thick, k })` | Sky and light in the foe's colours. `low` and `high` are the sky at the horizon and overhead |
| `epic.glow(key, x, y, z, k, { color, r })` | A glow that builds before a blow, `k` 0 to 1 |
| `epic.trail(key, ax, ay, az, bx, by, bz, { color, life })` | The trail of a limb, from its inner to its outer end |
| `epic.back(key, metres)` | The camera stands further back |

## Keep it readable

- One `impact` for each blow, where the danger is. Save power 1 and more for the greatest blow of the fight.
- Give a blow its glow while it is drawn back, its trail while it swings and its impact when it lands.
- Small foes: `sparks`, `dust` and a `trail`. No mood, no shot, no card.
- At most 14 marks, 6 trails and 4 glows are drawn at once; more take the place of the oldest, or are left out.
