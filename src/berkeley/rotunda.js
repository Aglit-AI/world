import * as T from 'three';
import {deepTime} from './deepTime.js';
import {hall,guards} from './galleryPlans.js';

// Original low-poly study of Henry on his visitor platform. The Smithsonian
// describes the 13 ft mount and desk at naturalhistory.si.edu/exhibits/african-bush-elephant.
// The platform, posture and surrounding bays are estimated.
function elephant({box,rod,bead}){
  const skin=0x82796e,ash=0x988d7e,ear=0x74695d,ivory=0xeedfc2,iron=0x393432;
  box(0x423c36,0,.17,0,4.78,.34,6.96);
  box(0xb8a380,0,.365,0,4.76,.05,6.93);
  box(0x423e34,0,.69,3.13,3.6,.76,.6);
  box(0xa79172,0,1.08,3.13,3.83,.085,.75);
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

export function eastGallery(group,kit,barrier){
  const {box,rod}=kit;
  elephant(kit);
  const x=hall.center,a=hall.portal,w=hall.end-12;
  // The arm of the hall starts at the open bay. There is no threshold step.
  box(0xd6ccba,x,-.085,0,w+.04,.17,18.15);
  box(0xe1ddd0,x,10.08,0,w,.18,18.2);
  box(0xeeeadd,hall.end,5,0,.19,10,18);
  barrier(hall.end,0,.19,18);
  barrier(x,0,w,18,0,9.92,10.15);
  for(const side of [-1,1]){
    const z=side*(a+9)/2;
    box(0xebe4d4,12,5,z,.22,10,9-a);
    barrier(12,z,.22,9-a);
    box(0xe2dcca,x,5,9*side,w,10,.2);
    barrier(x,9*side,w,.2);
    for(let j=-3;j<=3;j++){
      const u=x+3.5*j;
      box(0x475456,u,3,8.8*side,3.24,5.49,.19);
      box(0x363739,u,1,8.64*side,3.12,1.43,.09);
      box(0xc9d6d3,u,7.79,8.82*side,3.08,2.46,.17);
      for(let k=-1;k<=1;k++)box(0xeedfc1,u+k*.75,7.79,8.71*side,.055,2.5,.1);
    }
    box(0xa2957e,x,6,8.78*side,w,.26,.43);
    box(0xf4f0de,x,9.8,3.3*side,w-.55,.16,4.3);
    for(const u of [x-8,x+8]){
      rod(0xc7bba4,[u,0,side*6.76],[u,9,side*6.76],.415);
      for(const y of [.28,8.78])rod(0xa99c88,[u,y-.26,side*6.76],[u,y+.26,side*6.76],.57);
      barrier(u,side*6.76,1.08,1.08);
    }
    box(0xe3d8c4,x,9.51,side*6.76,w,.98,1.62);
    box(0x8b806d,12,2.32,a*side,.46,4.64,.34);
    box(0xebdcbf,12,4.61,a*side,.69,.26,.61);
  }
  box(0xe9deca,12,7.4,0,.29,5.2,a*2+.2);
  barrier(12,0,.29,a*2,0,4.8,10);
  for(let j=-11;j<=11;j++)box(0xbcb5a4,x+j,9.65,0,.08,.2,11.8);
  for(const args of guards['deep-time'])barrier(...args,0,-.12,args[0]===0?4.44:4.62);
  const mount=new T.Group();
  mount.position.x=x;group.add(mount);deepTime(mount);
}
