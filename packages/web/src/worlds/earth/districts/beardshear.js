import {box as solid} from '../../../mechanics/climb/solids.js';
// Beardshear Hall, Ames. Hand-shaped from independent legacy USGS Iowa
// statewide elevation tile 009849 (2007–10). Heights above local ground.
// Shape estimates only. No endorsement by USGS. The same triangles feed
// the artist height raster and the in-game roof contact surface.
const eave=17.65;
export function roofMesh(add){
  const quad=(a,b,c,d,t)=>{add(a,b,c,t);add(a,c,d,t)};
  const slate=0x606764,edge=0x92938a,stone=0xd8cbb1,copper=0x526c66;
  // Long hipped roof and two lower end slopes.
  const a=[4.35,eave,1.05],b=[35.95,eave,1.05],c=[35.95,eave,67.45],d=[4.35,eave,67.45];
  const n=[20.8,20.55,16.2],s=[20.8,20.55,52.5];
  add(a,n,b,slate);quad(a,d,s,n,slate);quad(b,n,s,c,slate);add(c,s,d,slate);
  function block(x,u,z,v,y,t){
    const a=[x,y,z],b=[u,y,z],c=[u,y,v],d=[x,y,v];
    quad(a,d,c,b,t);
    for(const [p,q] of [[a,b],[b,c],[c,d],[d,a]])quad(p,q,[q[0],eave,q[2]],[p[0],eave,p[2]],stone);
  }
  block(1.8,38.4,23.9,44.6,18.65,edge);
  block(5,37,26.9,42,21.9,stone);
  // Low transverse pediments meet the drum. Close their exposed ends.
  for(const [x,u] of [[1.8,17],[26,42.93]]){
    const g=i=>[[i,19.68,26.93],[i,22.92,34.25],[i,19.68,41.08]];
    const l=g(x),r=g(u);
    block(x,u,26.93,41.08,19.68,stone);
    quad(l[0],l[1],r[1],r[0],slate);quad(l[1],l[2],r[2],r[1],slate);
    add(...l,stone);add(r[2],r[1],r[0],stone);
  }
  const rings=[[9.8,18.45],[9.8,22.65],[8.05,23.35],[8.05,25.24],[6.48,25.36],[6.48,26.45],[5.6,28.18],[4,29.79],[2,30.66],[1.24,31.38],[0,32.05]];
  const p=(j,[r,h])=>[21.4+r*Math.cos(j*Math.PI/12),h,35.55+r*Math.sin(j*Math.PI/12)];
  for(let k=1;k<rings.length;k++)for(let j=0;j<24;j++){
    const a=p(j,rings[k-1]),b=p(j+1,rings[k-1]),c=p(j+1,rings[k]),d=p(j,rings[k]);
    const tint=k<=3?stone:k===4?edge:copper;
    add(a,d,b,tint);if(k<rings.length-1)add(b,d,c,tint);
  }
}

// Registration © OpenStreetMap contributors, way 33725619, ODbL.
// Architectural reference only: https://photostream.iastate.edu/photo/view/id/806
// and https://www.fpm.iastate.edu/maps/buildings/building.asp?id=13
// Openings, colours, stair rise and capital carving are visual estimates.
export function beardshear(data,frame,key){
  const [east,south]=frame.position(42.027233,-93.648072);
  const ox=east-52,oz=south+82,x=ox+20.8,z=oz+34.25;
  const replace=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(Math.hypot(h.x-x,h.z-z)>10)continue;
    if(h.campusArt||h.authored||h.model)return;
    const r=h.rim[0];
    if(r.every(([u,v])=>u>=ox&&u<=ox+44&&v>=oz&&v<=oz+69))replace.push(h);
  }
  if(!replace.some(h=>h.size>1400&&h.size<2700))return;
  const ring=[[4.45,1.17],[35.79,1.19],[35.72,12.67],[34.22,12.67],
    [34.21,23.34],[38.78,23.34],[38.27,44.29],[33.82,44.29],
    [33.81,55.7],[35.72,55.71],[35.7,67.36],[5.01,67.32],
    [5.02,56.15],[6.65,56.16],[6.67,44.62],[1.79,44.62],
    [1.81,23.88],[6.14,23.88],[6.15,12.13],[4.44,12.12]].map(([a,b])=>[ox+a,oz+b]);
  const size=ring.reduce((sum,[a,b],i)=>{
    const [u,v]=ring[(i+1)%ring.length];return sum+(a-x)*(v-z)-(b-z)*(u-x);
  },0)/2;
  for(const cell of data.cells.values())if(cell.houses.some(h=>replace.includes(h)))
    cell.houses=cell.houses.filter(h=>!replace.includes(h));
  const k=key(x,z);
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]});
  data.cells.get(k).houses.push({x,z,rim:[ring],size,name:'Beardshear Hall',height:eave,
    lift:0,tiered:true,shape:'flat',pitched:false,unknown:false,colour:0xd6cbb3,tile:0x606764,
    campusArt:{ox,oz,wall,roof,skyline,entryId:'isu-beardshear-east',approach:32,pitch:-.25}});
  data.cells.get(k).sites.push({kind:'monument',x,z,draw:stairs});
  // Visual reference only: Tony Webster, 2019, Commons photo 48661099857.
  // Approximate the asymmetric planting, retaining any mapped species.
  for(const [a,c,kind] of [[48.7,46.6,'pine_b'],[38,12,'shrub'],[38,16,'shrub'],[38,20,'shrub']]){
    const u=ox+a,v=oz+c;
    const part=data.cells.get(key(u,v));
    if(!part)continue;
    const prior=part.trees.find(([tx,tz])=>Math.hypot(u-tx,v-tz)<2.4);
    if(!prior)part.trees.push([u,v,'garden',kind]);
    else if(!prior[3]&&kind==='pine_b')prior[3]=kind;
  }
  if(!data.names.some(([name])=>name==='Beardshear Hall'))
    data.names.push(['Beardshear Hall',x,z,true,'building',undefined,[ring]]);
}

