// KICC Court Yard. East/south metres from nairobi-kicc, OpenFreeMap
// 20261227 and KICC's courtyard views. The statue and water stay separate.
const origin=[-1.28978093,36.82255797];
const verge=[[0,0],[-6,-14],[-11,-26],[-16,-40],[-16,-50],[-12,-63],
  [-13,-72],[-20,-82],[-24,-92],[-24,-103],[-19,-115]];
// The existing forecourt service surface continues round the amphitheatre.
const lead=[[-16,-118.4],[-5,-123.9],[8,-130.2],[20,-136.2]];
const axis=[-17,-219],cos=1/Math.hypot(1,.49),sin=cos*.49;
const court=(d,w=0)=>[axis[0]+d*sin+w*cos,axis[1]+d*cos-w*sin];

// Installed from drawBlock. Geometry and contacts belong to one streamed
// cell, including at negative boundaries. No mutation of the road network.
export function kiccApproach(frame,key,cell,roads,ground,kit,select,post){
  if(frame.home||!key||!(cell>0))return;
  const [cx,cz]=frame.position(...origin);
  if(Math.max(Math.abs(cx),Math.abs(cz))>14000)return;
  const [i,j]=key.split(',').map(Number);
  if(!Number.isFinite(i+j))return;
  const left=i*cell-cx,top=j*cell-cz;
  if(left>34||top>4||left+cell< -33||top+cell< -208)return;
  function owns([x,z]){
    return x>=left&&x<left+cell&&z>=top&&z<top+cell;
  }
  function point([u,v],h){
    const x=cx+u,z=cz+v;
    return [x,ground(x,z)+h,z];
  }
  function dry([u,v]){
    const x=cx+u,z=cz+v;
    return roads.surface(x,z)!=='water'&&!roads.fishingWater(x,z,true);
  }
  function panel(a,b,c,d,color,h=.044){
    const mid=[(a[0]+c[0])/2,(a[1]+c[1])/2];
    if(!owns(mid)||!dry(mid))return;
    const p=[a,b,c,d].map(q=>point(q,h));
    if(p.some(v=>!Number.isFinite(v[1])||v[1]<=-96||Math.abs(v[1]-p[0][1])>.58))return;
    select(cx+mid[0],cz+mid[1]);
    kit.quad(p[0],p[1],p[2],p[3],color);
  }
  // Share cross sections at each change in heading to avoid open seams.
  function walk(line,width){
    const edges=line.map(([x,z],n)=>{
      const a=line[Math.max(0,n-1)],b=line[Math.min(n+1,line.length-1)];
      const dx=b[0]-a[0],dz=b[1]-a[1],k=width/Math.hypot(dx,dz);
      return [[x+dz*k,z-dx*k],[x-dz*k,z+dx*k]];
    });
    for(let n=1;n<edges.length;n++){
      const steps=Math.ceil(Math.hypot(line[n][0]-line[n-1][0],line[n][1]-line[n-1][1])/1.6);
      const mix=(a,b,t)=>a.map((x,k)=>x+(b[k]-x)*t);
      const at=(t,w)=>mix(mix(edges[n-1][0],edges[n][0],t),mix(edges[n-1][1],edges[n][1],t),w);
      for(let s=0;s<steps;s++){
        const a=s/steps,b=(s+1)/steps;
        for(const [l,r,c] of [[0,.09,'#c3b398'],[.09,.91,s%2?'#ab9b86':'#ad9e89'],[.91,1,'#c3b398']])
          panel(at(a,l),at(a,r),at(b,r),at(b,l),c);
      }
    }
  }
  walk(verge.slice(0,2),1.04);
  walk(verge.slice(2),1.04);
  walk(lead,.78);
  // Paired pools flank a buff and cream lozenge walk. Keep both service
  // crossings, the octagonal basin and its bronze clear of new geometry.
  for(let d=18;d<89;d++){
    if(d>=40&&d<49)continue;
    panel(court(d,-3.1),court(d+1,-3.1),court(d+1,3.1),court(d,3.1),d%2?'#a27a58':'#98704f');
    for(let w=-2.5;w<=2.5;w++){
      const t=d+.5;
      panel(court(t,w-.16),court(t+.16,w),court(t,w+.16),court(t-.16,w),'#ecdbb4',.055);
    }
  }
  // Clipped golden dewdrop on the two pool margins. Use the shared
  // foliage mesh without claiming a surveyed Journal specimen.
  for(const side of [-1,1]){
    for(let n=0;n<21;n++){
      const d=58+n*1.17,w=side*3.48,q=court(d,w);
      if(!owns(q)||!dry(q))continue;
      const [x,y,z]=point(q,0);
      if(!Number.isFinite(y)||y<=-96)continue;
      select(x,z);
      kit.put('bush',x,y-.05,z,n*.73,.39,.53,.39,n%3?'#acba45':'#93a63a',undefined,false,true);
      if(n%4)continue;
      kit.box(x,y+3.08,z,.065,6.16,.065,0,'#a7acaa');
      kit.box(x,y+.12,z,.19,.24,.19,0,'#777870');
      post(x,y,z);
    }
  }
}
