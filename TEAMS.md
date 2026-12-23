# Who owns what

One project, one branch (dev-swarm), one owner per file. Commit your own paths early and often. If you need a change in somebody else's
file, write it under Requests with your team's name; the owner does it and removes the line.

| Team | Owns |
|---|---|
| Start | `src/world.js`, `src/lanternrest.js`, `src/anime/env/`, title scene, the opening, quests and dialogue |
| Own world | `src/home/`, `src/creator/`, `src/pet/`, `src/anime/slimes.js`, the tutorial |
| Together | `src/net/`, `src/talk/`, `server/` except `server/link/`, hunts (`src/hunt*.js`, `src/huntui.css`) |
| Connector | `src/link/`, `server/link/`, `LINK.md`, `MCP.md` |
| Music | `src/song.js`, `assets/music/`, choosing a song in `src/audio.js` |
| Mobile | `mobile/`, `src/touch*.js`, `touch.css` |
| Performance | `PERF.md`, `tools/perf*` (measures only; fixes go through the owners) |
| Coordination | releases, `CONTRACT.md`, `TEAMS.md` table, the shared files' overall shape, anything not listed |

## Requests

* Start → Coordination (`src/player.js`, `boomObstacle`): the camera goes into village roofs, because probes more than 3.8 m above
  the ground are skipped and roofs reach 7–10 m. `G.sys.world.roofTop(x, z)` now gives the highest roof there (or -Infinity).
  Please change the skip line to:
  `const py = oy + dy * t; if (py - heightAt(x, z) > 3.8 && py > (w.roofTop ? w.roofTop(x, z) : -Infinity) + 0.3) continue;`
  and, just after it, `if (w.roofTop && py <= w.roofTop(x, z) + 0.3 && py - heightAt(x, z) > 3.8) return Math.max(0.8, t - 0.6);`
  so a probe inside a roof shortens the boom.
