# Die Glockenmutter (The Bell Mother): song brief

The song for the world boss the Temples team is building: the Bell Mother, who rings drowned bells for a forgotten village.
Words, style text and plan are the project's own. The prompt names no artist, composer, game, film or existing song, and no
reference audio is uploaded.

**For testing only.** The audio is made on Suno's free plan, which allows personal, non-commercial use only (see README.md in
this folder). Do not put the audio in any public repository, release, store build or paid product until the project owner
confirms that a plan which allows it is in place. If it cannot be used, the game rings its own bells made in code.

## Lyrics (German, the version to sing)

```
[Intro]
(bells, harpsichord, cello: slow waltz)

[Verse 1]
Tief unter Wasser, da schlafen die Glocken,
tief unter Wasser, da schläft unser Dorf.
Keiner mehr weiß, wo die Kinder einst spielten,
keiner mehr kennt unsre Namen, kein Wort.

[Chorus]
Läute, o läute, du Glocke im Grund,
ruf ihre Namen mit ehernem Mund.
Wer nicht vergessen ist, geht nicht verloren,
läute, bis einer dich hört.

[Verse 2]
Ich bin die Mutter versunkener Glocken,
ich trage ihr Läuten im kalten See.
Kommst du mit Fackeln, mit Schwertern und Fragen,
hör ihre Stimmen, bevor ich vergeh.

[Bridge: low choir]
Eins für die Mühle, zwei für den Steg,
drei für die Kinder am Wasserweg,
vier für die Alten, fünf für das Licht,
sechs für dich, Fremder: vergiss uns nicht!

[Finale: fast]
Hört ihr sie? Hört ihr sie? Glocken im Sturm!
Wasser bricht, Wasser singt, Glocke und Turm!
Ruft sie beim Namen, ruft sie nach Haus,
solang eine Glocke noch klingt, löscht uns keiner aus!

[Final Chorus]
Läute, o läute, du Glocke im Grund,
ruf ihre Namen mit ehernem Mund.
Wer nicht vergessen ist, geht nicht verloren,
läute, bis einer dich hört!

[Outro: quiet, solo voice and one bell]
Schlaft nun, ihr Glocken. Schlaf nun, mein Dorf.
Ihr seid nicht vergessen.
```

Notes on the German: the verses fall in threes (TIEF un-ter WAS-ser, da SCHLA-fen die GLO-cken), which sits on a waltz;
every stressed syllable lands on a natural word stress. "Grund" is the bed of the lake, "ehern" is old and poetic for
"made of bronze", "unsre" is the sung short form of "unsere", and "vergeh" drops the final e as songs do.

## Lyrics (French, second version)

```
[Verse 1]
Sous l'eau profonde dorment les cloches,
sous l'eau profonde dort mon village.
Plus personne ne sait où jouaient les enfants,
plus personne ne sait nos noms ni notre âge.

[Chorus]
Sonne, oh sonne, cloche du fond,
crie leurs noms de ta bouche de bronze.
Qui n'est pas oublié n'est jamais perdu,
sonne, jusqu'à ce qu'on t'entende.

[Verse 2]
Je suis la mère des cloches englouties,
je porte leur chant au fond du lac glacé.
Tu viens avec torches, épées et questions,
écoute leurs voix avant que je m'efface.

[Bridge]
Une pour le moulin, deux pour le pont,
trois pour les enfants qui dansaient en rond,
quatre pour les vieux, cinq pour la lumière,
six pour toi, étranger : n'oublie pas nos prières !

[Finale]
Les entends-tu ? Les entends-tu ? Cloches dans l'orage !
L'eau qui gronde, l'eau qui chante, de rivage en rivage !
Appelle leurs noms, ramène-les au port :
tant qu'une cloche sonne, personne n'est mort !

[Outro]
Dormez, mes cloches. Dors, mon village.
Vous n'êtes pas oubliés.
```

The French sings well but more evenly (French stresses the end of each phrase, not each word), so the German is the main
version; the French is there for a second take or a later language choice.

