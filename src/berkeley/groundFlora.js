// Regional vegetation is illustrative. Do not alter mapped plantings, collision or quest plants.
import {inPuma} from './tiputini.js';
import {hash2} from '../core.js';
import {compactGraphics} from '../quality/index.js';
import {inArea} from '../wildlife/distribution.js';
import {illustrate} from '../wildlife/illustration.js';

export function groundFlora(frame,roads,ground,origin,blocked,root){
  const plants=new Set(),max=compactGraphics?1:3;
  let rows=[],last,water,revision;
  function drop(p){
    p.load.abort();plants.delete(p);
    if(p.figure){p.figure.obj.removeFromParent();p.figure.free()}
  }
  function reset(){
    for(const p of plants)drop(p);
    last=null;rows=[];
  }
  function fits(p){
    const {x,z,r}=p;
    if(roads.indoorHabitat(x,z,ground(x,z),r)||blocked(x,z)||!roads.clearSite(x,z,r)||roads.fishingWater(x,z,true))return false;
    if(!['woods','grass','scrub','field'].includes(roads.surface(x,z)))return false;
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
    p.height=max.y-min.y;
    if(p.height>4&&roads.surface(p.x,p.z)!=='woods'){drop(p);return}
    if(!Number.isFinite(p.r+p.height)||p.r>4||p.height>16||!fits(p)){drop(p);return}
    obj.rotation.y=p.angle;
    obj.castShadow=false;obj.receiveShadow=false;
    obj.position.set(p.x,ground(p.x,p.z),p.z);
    root.add(obj);
  }
  function refill(entries,x,z,lat,lon){
    if(last!==entries){
      reset();last=entries;
      // Avoid unsupported growth forms. Large specimens require woodland.
      rows=entries.filter(e=>e.cl==='Plantae'&&e.form&&!/climb|epiphy|vine|aquatic|parasite|liana|hydro/i.test(e.form));
    }
    if(!rows.length||!root)return;
    const dirty=revision!==roads.habitatVersion()||water!==roads.waterVersion;
    revision=roads.habitatVersion();water=roads.waterVersion;
    for(const p of plants){
      if((x-p.x)**2+(z-p.z)**2>31**2||dirty&&!fits(p))drop(p);
      else if(dirty&&p.figure)p.figure.obj.position.y=ground(p.x,p.z);
    }
    if(plants.size>=max)return;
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
      const nearby=plot?new Set([...plants].map(other=>other.e.num)):null;
      let score=Infinity;
      for(const e of rows){
        let weight=0;
        for(const q of e.places){
          if(typeof q.city==='number'&&weight)break;
          if(inArea(q.city,y,w))weight=Math.max(weight,q.weight);
        }
        if(!weight||/tree/i.test(e.form)&&surface!=='woods')continue;
        // Regional records include two introductions and a canopy epiphyte.
        if(plot&&['Alpinia purpurata','Arachis pintoi','Aechmea zebrina'].includes(e.name))continue;
        const draw=-Math.log(Math.max(1e-9,hash2(a,b,e.num)))/weight;
        const s=plot?Number(nearby.has(e.num))+draw/(1+draw):draw;
        if(s<score){score=s;p.e=e}
      }
      if(!p.e)continue;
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
