# Music

The recorded songs of Aglitica. `src/song.js` chooses one by where the player is and whether a fight is on; `src/audio.js`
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

Not made: a night song. It was generated, but the account had no downloads left, so night keeps the composed night score.

Boss song, for testing only: "Die Glockenmutter", for the Bell Mother world boss. Its own words, style text and plan are
in `bell-mother.md`. Two takes exist privately on Suno; neither is in this folder. Until a take is cleared for use and its
section times are measured, `src/bossong.js` plays bells made in code on the same 66 beats-a-minute plan.

## How the files were prepared

All are AAC in m4a, 48 kHz, 128 kb/s, under 4 MB each, loudness matched to the main theme (about −14 LUFS, peaks at or below −0.1 dBTP).
The Suno files had their last seconds cut (Suno endings fade or stop), a short fade at each end so the loop point is soft,
and all metadata removed. Prompts were instrumental only, described the mood, key, tempo and instruments in plain words, and named no
artist, song, game or film. The songs are private on Suno; nothing was published or shared.

## What the terms allow

The Suno songs were made on the free plan. Suno's terms for the free plan allow personal, non-commercial use only; the songs
belong to Suno, and commercial use needs a paid plan at the time the song is made (a later upgrade does not cover earlier songs).

So, until the project owner confirms that a plan which allows it is in place:

- These files stay in this project only. Do not put them in any public repository, release, store build or paid product.
- If the game is published commercially, regenerate or replace the Suno songs under a paid plan first, or remove them; the game
  then falls back to the composed score and the main theme by itself.
