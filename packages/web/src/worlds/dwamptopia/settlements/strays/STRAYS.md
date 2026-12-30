# Graceful Kaya and Toro

A dog and a cat who live in Dwampville and belong to nobody. Real animals, our own design.

- **Graceful Kaya** walks from corner to corner with light, unhurried steps and the head held high, sniffs, turns once on the spot before sitting down, and walks with somebody for a while. Barks at monsters near a gate. Sleeps by a door on Lamp Lane at night.
- **Toro** sits, washes and naps on walls, wood piles and two roofs. He ignores you, and comes when it suits him. At night he is after a lampmoth by a lamp.
- A new hero meets both at once: they keep mostly to Lamp Lane, Toro on the garden wall. Their names show within 14 m.
- Now and then the two meet. Toro wins.
- **F** close to one of them strokes it. For a moment afterwards the same key gives it something it likes, if you have some. Kaya then stays a little
  longer; Toro washes. After the fourth stroke in a row Toro has had enough. They never become anybody's pet, and nothing is saved.
- They cannot be hurt. At a blow they dodge, run off and keep away for 70 seconds, and longer from whoever it was.

## Change how they look

`coat.js` holds plain values: colours, markings, pale feet, ears (`up`, `tipped`, `hang`, `notched`), tail and size. Nothing else depends on them.

## Files

| File | What it does |
|---|---|
| `coat.js` | Colours, markings, ears, tail, size. |
| `rules.js` | What they decide and where they are. Used by the server and by a player alone. Their places are `PERCHES`, `SPOTS`, `BED`, `HIDE`. |
| `bodies.js` | Their shapes. |
| `figure.js` | One bent skin per animal, postures (`POSE`), and paws that stay where they were put down. |
| `index.js` | On screen: prompts, feeding, dodging, the lampmoth, sounds. |
| `sound.js`, `tag.js` | Their voices, made in code, and the names above them. |
| `server/strays.mjs` | One set of rules for each shared world. |

Nobody sends positions. The rules send one row for each thing they do, and `placeAt()` works the place out from the row and the shared clock.
Heights of walls and roofs come from `src/mechanics/climb/static.js`: when something built moves, write that file again and run the check.

    node server/strayscheck.mjs
