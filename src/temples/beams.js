// Dawnwell's light puzzles (TEMPLES.md), with no three.js so node can check them.
// Each room is a 7 x 7 grid of 4 m tiles. A beam leaves its lamp, turns on mirrors, splits on crystals, stops on
// screens and lights sockets. Directions: 0 = +x, 1 = +z, 2 = -x, 3 = -z.
// Mirror '/' sends (dx, dz) to (-dz, -dx); '\' sends it to (dz, dx); '-' is a mirror lowered into the floor.

export const N = 7;
export const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

export function turn(kind, d) {
  const [dx, dz] = DIRS[d], v = kind === '/' ? [-dz, -dx] : [dz, dx];
  for (let k = 0; k < 4; k++) if (DIRS[k][0] === v[0] && DIRS[k][1] === v[1]) return k;
  return d;
}

// One idea, light that bends: rooms teach it (one mirror), grow it (two), add a crystal that splits the beam and a
// screen to push aside, then test everything at once. The hall turns the same mirrors on the guardian.
export const ROOMS = [
  { id: 'r1', name: 'Hall of the First Light', z0: -570, src: [0, 3, 0], need: ['goal'],
    hint: 'Turn the mirror so the dwamp light reaches the socket.',
    pieces: [
      { id: 'm', t: 'mirror', at: [3, 3], states: ['/', '\\'], s: 0 },
      { id: 'goal', t: 'socket', at: [3, 6] },
    ] },
  { id: 'r2', name: 'Two Mirrors', z0: -538, src: [0, 1, 0], need: ['goal'],
    hint: 'The light can turn more than once.',
    pieces: [
      { id: 'a', t: 'mirror', at: [5, 1], states: ['/', '\\'], s: 0 },
      { id: 'b', t: 'mirror', at: [5, 4], states: ['/', '\\'], s: 1 },
      { id: 'goal', t: 'socket', at: [1, 4] },
    ] },
  { id: 'r3', name: 'The Parting Crystal', z0: -506, src: [0, 3, 0], need: ['s1', 's2'],
    hint: 'The crystal parts the light in two. Both sockets must glow at once.',
    pieces: [
      { id: 'c', t: 'crystal', at: [3, 3] },
      { id: 'u', t: 'mirror', at: [3, 1], states: ['/', '\\'], s: 0 },
      { id: 'd', t: 'mirror', at: [3, 5], states: ['/', '\\'], s: 0 },
      { id: 'screen', t: 'screen', pos: [[5, 5], [5, 6]], s: 0 },
      { id: 's1', t: 'socket', at: [6, 1] },
      { id: 's2', t: 'socket', at: [6, 5] },
      { id: 'store', t: 'socket', at: [0, 1], secret: true },      // the hidden store behind the west wall
    ] },
  { id: 'r4', name: 'The Long Way Round', z0: -474, src: [0, 0, 0], need: ['goal'],
    hint: 'Follow the light all the way round the room.',
    pieces: [
      { id: 'p', t: 'mirror', at: [6, 0], states: ['/', '\\'], s: 0 },
      { id: 'q', t: 'mirror', at: [6, 3], states: ['/', '\\'], s: 1 },
      { id: 'r', t: 'mirror', at: [0, 3], states: ['/', '\\'], s: 1 },
      { id: 's', t: 'mirror', at: [0, 6], states: ['/', '\\'], s: 0 },
      { id: 'c', t: 'crystal', at: [2, 6] },
      { id: 'x', t: 'mirror', at: [2, 4], states: ['/', '\\'], s: 1 },
      { id: 'goal', t: 'socket', at: [6, 4] },
    ] },
];
/** The guardian's hall: three mirrors sweep the light over the floor. */
export const HALL = { id: 'hall', name: 'The Warden\'s Hall', z0: -442, src: [0, 3, 0], need: [],
  pieces: [
    { id: 'c', t: 'mirror', at: [3, 3], states: ['-', '/', '\\'], s: 0 },
    { id: 't', t: 'mirror', at: [3, 0], states: ['/', '\\'], s: 0 },
    { id: 'b', t: 'mirror', at: [3, 6], states: ['/', '\\'], s: 1 },
  ] };
/** The answers, for the check script and the testing panel. */
/** The ground the temple covers. On the map it stands over deep sea: the server asks here before it says nobody walks on water. */
export const BOUNDS = { x0: -594, z0: -592, x1: -554, z1: HALL.z0 + N * 4 + 2 };
export const inTemple = (x, z) => x > BOUNDS.x0 && x < BOUNDS.x1 && z > BOUNDS.z0 && z < BOUNDS.z1;
export const SOLVE = { r1: { m: 1 }, r2: { a: 1, b: 0 }, r3: { u: 0, d: 1, screen: 1 }, r4: { p: 1, q: 0, r: 0, s: 1, x: 0 } };

export function cellOf(p, st) {
  const s = st && st[p.id] !== undefined ? st[p.id] : p.s;
  return p.pos ? p.pos[s] : p.at;
}

/**
 * Follow the light. st maps piece id -> state index (missing: the piece's start state).
 * Returns { segs: [[i0, j0, i1, j1], ...] in tile units (tile centres are whole numbers), lit: Set of socket ids }.
 */
export function trace(room, st) {
  const at = new Map();
  for (const p of room.pieces) { const c = cellOf(p, st); at.set(c[0] + ',' + c[1], p); }
  const segs = [], lit = new Set(), seen = new Set();
  const q = [[room.src[0], room.src[1], room.src[2]]];
  while (q.length) {
    const [si, sj, d] = q.pop();
    const key = si + ',' + sj + ',' + d;
    if (seen.has(key)) continue;
    seen.add(key);
    let i = si, j = sj;
    for (;;) {
      const ni = i + DIRS[d][0], nj = j + DIRS[d][1];
      if (ni < 0 || nj < 0 || ni >= N || nj >= N) { segs.push([si, sj, i + DIRS[d][0] * 0.5, j + DIRS[d][1] * 0.5]); break; }
      i = ni; j = nj;
      const p = at.get(i + ',' + j);
      if (!p) continue;
      if (p.t === 'mirror') {
        const k = p.states[st && st[p.id] !== undefined ? st[p.id] : p.s];
        if (k === '-') continue;
        segs.push([si, sj, i, j]); q.push([i, j, turn(k, d)]); break;
      }
      if (p.t === 'crystal') { segs.push([si, sj, i, j]); q.push([i, j, (d + 1) % 4], [i, j, (d + 3) % 4]); break; }
      if (p.t === 'socket') { segs.push([si, sj, i, j]); lit.add(p.id); break; }
      segs.push([si, sj, i - DIRS[d][0] * 0.45, j - DIRS[d][1] * 0.45]); break;       // a screen stops it
    }
  }
  return { segs, lit };
}

export function solved(room, st) {
  const { lit } = trace(room, st);
  return room.need.every((id) => lit.has(id));
}
