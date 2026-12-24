// =============================================================================
// rachel/who.js - Professor Rachel, who works out how the land broke into islands: her place, her name and what she says.
// Plain data without three.js: data.js reads it, so the page and the server have her in the same place. Her body is look.js, her table table.js.
export const RACHEL_LINE = 'WHAT ARE THOSE!!!';
export const RACHEL = {
  id: 'rachel', name: 'Rachel', title: 'Keeper of Maps, Tides and Old Stones', x: 0.5, z: 253, yaw: -1.45, showWhen: null,
  model: { height: 1.66, headScale: 1.08, build: 'slim', skin: '#b67a55',
    hair: { color: '#43283a', shade: '#28182c', style: 'bun', length: 0.4 }, eyes: { color: '#a5622a', style: 'round', brow: 'arched' }, mouth: 'smile',
    outfit: { style: 'coat', top: '#23737a', trim: '#f4e4bc', bottom: '#5b4636', boots: '#6e4632', gloves: '#b67a55', accent: '#f2734e' },
    extras: [], weapon: null },
  talk: [{ when: null, dialogue: 'rachel_idle' }],
  services: [],
  persona: { home: 'in a rented room in Dwamptopia', pet: '', family: '' },
  barks: [RACHEL_LINE],
};
export const RACHEL_TALK = {
  rachel_idle: { lines: [['rachel', RACHEL_LINE]], choices: [
    { text: 'These?', goto: 'rachel_idle' },
    { text: 'Goodbye, Rachel.' },
  ] },
};

// Shift north along the frontage to clear the chapel. The door faces the lane.
const yaw = RACHEL.yaw, c = Math.cos(yaw), s = Math.sin(yaw);
export const LIBRARY = {
  x: RACHEL.x - 4.1 * s - 0.9 * c, z: RACHEL.z - 4.1 * c + 0.9 * s, yaw,
  y: 10, w: 5.4, d: 3.6, h: 3.55, rise: 1.65, eave: 0.35,
};
const { x, y, z, w, d, h, rise, eave } = LIBRARY;
export const LIBRARY_ROWS = [
  [1, x, z, w / 2, d / 2, yaw, null, y + h, 'wall'],
  [1, x, z, w / 2 + eave, d / 2 + eave, yaw, y + h - 0.34, y + h - 0.12, 'roof', 'x', rise + 0.34],
];
