import * as T from 'three';
import {decodeTile} from './vector.js';

const N=16384,span=360*87990/N,ox=N*(180-122.257832)/360;
const oz=N*(1-Math.asinh(Math.tan(37.87206*Math.PI/180))/Math.PI)/2;
const cell=128,key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
const campus=(x,z)=>x>=-495&&x<=335&&z>=-435&&z<=345;
const center=ring=>ring.reduce(([a,b],[x,z])=>[a+x/ring.length,b+z/ring.length],[0,0]);
const area=r=>r.reduce((s,[x,z],i)=>s+x*r[(i+1)%r.length][1]-z*r[(i+1)%r.length][0],0)/2;
function parse(buf,x0,z0){
  const cells=new Map(),names=[];
  function at(x,z){
    const k=key(x,z);
    if(!cells.has(k))cells.set(k,{houses:[],roads:[],trees:[]});
    return cells.get(k);
  }
  function owns(x,z){return x>=x0&&z>=z0&&x<x0+span&&z<z0+span}
  decodeTile(buf,x0,z0,span,(layer,type,tags,paths)=>{
    if(tags.name&&['poi','place','transportation_name'].includes(layer)){
      const [x,z]=paths[0][Math.floor(paths[0].length/2)];
      if(owns(x,z))names.push([tags.name,x,z]);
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
        house={x,z,rim:[r],height:Math.min(250,Math.max(4,Number(tags.render_height)||7))};
        at(x,z).houses.push(house);
      }
    }
    if(layer==='transportation'&&type===2&&tags.brunnel!=='tunnel'){
      const width=({motorway:14,trunk:13,primary:12,secondary:10,tertiary:9,minor:7,service:5,path:2.3})[tags.class]||3;
      for(const path of paths)for(let i=1;i<path.length;i++){
        const [x,z]=path[i-1],[a,b]=path[i],dx=a-x,dz=b-z,l=Math.hypot(dx,dz);
        if(l<.1)continue;
        const n=Math.ceil(l/5);
        for(let j=0;j<n;j++){
          const u=x+dx*(j+.5)/n,v=z+dz*(j+.5)/n;
          if(!campus(u,v)&&owns(u,v))at(u,v).roads.push([u,v,dx/n,dz/n,width]);
        }
      }
    }
    if(layer==='landcover'&&tags.class==='wood'){
      for(const r of paths)if(area(r)>0)for(let j=0;j<r.length;j+=3){
        const [x,z]=r[j];if(!campus(x,z)&&owns(x,z))at(x,z).trees.push([x,z]);
      }
    }
  });
  return {cells,names};
}
export function streets(scene,ground,inside,build,refresh){
  const tiles=new Map(),blocks=new Map();
  let template,last='',version=0,dirty=true,retry=0;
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
      t.data=parse(await res.arrayBuffer(),(i-ox)*span,(j-oz)*span);
      dirty=true;refresh();
    }catch(e){
      if(t.controller.signal.aborted)return;
      template=null;retry=performance.now()+20000;t.failed=true;refresh();
    }
  }
  function remove(k,b){
    b.group.removeFromParent();
    b.group.traverse(m=>{if(m.isInstancedMesh)m.dispose();else if(m.isMesh)m.geometry.dispose()});
    blocks.delete(k);
  }
  function follow(x,z,rev){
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
      build(group,houses,parts.flatMap(p=>p.roads),parts.flatMap(p=>p.trees));
      blocks.set(k,{group,houses,parts});scene.add(group);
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
    }
  }
  return {follow,blocked,names,draw,get pending(){return dirty}};
}

export function footprint(h,ground){
  const base=ground(h.x,h.z),eave=base+h.height;
  const rings=h.rim.map(r=>r.map(([x,z])=>new T.Vector2(x,z)));
  const faces=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1)).flat();
  h.radius=Math.max(...h.rim[0].map(([x,z])=>Math.hypot(x-h.x,z-h.z)));
  return {...h,base,eave,points:h.rim.flat().flatMap(([x,z])=>[x,eave,z]),faces,segments:h.rim.flat().map(()=>1)};
}
