import {handmade,preserved} from './handmade.js';
import {wallDistance} from './mutianyuPath.js';
import {box as solid} from '../climb/solids.js';

// A few sculptures stand in paved squares tagged as parkland, or have
// a modelled basin where the coarse water layer draws a second pool.
// The survey ring must lie within the work's own full-detail street tile.
// Use the street's regular plaza renderer, so the surface follows the
// terrain. Never store the square in the Journal or load a global list.
function installCourt(data,frame,key,cellSize,court,changed){
  const mask=data.mask;
  if(!cellSize||!mask||!court?.points?.length)return;
  const courts=mask.artCourts??={keys:new Set(),blocks:new Map()};
  if(courts.keys.has(court.source))return;
  const ring=court.local?court.points:court.points.map(p=>frame.position(...p));
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const [x,z] of ring){
    left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,z);bottom=Math.max(bottom,z);
  }
  // Single closed basin only. Preserve other water, including adjacent
  // lakes, clipped streams, and contours passing through the square.
  if(court.basin){
    const match=w=>Math.max(Math.abs(w.left-left),Math.abs(w.right-right),
      Math.abs(w.top-top),Math.abs(w.bottom-bottom))<2.1;
    const n=mask.water.findIndex(match);
    if(n!==-1&&mask.water.findIndex((w,j)=>j!==n&&match(w))===-1)mask.water.splice(n,1);
  }
  const shape=new Path2D();
  shape.moveTo(...ring[0]);
  for(let j=1;j<ring.length;j++)shape.lineTo(...ring[j]);
  shape.closePath();
  // Use only the outlines in the current block for grass and tree queries.
  const index=(x,z)=>Math.floor(x/cellSize)*65536+Math.floor(z/cellSize);
  if(!courts.keys.size){
    const existing=mask.paving;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=1;
    const pen=canvas.getContext('2d');
    mask.paving=(x,z)=>{
      if(existing?.(x,z))return true;
      const zones=courts.blocks.get(index(x,z));
      if(zones)for(const box of zones){
        if(x>=box.left&&x<=box.right&&z>=box.top&&z<=box.bottom&&pen.isPointInPath(box.shape,x,z))return true;
      }
      return false;
    };
  }
  courts.keys.add(court.source);
  const box={left,right,top,bottom,shape};
  const plaza={paths:[ring],surface:'paving_stones'};
  for(let i=Math.floor(left/cellSize);i*cellSize<right;i++)for(let j=Math.floor(top/cellSize);j*cellSize<bottom;j++){
    const x=i*cellSize,z=j*cellSize,k=key(x,z);
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]});
    const part=data.cells.get(k),slot=index(x,z);
    if(!courts.blocks.has(slot))courts.blocks.set(slot,[]);
    courts.blocks.get(slot).push(box);
    part.trees=part.trees.filter(([a,b,kind])=>kind==='mapped'||!mask.paving(a,b));
    if(!court.surfaceBuilt)part.sites.push({kind:'plaza',plaza,x0:Math.max(x,left),z0:Math.max(z,top),
      x1:Math.min(x+cellSize,right),z1:Math.min(z+cellSize,bottom)});
    changed.add(k);
  }
}

