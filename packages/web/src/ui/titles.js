import {trophies} from '../characters/wardrobe/studioCatalog.js';
import {questSets} from '../characters/wardrobe/questSets.js';
import {critters} from '../characters/wardrobe/critters.js';
import {locale} from '../i18n.js';
import {account} from '../account.js';
// Remember cosmetic recipes for the title editor, never grant stats from browser data.
function rememberLooks(){
  try{
    const key='world.location.v1.'+(account.state==='in'&&account.who?'account.'+account.who:'guest')+'.looks.v1';
    const saved=JSON.parse(localStorage.getItem(key)||'{}');
    let changed=false;
    for(const [id,value] of Object.entries(G.world?.earnedTitles||{})){
      if(value===true&&titles.has(id)&&saved[id]!==true){saved[id]=true;changed=true}
    }
    if(changed)localStorage.setItem(key,JSON.stringify(saved));
  }catch{}
}
import { G, on, emit, heroStats, activeHeroId } from '../core.js';
import { equippedType } from '../worlds/dwamptopia/equipment/arms.js';
import { t as localizeTitle } from '../i18n.js';
import {questComplete,areaName} from '../questAlerts.js';
import { areaQuests } from '../areaQuests.js';
import { titles, sweep } from './title-data.js';

function earned(id) { return id === 'traveler' || (titles.has(id) && G.world.earnedTitles?.[id] === true); }
function unlock(id) {
  if(id==='puma_pages'&&!earned('river_stars'))unlock('river_stars');
  if (!titles.has(id) || earned(id)) return;
  (G.world.earnedTitles ??= {})[id] = true;
  rememberLooks();
  const prize=critters.find(r=>r[0]===id);
  const outfit=trophies.find(r=>r.id===id)||questSets.find(r=>r.id===id);
  const es=locale.startsWith('es');
  const rewards=[outfit?.[es?'es':'en'],prize?.[es?3:2]].filter(Boolean);
  const text=localizeTitle('agles.earned','Title earned · {name}',{name:localizeTitle('agles.'+id,titles.get(id).name)})
    +(rewards.length?(es?'  ★ Ropa → Misiones · ':'  ★ Outfit → Quests · ')+rewards.join(' + '):'');
  const quest=areaQuests.find(q=>q.id===id);
  if(quest){
    questComplete(areaName(quest),text);
  }else emit('toast',{text,kind:'info'});
  emit('save:request', {});
}

export { unlock as unlockTitle };

export function titleOptions() {
  const options = [];
  let swept = false;
  for (const [id, t] of titles) {
    const unlocked = earned(id);
    if (!unlocked && areaQuests.some(q=>q.id===id)) continue;
    if (id.startsWith('sweep_')) { if (!unlocked) continue; swept = true; }
    options.push({ id, name: localizeTitle('agles.'+id,t.name), unlocked, description: (unlocked ? '' : t.hint + ' ') + t.effect });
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

on('world:viewpoint', ({id}) => { if(['glade_hoops','glade_tennis','trail_race','river_stars','campfire_chef','wisp_trail','kite_weaver','pip_pal'].includes(id)||areaQuests.some(q=>!q.flag&&q.id===id))unlock(id); });
function gameTitles(){
  for(const q of areaQuests)if(q.flag&&G.quests?.flags?.[q.flag])unlock(q.id);
}
on('dialogue:close',gameTitles);
on('game:start',gameTitles);
on('game:start',rememberLooks);
on('game:start',()=>{if(earned('puma_pages'))unlock('river_stars')});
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
