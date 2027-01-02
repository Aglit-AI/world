import {envelope,photosphere} from './sky/cloudDeck.js';
import {HORIZON} from './astronomy/universe.js';
import {surface,hasGround,hasSurface,arrivalHeight} from './surfaces/surface.js';
import {flyby,savedMinor} from './objects/minor.js';
import {mu,temperature,LIGHT_SPEED} from './astronomy/physical.js';
import {bearings} from './flight/bearings.js';
import {mapNav,mapTrip,mapBrowse,addViewShare} from '../../maps/mapControls.js';
import {objects} from './sky/remnants.js';
import {stellarClock} from './sky/starSurface.js';
import {extras,fleet} from './objects/extras.js';
import {moons,quarter} from './astronomy/moons.js';
import {loadMoons} from './objects/models.js';
import {atmosphere,skyLayers} from './sky/atmosphere.js';
import {navigation} from './flight/navigation.js';
import {observations} from './objects/observations.js';
import {spaceArrival} from './maps/guide.js';
import {linePaint} from './objects/figures.js';
import {discs} from './sky/discs.js';
import {pilot,limit as topSpeed,rateText,compactLy} from './flight/pilot.js';
import {neighbourhood,survey} from './astronomy/systems.js';
import {giants,fillDestinations} from './maps/destinations.js';
import * as T from 'three';
import {t,number} from '../../i18n.js';
import {elevationSources} from './surfaces/elevationGrid.js';
import {distanceKm,compactKm,shortDistance} from '../../distance.js';
import {rocket,chaseView,advance,flightMotion} from './flight/vehicle.js';
import {flightRider} from './surfaces/walk.js';
import {flightWake} from './flight/wake.js';
import {bearRocket} from './objects/bear.js';
import {emit,G as worldState} from '../../core.js';
import {unlockTitle} from '../../ui/titles.js';
import {spacePet} from '../../pets/travel.js';
import {chart} from './maps/chart.js';
import {regionalSky,starRow,siriusB} from './sky/starField.js';
import {starDetail} from './astronomy/stellarCatalog.js';
import {firmament,radiusOf,horizon,starPaint} from './sky/sky.js';
import {INK} from '../../characters/look/palette.js';
import {sceneTime,useOrbitSky} from '../earth/districts/astronomy.js';
import {PC,LY,AU,xyz,solar,position,sightline,projectGlobe,orient,data,globe,dispose} from './objects/models.js';

// Once flight is loaded the ground sky uses the identical topocentric
// rays. No orbit tables, renderer or network dependencies on normal start.
const skyEarth={id:'Earth'},skyMoon={id:'Moon',radius:solar.Moon},skySun={id:'Sun',radius:solar.Sun};
const groundAxes=new T.Object3D();
useOrbitSky((lat,lon,ms)=>{
  const date=new Date(ms);
  orient(groundAxes,'Earth',date);
  const frame=horizon(groundAxes,lat,lon);
  const eye=new T.Vector3(0,solar.Earth,0).applyQuaternion(frame.clone().invert()).add(position(skyEarth,date));
  const ray=body=>sightline(body,date,eye).clone().sub(eye).applyQuaternion(frame);
  const sun=ray(skySun),moon=ray(skyMoon);
  return {sunRadius:solar.Sun/sun.length(),moonRadius:solar.Moon/moon.length(),
    sun:sun.normalize().toArray(),moon:moon.normalize().toArray()};
});

const clamp=T.MathUtils.clamp;
const label=b=>b.pin?t('space.coordinates','Space coordinates'):t('space.'+b.id,b.id);
const distance=km=>km>LY*.01 ? number(km/LY,{maximumFractionDigits:3})+' '+t('space.ly','ly')
  : distanceKm(km);

function controls() {
  // Only the existing World Map menu mounts this panel. Flight has no overlay.
  const panel=document.createElement('section');
  panel.className='map atlas space-flight';
  const css=document.createElement('link');
  css.rel='stylesheet';css.href=new URL('./flight.css',import.meta.url).href;
  panel.innerHTML='<div class="map-view star-chart"><canvas class="chart-sky" tabindex="0"></canvas>'+
    mapNav()+mapTrip()+'<div class="orbit-actions atlas-view-actions"><button class="btn exit"></button></div>'+
    '<div class="atlas-credit"><a href="assets/space/credits.html" target="_blank" rel="noopener"></a>'+
    '<details><summary></summary><div class="atlas-sources"></div></details></div></div>'+
    '<div class="map-side">'+mapBrowse()+'</div>';
  const el=s=>panel.querySelector(s);
  const target=document.createElement('select'),fly=el('.atlas-travel'),exit=el('.exit');
  const actions=document.createElement('div');actions.className='route-actions';
  const speed=document.createElement('select');speed.className='speed';
  const spawn=document.createElement('button');spawn.className='btn spawn';
  const favorite=document.createElement('button');favorite.className='save-place';favorite.type='button';
  const site=document.createElement('select');
  site.className='atlas-filter';site.hidden=true;
  site.setAttribute('aria-label',t('space.marsSite','Mars landing site'));
  for(const [id,name] of [['Mars','Olympus Mons'],['Mars-Gale','Gale Crater'],['Mars-Jezero','Jezero Crater']])
    site.add(new Option(name,id));
  el('.atlas-place').after(site);
  fly.before(actions);actions.append(speed,fly,spawn);
  el('.atlas-place').append(favorite);
  el('.atlas-credit summary').textContent=t('map.credits','Credits');
  const summary=document.createElement('div');
  summary.className='flight-summary';
  summary.innerHTML='<strong></strong> <span></span> <output></output>';
  el('.atlas-sources').append(summary);
  target.setAttribute('aria-label',t('space.target','Destination'));
  speed.setAttribute('aria-label',t('space.speed','Warp speed'));
  for(const multiplier of [1,2,5]) speed.add(new Option(t('space.warp','Warp')+' ×'+multiplier,multiplier));
  fly.textContent=t('space.fly','Fly');
  exit.textContent=t('space.exit','Return to World');
  el('a').textContent=t('space.sources','Data & credits');
  panel.style.visibility='hidden';
  css.onload=css.onerror=()=>{panel.style.visibility='';};
  document.head.append(css);

  spawn.textContent=t('space.spawn','Spawn');
  return {panel,css,site,exit,spawn,target,speed,fly,heading:summary.querySelector('strong'),
    note:summary.querySelector('span'),status:summary.querySelector('output'),actions,detail};
}

function detail(b){
  if(b.orbiter)return 'JPL Horizons · '+b.alias;
  if(b.craft)return 'SGP4 · '+new Date(b.epoch).toISOString().slice(0,16).replace('T',' ')+' UTC';
  return starDetail(b)+(b.type==='hole'&&b.mass?' · ≈'+number(b.mass)+' M☉':'');
}
let satellites=[],loadedQuarter;
export async function prepareDestination(id){
  if(id&&!moons.some(m=>m.id===id))return;
  satellites=await loadMoons();
  loadedQuarter=quarter();
  if(id&&!satellites.some(m=>m.id===id)&&!moons.some(m=>m.id===id&&m.parent==='Jupiter'))throw Error('Missing orbital data');
}
// Resolve just the saved object. Never deserialize a game model, an asset
// path or an orbit from storage. A missing catalog falls back to the same
// inertial coordinates, even when travelling between galaxies.
export async function resumeLink(fix){
  const vector=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
  if(fix?.version!==1||!vector(fix.pos,3)||Math.hypot(...fix.pos)>HORIZON*1.01||
    !vector(fix.view,4)||Math.abs(Math.hypot(...fix.view)-1)>.001)return;
  const [x,y,z]=fix.pos;
  const fallback={kind:'space',xyz:[x/LY,-z/LY,y/LY],resume:fix};
  const id=fix.id==='HYG 118441'?'Sirius B':fix.id;
  if(typeof id!=='string'||!vector(fix.offset,3)||!vector(fix.rotation,4)||
    ![fix.pitch,fix.yaw,fix.zoom,fix.roll].every(Number.isFinite))return fallback;
  try{
    let body;
    if(fix.exoplanet){
      const db=await survey(),row=db.byName.get(id);
      if(row&&!row.unplaced)body=(await db.load(row.system)).planets.find(p=>p.id===id);
    }else if(fix.hostPlanet){
      const db=await survey(),row=db.byName.get(fix.hostPlanet);
      if(row&&!row.unplaced)body=(await db.load(row.system)).star;
    }else if(fix.galaxy){
      const row=(await data('galaxies')).find(a=>a[0]===id);
      if(row)body={id,galaxy:true,center:xyz(row[1],row[2],row[3]).multiplyScalar(PC)};
    }else if(fix.minor)body=await savedMinor(fix.minor,id);
    else if(fix.craft)body=(await fleet()).find(b=>b.id===id);
    else{
      await prepareDestination(id);
      body=catalog().find(b=>b.id===id);
      if(!body&&fix.star){
        const ui={target:document.createElement('select')};
        extras(ui,[],label,new AbortController().signal,starRow);
        body=await ui.lookupStar(id);
      }
    }
    if(body?.id===id&&Math.hypot(...fix.offset)<HORIZON&&Math.abs(Math.hypot(...fix.rotation)-1)<.001)
      return {kind:'space',spawn:body,resume:fix};
  }catch(error){console.warn('[space] resuming at saved coordinates',error);}
  return fallback;
}

