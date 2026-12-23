# Music

The recorded songs of Dwamptopia. `src/song.js` chooses one by where the player is and whether a fight is on; `src/audio.js`
tells it what is wanted. A song loads the first time it is needed (the fight song right after the first place song), so the
page does not wait for any of them. A missing or broken file leaves the composed score playing, as before the songs existed.

| File | Title | Where it plays | Made with | Date |
|---|---|---|---|---|
| `woodland-serenity.m4a` | Woodland Serenity | Main theme: title screen, Sunmeadow Vale, The Hollow Crown, and any place whose own song is missing or still loading | the project's own song | before 2026-12 |
| `home.m4a` | Aglitica Hearthside | Inside the village | Suno | 2026-12-22 |
| `highlands.m4a` | Aglitica Pinecrown | Pinecrown Highlands | Suno | 2026-12-22 |
| `marsh.m4a` | Aglitica Glimmerfen | Glimmerfen | Suno | 2026-12-22 |
| `badlands.m4a` | Aglitica Cinderscar | Cinderscar | Suno | 2026-12-22 |
| `peak.m4a` | Aglitica Halcyon Peak | Mount Halcyon | Suno | 2026-12-22 |
| `fight.m4a` | Aglitica Skirmish | Any fight outside a hunt or boss: fades in within about a second, stays about 3.5 s after the fight, then the place song continues where it stopped | Suno | 2026-12-22 |
| `boss.m4a` | Aglitica Great Beast | Boss fights, and fights during a hunt | Suno | 2026-12-22 |
| `bell-mother.m4a` | Die Glockenmutter | The fight against the Bell Mother, sung in German (`src/bossong.js`) | Suno, **free plan** | 2026-12-22 |

Not made: a night song. It was generated, but the account had no downloads left, so night keeps the composed night score.

## Songs being tried (not in this folder, not in Git)

Two more songs were made on 2026-12-22 on Suno's **free** plan (model v6-mini), which gives no commercial rights. They are for
testing on the maker's own computer only and must not be committed, released or shared. They sit in `tools/_songs/`, which Git
ignores and releases leave out. To hear them in the game, open it on your own computer with `?songs=new` at the end of the address.

| File in `tools/_songs/` | Title | Would replace | Length | Loudness |
|---|---|---|---|---|
| `fight.m4a` | Battle | `fight.m4a` | 2:45, 150 bpm, full strength from the first bar | −14.1 LUFS |
| `boss.m4a` | Great Beast | `boss.m4a` | 2:47, about 135 bpm, full strength from the first bar | −14.1 LUFS |

The prompts are numbers 1 to 3 in `next-songs.md`. If one is liked, make it again on the paid plan and put that recording here.
`bell-mother.m4a` came from the same session; the project owner decided on 2026-12-23 to use it in the game as it is.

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
