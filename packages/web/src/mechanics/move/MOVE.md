# Movement

How the hero runs, turns, leans, rolls, vaults and glides, and how the camera follows. The Movement team owns
`src/mechanics/move/`; `src/characters/player.js` still runs the state machine and calls in here with a few lines at a time.

- `feel.js`: pure numbers and helpers (no three.js, no DOM). Tune `FEEL` to change the feel.
  - `groundAccel`: quick first steps, a gentle build to top speed, a firm stop and a short skid when reversing.
  - `turnRate`: snappy turns while walking, heavier carving at a sprint.
  - `runLean`: the body leans forward with speed and a little more while speeding up.
  - `rollLanding`, `canVault`, `vaultArc`, `windOnKite`: landing rolls, low-wall vaults and wind on the kite.

Keys, gamepad and touch all reach the hero as the same intent, so every change here applies to all three.
Fights, parry timing and the Cat Horse do not go through these helpers: attacks keep their own motion (`stepAction`)
and riding keeps `src/mechanics/mount/`.

Check: `node tools/move-check.mjs` prints the curves; then press `U` in game and run, stop, reverse and glide.
