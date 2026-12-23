// =============================================================================
// Aglitica: earth/looks.js — the colours of the wide lands. Plain data: every pair is [in the sun, in the shade].
//   ground, tip     turf and the tips of its grass; path, sand, cliff, dirt; patch: the land's own stone or moss
//   lawn            how much grass stands (1 = a full lawn, below 0.5 = clumps)
//   tiles           1: bare stone shows the six-sided joints of Honeystone
//   leaf…           trees and plants (earth/plants.js); far: how the land looks from across the sea
// =============================================================================
import { plotLooks } from './plots.js';

export const LOOKS = {
  honeystone: {
    ground: ['#ecc766', '#a9785c'], tip: ['#fbe193', '#c08f62'], path: ['#dcc096', '#97726a'], sand: ['#f8e6bd', '#b99a92'], cliff: ['#d99a4e', '#8a5148'], dirt: ['#d49a5c', '#8d5a52'], patch: ['#e9b45c', '#a06a4e'],
    lawn: 0.8, tiles: 1, far: ['#dfb463', '#8f6a72'],
    leaf: ['#e79a45', '#8f4f4c'], leafTip: ['#ffd079', '#b8704e'], bush: ['#c3a743', '#77663f'], bark: ['#8d6a58', '#523c50'], stone: ['#e3a857', '#8c5648'], stoneTop: ['#f7d68c', '#b98a5e'], bloom: [['#ff7f6b', '#b04a5e'], ['#fff3d0', '#c0a08c'], ['#7fd0d8', '#48809c']],
  },
  rainmantle: {
    ground: ['#56b57c', '#246a6a'], tip: ['#8fdc8e', '#3d8a78'], path: ['#b08a72', '#66526a'], sand: ['#e8d9c4', '#9a8a9c'], cliff: ['#7f8f95', '#434f74'], dirt: ['#8c6a5c', '#52405a'], patch: ['#2f9c8c', '#1b5668'],
    lawn: 1, tiles: 0, far: ['#4f9f80', '#2c5f74'],
    leaf: ['#2f9f78', '#175662'], leafTip: ['#79d695', '#2e8478'], bush: ['#3fae86', '#1d6068'], bark: ['#7a5f62', '#41374f'], stone: ['#7f9198', '#434f72'], stoneTop: ['#69b98c', '#2f6e70'], bloom: [['#ff86b8', '#a24a86'], ['#ffd257', '#b8804a'], ['#c9a2ff', '#7656ac']],
  },
  ...plotLooks(),
};
LOOKS[''] = { ...LOOKS.honeystone, ground: ['#a9d38e', '#5f8a7c'], tip: ['#c8e69c', '#7da583'], cliff: ['#b9b6dd', '#6d6aa8'], patch: ['#c6c4ea', '#7773b0'], sand: ['#efe6d2', '#a79cb0'], tiles: 0, lawn: 0.3 };     // shoals of the Mend
LOOKS.windlea = { ...LOOKS[''], lawn: 0.9 };
LOOKS.cloverholm = { ...LOOKS.rainmantle, ground: ['#86b36e','#426457'] };
LOOKS.farsteps = { ...LOOKS.rainmantle, sand: ['#ffe4a4','#b99386'] };
LOOKS.rustwater = { ...LOOKS.honeystone, tiles: 0, ground: ['#c46f47','#733e52'] };
for (const id of ['northhem','southhem']) {
  const ice = id === 'northhem', glow = ice ? ['#64e9ed','#7664cf'] : ['#ff9952','#bd355c'];
  const rock = ice ? ['#52477c','#231b45'] : ['#673648','#301e39'];
  LOOKS[id] = { ...LOOKS[''], ground:rock, far:rock, patch:rock, stone:rock, dirt:rock, tip:glow, leafTip:glow,
    cliff:['#302845','#17132b'], sand:['#484361','#24213e'], leaf:rock, bush:rock, stoneTop:glow, bloom:[glow,glow,glow] };
}
export const lookOf = (id) => LOOKS[id] || LOOKS[''];
/** Sky-stone: the arches of the Mend. */
export const SKYSTONE = { stone: ['#cfd3fb', '#7f7cc4'], top: ['#f3f1ff', '#a6a2de'], seam: [0.55, 0.62, 1.0] };
