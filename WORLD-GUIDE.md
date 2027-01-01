# World code reference

## Before you change code

- Read the decisions at the top of `CONTRACT.md`; they override older text. The rest of that file says how modules fit together.
- `src/worlds/dwamptopia/content/data.js` holds all content. `src/main.js` starts the game and runs the frame. `src/anime/` holds the heroes, world art, slimes and Veyrhowl.
- `HUNT.md` and `SYSTEMS.md` describe work in progress (beast hunts, building, parrying, music). `server/` is the multiplayer server, also in progress.
- Everything must be original. Other games are references for mechanics only: never copy their names, characters, art, music or interface.
- The title screen offers only Google and Apple sign-in (`src/account.js`). Do not add another login.

## World interface

For UI work use the [interface rules](WORLD-REFERENCE.md#world-interface) and shared controls. For wildlife use the [animal field guide](skills/world-menu-design/SKILL.md#animal-field-guide). Follow [localization](LOCALIZATION.md) for all player text. Keep English fallback, update supported catalogs and check both languages.

## Try and check it

For World Dev play checks, use Solo. When the current user has already confirmed the “Before you play” terms, privacy notice and age or guardian requirements, check the required box and continue without asking again. Reuse that approval across repeat checks of the same prompt for that user. Leave optional analytics off. This approval is limited to the unchanged World Dev prompt and does not cover other users or new terms.

For local testing when needed, reuse a running server or start one.

1. Run `python3 tools/serve.py 8080` and open http://127.0.0.1:8080/.
2. Press `U` for the Try things panel: fights, slimes, travel, levels and time of day.
3. Validate changes with `node tools/validate.mjs`. When a session is available, play the changed part and check console errors.

## Commit

Work on `dev-swarm`. After Dev integration, open a pull request to `main` when authorized. Commit only your own changes, with a short review guide:

```text
Make the slimes hop higher

Guide: slime-hop | Higher slime hops

Slimes clear tall grass when they hop.

* src/worlds/dwamptopia/creatures/slimes.js
  Raise the hop height.
```

This repository is public. Keep internal addresses, team and device names, account details, logs and credentials out of files, commits and pull requests.
