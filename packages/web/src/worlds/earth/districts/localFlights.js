// One small, instanced flock. Flight paths belong to the local landscape,
// never follow a player's heading, and don't consume a ground encounter.
import * as T from 'three';
import {G,hash2} from '../../../core.js';
import {compactGraphics} from '../../../rendering/quality/index.js';
import {locale} from '../../../i18n.js';
import {guideLabel} from '../../../journal/fieldLabels.js';
import {activity,chance,season} from '../../../wildlife/activity.js';
import {inArea,animalRow} from '../../../wildlife/distribution.js';
import {terrain,niche} from '../../../wildlife/habitat.js';
import {batch} from '../regions/us/berkeley/campusWildlife.js';
import {flightType,flightSize,flightModel,flightMotion} from './flightModel.js';
import {landingPlanner,flightMembers,birdPose} from '../ecology/birdLandings.js';

const tau=Math.PI*2,span=compactGraphics?2:4;
const smooth=k=>T.MathUtils.smoothstep(k,0,1);
const es=locale.startsWith('es');

export function localFlights(frame,roads,ground,origin,blocked,root){
  const pose=new T.Object3D();
  const plan=landingPlanner(frame,roads,ground,origin,blocked);
  let current,source,birds=[],retry=0;
  function removeBranch(q){
    if(!q?.limb)return;
    q.limb.removeFromParent();
    q.limb.geometry.dispose();
    q.limb.material.dispose();
    q.limb=null;q.branchStop=null;
  }
  function showBranch(q,p){
    if(!q.limb&&!p?.tree||q.limb&&q.branchStop===p)return;
    removeBranch(q);
    if(!p?.tree)return;
    const start=new T.Vector3(p.tx,p.y-.32,p.tz);
    const direction=new T.Vector3(p.x,p.y-.064,p.z).sub(start);
    const length=direction.length()+.29;
    const limb=q.limb=new T.Mesh(new T.CylinderGeometry(.044,.143,length,8),
      new T.MeshStandardMaterial({color:0x70503b,roughness:1}));
    direction.normalize();
    limb.position.copy(start).addScaledVector(direction,length*.5);
    limb.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction);
    q.branchStop=p;
    root.add(limb);
  }
  function clear(){
    removeBranch(current);
    current?.load.abort();
    current?.batch?.dispose();
    current=null;
  }
  function reset(){
    clear();source=undefined;birds=[];retry=0;
  }
  // Verify a complete loop against the streamed building footprints.
  // Sample its grade here, not during animation. Short crossings over a
  // path are fine if the species' habitat occurs along the route.
  function route(x,z,seed,tight=false){
    const yaw=tau*hash2(seed,21),dx=Math.sin(yaw),dz=Math.cos(yaw);
    const a=tight?9+hash2(seed,22)*2:12+hash2(seed,22)*5;
    const b=tight?4+hash2(seed,23)*2:6+hash2(seed,23)*5;
    const sites=new Set();
    let high=-Infinity,low=Infinity,street=false;
    // Interleave quadrants to reject a blocked route early. Sample the
    // full circuit only on creation or when the streamed terrain changes.
    for(let i=0;i<48;i++){
      const r=tau*((i*13)%48)/48,s=a*Math.sin(r),c=b*Math.cos(r);
      const u=x+dx*s+dz*c,v=z+dz*s-dx*c;
      if(blocked(u,v))return;
      const y=ground(u,v);
      if(!Number.isFinite(y)||roads.indoorHabitat(u,v,y))return;
      high=Math.max(high,y);low=Math.min(low,y);
      if(high-low>13)return;
      if(i%6===0){
        const here=terrain(roads,u,v);
        for(const site of here)sites.add(site);
        const surface=roads.surface(u,v);
        // Roadless terrain may never produce four city blocks. Use the
        // rendered open hillside above the DEM's -96 m water plane.
        if(!surface&&!here.length&&y>-95.8){
          sites.add('green');sites.add('grass');sites.add('dry');
        }
        if(surface==='urban'||surface==='hard'||surface==='court')street=true;
      }
    }
    if(!sites.size&&!street)return;
    // Complete bounding box must fit in a single supporting circle or cell.
    const corners=[];
    for(const i of [-a,a])for(const j of [-a,a])corners.push(frame.coords(x+i,z+j));
    return {x,z,seed,dx,dz,a,b,sites,street,corners,high,tight};
  }
  function suitable(path,bird){
    const {type}=bird,sites=path.sites;
    if(type.ambient)return type.gull===sites.has('sea');
    if(type.offshore&&sites.has('sea'))return true;
    if((type.water||type.gull)&&(sites.has('fresh')||sites.has('sea')&&bird.site==='coast'))return true;
    if(bird.type.bankOnly)return path.sites.has('bank');
    // https://www.allaboutbirds.org/guide/Common_Raven/lifehistory/
    if(bird.e.name==='Corvus corax'&&(sites.has('dry')||sites.has('green')))return true;
    // The broad record says forest. Garden edges are also suitable for
    // this tanager, but an entirely paved route still is not.
    // https://louisvillezoo.org/animalsandplants/tanager-blue-gray/
    if(bird.e.name==='Thraupis episcopus'&&path.sites.has('green'))return true;
    return path.sites.has(bird.site)||(bird.type.urban&&path.street)||
      (bird.lawn&&path.sites.has('grass'));
  }
  function select(path,c){
    const {seed,corners}=path;
    let best=Infinity,winner,peak=0,total=0;
    for(const bird of birds){
      const {e}=bird;
      if(!suitable(path,bird))continue;
      const strength=activity(e,c);
      if(!(strength>0))continue;
      let weight=0,coverage;
      for(const p of e.places){
        if(typeof p.city==='number'&&weight>0)break;
        if(!corners.every(([lat,lon])=>inArea(p.city,lat,lon)))continue;
        const score=p.weight*season(p.months,c.month)*strength;
        if(score>weight){weight=score;coverage=p.city}
      }
      if(!(weight>0))continue;
      total+=weight;peak=Math.max(peak,weight);
      const score=-Math.log(Math.max(1e-9,hash2(seed,e.num,196)))/weight;
      if(score<best){best=score;winner={...bird,coverage}}
    }
    return hash2(seed,134)<chance(peak,total)?winner:null;
  }
  // Unidentified distant silhouettes occupy the SAME draw slot. They have
  // no species, name, interaction, pet or record. Pick the silhouette from
  // the sampled surface only, never from the player's locale.
  function distant(path){
    const {sites,seed}=path;
    const sea=sites.has('sea'),shore=sites.has('coast')||sites.has('fresh');
    const open=sites.has('grass')||sites.has('dry')||sites.has('stone');
    const swift=!sea&&!shore&&(!open||hash2(seed,234)<.45);
    const type={ambient:true,aerial:true,swift,gull:sea,soaring:open&&!swift&&!shore,
      paint:sea||shore?[0xdddcd2,0x788496,0xecece6,0x293445,0x635648]:
        swift?[0x30303a,0x383842,0x89847c,0x262632,0x20212b]:[0x353337,0x48413b,0x66594b,0x27232a,0x323136]};
    const size=sea||shore?{body:.44,span:1.04,beat:20}:swift?{body:.19,span:.46,beat:43}:{body:.41,span:.91,beat:21};
    return {type,size};
  }
  function start(path,bird,until,now){
    const q=current={...path,bird,until,load:new AbortController()};
    load(q).catch(err=>{
      if(q.load.signal.aborted)return;
      clear();retry=now+26000;
      console.warn('[World] Flight unavailable',bird.e?.name,err);
    });
  }
  async function load(q){
    const {e,type}=q.bird,signal=q.load.signal;
    let size=q.bird.size,count=type.soaring?1:3;
    if(e){
      const row=e.localRow||await animalRow('catalog_'+e.num,signal);
      if(signal.aborted)return;
      if(!row||row[1]!==e.name||row[5]!=='Aves')throw Error('Mismatched flight species');
      size=flightSize(type,row[9]);
      const name=es&&guideLabel(row[3])||guideLabel(row[2])||e.name;
      q.name=name;q.taxon=e.name;
      q.k={id:type.def?.id||'catalog_'+e.num,name,row,def:type.def};
      count=type.maxCount;
    }
    q.size=size;
    const make=()=>flightModel(type,size,q.taxon);
    if(q.k)q.k.model={makeGeometry:()=>make().scale(size.body,size.body,size.body)};
    q.batch=batch(root,q.name||'Sky',make,span,flightMotion);
    q.start=G.time.playSec;
    flightMembers(q,Math.min(span,count));
    plan(q,q.start,false);
  }
  function follow(entries,x,z,lat,lon,c,dirty,now,allowDistant){
    if(source!==entries){
      // Additional local groups arrive independently. Keep the flock when
      // its exact evidence is still present in the combined list.
      if(current?.bird.e&&!entries.includes(current.bird.e))clear();
      if(current?.bird.type.ambient&&entries.some(e=>e.cl==='Aves'))clear();
      birds=[];retry=0;source=entries;
      for(const e of entries){
        const type=flightType(e);
        if(!type)continue;
        // The Pacific golden-plover's Honolulu survey explicitly lists
        // grassland. Preserve that evidence alongside the shorebird default.
        const lawn=e.name==='Pluvialis fulva'&&e.habitat==='Grassland';
        birds.push({e,type,lawn,site:niche(e).site});
      }
    }
    if(c.storm||c.rain>.85){clear();return}
    // Activity curves can permit nocturnal flight. Unidentified birds
    // never substitute for nocturnal species, or cross polar ice by default.
    const daylight=c.day>.12&&lat>-61&&lat<73;
    const ambient=daylight&&allowDistant?.23*c.day*(1-.6*c.rain):0;
    if(current){
      const q=current;
      const far=(q.x-x)**2+(q.z-z)**2>38**2;
      const path=dirty&&!far?route(q.x,q.z,q.seed,q.tight):q;
      if(far||!path||!suitable(path,q.bird))clear();
      else{
        if(dirty)Object.assign(q,path);
        if(q.until<=c.window||!(q.bird.e?activity(q.bird.e,c):ambient)){
          if(!q.batch)clear();
          else q.leaving??=G.time.playSec;
        }
        if(current){
          if(!q.leaving)plan(q,G.time.playSec,dirty);
          return;
        }
      }
    }
    if(now<retry)return;
    // Keep occupancy stable within the same half-hour even after a menu
    // visit. Bound work when the player is surrounded by buildings.
    // Bound occupancy before inspecting geometry. Ignore habitat and range
    // only for this upper bound. select() still checks both for each route.
    let total=0,peak=0;
    for(const {e} of birds){
      let weight=0;
      const strength=activity(e,c);
      for(const p of e.places)weight=Math.max(weight,p.weight*season(p.months,c.month)*strength);
      peak=Math.max(peak,weight);total+=weight;
    }
    const possible=Math.max(ambient,chance(peak,total));
    if(!possible)return;
    const step=16/111320,lonStep=step/Math.max(.1,Math.cos(Math.round(lat)*Math.PI/180));
    const i=Math.round(lon/lonStep),j=Math.round(lat/step);
    // A second, staggered lattice fits smaller courtyards. Keep the same
    // maximum of nine geometry checks, one flock and one instanced draw.
    let checks=0,reserve;
    for(let n=0;n<18&&checks<9;n++){
      const tight=n>=9;
      const k=(n*5+4)%9,u=i+k%3-1,v=j+Math.floor(k/3)-1;
      const shift=hash2(u,v,tight?813:812),slot=Math.floor(c.window+shift);
      const seed=Math.floor(hash2(u,v,slot+(tight?3103:617))*4294967296);
      if(hash2(seed,134)>=possible)continue;
      const d=tight?.5:0;
      const [a,b]=frame.position((v+d)*step,(u+d)*lonStep);
      if((a-x)**2+(b-z)**2>26**2)continue;
      checks++;
      const path=route(a,b,seed,tight);
      if(!path)continue;
      const bird=select(path,c);
      if(bird)return start(path,bird,slot+1-shift,now);
      // Keep looking for an identified flock on the next supported path.
      // Reuse a cleared route rather than spending another geometry pass.
      if(!reserve&&ambient&&hash2(seed,134)<ambient&&path.high+96<4800){
        const sparse=path.sites.has('sea')||path.sites.has('stone')||path.high+96>3200;
        if(!sparse||hash2(seed,296)<(path.sites.has('sea')?.035:.22))reserve={path,until:slot+1-shift};
        if(reserve&&!total)break;
      }
    }
    if(reserve)start(reserve.path,distant(reserve.path),reserve.until,now);
  }
  function animate(x,z,time){
    const q=current;
    if(!q?.batch)return;
    const fade=q.leaving==null?1:1-smooth((time-q.leaving)/1.6);
    if(!fade){clear();return}
    const {size}=q;
    const rise=smooth((time-q.start)*1.35)*fade;
    const beat=size.beat;
    let best=11**2,nearest;
    for(const bird of q.members){
      const flight=birdPose(q,bird,time);
      if(q.bird.type.owl)showBranch(q,bird.stop);
      const {x:u,y,z:v,pitch,yaw,bank,flap,fold,legs,look,rest}=flight;
      const dist=(x-u)**2+(z-v)**2;
      if(dist>46**2||bird.hiddenUntil>time)continue;
      const visible=bird.hiddenUntil?smooth((time-bird.hiddenUntil)*1.5):1;
      const scale=rise*visible*smooth((46-Math.sqrt(dist))/8);
      pose.position.set(u,y-(1-scale)*legs*size.body*.25,v);
      pose.rotation.set(pitch,yaw,bank,'YXZ');
      pose.scale.setScalar(size.body*scale);
      q.batch.show(pose,.095+flap*.83*Math.sin(beat*time+bird.phase),fold,legs,look);
      if(!q.k||scale<.8)continue;
      G.sys.real?.wildlife?.encounter(u+origin.x,y+origin.y,v+origin.z,q.k,!rest);
      if(dist<best){
        best=dist;nearest=q;q.labelX=u;q.labelZ=v;q.labelY=y+size.body*.21+.12;
      }
    }
    q.batch.flush();
    return nearest;
  }
  return {reset,follow,animate,hide:()=>current?.batch?.flush(),get visible(){return !!current?.batch&&!!current.k}};
}
