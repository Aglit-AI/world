# Who owns what

One project, one branch (dev-swarm), one owner per file. Commit your own paths early and often. If you need a change in somebody else's
file, write it under Requests with your team's name; the owner does it and removes the line.

| Team | Owns |
|---|---|
| Start (also Wardrobe) | `src/wardrobe/`, `src/world.js`, `src/lanternrest.js`, `src/anime/env/`, title scene, the opening, quests and dialogue |
| Own world (also Gear) | `GEAR.md`, `src/gear*.js`, `src/huntgear.js`, gear parts of `src/huntdata.js`, reward numbers, `src/home/`, `src/creator/`, `src/pet/`, `src/anime/slimes.js`, the tutorial |
| Together | `src/net/`, `src/talk/`, `server/` except `server/link/`, hunts (`src/hunt*.js`, `src/huntui.css`) |
| Connector (also Carry) | `src/carry/`, `src/link/`, `server/link/`, `LINK.md`, `MCP.md` |
| Music | `src/song.js`, `assets/music/`, choosing a song in `src/audio.js` |
| Music (also Townsfolk) | `src/barks.js`, `src/townfight.js`, `src/enemies.js` |
| Mobile (also Timing) | `src/timing/`, `mobile/`, `src/touch*.js`, `touch.css` |
| Performance | `PERF.md`, `tools/perf*` (measures only; fixes go through the owners) |
| Coordination | releases, `CONTRACT.md`, `TEAMS.md` table, the shared files' overall shape, anything not listed |

## Requests

- Start → Together: Sorrel is now a boy (Allen's decision). Please change "since she was little" to "since he was little" in
  `server/voice/personas.mjs` (Maren's `me`), and "What was Sorrel like when she was small?" to "...when he was small?" in
  `src/talk/lines.js`. If voices are picked per character, give Sorrel a young male voice.
- Connector  Own world: Lucas (`src/creator/lucas.js`, `ask.js`) reads `G.sys.link.state()` for `{open, connected, name, busy}`
  when it exists, shows a Connect button only if `G.sys.link.connect` exists, and listens for a `link:changed` event.
  Until then he says nothing is connected. Please provide these, or write here the names you chose and we will follow.
- Mobile → Together: Google sign-in for the phone apps (no hurry; Continue local works). In `server/`: (1) `/auth/login` accepts
  `app=ios|android` and `challenge` (PKCE S256); when present, after sign-in keep the challenge with a one-time code (single use,
  about two minutes) and redirect to `ai.aglit.aglitica://auth?code=CODE` instead of setting the cookie. (2) New `POST /auth/app`
  with form `code` and `verifier`: check the challenge, delete the code, set the usual session cookie, redirect to `/`.
  Details in `mobile/SIGN-IN.md`. The apps already do their half.
- Own world → Start: the tutorial (`src/tutorial/`) starts itself 1.5 s after `game:start` with `isNew`, once `G.mode` is `play`.
  If the opening needs the screen longer, call `G.sys.tutorial.wait(true)` when it begins and `wait(false)` when it hands over;
  or keep it waiting and call `G.sys.tutorial.start({fresh:true})` yourself. Its last card points to Elder Wick at the Warden Hall.
  Tell us here if he should say something different there.
- Gear → Together: heroes have no levels now (GEAR.md, CONTRACT.md). `src/huntui.js` still prints numbers: "Level N" on writs
  (about lines 1271, 1294), on forged weapons (1400) and on harness tempering (1442, 1459-1463), and `heroLevel()` decides the
  "hard going" warning (948). Please show writs with `dangerFor(w.level, heroId)` from `src/gear.js` (gives `{word, gap, tone}`,
  for example "Hard"), drop the number on pieces, and let hard going use the same `gap`. In `src/hunt.js` the xp chips and
  `grantPartyXp` can go: `rewardsOf` already returns `xp: 0`. Damage for shared rooms comes later as pure functions in `src/gearmath.js`.
