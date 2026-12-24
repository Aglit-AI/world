import {attributes} from './attributes.js';
import {coverBuilder,coverAt} from './cover.js';
import {plateau} from './plateau.js';
import {tenant} from './shops.js';
import {characterize} from './architecture.js';
import {infill} from './infill.js';
import * as T from 'three';
import {identity} from './details.js';
import {decodeTile} from './vector.js';

import {N} from './projection.js';
const cell=128,key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
const campus=(x,z)=>x>=-495&&x<=335&&z>=-435&&z<=345;
const center=ring=>ring.reduce(([a,b],[x,z])=>[a+x/ring.length,b+z/ring.length],[0,0]);
const area=r=>r.reduce((s,[x,z],i)=>s+x*r[(i+1)%r.length][1]-z*r[(i+1)%r.length][0],0)/2;
function parse(buf,x0,z0,span,inside){
  const cover=coverBuilder(x0,z0,span);
  const cells=new Map(),names=[],landmarks=[];
  // Rasterize the area once. Roads, water, sports fields and homes always
  // take priority over a park boundary, regardless of layer order.
  const vegetation=[],clearings=[],routes=[],places=[],districts=[];
  function paint(paths,shade,width=0){clearings.push({paths,shade,width})}
  function at(x,z){
    const k=key(x,z);
    if(!cells.has(k))cells.set(k,{houses:[],roads:[],trees:[],sites:[]});
    return cells.get(k);
  }
  function owns(x,z){return x>=x0&&z>=z0&&x<x0+span&&z<z0+span}
  decodeTile(buf,x0,z0,span,(layer,type,tags,paths)=>{
    if(layer==='poi'&&paths[0]?.length){
      const [x,z]=paths[0][0],info=identity(tags);
      // Use the actual landmark feature. Transit stops and offices often share its name.
      const type=tags.class==='monument'&&/^tour eiffel$/i.test(tags.name)?'lattice':
        tags.class==='monument'&&/^arc de triomphe(?: de l.étoile)?$/i.test(tags.name)?'arch':
        tags.class==='attraction'&&/^(東京タワー|tokyo tower)$/i.test(tags.name)?'broadcast':null;
      if(type)landmarks.push({kind:'monument',type,x,z,name:tags.name});
      if(info)places.push({x,z,...info});
    }
    if(tags.name&&['poi','place','transportation_name'].includes(layer)){
      const [x,z]=paths[0][Math.floor(paths[0].length/2)];
      const skip=layer==='transportation_name'||['bus','entrance','information','parking','bicycle_rental','toilets','bench','waste_basket'].includes(tags.class);
      if(owns(x,z))names.push([tags.name,x,z,layer==='place'||/^(station|railway|hospital|university|college|airport|museum|park|stadium|library|town_hall|attraction|castle|school)$/.test(tags.class)||/^(station|hospital|university|museum|park|stadium|library|town_hall|attraction|castle)$/.test(tags.subclass),skip?'skip':layer==='poi'&&/^(shop|bakery|restaurant|cafe|fast_food|bar|pub|supermarket|pharmacy|clothing|hairdresser|convenience|hotel|bank|ice_cream|dentist|books|florist|grocery|laundry|bicycle|optician|beauty)$/.test(tags.class)?'shop':layer]);
    }
    if(type===3){
      cover.add(layer,tags,paths);
      const group=tags.class;
      if(layer==='landcover'&&['grass','grassland','meadow'].includes(group))
        vegetation.push({paths,shade:'#555'});
      if(layer==='landuse'&&['school','university','college','industrial','hospital','retail'].includes(group)){
        const info=identity(tags);
        if(info)for(const ring of paths){
          if(area(ring)<=0)continue;
          const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
          const u=Math.floor(Math.max(x0,Math.min(...xs))/cell),v=Math.floor(Math.min(x0+span,Math.max(...xs))/cell);
          const r=Math.floor(Math.max(z0,Math.min(...zs))/cell),t=Math.floor(Math.min(z0+span,Math.max(...zs))/cell);
          districts.push({u,v,r,t,paths,info});
        }
      }
      if(layer==='landuse'&&['pitch','playground'].includes(group)){
        for(const ring of paths){
          if(area(ring)<45)continue;
          const [x,z]=center(ring);
          if(owns(x,z)&&!campus(x,z))at(x,z).sites.push({kind:group,ring,x,z});
        }
      }
      const dense=layer==='landcover'&&['wood','forest','scrub'].includes(group);
      if(dense||layer==='park'||(layer==='landuse'&&['park','forest','recreation_ground','cemetery','garden','orchard'].includes(group))){
        vegetation.push({paths,shade:group==='scrub'?'#ddd':dense?'#fff':group==='garden'?'#bbb':group==='orchard'?'#aaa':'#999'});
      }
      if(['water','building'].includes(layer)||['pitch','stadium','playground','track','parking','sand','ice','rock','sports_centre'].includes(group))paint(paths,'#000',2);
    }
    if(layer==='building'&&type===3&&!tags.hide_3d){
      let house;
      for(const r of paths){
        if(r.length<3)continue;
        const size=area(r);
        if(size<0){if(house)house.rim.push(r);continue}
        house=null;
        const [x,z]=center(r);
        if(size<10||campus(x,z)||!owns(x,z))continue;
        const mapped=Number(tags.height)||Number(tags.render_height);
        const levels=Number(tags['building:levels'])||Number(tags.levels);
        const floors=levels>0?Math.min(90,Math.round(levels)):size<105?1:size<330?2:Math.min(6,Math.round(Math.sqrt(size)/10));
        const height=Math.min(250,Math.max(3,mapped>0?mapped:3.15*floors+1.25));
        const paint=(colour,material)=>/^#[a-f0-9]{6}$/i.test(colour)?colour:
          ({brick:'#ac6951',wood:'#b38b6c',concrete:'#bebcb6',stone:'#b9af9e',slate:'#555e69',tiles:'#aa5e44',metal:'#88939b'})[material]||null;
        house={x,z,rim:[r],size,category:identity(tags),height,pitched:height<16,
          lift:Math.max(0,Math.min(height-.1,Number(tags.render_min_height)||0)),
          metadata:tags.start_date||tags['building:material']?{year:parseInt(tags.start_date,10)||0,'building:material':tags['building:material']}:undefined,
          levels:levels>0?floors:null,shape:tags['roof:shape'],roofHeight:Number(tags['roof:height']),
          colour:paint(tags['building:colour']||tags.colour,tags['building:material']),
          tile:paint(tags['roof:colour'],tags['roof:material'])};
        at(x,z).houses.push(house);
      }
    }
    if(layer==='transportation'&&type===2&&tags.brunnel!=='tunnel'&&!['ferry','aerialway','rail','transit'].includes(tags.class)){
      const width=({motorway:14,trunk:13,primary:12,secondary:10,tertiary:9,minor:7,service:5,path:2.3})[tags.class]||3;
      routes.push({paths,width:width+4});
      for(const path of paths)for(let i=1;i<path.length;i++){
        const [x,z]=path[i-1],[a,b]=path[i],dx=a-x,dz=b-z,l=Math.hypot(dx,dz);
        if(l<.1)continue;
        // Clip to the tile before subdivision so segments meet across seams.
        let start=0,end=1;
        for(const [pos,delta,min] of [[x,dx,x0],[z,dz,z0]]){
          if(!delta){if(pos<min||pos>=min+span)end=0;continue}
          const lo=(min-pos)/delta,hi=(min+span-pos)/delta;
          start=Math.max(start,Math.min(lo,hi));end=Math.min(end,Math.max(lo,hi));
        }
        if((end-start)*l<.01)continue;
        const n=Math.ceil((end-start)*l/3),dt=(end-start)/n;
        for(let j=0;j<n;j++){
          const t=start+(j+.5)*dt,u=x+dx*t,v=z+dz*t;
          if(!campus(u,v)&&owns(u,v))at(u,v).roads.push([u,v,dx*dt,dz*dt,width,j===0,j===n-1]);
        }
      }
    }
  });
  for(const site of landmarks){
    const {x,z,name,type}=site;
    for(let k=names.length-1;k>=0;k--)if(names[k][0].toLowerCase()===name.toLowerCase())names.splice(k,1);
    if(owns(x,z)){names.push([name,x,z,true]);at(x,z).sites.push(site)}
    for(const data of cells.values())data.houses=data.houses.filter(h=>{
      const d=Math.hypot(x-h.x,z-h.z);
      if(type==='arch')return d>25;
      if(type==='broadcast')return !(d<24&&h.height>=40||d<80&&h.colour==='#ff0000');
      return !(d<68&&(h.lift>=4||h.colour==='#706550'));
    });
  }
  for(const place of places){
    const {x,z,kind,style:sub,name}=place;
    const i=Math.floor(x/cell),j=Math.floor(z/cell);
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      const data=cells.get(a+','+b);if(!data)continue;
      if(kind==='pitch'){
        for(const site of data.sites)if(site.kind==='pitch'&&inside(x,z,site.ring)&&sub!=='pitch')site.sport=sub;
        continue;
      }
      for(const h of data.houses){
        if(h.lift||!inside(x,z,h.rim[0])||h.rim.slice(1).some(r=>inside(x,z,r)))continue;
        tenant(h,place);
        if(!h.kind){h.kind=kind;h.style=sub;h.name=name}
      }
    }
  }
  // An individual mapped place beats building metadata, which in turn
  // beats the broader parcel. Avoid treating sheds as whole institutions.
  for(const data of cells.values())for(const h of data.houses){
    if(!h.kind&&h.category)Object.assign(h,h.category);
    delete h.category;
  }
  const courts=names.filter(([name])=>/\b(quad|quadrangle|cloister|courtyard|patio|claustro|cortile)\b/i.test(name));
  for(const {u,v,r,t,paths,info} of districts){
    for(let i=u;i<=v;i++)for(let j=r;j<=t;j++){
      const data=cells.get(i+','+j);if(!data)continue;
      for(const h of data.houses){
        if(h.size<160||h.kind&&h.kind!=='school')continue;
        let within=false;
        for(const ring of paths)if(inside(h.x,h.z,ring))within=!within;
        if(within){
          if(!h.kind)Object.assign(h,{kind:info.kind,style:info.style});
          if(h.kind==='school'&&(h.rim.length>1||courts.some(([,x,z])=>Math.hypot(h.x-x,h.z-z)<225)))h.quad=true;
          if(h.kind==='school'&&h.height===5&&h.size>=440&&!h.levels){
            h.height=h.size>1400?12:8.4;h.levels=h.size>1400?3:2;
          }
        }
      }
    }
  }
  infill({cells,places,names,at,owns,campus,x0,z0,span,clearings,routes,vegetation});
  // Use the distribution of heights around each courtyard, so new high
  // wings do not inherit the treatment of an older low-rise cloister.
  for(const data of cells.values())for(const h of data.houses){
    if(!h.quad)continue;
    if(h.height<13&&h.size>250)h.arcade=true;
    else if(h.height<22&&h.size>350)h.collegiate=true;
  }
  characterize(cells,names);
  if(vegetation.length||routes.length){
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
    // Sample verges outside the street mask, never across a junction,
    // footprint, water boundary or mapped grove. Stagger both sides.
    const occupied=new Set();
    for(const data of cells.values())for(const [x,z,dx,dz,w] of data.roads){
      if(w<7||w>12)continue;
      const length=Math.hypot(dx,dz);
      for(const sign of [-1,1]){
        const d=sign*(w*.5+3.6)/length,u=x+dz*d,v=z-dx*d;
        const a=Math.floor((u-x0)/2),b=Math.floor((v-z0)/2);
        if(a<1||b<1||a>=side-1||b>=side-1||campus(u,v))continue;
        const i=Math.floor(u/12),j=Math.floor(v/12),k=i+','+j;
        if(occupied.has(k)||pixels[4*(b*side+a)+3]||Math.abs(Math.sin(i*17+j*31))<.48)continue;
        if(Math.abs(u-i*12-6)>4.5||Math.abs(v-j*12-6)>4.5)continue;
        occupied.add(k);at(u,v).trees.push([u,v,'street']);
      }
    }
    const random=n=>{const v=Math.sin(n)*43758.5453;return v-Math.floor(v)};
    for(let i=0;i<side;i+=6)for(let j=0;j<side;j+=6){
      const seed=(i+x0)*.72+(j+z0)*41.37;
      const a=i+random(seed)*4+1,b=j+random(seed+17)*4+1;
      const x=x0+2*a,z=z0+2*b;
      if(!owns(x,z)||campus(x,z))continue;
      const coverage=pixels[4*(Math.floor(b)*side+Math.floor(a))];
      if(!coverage)continue;
      const chance=coverage<100?.12:coverage>200?.87:.28+.21*Math.sin(x/38)*Math.cos(z/33);
      if(random(seed+8)<chance)at(x,z).trees.push([x,z,coverage>240?'wood':coverage>201?'scrub':coverage>180?'garden':coverage>160?'orchard':'park']);
    }
  }
  const surface=cover.finish(names);
  // Unlabelled gaps on built-up blocks are usually hardscape. Keep explicit
  // lawns, street gardens and fields intact.
  for(const data of cells.values())for(const h of data.houses){
    const i=Math.floor((h.x-x0)/span*surface.size),j=Math.floor((h.z-z0)/span*surface.size);
    const reach=Math.min(11,Math.ceil(Math.sqrt(h.size)/10)+2);
    for(let u=Math.max(0,i-reach);u<=Math.min(surface.size-1,i+reach);u++)
      for(let v=Math.max(0,j-reach);v<=Math.min(surface.size-1,j+reach);v++)
        if((i-u)**2+(j-v)**2<=reach**2)surface.grid[v*surface.size+u]||=1;
  }
  for(let i=1;i<surface.size;i+=3)for(let j=1;j<surface.size;j+=3){
    const seed=Math.abs(Math.sin((x0+i*5)*3.11+(z0+j*5)*1.79));
    if(seed<.72)continue;
    const u=(i+.5)/surface.size,v=(j+.5)/surface.size;
    const kind=coverAt(surface,u,v);
    if(kind!=='stone'&&kind!=='rust'&&!(surface.red&&['scrub','sand',''].includes(kind)))continue;
    const x=x0+u*span,z=z0+v*span,data=at(x,z);
    if(campus(x,z)||data.houses.some(h=>inside(x,z,h.rim[0]))||data.roads.some(([a,b,,,w])=>Math.hypot(x-a,z-b)<w*.5+3))continue;
    data.sites.push({kind:'outcrop',x,z,red:surface.red,slopeOnly:kind!=='stone'&&kind!=='rust',seed});
  }
  return {cells,names,mask:surface};
}
export function streets(scene,ground,inside,build,refresh,frame){
  const tiles=new Map(),blocks=new Map();
  let coverVersion=0;
  function surface(x,z,slope=0){
    const u=frame.ox+x/frame.span,v=frame.oz+z/frame.span,i=Math.floor(u),j=Math.floor(v);
    const mask=tiles.get(i+','+j)?.data?.mask;
    if(!mask)return '';
    const kind=coverAt(mask,u-i,v-j);
    if(mask.red&&slope>.23&&(!kind||kind==='scrub'||kind==='sand'))return 'rust';
    return kind;
  }
  let flora=new Set(),generation=0,template,last='',version=0,dirty=true,retry=0;
  const details=attributes(frame,()=>{coverVersion++;dirty=true;refresh()});
  const survey=plateau(frame,()=>{dirty=true;refresh()});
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
      coverVersion++;
      t.data=parse(buffer,(i-ox)*span,(j-oz)*span,span,inside);
      dirty=true;refresh();
    }catch(e){
      if(t.controller.signal.aborted)return;
      template=null;retry=performance.now()+20000;t.failed=true;t.problem=e.message;refresh();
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
    survey.follow(x,z);details.follow(x,z);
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
    for(const [k,t] of tiles)if(!keep.has(k)){t.controller.abort();tiles.delete(k);coverVersion++}
    for(const [k,block] of blocks)if(!wanted.has(k))remove(k,block);
    version=rev;
    const pending=[];
    for(const k of wanted){
      const parts=[...tiles.values()].map(t=>t.data?.cells.get(k)).filter(Boolean);
      const old=blocks.get(k);
      if(old&&old.detail===details.revision&&old.rev===rev&&(!old.planted||old.flora===flora)&&old.parts.length===parts.length&&parts.every((p,i)=>p===old.parts[i])){
        if(old.scan===survey.state.revision)continue;
        if(!old.houses.some(h=>survey.match(h,inside)!==h.model)){
          old.scan=survey.state.revision;continue;
        }
      }
      if(old&&!parts.length)remove(k,old);
      if(parts.length)pending.push({k,parts});
    }
    pending.sort((u,v)=>dist(u.k)-dist(v.k));
    function dist(k){const [i,j]=k.split(',').map(Number);return Math.hypot(a-i,b-j)}
    // Build at most one block per frame, starting at the player's feet.
    if(pending.length){
      const {k,parts}=pending[0],group=new T.Group(),houses=parts.flatMap(p=>p.houses).map(h=>{
        const model=survey.match(h,inside);
        return model?{...h,model,height:model.height,levels:model.levels||h.levels}:details.match(h,inside);
      });
      build(group,houses,parts.flatMap(p=>p.roads),parts.flatMap(p=>p.trees),parts.flatMap(p=>p.sites));
      if(blocks.has(k))remove(k,blocks.get(k));
      blocks.set(k,{detail:details.revision,scan:survey.state.revision,rev,group,houses,parts,flora,planted:parts.some(p=>p.trees.length)});generation++;scene.add(group);
      dirty=pending.length>1;
      if(dirty)refresh();
    }
  }
  function blocked(x,z){
    if(campus(x,z))return false;
    for(const b of blocks.values())for(const h of b.houses){
      if(h.lift>2||Math.abs(x-h.x)>h.radius||Math.abs(z-h.z)>h.radius)continue;
      if(inside(x,z,h.rim[0])&&!h.rim.slice(1).some(r=>inside(x,z,r)))return true;
    }
    return false;
  }
  function venues(){return [...blocks.values()].flatMap(b=>b.group.userData.venues||[])}
  function names(){return [...tiles.values()].flatMap(t=>t.data?.names||[]).concat(details.names)}
  function draw(line){
    for(const block of blocks.values())for(const part of block.parts){
      for(const [x,z,dx,dz,w] of part.roads)line([[x-dx/2,z-dz/2],[x+dx/2,z+dz/2]],w);
      for(const b of part.houses)line(b.rim[0],0);
      for(const site of part.sites)if(site.ring)line(site.ring,0);
    }
  }
  function reset(){
    survey.reset();details.reset();
    for(const t of tiles.values())t.controller.abort();
    for(const [k,b] of blocks)remove(k,b);
    coverVersion++;tiles.clear();dirty=true;last='';retry=0;
  }
  function nearestRoad(x,z,limit=50,approach=false){
    let best=null;
    if(campus(x,z))for(const [u,v] of api.campusLanes||[]){
      const d=Math.hypot(x-u,z-v);
      if(d<limit&&!blocked(u,v)){best=[u,v];limit=d}
    }
    for(const b of blocks.values())for(const part of b.parts)for(const [u,v,dx,dz] of part.roads){
      const d=Math.hypot(x-u,z-v);
      if(d>=limit||blocked(u,v))continue;
      if(approach){
        const scale=5/Math.hypot(dx,dz);
        if(blocked(u-dx*scale,v-dz*scale)||blocked(u+dx*scale,v+dz*scale))continue;
      }
      best=approach?[u,v,Math.atan2(dx,dz)]:[u,v];limit=d;
    }
    return best;
  }
  function near(x,z,r,visit){
    for(const b of blocks.values())b.group.userData.climb?.near(x,z,r,visit);
  }
  const api={surface,get coverVersion(){return coverVersion},get survey(){
    let tagged=0,matched=0,facades=0;
    for(const b of blocks.values())for(const h of b.houses)if(h.tagged)tagged++;else if(h.model){matched++;if(h.model.mapped)facades++}
    const problem=[...tiles.values()].find(t=>t.failed)?.problem;
    return {...survey.state,tagged,matched,facades,problem,blocks:blocks.size};
  },get flora(){return flora},planting(next){
    if(next.size===flora.size&&[...next].every(v=>flora.has(v)))return;
    flora=next;dirty=true;
  },near,follow,blocked,reset,nearestRoad,names,venues,draw,get generation(){return generation},get pending(){return dirty}};
  return api;
}

export function footprint(h,ground){
  const base=ground(h.x,h.z)+(h.lift||0),eave=base+h.height-(h.lift||0);
  const rings=h.rim.map(r=>r.map(([x,z])=>new T.Vector2(x,z)));
  const faces=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1)).flat();
  h.radius=Math.max(...h.rim[0].map(([x,z])=>Math.hypot(x-h.x,z-h.z)));
  return {...h,base,eave,points:h.rim.flat().flatMap(([x,z])=>[x,eave,z]),faces,segments:h.rim.flat().map(()=>1)};
}