function skyline(b,top,triangle){
  const {ox,oz}=b.campusArt;
  const point=([x,y,z])=>[ox+x,top-eave+y,oz+z];
  roofMesh((a,c,d,tint)=>triangle(point(a),point(c),point(d),tint));
}

// Reuse triangles for the climbing envelope. Bin in plan to keep a
// contact query local to one roof element, even over the faceted dome.
function roof(b,cap,{tri}){
  const {ox,oz}=b.campusArt,base=cap-eave,bins=new Map();
  const xyz=([x,y,z])=>[ox+x,base+y,oz+z];
  roofMesh((p,q,r,t)=>{
    const [a,h,c]=p,dx=q[0]-a,dz=q[2]-c,ux=r[0]-a,uz=r[2]-c;
    const det=dx*uz-dz*ux;
    tri(xyz(p),xyz(det>0?r:q),xyz(det>0?q:r),t,true);
    if(Math.abs(det)<1e-8)return;
    const sample=(x,z)=>{
      const u=((x-a)*uz-(z-c)*ux)/det,v=((z-c)*dx-(x-a)*dz)/det;
      return u>=-1e-6&&v>=-1e-6&&u+v<=1.000001?base+h+u*(q[1]-h)+v*(r[1]-h):cap;
    };
    for(let i=Math.floor(Math.min(a,q[0],r[0])/4);i<=Math.floor(Math.max(a,q[0],r[0])/4);i++)
      for(let j=Math.floor(Math.min(c,q[2],r[2])/4);j<=Math.floor(Math.max(c,q[2],r[2])/4);j++){
        const k=i*32+j;
        if(!bins.has(k))bins.set(k,[]);
        bins.get(k).push(sample);
      }
  });
  // Cosmetic ribs only. Leave the measured roof and collision mesh intact.
  for(let j=0;j<24;j++){
    const angle=j*Math.PI/12;
    const rib=(r,h,k)=>[ox+21.4+r*Math.cos(angle)+k*Math.sin(angle),base+h,oz+35.55+r*Math.sin(angle)-k*Math.cos(angle)];
    let last=[6.53,26.49];
    for(const next of [[5.64,28.23],[4.03,29.84],[2,30.72],[1.24,31.44]]){
      const a=rib(...last,-.064),c=rib(...last,.064),d=rib(...next,.064),e=rib(...next,-.064);
      tri(a,c,d,0x74958a,true);tri(a,d,e,0x74958a,true);last=next;
    }
    tri(rib(.82,31.71,0),[ox+21.4+.82*Math.cos(angle+Math.PI/12),base+31.71,oz+35.55+.82*Math.sin(angle+Math.PI/12)],[ox+21.4,base+32.1,oz+35.55],0xd6c8a2,true);
  }
  return {x:ox+22.4,z:oz+34.2,w:20.7,d:33.3,yaw:0,top:base+32.05,height(x,z){
    x-=ox;z-=oz;
    let y=cap;
    for(const sample of bins.get(Math.floor(x/4)*32+Math.floor(z/4))||[])y=Math.max(y,sample(x,z));
    return y;
  }};
}

