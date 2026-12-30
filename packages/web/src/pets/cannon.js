import {Group} from 'three';
import {G} from '../core.js';
import {miniature} from '../worlds/earth/districts/miniatures.js';

function cannon(){
  const a=miniature(true),gold='#f9ac38',blue='#263966';
  for(const s of [-1,1]){
    a.hoop('#704237',s*.6,.47,0,.405,0,Math.PI/2);
    for(let j=0;j<6;j++){
      const t=j*Math.PI/3;
      a.rod(gold,[s*.6,.47,0],[s*.6,.47+.38*Math.cos(t),.38*Math.sin(t)],.04);
    }
    a.rod(blue,[s*.71,.47,0],[s*.27,.47,0],.12);
    a.box('#a75c36',s*.41,.32,-.39,.16,.24,1.25,-.33);
  }
  const carriage=a;
  const tube=miniature(true);
  const axis=t=>[0,.77+t*.8,t*.6];
  tube.bead(blue,0,.67,-.16,.48,.53,.54);
  tube.rod(blue,axis(-.26),axis(1.05),.42);
  for(const t of [.08,.74,.95])tube.rod(gold,axis(t),axis(t+.104),t===.95?.529:.458);
  tube.rod('#151932',axis(1.055),axis(1.063),.419);
  tube.bead('#74dfff',...axis(1.09),.326,.293,.328);
  for(const side of [-1,1]){
    tube.bead('#224172',side*.105,1.69,.912,.041,.06,.032);
    tube.bead('#f5ffff',side*.105,1.71,.939,.015);
  }
  return {carriage,tube};
}

const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
let root,tube,age=0,fired=false;
export const busy=()=>!!root?.parent;
export function clear(){root?.removeFromParent()}

export function summon(scene,pet){
  if(!root){
    root=new Group();
    const art=cannon();
    art.carriage.mesh(root);
    tube=art.tube.mesh(root);
  }
  age=0;fired=false;
  scene.add(root);
  pet.mood('happy',1.6);
  pet.jump(4);pet.wobble(.8);pet.burst(8);
  G.sys.audio?.play('chime',{vol:.45});
  G.sys.fx?.spawn('ring',{...G.player.pos,radius:1.6,color:'#74dfff',dur:.42});
  update(0,true);
}

export function update(dt,ready){
  if(!busy())return;
  age+=dt;
  const quiet=reduced?.matches,windup=quiet?.24:.68;
  if(!fired){
    if(!ready)return clear();
    // Grow around the player so the whole arc starts at their feet.
    const yaw=G.cam.yaw,u=Math.min(1,age/windup);
    root.position.copy(G.player.pos);
    root.rotation.y=yaw+(quiet?0:Math.PI*2*(1-u)**3);
    const pop=quiet?1:1+(u-1)**2*(3.6*u-1);
    const squash=quiet?0:.24*Math.sin(Math.PI*u**4);
    root.scale.set(pop+squash,pop-squash,pop+squash);
    tube.position.set(0,0,0);
    if(u<1)return;
    if(!G.sys.player.launch(yaw))return clear();
    fired=true;age=0;
  }
  if(age>=.55)return clear();
  const kick=quiet?0:.55*Math.sin(19*age)*Math.exp(-8*age);
  tube.position.set(0,-.8*kick,-.6*kick);
  root.scale.setScalar(1-Math.max(0,(age-.2)/.35)**2);
}
