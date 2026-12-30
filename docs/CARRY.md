# Carrying things

Heroes lift, hold, share, throw and catch things. How something is held is worked out from its size, shape and weight, never from its name, so a new thing or animal needs no work here.

| File in `src/mechanics/carry/` | What it does |
| --- | --- |
| `kinds.js` | The loose things of Dwampville: measures, weight, where they belong. Append only. |
| `things.js` | Their figures. |
| `ways.js` | The 18 ways of carrying, which ones suit a shape, where the thing sits and how much it slows the hero. |
| `grip.js` | Finds the real surface under each palm. |
| `carrier.js` | One hero with one thing: lifting, swaying, wind-up, setting down. The same code shows a friend's. |
| `hands.js` | Palms on the thing, a bent back and knees. Fingers and arms come from `src/characters/hold/`. |
| `living.js` | How slimes and animals behave in the arms. |
| `index.js` | The buttons, throwing, catching and handing over on this screen. |
| `throw.js` | How far things fly, how they bounce and how hard they hit. The server uses the same numbers. |
| `impact.js` | What a thrown thing meets, with its dust and sounds. |
| `share.js`, `relay.js` | The shared world: this screen's side and the server's rules. |

## Buttons

- Use: pick up, set down, hand over, take from a friend, take the other end of a heavy thing.
- Attack: a tap sets it down gently. Hold to aim, longer for a stronger throw, and let go to throw. On a phone, hold the attack button and drag to aim.
- Lock on (`T`): hold it another way.

## Throwing

Everything that can be carried can be thrown. A light thing flies far, a quarry block only a step or two. Things bounce, and a pot breaks when it lands hard.

- Monsters take a little damage and are pushed back, by weight and speed.
- Slimes and pets are thrown softly. They giggle or grumble, and never hurt anyone or get hurt.
- A friend with free hands who looks at it catches it.
- Players are only hurt when both allow it.
- A villager who is hit is reported with `carry:struck`; whoever owns villagers decides what follows. No villager can be picked up.

## Something new to carry

- A loose thing: add it to `KINDS` and `SPOTS`, and its figure to `things.js`.
- Something another folder owns: `addKind()`, described at the top of `index.js`. Give `kg` for a true weight, `live` and `soft` to be held like a slime. `friendHolds()` shows it in a friend's hands.
- A new way: one line in `WAYS`, one case in `place()`, one name in `WAY_NAMES`.

## In a shared world

The server keeps one holder for each thing (two for a heavy one). A player who loses the connection sets the thing down where they stood. A throw nobody ends comes down after six seconds. The server limits how fast, how often and from where something is thrown, and what it does to other players. A loose thing goes home after four minutes. Homestead furniture and what the Creator placed stay on the screen of whoever carries them.

Check the rules with `node src/mechanics/carry/check.mjs`.
