// The villager and its shared distance model both call the same two pose
// hooks. Keep the instruments on these moving bones while the outfit loads.
import {carBounce,reassurance} from './carBounce.js';
import {locale} from '../../../i18n.js';
import {bumpApology} from './bumpApology.js';
import * as T from 'three';
import {G} from '../../../core.js';
import {reach,RSH,fkArm} from '../../../characters/hold/arm.js';
import {DISC_COURT,DISC_PASS} from '../regions/us/berkeley/campusRoster.js';
import {carryUmbrella,poseStudent} from './studentProps.js';

const armPose=Array.from({length:4},()=>new T.Quaternion());
const chest=3,head=5;
const point=new T.Vector3(),off=new T.Vector3(),axis=new T.Vector3(),lean=new T.Euler();
function anchor(group,sk,bone,x,y,z){
  group.quaternion.copy(sk.wq[bone]);
  group.position.copy(sk.wp[bone]).multiplyScalar(sk.scale);
  group.position.y+=sk.footLift;
  group.position.add(off.set(x,y,z).applyQuaternion(group.quaternion));
}
function palm(left){
  return {pole:new T.Vector3(left ? .57 : -.57,-1,-.32),palm:new T.Vector3(),mem:{}};
}
function placeHand(sk,p,left,grip,target,along=null){
  grip.palm.copy(left?sk.palmL:sk.palmR);
  grip.palm.y=-.012/sk.scale;
  grip.axis=along;
  target.y-=sk.footLift;target.multiplyScalar(1/sk.scale);
  reach(sk,p,left,target,grip);
}

