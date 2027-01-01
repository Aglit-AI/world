// Local render pose only. Keep the collision capsule, gait clock and network
// transforms independent of rig height, stair treads and foot planting.
import { Vector3, Quaternion, Matrix4, Euler, MathUtils } from 'three';
import { G } from '../core.js';
import { closeEnough, surface, contact } from '../mechanics/move/contacts.js';

const states=new WeakMap(), {clamp,smoothstep}=MathUtils;
const world=new Matrix4(), inv=new Matrix4(), zero=new Vector3(), origin=new Vector3();
const ankle=new Vector3(), toe=new Vector3(), ahead=new Vector3(), rotation=new Quaternion();
const lean=new Euler(), X=new Vector3(1,0,0);
const ease=(from,to,k,dt)=>from+(to-from)*(1-Math.exp(-k*dt));
// Keep the player in the swim controller while using the same planted gait.
// The overlay renders in its own coordinate frame and owns its own seabed.
function seabed(h){
  const sea=h===G.player.hum&&G.sys.real?.underwater;
  return sea?.walking?sea:null;
}
function foot(index) {
  return {index,goal:new Vector3(),q:new Quaternion(),locked:false,tilt:0,dy:0};
}

export function balance(sk,p,dt,move) {
  const h=sk.h, root=h.root, a=h.anim;
  const sea=seabed(h);
  const walking=a==='walk'||a==='run'||a==='sprint';
  if (!(walking||a==='idle'||a==='talk'||a==='wave'||a==='land') ||
      !root.visible || !sk.group.visible || h.rideH!=null || h.atk ||
      (h===G.player.hum && (G.player.shape || (!G.player.grounded&&!sea) || G.player.ride))) return null;
  root.updateWorldMatrix(true,false);
  origin.setFromMatrixPosition(root.matrixWorld);
  if (!sea&&!closeEnough(origin.x,origin.y,origin.z,h.playable?24:15)) return null;
  let s=states.get(sk);
  if (!s) {
    s={feet:[foot(16),foot(20)],last:new Vector3(),frame:-10,style:Math.sin(h.seed||root.id)};
    states.set(sk,s);
  }
  const reset=s.submerged!==!!sea||G.time.frame-s.frame>4 || origin.distanceToSquared(s.last)>2.25;
  s.submerged=!!sea;
  const pace=walking?clamp(move||0,0,1):0;
  if (reset) {
    s.supportDrop=null;s.speed=pace;s.bank=s.pitch=0;s.yaw=root.rotation.y;
    for (const f of s.feet) {f.locked=false;f.dy=f.tilt=0}
  }
  const turn=root.rotation.y-s.yaw;
  const rate=dt>0?Math.atan2(Math.sin(turn),Math.cos(turn))/dt:0;
  s.yaw=root.rotation.y;s.last.copy(origin);s.frame=G.time.frame;
  s.pitch=ease(s.pitch,clamp((pace-s.speed)*.16,-.09,.09),15,dt);
  s.bank=ease(s.bank,clamp(rate,-4,4)*pace,10,dt);
  s.speed=ease(s.speed,pace,8,dt);
  if (!h.carryBody && !h.gest && !h.activity) {
    // Carry momentum through a stop. Move the weight over the support leg,
    // counter-rotate the shoulders and keep the gaze comparatively steady.
    const beat=(h.phase||0)-2.5;
    const sway=(.011+.004*s.style)*s.speed*Math.cos(beat);
    const roll=-s.bank*.023-sway, twist=s.bank*.024+s.speed*Math.sin(beat)*(.025+s.style*.01);
    p.hx+=sway;
    p.q[1].multiply(rotation.setFromEuler(lean.set(s.pitch,twist,roll)));
    p.q[4].multiply(rotation.setFromEuler(lean.set(-s.pitch*.6,-twist*.45,-roll*.68)));
  }
  world.compose(zero,h.rig.quaternion,h.rig.scale).premultiply(root.matrixWorld);
  inv.copy(world).invert();
  s.scale=root.matrixWorld.getMaxScaleOnAxis();
  s.walking=walking;s.turning=Math.abs(rate)>.6;
  return s;
}

