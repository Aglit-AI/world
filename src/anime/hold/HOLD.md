# Hands that hold things

One system closes hands, places arms and carries weapons for every hero and every other player. Use it; do not turn finger bones yourself.

```js
import { hold, release, define, guard, holding, code, show } from './anime/hold/index.js';

hold(hero, 'right', 'mug', cup, { r: 0.04, arm: { h: [0.1, -0.3, 0.6], e: [0.6, -1, -0.4], flex: 0.1 } });
release(hero, 'right');        // or release(hero) for both hands
```

- `hero`: a Humanoid (`G.player.hum`, a friend's figure) or its skin. `side`: `'left'` or `'right'`.
- `object`: any Object3D, or null when only the hand should close. It is put into the palm with its long axis (+Y) through the fist, thumb end up. `pos` and `turn` in the options move it in the hand. The weapon in that hand is hidden until `release`. One on the back stays where it is.
- `r`: radius of the thing where it is held, in metres on a 1.6 m hero. The fingers close until they touch it, so give the real thickness.
- `arm`: where the arm goes. Without it the arm stays with the animation.
  - `h` hand and `e` elbow direction: `[away from the body, up, forward]`, seen from that shoulder, `h` in arm lengths (keep it under about 0.95).
  - `d` where the long axis points; or `roll` (palm down +, up -) and `flex` (wrist, + towards the palm).
- `reach`: an Object3D the hand should go to instead (an oar, a second handle). With `axis: true` the hand also grips along its +Y.

## Holds

`rest open flat ready fist point` (empty hands), `grip shaft guide bow string orb` (weapons), `tool rod hook mug round pinch cup tray hug` (everyday things). They are plain data in `holds.js`: each finger's three joints and spread, the thumb's five numbers, thickness, lean in the palm, speed. `define('name', { ... })` adds one; missing fields come from `rest`. `LIMITS` keeps every joint natural.

`HOLD_IDS` is what other players are told by number: only add at the end. `code(hero)` gives `[right, left]`, two small numbers; `show(hero, code)` applies them.

## Weapons

`stances.js` says how each kind is carried: relaxed, rested, alert, walking, running, sprinting, jumping, falling, dashing, hit and on guard; the short moves after a fight and while waiting; how heavy it is; and what each hero does their own way. `guard(hero, seconds)` lifts the weapon for a parry.

A new weapon type that is held like an old one needs one line in `LIKE` (`spear: 'glaive'` is there). Only what should differ goes into `S`, `MOVES`, `WEIGHT` or a hero's `stances` under its own name; the rest comes from the old one.

An attack keeps its arm, timing and reach. Only the grip is fitted, a second hand helps where it can, and the pole is moved a few centimetres when it would cut through the body (`keepOff`).

## For poses of your own

`arm.js`: `reach(sk, pose, left, target, options)` is the two-bone arm, `fkArm` works out one arm again. Order in a frame (`vrmhero.js`): clips and poses, feet, `arms()`, then `h.carryHands` and `h.gestureHands`, then the skeleton is written, then `hands()`.

Bodies far away get a cheap version: no springs in the fingers, no small moves, and a hand is only written when its hold changes.
