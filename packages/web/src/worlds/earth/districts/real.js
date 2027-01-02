import {towerFit} from '../regions/us/berkeley/campusVisitFit.js';
import {playKit} from './playKit.js';
import {gladeSports} from './gladeSports.js';
import {tourActivities} from './tourActivities.js';
import {tobihino,meadow} from './visits/tobihino_14374_6507.js';
import {palmTour,palm} from './visits/palmdropzone_10701_7011.js';
import {pumaMap} from './tiputini.js';
import {entryMark} from '../../../maps/submaps/entryMark.js';
import {shopDoorOffset} from './shops.js';
import '../../../characters/wardrobe/guide.js';
import {outdoorArt} from './outdoorArt.js';
const mapPyramids=Object.values(outdoorArt).filter(a=>a.model==='pyramid'&&a.center&&a.width);
import {faceLink,sharedView} from '../../../ui/worldLinks.js';
import {t} from '../../../i18n.js';
import {cityStats} from '../../../session.js';
import {recordTeleport} from '../../../maps/teleportHistory.js';
import {traveled,travelWait} from '../../../mechanics/move/cooldown.js';
import {Water} from './inlandWater.js';
import {waterContacts} from '../../ocean/life/contacts.js';
import {swell} from '../../ocean/water/swell.js';
import { slacklineSurface } from './slackline.js';
import {developerMap,recordCost} from '../../../rendering/quality/index.js';
import {inSurvey} from './surveyPlaces.js';
import {reviewedSites} from './reviewed/sites.js';
import {eastBearing as bridgeEastBearing} from './reviewed/bridgePlan.js';
import {detailHistory} from './coverage.js';
import {asset,preload} from './surveyAssets.js';
export {preload};
import {bigC} from './charterHill.js';
import {campusPets} from '../regions/us/berkeley/campusPets.js';
import {stamp} from '../../../passport.js';
import {parks} from './parks.js';
import {getLook} from '../../../rendering/environment/stage.js';
import {realWildlife} from '../ecology/wildContacts.js';
import {towerPeregrines} from '../ecology/wildlifeModels.js';
import {students} from './students.js';
import {residents} from './residents.js';
import {starlight} from './starlight.js';
import {landforms} from '../geography/landforms.js';
import {everest} from './everest.js';
import {skiArea} from './skiArea.js';
import {arrivals} from './arrivals.js';
import {neighborhood} from './neighborhood.js';
import {campusAnchor,campusEntry,undergroundName} from '../regions/us/berkeley/campusMap.js';
import {eshlemanDoors} from './eshleman.js';
import {unionSite,unionRim,eshlemanRim} from './sproulFootprints.js';
import {churchFootprint} from './livingWater.js';
// Handmade replacements outside the survey are masked from street tiles.
// Keep their map-only geometry separate from building IDs and collisions.
const baseOutlines=[unionRim,eshlemanRim].map(r=>({rim:[r.map(([u,v])=>unionSite(u,v))]}));
baseOutlines.push(churchFootprint);
import {atlas,locationKey,savedPosition,galleries,popularViewAt} from './atlas.js';
import {authored} from './search.js';
import {sampleSites} from './samples.js';
import {gladeStart} from '../geography/projection.js';
import {horizon} from './skyline.js';
// A separate region on the existing World scene. Reuse the current character,
// camera, combat, NPCs and input. The campaign keeps its own coordinates.
import {transit} from '../streets/transit.js';
import {recordPlant} from '../../../journal/fieldJournal.js';
import {pedestrianBumps} from './bumps.js';
import { aircraft } from './aircraft.js';
import { climate } from '../geography/climate.js';
import { confirmed } from '../../../ui/entry.js';
import * as T from 'three';
import {rubyHill} from './rubyHill.js';
import { C, G, TERRAIN, emit, on, wrapAngle, getBootSave } from '../../../core.js';
import {artGuide} from './publicArt.js';
import {interiorPilot} from './interiorPilot.js';
import {covers,overlapsColumn} from '../../../mechanics/climb/solids.js';
import { createDistrict } from './district.js';

