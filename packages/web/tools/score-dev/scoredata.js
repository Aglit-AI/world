// =============================================================================
// Lumenreach — systems/scoredata.js
// The written score: ten cues around one tune, "The Lamp Left Burning" (THEME in ./data.js).
// Every pitch below is composed note data; nothing here is random. No DOM, no audio.
//
// HOW TO READ IT
//   chords   one entry per bar, bars split by |. "Ab:4 Eb/G:3" = two chords inside one bar.
//   tr()     a written line:  "E5:2 F#5:1 | B4:3"   note:beats, + stacks notes, - rests,
//            ~ ties to the note before, ! accents, ? softens, % repeats the bar before.
//            A duration stays in force until the next one is given.
//   hold()   sustained voicing of each chord (common tones are tied over)
//   run()    broken-chord figure: a pattern of indexes into the chord's voicing
//   stab()   short repeated chords or single notes: [beat, length, accent, index?]
//   dr()     drum grid, one character per step, spaces ignored
// Layers: 0 bed, 1 pulse, 2 tune, 3 heat (Cadence 3+), 4 blaze (Cadence 6+ or enraged).
// In the exploration cues layer 3 is "air": wordless voices that join while the hero glides.
// "beats" are quarter notes, except in 6/8 and 7/8 where they are eighths (see `unit`).
// =============================================================================
import { THEME, SCORE_CUES } from '../../src/mechanics/systems/data.js';

