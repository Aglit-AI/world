// invent/plans.js — three inventions to start from, written as pegs so they are easy to change. Pure.
// [part, parent row, parent's hole near (x, y, z) facing n, own hole, up?]; near is measured in the parent's own frame.
import { PART, PARTS } from './parts.js';
import { single, pegRow, bestTurn, cleanDesign } from './design.js';
export function build(first, steps) {
  const d = single(PART[first].n);
  for (const [id, up, near, mine = 0] of steps) {
    let best = 0, bd = 1e9; PARTS[d[up][0]].holes.forEach((h, i) => { const e = Math.hypot(h[0] + h[3] * 0.2 - near[0], h[1] + h[4] * 0.2 - near[1], h[2] + h[5] * 0.2 - near[2]); if (e < bd) { bd = e; best = i; } });
    d.push(pegRow(d, PART[id].n, up, best, mine, bestTurn(d, PART[id].n, up, best, mine, [0, 1, 0], [0, 0, 1])));
  }
  return cleanDesign(d);
}
const T = 0.28, S = 1;           // on top of a deck, out at its side
export const PLANS = [
  { id: 'cart', name: 'Slime cart', use: 'Drive roads with one passenger. Rear slime wheels soften bumps.', d: () => build('deck', [['wheel', 0, [S, 0, 0.9]], ['wheel', 0, [-S, 0, 0.9]], ['slimewheel', 0, [S, 0, -0.9]], ['slimewheel', 0, [-S, 0, -0.9]], ['helm', 0, [0, T, 0.45]], ['bench', 0, [0, T, -0.45]]]) },
  { id: 'raft', name: 'Cask raft', use: 'Build at the water’s edge. Four casks float a passenger and a bellows motor.', d: () => build('deck', [['cask', 0, [S, 0, 0.9]], ['cask', 0, [-S, 0, 0.9]], ['cask', 0, [S, 0, -0.9]], ['cask', 0, [-S, 0, -0.9]], ['helm', 0, [0, T, 0.45]], ['bellows', 0, [0, T, -0.9]], ['bench', 0, [0, T, -0.45]]].map((s) => (s[0] === 'cask' ? [...s, 2] : s))) },
  { id: 'flyer', name: 'Lantern flyer', use: 'Lift above hills. Hold Space to climb or Shift to descend.', d: () => build('deck', [['lantern', 0, [0.55, T, 0.9]], ['lantern', 0, [-0.55, T, 0.9]], ['lantern', 0, [0.55, T, -0.9]], ['lantern', 0, [-0.55, T, -0.9]], ['helm', 0, [0, T, 0]], ['bellows', 0, [0, -T, -0.45], 1], ['vane', 0, [0, 0, -1.4], 2]]) },
];
