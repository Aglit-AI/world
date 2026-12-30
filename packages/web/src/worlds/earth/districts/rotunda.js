import {miniature} from './miniatures.js';
import {mallLining} from './nmnhSouth.js';
import * as T from 'three';
import {iceAge} from './iceAgeMastodon.js';
import {deepTime} from './deepTime.js';
import {t} from '../../../i18n.js';
import {hall,guards,deskZ,tailGuard,galleryFit} from './galleryPlans.js';

// Original low-poly study of Henry on his visitor platform. The Smithsonian
// describes the 13 ft mount and desk at naturalhistory.si.edu/exhibits/african-bush-elephant.
// The platform, posture and surrounding bays are estimated.
function elephant({box,rod,bead}){
  const skin=0x82796e,ash=0x988d7e,ear=0x74695d,ivory=0xeedfc2,iron=0x393432;
  box(0x423c36,0,.17,0,4.78,.34,6.96);
  box(0xb8a380,0,.365,0,4.76,.05,6.93);
  // The desk sits on the .39 deck. Keep the visible counter inside
  // the same guard as the plan symbol and leave room for the desk fascia.
  box(0x2d2a26,0,.425,deskZ,3.48,.07,.52);
  box(0x423e34,0,.74875,deskZ,3.6,.5775,.60);
  box(0xa79172,0,1.08,deskZ,3.83,.085,.73);
  for(const s of [-1,1]){
    box(0x8d392d,s*1.69,.74875,deskZ+.306,.18,.5775,.012);
    box(0xb99e70,s*1.795,.74875,deskZ+.306,.01,.5775,.012);
  }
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

// Henry's 2015 platform includes a miniature waterhole.
// https://naturalhistory.si.edu/exhibits/african-bush-elephant
// Reconstruct a small viewing case on the way around to Fossils. Face,
// proportions and arrangement inferred. Entirely on the existing F1 deck,
// within its single physical and mapped 4.8 by 7 m exhibit boundary.
// Use the installed diorama at its own scale, without the Rotunda platform.
export function waterholeFigure(parent){
  const kit=miniature(true),caseGroup=new T.Group();
  waterhole(caseGroup,kit);
  kit.mesh(caseGroup);
  caseGroup.position.set(-2.11,-.985,0);
  parent.add(caseGroup);
  parent.rotation.y=-Math.PI/2;
}
function waterhole(group,{box,rod,bead}){
  const timber=0x433c31,rim=0xb09865,earth=0xb69360,bark=0x65462c;
  // +X faces the east aisle. The recessed backing, not a second
  // transparent face, closes the west side of the cabinet.
  box(timber,2.11,.60,0,.54,.42,1.94);
  box(rim,2.11,.83,0,.54,.04,1.94);
  box(0xbfd4d5,1.86,1.18,0,.04,.66,1.84);
  box(0xd4b47c,1.887,.933,0,.014,.166,1.84);
  for(const sign of [-1,1]){
    box(timber,2.11,1.18,sign*.945,.54,.66,.05);
    box(rim,2.383,1.18,sign*.945,.006,.66,.05);
  }
  box(timber,2.11,1.54,0,.54,.06,1.94);
  box(earth,2.117,.8625,0,.464,.025,1.84);
  bead(0x547e84,2.235,.875,.094,.112,.009,.32);
  for(let j=0;j<7;j++){
    const a=j*2.6;
    bead(j%2?0x9a794c:0xc3a775,2.235+.115*Math.cos(a),.88,
      .094+.33*Math.sin(a),.019,.012,.034);
  }
  // Broad flat canopy against the back of the case.
  for(const z of [-.74,.62]){
    rod(bark,[1.953,.875,z],[1.949,1.16,z+.018],.019);
    for(const k of [-1,1]){
      rod(bark,[1.949,1.08,z],[1.963,1.225,z+.117*k],.01);
      bead(k>0?0x626636:0x838049,1.968,1.242,z+.089*k,.064,.044,.155);
    }
  }
  // Hand-shaped models at display scale. Each trunk ends at the pool.
  function drinking(x,z,k,size){
    const hide=0x736c62,edge=0x8b8070;
    const pt=(u,y,v)=>[x+size*u,.875+size*y,z+size*k*v];
    const form=(c,u,y,v,w,h,d)=>bead(c,...pt(u,y,v),size*w,size*h,size*d);
    form(hide,0,.231,0,.111,.123,.188);
    form(edge,0,.27,.176,.086,.094,.085);
    for(const side of [-1,1]){
      form(hide,side*.085,.266,.143,.033,.097,.074);
      form(0x292522,side*.071,.28,.218,.009,.009,.009);
      for(const a of [-1,1])rod(hide,pt(side*.057,.19,a*.095),
        pt(side*.063,0,a*.113),.033*size);
      if(size>.8)rod(0xeee3c7,pt(side*.046,.226,.216),pt(side*.055,.169,.31),.009);
    }
    rod(hide,pt(0,.26,.233),pt(0,.107,.278),.028*size);
    rod(hide,pt(0,.107,.278),pt(0,.008,.334),.019*size);
    rod(hide,pt(0,.251,-.171),pt(0,.092,-.202),.007*size);
  }
  drinking(2.188,-.426,1,1);
  drinking(2.219,.45,-1,.62);
  const glass=new T.Mesh(new T.PlaneGeometry(1.84,.66),
    new T.MeshStandardMaterial({color:0xe3f1ed,roughness:.13,transparent:true,
      side:T.DoubleSide,opacity:.14,depthWrite:false}));
  glass.name='deep-time/henry/waterhole';
  glass.rotation.y=Math.PI/2;
  glass.position.set(2.378,1.18,0);
  Object.assign(glass.userData,{componentId:glass.name,glass:true,lightSource:false});
  group.add(glass);
  const strip=new T.Mesh(new T.BoxGeometry(.055,.018,1.72),
    new T.MeshStandardMaterial({color:0xffefce,emissive:0xffdeb5,emissiveIntensity:1.1}));
  strip.name=glass.name+'/lamp';
  strip.position.set(2.27,1.501,0);
  Object.assign(strip.userData,{componentId:strip.name,glass:false,lightSource:true});
  group.add(strip);
  const lamp=new T.PointLight(0xffe7be,.56,1.18,2);
  lamp.position.set(2.27,1.476,0);
  group.add(lamp);
  // Mesh geometry and materials follow the gallery's panel disposal path.
  strip.geometry.addEventListener('dispose',()=>lamp.dispose());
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
  waterhole(group,kit);
  const {h:gate,r}=galleryFit['deep-time'];
  const x=hall.center,a=hall.portal,w=hall.end-gate;
  const fossils=t('art.deepHall','Fossils Hall · Deep Time');
  routePanel(group,'desk-info',t('art.nmnhDesk','Visitor information desk'),0,.873,deskZ+.307,0,1.52);
  routePanel(group,'desk-turn',fossils+'  →',0,.598,deskZ+.307,0,1.34);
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
      routePanel(group,'ice/entry',t('museum.iceHall',ice.title),x,5.41,-r+.112,0,ice.gate-.2);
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