function catalog(){
  const bodies=Object.entries(solar).map(([id,radius])=>({id,radius}));

  const rad=Math.PI/180;
  function direction(ra,dec){
    return xyz(Math.cos(ra*rad)*Math.cos(dec*rad),Math.sin(ra*rad)*Math.cos(dec*rad),Math.sin(dec*rad));
  }
  for(const [id,ra,dec,pc,r] of giants){
    bodies.push({id,host:id.split('-')[0],star:true,giantCandidate:true,estimatedRadius:true,radius:r*solar.Sun,center:direction(ra,dec).multiplyScalar(pc*PC),color:new T.Color(0xffa36a)});
  }
  bodies.push(...moons.filter(m=>m.parent==='Jupiter'));
  if(loadedQuarter===quarter())bodies.push(...satellites);
  const aliases={'Sagittarius A*':'Sgr A*','Cygnus X-1':'Cyg X-1',
    'Crab Pulsar':'PSR B0531+21 PSR J0534+2200','Vela Pulsar':'PSR B0833-45 PSR J0835-4510'};
  for(const [id,ra,dec,pc,type,mass,host,binaryPeriod] of objects){
    bodies.push({id,host,type,mass,binaryPeriod,candidate:!!binaryPeriod&&Number(id.slice(7))>3,
      alias:aliases[id]||'',center:direction(ra,dec).multiplyScalar(pc*PC),
      // Representative neutron-star radii, except the 2024 NICER fit for J0437.
      radius:type==='hole'?2.95325*mass:id==='PSR J0437-4715'?11.36:12,
      estimatedRadius:type!=='hole',star:type!=='hole'});
  }
  bodies.push(siriusB());
  return bodies;
}

// The map rim is a sightline on Earth's observable sphere. Keep flying
// outward after the jump, with the same controls as any other coordinate.
function horizonLink(direction,date,earth){
  const v=position(earth,date).clone().addScaledVector(direction,HORIZON);
  return {xyz:[v.x/LY,-v.z/LY,v.y/LY],
    heading:T.MathUtils.radToDeg(Math.atan2(direction.x,-direction.z)),
    tilt:90+T.MathUtils.radToDeg(Math.asin(clamp(direction.y,-1,1)))};
}

