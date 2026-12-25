import { HALLS } from './halls.js';
// =============================================================================
// Aglitica: earth/quillrise/plot.js — how Quillrise joins the wide world (WORLD.md, "Plots"). Pure: the server reads it too.
// It lies in the world only once QUILLRISE stands in LIST in src/earth/plots.js.
// =============================================================================
import { ORIGIN, SIZE, SPOTS, ROADS, rise, unbend } from './land.js';

const ABOUT = {                                    // id: [kind, subtitle, how far the name reaches]
  ...Object.fromEntries(HALLS.map(h => [h.id, ['mark', h.subtitle, h.r]])),
  q_landing: ['town', 'Where the ferries used to wait', 40], q_grove: ['wild', 'Two waters, one shade', 60], q_library: ['mark', 'Every shelf grew back', 46],
  q_glade: ['wild', 'UC Berkeley · Follow the path east to the Campanile', 34], q_tower: ['mark', 'The Campanile · Climb the stairs to the bells', 36], q_plaza: ['town', 'Through Sather Gate to Strawberry Creek', 50],
  q_theatre: ['mark', 'The hill is the audience', 40], q_stadium: ['mark', 'A bowl that remembers cheering', 72], q_lookout: ['mark', 'The whole slope and all the water', 34],
};
export const QUILLRISE = {
  id: 'quillrise', name: 'UC Berkeley', line: 'From Strawberry Creek to the Campanile, high above the western bay.',
  ...ORIGIN, ...SIZE, height: rise,
  places: SPOTS.map((s) => ({ id: s.id, kind: ABOUT[s.id][0], name: s.name, subtitle: ABOUT[s.id][1], u: s.u, v: s.v, r: ABOUT[s.id][2] })),
  // few pieces on purpose: the ground painter holds each one in a uniform, and phones have few of those
  paths: ROADS.map((l) => { const o = []; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 60); for (let k = i === 1 ? 0 : 1; k <= n; k++) o.push(unbend(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)); } return o; }),
  // Start on the glade, looking southeast toward the library and Campanile.
  gate: { u: 529, v: -115, yaw: .66, name: 'Memorial Glade' },
  strait: { x0: -2560, z0: -1290, x1: -2200, z1: -950 },
  look: {
    ground: ['#93c46c', '#4c7d6a'], tip: ['#cbe487', '#6e9f70'], path: ['#dcc7a0', '#94807e'], sand: ['#f2e2c4', '#ad9ba2'], cliff: ['#bba78f', '#6f6282'], dirt: ['#a9bb68', '#5f7f62'], patch: ['#b3b965', '#647f60'],
    lawn: 1, tiles: 0, far: ['#8ab37a', '#567087'],
    leaf: ['#5aa062', '#2b625e'], leafTip: ['#a8d67a', '#4f8d69'], bush: ['#74b060', '#3a735e'], bark: ['#96664f', '#573f4c'], stone: ['#c2b6aa', '#726a86'], stoneTop: ['#aecb86', '#618e6e'], bloom: [['#ffb84a', '#c07a48'], ['#ff8f7a', '#b0566a'], ['#fff3d8', '#bca8a0']],
  },
  load: () => import('./index.js'),
};
