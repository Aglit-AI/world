// Mansu Hill, Pyongyang. Static architectural study, local +Z down the approach.
// OSM 425992659, 425992663, 425992671/2, 355478071. Elevation details
// estimated from Commons DPRK - (40247907324).png. No photographic textures.
import * as T from 'three';
import {chollimaBronze} from './chollimaBronze.js';
import {mapGarden} from './youthParkWalk.js';
import {courtMap} from './osm10663897492_13916_6259.js';
import {buildDistrict} from './mansuDistrict.js';
import {theatrePlanting} from './theatrePlanting.js';
import {northWalk,northWalkMap,onNorthWalk} from './mansuNorthWalk.js';
import {mansuPaths} from './mansuPaths.js';
import {court,outline,terrace} from './chollimaCourt.js';
import {southMuseum,entryLevel,wingCover} from './osm147178960_13915_6259.js';
import {box} from '../../../../mechanics/climb/solids.js';
const yaw=Math.atan2(.975,.222),c=Math.cos(yaw),s=Math.sin(yaw);
const world=([x,z])=>[c*x+s*z,c*z-s*x];
const museum=[[-132,-85.5],[-132,-157],[-56,-157],[-56,-136],[74,-136],[74,-105],[85,-105],[85,-41],[-95,-41],[-95,-35.5],[-147.5,-35.5],[-147.5,-85.5]];
export default {rings:[museum.map(world),outline],walkMap:museumAccess};
// Only the court approaches. The renderer paints the four thresholds last.
function museumAccess(ctx,x,z){
  ctx.save();ctx.translate(x,z);ctx.rotate(-yaw);
  accessPaving(ctx);ctx.restore();
}
function accessPaving(ctx){
  for(const [a,b,,mid,w,kind] of museumRows){
    ctx.fillStyle=kind==='road'?'#817f7b':kind==='step'?'#ded6c7':'#bcb19e';
    ctx.fillRect(a,mid-w/2,b-a,w);
  }
  for(const [l,r,a,b] of northRows){
    ctx.fillStyle=r-l<.5||b-a<1?'#cdc2af':'#dcd4bf';
    ctx.fillRect(l,a,r-l,b-a);
  }
  ctx.fillStyle='#dfd8c5';
  ctx.fillRect(-88.5,-41,12,3.7);
  ctx.fillRect(-85.16,-37.3,5.32,11);
  ctx.fillStyle='#ad9e88';
  ctx.fillRect(-85.16,-32.5,5.32,1.4);
}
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
// Sonmun Street ascent west of the south walk. OFM steps 2312138710,
// path 540395240. Five paired crowns flank the broad lower run.
// Riser counts and intermediate heights interpolate the DEM and court.
const museumRows=[];
function museumStrip(a,b,h,z,w,kind){
  museumRows.push([a,b,h,z,w,kind]);
}
function museumRun(a,b,y,runs,count,rise,depth,z,w){
  const pause=(b-a-runs*count*depth)/(runs-1);
  let x=a;
  for(let i=0;i<runs;i++){
    if(i){
      museumStrip(x,x+pause,y,z,w,'landing');
      x+=pause;
    }
    for(let j=0;j<count;j++){
      y+=rise;
      museumStrip(x,x+depth,y,z,w,'step');
      x+=depth;
    }
  }
}
museumStrip(-206.5,-201,-14.08,-21.5,19,'foot');
museumRun(-201,-163,-14.08,5,4,.16,.64,-21.5,19);
museumStrip(-163,-145,-10.88,-21.5,19,'road');
museumRun(-145,-129,-10.88,2,6,.16,.61,-21.5,14);
for(let i=0;i<36;i++)museumStrip(-129+i*.75,-129+(i+1)*.75,-8.96+(i+1)*.08,-21.5,14,'slope');
museumRun(-102,-63,-6.08,4,12,.16,.48,-19.5,13.6);
museumStrip(-63,-56,deck,-19.5,13.6,'top');
function museumSurface(x,z){
  if(x< -206.5||x> -56||z< -31||z> -12)return;
  for(const [a,b,h,mid,w] of museumRows){
    if(x>=a&&x<b&&Math.abs(z-mid)<=w/2)return h;
  }
}

