// Only the parked door belongs to the streamed exterior. Hand off the
// exact same aperture to openThreshold when the inside group mounts.
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';

const closed=new WeakMap();
// Tile refresh can replace both the old mesh and the door object while
// the interior remains mounted. Share the handoff across the two Bovard
// representations. Retain no district geometry after a tile is released.
const active=new Map();
function portal(id){
  if(id==='usc-bovard-east'||id==='usc-bovard-front')return 'usc-bovard';
  if(id==='usc-doheny-front')return 'usc-doheny';
}
function park(state,mesh){
  if(!mesh?.visible)return;
  state.hidden.push(new WeakRef(mesh));
  mesh.visible=false;
}
export function parkedEntry(parent,door,base,glazed){
  const frame=miniature(),panes=miniature(),components=[];
  const c=Math.cos(door.normal),s=Math.sin(door.normal);
  const p=(a,h)=>[door.x-c*a,base+h,door.z+s*a];
  const post=(a,h,w,t,col,depth=.09)=>frame.box(col,...p(a,h),w,t,depth,0,door.normal);
  for(const sign of [-1,1]){
    const a=sign*.6;
    if(!glazed){
      // Keep the simplified opaque leaves consistent with the active
      // hinged assembly in openThreshold.trim. Hardware dimensions are
      // model estimates. No fixed handle remains when the leaves swing.
      post(a,1.37,1.2,2.74,'#633e2c',.07);
      for(const h of [.63,2.03])post(a,h,.94,1.02,'#a86940',.092);
      post(sign*.16,1.13,.05,.34,'#ecbd6c',.14);
      continue;
    }
    // Match the hinged leaf in openThreshold.trim before it mounts.
    for(const edge of [-1,1])post(a+edge*.535,1.37,.13,2.74,'#633e2c');
    for(const [h,t] of [[.078,.156],[1.29,.16],[2.662,.156]])post(a,h,.96,t,'#633e2c');
    post(a,.68,.96,1.06,'#a86940');
    panes.surface(1,1,(u,v)=>[...p(a+.956*(u-.5),1.36+1.23*v),'#a6cedb'],false);
    components.push({id:'usc-leavey/front/closed-'+sign,glass:true,lightSource:false,
      first:components.length*6,count:6,collision:'closed-leaf',revision:'usc-door-2',estimated:true});
  }
  const mesh=frame.mesh(parent);
  mesh.name=door.id+' · closed';
  mesh.userData.glazing={id:door.id+'/parked-frame',revision:glazed?'usc-door-2':'usc-door-3',estimated:true,glass:false,lightSource:false};
  if(glazed){
    const win=sheet(panes,mesh,components);
    Object.assign(win.userData.glazing,{revision:'usc-door-2',lightSource:false,evidence:'Leavey Library entrance'});
  }
  closed.set(door,mesh);
  const state=active.get(portal(door.id));
  if(state)park(state,mesh);
}
export function connectEntry(door,room){
  const proxy=closed.get(door),key=portal(door.id);
  if(key){
    room.group.addEventListener('added',()=>{
      let state=active.get(key);
      if(!state)active.set(key,state={count:0,hidden:[]});
      state.count++;
      park(state,proxy);
    });
    room.group.addEventListener('removed',()=>{
      const state=active.get(key);
      if(!state||--state.count)return;
      active.delete(key);
      for(const ref of state.hidden){
        const mesh=ref.deref();
        if(mesh)mesh.visible=true;
      }
    });
  }else if(proxy){
    room.group.addEventListener('added',()=>{proxy.visible=false});
    room.group.addEventListener('removed',()=>{proxy.visible=true});
  }
  // Use the bounded indoor sweep on these rooms only. Inferred venues
  // share an object, so do not attach a flag to the reusable venue.
  room.sweepEntry=true;
  return room;
}
