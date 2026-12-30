# Everyday movements

`src/mechanics/gestures/` lets heroes, friends and townsfolk hold and use things, and gives players a wheel of gestures. Every movement and every thing in it is our own, made in code.

## One call

```js
G.sys.gestures.act(who, 'lantern');                     // who: a Humanoid, an npc, or 'me'. Lasts until it is stopped
G.sys.gestures.act(who, 'drink', { rate: 2 });          // some have an end of their own
G.sys.gestures.act(who, 'catch', { things: [model] });  // your own model in the hands instead of ours
G.sys.gestures.playing(who);                            // the movement's id, or ''
G.sys.gestures.stop(who);                               // eases out; stop(who, true) lets go at once
G.sys.gestures.setJob(npcId, 'smith');                  // or { work: [ids], talk: [ids] }
```

`act` is false when the body is not there yet. A model given in `things` uses the same axes and size as the one it replaces (`props.js`), and is handed back, never disposed of.
Movements end by themselves when the figure attacks, is hit, jumps, swims, climbs or glides. Those marked "walking" stay while it walks.

## What there is

| Use | Id |
|---|---|
| Eating and drinking | `drink` `sip` `eat` `bowl` |
| Weather and light | `lantern` `umbrella` `cloak` |
| Paper | `map` `letter` `write` |
| Work | `hammer` `saw` `dig` `sweep` `water` `stir` |
| Sound | `bell`, the `loopharp` and the `breezebox`, two instruments of our own |
| Riding, fishing, animals | `reins` `cast` `fish` `reel` `catch` `feed` |

| Gesture | Id |
|---|---|
| Greeting and feeling | `wave` `bow` `laugh` `cheer` `point` `clap` `think` `shiver` |
| Rest | `sit` `knees` `kneel` `sleep` |
| Our two dances | `lampdance` (Lamplighter's Round), `kettlehop` (The Kettle Hop) |
| For two | `highfive` `hug` `toast` |

Children always sit and kneel with their knees together, to one side.

## Faces, also in a fight

V opens a small row of eight drawn faces and signs at the edge of the screen, at any time: fighting, running, jumping, on a boat or a mount. 1 to 8 picks one and the row closes. Holding V, moving the mouse sideways and letting go over one works too, and V twice shows the last one again. Escape or three seconds close it.
The face stands over the head for two and a half seconds, for everybody within 110 m. It is only drawn: it never takes the mouse, never stops a step, a blow, a parry or the camera, and moves no body. The server takes nothing but the number of a drawing, once a second and four at once at most (`relay.js`). The drawings are in `faces.js`, the row in `quick.js`, what stands over a head in `heads.js`.

## The wheel

The second page: V, then 9 or Gestures. Move the mouse and click, press 1 to 0, or tap. Q and E turn the page, Escape closes it. Choosing the same thing again puts it away.
Nothing on it is ever refused. In a fight, on the run, in the air, in water, on a mount or with full hands the body has other things to do, so a gesture shows as its picture over the head instead.
A gesture for two is offered to the player in front of you, who answers Yes or No (Y or N). Nothing happens without a yes. Townsfolk accept a high five or a toast.

## How it is built

- `moves.js`: every movement as plain code over a few helpers. Its head explains them. No three.js in it, because the server reads the list too.
- `props.js`: the things, where each hand holds them, and with which shared hold.
- `engine.js`: plays a movement on a body. The body bends first, then the feet stand, then the things and the hands are placed. A thing is always drawn where the hand that carries it really is.
  Fishing relies on `h.gest.props[0].at.tip` (where the line starts), `h.gest.raw` and `h.gest.rate`; keep them.
- `fingers.js`: closes the hands with `anime/hold/`. There is no second hand system.
- `index.js`: the player, friends and townsfolk. `jobs.js`: who does what at work and while talking. `wheel.js`: the wheel. `sound.js`: the sounds.
- `faces.js`, `quick.js`, `heads.js`: the drawings, the row on V, and what stands over a head.
- `relay.js`: the server's side. It looks every id up in our own list, passes on nothing else, and moves nobody.
- `shots.js`: pictures of every movement in the real game, and a measure of hands that miss or go inside a body. Loaded by hand from the console.
- `check.mjs`: `node src/mechanics/gestures/check.mjs` tries the server's side.

To add one: write it in `moves.js`, model its thing in `props.js` if it needs one, name its hold in `HOLD`, and put it on a page in `wheel.js`.
