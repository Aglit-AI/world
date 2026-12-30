// =============================================================================
// World — home/townsfolk.js
// People of the island who can be asked to visit your home or to move in (HOME.md, Guests). They are nobody's quest and keep no
// shop, so asking them away empties no post in the village. Who is asked is kept in G.world.homefolk: { id: 'visit' | 'live' }.
// home/life.js walks them about; the list to choose from is in src/visit/.
// =============================================================================
import { G, emit } from '../../../../core.js';

export const MOST = { visit: 4, live: 4 };
const P = (id, name, does, line, height, build, skin, hair, eyes, outfit) => ({ id, name, does, line, model: { height, headScale: 1.05, build, skin, hair: { color: hair[0], shade: hair[1], style: hair[2], length: hair[3] }, eyes: { color: eyes, style: 'round', brow: 'soft' }, mouth: 'smile', outfit: { style: outfit[0], top: outfit[1], trim: outfit[2], bottom: outfit[3], boots: outfit[4], gloves: outfit[2], accent: outfit[5] }, weapon: null, extras: [] } });
export const TOWNSFOLK = [
  P('odile', 'Odile Marrow', 'mends nets', 'I brought my needle. Is there anything here with a hole in it?', 1.6, 'slim', '#e0a97e', ['#4a3b52', '#2f2640', 'ponytail', 0.6], '#5d7f8c', ['tunic', '#6f8fb4', '#f0d8b8', '#4d5a78', '#5a4044', '#fff1d6']),
  P('bertil', 'Bertil Quay', 'grows beans', 'Good soil. It smells of rain even when it is dry.', 1.72, 'slim', '#f3c9a5', ['#c98a4e', '#93603f', 'short', 0.4], '#6a7a4c', ['tunic', '#56875a', '#e6d9a8', '#6b5a4a', '#4f3d38', '#ffe9b8']),
  P('sunniva', 'Sunniva Reed', 'plays the reed pipe', 'Your meadow hums in the evening. I only play along.', 1.56, 'slim', '#f7d7bd', ['#b8a9a0', '#857a86', 'bob', 0.5], '#8a6fb0', ['tunic', '#9a86d6', '#efdfc2', '#5f4f7a', '#5a4044', '#ffe9ae']),
  P('tavi', 'Tavi Ember', 'bakes flatbread', 'If you smell something burning, that is only the first one.', 1.64, 'slim', '#b57a55', ['#3b2c33', '#241b26', 'short', 0.4], '#7a4a34', ['tunic', '#e4766c', '#f6e3c4', '#7a4a4c', '#4d3a3c', '#fff1d6']),
  P('maren', 'Maren Holt', 'counts birds', 'Two finches and a very rude gull. I like it here.', 1.68, 'slim', '#e0a97e', ['#8a5a44', '#5f3b3a', 'ponytail', 0.7], '#4c6a5a', ['tunic', '#5fa58f', '#efe2ca', '#4d6a62', '#5a4044', '#ffd98a']),
  P('oswin', 'Oswin Fell', 'carves spoons', 'Every tree has one good spoon in it. Some have two.', 1.74, 'slim', '#f3c9a5', ['#857a86', '#5f5668', 'short', 0.4], '#5a6a86', ['tunic', '#a87850', '#ead9b8', '#5e4a40', '#463632', '#ffe0a0']),
  P('lisbet', 'Lisbet Vane', 'paints doors', 'I would paint your door blue. Only if you ask me.', 1.58, 'slim', '#f7d7bd', ['#c96a4e', '#8f4238', 'bob', 0.5], '#4d7fa8', ['tunic', '#e6b95a', '#fff1d6', '#6f5a86', '#5a4044', '#8fd0e0']),
  P('corin', 'Corin Dale', 'looks for lost things', 'I have not lost anything here yet. That is new.', 1.7, 'slim', '#b57a55', ['#2f2640', '#1f1a2c', 'ponytail', 0.5], '#8a7a4a', ['tunic', '#4d5a9c', '#e4c98a', '#3d4670', '#463a40', '#ffc83a']),
];
export const person = (id) => TOWNSFOLK.find((p) => p.id === id) || null;
/** The kept list, repaired: known people only, within the limits. */
export function asked() {
  const raw = G.world && G.world.homefolk, out = {}, n = { visit: 0, live: 0 };
  if (raw && typeof raw === 'object') for (const p of TOWNSFOLK) { const m = Object.hasOwn(raw, p.id) ? raw[p.id] : null; if ((m === 'visit' || m === 'live') && n[m] < MOST[m]) { n[m]++; out[p.id] = m; } }
  return out;
}
/** Ask somebody to 'visit' or 'live' here, or null: say goodbye. '' when done, otherwise the reason. */
export function ask(id, how) {
  const now = asked(), who = person(id); if (!who) return 'Nobody has that name.';
  if (how !== null && how !== 'visit' && how !== 'live') return 'That cannot be asked.';
  if (how === 'live' && !(G.sys.home && G.sys.home.plot.houses.length)) return 'Build a house first. Nobody moves in under the open sky.';
  if (how && now[id] !== how && Object.values(now).filter((m) => m === how).length >= MOST[how]) return how === 'live' ? 'Four people live here already. Say goodbye to somebody first.' : 'Four visitors are asked already. Let one of them go home first.';
  if (how) now[id] = how; else delete now[id]; G.world.homefolk = now; emit('save:request', {}); return '';
}
