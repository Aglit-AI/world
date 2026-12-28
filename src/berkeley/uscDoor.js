// Only the parked door belongs to the streamed exterior. Hand off the
// exact same aperture to openThreshold when the inside group mounts.
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';

const closed=new WeakMap();
export function parkedEntry(parent,door,base,glazed){
  const frame=miniature(),panes=miniature(),components=[];
  const c=Math.cos(door.normal),s=Math.sin(door.normal);
  const p=(a,h)=>[door.x-c*a,base+h,door.z+s*a];
  const post=(a,h,w,t,col)=>frame.box(col,...p(a,h),w,t,.09,0,door.normal);
  for(const sign of [-1,1]){
    const a=sign*.6;
    if(!glazed){
      post(a,1.38,1.2,2.76,'#432f25');
      continue;
    }
    post(a,.68,1.2,1.36,'#9d947f');
    post(a,2.69,1.2,.14,'#9d947f');
    for(const edge of [-1,1])post(a+edge*.55,1.99,.1,1.26,'#9d947f');
    panes.surface(1,1,(u,v)=>[...p(a+u-.5,1.36+1.26*v),'#90acbc'],false);
    components.push({id:'usc-leavey/front/closed-'+sign,glass:true,lightSource:false,
      first:components.length*6,count:6,collision:'closed-leaf',revision:'usc-door-1',estimated:true});
  }
  const mesh=frame.mesh(parent);
  mesh.name=door.id+' · closed';
  mesh.userData.glazing={id:door.id+'/parked-frame',revision:'usc-door-1',glass:false,lightSource:false};
  if(glazed){
    const win=sheet(panes,mesh,components);
    Object.assign(win.userData.glazing,{revision:'usc-door-1',lightSource:false,evidence:'Leavey Library entrance'});
  }
  closed.set(door,mesh);
}
export function connectEntry(door,room){
  const proxy=closed.get(door);
  if(proxy){
    room.group.addEventListener('added',()=>{proxy.visible=false});
    room.group.addEventListener('removed',()=>{proxy.visible=true});
  }
  // Use the bounded indoor sweep on these rooms only. Inferred venues
  // share an object, so do not attach a flag to the reusable venue.
  room.sweepEntry=true;
  return room;
}
