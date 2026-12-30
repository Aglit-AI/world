// National Museum of Natural History, National Mall entrance.
// OSM node 2995259838 and the May 2026 Smithsonian map fix the door
// and route. Joinery measurements and swing are estimates in metres.
import * as T from 'three';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {box} from '../../../mechanics/climb/solids.js';

// Existing portico rhythm. Keep the cross wall at 12 m and end pier solid.
export const mallBays=[-8.97,-5.51,5.51,8.97,15.89,19.35,22.81,26.27,29.73,33.19];
const rows=[[2.16,2.44],[7.14,2.44]];
function wallRun(slab,left,right,lo,hi,z,d,color,bays,lights){
  const fill=(a,b,y,h)=>{
    if(b>a&&h>y)slab(color,(a+b)/2,(y+h)/2,z,b-a,h-y,d);
  };
  let start=left;
  for(const x of bays){
    if(x<=left||x>=right)continue;
    fill(start,x-.79,lo,hi);
    let foot=lo;
    for(const [y,h] of lights){
      fill(x-.79,x+.79,foot,y-h/2);
      foot=y+h/2;
    }
    fill(x-.79,x+.79,foot,hi);
    start=x+.79;
  }
  fill(start,right,lo,hi);
}

export function mallLining(slab,left,right,z,color){
  wallRun(slab,left,right,0,10,z,.2,color,mallBays,rows);
}

// The exterior owns every pane, even when the gallery has yet to load.
// https://www.oberlin.edu/sites/default/files/content/news/image/smithsonian_natural_history_0.jpg
export function mallFront(group,slab,stone,trim,shade){
  const panes=miniature(),components=[];
  const lights=[...rows,[10.99,1.28]];
  for(const [a,b] of [[-16,-1.2],[1.2,38]]){
    wallRun(slab,a,b,-1,13.2,-.12,.66,stone,mallBays,lights);
  }
  for(const x of mallBays)for(const [y,h] of lights){
    const id='deep-time/south/'+x+'/'+y;
    components.push({id,first:components.length*6,count:6,collision:'solid'});
    panes.surface(1,1,(u,v)=>[x+(u-.5)*1.58,y+(v-.5)*h,.065,0xa6d4e3],false);
    for(const s of [-1,1]){
      slab(shade,x+s*.835,y,.21,.09,h+.19,.27);
      slab(trim,x,y+s*(h/2+.065),.21,1.88,.13,.39);
    }
    slab(0x525a55,x,y,.095,.062,h,.08);
    if(h>2)for(const v of [-.56,.45])slab(0x525a55,x,y+v,.095,1.58,.048,.08);
  }
  const pane=sheet(panes,group,components);
  pane.name='deep-time/south/steel-windows';
  pane.material.opacity=.26;
  return pane;
}

export function mallDoors(venue,group,store,wall,windows){
  const oak=0x563624,brass=0xc1a15e;
  const top=miniature(),moving=[],mallContacts=[],meshes=[wall,windows];
  top.box(oak,0,2.824,.29,2.6,.128,1.02);
  const {x,y,z}=group.position,normal=group.rotation.y,c=Math.cos(normal),s=Math.sin(normal);
  for(const side of [-1,1]){
    top.box(oak,side*1.25,1.38,.29,.10,2.76,1.02);
    const pivot=new T.Group(),hinge=side*1.125;
    pivot.position.x=hinge;
    pivot.name='deep-time/south/'+(side<0?'west':'east');
    group.add(pivot);
    const frame=miniature(),glass=miniature(),at=a=>side*a-hinge;
    for(const edge of [.071,1.124])frame.box(oak,at(edge),1.37,0,.126,2.74,.086);
    frame.box(oak,at(.601),.685,0,.934,1.37,.092);
    frame.box(oak,at(.601),2.662,0,.934,.156,.092);
    frame.box(brass,at(.601),1.37,0,.96,.027,.101);
    frame.box(brass,at(.16),1.13,0,.05,.34,.14);
    glass.surface(1,1,(u,v)=>[at(.134+u*.934),1.37+1.214*v,0,0xb6dce7],false);
    const wood=frame.mesh(pivot),pane=sheet(glass,pivot,[{id:pivot.name+'/light',first:0,count:6,collision:'leaf'}]);
    wood.userData.glass=false;
    pane.material.opacity=.19;
    meshes.push(wood,pane);
    const hx=x+c*hinge,hz=z-s*hinge,center=at(.601);
    const q=store.add(box(hx,hz,.593,.07,normal,y,y+2.74,'smooth',{noGrip:true,sweepRadius:1.25}));
    mallContacts.push(q);
    moving.push(t=>{
      pivot.rotation.y=side*t*Math.PI/2;
      const yaw=normal+pivot.rotation.y;
      q.c=Math.cos(yaw);q.s=Math.sin(yaw);
      q.x=hx+center*q.c;q.z=hz-center*q.s;
    });
  }
  meshes.push(top.mesh(group));
  const entry={mallContacts,setEntranceProgress(t){for(const move of moving)move(t)}};
  entry.setEntranceProgress(0);
  venue.threshold=entry;
  // The shared entrance controller supplies eased travel. Neither preview
  // nor room retirement replaces a leaf or toggles an invisible gate.
  return {showRoom(){},passable(){},dispose(){
    if(venue.threshold===entry)delete venue.threshold;
    group.removeFromParent();
    for(const mesh of meshes){mesh.geometry.dispose();mesh.material.dispose()}
  }};
}