export function prepareActivity(h,role,delay){
  if(h.activity)return;
  const hat=new T.Group(),gear=new T.Group();
  const left=palm(true),right=palm(false);
  const kit=h.activity={hat,gear};
  // The hat and props are independent of the replaceable clothing atlas.
  h.root.add(hat,gear);
  const band=['snare','trumpet','clarinet','tuba'].includes(role);
  const clarinet=role==='clarinet';
  const now=()=>kit.elapsed??G.time.playSec;
  function pose(){
    if(role==='disc'){
      const n=DISC_COURT.length,phase=(now()/DISC_PASS-delay+n)%n;
      const ease=T.MathUtils.smoothstep;
      kit.raise=1-ease(phase,.16,.36)+ease(phase,n-.32,n-.05);
      kit.wind=ease(phase,0,.075)*(1-ease(phase,.075,.14));
      kit.release=ease(phase,.075,.16)*(1-ease(phase,.16,.39));
    }else poseStudent(h,role,now());
  }
  function grip(sk,p,isLeft,x,y,z,along){
    point.set(x,y,z).applyQuaternion(gear.quaternion).add(gear.position);
    placeHand(sk,p,isLeft,isLeft?left:right,point,along);
  }
  h.carryBody=(sk,p,dt)=>{
    const q=p.q;
    if(kit.rally){
      if(kit.talking)return;
      const {kind,hit,crouch,delta,lift}=kit.rally;
      const pass=kind==='pass',swing=pass?0:hit*Math.sin(delta*9);
      const bend=.17+.31*crouch+.09*Math.sin(now()*4+delay);
      q[2].setFromEuler(lean.set(.12+(.22*crouch)-(pass?0:.23*hit),swing*.65,.04*Math.sin(now()*3+delay)));
      q[head].setFromEuler(lean.set(-.31+.24*hit,0,0));
      if(role==='volleyball'){
        // The front foot goes first on approach and comes back last.
        // Each foot covers a full step while the hips travel half of it.
        const u=kit.rally.progress,split=Math.min(u,1-u);
        const swing=Math.sin(2*Math.PI*u)**2;
        const spread=Math.asin(.42*split/(sk.hipH*sk.scale*.88));
        const flex=.16+.36*crouch+.08*lift+.025*Math.sin(now()*3+delay);
        const left=flex+(u<.5?.25*swing:0),right=flex+(u>.5?.25*swing:0)+.36*lift;
        q[14].setFromEuler(lean.set(-left-spread,0,.13));
        q[15].setFromEuler(lean.set(2*left,0,0));
        q[16].setFromEuler(lean.set(spread-left,0,0));
        q[18].setFromEuler(lean.set(-right+spread,0,-.13));
        q[19].setFromEuler(lean.set(2*right+.44*lift,0,0));
        q[20].setFromEuler(lean.set(-spread-right,0,0));
        p.hy-=.45*(flex*flex+spread*spread);
        p.stick=1-swing;
        return;
      }
      q[14].setFromEuler(lean.set(-bend-.1,0,.1));
      q[15].setFromEuler(lean.set(2*bend,0,0));
      q[18].setFromEuler(lean.set(-bend+.1,0,-.1));
      q[19].setFromEuler(lean.set(2*bend+lift,0,0));
      p.hy-=.45*bend*bend;
      return;
    }
    if(clarinet)kit.lower=T.MathUtils.damp(kit.lower||0,kit.talking?1:0,9,dt);
    pose();
    if(kit.talking)return;
    if(role==='piano'){
      q[chest].setFromEuler(lean.set(.16+.035*Math.cos(now()*2.9),0,.025*Math.sin(now()*3)));
      q[head].setFromEuler(lean.set(.32,0,0));
    }else if(role==='dance'){
      q[2].copy(h.torso.quaternion);q[head].copy(h.head.quaternion);
      q[14].copy(h.legL.quaternion);q[15].copy(h.shinL.quaternion);
      q[18].copy(h.legR.quaternion);q[19].copy(h.shinR.quaternion);
      p.hy+=(h.body.position.y-h.hipY)/sk.hipH;
    }else if(role==='balance'){
      q[chest].copy(h.torso.quaternion);q[head].copy(h.head.quaternion);
      q[14].copy(h.legL.quaternion);q[18].copy(h.legR.quaternion);
    }else if(role==='disc'){
      q[chest].multiply(leanTurn.setFromAxisAngle(up,.32*kit.wind-.34*kit.release));
    }else if(role==='study'||role==='fishing'||clarinet){
      q[head].copy(h.head.quaternion);
    }
  };
  h.carryHands=(sk,p)=>{
    const t=now();
    if(kit.rally){
      if(kit.talking)return;
      const {kind,handY,reach:forward,hit,delta,crouch}=kit.rally;
      const pass=kind==='pass',swing=hit*Math.sin(9*delta);
      const ready=1.08-.21*crouch;
      // Two forearms under a pass, one palm above the ball on a downward strike.
      const y=ready+(handY-ready+(pass?-.075:.055))*hit+(pass ? .22 : -.4)*swing;
      const z=.32+(forward-.32)*hit;
      placeHand(sk,p,false,right,point.set(-.28+.22*hit,y,z));
      if(pass)point.set(.28-.22*hit,y,z);
      else point.set(.28+.12*hit,ready+.25*hit-.18*swing,.32+.085*hit);
      placeHand(sk,p,true,left,point);
      return;
    }
    if(role==='piano'){
      if(kit.talking)return;
      for(const l of [true,false]){
        const beat=t*(l?8.1:11.8);
        placeHand(sk,p,l,l?left:right,point.set((l?.17:-.17)+.071*Math.sin(beat*.34),.838+.037*Math.abs(Math.sin(beat)),.38));
      }
      return;
    }
    const fit=sk.bandFit;
    if(band){
      anchor(hat,sk,head,0,fit?.brim??.168,0);
      hat.scale.setScalar(.69);
    }
    if(clarinet){
      // Native head space is relative to the jaw pivot. Convert its lip
      // contact to prop space once, including the scale of the skull.
      const size=sk.scale*sk.bones.head.scale.x;
      anchor(gear,sk,head,0,fit?.mouth??-.004*size,fit?.front??.091*size);
      if(kit.lower)gear.position.add(off.set(.042,-.087,.042).multiplyScalar(kit.lower).applyQuaternion(gear.quaternion));
      axis.set(0,0,1).applyQuaternion(kit.reed.quaternion);
      // The bore points down. Both thumbs point UP towards the reed.
      off.copy(axis).applyQuaternion(gear.quaternion).negate();
      // Set the palms outside the bore so the curved fingertips can
      // come down onto the keys, including when he lowers the bell.
      const keys=.018;
      grip(sk,p,true,.037,axis.y*.253+axis.z*keys,axis.z*.253-axis.y*keys,off);
      grip(sk,p,false,-.037,axis.y*.425+axis.z*keys,axis.z*.425-axis.y*keys,off);
    }else if(role==='trumpet'){
      anchor(gear,sk,head,0,(fit?.mouth??.065)-.37,(fit?.front??.112)-.21);
      grip(sk,p,true,.025,.316,.46);
      grip(sk,p,false,-.027,.418,.472);
    }else if(role==='snare'){
      anchor(gear,sk,chest,0,-.336,0);
      grip(sk,p,true,.23,.29,.163);
      grip(sk,p,false,-.23,.29,.163);
    }else if(role==='tuba'){
      anchor(gear,sk,chest,0,-.254,0);
      grip(sk,p,true,.25,.38,.185);
      grip(sk,p,false,-.168,.18,.04);
    }else if(role==='study'){
      anchor(gear,sk,chest,0,-.326,0);
      grip(sk,p,true,.077,.143+.009*Math.sin(13*t),.29);
      grip(sk,p,false,-.077,.143-.009*Math.sin(13*t),.31);
    }else if(role==='fishing'){
      const angle=kit.rod.rotation.x;
      for(const l of [true,false]){
        const y=l ? .25 : .108,z=l ? .55 : .33;
        point.set(-.18,.86+y*Math.cos(angle)-z*Math.sin(angle),y*Math.sin(angle)+z*Math.cos(angle));
        placeHand(sk,p,l,l?left:right,point);
      }
    }else if(role==='balance'){
      anchor(gear,sk,chest,0,0,0);
      grip(sk,p,true,.71,.12+.07*Math.sin(t*2.7),.062);
      grip(sk,p,false,-.73,.18-.07*Math.sin(t*2.7),.087);
    }else if(role==='disc'){
      if(kit.talking||!kit.raise)return;
      // Fade out of the natural arm swing only as the disc arrives.
      for(let i=0;i<4;i++)armPose[i].copy(p.q[RSH+i]);
      placeHand(sk,p,false,right,point.set(-.16,1.26,.48));
      for(let i=0;i<4;i++)p.q[RSH+i].slerp(armPose[i],1-kit.raise);
      fkArm(sk,p,false);
    }else if(role==='dance'){
      anchor(gear,sk,chest,0,0,0);
      const beat=t*5.4;
      grip(sk,p,true,.39+.16*Math.sin(beat),.08+.42*Math.cos(beat*.5),.25);
      grip(sk,p,false,-.39+.16*Math.sin(beat),.08-.42*Math.cos(beat*.5),.25);
    }
  };
}
const up=new T.Vector3(0,1,0),leanTurn=new T.Quaternion();

