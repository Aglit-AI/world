import {C,G,emit} from '../core.js';

// Full World only. Called from groundMove on a resolved trunk collision,
// before the controller overwrites the pre-impact position and speed.
const recent=new Map();
let nextDrop=0;

function fruit(name){
  if(/\boak\b/i.test(name))return 'acorn';
  if(/\bpine\b/i.test(name))return 'pine_cone';
  if(/\bredwood\b/i.test(name))return 'redwood_cone';
  if(/\bpalm\b/i.test(name))return 'palm_frond';
  return 'fallen_leaf';
}

export function treeImpact(q){
  const p=G.player,now=G.time.now;
  if(now<nextDrop||!p.grounded||p.speed<=3||G.mode!=='play')return;
  const dx=p.pos.x-q.x,dz=p.pos.z-q.z,d=Math.hypot(dx,dz);
  // Require a gap at the start of the step and real closing speed.
  // Holding forward against bark or sliding along it cannot shake it again.
  if(d<=q.r+(p.shape?p.shape.r:C.HERO_RADIUS)+1e-6)return;
  const closing=-(dx*p.vel.x+dz*p.vel.z)/d;
  if(closing<3)return;

  // A streamed block can replace its colliders. Remember coordinates only.
  const key=Math.round(q.x*10)+','+Math.round(q.z*10);
  if(now<recent.get(key))return;
  nextDrop=now+1;
  recent.delete(key);
  if(recent.size>=32)recent.delete(recent.keys().next().value);
  recent.set(key,now+30);

  // Pop from the near side into the existing capped, pooled loot system.
  const k=(q.r+.15)/d,x=q.x+dx*k,z=q.z+dz*k;
  emit('drop:spawn',{x,y:p.pos.y+1,z,items:[{ref:fruit(q.tree),count:closing>=7?2:1}]});
  G.sys.fx?.spawn?.('hitSpark',{x,y:p.pos.y+1,z,element:'bloom',scale:.55});
  G.sys.fx?.shake?.(.045,.09);
}
