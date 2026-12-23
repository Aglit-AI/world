// =============================================================================
// gestures/faces.js - small drawings shown over a head: an ember with five feelings, three signs, and one picture for each kind of gesture.
// The first eight are the row on V. All drawn here.
// The place in this list is the number that travels between players: only add at the end. Pure: the server counts it.
// =============================================================================
const INK = '#2a1a38';
const line = (d, w = 3.4, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x, y, rx = 3.6, ry = 4.8, c = INK) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
const BODY = 'M33 4c1 8 6 11 11 15 7 5 12 11 12 20 0 13-11 21-24 21S8 52 8 39c0-8 4-14 9-19 1 4 3 6 6 7 0-10 3-18 10-23z';
/** A shape with a pale rim, so it stands out against sky, grass and spells alike. */
const shape = (d, fill, inside = '') => `<path d="${d}" fill="#fff8e6" stroke="#fff8e6" stroke-width="8" stroke-linejoin="round"/><path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${inside}`;
const ember = (fill, warm, face) => shape(BODY, fill, `<path d="M32 27c9 3 16 7 16 15 0 8-7 13-16 13s-16-5-16-13c0-6 6-12 16-15z" fill="${warm}"/>` + face);
const svg = (s) => `<svg viewBox="-2 -2 68 68" aria-hidden="true">${s}</svg>`;

