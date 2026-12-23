// ASCII overview of the terrain: node tools/map.mjs
import * as core from '../src/core.js';
const t0 = Date.now();
core.buildTerrain();
console.log('terrain built in', Date.now() - t0, 'ms  min', core.TERRAIN.minH.toFixed(1), 'max', core.TERRAIN.maxH.toFixed(1));
const ch = { meadow: 'm', highlands: 'h', marsh: 'f', badlands: 'b', peak: 'p', crown: 'c' };
for (let z = -590; z <= 590; z += 24) {
  let row = '';
  for (let x = -590; x <= 590; x += 12) {
    const h = core.heightAt(x, z);
    const b = core.biomeAt(x, z);
    row += h < 0 ? (h < -4 ? ' ' : '~') : (h > 110 ? ch[b].toUpperCase() : ch[b]);
  }
  console.log(row);
}
const pts = { village: [-20, 300], temple: [30, -30], peak: [-40, -360], lake: [-165, 205], fenArena: [372, 300], forge: [372, -232], spawn: [-18, 312], rampBase: [30, 150], rampMid: [30, 80], rampTop: [30, 16] };
for (const k in pts) console.log(k.padEnd(10), 'h', core.heightAt(...pts[k]).toFixed(1), 'slope', (core.slopeAt(...pts[k]) * 57.3).toFixed(0), core.biomeAt(...pts[k]));
// land area + slope histogram
let land = 0, steep = 0, climb = 0, tot = 0; const per = {};
for (let z = -600; z <= 600; z += 6) for (let x = -600; x <= 600; x += 6) { tot++; const h = core.heightAt(x, z); if (h > 0) { land++; const s = core.slopeAt(x, z); if (s > core.C.MAX_WALK_SLOPE) steep++; if (s > core.C.CLIMB_SLOPE) climb++; const b = core.biomeAt(x, z); per[b] = (per[b] || 0) + 1; } }
console.log('land', (land / tot * 100).toFixed(0) + '%', 'unwalkable', (steep / land * 100).toFixed(1) + '%', 'climbable', (climb / land * 100).toFixed(1) + '%', per);
// causeway slope profile
let maxS = 0; for (let z = 150; z >= 14; z -= 2) { const s = Math.atan(Math.abs(core.heightAt(30, z - 1) - core.heightAt(30, z + 1)) / 2); if (s > maxS) maxS = s; }
console.log('causeway max slope deg', (maxS * 57.3).toFixed(1));