// North return, OFM 54983963, 2312138710 and 267565160. Connect
// the terrace to the drive. Heights and intermediate runs inferred.
const northRows=[[56,89,-27,-5,1.6],[56,58,-5,45,1.6]];
for(let j=0;j<4;j++){
  const a=89+j*4.4;
  for(let k=0;k<12;k++)northRows.push([a+.3*k,a+.3*(k+1),-10,-5.6,1.6-.1635*(j*12+k+1)]);
  northRows.push([a+3.6,a+4.4,-10,-5.6,1.6-.1635*(j+1)*12]);
}
for(let j=0;j<2;j++){
  const b=-27-5.7*j;
  for(let k=0;k<6;k++)northRows.push([63,77,b-.67*(k+1),b-.67*k,1.6+.16*(6*j+k+1)]);
  northRows.push([63,77,j?-41:b-5.7,b-4.02,1.6+.96*(j+1)]);
}
for(let i=0;i<10;i++)northRows.push([56,58,45+i*.48,45+(i+1)*.48,1.6-.16*(i+1)]);
function northHeight(x,z){
  if(x<56||x>106.6||z< -41||z>50)return;
  return northRows.find(([l,r,a,b])=>x>=l-1e-7&&x<=r+1e-7&&z>=a-1e-7&&z<=b+1e-7)?.[4];
}
const tread=i=>deck-(i+1)*.14;
export function courtSurface(e,n){
  const x=e*c-n*s,z=e*s+n*c;
  if(x>=56&&northHeight(x,z)!=null)return northHeight(x,z);
  if(x< -56&&z< -10)return entryLevel(x,z)??museumSurface(x,z);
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
  if(wingCover(x,z))return true;
  if(terrace(e,n,true)||node.userData.district.covers(e,n))return true;
  return x<85&&x>-132&&z<-41&&z>-157&&(x>=-95||z<-65)&&(x<-56||z>-136)&&(x<74||z>-105);
}
export function walkMap(ctx,x,z){
  courtMap(ctx,x,z);
  mapGarden(ctx,x,z);northWalkMap(ctx,x,z);
  ctx.save();ctx.translate(x,z);ctx.rotate(-yaw);
  ctx.fillStyle='#c0bcad';ctx.fillRect(-147.5,-65,52.5,29.5);ctx.fillRect(-147.5,-85.5,15.5,20.5);
  accessPaving(ctx);
  ctx.fillStyle='#537045';
  for(let i=0;i<5;i++)for(const side of [-1,1]){
    ctx.beginPath();ctx.arc(-197.4+i*7.38,-21.5+side*11.58,2.31,0,Math.PI*2);ctx.fill();
  }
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
  // Match the last 46 m tread across the skewed footway. Keep the
  // streamed surface outside the seam and never pull a steep bank up.
  const sill=hillRows.at(-1)[2]+.003;
  for(let i=0;i<=cols;i++){
    const x=-26.5+46*i/cols;
    const run=sidewalk(x)-263;
    for(let j=0;j<=rows;j++){
      const t=j/rows;
      const travel=run*(t*.42+.58*t*t);
      const z=263+travel,[e,n]=world([x,z]);
      const base=ground(e,n),blend=Math.min(1,travel/1.25);
      const top=base+.064;
      const weight=Math.max(0,Math.min(1,(.16-Math.abs(sill-top))/.06));
      const y=Math.max(base+.003,top+(sill-top)*(1-blend)*weight);
      xyz.push(e,y,n);uv.push(x/8,z/8);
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
      const broad=width>6,w=width/2;
      // The branch centreline starts inside the 8.15 m walk. Cut the
      // narrower paving back to its actual junction on the downhill side.
      const start=!broad&&j===1?(103.54-z)/(q-z):0;
      const count=Math.ceil(length*(1-start)/(coarse?1.6:.78));
      const cols=broad?8:5;
      function sample(t,d){
        const px=x+(p-x)*t+d*(n+(u-n)*t);
        let pz=z+(q-z)*t+d*(m+(v-m)*t);
        if(!broad&&j===1){
          const lip=100.4+(px+56.5)*2.52/162.5+4.075;
          pz=Math.max(lip-.04,pz);
        }
        const [e,r]=world([px,pz]),y=ground(e,r);
        const join=Math.max(0,Math.min(1,broad?(px+61.5)/5:(px+49.5)/8));
        const lift=broad?0:.064*Math.min(1,Math.max(0,(pz-105)/12),Math.max(0,(-px-50)/10));
        const surface=y+.10+lift+(broad?0:.008*Math.min(1,Math.max(0,pz-103.5)));
        return [e,surface+join*((broad?plazaTop:gardenTop)+.014-surface),r,px,pz];
      }
      function panel(a,b,c,d,col,scale=1,dy=0,drop=0){
        const k=pos.length/3;
        color.setHex(col).multiplyScalar(scale);
        for(const [point,offset] of [[a,dy],[b,dy],[c,dy-drop],[d,dy-drop]]){
          pos.push(point[0],point[1]+offset,point[2]);
          rgb.push(color.r,color.g,color.b);
        }
        idx.push(k,k+3,k+1,k+1,k+3,k+2);
      }
      // Reuse both sides of each sampled cross section down the fall.
      // Keep the stone edge open at the fork and the surveyed veranda.
      let last;
      for(let i=0;i<=count;i++){
        const t=start+(1-start)*i/count;
        const row=Array.from({length:cols+1},(_,k)=>sample(t,-w+2*w*k/cols));
        if(i){
          for(let k=0;k<cols;k++){
            const edge=k===0||k===cols-1;
            const tone=broad?(edge?0x898886:0x858482):(edge?0xafa999:0xb8b3a9);
            panel(last[k],row[k],row[k+1],last[k+1],tone,.99+.045*Math.sin(i*13+k*7+j));
          }
          for(const side of [-1,1]){
            const a=last[side<0?0:cols],b=row[side<0?0:cols];
            const mid=(a[3]+b[3])/2;
            if(broad?(side<0&&mid> -112.6&&mid< -106.5)||(side>0&&mid> -136.5&&mid< -121.5):a[4]<104)continue;
            const prev=t-(1-start)/count;
            const l=sample(prev,side*(w-.23)),r=sample(t,side*(w-.23));
            panel(l,r,b,a,0xd9d4c7,i%2?.98:1,.036);
            panel(l,r,r,l,0xb7b2a7,1,.036,.04);
            panel(a,b,b,a,0x928d80,1,.036,.34);
          }
        }
        last=row;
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
  if(northHeight(x,z)!=null)return true;
  if(wingCover(x,z)||x> -96&&x< -68&&z> -66&&z<=-26)return true;
  if(x< -56&&x> -207&&Math.abs(z+21.5)<(x< -163?14:10))return true;
  if(onNorthWalk(e,n)||onSouthWalk(x,z))return true;
  if(z>=263&&Math.abs(x+3.5)<23&&z<=sidewalk(x))return true;
  return terrace(e,n)||node.userData.district.paved(e,n)||onApproach(e*c-n*s,e*s+n*c)||stairLevel(e*c-n*s,e*s+n*c)!=null||Math.abs(e*c-n*s)<56&&e*s+n*c>-42&&e*s+n*c<60.8}
export function contacts(plan,solids,origin,u,v,floor,node,district){
  node.userData.southMuseum.contacts(solids,origin.x+u,origin.z+v,origin.y+floor);
  const hill=node.userData.north;
  const ground=(e,n)=>district.outer.height(u+e,v+n)-floor;
  node.userData.district.place(ground,solids,origin,u,v,floor);
  const h=hill.court.place(ground,solids,origin,u,v,floor);
  const stamp=[ground(11,-183),ground(31,-147),ground(-16,-200),ground(22,-126),ground(116,-52),ground(108,99),ground(284,84),ground(263,51),ground(69,150),ground(52,221),ground(143,115),ground(-93,164),ground(-28,182),ground(14,-301),ground(55,-331),ground(43,-439),ground(86,-507),ground(51,-570),h].join('/');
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
      const trunks=[[-97,121],[78,70],[-75,138],[-80,120],[-87,132],[-73,127],[59,112],[-91,117],[58,132],[80,86],[85,65],[70,81],[-67,133],[84,75],[-101,79],[59,123],[71,92],[-73,118],[-101,88],[-103,71],[-83,139],[60,140],[-94,129],[-86,124],[-101,141],[76,77],[-108,79],[-148,130],[-187,153],[-142,59],[-110,141],[-124,118],[-182,135],[-149,85],[-176,130],[-157,85],[-109,91],[-135,69],[-163,139],[-149,109],[-178,61],[-187,123],[-133,145],[-162,67],[-191,140],[-159,120],[-202,120],[-189,133],[-115,114],[-199,128],[-180,158],[-149,74],[-141,158],[-153,57],[-177,110],[-174,72],[-114,64],[-138,137],[-195,147],[-184,142],[-160,75],[-165,87],[-104,154],[-166,158],[-174,82],[-150,142],[-116,136],[-156,113],[-144,67],[-142,80],[-168,63],[-190,88],[-130,112],[-158,127],[-165,116],[-146,121],[-128,71],[-174,120],[-196,111],[-135,117],[-118,77],[-140,144],[-201,137],[-167,77],[-180,87],[-197,155],[-189,110],[-118,70],[-156,137],[-173,90],[-117,146],[-96,158],[-160,58],[-180,78],[-111,157],[-194,82],[-134,130],[-164,150],[-184,116],[-122,111],[-121,155],[-140,110],[-172,57],[-130,136],[-183,54],[-168,133],[-180,68],[-121,63],[-138,124],[-155,67],[-98,149],[-110,132],[-203,144],[-157,144],[-115,84],[-198,89],[-110,72],[-88,158],[-127,126],[-150,158],[-194,123],[-133,77],[-168,126],[-164,109],[-106,147],[-137,54],[-143,89],[-178,148],[-187,80],[-190,-62],[-163,-50],[-183,-62],[-171,-42],[-172,-54],[-186,34],[-174,-78],[-183,-51],[-171,-88],[-175,7],[-164,-43],[-163,19],[-182,24],[-154,46],[-181,17],[-162,-69],[-169,34],[-177,34],[-161,38],[-168,-61],[-182,-80],[-170,26],[-173,44],[-184,-70],[-173,14],[-173,-70],[-185,49],[-162,29],[-163,-84],[-164,48],[-177,-93],[-180,43],[-184,-39],[-175,-63],[-167,-75],[-167,9],[-191,-70],[-182,8],[-164,-92],[-176,-48],[-178,50],[-183,-87],[-187,41],[-175,21]];
      for(const point of trunks){
        const [x,z]=world(point);
        tree(x,ground(x,z)-.21,z,7.2+rand()*5.9,rand()<.39);
        if(rand()<.7)bush(x+1,ground(x+1,z)-.08,z,1+rand()*.64);
      }
      // Rounded beds in the grass islands beside the two intermediate
      // landings. Follow the verge, clear of the broad service-road turn.
      const borders=[
        [-143,-7,-124,-7,8],[-144,-5,-144,20,10],
        [-123,-4,-123,25,11],[-139,29,-128,29,5],
        [-142,-31,-130,-31,6],[-91,-10,-89,17,10]
      ];
      for(const [a,b,p,q,count] of borders){
        for(let i=0;i<count;i++){
          const k=(i+.5)/count,[x,z]=world([a+(p-a)*k,b+(q-b)*k]);
          bush(x,ground(x,z)-.05,z,.96+rand()*.24);
        }
      }
      for(const [a,b] of [[-136,-1],[-139,9],[-131,18],[-136,24],[-127,4],[-128,23]]){
        for(let i=0;i<4;i++){
          const [x,z]=world([a+rand()*3-1.5,b+rand()*3-1.5]);
          bush(x,ground(x,z),z,.48+.66*rand());
        }
      }
      // Back rows along the two verges. Avoid the stair beds and the
      // service drive. Crown centres inferred within mapped wood.
      for(const [p,q] of [[-133,7],[-139,19],[-134,26],[-94,20],[-98,28]]){
        const [x,z]=world([p,q]);
        tree(x,ground(x,z)-.15,z,5.8+rand()*3.2,false);
      }
      for(let i=0;i<17;i++)for(let j=0;j<2;j++){
        const [x,z]=world([-196.5+j*3.3+rand(),5+i*2.67+rand()]);
        bush(x,ground(x,z),z,.84+rand()*.47);
      }
      for(let i=0;i<13;i++)for(let j=0;j<2;j++){
        const [x,z]=world([-196+j*3.5+i*.51,-47-i*2.73+rand()]);
        bush(x,ground(x,z),z,.89+rand()*.6);
      }
      // Mapped stands on either side of 267565160. Keep the
      // diagonal drive clear between them and the terrace foot.
      for(const point of [[81,12],[85,18],[87,6],[92,1],[96,-4],[102,-25],[106,-32],
          [105,-41],[111,-44],[118,-46],[99,25],[107,25],[111,17],[116,9],[121,1],
          [126,-9],[130,-18],[135,-28],[139,-38],[102,18],[109,9],[114,2],[120,-7],[126,-16],[132,-26]]){
        const [x,z]=world(point);
        tree(x,ground(x,z)-.19,z,7.7+rand()*6.6,rand()<.58);
        bush(x-.67,ground(x-.67,z)-.16,z,1.17+.67*rand());
      }
      // OFM woods 11055745942, 11055746362, 11055747392.
      // Estimated crowns inside the mapped stands, buffered from roads.
      const rearTrees=[[123,-128],[58,-195],[108,-156],[28,-184],[70,-170],[120,-88],[42,-173],[18,-193],[128,-74],[20,-175],[94,-145],[-9,-190],[114,-51],[129,-134],[-13,-207],[-39,-209],[104,-149],[33,-176],[122,-54],[96,-159],[13,-205],[113,-128],[118,-61],[-162,-134],[120,-146],[81,-156],[23,-206],[81,-145],[52,-190],[2,-197],[35,-199],[14,-185],[120,-73],[128,-141],[11,-193],[118,-153],[2,-205],[-162,-150],[120,-139],[29,-170],[37,-168],[128,-60],[101,-132],[-160,-127],[60,-174],[59,-164],[125,-83],[41,-208],[7,-184],[77,-180],[-160,-166],[75,-152],[33,-191],[26,-198],[44,-166],[65,-158],[61,-186],[92,-135],[85,-163],[90,-169],[46,-197],[70,-185],[-21,-205],[131,-122],[47,-181],[68,-177],[-160,-174],[-155,-121],[92,-153],[-166,-157],[57,-203],[-163,-141],[33,-207],[51,-160],[99,-139],[50,-172],[107,-136],[-5,-208],[77,-166],[114,-135],[41,-191],[112,-94],[113,-68],[132,-68],[86,-139],[127,-149],[117,-81],[39,-183],[-12,-199],[47,-204],[-26,-199],[-5,-196],[68,-151],[-2,-189],[113,-143],[83,-171],[101,-164],[-30,-208],[-19,-198],[110,-85],[65,-197],[-169,-145],[55,-181],[111,-58]];
      for(const point of rearTrees){
        const [x,z]=world(point);
        tree(x,ground(x,z)-.21,z,8.5+rand()*6.2,rand()<.46);
        if(rand()<.66)bush(x-.85,ground(x-.85,z)-.12,z,1.1+rand()*.67);
      }
    });
    hill.paths.add(northWalk(T,ground,hill.coarse),grove,southWalk(ground,hill.coarse),streetFan(ground,hill.coarse));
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
  const south=group.userData.southMuseum=southMuseum(T,coarse);group.add(south.root);
  group.userData.mapAt=(e,n,h)=>south.mapAt(e,n,h)??group.userData.district.mapAt?.(e,n,h);
  group.userData.animateHall=(x,z)=>{
    const e=x-group.position.x,n=z-group.position.z;
    south.follow(e,n);group.userData.district.follow?.(e,n);
  };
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
    // Vary the granite across the whole walk, independently of the
    // repeating one-metre stone pattern. Keep the original plane and UVs.
    const surface=new T.PlaneGeometry(width,depth,Math.ceil(width),Math.ceil(depth));
    const pos=surface.getAttribute('position'),wash=[];
    for(let i=0;i<pos.count;i++){
      const u=x+pos.getX(i),v=z-pos.getY(i);
      const distance=(cx,cz,w,d)=>Math.hypot(Math.max(0,Math.abs(u-cx)-w/2),Math.max(0,Math.abs(v-cz)-d/2));
      // Diffuse contact darkening, independent of the moving sun.
      const edge=upper?Math.min(distance(axis,-1.5,26,13),
        distance(u<0?-47.6:47.6,31,10,53),Math.abs(v+41)):Math.abs(v-60.8);
      const grain=.037*Math.sin(u*.32+v*.17)+.027*Math.sin(v*.71-u*.08)+.04*(noise()-.5);
      const shade=.95+grain-.32*Math.exp(-edge*.78);
      wash.push(shade,shade,shade*(1+.028*Math.sin(.29*u)));
    }
    surface.setAttribute('color',new T.Float32BufferAttribute(wash,3));
    mat.vertexColors=true;
    const face=new T.Mesh(surface,mat);
    face.rotation.x=-Math.PI/2;face.position.set(x,y,z);face.receiveShadow=true;group.add(face);
  }
  pavement(7,98,deck+.014,true);
  let start=60.8;
  for(const [end,h] of [...descent,[plazaEnd,plazaTop]]){
    const z=(start+end)/2,d=end-start,w=end===plazaEnd?109:116;
    slab(-2,(h-6)/2,z,w,h+6,d,0xb6afa4);
    blocks.push([-2,z,w,d,h]);
    if(d>1)pavement(z,d,h+.014,false,-2,w);
    else cutFlight(-2,z,h,w,d,.16,Math.round(-h*6.25));
    start=end;
  }
  // North plaza and the narrow east end of its drive connection.
  for(const [l,r,a,b,y] of northRows){
    const x=(l+r)/2,z=(a+b)/2,w=r-l,d=b-a;
    slab(x,y-5,z,w,10,d,d>10?0xc0b9aa:pale);
    blocks.push([x,z,w,d,y]);
    if(d>10)pavement(z,d,y+.014,true,x,w);
    else if(l===56)slab(x,y-.02,b-.022,w,.04,.045,shade);
    else if(l>=89){
      slab(r-.02,y-.013,z,.04,.03,d,shade);
      for(const edge of [a+.1,b-.1])slab(x,y+.049,edge,w,.1,.2,0xc1bcb4);
    }else{
      slab(x,y-.016,b-.026,w,.035,.048,shade);
      for(let k=-2;k<=2;k++)slab(x+2.44*k,y+.002,z,.021,.004,d,shade);
      for(const side of [-1,1]){
        const p=x+side*8.3;
        slab(p,y-3.94,z,2.6,8,d,0x697e44);
        blocks.push([p,z,2.6,d,y+.06]);
        for(const dx of [-1.19,1.19])slab(p+dx,y+.087,z,.22,.16,d,pale);
      }
    }
  }
  // Planted slopes alongside the cross stairs and granite parapet.
  for(const side of [-1,1])for(let j=0;j<16;j++){
    const x=89.55+j*1.1,z=-7.8+side*3.68,h=northHeight(x,-7.8);
    slab(x,h-4,z,1.1,8,2.96,0x688045);
    blocks.push([x,z,1.1,2.96,h]);
    // Clipped Korean box is a local planting inference. Keep each
    // rooted mound on its own stair grade, inside the existing beds.
    clippedBox(x,h,z,.79,1.17,j+side);
  }
  for(const [l,r,a,b,h] of northRows){
    if(l!==63)continue;
    const count=Math.ceil((b-a)/.89);
    for(const x of [61.7,78.3])for(let i=0;i<count;i++){
      const z=a+(i+.5)*(b-a)/count;
      clippedBox(x,h+.06,z,1.03,.58,z*7+x);
    }
  }
  function clippedBox(x,h,z,rx,rz,key){
    const tall=.75+.11*Math.cos(key*4.1);
    const crown=(u,v,w,d,bottom,height,colour,n)=>{
      skin([[u,bottom,v,w*.55,d*.56,.03],[u,bottom+.34*height,v,w,d,.04],
        [u,bottom+.78*height,v,w*.91,d*.89,.045],
        [u,bottom+height,v,w*.53,d*.5,.035]],colour,n);
    };
    crown(x,z,rx,rz,h-.035,tall,0x334f2c,coarse?8:14);
    for(let k=0;k<5;k++){
      const angle=k*2*Math.PI/5+key,u=x+.55*rx*Math.sin(angle),v=z+.55*rz*Math.cos(angle);
      const top=h+tall*(.94+.09*Math.sin(key+k*5));
      crown(u,v,rx*.49,rz*.49,h+.17,top-h-.17,k%2?0x496835:0x52753c,7);
      if(coarse)continue;
      // Opposite evergreen leaf pairs on short branching tips.
      for(let j=0;j<2;j++){
        const a=angle+j*2.09,p=u+rx*.24*Math.sin(a),q=v+rz*.24*Math.cos(a);
        stem([p,top-.053,q],[p,top+.069,q],.008,.004,0x576c36,4);
        for(const sign of [-1,1]){
          bud(p+sign*.021,top+.033,q,.027,.012,.016,0x78924a);
          bud(p,top+.063,q+sign*.021,.015,.011,.026,0x658844);
        }
      }
    }
  }

  // Six shared directions for small leaves and outer petals. Append to
  // the merged masonry buffer without constructing a mesh per leaflet.
  function bud(x,y,z,w,h,d,tint){
    const offset=points.length/3,col=new T.Color(tint);
    points.push(x+w,y,z,x,y,z+d,x-w,y,z,x,y,z-d,x,y+h,z,x,y-h,z);
    normals.push(1,0,0,0,0,1,-1,0,0,0,0,-1,0,1,0,0,-1,0);
    for(let i=0;i<6;i++)colors.push(col.r,col.g,col.b);
    for(let i=0;i<4;i++){
      const a=offset+i,b=offset+(i+1)%4;
      indices.push(a,offset+4,b,a,b,offset+5);
    }
  }
  for(const [x,z,w,d] of [[88.79,-18.5,.42,17],[73.5,-5.21,31,.42],[57.8,20,.4,46]]){
    slab(x,1.86,z,w,.52,d,shade);slab(x,2.15,z,w+.1,.09,d+.1,pale);
    blocks.push([x,z,w,d,2.2]);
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
      // The two street flights and their flat intermediate landing.
      if(a>=253){
        if(d>1)pavement(z,d,h+.014,false,x,width);
        else cutFlight(x,z,h,width,d,.16,Math.round((plazaTop-h)/.16));
        continue;
      }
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
  {
    for(const side of [-1,1]){
      const center=-3.5+side*29;
      slab(center,gardenTop+.035,168,5,.07,10.6,0x797555);
      for(const offset of [-2.5,2.5])slab(center+offset,gardenTop+.06,168,.16,.12,10.6,pale);
      for(const z of [162.7,173.3])slab(center,gardenTop+.06,z,5,.12,.16,pale);
      // Two aerial crown centres. Zelkova habit inferred from local
      // planting comparisons. Preserve the original summer crown height.
      const y=gardenTop,wood=0x746354;
      const fork=[center+.08*side,y+2.03,168];
      stem([center,y+.04,168],fork,.18,.125,wood,9);
      for(let j=0;j<7;j++){
        const a=side*.53+j*2.4,r=1.15+.4*Math.sin(3*j+side);
        const branch=[center+r*Math.cos(a),y+3.55+.4*Math.cos(j),168+r*Math.sin(a)];
        stem(fork,branch,.102,.061,wood,7);
        for(const k of [-1,1]){
          const angle=a+k*.46;
          const tip=[branch[0]+.69*Math.cos(angle),y+4.65+.51*Math.sin(2*j+k),branch[2]+.78*Math.sin(angle)];
          stem(branch,tip,.061,.018,wood,6);
          oval(...tip,1.02,1.18,1.06,k<0?0x4b6b3b:0x617e42,8);
          oval(tip[0]-.36*Math.cos(angle),tip[1]+.83,tip[2]-.36*Math.sin(angle),
            .93,.85,.94,j%2?0x71904c:0x627f3e,8);
          if(!coarse)for(let i=0;i<12;i++){
            const t=angle+i*2.4;
            bud(tip[0]+Math.cos(t),tip[1]+.4*Math.sin(i*4),tip[2]+Math.sin(t),
              .081,.032,.055,i%2?0x77904d:0x5e7c38);
          }
        }
      }
      for(const z of [165,171])clippedBox(center,y+.07,z,1.13,1.16,z+side);
      for(const [a,b,h] of hillRows){
        if(a>=156)break;
        const z=(a+b)/2;
        slab(center,h-2.2,z,12,4.48,b-a,0x42593d);
        blocks.push([center,z,12,b-a,h+.08]);
        if(z>141&&z<145||z>148&&z<152)
          slab(center,h+.094,z,8.4,.028,b-a,0x8f7e69);
        for(const offset of [-5.86,5.86])slab(center+offset,h+.06,z,.28,.12,b-a,shade);
      }
      // Four dark aerial panels. Low evergreen masses follow each
      // actual terrace instead of hovering over the falling ground.
      for(const [a,b,h] of hillRows){
        if(a>=156)break;
        const z=(a+b)/2;
        if(!(z>141&&z<145||z>148&&z<152))continue;
        for(let i=-3;i<=3;i++){
          const u=center+i*1.16,t=h+.11,d=(b-a)*.53;
          const top=t+.24+.04*Math.cos(i*1.4+side);
          skin([[u,t-.025,z,.48,d],[u,t+.12,z,.61,d],[u,top,z,.54,d*.95]],
            (i+side)%2?0x354d32:0x3a5638,8);
        }
      }
      for(const z of [140,146.5,153.7])for(let i=-4;i<=4;i++)
        clippedBox(center+i*1.14,stairLevel(-3.5,z)+.08,z,.66,.55,i+z);
    }
  }
  // Median between the two 16 m runs. Follow the surveyed bed extent
  // with clipped edges rooted on each grade, including the nine pauses.
  for(const [a,b,h] of hillRows){
    if(a<179||a>=253)continue;
    const z=(a+b)/2,d=(b-a)/2;
    if(z<182||z>244)continue;
    for(const x of [-9.5,2.5]){
      const top=h+.87+.068*Math.cos(z*1.2+x);
      const u=x+(x<0?.06:-.06);
      skin([[u,h+.045,z,.61,d*1.08],[u,h+.42,z,.82,d*1.32],
        [u,top-.13,z,.77,d*1.24],[u,top,z,.55,d*1.05]],
        Math.sin(z*.9+x)>0?0x486133:0x3f592e,8);
      if(!coarse)for(let k=0;k<4;k++){
        const p=u+.46*Math.sin(k*1.8+z),q=z+.61*d*Math.cos(k*2.4);
        for(const sign of [-1,1])bud(p+.026*sign,top,q,.029,.017,.015,0x728946);
      }
    }
  }
  for(let i=0;i<35;i+=2){
    const z=183+i*1.74,h=stairLevel(-3.5,z);
    for(const x of [-6.6,-3.5,-.4]){
      const r=.75+.09*Math.cos(i*3.7+x);
      skin([[x,h+.045,z,.49,.49],[x,h+.48,z,r,r],[x,h+.79,z,r*.77,r*.77],
        [x,h+.90,z,r*.38,r*.38]],0x536e3b,coarse?7:12);
    }
  }
  // Continuous dressed stone across the court and the two lower runs.
  // The faces turn over a bevel. Keep every walkable box at its old grade.
  function cutFlight(x,z,y,width,depth,rise,row,cross=false){
    const edge=z+depth/2,back=edge-depth;
    const section=[[back,y+.003],[edge-.027,y+.003],[edge+.009,y-.024],
      [edge+.009,y-.045],[edge+.003,y-.049],[edge+.003,y-rise+.002]];
    const pitch=3,first=x-width/2,last=x+width/2;
    const tones=[0xcac4b9,0xd4cec3,0xccc7bd,0xc6c0b5,0xd8d1c4];
    for(let k=0;k<5;k++){
      const p=[],idx=[];
      let l=first,j=0;
      while(l<last){
        const r=Math.min(last,l+(j===0&&row%2?pitch/2:pitch));
        const tone=tones[(j*7+row*3+Math.floor(j/4))%tones.length];
        const col=k===0?tone:k===1?0xe5dfd2:k===2?0xb3a99a:k===3?0x796f63:tone-0x171717;
        const a=p.length/3;
        for(const [u,v] of [section[k],section[k+1]])
          if(cross)p.push(-u,v,l+.008,-u,v,r-.008);
          else p.push(l+.008,v,u,r-.008,v,u);
        idx.push(a,a+2,a+1,a+1,a+2,a+3);
        const rgb=new T.Color(col);
        for(let i=0;i<4;i++)colors.push(rgb.r,rgb.g,rgb.b);
        l=r;j++;
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setIndex(idx);g.computeVertexNormals();
      const offset=points.length/3;
      points.push(...p);normals.push(...g.attributes.normal.array);
      for(const i of idx)indices.push(offset+i);
      g.dispose();
    }
  }
  for(let i=0;i<10;i++)
    cutFlight(0,56.24+i*.48,tread(i),112,.48,i===9?.11:.14,i);
  for(const [w,d,h,y,col] of [[26,13,.45,0,pale],[25,12,.95,.45,0xd6cfc7],[24.8,11.9,.18,1.4,pale]]){
    slab(axis,deck+y+h/2,-1.5,w,h,d,col);
  }
  blocks.push([axis,-1.5,26,13,Infinity]);
  for(let i=-5;i<=5;i++)slab(axis+i*2.1,deck+.93,4.51,.018,.94,.02,shade);
  // Low cut bouquets on the 0.50 m stone ledge. Keep the tribute
  // inside the protected base so the approach stays completely clear.
  // Infer layered florist chrysanthemums and roses, no dedications.
  for(const [i,dx] of [-8.2,-7.45,-6.77,-5.9,-4.2,-3.46,-2.68,-1.71,-.9,.12,.85,1.6,2.47,3.3,4.16,5.8,6.6,7.45,8.12].entries()){
    const x=axis+dx,y=deck+.45,z=4.75;
    const palette=[0xb42332,0xf1dfb6,0xc83a42,0xe3a5a4,0x951728];
    const count=coarse?5:9;
    for(let k=0;k<count;k++){
      const t=k*2.4+i,r=.28*Math.sqrt(k/count);
      const u=x+r*Math.sin(t),v=z+.51*r*Math.cos(t);
      const h=y+.17+.11*(1-r/.28)+.03*Math.sin(5*i+k);
      stem([x,y+.014,z+.17],[u,h,v],.009,.016,0x355434,5);
      const tint=palette[(i+(k%4===3?1:0))%palette.length];
      const w=.082+.018*Math.cos(i+3*k);
      skin([[u,h-.064,v,w*.37,w*.37],[u,h-.012,v,w,w],
        [u,h+.034,v,w*.78,w*.78],[u,h+.055,v,w*.32,w*.32]],tint,coarse?7:12);
      if(!coarse){
        const paleCentre=tint===0xf1dfb6;
        oval(u,h+.05,v,.035,.018,.035,paleCentre?0xe7b555:0x902433,6);
        for(let j=0;j<6;j++){
          const a=t+j*Math.PI/3;
          bud(u+.62*w*Math.cos(a),h+.029,v+.62*w*Math.sin(a),
            .031,.027,.031,tint);
        }
      }
    }
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      stem([x,y+.045,z],[x+.354*Math.sin(a),y+.104,z+.207*Math.cos(a)],.069,.004,j%2?0x355432:0x51713d,5);
    }
    stem([x-.08,y+.044,z+.11],[x+.08,y+.044,z+.11],.041,.041,0xb63838,6);
  }
  // Two independent stationary castings. Profile rings give the coats
  // separate hems, shoulders and collars, with relief on the front.
  function casting(x,long){
    const h=deck+2.18,z=-1.5;
    slab(x,h-.30,z,8.9,.60,6,0xffffff);
    const first=colors.length;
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
      // The free arm on the long coat folds behind the body. On the
      // shorter coat the sleeve ends in the side pocket.
      const bent=k===1;
      const elbow=bent?(long?[3.42,13.09,-1.11]:[3.65,12.96,.41]):[-3.05,12.81,.08];
      const wrist=bent?(long?[1.93,11.77,-1.99]:[2.48,11.06,1.27]):[-2.98,9.88,.83];
      ell(k*2.42,15.01,0,.98,1.09,1.12,bronze);
      line([k*2.42,15.15,0],elbow,.99,.84,bronze);
      ell(...elbow,.85,.85,.85,bronze);
      line(elbow,wrist,.84,.6,bronze);
      if(bent){
        if(!long)line([2.03,11.47,1.66],[2.95,10.57,1.19],.098,.082,bronze);
        continue;
      }
      ell(wrist[0],wrist[1]-.48,wrist[2],.43,.67,.45,edge);
      for(let j=-1;j<=2;j++)ell(wrist[0]+j*.17,wrist[1]-.92,wrist[2]+.22,.11,.37,.15,bronze);
    }
    if(long){
      const elbow=[-3.78,16.49,2.22],cuff=[-4.51,18.15,5.43];
      line([-2.14,15.21,0],elbow,1.08,.85,bronze);
      ell(...elbow,.86,.86,.86,bronze);
      line(elbow,cuff,.86,.56,bronze);
      // A continuous forward gesture, palm down and fingers together.
      const hand=(u,v,w)=>[-4.51+u-.24*w,18.15+v+.49*w,5.43+w];
      const palm=new T.SphereGeometry(1,20,12).scale(.48,.235,.74);
      palm.rotateX(-.455).rotateY(-.235);
      add(palm.translate(...pt(hand(0,0,.5))),bronze);
      for(let j=0;j<4;j++){
        const u=(j-1.5)*.199;
        const tip=hand(u*1.08,-.055,[1.59,1.74,1.79,1.68][j]);
        line(hand(u,0,.81),tip,.123,.085,bronze);
        ell(...tip,.085,.085,.085,bronze);
      }
      line(hand(.31,0,.31),hand(.57,-.115,1.09),.169,.105,bronze);
    }
    if(long)for(let i=0;i<3;i++)ell(.05,10.62+i*.81,1.64,.103,.103,.09,edge);
    // Paired castings, proportions estimated from Commons:
    // Statues_of_Kim_Il-Sung_and_Kim_Jong-Il_on_Mansudae_Hill.jpg
    // The bronze uses neutral vertex values for recesses in the metal.
    colors.fill(1,first);
    const metalWhite=0xffffff;
    function surface(rows,segments,sample){
      const p=[],idx=[],g=new T.BufferGeometry(),start=colors.length;
      const shade=[];
      for(let j=0;j<=rows;j++)for(let i=0;i<segments;i++){
        const [u,y,d,light=1]=sample(i*2*Math.PI/segments,j/rows);
        p.push(...pt([u,y,d]));shade.push(light);
        if(!j)continue;
        const a=(j-1)*segments+i,b=(j-1)*segments+(i+1)%segments;
        idx.push(a,b,a+segments,b,b+segments,a+segments);
      }
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setIndex(idx);g.computeVertexNormals();add(g,metalWhite);
      for(let i=0;i<shade.length;i++)colors.fill(shade[i],start+3*i,start+3*i+3);
    }
    // Height, half width, front and back. Continue the neck into the
    // collars and carry the underside of the jaw back towards the ears.
    const profile=long?
      [[16.27,.86,.87,-.9],[16.68,.84,.95,-.94],[16.92,.85,1.115,-.97],
       [17.2,.925,1.251,-1.02],[17.51,1.04,1.29,-1.09],[17.84,1.07,1.25,-1.14],
       [18.18,1.07,1.19,-1.16],[18.49,1.08,1.2,-1.14],[18.8,1.06,1.17,-1.08],
       [19.12,.93,.98,-.98],[19.42,.56,.5,-.54],[19.5,0,0,0]]:
      [[16.27,.91,.85,-.92],[16.68,.87,.93,-.96],[16.92,.885,1.14,-1],
       [17.2,.967,1.21,-1.04],[17.51,1.09,1.24,-1.12],[17.84,1.13,1.24,-1.17],
       [18.18,1.07,1.18,-1.17],[18.49,1,1.16,-1.14],[18.8,.97,1.13,-1.08],
       [19.12,.9,.95,-.98],[19.42,.54,.5,-.54],[19.5,0,0,0]];
    const curves=profile[0].map((_,i)=>new T.SplineCurve(profile.map((r,j)=>new T.Vector2(j,r[i]))));
    const bell=t=>Math.exp(-t*t);
    const smile=long?.359:.341,eye=long?.39:.378;
    // Concentrate rings around the eyelids and mouth.
    const rows=coarse?100:164;
    const sections=Array.from({length:rows+1},(_,i)=>{
      const t=i/rows;
      const station=t<.16?3.5*t/.16:t<.84?3.5+3.5*(t-.16)/.68:7+4*(t-.84)/.16;
      return curves.map(q=>q.getPoint(station/11).y);
    });
    surface(rows,coarse?88:128,(a,t)=>{
      a-=.76*Math.sin(a);
      const [y,w,front,back]=sections[Math.round(t*rows)];
      const u=w*Math.sin(a),c=Math.cos(a),v=Math.abs(u);
      let depth=(front+back+(front-back)*c)/2,light=1;
      if(c>0){
        const relief=(x0,y0,rx,ry)=>bell((v-x0)/rx)*bell((y-y0)/ry);
        const cheek=long?.166:.205;
        depth+=c*(
          cheek*relief(.56,17.92,.36,.31)+.09*relief(.73,17.58,.4,.45)
          -.04*relief(.298+(17.8-y)*.61,17.68,.066,.206)
          +.154*relief(0,17.134,.395,.18)+.04*relief(.34,17.23,.25,.21)
          -.072*relief(0,16.934+.54*v*v,.68,.102)-.015*relief(0,16.89,.53,.098)
          +.085*relief(0,17.56,.42,.24)+.011*relief(.056,17.71,.036,.06)
          +.164*relief(0,18.13,.135,.39)+.18*relief(0,17.903,long?.147:.166,.153)
          +.092*relief(.169,17.847,.095,.102)-.026*relief(.141,17.795,.055,.032));
        light*=1-.84*relief(.141,17.795,.066,.04);
        // Both upper lips arch over a narrow opening. Taper the visible
        // ridge of the teeth towards the corners instead of raising them.
        const m=v/smile,lip=17.554+(long?0:.018)+.036*m*m;
        const dy=y-lip,span=Math.max(0,1-m*m),mask=bell(m**5);
        const gap=(long?.076:.059)*Math.sqrt(span);
        const teeth=bell((dy-.009)/.04)**.7*bell((m/.84)**4);
        const seam=bell(Math.sin(11*Math.PI*m)/.36);
        depth+=mask*(.048*bell((dy-gap-.036)/.065)
          +.053*bell((dy+gap+.059)/.092)-.014*bell(dy/.066)
          +teeth*(.013-.002*seam))-.049*relief(smile,17.596,.079,.078);
        if(span>0&&Math.abs(dy)<gap+.022){
          const opening=Math.min(1,(gap+.022-Math.abs(dy))/.024);
          const enamel=(dy>-.032&&dy<gap-.006)?1.3-.45*seam:.07;
          light*=1-opening*(1-enamel);
        }
        // Upper lid, recessed eye, lower lid and brow follow separate arcs.
        const q=(v-eye)/(long?.212:.205),arch=Math.max(0,1-q*q);
        const base=18.191+(long?0:-.014)+.017*q;
        const upper=base+(long?.113:.093)*arch,lower=base+.016*arch;
        const socket=bell(q**3);
        depth+=c*(-.086*relief(eye,18.24,.29,.165)
          +.099*relief(eye,18.216,.22,.117)
          +socket*(.032*bell((y-upper-.023)/.026)-.02*bell((y-upper-.082)/.026)
            +.032*bell((y-lower+.042)/.063))
          +.061*relief(eye,18.47-.028*q*q,.29,.088));
        if(arch>0){
          const iris=relief(eye,base+.069,.072,.062);
          const lidShade=bell((y-upper)/.021);
          const inside=Math.min(1,Math.max(0,Math.min(upper-y,y-lower)*55));
          light*=(1-.86*lidShade*socket)*(1+.85*inside)*(1-.96*Math.min(1,iris*1.56))
            *(1-.56*bell((y-lower)/.015)*socket);
          light+=1.5*relief(eye-.018,base+.074,.014,.013);
        }
        light*=1-.48*relief(eye,18.488-.024*q*q,.24,.026);
      }
      return [u,y,depth,light];
    });
    // Hairline falls behind the ears. Sweep the flutes back from the
    // temples, with a higher, fuller wave on the shorter jacket.
    surface(coarse?16:30,coarse?88:176,(a,t)=>{
      const c=Math.cos(a),s=Math.sin(a),arc=t*Math.PI/2;
      const root=18.11+.79*c-.25*s*s+.02*s+(long?.02*c:.038*c);
      const wave=Math.sin(arc),height=(long?19.535:19.623)-root;
      const groove=.034*Math.cos((long?29:22)*a+1.1*wave+6*s-7*s*wave)+.012*Math.cos(47*a+3*wave);
      const r=Math.cos(arc)*(1+groove+.055*Math.sin(arc*2)-.32*(1-t)**42);
      return [(long?1.14:1.144)*s*r,root+height*wave+.45*groove*r,
        -.071+(1.21+.064*c)*c*r+.044*c*Math.sin(arc*2)];
    });
    const wire=(path,r,closed=false)=>{
      const curve=new T.CatmullRomCurve3(path.map(q=>new V(...pt(q))),closed);
      add(new T.TubeGeometry(curve,coarse?20:36,r,coarse?5:8,closed),metalWhite);
    };
    for(const k of [-1,1]){
      ell(k*1.093,17.84,.02,.146,.34,.22,metalWhite);
      wire([[1.15,17.64,.14],[1.21,17.83,.16],[1.215,18.064,.1],[1.11,18.133,.06]]
        .map(([u,y,d])=>[k*u,y,d]),.043);
      const width=long?.321:.328,height=long?.246:.208;
      const frame=(u,v)=>{
        const q=.09+width*(1+u);
        return [k*q,18.197+height*v+.031*u,1.424-.42*q*q];
      };
      wire([[-1,.6],[-.8,.96],[.41,1],[.94,.82],[1,.34],[.89,-.62],
        [.6,-.94],[-.52,-.96],[-.9,-.64]].map(q=>frame(...q)),long?.015:.019,true);
      wire([frame(1,.45),[k*1.01,18.267,.76],[k*1.116,18.106,.14],[k*1.12,18.02,-.1]],.017);
    }
    wire([[-.101,18.33,1.419],[0,18.35,1.435],[.101,18.33,1.419]],.018);
    // The shorter jacket casting stands slightly lower in front views.
    // Estimate the ratio about the soles, keeping both stone bases fixed.
    if(!long)for(let i=first;i<points.length;i+=3){
      points[i]=x+(points[i]-x)*.958;
      points[i+1]=h+(points[i+1]-h)*.958;
      points[i+2]=z+(points[i+2]-z)*.958;
    }
  }
  const startCast=indices.length;
  casting(-7.5,true);casting(3.9,false);
  const endCast=indices.length;

  // Flanking granite standards and bronze processions. The figures
  // are an abbreviated relief study, not a person-by-person inventory.
  for(const side of [-1,1]){
    const x=side*47.6;
    // Survey envelope retained. Build the pale stone support in courses,
    // keeping the plinth within the protected 10 x 53 m rectangle.
    slab(x,deck+.24,31,10,.48,53,0xc7c1b7);
    slab(x,deck+.54,31,9.91,.12,52.91,shade);
    slab(x,deck+1.88,31,9.54,2.56,52.54,0xb8b3ab);
    for(let tier=0;tier<3;tier++){
      const y=deck+.60+(tier+.5)*2.56/3;
      for(const face of [-1,1]){
        // Return the end blocks around both corners and break the bond.
        const n=tier===1?21:20,d=52.54/n;
        for(let j=0;j<n;j++){
          const tone=[0xe1ddd5,0xded9d1,0xe6e2db,0xdcd8d1][(j+3*tier)%4];
          slab(x+face*4.81,y,4.73+(j+.5)*d,.10,.84,d-.018,tone);
        }
        const w=9.72/(tier===1?5:4);
        for(let j=0;j<(tier===1?5:4);j++)
          slab(x-4.86+(j+.5)*w,y,31+face*26.32,w-.018,.84,.1,pale);
      }
    }
    slab(x,deck+3.22,31,9.80,.12,52.80,shade);
    slab(x,deck+3.42,31,10,.28,53,pale);
    slab(x,deck+3.7,31,9,.32,51,shade);
    blocks.push([x,31,10,53,Infinity]);
    // Mansu Hill guide, p.18. A 22.8 m stone flag rises out of each
    // procession. Vary the folds with height, keeping the foot clear.
    const folds=coarse?6:12,runs=coarse?60:96;
    const pos=[],faces=[],course=folds+1;
    for(let j=0;j<=runs;j++){
      const t=j/runs,wave=Math.sin(t*Math.PI);
      const top=13.4+9.4*t+wave*(1.54*Math.sin(14*t)+.54*Math.sin(25*t));
      for(const face of [-1,1])for(let k=0;k<=folds;k++){
        const f=k/folds,phase=t*16+f*1.2;
        const roll=wave*(.72*Math.sin(phase)+.23*Math.sin(phase*2.1));
        const half=.64+.16*(1-f)+.21*f**8+.35*t**24;
        pos.push(x+side*roll*(.19+f)+face*half,deck+3.75+(top-3.75)*f,6+50*t);
      }
    }
    function quad(a,b,c,d){faces.push(a,b,c,a,c,d)}
    for(let j=0;j<runs;j++){
      const a=j*2*course,b=a+2*course;
      for(let k=0;k<folds;k++){
        quad(a+k,b+k,b+k+1,a+k+1);
        quad(a+course+k,a+course+k+1,b+course+k+1,b+course+k);
        if(!j)quad(k,k+1,course+k+1,course+k);
        if(j===runs-1)quad(b+k,b+course+k,b+course+k+1,b+k+1);
      }
      quad(a+folds,b+folds,b+folds+course,a+folds+course);
    }
    const standard=new T.BufferGeometry();
    standard.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    standard.setIndex(faces);standard.computeVertexNormals();add(standard,0x932f24);
    // Two 50 m reliefs per standard. The spacing is compositional,
    // not an identification or count of individuals. Keep both ranks
    // on the cap and stagger the groupings on opposite faces.
    for(const face of [-1,1])for(let i=0;i<43;i++){
      const out=side*face,phase=i+(face===1?3:0)+(side===1?1:0);
      const u=x+out*((i%2?2.96:1.89)+.14*Math.sin(phase*7));
      const z=6.96+1.14*i+.12*Math.sin(phase*3),h=deck+3.85;
      const patina=[0x55483a,0x413e34,0x63513d,0x494333][phase%4];
      const f=.91+.077*Math.sin(phase*13)+.042*Math.cos(phase*1.3);
      const lean=.29*Math.cos(7*phase),stride=.39+.27*Math.sin(phase*6.8);
      const p=(a,b,d)=>[u+a*out,h+b*f,z+d+lean*b/5];
      const n=coarse||face===1?6:8,coat=phase%5===2,skirt=phase%9===4;
      for(const k of [-1,1]){
        const knee=p(.29*k,1.26,k*stride*.54+.18);
        if(!skirt)stem(p(.39*k,.09,k*stride),knee,.21,.29,patina,n);
        if(!skirt&&!coat)stem(knee,p(k*.27,2.71,0),.29,.4,patina,n);
        stem(p(.39*k,.13,k*stride-.15),p(.39*k,.13,k*stride+.32),.16,.13,patina,n);
        const up=(phase%6===0||phase%7===1)&&k>0,reach=Math.sin(4*phase+k);
        const elbow=p(k*.91,up?5.06:3.55,reach*.54);
        const hand=p(k*(up?1:.66),up?5.94:3.61+.89*reach,.74+reach*.59);
        stem(p(k*.62,4.35,.04),elbow,.33,.26,patina,n);
        stem(elbow,hand,.26,.18,patina,n);
        oval(...hand,.22,.29,.21,patina,n);
      }
      const hem=skirt?[.21,.85,.86]:coat?[1.14,.84,.74]:[2.17,.76,.59];
      skin([hem,[2.63,.66,.55],[2.95,.57,.46],[3.8,.69,.5],[4.35,.83,.42],[4.58,.34,.34]].map(([y,w,d])=>[...p(0,y,0),w,d,skirt?.11:.046]),patina,n+2);
      oval(...p(0,4.97,.16),.418,.59*f,.47,patina,n);
      oval(...p(.22,4.94,.53),.14,.17,.14,patina,6);
      if(phase%3)oval(...p(0,5.29,.22),.49,.25,.58,patina,n);
      if(phase%5===2)stem(p(-.34,2,-.53),p(-.55,6.72,.92),.091,.062,patina,6);
    }
  }
  // Same strips for the visible stone and the walkable surfaces.
  for(const [a,b,h,z,w,kind] of museumRows){
    const x=(a+b)*.5,d=b-a;
    const road=kind==='road',step=kind==='step',ramp=kind==='slope';
    const tone=road?0x817f7b:ramp?0x96938e:step?0xddd7c9:0xc9c2b5;
    slab(x,h-1.38-(ramp?.045:0),z,d,2.76,w,tone);
    blocks.push([x,z,d,w,h]);
    if(road)continue;
    if(step){
      // Rotate the already fitted granite units onto the cross-axis.
      cutFlight(z,-x,h,w-.44,d,.16,Math.round((h+14.08)/.16),true);
    }else if(ramp){
      // A continuous incline over the 36 existing 8 cm collision
      // increments. The finish never goes below its support.
      const low=h-.036,high=h+.044,n=7;
      for(let k=0;k<n;k++){
        const l=z-w/2+.22+k*(w-.44)/n,r=l+(w-.44)/n;
        const p=[a,low,l+.009,a,low,r-.009,b,high,r-.009,b,high,l+.009];
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(p,3));
        g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
        add(g,[0xb1aca1,0xb5b0a6,0xbab4ab][(k+Math.floor((a+129)/3))%3]);
      }
    }else{
      // Paved pauses, including the street foot and upper turning pad.
      const courses=Math.max(1,Math.round(d/1.16));
      for(let row=0;row<courses;row++){
        const dx=d/courses,cx=a+(row+.5)*dx;
        const span=w-(kind==='landing'?.44:0),n=Math.ceil(span/2.1)+row%2;
        for(let k=0;k<n;k++){
          const cz=z-span/2+(k+.5)*span/n;
          slab(cx,h+.005,cz,dx-.015,.01,span/n-.016,
            [0xc4bdb1,0xd2cbbf,0xcac3b8][(k+row)%3]);
        }
      }
    }
    for(const side of [-1,1]){
      if(kind!=='foot'&&kind!=='top')slab(x,h+.025,z+side*(w/2-.11),d,.05,.22,pale);
      if(a>=-201&&a< -163){
        const middle=z+side*11.58;
        slab(x,h-1.24,middle,d,2.56,4.16,0x756f46);
        blocks.push([x,middle,d,4.16,h+.04]);
        slab(x,h+.045,middle+side*1.98,d,.09,.2,shade);
      }
    }
  }
  // Clipped round crowns on short stems. The five landings and tree
  // positions use the visible alternating bands at the street entrance.
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const x=-197.4+i*7.38,z=-21.5+side*11.58,h=museumSurface(x,-21.5);
      // The five pairs occupy the original alternating bands. A clipped
      // broadleaf crown with visible trunk forks and a continuous skirt.
      const r=2.31+.17*Math.sin(5*i+side);
      stem([x,h-.18,z],[x,h+2.6,z],.215,.12,0x5a4736,8);
      blocks.push([x,z,.38,.38,h+2.6]);
      for(let j=0;j<6;j++){
        const t=j*Math.PI/3+.13*i,dx=Math.cos(t),dz=Math.sin(t);
        const joint=[x+dx*.54,h+1.94,z+dz*.54];
        stem([x,h+1.22,z],joint,.103,.072,0x624a34,7);
        for(const turn of [-.35,.35])
          stem(joint,[x+1.52*Math.cos(t+turn),h+2.65,z+1.52*Math.sin(t+turn)],.071,.028,0x725840,5);
      }
      skin([[x,h+1.83,z,r*.41,r*.38],[x,h+2.27,z,r*.86,r*.78,.028],
        [x,h+3.24,z,r,r*.96,.032],[x,h+4.25,z,r*.79,r*.74,.031],
        [x,h+4.91,z,r*.36,r*.39]],0x3b6038,coarse?12:20);
      for(let j=0;j<18;j++){
        const a=j*2.4+.43*i,dy=j/17*2-1,reach=.81*r*Math.sqrt(1-dy*dy);
        const u=x+reach*Math.cos(a),v=z+reach*Math.sin(a),y=h+3.42+dy*1.29;
        oval(u,y,v,.69,.61,.62,[0x486d39,0x567744,0x45683c][j%3],coarse?6:8);
        if(!coarse)for(let k=0;k<7;k++){
          const angle=a+(k-3)*.23;
          bud(u+.65*Math.cos(angle),y+.18*Math.sin(k*3),v+.60*Math.sin(angle),.066,.024,.043,0x74904b);
        }
      }
    }
  }
  // 12 Aug 2025 side approach, embassy photo W020250812531194291932.
  // Two sloped lawn panels with light coping and a level break.
  for(const sign of [-1,1]){
    for(const [start,end,lo,hi] of [[-26.3,-31.1,-2.24,-.32],[-31.1,-32.5,-.32,-.32],[-32.5,-37.3,-.32,1.6]]){
      function bankStrip(x,w,height,offset,tone){
        const g=new T.BoxGeometry(w,height,start-end),p=g.attributes.position;
        for(let k=0;k<p.count;k++)p.setY(k,p.getY(k)-height/2+offset+(hi+lo)/2-p.getZ(k)*(hi-lo)/(start-end));
        g.computeVertexNormals();
        add(g.translate(x,0,(start+end)/2),tone);
      }
      // The entrance beds share the stair footing. Separate the
      // retaining stone from the sloping turf instead of green walls.
      bankStrip(-82.5+sign*4,2.68,4.39,-.035,0xb4aea1);
      bankStrip(-82.5+sign*4,2.68,.11,.075,0x637d3e);
      bankStrip(-82.5+sign*5.26,.16,4.54,.11,pale);
      const rows=Math.ceil((start-end)*(coarse?2:6));
      const grass=[[],[]];
      for(let j=0;j<rows;j++){
        const f=(j+.5)/rows,z=start+f*(end-start);
        const y=lo+f*(hi-lo)+.074;
        for(let i=0;i<(coarse?4:9);i++){
          const offset=(i+.5+.24*Math.sin(i*7+j*2))*(coarse?.59:.26);
          const x=-82.5+sign*(2.78+offset);
          const blade=.044+.019*Math.cos(i*4+j*3);
          for(const k of [-1,1]){
            const p=grass[(i+j)%2];
            const a=[x-.026,y-.009,z],b=[x+.026,y-.009,z],c=[x+k*.035,y+blade,z+k*.017];
            const d=[x,y-.009,z-.027],e=[x,y-.009,z+.027],f=[x+k*.022,y+blade,z];
            if(k>0)p.push(...c,...b,...a,...d,...e,...f);
            else p.push(...a,...b,...c,...f,...e,...d);
          }
        }
      }
      for(const [i,p] of grass.entries()){
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(p,3));
        g.computeVertexNormals();add(g,i?0x879e50:0x547138);
      }
    }
  }
  const px=-82.5,pz=-24.95,py=museumSurface(px,pz);
  slab(px,py+.29,pz,1.32,.58,1.32,0xb4b2a9);
  slab(px,py+.58,pz,1.44,.1,1.44,pale);
  slab(px,py+.64,pz,1.27,.04,1.27,0x5b4936);
  // Clipped evergreen in the square pot. Branches meet the existing
  // soil and stay within the two clear lanes beside the stone surround.
  stem([px,py+.65,pz],[px,py+1.28,pz],.091,.048,0x514031);
  skin([[px,py+1.04,pz,.32,.32],[px,py+1.24,pz,.58,.57,.03],
    [px,py+1.54,pz,.62,.60,.025],[px,py+1.74,pz,.42,.40]],0x315333,14);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6,u=Math.cos(a),v=Math.sin(a);
    const x=px+.45*u,z=pz+.45*v,y=py+1.41+.12*Math.sin(j*4);
    stem([px,py+.87,pz],[x,y,z],.048,.012,0x514031,6);
    oval(x,y,z,.23,.25,.23,[0x284330,0x36582a,0x446432][j%3],8);
    if(coarse)continue;
    for(let k=0;k<4;k++){
      const t=a+k*.32-.48,bx=px+.63*Math.cos(t),bz=pz+.63*Math.sin(t);
      stem([x,y,z],[bx,y+.18,bz],.011,.004,0x5e713a,4);
      for(const side of [-1,1]){
        bud(bx+.026*side,y+.16,bz,.028,.012,.016,0x769452);
        bud(bx,y+.19,bz+.022*side,.015,.011,.024,0x647f3e);
      }
    }
  }
  // Wrap the existing pale panel construction around the setbacks
  // visible over the south gallery. Local profiles inferred from the
  // court elevation. Stay above the lower roof and every interior.
  function returnBays(across,wall,left,right,roof,count){
    const length=right-left,step=length/count,base=8.04,top=roof-2.45;
    const course=(u,y,out,w,h,d,col)=>{
      if(across)slab(u,y,wall+out,w,h,d,col);
      else slab(wall-out,y,u,d,h,w,col);
    };
    const mid=(left+right)/2;
    course(mid,base+.39,.31,length,.78,.68,0xbcb4a8);
    course(mid,top+.19,.40,length,.39,.88,0x827c73);
    course(mid,top+.49,.52,length,.21,1.09,0xd4d0c8);
    for(let j=0;j<count;j++){
      const u=left+(j+.5)*step,h=top-base-1.1,y=base+.86+h/2;
      course(u,y,.10,step-.16,h,.24,0xbcbab2);
      course(u,y,.24,step-1.39,h-.77,.22,0xe3dfd7);
      course(u,base+.97,.39,step-1.06,.26,.38,0xcec8be);
      course(u,top-.36,.39,step-1.06,.24,.38,0xddd9d0);
      if(!coarse)for(let i=1;i<Math.floor(h);i++)
        course(u,base+.88+i,.352,step-1.4,.02,.014,0xc2beb6);
    }
    for(let j=0;j<=count;j++){
      const u=left+j*step+(j===0?.50:j===count?-.50:0);
      course(u,(base+top)/2,.46,.98,top-base,.96,0xe9e6dd);
      course(u,top-.37,.53,1.12,.68,1.09,0xf2eee4);
    }
  }
  returnBays(false,-95,-65,-41,26,3);
  returnBays(true,-65,-132,-95,24,4);
  returnBays(false,-132,-157,-65,24,10);
  // Museum footprint split at the surveyed setbacks.
  function wing(x,z,w,d,h){
    slab(x,(h-18)/2,z,w,h+18,d,0xd7d5ce);
    slab(x,h-.62,z,w+2.6,1.26,d+2.6,pale);
    slab(x,h-1.52,z,w+.75,.5,d+.75,shade);
    blocks.push([x,z,w,d,h]);
  }
  // Leave the southern portal and its entrance hall open to the court.
  wing(-3,-73,134,64,26);wing(74.5,-81.5,21,47,26);
  slab(74.5,25.38,-49.5,23.6,1.26,19.6,pale);
  wing(-82.5,-85,25,40,26);
  slab(-82.5,16.9,-53,25,18.2,24,0xd7d5ce);
  slab(-82.5,25.38,-53,26.8,1.26,26.6,pale);
 wing(-10.5,-120.5,169,31,25.9);
  wing(-113.5,-111,37,92,24);wing(-75.5,-146.5,39,21,24);
  // OFM 1080320410 and 2531488630. Three raised bays, pale
  // hipped ends, darker perimeter channel and segmented rear deck.
  // Roof finish, pitch and joint intervals interpreted from overhead.
  wing(10.5,-79,105,42,33);
  const zinc=0x809c98,flashing=0x516966,lead=0x687d79;
  function hip(x,z,w,d,y,rise,color){
    const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2];
    const f=[x-w/2,y,z+d/2],g=[x+w/2,y,z+d/2];
    const delta=Math.max(0,(d-w)/2);
    const m=[x,y+rise,z-delta],n=[x,y+rise,z+delta];
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute([a,m,b,a,f,m,f,n,m,b,m,g,m,n,g,f,g,n].flat(),3));
    geo.computeVertexNormals();add(geo,color);
    for(const [p,q] of [[a,m],[b,m],[f,n],[g,n],[m,n]])stem(p,q,.105,.105,flashing,5);
  }
  slab(10.5,33.07,-79,100,.15,38,0x384947);
  slab(10.5,33.26,-79,98,.32,36,zinc);
  for(const x of [-38.5,59.5])slab(x,33.69,-79,.32,.75,36.4,pale);
  for(const z of [-97,-61])slab(10.5,33.69,z,98,.75,.32,pale);
  for(const x of [-24.5,45.5]){
    slab(x,33.72,-79,26,.62,31,lead);
    hip(x,-79,26,31,34.03,1.85,0xa8b6a8);
  }
  slab(10.5,33.77,-79,44,.72,31,0x679e9e);
  for(const side of [-1,1]){
    const face=new T.BoxGeometry(44,.15,15.54);
    add(face.rotateX(side*.063).translate(10.5,34.64,-79+side*7.75),side===1?0x7badac:0x639898);
    for(let j=0;j<=11;j++){
      const x=-11.5+j*4;
      stem([x,35.2,-79],[x,34.21,-79+side*15.5],.068,.068,lead,5);
    }
  }
  slab(10.5,35.24,-79,44.1,.15,.44,flashing);
  // Three small recessed grids along the forward roof corners.
  for(const [x,z] of [[-88,-49],[79,-49],[79,-96]]){
    slab(x,26.22,z,8,.44,5.6,shade);
    slab(x,26.46,z,7.4,.08,5,0x484d4e);
    for(let k=-2;k<=2;k++)slab(x+k*1.33,26.56,z,.15,.14,5,0xaaa69f);
    for(let k=-1;k<=1;k++)slab(x,26.57,z+k*1.45,7.4,.15,.14,0xaaa69f);
  }
  slab(68.5,26.84,-79,9,1.65,16,flashing);
  slab(68.5,27.71,-79,9.3,.16,16.3,zinc);
  // Narrow rear apron, divided roof field and south return.
  slab(8.5,26.04,-106.4,128,.22,3.8,0xb17564);
  slab(8.5,26.13,-120.5,126,.38,24,0xbcb1a0);
  for(let k=0;k<=12;k++)slab(-54.5+10.5*k,26.36,-120.5,.15,.11,24,0x847d70);
  for(const z of [-132.5,-108.5])slab(8.5,26.47,z,126,.36,.32,0x93897b);
  slab(-78,26.26,-103,38,.56,22,0xaaa090);
  slab(-78,26.58,-103,38,.12,.25,0x827969);
  for(let k=0;k<4;k++)slab(-124+k*8,24.06,-111,.11,.12,89,0x9d968c);
  // Approximate the roof slopes with nested contact surfaces.
  blocks.push([10.5,-79,98,36,33.42],[68.5,-79,9.3,16.3,27.79],
    [8.5,-120.5,126,24,26.32],[-78,-103,38,22,26.54]);
  for(let k=0;k<6;k++){
    const f=k/6;
    for(const x of [-24.5,45.5])blocks.push([x,-79,26*(1-f),31-26*f,34.18+1.85*f]);
    blocks.push([10.5,-79,44,31*(1-f),34.29+f]);
  }

  // Three light courses over a recessed shadow band. Centre block
  // sits behind the lower gallery and has a separate projecting cap.
  for(const [x,y,z,width] of [[-5,26,-41,180],[10.5,33,-58,105]]){
    slab(x,y-1.88,z-.05,width+.7,.46,1.84,0x827c73);
    slab(x,y-1.49,z,width+1.6,.32,2.36,0xcac5bc);
    slab(x,y-.72,z,width+3.2,1.17,3.8,0xe9e6de);
    slab(x,y-.08,z,width+3.46,.18,4.12,0xf4f0e9);
    for(let j=1;j<width/5;j++)slab(x-width/2+j*5,y-.72,z+1.91,.026,1.08,.03,shade);
  }
  // Recessed louvres below the continuous roof overhang.
  for(let j=0;j<45;j++){
    const x=-93+j*4;
    slab(x,23.93,-39.03,3.48,.73,.22,0x484843);
    for(const y of [23.78,24.07])slab(x,y,-38.89,3.49,.065,.16,0x999996);
  }
  // Raised gallery behind the forward cornice. Carry the pale vertical
  // divisions up to the shadow line so they read from the lower plaza.
  for(let i=-7;i<=7;i++){
    const x=10.5+i*6.5;
    slab(x,28.6,-57.78,6.42,5,.46,0xd1d0c9);
    slab(x,28.65,-57.51,5.71,4.68,.21,0xe4e1db);
    slab(x-3.18,28.66,-57.44,.44,4.95,.93,0xf1ede4);
    slab(x,30.78,-57.35,6.37,.24,.49,shade);
  }
  slab(-3,4,-40.8,134,8,1.2,0xdedbd2);
  slab(-5,7.3,-40,180,1.3,2.8,shade);
  // Fit the two unequal wings to their actual end walls. The panorama
  // occupies [-42,38]. No openings inferred behind the solid panels.
  for(const [left,right] of [[-95,-42],[38,85]]){
    const pitch=(right-left)/5;
    for(let j=0;j<=5;j++){
      const u=left+j*pitch;
      const pier=u+(j===0?.63:j===5?-.63:0);
      slab(pier,15.75,-39.53,1.24,15.7,2.94,0xe9e6dd);
      slab(pier,8.32,-39.37,1.36,.76,2.9,0xc7c2b9);
      slab(pier,23.04,-39.34,1.36,.82,2.96,0xf1efe7);
      if(j===5)break;
      const a=u+(j===0?1.25:.62),b=u+pitch-(j===4?1.25:.62);
      const x=(a+b)/2,w=b-a;
      slab(x,15.75,-40.27,w,15.6,1.52,0xbebbb4);
      slab(x,15.72,-39.49,w-.44,14.7,.18,pale);
      slab(x,8.28,-39.32,w,.55,.58,0xd3cec6);
      slab(x,23.13,-39.25,w,.61,.65,0xd8d5cb);
      slab(x,18.82,-39.22,.95,1.1,.42,pale);
      if(!coarse){
        for(let k=1;k<16;k++)slab(x,8.05+k*.96,-39.397,w-.46,.019,.025,0xbcbcb7);
        for(let k=-1;k<=1;k++)slab(x+k*(w-.44)/4,15.8,-39.397,.014,14.49,.025,0xc8c7c1);
        slab(x,18.82,-38.99,.74,.89,.07,0xd6d5cb);
        slab(x,18.82,-38.93,.58,.71,.08,pale);
      }
      if(u>=-70&&u+pitch<=64)for(let k=0;k<9;k++)
        slab(u+pitch/2,1.9+.58*k,-40.19,pitch-.08,.018,.035,shade);
    }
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
  // Paektu panorama. Preserve the existing skyline anchors and break
  // the snowfields into nested spurs instead of repeated diagonal bars.
  function brokenLine(path,spread){
    const line=[path[0]];
    function split(a,b,amp){
      if(b[0]-a[0]<5){line.push(b);return}
      const f=.4+.2*rand();
      const m=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f+amp*(rand()-.5)];
      split(a,m,amp*.64);split(m,b,amp*.64);
    }
    for(let i=1;i<path.length;i++)split(path[i-1],path[i],spread);
    return line;
  }
  const summit=brokenLine(ridge,19);
  polygon('#f5f1e6',...summit,[1536,300],[0,300]);
  ctx.save();ctx.clip();
  for(let j=0;j<summit.length-1;j+=3){
    const [x,y]=summit[j],next=summit[Math.min(j+3,summit.length-1)];
    const dir=next[1]>y?1:-1;
    const run=dir*(28+rand()*71),drop=68+rand()*98;
    let u=x,v=y+2;
    for(let k=1;k<=9;k++){
      const t=k/9,w=dir*(5+rand()*14)*(1.15-t*.6);
      const X=x+run*t+12*Math.sin(t*5+j)*t,Y=y+drop*t;
      polygon(dir>0?'#999fa7':'#ced2d1',[u,v],[u+w,v+5],[X+w*.65,Y+4],[X,Y]);
      polygon('#fffaf0',[u,v],[X,Y],[X-w*.64,Y+8],[u-w*.28,v+6]);
      if(rand()<.42)polygon(dir>0?'#626d7a':'#aeb5ba',[u,v],[u+w*.47,v+3],[X,Y],[X+w*1.64,Y+16]);
      u=X;v=Y;
    }
  }
  ctx.restore();
  // Overlapping snowy foothills. Leave the high saddles open to the sky.
  for(let j=0;j<5;j++){
    const base=184+j*27;
    const path=Array.from({length:17},(_,i)=>[96*i,base+26*Math.sin(i*.72+2*j)+12*Math.cos(i*1.7-j)]);
    const line=brokenLine(path,29);
    polygon(['#c4c8ca','#a7b0b6','#e3e2db','#859199','#687681'][j],...line,[1536,300],[0,300]);
    for(let i=1;i<line.length;i++){
      const [x,y]=line[i],d=8+rand()*28;
      if(line[i-1][1]>y)polygon('#faf7e5b0',line[i-1],[x,y],[x-d,y+d*.68]);
    }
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
    const light=.36+.34*w+.25*v-.1*u+.22*Math.pow(r,5)+
      .12*Math.tanh(ry*5)+.28*Math.exp(-((ry+.48)**2)*19)+
      .54*key**8+.86*key**71+.43*bounce**22;
    const a=(j*size+i)*4;
    for(let k=0;k<3;k++)data[a+k]=Math.min(255,Math.max(0,light*[151,103,67][k]+Math.max(0,light-1.07)*[69,118,124][k]));
    data[a+3]=255;
  }
  const reflection=new T.DataTexture(data,size,size);reflection.colorSpace=T.SRGBColorSpace;
  reflection.magFilter=T.LinearFilter;reflection.needsUpdate=true;
  const metal=new T.MeshMatcapMaterial({matcap:reflection,vertexColors:true,side:T.DoubleSide});
  metal.addEventListener('dispose',()=>reflection.dispose());
  const masonry=new T.MeshPhongMaterial({vertexColors:true,specular:0x272321,shininess:24});
  geo.addGroup(0,startCast,0);geo.addGroup(startCast,endCast-startCast,1);geo.addGroup(endCast,indices.length-endCast,0);
  const stone=new T.Mesh(geo,[masonry,metal]);
  stone.castShadow=stone.receiveShadow=true;group.add(stone);
  return group;
}