// -----------------------------------------------------------------------------
// 1. NOTATION
// -----------------------------------------------------------------------------
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
export const noteName = (m) => NAMES[m % 12] + (Math.floor(m / 12) - 1);
/** 'F#4' -> 66 */
export function midi(s) {
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(s);
  if (!m) throw new Error('bad note ' + s);
  return PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1);
}
const QUAL = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], sus: [0, 5, 7], 5: [0, 7] };
const chordCache = {};
/** 'D/F#' -> { sym, root, bass, pcs:[...], minor } (pitch classes) */
export function chord(sym) {
  if (chordCache[sym]) return chordCache[sym];
  const m = /^([A-G])(#|b)?(maj7|m7|m|7|sus|5)?(?:\/([A-G])(#|b)?)?$/.exec(sym);
  if (!m) throw new Error('bad chord ' + sym);
  const acc = (x) => (x === '#' ? 1 : x === 'b' ? 11 : 0);
  const root = (PC[m[1]] + acc(m[2])) % 12, q = m[3] || '';
  return (chordCache[sym] = { sym, root, bass: m[4] ? (PC[m[4]] + acc(m[5])) % 12 : root, pcs: QUAL[q].map((i) => (root + i) % 12), minor: q === 'm' || q === 'm7' });
}
const tr = (inst, layer, vel, text, o) => Object.assign({ kind: 'line', inst, layer, vel, text }, o);
const hold = (inst, layer, vel, dict, o) => Object.assign({ kind: 'hold', inst, layer, vel, dict }, o);
const run = (inst, layer, vel, dict, pat, step, o) => Object.assign({ kind: 'run', inst, layer, vel, dict, pat, step }, o);
const stab = (inst, layer, vel, dict, hits, o) => Object.assign({ kind: 'stab', inst, layer, vel, dict, hits }, o);
const dr = (layer, vel, text) => ({ kind: 'drums', inst: 'drums', layer, vel, text });
const _ = null;
const x = (n, s) => Array(n).fill(s).join(' | ');

// -----------------------------------------------------------------------------
// 2. SHARED MATERIAL (E minor / G)
// -----------------------------------------------------------------------------
const themeText = (from, to) => THEME.bars.slice(from - 1, to).map((b) => b.map(([m, d]) => NAMES[m % 12] + (Math.floor(m / 12) - 1) + ':' + d).join(' ')).join(' | ');
const themeChords = (from, to) => THEME.chords.slice(from - 1, to).join(' | ');
// The second voice of the theme: it moves while the tune holds, rises where the tune falls, and
// leans on a suspension at the half-way phrase end (bar 8: the A of bar 7 held over G, then let go).
const COUNTER = 'G4:3 | D4:1 E4 G4 | ~G4:2 E4:1 | G4:1 F#4 E4 | G4:2 C5:1 | A4:3 | E4:1 G4 A4 | ~A4:1 G4:2 | '
  + 'E4:2 A4:1 | ~A4:1 D5 C5 | B4:3 | G4:3 | E4:3 | D4:3 | E4:1 D4 C4 | B3:3';
// bars 10 to 12 climb A, B and drop to E while the tune falls A, G, E: no hollow octaves under the high point
const THEME_BASS = 'C3:3 | B2 | A2 | E2 | C3 | D3 | C3 | B2 | A2 | A2 | B2:3 | E2 | A2 | B2 | C3 | E2';
// left hand, bass note first
const LH = {
  C: 'C3 G3 C4 E4', 'G/B': 'B2 G3 B3 D4', Am7: 'A2 E3 G3 C4', Em: 'E2 B2 G3 B3', D: 'D3 A3 D4 F#4', Am: 'A2 E3 A3 C4',
  'D/A': 'A2 F#3 A3 D4', G: 'B2 G3 B3 D4', Bm: 'B2 F#3 B3 D4', 'D/F#': 'F#2 D3 A3 D4',
};
const LH_ROOT = Object.assign({}, LH, { G: 'G2 D3 B3 D4' });
// three-part pad, close voice leading
const PAD = {
  C: 'G3 C4 E4', 'G/B': 'G3 B3 D4', Am7: 'G3 C4 E4', Em: 'G3 B3 E4', D: 'F#3 A3 D4', Am: 'A3 C4 E4',
  'D/A': 'A3 D4 F#4', G: 'G3 B3 D4', Bm: 'F#3 B3 D4', 'D/F#': 'F#3 A3 D4',
};
const UPDOWN = [0, 1, 2, 3, 2, 1];

// -----------------------------------------------------------------------------
// 3. CUES
// -----------------------------------------------------------------------------
const RAW = {
  // ---- TITLE: rubato piano alone, then the pad, then a solo voice takes the tune ----
  title: {
    scale: 'E F# G A B C D', unit: 1, lilt: [1.03, 0.96, 1.01],
    form: ['wake', 'alone', 'shared', 'embers'],
    sections: {
      wake: { chords: 'Em | Am7 | G/B | D/A', rub: '6567', dyn: '3345', tracks: [
        run('lh', 0, 0.42, LH, UPDOWN, 0.5, { ped: 1 }),
        tr('piano', 0, 0.5, 'B5:3 | -:1 G5:1 E5 | D5:3 | -:1 A4:1 D5'),
      ] },
      alone: { chords: themeChords(1, 16), rub: '5557555755575568', dyn: '4444556455665443', tracks: [
        run('lh', 0, 0.4, LH, UPDOWN, 0.5, { ped: 1 }),
        tr('piano', 0, 0.66, themeText(1, 16)),
        hold('strings', 1, 0.34, PAD, { from: 9 }),
      ] },
      shared: { chords: themeChords(1, 16), rub: '5556555655565578', dyn: '5555667567887654', tracks: [
        run('lh', 0, 0.42, LH, UPDOWN, 0.5, { ped: 1 }),
        tr('piano', 0, 0.44, COUNTER),
        hold('oo', 1, 0.34, PAD),
        tr('cello', 1, 0.42, THEME_BASS),
        tr('solo', 2, 0.6, themeText(1, 16)),
      ] },
      embers: { chords: 'C | G/B | Am7 | Em', rub: '5679', dyn: '4432', tracks: [
        run('lh', 0, 0.36, LH, UPDOWN, 0.5, { ped: 1 }),
        tr('piano', 0, 0.52, 'G5:2 F#5:1 | D5:3 | C5:2 G4:1 | E4:3'),
        hold('strings', 1, 0.28, PAD),
      ] },
    },
  },

  // ---- VILLAGE: the tune in G major as a light waltz ----
  village: {
    scale: 'G A B C D E F#', unit: 1, lilt: [0.97, 1.02, 1.01],
    form: ['square', 'lane', 'square2'],
    sections: (() => {
      const W = { G: 'B3 D4 G4', 'G/B': 'B3 D4 G4', C: 'C4 E4 G4', Em: 'B3 E4 G4', D7: 'A3 C4 F#4', Bm: 'B3 D4 F#4', Bm7: 'B3 D4 F#4', Am7: 'C4 E4 G4', Am: 'C4 E4 A4', D: 'A3 D4 F#4' };
      const chA = 'G | G/B | C | G/B | Em | D7 | Em | Bm | C | Am7 | Bm7 | Em | Am7 | D | C | G';
      const chB = 'Em | Bm | C | G | Am | D | G | D | Em | Bm | C | G/B | Am | G/B | C | D';
      const tune = 'G5:2 A5:1 | D5:3 | F#5:1.5 E5:.5 C5:1 | D5:3 | G5:2 B5:1 | A5:1.5 F#5:.5 C6:1 | B5:1 G5 E5 | F#5:2 D5:1 | '
        + 'E5:2 G5:1 | C6:3 | B5:1.5 A5:.5 F#5:1 | G5:2 D5:1 | E5:1 F#5 C5 | D5:1.5 B4:.5 A4:1 | B4:1 C5 D5 | G4:3';
      const bassA = 'G2:2 A2:1 | B2:3 | C3:2 C3:1 | B2:2 D3:1 | E3:2 E3:1 | D3:2 C3:1 | E2:2 G2:1 | B2:3 | C3:2 B2:1 | A2:2 C3:1 | B2:2 A2:1 | E2:3 | A2:2 C3:1 | D3:2 D3:1 | C3:2 D3:1 | G2:3';
      const alto = 'B4:3 | G4:1 A4 B4 | G4:2 E4:1 | G4:3 | B4:2 G4:1 | F#4:2 A4:1 | G4:2 B4:1 | ~B4:2 F#4:1 | G4:2 C5:1 | E5:2 D5:1 | ~D5:3 | B4:2 G4:1 | ~G4:2 E4:1 | F#4:3 | G4:1 E4 D4 | ~D4:3';
      const tenor = 'D4:3 | ~D4 | C4 | D4 | E4 | C4:2 D4:1 | B3:3 | D4 | E4 | C4 | B3:2 A3:1 | B3:3 | C4 | A3:2 C4:1 | ~C4:3 | B3:3';
      const oompah = stab('chords', 0, 0.4, W, [[1, 0.8, 0], [2, 0.7, 0]]);
      const tambour = (n) => dr(1, 0.34, x(n, 'd.k.k.'));
      return {
        square: { chords: chA, dyn: '5555665556654544', rub: '5555555555555567', tracks: [
          tr('pluckbass', 0, 0.62, bassA), oompah, tambour(16),
          tr('strings', 1, 0.36, alto), tr('strings', 1, 0.34, tenor),
          tr('piano', 2, 0.62, tune),
        ] },
        lane: { chords: chB, dyn: '4455566644555566', tracks: [
          tr('pluckbass', 0, 0.6, 'E2:3 | B2 | C3 | G2:2 B2:1 | A2:3 | D3 | G2:2 B2:1 | D3:2 D2:1 | E2:3 | B2 | C3:2 C3:1 | B2:3 | A2 | B2 | C3 | D3:2 D2:1'),
          oompah, tambour(16),
          tr('strings', 1, 0.36, 'G4:3 | F#4 | E4 | D4:2 G4:1 | E4:3 | F#4 | G4:2 B4:1 | A4:3 | G4 | F#4 | G4 | ~G4 | E4 | G4 | ~G4 | F#4'),
          tr('strings', 1, 0.32, 'B3:3 | ~B3 | C4 | B3 | C4 | D4 | ~D4 | ~D4 | B3 | D4 | C4 | D4 | C4 | D4 | E4 | D4'),
          tr('pluck', 2, 0.66, 'B4:1 E5 G5 | F#5:2 D5:1 | E5:1 G5:.5 F#5 E5:1 | D5:3 | C5:1 E5 A5 | F#5:1.5 G5:.5 A5:1 | B5:2 G5:1 | A5:3 | '
            + 'G5:1 E5 B4 | D5:2 F#5:1 | E5:1 C5 G4 | B4:3 | C5:1 B4:.5 C5 E5:1 | D5:1 G5 B5 | A5:1.5 G5:.5 E5:1 | F#5:2 A5:1'),
        ] },
        square2: { chords: chA, dyn: '6666776667765654', rub: '5555555555555578', tracks: [
          tr('pluckbass', 0, 0.62, bassA), oompah, tambour(16),
          run('piano', 1, 0.3, W, [2, 1, 0, 1, 2, 1], 0.5, { ped: 1 }),
          tr('strings', 1, 0.34, tenor),
          tr('violins', 2, 0.56, tune), tr('solo', 2, 0.3, alto),
        ] },
      };
    })(),
  },

  // ---- FIELD: single phrases with room around them. The "breath" sections rest the tune, never the air ----
  field: {
    scale: 'E F# G A B C D', unit: 1, lilt: [1.02, 0.98, 1],
    form: ['dawn', 'breath1', 'road', 'breath2', 'lantern', 'breath3'],
    sections: {
      dawn: { chords: 'C | G/B | Am7 | Em | C | D | Am | Em', rub: '55565557', dyn: '44455543', tracks: [
        hold('choir', 3, 0.34, PAD),
        hold('strings', 0, 0.3, PAD),
        run('lh', 1, 0.36, LH, [0, 1, 2], 1, { ped: 1 }),
        tr('piano', 2, 0.6, themeText(1, 4) + ' | -:1 G5:1 F#5 | D5:3 | C5:1 E5 A4 | B4:3'),
      ] },
      breath1: { chords: 'Em | C | Am7 | Bm', dyn: '4443', tracks: [
        hold('choir', 3, 0.34, PAD),
        hold('strings', 0, 0.32, PAD), hold('oo', 0, 0.24, PAD), tr('cello', 0, 0.36, 'E2:3 | C3 | A2 | B2'),
        tr('piano', 2, 0.34, '-:3 | -:2 G5:1 | E5:3 | -:3'),
      ] },
      road: { chords: 'Em | D | C | G | Am | Em | C | D | G | D/F# | Em | C | Am | G/B | C | D', dyn: '4455556656776666', tracks: [
        hold('choir', 3, 0.34, PAD),
        hold('strings', 0, 0.28, PAD),
        run('lh', 1, 0.36, LH_ROOT, UPDOWN, 0.5, { ped: 1 }),
        tr('solo', 2, 0.58, 'B4:1 E5:2 | F#5:1.5 E5:.5 D5:1 | E5:1 C5 G4 | B4:3 | A4:1 C5 E5 | G5:1.5 F#5:.5 E5:1 | ~E5:1 D5 C5 | D5:1 A4:2 | '
          + 'G5:2 B5:1 | A5:1.5 F#5:.5 D5:1 | G5:1 E5 B4 | E5:3 | C5:1 E5 A5 | G5:2 D5:1 | E5:1.5 F#5:.5 G5:1 | F#5:3'),
        tr('piano', 2, 0.32, '-:3 | -:3 | -:3 | -:1 D5:.5 G5 B5:1 | -:3 | -:3 | -:3 | -:1.5 D5:.5 F#5 A5 | -:3 | -:3 | -:3 | -:1.5 G5:.5 C6 E6 | -:3 | -:3 | -:3 | -:1.5 A5:.5 D6 F#6'),
      ] },
      breath2: { chords: 'C | G/B | Am7 | D', dyn: '5443', tracks: [
        hold('choir', 3, 0.34, PAD),
        hold('strings', 0, 0.32, PAD), hold('oo', 0, 0.24, PAD), tr('cello', 0, 0.36, 'C3:3 | B2 | A2 | D3'),
        tr('piano', 2, 0.34, '-:3 | -:1 D5:1 G5 | E5:3 | -:3'),
      ] },
      lantern: { chords: themeChords(1, 16), rub: '5555555655555568', dyn: '5555666566776654', tracks: [
        hold('choir', 3, 0.34, PAD),
        hold('strings', 0, 0.26, PAD), tr('cello', 0, 0.42, THEME_BASS),
        run('lh', 1, 0.36, LH, UPDOWN, 0.5, { ped: 1 }),
        tr('violins', 2, 0.5, themeText(1, 16)), tr('piano', 2, 0.42, COUNTER),
      ] },
      breath3: { chords: 'Em | C | G/B | Am7 | C | D', dyn: '444333', rub: '555556', tracks: [
        hold('choir', 3, 0.34, PAD),
        hold('strings', 0, 0.32, PAD), hold('oo', 0, 0.24, PAD), tr('cello', 0, 0.36, 'E2:3 | C3 | B2 | A2 | C3 | D3'),
        tr('piano', 2, 0.32, '-:3 | -:3 | B5:3 | -:2 G5:1 | E5:3 | -:3'),
      ] },
    },
  },

  // ---- HIGH: B minor, 6/8 counted in eighths. The theme at half speed over wordless voices ----
  high: {
    scale: 'B C# D E F# G A', unit: 0.5, bpm: 198, lilt: [1.02, 1, 0.98, 1.02, 1, 0.98],
    form: ['summit', 'voices', 'thin'],
    sections: (() => {
      const HP = { G: 'G3 B3 D4', 'D/F#': 'F#3 A3 D4', Em7: 'G3 B3 D4', Bm: 'F#3 B3 D4', A: 'E3 A3 C#4', Em: 'G3 B3 E4', D: 'F#3 A3 D4', 'F#m': 'F#3 A3 C#4', Asus: 'E3 A3 D4' };
      const HG = { G: 'D4 G4 B4 D5', 'D/F#': 'D4 F#4 A4 D5', Em7: 'E4 G4 B4 D5', Bm: 'D4 F#4 B4 D5', A: 'C#4 E4 A4 C#5', Em: 'E4 G4 B4 E5', D: 'D4 F#4 A4 D5', 'F#m': 'C#4 F#4 A4 C#5', Asus: 'D4 E4 A4 D5' };
      return {
        summit: { chords: 'G | G | D/F# | D/F# | Em7 | Em7 | Bm | Bm | G | G | A | A | G | G | D/F# | D/F#', dyn: '4444444455665544', tracks: [
          hold('choir', 3, 0.34, HP),
          hold('oo', 0, 0.36, HP), tr('cello', 0, 0.36, 'G2:6 | ~G2 | F#2 | ~F#2 | E2 | ~E2 | B2 | ~B2 | G2 | ~G2 | A2 | ~A2 | G2 | ~G2 | F#2 | ~F#2'),
          run('piano', 1, 0.24, HG, [0, 2, 1, 3, 2, 1], 1, { ped: 1 }),
          tr('piano', 2, 0.56, 'B5:6 | ~B5:2 C#6:4 | F#5:6 | -:6 | A5:6 | G5:2 E5:4 | F#5:6 | -:6 | B5:6 | ~B5:2 D6:4 | C#6:6 | A5:2 E6:4 | D6:4 B5:2 | ~B5:2 G5:4 | A5:6 | ~A5:2 F#5:4'),
          tr('glass', 2, 0.26, 'B5:6 | -:2 C#6:4 | F#5:6 | -:6 | A5:6 | -:6 | F#5:6 | -:6 | B5:6 | -:2 D6:4 | C#6:6 | -:2 E6:4 | D6:6 | -:6 | A5:6 | -:6'),
        ] },
        voices: { chords: 'Bm | A | G | D | Em | Bm | G | A | Bm | F#m | G | D/F# | Em | G | Asus | A', dyn: '4455556666665555', tracks: [
          hold('choir', 3, 0.34, HP),
          hold('strings', 0, 0.3, HP), tr('cello', 0, 0.38, 'B2:6 | A2 | G2 | D3 | E2 | B2 | G2 | A2 | B2 | F#2 | G2 | F#2 | E2 | G2 | A2 | ~A2'),
          run('piano', 1, 0.24, HG, [0, 1, 2, 3, 2, 1], 1, { ped: 1, oct: 1 }),
          tr('choir', 2, 0.52, 'F#4:3 B4 | C#5 A4 | B4 D5 | A4:6 | G4:3 B4 | D5:2 C#5:1 B4:3 | ~B4 G4 | A4 C#5 | D5:4 F#5:2 | C#5:6 | B4:3 D5 | A4:6 | G4:2 A4:1 B4:3 | D5:4 B4:2 | D5:6 | C#5'),
          tr('glass', 2, 0.24, '-:6 | -:6 | -:6 | -:2 A5:1 D6 F#6:2 | -:6 | -:6 | -:6 | -:2 A5:1 C#6 E6:2 | -:6 | -:6 | -:6 | -:2 F#5:1 A5 D6:2 | -:6 | -:6 | -:6 | -:2 E6:1 C#6 A5:2'),
        ] },
        thin: { chords: 'Bm | G | Em7 | A', dyn: '4432', tracks: [
          hold('choir', 3, 0.34, HP),
          hold('oo', 0, 0.36, HP), hold('strings', 0, 0.22, HP), tr('cello', 0, 0.36, 'B2:6 | G2 | E2 | A2'),
          tr('piano', 2, 0.36, '-:6 | -:3 D6:3 | B5:6 | -:6'),
        ] },
      };
    })(),
  },

  // ---- LOW: C sharp minor, 5/4. The cell turned upside down (a step down, a fifth up) over a low ostinato ----
  low: {
    scale: 'C# D# E F# G# A B', unit: 1, lilt: [1, 1, 1, 1, 1],
    form: ['reeds', 'wader', 'lights', 'farside'],
    sections: (() => {
      const O = { 'C#m': 'C#2 G#2 C#3 E3', A: 'A1 E2 A2 C#3', B: 'B1 F#2 B2 D#3', 'G#m': 'G#1 D#2 G#2 B2', E: 'E2 B2 E3 G#3', 'F#m': 'F#2 C#3 F#3 A3', D: 'D2 A2 D3 F#3', 'G#': 'G#1 D#2 G#2 C3', 'C#m/G#': 'G#1 E2 G#2 C#3' };
      const Dn = { 'C#m': 'C#3 G#3', A: 'A2 E3', B: 'B2 F#3', 'G#m': 'G#2 D#3', E: 'B2 E3', 'F#m': 'C#3 F#3', D: 'A2 D3', 'G#': 'G#2 D#3', 'C#m/G#': 'G#2 E3' };
      const V = { 'C#m': 'G#3 C#4 E4', A: 'A3 C#4 E4', B: 'F#3 B3 D#4', 'G#m': 'G#3 B3 D#4', E: 'G#3 B3 E4', 'F#m': 'A3 C#4 F#4', D: 'A3 D4 F#4', 'G#': 'G#3 C4 D#4', 'C#m/G#': 'G#3 C#4 E4' };
      const ost = run('lh', 0, 0.42, O, [0, _, 1, 2, _, 3, _, 2, 1, _], 0.5, { ped: 1 });
      const heart = (n) => dr(1, 0.4, x(n, 'd..d. ..d..'));
      return {
        reeds: { chords: 'C#m | C#m | A | B | C#m | C#m | A | G#m', dyn: '33444554', tracks: [
          hold('choir', 3, 0.32, V),
          ost, hold('cello', 0, 0.34, Dn), heart(8),
          tr('piano', 2, 0.42, '-:5 | -:3 E5:2 | -:2 D#5:1 C#5:2 | B4:5 | -:5 | -:3 G#5:2 | -:2 F#5:1 E5:2 | D#5:5'),
        ] },
        wader: { chords: 'C#m | B | A | E | F#m | C#m | A | G#m', dyn: '55555666', tracks: [
          hold('choir', 3, 0.32, V),
          ost, hold('cello', 0, 0.32, Dn), heart(8), hold('oo', 1, 0.24, V),
          tr('solo', 2, 0.6, 'C#5:2 B4:1 F#5:2 | D#5:3 B4:2 | C#5:2 B4:1 A4:2 | G#4:3 B4:2 | A4:2 C#5:1 F#5:2 | E5:3 C#5:2 | ~C#5:2 E5:1 A5:2 | G#5:3 D#5:2'),
        ] },
        lights: { chords: 'A | B | C#m | C#m | F#m | E | D | G#', dyn: '55665677', tracks: [
          hold('choir', 3, 0.32, V),
          ost, hold('cello', 0, 0.34, Dn), heart(8), hold('strings', 1, 0.28, V),
          tr('choir', 2, 0.56, 'E4:3 C#4:2 | D#4:3 F#4:2 | G#4:5 | E4:3 C#4:2 | A4:3 F#4:2 | G#4:3 B4:2 | A4:3 F#4:2 | G#4:3 C5:2'),
          tr('glass', 2, 0.24, '-:5 | -:5 | -:2 E5:1 G#5 C#6 | -:5 | -:5 | -:5 | -:2 F#5:1 A5 D6 | -:5'),
        ] },
        farside: { chords: 'C#m | E | F#m | A | C#m/G# | A | G# | C#m', dyn: '66655543', rub: '55555567', tracks: [
          hold('choir', 3, 0.32, V),
          ost, hold('cello', 0, 0.34, Dn), heart(8), hold('oo', 1, 0.26, V),
          tr('solo', 2, 0.58, 'C#5:2 B4:1 G#4:2 | B4:3 G#4:2 | A4:2 G#4:1 F#4:2 | E4:3 C#4:2 | E4:3 G#4:2 | C#4:3 E4:2 | D#4:2 C4:1 D#4:2 | C#4:5'),
          tr('piano', 2, 0.36, '-:3 C#6:1 G#5 | -:5 | -:3 A5:1 F#5 | -:5 | -:3 G#5:1 E5 | -:5 | -:5 | -:2 G#5:1 E5 C#5'),
        ] },
      };
    })(),
  },

  // ---- SKIRMISH: 7/8 (2+2+3) counted in eighths. The cell is the bass figure ----
  skirmish: {
    scale: 'E F# G A B C D', unit: 0.5, bpm: 276, fight: 1,
    form: ['scrap', 'press', 'lift', 'stalk', 'surge'], coda: 'home',
    sections: (() => {
      const V = { Em: 'G3 B3 E4 G4', C: 'G3 C4 E4 G4', D: 'F#3 A3 D4 F#4', Am: 'A3 C4 E4 A4', Bm: 'F#3 B3 D4 F#4', G: 'G3 B3 D4 G4', 'G/B': 'G3 B3 D4 G4', B: 'F#3 B3 D#4 F#4', F: 'F3 A3 C4 F4' };
      const b = { Em: 'E2:2 E2:1 F#2 B2:3', C: 'C2:2 C2:1 D2 G2:3', D: 'D2:2 D2:1 E2 A2:3', Am: 'A2:2 A2:1 B2 E2:3', Bm: 'B2:2 B2:1 C3 F#2:3', G: 'G2:2 G2:1 F#2 D2:3', 'G/B': 'B2:2 B2:1 A2 G2:3', B: 'B2:2 B2:1 C3 F#2:3', F: 'F2:2 F2:1 E2 C2:3' };
      const bass = (ch) => tr('grit', 0, 0.62, ch.split(' | ').map((c) => b[c]).join(' | '), { art: 0.8 });
      const kit = (n) => [
        dr(0, 0.6, x(n - 1, 'd..k t.k. d.t.kk') + ' | d.dk t.tk d.tttt'),
        dr(1, 0.4, x(n, 's.s. s.s. s.s.s.')),
        dr(3, 0.5, x(n / 2, 'o... o.o. o..oo. | o... o.u. o.ouu.')),
        dr(4, 0.62, ('c...  .... O..... | ' + x(3, 'O... .... O.....') + ' | ').repeat(n / 4).slice(0, -3)),
      ];
      const common = [
        stab('spic', 1, 0.42, V, [[0, 0.6, 1], [1, 0.5, 0], [2, 0.6, 1], [3, 0.5, 0], [4, 0.6, 1], [5, 0.5, 0], [6, 0.5, 0]], { pick: [1, 2] }),
        run('piano', 3, 0.44, V, [0, 2, 1, 3, 2, 3, 1], 1, { oct: 1 }),
        hold('choir', 4, 0.46, V, { oct: 1, pick: [1, 2] }),
      ];
      const S = (ch, tune, dyn, extra) => ({ chords: ch, dyn, tracks: [bass(ch), ...kit(8), ...common, tr('violins', 2, 0.6, tune), tr('strings', 2, 0.42, tune, { oct: -1 }), ...(extra || [])] });
      return {
        scrap: S('Em | Em | C | D | Em | Em | Am | Bm', 'E5:4 F#5:3 | B4:7 | E5:4 G5:3 | F#5:4 D5:3 | E5:2 D5 B4:3 | E5:7 | C5:4 E5:3 | D5:4 F#5:3', '55555566'),
        press: S('Em | G | D | Am | C | G/B | Am | B', 'G5:4 E5:3 | D5:4 B4:3 | A5:4 F#5:3 | E5:7 | G5:4 E5:3 | D5:4 G5:3 | C5:2 E5 A5:3 | F#5:4 D#5:3', '66666677'),
        lift: S('C | D | Em | Em | C | D | G | B', 'E5:2 F#5 G5:3 | A5:4 F#5:3 | B5:7 | G5:2 F#5 E5:3 | E5:2 F#5 G5:3 | A5:4 D5:3 | B5:4 G5:3 | F#5:4 D#5:3', '66776677'),
        stalk: S('Em | Em | F | Em | Em | Em | F | B', 'E4:2 G4 F#4:3 | E4:4 B3:3 | F4:2 A4 C5:3 | B4:7 | E4:2 G4 F#4:3 | G4:2 B4 E5:3 | F5:4 C5:3 | D#5:4 B4:3', '44445567'),
        surge: S('Em | D | C | G | Am | Em | F | B', 'E5:4 G5:3 | F#5:4 A5:3 | G5:4 E5:3 | D5:4 B4:3 | C5:2 D5 E5:3 | G5:4 B5:3 | A5:4 F5:3 | F#5:4 D#5:3', '77776788',
          [tr('solo', 2, 0.36, 'B4:7 | A4:4 D5:3 | C5:4 G4:3 | B4:4 G4:3 | A4:7 | B4:4 E5:3 | C5:7 | B4:7')]),
        home: { chords: 'D | Em', dyn: '86', rub: '58', tracks: [
          tr('violins', 0, 0.6, 'F#5:2 E5 D5:3 | E5:7'), tr('strings', 0, 0.46, 'D4+A4:4 F#4+A4:3 | G4+B4:7'), tr('grit', 0, 0.62, 'D2:2 D2:2 A2:3 | E2:7'),
          tr('piano', 0, 0.6, 'D4+A4:4 F#4+D5:3 | E4+B4+E5:7'), dr(0, 0.66, 'O... o.o. o.o.uu | O...........'.concat('..')),
        ] },
      };
    })(),
  },

  // ---- HUNT: C minor, 7/4 (4+3). Theme bars 1-16 as four-plus-three, one bar for every two of the tune ----
  hunt: {
    scale: 'C D Eb F G Ab Bb', unit: 1, fight: 1,
    form: ['prowl', 'sighted', 'charge', 'sighted2'], coda: 'felled',
    sections: (() => {
      const V = { Cm: 'G3 C4 Eb4 G4', Ab: 'Ab3 C4 Eb4 Ab4', Bb: 'F3 Bb3 D4 F4', 'Eb/G': 'G3 Bb3 Eb4 G4', Fm: 'F3 Ab3 C4 F4', Fm7: 'F3 Ab3 C4 Eb4', 'Bb/F': 'F3 Bb3 D4 F4', Eb: 'G3 Bb3 Eb4 G4', Gm: 'G3 Bb3 D4 G4', Db: 'F3 Ab3 Db4 F4', G: 'G3 B3 D4 G4', 'Bb/D': 'F3 Bb3 D4 F4' };
      const kit = (n) => [
        dr(0, 0.78, x(n - 1, 'O... ..o. O... o.o. O... ..o. o.oo') + ' | O... ..o. O... o.o. O.oo o.oo oouu'),
        dr(1, 0.44, x(n, 'd.kk t.k. d.kk t.k. d.kk t.k. t.tt')),
        dr(3, 0.56, x(n / 2, 'o.oo ..o. o.oo ..o. O.oo ..oo u.uu | o.oo ..u. o.oo ..u. o.uo ..oo u.uu')),
        dr(4, 0.7, ('c... .... O... .... O... .... O... | ' + x(3, 'O... .... O... .... O... .... O...') + ' | ').repeat(n / 4).slice(0, -3)),
      ];
      const common = [
        stab('spic', 1, 0.46, V, [[0, 0.4, 1], [0.5, 0.35, 0], [1.5, 0.4, 0], [2, 0.4, 1], [3, 0.4, 0], [3.5, 0.35, 0], [4, 0.4, 1], [4.5, 0.35, 0], [5.5, 0.4, 0], [6, 0.4, 1], [6.5, 0.35, 0]], { pick: [1, 2] }),
        stab('piano', 3, 0.5, V, [[0, 0.9, 1], [1.5, 0.4, 0], [2.5, 0.9, 0], [4, 0.9, 1], [5.5, 0.9, 0]], { oct: 1, pick: [0, 2] }),
        hold('choir', 4, 0.52, V, { oct: 1, pick: [0, 1] }),
      ];
      const S = (ch, bass, tune, dyn, extra) => ({ chords: ch, dyn, tracks: [tr('grit', 0, 0.68, bass, { art: 0.88 }), ...kit(8), ...common, tr('violins', 2, 0.62, tune), tr('strings', 2, 0.5, tune, { oct: -1 }), ...(extra || [])] });
      const riff = 'C2:1.5 C2:.5 G2:1 Bb2 C2:1.5 Eb2:.5 D2:1';
      const chT = 'Ab:4 Eb/G:3 | Fm7:4 Cm:3 | Ab:4 Bb:3 | Ab:4 Eb/G:3';
      const bsT = 'Ab2:1.5 Ab2:.5 Eb2:1 Ab2 G2:1.5 G2:.5 Bb2:1 | F2:1.5 F2:.5 C2:1 F2 C2:1.5 C2:.5 G2:1 | Ab2:1.5 Ab2:.5 Eb2:1 Ab2 Bb2:1.5 Bb2:.5 F2:1 | Ab2:1.5 Ab2:.5 C3:1 Ab2 G2:1.5 G2:.5 Bb2:1';
      const tuneA = 'C5:3 D5:1 G4:3 | Bb4:2 Ab4:1 F4 G4:3 | C5:3 Eb5:1 D5:1.5 Bb4:.5 F5:1 | Eb5:1 C5 Ab4:2 Bb4:2 G4:1';
      return {
        prowl: S('Cm | Cm | Ab:4 Bb:3 | Cm | Cm | Cm | Fm:4 Db:3 | G',
          [riff, riff, 'Ab2:1.5 Ab2:.5 Eb2:1 Ab2 Bb2:1.5 Bb2:.5 F2:1', riff, riff, riff, 'F2:1.5 F2:.5 C2:1 F2 Db2:1.5 Db2:.5 Ab2:1', 'G2:1.5 G2:.5 D2:1 F2 G2 B2 D3'].join(' | '),
          'C4:4 D4:1 Eb4 D4 | C4:4 G3:3 | C4:2 Eb4 D4:1.5 Bb3:.5 F4:1 | G4:4 Eb4:3 | G4:4 Ab4:1 G4 Eb4 | C4:4 Eb4:3 | Ab4:2 F4 ~F4:3 | G4:4 D4:1 G4 B4', '55555667'),
        sighted: S(chT + ' | Fm:4 Bb/F:3 | Eb:4 Cm:3 | Fm:4 Gm:3 | Ab:4 Cm:3',
          bsT + ' | F2:1.5 F2:.5 C2:1 F2 F2:1.5 F2:.5 Bb2:1 | G2:1.5 G2:.5 Bb2:1 G2 C2:1.5 C2:.5 G2:1 | F2:1.5 F2:.5 C2:1 F2 G2:1.5 G2:.5 D2:1 | Ab2:1.5 Ab2:.5 Eb2:1 Ab2 C2:1.5 C2:.5 G2:1',
          tuneA + ' | Ab4:3 C5:1 F5:3 | Eb5:2 D5:1 Bb4 C5:2 G4:1 | Ab4:1 Bb4 F4:2 G4:1.5 Eb4:.5 D4:1 | Eb4:2 F4:1 G4 C4:3', '66667766',
          [tr('cello', 2, 0.44, 'Eb4:3 F4:1 Eb4:3 | C4:4 Eb4:3 | Ab3:2 C4 Bb3:3 | C4:4 Bb3:3 | C4:4 D4:3 | G3:2 Bb3 Eb4:3 | C4:4 Bb3:3 | C4:2 Bb3 G3:3')]),
        charge: S('Eb:4 Bb:3 | Cm:4 Gm:3 | Ab:4 Eb:3 | Fm:4 G:3 | Eb:4 Bb/D:3 | Cm:4 Ab:3 | Fm:4 Db:3 | G',
          'Eb2:1.5 Eb2:.5 Bb2:1 Eb2 Bb2:1.5 Bb2:.5 F2:1 | C2:1.5 C2:.5 G2:1 C2 G2:1.5 G2:.5 D2:1 | Ab2:1.5 Ab2:.5 Eb2:1 Ab2 Eb2:1.5 Eb2:.5 G2:1 | F2:1.5 F2:.5 C2:1 F2 G2:1.5 G2:.5 B2:1 | '
          + 'Eb2:1.5 Eb2:.5 Bb2:1 Eb2 D2:1.5 D2:.5 F2:1 | C2:1.5 C2:.5 G2:1 C2 Ab2:1.5 Ab2:.5 Eb2:1 | F2:1.5 F2:.5 C2:1 F2 Db2:1.5 Db2:.5 Ab2:1 | G2:1.5 G2:.5 D2:1 F2 G2 B2 D3',
          'G4:2 Bb4 D5 Bb4:1 | C5:2 Eb5 D5 Bb4:1 | C5:2 Ab4 G4:3 | Ab4:2 C5 B4 D5:1 | Eb5:2 G5 F5 D5:1 | Eb5:2 C5 Eb5 C5:1 | F5:2 C5 Db5 F5:1 | D5:3 B4:1 G4 B4 D5', '66677788'),
        sighted2: S(chT + ' | Fm:4 Bb/F:3 | Eb:4 Cm:3 | Fm:4 Db:3 | G',
          bsT + ' | F2:1.5 F2:.5 C2:1 F2 F2:1.5 F2:.5 Bb2:1 | G2:1.5 G2:.5 Bb2:1 G2 C2:1.5 C2:.5 G2:1 | F2:1.5 F2:.5 C2:1 F2 Db2:1.5 Db2:.5 Ab2:1 | G2:1.5 G2:.5 D2:1 F2 G2 B2 D3',
          tuneA + ' | Ab4:3 C5:1 F5:3 | Eb5:2 D5:1 Bb4 C5:2 G4:1 | Ab4:2 C5 F5:3 | G5:4 F5:1 D5 B4', '77778888',
          [tr('solo', 2, 0.42, 'Eb5:3 F5:1 Bb4:3 | Ab4:4 C5:3 | Ab5:4 F5:3 | C5:4 Eb5:3 | C5:4 D5:3 | G5:4 Eb5:3 | F5:4 Ab5:3 | D5:4 B5:3')]),
        felled: { chords: 'Fm:4 G:3 | C', dyn: '87', rub: '68', tracks: [
          tr('violins', 0, 0.62, 'Ab4:2 C5 B4:1.5 G4:.5 D5:1 | C5:7'), tr('strings', 0, 0.5, 'Ab3+C4+F4:4 G3+B3+D4:3 | G3+C4+E4:7'), tr('grit', 0, 0.66, 'F2:4 G2:3 | C2:7'),
          tr('piano', 0, 0.62, 'F4+Ab4+C5:4 G4+B4+D5:3 | G4+C5+E5:7'), tr('choir', 0, 0.44, 'C5:4 D5:3 | E5:7'),
          dr(0, 0.74, 'O... .... o... o.o. O... o.o. oouu | O... .... .... .... .... .... ....'),
        ] },
      };
    })(),
  },

  // ---- BOSS: D minor, 5/4 (3+2). The whole theme against a running left hand ----
  boss: {
    scale: 'D E F G A Bb C', unit: 1, fight: 1,
    form: ['gate', 'verse', 'siege'], coda: 'stillness',
    sections: (() => {
      const R = { Dm: 'D2 A2 D3 F3', Bb: 'Bb1 F2 Bb2 D3', C: 'C2 G2 C3 E3', Gm: 'G2 D3 G3 Bb3', A: 'A1 E2 A2 C#3', F: 'F2 C3 F3 A3', 'F/A': 'A1 F2 C3 F3', Gm7: 'G2 D3 F3 Bb3', 'C/G': 'G2 E3 G3 C4', Am: 'A1 E2 A2 C3', Eb: 'Eb2 Bb2 Eb3 G3', 'F/C': 'C2 A2 C3 F3', A7: 'A1 E2 G2 C#3' };
      const V = { Dm: 'F3 A3 D4 F4', Bb: 'F3 Bb3 D4 F4', C: 'G3 C4 E4 G4', Gm: 'G3 Bb3 D4 G4', A: 'E3 A3 C#4 E4', F: 'F3 A3 C4 F4', 'F/A': 'F3 A3 C4 F4', Gm7: 'F3 Bb3 D4 F4', 'C/G': 'G3 C4 E4 G4', Am: 'E3 A3 C4 E4', Eb: 'G3 Bb3 Eb4 G4', 'F/C': 'F3 A3 C4 F4', A7: 'E3 G3 C#4 E4' };
      const B = { Dm: 'D2 A2', Bb: 'Bb1 F2', C: 'C2 G2', Gm: 'G2 D2', A: 'A1 E2', F: 'F2 C2', 'F/A': 'A1 F2', Gm7: 'G2 D2', 'C/G': 'G2 C2', Am: 'A1 E2', Eb: 'Eb2 Bb2', 'F/C': 'C2 F2', A7: 'A1 E2' };
      const kit = (n) => [
        dr(0, 0.76, x(n - 1, 'O..o ..o. O..o O... o.o.') + ' | O..o ..o. O.oo O.oo uuuu'),
        dr(1, 0.42, x(n, 'd..k t.k. d..k t.k. t.kk')),
        dr(3, 0.54, x(n / 2, 'o.oo .... o.oo u... u.uu | o.oo .... o.uo o... u.uu')),
        dr(4, 0.68, ('c... .... .... O... .... | ' + x(3, 'O... .... .... O... ....') + ' | ').repeat(n / 4).slice(0, -3)),
      ];
      const common = [
        run('lh', 0, 0.5, R, [0, 1, 2, 3, 2, 1, 0, 2, 3, 2], 0.5, {}),
        stab('grit', 0, 0.62, B, [[0, 0.9, 1, 0], [1, 0.45, 0, 0], [1.5, 0.45, 0, 0], [2, 0.9, 0, 1], [3, 1.3, 1, 0], [4.5, 0.45, 0, 1]]),
        stab('spic', 1, 0.44, V, [[0, 0.4, 1], [1, 0.4, 0], [1.5, 0.35, 0], [2, 0.4, 0], [3, 0.4, 1], [4, 0.4, 0], [4.5, 0.35, 0]], { pick: [1, 2] }),
        stab('piano', 3, 0.48, V, [[0, 0.9, 1], [1.5, 0.9, 0], [3, 0.9, 1], [4, 0.9, 0]], { oct: 1, pick: [0, 2] }),
        hold('choir', 4, 0.5, V, { oct: 1, pick: [0, 1, 2] }),
      ];
      const S = (n, ch, tune, dyn, extra) => ({ chords: ch, dyn, tracks: [...kit(n), ...common, tr('violins', 2, 0.62, tune), tr('strings', 2, 0.48, tune, { oct: -1 }), ...(extra || [])] });
      return {
        gate: S(8, 'Dm | Dm | Bb | C | Dm | Dm | Gm | A', 'D5:1 D5:.5 E5 F5:1 E5 A4 | D5:3 A4:2 | D5:1.5 F5 D5:2 | E5:3 G5:2 | A5:1 A5:.5 G5 F5:1 E5 D5 | F5:3 D5:2 | G5:3 D5:2 | E5:3 C#5:2', '56667777'),
        verse: S(16, 'Bb:3 C:2 | F/A | Gm7 | Dm | Bb | C | Bb | F/A | Gm | C/G | F/A | Dm | Gm | Am | Bb:3 F/A:2 | Dm',
          'D5:3 E5:2 | A4:5 | C5:2 Bb4:1 G4:2 | A4:5 | D5:3 F5:2 | E5:2 C5:1 G5:2 | F5:1.5 D5 Bb4:2 | C5:3 A4:2 | Bb4:3 D5:2 | G5:5 | F5:2 E5:1 C5:2 | D5:3 A4:2 | Bb4:1.5 C5 G4:2 | A4:2 F4:1 E4:2 | F4:1.5 G4 A4:2 | D4:5', '6666777677777666',
          [tr('cello', 2, 0.44, 'F4:3 G4:2 | C4:3 F4:2 | D4:5 | F4:3 D4:2 | F4:3 Bb3:2 | G4:5 | D4:3 F4:2 | ~F4:3 C4:2 | D4:3 G4:2 | ~G4:2 E4:1 C4:2 | A3:3 C4:2 | F4:5 | D4:5 | C4:3 A3:2 | D4:3 F4:2 | ~F4:3 A3:2')]),
        siege: S(16, 'Gm | Dm | Bb | F | Gm | Dm | Eb | A | Bb | C | Dm | F/C | Gm | Bb | A7 | A',
          'Bb4:1.5 D5 G5:2 | F5:3 A4:2 | D5:1.5 F5 Bb5:2 | A5:3 F5:2 | G5:2 A5:1 Bb5:2 | A5:3 F5:2 | G5:3 Eb5:2 | E5:3 C#5:2 | D5:3 F5:2 | E5:3 G5:2 | F5:2 G5:1 A5:2 | C6:3 A5:2 | Bb5:3 G5:2 | F5:3 D5:2 | E5:3 G5:2 | C#5:3 E5:2', '6677778788888888',
          [tr('solo', 2, 0.4, 'G4:5 | A4:3 D5:2 | F4:3 D5:2 | C5:5 | Bb4:3 D5:2 | ~D5:3 A4:2 | Bb4:5 | A4:5 | Bb4:3 D5:2 | G4:3 C5:2 | A4:3 D5:2 | F5:5 | D5:3 Bb4:2 | ~Bb4:5 | A4:3 C#5:2 | A4:5')]),
        stillness: { chords: 'Bb:3 C:2 | D', dyn: '87', rub: '68', tracks: [
          tr('violins', 0, 0.62, 'D5:1.5 F5 E5:2 | D5:5'), tr('strings', 0, 0.5, 'F3+Bb3+D4:3 G3+C4+E4:2 | F#3+A3+D4:5'), tr('grit', 0, 0.66, 'Bb1:3 C2:2 | D2:5'),
          tr('piano', 0, 0.62, 'F4+Bb4+D5:3 G4+C5+E5:2 | F#4+A4+D5:5'), tr('choir', 0, 0.46, 'Bb4:3 C5:2 | A4+D5:5'),
          dr(0, 0.74, 'O... .... o... O.o. oouu | O... .... .... .... ....'),
        ] },
      };
    })(),
  },

  // ---- RESOLVE: one bar of air, then the last phrase of the theme turned to the major ----
  resolve: {
    scale: 'E F# G# A B C# D#', unit: 1, once: 1, lilt: [1.02, 0.98, 1],
    form: ['home'],
    sections: { home: { chords: 'E | A | B | C#m7 | E | E', rub: '5556788'.slice(0, 6), dyn: '5667766'.slice(0, 6), tracks: [
      dr(0, 0.5, '...... | O..... | ...... | ....C. | O..... | ......'),
      tr('piano', 0, 0.7, '-:3 | C#5:1 D#5 A4 | B4:1.5 G#4:.5 F#4:1 | G#4:1 A4 B4 | E5:3 | -:3'),
      run('lh', 0, 0.44, { E: 'E2 B2 G#3 B3', A: 'A2 E3 A3 C#4', B: 'B2 F#3 B3 D#4', 'C#m7': 'C#3 G#3 B3 E4' }, UPDOWN, 0.5, { ped: 1, from: 2, to: 5 }),
      tr('strings', 0, 0.46, '-:3 | A3+C#4+E4:3 | F#3+B3+D#4 | B3+E4 | G#3+B3+E4 | ~G#3+~B3+~E4'),
      tr('violins', 0, 0.5, '-:3 | C#5:1 D#5 A4 | B4:1.5 G#4:.5 F#4:1 | G#4:1 A4 B4 | E5:3 | ~E5'),
      tr('choir', 0, 0.44, '-:3 | E4:3 | D#4:2 F#4:1 | E4:3 | G#4+B4 | ~G#4+~B4'),
      tr('cello', 0, 0.46, '-:3 | A2:3 | B2 | C#3 | E2 | ~E2'),
      tr('glass', 0, 0.34, '-:3 | - | - | -:2 E5:1 | G#5:.5 B5 E6 G#6 B6:1 | -:3'),
    ] } },
  },

  // ---- HUSH: the party has fallen. The cell, asked twice, not answered ----
  hush: {
    scale: 'E F# G A B C D', unit: 1, once: 1, lilt: [1.05, 0.98, 1.02],
    form: ['dark'],
    sections: { dark: { chords: 'C | G/B | Am7 | Em | C | G/B | C | Bm', rub: '66676688', dyn: '44443322', tracks: [
      tr('piano', 0, 0.56, 'E5:2 F#5:1 | B4:3 | D5:1.5 C5:.5 A4:1 | B4:3 | -:3 | D5:2 B4:1 | E4:2 F#4:1 | B3:3'),
      tr('lh', 0, 0.4, 'C3:3 | B2 | A2 | E2 | C3 | B2 | C3 | -'),
      tr('strings', 0, 0.24, '-:3 | - | - | - | G3+C4+E4 | G3+B3+D4 | G3+C4 | F#3'),
    ] } },
  },
};

/** One-shot figures played on top of whatever sounds (score.js fits them to the chord of the moment). */
export const HITS = {
  // steps of the chord's own tones, climbing; index = Cadence
  parryLadder: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  discover: [[0, 0, 1.4], [0.5, 'up', 0.5], [0.75, 'fifth', 2.5]],   // the cell, on the third of the current chord
  quest: [[0, 0, 0.4], [0.33, 1, 0.4], [0.67, 2, 0.4], [1, 3, 2.4]], // a rising chord
};

// -----------------------------------------------------------------------------
// 4. COMPILER: text -> bars of events, once, at load
// -----------------------------------------------------------------------------
const splitBars = (text) => { const out = text.split('|').map((s) => s.trim()); for (let i = 0; i < out.length; i++) if (out[i] === '%') out[i] = out[i - 1]; return out; };

function parseLine(text, beats, where) {
  const bars = [], open = new Map();                                 // open: midi -> the note a tie extends
  let dur = beats;
  splitBars(text).forEach((bar, bi) => {
    let t = 0; const evs = [], next = new Map(), here = new Map();   // here: notes ending exactly now, inside the bar
    for (const tok of bar.split(/\s+/)) {
      if (!tok) continue;
      const m = /^([^:!?]+)(?::([\d.]+))?([!?])?$/.exec(tok);
      if (!m) throw new Error(where + ' bar ' + (bi + 1) + ': ' + tok);
      if (m[2]) dur = +m[2];
      const acc = m[3] === '!' ? 1.25 : m[3] === '?' ? 0.75 : 1;
      const ended = [];
      if (m[1] !== '-') for (let n of m[1].split('+')) {
        const tie = n[0] === '~'; if (tie) n = n.slice(1);
        const mi = midi(n), prev = tie ? (t === 0 ? open.get(mi) : here.get(mi)) : null;
        if (tie && !prev) throw new Error(where + ' bar ' + (bi + 1) + ': nothing to tie ' + n);
        const ev = prev || { t, midi: mi, dur: 0, vel: acc };
        ev.dur += dur;
        if (!prev) evs.push(ev);
        if (t + dur >= beats - 1e-6) next.set(mi, ev);
        ended.push(mi, ev);
      }
      here.clear(); for (let i = 0; i < ended.length; i += 2) here.set(ended[i], ended[i + 1]);
      t += dur;
    }
    if (Math.abs(t - beats) > 1e-6) throw new Error(where + ' bar ' + (bi + 1) + ' has ' + t + ' beats, wants ' + beats);
    open.clear(); next.forEach((v, k) => open.set(k, v));
    bars.push(evs);
  });
  return bars;
}
function parseChords(text, beats, where) {
  return splitBars(text).map((bar, bi) => {
    let t = 0;
    const segs = bar.split(/\s+/).map((tok) => { const [sym, d] = tok.split(':'); const s = { t, dur: d ? +d : beats, c: chord(sym) }; t += s.dur; return s; });
    if (Math.abs(t - beats) > 1e-6) throw new Error(where + ' chords, bar ' + (bi + 1));
    return segs;
  });
}
const voicing = (dict, sym, oct, pick, where) => {
  if (!dict[sym]) throw new Error(where + ': no voicing for ' + sym);
  const v = dict[sym].split(' ').map((s) => midi(s) + 12 * (oct || 0));
  return pick ? pick.map((i) => v[i]) : v;
};
const inBars = (tk, i) => i + 1 >= (tk.from || 1) && i + 1 <= (tk.to || 999);

function trackBars(tk, chords, beats, where) {
  const n = chords.length;
  if (tk.kind === 'line') {
    const bars = parseLine(tk.text, beats, where);
    if (bars.length !== n) throw new Error(where + ' has ' + bars.length + ' bars, wants ' + n);
    for (const b of bars) for (const e of b) { e.midi += 12 * (tk.oct || 0); e.dur *= tk.art || 1; }
    return bars;
  }
  if (tk.kind === 'drums') {
    const bars = splitBars(tk.text);
    if (bars.length !== n) throw new Error(where + ' drums: ' + bars.length + ' bars, wants ' + n);
    return bars.map((b) => {
      const g = b.replace(/\s+/g, ''), step = beats / g.length, evs = [];
      if (Math.abs(step * 4 - Math.round(step * 4)) > 1e-6) throw new Error(where + ' drum grid ' + g.length + ' in "' + b + '"');
      for (let i = 0; i < g.length; i++) if (g[i] !== '.') evs.push({ t: i * step, drum: g[i], dur: step, vel: i === 0 ? 1.12 : i * step % 1 ? 0.82 : 1 });
      return evs;
    });
  }
  const out = [];
  let prev = null;
  chords.forEach((segs, bi) => {
    const evs = [];
    if (inBars(tk, bi)) {
      if (tk.kind === 'hold') {
        for (const s of segs) {
          const now = new Map();
          for (const m of voicing(tk.dict, s.c.sym, tk.oct, tk.pick, where)) {
            const old = prev && prev.get(m);
            if (old && old.dur < beats * 2.5) { old.dur += s.dur; now.set(m, old); }   // tie common tones, re-bow after a while
            else { const e = { t: s.t, midi: m, dur: s.dur, vel: 1 }; evs.push(e); now.set(m, e); }
          }
          prev = now;
        }
      } else {
        const at = (t) => { let c = segs[0]; for (const s of segs) if (s.t <= t + 1e-6) c = s; return c; };
        if (tk.kind === 'run') {
          if (Math.abs(tk.pat.length * tk.step - beats) > 1e-6) throw new Error(where + ' run pattern length');
          tk.pat.forEach((ix, i) => {
            if (ix === null) return;
            const t = i * tk.step, s = at(t), v = voicing(tk.dict, s.c.sym, tk.oct, null, where);
            evs.push({ t, midi: v[ix], dur: tk.ped ? s.t + s.dur - t : tk.step * 1.1, vel: i === 0 ? 1.15 : i % 2 ? 0.88 : 0.96 });
          });
        } else for (const [t, d, acc, ix] of tk.hits) {
          const s = at(t), v = voicing(tk.dict, s.c.sym, tk.oct, ix === undefined ? tk.pick : [ix], where);
          for (const m of v) evs.push({ t, midi: m, dur: d, vel: acc ? 1.15 : 0.9 });
        }
      }
    } else prev = null;
    out.push(evs);
  });
  return out;
}

/** Warp beat time by the cue's lilt (longer and shorter beats inside a bar; the bar keeps its length). */
function warp(t, lilt, beats) {
  if (!lilt) return t;
  let sum = 0; for (let i = 0; i < beats; i++) sum += lilt[i % lilt.length];
  const k = beats / sum;
  let out = 0, i = 0;
  while (t > 1 - 1e-9) { out += lilt[i++ % lilt.length] * k; t -= 1; }
  return out + t * lilt[i % lilt.length] * k;
}
const hash = (n) => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };

function compileCue(id, raw) {
  const plan = SCORE_CUES[id], beats = plan.meter[0], bpm = raw.bpm || plan.bpm;
  const cue = { id, beats, spb: 60 / bpm, unit: raw.unit, fight: !!raw.fight, once: !!raw.once, coda: raw.coda || null, form: raw.form, strips: [], sections: {},
    scale: raw.scale.split(' ').map((s) => midi(s + '4') % 12) };
  const strip = (inst, layer) => { let i = cue.strips.findIndex((s) => s.inst === inst && s.layer === layer); if (i < 0) { i = cue.strips.length; cue.strips.push({ inst, layer }); } return i; };
  let seed = id.length * 977 + id.charCodeAt(0);
  for (const sid in raw.sections) {
    const S = raw.sections[sid], where = id + '.' + sid, chords = parseChords(S.chords, beats, where), n = chords.length;
    if (S.dyn && S.dyn.length !== n) throw new Error(where + ' dyn ' + S.dyn.length + ' of ' + n);
    if (S.rub && S.rub.length !== n) throw new Error(where + ' rub ' + S.rub.length + ' of ' + n);
    const bars = chords.map((segs, i) => ({ n: i, rub: S.rub ? 1 + (+S.rub[i] - 5) * 0.045 : 1, dyn: S.dyn ? +S.dyn[i] : 5, chords: segs.map((s) => ({ t: s.t, w: warp(s.t, raw.lilt, beats), dur: s.dur, c: s.c })), ev: [] }));
    S.tracks.forEach((tk, ti) => {
      const k = strip(tk.inst, tk.layer);
      trackBars(tk, chords, beats, where + ' ' + tk.inst + '#' + ti).forEach((evs, bi) => {
        const bar = bars[bi], swell = 0.52 + 0.072 * bar.dyn;
        for (const e of evs) {
          const h = hash(++seed), free = tk.kind === 'drums' || raw.fight ? 0.006 : 0.016;      // a player's hands, fixed once and for all (beats)
          const s = Math.max(0, warp(e.t, raw.lilt, beats) + (e.t > 0 ? (h - 0.5) * free * 2 : 0));
          bar.ev.push({ t: e.t, dur: e.dur, s, e: e.dur, midi: e.midi === undefined ? 0 : e.midi, drum: e.drum || null, k, tk: ti, kind: tk.kind, vel: Math.min(1, tk.vel * e.vel * swell * (0.95 + 0.1 * hash(seed * 7 + 3))) });
        }
      });
    });
    for (const b of bars) b.ev.sort((p, q) => p.s - q.s);
    cue.sections[sid] = { id: sid, bars };
  }
  return cue;
}

