// campus-slot-87 and 1. Google Street View Oct 2025, 2512 and 2626 Hearst.
// Satellite 37.87535,-122.2580. Spacing and depth inferred. Leave Soda's
// five skylights, Cory's courtyard, doors and all circulation untouched.
import {miniature} from '../miniatures.js';

export function sodaBands(box,{cx,width,front:f,floorSpacing:s,bays},deck){
  const step=width/bays;
  for(const row of [.62,1.73]){
    const y=deck-s*row;
    for(const side of [-1,1]){
      const mid=cx+side*3*step;
      box(mid,y-1.56,f+.035,4*step,.42,.09,0xa5afa9);
      box(mid,y-1.83,f+.045,4*step,.14,.11,0x633936);
      for(let j=1;j<5;j++){
        const x=cx+side*(j+.5)*step;
        box(x,y+.56,f+.145,step*.69,.078,.09,0x384948);
        for(const sign of [-1,1])
          box(x+sign*step*.35,y,f+.12,.095,s*.56,.12,0x516564);
        box(x,y+1.21,f+.13,step*.77,.14,.29,0x8b9994);
      }
    }
  }
}

export function coryNorth(parent,b){
  if(b.name!=='Cory Hall'||b.rim?.length!==2)return;
  const a=b.rim[0][5],c=b.rim[0][8];
  if(a?.[0]!==-18.4||c?.[0]!==51)return;
  // Follow each of the three surveyed segments. Keep the stock glazing
  // transparent and the southwest doorway and inner court entirely clear.
  for(let edge=5;edge<=7;edge++){
    const [x0,z0]=b.rim[0][edge],[x1,z1]=b.rim[0][edge+1];
    const dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz);
    const count=Math.round(len/3.75),step=len/count,kit=miniature();
    const frame=0x393936,stone=0xd3cfc3;
    for(let i=0;i<count;i++){
      const x=(i+.5)*step;
      for(const s of [-1,1])
        kit.box(stone,x+s*step*.455,30.35,-.12,step*.09,8.6,.34);
      for(const y of [28.2,32.5]){
        kit.box(frame,x,y,-.183,.085,3.8,.09);
        for(const h of [-.62,.62])
          kit.box(frame,x,y+h,-.186,step*.82,.075,.1);
        kit.box(stone,x,y+1.975,-.14,step*.82,.35,.32);
        kit.box(0xb6b4aa,x,y-2.05,-.205,step*.82,.2,.46);
      }
    }
    const mesh=kit.mesh(parent);
    mesh.name='Cory Hall · Hearst upper bays';
    mesh.position.set(x0,0,z0);
    mesh.rotation.y=-Math.atan2(dz,dx);
  }
}
