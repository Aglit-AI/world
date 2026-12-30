import * as T from 'three';
import {G} from '../core.js';
import {vehicles} from '../worlds/earth/streets/roadVehicles.js';

const local=new T.Vector3();
export function busDoor(bus){return vehicles[bus.type][0]-1.34}
export function busPoint(bus,origin,row,across){
  const floor=bus.type==='minibus'?.48:bus.type==='doubleDecker'?.51:.65;
  local.set(across,floor,row).applyQuaternion(bus.rotation);
  return new T.Vector3(origin.x+bus.x+local.x,origin.y+bus.y+local.y,origin.z+bus.z+local.z);
}
export function walkBus(seat,origin,dt){
  const {bus}=seat,door=busDoor(bus),yaw=Math.atan2(bus.ux,bus.uz);
  if(seat.bearing!=null)G.cam.yaw+=yaw-seat.bearing;
  seat.bearing=yaw;
  const a=G.cam.yaw-yaw,c=Math.cos(a),s=Math.sin(a);
  const {moveX,moveZ}=G.intent;
  const step=dt*2.55;
  if(bus.alighting){
    seat.across=0;
    seat.row+=T.MathUtils.clamp(seat.exitDoor-seat.row,-step,step);
  }else if(!G.uiHold){
    seat.row=T.MathUtils.clamp(seat.row+step*(c*moveZ+s*moveX),-door,door);
    const bound=Math.abs(seat.row)>door-.42?.65:.18;
    seat.across=T.MathUtils.clamp(seat.across+step*(s*moveZ-c*moveX),-bound,bound);
  }
  const p=busPoint(bus,origin,seat.row,seat.across);
  seat.x=p.x;seat.y=p.y;seat.z=p.z;seat.yaw=G.cam.yaw;
  seat.walking=!!(moveX||moveZ||bus.alighting);
}