export const FACES = [
  ['Glad', svg(ember('#ff9d3c', '#ffd873', dot(24, 39) + dot(40, 39) + line('M25 47q7 6 14 0')))],
  ['Laughing', svg(ember('#ffb52e', '#ffe58c', line('M19 39l5-4 5 4M35 39l5-4 5 4') + `<path d="M22 44h20c0 7-4 11-10 11s-10-4-10-11z" fill="${INK}"/><path d="M27 52c3-3 7-3 10 0-2 2-8 2-10 0z" fill="#ff7a6b"/>`))],
  ['Startled', svg(ember('#3fb8a6', '#b9f2df', dot(23, 37, 5.6, 6.6, '#fff') + dot(41, 37, 5.6, 6.6, '#fff') + dot(23, 37, 2.4, 3) + dot(41, 37, 2.4, 3) + dot(32, 50, 4, 5)))],
  ['Sad', svg(ember('#5b86e0', '#bcd6ff', line('M18 34l8-3M46 34l-8-3', 3) + dot(24, 40, 3.3, 4.2) + dot(40, 40, 3.3, 4.2) + line('M26 52q6-5 12 0') + `<path d="M45 42c4 5 5 7 5 9a4.500 4.500 0 0 1-9 0c0-2 1-4 4-9z" fill="#e9f6ff" stroke="${INK}" stroke-width="2"/>`))],
  ['Cross', svg(ember('#e2483d', '#ffb08a', line('M17 32l10 5M47 32l-10 5', 4) + dot(24, 41, 3.3, 3.8) + dot(40, 41, 3.3, 3.8) + line('M24 51l4-3 4 3 4-3 4 3')))],
  ['Heart', svg(shape('M32 57C15 45 6 35 6 23 6 13 13 7 20 7c5 0 9 3 12 8 3-5 7-8 12-8 7 0 14 6 14 16 0 12-9 22-26 34z', '#f0527d', '<path d="M15 25c0-6 3-9 7-9" fill="none" stroke="#ffd0dc" stroke-width="4" stroke-linecap="round"/>'))],
  ['Help', svg(shape('M32 4l27 28-27 28L5 32z', '#ffc83a', `<path d="M27 17h10l-2 19h-6z" fill="${INK}"/><circle cx="32" cy="44" r="4.300" fill="${INK}"/>`))],
  ['Ready', svg(shape('M8 34C8 16 24 7 56 7c1 30-8 49-26 49C17 56 8 47 8 34z', '#58b84e', line('M20 34l9 9 16-20', 6.5, '#fffbe9')))],
  // what a gesture shows while the body has other things to do
  ['Hand', svg(shape('M21 58L16 38C10 34 5 27 9 24c4-2 8 3 11 6L17 13c-1-6 7-7 8-1l3 12V8c0-6 8-6 8 0l1 16 4-14c2-5 9-3 8 2l-3 16 4-6c3-4 9-1 7 3-3 9-5 22-11 33z', '#ffc79a'))],
  ['Sparkle', svg(shape('M32 4l7 19 19 8-19 8-7 20-7-20-19-8 19-8z', '#ffd24d'))],
  ['Thinking', svg(shape('M18 52C9 52 4 45 4 38c0-7 5-12 11-13 1-9 9-15 18-15 10 0 17 6 18 14 6 1 9 7 9 13 0 8-5 15-14 15z', '#cdbdf2', dot(20, 37, 4, 4) + dot(32, 37, 4, 4) + dot(44, 37, 4, 4)))],
  ['Cold', svg(shape('M32 5a27 27 0 1 0 .1 0z', '#9fdcf5', line('M32 14v36M16 23l32 18M48 23L16 41M27 17l5 5 5-5M27 47l5-5 5 5', 4, '#ffffff')))],
  ['Rest', svg(shape('M39 6C20 8 8 20 8 36c0 14 11 23 25 23 11 0 20-6 24-16-22 6-34-17-18-37z', '#ffe08a'))],
  ['Music', svg(shape('M24 12l32-7v36a9 8 0 1 1-8-8V20l-16 4v25a9 8 0 1 1-8-8z', '#b98af0'))],
  ['There', svg(shape('M6 24h28V9l25 23-25 23V40H6z', '#ff9d3c'))],
  ['Cup', svg(shape('M10 14h34v7h5c10 0 10 24 0 24h-6c-2 8-5 13-11 13H22c-8 0-12-8-12-18z', '#e58a4e', line('M46 28c5 0 5 10 0 10M17 23h20', 3.4)))],
  ['Food', svg(shape('M5 31h54c0 14-8 27-20 27H25C13 58 5 45 5 31z', '#d9603f', line('M22 22c-4-5 4-7 0-13M34 22c-4-5 4-7 0-13M46 22c-4-5 4-7 0-13', 6.5, '#fff8e6') + line('M22 22c-4-5 4-7 0-13M34 22c-4-5 4-7 0-13M46 22c-4-5 4-7 0-13', 3)))],
  ['Light', svg(shape('M18 20l5-12h18l5 12 4 32c0 4-3 6-6 6H20c-3 0-6-2-6-6z', '#8a5a3a', `<path d="M22 24h20l3 25H19z" fill="#ffe58c" stroke="${INK}" stroke-width="2.600"/><path d="M32 29c5 5 6 8 6 11a6 6 0 0 1-12 0c0-3 1-6 6-11z" fill="#ff9d3c"/>`))],
  ['Shelter', svg(line('M32 30v24c0 6 9 6 9 0', 9, '#fff8e6') + line('M32 30v24c0 6 9 6 9 0', 4) + shape('M32 5C16 5 4 17 4 34c5-4 9-4 14 0 5-4 9-4 14 0 5-4 9-4 14 0 5-4 9-4 14 0C60 17 48 5 32 5z', '#d9603f'))],
  ['Paper', svg(shape('M12 5h28l12 12v42H12z', '#fff1cf', line('M21 24h20M21 34h22M21 44h14', 3.4)))],
  ['Bell', svg(dot(32, 54, 9, 8, '#fff8e6') + dot(32, 54, 6, 5) + shape('M32 5c-12 0-16 10-16 21 0 11-3 16-9 21h50c-6-5-9-10-9-21 0-11-4-21-16-21z', '#ffc83a'))],
  ['Work', svg(shape('M8 9h33c8 0 13 5 15 13H40v36H26V25H8z', '#9aa4b2', line('M26 25h14', 3)))],
  ['Fish', svg(shape('M5 32c8-15 27-19 41-6l13-10v32L46 38C32 51 13 47 5 32z', '#5cc0d8', dot(18, 29, 3, 3.4) + line('M29 24c4 5 4 11 0 16', 3)))],
];
export const FACE_COUNT = FACES.length;
export const ROW = 8;                              // so many of them are on the row
const NAMED = { Glad: 'cheer', Laughing: 'laugh', Heart: 'hug', Hand: 'wave highfive', Sparkle: 'bow clap', Thinking: 'think', Cold: 'shiver', Rest: 'sit knees kneel sleep', Music: 'lampdance kettlehop loopharp breezebox', There: 'point',
  Cup: 'toast drink sip', Food: 'eat bowl stir feed', Light: 'lantern', Shelter: 'umbrella cloak', Paper: 'map letter write', Bell: 'bell', Work: 'hammer saw dig sweep water', Fish: 'cast fish reel catch', Ready: 'reins' };
/** The picture of a movement of moves.js: its place in FACES, or -1. */
export const faceOf = (id) => FACES.findIndex(([name]) => (NAMED[name] || '').split(' ').includes(id));
export const PER_SEC = 1, BURST = 4;               // how often one player may show one: the server's limit; a game asks a little less
export const FAR = 110;                            // metres: nobody further away hears of it
