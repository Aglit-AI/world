import {mallLining} from './nmnhSouth.js';
import * as T from 'three';
import {iceAge} from './iceAgeMastodon.js';
import {deepTime} from './deepTime.js';
import {t} from '../i18n.js';
import {hall,guards,deskZ,tailGuard,galleryFit} from './galleryPlans.js';

// Original low-poly study of Henry on his visitor platform. The Smithsonian
// describes the 13 ft mount and desk at naturalhistory.si.edu/exhibits/african-bush-elephant.
// The platform, posture and surrounding bays are estimated.
function elephant({box,rod,bead}){
  const skin=0x82796e,ash=0x988d7e,ear=0x74695d,ivory=0xeedfc2,iron=0x393432;
  box(0x423c36,0,.17,0,4.78,.34,6.96);
  box(0xb8a380,0,.365,0,4.76,.05,6.93);
  box(0x423e34,0,.69,deskZ,3.6,.76,.6);
  box(0xa79172,0,1.08,deskZ,3.83,.085,.75);
  for(const s of [-1,1]){
    box(0x332c27,s*.97,1.3,3.17,.6,.42,.065,-.23);
    box(0x8baba1,s*.97,1.3,3.21,.52,.35,.023,-.23);
    for(const k of [-1,1]){
      const x=s*.6,z=k*1.02+(s===k?.14:-.12)-.49;
      const foot=x*1.13,fz=z+k*.16;
      rod(skin,[foot,.49,fz],[x,2.46,z],.39);
      bead(skin,x,2.13,z,.53,1,.62);
      bead(ash,foot,.6,fz,.405,.28,.454);
      for(let j=-1;j<=1;j++)bead(0xbaae99,foot+j*.16,.46,fz+.365-.05*Math.abs(j),.082,.075,.062);
    }
  }
  bead(skin,0,2.73,-.47,1.21,1.45,2.03);
  bead(skin,0,3.36,1.02,.93,1.01,.83);
  bead(ash,0,3.54,1.39,.71,.76,.59);
  for(const s of [-1,1]){
    bead(ear,s*1.02,3.29,.87,.83,.98,.23,-s*.42);
    bead(skin,s*.96,3.32,.97,.79,.946,.2,-s*.42);
    bead(ash,s*.49,3.44,1.76,.24,.14,.16);
    bead(iron,s*.49,3.38,1.9,.072,.059,.059);
    const tusk=t=>[s*(.39+.5*t),2.95-.84*t+.73*t*t,1.69+1.14*t];
    for(let i=0;i<9;i++)rod(ivory,tusk(i/9),tusk((i+1)/9),.118*(1-i/10),true);
  }
  const trunk=t=>[.45*t*t,3.63-2.64*t+.72*t**8,1.63+.52*Math.sin(t*2.2)+.56*t**5];
  for(let i=0;i<20;i++){
    const a=trunk(i/20),r=.31-.193*i/20;
    rod(i%3?skin:ash,a,trunk((i+1)/20),r,true);
    bead(skin,...a,r,r,r);
  }
  rod(ear,[0,2.88,-2.34],[.34,1.15,-2.56],.047);
  bead(iron,.34,1,-2.56,.07,.235,.07);
}

// NMNH Deep Time, tour 15–16. Fine aggregate and narrow dividers.
// Approximate pitch and tint. Light and shadows come from the room.
function fossilBayFloor(group,x,width,depth,z=0){
  const size=256,pitch=1.5,rgba=new Uint8Array(size*size*4);
  let seed=555000;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<size*size;i++){
    const chip=random(),grain=Math.floor(random()*19)-9;
    const tone=chip<.065?96:chip<.18?135:chip<.29?215:176;
    const v=tone+grain;
    const joint=i%size===0||i<size;
    const j=i*4;
    rgba[j]=joint?121:v+5;
    rgba[j+1]=joint?117:v+2;
    rgba[j+2]=joint?108:v-5;
    rgba[j+3]=255;
  }
  const map=new T.DataTexture(rgba,size,size);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.repeat.set(width/pitch,depth/pitch);
  map.offset.set(-width/(2*pitch),-depth/(2*pitch));
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.anisotropy=4;
  map.needsUpdate=true;
  const floor=new T.Mesh(new T.PlaneGeometry(width,depth),
    new T.MeshStandardMaterial({map,roughness:.54,metalness:0}));
  floor.name='deep-time/fossil-bay-floor';
  Object.assign(floor.userData,{glass:false,lightSource:false});
  floor.rotation.x=-Math.PI/2;
  if(z){
    // The circulation slab is flush at zero. Offset only its finish.
    floor.name='deep-time/ice/floor';
    Object.assign(floor.userData,{componentId:floor.name,revision:6});
    Object.assign(floor.material,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  }
  floor.position.set(x,0,z);
  floor.receiveShadow=true;
  group.add(floor);
}

// Printed game wayfinding. The Smithsonian DT/panos/01/preview.jpg
// shows an open entrance with overhead graphics, not these exact signs.
function routePanel(group,id,label,x,y,z,yaw,width){
  const canvas=document.createElement('canvas');
  canvas.width=1024;
  canvas.height=192;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#153e46';
  ctx.fillRect(0,0,1024,192);
  ctx.fillStyle='#edb354';
  ctx.fillRect(0,178,1024,14);
  ctx.fillStyle='#fff9e7';
  ctx.font='bold 76px sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillText(label,512,92,952);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const panel=new T.Mesh(new T.PlaneGeometry(width,width*192/1024),new T.MeshStandardMaterial({map}));
  panel.name='deep-time/'+id;
  Object.assign(panel.userData,{componentId:panel.name,revision:id.startsWith('ice/')?6:5,glass:false,lightSource:false});
  panel.position.set(x,y,z);
  panel.rotation.y=yaw;
  group.add(panel);
}

