// Regional vegetation is illustrative. Do not alter mapped plantings, collision or quest plants.
import {inPuma,puma} from '../../../berkeley/tiputini.js';
import {G,hash2} from '../../../core.js';
import {plantCalendars,regionalPlants} from './plantCalendar.js';
import {compactGraphics} from '../../../rendering/quality/index.js';
import {inArea} from '../../../wildlife/distribution.js';
import {illustrate} from '../../../wildlife/illustration.js';

// Blake Fig. 1 places the Tiputini west and south of Puma. The envelope
// limits sampling cost. Only a loaded freshwater edge establishes a bank.
const bankTrees=new Set(['Bactris riparia','Cecropia latiloba','Cecropia membranacea']);
function tiputiniBank(roads,x,z){
  for(const [dx,dz] of [[6,0],[-6,0],[0,6],[0,-6]]){
    const kind=roads.fishingWater(x+dx,z+dz,true);
    if(kind==='stream'||kind==='lake')return true;
  }
  return false;
}

export function groundFlora(frame,roads,ground,origin,blocked,root){
  const plants=new Set(),max=compactGraphics?1:3;
  let rows=[],climbers=[],last,water,revision,cover;
  let loading,latest,profiles=[];
  function drop(p){
    p.load.abort();plants.delete(p);
    if(p.figure){p.figure.obj.removeFromParent();p.figure.free()}
  }
  function reset(){
    for(const p of plants)drop(p);
    loading?.abort();loading=latest=null;profiles=[];
    last=null;rows=[];climbers=[];
  }
  // Reserve at most one existing plant slot for an actual trunk. Use the
  // block-owned contact so a streamed replacement cannot strand a vine.
  function attached(p){
    let mounted=false;
    roads.near(p.host.x,p.host.z,.25,h=>{if(h===p.host)mounted=true});
    return mounted&&roads.surface(p.x,p.z)==='woods'&&p.height+p.lift<p.host.top-p.host.base;
  }
  function onTrunk(x,z){
    let host,best=18**2;
    roads.near(x+origin.x,z+origin.z,18,h=>{
      if(h.tree!=='Amazon broadleaf tree'||h.top-h.base<9)return;
      const d=(x+origin.x-h.x)**2+(z+origin.z-h.z)**2;
      if(d<best&&d>1){host=h;best=d}
    });
    if(!host)return;
    const u=host.x-origin.x,v=host.z-origin.z;
    const [lat,lon]=frame.coords(u,v);
    const i=Math.round(lat*111320),j=Math.round(lon*111320);
    if(compactGraphics&&hash2(i,j,711)>.34)return;
    let e,score=Infinity;
    for(const candidate of climbers){
      let weight=0;
      for(const q of candidate.places)if(inArea(q.city,lat,lon))weight=Math.max(weight,q.weight);
      if(!weight)continue;
      const value=-Math.log(Math.max(1e-9,hash2(i,j,candidate.num)))/weight;
      if(value<score){e=candidate;score=value}
    }
    if(!e)return;
    const angle=hash2(i,j,712)*Math.PI*2;
    const a=u+Math.sin(angle)*host.r*.95,b=v+Math.cos(angle)*host.r*.95;
    const lift=/epiphy/i.test(e.form)?1.22:0;
    const p={host,x:a,z:b,r:.15,angle,e,lift,load:new AbortController()};
    plants.add(p);grow(p).catch(()=>drop(p));
  }
  function fits(p){
    if(p.host)return attached(p);
    const {x,z}=p,r=Math.max(p.r,p.clearance||0);
    if(roads.indoorHabitat(x,z,ground(x,z),r,true)||blocked(x,z)||!roads.clearSite(x,z,r)||roads.fishingWater(x,z,true))return false;
    if(!['woods','grass','scrub','field'].includes(roads.surface(x,z)))return false;
    if(p.tiputiniEdge){
      if(!tiputiniBank(roads,x,z)||roads.surface(x,z)!=='woods')return false;
      for(const [dx,dz] of [[r,0],[-r,0],[0,r],[0,-r]]){
        const h=ground(x+dx,z+dz);
        if(!Number.isFinite(h)||Math.abs(h-ground(x,z))>1.2||roads.fishingWater(x+dx,z+dz,true))return false;
      }
    }
    // Check the edge of the rendered plant as well as its stem.
    const margin=r+.15;
    // Space Needle. The south shop apron and adjoining promenade can be
    // above a green survey cell and outside the indoor plan. Query only
    // the mounted walk within the authored approach, never erase a parcel.
    // This runs on spawn, mesh arrival and habitat revision, not per frame.
    const [cx,cz]=frame.position(47.6205,-122.3493),k=frame.span/1648.9;
    if(x>=cx-36*k-margin&&x<=cx+26.1*k+margin&&
       z>=cz-28.5*k-margin&&z<=cz+42*k+margin){
      const paved=(a,b)=>{
        const y=roads.campusWalk(a,b);
        return Number.isFinite(y)&&Math.abs(y-ground(a,b))<.2;
      };
      const edge=margin*Math.SQRT1_2;
      if(paved(x,z)||paved(x-margin,z)||paved(x+margin,z)||
         paved(x,z-margin)||paved(x,z+margin)||
         paved(x-edge,z-edge)||paved(x-edge,z+edge)||
         paved(x+edge,z-edge)||paved(x+edge,z+edge))return false;
    }
    if(roads.surface(x-margin,z)==='hard'||roads.surface(x+margin,z)==='hard'||
       roads.surface(x,z-margin)==='hard'||roads.surface(x,z+margin)==='hard')return false;
    // Art can load after the street. Honor the same local footprint and
    // camera clearance as generated trees, including for late shrub meshes.
    // Each check belongs to the block containing this candidate.
    for(const part of roads.mapParts(x,z,0)){
      if(!part.artTreeChecks)continue;
      const candidate=[x,z];
      for(const fitsArt of part.artTreeChecks)if(!fitsArt(candidate))return false;
    }
    let taken=false;
    const check=h=>{
      if(Math.hypot(h.x-x-origin.x,h.z-z-origin.z)<r+h.r+.7)taken=true;
    };
    roads.nearPlants(x+origin.x,z+origin.z,r+2,check);
    roads.near(x+origin.x,z+origin.z,r+2,check);
    return !taken&&Number.isFinite(ground(x,z));
  }
  async function grow(p){
    const e=p.e,signal=p.load.signal;
    const row=e.localRow||[e.num,e.name,'','','plant','Plantae',e.family,e.order,[],{form:e.form}];
    const figure=await illustrate(row,signal,true);
    if(signal.aborted){figure?.free();return}
    if(!figure){drop(p);return}
    p.figure=figure;
    const obj=figure.obj,g=obj.geometry;
    g.computeBoundingBox();
    const {min,max}=g.boundingBox;
    p.r=Math.max(.15,(max.x-min.x+max.z-min.z)*.15);
    // Use the rotated crown's enclosing radius for regional path checks,
    // while retaining the original interaction reach at the stem.
    if(!p.host&&(profiles.length||p.tiputiniEdge))p.clearance=Math.hypot(
      Math.max(Math.abs(min.x),Math.abs(max.x)),Math.max(Math.abs(min.z),Math.abs(max.z)));
    p.height=max.y-min.y;
    if(p.height>4&&roads.surface(p.x,p.z)!=='woods'){drop(p);return}
    if(!Number.isFinite(p.r+p.height)||p.r>4||p.height>16||!fits(p)){drop(p);return}
    obj.rotation.y=p.angle;
    obj.castShadow=false;obj.receiveShadow=false;
    obj.position.set(p.x,ground(p.x,p.z)+(p.lift||0),p.z);
    root.add(obj);
  }
  function refill(entries,x,z,lat,lon){
    const changed=last!==entries;
    if(changed){
      reset();last=entries;
      climbers=entries.filter(e=>e.amazon&&e.cl==='Plantae'&&
        /climb|epiphy|vine|liana/i.test(e.form)&&!/aquatic|parasite|hydro/i.test(e.form));
      // Avoid unsupported growth forms. Large specimens require woodland.
      rows=entries.filter(e=>e.cl==='Plantae'&&e.form&&!/climb|epiphy|vine|aquatic|parasite|liana|hydro/i.test(e.form));
    }
    if(!root||(!rows.length&&!climbers.length))return;
    // Wait only for the optional regional page, never for an individual
    // plant. Late responses cannot repopulate the previous neighbourhood.
    if(changed&&rows.length&&!entries.some(e=>e.amazon)){
      const req=loading=new AbortController();
      const limit=setTimeout(()=>req.abort(),1250);
      plantCalendars(lat,lon,req.signal).catch(()=>[]).then(data=>{
        clearTimeout(limit);
        if(loading!==req)return;
        profiles=data;
        const pose=latest;
        loading=latest=null;
        if(pose)refill(entries,...pose);
      });
    }
    if(loading){latest=[x,z,lat,lon];return}
    const dirty=revision!==roads.habitatVersion()||water!==roads.waterVersion||cover!==roads.coverVersion;
    revision=roads.habitatVersion();water=roads.waterVersion;cover=roads.coverVersion;
    for(const p of plants){
      if((x-p.x)**2+(z-p.z)**2>31**2||(dirty||p.host)&&!fits(p))drop(p);
      else if(dirty&&p.figure)p.figure.obj.position.y=ground(p.x,p.z)+(p.lift||0);
    }
    if(plants.size<max&&climbers.length&&inPuma(lat,lon)&&![...plants].some(p=>p.host))onTrunk(x,z);
    if(plants.size>=max||!rows.length)return;
    const month=G.sys.real?.climate?.monthPosition??new Date().getUTCMonth();
    const step=9/111320,dx=step/Math.max(.1,Math.cos(Math.round(lat)*Math.PI/180));
    const i=Math.floor(lon/dx),j=Math.floor(lat/step);
    let tries=0;
    for(let k=0;k<25&&plants.size<max&&tries<6;k++){
      const t=(k*7+12)%25,a=i+t%5-2,b=j+Math.floor(t/5)-2;
      const y=(b+.2+.6*hash2(a,b,1342))*step,w=(a+.2+.6*hash2(a,b,1343))*dx;
      const [u,v]=frame.position(y,w);
      if((x-u)**2+(z-v)**2>23**2||[...plants].some(p=>(p.x-u)**2+(p.z-v)**2<25))continue;
      const p={x:u,z:v,r:.4,angle:hash2(a,b,1344)*6.283,load:new AbortController()};
      if(!fits(p))continue;
      tries++;
      const surface=roads.surface(u,v);
      // Prefer different regional plants in neighbouring slots, retaining
      // a repeat if it is the only eligible growth form.
      const plot=inPuma(y,w);
      const east=(w-puma[1])*111313,south=(puma[0]-y)*110574;
      const station=Math.abs(east)<2100&&south> -1300&&south<2200;
      const edge=station&&(east< -850||south>900)&&surface==='woods'&&tiputiniBank(roads,u,v);
      const region=!plot&&profiles.length?regionalPlants(profiles,y,w,month):null;
      const nearby=plot||region||edge?new Set([...plants].map(other=>other.e.num)):null;
      // Give a regionally supported species the first available slot.
      // Keep the broad pool for variety and for surfaces without a match.
      const preferLocal=region&&![...nearby].some(num=>region(num));
      let score=Infinity;
      for(const e of rows){
        let weight=0;
        for(const q of e.places){
          if(typeof q.city==='number'&&weight)break;
          if(inArea(q.city,y,w))weight=Math.max(weight,q.weight);
        }
        if(!weight||/tree/i.test(e.form)&&surface!=='woods')continue;
        // Regional records include cultivated plants and a canopy epiphyte.
        if(plot&&['Alpinia purpurata','Arachis pintoi','Aechmea zebrina','Coffea arabica'].includes(e.name))continue;
        // Never drop a canopy tank onto the forest floor. Reserve at most
        // one preferred bank slot, keeping the normal range and growth checks.
        if(station&&e.amazon&&e.name==='Aechmea zebrina')continue;
        const riparian=station&&e.amazon&&bankTrees.has(e.name);
        if(riparian&&!edge&&(plot||e.name==='Bactris riparia'))continue;
        const local=region?.(e.num)||0;
        if(local)weight*=local;
        const draw=-Math.log(Math.max(1e-9,hash2(a,b,e.num)))/weight;
        const priority=edge&&riparian&&![...plants].some(other=>other.tiputiniEdge);
        const rank=nearby?.has(e.num)?2:priority?-1:preferLocal&&!local?1:0;
        const s=nearby?rank+draw/(1+draw):draw;
        if(s<score){score=s;p.e=e}
      }
      if(!p.e)continue;
      if(edge&&p.e.amazon&&bankTrees.has(p.e.name))p.tiputiniEdge=true;
      plants.add(p);grow(p).catch(()=>drop(p));
    }
  }
  function near(visit){
    for(const p of plants)if(p.figure){
      visit({tree:p.e.name,form:p.e.form,catalog:p.e.num,x:p.x+origin.x,z:p.z+origin.z,base:p.figure.obj.position.y+origin.y,r:p.r,low:p.height<1});
    }
  }
  return {refill,near,reset};
}
