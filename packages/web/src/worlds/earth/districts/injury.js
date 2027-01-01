// Only recover HP actually lost to vehicle impacts. Keep each hero's
// allowance separate so a switch, shield or potion can't transfer damage.
export function vehicleHealth(G,activeHeroId,heroStats){
  const recovering=new Map();
  function hit(speed,landing=false){
    const id=activeHeroId(),hero=G.party.heroes[id],combat=G.sys.combat;
    const threshold=landing?13:11;
    if(!hero||hero.hp<=0||!(speed>threshold)||!combat?.hurtHero)return;
    const before=hero.hp;
    const frac=Math.min(.48,.025+((speed-threshold)/(landing?24:44))**1.55);
    combat.hurtHero({frac,kind:'crash'});
    if(hero.hp<=0){recovering.delete(hero);return}
    if(before>hero.hp){
      const owed=recovering.get(hero);
      recovering.set(hero,{id,ceiling:Math.max(before,owed?.ceiling||0),wait:4,
        left:before-hero.hp+Math.min(owed?.left||0,Math.max(0,(owed?.ceiling||0)-before))});
    }
  }
  function tick(dt){
    if(!recovering.size||G.mode!=='play'||G.combat.inCombat)return;
    for(const [hero,q] of recovering){
      if(G.party.heroes[q.id]!==hero||hero.hp<=0||hero.hp>=q.ceiling){recovering.delete(hero);continue}
      q.left=Math.min(q.left,q.ceiling-hero.hp);
      if((q.wait-=dt)>0)continue;
      q.wait+=1;
      const st=heroStats(q.id);
      const amount=Math.min(q.left,Math.max(1,Math.round(st.maxHp*.01)));
      q.left-=G.sys.combat.heal(q.id,{flat:amount/(st.healBonus||1),source:'recovery'});
      if(q.left<=0||hero.hp>=st.maxHp)recovering.delete(hero);
    }
  }
  return {hit,tick,clear:()=>recovering.clear()};
}
