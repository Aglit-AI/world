// Per-district wildlife. Create only the models that pass the local range,
// terrain and time checks. Keep these independent of player-owned pets.
import * as T from 'three';
import {inPuma,tiputiniRecords} from './tiputini.js';
import {G,hash2} from '../../../core.js';
import {guideLabel} from '../../../journal/fieldLabels.js';
import {locale} from '../../../i18n.js';
import {compactGraphics} from '../../../rendering/quality/index.js';
import {animalRow,distribution,inArea} from '../../../wildlife/distribution.js';
import {activity,chance,conditions,rhythm,season} from '../../../wildlife/activity.js';
import {terrain,niche,snowSite} from '../../../wildlife/habitat.js';
import {groundFlora} from '../ecology/groundFlora.js';
import {foxLawns} from '../regions/us/berkeley/campusResidents.js';
import {localFlights} from './localFlights.js';
import {regionalBirdCell,regionalBirds} from '../../../wildlife/birdRanges.js';
import {canFly} from '../../../wildlife/birdTraits.js';
import {flightType} from './flightModel.js';
import {fishIdentity,colStart} from '../../dwamptopia/creatures/wildlife/life.js';
import {illustrate} from '../../../wildlife/illustration.js';
import {batch} from '../regions/us/berkeley/campusWildlife.js';
import {wildlifeSpecies,wildlifeModel,wildlifeMotion} from '../ecology/wildlifeModels.js';

const campusBirds=new Set(['Aphelocoma californica','Spinus psaltria']);
const towerBirds=new Set(['Corvus brachyrhynchos','Falco peregrinus']);
const smooth=k=>T.MathUtils.smoothstep(k,0,1);
const spanish=locale.startsWith('es');
const angle=2*Math.PI;
// Survey-backed dry margins missed by a single jittered sample. Only
// refine the same vacant cell, with the original draw and occupancy cap.
// kanmachi.com/yorimichi2023/photogenic.html and MOE Kokyo 01_jan.
const nijubashiBank={city:45319,num:72504,name:'Anas zonorhyncha',
  lat:35.67959303,lon:139.755425,dx:-6,dz:0,yaw:-.406};
// Royal Parks, /visit/parks/st-jamess-park/wildlife. Resident mallard.
// North shore opposite West Island. The lake is south of this grass strip.
const stJamesBank={city:50939,num:6930,name:'Anas platyrhynchos',
  lat:51.50199174,lon:-.13757599,dx:0,dz:6,yaw:2.018};
// UC Botanical Garden, The Season of the Newt (4 March 2026).
// CaliforniaHerps species accounts, t.torosa and t.granulosa. These
// elevation limits constrain the bank encounter, never the survey area.
const newtCeiling=new Map([['Taricha torosa',1280],['Taricha granulosa',2800]]);
function newtBank(roads,x,z,y,ceiling){
  const elevation=y+96; // District terrain uses -96 m for sea level.
  if(!Number.isFinite(elevation)||elevation<0||elevation>ceiling)return false;
  for(const [dx,dz] of [[6,0],[-6,0],[0,6],[0,-6]]){
    const kind=roads.fishingWater(x+dx,z+dz,true);
    if(kind==='lake'||kind==='stream')return true;
  }
  return false;
}
// Secondary habitats only for these counted Berkeley survey rows. Never
// infer a new range from a regional bird tile or a Journal checklist.
// Cornell Lab: Anna's Hummingbird, yards and woodland edges. UC Urban Bee
// Lab: Berkeley garden surveys. UC Botanical Garden: The Season of the Newt.
// East Bay Regional Park District: Crab Cove pond, seasonal mallards.
const margins=new Map([
  [6317,['Calypte anna','gardenHover']],
  [57689,['Bombus vosnesenskii','gardenBee']],
  [6930,['Anas platyrhynchos','pondEdge']],
  [27818,['Taricha torosa','pondEdge']],
  [27826,['Taricha granulosa','pondEdge']]
]);
const nearEdge=[[3,0],[-3,0],[0,3],[0,-3],[2,2],[2,-2],[-2,2],[-2,-2],
  [4,4],[4,-4],[-4,4],[-4,-4]];
