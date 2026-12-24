// Use the game's own animated counterparts. A nearby sighting is evidence
// for an encounter theme, never proof that the species is native.
import {G} from '../core.js';
const themes={
  Mammalia:[
    [/squirrel|chipmunk/i,'squirrelhen'],
    [/rabbit|hare|cottontail/i,'bunhen'],
    [/badger|porcupine|hedgehog/i,'quillbrock'],
    [/deer|elk|moose/i,'plumebuck'],
    [/marten|weasel|ferret/i,'kitemarten'],
    [/coyote|fox\b|wolf\b|jackal/i,null,'rimefang_stalker'],
    [/gopher|mole\b|meerkat/i,'meermole'],
    [/caribou|reindeer/i,'huskibou'],
  ],
  Aves:[
    [/heron|egret|stilt|crane|ibis|stork/i,'ringstilt','tottereed'],
    [/quail|grouse|pheasant|partridge/i,'quaglet','flintpeck'],
    [/owl\b/i,'hushfin'],
    [/puffin|auk\b/i,'puffermine'],
    [/hawk|kite\b|falcon|eagle/i,null,'ashkite'],
    [/woodpecker|flicker/i,'tapanda','flintpeck'],
    [/sparrow|finch|robin|crow|jay\b|pigeon|dove|blackbird|starling|magpie|junco|towhee|bluebird|chickadee|wren|warbler/i,'quaglet','flintpeck'],
    [/chicken|junglefowl/i,'chicken'],
  ],
  Insecta:[[/moth|butterfly|monarch|swallowtail|painted lady|skipper/i,'mothkit']],
};

export function fauna(roads,ground,origin,blocked){
  const flock=[];
  let foe=null,encounter=null,attempt=0;
  function cleanup(x,z,reset=false){
    for(let i=flock.length-1;i>=0;i--){
      const a=flock[i];
      if(a.held||(!reset&&Math.hypot(x-a.x,z-a.z)<90))continue;
      if(a.e)G.sys.enemies?.despawn(a.e);
      G.sys.wildlife?.dismiss(a);
      flock.splice(i,1);
    }
    if(foe&&(reset||foe.removed||Math.hypot(x-foe.x,z-foe.z)>115)){
      G.sys.enemies?.despawn(foe);foe=null;
    }
  }
  function update(x,z,animals,seed){
    cleanup(x+origin.x,z+origin.z);
    if(!animals.size||roads.pending||!G.sys.wildlife)return;
    const wild=new Map(),enemies=new Set();
    for(const [group,rules] of Object.entries(themes)){
      for(const t of animals.get(group)||[]){
        if(t.introduced)continue;
        const match=rules.find(([re])=>re.test(t.preferred_common_name));
        if(match?.[1])wild.set(match[1],t.preferred_common_name);
        if(match?.[2])enemies.add(match[2]);
      }
    }
    const hostile=(!wild.size||flock.length>0)&&enemies.size&&!foe&&!G.combat.inCombat&&(!encounter||Math.hypot(encounter.x-x,encounter.z-z)>95);
    if(!hostile&&(!wild.size||flock.length>=4))return;
    // Sample one site per pulse near a mapped route, away from the player.
    const angle=(seed%628)*.01+(attempt++)*2.4;
    const distance=hostile?42:12+(seed+attempt)%14;
    const u=x+Math.cos(angle)*distance,v=z+Math.sin(angle)*distance;
    if(!roads.nearestRoad(u,v,23)||blocked(u,v))return;
    const y=ground(u,v);
    for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2]]){
      if(blocked(u+dx,v+dz)||Math.abs(ground(u+dx,v+dz)-y)>1.3)return;
    }
    const wx=u+origin.x,wz=v+origin.z;
    if(hostile){
      foe=G.sys.enemies?.spawnAt([...enemies][seed%enemies.size],wx,wz,1,{group:'summon'});
      if(foe)encounter={x,z};
    }else{
      const fresh=[...wild.keys()].filter(id=>!flock.some(a=>a.k.id===id));
      const choices=fresh.length?fresh:[...wild.keys()];
      const a=G.sys.wildlife.bring(choices[(seed+attempt)%choices.length],wx,wz,{roam:3,baby:flock.length===3});
      if(a){
        a.name=a.k.name+' · '+wild.get(a.k.id);
        flock.push(a);
      }
    }
  }
  return {update,reset(){cleanup(0,0,true);encounter=null;attempt=0}};
}