// Original stylized studies in local metres. Mount and unload with the street.
export async function placeOutdoor(data,frame,key,works,regional=false,signal,cellSize){
  // Import the detailed model only when its own z14 tile arrives.
  const models=Object.create(null);
  const changed=new Set();
  if(regional){
    const names=new Set(works.map(([,w])=>w.model));
    for(const name of names){
      if(signal?.aborted)return;
      if(!/^[a-z][a-z0-9]*$/.test(name))throw Error('Invalid public art module');
      const module=await import('./'+name+'Models.js');
      if(typeof module[name]!=='function')throw Error('Missing sculpture '+name);
      models[name]=module[name];
    }
    if(signal?.aborted)return;
  }
  if(works.some(([,w])=>w.model==='bean'))models.bean=(await import('./cloudGate.js')).cloudGate;
  if(works.some(([,w])=>w.model==='pyramid'))models.pyramid=(await import('./giza.js')).giza;
  if(works.some(([,w])=>w.model==='liberty'))models.liberty=(await import('./liberty.js')).liberty;
  if(works.some(([,w])=>w.model==='wall'))models.wall=(await import('./mutianyu.js')).mutianyu;
  // Generated trees belong to the cell containing their trunk. A small
  // sculpture need only inspect the few blocks reached by its sightline.
  function* nearby(x,z,reach){
    const minX=Math.floor((x-reach)/cellSize),maxX=Math.floor((x+reach)/cellSize);
    const minZ=Math.floor((z-reach)/cellSize),maxZ=Math.floor((z+reach)/cellSize);
    for(let i=minX;i<=maxX;i++)for(let j=minZ;j<=maxZ;j++){
      const k=key((i+.5)*cellSize,(j+.5)*cellSize);
      const part=data.cells.get(k);
      if(part)yield [k,part];
    }
  }
  for(const [id,work] of works){
    const [x,z]=frame.position(...work.center),k=key(x,z);
    const radius=work.radius||work.width/2||({wall:6,liberty:40,bean:11})[work.model];
    changed.add(k);
    if(regional&&work.pavedArea)installCourt(data,frame,key,cellSize,work.pavedArea,changed);
    else if(regional){
      // The loaded model may own its paving, e.g. the slab of a sundial.
      // Mask generated plants without drawing a second surface on top.
      const outline=models[work.model]?.pavingOutline?.(id);
      if(outline)installCourt(data,frame,key,cellSize,{
        source:id,local:true,surfaceBuilt:true,points:outline.map(([a,b])=>[x+a,z+b])
      },changed);
    }
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]});
    // Reuse the district renderer even on tiles missing the landmark POI.
    if(work.existing){
      let site;
      for(const cell of data.cells.values()){
        site=cell.sites.find(s=>s.type===work.existing&&Math.hypot(s.x-x,s.z-z)<80);
        if(site)break;
      }
      if(!site){
        site={kind:'monument',type:work.existing,x,z,name:work.name};
        data.cells.get(k).sites.push(site);
      }
      Object.assign(site,handmade);
      site.art={...handmade,id,x:site.x,z:site.z,radius:work.radius,view:frame.position(...work.view)};
      continue;
    }
    // An installation may span two plinths but still has a single record and arrival.
    const second=work.secondCenter?frame.position(...work.secondCenter):null;
    // Some monuments are also mapped as one or more building outlines.
    // Replace those shells only after their actual model has loaded.
    let covers;
    if(regional&&work.buildingFootprint){
      const [width,depth,yaw]=work.buildingFootprint,c=Math.cos(yaw),s=Math.sin(yaw);
      covers=(a,b)=>Math.abs((a-x)*c-(b-z)*s)<=width/2+.5&&
        Math.abs((a-x)*s+(b-z)*c)<=depth/2+.5;
      (data.artFootprints??=[]).push(covers);
    }
    // Keep a narrow gap for low inspection shots. Do not thin mapped
    // trunks or remove a swath of forest for the long aerial views.
    // A linear installation needs a narrow strip along the long axis.
    // Reuse this footprint for prompt distance and tree clearance.
    let edgeAt;
    if(work.inspectionDisks?.length){
      // Disconnected casts can share a station. Keep the intervening
      // street, water and planting outside the discovery footprint.
      const disks=work.inspectionDisks;
      edgeAt=(dx,dz)=>{
        let d=Infinity;
        for(const [a,b,r] of disks)d=Math.min(d,Math.hypot(dx-a,dz-b)-r);
        return Math.max(0,d);
      };
    }else if(work.inspectionFootprint){
      const [w,d,yaw]=work.inspectionFootprint,c=Math.cos(yaw),s=Math.sin(yaw);
      edgeAt=(dx,dz)=>Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-w/2),
        Math.max(0,Math.abs(dx*s+dz*c)-d/2));
    }
    const [ex,ey,ez]=work.pose?.[0]||[0,0,0];
    const distance=Math.hypot(ex,ez);
    const corridor=regional&&ey<13&&distance>radius&&distance<36;
    const bound=Math.max(radius+1,corridor?distance+3.5:0);
    const parts=regional&&cellSize&&!second&&!covers&&bound<cellSize*2?
      nearby(x,z,bound):data.cells;
    const treeFitsArt=([a,b,kind])=>{
      const dx=a-x,dz=b-z;
      if(work.model==='wall')return wallDistance(dx,dz)>7;
      if(edgeAt?edgeAt(dx,dz)<=1:Math.max(Math.abs(dx),Math.abs(dz))<=radius+1)return false;
      if(second&&Math.max(Math.abs(a-second[0]),Math.abs(b-second[1]))<=radius+1)return false;
      if(!corridor||kind==='mapped')return true;
      const t=Math.max(0,Math.min(1,(dx*ex+dz*ez)/(distance*distance)));
      return (dx-t*ex)**2+(dz-t*ez)**2>3.5**2;
    };
    for(const [cell,part] of parts){
      if(covers&&part.houses.some(h=>covers(h.x,h.z))){
        const keep=part.houses.filter(h=>preserved(h)||h.authored||h.campusArt||h.model||h.residence||!covers(h.x,h.z));
        if(keep.length!==part.houses.length){
          part.houses=keep;
          changed.add(cell);
        }
      }
      // Ortho imagery supplies more trees at block bake time. Keep the same
      // low camera corridor for that pass, even in cells with no OSM trees.
      if(corridor&&cellSize){
        const [i,j]=cell.split(',').map(Number);
        if(Math.abs(x-(i+.5)*cellSize)<=bound+cellSize*.5&&
           Math.abs(z-(j+.5)*cellSize)<=bound+cellSize*.5){
          (part.artTreeChecks??=[]).push(treeFitsArt);
          changed.add(cell);
        }
      }
      const before=part.trees.length;
      if(!before)continue;
      part.trees=part.trees.filter(treeFitsArt);
      if(part.trees.length!==before)changed.add(cell);
    }
    data.cells.get(k).sites.push({...handmade,kind:'monument',id,x,z,work,draw:models[work.model]||draw,
      art:{...handmade,id,x,z,radius,work,second,edgeAt,view:frame.position(...work.view),square:['wall','pyramid','obelisk'].includes(work.model),wall:work.model==='wall'}});
  }
  return changed;
}

