// =============================================================================
// Lumenreach — anime/warm.js
// Which anime bodies are made when: the hero of the saved journey while the title is up, then the rest of the party, one at a time,
// then the townsfolk (villagers.js asks partyReady). Switching heroes then never shows the plain figure or stutters.
// =============================================================================
import { G, on, getBootSave } from '../core.js';
import { getSkin } from './vrmhero.js';

const asked = new Map(), PATIENCE = 20000;                 // ms after which a body that never came no longer holds the others up
const open = (id) => !getSkin(id) && !(asked.has(id) && performance.now() - asked.get(id) > PATIENCE);
let title = null;
function wanted() {
  if (G.mode === 'boot') return [];
  if (G.mode === 'title') { if (!title) { let s = null; try { s = getBootSave(); } catch (err) { /* no storage */ } const p = s && s.party, id = p && p.members && p.members[p.active]; title = [id || 'sorrel']; } return title; }
  return [G.player.heroId, ...G.party.members];
}
export const partyReady = () => !wanted().some(open);
function tick() {
  const p = G.sys.player; if (!p || !p.loadHero) return;
  const id = wanted().find(open); if (!id || asked.has(id)) return;                       // ready, or its turn is already running
  asked.set(id, performance.now()); try { p.loadHero(id); } catch (err) { console.warn('[anime] ' + id + ' could not be prepared:', err); }
}
on('boot:ready', () => { tick(); setInterval(tick, 400); });
