// Secrets and Ruins: the small discoveries out in the open world (SECRETS in TEAMS.md). No map markers: each one is
// meant to be noticed from afar by its shape or glow, then worked out on the spot in a minute or a few.
// Plain data, no three.js, so tools can check the places. x, z are world metres; offsets are metres from x, z.
//
// kinds
//   chord   humming stones of different heights: touch them from the lowest note (shortest) to the highest
//   turn    a ring of carved stones: turn each until its glowing notch faces the plinth in the middle
//   wake    an old machine with handles hidden nearby: turn every handle and the machine wakes and opens
//   view    a weathered bench on a high place with a tall pennant: sit and look out for a few breaths
//   hollow  a mossy boulder ringed with glowing caps: roll the loose stone aside and open what it hid
//   bloom   a great closed bud that only opens under the stars
//   letter  a ribbon on a stick and a satchel: one page of Merrow's letters to her sister
//
// give: { items: [[id, n]...], glint, piece } where piece is a home pattern id the hero learns (src/home/catalog.js).

export const SECRETS = [
  // ---- humming stones ----
  { id: 'sc_lowing', kind: 'chord', name: 'The Lowing Stones', x: 196, z: 132, n: 4,
    say: 'The four stones sing together, low to high, and the grass around them leans as if listening.',
    give: { items: [['gleam_dust', 3], ['meadow_wheat', 4]], glint: 80 } },
  { id: 'sc_cairnsong', kind: 'chord', name: 'Cairnsong', x: -330, z: -144, n: 5,
    say: 'The last stone holds its note long after you let go. Far up the slope, another stone answers.',
    give: { items: [['skyiron_ore', 3], ['frostmint', 3]], glint: 120 } },
  { id: 'sc_ashbells', kind: 'chord', name: 'The Ash Bells', x: 249, z: 75, n: 4,
    say: 'The baked stones ring clear as glass. Warm dust lifts off them in a slow spiral.',
    give: { items: [['emberroot', 3], ['gleam_dust', 2]], glint: 100 } },

  // ---- turning rings ----
  { id: 'sc_heathring', kind: 'turn', name: 'Heather Ring', x: -300, z: 200, start: [1, 2, 3, 1],
    say: 'Every notch faces the plinth. A ring of light lifts from it and settles into your hands.',
    give: { items: [['insight_scroll', 1], ['pine_nut', 4]], piece: 'snail_post' } },
  { id: 'sc_frostring', kind: 'turn', name: 'Frost Ring', x: -262, z: -288, start: [2, 3, 1, 2],
    say: 'The rime on the stones melts in four thin lines that all run to the plinth.',
    give: { items: [['skyiron_ore', 2], ['snowpear', 3]], glint: 140 } },
  { id: 'sc_reedring', kind: 'turn', name: 'Reed Ring', x: 240, z: 403, start: [3, 1, 2, 3],
    say: 'Water wells up around the plinth and carries a shell to your feet.',
    give: { items: [['shell_plate', 2], ['fen_lotus', 2]], piece: 'banner' } },

  // ---- old machines ----
  { id: 'sc_tidewheel', kind: 'wake', name: 'The Tidewheel', x: -449, z: 108, look: 'wheel',
    cranks: [[-14, 4], [-11, 15], [4, -17]],
    say: 'The great wheel turns for the first time in an age. A hatch in its hub swings open.',
    give: { items: [['hollow_core', 1], ['silverfin', 2]], piece: 'wellspout' } },
  { id: 'sc_orrery', kind: 'wake', name: 'The Weather Orrery', x: 21, z: -305, look: 'rings',
    cranks: [[-16, 6], [12, 14], [10, -13]],
    say: 'The brass rings wheel round each other and point at a cloud that is not there yet.',
    give: { items: [['starsteel_ingot', 1], ['wisp_filament', 2]], piece: 'skyglass_chime' } },
  { id: 'sc_kilnheart', kind: 'wake', name: 'The Kiln Heart', x: 452, z: -10, look: 'kiln',
    cranks: [[-15, -10], [16, 4], [-3, 18]],
    say: 'A slow red glow fills the kiln and the door unlatches with a sigh of warm air.',
    give: { items: [['skyiron_ore', 4], ['emberroot', 2]], piece: 'window_lamp' } },
  { id: 'sc_fenbell', kind: 'wake', name: 'The Fen Bellows', x: 305, z: 287, look: 'bellows',
    cranks: [[-14, 12], [13, -12], [-8, -16]],
    say: 'The bellows breathe in, then out, and a bell somewhere under the water rings once.',
    give: { items: [['fen_lotus', 3], ['glowcap', 3]], piece: 'bell_gate' } },

  // ---- views ----
  { id: 'sc_gullseat', kind: 'view', name: "Gull's Seat", x: 123, z: 455,
    say: 'Gulls hang still in the wind below you. Out past the breakers, the sea is the colour of a bruise healing.',
    give: { items: [['silverfin', 2]], glint: 60 } },
  { id: 'sc_longlook', kind: 'view', name: 'The Long Look', x: -475, z: -63,
    say: 'From here the whole west coast is a ribbon of foam, and the highland pines look like moss.',
    give: { items: [['insight_scroll', 1]], piece: 'bunting' } },
  { id: 'sc_cloudbench', kind: 'view', name: 'Cloudbench', x: -150, z: -420,
    say: 'A cloud drifts through you and leaves your sleeves wet. When it clears, the island is laid out like a map.',
    give: { items: [['frostmint', 2], ['gleam_dust', 2]] } },
  { id: 'sc_redreach', kind: 'view', name: 'Red Reach', x: 434, z: -183,
    say: 'The badlands fold away in bands of rust and cream. Somewhere a kettle-whistle wind plays a single note.',
    give: { items: [['emberroot', 2]], glint: 80 } },
  { id: 'sc_crownstep', kind: 'view', name: 'Crownstep', x: -146, z: 11,
    say: 'The crown plateau rises in front of you, and every road on the island seems to bend toward it.',
    give: { items: [['sunberry', 3]], glint: 60 } },

  // ---- hollows ----
  { id: 'sc_capring', kind: 'hollow', name: 'Capring Hollow', x: -170, z: 333,
    say: 'Under the stone, someone kept a tin of good things wrapped in oilcloth.',
    give: { items: [['honeycomb', 2], ['sunberry', 3]], glint: 90 } },
  { id: 'sc_pinehollow', kind: 'hollow', name: 'Three-Pine Hollow', x: -415, z: 243,
    say: 'A dry little hollow, lined with pine needles, and a chest no bigger than a loaf.',
    give: { items: [['pine_nut', 5], ['wisp_filament', 1]], piece: 'twisted_tree' } },
  { id: 'sc_mosshollow', kind: 'hollow', name: 'Moss Hollow', x: -67, z: -186,
    say: 'Cold air breathes out from under the stone, and something glints in the moss.',
    give: { items: [['skyiron_ore', 2], ['glowcap', 2]], glint: 110 } },
  { id: 'sc_dusthollow', kind: 'hollow', name: 'Dust Hollow', x: 190, z: -40,
    say: 'The stone rolls back on a bed of ash. Below is a cracked jar, still sealed.',
    give: { items: [['gleam_dust', 3], ['emberroot', 2]] } },
  { id: 'sc_mirehollow', kind: 'hollow', name: 'Mire Hollow', x: 200, z: 380,
    say: 'The stone was keeping the water out. Behind it, a dry niche and a box of shells.',
    give: { items: [['shell_plate', 2], ['silverfin', 2]], piece: 'shell_planter' } },

  // ---- blooms ----
  { id: 'sc_lakebloom', kind: 'bloom', name: 'Lakeside Moonbud', x: -125, z: 244,
    say: 'The bud unfolds petal by petal and lets go a drift of silver spores.',
    give: { items: [['glowcap', 3], ['gleam_dust', 2]], piece: 'spore_lantern' } },
  { id: 'sc_snowbloom', kind: 'bloom', name: 'Snow Moonbud', x: 222, z: -398,
    say: 'Frost creeps away from the opening petals. Inside, a cup of cold light.',
    give: { items: [['frostmint', 3], ['wisp_filament', 2]] } },
  { id: 'sc_fenbloom', kind: 'bloom', name: 'Fen Moonbud', x: 357, z: 257,
    say: 'Moths come from nowhere and circle the open flower. One lands on your hand and stays.',
    give: { items: [['fen_lotus', 2], ['glowcap', 2]], piece: 'moth_trellis' } },

  // ---- Merrow's letters, read in any order; all eight together tell the story ----
  { id: 'sl_1', kind: 'letter', page: 1, x: 175, z: 215,
    text: 'Tilde, the waydwamps are dimming again and nobody in Dwamptopia will say why. I am going out to look. Keep the kettle warm. Merrow.' },
  { id: 'sl_2', kind: 'letter', page: 2, x: -290, z: 10,
    text: 'Tilde, I found stones up here that hum when the wind drops. They hum the same note as the dwamps used to. That cannot be chance. M.' },
  { id: 'sl_3', kind: 'letter', page: 3, x: -475, z: -235,
    text: 'There were people here before the village. Old Tock calls them the Kettlers: they sang to stone, and the stone kept their songs. I think the dwamps were one of their songs. M.' },
  { id: 'sl_4', kind: 'letter', page: 4, x: 180, z: -330,
    text: 'I woke one of their machines today, Tilde. Brass rings, all turning. It pointed at the weather before the weather came. I sat beside it until dark. M.' },
  { id: 'sl_5', kind: 'letter', page: 5, x: 470, z: 57,
    text: 'The red country is hard walking. The machines here are kilns, and they are not cold. Someone has been tending them. I am not the first to come looking. M.' },
  { id: 'sl_6', kind: 'letter', page: 6, x: 338, z: 131,
    text: 'The fen bellows breathe on their own at night. I slept by one and dreamed of a choir under the water. Tilde, I am not frightened. That surprises me. M.' },
  { id: 'sl_7', kind: 'letter', page: 7, x: -150, z: 60,
    text: 'I understand now. The dwamps dim when the old songs go unsung. Every stone I turn, every handle, every hollow I open, the dwamps burn a little brighter. M.' },
  { id: 'sl_8', kind: 'letter', page: 8, x: 52, z: 58,
    text: 'I will not come home yet, Tilde. Someone has to keep singing. If you find these pages, follow them, and keep the island bright with me. Your sister, Merrow.' },
];

/** What all eight of Merrow's letters give when the last one is found. */
export const LETTERS_DONE = {
  say: "Merrow's letters, all eight. You fold them together; the last page has a kite drawn in its corner.",
  give: { items: [['insight_scroll', 2]], glint: 200, piece: 'windkite_stand' },
};

/** How far away (metres) each kind is drawn at all; nearer than that its glow is what catches the eye. */
export const SEE_FROM = { chord: 140, turn: 150, wake: 220, view: 200, hollow: 110, bloom: 170, letter: 90 };
