import * as T from 'three';
import {decodeTile} from './vector.js';

import {N} from './projection.js';
const cell=128,key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
const campus=(x,z)=>x>=-495&&x<=335&&z>=-435&&z<=345;
const center=ring=>ring.reduce(([a,b],[x,z])=>[a+x/ring.length,b+z/ring.length],[0,0]);
const area=r=>r.reduce((s,[x,z],i)=>s+x*r[(i+1)%r.length][1]-z*r[(i+1)%r.length][0],0)/2;
function parse(buf,x0,z0,span,inside){
  const cells=new Map(),names=[];
  // Rasterize the area once. Roads, water, sports fields and homes always
  // take priority over a park boundary, regardless of layer order.
  const vegetation=[],clearings=[],routes=[],places=[];
  function paint(paths,shade,width=0){clearings.push({paths,shade,width})}
  function at(x,z){
    const k=key(x,z);
    if(!cells.has(k))cells.set(k,{houses:[],roads:[],trees:[],sites:[]});
    return cells.get(k);
  }
  function owns(x,z){return x>=x0&&z>=z0&&x<x0+span&&z<z0+span}
  decodeTile(buf,x0,z0,span,(layer,type,tags,paths)=>{
    if(layer==='poi'&&paths[0]?.length){
      const [x,z]=paths[0][0],kind=tags.class;
      if(['cafe','restaurant','fast_food','place_of_worship','library','museum','pitch','school'].includes(kind))
        places.push({x,z,kind,sub:tags.subclass,name:tags.name});
    }
    if(tags.name&&['poi','place','transportation_name'].includes(layer)){
      const [x,z]=paths[0][Math.floor(paths[0].length/2)];
      if(owns(x,z))names.push([tags.name,x,z,layer==='place'||/^(station|railway|hospital|university|college|airport|museum|park|stadium|library|town_hall|attraction|castle|school)$/.test(tags.class)||/^(station|hospital|university|museum|park|stadium|library|town_hall|attraction|castle)$/.test(tags.subclass)]);
    }
    if(type===3){
      const group=tags.class;
      if(layer==='landuse'&&['pitch','playground'].includes(group)){
        for(const ring of paths){
          if(area(ring)<45)continue;
          const [x,z]=center(ring);
          if(owns(x,z)&&!campus(x,z))at(x,z).sites.push({kind:group,ring,x,z});
        }
      }
      const dense=layer==='landcover'&&['wood','forest','scrub'].includes(group);
      if(dense||layer==='park'||(layer==='landuse'&&['park','forest','recreation_ground','cemetery','garden'].includes(group))){
        vegetation.push({paths,shade:dense?'#fff':'#999'});
      }
      if(['water','building'].includes(layer)||['pitch','stadium','playground','track','parking','sand','ice','rock','sports_centre','grassland'].includes(group))paint(paths,'#000',2);
    }
    if(layer==='building'&&type===3){
      let house;
      for(const r of paths){
        if(r.length<3)continue;
        const size=area(r);
        if(size<0){if(house)house.rim.push(r);continue}
        house=null;
        const [x,z]=center(r);
        if(size<10||campus(x,z)||!owns(x,z))continue;
        // When height is missing, vary the floor count by footprint and block.
        const mapped=Number(tags.render_height);
        const floors=1+Math.floor(Math.min(4,Math.sqrt(size)/16)+Math.abs(Math.sin(x*1.73+z*.86))*1.6);
        const height=mapped>0?mapped:3.35*floors+.8;
        house={x,z,rim:[r],height:Math.min(250,Math.max(4,height)),pitched:height<16};
        at(x,z).houses.push(house);
      }
    }
    if(layer==='transportation'&&type===2&&tags.brunnel!=='tunnel'&&!['ferry','aerialway','rail','transit'].includes(tags.class)){
      const width=({motorway:14,trunk:13,primary:12,secondary:10,tertiary:9,minor:7,service:5,path:2.3})[tags.class]||3;
      routes.push({paths,width:width+4});
      for(const path of paths)for(let i=1;i<path.length;i++){
        const [x,z]=path[i-1],[a,b]=path[i],dx=a-x,dz=b-z,l=Math.hypot(dx,dz);
        if(l<.1)continue;
        const n=Math.ceil(l/3);
        for(let j=0;j<n;j++){
          const u=x+dx*(j+.5)/n,v=z+dz*(j+.5)/n;
          if(!campus(u,v)&&owns(u,v))at(u,v).roads.push([u,v,dx/n,dz/n,width,j===0,j===n-1]);
        }
      }
    }
  });
  for(const place of places){
    const {x,z,kind,sub,name}=place;
    const i=Math.floor(x/cell),j=Math.floor(z/cell);
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      const data=cells.get(a+','+b);if(!data)continue;
      if(kind==='pitch'){
        for(const site of data.sites)if(site.kind==='pitch'&&inside(x,z,site.ring)&&sub!=='pitch')site.sport=sub;
        continue;
      }
      for(const h of data.houses){
        if(h.kind||!inside(x,z,h.rim[0])||h.rim.slice(1).some(r=>inside(x,z,r)))continue;
        h.kind=kind==='fast_food'?'restaurant':kind;
        h.style=sub;h.name=name;
      }
    }
  }
  if(vegetation.length){
    const mask=document.createElement('canvas'),side=Math.ceil(span/2);
    mask.width=mask.height=side;
    const ctx=mask.getContext('2d',{willReadFrequently:true});
    ctx.scale(.5,.5);ctx.translate(-x0,-z0);ctx.lineCap=ctx.lineJoin='round';
    function shape({paths,shade,width}){
      ctx.beginPath();
      for(const path of paths){
        ctx.moveTo(...path[0]);
        for(let n=1;n<path.length;n++)ctx.lineTo(...path[n]);
        if(shade)ctx.closePath();
      }
      if(shade){ctx.fillStyle=shade;ctx.fill('evenodd')}
      if(width){ctx.strokeStyle='#000';ctx.lineWidth=width;ctx.stroke()}
    }
    vegetation.sort((a,b)=>a.shade.localeCompare(b.shade)).forEach(shape);
    clearings.forEach(shape);routes.forEach(shape);
    const pixels=ctx.getImageData(0,0,side,side).data;
    const random=n=>{const v=Math.sin(n)*43758.5453;return v-Math.floor(v)};
    for(let i=0;i<side;i+=6)for(let j=0;j<side;j+=6){
      const seed=(i+x0)*.72+(j+z0)*41.37;
      const a=i+random(seed)*4+1,b=j+random(seed+17)*4+1;
      const x=x0+2*a,z=z0+2*b;
      if(!owns(x,z)||campus(x,z))continue;
      const coverage=pixels[4*(Math.floor(b)*side+Math.floor(a))];
      if(!coverage)continue;
      const chance=coverage>200?.87:.28+.21*Math.sin(x/38)*Math.cos(z/33);
      if(random(seed+8)<chance)at(x,z).trees.push([x,z]);
    }
  }
  return {cells,names};
}
export function streets(scene,ground,inside,build,refresh,frame){
  const tiles=new Map(),blocks=new Map();
  let generation=0,template,last='',version=0,dirty=true,retry=0;
  async function fetchTile(i,j,t){
    try{
      template??=fetch('https://tiles.openfreemap.org/planet').then(r=>r.json()).then(d=>{
        const url=d.tiles[0];
        if(!url.startsWith('https://tiles.openfreemap.org/planet/'))throw Error('Tile source');
        return url;
      });
      const url=(await template).replace('{z}','14').replace('{x}',(i%N+N)%N).replace('{y}',j);
      const res=await fetch(url,{signal:t.controller.signal});
      if(!res.ok)throw Error('Map unavailable');
      const buffer=await res.arrayBuffer();
      if(t.controller.signal.aborted)return;
      const {span,ox,oz}=frame;
      t.data=parse(buffer,(i-ox)*span,(j-oz)*span,span,inside);
      dirty=true;refresh();
    }catch(e){
      if(t.controller.signal.aborted)return;
      template=null;retry=performance.now()+20000;t.failed=true;refresh();
    }
  }
  function remove(k,b){
    b.group.removeFromParent();
    b.group.traverse(m=>{if(m.isInstancedMesh)m.dispose();else if(m.isMesh)m.geometry.dispose()});
    blocks.delete(k);generation++;
  }
  function follow(x,z,rev){
    const {span,ox,oz}=frame;
    const a=Math.floor(x/cell),b=Math.floor(z/cell);
    const force=retry&&performance.now()>=retry;
    if(!dirty&&last===key(x,z)&&version===rev&&!force)return;
    if(force)retry=0;
    dirty=false;last=key(x,z);
    const keep=new Set(),wanted=new Set();
    for(let i=a-2;i<=a+2;i++)for(let j=b-2;j<=b+2;j++){
      wanted.add(i+','+j);
      for(const u of [i,i+1])for(const v of [j,j+1]){
        const tx=Math.floor(ox+u*cell/span),tz=Math.floor(oz+v*cell/span);
        if(tz<0||tz>=N)continue;
        const k=tx+','+tz;keep.add(k);
        if(!tiles.has(k)||(force&&tiles.get(k).failed)){
          const t={controller:new AbortController()};tiles.set(k,t);fetchTile(tx,tz,t);
        }
      }
    }
    for(const [k,t] of tiles)if(!keep.has(k)){t.controller.abort();tiles.delete(k)}
    for(const [k,block] of blocks)if(!wanted.has(k)||version!==rev)remove(k,block);
    version=rev;
    const pending=[];
    for(const k of wanted){
      const parts=[...tiles.values()].map(t=>t.data?.cells.get(k)).filter(Boolean);
      const old=blocks.get(k);
      if(old&&old.parts.length===parts.length&&parts.every((p,i)=>p===old.parts[i]))continue;
      if(old)remove(k,old);
      if(parts.length)pending.push({k,parts});
    }
    pending.sort((u,v)=>dist(u.k)-dist(v.k));
    function dist(k){const [i,j]=k.split(',').map(Number);return Math.hypot(a-i,b-j)}
    // Build at most one block per frame, starting at the player's feet.
    if(pending.length){
      const {k,parts}=pending[0],group=new T.Group(),houses=parts.flatMap(p=>p.houses);
      build(group,houses,parts.flatMap(p=>p.roads),parts.flatMap(p=>p.trees),parts.flatMap(p=>p.sites));
      blocks.set(k,{group,houses,parts});generation++;scene.add(group);
      dirty=pending.length>1;
      if(dirty)refresh();
    }
  }
  function blocked(x,z){
    if(campus(x,z))return false;
    for(const b of blocks.values())for(const h of b.houses){
      if(Math.abs(x-h.x)>h.radius||Math.abs(z-h.z)>h.radius)continue;
      if(inside(x,z,h.rim[0])&&!h.rim.slice(1).some(r=>inside(x,z,r)))return true;
    }
    return false;
  }
  function names(){return [...tiles.values()].flatMap(t=>t.data?.names||[])}
  function draw(line){
    for(const block of blocks.values())for(const part of block.parts){
      for(const [x,z,dx,dz,w] of part.roads)line([[x-dx/2,z-dz/2],[x+dx/2,z+dz/2]],w);
      for(const b of part.houses)line(b.rim[0],0);
      for(const site of part.sites)line(site.ring,0);
    }
  }
  function reset(){
    for(const t of tiles.values())t.controller.abort();
    for(const [k,b] of blocks)remove(k,b);
    tiles.clear();dirty=true;last='';retry=0;
  }
  function nearestRoad(x,z,limit=50){
    let best=null;
    for(const b of blocks.values())for(const part of b.parts)for(const [u,v] of part.roads){
      const d=Math.hypot(x-u,z-v);
      if(d<limit&&!blocked(u,v)){best=[u,v];limit=d}
    }
    return best;
  }
  function near(x,z,r,visit){
    for(const b of blocks.values())b.group.userData.climb?.near(x,z,r,visit);
  }
  return {near,follow,blocked,reset,nearestRoad,names,draw,get generation(){return generation},get pending(){return dirty}};
}

export function footprint(h,ground){
  const base=ground(h.x,h.z),eave=base+h.height;
  const rings=h.rim.map(r=>r.map(([x,z])=>new T.Vector2(x,z)));
  const faces=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1)).flat();
  h.radius=Math.max(...h.rim[0].map(([x,z])=>Math.hypot(x-h.x,z-h.z)));
  return {...h,base,eave,points:h.rim.flat().flatMap(([x,z])=>[x,eave,z]),faces,segments:h.rim.flat().map(()=>1)};
}