export const SCORE = {};
for (const id in RAW) SCORE[id] = compileCue(id, RAW[id]);
export const scoreBars = (id) => SCORE[id].form.reduce((n, s) => n + SCORE[id].sections[s].bars.length, 0);

// -----------------------------------------------------------------------------
// 5. CHECKER (used by tools/score-test.html and by node; never by the game)
// -----------------------------------------------------------------------------
const TUNES = { title: ['alone'], village: ['square'], hunt: ['sighted'], boss: ['verse'] };
/** Harmony, range, key and theme checks on the compiled notes. Returns { errors, warnings, stats }. */
export function checkScore() {
  const errors = [], warnings = [], stats = {};
  const RANGE = { piano: [48, 100], lh: [32, 72], chords: [48, 80], strings: [42, 84], violins: [54, 88], solo: [54, 86], cello: [36, 68], choir: [48, 80], oo: [48, 78], spic: [48, 80], pluck: [48, 96], pluckbass: [36, 60], grit: [28, 60], glass: [60, 108] };
  for (const id in SCORE) {
    const cue = SCORE[id], st = stats[id] = { bars: scoreBars(id), notes: 0, strongTotal: 0, strongChord: 0, strongColour: 0, strongLean: 0, clashes: 0 };
    st.seconds = +cue.form.reduce((s, x2) => s + cue.sections[x2].bars.reduce((a, b) => a + cue.beats * cue.spb * b.rub, 0), 0).toFixed(1);
    for (const sid in cue.sections) {
      const bars = cue.sections[sid].bars, flat = [];
      bars.forEach((b, bi) => {
        const at = (t) => { let c = b.chords[0].c; for (const s of b.chords) if (s.t <= t + 1e-6) c = s.c; return c; };
        for (const e of b.ev) {
          if (e.drum) continue;
          st.notes++;
          const inst = cue.strips[e.k].inst, pc = e.midi % 12, c = at(e.t), where = id + '.' + sid + ' bar ' + (bi + 1) + ' ' + inst + ' ' + noteName(e.midi) + ' over ' + c.sym;
          const r = RANGE[inst];
          if (!r) errors.push('unknown instrument ' + inst); else if (e.midi < r[0] || e.midi > r[1]) errors.push('range: ' + where);
          if (!cue.scale.includes(pc) && !c.pcs.includes(pc)) errors.push('out of key: ' + where);
          if (e.kind !== 'line' && !c.pcs.includes(pc)) errors.push('voicing is not the chord: ' + where);
          flat.push({ a: bi * cue.beats + e.t, b: bi * cue.beats + e.t + e.dur, midi: e.midi, inst, tk: e.tk, kind: e.kind, c, where, strong: e.t === 0 || b.chords.some((s) => s.t === e.t) });
        }
      });
      flat.sort((p, q) => p.a - q.a);
      for (const e of flat) {
        if (e.kind !== 'line' || !e.strong) continue;
        st.strongTotal++;
        const iv = (e.midi % 12 - e.c.root + 12) % 12;
        if (e.c.pcs.includes(e.midi % 12)) { st.strongChord++; continue; }
        // colour tones that rest easily: 9th, 6th, and the major 7th / raised 4th on major chords
        if (iv === 2 || (!e.c.minor && (iv === 9 || iv === 11 || iv === 6)) || (e.c.minor && (iv === 10 || iv === 5))) { st.strongColour++; continue; }
        const nx = flat.find((f) => f.tk === e.tk && f.a >= e.b - 1e-6);
        if (nx && Math.abs(nx.midi - e.midi) <= 2) { st.strongLean++; continue; }
        errors.push('unresolved dissonance: ' + e.where);
      }
      for (let i = 0; i < flat.length; i++) for (let j = i + 1; j < flat.length && flat[j].a < flat[i].b - 1e-6; j++) {
        const p = flat[i], q = flat[j], d = Math.abs(p.midi - q.midi), ov = Math.min(p.b, q.b) - q.a;
        if ((d === 1 || d === 13) && ov * cue.spb > 0.45) { st.clashes++; warnings.push('semitone ' + (ov * cue.spb).toFixed(2) + 's: ' + p.where + ' / ' + q.inst + ' ' + noteName(q.midi)); }
      }
    }
  }
  // the theme must really be the theme: same steps (exact when transposed, by scale step in the major version)
  const src = THEME.bars.flat().map((n) => n[0]), stepsOf = (arr, sc) => arr.map((m) => { const o = Math.floor(m / 12); return o * 7 + sc.filter((p) => p < m % 12).length; });
  for (const id in TUNES) for (const sid of TUNES[id]) {
    const cue = SCORE[id], lead = cue.strips.findIndex((s) => s.inst === (id === 'title' || id === 'village' ? 'piano' : 'violins'));
    const got = []; for (const b of cue.sections[sid].bars) for (const e of b.ev) if (cue.strips[e.k] && cue.strips[e.k].inst === cue.strips[lead].inst && cue.strips[e.k].layer === (id === 'title' ? 0 : 2) && e.kind === 'line') got.push(e.midi);
    const em = [4, 6, 7, 9, 11, 0, 2].sort((p, q) => p - q), a = stepsOf(src, em), g = stepsOf(got, cue.scale.slice().sort((p, q) => p - q));
    const same = got.length === src.length && a.every((v, i) => i === 0 || v - a[i - 1] === g[i] - g[i - 1]);
    if (!same) errors.push('theme altered in ' + id + '.' + sid + ' (' + got.length + ' notes of ' + src.length + ')');
  }
  return { errors, warnings, stats };
}
