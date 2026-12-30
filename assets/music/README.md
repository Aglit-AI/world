# Music

Dream World recordings (badlands, bell-mother, boss, fight, highlands, home, marsh and peak) and bell-mother.md live in ../worlds/dwamptopia/music/.

Only approved regional recordings and the paid fight and boss cues are routed.
The title and unscored areas share Where the Ferns Open. The Bell Mother uses the game's own instruments.
The table records provenance. Archived files are kept intact and excluded from playback.

| File | Title | Where it plays | Made with | Date |
|---|---|---|---|---|
| `woodland-serenity.m4a` | Woodland Serenity | Archived | the project's own song | before 2026-12 |
| `home.m4a` | World Hearthside | Archived | Suno | 2026-12-22 |
| `highlands.m4a` | World Pinecrown | Archived | Suno | 2026-12-22 |
| `marsh.m4a` | World Glimmerfen | Archived | Suno | 2026-12-22 |
| `badlands.m4a` | World Cinderscar | Archived | Suno | 2026-12-22 |
| `peak.m4a` | World Halcyon Peak | Archived | Suno | 2026-12-22 |
| `fight.m4a` | World Skirmish | Any fight outside a hunt or boss: fades in within about a second, stays about 3.5 s after the fight, then the place song continues where it stopped | Suno | 2026-12-22 |
| `boss.m4a` | World Great Beast | Boss fights, and fights during a hunt | Suno | 2026-12-22 |
| `bell-mother.m4a` | Die Glockenmutter | Archived | Suno, **free plan** | 2026-12-22 |

Night uses the same recorded exploration music as daytime.

The local trial switch was retired. Free-plan takes must remain outside playback.

## How the files were prepared

All are AAC in m4a, 48 kHz, 128 kb/s (the main theme 144), under 4 MB each, loudness matched to the main theme (about −14 LUFS, peaks at or below −0.1 dBFS).
The main theme was Opus inside an m4a until 2026-12-22, which Apple's own audio tools could not open; it is now the same recording as AAC.
`fight` and `boss` open with one blow and then six quiet seconds, so `ENTRY` in `src/song.js` starts and repeats them from the first full bar.
The Suno files had their last seconds cut (Suno endings fade or stop), a short fade at each end so the loop point is soft,
and all metadata removed. Prompts were instrumental only, described the mood, key, tempo and instruments in plain words, and named no
artist, song, game or film. The songs are private on Suno; the files here are the published copies.

The next songs to make, what is weak in these ones, and the prompts are in `next-songs.md`.

## What the terms allow

**Exception: `bell-mother.m4a`** was made on the free plan, which allows non-commercial use only. Replace it with a take made on the
paid plan before anything that earns money uses it.

The project owner made the other Suno songs on a paid Suno plan (confirmed by the owner on 2026-12-22), which allows commercial use of
songs made while the plan is active. They may be part of the public repository, releases and store builds. Make new songs on the
paid plan too, and note the date in the table above.