export function draw({id,x,z,work:w},ground,{box,quad,tri},store,offset){
  const base=ground(x,z);
  const p=(a,h,b)=>[x+a,base+h,z+b];
  const block=(a,h,b,width,height,depth,color,yaw=0)=>box(...p(a,h,b),width,height,depth,yaw,color);
  function obstacle(a,b,width,depth,top,yaw=0,lo=-Infinity,extra){
    if(store)store.add(solid(offset.x+x+a,offset.z+z+b,width/2,depth/2,yaw,offset.y+base+lo,offset.y+base+top,'wall',extra));
  }
  const cream='#f3e6ce';
  function course(lo,hi,r,s,color){
    const corners=(y,d)=>[p(-d,y,-d),p(-d,y,d),p(d,y,d),p(d,y,-d)];
    const a=corners(lo,r),b=corners(hi,s);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      if(s)quad(a[i],a[j],b[j],b[i],color);
      else tri(a[i],a[j],b[i],color);
    }
  }
  if(w.model==='obelisk'){
    const r=w.width/2,h=w.height;
    const dc=id==='dc-washington';
    // The stone break at 150 feet and windows at 500 feet belong to
    // Washington. Prebisch's much narrower shaft has one opening per side.
    const shoulder=dc?152.4:63.5,top=dc?5.23:2.43;
    course(-4,0,r,r,cream);
    if(dc){
      const join=45.72,mid=r+(top-r)*join/shoulder;
      course(0,join,r,mid,'#dacbbb');
      course(join,shoulder,mid,top,cream);
    }else course(0,shoulder,r,top,'#f1ece1');
    course(shoulder,h,top,0,'#ebdcc4');
    const y=dc?151.2:62.5,face=top+(r-top)*(1-y/shoulder);
    for(const side of [-1,1])for(const d of dc?[-1.45,1.45]:[0]){
      block(d,y,side*face,dc?.91:1,dc?1.22:.72,.12,'#4b4545');
      block(side*face,y,d,.12,dc?1.22:.72,dc?.91:1,'#4b4545');
    }
    obstacle(0,0,w.width,w.width,h);
    return;
  }
}