export function population(frame,roads,ground,origin,blocked,root){
  const ranges=distribution(),active=new Set(),limit=compactGraphics?2:4;
  const flights=localFlights(frame,roads,ground,origin,blocked,root);
  let list,table,gen,px=Infinity,pz=Infinity,retry=0,waterVersion,coverVersion,maskVersion;
  const pose=new T.Object3D(),flora=groundFlora(frame,roads,ground,origin,blocked,root);
  function drop(q){
    q.load.abort();
    q.batch?.dispose();
    if(q.figure){q.figure.obj.removeFromParent();q.figure.free()}
    active.delete(q);
  }
  function reset(){
    for(const q of active)drop(q);
    region?.abort();region=null;regional=[];plants=[];regionKey=-1;regionRetry=regionDue=0;
    ranges.clear();flights.reset();flora.reset();localReports([]);table=list=undefined;px=pz=Infinity;retry=0;
  }
  function group(entries,campus){
    const options=new Map();
    for(const e of entries){
      // Bottom residents belong to the dive scene. A shoreline proxy can
      // otherwise sit behind the opaque water and still offer Record.
      if(e.cl==='Plantae'||e.name==='Sebastes chrysomelas')continue;
      if(campus&&(campusBirds.has(e.name)||frame.home&&towerBirds.has(e.name)))continue;
      const meta=niche(e);
      // NOAA Professional Paper 18, Tidepool sculpin. Use the mapped
      // nearshore proxy, with swimming motion and existing area evidence.
      if(e.name==='Oligocottus maculosus')meta.site='shallows';
      const type=e.cl==='Aves'&&flightType(e);
      // Swifts do not forage on the ground. Keep the original hovering
      // hummingbird study, but don't make the others hop on the pavement.
      if(type?.family==='Apodidae'||type?.family==='Hemiprocnidae'||type?.hummer&&e.name!=='Calypte anna')continue;
      if(type?.bankOnly)meta.site='bank';
      if(!options.has(meta.site))options.set(meta.site,[]);
      const candidate={...e,...meta,curve:rhythm(e)};
      options.get(meta.site).push(candidate);
      // Ocean Beach winter roosts include dry sand above the swash.
      // https://www.nps.gov/goga/planyourvisit/oceanbeach.htm
      if(e.cl==='Aves'&&['Anarhynchus nivosus','Charadrius nivosus','Calidris alba','Larus occidentalis'].includes(e.name)){
        if(!options.has('oceanBeach'))options.set('oceanBeach',[]);
        options.get('oceanBeach').push({...candidate,site:'oceanBeach'});
      }
      const margin=margins.get(e.num);
      if(margin&&margin[0]===e.name){
        const places=e.places.filter(p=>p.city?.[0]==='Berkeley'&&p.weight>1&&p.months?.length===12);
        if(places.length){
          const site=margin[1];
          if(!options.has(site))options.set(site,[]);
          options.get(site).push({...candidate,site,places});
        }
      }
      const winter=snowSite(e.name);
      if(winter){
        if(!options.has(winter))options.set(winter,[]);
        options.get(winter).push({...candidate,site:winter});
      }
      // Built-up land is separate from green habitat. Only documented
      // urban birds can forage here. fits() excludes traffic and buildings.
      if(type?.urban&&meta.site!=='urban'&&!type.swift&&!type.bankOnly){
        if(!options.has('urban'))options.set('urban',[]);
        options.get('urban').push({...candidate,site:'urban'});
      }
    }
    return options;
  }
  // Reuse the same candidate point on placement and after a tile refresh.
  // The outer margin of a garden is useful, the paved path next to it isn't.
  function localSites(x,z,close=false){
    const sites=terrain(roads,x,z);
    // Sample only the open strand north of Sloat. No extra roll at
    // the waterline, no inland sand patches or dune vegetation.
    if(!close&&sites.includes('dry')&&roads.surface(x,z)==='sand'){
      const [lat,lon]=frame.coords(x,z);
      if(lat>37.73536&&lat<37.765&&lon< -122.5072&&lon> -122.516&&
         roads.fishingWater(x-100,z,true)==='ocean'){
        // Exposed sand isn't inland reptile habitat. Preserve the
        // existing waterline candidates and never duplicate their draw.
        sites.splice(sites.indexOf('dry'),1);
        if(!sites.includes('bank')&&table.has('oceanBeach'))sites.push('oceanBeach');
      }
    }
    if(!sites.includes('green')||!table.has('pondEdge')&&!table.has('gardenHover')&&!table.has('gardenBee'))
      return close?[]:sites;
    const height=ground(x,z)+96;
    if(!(height>=0&&height<=650))return close?[]:sites; // lowland survey extension only
    const garden=sites.includes('open')&&(table.has('gardenHover')||table.has('gardenBee'));
    const bank=!close&&!sites.includes('bank')&&table.has('pondEdge');
    let canopy=false,fresh=false;
    if(garden||bank)for(const [dx,dz] of nearEdge){
      const u=x+dx,v=z+dz;
      if(garden&&!canopy&&roads.surface(u,v)==='woods'&&!roads.fishingWater(u,v,true))canopy=true;
      if(bank&&!fresh){
        const water=roads.fishingWater(u,v,true);
        if(water==='lake'||water==='stream')fresh=true;
      }
      if((!garden||canopy)&&(!bank||fresh))break;
    }
    // The 17 mm bee is difficult to see from the usual 6 m spawn minimum.
    // Only use the closer ring for this one species, never a second roll.
    if(close)return canopy&&table.has('gardenBee')?['gardenBee']:[];
    if(canopy)sites.push('gardenHover');
    if(fresh)sites.push('pondEdge');
    return sites;
  }
  function choose(u,v,sites,seed,c,resident=false,only=null){
    const [lat,lon]=frame.coords(u,v);
    const puma=inPuma(lat,lon);
    let winner,best=Infinity,total=0,peak=0;
    for(const site of sites){
      for(const e of table.get(site)||[]){
        if(!e.awake||only&&e!==only)continue;
        if(e.family==='Spheniscidae'&&lat>1||e.name==='Ursus maritimus'&&lat<0)continue;
        if(resident&&e.name!=='Mephitis mephitis'&&e.name!=='Procyon lotor')continue;
        // Nearby surveys can overlap. Only use evidence covering this cell.
        let support=0;
        for(const p of e.places){
          // Grids follow surveys. A closer survey wins, including a seasonal low.
          if(typeof p.city==='number'&&support>0)break;
          if(inArea(p.city,lat,lon))support=Math.max(support,p.weight*season(p.months,c.month));
        }
        const ceiling=newtCeiling.get(e.name);
        if(ceiling!=null&&site!=='pondEdge'&&!newtBank(roads,u,v,ground(u,v),ceiling))continue;
        const weight=support*e.awake;
        if(!(weight>0))continue;
        // A neighbour occupying a slot can exclude a duplicate species but
        // must not cause the whole cell's occupancy odds to change.
        peak=Math.max(peak,weight);total+=weight;
        let used=false;
        for(const q of active)if(q.e.num===e.num){used=true;break}
        if(used)continue;
        // Weighted rendezvous sampling. Reordering results cannot change the winner.
        // Prefer station records over broad regional observations without
        // changing occupancy, seasonality, active limits or range eligibility.
        const evidence=puma&&tiputiniRecords.has(e.name)?3:1;
        const score=-Math.log(Math.max(1e-9,hash2(seed,e.num,709)))/(weight*evidence);
        if(score<best){best=score;winner=e}
      }
    }
    return resident||hash2(seed,101,223)<chance(peak,total)?winner:undefined;
  }
  function fits(q){
    const {x,z,dx,dz,e,span}=q;
    const margin=margins.get(e.num)?.[1]===e.site||e.site==='oceanBeach'||e.site==='dry';
    if(!(margin?localSites(x,z,e.site==='gardenBee'):terrain(roads,x,z)).includes(e.site))return false;
    const ceiling=newtCeiling.get(e.name);
    if(ceiling!=null&&!margin&&!newtBank(roads,x,z,ground(x,z),ceiling))return false;
    const wet=e.site==='sea'||e.site==='fresh'||e.site==='shallows';
    const half=Math.max(.24,span*.5)+q.reach;
    // Swimmers bypass the land route checker. Inspect the swept centre
    // line too, so separate pools cannot join through dry land or a room.
    const steps=wet?Math.min(48,Math.ceil(half/.42)):1;
    for(let i=-steps;i<=steps;i++){
      const sign=i/steps;
      const u=x+dx*half*sign,v=z+dz*half*sign;
      const y=ground(u,v);
      if(!Number.isFinite(y)||blocked(u,v))return false;
      if(wet){
        const surface=roads.surface(u,v);
        if(surface==='hard'||surface==='court'||roads.indoorHabitat(u,v,y,q.width*.5))return false;
      }
      if((wet||e.site==='urban'||e.site==='snow'||e.site==='iceCoast')&&!terrain(roads,u,v).includes(e.site))return false;
      if(!wet&&(!roads.clearSite(u,v,Math.max(.35,q.width*.55))||roads.fishingWater(u,v,true)))return false;
    }
    return wet||roads.campusRange(q,-half,half,Math.max(.35,q.width*.55),true);
  }
  async function create(q){
    const signal=q.load.signal,e=q.e;
    const row=e.localRow||await animalRow('catalog_'+e.num,signal);
    if(signal.aborted)return;
    if(!row||row[1]!==e.name)throw Error('Mismatched animal record');
    q.name=spanish&&guideLabel(row[3])||guideLabel(row[2])||e.name;
    q.def=wildlifeSpecies(e.cl,{name:e.name});
    if(q.def){
      q.batch=batch(root,q.name,()=>wildlifeModel(q.def),1,q.def.kind==='squirrel'?undefined:wildlifeMotion);
      q.height=q.def.size*(q.def.kind==='bird'?.29:q.def.kind==='butterfly'?.1:.6);
      if(q.def.kind==='butterfly')q.motion='flutter';
    }else{
      const fish=e.cl==='Actinopterygii'&&e.num>=colStart?await fishIdentity(e.num,signal).catch(()=>undefined):null;
      if(signal.aborted)return;
      const k={id:e.name==='Falco peregrinus'?'campus_peregrine_falcon':'catalog_'+(fish?.[1]??e.num),name:row[2]||e.name,row:fish?[fish[1],...row.slice(1)]:row};
      const figure=await illustrate(row,signal,true);
      if(signal.aborted){figure?.free();return}
      if(!figure)throw Error('Missing wildlife illustration');
      q.figure=figure;q.k=k;
      // Use the actual rendered row even when the journal aliases its ID.
      k.model={id:'catalog_'+row[0],row,compact:true};
      const obj=figure.obj,geo=obj.geometry;
      geo.computeBoundingBox();
      const size=geo.boundingBox.getSize(new T.Vector3());
      q.span=size.x;q.width=size.z;q.height=size.y;
      if(obj.userData.stroke){q.motion='flutter';q.reach=.64;}
      // Do not squeeze a whale into a harbour inlet or put feet through a path.
      if(!fits(q)){drop(q);return}
      obj.visible=false;obj.castShadow=false;obj.receiveShadow=true;
      root.add(obj);
    }
    q.start=G.time.playSec;
  }
  let onCampus,fallback,needsMammals=false,needsBirds=false,birdsOnly=false,localList=[],combined,baseList;
  let region,regional=[],plants=[],regionKey=-1,regionRetry=0,regionDue=0;
  // Fetch a single coarse tile in the active landscape. The current
  // population remains playable while this request is pending.
  function followBirds(lat,lon,now){
    const key=regionalBirdCell(lat,lon);
    if(key===regionKey&&(!regionRetry||now<regionRetry))return;
    region?.abort();regionKey=key;regionRetry=0;
    if(regional.length){regional=[];combined=null}
    const request=region=new AbortController();
    // Give evidence the first chance before allocating a distant mesh.
    // A slow or offline tile must not keep the sky empty indefinitely.
    regionDue=now+2200;
    regionalBirds(lat,lon,request.signal).then(items=>{
      if(request.signal.aborted)return;
      regionDue=0;retry=0;
      if(items.length){regional=items;combined=null}
    }).catch(()=>{
      if(request.signal.aborted)return;
      regionDue=0;retry=0;regionRetry=performance.now()+60000;
    });
  }
  function localReports(items){
    localList=items;combined=null;
  }
  function update(x,z,lat,lon,campus,now){
    const base=ranges.follow(lat,lon,now);
    fallback=base===null||!!base?.marineOnly;
    if(base!==baseList){
      baseList=base;combined=null;
      needsMammals=!!base&&!fallback&&!base.some(e=>e.cl==='Mammalia');
      needsBirds=!!base&&!fallback&&!base.some(canFly);
      birdsOnly=!!base&&!fallback&&base.every(e=>e.cl==='Aves'||e.cl==='Plantae');
    }
    let entries;
    if(base!==undefined){
      followBirds(lat,lon,now);
      if(!combined){
        const result=[...(base||[])],ids=new Set(result.map(e=>e.num));
        // A local record keeps its seasonal and activity weights. Never
        // give it another draw when the same bird also has coarse evidence.
        for(const e of localList){
          if(!fallback&&!(needsMammals&&e.cl==='Mammalia')&&!(needsBirds&&e.cl==='Aves')&&!(birdsOnly&&e.cl==='Insecta'))continue;
          if(!ids.has(e.num)){ids.add(e.num);result.push(e)}
        }
        for(const e of regional)if(!ids.has(e.num))result.push(e);
        combined=list&&list.length===result.length&&result.every((e,i)=>e===list[i])?list:result;
      }
      entries=combined;
    }
    const changed=entries!==list||campus!==onCampus;
    if(changed){
      const refill=!!entries&&list&&campus===onCampus;
      list=entries;onCampus=campus;
      table=entries?group(entries,campus):null;
      if(!entries)flights.reset();
      // A bird tile must not rebuild the flora or cancel its pending models.
      const nextPlants=campus||!entries?[]:entries.filter(e=>e.cl==='Plantae');
      if(nextPlants.length!==plants.length||nextPlants.some((e,i)=>plants[i]!==e)){
        plants=nextPlants;flora.reset();
      }
      // Late reports from another group must not evict animals already here.
      for(const q of active)if(!refill||!entries.some(e=>e.num===q.e.num&&e.places===q.e.places))drop(q);
      retry=0;
    }
    // An empty list can still support an unidentified distant flyover.
    // Undefined means the local survey is still loading.
    if(!entries||!root)return entries;
    const dirty=(frame.home&&campus&&maskVersion!==roads.maskVersion)||gen!==roads.habitatVersion()||waterVersion!==roads.waterVersion||coverVersion!==roads.coverVersion;
    if(!dirty&&!changed&&(x-px)**2+(z-pz)**2<9&&now<retry)return entries;
    maskVersion=roads.maskVersion;gen=roads.habitatVersion();waterVersion=roads.waterVersion;coverVersion=roads.coverVersion;px=x;pz=z;retry=now+8500;
    // The campus has its own individually mapped specimens.
    if(plants.length)flora.refill(plants,x,z,lat,lon);
    const c=conditions(G.sys.real,G.time.hours);
    // Use the full local survey before the ground-only campus exclusions
    // and before testing whether every walking encounter slot is occupied.
    flights.follow(entries,x,z,lat,lon,c,dirty,now,now>=regionDue);
    if(now<regionDue)retry=Math.min(retry,regionDue);
    for(const q of active){
      const d=(q.x-x)**2+(q.z-z)**2;
      if(d>42**2||dirty&&!fits(q)){drop(q);continue}
      if(q.contact?.trapped||q.contact?.held||q.leaving!=null)continue;
      // Keep an encounter in reach through a time change. Fade old models out
      // before freeing them, staggering turnover rather than clearing the scene.
      if(d>6**2&&(c.window>=q.until||!activity(q.e,c))){
        if(q.start===undefined)drop(q);
        else q.leaving=G.time.playSec;
      }
    }
    if(active.size===limit||!table.size)return entries;
    // Compute activity just once per candidate during a refill.
    for(const options of table.values())for(const e of options){
      e.awake=activity(e,c);
      // This survey has monthly weights but no hourly bee curve.
      if(e.num===57689&&e.name==='Bombus vosnesenskii')e.awake*=c.day;
    }
    // At night reuse the authored lawn routes for a single active local
    // forager. Still require a survey, season, safe ground and a free slot.
    const lawns=campus&&frame.home&&c.night>.5&&![...active].some(q=>q.resident)?foxLawns:[];
    let settled=false;
    // Anchor cell jitter to the globe, not to a camera or a travel origin.
    const step=14/111320,lonStep=step/Math.max(.1,Math.cos(Math.round(lat)*Math.PI/180));
    const i=Math.floor(lon/lonStep),j=Math.floor(lat/step);
    let attempts=0;
    for(let n=-lawns.length;n<25&&active.size<limit&&attempts<10;n++){
      const resident=n<0;
      if(resident&&settled)continue;
      const k=((n+25)*7+12)%25;
      let a=i+k%5-2,b=j+Math.floor(k/5)-2,u,v,yaw;
      if(resident){
        // Place beside the squirrel run, clear of its inward and outward legs.
        const [ax,az,heading]=lawns[n+lawns.length];
        yaw=heading;
        u=ax+Math.sin(yaw)-1.3*Math.cos(yaw);
        v=az+Math.cos(yaw)+1.3*Math.sin(yaw);
        a=Math.round(u*10);b=Math.round(v*10);
      }else{
        [u,v]=frame.position((b+.17+.66*hash2(a,b,568))*step,(a+.17+.66*hash2(a,b,785))*lonStep);
        yaw=angle*hash2(a,b,149);
      }
      const dist=(x-u)**2+(z-v)**2;
      const close=!resident&&dist<36;
      if(close&&(!table.has('gardenBee')||!c.day||c.rain>=1))continue;
      if(dist<(resident?1.25:3)**2||dist>32**2||[...active].some(q=>(q.x-u)**2+(q.z-v)**2<8**2))continue;
      const sites=localSites(u,v,close);
      if(!sites.length||blocked(u,v))continue;
      if(!resident)attempts++;
      const shift=resident?0:hash2(a,b,519),slot=Math.floor(c.window+shift);
      const seed=Math.floor(hash2(a,b,slot)*0x100000000);
      let e=choose(u,v,sites,seed,c,resident);
      const bank=a===899024&&b===283703&&Math.round(lat)===36?nijubashiBank:
        a===-674&&b===409514&&Math.round(lat)===52?stJamesBank:null;
      if(bank&&!e&&!resident&&!close&&!sites.includes('bank')){
        const duck=table.get('bank')?.find(r=>r.num===bank.num&&r.name===bank.name&&r.cl==='Aves'&&
          r.awake&&r.places.some(p=>p.city===bank.city));
        if(duck){
          const [bx,bz]=frame.position(bank.lat,bank.lon);
          const range=(x-bx)**2+(z-bz)**2;
          if(range>=36&&range<=1024&&!blocked(bx,bz)&&roads.surface(bx,bz)==='grass'&&
             roads.fishingWater(bx+bank.dx,bz+bank.dz,true)==='lake'&&terrain(roads,bx,bz).includes('bank')&&
             ![...active].some(q=>(q.x-bx)**2+(q.z-bz)**2<64)){
            // Same window, draw and slot. Preserve all local seasonal weights,
            // duplicate checks and the ordinary model's full movement checks.
            e=choose(bx,bz,['bank'],seed,c,false,duck);
            if(e){u=bx;v=bz;yaw=bank.yaw}
          }
        }
      }
      if(!e)continue;
      const q={e,resident,until:slot+1-shift,x:u,z:v,yaw,dx:Math.sin(yaw),dz:Math.cos(yaw),taxon:e.name,phase:angle*hash2(a,b,337),
        motion:e.motion,reach:e.motion==='swim'?1.6:e.motion==='flutter'||e.motion==='bat'?.7:.28,
        span:.5,width:.4,load:new AbortController()};
      if(!fits(q))continue;
      if(resident)settled=true;
      active.add(q);
      create(q).catch(err=>{
        if(q.load.signal.aborted)return;
        drop(q);console.warn('[World] Wildlife model unavailable',e.name,err);
      });
    }
    return entries;
  }
  function animate(x,z,time){
    let nearest=flights.animate(x,z,time);
    let best=nearest?(nearest.labelX-x)**2+(nearest.labelZ-z)**2:11*11;
    for(const q of active){
      if(q.start===undefined)continue;
      const fade=q.leaving==null?1:1-smooth((time-q.leaving)/2);
      if(!fade){drop(q);continue}
      const s=fade*smooth((39-Math.hypot(x-q.x,z-q.z))/7)*smooth((time-q.start)*1.7);
      if(s<.01){
        if(q.figure)q.figure.obj.visible=false;
        q.batch?.flush();continue;
      }
      const t=time+q.phase,fly=q.motion==='flutter'||q.motion==='bat',bird=q.motion==='bird';
      const swim=q.motion==='swim',walk=bird||fly||swim||!!q.def;
      const cycle=t*(fly?1.54:swim?.55:.64),speed=Math.abs(Math.cos(cycle));
      const offset=walk?Math.sin(cycle)*q.reach:0;
      let a=q.x+q.dx*offset,b=q.z+q.dz*offset;
      const penguin=q.e.family==='Spheniscidae';
      const hop=bird?(penguin?.009:.042)*speed*Math.abs(Math.sin(t*11)):0;
      const lift=fly?.9+.19*Math.sin(3*t):swim?.018-q.height*.24:q.e.site==='shallows'?-q.height*.45:hop+.004;
      let y=ground(a,b)+lift;
      const yaw=q.yaw+(walk?Math.PI*smooth((.18-Math.cos(cycle))/.36):.14*Math.sin(t*1.26));
      if(q.batch){
        pose.position.set(a,y,b);pose.rotation.set(0,yaw,0);pose.scale.setScalar(s*q.def.size);
        if(!G.sys.real?.wildlife?.observe(q,q.def.id,q.name,pose)){
          q.batch.show(pose,fly?.46+.84*Math.sin(t*30):.15*Math.sin(t*2),speed*Math.sin(t*13),.25+.22*Math.sin(t*3),speed);
          a=pose.position.x;b=pose.position.z;y=pose.position.y;
        }else{q.batch.flush();continue}
        q.batch.flush();
      }else{
        const obj=q.figure.obj;
        if(obj.userData.stroke)obj.userData.stroke.value=.53+.65*Math.sin(t*67);
        obj.visible=true;obj.position.set(a,y,b);obj.scale.setScalar(s);
        obj.rotation.set(0,yaw-(q.e.cl==='Insecta'||q.e.cl==='Arachnida'||q.e.cl==='Mollusca'?0:Math.PI/2),fly?.13*Math.sin(t*5):0,'YXZ');
        G.sys.real?.wildlife?.encounter(a+origin.x,y+origin.y,b+origin.z,q.k);
      }
      const d=(a-x)**2+(b-z)**2;
      if(d<best){nearest=q;best=d;q.labelX=a;q.labelZ=b;q.labelY=y+.13+q.height*s}
    }
    return nearest;
  }
  return {update,animate,reset,localReports,hideFlights:flights.hide,get fallback(){return fallback},get needsMammals(){return needsMammals},get needsBirds(){return needsBirds},get birdsOnly(){return birdsOnly},nearPlants:flora.near,get birds(){
    if(flights.visible)return true;
    for(const q of active)if(q.e.cl==='Aves'&&q.start!==undefined&&q.leaving==null&&!q.contact?.held)return true;
    return false;
  }};
}
