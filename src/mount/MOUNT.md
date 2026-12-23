# Cat Horse

Every player owns one from the first minute. Its look and name are kept in the journey (`G.world.mount`).

- **Z** (or the round cat button on a touch screen): call it, get on, get down. **Hold Z**: "Your Cat Horse", to name and restyle it.
- Riding is 1.55 times the hero's own speed (about 13.6 m/s at a sprint) and jumps 1.15 times as high, well inside `MOVE` in
  `server/rules.mjs`. Raise `RIDE_MUL` or `RIDE_JUMP` only after checking them against it.
- It stays outside houses and temples, swims, and a hit that gets past a shield knocks the rider off.

| File | What |
|---|---|
| `look.js` | the look as plain checked data; also used by the server |
| `model.js` | the body and how it moves |
| `styler.js`, `restyle.js` | the page, and plain words to a look |
| `relay.js` | the server's side of `ride { k, r }`; the name is dropped, so no words of a stranger are shown |
| `friends.js` | draws the other players' Cat Horses |

Try it: `U`, then "Call my Cat Horse".