export function eastGallery(group,kit,barrier,walkIn=false){
  const {box,rod}=kit;
  elephant(kit);
  const {h:gate,r}=galleryFit['deep-time'];
  const x=hall.center,a=hall.portal,w=hall.end-gate;
  const fossils=t('art.deepHall','Fossils Hall · Deep Time');
  routePanel(group,'desk-turn',fossils+'  →',0,.72,deskZ+.307,0,3.15);
  routePanel(group,'east-entry',fossils,gate-.154,5.36,0,-Math.PI/2,2*a-hall.jamb);
  routePanel(group,'east-return',t('art.rotunda','Rotunda')+' · '+t('art.mallReturn','National Mall entrance and exit'),
    gate+.154,5.36,0,Math.PI/2,2*a-hall.jamb);
  // The arm of the hall starts at the open bay. There is no threshold step.
  // Retain the slab underside and keep its backing below the flush finish.
  box(0x98958c,x,-.095,0,w+.04,.15,18.15);
  fossilBayFloor(group,x,w,18);
  box(0xe1ddd0,x,10.08,0,w,.18,18.2);
  box(0xeeeadd,hall.end,5,0,.19,10,18);
  barrier(hall.end,0,.19,18);
  barrier(x,0,w,18,0,9.92,10.15);
  for(const side of [-1,1]){
    const z=side*(a+r)/2;
    box(0xebe4d4,gate,5,z,.22,10,r-a);
    barrier(gate,z,.22,r-a);
    const ice=side<0&&hall.ice;
    if(ice){
      // Northern continuation, open at floor level from both directions.
      const span=(w-ice.gate)/2,mid=-r-ice.d/2;
      for(const sign of [-1,1]){
        const center=x+sign*(ice.gate+span)/2;
        box(0xe2dcca,center,5,-r,span,10,.2);
        barrier(center,-r,span,.2);
      }
      box(0xe2dcca,x,7.5,-r,ice.gate,5,.2);
      barrier(x,-r,ice.gate,.2,0,5,10);
      routePanel(group,'ice/entry',ice.title,x,5.41,-r+.112,0,ice.gate-.2);
      routePanel(group,'ice/return',fossils,x,5.41,-r-.112,Math.PI,ice.gate-.2);
      // buildCirculation supplies the three outer walls and level slab.
      fossilBayFloor(group,x,ice.w,ice.d,mid);
      box(0xede6d7,x,10.08,mid,ice.w,.18,ice.d);
      for(const s of [-1,1]){
        box(0xc8b598,x+s*(ice.w/2-.16),9.54,mid,.14,.62,ice.d);
        box(0x68605a,x+s*(ice.w/2-.14),.16,mid,.08,.32,ice.d);
      }
      iceAge(group,barrier,x,mid,ice);
    }else{
      if(walkIn&&side>0)mallLining(box,gate,hall.end,r,0xe2dcca);
      else box(0xe2dcca,x,5,r*side,w,10,.2);
      barrier(x,r*side,w,.2);
    }
    for(let j=-3;j<=3;j++){
      if(walkIn&&side>0||ice&&j===0)continue;
      const u=x+3.5*j;
      box(0x475456,u,3,8.8*side,3.24,5.49,.19);
      box(0x363739,u,1,8.64*side,3.12,1.43,.09);
      box(0xc9d6d3,u,7.79,8.82*side,3.08,2.46,.17);
      for(let k=-1;k<=1;k++)box(0xeedfc1,u+k*.75,7.79,8.71*side,.055,2.5,.1);
    }
    box(0xa2957e,x,walkIn&&side>0?5.68:6,8.78*side,w,.26,.43);
    box(0xf4f0de,x,9.8,3.3*side,w-.55,.16,4.3);
    for(const u of [x-8,x+8]){
      rod(0xc7bba4,[u,0,side*6.76],[u,9,side*6.76],.415);
      for(const y of [.28,8.78])rod(0xa99c88,[u,y-.26,side*6.76],[u,y+.26,side*6.76],.57);
      barrier(u,side*6.76,1.08,1.08);
    }
    box(0xe3d8c4,x,9.51,side*6.76,w,.98,1.62);
    box(0x8b806d,gate,2.32,a*side,.46,4.64,hall.jamb);
    barrier(gate,a*side,.46,hall.jamb,0,0,4.64);
    box(0xebdcbf,gate,4.61,a*side,.69,.26,.61);
  }
  box(0xe9deca,gate,7.4,0,.29,5.2,a*2+.2);
  barrier(gate,0,.29,a*2,0,4.8,10);
  for(let j=-11;j<=11;j++)box(0xbcb5a4,x+j,9.65,0,.08,.2,11.8);
  for(const args of guards['deep-time'])barrier(...args,0,-.12,args[0]===0?4.44:4.62);
  barrier(...tailGuard);
  const mount=new T.Group();
  mount.position.x=x;group.add(mount);deepTime(mount);
}
