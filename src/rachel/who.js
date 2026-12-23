// =============================================================================
// rachel/who.js - Professor Rachel, who works out how the land broke into islands: her place, her name and what she says.
// Plain data without three.js: data.js reads it, so the page and the server have her in the same place. Her body is look.js, her table table.js.
// She says only what is true in the game (WORLD.md): when a land opens or the Mend changes, change her lines with it.
// =============================================================================
export const RACHEL = {
  id: 'rachel', name: 'Rachel the Librarian', title: 'Keeper of Maps, Tides and Old Stones', x: 0.5, z: 253, yaw: -1.45, showWhen: null,
  model: { height: 1.66, headScale: 1.08, build: 'slim', skin: '#b67a55',
    hair: { color: '#43283a', shade: '#28182c', style: 'bun', length: 0.4 }, eyes: { color: '#a5622a', style: 'round', brow: 'arched' }, mouth: 'smile',
    outfit: { style: 'coat', top: '#23737a', trim: '#f4e4bc', bottom: '#5b4636', boots: '#6e4632', gloves: '#b67a55', accent: '#f2734e' },
    extras: [], weapon: null },
  talk: [{ when: null, dialogue: 'rachel_idle' }],
  services: [],
  persona: { home: 'in a rented room in Dwampville', pet: '', family: '' },
  barks: ['Now where did I put that pencil?', 'If this coast goes here… no. Upside down.', 'Mind the chart. The ink is still thinking.', 'Stones never lie. They do mumble.'],
};

export const RACHEL_TALK = {
  rachel_idle: { lines: [
    ['rachel', "Careful, wet ink! I’m Rachel, the librarian. These old maps might tell us how the land broke into islands."],
    ['rachel', "It was one floor once. Somebody has to work out where the pieces went."],
  ], choices: [
    { text: 'How did the land break?', goto: 'rachel_break' },
    { text: 'Which shores can I reach?', goto: 'rachel_shores' },
    { text: 'What lies behind the fog?', goto: 'rachel_fog' },
    { text: 'Did you lose something?', goto: 'rachel_pencil' },
    { text: 'Goodbye, Rachel.' },
  ] },
  rachel_break: { lines: [
    ['rachel', "The sky cracked, right round the world, through sea and land. The two sides began to slide apart."],
    ['rachel', "Then the sky dripped into the crack and set hard. Those drops are the Mend: great leaning arches in the western sea. They still hold it all together."],
    ['rachel', "And look. The coasts of Honeystone and Rainmantle fit each other like two halves of a biscuit. I checked. With a biscuit."],
  ], next: 'rachel_more' },
  rachel_shores: { lines: [
    ['rachel', "By boat? Honeystone lies east: gold grass, six-sided stones, and a harbour called Waxwick."],
    ['rachel', "Rainmantle lies west, past the Mend. Steer between the feet of the arches, then ask for Drumleaf, the village under the leaves."],
  ], next: 'rachel_more' },
  rachel_fog: { lines: [
    ['rachel', "More of the old floor, I am sure of it. But the Hem Fog turns every boat around, so all I have is chalk lines."],
    ['rachel', "I do not ink a coast nobody has stood on. It is my one rule. That, and no soup near the charts."],
  ], next: 'rachel_more' },
  rachel_pencil: { lines: [
    ['rachel', "My pencil. Left pocket. No. Right pocket. No. I had it a moment ago!"],
    ['narrator', "The pencil is in her hair. By the look of it, it has been there all day."],
    ['rachel', "Ah. Safely filed. Thank you. We shall not mention this to the elder."],
  ], next: 'rachel_more' },
  rachel_more: { lines: [['rachel', "Anything else? Ask quickly, before the wind takes a corner."]], choices: [
    { text: 'How did the land break?', goto: 'rachel_break' },
    { text: 'Which shores can I reach?', goto: 'rachel_shores' },
    { text: 'What lies behind the fog?', goto: 'rachel_fog' },
    { text: 'Goodbye, Rachel.' },
  ] },
};
