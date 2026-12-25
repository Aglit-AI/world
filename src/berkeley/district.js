import {lowerSproulBuilding} from './sproulFootprints.js';
import {eastAsianSurface} from './eastAsian.js';
import {entranceSteps} from './entranceSteps.js';
import {treeClearance} from './treeSpace.js';
import {campusWildlife} from './campusWildlife.js';
import {streams} from './creeks.js';
import {alumniHouse} from './alumniHouse.js';
import {campusFront,campusStyle} from './campusFronts.js';
import {campanile} from './campanile.js';
import {campanileSteps} from './campanileSteps.js';
import {heritage,heritageRoof,heritageWall} from './heritage.js';
import {structuralWall,staircase} from './parts.js';
import {hallRoof,hallWall} from './timberHall.js';
import {streetLight} from './streetLight.js';
import {track} from './railway.js';
import {renderDeck} from './viaduct.js';
import {frontagePaint,trimPaint} from './frontagePaint.js';
import {wallFinish} from './wallDetail.js';
import {streetfront} from './streetfront.js';
import {outcrop} from './cover.js';
import {measuredShell,paintWalls} from './measured.js';
import {monument} from './monument.js';
import {buildingStyle,facade,windowRows} from './facades.js';
import {surveyRoof} from './surveyRoof.js';
import {recipe,tenant,fitShops,winding} from './shops.js';
import {shopSigns} from './signs.js';
import {plant} from './plants.js';
import {palmBuilder} from './palms.js';
import {eucalyptusGrove} from './eucalyptus.js';
import {cemeteryMarkers,cemeteryAt} from './cemetery.js';
import {palette,towerPaint} from './architecture.js';
import {decorate} from './details.js';
import {pave,pavementMaterial,roadSurface} from './pavement.js';
import {recreation,frontage,storefront} from './amenities.js';
import {box as climbBox,createStore} from '../climb/solids.js';
import {projection,gladeStart} from './projection.js';
import { streets, footprint } from './streets.js';
import {esplanade} from './esplanade.js';
import { landscape } from './landscape.js';
import { terrain } from './terrain.js';
import { roofBuilder } from './roofs.js';
import {busyFrames,compactGraphics} from '../quality/index.js';
import * as T from 'three';
import { VILLAGE, PAPER, LANTERN } from '../anime/look/palette.js';
const clamp=T.MathUtils.clamp;
export async function createDistrict(world,gl,fetchAsset,redraw,offset){
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
const data=await fetchAsset('model.json'), DEM=new Int16Array(decode(data.floor));
function surveyed(x,z){
  const u=clamp((x+510)/5,0,169.999),v=clamp((z+445)/5,0,159.999);
  const a=Math.floor(u),b=Math.floor(v),i=b*171+a;
  return .1*((1-v+b)*((1-u+a)*DEM[i]+(u-a)*DEM[i+1])+(v-b)*((1-u+a)*DEM[i+171]+(u-a)*DEM[i+172]));
}
// Each survey corner is used by the mesh, its texture, several million
// slope probes, then feet and vegetation. Interpolate the DEM once per corner.
const corners=new Float64Array(341*321);
for(let j=0;j<=320;j++)for(let i=0;i<=340;i++){
  const x=i*2.5-510,z=j*2.5-445;
  const edge=Math.min(x+510,340-x,z+445,355-z);
  let y=surveyed(x,z);
  // Along the perimeter follow the same 10 m triangles as the surrounding
  // land. Both the walkable surface and the visible survey use these corners.
  if(edge<36){
    const a=Math.floor(x/10)*10,b=Math.floor(z/10)*10,u=(x-a)/10,v=(z-b)/10;
    const ends=u+v<=1?surveyed(a,b)*(1-u-v):surveyed(a+10,b+10)*(u+v-1);
    const coarse=ends+surveyed(a+10,b)*Math.min(u,1-v)+surveyed(a,b+10)*Math.min(v,1-u);
    y=T.MathUtils.lerp(coarse,y,T.MathUtils.smoothstep(edge,18,36));
  }
  corners[j*341+i]=y;
}
function corner(x,z){
  return x< -510||x>340||z< -445||z>355?surveyed(x,z):corners[((z+445)*341+x+510)/2.5];
}
// Match the diagonal of the rendered 2.5 m survey triangles at all contacts.
function surface(x,z){
  const i=Math.floor(x/2.5)*2.5,j=Math.floor(z/2.5)*2.5;
  const u=(x-i)/2.5,v=(z-j)/2.5;
  const ends=u+v<=1?corner(i,j)*(1-u-v):corner(i+2.5,j+2.5)*(u+v-1);
  return ends+corner(i+2.5,j)*Math.min(u,1-v)+corner(i,j+2.5)*Math.min(v,1-u);
}
const frame=projection();
const lighting=streetLight(offset);
const outer=terrain(world,surface,redraw,frame,lighting);
const ground=outer.height;
const city=new T.Group();world.add(city);
const frames=[VILLAGE.roof[0],VILLAGE.roof2[0],VILLAGE.roof3[0],'#bf6456'];
const wood='#704459',dark='#423351',gold=VILLAGE.brass[0];
const lightWindows=new T.MeshBasicMaterial({color:LANTERN,fog:true});
// One mipmapped pane replaces overlapping glass, frames and crossbars.
function windowPaint(lit){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=lit?'#61435a':'#433a55';ctx.fillRect(0,0,128,128);
  const glass=ctx.createLinearGradient(0,6,0,122);
  glass.addColorStop(0,lit?'#f8ac62':'#364666');
  glass.addColorStop(1,lit?'#ffe4ab':'#86abc0');
  ctx.fillStyle=glass;
  for(const x of [7,67]){
    ctx.fillRect(x,7,54,36);ctx.fillRect(x,49,54,72);
    ctx.fillStyle=lit?'rgba(74,45,32,.20)':'rgba(30,44,66,.38)';
    for(let i=0;i<6;i++){
      const h=12+((i*17+x)%31);
      ctx.fillRect(x+i*9,121-h,9,h);
    }
    ctx.fillStyle='rgba(255,250,217,.27)';
    ctx.fillRect(x,49,54,2);ctx.fillRect(x+49,49,2,72);
    ctx.beginPath();ctx.moveTo(x+19,49);ctx.lineTo(x+39,49);
    ctx.lineTo(x+13,121);ctx.lineTo(x,121);ctx.lineTo(x,101);ctx.fill();
    ctx.fillStyle='rgba(255,248,221,.22)';ctx.fillRect(x,49,3,72);ctx.fillStyle=glass;
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  return lit?new T.MeshBasicMaterial({map}):new T.MeshToonMaterial({map});
}
const warm=windowPaint(true),cool=windowPaint(false);

let seed=103;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const colors=new Map();function color(c){
  if(colors.size>1024)colors.clear();
  if(!colors.has(c))colors.set(c,new T.Color(c));
  return colors.get(c);
}
const bins=new Map();
function group(x,z){
  const id=Math.floor(x/115)+','+Math.floor(z/115);
  if(!bins.has(id))bins.set(id,{v:[],c:[],roof:[],stone:[],walls:[],rocks:[],boxes:[],lights:[],trim:[],warm:[],cool:[],frontage:{v:[],uv:[],c:[]},glass:{v:[],uv:[]},masonry:{v:[],uv:[]}});
  return bins.get(id);
}
let g=group(0,0);
function tri(a,b,c,t,isRoof=false){
  if(isRoof)g.roof.push(g.v.length/3);
  g.v.push(...a,...b,...c);const {r,g:y,b:z}=color(t);
  for(let i=0;i<3;i++)g.c.push(r,y,z);
}
function rockFace(a,b,c,t){g.rocks.push(g.v.length/3);tri(a,b,c,t)}
function quad(a,b,c,d,t){tri(a,b,c,t);tri(a,c,d,t)}
function boulder(parent,x,z,y,red,seed){
  const store=offset&&(parent.userData.climb??=createStore());
  outcrop(x,z,y,red,seed,rockFace,store,offset,ground);
}
// Stone shares the building geometry and shader. Bake the thin corner
// highlights and soft occlusion under capitals into the vertex colours.
function stoneFace(a,b,c,d,t,post){
  function panel(a,b,c,d,tone){
    const i=g.v.length/3;
    g.stone.push(post?i:-i-1);
    quad(a,b,c,d,t);
    if(tone!==1)for(let k=i*3;k<g.c.length;k++)g.c[k]*=tone;
  }
  if(!post){panel(a,b,c,d,1);return}
  const edge=Math.min(.14,.085/Math.max(.1,Math.hypot(b[0]-a[0],b[2]-a[2])));
  const pt=(u,y)=>[a[0]+u*(b[0]-a[0]),y,a[2]+u*(b[2]-a[2])];
  const hi=Math.min(a[1],post.head),lo=Math.min(hi,post.foot);
  const top=hi-Math.min(1.8,(hi-lo)*.23),bot=lo+Math.min(1,(hi-lo)*.19);
  const strip=(l,r,tone)=>{
    const i=g.c.length;
    panel(pt(l,hi),pt(r,hi),pt(r,top),pt(l,top),tone);
    panel(pt(l,top),pt(r,top),pt(r,bot),pt(l,bot),tone);
    panel(pt(l,bot),pt(r,bot),pt(r,lo),pt(l,lo),tone);
    for(const v of [0,1,3,14,16,17])for(let j=0;j<3;j++)g.c[i+v*3+j]*=v<6?.57:.75;
  };
  strip(0,edge,1.18);strip(edge,1-edge,1);strip(1-edge,1,.81);
  if(a[1]>hi)panel(a,b,pt(1,hi),pt(0,hi),.75);
  if(lo>d[1])panel(pt(0,lo),pt(1,lo),c,d,1);
}
function box(x,y,z,w,h,d,yaw,t){(t===LANTERN?g.lights:Math.min(w,h,d)<.2?g.trim:g.boxes).push([x,y,z,w,h,d,yaw,t])}
const roofs=await roofBuilder(fetchAsset,inside,offset);
const architecture=new T.Group();city.add(architecture);
const defaults={design:'auto',tiles:'',pitch:100};
let styles=data.buildings.map(()=>defaults);
const history=[];
const list=data.buildings.sort((a,b)=>b.height-a.height);
const [points,survey]=await Promise.all([fetchAsset('places.json'),fetchAsset('campus.json')]);
const records=new Map(survey.buildings.map(row=>[row[0]+','+row[1],row]));
// Older surveyed footprints have a separate point layer without POI tags.
// Index the path samples once. A small shop only needs the points within
// the frontage search radius, not every path on the other side of campus.
const lanes=new Map(),laneBin=v=>Math.floor(v/32);
let widest=0;
function addLane(x,z,width){
  const key=laneBin(x)*65536+laneBin(z);
  if(!lanes.has(key))lanes.set(key,[]);
  lanes.get(key).push([x,z,0,0,width]);
  widest=Math.max(widest,width);
}
function lanesNear(x,z,r){
  const close=[];
  for(let i=laneBin(x-r);i<=laneBin(x+r);i++)for(let j=laneBin(z-r);j<=laneBin(z+r);j++){
    const group=lanes.get(i*65536+j);
    if(group)for(const lane of group)close.push(lane);
  }
  return close;
}
for(const [width,path] of data.paths)if(width)for(let j=1;j<path.length;j++){
  const [x,z]=path[j-1],[a,b]=path[j];
  const count=Math.ceil(Math.hypot(a-x,b-z)/5);
  for(let k=0;k<count;k++)addLane(x+(a-x)*k/count,z+(b-z)*k/count,width);
}
for(const b of list){
  b.radius=Math.max(...b.rim[0].map(([x,z])=>Math.hypot(x-b.x,z-b.z)));
  b.tenants=[];b.outlets=[];
}
for(const [name,x,z] of points){
  const theme=recipe(null,null,name);if(!theme)continue;
  let best,score=14;
  for(const b of list){
    if(Math.abs(x-b.x)>b.radius+score||Math.abs(z-b.z)>b.radius+score)continue;
    const ring=b.rim[0];
    if(inside(x,z,ring)&&!b.rim.slice(1).some(r=>inside(x,z,r))){best=b;break}
    for(let i=0;i<ring.length;i++){
      const [a,c]=ring[i],[u,v]=ring[(i+1)%ring.length],dx=u-a,dz=v-c;
      const t=clamp(((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz||1),0,1);
      const d=Math.hypot(a+t*dx-x,c+t*dz-z);
      if(d<score){best=b;score=d}
    }
  }
  if(best)tenant(best,{x,z,name,style:theme.keys[0]});
}
for(const h of list){
  // fitShops considers 36 m out and 30 m across. Frontage stops at 45 m.
  const close=lanesNear(h.x,h.z,h.radius+47);
  if(h.tenants.length)h.outlets=fitShops(h,close);
  h.front=frontage(h,close);
  h.styleInfo=campusStyle(h,buildingStyle(h,records.get(h.x+','+h.z),survey.attributes?.[h.name]));
  if(h.name==='Alumni House')alumniHouse(h,ground,roofs);
}
function buildings(source=list,parent=architecture){
const signs=[],batches=new Map();
let i=0;
for(const b of source){
  b.doors=[];
  const index=source===list?i++:list.indexOf(b);
  const pref=index<0?defaults:styles[index];
  seed=103+(index>=0?index+1:b.seed)*7919;
  if(index>=0&&b.name==='The Campanile (Sather Tower)'&&pref.design==='auto'&&!pref.tiles&&pref.pitch===100){
    g=group(b.x,b.z);
    const store=offset&&(parent.userData.climb??=createStore());
    campanile(b,{parent,ground,offset,store,stoneFace,box,quad,material:m,faceColors,compactGraphics});
    continue;
  }
  const home=index<0&&!b.lift&&!b.kind&&(!b.design||b.design==='compact')&&b.height<=13&&b.size<450&&!b.outlets?.length;
  const automatic=index<0?(home?'simple':b.height>17||b.size>650?'flat':'guild'):b.profile?'guild':'scan';
  const academic=pref.design==='auto'&&!b.profile?b.styleInfo:null;
  const look=academic||palette(b,b.seed===undefined?Math.floor(Math.abs(Math.sin(b.x*1.3+b.z))*4):b.seed%4);
  const shrine=b.kind==='place_of_worship';
  const temple=shrine&&['buddhist','shinto','taoist'].includes(b.style);
  const civic=['library','museum','school'].includes(b.kind);
  const outlets=b.outlets||[];
  const simplePart=b.part||index<0&&!b.model&&b.size<10&&!b.outlets?.length;
  b.heritage=index<0&&!simplePart&&!b.east&&!b.campusArt?heritage(b):null;
  const mode=simplePart?'flat':b.heritage?.roof?'heritage':b.east?'timberHall':b.model||b.lift||b.shape==='flat'?'flat':b.shape==='gabled'?'simple':look.mode|| (temple?'temple':shrine&&b.style==='christian'?'spire':civic?'flat':pref.design==='auto'?automatic:pref.design);
  g=group(b.x,b.z);
  const {points:q,faces:f,rim,base}=b;
  // A mapped height includes the roof. Reserve its rise before placing walls.
  if(index<0&&mode!=='flat'&&mode!=='temple'&&mode!=='spire'){
    b.roofBudget=Math.max(0,Math.min(b.height-2.9,b.roofHeight>0?b.roofHeight:Math.min(3,b.height*.23,Math.sqrt(b.size)*.16)));
    if(b.east)b.roofBudget=Math.max(0,Math.min(b.height-2.8,b.roofHeight||b.height*(b.east.hall?.43:.32)));
    if(b.heritage?.roof)b.roofBudget=b.heritage.budget;
    b.eave-=b.roofBudget;
  }
  const eave=b.eave;
  const rise=eave-base, tall=rise>30, levels=windowRows(rise,b.levels||(!b.tagged&&b.estimate)||rise/(home||b.residential?3.15:3.55));
  const guild=rise>14 && b.pitched,style=Math.floor(rand()*4);
  const coat=b.colour||look.coat||(home?['#e6ddc9','#c6d3cf','#dad3c7','#ebd4b7'][style]:temple?'#f3d195':civic?'#d7c9ae':shrine?'#f8e9cf':b.profile?PAPER:tall?'#b5c4d5':guild?'#ffdfa5':[VILLAGE.plaster[0],'#ffd1a4','#f3e5cf','#eaa881'][style]);
  const tile=pref.tiles||b.tile||(b.part?coat:null)||b.heritage?.tile||look.tile||(home?['#58616b','#785c54','#6a6762','#a75a43'][style]:temple?'#326569':shrine?'#535577':pref.tiles||(b.profile?'#337b96':tall?'#515785':frames[style])),trim=PAPER;
  const frame=look.frame||(tall?'#494569':guild?wood:'#795369');
  const cap=b.profile?Math.max(b.profile[3]+3,Math.min(...q.filter((_,i)=>i%3===1))):eave;
  const finish=wallFinish(b,academic,index>=0&&survey.attributes?.[b.name]),startShell=g.v.length/3;
  const measured=b.model?measuredShell(b,{coat,tile,frame,tri,box,quad,batches}):mode==='scan'?surveyRoof(b):null;
  if(b.model)g.walls.push(startShell,g.v.length/3,finish);
  const point=measured?measured.point:i=>[q[3*i],cap,q[3*i+2]];
  if(measured)b.ridges=[];
  const fitted=b.campusArt?.roof?b.campusArt.roof(b,cap,{tri,quad,box}):
    b.heritage?.roof?heritageRoof(b,cap,b.roofBudget,tile,{tri,quad,box}):
    b.east&&hallRoof(b,cap,b.roofBudget,tile,{tri,quad,box});
  if(fitted)b.ridges=[];
  else if(mode!=='scan')roofs.fit(b,cap,tile,mode,pref.pitch/100*(mode==='simple'?.62:1));
  if(mode==='flat'&&b.fittings)for(const {x,z,panel,yaw} of b.fittings){
    if(panel){
      box(x,cap+.12,z,1.94,.24,1.65,yaw,'#42536a');
      box(x,cap+.27,z,1.84,.07,1.55,yaw,'#39577b');
      box(x,cap+.32,z,.045,.035,1.55,yaw,'#aec9d9');
    }else{
      box(x,cap+.22,z,1,.44,.78,yaw,'#8a949d');
      box(x,cap+.48,z,1.1,.09,.84,yaw,'#ece6d8');
    }
  }
  const stairs=b.steps&&staircase(b,{box,coat,ground});
  if(!b.model&&!stairs)for(let i=0;i<f.length;i+=3)tri(point(f[i]),point(f[i+1]),point(f[i+2]),tile,true);
  if(offset){
    const store=parent.userData.climb??=createStore();
    const top=offset.y+cap;
    if(fitted)store.add(climbBox(offset.x+fitted.x,offset.z+fitted.z,fitted.w,fitted.d,fitted.yaw,
      top-.31,offset.y+fitted.top,'roof',{sampleTop:(x,z)=>offset.y+fitted.height(x-offset.x,z-offset.z)}));
    const sample=stairs||measured?{sampleTop:(x,z)=>offset.y+(stairs||measured.height)(x-offset.x,z-offset.z)}:null;
    // Use the model's exterior when it extends beyond its map outline.
    function wall(x,z,u,v){
      const length=Math.hypot(u-x,v-z);
      if(length>.01)store.add(climbBox(offset.x+(x+u)/2,offset.z+(z+v)/2,length/2,.18,-Math.atan2(v-z,u-x),b.lift?offset.y+base:-Infinity,top,'wall',sample));
    }
    if(measured?.edges){
      for(const edge of measured.edges)wall(...edge);
    }else for(const ring of rim)for(let n=0;n<ring.length;n++){
      const [x,z]=ring[n],[u,v]=ring[(n+1)%ring.length];
      wall(x,z,u,v);
    }
    for(const r of b.ridges||[]){
      store.add(climbBox(offset.x+r.x,offset.z+r.z,r.width/2,r.length/2,r.yaw,top-.22,top,'roof',{ridge:'z',rise:r.rise}));
    }
    // Use the rendered perimeter directly. Edge walls supply foot padding.
    const xs=rim[0].map(p=>p[0]),zs=rim[0].map(p=>p[1]);
    const {x0,z0,w,d}=measured?.bounds||{
      x0:Math.min(...xs),z0:Math.min(...zs),
      w:Math.max(...xs)-Math.min(...xs),d:Math.max(...zs)-Math.min(...zs)
    };
    const footprint=(x,z)=>{
      x-=offset.x;z-=offset.z;
      if(measured?.footprint)return measured.footprint(x,z);
      if(!inside(x,z,rim[0]))return false;
      for(let i=1;i<rim.length;i++)if(inside(x,z,rim[i]))return false;
      return true;
    };
    // The roof and shell are one closed volume. A dash can cross a thin edge
    // in one frame. A streamed wall may also arrive around a stationary player.
    // Keep real openings through the volume, including covered passageways.
    function boundary(x,z){
      x-=offset.x;z-=offset.z;
      if(measured?.boundary){
        const e=measured.boundary(x,z);
        e.x+=offset.x;e.z+=offset.z;
        return e;
      }
      let best=Infinity,edge;
      for(let j=0;j<rim.length;j++){
        const ring=rim[j],sign=winding(ring)*(j?-1:1);
        for(let i=0;i<ring.length;i++){
          const [a,b]=ring[i],[u,v]=ring[(i+1)%ring.length],dx=u-a,dz=v-b;
          const len=dx*dx+dz*dz;
          if(len<1e-8)continue;
          const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/len));
          const m=a+dx*t,n=b+dz*t,d=(x-m)**2+(z-n)**2;
          if(d>=best)continue;
          best=d;
          const k=sign/Math.sqrt(len);
          edge={x:m+offset.x,z:n+offset.z,nx:dz*k,nz:-dx*k};
        }
      }
      return edge;
    }
    store.add(climbBox(offset.x+x0+w/2,offset.z+z0+d/2,w/2,d/2,0,b.lift?offset.y+base:-Infinity,top,'roof',{...sample,footprint,boundary}));
  }
  if(stairs)continue;
  for(const outlet of outlets){
    storefront(outlet,{ground,box,put:roofs.put,quad,sheet:g.frontage});
    signs.push(outlet);
  }
  if(!outlets.length&&b.front&&b.name)signs.push(b);
  if(b.model)continue;
  if(!simplePart&&!b.heritage?.wall&&!academic&&b.kind&&b.front)decorate(b,{ground,box,quad});
  if(temple)for(const r of b.ridges||[]){
    if(r.width>6)box(r.x,cap+r.rise*.29,r.z,r.width*.53,r.rise*.54,r.length*.72,r.yaw,'#b94936');
  }
  // Connect each measured roof perimeter sample down to a continuous facade.
  const post=b.part==='post'&&{foot:base+(b.colonnade?.floor||0),head:base+(b.colonnade?.lift||b.height)};
  const stone=!!b.colonnade||post||/granite|limestone|sandstone|masonry|^stone$/i.test(b.metadata?.['building:material']);
  let vertexIndex=0,segment=0;
  for(const ring of rim){
    const sign=winding(ring);
    const lengths=ring.map(([x,z],i)=>Math.hypot(x-ring[(i+1)%ring.length][0],z-ring[(i+1)%ring.length][1]));
    b.longest=Math.max(...lengths);
    b.entryEdge=ring===rim[0]&&!b.lift&&!outlets.length?(b.front?.i??lengths.indexOf(b.longest)):-1;
    const count=b.segments.slice(segment,segment+ring.length),end=vertexIndex+count.reduce((s,n)=>s+n,0),start=vertexIndex;
    segment+=ring.length;
    ring.forEach(([x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length],l=lengths[i],yaw=-Math.atan2(v-z,u-x);
      if(!l){vertexIndex+=count[i];return}
      const startFace=g.v.length/3;
      let wall=Infinity;
      for(let j=0;j<count[i];j++,vertexIndex++){
        const a=point(vertexIndex),c=point(vertexIndex+1===end?start:vertexIndex+1);
        const bottom=b.lift?base:base-9;
        (stone?stoneFace:quad)(a,c,[c[0],bottom,c[2]],[a[0],bottom,a[2]],coat,post);
        wall=Math.min(wall,a[1],c[1]);
      }
      if(!stone)g.walls.push(startFace,g.v.length/3,finish);
      const height=Math.min(eave,wall)-base;
      const at=(d,y,w,h,t,depth=.26)=>box(x+(u-x)*d/l,y,z+(v-z)*d/l,w,h,depth,yaw,t);
      if(b.campusArt){
        b.campusArt.wall(b,{i,x,z,u,v,l,base,wall,box,tri,quad,signs,courtyard:ring!==rim[0]});
        return;
      }
      if(simplePart){
        if(b.part)structuralWall(b,{x,z,u,v,l,sign:sign*(ring===rim[0]?1:-1),wall,base,box,coat,signs,entry:i===b.entryEdge});
        return;
      }
      if(b.lift&&height<2.7)return;
      b.edgeIndex=i;
      if(b.east&&!outlets.some(o=>o.front.i===i)){
        hallWall(b,{x,z,u,v,l,sign,wall,base,box,ground,light:LANTERN,entry:i===b.entryEdge});
        return;
      }
      if(b.heritage?.wall&&!outlets.some(o=>o.front.i===i)&&
         heritageWall(b,{x,z,u,v,l,sign,wall,base,levels,box,quad,tri,entry:i===b.entryEdge,courtyard:ring!==rim[0],coat}))return;
      if(index<0&&(!b.lift||b.stepped)&&height<=32&&(!academic||academic.type==='apartments')&&
         !temple&&!shrine&&!civic&&!['court','hall','timber','limestone'].includes(b.design)&&!outlets.some(o=>o.front.i===i)&&
         streetfront(b,{x,z,u,v,l,sign,wall,base,levels,box,ground,yaw,light:LANTERN,sheet:g.frontage,coat,signs})){
        return;
      }
      if(academic){
        if(academic.spec&&campusFront(b,{i,ring,sign,ground,box,tri,quad,signs}))return;
        const groundAt=d=>ground(x+(u-x)*d/l,z+(v-z)*d/l);
        const shops=ring===rim[0]?outlets.filter(o=>o.front.i===i).map(({front:p})=>({
          d:Math.hypot(p.a-x,p.c-z),w:Math.min(3.7,p.l/2),y:ground(p.a,p.c)
        })):[];
        const door=ring===rim[0]&&l>=4.5&&(b.front?.i===i||l>=Math.max(...lengths)*.82)
          &&!shops.some(s=>Math.abs(s.d-l/2)<s.w+3);
        const plate=(y,width)=>{
          const nx=sign*(v-z)/l,nz=sign*(x-u)/l;
          b.doors.push({x:(x+u)/2,z:(z+v)/2,primary:!academic.spec&&b.front?.i===i,normal:Math.atan2(nx,nz),length:l});
          if(!b.name||academic.spec||b.front?.i!==i)return;
          signs.push({name:b.name,theme:{tint:'#243c57'},plate:true,eave:wall,
            front:{nx,nz,a:(x+u)/2,c:(z+v)/2,l:width}});
        };
        const arch=(d,y,w,h,color)=>{
          const p=(a,t)=>{const k=(d+(w-.26+t)*Math.cos(a))/l;
            return [x+(u-x)*k+sign*(v-z)*.69/l,y+(h+t)*Math.sin(a),z+(v-z)*k+sign*(x-u)*.69/l]};
          for(let n=0;n<10;n++){
            const a=n*Math.PI/10,b=(n+1)*Math.PI/10;
            quad(p(a,0),p(a,.32),p(b,.32),p(b,0),n===4||n===5?'#fff0cb':color);
          }
        };
        facade(academic,{at,arch,l,wall,wallTop:measured?.wallTop??wall,base,door,primary:b.front?.i===i,shops,groundAt,plate});
        return;
      }
      // Eaves, recessed shadow line and painted molding follow the measured ring.
      at(l/2,wall-.14,l+.45,.36,tile,.98);
      at(l/2,wall-.47,l+.33,.29,frame,.72);
      at(l/2,wall-.66,l+.28,.13,gold,.76);
      at(l/2,base+.28,l,.76,'#9a8191',.51);
      if(l>3){
        at(0,(base+wall)/2,.36,wall-base+.1,frame,.49);
        at(l,(base+wall)/2,.36,wall-base+.1,frame,.49);
      }
      if(height<2||l<1.4)return;
      if(b.profile){
        // A slender masonry structure has vertical piers instead of repeated floor bands.
        const split=b.profile[3],span=Math.max(1,wall-split);
        at(l/2,split,l+.8,.9,tile,1.3);
        at(l/2,split-.61,l+.65,.28,gold,1.15);
        at(l/2,split-1.25,l+.4,.94,trim,.71);
        at(l/2,split-2,l+.55,.44,frame,.88);
        at(l/2,wall-.95,l+.72,.23,gold,.95);
        at(l/2,base+5,l+.48,.55,tile,.96);
        at(l/2,base+5.35,l+.26,.16,gold,.88);
        if(l>5){
          for(const d of [l*.2,l*.8]){
            at(d,split-9,1.14,11,'#ad314a',.64);
            at(d,split-14.25,1.2,.29,gold,.69);
            at(d,split-6,.52,.9,LANTERN,.68);
          }
        }
        at(l/2,wall-.65,l+.5,.45,trim,.86);
        const bays=Math.max(1,Math.round(l/3.4));
        for(let j=0;j<bays;j++){
          const pos=l*(j+.5)/bays;
          at(pos,split+span*.5,l/bays*.69,span*.75,dark,.39);
          at(pos,split+span*.5,l/bays*.43,span*.66,'#516599',.44);
          at(pos,split+span*.42,.13,span*.52,gold,.52);
          at(pos,split+span*.72,.6,.72,LANTERN,.52);
          at(pos,(base+split)/2,Math.min(.46,l/bays*.25),(split-base)*.92,'#ebe3cd',.36);
        }
        return;
      }
      const cols=Math.max(1,Math.round(l/(tall?2.7:3.55))),step=l/cols;
      // Broad fronts get a covered entrance. A repeatable bay module chooses
      // between buttresses, timber framing, ribbon windows and hanging flags.
      if((civic||shrine)&&l>9&&height>4){
        const count=Math.max(2,Math.floor(l/5));
        for(let n=0;n<count;n++){
          const pos=l*(n+.5)/count;
          at(pos,base+height/2,.53,height,temple?'#b64034':'#f3e6cb',.95);
          at(pos,wall-.94,.84,.43,gold,1.18);
        }
        at(l/2,wall-.46,l+.95,.56,tile,1.42);
      }
      const fronts=ring===rim[0]?outlets.filter(o=>o.front.i===i):[];
      const storeSide=fronts.length>0;
      const porch=home&&ring===rim[0]&&b.front?.i===i&&height>2.8;
      if(porch){
        const d=l/2,y=ground(b.front.a,b.front.c);
        at(d,y+1.06,1.22,2.12,frame,.55);
        at(d,y+1.58,.66,.62,dark,.58);
        at(d,y+2.29,2.2,.17,tile,1.85);
        at(d,y+.08,2.3,.16,trim,2.2);
      }
      const entry=!b.lift&&!home&&!storeSide&&height>5.2 && l>13 && l>=Math.max(...lengths)*.78 && ring===rim[0];
      if(entry){
        (b.doors??=[]).push({x:(x+u)/2,z:(z+v)/2,normal:Math.atan2(v-z,x-u),length:l});
        const d=l*.5, y=ground((x+u)/2,(z+v)/2);
        at(d,y+1.84,4.35,3.8,frame,.94);
        at(d,y+1.68,3.3,3.46,dark,1.05);
        at(d,y+1.7,.13,3.35,gold,1.17);
        at(d,y+3.98,5.8,.46,tile,3.2);
        if(mode!=='scan')roofs.put('roof_porch',(x+u)/2,y+4.06,(z+v)/2,yaw,1.78,.92,1.35,tile);
        at(d,y+3.72,5.9,.14,gold,3.26);
        for(const a of [-1,1]){
          at(d+a*2.4,y+1.84,.43,3.72,trim,2.25);
          at(d+a*1.92,y+2.58,.38,.68,LANTERN,1.3);
        }
        for(let n=0;n<3;n++)at(d,y+.09*n,6.3-n*.4,.14,'#c1abc1',4.9-n*.79);
      }
      if((b.design==='glass'||b.design==='masonry')&&height>9){
        const sheet=g[b.design],nx=sign*(v-z)/l,nz=sign*(x-u)/l;
        const pt=(t,y)=>[x+(u-x)*t+nx*.11,y,z+(v-z)*t+nz*.11];
        const bottom=base+3.95,top=wall-.82;
        const a=pt(.01,bottom),b0=pt(.99,bottom),c=pt(.99,top),d=pt(.01,top);
        const w=cols/8,h=Math.max(1,levels-1)/8;
        sheet.v.push(...a,...b0,...c,...a,...c,...d);
        sheet.uv.push(0,0,w,0,w,h,0,0,w,h,0,h);
        at(l/2,bottom,l+.38,.39,trim,.87);
        if(l>6)for(let j=0;j<=cols;j+=3)at(l*j/cols,(bottom+top)/2,.27,top-bottom,frame,.46);
        if(!storeSide&&!entry)at(l/2,base+2,l*.87,2.8,'#44607b',.48);
        return;
      }
      if(['court','hall','timber'].includes(b.design)&&l>4){
        at(l/2,wall-.62,l+.6,.18,frame,1.27);
        for(const side of [.08,.92]){
          at(l*side,base+height*.5,.28,height,frame,.64);
          at(l*side,wall-.87,.65,.4,b.design==='hall'?gold:frame,.88);
        }
      }
      if(b.design==='limestone'&&l>4){
        at(l/2,wall-1.11,l+.36,1.85,tile,.56);
        for(const floor of new Set([1,levels-1])){
          const y=base+rise*floor/levels;
          at(l/2,y,l+.18,.16,trim,1.16);
          at(l/2,y+.78,l,.075,dark,1.09);
          for(let d=.4;d<l;d+=.88)at(d,y+.4,.05,.8,dark,1.08);
        }
      }
      if(b.design==='brick'&&l>5){
        at(l/2,wall-.23,l+.55,.32,'#e1bb94',1.25);
        for(let level=1;level<levels;level++){
          const h=base+level*rise/levels;
          at(l*.42,h,3.2,.13,dark,1.85);
          at(l*.42,h+.88,3.2,.09,dark,1.85);
          for(let k=0;k<7;k++)at(l*.42-1.5+k*.5,h+.44,.065,.9,dark,1.84);
        }
      }
      if(!home&&!tall && l>5)for(let k=1;k<cols;k+=guild?1:2)at(step*k,base+height/2,.18,height,frame,.43);
      const halfPane=Math.min(1.09,rise/levels*.32);
      for(let j=0;j<levels;j++){
        const y=base+(j+.53)*rise/levels;
        if(y+halfPane+.16>wall)break;

        if(j>0){
          at(l/2,y-1.72,l+.12,tall?.53:.24,tall?frame:wood,.43);
          if(guild||tall)at(l/2,y-1.47,l+.23,.13,trim,.57);
        }
        for(let k=0;k<cols;k++){
          const pos=step*(k+.5),w=Math.min(step*(tall?.76:.53),2.6);
          if(!j&&fronts.some(({front:f})=>Math.abs(pos-Math.hypot(f.a-x,f.c-z))<Math.min(3.7,f.l*.5)+w*.5))continue;
          if((entry||porch) && !j && Math.abs(pos-l/2)<(porch?1+w/2:3))continue;
          const lit=rand()<.18;
          if(!lit)rand(); // Keep the original seeded sequence across block reloads.
          (lit?g.warm:g.cool).push([x+(u-x)*pos/l,y,z+(v-z)*pos/l,w+.24,halfPane*2,.34,yaw]);
          if(!tall){
            at(pos,y-halfPane+.01,w+.48,.21,trim,.67);
            at(pos,y+halfPane+.03,w+.53,.24,tile,.81);
            if(!home&&j===1 && k%4===1 && l>8){
              at(pos,y-1.19,w+.36,.46,wood,.92);
              at(pos,y-.91,w+.32,.32,'#6a983f',.85);
            }
          }
        }
      }
    });
  }
}
paintWalls(parent,batches);
batches.clear();
shopSigns(parent,signs,ground);
roofs.flush(parent);
}
const entries=list.filter(b=>b.name&&b.front).map(b=>b.front);
// Furnish the sides of wide landings. Leave the central approach open.
function forecourts(fronts,neighbors,roads,fits){
for(const {a,c,nx,nz,l,yaw} of fronts){
  if(l<14)continue;
  g=group(a,c);
  if(roads){
    // Stop the apron at the curb, even on a narrow street.
    let depth=8;
    for(const [x,z,,,w] of roads){
      const f=(x-a)*nx+(z-c)*nz;
      if(f>0&&Math.abs((x-a)*nz-(z-c)*nx)<Math.min(10,l*.4)+w/2)depth=Math.min(depth,f-w/2-1);
    }
    if(depth<2.5)continue;
    const point=(u,v)=>{
      const x=a+nx*v+nz*u,z=c+nz*v-nx*u;
      return [x,ground(x,z)+.044,z];
    };
    const half=Math.min(10,l*.4);
    for(let i=0;i<4;i++){
      const u=half*(i/2-1),v=u+half/2;
      pave([point(u,0),point(v,0),point(v,depth),point(u,depth)],.044,i%2?'#aa9e94':'#b5a89c',ground,tri);
    }
    if(depth<6)continue;
  }
  for(const side of [-1,1]){
    const w=side*Math.min(l*.32,8),x=a+nx*3.1+nz*w,z=c+nz*3.1-nx*w;
    const y=ground(x,z);
    if(Math.abs(y-ground(a,c))>.95||neighbors.some(b=>inside(x,z,b.rim[0])))continue;
    roofs.put('bench',x,y+.04,z,yaw,1,1,1,'#88523e');
    const u=x+nx*2.3,v=z+nz*2.3,h=ground(u,v);
    if(!fits(u,v,1.64))continue;
    box(u,h+.24,v,1.36,.52,1.36,yaw,'#af9278');
    box(u,h+.51,v,1.53,.15,1.53,yaw,'#d5bc93');
    roofs.put('bush_flowers',u,h+.47,v,yaw,.95,.88,.95,'#78984b');
  }
}
}
const clearOfSurvey=treeClearance(list,inside);
const treeFits=(x,z,r=0)=>!lowerSproulBuilding(x,z,r)&&clearOfSurvey(x,z,r);
forecourts(list.filter(b=>b.name&&b.front&&!b.styleInfo?.spec).map(b=>b.front),list,null,treeFits);
const entranceGround=entranceSteps(list,ground,city,offset,(x,z)=>{g=group(x,z)},box,quad,LANTERN);
for(const [width,path] of data.paths)if(!width){
  for(let i=1;i<path.length;i++){
    const [a,c]=path[i-1],[u,v]=path[i],l=Math.hypot(u-a,v-c);
    if(l<.2||l>370)continue;
    for(let k=0;k<l;k+=4.3){
      const seed=Math.abs(Math.sin(a*3+c+k*1.6)),s=seed>.5?2.05:-2.05;
      const x=a+((u-a)*k+(v-c)*s)/l,z=c+((v-c)*k-(u-a)*s)/l;
      if(lanesNear(x,z,widest*.5+1.7).some(([p,q,,,w])=>(p-x)**2+(q-z)**2<(w*.5+1.7)**2))continue;
      g=group(x,z);boulder(city,x,z,ground(x,z)-.12,false,seed*.62);
    }
  }
}
// Clear plantings from the full width of custom approaches, including the lower apron.
const onSteps=(x,z)=>eastAsianSurface(x,z,entranceGround(x,z,-1000,false))>-999;
const garden={...data,entries,treeFits,surveyTrees:survey.trees,onSteps};
const slacklines=esplanade(city,garden,surface,offset);
const halfColors=compactGraphics&&gl.capabilities.isWebGL2;
const m=pavementMaterial(T,halfColors);
const towerGround=campanileSteps(city,ground,offset,garden,m);
const walkingGround=(x,z,treads=false)=>eastAsianSurface(x,z,entranceGround(x,z,towerGround(x,z,treads),treads),treads);
const palms=palmBuilder();
const drawGround=await landscape(city,garden,surface,roofs,rand,offset,()=>({roads,outer}));
// The textured walls, roofs and large architectural shapes stay in the skyline.
// Cull fine trim as a block once even its nearest edge is distant.
const fineTrim=new Set();
let trimX=Infinity,trimY=Infinity,trimZ=Infinity;
let viewX=gladeStart.x,viewZ=gladeStart.z,viewHeight=0,resumeBuildings;
function showGround(camera,walking,altitude=0){
  const {x,y,z}=camera.position;
  let built=false;
  if(walking){
    viewX=x;viewZ=z;viewHeight=altitude;
    // Do not stack multiple scenery builds on the same frame.
    built=roads.builtThisFrame;
    if(!built&&resumeBuildings&&frame.home)built=resumeBuildings();
  }
  if(walking&&((x-trimX)**2+(y-trimY)**2+(z-trimZ)**2>16)){
    trimX=x;trimY=y;trimZ=z;
    for(const mesh of fineTrim){
      const {center,radius}=mesh.boundingSphere;
      mesh.visible=(center.x-x)**2+(center.y-y)**2+(center.z-z)**2<(radius+(mesh.visible?107:95))**2;
    }
  }
  drawGround(camera,walking,altitude,built);
  palms.follow(camera.position);
  garden.followPlanes?.(camera.position);
}
const wildlife=campusWildlife(city,garden.trees.concat(garden.pollards),data.paths,surface);
const paint=trimPaint(lighting);
const panels={glass:towerPaint(false),masonry:towerPaint(true)};
const cube=new T.BoxGeometry(),dummy=new T.Object3D();
// These static batches contain independent triangles. Write the shared face
// normal directly to normalized shorts, avoiding temporary float normals.
// Keep positions, UVs, instances and the collision model at full precision.
const ab=new T.Vector3(),cb=new T.Vector3(),middle=new T.Vector3();
function finishFaces(geo){
  if(!compactGraphics){geo.computeVertexNormals();return}
  const p=geo.attributes.position.array,n=new Int16Array(p.length);
  for(let i=0;i<p.length;i+=9){
    middle.fromArray(p,i+3);
    ab.fromArray(p,i).sub(middle);
    cb.fromArray(p,i+6).sub(middle).cross(ab).normalize();
    n[i]=n[i+3]=n[i+6]=Math.round(cb.x*32767);
    n[i+1]=n[i+4]=n[i+7]=Math.round(cb.y*32767);
    n[i+2]=n[i+5]=n[i+8]=Math.round(cb.z*32767);
  }
  geo.setAttribute('normal',new T.BufferAttribute(n,3,true));
}
function faceColors(values){
  if(!halfColors)return new T.Float32BufferAttribute(values,3);
  // Linear colours include highlights above 1, so avoid clamping to bytes.
  const color=new T.Float16BufferAttribute(values.length,3);
  for(let i=0;i<values.length;i++)color.array[i]=T.DataUtils.toHalfFloat(values[i]);
  return color;
}
function bake(parent){
// Flat window sheets sit on solid, shadow-casting walls.
function add(mesh,cast=true){mesh.castShadow=cast;mesh.receiveShadow=true;parent.add(mesh)}
for(const batch of bins.values()){
  if(batch.frontage.v.length){
    const geo=new T.BufferGeometry(),{v,uv,c}=batch.frontage;
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',faceColors(c));finishFaces(geo);
    add(new T.Mesh(geo,frontagePaint(lighting)),false);
  }
  for(const key of ['glass','masonry']){
    const {v,uv}=batch[key];if(!v.length)continue;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));finishFaces(geo);
    add(new T.Mesh(geo,panels[key]),false);
  }
  if(batch.v.length){
    const geo=new T.BufferGeometry();
    const flags=new Uint8Array(batch.v.length/3);
    const walls=batch.walls;
    for(let k=0;k<walls.length;k+=3)flags.fill(walls[k+2],walls[k],walls[k+1]);
    for(const i of batch.roof)flags.fill(1,i,i+3);
    for(const i of batch.rocks)flags.fill(4,i,i+3);
    for(const face of batch.stone){
      const i=face<0?-face-1:face;
      flags.fill(face<0?3:2,i,i+6);
    }
    geo.setAttribute('roofFace',new T.BufferAttribute(flags,1));
    geo.setAttribute('position',new T.Float32BufferAttribute(batch.v,3));
    geo.setAttribute('color',faceColors(batch.c));finishFaces(geo);add(new T.Mesh(geo,m));
  }
  for(const [rows,material] of [[batch.boxes,paint],[batch.trim,paint],[batch.lights,lightWindows],[batch.warm,warm],[batch.cool,cool]]){
    if(!rows.length)continue;
    const mesh=new T.InstancedMesh(cube,material,rows.length);
    mesh.name=rows===batch.boxes?'Facade structure':rows===batch.trim?'Facade trim':'Windows';
    rows.forEach(([x,y,z,w,h,d,r,c],i)=>{dummy.position.set(x,y,z);dummy.rotation.y=r;dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);if(material===paint)mesh.setColorAt(i,color(c))});
    // Streamed neighbourhoods use the same distance check as campus.
    // The disposal handler releases the mesh when its block is unloaded.
    if(offset&&rows===batch.trim){
      mesh.computeBoundingSphere();
      fineTrim.add(mesh);trimX=Infinity;
      mesh.addEventListener('dispose',()=>fineTrim.delete(mesh));
    }
    // Flat panes and trim share a solid wall's shadow.
    add(mesh,rows===batch.boxes);
  }
}
bins.clear();g=null;
}
bake(city);
function rebuild(){
  resumeBuildings=null;
  for(const mesh of architecture.children){
    if(mesh.isInstancedMesh)mesh.dispose();
    else mesh.geometry.dispose();
  }
  architecture.clear();
  architecture.userData.climb?.clear();
  buildings();bake(architecture);
  gl.shadowMap.needsUpdate=true;
}
if(offset){
  // Keep the initial view ready first. Build more distant facades a few per frame.
  const zones=new Map();
  for(const b of list){
    const key=Math.round(b.x/115)+','+Math.round(b.z/115);
    if(!zones.has(key))zones.set(key,[]);
    zones.get(key).push(b);
  }
  // Load the Glade and its skyline first. Reprioritize if a direct link
  // places the player elsewhere while the first districts are still loading.
  const pending=[...zones.values()];
  // Only advance on an active campus view. A hidden district has no
  // outstanding timer to cancel on teleport or entry into Dream Land.
  let sortedX=Infinity,sortedZ=Infinity,gap=0;
  function batch(){
    const reach=compactGraphics?360+Math.max(0,viewHeight)*2:Infinity;
    // Distance can shrink by at most camera travel since the last scan.
    if(gap>reach+Math.hypot(viewX-sortedX,viewZ-sortedZ))return;
    let nearest=0,best=Infinity;
    for(let i=0;i<pending.length;i++)for(const b of pending[i]){
      const d=(b.x-viewX)**2+(b.z-viewZ)**2;
      if(d<best){best=d;nearest=i}
    }
    sortedX=viewX;sortedZ=viewZ;gap=Math.sqrt(best);
    if(gap>reach)return;
    const zone=pending[nearest];
    const batchSize=busyFrames()?3:compactGraphics?6:9;
    const source=zone.length>batchSize?zone.splice(0,batchSize):pending.splice(nearest,1)[0];
    buildings(source,architecture);bake(architecture);
    if(gap<180)gl.shadowMap.needsUpdate=true;
    if(!pending.length)resumeBuildings=null;
    return true;
  }
  if(pending.length){resumeBuildings=batch;batch()}
}else rebuild();
function platform({ring,seg}){
  if(seg){
    const [x,z,dx,dz,w]=seg,k=w*.5/Math.hypot(dx,dz);
    ring=[[-.51,-k],[.51,-k],[.51,k],[-.51,k]].map(([u,v])=>[x+dx*u-dz*v,z+dz*u+dx*v]);
  }
  const pt=([x,z],lift)=>[x,ground(x,z)+lift,z];
  const faces=T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[]);
  for(const face of faces)pave(face.map(i=>pt(ring[i],.31)),.31,'#b5a89c',ground,tri);
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    if(l<.05)continue;
    const inner=([x,z],d)=>pt([x-dz*d/l,z+dx*d/l],.33);
    quad(pt(a,.31),pt(b,.31),pt(b,-.09),pt(a,-.09),'#736c70');
    if(l>2)pave([inner(a,.1),inner(b,.1),inner(b,.34),inner(a,.34)],.33,'#e4b758',ground,tri);
  }
}
const drawStreets=roadSurface(T,city,ground,lighting);
// Keep one street-facing post per building, favouring actual storefronts.
// The shell and road network already supplied its outward normal.
function frontagePosts(buildings){
  const posts=[];
  for(const b of buildings){
    if(b.lift||b.part||b.size<35)continue;
    const shop=b.outlets?.find(s=>s.name),f=shop?.front||b.front;
    const d=!shop&&(b.doors?.find(d=>d.primary)||b.doors?.[0]);
    if(!f&&!d)continue;
    const yaw=f?.yaw??d.normal;
    posts.push({x:f?.a??d.x,z:f?.c??d.z,nx:Math.sin(yaw),nz:Math.cos(yaw),
      width:f?.l??d.length??5,name:shop?.name||b.name||'',kind:shop?.theme?.type||b.kind||'',count:0});
  }
  for(const post of posts)post.count=posts.length;
  return posts;
}
function block(parent,houses,segments,trees,sites,rails,key,cell){
 let cemetery=false;
 for(const site of sites){
   if(site.kind==='cemetery'){cemetery=true;continue}
   if(site.plaza||site.kind==='creek')continue;
   if(site.kind==='outcrop'){
     g=group(site.x,site.z);
     const {x,z}=site,y=ground(x,z);
     if(!site.slopeOnly||Math.hypot(ground(x+4,z)-y,ground(x,z+4)-y)>.92)
       boulder(parent,x,z,y,site.red,site.seed);
     continue;
   }
   g=group(site.x,site.z);
   if(site.kind==='platform'){platform(site);continue}
   if(site.kind==='monument'){
     if(site.draw){
       const store=offset?(parent.userData.climb??=createStore()):null;
       site.draw(site,ground,{box,quad,tri,put:roofs.put},store,offset);
       continue;
     }
     const surfaces=monument(site.type,site.x,site.z,ground,{box,quad,tri});
     if(offset){
       const store=parent.userData.climb??=createStore();
       for(const {x,z,width,depth,lo,top,kind,material} of surfaces){
         store.add(climbBox(offset.x+x,offset.z+z,width/2,depth/2,0,offset.y+lo,offset.y+top,kind,{material}));
       }
     }
   }else recreation(site,{box,quad,tri,put:roofs.put,ground,inside});
 }
 const shells=houses.map(h=>footprint(h,ground));
 for(const b of shells){
   if(b.part||b.campusArt){b.outlets=[];continue}
   if(!b.lift&&(b.kind||b.height<=32))b.front=frontage(b,segments);
   if(!b.lift&&!b.model&&!['court','hall','timber'].includes(b.design)&&
      (b.residential||['school','museum','library','station'].includes(b.kind)||b.kind==='bank'&&b.size>300)){
     b.styleInfo=buildingStyle(b,null,b.metadata);
   }
   if(!b.tenants?.length&&b.kind&&recipe(b.kind,b.style,b.name)){
     const {x,z,kind,style,name}=b;
     tenant(b,{x,z,kind,style,name});
   }
   b.outlets=fitShops(b,segments);
 }
 forecourts(shells.filter(b=>b.styleInfo&&b.front&&!b.outlets.length).map(b=>b.front),shells,segments,roads.treeFits);
 drawStreets(parent,segments,sites);
 streams(parent,sites,ground);
 const support=offset?(x,z,hx,hz,yaw,lo,top,tilt,height)=>{
   const store=parent.userData.climb??=createStore();
   const deck=climbBox(offset.x+x,offset.z+z,hx,hz,yaw,
     offset.y+lo,offset.y+top,'roof',{tilt,thick:.56});
   if(height){
     // The footprint and floor queries normally use the same contact point.
     let px,pz,y;
     function sample(u,v){
       if(u!==px||v!==pz){px=u;pz=v;y=height(u-offset.x,v-offset.z)}
       return y;
     }
     deck.footprint=(u,v)=>sample(u,v)!==null;
     deck.sampleTop=(u,v)=>offset.y+(sample(u,v)??top);
   }
   store.add(deck);
 }:null;
 for(const s of segments)if(s.deck){
   g=group(s[0],s[1]);
   renderDeck(s,ground,quad,box,support);
 }
 const kit={ground,box,tri,quad,put:roofs.put,trunk:roofs.trunk,palm:palms.add,
   burialGround:cemetery?(x,z)=>cemeteryAt(sites,inside,x,z):null};
 for(const r of rails){g=group(r[0],r[1]);track(r,kit)}
 const grove=frame.home&&eucalyptusGrove(parent,key,cell,trees,shells,segments,sites,kit,roads,inside);
 if(cemetery)cemeteryMarkers(sites,grove?.shade||trees,shells,roads,inside,ground,(x,y,z,...rest)=>{
   g=group(x,z);box(x,y,z,...rest);
 });
 for(const [x,z,habitat,mapped] of grove?.other||trees){
   g=group(x,z);
   const n=Math.abs(Math.sin(x*3.1+z*1.6));
   plant(x,z,n,.76+.57*n,habitat,roads.flora,kit,mapped);
 }
 palms.flush(parent);
 parent.userData.venues=shells.flatMap(b=>b.outlets.filter(o=>o.name).map(o=>[o.name,o.front.a,o.front.c,false,'shop']));
 buildings(shells,parent);bake(parent);
 lighting.block(parent,shells,grove?.shade||trees,segments);
 parent.userData.posts=frontagePosts(shells);
 parent.userData.entrances=shells.filter(b=>(!b.lift||b.campusArt?.entryId)&&(b.name||b.steps&&b.colonnade?.name)).map(b=>{
   const d=b.doors?.find(p=>p.primary)||b.doors?.[0];
   const entry=d?.primary&&b.campusArt?{...d,id:b.campusArt.entryId,approach:b.campusArt.approach||10,pitch:b.campusArt.pitch,evidence:'modeled facade'}:null;
   return [b.name||b.colonnade?.name,d?.x??b.front?.a??b.x,d?.z??b.front?.c??b.z,entry];
 });
}
const roads=streets(city,ground,inside,block,redraw,frame);
outer.connect(roads);
roads.campusTreeFits=treeFits;
roads.campusPosts=frontagePosts(list);
roads.campusPaths=data.paths;
const surveyBlocks=new Map();
for(const p of roads.campusPosts){
  const key=Math.floor(p.x/128)+','+Math.floor(p.z/128);
  if(!surveyBlocks.has(key))surveyBlocks.set(key,[]);
  surveyBlocks.get(key).push(p);
}
for(const batch of surveyBlocks.values())for(const p of batch)p.count=batch.length;

function inside(x,z,r){
 let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){
   const [a,b]=r[i],[u,v]=r[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c;
 }return c;
}
const blocked=(x,z)=>roads.blocked(x,z)||list.some(b=>Math.abs(x-b.x)<=b.radius&&Math.abs(z-b.z)<=b.radius&&inside(x,z,b.rim[0])&&!b.rim.slice(1).some(r=>inside(x,z,r)));

const climb={near(x,z,r,visit){
  world.userData.landformSolids?.near(x,z,r,visit);
  city.userData.climb?.near(x,z,r,visit);
  architecture.userData.climb?.near(x,z,r,visit);
  roads.near(x,z,r,visit);
}};
return {lighting,climb,frame,ground:walkingGround,blocked,slacklines,wildlife,lucas:garden.lucas,city,outer,roads,showGround,list,points,styles,defaults,history,rebuild,lightWindows,paths:data.paths};
}
