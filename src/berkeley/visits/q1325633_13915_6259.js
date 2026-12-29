// Mansu Hill, Pyongyang. Static architectural study, local +Z down the approach.
// OSM 425992659, 425992663, 425992671/2, 355478071. Elevation details
// estimated from Commons DPRK - (40247907324).png. No photographic textures.
import * as T from 'three';
import {chollimaBronze} from './chollimaBronze.js';
import {mapGarden} from './youthParkWalk.js';
import {courtMap} from './osm10663897492_13916_6259.js';
import {buildDistrict} from './mansuDistrict.js';
import {theatrePlanting} from './theatrePlanting.js';
import {mansuPaths} from './mansuPaths.js';
import {court,outline,terrace} from './chollimaCourt.js';
import {box} from '../../climb/solids.js';
const yaw=Math.atan2(.975,.222),c=Math.cos(yaw),s=Math.sin(yaw);
const world=([x,z])=>[c*x+s*z,c*z-s*x];
const museum=[[-132,-65],[-132,-157],[-56,-157],[-56,-136],[74,-136],[74,-105],[85,-105],[85,-41],[-95,-41],[-95,-65]];
export default {rings:[museum.map(world),outline]};
// OFM 14/13915/6259. Path 2309387162 connects the service crossing
// to plaza 267567482. Counts and intermediate landing are estimates.
// Each strip carries its far edge and finished top, shared by arrival,
// collision and masonry. Keep the original Popular pose above the flight.
const descent=[[74.2,.09]];
for(let i=1;i<=12;i++)descent.push([74.2+i*.34,.09-i*.16]);
descent.push([80.2,-1.83]);
for(let i=1;i<=12;i++)descent.push([80.2+i*.34,-1.83-i*.16]);
const plazaTop=-3.75,plazaEnd=138;
const onApproach=(x,z)=>Math.abs(x+2)<(z<84.28?58:54.5)&&z>=60.8&&z<=plazaEnd;

// Sungri Street ascent. Mapped polygons 2309387232, 55072263,
// 2309387242, 2309387222 and 3554239282. Total fall estimated
// from Terrarium. Risers and landings distribute that drop evenly.
const hillRows=[];
function flight(from,to,runs,count,pause){
  const length=(to-from-(runs-1)*pause)/(runs*count);
  let z=from;
  for(let i=0;i<runs;i++){
    if(i){hillRows.push([z,z+pause,hillRows.at(-1)[2]]);z+=pause}
    for(let j=0;j<count;j++){
      const top=(hillRows.at(-1)?.[2]??plazaTop)-.16;
      hillRows.push([z,z+length,top]);z+=length;
    }
  }
  hillRows.at(-1)[1]=to;
}
flight(138,156,3,14,1.86);
const gardenTop=hillRows.at(-1)[2];
hillRows.push([156,179,gardenTop]);
flight(179,253,10,12,1.6);
flight(253,263,2,11,1.2);
function stairLevel(x,z){
  if(z<138||z>263||Math.abs(x+3.5)>(z>=156&&z<179?38:23))return;
  let lo=0,hi=hillRows.length-1;
  while(lo<hi){
    const mid=(lo+hi)>>1;
    if(z<hillRows[mid][1])hi=mid;
    else lo=mid+1;
  }
  return hillRows[lo][2];
}

// Leave the protected pedestal and the side processions to their barriers.
const deck=1.6;
const tread=i=>deck-(i+1)*.14;
export function courtSurface(e,n){
  const x=e*c-n*s,z=e*s+n*c;
  if(z>plazaEnd){
    if(z<156&&Math.abs(Math.abs(x+3.5)-29)<6)return stairLevel(-3.5,z)+.08;
    return stairLevel(x,z);
  }
  if(onApproach(x,z))return descent.find(row=>z<row[0])?.[1]??plazaTop;
  if(Math.abs(x)>42||z<5.8||z>=60.8)return;
  if(z<=56)return deck;

  return tread(Math.min(9,Math.floor((z-56)/.48)));
}

