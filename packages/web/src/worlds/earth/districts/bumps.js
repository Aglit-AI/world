// Called from the existing quest NPC pass. Only local pedestrian routines
// opt in. No network actors, obstacle registrations or extra crowd scan.
import {G} from '../../../core.js';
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
    if(active && pose.pet)pose.time+=G.time.dt;
    if(active && ((pose.pet ? pose.time>=.94 : pose!==G.sys.player.trafficPose()) || active.down ||
        !active.visible || G.dialogue.active || G.mode!=='play')){
      active=pose=null;
    }
    if(last && (G.player.pos.x-last.x)**2+(G.player.pos.z-last.z)**2>2.25)last=null;
    return active;
  }

  function animate(n,h,dt){
    if(n!==active){
      const p=G.player;
      const vehicle=p.ride?.car&&p.ride.bumped===n&&p.ride.lock>0;
      if(active || last===n || !vehicle&&(G.time.playSec<readyAt || !n.def.routine?.pedestrian) ||
          n.down || G.mode!=='play' || G.dialogue.active || G.uiHold || G.combat.inCombat ||
          p.seat || p.deck || p.climb?.on)return false;
      const slime=G.sys.pet?.companion(),s=slime?.s;
      const hit=s && slime.fig.root.visible && !s.held && Math.abs(s.y-n.y)<.85 &&
        (n.x-s.x)**2+(n.z-s.z)**2<.58**2 && s.vx*s.vx+s.vz*s.vz>9;
      if(!vehicle&&!hit && (p.state!=='ground'||!p.grounded||p.ride||p.action||G.intent.jump||p.speed<4||Math.abs(p.pos.y-n.y)>.55))return false;
      const dx=n.x-(hit?s.x:p.pos.x),dz=n.z-(hit?s.z:p.pos.z),d2=dx*dx+dz*dz;
      const vx=hit?s.vx:p.vel.x,vz=hit?s.vz:p.vel.z,closing=dx*vx+dz*vz;
      if(!vehicle&&(d2>.78**2 || closing<=0 || closing*closing<6.25*d2))return false;
      const side=dx*vz-dz*vx<0?-1:1;
      if(vehicle){
        p.ride.bumped=null;
        pose={time:0,side:p.ride.bumpSide,pet:true,vehicle:true,speed:p.ride.bumpSpeed};
      }else if(hit){
        slime.wobble(.8);
        pose={time:0,side,pet:true};
      }else{
        if(!G.sys.player.trafficBump(-dx,-dz,side))return false;
        pose=G.sys.player.trafficPose();
      }
      active=last=n;
      readyAt=G.time.playSec+3.5;
      facing=Math.atan2(-dx,-dz);
      // Absolute-time campus routes need their clock held. Incremental
      // walkers just skip move() while this reaction owns the pose.
      n.def.routine?.pedestrian?.hold?.(.94);
      h.setAnim('hit',{restart:true,dur:.36});
    }
    root=h.root;
    poseBumpedStudent(n,h,pose,facing,dt);
    return true;
  }
  return {begin,animate,reset};
}
