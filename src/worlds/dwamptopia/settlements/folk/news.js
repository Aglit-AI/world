// =============================================================================
// World: folk/news.js
// News that is true today: which great beasts are awake, where the player has not been, which camps still stand. Each person only talks
// about the parts of the island they would hear about (p.hears: biome ids), in their own words where they have some (p.news).
// =============================================================================
import { G, hashStr } from '../../../../core.js';
import { WAYPOINTS, CAMPS, SHRINES, BOSSES } from '../../content/data.js';

const LAND = { meadow: 'the Vale', highlands: 'Pinecrown', marsh: 'Glimmerfen', badlands: 'Cinderscar', peak: 'Mount Halcyon' };
export function tellsOf(p) {
  const w = G.world, near = (q) => !p.hears || p.hears.includes(q.biome), out = [];
  const wb = G.sys.worldboss; let word = ''; try { word = wb && wb.word ? wb.word() : ''; } catch (_) { word = ''; }
  const beast = wb && wb.info ? (() => { try { return wb.info(); } catch (_) { return null; } })() : null;
  if (word === 'awake' && beast && beast.name) out.push(beast.name + ' is awake. I heard it from here. Do not go alone if you can help it.');
  if (w.bosses && !(w.bosses.bramblemaw && w.bosses.bramblemaw.kills) && BOSSES.bramblemaw && near({ biome: 'marsh' })) out.push('Something with roots sits in the Wallow, past the Glimmerfen boardwalk. ' + BOSSES.bramblemaw.name + ', they call it. The frogs moved out.');
  for (const q of WAYPOINTS) if (!w.waypoints[q.id] && near(q)) { out.push('Nobody has lit the dwamp at ' + q.name.replace(/ Waylamp$/, '') + ' in ' + LAND[q.biome] + '. A road is only a road when you can see it.'); break; }
  for (const q of CAMPS) if (!(w.campsEver && w.campsEver[q.id]) && near(q)) { out.push('Watch yourself around ' + q.name + '. That is Gloomkin country now, and they took somebody\'s pie dish.'); break; }
  for (const q of SHRINES) if (!w.shrines[q.id] && near(q)) { out.push('Have you seen the ' + q.name + '? ' + q.hint); break; }
  return out.length ? out[((G.time.day | 0) * 3 + hashStr(p.id)) % out.length] : '';
}