// Browse a chart from the ground without starting a flight or creating a renderer.
export function previewChart(body,header,launchRocket){
  const abort=new AbortController(),{signal}=abort,ui=controls(),bodies=catalog();
  const earth=bodies[0],axes=new T.Object3D();
  ui.headingVector=(v,date)=>{
    const point=worldState.sys.real?.surveyPoint?.();
    if(!point)return;
    orient(axes,'Earth',date);
    const yaw=worldState.cam.yaw;
    v.set(Math.sin(yaw),0,Math.cos(yaw)).applyQuaternion(horizon(axes,point.lat,point.lon).invert());
  };
  ui.exit.hidden=ui.speed.hidden=true;
  fillDestinations(ui.target,t,id=>bodies.findIndex(b=>b.id===id));
  for(const b of bodies)if(b.type)ui.target.add(new Option(b.id+' · '+detail(b),bodies.indexOf(b)));
  function choose(dest){
    ui.target.value=String(bodies.indexOf(dest));
    ui.heading.textContent=label(dest);
    const now=new Date(sceneTime());
    ui.note.textContent=[detail(dest),distance(position(earth,now).distanceTo(position(dest,now)))].filter(Boolean).join(' · ');
  }
  extras(ui,bodies,label,signal,starRow);
  const atlas=chart(ui,bodies,label,distance,signal,choose);
  ui.visitHorizon=(direction,date)=>launchRocket(ui.spawn,horizonLink(direction,date,earth));
  ui.visitPlace=(body,site)=>launchRocket(ui.spawn,{spawn:body,place:site});
  ui.fly.onclick=()=>launchRocket(ui.fly,{route:bodies[+ui.target.value],site:ui.site.value});
  ui.spawn.onclick=()=>launchRocket(ui.spawn,{spawn:bodies[+ui.target.value],site:ui.site.value});
  body.append(ui.panel);
  const layer=header.value;
  choose(layer==='1'?bodies.find(b=>b.id==='Sagittarius A*'):bodies[1]);
  if(layer==='2')ui.spawn.disabled=ui.fly.disabled=ui.target.disabled=true;
  atlas.attach(header,layer);
  let frame;
  function tick(now){
    if(signal.aborted)return;
    atlas.update(now,null,earth,null,null);
    frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
  if(layer==='2'||layer==='1')data(layer==='2'?'galaxies':'routes',signal).then(rows=>{
    if(signal.aborted)return;
    const start=bodies.length;
    for(const row of rows){
      const [id,x,y,z]=row;
      if(layer==='1'&&!['Proxima Centauri','Sirius','Ross 128','Vega',"Barnard's Star"].includes(id))continue;
      const dest=layer==='2'?{id,center:xyz(x,y,z).multiplyScalar(PC),galaxy:true}:starRow(row);
      ui.target.add(new Option(label(dest),bodies.length));bodies.push(dest);
    }
    if(layer==='2'&&bodies[start]){
      choose(bodies[start]);
      ui.spawn.disabled=ui.fly.disabled=ui.target.disabled=false;
    }
  }).catch(error=>{if(!signal.aborted)ui.status.textContent=t('space.failed','Download failed. Please try again.');});
  return ()=>{abort.abort();cancelAnimationFrame(frame);atlas.hide();ui.panel.remove();ui.css.remove();};
}

// Resolve terrain while World physics and input are still running.
// Link the actual orbital materials while the district is still rendering.
function flightScene(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.01,3000);
  scene.background=new T.Color(0x020611);
  const pose=flightMotion(flightWake(scene)),skyDome=firmament();
  const light=new T.DirectionalLight(0xfff7e9,3.1),ambient=new T.AmbientLight(0xddeaff,.24);
  scene.add(skyDome,camera,light,ambient);
  return {scene,camera,pose,skyDome,light,ambient,lights:discs(scene)};
}
export async function departureModel(signal){
  if(signal?.aborted)throw signal.reason;
  const controller=new AbortController();
  const cancel=()=>controller.abort();
  signal?.addEventListener('abort',cancel,{once:true});
  const layers=skyLayers(),flight=flightScene();
  const {scene,camera}=flight;
  // The star catalog arrives after takeoff. Hold both program variants
  // until the first real points arrive or the flight is cancelled.
  const stars=[starPaint(),starPaint(new Float32Array(48))].map(material=>{
    const points=new T.Points(new T.BufferGeometry(),material);
    points.visible=false;scene.add(points);return points;
  });
  const lines=new T.LineSegments(new T.BufferGeometry(),linePaint());
  lines.visible=false;scene.add(lines);stars.push(lines);
  try{
    // A driver may never report parallel shader completion. Precompilation
    // is optional: the first actual draw can finish compiling either pass.
    const warm=async (prepare,ms)=>{
      let timer;
      try {
        await Promise.race([prepare(),new Promise(done=>{timer=setTimeout(done,ms);})]);
      } catch(error) { console.warn('[space] shader warmup',error); }
      finally { clearTimeout(timer); }
    };
    const timeout=setTimeout(cancel,15000);
    let mesh;
    try {
      const sky=warm(()=>layers.prepare(worldState,controller.signal),900);
      mesh=await globe({id:'Earth',radius:solar.Earth},controller.signal);
      scene.add(mesh); // Own the mesh even if the climb is cancelled mid-warmup.
      await sky;
    } finally { clearTimeout(timeout); }
    if(controller.signal.aborted)throw controller.signal.reason;
    layers.globe(mesh.geometry);
    await warm(()=>worldState.three.renderer.compileAsync?.(scene,camera),500);
    if(controller.signal.aborted)throw controller.signal.reason;
    return {mesh,layers,flight,stars,discard(){layers.dispose();dispose(scene);}};
  }catch(error){layers.dispose();dispose(scene);throw error;}
  finally{
    // Stop any optional warmup still queued after its deadline.
    cancel();
    signal?.removeEventListener('abort',cancel);
  }
}
export function launch(G,finish,direct=false,link=null,departureModel=null) {
  const ui=controls(), abort=new AbortController(), signal=abort.signal;
  const {scene,camera,pose,skyDome,light,ambient,lights}=departureModel?.flight||flightScene();
  let chase,bear,rider,flightShip;
  // Ascents keep the existing World mount. Build the distant chase rig
  // only if the rider actually needs it for another body or a route.
  function prepareChase(){
    chase=chaseView();bear=bearRocket(G.world.outfits?.galactic_bear);
    const ink=new T.MeshBasicMaterial({color:INK,side:T.BackSide});
    const parts=[];
    bear.traverse(m=>{if(m.isMesh&&m.material.isMeshStandardMaterial&&!m.material.transparent)parts.push(m);});
    for(const m of parts){
      const original=m.material;
      // The game's global toon shader expects the main scene lighting rig.
      // Keep secondary passes independent and preserve the painted ink edges.
      m.material=new T.MeshLambertMaterial({color:original.color,
        emissive:original.emissive.clone().add(original.color.clone().multiplyScalar(.105))});
      original.dispose();
      const edge=new T.Mesh(m.geometry,ink);
      edge.scale.setScalar(1.032);
      m.add(edge);
    }
    chase.stage.add(bear);
  }
  const summoned=()=>G.world.stable?.active===spacePet && G.world.stable.shown;
  const worldLabels=document.querySelector('#ui-root .L-world');
  const previousVisibility=worldLabels?.style.visibility;
  if(worldLabels) worldLabels.style.visibility='hidden';
  G.focus=null;

  G.focusChoices.length=0;G.pendingChoice=null;
  const bodies=catalog();
  const linked=link?.spawn||link?.route;
  if(linked&&!bodies.some(b=>b.id===linked.id))bodies.push(linked);
  const destination=typeof link==='string'?link:link?.route?.id;
  let current=bodies[0], model, field, flight, busy=false, yaw=-1.2,pitch=.48,roll=0,zoom=1;
  let milestone=null,announced='Earth',atPhotosphere=null;
  function announcePlace(){
    if(G.mode!=='play'||busy||!model||flight||signal.aborted)return;
    const body=local();
    if(!body||body.pin){announced=null;return;}
    const site=terrain.walking&&terrain.site?.name;
    const key=site||body.id;
    // Acknowledge arrival once at the optical surface. A low skim or
    // slight vertical bounce shouldn't repeatedly show the place banner.
    if(atPhotosphere!==terrain.body||terrain.height>1)atPhotosphere=null;
    const contact=terrain.body===body&&photosphere(body)&&terrain.height<.00005&&!atPhotosphere;
    if(key===announced&&!contact)return;
    announced=key;
    if(contact)atPhotosphere=body;
    const subtitle=contact?t('space.photosphere','Photosphere'):site?label(body):body.id==='Moon'?'':body.parent?label({id:body.parent}):
      body.galaxy?'':body.primary||body.host||(
      body.center?t('space.milky','Milky Way'):t('space.solar','Solar System'));
    emit('area:entered',{id:'space:'+key,name:site||label(body),subtitle,first:true});
  }
  let horizonArt,horizonLoading=false,horizonRetry=0;
  let lastClock=0,prevTime=performance.now();
  // Keep the district map until the whole Earth fits inside the viewport.
  let earthMap=!!G.sys.real&&!link?.xyz;
  const observer=new T.Vector3(),directionInput=new T.Vector3();
  const attitude=new T.Euler(0,0,0,'YXZ');
  let piloting=false,departing=!!departureModel;
  const terrain=surface(G,observer,signal),rocks=flyby(signal,scene);
  const manual=pilot(scene,observer,signal,terrain,G,lights),motion=manual.state;
  const nearby=neighbourhood(signal);
  const air=atmosphere(G,bodies[0],observer,manual,departureModel?.layers);
  const showBearings=bearings(G,observer,label,signal);
  const study=observations(G,terrain,signal);
  // Space handles input outside the normal ground interaction loop.
  let lookedAfterLanding=false;
  const board={kind:'spaceRide',prompt:'Ride',enabled:false,label:'',use(){
    if(!board.enabled||G.focus!==board||!terrain.walking||G.uiHold||G.mode!=='play')return false;
    return G.sys.mount.manage(spacePet,'ride');
  }};
  G.interactables.push(board);
  signal.addEventListener('abort',()=>{
    if(G.focus===board)G.focus=null;
    const i=G.interactables.indexOf(board);
    if(i>=0)G.interactables.splice(i,1);
  },{once:true});
  const nav=navigation(G,observer,terrain,signal,label,body=>{
    // The camera is already at the rendered viewpoint, including after
    // inspecting a body from Maps. Continue from it without a relocation.
    if(!piloting){
      attitude.setFromQuaternion(camera.quaternion,'YXZ');
      yaw=attitude.y;pitch=attitude.x;roll=attitude.z;
      zoom=camera.fov/45;piloting=true;
    }
    motion.free=false;
    if(G.player.ride?.space)G.player.ride.takingOff=false;
    if(body.star)register(body);
    return bodies.find(other=>other.id===body.id)||body;
  },topSpeed,manual.velocity,camera);
  const local=()=>piloting?motion.near:current;
  function region(){
    if(observer.length()>=.997*HORIZON)return t('space.cosmic','Cosmic Horizon');
    if(piloting)return atlas.region||motion.region;
    if(current.minor||current.craft||!current.center&&!current.pin)return t('space.solar','Solar System');
    if(current.primary)return current.primary;
    if(current.host)return current.host;
    if(current.galaxy)return current.id;
    return t('space.milky','Milky Way');
  }
  if(link?.xyz){
    // Use the same equatorial frame as the stellar catalog, without inventing
    // a planet to orbit. The next flight departs from this exact point.
    current={id:'coordinates',pin:true,center:xyz(...link.xyz).multiplyScalar(LY)};
    ensureRide();
    observer.copy(current.center);piloting=true;
    yaw=-T.MathUtils.degToRad(link.heading??0);
    pitch=T.MathUtils.degToRad((link.tilt??90)-90);
    roll=T.MathUtils.degToRad(link.roll??0);
    zoom=link.zoom??1;
    model=new T.Group();
    model.visible=false;
    scene.add(model);
  }
  let restored=link?.resume,rendered=false;
  function checkpoint(){
    if(!rendered||!model||busy)return;
    const fix={version:1,pos:observer.toArray(),view:camera.quaternion.toArray(),
      zoom:air.active?camera.fov/45:zoom,yaw,pitch,roll,piloting,walking:terrain.walking};
    // The atmospheric camera can keep steering all the way to deep
    // space. Only fix the coordinates to Earth while actually near it.
    const b=!flight&&(air.active&&air.height<1600?bodies[0]:local());
    if(!b||b.pin||b.nebula)return fix;
    const offset=terrain.body===b?terrain.relative:observer.clone().sub(position(b,frameDate));
    const axes=new T.Object3D();
    if(!b.center&&!b.minor&&!b.craft)orient(axes,b.id,frameDate);
    return Object.assign(fix,{id:b.id,star:b.star,exoplanet:b.exoplanet,craft:!!b.craft,galaxy:b.galaxy,hostPlanet:b.hostPlanet,
      minor:b.minor?b.kind:undefined,offset:offset.toArray(),rotation:axes.quaternion.toArray(),
      surface:terrain.body===b});
  }
  function restoreView(fix,b,date){
    // Resume at rest. Never replay a boost or a guided route on reload.
    camera.quaternion.fromArray(fix.view).normalize();
    if(Number.isFinite(fix.zoom))zoom=clamp(fix.zoom,.04,3);
    if(b&&!fix.piloting){
      yaw=fix.yaw;pitch=fix.pitch;roll=fix.roll;
      return;
    }
    if(b){
      const axes=new T.Object3D();
      if(!b.center&&!b.minor&&!b.craft)orient(axes,b.id,date);
      const turn=axes.quaternion.multiply(new T.Quaternion().fromArray(fix.rotation).normalize().invert());
      const offset=new T.Vector3().fromArray(fix.offset).applyQuaternion(turn);
      camera.quaternion.premultiply(turn);
      if(fix.surface&&(hasGround(b)||envelope(b)))terrain.resume(b,model,date,offset,fix.walking);
      else observer.copy(position(b,date)).add(offset);
      motion.near=b;
      if(b.craft||b.minor)manual.track(b,position(b,date));
    }else observer.fromArray(fix.pos);
    piloting=true;
    attitude.setFromQuaternion(camera.quaternion,'YXZ');
    yaw=attitude.y;pitch=attitude.x;roll=attitude.z;
  }
  if(current.pin&&restored){restoreView(restored);restored=null;}
  function linkView(){
    const angles=new T.Euler().setFromQuaternion(camera.quaternion,'YXZ');
    return {go:'space',x:observer.x/LY,y:-observer.z/LY,z:observer.y/LY,unit:'ly',
      heading:(360-T.MathUtils.radToDeg(angles.y))%360,tilt:90+T.MathUtils.radToDeg(angles.x),
      roll:T.MathUtils.radToDeg(angles.z),zoom:clamp(camera.fov/45,.04,3)};
  }
  addViewShare(ui.panel.querySelector('.atlas-view-actions'),linkView);
  if(link?.spawn){
    current=bodies.find(b=>b.id===link.spawn.id);
    earthMap=false;yaw=0;pitch=0;
  }
  if(link?.site && Array.from(ui.site.options).some(o=>o.value===link.site))ui.site.value=link.site;

  ui.site.onchange=refresh;
  const selected=()=>bodies[+ui.target.value];
  function add(body) { ui.target.add(new Option(label(body),bodies.indexOf(body))); }
  fillDestinations(ui.target,t,id=>bodies.findIndex(b=>b.id===id));
  for(const b of bodies)if(b.type)ui.target.add(new Option(b.id+' · '+detail(b),bodies.indexOf(b)));
  if(linked&&bodies.includes(linked)&&!Array.from(ui.target.options).some(o=>+o.value===bodies.indexOf(linked)))add(linked);
  ui.target.value=String(Math.max(0,bodies.findIndex(b=>b.id===(link?.spawn?.id||destination||'Moon'))));
  extras(ui,bodies,label,signal,starRow);
  const atlas=chart(ui,bodies,label,distance,signal,body=>{
    ui.target.value=String(bodies.indexOf(body));refresh();
  });
  function refresh(){

    if(!flight)ui.heading.textContent=piloting?region():current.id==='Earth'?t('space.orbit','Orbit'):label(current);
    ui.note.textContent=piloting ? [observer.x,-observer.z,observer.y].map(v=>+(v/LY).toPrecision(7)).join(', ')+' '+t('space.ly','ly')

      :current.craft||current.type?detail(current)
      :current.parent?label({id:current.parent})+' · '+t('space.satellite','Calculated orbit · Illustrative surface')
      :current.exoplanet?t('space.generated','Generated terrain · estimated orbit')
      :current.galaxy?t('space.disk','Catalog position · illustrative galaxy')
      :current.star?[detail(current),t('space.star','Catalog position · illustrative star')].filter(Boolean).join(' · ')
      :t('space.utc','Solar System · UTC')+' '+new Date(sceneTime()).toISOString().slice(0,19).replace('T',' ');
    if(!flight&&!piloting&&!current.galaxy)ui.note.textContent=region()+' · '+ui.note.textContent;
    ui.speed.disabled=ui.target.disabled=busy||!!flight;
    ui.fly.disabled=busy||!!flight||(!!model&&!piloting&&selected()===current);
    ui.spawn.hidden=false;
    ui.spawn.disabled=ui.fly.disabled;
    if(busy) ui.status.textContent='';

    else if(!flight) {
      const now=new Date(sceneTime());
      ui.status.textContent=!piloting&&selected()===current?t('space.drag','Drag or use arrow keys to look around'):
        [label(selected()),detail(selected())].filter(Boolean).join(' · ')+' · '+distance((piloting||current.pin?observer:position(current,now)).distanceTo(position(selected(),now)));
    }
  }
  function close(){
    if(signal.aborted) return;
    emit('area:departed');
    G.sys.space?.challenge?.leave();
    abort.abort();manual.reset(); G.sys.space=null;
    G.focus=null;
    if(worldLabels) worldLabels.style.visibility=previousVisibility;
    ui.panel.remove();ui.css.remove();

    dispose(scene);if(chase)dispose(chase.stage);air.dispose();
  }
  const canDescend=()=>!terrain.walking&&!flight&&!busy&&!!model&&
    (motion.free||!!mu(local()||{})||air.active&&air.height<90000);
  function returnToWorld(){
    finish();
    close();
    G.sys.real?.returnFromSpace?.();
  }
  ui.exit.onclick=returnToWorld;
  function failure(error) {
    if(signal.aborted) return;
    console.warn('[space]',error);
    busy=false; refresh(); ui.status.textContent=t('space.failed','Download failed. Please try again.');
    lastClock=performance.now()+4000;
  }
  function ensureRide(){
    if(!G.player.ride?.space)G.sys.mount?.manage(spacePet,'ride');
    if(G.player.ride?.space)G.player.ride.takingOff=false;
  }
  async function travel(body,spawn=false,site=null) {
    if(signal.aborted||busy||flight||!spawn&&body===current&&model&&!piloting) return;
    if(spawn&&body.id==='Earth'&&G.sys.real)return returnToWorld();
    nav.cancel();
    busy=true; refresh();
    if(spawn||(!model&&link?.spawn&&!restored)){
      emit('area:departed',{space:G.sys.space,id:body.id,name:site?.name||label(body),
        lat:site?.lat,lon:site?.lon,pending:()=>busy});
    }else if(model)emit('area:departed');
    try {
      const next=await globe(body,signal);
      if(signal.aborted) return dispose(next);
      busy=false;
      air.stop();earthMap=false;roll=0;camera.near=.01;announced=null;
      if(!site||!hasGround(body))ensureRide();
      if(spawn){
        manual.reset();directionInput.setScalar(0);
        if(model)dispose(model);
        model=null;piloting=earthMap=false;
        zoom=1;pitch=yaw=0;
      }
      if(!model) {
        current=body;model=next;scene.add(model);
        const date=new Date(sceneTime());
        observer.copy(position(body,date));
        if(restored){
          restoreView(restored,body,date);restored=null;
        }else if(site||hasSurface(body)){
          if(!site||envelope(body))terrain.approach(body,model,site,camera,date);
          else if(hasGround(body))terrain.spawn(body,model,site,camera,date);
          else{
            orient(model,body.id,date);
            const q=horizon(model,site.lat,site.lon).invert();
            observer.addScaledVector(new T.Vector3(0,1,0).applyQuaternion(q),body.radius*1.28);
            camera.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-1.42));
          }
          lunarArrival=body===moonSite&&!site;
          motion.near=body;piloting=true;
          attitude.setFromQuaternion(camera.quaternion,'YXZ');yaw=attitude.y;pitch=attitude.x;roll=attitude.z;
        }
      }
      else {
        // A guided transfer begins and ends outside the two surfaces.
        // Compute offsets before adding large stellar coordinates.
        const date=new Date(sceneTime()),a=position(current,date),b=position(body,date);
        const axis=b.clone().sub(observer).normalize();
        if(!axis.lengthSq())axis.set(0,0,1);
        const side=new T.Vector3(0,1,0).cross(axis).normalize();
        const inbound=axis.clone().negate().addScaledVector(side,.58).normalize();
        const fit=Math.max(1,.86/camera.aspect);
        const range=b=>hasSurface(b)?1+arrivalHeight(b)/b.radius:(b.type==='hole'?10:3.32)*fit;
        const start=observer.clone();
        piloting=false;manual.reset();directionInput.setScalar(0);
        const end=b.clone().addScaledVector(inbound,range(body)*(radiusOf(body)||0));
        const km=start.distanceTo(end);
        scene.add(next);
        // Physical lengths stay in km. Only the travel time changes with warp.
        const curve=Math.max(0,Math.log(km/1e7));
        const k=curve<.1?0:curve;
        const peak=k?k*Math.expm1(k)/(Math.expm1(k)-k):2;
        const seconds=6+Math.max(0,Math.log10(km/1e5))+curve*1.6+Math.max(0,Math.log2(km/(3*LY)))*3;
        const duration=Math.max(km/topSpeed*peak,seconds/Number(ui.speed.value));
        earthMap=false;
        flight={next,body,start,end,km,a,b,inbound,t:0,thrust:0,duration,curve:k,axis:end.clone().sub(start).normalize()};
        observer.copy(start);
        yaw=0;pitch=0;zoom=1;
      }
      refresh();
    } catch(e){if(!model&&link?.spawn){console.warn('[space] spawn',e);close();return;}failure(e);}
  }
  ui.fly.onclick=()=>{finish();travel(selected());};
  ui.spawn.onclick=()=>{finish();travel(selected(),true);};
  ui.visitHorizon=(direction,date)=>{
    if(signal.aborted||busy||flight)return;
    const destination=horizonLink(direction,date,bodies[0]);
    finish();close();launch(G,finish,false,destination);
  };
  ui.visitPlace=(body,site)=>{
    if(signal.aborted||busy||flight)return;
    const previous=bodies.findIndex(b=>b.exoplanet);
    if(body.exoplanet&&previous>=0){
      bodies[previous]=body;
      const opt=Array.from(ui.target.options).find(o=>+o.value===previous);
      if(opt)opt.textContent=label(body);
    }else if(!bodies.includes(body)){bodies.push(body);add(body);}
    ui.target.value=String(bodies.indexOf(body));
    finish();travel(body,true,site);
  };
  function arriveEarth(date){
    ensureRide();
    air.arrive(camera,date);
  }
  // A single distress site in the Moon's sunward approach. Work in lunar
  // kilometres until the final camera transform, then render the hull in metres.
  const moonSite=bodies.find(b=>b.id==='Moon'),wreckPoint=new T.Vector3(),siteAxes=new T.Object3D();
  let lunarArrival=false,salvage,loadingWreck=false,atWreck=false;
  function findWreck(renderer,date){
    atWreck=false;
    if(!G.sys.space?.canPlay||!piloting||!moonSite||terrain.body&&terrain.body!==moonSite)return;
    const center=position(moonSite,date);
    const radius=moonSite.radius+arrivalHeight(moonSite);
    if(Math.abs(observer.distanceTo(center)-radius)>15)return;
    const up=center.clone().negate().normalize().applyAxisAngle(new T.Vector3(0,1,0),.55);
    orient(siteAxes,'Moon',date);
    const v=up.clone().applyQuaternion(siteAxes.quaternion.clone().invert());
    const basis=horizon(siteAxes,Math.asin(clamp(v.y,-1,1))*180/Math.PI,Math.atan2(-v.z,v.x)*180/Math.PI).invert();
    // Offset to port of the main descent corridor, away from the direct line of flight.
    wreckPoint.set(-.026,-.084,-.014).applyQuaternion(basis).addScaledVector(up,radius);
    if(terrain.body===moonSite)wreckPoint.sub(terrain.relative);
    else wreckPoint.add(center).sub(observer);
    const metres=wreckPoint.length()*1000;
    if(metres>12000)return;
    if(!salvage&&!loadingWreck){
      loadingWreck=true;
      import('./flight/challenge.js').then(({distressSite})=>{
        if(!signal.aborted)salvage=distressSite();
      }).catch(error=>console.warn('[distress]',error));
    }
    if(!salvage||metres<1)return;
    wreckPoint.multiplyScalar(1000).applyQuaternion(camera.quaternion.clone().invert());
    if(wreckPoint.z>=0)return;
    const half=-wreckPoint.z*Math.tan(camera.fov*Math.PI/360);
    if(Math.abs(wreckPoint.x)>half*camera.aspect+12||Math.abs(wreckPoint.y)>half+12)return;
    salvage.draw(renderer,camera,wreckPoint,metres);
    atWreck=metres<160 && Math.abs(wreckPoint.x)<half*camera.aspect && Math.abs(wreckPoint.y)<half;
  }
  const slots=Array.from({length:6},()=>({kind:'flightActivity',enabled:false}));
  G.interactables.push(...slots);
  signal.addEventListener('abort',()=>{
    salvage?.dispose();
    for(const item of slots){
      const i=G.interactables.indexOf(item);
      if(i>=0)G.interactables.splice(i,1);
    }
    clearActivity();
  },{once:true});
  function clearActivity(){
    if(slots.includes(G.focus))G.focus=null;
    if(slots.includes(G.focusChoices[0]))G.focusChoices.length=0;
    if(slots.includes(G.numberedChoices[0]))G.numberedChoices.length=0;
    for(const item of slots)item.enabled=false;
  }
  function offerActivity(){
    clearActivity();
    if(G.uiHold||G.mode!=='play'||!G.sys.net?.spaceActions)return;
    const items=G.sys.net.spaceActions(G.sys.space);
    if(!items.length)return;
    G.focusChoices.length=G.numberedChoices.length=0;
    items.forEach((action,i)=>{
      const item=Object.assign(slots[i],action,{enabled:true});
      if(items.length>1){G.focusChoices.push(item);G.numberedChoices.push(item);}
    });
    G.focus=slots[0];
  }

  function input(dt){
    const pending=G.pendingChoice;
    if(slots.includes(pending?.item)){
      G.pendingChoice=null;
      const {item,prompt,label}=pending;
      if(item.enabled&&item.prompt===prompt&&item.label===label)item.use();
      return;
    }
    if(G.intent.interact && slots.includes(G.focus) && G.focus.enabled){G.focus.use();return;}
    if(G.sys.space?.challenge)return;
    const it=G.intent;
    if(terrain.walking&&it.lookY)lookedAfterLanding=true;
    if(it.interact&&G.focus===board){board.use();return;}
    if(study.input(it))return;
    nav.input(it);
    motion.boost=it.boost;
    if(air.active){
      air.steer(it,canDescend());

      return;
    }
    directionInput.set(it.moveX,it.jumpHeld?1:0,-it.moveZ);
    if(directionInput.lengthSq()<.0004||busy||!model)directionInput.setScalar(0);
    else directionInput.clampLength(0,1).multiplyScalar(it.sprint?1.6:1);
    if(it.drop&&canDescend()&&model){
      motion.free=!motion.free;
      if(local()?.id==='Earth'&&G.sys.real)arriveEarth(new Date(sceneTime()));
      else if(!piloting){attitude.setFromQuaternion(camera.quaternion,'YXZ');pitch=attitude.x;yaw=attitude.y;}
      piloting=true;return;
    }
    // Looking around a visited asteroid or station orbits the moving
    // subject. Only propulsion leaves this inspection frame.
    const lookAway=!flight&&!current.minor&&!current.craft&&!current.type&&!current.exoplanet&&(it.lookX||it.lookY);
    if(!piloting&&!busy&&model&&(directionInput.lengthSq()||lookAway)){
      // Steering permanently disengages the route at its actual location.
      if(flight){
        dispose(flight.next);flight=null;
      }
      camera.position.setScalar(0);
      attitude.setFromQuaternion(camera.quaternion,'YXZ');
      pitch=attitude.x;yaw=attitude.y;piloting=true;zoom=1;
      refresh();
    }
    // The surface controller consumes each drag in the local frame.
    // Applying it here too used to turn the camera twice near a landing.
    if(!terrain.anchored){
      const c=piloting?Math.cos(roll):1,s=piloting?Math.sin(roll):0;
      yaw-=c*it.lookX+s*it.lookY;
      const limit=piloting?Math.PI/2:1.48;
      pitch=clamp(pitch+(piloting||current.pin||flight?-1:1)*(c*it.lookY-s*it.lookX),-limit,limit);
    }
    if(it.zoom)zoom=clamp(zoom*Math.exp(it.zoom*.22),!piloting&&current.type==='hole'?.04:.2,3);
  }
  let nextLocalCheck=0,wasWalking=false,frameDate=new Date(sceneTime());
  // Sample the same ephemeris and camera as the last frame, at HUD cadence.
  // The location readout stays local even when aiming at a distant world.
  const normal=new T.Vector3(),toStar=new T.Vector3(),inverse=new T.Quaternion();
  function reading(){
    const body=flight?.body||local();
    if(body?.exoplanet){
      const gap=terrain.body===body?terrain.height:observer.distanceTo(position(body,frameDate))-body.radius;
      return {body,temp:body.temperature,source:t('exo.temperature','Equilibrium estimate · NASA Exoplanet Archive'),
        range:gap>=10000?compactKm(gap,2):distanceKm(Math.max(0,gap))};
    }
    if(body?.star&&body.radius){
      const gap=terrain.body===body?terrain.height:observer.distanceTo(body.center)-body.radius;
      return {body,temp:body.temperature,source:body.temperatureSource||(Number.isFinite(body.temperature)?t('space.colorTemp','Estimated from stellar color'):undefined),
        range:gap>=.01*LY?compactLy(gap):gap>=10000?compactKm(gap,2):distanceKm(Math.max(0,gap))};
    }
    if(body?.minor||body?.craft){
      const gap=Math.max(0,observer.distanceTo(position(body,frameDate))-(radiusOf(body)||0));
      return {body,range:gap>=10000?compactKm(gap,2):distanceKm(gap)};
    }
    if(!body||!body.radius||body.center&&!body.rock)return {body};
    const center=position(body,frameDate);
    normal.subVectors(observer,center);
    const gap=terrain.body===body?terrain.height:normal.length()-body.radius;
    const incidence=-normal.normalize().dot(center.clone().normalize());
    const temp=temperature(body,incidence);
    const source=body.id==='Moon'?t('space.moonTemp','Estimated surface temperature · Sun angle · NASA Moon Facts'):
      body.id==='Sun'?'NASA · Photosphere':['Jupiter','Saturn','Uranus','Neptune'].includes(body.id)?
      'NASA · Mean at 1 bar':'NASA · Mean surface temperature';
    // On foot clearance is always zero. Report signed terrain elevation
    // relative to each data set’s datum, retaining clearance in flight.
    const range=terrain.walking&&terrain.body===body&&elevationSources[body.id]?
      shortDistance((terrain.floor-body.radius)*1000):
      piloting||flight?(gap>=10000?compactKm(gap,2):distanceKm(Math.max(0,gap))):'';
    return {body,temp,source,range};
  }
  let lens=1,sonic=false,luminal=false;
  let clockBody=null,here=0,far=0,factor=1;
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  function instruments(dt,elapsed){
    const body=!flight&&local();
    const hole=body?.type==='hole'?body:null;
    if(clockBody!==hole){clockBody=hole;here=far=0;factor=1;}
    if(hole){
      // Schwarzschild coordinate time per proper second for a hovering
      // observer. Stay outside the same safety radius as manual flight.
      const r=piloting?observer.distanceTo(hole.center)/hole.radius:camera.position.length();
      factor=1/Math.sqrt(1-1/Math.max(1.08,r));
      if(dt&&!busy){here+=elapsed;far+=elapsed*factor;}
    }
    if(!dt||busy)return;
    const speed=flight?.rate??(piloting?motion.rate:0);
    // Mach 1 is a familiar Earth-air reference, not sound in a vacuum.
    // Hysteresis keeps a small speed fluctuation from repeating the toast.
    const light=speed>=LIGHT_SPEED*(1-1e-8);
    if(light&&!luminal)
      emit('toast',{kind:'info',text:speed<1.01*LIGHT_SPEED?t('speed.light','Traveling at light speed'):t('speed.beyond','Passed light speed')});
    else if(speed>=.343&&!sonic&&speed<LIGHT_SPEED)
      emit('toast',{kind:'info',text:air.active&&air.height<15?t('speed.sonic','Traveling at the speed of sound'):t('speed.sound','Passed Earth’s speed of sound')});
    sonic=speed>=.343||sonic&&speed>.26;
    luminal=light||luminal&&speed>.75*LIGHT_SPEED;
  }
  function draw(renderer,world,eye){
    const now=performance.now(),dt=G.mode!=='play'||G.uiHold||document.hidden||now-prevTime>500?0:Math.min(motion.free||terrain.walking ? .35:.15,(now-prevTime)/1000),date=new Date(sceneTime());
    const elapsed=(now-prevTime)*.001;
    prevTime=now;frameDate=date;
    const solarDt=study.zoom>1&&!document.hidden?Math.min(.1,elapsed):dt;
    if(!reduceMotion.matches)stellarClock.value+=solarDt;
    lens+=(study.zoom-lens)*(reduceMotion.matches?1:1-Math.exp(-Math.min(.1,elapsed)*7));
    if(!flight&&now-lastClock>1000){
      lastClock=now;refresh();
    }
    camera.aspect=renderer.domElement.clientWidth/Math.max(1,renderer.domElement.clientHeight);
    camera.fov=(flight||current.pin||piloting?45*zoom:45)/lens;camera.updateProjectionMatrix();
    const fit=Math.max(1,.86/camera.aspect);
    if(model?.userData.earth)model.userData.earth.visible=false;
    const localBodies=nearby(now,observer,bodies,nav.target||current);
    if(departing){
      air.start(eye,date);departing=false;piloting=true;refresh();
    }
    if(!model&&world&&eye){renderer.render(world,eye);return;}
    if(model&&now>=nextLocalCheck&&(!air.active||air.height>1.5)){
      nextLocalCheck=now+1500;
      if(observer.length()<50*AU&&(!air.active||air.height>1200))localCatalog();
      if(current.craft||current.id==='Earth'||observer.distanceTo(position(bodies[0],date))<100000)ui.orbiters();
    }
    ambient.intensity=air.active ? .44:.24;
    if(model){
      light.intensity=3.1;
      const center=position(current,date);
      const sun=current.orbit?current.center.clone().sub(center):current.center||current.id==='Sun'?new T.Vector3(3,1,4):center.clone().negate();
      light.position.copy(sun).normalize();
      if(current.craft)ambient.intensity=.62;
      if(!piloting&&!flight&&!current.center)orient(model,current.id,date);
      // A single, camera-relative astronomical frame. Normalize lengths only
      // after subtracting the observer so apparent angular size is preserved.
      if(flight){
        const f=flight;
        advance(f,dt);
        // Retarget the live endpoint. Even a short transfer can carry a
        // small moon hundreds of kilometres past its departure-time fix.
        if(!f.body.center||f.body.orbit){
          const offset=position(f.body,date).sub(f.b);
          f.b.add(offset);f.end.add(offset);
          f.axis.subVectors(f.end,f.start).normalize();
          f.halfKm=f.start.distanceTo(f.end)*Math.min(f.progress,1-f.progress);
        }
        // Work from the closer endpoint to retain precision on approach.
        observer.copy(f.t<.5?f.start:f.end).addScaledVector(f.axis,f.t<.5?f.halfKm:-f.halfKm);
        camera.position.set(0,0,0);
        const aim=f.b.clone().sub(observer).normalize();
        if(!aim.lengthSq())aim.copy(f.inbound).negate();
        camera.lookAt(aim);camera.rotateY(yaw);camera.rotateX(pitch);
        const phase=f.t<.5?t('space.burn','Accelerating'):t('space.brake','Braking');
        ui.heading.textContent=phase;
        ui.note.textContent=label(f.body)+' · '+distance(observer.distanceTo(f.end));
        ui.status.textContent=rateText(f.rate)+' · '+Math.round(100*f.t)+'%';
        const place=(mesh,body,location,amount)=>{
          const seen=sightline(body,date,observer,location);
          const delta=seen.clone().sub(observer);
          const radius=radiusOf(body);
          // No physical radii for galaxy illustrations or unknown star sizes.
          // These models fade from view outside inspection range.
          const scale=radius?radius/Math.max(radius,delta.length()):1/(3.32*fit+amount*1e4);
          mesh.visible=scale>.00012;
          projectGlobe(mesh,body,seen,date,delta.length(),100*scale);
          mesh.position.copy(delta.normalize().multiplyScalar(100));
        };
        if(!current.pin)place(model,current,center,f.progress);
        place(f.next,f.body,f.b,1-f.progress);
        if(f.body.orbit)light.position.subVectors(f.body.center,f.b).normalize();
        else if(!f.body.center&&f.body.id!=='Sun')light.position.copy(f.b).negate().normalize();
        if(f.t===1){
          dispose(model);model=f.next;current=f.body;flight=null;
          if(hasSurface(current)){
            // Continue from the last transfer frame, including any player
            // look and zoom. Do not reframe the world for the viewport.
            piloting=true;motion.near=current;
            attitude.setFromQuaternion(camera.quaternion,'YXZ');
            yaw=attitude.y;pitch=attitude.x;roll=attitude.z;
          }else{
            zoom=1;model.position.setScalar(0);model.scale.multiplyScalar(1/model.scale.x);model.visible=true;
            const n=current.center?new T.Vector3(3,1,4).normalize():f.b.clone().negate().normalize();
            yaw=Math.atan2(f.inbound.x,f.inbound.z)-Math.atan2(n.x,n.z)-.52;
            pitch=Math.asin(f.inbound.y)-Math.asin(n.y);
          }
          milestone=current.id==='Sun'?'sun_chaser':current.star?'interstellar':current.galaxy?'beyond_milky_way':null;
          refresh();
        }
      }else if(piloting){
        camera.position.setScalar(0);
        if(air.active)air.guide(camera,directionInput,dt,date);
        else{
          if(!terrain.body)roll*=Math.exp(-dt*.9);
          camera.rotation.set(pitch,yaw,roll,'YXZ');
        }
        // Synchronize the initial orbital offset with the pilot's first
        // gravity frame. The Moon travels kilometres during asset loading.
        if(lunarArrival){
          lunarArrival=false;
          if(current===moonSite&&terrain.body===moonSite)
            observer.copy(position(moonSite,date)).add(terrain.relative);
        }
        const before=motion.near;
        if(nav.target||nav.following){
          motion.free=false;
          directionInput.setScalar(0);
        }
        manual.update(busy?0:dt,directionInput,camera,localBodies,current,model,date,now,air.active?air.ground:null,nav.target||selected(),field?.near,nav);
        if(terrain.body){
          if(air.active){air.stop();zoom=camera.fov/45;}
          earthMap=false;
          attitude.setFromQuaternion(camera.quaternion,'YXZ');yaw=attitude.y;pitch=attitude.x;roll=attitude.z;
          if(terrain.walking&&!wasWalking)milestone=terrain.body.id==='Moon'?'moonwalker':terrain.body.id==='Mars'?'martian':null;
        }
        if(terrain.walking&&!wasWalking){
          lookedAfterLanding=false;
          G.sys.mount?.dismount();
          if(!summoned())G.sys.mount?.manage(spacePet,'summon');
        }
        wasWalking=terrain.walking;
        if(before!==motion.near)refresh();
        if(G.sys.real&&!air.active&&motion.near?.id==='Earth'&&
           observer.distanceTo(position(bodies[0],date))<8000)arriveEarth(date);
        if(air.active){
          const km=air.locate();
          earthMap=!!G.sys.real&&km<100;
          if(km<=.085&&dt>0){
            air.render(renderer,world,eye,scene,camera,dt,date,bodies[1],pose,direct,current===bodies[0]?model:manual.meshes.get(bodies[0]));
            air.exit();close();return;
          }
        }
        if(motion.near?.orbit)light.position.subVectors(motion.near.center,position(motion.near,date)).normalize();
        else if(motion.near&&!motion.near.center&&motion.near.id!=='Sun')
          light.position.copy(position(motion.near,date)).normalize().negate();
      }else{
        {
          const view=light.position.clone().applyAxisAngle(new T.Vector3(0,1,0),yaw+.52);
          const angle=Math.asin(clamp(view.y,-1,1));
          view.y=0;view.normalize().multiplyScalar(Math.cos(clamp(angle+pitch,-1.5,1.5)));
          view.y=Math.sin(clamp(angle+pitch,-1.5,1.5));
          if(current.craft){
            const radial=current.relative(date);
            const earth=model.userData.earth;
            earth.visible=true;earth.position.copy(radial).setLength(-450);
            earth.scale.setScalar(450*solar[current.parent]/radial.length());orient(earth,current.parent,date);
            view.copy(radial).normalize();
            const across=new T.Vector3(0,1,0).cross(view).normalize();
            if(current.orbiter){
              view.set(.27,.47,.84).normalize().applyAxisAngle(new T.Vector3(1,0,0),-pitch)
                .applyAxisAngle(new T.Vector3(0,1,0),yaw).applyQuaternion(model.children[0].quaternion);
            }else view.applyAxisAngle(across,-pitch-.84).applyAxisAngle(new T.Vector3(0,1,0),yaw+.35);
          }
          const range=Math.max(current.id==='Saturn'?2.5:1.08,(current.id==='Saturn'?6:current.type==='hole'?10:3.32)*zoom*fit);
          camera.position.copy(view).multiplyScalar(range);
          camera.lookAt(0,0,0);
        }
        observer.copy(center).addScaledVector(camera.position,radiusOf(current)||0);
        if(current.craft||current.minor)manual.track(current,center);
      }
    }
    instruments(dt,elapsed);
    const fraction=observer.length()/HORIZON;
    if(fraction>.85&&!horizonArt&&!horizonLoading&&now>horizonRetry){
      horizonLoading=true;
      import('./sky/cosmicHorizon.js').then(({cosmicHorizon})=>{
        if(!signal.aborted)horizonArt=cosmicHorizon(scene);
      }).catch(()=>{horizonRetry=performance.now()+15000;}).finally(()=>{horizonLoading=false;});
    }
    horizonArt?.(observer,camera,fraction,dt,G.mode==='play'&&!busy);
    skyDome.material.uniforms.localBand.value=1-T.MathUtils.smoothstep(observer.length()/LY,1000,40000);
    pose.update(dt,flight||(piloting?motion:null),camera.aspect,G.intent.lookX||0,terrain.walking,
      camera.quaternion,flight?.axis||(air.active?air.velocity:manual.velocity));
    skyDome.position.copy(camera.position);
    if(model&&!piloting)manual.background(camera,localBodies,date,current,flight?.body);
    const occluded=air.active&&air.height<12;
    const brightSky=air.active&&air.height<5&&observer.dot(air.up)<-observer.length()*.08;
    const hideStars=brightSky||(air.active&&air.height<.22)||air.belowHorizon(camera);
    if(field&&model)field.update(camera,observer,now,hideStars||observer.length()>1e5*LY,null,G.intent);
    if(model)atlas.update(now,observer,current,flight,null,{field,camera,model,flight,current,piloting,date,localBodies,passing:manual.meshes});
    if(!occluded&&model&&terrain.height>10)rocks(observer,date,current.minor?current:null,manual.meshes);
    const focus=showBearings(camera,date,localBodies,nav.target||selected(),
      piloting&&!flight&&!busy&&!terrain.walking&&(!air.active||air.height>1.45),
      field?.near,motion.visible,nav.focus,(!terrain.body||terrain.height>10||normal.set(0,0,-1).applyQuaternion(camera.quaternion).dot(terrain.up)>-.1)&&(!air.active||air.height>45));
    // A visible loop is in front of the star. Prefer Examine over a new route.
    const feature=terrain.feature&&terrain.height<terrain.body.radius;
    const subject=local();
    const inspect=!feature&&(subject?.exoplanet||subject?.type)&&(!piloting||
      terrain.walking||((focus===subject||!focus&&terrain.body===subject)&&
        observer.distanceTo(position(subject,date))<(subject.type==='hole'?25:7)*subject.radius));
    nav.offer(!model||busy||flight||feature||inspect?null:piloting?focus:current,date);
    // Look down to inspect the ground. At normal walking pitch offer the bear.
    if(G.focus===board)G.focus=null;
    board.enabled=terrain.walking&&!G.player.ride?.space&&!!G.sys.mount&&!busy&&!flight&&
      !nav.target&&!G.uiHold&&G.mode==='play'&&
      (!lookedAfterLanding||normal.set(0,0,-1).applyQuaternion(camera.quaternion).dot(terrain.up)>-.55);
    if(board.enabled){
      board.label=G.world.stable?.names?.[spacePet]||t('pets.bear','Galactic Bear');
      if(!feature)G.focus=board;
    }
    study.offer(camera,model&&(piloting||inspect)&&!busy&&!flight&&!nav.target,inspect?subject:null,factor,
      subject===current?model:manual.meshes.get(subject));
    if(board.enabled&&feature&&G.focus?.kind==='observation'){
      G.focusChoices.push(G.focus,board);
    }
    if(air.active){
      if(air.render(renderer,world,eye,scene,camera,dt,date,bodies[1],pose,direct,current===bodies[0]?model:manual.meshes.get(bodies[0])))return;
    }else renderer.render(scene,camera);
    if(!chase)prepareChase();
    bear.visible=!!summoned();
    const riding=bear.visible&&G.player.ride?.space&&!G.player.ride.rocket;

    if(bear.visible&&!riding){
      bear.position.copy(pose.companion);
      bear.quaternion.copy(pose.animal);
      bear.userData.animate(pose.time,pose.power);
    }
    if(riding)rider??=flightRider(bear);
    // Keep the feature alive during an inspection. Navigation
    // and physics remain paused with every other Examine dialogue.
    // The atmosphere pass uses the mounted hull. Beyond it, use the
    // camera-relative flight pose so Earth coordinates never enter the orbit scene.
    const aboard=!!G.player.ride?.rocket;
    if(aboard&&!flightShip){flightShip=rocket();chase.stage.add(flightShip)}
    if(flightShip){
      flightShip.visible=aboard;
      if(aboard){
        flightShip.position.copy(pose.position);
        flightShip.quaternion.copy(pose.rotation);
        flightShip.userData.burn(pose.power,pose.time);
      }
    }
    if(terrain.draw(renderer,camera,solarDt,bear,riding,chase,rider,pose)){
      if(aboard)chase.draw(renderer,camera.aspect,pose,dt,null,null);
      return;
    }
    // A luminous disc fills more of the hull's sky throughout approach.
    const glow=photosphere(terrain.body)?Math.pow(terrain.body.radius/
      (terrain.body.radius+Math.max(0,terrain.height)),2):0;
    if(glow)toStar.copy(terrain.up).negate().applyQuaternion(inverse.copy(camera.quaternion).invert());
    chase.draw(renderer,camera.aspect,pose,dt,riding?bear:null,rider,glow,terrain.body?.color,glow?toStar:undefined);
  }
  G.sys.space={
    input,close,returnToWorld,linkView,checkpoint,mini:atlas.mini,camera,
    surveyPoint(){
      // Preserve simulation axes in km. Body-relative offsets retain surface
      // detail that can be lost when adding a distant star's position.
      const fix=checkpoint();
      const {x,y,z}=observer;
      return {world:'Space',x,y,z,body:fix?.id,offset:fix?.offset,rotation:fix?.rotation};
    },
    get canPlay(){return !!model&&!busy&&!flight&&!nav.target&&!earthMap&&!terrain.walking;},
    get atWreck(){return atWreck;},
    get starSite(){
      // Map arrivals skim above the plasma. Use the active stellar surface
      // instead of requiring exact hull contact or relying on the map selection.
      const body=terrain.body;
      return this.canPlay && photosphere(body) && local()===body && terrain.height<=arrivalHeight(body)*1.01 ? body.id : null;
    },
    get source(){return study.source;},
    arrival(){
      if(!model||flight||busy||nav.target||earthMap||signal.aborted)return;
      const body=local();
      // Avoid narrating a fly-through or a low district flight.
      if(body?.id==='Earth'&&air.active&&air.height<100)return;
      return spaceArrival(body,atlas.region,observer,label,motion.region===t('space.intergalactic','Intergalactic space'));
    },
    get navigating(){return !!nav.target||nav.holding;},
    get canDescend(){return canDescend();},
    get earthMap(){return earthMap;},
    get elevation(){return air.active?air.elevation:undefined;},

    get airborne(){return !terrain.walking;},
    readout:()=>{
      if(nav.target){
        const here=local(),place=here&&!here.pin?label(here):region();
        const target=label(nav.target);
        return {place,detail:rateText(motion.rate),region:(target===place?'':target+' · ')+nav.reading(compactLy),bearing:''};
      }
      if(clockBody&&!flight){
        const seconds=n=>number(n,{maximumFractionDigits:1});
        return {place:label(clockBody),detail:t('hole.factor','Distant clock ×{rate}',{rate:number(factor,{maximumFractionDigits:4})}),
          region:t('hole.clocks','Here {here}s · Far {far}s',{here:seconds(here),far:seconds(far)}),bearing:''};
      }
      const {body,temp,source,range}=reading();
      if(!flight&&!piloting&&body?.exoplanet)return {place:label(body),detail:range,region:body.primary,temp,source,bearing:atlas.bearing()};
      if(!flight&&!piloting&&(body?.minor||body?.craft)){
        return {place:label(body),detail:range,region:region(),bearing:atlas.bearing()};
      }
      const place=!body?region():body.id==='Earth'?t('space.orbit','Orbit'):label(body);
      const detail=flight?rateText(flight.rate||0)+' · '+Math.round(flight.t*100)+'%':
        terrain.walking?rateText(terrain.walkRate):piloting?(motion.free?(motion.orbit?t('space.boundOrbit','Orbit'):t('space.freeFall','Free fall'))+' · ':'')+rateText(motion.rate):busy||lastClock>performance.now()?ui.status.textContent:atlas.nearest();
      const context=range?range:flight?compactLy(observer.distanceTo(flight.end)):
        piloting&&!body?(observer.length()>.99*HORIZON?compactLy(observer.length())+' '+t('space.fromEarth','from Earth'):
          compactLy(observer.length())+' '+t('space.fromSun','from Sun')):place!==region()?region():'';
      return {bearing:atlas.bearing(),place,detail,region:context,temp,source};
    },
    map(body,header,layer){body.append(ui.panel);atlas.attach(header,layer);refresh();return ()=>{atlas.hide();ui.panel.remove();};},
    draw(renderer,world,eye){
      try{
        const session=G.sys.space?.challenge;
        if(session){
          try{
            showBearings(camera,frameDate,[],null,false);
            offerActivity();
            session.draw(renderer);prevTime=performance.now();return;
          }
          catch(error){console.warn('[activity]',error);session.leave();}
        }
        clearActivity();
        draw(renderer,world,eye);
        try{
          findWreck(renderer,frameDate);
          offerActivity();
        }catch(error){console.warn('[space activity]',error);}
        rendered=!!model&&!signal.aborted;

        announcePlace();
        // Award only after the destination or landing site rendered successfully.
        if(milestone){
          const title=milestone;
          milestone=null;
          unlockTitle(title);
        }
      }catch(error){

        console.error('[space]',error);close();
      }
    }
  };
  if(link?.spawn?.craft)ui.orbiters();
  if(departing){
    model=departureModel.mesh;
  }
  if(current.pin&&!link?.resume)emit('area:departed',{space:G.sys.space,name:t('space.map','Star map')});
  const initial=departing||current.pin?Promise.resolve(refresh()):travel(current,false,link?.place);
  function localCatalog(){
    if(localCatalog.ready===quarter()||Date.now()<localCatalog.retry)return;
    if(localCatalog.pending)return;
    localCatalog.pending=true;
    prepareDestination().then(()=>{
      if(satellites.length)localCatalog.ready=quarter();
      else localCatalog.retry=Date.now()+60000;
      localCatalog.pending=false;
      if(signal.aborted)return;
      for(const moon of satellites){
        if(bodies.some(b=>b.id===moon.id))continue;
        bodies.push(moon);
        let group=Array.from(ui.target.children).find(g=>g.dataset.parent===moon.parent);
        if(!group){
          group=document.createElement('optgroup');group.dataset.parent=moon.parent;
          group.label=t('space.moons','Moons of {planet}',{planet:label({id:moon.parent})});
          ui.target.append(group);
        }
        group.append(new Option(label(moon),bodies.length-1));
      }
    });
  }
  ui.localCatalog=localCatalog;
  if(link?.spawn?.parent)localCatalog();
  const known=new Set(bodies.map(b=>b.id));
  function register(body){
    if(known.has(body.id))return;
    known.add(body.id);
    if(!bodies.some(b=>b.id===body.id)){bodies.push(body);add(body);}
  }
  field=regionalSky(scene,signal,register,true,departureModel?.stars);
  const routes=Promise.allSettled([
    data('routes',signal).then(rows=>{if(!signal.aborted)for(const row of rows)register(starRow(row));}),
    data('galaxies',signal).then(rows=>{
      if(!signal.aborted)for(const [id,a,b,c] of rows)register({id,center:xyz(a,b,c).multiplyScalar(PC),galaxy:true});
    })
  ]);
  if(destination)Promise.all([initial,bodies.some(b=>b.id===destination)?null:routes]).then(()=>{
    if(!model||signal.aborted||piloting||flight)return;
    const index=bodies.findIndex(b=>b.id===destination);
    if(index<0)return failure(new Error('Unknown destination'));
    ui.target.value=String(index);
    if(selected()!==current)travel(selected());
  });
}