function worldPoint(sk,v,out) {
  out.copy(v).multiplyScalar(sk.scale);
  out.y+=sk.footLift;
  return out.applyMatrix4(world);
}

export function groundFeet(sk,p,dt,s,solve) {
  const P=sk.wp,W=sk.wq,root=sk.h.root,base=s.last.y;
  const sample=seabed(sk.h)?.footHeight||surface;
  const size=sk.scale*s.scale, heelRest=sk.ankleY*size+sk.footLift*s.scale;
  const toeRest=sk.toeY*size+sk.footLift*s.scale;
  // Some run clips lift both soles above the planting threshold. Measure
  // the shared rise first so only the lower foot carries the stride.
  let rise=Infinity;
  for (const {index:j} of s.feet) {
    rise=Math.min(rise,worldPoint(sk,P[j],ankle).y-heelRest-base,
      worldPoint(sk,P[j+1],toe).y-toeRest-base);
  }
  const flight=s.walking ? .025*smoothstep(rise,.05,.18) : 0;
  let drop=0;
  for (const f of s.feet) {
    const j=f.index, hip=P[j-2];
    worldPoint(sk,P[j],ankle);
    worldPoint(sk,P[j+1],toe);
    const clearance=Math.min(ankle.y-heelRest,toe.y-toeRest)-base;
    const support=1-smoothstep(clearance-Math.max(0,rise),.024,.11);
    // Hold only the weight-bearing part of a step in world coordinates.
    // Release on a pivot, push-off, big correction or change of gait.
    if (!s.walking || s.turning || clearance>.055) f.locked=false;
    else if (!f.locked && clearance<.023) {
      f.locked=true;f.x=ankle.x;f.z=ankle.z;
    }
    if (f.locked) {
      const dx=f.x-ankle.x,dz=f.z-ankle.z,drift=Math.hypot(dx,dz);
      const w=(1-smoothstep(drift,.065,.18))*support;
      if (!w) f.locked=false;
      ankle.x+=dx*w;ankle.z+=dz*w;toe.x+=dx*w;toe.z+=dz*w;
    }
    const near=sk.h.playable || sk.h===G.player.hum;
    const heelY=sample(ankle.x,ankle.z,base,near),toeY=sample(toe.x,toe.z,base,near);
    const back=heelY??toeY??base, front=toeY??back;
    const dx=toe.x-ankle.x,dz=toe.z-ankle.z,run=Math.hypot(dx,dz);
    // Across a riser the foot rests flat on the higher tread. Only continuous
    // slopes should rotate the ankle. Keep the clip's original toe-off.
    const pitch=run>.04 && Math.abs(front-back)<.085 ? clamp(-Math.atan2(front-back,run),-.43,.43):0;
    f.tilt=ease(f.tilt,pitch*support,24,dt);
    f.q.copy(W[j]).multiply(rotation.setFromAxisAngle(X,f.tilt));
    toe.copy(sk.rest[j+1]).applyQuaternion(f.q).multiplyScalar(sk.scale)
      .applyMatrix4(world).sub(s.last).add(ankle);
    const gap=Math.min(ankle.y-heelRest-back,toe.y-toeRest-front);
    // Never pull a swinging foot down, or damp a rise through a stair edge.
    const dy=clamp(.004-gap+flight*support+Math.max(0,clearance)*(1-support),-.30*support,.30);
    // Follow touchdown immediately. Smooth the release into the swing.
    f.dy=dy+(1-support)*Math.max(0,ease(f.dy,dy,26,dt)-dy);
    ankle.y+=f.dy*sk.plant;
    f.goal.copy(ankle).applyMatrix4(inv);
    f.goal.y-=sk.footLift;f.goal.multiplyScalar(1/sk.scale);
    const reach=.993*(sk.rest[j-1].length()+sk.rest[j].length());
    const horizontal=(hip.x-f.goal.x)**2+(hip.z-f.goal.z)**2;
    drop=Math.max(drop,hip.y-f.goal.y-Math.sqrt(Math.max(0,reach*reach-horizontal)));
    const weight=1-smoothstep(Math.max(0,gap+f.dy),.025,.19);
    if (!s.submerged&&weight>.08 && (heelY!=null || toeY!=null)) contact(root,j===16?0:1,ankle.x+dx*.43,Math.max(back,front)-Math.abs(Math.sin(pitch)*run*.45),
      ankle.z+dz*.43,Math.atan2(dx,dz),.118*weight*s.scale,.204*weight*s.scale,pitch);
  }
  drop=Math.min(drop,.19*sk.hipH);
  // Toe-off releases the trailing foot lock in a single frame. Let the
  // pelvis rise out of that correction over several frames instead.
  if (s.walking && !s.turning && s.supportDrop != null)
    drop=Math.max(drop,ease(s.supportDrop,drop,30,dt));
  s.supportDrop=s.walking?drop:null;
  p.hy-=drop/sk.hipH;
  for (let i=0;i<P.length;i++) P[i].y-=drop;
  ahead.set(0,0,1).applyQuaternion(W[0]).setY(0).normalize();
  for (const f of s.feet) {
    const j=f.index;
    if (P[j].distanceToSquared(f.goal)>1e-7) solve(sk,p,j-2,f.goal,1,ahead);
    W[j].copy(f.q);
    p.q[j].copy(W[j-1]).invert().multiply(W[j]);
    W[j+1].copy(W[j]).multiply(p.q[j+1]);
    P[j+1].copy(sk.rest[j+1]).applyQuaternion(W[j]).add(P[j]);
  }
}