## What it means (English)

- Deep under the water the bells are sleeping; deep under the water our village sleeps. No one knows any more where the
  children used to play; no one knows our names any more, not one word.
- Ring, oh ring, you bell on the lake bed; call their names with your mouth of bronze. Whoever is not forgotten is not lost.
  Ring until someone hears you.
- I am the mother of the sunken bells; I carry their ringing in the cold lake. If you come with torches, swords and
  questions, hear their voices before I fade.
- One for the mill, two for the jetty, three for the children by the water path, four for the old ones, five for the light,
  six for you, stranger: do not forget us!
- Do you hear them? Bells in the storm! The water breaks, the water sings, bell and tower! Call them by name, call them
  home: as long as one bell still sounds, no one can blot us out.
- Sleep now, you bells. Sleep now, my village. You are not forgotten.

## Style text (as typed into Suno)

```
dark romantic waltz at 66 bpm, solo soprano singing in German, low male choir, church bells, cello, harpsichord, deep war drums, slow 3/4 waltz building to a double-time driving finale, quiet bell ending
```

Title on Suno: "Die Glockenmutter". Model: v6-mini. Vocals: female. No reference audio, no persona, no "cover" or
"extend" of anything. Two takes were made on the free plan (3:19 and 3:36); they stay private on Suno and nothing was
shared or published. They are not downloaded into this folder.

## Plan of the song, and the cues the game uses

Agreed with the Temples team: a waltz at 66 beats a minute in 3/4, key of D minor (one bar = 180/66 s, about 2.73 s).
The boss's blows land on beat 1; the warning toll one bar before is the fight's own sound, not part of the music.
Phase 3 plays in double time (132, two fast bars to one bar at 66), so beat 1 never moves and a change of phase waits for
the next bar line.

| Cue | Section | Bars | Planned time | Plays during |
|---|---|---|---|---|
| `bm_wake` | Intro, verse 1 and chorus: slow waltz, bells and harpsichord | 16 | 0:00–0:44 | phase 1 |
| `bm_storm` | Verse 2 and the counted bells: choir and drums enter, a toll every 2 bars | 16 | 0:44–1:27 | phase 2 |
| `bm_lament` | Fast finale and final chorus, highest and most open, ends on a held note | 24 | 1:27–2:33 | phase 3 |
| `bm_silence` | Quiet ending: one voice and one bell (`bm_last_ring` on its first bar) | 3 | after the fall | the Bell Mother falls |

Fight cues named by the Temples team (`bm_toll_low` D2, `bm_toll_mid` A2, `bm_toll_high` D3, `bm_toll_chord` D-F-A in
phases 2 and 3, `bm_parry_ring`) are in the same key, so they always sit inside the music.

Suno does not keep to a planned clock. A third and a fourth take were made on 2026-12-22 with a fuller style text (number 1 in
`next-songs.md`); one, 3:27 long, is on trial with `?songs=new` (see README.md). Its sections were found by measuring loudness and
beat, not by ear: opening 0:00–0:43 (16 bars), storm 1:03–1:34 (12), finale 2:18–2:46 (11), ending from 3:19. Its bars are 2.5 to
2.7 s long, so each section is played up to 7 % slower, at the same pitch, to make its bars exactly 2.73 s. Everywhere else
`BELL_MOTHER.times` is empty and the game plays its own bells made in code, on exactly this bar grid.

## In the game

`src/bossong.js` runs it. The fight sends `music:boss` with `{ id: 'bellmother', phase }` (1 to 3 for the phases, 4 for
the ending, 0 to stop); `worldboss:fallen` also starts the ending. A change of phase waits for the next bar line. The music
sends `music:bar` with `{ id, bar, section, t }` on every bar, and `bossClock()` gives the start time and bar length, so
the fight can line its blows up with beat 1. While a voice line plays (dialogue, or `boss:voice` with `{ seconds }`) the
music drops to 40 %. The music volume setting controls it, and the normal place music is silent while it plays.
