import {humanRig} from '../characters/human.js';
import {SETS} from '../characters/wardrobe/look.js';

// One local crew member per encounter. Share the player's suit and skeleton.
export function expeditionGuide(site,space=false){
  let seed=0;
  for(const c of String(site))seed=(31*seed+c.charCodeAt(0))>>>0;
  const [,suit]=SETS.find(([,s])=>s.back===(space?'lifeSupport':'airTank'));
  const pattern={...suit,cut:'sweep',frame:seed%2?'female':'male',
    trim:['ember','teal','gold','indigo'][(seed>>2)&3]};
  const {scene:body,humanoid}=humanRig(null,null,{pattern},true);
  body.name=['Kai','Nia','Sol','Aya','Tao','Mira'][seed%6]+' · '+site;
  const b=humanoid.humanBones;
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let time=0;
  function update(dt,near){
    if(!reduced)time+=dt;
    const phase=time*1.6+seed%7;
    const wave=near&&time%7<2.8;
    b.rightUpperArm.rotation.z=1.2;
    b.rightLowerArm.rotation.y=.55;
    b.leftUpperArm.rotation.z=wave?.24:-1.14;
    b.leftLowerArm.rotation.set(0,-.32,wave?1.16+.31*Math.sin(time*7):-.14);
    b.head.rotation.x=.055*Math.sin(phase);
    b.leftUpperLeg.rotation.x=-.29+.16*Math.sin(phase);
    b.rightUpperLeg.rotation.x=-.29-.16*Math.sin(phase);
    b.leftLowerLeg.rotation.x=.53;
    b.rightLowerLeg.rotation.x=.42;
    body.rotation.z=.055*Math.sin(phase);
    return .09*Math.sin(phase);
  }
  function dispose(){
    body.removeFromParent();
    body.traverse(o=>{
      if(o.isSkinnedMesh){
        o.skeleton.dispose();o.material.dispose();o.geometry.dispose();
      }
    });
  }
  return {site,body,update,dispose};
}
