# The next songs

Written 2026-12-22. Numbers 1 to 3 have trial recordings made on the free plan (README.md, "Songs being tried"); 4 to 6 are not made yet.
Make the ones to keep on the paid plan, two takes at most each. Before publishing any of them, check that the plan in use on that day allows it (README.md, "What the terms allow").

## What is weak now

Found by measuring the files, not by ear, so listen before replacing one. "Quiet" is loudness against the song's own average of about −14 LUFS.

| Song | What is weak |
|---|---|
| Bell Mother | No recording: bells and strings made in code |
| `fight` | The shortest (2:12). Six quiet seconds after the first blow (now skipped), a less steady beat than `boss`, and it dips again at 1:30 |
| `boss` | The same quiet opening (now skipped), then almost one loudness to the end: it never climbs |
| `badlands` | Two near-silent seconds at the start of every round, then 50 s at −17 to −18 before it gets going |
| `home` | Fades for its last ten seconds, so the village falls silent at every repeat |
| `peak` | The least steady beat of all; may be right for a snowy summit |
| Night | No song: the composed night score plays |

## Prompts

Vocals off unless it says otherwise. No artist, band, game, film or existing song is named, and nothing is uploaded.

1. **Die Glockenmutter** (`bell-mother.m4a`). German lyrics and section plan: `bell-mother.md`. Vocals on.
   `grand orchestral and choral boss battle, dramatic dark waltz in D minor, 3/4 at 66 bpm, solo soprano singing in German over a huge mixed choir, tolling church bells, low brass, racing strings, pipe organ, harpsichord, deep war drums, slow menacing verses, soaring chorus, double-time finale, ends on one voice and one bell`
2. **Battle** (`fight.m4a`).
   `driving orchestral battle music, D minor, 150 bpm, 4/4, full energy from the first bar, no intro, galloping strings, taiko and snare, bright brass melody you can hum, fiddle runs, wooden flute answering, steady beat throughout, no fade out, instrumental`
3. **Great Beast** (`boss.m4a`).
   `epic boss fight, orchestra and wordless choir, C minor, 132 bpm, 4/4, starts at once with low brass and war drums, heavy half-time middle, then climbs a key higher to a blazing final theme, organ and bells, no fade out, instrumental`
4. **Cinderscar** (`badlands.m4a`).
   `desert of cooling lava, adventurous and a little dangerous, E phrygian, 100 bpm, hand drums and plucked lute from the first bar, low strings, hammered metal, lonely reed melody, steady loudness, no fade in, no fade out, instrumental`
5. **Lanternrest** (`home.m4a`).
   `warm village evening, F major, 84 bpm, fiddle, accordion, soft guitar, clarinet, light hand percussion, a cosy tune that comes round, steady loudness, no fade out, instrumental`
6. **Night** (new: `night.m4a`, and a line in `FILES` in `src/song.js`).
   `quiet starry night, A minor to C major, 66 bpm, celesta, harp, soft strings, distant wordless voice, lots of space, tender, no drums, no fade out, instrumental`

## Checks for a take

Loudness −14 LUFS and peaks under −0.1 dBFS after levelling; full strength within one second for 2 and 3 (then take their `ENTRY` line out
of `src/song.js`); first and last second equally loud so the loop does not sag; AAC, 48 kHz, 128 kb/s, no metadata. For the Bell Mother,
measure where each section starts and fill in `BELL_MOTHER.times` in `src/bossong.js`.
