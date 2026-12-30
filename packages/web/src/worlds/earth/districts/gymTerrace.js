// Maybeck and Morgan's monumental urns on the west and Bancroft fronts.
// https://capitalstrategies.berkeley.edu/sites/default/files/appendixd_hrtr.pdf
// Profile, sizes and stations estimated. Keep the west threshold and
// both leaves clear, and use the surveyed face orientation at each wing.
import {miniature} from './miniatures.js';
import {box,round,createStore} from '../../../mechanics/climb/solids.js';
import {winding} from './shops.js';

export function gymTerrace(city,h,ground,offset){
  const ring=h.rim[0],sign=winding(ring),art=miniature();
  const store=city.userData.climb??=createStore();
  const ash=0xb9ab95,cream=0xeee1c7,stone=0xd7cbb5;
  const profile=[[0,.32,ash],[.09,.34,cream],[.14,.24,stone],[.32,.18,ash],
    [.4,.25,cream],[.49,.47,stone],[.72,.6,stone],[.86,.59,cream],
    [1,.43,stone],[1.09,.43,ash],[1.12,.56,cream],[1.23,.57,cream],
    [1.23,.44,stone],[1.07,.33,ash],[.94,0,0x746654]];
  for(const i of [29,2,10]){
    const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length];
    const len=Math.hypot(c-a,d-b),nx=sign*(d-b)/len,nz=sign*(a-c)/len,yaw=Math.atan2(nx,nz);
    for(const side of [-1,1]){
      const t=side*(i===29?3.65:len/2-1.65),depth=i===29?2.8:1.32;
      const x=(a+c)/2+nx*depth+nz*t,z=(b+d)/2+nz*depth-nx*t,y=ground(x,z);
      const X=x+offset.x,Y=y+offset.y,Z=z+offset.z;
      for(const [lo,hi,w,col] of [[-.44,.19,1.34,ash],[.19,.3,1.24,cream],
        [.3,1.16,1.06,stone],[1.16,1.25,1.18,ash],[1.25,1.4,1.34,cream]]){
        art.box(col,x,y+(lo+hi)/2,z,w,hi-lo,w,0,yaw);
        store.add(box(X,Z,w/2,w/2,yaw,Y+lo,Y+hi));
      }
      art.surface(24,profile.length-1,(u,v)=>{
        const [rise,r,col]=profile[Math.round(v*(profile.length-1))],angle=u*Math.PI*2;
        return [x+Math.cos(angle)*r,y+1.4+rise,z+Math.sin(angle)*r,col];
      });
      store.add(round(X,Z,.34,Y+1.4,Y+1.8));
      store.add(round(X,Z,.6,Y+1.8,Y+2.63));
    }
  }
  art.mesh(city).name='Hearst Gym · terrace urns';
}