// Mirror the local hero's spring and landing on the root so the detailed
// villager and its stand-in fall together, even during an outfit swap.
export function poseBumpedStudent(n,h,pose,facing,dt){
  // Free both arms to brace the fall. Walking restores the same umbrella.
  if(h.umbrellaOpen)carryUmbrella(h,false);
  const t=pose.time;
  const turn=T.MathUtils.smoothstep(t,0,.22)*(1-T.MathUtils.smoothstep(t,.6,.94));
  const delta=facing-n.yaw;
  const yaw=n.yaw+turn*Math.atan2(Math.sin(delta),Math.cos(delta));
  if(pose.vehicle){
    carBounce(pose);
    const offset=pose.shift-.65*Math.sin(Math.PI*t/.94);
    h.root.position.set(n.x+offset*Math.sin(facing),n.y+pose.lift,n.z+offset*Math.cos(facing));
    h.root.rotation.set(pose.pitch,yaw,pose.roll,'YXZ');
    if(pose.phase!==pose.anim){
      pose.phase=pose.anim;
      h.setAnim(pose.anim,{restart:true});
    }
    if(t>=.65&&!pose.apologized){
      pose.apologized=true;
      n.bark={text:reassurance(locale),t:2.8};
      n._barkCd=5;
    }
    h.update(dt,0);
    return;
  }
  // Brief recoil, a low landing on one hip, then lean forward to stand.
  const ease=T.MathUtils.smoothstep;
  const down=ease(t,.045,.34)*(1-ease(t,.52,.87));
  const brace=ease(t,.48,.73)*(1-ease(t,.73,.94));
  const slide=.43*ease(t,0,.36)*(1-ease(t,.58,.94));
  const hop=Math.sin(Math.PI*Math.min(1,t/.34));
  const settle=Math.sin(Math.PI*ease(t,.34,.51));
  const root=h.root;
  root.position.set(n.x-slide*Math.sin(facing),n.y+.16*hop+.1*down+.05*settle,n.z-slide*Math.cos(facing));
  root.rotation.set(-1.38*down+.35*brace,yaw,pose.side*(.18*down+.12*hop),'YXZ');
  if(t>=.52 && h.anim==='hit')h.setAnim('idle');
  if(t>=.53 && !pose.apologized) {
    pose.apologized=true;
    n.bark={text:pose.pet?'Whoa! Sorry, little buddy!':bumpApology(),t:2.6};
    n._barkCd=5;
  }
  h.update(dt,0);
}
