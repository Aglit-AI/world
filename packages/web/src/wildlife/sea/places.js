// Where the animals of the water live, read from the land itself, so they find new coasts when the map changes. Pure: ../../core.js only.
// The island is looked at once on a coarse grid: how far each place is from dry land or from water, and which water is the sea.
import { C, heightAt, inWorld, isReserved, slopeAt, waterDepthAt } from '../../core.js';

const STEP = 8;
let map = null;
function look() {
  if (map) return map;
  const H = C.WORLD_HALF, n = Math.floor(2 * H / STEP), at = (i) => -H + (i + 0.5) * STEP, wet = new Uint8Array(n * n), sea = new Uint8Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) wet[j * n + i] = heightAt(at(i), at(j)) < C.SEA_LEVEL - 0.05 ? 1 : 0;
  // steps outwards from every cell in `from`, through cells that `go` allows
  const flood = (from, go) => {
    const d = new Int16Array(n * n).fill(-1), q = []; for (let c = 0; c < n * n; c++) if (from(c)) { d[c] = 0; q.push(c); }
    for (let k = 0; k < q.length; k++) { const c = q[k], i = c % n; for (const e of [i > 0 ? c - 1 : -1, i < n - 1 ? c + 1 : -1, c - n, c + n]) if (e >= 0 && e < n * n && d[e] < 0 && go(e)) { d[e] = d[c] + 1; q.push(e); } }
    return d;
  };
  const edge = (c) => { const i = c % n, j = (c / n) | 0; return i === 0 || j === 0 || i === n - 1 || j === n - 1; };
  const open = flood((c) => edge(c) && wet[c], (c) => wet[c] === 1), land = flood((c) => !wet[c], () => true), water = flood((c) => wet[c], () => true);
  for (let c = 0; c < n * n; c++) sea[c] = open[c] >= 0 ? 1 : 0;
  map = { n, at, wet, sea, land, water, cell: (x, z) => { const i = Math.floor((x + H) / STEP), j = Math.floor((z + H) / STEP); return i < 0 || j < 0 || i >= n || j >= n ? -1 : j * n + i; } };
  return map;
}
const lists = {};
/** Every grid place that `ok` accepts, as anchors for herds.js. */
function find(name, ok) {
  if (lists[name]) return lists[name];
  const m = look(), l = []; for (let c = 0; c < m.n * m.n; c++) { const x = m.at(c % m.n), z = m.at((c / m.n) | 0); if (inWorld(x, z, 24) && ok(m, c, x, z)) l.push({ x, z, r: STEP * 0.6 }); }
  return (lists[name] = l);
}
const rule = (name, start, stay, more) => ({ ...more, anchors: () => find(name, start), spot(x, z, home) { if (!inWorld(x, z, 6)) return false; if (home) return true; const m = look(), c = m.cell(x, z); return c >= 0 && stay(m, c, x, z); } });
const metres = (d) => d * STEP;

/** The strip the tide reaches: low, gentle sand beside the water. */
const beach = (m, c, x, z) => { const h = heightAt(x, z); return h > 0.12 && h < 2.6 && m.water[c] <= 3 && slopeAt(x, z) < 0.5 && !isReserved(x, z, 2); };
export const TIDE = rule('tide', beach, beach, { range: 13 });
/** Lakes and rivers; where a map has none, the quiet water close to shore. */
const inland = (m, c) => m.wet[c] && !m.sea[c];
const anyInland = () => find('inland', (m, c, x, z) => inland(m, c) && waterDepthAt(x, z) > 0.7);
const calm = (m, c, x, z) => (anyInland().length > 5 ? inland(m, c) : m.wet[c] && metres(m.land[c]) <= 32) && waterDepthAt(x, z) > 0.7;
export const STILL = rule('still', calm, calm, { range: 9, wet: 0.5 });
/** A step from the bank, of a pond, a river or the sea: deep enough to float, hardly deep enough to drown. */
const shallow = (m, c, x, z) => { const w = waterDepthAt(x, z); return w > 0.12 && w < 1.8 && m.land[c] <= 2 && !isReserved(x, z, 2); };
const few = () => lists.few || (lists.few = ((n) => find('shallow', shallow).filter((p) => { const k = Math.floor(p.x / 90) + ':' + Math.floor(p.z / 90); return (n[k] = (n[k] || 0) + 1) <= 3; }))({}));      // not all in the same pond
export const SHALLOW = { ...rule('shallow', shallow, shallow, { range: 7, wet: 0.08 }), anchors: few };
/** The sea within a short swim of land. */
const bay = (m, c, x, z) => m.sea[c] === 1 && metres(m.land[c]) >= 24 && metres(m.land[c]) <= 48 && waterDepthAt(x, z) > 1.5;
export const BAY = rule('bay', bay, bay, { range: 15, wet: 1 });
/** Far out. */
const far = (m, c, x, z) => m.sea[c] === 1 && metres(m.land[c]) >= 56 && waterDepthAt(x, z) > 5;
export const OPEN = rule('open', (m, c, x, z) => far(m, c, x, z) && metres(m.land[c]) <= 96, far, { range: 26, wet: 5 });
