import { G, on, emit, heroStats, activeHeroId } from '../core.js';
import { equippedType } from '../worlds/dwamptopia/equipment/arms.js';
import { titles, sweep } from './title-data.js';

function earned(id) { return titles.has(id) && G.world.earnedTitles?.[id] === true; }
function unlock(id) {
  if (!titles.has(id) || earned(id)) return;
  (G.world.earnedTitles ??= {})[id] = true;
  emit('toast', { text: 'Title earned · ' + titles.get(id).name, kind: 'info' });
  emit('save:request', {});
}

export { unlock as unlockTitle };

export function titleOptions() {
  const options = [];
  let swept = false;
  for (const [id, t] of titles) {
    const unlocked = earned(id);
    if (id.startsWith('sweep_')) { if (!unlocked) continue; swept = true; }
    options.push({ id, name: t.name, unlocked, description: (unlocked ? '' : t.hint + ' ') + t.effect });
  }
  if (!swept) options.push({ id: 'sweep', name: sweep.name, description: sweep.hint + ' ' + sweep.effect, unlocked: false });
  return options;
}

export function equipTitle(id) {
  if (id !== '' && !earned(id)) return false;
  G.world.title = id;
  const heroId = activeHeroId(), hero = G.party.heroes[heroId];
  hero.hp = Math.min(hero.hp, heroStats(heroId).maxHp);
  emit('equip:changed', { heroId, title: true });
  emit('save:request', {});
  return true;
}

on('world:viewpoint', ({id}) => { if(id==='big_c'||id==='tower_watch')unlock(id); });
on('player:washedAshore', () => unlock('tide'));
on('gather:done', e => { if (e.item === 'purple_iris') unlock('iris'); });
on('mount:ride', e => { if (e.on) unlock('ride'); });
on('defence:counter', e => { if (e.perfect) unlock('counter'); });
const strikes = new WeakMap();
on('hit', e => {
  if (e.target !== 'enemy' || !e.enemy || !(e.amount > 0)) return;
  if (['normal', 'charged', 'plunge'].includes(e.kind) && equippedType(e.heroId) === 'broom') strikes.set(e.enemy, G.time.now);
  else strikes.delete(e.enemy);
});
on('enemy:killed', e => {
  const at = strikes.get(e.enemy);
  strikes.delete(e.enemy);
  if (e.finalBlow && at !== undefined && G.time.now - at <= 1.5) unlock('sweep_' + e.defId);
});
