// Called from the existing quest NPC pass. Only local pedestrian routines
// opt in. No network actors, obstacle registrations or extra crowd scan.
import {G} from '../core.js';
import {poseBumpedStudent} from './studentMotion.js';

export function pedestrianBumps(){
  let active=null,pose=null,root=null,facing=0;
  let last=null,readyAt=0;

  function restore(){
    if(!root)return;
    root.position.set(active.x,active.y,active.z);
    root.rotation.set(0,active.yaw,0,'XYZ');
    root=null;
  }
  function reset(){
    restore();
    active=pose=last=null;
    readyAt=0;
  }
  function begin(){
    // Undo the render offset even if this actor is culled this frame.
    restore();
    if(active && (pose!==G.sys.player.trafficPose() || active.down ||
        !active.visible || G.dialogue.active || G.mode!=='play')){
      active=pose=null;
    }
    if(last && (G.player.pos.x-last.x)**2+(G.player.pos.z-last.z)**2>2.25)last=null;
    return active;
  }

  function animate(n,h,dt){
    if(n!==active){
      const p=G.player;
      if(active || last===n || G.time.playSec<readyAt || !n.def.routine.pedestrian ||
          n.down || G.mode!=='play' || G.dialogue.active || G.uiHold || G.combat.inCombat ||
          p.state!=='ground' || !p.grounded || p.seat || p.deck || p.ride || p.climb?.on ||
          p.action || G.intent.jump || p.speed<4 || Math.abs(p.pos.y-n.y)>.55)return false;
      const dx=n.x-p.pos.x,dz=n.z-p.pos.z,d2=dx*dx+dz*dz;
      // Reject passing shoulders and people behind the player.
      const closing=dx*p.vel.x+dz*p.vel.z;
      if(d2>.78**2 || closing<=0 || closing*closing<6.25*d2)return false;
      const side=dx*p.vel.z-dz*p.vel.x<0?-1:1;
      if(!G.sys.player.trafficBump(-dx,-dz,side))return false;
      active=last=n;
      readyAt=G.time.playSec+2.6;
      pose=G.sys.player.trafficPose();
      facing=Math.atan2(-dx,-dz);
      // Absolute-time campus routes need their clock held. Incremental
      // walkers just skip move() while this reaction owns the pose.
      n.def.routine.pedestrian.hold?.(.94);
      h.setAnim('hit',{restart:true,dur:.36});
    }
    root=h.root;
    poseBumpedStudent(n,h,pose,facing,dt);
    return true;
  }
  return {begin,animate,reset};
}
