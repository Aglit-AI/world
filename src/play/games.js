// =============================================================================
// Aglitica — play/games.js
// The party games friends play in the shared world (src/play/PLAY.md): where each one is, its course and its rules' numbers.
// Plain data and small helpers only: the server's referee (referee.js) imports this file, so no three.js and no page here.
// =============================================================================

/** The Merry Mead, east of Lanternrest: every game has a ring on the grass; standing in it is how you join. */
export const MEAD = { x: 100, z: 372, name: 'The Merry Mead' };

export const GAMES = {
  race: {
    name: 'Meadow Dash', short: 'Dash',
    spot: { x: 74, z: 352, r: 7 },
    hint: 'Through every lantern ring, on foot, gliding or on your Cat Horse.',
    keep: 'dash-ribbon',
    need: 1, wait: 6, open: 150,                // one runner may practise; late runners start their own clock while the course is open (s)
    ring: 4.5, high: 9,                         // how near a ring counts (m across, m up: a glide over it still counts)
    path: [[96, 338], [132, 326], [154, 346], [158, 398], [136, 446], [98, 450], [64, 418], [68, 372]],
  },
  ball: {
    name: 'Slime Ball', short: 'Slime Ball',
    spot: { x: 115, z: 364, r: 7 },
    field: { x: 115, z: 392, hx: 18, hz: 11, goal: 3.5 },
    hint: 'Bump the big slime into the other side’s goal. First to three.',
    keep: 'slime-plush',
    need: 2, wait: 5, win: 3, long: 180,
    ballR: 1.1, kick: 1.6, drag: 0.6,           // ball radius, how near a hero bumps it (m), speed kept each second
  },
  hide: {
    name: 'Hide as Things', short: 'Hide',
    spot: { x: 140, z: 358, r: 7 },
    area: { x: 150, z: 372, r: 30 },
    hint: 'Hiders turn into things. The seeker counts, then tags them.',
    keep: 'leaf-mask',
    need: 2, wait: 5, count: 20, seek: 90, tag: 3.2,
    props: ['barrel', 'bush', 'crate', 'stone', 'haystack', 'lantern', 'stump', 'pumpkin'],
  },
  jump: {
    name: 'Hop Bars', short: 'Hop Bars',
    spot: { x: 86, z: 418, r: 6 },
    hint: 'Hop over every bar. Touch one and you go back to the last flag.',
    keep: 'bar-pennant',
    need: 1, wait: 6, open: 150,
    clear: 0.55, near: 1.4, wide: 2.6,          // feet this high over the ground at the bar, this close along the course, this far across
    // the course: a winding line of bars; every fourth one is a flag you go back to
    path: [[92, 422], [98, 424], [104, 424], [110, 421], [115, 417], [120, 414], [126, 413], [132, 415], [137, 419], [141, 424], [144, 430], [146, 436]],
  },
  music: {
    name: 'Tap Circle', short: 'Tap Circle',
    spot: { x: 104, z: 360, r: 7 },
    hint: 'Stand on a stone and tap your part on its beat. Together it is a song.',
    keep: 'tiny-drum',
    need: 1, wait: 4, bars: 8, bpm: 104,
    parts: [                                    // 16 steps a bar; 1 marks a tap. Each player takes the stone they stand on.
      { id: 'thump', name: 'Thump', notes: '1000100010001000' },
      { id: 'click', name: 'Click', notes: '0000100000001000' },
      { id: 'bell', name: 'Bell', notes: '1000001000100000' },
      { id: 'hum', name: 'Hum', notes: '1000000010000000' },
    ],
  },
};
export const GAME_IDS = Object.keys(GAMES);

/** Keepsakes for the home (no money, no ranks: one each, for having played). */
export const KEEPSAKES = {
  'dash-ribbon': { name: 'Dash Ribbon', about: 'A green ribbon from a race on the Merry Mead.' },
  'slime-plush': { name: 'Slime Plush', about: 'A soft round slime, a little squashed from goals.' },
  'leaf-mask': { name: 'Leaf Mask', about: 'Worn by someone who hid as a bush and was very still.' },
  'bar-pennant': { name: 'Hop Pennant', about: 'A striped flag from the hop bars.' },
  'tiny-drum': { name: 'Tiny Drum', about: 'Small enough for one finger. It still keeps time.' },
};

export const PLAY_TUNE = {
  ticksHz: 15, castHz: 2, ballHz: 10,
  near: 160,       // players this close to the Mead hear its games
  rate: 6,         // play messages a second one player may send (burst 12)
};

/** Flat distance. */
export const flat = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);

/** The music circle's four stones, evenly round the spot. */
export function stoneAt(i) {
  const s = GAMES.music.spot, a = (i / GAMES.music.parts.length) * Math.PI * 2 + Math.PI / 4;
  return { x: s.x + Math.cos(a) * 4.2, z: s.z + Math.sin(a) * 4.2 };
}
/** Which stone (0-3) a point stands on, or -1. */
export function stoneOf(x, z) {
  for (let i = 0; i < GAMES.music.parts.length; i++) { const s = stoneAt(i); if (flat(x, z, s.x, s.z) < 1.6) return i; }
  return -1;
}
/** Distance along and across a bar of the hop course (bar i faces along the path there). */
export function barFrame(i) {
  const p = GAMES.jump.path, a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
  return { x: p[i][0], z: p[i][1], ux: dx / l, uz: dz / l };
}