function wall(b,{i,x,z,u,v,l,base,box,quad,signs}){
  const dx=(u-x)/l,dz=(v-z)/l,yaw=Math.atan2(-dz,dx);
  const p=(s,h,r)=>[x+dx*s+dz*r,base+h,z+dz*s-dx*r];
  const bar=(s,h,r,w,t,d,col)=>box(...p(s,h,r),w,t,d,yaw,col);
  function panel(s,h,r,w,t,col){
    const a=s-w/2,k=s+w/2,m=h-t/2,n=h+t/2;
    quad(p(a,n,r),p(k,n,r),p(k,m,r),p(a,m,r),col);
  }
  const stone=0xded2b9,light=0xeee3c9,ash=0xb4a790,iron=0x374345;
  const mid=l/2;
  panel(mid,1.3,.04,l,4.4,ash);
  for(const y of [3.55,15.8,17.32])bar(mid,y,.1,l,.32,.48,light);
  if(l<3)return;
  const front=i===5,back=i===15;
  if(!front&&!back){
    const n=Math.max(1,Math.round(l/3.55)),pitch=l/n;
    for(let j=0;j<n;j++){
      const s=(j+.5)*pitch,w=Math.min(2.52,pitch*.76);
      for(const [h,t] of [[1.97,1.76],[6.33,3.46],[11.98,3.46]]){
        panel(s,h,.084,w+.29,t+.28,0x857f73);
        panel(s,h,.11,w,t,(j+i)%2?0x415565:0x4e6271);
        panel(s,h,.136,.22,t+.08,stone);
        if(t>2)for(const dir of [-1,1])panel(s+dir*w*.27,h,.14,.042,t,ash);
        panel(s,h+t*.14,.15,w,.09,stone);
        panel(s,h-t/2-.14,.14,w+.48,.19,light);
      }
      if(j)bar(j*pitch,9.7,.065,.39,11.8,.27,stone);
    }
    return;
  }
  const reach=front?3.55:.72;
  panel(mid,9.6,.09,13.97,12.1,0x837665);
  for(let j=-1;j<=1;j++){
    const s=mid+j*4.35;
    panel(s,5.85,.12,2.95,5.05,iron);
    for(const dir of [-1,1]){
      bar(s+dir*.68,5.32,.18,1.25,3.62,.24,0x743c31);
      panel(s+dir*.68,5.82,.326,1,2.15,0x405260);
    }
    panel(s,12.08,.12,2.8,5,0x405260);
    panel(s,12.08,.14,.12,5,stone);
    panel(s,13.04,.15,2.8,.1,stone);
  }
  for(let j=0;j<4;j++){
    const s=mid+(j-1.5)*3.94;
    for(let k=0;k<12;k++){
      const shaft=(m,h,r)=>p(s+r*Math.sin(m*Math.PI/6),h,reach+r*Math.cos(m*Math.PI/6));
      quad(shaft(k,4.28,.68),shaft(k+1,4.28,.54),shaft(k+1,15.28,.56),shaft(k,15.28,.44),k%2?stone:light);
    }
    for(const [y,w,t] of [[3.83,1.65,.62],[4.22,1.19,.21],[15.22,1.08,.28],[15.56,1.77,.45]])
      bar(s,y,reach,w,t,w,light);
    for(const dir of [-1,1]){
      bar(s+dir*.55,15.46,reach+.62,.32,.44,.34,ash);
      bar(s+dir*.55,15.58,reach+.78,.2,.2,.09,light);
    }
  }
  bar(mid,16.66,reach/2,14.53,1.77,reach+1.4,stone);
  bar(mid,17.58,reach/2,14.96,.28,reach+1.83,light);
  if(!front)return;
  for(let j=-13;j<=13;j++)bar(mid+j*.5,17.89,4.39,.24,.29,.23,stone);
  for(const dir of [-1,1]){
    const point=(j,y)=>p(mid+dir*j,y,4.59);
    quad(point(0,22.86),point(7.02,19.72),point(7.02,19.48),point(0,22.55),light);
  }
  const [a,,c]=p(mid,0,0);
  b.doors.push({x:a,z:c,normal:Math.atan2(dz,-dx),length:2.9,primary:true});
  signs.push({name:'IOWA STATE UNIVERSITY',engraved:true,theme:{tint:'#ded2b9'},
    front:{a,c,nx:dz,nz:-dx,l:10.8},plaque:base+16.65,letterHeight:.82,projection:reach+.72});
}

function stairs({x,z},ground,{box,quad},store,offset){
  const floor=ground(x,z)+3.55;
  const yaw=Math.atan2(-20.95,-.51),dx=Math.cos(yaw),dz=-Math.sin(yaw);
  const east=x+17.725,south=z-.435;
  const pos=(s,r)=>[east+s*dx+dz*r,south+s*dz-dx*r];
  const count=20,run=.505,landing=4.44;
  const low=ground(...pos(0,landing+count*run));
  function slab(s,r,w,d,top,tint){
    const [a,c]=pos(s,r),bottom=Math.min(top-.18,ground(a,c)-.58);
    box(a,(top+bottom)/2,c,w,top-bottom,d,yaw,tint);
    if(store)store.add(solid(offset.x+a,offset.z+c,w/2,d/2,yaw,-Infinity,offset.y+top,'roof'));
  }
  slab(0,landing/2,14.4,landing,floor,0xb4a790);
  for(const s of [-2.28,2.28]){
    const pt=(j,d)=>{const [a,c]=pos(s,landing+j*run);return [a,floor+(low-floor)*j/count+d,c]};
    for(let j=0;j<=count;j+=4)box(...pt(j,.43),.065,1.06,.065,yaw,0x343839);
    quad(pt(0,.87),pt(0,.97),pt(count,.97),pt(count,.87),0x343839);
  }
  for(let j=0;j<count;j++){
    const y=floor+(low-floor)*(j+1)/count;
    slab(0,landing+(j+.5)*run,13.72,run,y,j%2?0xded2b9:0xeae1cd);
    if(j%4===0)for(const dir of [-1,1])
      slab(dir*7.13,landing+(j+2)*run,.56,4*run,y+.68,0xded2b9);
  }
}
