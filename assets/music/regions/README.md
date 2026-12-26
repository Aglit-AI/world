# Regional music pilot

## Private Dev recordings · 2026-12-26

The project owner supplied these six original instrumentals and identified their source as ACE Music v1 Flash running in Google Colab. This attribution comes from the owner. No generation settings or independent rights verification accompanied the files. Scope is private Dev evaluation only. Keep the recordings out of public pushes, builds and releases pending separate clearance.

The six stereo 48 kHz AAC files were copied byte-for-byte from the supplied M4As with no edits, transcoding or use of earlier drafts. The player loops each entire M4A, so check the decoded boundary for silence, clipped attacks and doubled beats. Match the perceived level of the existing exploration music.

| In-game area | File |
| --- | --- |
| Mission District, San Francisco | painted-sunlight.m4a |
| SoMa, San Francisco | tomorrows-garden.m4a |
| Greenwich Village, New York | midnight-poetry.m4a |
| West Lake, Hangzhou | moon-over-west-lake.m4a |
| Central Tokyo including Shibuya | neon-fireflies.m4a |
| Golden Gate Bridge | beyond-the-mist.m4a |

The polygons in `src/musicRegions.js` are approximate. The player uses the character's Earth coordinates and waits 1.25 seconds at ordinary crossings. Jumps of roughly 500 metres or more switch the request immediately. Berkeley and unlisted places keep their existing routes.

Run `node tools/check-music-regions.mjs` for simulated transitions. With the recordings present, travel in Dev and check one regional request at a time, crossfades, loop seams, battle return and tab hiding. A missing recording falls back to the existing place music and retries after 20 seconds of mixer time.