const origin=new T.Vector3(30000,96,30000);
const local=(x,z)=>Math.abs(x)>14000||Math.abs(z)>14000;
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// Keep one static district per renderer. The streamed tiles and live services
// are reset when returning to World. Reopening the map shares pending work.
let ready;
export function prepare(start){
  return ready??=build(start).catch(err=>{ready=null;throw err});
}
export async function prepareLogin(start){
  const saved = !start && savedPosition(getBootSave()?.world?.lastVisit);
  const district = await prepare(start || (saved ? [saved.lat,saved.lon] : null));
  district.loginView.locate(start);
  return district;
}
async function build(coordinates){
  let warmProjection=coordinates?{owner:locationKey()}:null;
  // Coarse Dev startup timings only. No player state, network reporting
  // or per-frame instrumentation. Imports and the kit can precede build().
  const timing=typeof document!=='undefined'&&document.getElementById('dev-version');
  const begin=performance.now();
  await preload();
  const assetsReady=performance.now();
  const root=new T.Group();root.position.copy(origin);
  const district=await createDistrict(root,G.three.renderer,asset,()=>{},origin);
  const districtReady=performance.now();
  const etcheverry=district.city.userData.etcheverryOutline;
  // The fixed campus canvas cuts through some Bancroft facades. Draw these
  // whole rings with the moving street cache and the same atlas overlay.
  const {edgeOutlines=[],mapHalls=district.surfaceHalls??district.list}=district;
  const localOutlines=baseOutlines.concat(etcheverry||[],edgeOutlines);
  const {frame,roads,outer,blocked,surfaceHalls:list=district.list,points,paths,showGround}=district;
  const reviewed=reviewedSites(G,root,origin,district);
  frame.reviewedSolids=reviewed.solids;
  const creek=district.city.userData.creek;
  // Match the Etcheverry café plinth and flight in northside.js. A
  // teleport asks the terrain for its floor before collision resolution.
  const cafe=district.city.userData.cafeEntrance;
  if(cafe){
    const nx=Math.sin(cafe.normal),nz=Math.cos(cafe.normal);
    const rise=cafe.floor-district.ground(cafe.x+5.79*nx,cafe.z+5.79*nz);
    const steps=rise>.16?Math.ceil(rise/.16):0;
    cafe.surface=(dx,dz)=>{
      const u=nx*dx+nz*dz,v=nx*dz-nz*dx;
      if(u>=-10.78&&u<-.77&&Math.abs(v)<=4.5)return cafe.floor;
      if(u>=-.77&&u<=2.79&&v>=-7.44&&v<=17.16)return cafe.floor;
      if(steps&&u>2.79&&u<5.79&&Math.abs(v)<1.6)
        return cafe.floor-rise*(1+Math.floor((u-2.79)*steps/3))/(steps+1);
    };
  }
  const ski=rubyHill(G,root,origin,district);
  const deerVisit=tobihino(root,frame,origin,ground);
  const dropzone=palmTour(root,frame,ground,origin);
  const activities=playKit(root,origin,ground,frame,{roads,blocked});
  const sports=gladeSports(root,origin,ground,frame);
  const tours=tourActivities(root,frame,origin,ground,blocked);
  function ground(x,z,treads=false){
    if(frame.home&&cafe&&Math.abs(x-cafe.x)<12&&Math.abs(z-cafe.z)<19){
      const floor=cafe.surface(x-cafe.x,z-cafe.z);
      if(floor!==undefined)return floor;
    }
    const base=reviewed.surface(x,z)??district.ground(x,z,treads);
    return frame.home&&x>=-510&&x<=340&&z>=-445&&z<=355?base+creek.lift(x,z):ski.surface(x,z,base);
  }
  const interior=interiorPilot(root,origin,district,ground,remember,galleries);
  const towerDoor=()=>tower?.doors?.find(d=>d.stairs);
  let underground=null,trip=0,mallPending=false;
  // Art anchors and their parent blocks share a lifetime. Only refresh this
  // short list on a stream change, never scan the catalog in terrain probes.
  const stephens=list.find(b=>b.name==='Stephens Hall'&&b.x===22.2&&b.z===80.6);
  const stanley=list.find(b=>b.name==='Stanley Hall'&&b.x===151.3&&b.z===-213.5);
  const obrienLink=list.find(b=>b.name==="O'Brien Breezeway"&&b.x===-99.2&&b.z===-223.3);
  let obrienVisit;
  let stanleyVisit;
  let monumentGeneration=-1,monuments=[],stephensVisit,eshlemanVisit;
  function monumentVisits(){
    const esh=frame.home?root.userData.eshleman:null;
    if(obrienVisit!==(frame.home?obrienLink?.mountedFloor:null)||stanleyVisit!==stanley?.mountedFloor||monumentGeneration!==roads.artGeneration||stephensVisit!==stephens?.mountedFloor||eshlemanVisit!==esh){
      stephensVisit=stephens?.mountedFloor;
      monumentGeneration=roads.artGeneration;
      const active=new Set();
      stanleyVisit=stanley?.mountedFloor;
      if(stanleyVisit)active.add(stanleyVisit);
      obrienVisit=frame.home?obrienLink?.mountedFloor:null;
      if(obrienVisit)active.add(obrienVisit);
      if(stephensVisit)active.add(stephensVisit);
      eshlemanVisit=esh;
      if(esh)active.add(esh);
      for(const anchor of roads.artPoints()){
        const {group}=anchor;
        const visit=group.userData.monumentVisit;
        if(visit)active.add(visit);
      }
      monuments=[...active];
    }
    return monuments;
  }
  function monumentSurface(x,z,terrain=false){
    for(const place of monumentVisits()){
      // Raised walkways already contribute their exact top to P.floors.
      // Duplicating that top in heightAt makes an open stair edge read
      // as a cliff to the terrain slope sampler, disabling deck support.
      if(terrain&&place.raisedDeck)continue;
      const y=place.surface(x,z,G.player.pos.y,terrain);
      if(y!=null)return y-origin.y;
    }
  }
  let visitCamera=null;
  function monumentMap(follow=false){
    const {x,z,y}=G.player.pos;
    for(const place of monumentVisits()){
      const map=place.mapAt(x,z,y);
      if(map){
        if(follow)visitCamera=place.visitCameraLimit;
        return map;
      }
    }
  }
  const indoorFloor=(x,z,terrain=false)=>underground?.floorAt?.(x,z)??underground?.floor??roads.passageFloor(x-origin.x,z-origin.z)??interior.surface(x,z)??monumentSurface(x,z,terrain);
  function leaveMall(){
    ++trip;mallPending=false;
    underground?.leave();
  }
  function exitMall(outside){
    const a=outside.x-origin.x,b=outside.z-origin.z;
    outer.follow(a,b);
    const [x,z]=underground.streetPoint(a,b)||nearby(a,b);
    G.sys.player.teleport(origin.x+x,origin.z+z,outside.yaw);
    landing={mall:true,x,z,gen:roads.generation,until:performance.now()+20000};
  }
  async function enterMall(mall,ticket){
    // Keep the outdoor entrance playable while the optional renderer loads.
    // A later atlas trip or World teardown owns the player's new location.
    const current=()=>ticket===trip&&G.sys.real===api;
    mallPending=true;
    try{
      if(!underground){
        const {mallWalk}=await import('./mallWalk.js');
        if(!current())return;
        underground=mallWalk(root,origin,district,ground,remember,exitMall);
        underground.activate();
      }
      landing=null;
      underground.enter(mall);
    }catch(error){
      if(!current())return;
      console.warn('[World] Interior entrance unavailable',error);
      detail('underground cleanup',()=>underground?.deactivate());
      underground=null;
      root.visible=true;
      emit('toast',{text:'Underground walk unavailable. Staying at street level.',kind:'info'});
    }finally{
      if(current())mallPending=false;
    }
  }
  // World terrain is raised by origin.y, so sea level is not controller zero.
  // The exact water path excludes islands, roads and bridge decks. Recheck
  // after streaming and as the swimmer crosses the shoreline.
  let waterX,waterZ,waterVersion,waterResult=false,waterUntil=0;
  let lake=false,waterTitle='',lookup,lookupX,lookupZ,lookupName,lookupLake;
  let temperatures;
  function waterTemperature(depth){
    if(lake)return;
    temperatures??=import('../../ocean/water/temperature.js').then(m=>{temperatures=m;return m;}).catch(()=>null);
    return temperatures.oceanTemperature?.(surveyPoint(),depth);
  }
  function waterLabel(){
    const [x,z]=toLocal(),near=!lake&&visits.nearbyName(x,z);
    if(frame.home){
      const pool=district.city.userData.gymPools?.(x,z);
      if(pool?.name)return pool.name;
    }
    const localName=roads.swimArea(x,z)?.name||
      (near&&/ Marine (Sanctuary|Reserve|Park|Conservation Area)$/i.test(near)
        ?near.replace(/ (?:National )?Marine Sanctuary$/i,''):undefined);
    if(!lookup||lookupName!==localName||lookupLake!==lake||Math.hypot(x-lookupX,z-lookupZ)>150){
      lookup?.abort();
      lookupX=x;lookupZ=z;lookupName=localName;lookupLake=lake;
      waterTitle=localName||'';
      const [lat,lon]=frame.coords(x,z),fresh=lake;
      const {signal}=lookup=new AbortController();
      import('../../ocean/navigation/waterNames.js').then(m=>m.waterName(lat,lon,fresh,localName,signal)).then(name=>{
        if(!signal.aborted)waterTitle=name;
      }).catch(()=>{});
    }
    return waterTitle;
  }
  const water=new Water({frame,roads,origin,local,creek,district,chart:lakeChart,swimDepth:C.SWIM_DEPTH,
    invalidate:()=>{waterUntil=0},
    marine:(lat,lon)=>{
      const value=sea?.marineGrid?.(lat,lon);
      return value>0&&value<12000?value:null;
    },
    blocked:(x,z)=>indoorFloor(x,z)!=null||transport.riding||balance.riding||covered(x-origin.x,z-origin.z)});
  function covered(x,z){
    return reviewed.surface(x,z)!=null||roads.surface(x,z)==='hard'||
      (frame.home&&x>=-510&&x<=340&&z>=-445&&z<=355&&!!creek.lift(x,z));
  }
  const waterColumn=(x=G.player.pos.x,z=G.player.pos.z)=>water.at(x,z);
  const waterContact=(x,z,feet)=>water.contact(x,z,feet);
  let wading=0;
  function wadingDepth(x,z,feet){
    if(!wading||Math.abs(x-origin.x-waterX)+Math.abs(z-origin.z-waterZ)>.8)return 0;
    return Math.abs(feet-ground(x-origin.x,z-origin.z)-origin.y)<.05?wading:0;
  }
  function oceanAt(x,z){
    if(!local(x,z)||indoorFloor(x,z)!=null||transport.riding||balance.riding)return false;
    x-=origin.x;z-=origin.z;
    const now=performance.now();
    if(roads.waterVersion===waterVersion&&now<waterUntil&&Math.abs(x-waterX)+Math.abs(z-waterZ)<(wading?.06:.18))return waterResult;
    waterX=x;waterZ=z;waterVersion=roads.waterVersion;waterUntil=now+250;
    const column=waterColumn(x+origin.x,z+origin.z);
    lake=!!column?.fresh;
    const wet=column?.canSwim;
    const open=column&&!covered(x,z);
    waterResult=!!(wet&&open);
    wading=open&&lake&&!wet?Math.max(0,column.depth):0;
    return waterResult;
  }
  function waveAt(x,z){return swell(x-origin.x,z-origin.z,performance.now()*.001)}
  let sea=null,seaRequest=null,nextSounding=0;
  function leaveSea(){
    seaRequest?.abort();seaRequest=null;
    lookup?.abort();lookup=null;waterTitle='';
    sea?.dispose();sea=null;
    divePost.enabled=false;
    if(G.focus===divePost)G.focus=null;
  }
  // Existing freshwater mask remains authoritative. Stay at least two
  // source cells inside the chart so even the moving bed has support.
  function lakeChart([lat,lon]){
    return Math.abs(lat-41.8825)<.0145&&lon> -87.603&&lon< -87.583;
  }
  async function dive(previous,arrival=false,cat=false){
    const request=seaRequest=new AbortController();
    try{
      const {openWater}=await import('./dives/visit.js');
      if(request.signal.aborted)return;
      const [u,v]=toLocal();
      const loc=frame.coords(u,v);
      const column=waterColumn();
      if(!column?.canDive)return;
      const inland=column.source==='inferred'?{
        depth:(dx,dz)=>water.bed(u+dx,v+dz),
        get version(){return roads.waterVersion}
      }:null;
      const next=await openWater(loc,visits.nearbyName(u,v),request.signal,previous,arrival,lake,inland);
      if(!next)return;
      if(request.signal.aborted||G.sys.real!==api||G.player.state!=='swim')next.dispose();
      else{
        if(previous){next.resume(previous);previous.dispose()}
        if(cat)next.cat=true;
        sea=next;
      }
    }catch(error){
      if(!request.signal.aborted){
        console.warn('Ocean entry failed',error);
        emit('world:loadError',t('dive.error','Dive unavailable. Try again.'));
      }
    }finally{if(request===seaRequest)seaRequest=null}
  }
  const divePost={id:'world_dive',kind:'ocean',enabled:false,auto:false,radius:0,label:'',use(){
    if(!this.enabled||G.uiHold||G.mode!=='play'||G.player.state!=='swim')return false;
    if(sea||seaRequest)return false;
    void dive();
    return true;
  }};
  let divingForward=false;
  function swimActions(){
    const p=G.player;
    if(p.state!=='swim'||p.ride||p.deck||p.seat){leaveSea();return}
    const column=lake?waterColumn():null;
    // Crossing a shore or chart boundary retires the previous bed.
    if(sea&&(sea.fresh!==lake||lake&&sea.inferred!==(column?.source==='inferred')))leaveSea();
    if(lake&&!column?.canDive){
      if(sea||seaRequest)leaveSea();
      divePost.enabled=false;divingForward=false;
      if(G.focus===divePost)G.focus=null;
      return;
    }
    // Consume a map arrival once, after streamed water has actually been
    // confirmed. Walking into water and manually diving start at the surface.
    if(landing?.oceanArrival&&!sea&&!seaRequest&&G.mode==='play'&&!G.uiHold){
      const {x,z,until,oceanArrival}=landing;
      landing=null;
      if(performance.now()<until&&Math.hypot(p.pos.x-origin.x-x,p.pos.z-origin.z-z)<4)void dive(null,oceanArrival);
    }
    // A deliberate downward swim can cross the surface without a menu.
    // Latch until the swimmer levels off to avoid retries over shallows.
    const diving=G.mode==='play'&&!G.uiHold&&!G.intent.jumpHeld&&
      (G.intent.dropHeld||(G.intent.moveZ>.6&&G.cam.pitch>.52));
    if(diving&&!divingForward&&!sea&&!seaRequest)void dive();
    divingForward=diving;
    if(sea?.surfaced){leaveSea();return}
    if(sea&&!seaRequest&&performance.now()>nextSounding&&sea.nearEdge){
      nextSounding=performance.now()+5000;
      void dive(sea);
    }
    divePost.enabled=!G.uiHold&&!sea&&!seaRequest;
    if(!divePost.enabled&&G.focus===divePost)G.focus=null;
    divePost.prompt=t('dive.action','Dive');
    divePost.x=p.pos.x;divePost.y=p.pos.y;divePost.z=p.pos.z;
  }
  function fishingWater(x,z){
    if(underground?.floor!==undefined)return null;
    x-=origin.x;z-=origin.z;
    const home=frame.home&&x>=-510&&x<=340&&z>=-445&&z<=355;
    // The ornamental Memorial Pool is only 3.1 m in radius. Allow for
    // the edging and water tap tolerance without masking Strawberry Creek.
    if(home&&((x+209.52)**2+(z+112.16)**2<3.45**2||creek.lift(x,z)))return null;
    const kind=home&&creek.wet(x,z)?'stream':roads.fishingWater(x,z);
    if(!kind)return null;
    const column=waterColumn(x+origin.x,z+origin.z);
    // The cast mask establishes access. The water column distinguishes
    // ocean and river polygons from freshwater lakes.
    const habitat=column?.kind;
    return {kind:habitat==='stream'?'stream':habitat==='ocean'?'sea':kind,
      y:column?.surface??(origin.y+district.ground(x,z)+.035),
      depth:column?.depth??null,castable:true};
  }

  const pets=campusPets(district.city,ground,district.lucas);
  const scenery=landforms(root,roads,ground);
  const climbers=everest(root,frame,outer);
  const slopes=skiArea(root,origin,frame,roads,outer,blocked);
  const sky=starlight(root,frame,asset,G.three.renderer);
  const remote=coordinates&&Math.hypot(...frame.position(...coordinates))>2500;
  if(remote){
    // Build the first streets behind the existing character picker. No provisional
    // flat terrain and no one-storey version of the target in front of the player.
    frame.center(...coordinates,6000,6000);
    Object.assign(warmProjection,{ox:frame.ox,oz:frame.oz,span:frame.span});
    reviewed.follow(6000,6000,true);
    const until=performance.now()+5500;
    do{
      outer.follow(6000,6000);
      roads.follow(6000,6000,outer.revision,0,null,null,!outer.landingReady(6000,6000));
      if(roads.ready&&outer.revision>0)break;
      await new Promise(resolve=>setTimeout(resolve,35));
    }while(performance.now()<until);
    frame.reset();
  }
  const hill=bigC(root,frame,ground);
  points.push(['The Big C · Charter Hill',hill.x,hill.z],['Eucalyptus Grove',-547,68],['Memorial Glade',-148,-110]);
  // Keep surveyed object centers for construction and arrival labels.
  // Map search uses each artwork's separate, walkable visitor station.
  const edgeNames=new Set(edgeOutlines.map(b=>b.name));
  const mapped=list.concat(edgeOutlines).filter(b=>b.name&&!undergroundName(b.name)).map(b=>[b.name,...campusAnchor(b),b])
    .concat(points.filter(([name])=>!edgeNames.has(name)&&name!=='Mitchell Monument'&&name!=='Class of 1877 sundial'&&name!=='Washington Rallying the Troops at Monmouth'));
  const instruments=mapped.filter(([name])=>/\b(church|chapel|cathedral|basilica|iglesia|catedral|église|kirche)\b/i.test(name)&&!/\b(street|road|avenue|lane|st\.|rd\.)$/i.test(name));
  if(frame.home)instruments.push(['St. John’s Presbyterian Church',446,1213]);
  function instrumentAt(x,z,altitude){
    if(transport.riding||roads.inPassage)return 0;
    const stairs=towerDoor()?.stairs;
    if(stairs&&Math.abs(G.player.pos.y-origin.y-stairs.base-towerFit.deck)<.5){
      // The lift faces opposite the tower's local axis. Measure from the glass cabin.
      const yaw=stairs.yaw-Math.PI,c=Math.cos(yaw),s=Math.sin(yaw);
      const dx=x-stairs.cx,dz=z-stairs.cz;
      const [u,v,w,d]=towerFit.playingCabin;
      const gapX=Math.max(0,Math.abs(dx*c-dz*s-u)-w/2);
      const gapZ=Math.max(0,Math.abs(dx*s+dz*c-v)-d/2);
      if(Math.hypot(gapX,gapZ)<=1.25)return 1;
    }
    if(interior.inTower)return 0;
    if(altitude>12&&!interior.inside())return 0;
    return instruments.some(([,u,v])=>(x-u)**2+(z-v)**2<24**2)?2:0;
  }
  const toLocal=()=>[G.player.pos.x-origin.x,G.player.pos.z-origin.z];
  const visits=arrivals(frame,roads,list,points,(name,subtitle,update,cue,label)=>{
    const discovered=stamp(saveKey,name,subtitle,update);
    if(discovered&&!update)emit('world:discovery',{name});
    // Discovery and its id use the authored spelling. Only repaint the HUD.
    if(label){name=label.name;subtitle=label.subtitle}
    emit(update?'area:subtitle':'area:entered',{id:'real_destination',name,subtitle,first:true,cue});
  },()=>G.player.pos.y-origin.y);
  const lanes=[];
  for(const [width,path] of paths)if(width>=2)for(const [x,z] of path){
    if(x< -490||x>330||z< -430||z>340)continue;
    lanes.push([x,z]);
  }
  function nearby(x,z){
    const target=[x,z];
    let nearest=null,best=100;
    for(const p of lanes){
      const d=distance(p,target);
      if(d<best&&!blocked(...p)){best=d;nearest=p}
    }
    if(best<100)return nearest;
    for(let r=0;r<70;r+=3)for(let i=0;i<16;i++){
      const p=[x+r*Math.cos(i*Math.PI/8),z+r*Math.sin(i*Math.PI/8)];
      if(!blocked(...p))return p;
    }
    return nearest||target;
  }
  // Keep the lawn viewpoint off the path. Only snap to a lane if it is obstructed.
  const glade=[gladeStart.x,gladeStart.z];
  const spawn=blocked(...glade)?nearby(...glade):glade;
  let far,base,lawn,lawnVisible,adventureWetness,previous;
  function faceCampus(){
    G.sys.player.teleport(origin.x+spawn[0],origin.z+spawn[1],gladeStart.yaw);
    G.cam.pitch=gladeStart.pitch;
  }
  // The pin is at the door. Keep arrival outside the threshold, facing in.
  function approach(entry){
    const {x,z,normal}=entry,dx=Math.sin(normal),dz=Math.cos(normal);
    for(let d=entry.approach||6;d>=2;d-=1){
      const a=x+dx*d,c=z+dz*d;
      if(blocked(a,c)||blocked(a+dz*.5,c-dx*.5)||blocked(a-dz*.5,c+dx*.5))continue;
      G.sys.player.teleport(origin.x+a,origin.z+c,normal+Math.PI);
      if(entry.pitch)G.cam.pitch=entry.pitch;
      return true;
    }
    return false;
  }
  function travel(x,z,entry){
    if(entry&&approach(entry))return;
    // Approach mapped landmarks from the outside and face the wall.
    const target=list.find(b=>Math.hypot(x-b.x,z-b.z)<1)??mapped.find(([,u,v,b])=>b?.rim&&Math.hypot(u-x,v-z)<.1)?.[3];
    if(target){
      if(target.entry&&approach(target.entry))return;
      const rim=target.rim[0],sides=[];
      for(let i=0;i<rim.length;i++){
        const [a,b]=rim[i],[c,d]=rim[(i+1)%rim.length],length=Math.hypot(a-c,b-d);
        if(length<4)continue;
        for(const sign of [-1,1]){
          const dx=sign*(b-d)/length,dz=sign*(c-a)/length;
          const u=(a+c)/2,v=(b+d)/2;
          if(!blocked(u-dx*.4,v-dz*.4)||blocked(u+dx,v+dz)||blocked(u+dx*3,v+dz*3))continue;
          let range=3;
          while(range<11&&!blocked(u+dx*(range+1),v+dz*(range+1)))range++;
          const entrance=target.front?.i===i;
          sides.push({length:length+(entrance?200:0),x:u+dx*range,z:v+dz*range,yaw:Math.atan2(-dx,-dz)});
        }
      }
      const front=sides.sort((a,b)=>b.length-a.length)[0];
      if(front){G.sys.player.teleport(origin.x+front.x,origin.z+front.z,front.yaw);return}
    }
    const [a,b]=nearby(x,z);
    G.sys.player.teleport(origin.x+a,origin.z+b,Math.atan2(x-a,z-b));
  }
  const transport=transit(frame,roads,origin,ground,blocked);
  const locals=neighborhood(frame,roads,ground,origin,blocked,false,list,root);
  const tower=list.find(b=>b.name==='The Campanile (Sather Tower)');
  const balance=slacklineSurface(district.slacklines,origin,frame);
  const bumps=pedestrianBumps();
  const campusCast=students(ground,origin,district.slacklines,root,tower,roads.autos,frame,district);
  const samples=sampleSites(root,origin,district,ground,reviewed);
  let flock,birdImport,birdRetry=0;
  function clearFlock(){flock?.clear();flock=null}
  // Ambient flight west of the Gilman picnic lawn. No invented catalog
  // record or journal credit. Local observations: https://chavezpark.org/park-news-7-3-24/
  const westernGull=[null,'Western gull',1.41,'gull'];
  function surfaceBirds(x,z){
    const p=G.player;
    const overSea=p.state==='swim'?!lake:p.state==='glide'&&Math.abs(p.pos.y-origin.y)<40&&
      oceanAt(p.pos.x,p.pos.z)&&!lake;
    let shore;
    if(!overSea&&p.state==='ground'&&!frame.home&&Math.abs(p.pos.y)<8){
      const [a,b]=frame.position(37.877423,-122.31057);
      if((x-a)**2+(z-b)**2<118**2){
        x=a;z=b;shore=westernGull;
      }
    }
    if(sea||seaRequest||(!overSea&&!shore)||p.ride||p.deck||(p.seat&&!shore)){
      if(flock)clearFlock();
      return;
    }
    if(!globalThis.DecompressionStream||G.time.now<birdRetry)return;
    if(!birdImport){
      birdImport=import('../../ocean/life/seabirds.js').then(m=>{birdImport=m}).catch(error=>{
        birdImport=null;birdRetry=G.time.now+30;console.warn('Seabirds unavailable',error);
      });
    }
    if(!birdImport.surfaceFlock)return;
    flock??=birdImport.surfaceFlock(T,root,matchMedia('(pointer:coarse)').matches||innerWidth<720,
      (u,v)=>swell(u,v,performance.now()*.001));
    flock.update(frame.coords(x,z),x,z,G.time.playSec,api.sky.night,api.climate.weather==='storm',shore,origin.y);
  }
  const waterTargets=waterContacts(origin,outer,visit=>flock?.subjects(visit));
  const wildlife=realWildlife(root,origin,waterTargets);
  const falcons=towerPeregrines(district.city,tower,origin);
  const parkLife=parks(root,frame,roads,ground,origin,blocked);
  const residentsHere=residents(frame,roads,ground,origin,blocked,locals,list.find(b=>b.name==='Soda Hall'));
  let history;
  function sample(brief=false){
    const [x,z]=toLocal(),[lat,lon]=frame.coords(x,z);
    const report=roads.coverage(x,z,frame.home?list:[],brief);
    if(!brief)report.authoredArt=art.nearbyDetails(x,z,180);
    report.pacing=G.sys.quality?.recentFrames;
    return {report,lat,lon};
  }
  function readCoverage(){
    const {report,lat,lon}=sample();
    history??=detailHistory();
    history.open(saveKey);
    history.save(report,lat,lon);
    return {...report,history:history.rows()};
  }
  let mapScene,landing,saveKey,returnPoint,nextSave=0,lastPosition='';
  let lastSafe,previewStart=false,previewFlight=null;
  function hotSnapshot(){
    const p=G.player;
    if(G.sys.real!==api||!returnPoint||G.sys.enteringWorld||G.mode!=='play'||G.menu||G.uiHold||
       G.combat.inCombat||G.dialogue.active||mallPending||interior.insideCafe()||interior.inside()||underground?.floor!==undefined||G.env.indoors||transport.riding||
       p.deck||p.seat||p.climb?.on||p.action||p.hitstunT>0||p.shape||G.cam.focus||
       !local(p.pos.x,p.pos.z))return null;
    const fly=p.state==='glide'&&!p.grounded,mounted=!!p.ride?.flight;
    if(p.ride&&!mounted)return null;
    if(fly){
      if(!G.sys.player.resumeFlight||(!mounted&&!G.quests.flags.flight))return null;
    }else if(p.state!=='swim'&&(!p.grounded||p.state!=='ground'))return null;
    const [x,z]=toLocal(),[lat,lon]=frame.coords(x,z),{yaw,pitch,dist}=G.cam;
    const altitude=fly?Math.max(0,p.pos.y-api.footHeight(p.pos.x,p.pos.z)):0;
    if(![lat,lon,altitude,yaw,pitch,dist].every(Number.isFinite)||Math.abs(lat)>85||
       Math.abs(lon)>180||altitude>20000)return null;
    if(fly&&altitude<=0)return null;
    return {lat,lon,altitude,feet:p.grounded?p.pos.y-origin.y:undefined,yaw:wrapAngle(yaw),pitch,dist,fly,mounted};
  }
  function resumePreview(h){
    // Restore the actual point, even above a blocked footprint. Never apply
    // street snapping, a landmark camera, or the original URL's look target.
    if(remote)frame.center(h.lat,h.lon,6000,6000);
    G.cam.pitch=h.pitch;G.cam.dist=h.dist;
    resumeAt(...frame.position(h.lat,h.lon),h);
  }
  function resumeAt(x,z,h){
    landing=null;
    outer.follow(x,z);
    reviewed.follow(x,z,true);
    const feet=!h.fly&&Number.isFinite(h.feet)?origin.y+h.feet:undefined;
    G.sys.player.teleport(origin.x+x,origin.z+z,h.yaw,undefined,feet);
    if(feet!==undefined)return;
    const readyToFly=!h.mounted||(
      G.sys.mount?.manage('winged_buffalo','ride')&&G.player.ride?.flight
    );
    if(h.fly&&readyToFly&&G.sys.player.resumeFlight(h.altitude)){
      previewFlight={x,z,until:performance.now()+10000};
      return;
    }
    // A changed build may no longer support the saved mount or flight.
    // Stay on the terrain and recover an open spot if the roof is solid.
    if(blocked(x,z)){
      const [a,b]=roads.nearestRoad(x,z,50,true)||nearby(x,z);
      G.sys.player.teleport(origin.x+a,origin.z+b,h.yaw);
    }
  }
  function armLanding(){
    if(!landing||frame.home||!G.player.grounded||G.player.state!=='ground')return;
    landing.waitUntil=performance.now()+22000;
    // Identity and upper bound only. The original terrain and block checks
    // still own waitUntil. Never extend it when the UI is interrupted.
    const owner=landing,journey=trip;
    landing.chart=Object.freeze({deadline:owner.waitUntil,get mapSettledHere(){
      // Ground and roads can be ready after correction ownership expires.
      // Only zero BEFORE the deadline proves the readiness branch ran.
      if(!owner.mapTrip||owner.waitUntil!==0||journey!==trip||landing||frame.home||
         performance.now()>=this.deadline)return false;
      const p=G.player;
      return p.state==='ground'&&Math.hypot(p.pos.x-origin.x-owner.x,p.pos.z-origin.z-owner.z)<.05;
    },get mapGradePending(){
      if(!owner.mapTrip||!owner.waitUntil||journey!==trip||frame.home||(landing&&landing!==owner))return false;
      const p=G.player,x=p.pos.x-origin.x,z=p.pos.z-origin.z;
      return p.state==='ground'&&Math.hypot(x-owner.x,z-owner.z)<.75&&!outer.landingReady(x,z);
    }});
    landing.firstFollow=true;
    // Scenery can stay pending after the title hands control to the player.
    landing.fromTitle=!!G.sys.enteringWorld;
  }
  function atLanding(){
    const p=G.player;
    return p.grounded&&p.state==='ground'&&!p.ride&&!p.deck&&!p.seat&&!p.climb?.on&&!p.moving&&
      Math.abs(p.vel.y)<.01&&Math.hypot(p.pos.x-origin.x-landing.x,p.pos.z-origin.z-landing.z)<.05;
  }
  function remember(){
    if(landing?.waitUntil)return;
    if(G.accountDeleted||G.sys.enteringWorld)return;
    if(interior.insideCafe()||interior.inside()||underground?.floor!==undefined)return;
    const player=G.player;
    if(!saveKey||G.sys.real!==api||!local(player.pos.x,player.pos.z)||G.mode==='dead')return;
    // An ordinary save has no storey. Keep the last pedestrian approach.
    if(interior.inTower)return;
    const [x,y]=toLocal(),[lat,lon]=frame.coords(x,y);
    if(!Number.isFinite(lat+lon+player.yaw)||Math.abs(lat)>85||Math.abs(lon)>180)return;
    // Reuse the existing location clock. Skip flight, streaming and menus.
    if(developerMap&&G.mode==='play'&&player.grounded&&!roads.pending&&!document.hidden){
      history??=detailHistory();
      history.schedule(saveKey,()=>developerMap&&G.sys.real===api&&G.mode==='play'&&G.player.grounded&&!document.hidden?sample(true):null);
    }
    const name=visits.nearbyName(x,y)||'';
    // Keep the Earth return point alongside the flight in the same
    // account-scoped save. A pending mesh must never replace a good fix.
    const space=G.sys.space?.checkpoint();
    if(G.sys.space&&!space)return;
    // x,y are the two map axes. Keep vertical position independent of both.
    const standing=player.grounded&&!player.seat&&!player.deck&&!player.ride&&!space;
    const feet=standing?player.pos.y-origin.y:undefined;
    const fly=!space&&player.state==='glide'&&!player.grounded&&(!player.ride||player.ride.flight);
    const altitude=fly?player.pos.y-api.footHeight(player.pos.x,player.pos.z):undefined;
    const mounted=fly&&!!player.ride;
    const key=[lat.toFixed(6),lon.toFixed(6),player.yaw.toFixed(2),feet?.toFixed(2),altitude?.toFixed(2),mounted,name,space&&JSON.stringify(space)].join(',');
    const pos={x,y,lat,lon,name,yaw:player.yaw,feet,altitude,mounted,at:Date.now(),space};
    if(player.grounded&&!player.seat&&!player.deck)lastSafe=pos;
    if(key===lastPosition)return true;
    G.world.lastVisit=pos;
    try{
      localStorage.setItem(saveKey,JSON.stringify(pos));
      lastPosition=key;
      return true;
    }catch{return false}
  }
  function restoreSpot(pos){
    if(!pos)return home();
    const yaw=Number.isFinite(pos.yaw)?pos.yaw:undefined;
    const fly=Number.isFinite(pos.altitude)&&pos.altitude>0&&pos.altitude<=20000;
    const resume=fly||Number.isFinite(pos.feet)?{feet:pos.feet,altitude:pos.altitude,fly,mounted:fly&&pos.mounted===true,yaw}:null;
    go(pos.lat,pos.lon,pos.name||'',true,yaw,undefined,undefined,resume&&{resume});
  }
  function onHidden(){if(document.hidden)remember()}
  function restore(destination,start=coordinates,link){
    saveKey=locationKey();
    previous=destination?.home?savedPosition(G.world.lastVisit):null;
    if(previous){
      if(!Number.isFinite(previous.yaw))previous.yaw=undefined;
      if(typeof previous.name!=='string')previous.name='';
      if(!Number.isFinite(previous.feet)&&!previous.altitude&&distance(frame.position(previous.lat,previous.lon),spawn)<.25)previous=null;
    }
    window.addEventListener('pagehide',remember);
    document.addEventListener('visibilitychange',onHidden);
    if(destination?.hot){
      resumePreview(destination.hot);
      return true;
    }
    if(destination){
      if(destination.home){if(!previous)return false;restoreSpot(previous);return true}
      mapTravel(false,...destination.loc,destination.title||destination.name,!!(destination.dive||destination.resume),
        destination.dive?Math.PI:destination.yaw,destination.region,destination.entry,destination.dive?{pitch:.25}:destination.view,destination.mall);
      if(landing?.oceanArrival&&destination.depth!==undefined)
        landing.oceanArrival=destination.depth>0?{depth:destination.depth}:false;
      return true;
    }
    if(start){
      // The cached district can predate this link. Reuse the live projection
      // when prepareLogin already placed it, never the first build's pin.
      if(frame.home&&Math.hypot(...frame.position(...start))>2500)frame.center(...start,6000,6000);
      const [x,z]=frame.position(...start);
      // A shared view already has an arrival height. Skip landmark framing
      // and use the same floor and flight checks as a saved position.
      if(link?.feet!==undefined||link?.altitude!==undefined){
        resumeAt(x,z,{feet:link.feet,altitude:link.altitude,fly:link.altitude>0});
        return true;
      }
      const stop=popularViewAt(start);
      const landmark=!stop&&!new URLSearchParams(location.search).has('look')&&reviewed.arrive(x,z);
      if(landmark){visits.announce(landmark,...toLocal());return true}
      // Never spawn in a wall. Point at the nearest surveyed frontage when available.
      const [u,v]=stop?walkLanding(x,z,stop.yaw):reviewed.eastArrival(x,z)??(blocked(x,z)?roads.nearestRoad(x,z,60)||nearby(x,z):[x,z]);
      // A raw start pin in the Quad should frame the landmark, not a side wall.
      const [fx,fz]=frame.position(37.427163,-122.170360);
      const center=frame.position(37.427487,-122.170262);
      const front=Math.hypot(u-center[0],v-center[1])<14?{m:fx,n:fz,name:'Main Quad',pitch:-.18}:roads.facing(u,v),near=!!front;
      // Coordinate links at an authored lookout should face its subject.
      const lookout=authored.find(p=>p.view.pitch!==undefined&&distance([u,v],frame.position(...p.loc))<5);
      let focus=stop?.look;
      const yaw=arrivalYaw(focus,u,v,stop?.yaw)??lookout?.yaw??(near?Math.atan2(front.m-u,front.n-v):G.player.yaw);
      G.sys.player.teleport(origin.x+u,origin.z+v,yaw);
      if(stop){G.cam.pitch=stop.view?.pitch??-.18;G.cam.dist=C.CAM_DIST}
      else if(lookout||near)G.cam.pitch=lookout?.view.pitch??front.pitch??(front.monumental?-.28:-.1);
      // A shared start link can frame its subject across the street.
      const look=new URLSearchParams(location.search).get('look')?.split(',').map(v=>v.trim()?Number(v):NaN);
      if(look?.length===2&&Math.abs(look[0])<=85&&Math.abs(look[1])<=180){
        const [tx,tz]=frame.position(...look);
        const range=Math.hypot(tx-u,tz-v);
        if(range>1&&range<1200){
          focus=look;
          G.cam.yaw=G.player.yaw=bridgeEastBearing(frame,look,u,v)??Math.atan2(tx-u,tz-v);
          const target=frame.home&&list.find(b=>Math.hypot(b.x-tx,b.z-tz)<6);
          // A link to a nearby person or door needs an eye-level view.
          // Keep the supplied bearing, including when it crosses ±π.
          const pose=authored.find(p=>Number.isFinite(p.view.pitch)&&
            Math.abs(wrapAngle(p.yaw-G.cam.yaw))<.1&&distance([u,v],frame.position(...p.loc))<1);
          const far=-Math.atan2(target?Math.min(32,target.height*.38):6,range);
          const t=Math.max(0,Math.min(1,(range-4)/16));
          // Preserve a matching Popular pitch, including rounded URLs.
          // A different look target keeps its own framing. Explicit heading
          // and tilt still take final precedence in faceLink.
          const same=stop&&Math.abs(wrapAngle(Math.atan2(tx-x,tz-z)-stop.yaw))<.005;
          G.cam.pitch=same?(stop.view?.pitch??-.18):pose?.view.pitch??(.03+(far-.03)*t*t*(3-2*t));
        }
      }
      armNeedleOverview(stop);
      visits.announce(stop?.name??lookout?.title??front?.name??null,u,v);
      landing={x:u,z:v,street:false,keepBearing:!!stop,focus:stop&&focus,bearing:G.player.yaw,floor:G.player.pos.y,rev:outer.revision,gen:roads.generation,until:performance.now()+15000};
      armLanding();
      return true;
    }
    return false;
  }
  // A missing optional detail should not block movement, networking or
  // the first World frame. Retry a failed renderer on the next district.
  const unavailable=new Set();
  function detail(name,fn){
    if(unavailable.has(name))return;
    try{return fn()}
    catch(err){
      if(!unavailable.size)emit('toast',{text:'Some scenery could not load. You can keep exploring.',kind:'warn'});
      unavailable.add(name);
      console.warn('[World] Optional renderer paused',name,err);
    }
  }
  function reset(shift){
    activities.clear();sports.clear();tours.clear();deerVisit.clear();dropzone.hide();
    warmProjection=null;
    visitCamera=null;api.inMonument=false;
    samples.reset();
    bumps.reset();balance.release();
    campusCast.resetBerth();
    clearPlant();
    unavailable.clear();
    if(G.sys.real===api)G.env.wetness=0;
    reviewed.clear();visits.reset();parkLife.reset();wildlife.reset();residentsHere.reset(shift);scenery.reset();climbers.reset();slopes.reset();ski.clear();transport.reset(shift);locals.reset();roads.reset();outer.reset();api.climate.reset();
    if(shift)api.aircraft.rebase(shift.dx,shift.dz);
    else api.aircraft.reset();
    landing=null;
  }
  function home(){leaveMall();interior.leave();lastSafe=null;frame.reset();reset();faceCampus();visits.announce('Memorial Glade',...toLocal());remember()}
  // A blocked sidewalk shouldn't send a scenic arrival to a different
  // building. Try close clear footing behind the camera first.
  function arrivalYaw(focus,x,z,fallback){
    if(!focus)return fallback;
    const east=bridgeEastBearing(frame,focus,x,z);
    if(east!=null)return east;
    const [tx,tz]=frame.position(...focus);
    return Math.hypot(tx-x,tz-z)>.05?Math.atan2(tx-x,tz-z):fallback;
  }
  function walkLanding(x,z,yaw){
    const east=reviewed.eastArrival(x,z);
    if(east)return east;
    if(!blocked(x,z))return [x,z];
    for(const r of [.8,1.6,3.2])for(let i=0;i<8;i++){
      const t=yaw+Math.PI+i*Math.PI/4;
      const a=x+r*Math.sin(t),b=z+r*Math.cos(t);
      if(!blocked(a,b)&&roads.surface(a,b)!=='water'&&Number.isFinite(ground(a,b)))return [a,b];
    }
    return roads.nearestRoad(x,z,50,true)||nearby(x,z);
  }
  // Keep a blocked arrival on the same side of the site, inside the
  // inspection radius. Recheck it when streamed solids replace previews.
  function artLanding(u,v,subject){
    const [a,b]=frame.position(...subject),scratch={};
    const bearing=Math.atan2(u-a,v-b);
    for(const r of [0,1.1,2.3,3.8,4.6]){
      for(let j=0;j<(r?12:1);j++){
        const t=bearing+(j%2?1:-1)*Math.ceil(j/2)*Math.PI/6;
        const x=u+Math.sin(t)*r,z=v+Math.cos(t)*r;
        if(blocked(x,z)||roads.surface(x,z)==='water')continue;
        const floor=ground(x,z);
        if(!Number.isFinite(floor)||G.sys.climb?.solids?.resolve(origin.x+x,origin.z+z,.43,origin.y+floor+.4,scratch).hit)continue;
        return [x,z,Math.atan2(a-x,b-z)];
      }
    }
    const [x,z]=nearby(u,v);
    return [x,z,Math.atan2(a-x,b-z)];
  }
  // At most twelve small canvases (about 1.2 MiB of pixels) per World session.
  // Copy the rendered frame once, after the camera settles, without another scene.
  const snapshots=[];
  function rememberView(loc){
    const start=performance.now(),{x,z}=G.player.pos;
    api.capturePreview=canvas=>{
      const elapsed=performance.now()-start;
      if(elapsed<1200||elapsed<4000&&roads.pending)return;
      api.capturePreview=null;
      if(G.mode!=='play'||document.hidden||!root.visible||!canvas.width||!canvas.height||
         Math.hypot(G.player.pos.x-x,G.player.pos.z-z)>24||locationKey()!==saveKey)return;
      try{
        const image=document.createElement('canvas');
        image.width=216;image.height=120;
        const scale=Math.max(image.width/canvas.width,image.height/canvas.height);
        const w=canvas.width*scale,h=canvas.height*scale;
        image.getContext('2d').drawImage(canvas,(image.width-w)/2,(image.height-h)/2,w,h);
        const old=snapshots.findIndex(q=>distance(q.loc,loc)<.00001);
        if(old>=0)snapshots.splice(old,1);
        snapshots.unshift({loc,image});
        if(snapshots.length>12)snapshots.pop();
      }catch{} // A missing canvas context must never interrupt play.
    };
  }
  // Only user trips need admission. Restore and return from space also use mapTravel.
  function requestTrip(fromMap,...args){
    const text=travelWait();
    if(text)return emit('toast',{text,kind:'warn'});
    const request={name:args[2],region:args[5]};
    // Count the confirmed choice before network admission. No previews or restores.
    if(fromMap)args[10]=cityStats.chooseTeleport?.(request.region);
    const finish=()=>request.finish?.();
    const arrive=()=>{
      try{
        mapTravel(fromMap,...args);
        const [lat,lon,name,,,,,,mall,banner]=args;
        const label=[banner?.title,banner?.location,banner?.detail].filter(Boolean).join(' · ');
        recordTeleport(lat,lon,label||name||mall?.name);
        cityStats.teleported?.();
      }finally{finish()}
    };
    if(fromMap)emit('map:preparing',request);
    if(G.sys.net?.live){
      const sent=G.sys.net.requestTravel(args[0],args[1],arrive,finish);
      if(!sent)finish();
      return sent;
    }
    if(!request.finish){arrive();traveled();return}
    // Let the browser paint before synchronous district setup. Do not delay
    // multiplayer move acknowledgements or outlive the originating world.
    const owner=trip;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(G.sys.real!==api||owner!==trip||G.mode!=='play'||G.sys.net?.live)return finish();
      arrive();
      traveled();
    }));
  }
  function mapTravel(fromMap,lat,lon,name,exact,yaw,region,entry,view,mall,banner,onCity){
    G.sys.space?.close();
    // A free pin keeps swimmers in their current layer. Named sites and
    // bottom walkers retain their authored or seabed arrival.
    const freePin=sea&&view?.droppedPin;
    if(view?.droppedPin)view=undefined;
    const depth=freePin&&!sea.walking?sea.depth:0;
    if(freePin){
      exact=true;
      yaw=G.cam.yaw;
      view={pitch:G.cam.pitch};
    }
    go(lat,lon,name,exact,yaw,region,entry,view,mall,banner,fromMap,onCity);
    if(landing&&!landing.mall&&!landing.art){
      const activity=view?.excursion;
      landing.oceanArrival=activity==='reef'?{helmet:true}:activity?false:depth>0?{depth}:true;
    }
  }
  let overview=null;
  function armNeedleOverview(stop){
    overview=stop?.areaId==='recent-space-needle'&&stop.view?.pitch===-.596?
      {at:toLocal(),yaw:stop.yaw}:null;
  }
  function needleOverview(cancel){
    if(!overview)return false;
    const [x,z]=toLocal();
    const here=Math.hypot(x-overview.at[0],z-overview.at[1])<=.5&&
      Math.abs(wrapAngle(G.cam.yaw-overview.yaw))<.01&&Math.abs(G.cam.pitch+.596)<.001;
    if(here&&G.player.moving&&!G.intent.lookY&&!G.intent.lookX)G.cam.pitch=-.08;
    if(cancel||!here)overview=null;
    return !!overview;
  }
  function go(lat,lon,name,exact=false,yaw,region,entry,view=false,mall,banner,fromMap=false,onCity){
    overview=null;
    leaveSea();
    leaveMall();
    interior.leave();
    lastSafe=null;
    const [x,z]=frame.position(lat,lon);
    const from=local(G.player.pos.x,G.player.pos.z)?toLocal():spawn;
    // Entering directly from the title, the distant adventure avatar is
    // unrelated to the centered login view. Keep that exact projection.
    const prepared=!frame.home&&!local(G.player.pos.x,G.player.pos.z)&&
      Math.hypot(x-6000,z-6000)<1e-6&&
      Math.hypot(loginView.x+.42-origin.x-x,loginView.z+.2-origin.z-z)<1e-6;
    if(!prepared&&distance([x,z],from)>=1500){
      frame.reset();
      if(Math.hypot(...frame.position(lat,lon))>2500)frame.center(lat,lon,6000,6000);
      reset();
    }
    const [u,v]=frame.position(lat,lon);
    if(frame.home&&!exact&&!entry)entry=interior.entrance(name);
    const landmark=!exact&&!entry&&reviewed.arrive(u,v);
    const stop=exact&&view&&Number.isFinite(yaw)&&popularViewAt([lat,lon],view);
    const scenic=!!stop&&stop.yaw===yaw&&stop.view===view;
    if(scenic){
      const [a,b]=walkLanding(u,v,yaw);
      yaw=arrivalYaw(stop.look,a,b,yaw);
      G.sys.player.teleport(origin.x+a,origin.z+b,yaw);
      G.cam.pitch=view.pitch??-.18;
      armNeedleOverview(stop);
      G.cam.dist=C.CAM_DIST;
    }else if(view?.tower&&frame.home){
      const d=towerDoor()??{x:-1.41,z:-4.94,normal:Math.PI+.268,approach:4.65};
      const s=Math.sin(d.normal),c=Math.cos(d.normal);
      const a=d.x+s*d.approach+c*.68,b=d.z+c*d.approach-s*.68;
      G.sys.player.teleport(origin.x+a,origin.z+b,d.normal+Math.PI);
    }
    else if(landmark){} // Already facing the landmark from its public viewpoint.
    else if(view?.art){
      const [a,b,heading]=artLanding(u,v,view.art);
      G.sys.player.teleport(origin.x+a,origin.z+b,heading);
    }else if(view?.resume){
      resumeAt(u,v,view.resume);
    }else if(exact&&!blocked(u,v))G.sys.player.teleport(origin.x+u,origin.z+v,yaw);
    else if(frame.home&&campusCast.arrive(name)){} // face the activity from its sideline
    else if(frame.home&&name==='Eucalyptus Grove')G.sys.player.teleport(origin.x-543,origin.z+65,-1.14);
    else travel(u,v,entry);
    if(view?.favorite){
      G.cam.yaw=G.player.yaw=yaw;
      G.cam.pitch=view.pitch;
      G.cam.dist=view.dist;
    }else if(view&&!view.resume&&!scenic){
      const glade=frame.home&&Math.hypot(u-gladeStart.x,v-gladeStart.z)<2;
      G.cam.pitch=glade?gladeStart.pitch:(view.pitch??-.18);
      if(glade)G.cam.yaw=G.player.yaw=gladeStart.yaw;
    }
    const [a,b]=toLocal();
    landing=view?.resume?null:{x:a,z:b,name,keepBearing:scenic,focus:scenic&&stop.look,bearing:yaw,art:view?.art,street:!landmark&&!exact&&!entry&&!frame.home,floor:G.player.pos.y,rev:outer.revision,gen:roads.generation,until:performance.now()+20000};
    if(view?.palmJump&&lat===palm[0]&&lon===palm[1]&&G.sys.player.startSkydive()){
      landing=null;
      G.cam.pitch=.58;
    }else if(scenic&&!mall&&!entry&&!view?.art)armLanding();
    // Give ordinary pins, search results and favorites the same post-draw
    // cover as scenic stops. Only armLanding owns foot and save corrections.
    if(fromMap&&landing&&!mall&&!G.sys.enteringWorld&&G.player.grounded&&G.player.state==='ground'){
      landing.mapTrip=true;
      landing.firstFollow=true;
      landing.chart??=Object.freeze({deadline:landing.until});
      // Foot correction may retire early. Keep checking the landing cell
      // independently until its support is stable across updates.
      mapScene={trip,deadline:landing.chart.deadline};
    }
    remember();
    api.musicTravel++;
    api.musicDestination=region?.musicDistrict
      ? {kind:'district',name:region.musicDistrict,city:region[0],lat,lon} : null;
    // Prime the destination locality before the globe paints. Known regions
    // resolve synchronously, dropped pins use the existing reverse lookup.
    visits.announce(landmark||name,a,b,region,true,landmark?undefined:banner,onCity);
    if(!view?.resume)emit('area:departed',{id:'Earth',lat,lon,name,fromMap,region});
    // Only explicit map travel changes position. Museum results are
    // pedestrian approaches. The physical door owns the rest of the visit.
    if(mall){api.capturePreview=null;void enterMall(mall,trip)}
    else rememberView([lat,lon]);
  }
  // Memorial Glade superstition. Only a continuous on-foot approach can
  // arm the trigger. Spawning or landing on the artwork remains silent.
  const seals=district.city.userData.gladeSeals;
  const art=artGuide(origin,frame,roads,seals,ground);
  let sealArmed=false,offSeal;
  function resetSeal(){sealArmed=false;balance.release()}
  function followSeals(x,z,grade){
    const p=G.player;
    if(!seals||!frame.home||G.mode!=='play'||!p.grounded||p.state!=='ground'||
       p.deck||p.seat||p.climb?.on||transport.riding||Math.abs(p.pos.y-grade)>.2){
      sealArmed=false;return;
    }
    for(const center of seals.centers){
      const d2=(x-center[0])**2+(z-center[1])**2;
      if(d2>1)continue;
      if(sealArmed&&d2<=seals.radius**2){
        sealArmed=false;
        if(p.moving)emit('toast',{text:"You'll never get a 4.0 ever again",kind:'info'});
      }
      return;
    }
    sealArmed=true;
  }
  // Reuse the district Play has prepared. The login camera needs scenery
  // only, without changing saves, gameplay physics or starting live services.
  const loginView = {
    x: origin.x + gladeStart.x - .42, z: origin.z + gladeStart.z - .2,
    yaw: gladeStart.yaw + Math.PI,
    locate(start){
      const owner=locationKey();
      // Play resolves the same coordinate link again during the title fade.
      // Respect the last draw's remaining cooldown only for that live view.
      let sameLink=start && this.start && start[0]===this.start[0] && start[1]===this.start[1] &&
        G.sys.enteringWorld && G.sys.loginView===this && root.parent===G.three.scene &&
        root.visible && !frame.home && this.owner===owner;
      this.start = start;
      this.owner = owner;
      // The cold remote build restores campus coordinates for setup but
      // retains its mounted streets, landmark and DEM. Consume only once.
      const warm=warmProjection;
      warmProjection=null;
      this.gradeUntil=performance.now()+5500;
      const saved = !start && savedPosition(getBootSave()?.world?.lastVisit);
      // Match teleport's standing height on raised floors. A link or a
      // different account must never inherit the previous portrait's height.
      const feet = Number.isFinite(saved?.feet) ? origin.y + saved.feet : undefined;
      this.savedFeet = feet > -60 && feet < 12000 ? feet : -Infinity;
      const coords = start || (saved && [saved.lat,saved.lon]);
      if (!frame.home && (!coords || distance(frame.position(...coords),[6000,6000]) > 1500)) {
        sameLink=false;
        frame.reset(); reset();
      }
      if (coords && frame.home && Math.hypot(...frame.position(...coords))>2500) {
        frame.center(...coords,6000,6000);
        if(!warm||this.owner!==warm.owner||warm.ox!==frame.ox||
           warm.oz!==frame.oz||warm.span!==frame.span)reset();
      }
      const [x,z] = coords ? frame.position(...coords) : [gladeStart.x,gladeStart.z];
      if(!sameLink||frame.home||this.x!==origin.x+x-.42||this.z!==origin.z+z-.2)this.nextDraw=0;
      this.glade = frame.home && Math.hypot(x-gladeStart.x,z-gladeStart.z)<3;
      this.towerYaw = Math.atan2(-x,-z) + Math.PI;
      this.x = origin.x + x - .42;
      this.z = origin.z + z - .2;
      this.yaw = (Number.isFinite(saved?.yaw) ? saved.yaw : gladeStart.yaw) + Math.PI;
    },
    show(){
      if (G.sys.real) return false;
      if (this.owner !== locationKey()) this.locate(this.start);
      // The preview is stationary. Let streaming progress at a lower cadence
      // without redoing district visibility and grass work on every animation frame.
      const now = performance.now();
      const x=this.x+.42-origin.x,z=this.z+.2-origin.z;
      if (root.parent && now < this.nextDraw) {
        this.y = this.floorHeight(x,z);
        return true;
      }
      const meter=G.sys.guestFrameCosts?.timingArrivals?G.sys.guestFrameCosts:null;
      if (!root.parent) G.three.scene.add(root);
      root.visible = true;
      if (!frame.home || Math.hypot(x,z)>500) {
        outer.follow(x,z);
        // Roads is nested within Login prep, as in the gameplay road breakdown.
        const followStart=meter?performance.now():0;
        meter?.beginRoad?.(followStart);
        roads.follow(x,z,outer.revision,0,meter?.endRoad,null,
          !frame.home&&now<this.gradeUntil&&!outer.landingReady(x,z));
        if(meter){
          const followEnd=performance.now();
          meter.endRoad?.(18,followEnd);
          meter.roadMs+=followEnd-followStart;
        }
        reviewed.follow(x,z,true);
      }
      this.sky = sky(x,z);
      // Reuse the district's forecast and its normal request cooldown. Never
      // start weather requests before the player confirms the Play prompt.
      this.climate = api.climate;
      if (confirmed()) this.climate.follow(x,z);
      eye.position.set(x, this.floorHeight(x,z)-origin.y+1.4, z);
      eye.grassRadius = getLook()?.stats.grassRadius;
      const prep=meter?performance.now():0;
      if(meter)meter.titlePrep+=prep-now;
      showGround(eye,true,0,x,z,meter);
      // Scenery can install a walkable surface during this draw. Sample it
      // before the camera, character and companion share the new pose.
      this.y = this.floorHeight(x,z);
      // A slow stationary preview may already have consumed the whole
      // interval. Leave time to draw and respond before advancing again.
      const end=performance.now();
      this.nextDraw = (end-now>=240?end:now) + 240;
      return true;
    },
    // The preview district is not yet registered with the gameplay camera.
    // Check the actual streamed walls from chest to lens, including thin panels.
    portraitLens(yaw, distance, side, chest, lens) {
      const x=this.x+.42, z=this.z+.2, y=this.y;
      const radius=Math.hypot(distance,side);
      const walls=[];
      district.climb.near(x,z,radius+.25,q=>{
        if (q.kind!=='folk' && q.kind!=='plant' && q.lo<=y+Math.max(chest,lens)+.35 &&
            q.top>y+Math.min(chest,lens)-.25) walls.push(q);
      });
      if (!walls.length) return {offset:0, scale:1};
      const steps=Math.ceil(radius/.18);
      let best=0, farthest=0;
      for (const turn of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6]) {
        const offset=turn*Math.PI/6, a=yaw+offset;
        const dx=Math.sin(a)*distance-Math.cos(a)*side;
        const dz=Math.cos(a)*distance+Math.sin(a)*side;
        let i=2;
        for (;i<=steps;i++) {
          const t=i/steps, h=y+chest+(lens-chest)*t;
          if(walls.some(q=>overlapsColumn(q,x+dx*t,z+dz*t,.16,h-.25,h+.35))) break;
        }
        if (i>steps) return {offset, scale:1};
        if (i>farthest) {farthest=i;best=offset;}
      }
      // In a small room even the best angle may hit a wall. Bring the
      // lens in front of it, and let the camera widen to keep the same framing.
      return {offset:best, scale:Math.max(.65/radius,(farthest-1)/steps)};
    },
    floorHeight(x,z){
      // The rendered pavement sits above the walking grade. Its height
      // query returns -Infinity outside a painted road or path.
      const grade = ground(x,z,true);
      const road = roads.belowSurface ? -Infinity : district.roadHeight(x,z);
      return Math.max(this.savedFeet, origin.y + Math.max(grade,road));
    },
    hide(){
      if (!G.sys.real && root.parent) root.removeFromParent();
    },
  };
  // Main Stacks west switchback, stacksSurface.js survey vertex 13.
  // A half-metre collar catches a toe crossing the side of the landing.
  // The buried Gardner floors share this XZ and own their own supports.
  const westTurn=list.some(b=>b.steps?.stacksTerrace);
  function stairFooting(x,z){
    if(!westTurn||!frame.home)return false;
    const a=x-origin.x+116.6,b=z-origin.z+84.6;
    if(a<1||a>11||b<10||b>25)return false;
    const u=.96*a-.28*b,v=.28*a+.96*b;
    return u>=-1.86&&u<=4.06&&v>=12.7&&v<=24.3&&
      !G.player.ride&&!G.player.deck&&!G.player.climb?.on&&!interior.inside()&&
      underground?.floor===undefined;
  }
  // Gardner terrace contacts live in the city grid. Collect once per
  // boom, deduplicating slabs that span several cells. The terrain ray
  // sees the underlying grade and can miss the raised tread caps.
  const stairSurfaces=new Set();
  function collectStairSurface(q){
    if(q.kind==='smooth'&&q.noGrip&&q.hx>.4&&q.hz>.15)stairSurfaces.add(q);
    else if(q.kind==='wall'&&q.hz>1&&q.hx<.2)stairSurfaces.add(q);
  }
  function stairCameraLimit(x,y,z,dx,dy,dz,dist){
    const store=district.city.userData.climb;
    if(!store||dist<=.32)return dist;
    // The lower recess wall and the upper flight share their west face
    // at u=1.14. A player .4 m away can put the normal .6 m boom through
    // the .18 m wall. Only check a ray approaching it from the lower side.
    const u=.96*(x-origin.x+116.6)-.28*(z-origin.z+84.6),du=.96*dx-.28*dz;
    const side=u<1.14&&du>1e-5?(1.14-u)/du:Infinity;
    if(dist<=.6&&side>dist+.16)return dist;
    const half=dist*.5;
    stairSurfaces.clear();
    const mx=x+dx*half,mz=z+dz*half,radius=half*Math.hypot(dx,dz)+.16;
    store.near(mx,mz,radius,collectStairSurface);
    if(side<=dist+.16){
      const sx=x+dx*side,sz=z+dz*side,h=y+dy*side;
      const v=.28*(sx-origin.x+116.6)+.96*(sz-origin.z+84.6);
      if(v>=13.2&&v<=20.6)for(const q of stairSurfaces){
        // Check the actual height at the crossing. No imaginary barrier
        // above the descending flight. Include the 67 mm door trim.
        if(overlapsColumn(q,sx,sz,.075,h-.18,h+.14)){
          dist=Math.min(dist,Math.max(.32,side-.16));
          break;
        }
      }
    }
    if(dist<=.6)return dist;
    // Allow for the lower near plane and the difference between the
    // visible treads and their continuous support. Keep thin rails on
    // the regular boom policy. Only shorten the existing camera limit.
    let limit=dist;
    for(const q of stairSurfaces){
      if(q.kind==='wall')continue;
      if(q.top<=y+Math.min(0,dy*limit)-.36||q.lo>y+Math.max(0,dy*limit)+.2)continue;
      if(!covers(q,mx,mz,radius))continue;
      const steps=Math.ceil((limit-.6)/.16);
      for(let i=0;i<=steps;i++){
        const t=Math.min(.6+i*.16,limit),h=y+dy*t;
        if(overlapsColumn(q,x+dx*t,z+dz*t,.16,h-.36,h+.2)){
          limit=Math.max(.6,t-.25);
          if(limit===.6)return limit;
          break;
        }
      }
    }
    return limit;
  }
  function activate(){
    warmProjection=null;
    far=TERRAIN.far;base=G.sys.world;adventureWetness=G.env.wetness;G.env.wetness=0;
    G.sys.real=api;
    root.userData.eshlemanNight=district.lighting.night;
    campusCast.activate();
    offSeal=on('player:teleport',()=>{activities.clear();sports.clear();tours.clear();ski.stop();roads.leavePassage();clearFlock();waterTargets.clear();leaveSea();waterUntil=wading=0;resetSeal()});
    G.sys.climb.addSource(district.climb);
    TERRAIN.far={...far,
      heightAt(x,z){
        if(!local(x,z))return far.heightAt(x,z);
        // World clears indoor shelter on biome ticks. Renew it during the
        // player's ground query, before mounts and roaming pets can respawn.
        if(underground?.floor!==undefined||interior.sheltered)G.env.indoors=true;
        return (indoorFloor(x,z,true)??ground(x-origin.x,z-origin.z))+origin.y;
      },
      open:(x,z,pad)=>local(x,z)||far.open(x,z,pad),
      keep(x,z,o){if(!local(x,z))return far.keep(x,z,o);o.x=x;o.z=z;return o}
    };
    G.sys.world={...base,get indoorCamera(){return roads.inPassage||interior.sheltered||interior.thresholdCamera||!!visitCamera},
    cameraLimit(...args){return visitCamera?visitCamera(...args):interior.cameraLimit(...args)},
    resolveCircle(x,z,r,out={},feet,walking){
      if(!local(x,z))return base.resolveCircle(x,z,r,out,feet);
      if(Number.isFinite(feet)){
        const p=G.player.pos;
        const from=feet===p.y+G.player.stepUp&&Math.hypot(p.x-x,p.z-z)<8?p:undefined;
        if(from&&(roads.inPassage||walking&&G.player.grounded&&!G.player.deck&&!G.player.ride&&
          !interior.sheltered&&underground?.floor===undefined)){
          if(roads.tunnelMove(p.x-origin.x,p.z-origin.z,p.y-origin.y,x-origin.x,z-origin.z,r,out)){
            out.x+=origin.x;out.z+=origin.z;
            return out;
          }
        }
        if(from&&frame.iceRidge?.resolve(x-origin.x,z-origin.z,r,feet-origin.y,out)){
          out.x+=origin.x;out.z+=origin.z;return out;
        }
        if(from&&interior.resolveWalk(from,x,z,r,feet,out,walking))return out;
        if(from&&G.player.grounded)for(const visit of monumentVisits()){
          if(visit.resolveWalk?.(from,x,z,r,out))return out;
        }
        if(from&&walking){
          // Match the room sweep for long frames and thin street barriers.
          const dx=x-p.x,dz=z-p.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.09));
          const start={x:p.x,z:p.z};
          const guard=stairFooting(p.x,p.z)||stairFooting(x,z);
          let hit=false,support=p.y;
          for(let i=0;i<n;i++){
            G.sys.climb.solids.resolve(start.x+dx/n,start.z+dz/n,r,feet,out,start,true);
            hit=hit||out.hit;
            if(out.x===start.x&&out.z===start.z)break;
            if(guard){
              // One 9 cm horizontal slice can cross at most one riser.
              // Compare successive supports, not the whole dash to one step.
              const next=origin.y+ground(out.x-origin.x,out.z-origin.z);
              if(next>support+.23){
                out.x=start.x;out.z=start.z;hit=true;
                break;
              }
              support=next;
            }
            start.x=out.x;start.z=out.z;
          }
          out.hit=hit;
          return out;
        }
        G.sys.climb.solids.resolve(x,z,r,feet,out,from);
        // Airborne feet can land from above. A higher flight beside them
        // is a side contact, including the terrain climb's forward probe.
        if(from&&(stairFooting(p.x,p.z)||stairFooting(out.x,out.z))&&
           origin.y+ground(out.x-origin.x,out.z-origin.z)>Math.min(feet,p.y+.23)){
          out.x=p.x;out.z=p.z;out.hit=true;
        }
        return out;
      }
      return G.sys.climb.solids.resolve(x,z,r,(indoorFloor(x,z)??ground(x-origin.x,z-origin.z))+origin.y+.2,out);
    }};
    G.three.scene.add(root);
    lawn=G.three.scene.children.find(o=>o.name==='lk-grass');
    if(lawn){lawnVisible=lawn.visible;lawn.visible=false}
  }
  function deactivate(){
    activities.clear();sports.clear();tours.clear();deerVisit.clear();dropzone.hide();
    ski.clear();
    const skiIndex=G.interactables.indexOf(ski.post);
    if(skiIndex>=0)G.interactables.splice(skiIndex,1);
    balance.release();
    if(G.sys.real!==api)return;
    residentsHere.host(null);residentsHere.seatSurvey(null);clearFlock();leaveSea();waterUntil=0;
    const seaIndex=G.interactables.indexOf(divePost);
    if(seaIndex>=0)G.interactables.splice(seaIndex,1);
    try{remember()}finally{
      offSeal?.();offSeal=null;resetSeal();
      lastSafe=null;api.altitude=0;api.capturePreview=null;snapshots.length=0;
      window.removeEventListener('pagehide',remember);
      document.removeEventListener('visibilitychange',onHidden);
      // Optional cleanup must never leave Dream Land using geographic terrain.
      detail('campus exit',()=>campusCast.deactivate());
      samples.reset();
      detail('wildlife exit',()=>{locals.reset();wildlife.stop()});
      clearPlant();
      const plantIndex=G.interactables.indexOf(plantPost);
      if(plantIndex>=0)G.interactables.splice(plantIndex,1);
      ++trip;mallPending=false;
      detail('underground exit',()=>underground?.deactivate());
      underground=null;
      G.sys.real=null;G.sys.world=base;TERRAIN.far=far;G.env.wetness=adventureWetness;
      slopes.reset();
      art.deactivate();
      interior.deactivate();
      const sources=G.sys.climb.solids.sources,i=sources.indexOf(district.climb);
      if(i>=0)sources.splice(i,1);
      root.removeFromParent();
      if(lawn)lawn.visible=lawnVisible;
      api.returnSky=api.returnQuest=null;
      if(campus)campus.width=campus.height=0;
      if(streetMap)streetMap.layer.width=streetMap.layer.height=0;
      returnPoint=saveKey=coordinates=campus=streetMap=null;nextSave=0;lastPosition='';
      detail('transport exit',()=>transport.deactivate());
      frame.reset();reset();
    }
  }
  let entryFrame;
  function enter(destination,checkpoint,returnSky,link){
    entryFrame=G.time.frame;
    // A new Earth entry can resume in the same city as the last one.
    cityStats.teleported?.();
    visits.beginMusic();
    previewStart=!!destination?.hot;previewFlight=null;
    api.returnSky=returnSky;
    returnPoint=checkpoint;
    // game:start rebuilds the interaction list before Real World enters.
    transport.activate();
    interior.activate();
    art.activate();
    // Preserve the default view, but emit only one teleport for a saved
    // position or coordinate link. Avoid spawning followers at the Glade first.
    G.cam.pitch=gladeStart.pitch;
    G.player.yaw=G.cam.yaw=gladeStart.yaw;
    api.returnQuest=G.quests.tracked;
    G.sys.quests.trackQuest(null);
    // Use the game-created NPCs so talk, shops and quest actions stay native.
    roads.campusLanes=lanes;
    seatLucas();
    const rachel=G.npcs.find(n=>n.id==='rachel');
    if(rachel){
      const x=origin.x-154.8,z=origin.z-56,y=ground(-154.8,-56)+origin.y;
      rachel.def={...rachel.def,yaw:-2.85,localGuide:true};
      Object.assign(rachel,{x,y,z,yaw:rachel.def.yaw});
      Object.assign(rachel._it,{x,y,z});
      rachel.humanoid?.root.position.set(x,y,z);
    }
    if(!restore(destination,link?.loc,link)){
      faceCampus();
      visits.announce('Memorial Glade',...toLocal());
    }
    if(link&&link.kind!=='space'){
      faceLink(link,G,C);
      if(landing&&link.heading!==undefined)landing.focus=null;
    }
    if(!api.capturePreview&&!destination?.mall)rememberView(frame.coords(...toLocal()));
    wildlife.start(saveKey);
    clearPlant();
    if(!G.interactables.includes(ski.post))G.interactables.push(ski.post);
    if(!G.interactables.includes(divePost))G.interactables.push(divePost);
    if(!G.interactables.includes(plantPost))G.interactables.push(plantPost);
    update();
    G.sys.net?.enterMap();
  }
  const animalTag={name:"Fox squirrel"},treeTag={};
  let scanTrees=0;
  const plantPost={id:'world_plant',kind:'plant',prompt:'Examine',enabled:false,auto:false,use(){
    const p=G.player.pos;
    if(!this.enabled||G.sys.real!==api||G.mode!=='play'||G.uiHold||G.player.state!=='ground'||
      Math.abs(p.y-this.y)>2||Math.hypot(p.x-this.x,p.z-this.z)>C.INTERACT_RANGE+this.radius)return false;
    const added=recordPlant(this.label,this.form,this.catalog);
    clearPlant();
    return added;
  }};
  function clearPlant(){
    plantPost.enabled=false;api.tree=null;scanTrees=0;
    if(G.focus===plantPost)G.focus=null;
  }
  function scanPlants(){
    if(G.time.now<scanTrees)return;
    plantPost.enabled=false;api.tree=null;
    scanTrees=G.time.now+.19;
    const p=G.player.pos;
    let nearest=6.5,action=Infinity;
    function consider(q){
      if(!q.tree||Math.abs(p.y-q.base)>2)return;
      const d=Math.hypot(q.x-p.x,q.z-p.z);
      if(d<nearest){
        nearest=d;api.tree=treeTag;
        treeTag.x=q.x;treeTag.y=q.base+(q.low ? .8 : 1.53);treeTag.z=q.z;treeTag.name=q.tree;
      }
      if(d-q.r>=action||d>C.INTERACT_RANGE+q.r)return;
      action=d-q.r;
      Object.assign(plantPost,{x:q.x,y:q.base,z:q.z,radius:q.r,label:q.tree,form:q.form,catalog:q.catalog,enabled:true});
    }
    district.climb.near(p.x,p.z,6.5,consider);
    district.city.userData.understory?.near(p.x,p.z,6.5,consider);
    roads.nearPlants(p.x,p.z,6.5,consider);
    locals.nearPlants(consider);
    if(!plantPost.enabled&&G.focus===plantPost)G.focus=null;
  }
  const arrivalPlan=()=>api.indoorMap;
  const eye={position:new T.Vector3()};
  function update(){
    const worldMark=G.sys.guestFrameCosts?.worldMark;
    ski.update();
    swimActions();
    // The full-page atlas is independent of the paused 3D scene.
    if(G.mode==='menu'&&G.menu==='map')return;
    const [x,z]=toLocal();
    visitCamera=null;
    if(underground?.update(x,z)){residentsHere.host(null);samples.reset();clearPlant();art.hide();landing=null;api.altitude=0;return;}
    tours.update(x,z);
    if(tours.riding)landing=null;
    if(!frame.home){
      deerVisit.update(x,z);
      dropzone.update(x,z,outer.revision);
    }
    worldMark?.('monuments');
    const avatar=G.player.pos;
    for(const visit of monumentVisits())visit.update?.(avatar.x,avatar.z,avatar.y);
    const monument=monumentMap(true),inMonument=api.inMonument=!!monument;
    if(inMonument)G.env.indoors=true;
    if(roads.inPassage)G.env.indoors=true;
    worldMark?.('interior');
    const insideRoom=roads.inPassage||interior.update(x,z)||inMonument;
    if(interior.activeDoor)landing=null;
    root.visible=local(G.player.pos.x,G.player.pos.z);
    if(!root.visible){residentsHere.host(null);samples.reset();clearPlant();art.hide();return}
    worldMark?.('save');
    if(performance.now()>=nextSave){remember();nextSave=performance.now()+2000}
    worldMark?.('reviewed');
    reviewed.follow(x,z,!!landing?.firstFollow);
    if(landing?.firstFollow)landing.firstFollow=false;
    worldMark?.('surface');
    const oldGround=origin.y+(interior.surface(G.player.pos.x,G.player.pos.z)??ground(x,z,true));
    followSeals(x,z,oldGround);
    worldMark?.('art');
    detail("artwork",()=>{
      // Only a mounted gallery on the player's actual floor can offer a work.
      const gallery=!monument&&!roads.inPassage&&!transport.riding&&!interior.inTower
        ?roads.campusFloor?.(x,z,avatar.y-origin.y,true):null;
      art.follow(x,z,insideRoom||!!gallery||transport.riding||interior.inTower,
        insideRoom?interior.indoorArt:null,monument?.exhibit??gallery?.exhibit);
    });
    const altitude=Math.max(0,G.player.pos.y-oldGround);
    api.altitude=altitude;
    worldMark?.('climate');
    detail("weather",()=>api.climate.follow(x,z));
    worldMark?.('equipment');
    detail("Equipment",()=>activities.update(x,z,insideRoom||transport.riding||inMonument,instrumentAt(x,z,altitude)));
    worldMark?.('sports');
    detail("Glade sports",()=>sports.update(x,z,activities.busy||insideRoom||transport.riding||inMonument));
    worldMark?.('ski');
    detail("ski area",()=>slopes.follow(x,z,api.climate,insideRoom||transport.riding));
    worldMark?.('aircraft');
    if(G.mode==='play')detail("aircraft",()=>api.aircraft.follow(x,z,G.three.camera,outer.revision));
    worldMark?.('sky');
    api.sky=sky(x,z);
    // Keep terrain and station exits streamed, but suspend street life
    // while the rail cabin and camera are inside a tunnel.
    const belowStreet=G.player.deck?.cabin&&G.player.deck.inTunnel;
    roads.traffic.paused=G.mode!=='play'||!!belowStreet;
    const feetBeforeTerrain=G.player.pos.y;
    worldMark?.('terrain');
    const landStart=performance.now(),revision=outer.revision;
    outer.follow(x,z,!!(landing?.mapTrip&&landing.waitUntil&&atLanding()));
    if(landing?.waitUntil&&(insideRoom||transport.riding||!atLanding()))landing=null;
    const placed=landing?.waitUntil&&reviewed.syncLanding();
    // A late elevation tile can replace the 96 m placeholder in one frame.
    // Move only feet supported by the previous ground, even if the player
    // already walked past the arrival radius. Never cancel a jump or fall.
    if(previewFlight){
      const p=G.player;
      if(p.state!=='glide'||performance.now()>previewFlight.until||
         Math.hypot(x-previewFlight.x,z-previewFlight.z)>4)previewFlight=null;
      else if(revision!==outer.revision){
        // Keep the restored clearance if a streamed elevation replaces
        // placeholder terrain while the pilot is still hovering at spawn.
        const delta=Math.max(0,origin.y+ground(x,z,true))-Math.max(0,oldGround);
        if(Number.isFinite(delta))p.pos.y=p.fallStart=p.pos.y+delta;
      }
    }
    if(!insideRoom&&revision!==outer.revision){
      const p=G.player;
      if(p.grounded&&!p.ride&&!p.deck&&!p.seat&&!p.climb?.on&&Math.abs(p.pos.y-oldGround)<.15){
        const y=origin.y+ground(x,z,true);
        if(Number.isFinite(y)&&Math.abs(y-oldGround)>.01)p.pos.y=p.fallStart=y;
      }
    }
    recordCost('terrain',landStart);
    worldMark?.('arrival');
    const roadStart=performance.now();
    const meter=G.sys.guestFrameCosts?.timingArrivals?G.sys.guestFrameCosts:null;
    const priorIndex=meter?.indexMs;
    // Arrival banners depend on map names, not successful 3D decoration.
    if(G.mode==='play')detail("places",()=>visits.follow(x,z,altitude>=75,
      monument?.building==='cal-eshleman'?monument.name:interior.roomName,insideRoom,arrivalPlan));
    if(meter&&G.mode==='play'){
      meter.visitMs+=performance.now()-roadStart;
      meter.visitIndexMs+=meter.indexMs-priorIndex;
    }
    const beforeBlocks=roads.generation;
    const arrivalFeet=G.player.pos.y;
    worldMark?.('roads');
    const followStart=meter?performance.now():0;
    meter?.beginRoad?.(followStart);
    const deferBake=!!landing?.waitUntil&&performance.now()<landing.waitUntil&&!outer.landingReady(x,z);
    roads.follow(x,z,outer.revision,altitude,meter?.endRoad,
      G.player.state==='glide'||G.player.ride?.car?G.player.vel:null,deferBake,!!G.player.ride?.car);
    if(meter){
      const end=performance.now();
      meter.endRoad?.(18,end);
      meter.roadMs+=end-followStart;
    }
    worldMark?.('landing');
    // A rebuilt street can replace its old slab after the DEM update.
    // Retain existing foot contact only at a stationary arrival, never
    // while stepping off a ledge, jumping, riding or already falling.
    if(beforeBlocks!==roads.generation&&landing&&!insideRoom&&!transport.riding&&
       !landing.mall&&!landing.art&&!landing.oceanArrival&&performance.now()<=landing.until&&
       Math.hypot(x-landing.x,z-landing.z)<.05){
      const p=G.player;
      if(p.grounded&&!p.ride&&!p.deck&&!p.seat&&!p.climb?.on&&!p.moving&&
         Math.abs(p.vel.y)<.1&&Math.abs(p.pos.y-arrivalFeet)<.01&&
         Math.abs(feetBeforeTerrain-oldGround)<.15){
        const y=origin.y+ground(x,z,true);
        if(Number.isFinite(y)&&Math.abs(y-arrivalFeet)>.01)p.pos.y=p.fallStart=landing.floor=y;
      }
    }
    if(landing?.waitUntil){
      const p=G.player,y=origin.y+ground(x,z,true);
      if(Number.isFinite(y)&&atLanding()){
        p.pos.y=p.fallStart=landing.floor=y;
        p.vel.y=p.airTime=0;
      }
      if(performance.now()>=landing.waitUntil||
         placed&&outer.landingReady(x,z)&&roads.landingReady(x,z,outer.revision)){
        landing.waitUntil=0;
        nextSave=0;
      }
    }
    recordCost('streets',roadStart);
    worldMark?.('materials');
    detail('materials',()=>samples.follow(x,z,insideRoom||transport.riding||altitude>12||G.player.seat));
    const lifeStart=performance.now();
    worldMark?.('lights');
    district.lighting.follow(district.city,x,z,roads.generation,G.env.night);
    worldMark?.('hill');
    hill.follow(x,z,outer.revision);
    if(frame.home&&G.mode==='play'&&G.player.grounded&&!G.player.climb?.on){
      if(!G.world.earnedTitles?.big_c&&(x-hill.x)**2+(z-hill.z)**2<=12**2&&altitude<1.1)
        emit('world:viewpoint',{id:'big_c'});
      if(tower&&!G.world.earnedTitles?.tower_watch&&x*x+z*z<6.4**2&&Math.abs(G.player.pos.y-origin.y-tower.base-61)<.6)
        emit('world:viewpoint',{id:'tower_watch'});
    }
    worldMark?.('birds');
    surfaceBirds(x,z);
    wildlife.begin();
    if(!belowStreet&&altitude<55){
      worldMark?.('scenery');
      detail("scenery",()=>scenery.follow(x,z,outer.revision));
      climbers.follow(x,z);
      worldMark?.('wildlife');
      detail("local wildlife",()=>locals.follow(x,z));
      const squirrel=detail("campus wildlife",()=>district.wildlife(x,z,G.time.now,frame.home));
      const nearbyWildlife=squirrel&&(!locals.animal||
        (squirrel.labelX-x)**2+(squirrel.labelZ-z)**2<(locals.animal.labelX-x)**2+(locals.animal.labelZ-z)**2)?squirrel:locals.animal;
      worldMark?.('pets');
      const companion=detail("companions",()=>pets(x,z,G.time.now,frame.home));
      const animal=companion||nearbyWildlife;
      api.animal=animal?animalTag:null;
      if(animal) {
        animalTag.individual=!!companion;
        animalTag.name=animal.name?.trim()||animal.speciesName||animal.contact?.k?.name||animal.taxon||
          (animal===squirrel?'Fox squirrel':animal.speciesId||'');
        animalTag.x=animal.labelX+origin.x;animalTag.y=animal.labelY+origin.y;animalTag.z=animal.labelZ+origin.z;
        if(companion)wildlife.sighting(animalTag,false,companion);
      }
      worldMark?.('plants');
      if(insideRoom||transport.riding||G.player.seat||G.player.state!=='ground')clearPlant();
      else scanPlants();
    }else{locals.hideFlights?.();api.animal=null;clearPlant()}
    // Flying wildlife remains active above the ground fauna cutoff, including on the observation deck.
    worldMark?.('falcons');
    const falcon=detail("peregrines",()=>falcons(x,G.player.pos.y-origin.y,z,G.time.now,frame.home?api.sky.night:1));
    if(falcon){api.animal=falcon;wildlife.sighting(falcon,true)}
    worldMark?.('transport');
    transport.follow(x,z);
    if(transport.riding||G.player.seat?.bench||G.player.seat?.skiLift)landing=null;
    if(!belowStreet&&altitude<75){
      worldMark?.('residents');
      detail("residents",()=>residentsHere.follow(x,z,art.visitorSites));
      worldMark?.('parks');
      detail("parks",()=>parkLife.follow(x,z));
      worldMark?.('students');
      detail("students",()=>campusCast.follow(x,z));
    }
    worldMark?.('host');
    residentsHere.host(inMonument||transport.riding||altitude>2&&!insideRoom?null:
      insideRoom?interior.surveyRoom??null:false,x,z);
    if(wildlife.end(insideRoom))divePost.enabled=false;
    worldMark?.('recenter');
    recordCost('local activity',lifeStart);
    if(landing){
      if((!landing.waitUntil&&performance.now()>landing.until)||Math.hypot(x-landing.x,z-landing.z)>4)landing=null;
      else if(landing.mall){
        // Only adjust the arrival point while still at the door. Never snap
        // a walking player back to the curb as new city blocks stream in.
        const p=G.player;
        if(!p.grounded||p.ride||p.deck||p.seat||p.climb?.on||Math.hypot(x-landing.x,z-landing.z)>.75)landing=null;
        else if(landing.gen!==roads.generation){
          landing.gen=roads.generation;
          const point=underground.streetPoint(x,z);
          if(point&&(point[0]!==x||point[1]!==z)){
            G.sys.player.teleport(origin.x+point[0],origin.z+point[1],p.yaw);
            remember();
            landing=null;
          }
        }
      }
      else if(landing.art&&(landing.rev!==outer.revision||landing.gen!==roads.generation)){
        const p=G.player;
        if(p.ride||p.deck||p.seat||p.climb?.on||Math.hypot(landing.x-x,landing.z-z)>.75)landing=null;
        else{
          const moved=landing.rev!==outer.revision;
          landing.rev=outer.revision;landing.gen=roads.generation;
          const [u,v,heading]=artLanding(landing.x,landing.z,landing.art);
          const shifted=Math.hypot(u-x,v-z)>.1;
          if(shifted||moved&&Math.abs(p.pos.y-origin.y-ground(u,v))>.45){
            G.sys.player.teleport(origin.x+u,origin.z+v,shifted?heading:p.yaw);
            landing.x=u;landing.z=v;
          }
        }
      }
      else if(landing.rev!==outer.revision||landing.gen!==roads.generation){
        const moved=landing.rev!==outer.revision;
        landing.rev=outer.revision;landing.gen=roads.generation;
        const street=landing.street&&!roads.pending?roads.nearestRoad(x,z,28,true):null;
        if(street)landing.street=false;
        if((street||blocked(x,z)||moved)&&!G.player.climb?.on&&G.player.vel.y<=.1&&G.player.pos.y<=Math.max(landing.floor,ground(x,z)+origin.y)+.65){
          const [u,v,yaw]=landing.keepBearing?walkLanding(x,z,G.cam.yaw):
            street||(blocked(x,z)?roads.nearestRoad(x,z,50,true)||roads.nearestRoad(x,z)||nearby(x,z):[x,z]);
          // Only re-aim a stationary arrival. Never take back the controls
          // after the player walks away or turns the camera independently.
          if(landing.focus&&(!atLanding()||Math.abs(wrapAngle(G.player.yaw-landing.bearing))>.001||
             Math.abs(wrapAngle(G.cam.yaw-landing.bearing))>.001))landing.focus=null;
          landing.x=u;landing.z=v;landing.floor=ground(u,v)+origin.y;
          // A terrain refresh under a stationary player isn't a trip. Keep
          // the independent camera bearing and let normal ground following
          // handle small floor changes without replaying the arrival effect.
          if(u!==x||v!==z){
            let heading=landing.keepBearing?undefined:yaw??G.player.yaw;
            if(landing.focus){
              landing.bearing=arrivalYaw(landing.focus,u,v,landing.bearing);
              heading=landing.bearing;
            }
            G.sys.player.teleport(origin.x+u,origin.z+v,heading);
          }
          else if(Math.abs(landing.floor-G.player.pos.y)>.1)G.sys.player.teleport(origin.x+u,origin.z+v);
        }
      }
    }
    if(Math.hypot(x-(frame.home?0:6000),z-(frame.home?0:6000))>4500){
      const [lat,lon]=frame.coords(x,z);
      frame.center(lat,lon,6000,6000);
      const cabin=G.player.deck?.cabin;
      reset(cabin||G.player.state==='glide'?{dx:6000-x,dz:6000-z}:null);
      if(cabin||G.player.state==='swim'||G.player.state==='glide'||sea){
        const dx=6000-x,dz=6000-z;
        G.player.pos.x+=dx;G.player.pos.z+=dz;
        G.sys.player.recenterCamera?.(dx,dz);
        return;
      }
      travel(6000,6000);
      landing={x:6000,z:6000,floor:G.player.pos.y,rev:outer.revision,gen:roads.generation,until:performance.now()+20000};
      return;
    }
    eye.position.copy(G.three.camera.position).sub(origin);
    eye.grassRadius=getLook()?.stats.grassRadius;
    worldMark?.('ground');
    const groundStart=performance.now();
    // Enclosed stacks are separate scene children. Cull the exterior as a
    // unit, including terrain scatter, without stopping map or floor updates.
    // The local check restores the exterior on ascent, exit or map travel.
    // The moving cab is a separate scene child. Restore the district
    // before the first opening frame at either end of the ride.
    if(interior.belowCampus||G.player.deck?.enclosed)root.visible=false;
    else showGround(eye,true,altitude,x,z);
    // Recheck after street and position corrections, including a change
    // of block. The chart is released by main only after a successful draw.
    if(mapScene){
      const now=performance.now(),[u,v]=toLocal();
      // Surveyed campus ground and colliders ship with the district.
      // The surrounding terrain mesh can rebuild without moving this floor.
      const surveyed=inSurvey(frame,u,v);
      if(mapScene.trip!==trip||now>=mapScene.deadline||!G.sys.mapTravelLocked)mapScene=null;
      else if(u!==x||v!==z||!reviewed.syncLanding()){
        mapScene.sample=null;
      }else{
        const last=mapScene.sample,p=G.player,y=p.pos.y;
        const floor=origin.y+ground(u,v,true);
        // A published surface can support play while streets stream or
        // another tile rebuilds. Never accept a guessed height or a wall.
        const supported=p.grounded&&p.state==='ground'&&Math.abs(p.vel.y)<.1&&
          Math.abs(y-floor)<.15&&!blocked(u,v)&&
          (surveyed||Number.isFinite(outer.elevation(u,v)));
        const ready=!landing?.waitUntil&&(surveyed?supported:
          outer.landingReady(u,v)&&roads.landingReady(u,v,outer.revision));
        const steady=last&&last.x===u&&last.z===v&&last.review===frame.reviewRevision&&
          Math.abs(last.y-y)<.01&&Math.abs(last.floor-floor)<.01;
        const since=steady&&supported&&last.supported?last.since:now;
        if(steady&&ready&&last.ready&&(surveyed||last.rev===outer.revision)||
           supported&&now-since>=450){
          if(landing?.mapTrip){
            landing.waitUntil=0;
            landing.street=false;
            nextSave=0;
          }
          mapScene=null;
        }else mapScene.sample={x:u,z:v,y,floor,rev:outer.revision,review:frame.reviewRevision,
          ready,supported,since};
      }
    }
    recordCost('campus',groundStart);
  }
  // Both maps can show a loaded tile before its 3D block is mounted.
  // Never register preview entrances or cover a corrected street block.
  function pendingPlans(parts){
    const plans=[];
    for(const p of parts)if(!p.mounted)for(const b of p.houses||[]){
      if(b.rim?.[0]?.length&&!b.hidden&&!b.planOnly&&!b.inferred&&!frame.surveyCovers?.(b))plans.push(b);
    }
    return plans;
  }
  let campus,streetMap;
  // Import only on first HUD draw, sharing the atlas's nearby contour cache.
  let drawArtwork,loadingArtwork=false;
  function draw(ctx,w,h,ppm,yaw){
    const [x,z]=toLocal();
    ctx.save();ctx.fillStyle=roads.surface(x,z)==='snow'?'#d1e3ee':'#a4c88a';ctx.fillRect(0,0,w,h);
    ctx.translate(w/2,h/2);ctx.rotate(yaw);ctx.scale(ppm,ppm);ctx.translate(-x,-z);
    ctx.strokeStyle='#ffe4b2';ctx.fillStyle='#916467';
    const target=ctx;
    const line=(r,width,ctx=target)=>{
      ctx.beginPath();for(const [a,b] of r)ctx.lineTo(a,b);
      if(width){ctx.lineWidth=width;ctx.stroke()}else ctx.fill();
    };
    // Use the actual exterior and courtyard rings. Keep the edge readable
    // at street scale and cache it with the block, not the rotating camera.
    function footprint(c,b){
      if(!b.rim?.[0]?.length)return;
      c.beginPath();
      for(const ring of b.rim){
        if(!ring?.length)continue;
        c.moveTo(ring[0][0],ring[0][1]);
        for(let i=1;i<ring.length;i++)c.lineTo(ring[i][0],ring[i][1]);
        c.closePath();
      }
      c.fill('evenodd');c.stroke();
    }
    // Draw the fixed survey once. The minimap only rotates and crops it.
    const radius=Math.hypot(w,h)/(2*ppm);
    const gap=Math.max(-510-x,x-340,-445-z,z-355)-radius;
    const onCampus=frame.home&&gap<=0;
    // Walking or flying away from campus keeps the same coordinate frame.
    // Drop the 1700 x 1600 survey map too, with a block of hysteresis.
    if(campus&&(!frame.home||gap>128)){
      campus.width=campus.height=0;campus=null;
    }
    if(onCampus&&!campus){
      campus=document.createElement('canvas');campus.width=1700;campus.height=1600;
      const c=campus.getContext('2d');c.scale(2,2);c.translate(510,445);
      c.strokeStyle='#569ebc';c.lineCap='round';
      for(const q of creek.sections)line([q.a,q.b],q.width,c);
      c.strokeStyle=ctx.strokeStyle;c.fillStyle=ctx.fillStyle;
      for(const [width,path] of paths)if(width)line(path,width,c);

    }
    if(onCampus)ctx.drawImage(campus,-510,-445,850,800);
    const half=Math.ceil(radius)+72,side=2*half;
    const move=!streetMap||streetMap.layer.width!==side||Math.abs(streetMap.x-x)>64||Math.abs(streetMap.z-z)>64;
    const reviewedOutlines=reviewed.mapFootprints;
    const outlinesChanged=streetMap?.reviewedOutlines!==reviewedOutlines||streetMap?.home!==frame.home;
    const waterChanged=streetMap?.water!==roads.waterVersion;
    if(move||outlinesChanged||waterChanged||streetMap.generation!==roads.generation||streetMap.mask!==roads.maskVersion){
      const mx=move?x:streetMap.x,mz=move?z:streetMap.z;
      let parts=roads.mapParts(mx,mz,half+32),outlines=roads.mountedOutlines(mx,mz,half+2);
      if(move||outlinesChanged||waterChanged||parts.length!==streetMap.parts.length||parts.some((p,i)=>p!==streetMap.parts[i])||
         outlines.crossings!==streetMap.outlines.crossings||
         outlines.length!==streetMap.outlines.length||outlines.some((p,i)=>p!==streetMap.outlines[i])){
        if(mx!==x||mz!==z){
          parts=roads.mapParts(x,z,half+32);
          outlines=roads.mountedOutlines(x,z,half+2);
        }
        const layer=streetMap?.layer||document.createElement('canvas');
        if(layer.width!==side||layer.height!==side)layer.width=layer.height=side;
        const c=layer.getContext('2d');
        c.resetTransform();c.clearRect(0,0,side,side);c.translate(half-x,half-z);
        // Show the same banks as the lake surface beneath paths and piers.
        // Cache with the street bitmap. Even-odd preserves holes for islands.
        c.fillStyle='#82b7cc';
        roads.waterWindow(x-half,z-half,side,path=>c.fill(path,'evenodd'));
        c.strokeStyle='#569ebc';c.lineCap='round';
        for(const part of parts)for(const q of part.sites)
          if(q.kind==='creek'&&!q.covered)line([q.a,q.b],q.width,c);
        c.lineCap='butt';
        const widths=new Map(),tracks=new Path2D();
        function segment(path,[a,b,dx,dz]){
          path.moveTo(a-dx/2,b-dz/2);path.lineTo(a+dx/2,b+dz/2);
        }
        for(const p of parts){
          for(const s of p.roads){
            if(!widths.has(s[4]))widths.set(s[4],new Path2D());
            segment(widths.get(s[4]),s);
          }
          for(const s of p.rails)segment(tracks,s);
        }
        c.strokeStyle=ctx.strokeStyle;c.fillStyle=ctx.fillStyle;
        for(const [width,path] of widths){c.lineWidth=width;c.stroke(path)}
        c.strokeStyle='#423e4f';c.lineWidth=3;c.stroke(tracks);
        c.strokeStyle='#e8dcd1';c.lineWidth=1;c.stroke(tracks);
        c.fillStyle='#c5b69d';
        for(const p of parts)for(const site of p.sites)if(site.ring)line(site.ring,0,c);
        outlines.crossings?.walkMap(c,true);
        c.fillStyle='#916467';c.strokeStyle='#563f49';c.lineWidth=1.25;
        // A tile may have roads several frames before its 3D block mounts.
        // Use its mapped rings only until the corrected block takes over.
        for(const b of pendingPlans(parts))footprint(c,b);
        // Compact maps are symbol-only everywhere. The expanded atlas
        // owns place names, including local storefronts.
        for(const p of outlines)for(const b of p.houses)footprint(c,b);
        // Survey buildings go above streamed roads and plaza fills too.
        if(frame.home&&x+half>=-510&&x-half<=340&&z+half>=-445&&z-half<=355)
          for(const b of mapHalls)footprint(c,b);
        // Draw last, above paved sites. The street cache follows the player
        // beyond the fixed campus canvas, including both sides of Bancroft.
        if(frame.home)for(const b of localOutlines)footprint(c,b);
        for(const b of reviewedOutlines)footprint(c,b);
        reviewedOutlines.walkMap?.(c);
        streetMap={layer,x,z,parts,outlines,reviewedOutlines,water:roads.waterVersion,home:frame.home};
      }
      // Update markers independently of the footprint bitmap. The owner
      // cell of a long hall can lie outside the visible map altogether.
      if(!streetMap.doors||streetMap.generation!==roads.generation||streetMap.mask!==roads.maskVersion){
        const doors=[],seenDoors=new Set();
        function add(u,v,normal){
          if(!Number.isFinite(u)||!Number.isFinite(v)||!Number.isFinite(normal)||
             Math.abs(u-streetMap.x)>half||Math.abs(v-streetMap.z)>half)return;
          const key=Math.round(u-streetMap.x)*(side+1)+Math.round(v-streetMap.z);
          if(seenDoors.has(key))return;
          seenDoors.add(key);
          doors.push({x:u,z:v,normal});
        }
        function mark(d){
          if(!d||d.planOnly||d.hidden||d.disabled||d.blocked||d.decorative||
             d.sealed||d.fake||d.displayOnly||d.infoOnly)return;
          const width=d.length??d.width;
          if(width!=null&&(!Number.isFinite(width)||width<=0))return;
          add(d.x,d.z,d.normal);
        }
        function collect(b,home){
          if(b.hidden||b.planOnly)return;
          // Empty declarations do not mask an actual emitted threshold.
          if(Array.isArray(b.publicEntrances))for(const d of b.publicEntrances)mark(d);
          if(Array.isArray(b.interiorDoors))for(const d of b.interiorDoors)mark(d);
          if(!home)return;
          if(!b.publicEntrances?.length&&!b.interiorDoors?.length&&Array.isArray(b.doors)){
            for(const d of b.doors){
              // Some reviewed shells carry only a guessed facade midpoint.
              if(d&&b.front&&d.x===b.front.a&&d.z===b.front.c&&d.length===b.front.l&&
                 !d.id&&!d.entranceId&&d.y==null&&d.stockSill==null&&!d.campusRoom&&!d.glazedEntry)continue;
              mark(d);
            }
          }
          for(const shop of b.outlets||[]){
            if(!shop.front||shop.front.displayOnly||!shop.theme||shop.planOnly||
               b.rh||b.lafayette||b.townsend||b.enclave&&shop.front.i===b.enclave.i)continue;
            const {a,c,nx,nz,yaw}=shop.front,shift=shopDoorOffset(shop);
            add(a+nz*shift,c-nx*shift,yaw);
          }
        }
        interior.miniEntries(add);
        for(const d of reviewedOutlines.publicEntrances||[]){
          if(d.outdoors===false||d.interiorOnly||d.indoorOnly)continue;
          mark(d);
        }
        if(frame.home)for(const d of eshlemanDoors)mark(d);
        if(frame.home)for(const {entry} of edgeOutlines)mark(entry);
        if(frame.home)for(const b of list){
          if(undergroundName(b.name)||b.hidden||b.planOnly)continue;
          mark(b.entry);
          collect(b,true);
        }
        for(const p of streetMap.outlines)for(const b of p.houses)collect(b,false);
        // Same mounted block owners as interiorPilot.scan. Only compact
        // emitted positions, no room factories or scene traversal per frame.
        for(const group of district.city.children){
          const entries=group.userData.miniDoorways;
          if(entries)for(const d of entries)mark(d);
        }
        streetMap.doors=doors;
      }
      streetMap.generation=roads.generation;streetMap.mask=roads.maskVersion;
    }
    ctx.drawImage(streetMap.layer,streetMap.x-half,streetMap.z-half);
    pumaMap(ctx,frame,x,z,radius,ppm);
    tours.map(ctx,x,z,radius,ppm);
    if(!frame.home&&ppm>.28){
      for(const loc of [meadow,palm]){
        const [a,b]=frame.position(...loc);
        if(Math.hypot(a-x,b-z)>radius+10)continue;
        ctx.save();ctx.translate(a,b);
        ctx.strokeStyle=loc===palm?'#c54120':'#487333';ctx.lineWidth=1.7/ppm;
        for(const r of loc===palm?[2,6,10]:[1.5]){
          ctx.beginPath();ctx.arc(0,loc===meadow?2:0,r,0,2*Math.PI);ctx.stroke();
        }
        ctx.restore();
      }
    }
    if(drawArtwork)drawArtwork(ctx,x,z,radius,ppm);
    else if(!loadingArtwork){
      loadingArtwork=true;
      import('./artFootprints.js').then(({miniOutlines})=>{drawArtwork=miniOutlines(frame)})
        .catch(()=>{setTimeout(()=>{loadingArtwork=false},15000)});
    }
    // Monument meshes replace ordinary street footprints. Project the same
    // base dimensions into the rotating street layer, even from outside it.
    if(!frame.home)for(const work of mapPyramids){
      const [u,v]=frame.position(...work.center),r=work.width/2;
      const dx=u-x,dz=v-z,dist=Math.hypot(dx,dz);
      if(dist>r*1.415+radius)continue;
      ctx.save();ctx.fillStyle='#916467';ctx.strokeStyle='#563f49';ctx.lineWidth=1.25;
      ctx.fillRect(u-r,v-r,2*r,2*r);ctx.strokeRect(u-r,v-r,2*r,2*r);
      ctx.restore();
    }
    transport.drawBuses(ctx,ppm);
    for(const d of streetMap.doors){
      if((d.x-x)**2+(d.z-z)**2<(w/2/ppm)**2)entryMark(ctx,d.x,d.z,-d.normal,ppm);
    }
    ctx.restore();
  }
  function mini(ctx,S,ppm,yaw){if(sea&&!sea.inferred)return sea.mini(ctx,S);draw(ctx,S,S,ppm,yaw+Math.PI)}
  function map(body,close,range,underwater){
    const names=roads.names().concat(transport.names());
    if(frame.home){
      for(let i=names.length-1;i>=0;i--)if(undergroundName(names[i][0])&&Math.hypot(names[i][1]+150,names[i][2]+70)<200)names.splice(i,1);
      for(const [n,x,z,b] of mapped){
        if(undergroundName(n))continue;
        const entry=b?.rim&&campusEntry(b);
        names.push([n,x,z,/library|museum|hall|stadium|tower|grove|plaza|theat|park|center/i.test(n),'campus',null,entry]);
      }
      const doe=list.find(b=>b.entry?.id==='cal-doe-main')?.entry;
      if(doe)names.push(['Main Stacks · via Doe',doe.x,doe.z,false,'campus',null,doe]);
    }
    if(frame.home)names.push(...campusCast.names,['Lucas · Campanile wall',-5.2,11.7,true],['Fox squirrels · Campanile lawn',14.2,19,true]);
    const door=(name,d)=>{
      if(d?.id&&Number.isFinite(d.normal))names.push([name+' · '+(d.side||'Entrance'),d.x,d.z,false,'entrance',name,d]);
    };
    if(frame.home)for(const b of list){
      if(b.publicEntrances)for(const d of b.publicEntrances)door(b.name,d);
      else if(!undergroundName(b.name))door(b.name,campusEntry(b));
    }
    if(frame.home)for(const d of eshlemanDoors)door('Eshleman Hall',d);
    if(frame.home&&cafe)door(cafe.name,{...interior.entrance(cafe.name),id:'etch-va-cafe',side:'Etcheverry Plaza'});
    for(const [name,,,d] of roads.entrances())door(name,d);
    // Opt in only registered, mounted thresholds with a named approach.
    // Reuse the compact map coordinates rather than the roof centroid.
    for(const d of reviewed.mapFootprints.publicEntrances||[]){
      if(d.atlasName&&d.approach>=2&&!d.disabled&&!d.blocked&&!d.indoorOnly&&d.outdoors!==false)
        door(d.atlasName,d);
    }
    names.unshift(...art.names());
    return atlas(body,close,frame,toLocal(),names,requestTrip.bind(null,true),developerMap?readCoverage:null,null,previous,G.cam,
      locationKey()===saveKey?snapshots:[],range,underwater,mapHalls.concat(localOutlines),reviewed,{
        mountedOutlines(){
          const [x,z]=toLocal(),layers=roads.mountedOutlines();
          const houses=pendingPlans(roads.mapParts(x,z,384));
          if(houses.length)layers.push({houses});
          return layers;
        },
        get generation(){return roads.generation+':'+roads.maskVersion}
      },()=>{
        const p=G.player,[lat,lon]=frame.coords(...toLocal());
        const view=sharedView(G,{lat,lon});
        if(view.go==='earth'){
          const altitude=p.pos.y-api.footHeight(p.pos.x,p.pos.z);
          if(!p.grounded&&p.state==='glide'&&altitude>0)view.altitude=altitude;
          else view.feet=p.pos.y-origin.y;
        }
        return view;
      });
  }
  // Only on explicit @Lucas requests. Reuse the streamed map without
  // sharing other players, a search history or precise coordinates with AI.
  function guidePlaces(){
    const [x,z]=toLocal(), best=new Map();
    function consider(name,a,b,priority=0){
      if(!name||name.length>56||!Number.isFinite(a+b))return;
      const distance=Math.hypot(a-x,b-z);
      if(distance>450)return;
      const score=distance-priority, id=name.trim().toLowerCase();
      if(!best.has(id)||best.get(id).score>score)best.set(id,{name,score});
    }
    if(frame.home)for(const [name,a,b] of mapped)consider(name,a,b,30);
    for(const [name,a,b,door] of roads.entrances())consider(name,a,b,door?65:10);
    for(const [name,a,b] of roads.venues())consider(name,a,b);
    for(const [name,a,b,major,kind] of roads.names()){
      if(kind==='skip'||kind==='street'||kind==='place')continue;
      consider(name,a,b,major?25:0);
    }
    return [...best.values()].sort((a,b)=>a.score-b.score).slice(0,5).map(p=>p.name);
  }
  function surveyPoint(){
    const [lat,lon]=frame.coords(...toLocal());
    return {world:'World',lat:+lat.toFixed(6),lon:+lon.toFixed(6)};
  }
  // Frame centres differ after travel. Convert the in-game position to the
  // shared globe and send altitude relative to each client's terrain.
  function arriveTogether(slot){
    // A welcome arriving after the first frame must not snap the camera
    // and replay the spawn effect underneath the title pullback.
    if(G.time.frame!==entryFrame||previewStart||!slot||!frame.home||G.player.speed>.1)return;
    const [x,z]=toLocal();
    if(Math.hypot(x-spawn[0],z-spawn[1])>.1)return;
    const side=(slot%2?1:-1)*Math.ceil(slot/2)*1.35;
    const u=x+Math.cos(gladeStart.yaw)*side,v=z-Math.sin(gladeStart.yaw)*side;
    if(!blocked(u,v))G.sys.player.teleport(origin.x+u,origin.z+v,gladeStart.yaw);
  }
  function visitorPosition(){
    const [x,z]=toLocal(),[lat,lon]=frame.coords(x,z);
    return {lat,lon,y:G.player.pos.y-origin.y-ground(x,z,true)};
  }
  function placeVisitor(row){
    const [x,z]=frame.position(row.lat,row.lon);
    row.x=x+origin.x;row.z=z+origin.z;
    if(Math.hypot(row.x-G.player.pos.x,row.z-G.player.pos.z)<500)row.y+=origin.y+ground(x,z,true);
  }
  function marker(x,z,y){
    const u=x-origin.x,v=z-origin.z,[lat,lon]=frame.coords(u,v);
    return {lat,lon,y:Math.max(0,y-origin.y-ground(u,v,true))};
  }
  function seatLucas(){
    residentsHere.host(null);
    const lucas=G.npcs.find(n=>n.id==='lucas_npc');
    if(lucas&&district.lucas&&lucas.def.lucasSeat!==district.lucas){
      const q=district.lucas,x=origin.x+q.x,y=origin.y+q.y,z=origin.z+q.z;
      Object.assign(lucas,{x,y,z,yaw:q.yaw,marker:null});
      Object.assign(lucas._it,{x,y,z,enabled:true});
      lucas.visible=true;
      if(lucas.humanoid){
        lucas.humanoid.root.position.set(x,y,z);
        lucas.humanoid.root.visible=true;
      }
      lucas.def={...lucas.def,lucasSeat:q,yaw:q.yaw,barks:['Something look wrong? Choose Survey to tell me what needs fixing.','There goes the band again.','I think that squirrel has been watching us, too.'],
        routine:{move(){},animate(h,dt){
          h.root.position.set(x,y,z);h.root.rotation.y=q.yaw;
          h.seatH=.56/h.root.scale.y;
          if(h.anim!=='sit')h.setAnim('sit');
          h.lookYaw=Math.sin(G.time.playSec*.58)*.55;
          h.update(dt,0);
        }}};
    }
    residentsHere.seatSurvey(lucas);
    return lucas;
  }
  function visitLucas(){
    if(!frame.home){frame.reset();reset()}
    const lucas=seatLucas();
    go(...frame.coords(-5.2,11.7),'Lucas · Campanile wall');
    if(lucas){
      const p=G.player.pos;
      G.player.yaw=Math.atan2(lucas.x-p.x,lucas.z-p.z);
      G.cam.yaw=G.player.yaw-.47;
      G.cam.pitch=.14;
      lucas.bark={text:'Hey, over here!',t:3.2};
      lucas._barkCd=6;
    }
  }
  function visitArt(work){
    if(work.gallery){
      const site=galleries.find(p=>p.gallery===work.gallery);
      if(!site)return;
      return go(...site.loc,site.name,true,site.yaw,undefined,undefined,{gallery:site.gallery,exhibit:work.exhibit});
    }
    const [a,b]=work.view,[c,d]=work.center;
    const yaw=Math.atan2((d-b)*Math.cos(a*Math.PI/180),a-c);
    go(a,b,work.title||work.name,true,yaw,undefined,undefined,{pitch:work.pitch??-.17,art:work.center});
  }
  function landElevation(){
    const [x,z]=toLocal();
    return outer.elevation(x,z);
  }
  // Preserve the signed survey reading in low basins. The controller
  // includes structures and indoor floors that the terrain grid omits.
  function playerElevation(){
    const [x,z]=toLocal(), terrain=outer.elevation(x,z);
    if(!Number.isFinite(terrain))return;
    return terrain + (G.player.pos.y-origin.y-outer.height(x,z));
  }
  const api={
    activities,ski,tours,playerElevation,
    tripImage(lat,lon){
      if(locationKey()===saveKey)return snapshots.find(q=>distance(q.loc,[lat,lon])<.00001)?.image;
    },
    rainRoofs:{near:district.climb.near,revision:roads.habitatVersion},
    stairFooting,stairCameraLimit,supportedWalk:interior.supportedWalk,
    get arrivalCountry(){return visits.countryAt(...toLocal())},
    get arrivalName(){return landing?.name},
    get arrivalChart(){return landing?.chart},
    get arrivalFromTitle(){return !!landing?.fromTitle},
    get arrivalPending(){return (mapScene?.trip===trip&&performance.now()<mapScene.deadline&&!!G.sys.mapTravelLocked)||
      !!landing?.waitUntil&&atLanding()},
    get belowCampus(){return interior.belowCampus},
    inMonument:false,
    get canRideCat(){return G.player.state==='swim'&&!lake&&(!seaRequest||!!sea)},
    rideCat(on){
      if(!api.canRideCat)return;
      if(sea){sea.cat=on;if(on)sea.sub=false}
      else if(on)void dive(null,false,true);
    },
    // Arrival uses World collision, water and terrain streaming, without
    // activating a landmark cutscene or moving an open landing to a street.
    flightPosition(lat,lon,altitude){
      const [x,z]=frame.position(lat,lon),p=G.player.pos;
      const ox=p.x,oy=p.y,oz=p.z;
      p.x=origin.x+x;p.z=origin.z+z;
      const floor=api.footHeight(p.x,p.z)??oy-(api.altitude??oy);
      p.y=Math.max(0,floor)+altitude;
      api.altitude=altitude;
      for(const root of [G.player.model,...(G.sys.mount?.flightRoots?.()||[])]){
        if(!root)continue;
        root.position.x+=p.x-ox;root.position.y+=p.y-oy;root.position.z+=p.z-oz;
      }
    },
    returnFromSpace(){
      const [lat,lon]=frame.coords(...toLocal());
      mapTravel(false,lat,lon,undefined,true,G.cam.yaw);
    },
    spaceArrival(lat,lon,yaw,altitude){
      // A flight changes the district origin, never the camera or a
      // spawn point. Keep the airborne controller alive over deep water.
      if(sea||seaRequest)leaveSea();
      lastSafe=landing=previewFlight=null;
      const a=Math.max(-85.05112878,Math.min(85.05112878,lat));
      const [x,z]=frame.position(a,lon);
      if(Math.hypot(x-(frame.home?0:6000),z-(frame.home?0:6000))>3000){
        frame.reset();
        if(Math.hypot(...frame.position(a,lon))>2500)frame.center(a,lon,6000,6000);
        reset();
      }
      const p=G.player;
      p.yaw=yaw;
      api.flightPosition(a,lon,altitude);
      if(p.ride?.space&&p.state!=='glide')G.sys.player.resumeFlight?.(Math.max(1,altitude));
    },
    streamApproach(){
      const [x,z]=toLocal();
      outer.follow(x,z);
      reviewed.follow(x,z);
      roads.follow(x,z,outer.revision,Math.min(75,api.altitude));
      eye.position.copy(G.three.camera.position).sub(origin);
      showGround(eye,true,api.altitude,x,z);
    },
    waterTemperature,waterLabel,water,waterColumn,waterContact,wadingDepth,landElevation,marineLabel:waterTargets.label,get underwater(){return sea},oceanAt,waveAt,balance,seatLucas,visitArt,needleOverview,artView:aspect=>interior.artView(aspect)??art.view(aspect),loginView,hotSnapshot,bumps,driveSurface(){
      const [x,z]=toLocal();
      return roads.driveSurface(x,z,G.player.pos.y-origin.y);
    },get city(){return visits.cityAt(...toLocal())},get mapCity(){return visits.mapCityAt(...toLocal())},get indoorMap(){
      return reviewed.indoorMap?.()??interior.indoorMap??monumentMap()??
        roads.campusFloor?.(...toLocal(),G.player.pos.y-origin.y)??interior.collisionMap(underground?.corridor);
    },get planPosition(){return frame.home?{site:toLocal()}:null},get fieldPlace(){
      const [x,z]=toLocal();
      return visits.ownerAt(x,z,interior.roomName,interior.inside(),arrivalPlan)??
        (reviewed.indoorMap?.()?.room||interior.roomName||monumentMap()?.room||visits.nearbyName(x,z));
    },get terrainRevision(){return outer.revision},marker,visitLucas,partyTrip:requestTrip.bind(null,false),surveyPoint,guidePlaces,visitorPosition,visitorCoords:(x,z)=>frame.coords(x-origin.x,z-origin.z),placeVisitor,arriveTogether,fishingWater,footHeight:(x,z)=>local(x,z)?(indoorFloor(x,z)??ground(x-origin.x,z-origin.z,true))+origin.y:undefined,
    // A short ground-level sightline, only when an NPC can speak.
    clearRemarkPath(from,to){
      if(!root.visible||transport.riding||interior.inside()||interior.insideCafe())return false;
      const dx=to.x-from.x,dz=to.z-from.z,n=Math.ceil(Math.hypot(dx,dz)/.65);
      for(let i=1;i<n;i++){
        const x=from.x-origin.x+dx*i/n,z=from.z-origin.z+dz*i/n;
        if(blocked(x,z)||ground(x,z)+origin.y>from.y+1.55+(to.y-from.y-1)*i/n)return false;
      }
      return true;
    },
    roadHeight(x,z){
      if(!local(x,z)||indoorFloor(x,z)!=null)return -Infinity;
      return origin.y+district.roadHeight(x-origin.x,z-origin.z);
    },
    get transit(){return transport.tag},get flight(){return api.aircraft.tag},
    savedFlight:()=>savedPosition()?.space,
    locals,wildlife,catchCar:transport.catchCar,climate:climate(frame),aircraft:aircraft(root,frame,ground),altitude:0,horizon,respawn:()=>restoreSpot(lastSafe||savedPosition(G.world.lastVisit)),activate,deactivate,enter,remember,update,mini,map,get returnPoint(){return returnPoint}};
  api.musicTravel=0;
  api.musicArea=()=>visits.musicArea(...toLocal());
  api.musicDistrict=()=>visits.musicDistrict(...toLocal());
  api.musicCity=()=>visits.musicCity(...toLocal());
  if(timing){
    const end=performance.now();
    console.info('[World startup] ms', 'before build',Math.round(begin),
      'remaining survey wait',Math.round(assetsReady-begin),
      'district',Math.round(districtReady-assetsReady),
      'scene and arrival',Math.round(end-districtReady));
  }
  return api;
}
