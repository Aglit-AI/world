import {sodaAxis} from './sodaAxis.js';
import plans from './reviewed/campusPlans.js';
import {crownRadius} from './crown.js';

// Soda Hall, local metres along the OSM south wall and perpendicular to it.
// USGS 3DEP CA AlamedaCo 2021, same cloud as tools/berkeley-lidar.py.
// Crown centres and approximate heights from the high returns above nearby
// ground (class 2). Trunk locations, widths, bed extents and shrubs inferred.
// Leave the already surveyed NE tree (u=22.6,v=-23.5) to campusTrees.
// u, v, height, crown width scale, half length of planting bed
const crowns=[
  [23.5,-13,5.5,.82,2.4],
  [24,-4,4.9,.71,2.3],
  [24,4,5.9,.82,2.7],
  [23.6,13,3.7,.63,2.1],
  [23.3,21,3.6,.57,1.9],
  [23.9,28,9.9,1.05,2.6],
  [16,32,15.8,1.08,3.1],
  [-12,32,8.6,1.01,2.5],
  [-6,32,7.7,.93,2.3]
];
const world=(u,v)=>[-78.5+.987*u+.163*v,-401.1-.163*u+.987*v];

// Landscape bakes before the reviewed doors exist. Use the same wall
// transform and station as sodaEntrances in reviewed/campus.js. The campus
// paving mesh follows the survey triangles sampled by the door at 0.5 m out.
export function sodaAccess(data,lanes,W){
  if(!data.buildings.some(b=>b.name==='Soda Hall'))return;
  const {placement:p,cx,width}=plans['Soda Hall'];
  const [[c,s]]=p.rotation;
  for(const dir of [-1,1]){
    const u=cx+dir*width/2,v=sodaAxis(plans['Soda Hall']);
    const x=(p.lon+122.257832)*87990+c*u+s*v;
    const z=(37.87206-p.lat)*110995-s*u+c*v;
    // OSM west walk centre 7.0 m out, east road centre 10 m out
    // (6 m wide). Overlap the path or curb, retaining the road material.
    const end=dir<0?7.45:7.25;
    for(let j=Math.floor(2*z)-20;j<=Math.ceil(2*z)+20;j++)
    for(let i=Math.floor(2*x)-20;i<=Math.ceil(2*x)+20;i++){
      const dx=i*.5-x,dz=j*.5-z;
      const out=dir*(c*dx-s*dz),side=Math.abs(s*dx+c*dz);
      // 5.6 m landing at the canopy, tapering to a 3.6 m connector.
      const half=2.8-Math.max(0,Math.min(1,(out-2.5)/2));
      const depth=Math.min(half-side,end-out,out+.65);
      const k=(j+890)*W+i+1020;
      lanes[k]=Math.max(lanes[k],depth);
    }
  }
}

export function sodaGrounds(data,kit,ground,soil,shade,{surface,colors,W}){
  if(!data.buildings.some(b=>b.name==='Soda Hall'))return;
  const nearby=data.trees.filter(([x,z])=>x>-110&&x< -40&&z>-441&&z< -355);
  const occupied=(x,z,r)=>nearby.some(([a,b])=>(a-x)**2+(b-z)**2<r*r);
  // The path mask includes all four mapped edges and the generated landing.
  // Also keep the study group and the south arcade approach open.
  function open(x,z,r){
    return soil(x,z,r+.36)&&data.treeFits(x,z,r+.38)&&
      (x+80.6)**2+(z+366.4)**2>(2.4+r)**2&&
      (x+75)**2+(z+364)**2>(3+r)**2;
  }
  const before=nearby.length;
  const mulch=colors.push('#887057')-1;
  for(const [u,v,h,width,half] of crowns){
    const [x,z]=world(u,v);
    if(!open(x,z,.38)||occupied(x,z,4))continue;
    const key=h>7?'tree_round_b':'tree_round_c';
    const r=crownRadius[key]*width;
    if(!data.treeFits(x,z,r+.45))continue;
    kit.put(key,x,ground(x,z)-.14,z,.164,width,(h+.14)/(h>7?9.18:6.76),width,
      h>7?'#68944e':'#81ac57');
    const tree=[x,z,h];
    nearby.push(tree);
    data.trees.push(tree);
    shade.push({x,z,r:Math.min(r,h*.38),s:.58});

    // Beds follow the street frontage. Keep the gaps between observed
    // crowns open and don't extend the beds across a path or steps.
    const south=v>30;
    const along=(l,w)=>south?world(u+l,v+w):world(u+w,v+l);
    for(const side of [-1,1]){
      const [a,b]=along(side*(half-.65),0);
      if(!open(a,b,.72)||occupied(a,b,1.1))continue;
      kit.put('bush',a,ground(a,b)-.09,b,.164,.6,.55,.6,'#59834d');
    }
    // Use the campus half-metre ground texture and grass exclusion mask.
    for(let j=Math.round(2*z)-7;j<=Math.round(2*z)+7;j++)
    for(let i=Math.round(2*x)-7;i<=Math.round(2*x)+7;i++){
      const dx=i*.5-x,dz=j*.5-z,a=.987*dx-.163*dz,b=.163*dx+.987*dz;
      const l=south?a:b,w=south?b:a;
      if(w*w+Math.max(0,Math.abs(l)-half+.9)**2>.81||!open(i*.5,j*.5,.25))continue;
      surface[(j+890)*W+i+1020]=mulch;
    }
  }
  if(location.hash==='#dev')console.info('[campus] Soda Hall crowns',nearby.length-before,'of',crowns.length);
}
