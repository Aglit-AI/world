# Aglit World agent guide

Aglit World is an original open-world action RPG in the browser: plain JavaScript modules, three.js, no build step.

## Before you change code

- Read the decisions at the top of `CONTRACT.md`; they override older text. The rest of that file says how modules fit together.
- `src/data.js` holds all content. `src/main.js` starts the game and runs the frame. `src/anime/` holds the heroes, world art, slimes and Veyrhowl.
- `HUNT.md` and `SYSTEMS.md` describe work in progress (beast hunts, building, parrying, music). `server/` is the multiplayer server, also in progress.
- Everything must be original. Other games are references for mechanics only: never copy their names, characters, art, music or interface.
- The title screen offers only Google and Apple sign-in (`src/account.js`). Do not add another login.

## Try and check it

1. Run `python3 tools/serve.py 8080` and open http://127.0.0.1:8080/.
2. Press `U` for the Try things panel: fights, slimes, travel, levels and time of day.
3. Run `node tools/validate.mjs`, and play the part you changed. Check the browser console for errors.

## Commit

Work on `dev-swarm` and open a pull request to `main`. Commit only your own changes, with a short review guide:

```text
Make the slimes hop higher

Guide: slime-hop | Higher slime hops

Slimes clear tall grass when they hop.

* src/anime/slimes.js
  Raise the hop height.
```

This repository is public. Keep internal addresses, team and device names, account details, logs and credentials out of files, commits and pull requests.
