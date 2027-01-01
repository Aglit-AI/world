// McCone Hall, campus-slot-56. UC Berkeley BEP generated 2023-04-27,
// p.6: south stair exits at ground, west at first. No surveyed rise here.
// https://geography.berkeley.edu/sites/default/files/mccone_bep_2023.pdf
// https://odac.berkeley.edu/wayfinding/campus-buildings/mccone-hall
// South elevation and ramp detail, capture years unknown, inspected 2026-12-28.
// Model 56 rim 6 is the origin. +u goes right facing the doors, +d to plaza.
// Width follows the existing eastArrival entry map. Other dimensions inferred
// from the door pair and photo proportions. No claims about rooms beyond it.
import {box as solid} from '../../../mechanics/climb/solids.js';

export function mcconeEntry(b,{a,point,grade,block,light,quad,yaw,store,offset,planter}){
  const concrete=0xd7ceba,rail=0xa7a599,bronze=0x363634;
  const at=(u,d)=>grade(a+u,d);
  const base=at(0,3.5),toe=at(9,1.42)+.025;
  const y=Math.max(at(0,0)+.035,base+.42,toe+.08);
  const xyz=(u,h,d)=>point(a+u,h,d);
  const part=(u,h,d,w,t,l,c,hit=false)=>block(a+u,h,d,w,t,l,c,hit);
  const [x,,z]=xyz(0,y,0);
  const entry={x,z,entranceId:'cal-mccone-south',doorType:'hinged',length:2.4,normal:yaw,primary:true,glazedEntry:true,havilandSill:y};
  b.doors.push(entry);
  b.entry={...entry,id:'cal-mccone-south',side:'south',approach:5,evidence:'surveyed path endpoint'};

  // Keep the moving leaves clear. Only sidelights and transom are fixed.
  for(const s of [-1,1]){
    light(a+s*1.61,y+1.32,.62,2.48,.12,1,2);
    part(s*1.25,y+1.32,.2,.09,2.64,.13,bronze);
  }
  light(a,y+2.87,3.88,.36,.12,3,1);
  light(a+6.1,y+1.56,3.59,2.87,.12,3,2);
  for(const u of [0,6.1]){
    part(u,y+3.36,.18,.18,.31,.17,bronze);
    part(u,y+3.32,.28,.12,.16,.05,0xffebbf);
  }

  // The two bays share a cantilever. No posts across the ramp or fascia sign.
  const deck=y+3.93;
  part(3,deck-.12,1.32,12.6,.24,2.8,concrete,true);
  for(const h of [.12,1.03])part(3,deck+h,2.65,12.42,.05,.05,rail);
  for(let j=0;j<=62;j++)part(-3.2+j*.2,deck+.52,2.65,j%5?.022:.048,1.04,.04,rail);
  for(const u of [-3.2,9.2]){
    for(const h of [.12,1.03])part(u,deck+h,1.38,.05,.05,2.56,rail);
    for(let j=0;j<13;j++)part(u,deck+.52,.13+j*.2,.035,1.04,.035,rail);
  }
  function contact(u,d,w,l,lo,hi,extra={}){
    if(!store||!offset)return;
    const [px,,pz]=xyz(u,0,d);
    store.add(solid(px+offset.x,pz+offset.z,w/2,l/2,yaw,
      offset.y+lo,offset.y+hi,'wall',{noGrip:true,...extra}));
  }
  contact(3,2.65,12.44,.06,deck,deck+1.04);
  for(const u of [-3.2,9.2])contact(u,1.38,.06,2.56,deck,deck+1.04);

  // One landing, three shallow plaza risers, and a parallel return on the east.
  const start=2.2,end=9,run=end-start;
  part(0,y-.33,1.17,4.4,.66,2.5,concrete,true);
  const rise=(y-base)/3;
  for(let j=0;j<3;j++){
    const h=y-j*rise;
    part(0,h-.34,2.6+.36*j,4.4,.68,.36,concrete,true);
  }
  // Sweep a narrow rectangular handrail between the post tops.
  function handrail(u,d,h,v,e,k){
    const dx=d===e?0:.028,dz=dx?0:.028;
    const ends=(x,z,t)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([s,r])=>xyz(x+s*dx,t+r*.028,z+s*dz));
    const p=ends(u,d,h),q=ends(v,e,k);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      if(dx)quad(p[i],q[i],q[j],p[j],rail);
      else quad(p[i],p[j],q[j],q[i],rail);
    }
  }
  for(const s of [-1,1]){
    handrail(2.1*s,2.42,y+.88,2.1*s,3.5,base+.88);
    for(let j=0;j<=3;j++){
      const d=2.42+j*.36,h=y-j*rise;
      part(2.1*s,h+.44,d,.05,.88,.05,rail,true);
    }
  }
  const ramp=u=>y+(toe-y)*(u-start)/run;
  // Match the approach sampler to the actual deck, including the top step.
  entry.walk=(px,pz)=>{
    const dx=px-x,dz=pz-z,c=Math.cos(yaw),s=Math.sin(yaw);
    const u=dx*c-dz*s,d=dx*s+dz*c;
    if(Math.abs(u)<=start&&d>=0&&d<3.5)
      return y-rise*Math.max(0,Math.floor((d-2.42)/.36));
    if(u>start&&u<=end&&d>=.42&&d<=2.42)return ramp(u);
  };
  // Plane and sampled collision use the same local horizontal coordinate.
  quad(xyz(start,y,.42),xyz(start,y,2.42),xyz(end,toe,2.42),xyz(end,toe,.42),concrete);
  const [ox,,oz]=xyz(0,0,0);
  if(store&&offset)contact((start+end)/2,1.42,run,2,Math.min(y,toe)-.42,Math.max(y,toe),{
    thick:.42,sampleTop:(px,pz)=>offset.y+ramp((px-offset.x-ox)*Math.cos(yaw)-(pz-offset.z-oz)*Math.sin(yaw))
  });
  for(const d of [.42,2.42]){
    quad(xyz(start,y,d),xyz(end,toe,d),xyz(end,toe-.6,d),xyz(start,y-.6,d),concrete);
    quad(xyz(start,y-.6,d),xyz(end,toe-.6,d),xyz(end,toe,d),xyz(start,y,d),concrete);
    handrail(start,d,y+.9,end,d,toe+.9);
    for(let j=0;j<=6;j++){
      const u=start+run*j/6,h=ramp(u);
      part(u,h+.45,d,.05,.9,.05,rail);
      if(j<6){
        const mid=u+run/12;
        contact(mid,d,run/6,.055,ramp(mid)-.12,ramp(mid)+.93);
      }
    }
  }
  // Leave the last two metres open for the turn in from the plaza.
  planter(a+4.55,3.08,4.56);
  planter(a-4.18,3.08,3.7);
  planter(a+11.8,3.08,3.2);
}
