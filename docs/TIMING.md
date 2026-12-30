# How to mark a blow

A blow shows one sign over the enemy, and two knocks count it in: knock at 0.6 s, knock at 0.3 s, blow. A ring closes on the sign
and touches it at the moment the blow lands. The key that answers it lights up at the bottom right.

| Answer | Sign | Sound | Kinds (`ANSWER` in rules.js) |
|---|---|---|---|
| parry | gold spark | wooden knock | melee, lunge, shoot, slam, spin, beam, swoop, burrow, volley |
| dodge | rose brackets | low thud | lob, explode, rain, pull |
| jump | teal bar with a tick | rising note | nova, ring |
| none | nothing | nothing | summon, shieldUp |

## Enemies in `src/worlds/dwamptopia/content/data.js` (run by enemies.js)

Nothing to do: give the attack its `kind`. reads.js works out when it lands. Keep `windup` at 0.62 s or longer, so both knocks are heard.

## Foes with their own code (monsters, worldboss, new bosses)

1. While it winds up, set `e.state = 'windup'`, `e.stateT` (seconds since the start; keep counting it up) and

   ```js
   e._atk = { kind: 'melee', windup: 0.9, active: 0.3, reach: 4, radius: 4,
     lands: 0.9,          // seconds from the start until it strikes. Leave out when it strikes as the wind-up ends.
     answer: 'dodge' };   // only when this blow differs from its kind
   ```
   For a rush that strikes at its end, `lands` is `windup + active`, and `e.state` becomes `'active'` with `e.stateT` back at 0.
2. Strike with `combat.enemyAttack(e, shape, { ..., kind })`, the same `kind`. Parry, dodge and jump then work by themselves.
   Waves along the ground also need `grounded: true`, or jumping does not help.
3. Clear `e._atk` when the attack ends or is broken off. The sign goes with it.
4. `e.staggerT > 0` means a parry (or several, for elites, bosses and anything 1.6 m wide) has thrown it off balance: stop the attack and reel.

`on('defence:parry', ({ enemy, perfect, kind, broke, row }) => ...)` for anything special. `enemy.onParry` and `enemy.onCounter`
are called too, when present.

## A special moment

`G.sys.defence.lift({ opening, marks })`, called while handling `defence:parry` or `defence:clean` (a perfect dodge: `{ enemy, kind }`),
keeps this one counter open up to 1 s longer and fills finisher marks (4 make a finisher). Marks do nothing against foes with `_net`: the server counts those.

## The answer combo

A parry draws the view in on the hero and the foe with a slow moment. The first press of Attack begins the answer (`combo.js`): the hero's own
swings, one more for each further press (2 more against small foes, 4 against bosses, elites and anything 1.6 m wide), then a last blow.
One press alone does what the old counter did. A press right as a hit lands makes the last blow stronger. The numbers are in `COMBO` (rules.js).
Until it ends nobody's blow lands on the hero; a dash, a jump, an art or a change of hero ends it at once.

Two fields of `_atk` for strong foes:

```js
more: true,    // more blows of this run follow: this parry only rings and counts, the zoom and the opening come after the last one
tight: 0.6,    // 0..1, less time to parry late in a fight. Never below three quarters, never on a touch screen or the gentle setting
```

- If a run breaks off, the opening comes 1 s after its last parry all the same.
- `G.sys.defence.state().answering` is true during the zoom and the combo: do not hurt the hero then, by whatever way.
- `defence:counter` carries `{ enemy, finisher, perfect, hits, beats }` once, with the last blow.

## Anything else that strikes a hero (villagers, other players, traps)

```js
const id = G.sys.defence?.cue({ src, inSec: 0.7, kind: 'melee' });   // src: { x, y, z, height }
// when it lands, before any damage:
if (G.sys.defence?.defend(src, 'melee', null)) return;               // parried
if (G.player.iframeT > 0) return;                                     // dodged
G.sys.defence?.cancelCue(id);                                         // if it is broken off
```

## Good fights

- One parry turns a whole spin. A jump begun up to 0.6 s earlier clears a whole wave.
- One sign per true strike. A feint shows no sign.
- Strikes in a row: 0.45 s apart or more, or on an even beat.
- What cannot be parried must be easy to read: a big shape on the ground as well as the sign.
- Leave 1 s or more after a string, so a counter has room.

## Shared worlds

Each game plays the blow against its own hero, so the press is judged there and lag does not matter. `server/parry.mjs` checks that
the monster did attack, tells everybody it reels, and lets one stronger blow through: the last of the answer. The hits before it keep to the ordinary limit. A foe with its own server code (`worldboss/share.js`)
handles `defence:parry` itself.

## Testing

`G.sys.timing.stats` counts presses, parries, perfect, early, late, saved (a hair late, still counted), leap (waves jumped), counters, finishers and the longest run.
`G.sys.timing.threats()` lists the blows about to land. `node server/parrycheck.mjs` checks the server's side.
