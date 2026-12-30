import * as T from 'three';
import {G} from '../../../core.js';

const point=new T.Vector3(),other=new T.Vector3();
function worldPoint(car,row,deck,across,origin,out){
  out.set(row,deck,across).applyQuaternion(car.quaternion).add(car.position);
  out.x+=origin.x;out.y+=origin.y;out.z+=origin.z;
  return out;
}

// Walk in the carriage's frame. Turning the vehicle carries both the
// passenger and their view, leaving the look controls independent.
export function walkCabin(train,seat,origin,dt){
  const {half,count,pitch,deck,w,door}=train.userData;
  const yaw=seat.carriage.rotation.y+Math.PI/2;
  if(seat.bearing!=null)G.cam.yaw+=yaw-seat.bearing;
  seat.bearing=yaw;
  const angle=G.cam.yaw-yaw,c=Math.cos(angle),s=Math.sin(angle);
  const {moveX,moveZ}=G.intent;
  if(seat.windowSeat){
    if(G.uiHold||!(moveX||moveZ)){
      worldPoint(seat.carriage,seat.row,deck+(seat.upper?2.2:0),seat.across,origin,point);
      Object.assign(seat,{x:point.x,y:point.y,z:point.z,yaw:yaw+(seat.dir===0?Math.sign(seat.across)*Math.PI/2:seat.dir<0?Math.PI:0),walking:false});
      return;
    }
    seat.windowSeat=false;seat.view=0;seat.across=0;delete seat.trainSeatH;
  }
  const stride=G.uiHold?0:dt*2.45/Math.max(1,Math.hypot(moveX,moveZ));
  let row=seat.row+stride*(c*moveZ+s*moveX);
  const double=train.userData.doubleLevel;
  const vestibule=x=>train.userData.portals?.some(p=>Math.abs(x-p)<.52)??(Math.abs(Math.abs(x)-door)<.52);
  const aisle=Math.min(.38,w-.92);
  const lateral=stride*(c*moveX-s*moveZ);
  // Approach a stair from the outer landing, then walk toward the
  // centre. At the upper landing turn into the upper aisle.
  if(double&&seat.stair){
    const k=seat.stair;
    seat.across=.97;
    row=k*T.MathUtils.clamp(k*row,5.48,10.5);
    if(k*row<=5.49){seat.stair=0;seat.upper=true}
    if(k*row>=10.49){seat.stair=0;seat.upper=false}
  }else{
    const upper=seat.upper,limit=upper?5.68:half;
    const landing=x=>double&&(upper?Math.abs(x)>5.04:Math.abs(x)>10.02&&Math.abs(x)<11.25);
    const wide=landing(seat.row);
    const max=wide?1.17:!upper&&vestibule(seat.row)?w-.27:aisle;
    seat.across=T.MathUtils.clamp(seat.across+lateral,wide?-aisle:-max,max);
    if(wide&&seat.across>.69&&(upper?Math.abs(row)>5.55:Math.abs(row)<10.45)){
      seat.stair=Math.sign(seat.row);
    }else if(Math.abs(seat.across)>aisle&&!(landing(row)||!upper&&vestibule(row)))row=seat.row;
    if(upper)row=T.MathUtils.clamp(row,-limit,limit);
  }
  const floor=deck+(seat.stair?2.2*T.MathUtils.clamp((10-Math.abs(row))/4,0,1):seat.upper?2.2:0);
  if(seat.localRail)row=T.MathUtils.clamp(row,-half+.6,half-.6);
  else if(row>pitch/2&&seat.index>0){seat.index--;row-=pitch}
  else if(row< -pitch/2&&seat.index<count-1){seat.index++;row+=pitch}
  const end=train.userData.cabLimit??(half-.47);
  seat.row=T.MathUtils.clamp(row,seat.index===count-1?-end:-pitch/2,seat.index===0?end:pitch/2);
  const car=seat.carriage=train.children[seat.index];
  worldPoint(car,seat.row,floor,seat.across,origin,point);
  // Blend the two moving end frames along the gangway on curves.
  const sign=Math.sign(seat.row),near=train.children[seat.index-sign];
  const start=half-.48;
  if(near&&Math.abs(seat.row)>start){
    worldPoint(near,seat.row-sign*pitch,deck,seat.across,origin,other);
    point.lerp(other,(Math.abs(seat.row)-start)/(pitch-2*start));
  }
  seat.x=point.x;seat.y=point.y;seat.z=point.z;seat.yaw=G.cam.yaw;
  seat.walking=!!(moveX||moveZ);
}

export function doorPath(train,seat,origin,side){
  const {door,deck,w}=train.userData;
  const row=seat.row<0?-door:door;
  const k=seat.stair||(row<0?-1:1),via=[];
  if(seat.upper&&!seat.stair)via.push([seat.row,0,2.2],[k*5.48,0,2.2],[k*5.48,.97,2.2]);
  if(seat.upper||seat.stair)via.push([k*10.5,.97,0],[k*10.5,0,0]);
  else via.push([seat.row,0,0]);
  via.push([row,0,0],[row,side*w,0]);
  return via.map(([x,z,h])=>worldPoint(seat.carriage,x,deck+h,z,origin,new T.Vector3()));
}