export function covers(b,u,v,node){
  const e=b.x-u,n=b.z-v,x=e*c-n*s,z=e*s+n*c;
  if(terrace(e,n,true)||node.userData.district.covers(e,n))return true;
  return x<85&&x>-132&&z<-41&&z>-157&&(x>=-95||z<-65)&&(x<-56||z>-136)&&(x<74||z>-105);
}
export function walkMap(ctx,x,z){
  courtMap(ctx,x,z);
  mapGarden(ctx,x,z);
  ctx.save();ctx.translate(x,z);ctx.rotate(-yaw);
  for(const [width,points] of southWays){
    ctx.strokeStyle=width>6?'#99958c':'#b8ae9b';ctx.lineWidth=width;
    ctx.beginPath();ctx.moveTo(...points[0]);
    for(const point of points.slice(1))ctx.lineTo(...point);
    ctx.stroke();
  }
  ctx.fillStyle='#d3c6b1';
  ctx.fillRect(-26.5,138,46,125);ctx.fillRect(-41.5,156,76,23);
  ctx.fillStyle='#628353';ctx.fillRect(-10.5,179,14,74);
  for(const u of [-35,23])ctx.fillRect(u,162.7,5,10.6);
  ctx.fillStyle='#a59481';
  for(const [a,b] of hillRows)if(b-a>1&&a!==156){
    if(a>179&&a<253)for(const u of [-26.5,3.5])ctx.fillRect(u,a,16,b-a);
    else ctx.fillRect(-26.5,a,46,b-a);
  }
  ctx.restore();
  ctx.save();ctx.translate(x+1340.5,z+723);ctx.rotate(.221);
  ctx.fillStyle='#654c2c';ctx.fillRect(-34.2,4.75,2.55,3.3);
  ctx.fillStyle='#ffda4a';ctx.fillRect(-33.92,5.03,2,2.74);
  ctx.restore();
}
// The level stair foot meets diagonal footway 540395240. Sample
// each triangle from the streamed hill so it follows the street grade.
const sidewalk=x=>285.7-.91*x;
function streetFan(ground,coarse){
  const cols=coarse?23:46,rows=coarse?24:48;
  const xyz=[],uv=[],index=[];
  for(let i=0;i<=cols;i++){
    const x=-26.5+46*i/cols;
    for(let j=0;j<=rows;j++){
      const z=263+(sidewalk(x)-263)*j/rows,[e,n]=world([x,z]);
      xyz.push(e,ground(e,n)+.064,n);uv.push(x/8,z/8);
      if(i&&j){
        const k=i*(rows+1)+j;
        index.push(k-rows-2,k-rows-1,k,k-rows-2,k,k-1);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(index);geo.computeVertexNormals();
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const pen=canvas.getContext('2d');
  pen.fillStyle='#a79d8d';pen.fillRect(0,0,256,256);
  for(let i=0;i<16;i++)for(let j=-1;j<8;j++){
    pen.fillStyle=['#c7bfaf','#c4bcac','#c8c1b4'][(i*7+j+1)%3];
    pen.fillRect(j*32+(i%2)*16,i*16,31,15);
  }
  const map=new T.CanvasTexture(canvas);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshLambertMaterial({map,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  mat.addEventListener('dispose',()=>map.dispose());
  const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true;return mesh;
}
// Southern walk to Sonmun Street and fork to the stair landing.
// OFM 267565400 and 267566622. The grey surface and pale trim are
// visible from above. Widths, paving joints and individual trees estimated.
const southWays=[
  [8.15,[[-56.5,100.4],[-219,97.88]]],
  [4.45,[[-109.25,99.58],[-109.7,109.63],[-107.23,120.49],[-103.36,129.12],
    [-96.72,139.5],[-74.85,164.49],[-68.43,169.69],[-52.7,175.6],[-41.5,175.6]]]
];
function onSouthWalk(x,z){
  if(x< -220||x> -40||z<92||z>179)return false;
  for(const [width,points] of southWays)for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[p,q]=points[j],dx=p-a,dz=q-b;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    if((x-a-t*dx)**2+(z-b-t*dz)**2<(width*.5+.46)**2)return true;
  }
  return false;
}
function southWalk(ground,coarse){
  const pos=[],rgb=[],idx=[],color=new T.Color();
  for(const [width,points] of southWays){
    const angles=points.slice(1).map(([x,z],i)=>Math.atan2(z-points[i][1],x-points[i][0]));
    const edge=points.map(([x,z],i)=>{
      const a=angles[i-1]??angles[0],b=angles[i]??a;
      const k=1/(1+Math.cos(a-b));
      return [x,z,-k*(Math.sin(a)+Math.sin(b)),k*(Math.cos(a)+Math.cos(b))];
    });
    for(let j=1;j<edge.length;j++){
      const [x,z,n,m]=edge[j-1],[p,q,u,v]=edge[j],length=Math.hypot(p-x,q-z);
      const count=Math.ceil(length/(width>6?(coarse?1.7:.95):(coarse?1:.55)));
      function band(low,high,cols,dy,tone,skip){
        const start=pos.length/3;
        for(let i=0;i<=count;i++){
          const t=i/count;
          for(let h=0;h<=cols;h++){
            const d=low+(high-low)*h/cols,px=x+(p-x)*t+d*(n+(u-n)*t),pz=z+(q-z)*t+d*(m+(v-m)*t);
            const [e,r]=world([px,pz]);
            const y=ground(e,r),join=width>6?Math.max(0,(px+61.5)/5):Math.max(0,(px+49.5)/8);
            // The legacy footway spans the hillside with broader triangles.
            // Feather extra clearance into the diagonal, away from both joins.
            const lift=width>6?0:.064*Math.min(1,Math.max(0,(pz-105)/12),Math.max(0,(-px-50)/10));
            pos.push(e,y+dy+lift+join*((width>6?plazaTop:gardenTop)+.014-y-.1),r);
            color.setHex(tone).multiplyScalar(.98+.02*Math.sin(17*i+3*h));
            rgb.push(color.r,color.g,color.b);
            if(i&&h&&!(skip&&skip(px,pz))){
              const k=start+i*(cols+1)+h;
              idx.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1);
            }
          }
        }
      }
      const w=width/2;
      band(-w,w,Math.ceil(width),width>6?.10:.108,width>6?0x858482:0xada99e);
      for(const d of [-w,w]){
        band(d-.13,d+.13,1,.136,0xd9d4c7,(px,pz)=>width>6?(d<0&&px> -112.6&&px< -107)||(d>0&&px> -136&&px< -122):pz<104);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(idx);geo.computeVertexNormals();
  const path=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
  path.receiveShadow=true;return path;
}
export function paved(e,n,node){
  const x=e*c-n*s,z=e*s+n*c;
  if(onSouthWalk(x,z))return true;
  if(z>=263&&Math.abs(x+3.5)<23&&z<=sidewalk(x))return true;
  return terrace(e,n)||node.userData.district.paved(e,n)||onApproach(e*c-n*s,e*s+n*c)||stairLevel(e*c-n*s,e*s+n*c)!=null||Math.abs(e*c-n*s)<56&&e*s+n*c>-42&&e*s+n*c<60.8}
export function contacts(plan,solids,origin,u,v,floor,node,district){
  const hill=node.userData.north;
  const ground=(e,n)=>district.outer.height(u+e,v+n)-floor;
  node.userData.district.place(ground,solids,origin,u,v,floor);
  const h=hill.court.place(ground,solids,origin,u,v,floor);
  const stamp=[ground(11,-183),ground(31,-147),ground(-16,-200),ground(22,-126),ground(116,-52),ground(108,99),ground(284,84),ground(263,51),ground(69,150),ground(52,221),ground(143,115),h].join('/');
  if(hill.stamp!==stamp){
    hill.stamp=stamp;
    if(hill.paths){
      hill.paths.removeFromParent();
      hill.paths.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});
    }
    hill.paths=mansuPaths(T,ground,hill.coarse);
    // Sample the flanking woods on each grade revision. Individual
    // crowns estimated inside buffered mapped woodland off footpaths.
    const grove=new T.Group();
    theatrePlanting(T,grove,hill.coarse,(tree,bush,rand)=>{
      const trunks=[[-97,121],[78,70],[-75,138],[-80,120],[-87,132],[-73,127],[59,112],[-91,117],[58,132],[80,86],[85,65],[70,81],[-67,133],[84,75],[-101,79],[59,123],[71,92],[-73,118],[-101,88],[-103,71],[-83,139],[60,140],[-94,129],[-86,124],[-101,141],[76,77],[-108,79],[-148,130],[-187,153],[-142,59],[-110,141],[-124,118],[-182,135],[-149,85],[-176,130],[-157,85],[-109,91],[-135,69],[-163,139],[-149,109],[-178,61],[-187,123],[-133,145],[-162,67],[-191,140],[-159,120],[-202,120],[-189,133],[-115,114],[-199,128],[-180,158],[-149,74],[-141,158],[-153,57],[-177,110],[-174,72],[-114,64],[-138,137],[-195,147],[-184,142],[-160,75],[-165,87],[-104,154],[-166,158],[-174,82],[-150,142],[-116,136],[-156,113],[-144,67],[-142,80],[-168,63],[-190,88],[-130,112],[-158,127],[-165,116],[-146,121],[-128,71],[-174,120],[-196,111],[-135,117],[-118,77],[-140,144],[-201,137],[-167,77],[-180,87],[-197,155],[-189,110],[-118,70],[-156,137],[-173,90],[-117,146],[-96,158],[-160,58],[-180,78],[-111,157],[-194,82],[-134,130],[-164,150],[-184,116],[-122,111],[-121,155],[-140,110],[-172,57],[-130,136],[-183,54],[-168,133],[-180,68],[-121,63],[-138,124],[-155,67],[-98,149],[-110,132],[-203,144],[-157,144],[-115,84],[-198,89],[-110,72],[-88,158],[-127,126],[-150,158],[-194,123],[-133,77],[-168,126],[-164,109],[-106,147],[-137,54],[-143,89],[-178,148],[-187,80]];
      for(const point of trunks){
        const [x,z]=world(point);
        tree(x,ground(x,z)-.21,z,7.2+rand()*5.9,rand()<.39);
        if(rand()<.7)bush(x+1,ground(x+1,z)-.08,z,1+rand()*.64);
      }
    });
    hill.paths.add(grove,southWalk(ground,hill.coarse),streetFan(ground,hill.coarse));
    hill.root.add(hill.paths);
  }
  node.userData.stations=[
    {id:'pyongyang-liberation-tower',group:node,x:u+507.9,z:v-324.2,radius:12,
      view:[u+505,v-299.4],viewBase:floor+ground(507.9,-324.2)},
    {id:'pyongyang-mansudae',group:node,x:u,z:v,radius:12,view:[u+61.7,v-11.1],viewBase:floor},
    {id:'pyongyang-chollima',group:node,x:u-6.1,z:v-236.5,radius:10,view:[u+36.4,v-177],viewBase:floor+h}
  ];
  for(const [x,z,w,d,h] of node.userData.blocks){
    const [e,n]=world([x,z]);
    solids.add(box(origin.x+u+e,origin.z+v+n,w/2,d/2,yaw,-Infinity,origin.y+floor+h,'wall',{noGrip:true}));
  }
}
export function sculpt(plan,coarse){
  const group=new T.Group(),blocks=group.userData.blocks=[];
  group.rotation.y=yaw;
  // The north walk uses the original earth axes. Rebase at the museum
  // with the rest of the site, sampling the actual hillside under each bed.
  const root=new T.Group();root.rotation.y=-yaw;group.add(root);
  group.userData.district=buildDistrict(root,coarse);
  group.userData.mapAt=(e,n,h)=>group.userData.district.mapAt?.(e,n,h);
  group.userData.animateHall=(x,z)=>group.userData.district.follow?.(x-group.position.x,z-group.position.z);
  group.userData.surveyRings=plan.rings.concat(group.userData.district.rings);
  const hill=court(chollimaBronze(T,coarse));
  root.add(hill.root);
  group.userData.north={root,court:hill,coarse};
  const points=[],normals=[],colors=[],indices=[],V=T.Vector3;
  function add(g,tint){
    const offset=points.length/3,rgb=new T.Color(tint);
    points.push(...g.attributes.position.array);
    normals.push(...g.attributes.normal.array);
    for(let i=0;i<g.attributes.position.count;i++)colors.push(rgb.r,rgb.g,rgb.b);
    if(g.index)for(const i of g.index.array)indices.push(i+offset);
    else for(let i=offset;i<points.length/3;i++)indices.push(i);
    g.dispose();
  }
  function slab(x,y,z,w,h,d,col){add(new T.BoxGeometry(w,h,d).translate(x,y,z),col)}
  function oval(x,y,z,w,h,d,col,n=coarse?10:16){
    add(new T.SphereGeometry(1,n,Math.max(5,n/2)).scale(w,h,d).translate(x,y,z),col);
  }
  function stem(a,b,r,t,col,n=10){
    const p=new V(...a),q=new V(...b),mid=p.clone().lerp(q,.5);
    const g=new T.CylinderGeometry(t,r,p.distanceTo(q),n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),q.sub(p).normalize()));
    add(g.translate(mid.x,mid.y,mid.z),col);
  }
  function skin(rows,col,n=coarse?16:32){
    const g=new T.BufferGeometry(),p=[],idx=[];
    for(const [x,y,z,w,d,fold=0] of rows){
      for(let i=0;i<n;i++){
        const a=i*2*Math.PI/n,f=1+fold*Math.cos(6*a);
        p.push(x+w*f*Math.sin(a),y,z+d*f*Math.cos(a));
      }
    }
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){
      const a=j*n+i,b=j*n+(i+1)%n;
      idx.push(a,b,a+n,b,b+n,a+n);
    }
    for(let i=1,k=n*(rows.length-1);i<n-1;i++)idx.push(0,i+1,i,k,k+i,k+i+1);
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();add(g,col);
  }
  const pale=0xe1dcd4,shade=0xafa99f,bronze=0xa76a3e,edge=0xc18a56,dark=0x69432e;
  const axis=-1.8;
  // Lower apron, ten shallow risers, upper court.
  slab(0,-.25,7.4,112,.68,106.8,0x98938e);
  slab(0,.68,7,112,1.84,98,0xc1bbb2);
  blocks.push([0,7,112,98,deck]);
  for(let i=0;i<10;i++){
    const z=56.24+i*.48,h=tread(i);
    slab(0,h/2,z,112,h,.48,i%2?pale:0xd6d0c6);blocks.push([0,z,112,.48,h]);
  }
  // Staggered rectangular paving visible in Mauricio Moreno's 5 March
  // 2018 view. Repeat a small, seeded granite study across each level.
  function pavement(z,depth,y,upper,x=0,width=112){
    const tile=document.createElement('canvas');tile.width=tile.height=512;
    const brush=tile.getContext('2d');
    let state=upper?3021:2407;
    const noise=()=>((state=state*16807%2147483647)/2147483647);
    brush.fillStyle=upper?'#a49e94':'#6d6863';brush.fillRect(0,0,512,512);
    for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
      const x=i*64+(j%2)*32,t=j*32,b=(upper?194:146)+Math.floor(14*noise());
      brush.fillStyle='rgb('+b+','+(b-5)+','+(b-11)+')';
      brush.fillRect(x+1,t+1,63,31);
      brush.fillStyle='#fff7df40';brush.fillRect(x+1,t+1,63,1);
    }
    const pixels=brush.getImageData(0,0,512,512);
    for(let i=0;i<pixels.data.length;i+=4){
      const v=16*(noise()-.5);
      for(let k=0;k<3;k++)pixels.data[i+k]+=v;
    }
    brush.putImageData(pixels,0,0);
    const map=new T.CanvasTexture(tile);
    map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
    map.repeat.set(width/8,depth/8);map.anisotropy=4;
    // Bias the granite finish over its support and the streamed plaza
    // mesh when both round to the same depth in the flight camera.
    const mat=new T.MeshPhongMaterial({map,specular:0x171513,shininess:18,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
    mat.addEventListener('dispose',()=>map.dispose());
    const face=new T.Mesh(new T.PlaneGeometry(width,depth),mat);
    face.rotation.x=-Math.PI/2;face.position.set(x,y,z);face.receiveShadow=true;group.add(face);
  }
  pavement(7,98,deck+.014,true);
  let start=60.8;
  for(const [end,h] of [...descent,[plazaEnd,plazaTop]]){
    const z=(start+end)/2,d=end-start,w=end===plazaEnd?109:116;
    slab(-2,(h-6)/2,z,w,h+6,d,0xb6afa4);
    blocks.push([-2,z,w,d,h]);
    if(d>1)pavement(z,d,h+.014,false,-2,w);
    else{
      slab(-2,h-.021,end-.006,w,.042,.014,0x857f75);
      if(!coarse)for(let j=-18;j<=18;j++)
        slab(-2+j*3+(Math.round(h*6.25)%2)*1.5,h+.002,z,.014,.004,d,0x928a80);
    }
    start=end;
  }
  // Split pale stone around the central planted strip. A common stair
  // contact per row keeps the planting edges free from invisible walls.
  for(const [a,b,h] of hillRows){
    const d=b-a,z=(a+b)/2,w=a===156?76:46;
    const twin=z>=179&&z<253;
    blocks.push([-3.5,z,w,d,h]);
    slab(-3.5,h-2.325,z,w,4.35,d-.02,0xb9b3a8);
    if(a===156){slab(-3.5,h-.075,z,w,.15,d,shade);pavement(z,d,h+.014,true,-3.5,w);continue}
    for(const x of twin?[-18.5,11.5]:[-3.5]){
      const width=twin?16:46;
      slab(x,h-.085,z,width,.17,d,d>1?0xc8c0b5:0xd8d3c8);
      slab(x,h-.025,b-.008,width,.043,.04,0xafa494);
      if(!coarse){
        const joints=twin?3:9;
        for(let i=-joints;i<=joints;i++)
          slab(x+i*2.35+(Math.round(h/.16)%2)*.55,h+.002,z,.014,.004,d,0x968f86);
      }
    }
    if(twin){
      slab(-3.5,h-.054,z,14,.252,d,z<182||z>244?0x897561:0x344e39);
      for(const x of [-10.4,3.4])slab(x,h+.054,z,.2,.108,d,pale);
    }
  }
  // Paired rectangular lawns at the landing and the smaller panels
  // beside the upper stair, visible from above. Plant varieties estimated.
  const planting=new T.Group();group.add(planting);
  theatrePlanting(T,planting,coarse,(tree,bush,rand)=>{
    for(const side of [-1,1]){
      const center=-3.5+side*29;
      slab(center,gardenTop+.035,168,5,.07,10.6,0x797555);
      for(const offset of [-2.5,2.5])slab(center+offset,gardenTop+.06,168,.16,.12,10.6,pale);
      for(const z of [162.7,173.3])slab(center,gardenTop+.06,z,5,.12,.16,pale);
      tree(center,gardenTop,168,6.8,false);
      for(const z of [165,171])bush(center,gardenTop,z,1.18);
      for(const [a,b,h] of hillRows){
        if(a>=156)break;
        const z=(a+b)/2;
        slab(center,h-2.2,z,12,4.48,b-a,0x42593d);
        blocks.push([center,z,12,b-a,h+.08]);
        if(z>141&&z<145||z>148&&z<152)
          slab(center,h+.094,z,8.4,.028,b-a,0x8f7e69);
        for(const offset of [-5.86,5.86])slab(center+offset,h+.06,z,.28,.12,b-a,shade);
      }
      for(const z of [140,146.5,153.7])for(let i=-4;i<=4;i++)
        bush(center+i*1.14,stairLevel(-3.5,z),z,.62+.18*rand());
    }
    for(let i=0;i<35;i++){
      const z=183+i*1.74,h=stairLevel(-3.5,z);
      for(const x of [-9.5,2.5])bush(x,h+.04,z,.81+.17*rand());
      if(!coarse&&i%2===0)for(const x of [-6.6,-3.5,-.4])bush(x,h,z,.63+.24*rand());
    }
  });
  for(let i=0;i<10;i++){
    const z=56.24+i*.48,h=tread(i);
    slab(0,h-.017,z+.238,112,.034,.018,0xafa79b);
    if(!coarse)for(let j=-18;j<=18;j++)slab(j*3+(i%2)*1.5,h+.002,z,.014,.004,.48,0xaaa499);
  }
  for(const [w,d,h,y,col] of [[26,13,.45,0,pale],[25,12,.95,.45,0xd6cfc7],[24.8,11.9,.18,1.4,pale]]){
    slab(axis,deck+y+h/2,-1.5,w,h,d,col);
  }
  blocks.push([axis,-1.5,26,13,Infinity]);
  for(let i=-5;i<=5;i++)slab(axis+i*2.1,deck+.93,4.51,.018,.94,.02,shade);
  for(let i=0;i<36;i++){
    const x=axis+Math.sin(i*17)*4,z=5.15+(i%3)*.16;
    stem([x-.3,deck+.04,z+.21],[x,deck+.14,z],.025,.065,0x435638,6);
    oval(x,deck+.15,z,.13,.105,.14,[0xad202a,0xefcfb8,0xca3640][i%3],6);
  }
  // Two independent stationary castings. Profile rings give the coats
  // separate hems, shoulders and collars, with relief on the front.
  function casting(x,long){
    const h=deck+2.18,z=-1.5;
    slab(x,h-.30,z,8.9,.60,6,0xad8154);
    const ell=(u,v,w,...rest)=>oval(x+u,h+v,z+w,...rest);
    const pt=([u,v,w])=>[x+u,h+v,z+w];
    const line=(a,b,...rest)=>stem(pt(a),pt(b),...rest);
    const form=(rows,col)=>skin(rows.map(([u,v,w,...r])=>[...pt([u,v,w]),...r]),col);
    // Draped fabric follows cross sections, with alternating tension
    // and loose folds. Open outer layers turn back at the lapels.
    function drape(rows,gap,col,wrinkle=.04){
      const g=new T.BufferGeometry(),p=[],idx=[],n=coarse?36:72;
      const curves=rows[0].map((_,i)=>new T.SplineCurve(rows.map((r,j)=>new T.Vector2(j,r[i]))));
      const count=rows.length*4;
      for(let j=0;j<=count;j++){
        const [u,y,v,w,d]=curves.map(q=>q.getPoint(j/count).y),a0=gap(y);
        for(let i=0;i<=n;i++){
          const a=a0+(Math.PI-a0)*2*i/n;
          const f=1+wrinkle*(Math.cos(8*a+.27*y)+.55*Math.sin(13*a-.46*y)+.5*Math.sin(5*y+2*Math.sin(3*a)));
          p.push(x+u+w*f*Math.sin(a),h+y+.045*Math.cos(5*a+y),z+v+d*f*Math.cos(a));
          const t=j*(n+1)+i;
          if(j&&i)idx.push(t-n-2,t-n-1,t,t-n-2,t,t-1);
        }
      }
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();add(g,col);
    }
    const closed=()=>0;
    for(const k of [-1,1]){
      const a=k*1.34,b=k*1.05,l=k*(long?.53:-.42);
      ell(a,.21,l+.43,.86,.23,1.67,dark);
      ell(a,.43,l+.63,.82,.34,1.53,bronze);
      ell(a,.62,l,.77,.61,.97,bronze);
      drape([[a,.57,l,.86,.87],[a,.85,l,.91,1.06],[a,1.15,l,.81,.96],[a,1.44,l,.89,.97],[a,1.82,l,.81,.87],[a,3.8,l+.09,.83,.89],[a,4.81,l+.19,.87,.94],[a,5.09,l+.22,.91,1.03],[a,5.47,l+.23,.93,.98],[b,8.5,.05,1.14,1.23],[b,10.8,0,1.16,1.31]],closed,bronze,.021);
      line([a,1.42,l+.9],[a,5,l+1.25],.029,.04,edge);
      line([a,5.27,l+1.19],[b,9,1.32],.044,.029,edge);
    }
    form([[0,9.3,0,1.82,1.22],[0,11,0,2.15,1.47],[0,14.5,0,2.46,1.57],[0,16,0,1.56,1.34],[0,16.68,0,.98,1]],dark);
    if(long){
      drape([[0,9.12,.06,2.19,1.46],[0,10.52,.1,2.11,1.48],[0,12.4,0,2.01,1.59],[0,14.53,0,2.28,1.57],[0,15.8,0,2.42,1.24],[0,16.34,0,1.24,1.03]],y=>Math.max(.005,(y-12.5)*.148,(10.57-y)*.21),bronze,.015);
      form([[0,12.4,1.6,.04,.06],[0,14.91,1.58,.235,.085],[0,15.85,1.34,.13,.07],[0,16,1.33,.25,.11],[0,16.28,1.27,.21,.1]],edge);
      for(const k of [-1,1]){
        line([k*.71,16.46,1.05],[k*.41,15.68,1.47],.17,.065,edge);
        line([k*1.03,15.76,1.33],[k*.05,12.36,1.7],.105,.032,edge);
      }
    }else{
      drape([[0,10.05,.09,2.08,1.49],[0,10.43,.09,2.13,1.54],[0,10.69,.13,2.38,1.76],[0,11.06,.1,2.31,1.69],[0,11.47,.11,2.39,1.74],[0,13,.16,2.28,1.71],[0,14.81,0,2.45,1.67],[0,15.81,0,2.31,1.49],[0,16.21,0,1.37,1.23]],closed,bronze,.029);
      line([0,10.17,1.75],[0,13.3,1.97],.053,.063,edge);
      line([0,13.3,1.97],[0,16.22,1.38],.063,.056,edge);
      for(const k of [-1,1])line([k*.85,16.43,1.05],[k*.39,15.49,1.6],.25,.11,edge);
    }
    drape([[0,long?5.42:7.1,-.38,3.62,2.26],[0,8.81,-.23,3.19,2.18],[0,11.5,-.18,2.84,2.17],[0,14.6,-.09,2.87,1.96],[0,15.78,-.04,2.8,1.71],[0,16.31,0,1.81,1.46],[0,16.63,0,1.09,1.08]],y=>Math.min(1.47,.61+(16.6-y)*.022),bronze,.034);
    for(const k of [-1,1]){
      line([k*.75,16.57,.93],[k*1.89,15.32,1.54],.29,.189,edge);
      line([k*1.89,15.32,1.54],[k*1.87,12.27,1.57],.187,.067,bronze);
      if(long&&k<0)continue;
      const elbow=!long&&k===1?[3.65,13,.14]:[k*3.05,12.81,.08];
      const wrist=!long&&k===1?[2.4,11.1,1.05]:[k*2.98,9.88,.83];
      ell(k*2.42,15.01,0,.98,1.09,1.12,bronze);
      line([k*2.42,15.15,0],elbow,.99,.84,bronze);
      ell(...elbow,.86,.85,.86,bronze);
      line(elbow,wrist,.86,.62,bronze);
      ell(wrist[0],wrist[1]-.55,wrist[2],.47,.77,.45,edge);
      for(let j=-1;j<=2;j++)ell(wrist[0]+j*.17,wrist[1]-.95,wrist[2]+.25,.11,.38,.15,bronze);
    }
    if(long){
      line([-2.18,15.21,0],[-4.43,16.45,1.32],1.08,.84,bronze);
      ell(-4.43,16.45,1.32,.86,.86,.87,bronze);
      line([-4.43,16.45,1.32],[-5.59,18.66,3.17],.85,.56,bronze);
      ell(-5.73,19.03,3.45,.43,.69,.49,edge);
      for(let j=0;j<4;j++)line([-5.95+j*.16,19.35,3.49],[-6.22+j*.19,20.06+.18*Math.sin(j),4],.12,.085,edge);
      line([-5.47,19,3.53],[-5.12,19.57,3.86],.16,.10,edge);
    }
    if(long)for(let i=0;i<3;i++)ell(.05,10.62+i*.81,1.64,.103,.103,.09,edge);
    ell(0,16.67,0,.85,1,.84,dark);
    form([[0,16.88,.38,.59,.66],[0,17.23,.25,.93,1],[0,17.93,.13,1.17,1.15],[0,18.84,0,1.12,1.18],[0,19.33,0,.84,.91],[0,19.49,0,.35,.47]],bronze);
    ell(0,19.13,-.21,1.21,long?.63:.84,1.18,dark);
    for(let i=-4;i<=4;i++)ell(i*.243,19.25-.38*(i/4)**2,-.04,.34,long?.48:.68,.98-.022*i*i,0x815032);
    for(const k of [-1,1]){
      ell(k*1.13,17.99,0,.23,.39,.26,bronze);
      ell(k*.52,17.85,1,.44,.32,.24,bronze);
      ell(k*.46,18.19,1.16,.28,.065,.08,dark);
      line([k*.15,18.45,1.17],[k*.83,18.44,.93],.092,.065,dark);
      const rim=new T.TorusGeometry(.38,.036,6,20).scale(1,.76,1);
      add(rim.translate(x+k*.48,h+18.17,z+1.26),dark);
      line([k*.84,18.22,1.23],[k*1.19,18.2,.11],.04,.04,dark);
      line([0,17.48,1.3],[k*.43,17.55,1.21],.044,.035,dark);
    }
    ell(0,18,1.27,.19,.35,.23,edge);
    line([-.15,18.2,1.31],[.15,18.2,1.31],.039,.039,dark);
  }
  const startCast=indices.length;
  casting(-7.5,true);casting(3.9,false);
  const endCast=indices.length;

  // Flanking granite standards and bronze processions. The figures
  // are an abbreviated relief study, not a person-by-person inventory.
  for(const side of [-1,1]){
    const x=side*47.6;
    slab(x,deck+1.78,31,10,3.56,53,pale);
    slab(x,deck+3.7,31,9,.32,51,shade);
    blocks.push([x,31,10,53,Infinity]);
    // Continuous rippled stone crest with a rolled upper lip.
    const crest=t=>[x+side*.85*Math.sin(t*.35),deck+11.84+.153*t+1.3*Math.sin(t*.21)+.8*Math.cos(t*.42),7+t];
    for(let i=0;i<96;i++){
      const a=crest(i/2),b=crest((i+1)/2);
      const p=[],idx=[];
      for(const [u,v,z] of [a,b])for(const k of [-1,1])p.push(u+k*.7,deck+3.75,z,u+k*.7,v,z);
      idx.push(0,4,1,4,5,1,2,3,6,3,7,6,1,5,3,3,5,7);
      if(!i)idx.push(0,1,2,2,1,3);
      if(i===95)idx.push(4,6,5,6,7,5);
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();add(g,0x852e22);
      stem(a,b,.155,.155,0xad4732);
    }
    stem([x,deck+3,56],[x,deck+20,56],.3,.24,0x904028);
    for(let i=0;i<43;i++){
      const u=x-side*((i%2?2.86:1.97)+.32*Math.sin(i*7)),z=6.97+1.14*i,h=deck+3.85;
      const patina=[0x55483a,0x413e34,0x63513d,0x494333][i%4],f=.89+.12*Math.sin(i*13)+.007*i;
      const lean=.42*Math.cos(7*i),stride=.4+.43*Math.sin(i*6.8);
      const p=(a,b,d)=>[u+a*side,h+b*f,z+d+lean*b/5];
      for(const k of [-1,1]){
        const knee=p(.28*k,1.26,k*stride*.54+.24);
        stem(p(.41*k,0,k*stride),knee,.21,.29,patina,7);
        stem(knee,p(k*.27,2.71,0),.29,.4,patina,7);
        const up=(i%6===0||i%7===1)&&k<0,reach=Math.sin(4*i+k);
        const elbow=p(k*.91,up?5.06:3.55,reach*.54);
        const hand=p(k*(up?1:.66),up?5.94:3.61+.89*reach,.74+reach*.59);
        stem(p(k*.62,4.35,.04),elbow,.33,.26,patina,8);
        stem(elbow,hand,.26,.18,patina,8);
        oval(...hand,.22,.29,.21,patina,8);
      }
      skin([[2.18,.78,.56],[2.95,.57,.46],[3.8,.69,.5],[4.35,.83,.42],[4.58,.34,.34]].map(([y,w,d])=>[...p(0,y,0),w,d,.06]),patina,10);
      oval(...p(0,4.97,.16),.418,.59*f,.47,patina,8);
      oval(...p(-.19,4.94,.56),.14,.17,.14,patina,6);
      if(i%3)oval(...p(0,5.29,.22),.49,.25,.58,patina,8);
      if(i%5===2)stem(p(.34,2,-.53),p(.55,6.72,.92),.091,.062,patina,6);
    }
  }
  // Museum footprint split at the surveyed setbacks.
  function wing(x,z,w,d,h){
    slab(x,(h-18)/2,z,w,h+18,d,0xd7d5ce);
    slab(x,h-.62,z,w+2.6,1.26,d+2.6,pale);
    slab(x,h-1.52,z,w+.75,.5,d+.75,shade);
    blocks.push([x,z,w,d,h]);
  }
  wing(-5,-73,180,64,26);wing(-10.5,-120.5,169,31,25.9);
  wing(-113.5,-111,37,92,24);wing(-75.5,-146.5,39,21,24);
  wing(-2,-74,102,42,33);
  // Three light courses over a recessed shadow band. Centre block
  // sits behind the lower gallery and has a separate projecting cap.
  for(const [x,y,z,width] of [[-5,26,-41,180],[-2,33,-53,102]]){
    slab(x,y-1.88,z-.05,width+.7,.46,1.84,0x827c73);
    slab(x,y-1.49,z,width+1.6,.32,2.36,0xcac5bc);
    slab(x,y-.72,z,width+3.2,1.17,3.8,0xe9e6de);
    slab(x,y-.08,z,width+3.46,.18,4.12,0xf4f0e9);
    for(let j=1;j<width/5;j++)slab(x-width/2+j*5,y-.72,z+1.91,.026,1.08,.03,shade);
  }
  for(let i=-7;i<=7;i++){
    slab(-2+i*6.5,28.36,-52.76,6.39,4.5,.5,0xe4e1db);
    slab(-2+i*6.5,29.93,-52.35,6.37,.14,.49,shade);
  }
  slab(-5,4,-40.8,180,8,1.2,0x937650);
  slab(-5,7.3,-40,180,1.3,2.8,shade);
  for(let i=-9;i<=8;i++){
    if(i>=-4&&i<=3)continue;
    const x=i*10+3;
    slab(x,15.8,-40.15,9.68,15.5,1.6,pale);
    slab(x-4.77,15.8,-39,1.28,16,1.3,0xe7e3db);
    slab(x,18.82,-39.22,.95,1.1,.42,pale);
    for(let j=0;j<3;j++)slab(x+j*2.6-2.6,4.15,-40,2.36,4.95,.5,0x493f34);
  }
  slab(-2,15.9,-40,80,16.6,2.45,pale);
  // Original layered ridge mosaic on the central panel.
  const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=300;
  const ctx=canvas.getContext('2d'),sky=ctx.createLinearGradient(0,0,0,300);
  sky.addColorStop(0,'#e7c99a');sky.addColorStop(.66,'#fff2d7');sky.addColorStop(1,'#c3c9ca');
  ctx.fillStyle=sky;ctx.fillRect(0,0,1536,300);
  let seed=68;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function polygon(col,...a){
    ctx.fillStyle=col;ctx.beginPath();for(const [x,y] of a)ctx.lineTo(x,y);ctx.closePath();ctx.fill();
  }
  // Branched dark gullies beneath the continuous snowy crest.
  const ridge=[[0,160],[122,142],[218,108],[340,56],[408,51],[470,73],[522,58],
    [586,89],[677,74],[737,49],[810,68],[905,121],[1018,74],[1084,50],
    [1190,95],[1312,118],[1434,153],[1536,171]];
  polygon('#e4e1d9',...ridge,[1536,300],[0,300]);
  for(let j=1;j<ridge.length;j++){
    const [x,y]=ridge[j-1],[X,Y]=ridge[j],dir=(Y>y?1:-1);
    for(let i=x;i<X;i+=5){
      const a=y+(Y-y)*(i-x)/(X-x)+rand()*5;
      const d=dir*(35+rand()*140),v=a+35+rand()*74;
      polygon(Y>y?'#aaa9a6':'#c6c5be',[i,a],[i+6,a+1],[i+d*.4,v-20],[i+d,v],[i+d*.33,v-10]);
      polygon('#fdfbf5',[i,a+3],[i+5,a+1],[i+d*.2,v-24],[i+d*.74,v+3]);
      if(rand()<.18)polygon('#797e82',[i,a+9],[i+d*.25,v-22],[i+d,v+9],[i+d*.3,v-15]);
    }
  }
  for(let j=0;j<4;j++){
    const base=196+j*24;
    const line=Array.from({length:81},(_,i)=>[i*19.2,base+11*Math.cos(i*.22+j)+8*Math.sin(i*.37)+rand()*5]);
    polygon(['#b1b1ab','#989b98','#777e7c','#adb0a9'][j],...line,[1536,300],[0,300]);
  }
  for(let i=0;i<1536;i+=4)for(let j=0;j<300;j+=4){
    ctx.fillStyle=rand()<.5?'#55534212':'#ffffff26';ctx.fillRect(i,j,3,3);
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const mural=new T.Mesh(new T.PlaneGeometry(77.6,13.2),new T.MeshLambertMaterial({map}));
  mural.position.set(-2,15.9,-38.7);group.add(mural);
  for(const k of [-1,1]){
    slab(-2,15.9+k*6.75,-38.61,78.1,.28,.47,0xddd6ca);
    slab(-2+k*38.94,15.9,-38.61,.28,13.65,.47,0xd0c8b9);
  }
  const geo=new T.BufferGeometry();
  for(const [key,a] of [['position',points],['normal',normals],['color',colors]])geo.setAttribute(key,new T.Float32BufferAttribute(a,3));
  geo.setIndex(indices);
  // Procedural bronze reflections. Sky above the court, granite below,
  // warm sun, softer bounce across the opposite cheek and sleeve folds.
  const size=192,data=new Uint8Array(size*size*4);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const u=2*i/size-1,v=2*j/size-1,r=Math.hypot(u,v);
    const w=Math.sqrt(Math.max(0,1-r*r)),rx=2*u*w,ry=2*v*w,rz=2*w*w-1;
    const key=Math.max(0,-.69*rx+.56*ry+.46*rz);
    const bounce=Math.max(0,.85*rx+.08*ry+.52*rz);
    const light=.28+.29*w+.34*v-.13*u+.35*Math.pow(r,5)+
      .26*Math.tanh(ry*7)+.28*Math.exp(-((ry+.48)**2)*19)+
      .88*key**8+1.45*key**71+.56*bounce**22;
    const a=(j*size+i)*4;
    for(let k=0;k<3;k++)data[a+k]=Math.min(255,Math.max(0,light*[163,97,52][k]+Math.max(0,light-1.07)*[69,118,124][k]));
    data[a+3]=255;
  }
  const reflection=new T.DataTexture(data,size,size);reflection.colorSpace=T.SRGBColorSpace;
  reflection.magFilter=T.LinearFilter;reflection.needsUpdate=true;
  const metal=new T.MeshMatcapMaterial({matcap:reflection,side:T.DoubleSide});
  metal.addEventListener('dispose',()=>reflection.dispose());
  const masonry=new T.MeshPhongMaterial({vertexColors:true,specular:0x272321,shininess:24});
  geo.addGroup(0,startCast,0);geo.addGroup(startCast,endCast-startCast,1);geo.addGroup(endCast,indices.length-endCast,0);
  const stone=new T.Mesh(geo,[masonry,metal]);
  stone.castShadow=stone.receiveShadow=true;group.add(stone);
  return group;
}
