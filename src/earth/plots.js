// =============================================================================
// Aglitica: earth/plots.js — whole lands that another folder shapes and brings along: a box of the map with its own ground, shore, gate and
// places. Browser and server read this, so it is plain data and pure functions. How to make one: WORLD.md, "Plots".
// A land joins the world with two lines here: its import, and its name in the list. Until then the fog stands over its box.
// =============================================================================
import { QUILLRISE } from './quillrise/plot.js';
const LIST = [QUILLRISE];

export const PLOTS = LIST;
const PAD = 60, CALM = 70;                         // clear sea round the box; wild ground sinks away this far outside it
/** Clear sea round a plot, and the strait that joins it to the rest, if it has one. */
export const boxesOf = (p) => [{ x0: p.x + p.u0 - PAD, z0: p.z + p.v0 - PAD, x1: p.x + p.u1 + PAD, z1: p.z + p.v1 + PAD }, ...(p.strait ? [p.strait] : [])];
/** Metres outside the plot's box, 0 inside. */
function off(p, x, z) { const u = x - p.x, v = z - p.z, a = Math.max(p.u0 - u, 0, u - p.u1), b = Math.max(p.v0 - v, 0, v - p.v1); return a || b ? Math.sqrt(a * a + b * b) : 0; }
const clean = (y) => (y > -16 ? (y < 400 ? y : 400) : -16);      // a number that is none counts as deep sea
/** The ground at a spot, given the wild ground there: inside a box the plot alone decides, and round it the wild ground sinks into the sea. */
export function lay(x, z, wild) {
  for (const p of PLOTS) { const d = off(p, x, z); if (d === 0) return clean(p.height(x - p.x, z - p.z)); if (d < CALM) { const t = d / CALM; return -16 + (wild + 16) * t * t * (3 - 2 * t); } }
  return wild;
}
/** Which plot's land lies here: { p, d: metres inside the shore, about }, or null when no plot has a say. */
export function plotAt(x, z) {
  for (const p of PLOTS) { const d = off(p, x, z); if (d < CALM) return { p, d: d > 0 ? -60 : Math.max(-60, Math.min(300, clean(p.height(x - p.x, z - p.z)) * 3)) }; }
  return null;
}
export const plotLands = () => Object.fromEntries(PLOTS.map((p) => [p.id, { name: p.name, coasts: [], dx: 0, dz: 0, open: true, line: p.line }]));
export const plotLooks = () => Object.fromEntries(PLOTS.filter((p) => p.look).map((p) => [p.id, p.look]));
export const plotPlaces = () => PLOTS.flatMap((p) => p.places.map(({ u, v, ...q }) => ({ ...q, land: p.id, x: p.x + u, z: p.z + v })));
export const plotPaths = () => PLOTS.flatMap((p) => p.paths.map((l) => l.map(([u, v]) => [p.x + u, p.z + v])));