// Code-built villagers (and the fallback while a skin streams in) have two
// equal-length bones, with the boot attached to the shin. Bend both pivots
// symmetrically about the existing stride to clear the higher side.
export function simpleFeet(h,dt,move) {
  const a=h.anim, root=h.root,sea=seabed(h);
  if (!root.visible || !h.rig.visible || h.rideH!=null || h.atk ||
      !(a==='walk'||a==='run'||a==='sprint'||a==='idle'||a==='talk'||a==='wave'||a==='land') ||
      (h===G.player.hum && ((!G.player.grounded&&!sea) || G.player.shape || G.player.ride))) return;
  root.getWorldPosition(origin);
  if (!sea&&!closeEnough(origin.x,origin.y,origin.z)) return;
  const scale=root.matrixWorld.getMaxScaleOnAxis(),L=-h.shinL.position.y*scale;
  if (L<=.01) return;
  const motion=h.footMotion??={pace:0,lean:0};
  const speed=clamp(move||0,0,1);
  motion.lean=ease(motion.lean,clamp((speed-motion.pace)*.14,-.075,.075),14,dt);
  motion.pace=ease(motion.pace,speed,8,dt);
  h.torso.rotation.x+=motion.lean;
  h.torso.rotation.z+=.023*motion.pace*Math.sin(h.phase||0);
  let drop=0;
  for (let i=0;i<2;i++) {
    const shin=i?h.shinR:h.shinL;
    shin.updateWorldMatrix(true,false);
    ankle.set(0,shin.position.y,.05*h.k).applyMatrix4(shin.matrixWorld);
    const ground=(sea?.footHeight||surface)(ankle.x,ankle.z,origin.y,!!h.playable), floor=ground??origin.y;
    const clearance=ankle.y-origin.y;
    const up=clamp(floor-ankle.y+.009+Math.max(0,clearance)*smoothstep(clearance,.02,.095),-.14,.23);
    if (i) motion.right=up;else motion.left=up;
    drop=Math.max(drop,-up);
    const w=1-smoothstep(clearance,.04,.22);
    if (!sea&&w>.1 && ground!=null) contact(root,i,ankle.x,floor,ankle.z,root.rotation.y,.12*scale*w,.185*scale*w);
  }
  h.body.position.y-=drop/scale;
  for (let i=0;i<2;i++) {
    const leg=i?h.legR:h.legL, shin=i?h.shinR:h.shinL;
    const up=(i?motion.right:motion.left)+drop;
    if (up<.001) continue;
    const half=shin.rotation.x*.5;
    const bend=Math.acos(clamp(Math.cos(half)-up/(2*L),.25,1))-half;
    leg.rotation.x-=bend;shin.rotation.x+=2*bend;
  }
}
