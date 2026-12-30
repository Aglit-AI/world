import {universeMap} from './universeMap.js';
import {mapCaption,planetMap} from './planetMap.js';
import {places} from '../objects/places.js';
import {t,number} from '../../../i18n.js';
import {compactKm} from '../../../distance.js';
import {position,AU,LY} from '../objects/models.js';

import {minorPlanets} from '../objects/minor.js';
import {finder} from './finder.js';
import {PlanetOrbitalPeriod} from '../astronomy/astronomy.js';
import {radiusOf} from '../sky/sky.js';

// Compress the radius range without shrinking the pointer target.
// Unknown sizes retain a neutral marker.
function marker(body){
  const km=radiusOf(body);
  return km?Math.min(14,3+1.58*Math.log1p(km/1000)):5;
}

const palette={Earth:'#69d5ff',Sun:'#ffcb68',Moon:'#eae5df',Mars:'#fa8060',Jupiter:'#efbc91',
  Saturn:'#ffe6b0',Venus:'#ffe995',Uranus:'#a4faff',Neptune:'#718aff',Mercury:'#c5b9ae'};

// Solar positions are orthographic, in kilometres. Closely spaced bodies
// share a pixel at overview scale. Only the text and hit areas are offset.
export function chart(ui,bodies,label,distance,signal,select){
  const sky=finder(),paths=new Map();
  let minor,orbitController;
  function suspendOrbits(){
    orbitController?.abort();orbitController=null;minor=null;
  }
  signal.addEventListener('abort',suspendOrbits,{once:true});
  // Sample heliocentric ephemerides for a sidereal period instead of assuming
  // circular, coplanar orbits. Build one path per draw on mobile.
  function tracks(ctx,points,place,date){
    let built=false;
    ctx.strokeStyle='#8bc9e65c';
    for(const {body} of points){
      if(body.minor||body.parent||body.id==='Sun'||body.id==='Moon')continue;
      if(!paths.has(body.id)){
        if(built)continue;
        const step=PlanetOrbitalPeriod(body.id)*86400000/96;
        paths.set(body.id,Array.from({length:97},(_,i)=>position(body,new Date(+date+(i-48)*step))));
        built=true;
      }
      ctx.beginPath();
      for(const v of paths.get(body.id)){const p=place(v);ctx.lineTo(p.x,p.y);}
      ctx.stroke();
    }
  }
  const {panel}=ui;
  let header=null,autoLayer=0,captionFont,bodyFont;
  const galacticCenter=bodies.find(b=>b.id==='Sagittarius A*').center;
  const map=panel.querySelector('.map-view');
  map.hidden=true;
  const [into,out,reset]=map.querySelectorAll('.atlas-nav button');
  reset.setAttribute('aria-label',t('space.reset','Reset map view'));
  let centerOnPlayer=false,autoFrame=false,lunarTrack,planet,planetController,localLayer;
  const localBodies=bodies.filter(b=>['Moon','Sun','Mars','Mercury','Venus','Jupiter','Saturn','Uranus','Neptune'].includes(b.id));
  let nearbyMap,localController,lastTrack=-Infinity,localMix=0,localWeight=0,lastMini=0;
  let zoomGoal=null,zoomTime=0,priority,anchor,rocksVisible=false;
  function clearPlanet(){
    planet?.release?.();
    planetController?.abort();planetController=null;planet=null;zoomGoal=null;
  }
  signal.addEventListener('abort',()=>{clearPlanet();localController?.abort();},{once:true});
  const lunarZoom=31*AU/462000,hostLayer='local-galaxy';
  reset.onclick=()=>{anchor=priority=zoomGoal=null;yaw=.32;pitch=.91;autoFrame=true;centerOnPlayer=layerId!=='2'||header?.value===hostLayer;lastDraw=-Infinity;};
  let layerId='0';
  const canvas=map.querySelector('canvas'),ctx=canvas.getContext('2d');
  out.setAttribute('aria-label',t('space.out','Zoom out'));
  into.setAttribute('aria-label',t('space.in','Zoom in'));
  canvas.setAttribute('aria-label',t('space.drag','Drag or use arrow keys to look around'));
  const tip=document.createElement('p');
  tip.textContent=t('space.scaleTip','Drag to rotate · Choose a destination · Sizes and distances compressed');
  panel.querySelector('.atlas-sources').prepend(tip);
  const normalTip=tip.textContent;
  let lastLeg=null,lastBody=null,yaw=.32,pitch=.91,zoom=1,drag=null,marks=[],stamp=-Infinity,lastDraw=0;
  let contacts=[],nearest='',bearing='';
  window.addEventListener('resize',()=>{lastDraw=-Infinity;},{signal});
  // Use the same uncompressed, Y-up J2000 coordinates as the star chart.
  // Direction angles are undefined at the Earth reference point.
  function measure(entries,here){
    const earth=entries.find(e=>e.body.id==='Earth');
    if(!earth)return '';
    const km=here.distanceTo(earth.v);
    if(!km)return '';
    const angle=axis=>Math.round(Math.acos(Math.max(-1,Math.min(1,(here[axis]-earth.v[axis])/km)))*180/Math.PI)+'°';
    return 'X'+angle('x')+' Y'+angle('y')+' Z'+angle('z');
  }
  const kind=b=>b.galaxy||b.host?2:b.center?1:0;
  const browse=places(ui,bodies,label,distance,body=>{
    select(body);
    if(layerId==='0'){
      if((body.id==='Moon'||body.id==='Earth')&&zoom<500){zoom=lunarZoom;centerOnPlayer=false;}
      else if(!body.parent&&body.id!=='Moon'&&body.id!=='Earth'&&zoom>500){zoom=1;centerOnPlayer=false;}
    }
  });
  const universe=universeMap(signal,()=>{lastDraw=-Infinity;},label,rows=>browse.catalog(rows));
  // The host and the full Universe share a projection and catalog, but
  // have distinct menu entries. The outer menu keeps the same select.
  function syncHost(){
    if(!header)return;
    const option=header.querySelector('option[value="'+hostLayer+'"]');
    const host=universe.host;
    if(!host){
      if(header.value===hostLayer)header.value='2';
      option?.remove();
      return;
    }
    const name=label(host);
    if(!option)header.add(new Option(name,hostLayer),header.querySelector('option[value="2"]'));
    else if(option.textContent!==name)option.textContent=name;
  }
  let optionCount=-1,previousTarget,previousDisabled;
  const belongs=b=>planet?planet.sites.includes(b):!b.minor&&(layerId==='3'?!b.galaxy&&!b.host:kind(b)===+layerId);
  function show(value){
    map.hidden=!value;drag=anchor=priority=null;rocksVisible=false;stamp=-Infinity;
    if(!value){clearPlanet();universe.hide();browse.close();suspendOrbits();marks=[];canvas.width=canvas.height=1;}
    if(value){
      layerId=String(kind(bodies[+ui.target.value]));
      if(header)header.value=layerId;
      zoom=1;lastDraw=0;
    }
  }
  function arrow(p,x,y,angle,scale=1){
    p.save();p.translate(x,y);p.rotate(angle);p.scale(scale,scale);
    p.fillStyle='#ffdf95';p.strokeStyle='#122c44';p.lineWidth=2;p.lineJoin='round';
    p.beginPath();p.moveTo(0,-15);p.lineTo(8,10);p.lineTo(0,6);p.lineTo(-8,10);p.closePath();p.stroke();p.fill();p.restore();
  }
  // Share one rotating-body chart between the HUD and the map. A flight
  // near another body drops the old overview and any pending fine tiles.
  function trackLocal(now,observer,current,view){
    if(!observer||!view?.camera||now-lastTrack<(nearbyMap?50:150))return;
    lastTrack=now;
    const date=view.date;
    let body,center,ratio=Infinity;
    for(const b of localBodies){
      const v=position(b,date),r=observer.distanceTo(v)/b.radius;
      if(r<ratio){ratio=r;body=b;center=v;}
    }
    const orbit=current===body&&!view.piloting&&!view.flight&&ratio<10;
    // Visits to the Moon, Mercury and Mars can begin several radii up.
    // Fade in before arrival and leave a margin for relief loading.
    const outer=body?.radius<4000?9.25:4.5;
    localWeight=orbit?1:Math.max(0,Math.min(1,(outer-ratio)/1.25));
    if(localWeight>=.4)localLayer=body.id;
    else if(localWeight<.28||localLayer!==body?.id)localLayer=undefined;
    if(nearbyMap&&nearbyMap!==planet&&(nearbyMap.body!==body||!orbit&&ratio>outer+.7)){
      localController.abort();localController=nearbyMap=null;localMix=0;
    }
    if(!body||!orbit&&ratio>outer+.5||nearbyMap&&nearbyMap.body!==body)return;
    if(!nearbyMap){
      const mesh=current===body?view.model:view.flight?.body===body?view.flight.next:view.passing?.get(body);
      localController=new AbortController();
      nearbyMap=planetMap(body,localController.signal,()=>{lastDraw=-Infinity;},mesh?.geometry?.userData.heights);
    }
    const look=observer.clone().set(0,0,-1).applyQuaternion(view.camera.quaternion);
    if(view.frame)look.applyQuaternion(view.frame.clone().invert());
    nearbyMap.track(center,observer,look,date);
  }
  function mini(p,S){
    p.save();p.translate(S/2,S/2);
    p.fillStyle='#132843';p.fillRect(-S/2,-S/2,S,S);
    let heading=0,blend=0;
    if(nearbyMap?.ready()){
      const now=performance.now(),dt=Math.min(60,now-lastMini);lastMini=now;
      localMix+=Math.max(-dt/300,Math.min(dt/300,localWeight-localMix));
      blend=localMix*localMix*(3-2*localMix);
    }
    const north=blend<1?universe.mini(p,S,contacts)*(1-blend):0;
    if(blend>0){
      p.globalAlpha=blend;
      const delta=nearbyMap.mini(p,S)??0;
      heading=blend*Math.atan2(Math.sin(delta),Math.cos(delta));
      p.globalAlpha=1;
    }
    arrow(p,0,0,heading,.74);
    p.restore();
    return north;
  }
  const scale=f=>{
    if(planet){
      if(planet.pixelsPerRadian){
        if(zoomGoal==null)zoomTime=performance.now();
        zoomGoal=Math.max(.65,Math.min(48,(zoomGoal??zoom)*f));
      }else zoom=Math.max(.65,Math.min(14,zoom*f));
      lastDraw=-Infinity;return;
    }
    if(layerId==='2'){
      if(zoomGoal==null)zoomTime=performance.now();
      zoomGoal=Math.max(1,Math.min(2e6,(zoomGoal??zoom)*f**6));
      lastDraw=-Infinity;return;
    }
    const solar=layerId==='0';
    // A continuous scale keeps a wheel notch from jumping from the inner
    // planets straight to the Earth–Moon system.
    zoom=Math.max(layerId==='3'?1:.45,Math.min(solar?3000000:7,zoom*(solar?f**3:f)));
    lastDraw=-Infinity;
  };
  out.onclick=()=>scale(.8);into.onclick=()=>scale(1.25);
  function diskAt(x,y){
    return marks.find(m=>m.disk>0&&(x-m.x)**2+(y-m.y)**2<=m.disk**2);
  }
  function pointAt(x,y){
    let found=null,best=14;
    for(const m of marks){
      if(x>=m.left&&x<=m.right&&Math.abs(y-m.line)<11)return m;
      const d=Math.hypot(x-m.x,y-m.y);
      if(d<best){found=m;best=d;}
    }
    if(layerId==='2'&&best>5){
      const point=universe.pick(x,y);
      if(point&&Math.hypot(point.x-x,point.y-y)<best)return point;
    }
    return found||(rocksVisible&&minor?.pick(x,y))||diskAt(x,y);
  }
  function highlight(e){
    const m=pointAt(e.offsetX,e.offsetY),body=m?.body||m?.row?.body;
    if(body===priority)return;
    priority=body;
    canvas.title=body?(planet?body.name:layerId==='2'&&body.id==='Sagittarius A*'?t('space.milky','Milky Way'):label(body)):'';
    if(!m||m.line==null)lastDraw=-Infinity;
  }
  canvas.onwheel=e=>{
    e.preventDefault();
    const x=e.offsetX,y=e.offsetY;
    if(planet?.pick)anchor=planet.pick(x,y);
    else if(!planet&&layerId!=='3'){
      const m=pointAt(x,y);
      if(m)anchor={body:m.body||m.row.body,x:m.x,y:m.y};
      else if(layerId!=='2'&&anchor&&Math.hypot(anchor.x-x,anchor.y-y)>20)anchor=null;
    }
    if(planet&&anchor)Object.assign(anchor,{x,y});
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);
    scale(Math.exp(Math.max(-.23,Math.min(.23,-delta*.001))));
  };
  canvas.onpointerdown=e=>{
    zoomGoal=null;if(planet)anchor=null;
    highlight(e);canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,yaw,pitch};
  };
  canvas.onpointermove=e=>{
    if(!drag){highlight(e);return;}
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>=7)drag.moved=true;
    if(layerId==='3'||!drag.moved)return;
    lastDraw=-Infinity;
    if(planet){
      const speed=1/(planet.pixelsPerRadian?.(canvas.clientWidth,canvas.clientHeight,zoom)
        ?? Math.min(canvas.clientWidth,canvas.clientHeight)*.42*zoom);
      yaw=drag.yaw-(e.clientX-drag.x)*speed;
      pitch=Math.max(-Math.PI/2,Math.min(Math.PI/2,drag.pitch+(e.clientY-drag.y)*speed));
      return;
    }
    yaw=drag.yaw+(e.clientX-drag.x)*.007;
    pitch=drag.pitch+(e.clientY-drag.y)*.007;
  };
  canvas.onpointerup=e=>{
    if(drag&&!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7){
      const text=marks.find(m=>e.offsetX>=m.left&&e.offsetX<m.right&&Math.abs(e.offsetY-m.line)<11);
      const hit=text||marks.filter(m=>Math.hypot(e.offsetX-m.x,e.offsetY-m.y)<16)
          .sort((a,b)=>Math.hypot(e.offsetX-a.x,e.offsetY-a.y)-Math.hypot(e.offsetX-b.x,e.offsetY-b.y))[0]||diskAt(e.offsetX,e.offsetY);
      if(layerId==='3'){
        const star=sky.pick(e.offsetX,e.offsetY);
        if(star&&!ui.target.disabled)browse.pick(bodies.includes(star)?star:ui.pickStar(star));
      }
      else if(layerId==='2'&&!ui.target.disabled){
        const x=e.offsetX,y=e.offsetY;
        const edge=ui.visitHorizon&&universe.horizon(x,y);
        const point=text||pointAt(x,y)||hit;
        if(edge&&(edge.onTitle||!text&&(!point||Math.hypot(point.x-x,point.y-y)>5)))browse.review({name:t('space.horizon','Observable horizon · 46 billion ly')},
          ()=>ui.visitHorizon(edge.direction,edge.date));
        else if(point)browse.pick(point.body);
      }
      else if(!ui.target.disabled){
        // A planet's expanded touch target must not swallow a closer asteroid.
        const rock=!text&&rocksVisible&&minor?.pick(e.offsetX,e.offsetY);
        const gap=m=>Math.hypot(m.x-e.offsetX,m.y-e.offsetY);
        if(rock&&(!hit||gap(hit)>Math.max(3,gap(rock))))browse.pick(rock.row.body);
        else if(hit?.body.minor)browse.pick(hit.body);
        else if(hit&&(belongs(hit.body)||layerId==='1'&&hit.body.id==='Sun'))browse.pick(hit.body);
        else if(planet?.pick){
          const site=planet.pick(e.offsetX,e.offsetY);
          if(site)browse.pick(site);
        }
      }
      lastDraw=0;
    }
    drag=null;
  };
  canvas.onlostpointercapture=()=>{drag=null;lastDraw=-Infinity;};
  canvas.onkeydown=e=>{
    if(!e.key.startsWith('Arrow')&&e.key!=='+'&&e.key!=='-')return;
    lastDraw=-Infinity;e.stopPropagation();
    if(e.key==='ArrowLeft')yaw-=.1;if(e.key==='ArrowRight')yaw+=.1;
    if(e.key==='ArrowUp')pitch+=.1;if(e.key==='ArrowDown')pitch-=.1;
    if(planet)pitch=Math.max(-Math.PI/2,Math.min(Math.PI/2,pitch));
    if(e.key==='+')scale(1.2);if(e.key==='-')scale(.8);
  };
  function reserved(){
    const bounds=canvas.getBoundingClientRect();
    return Array.from(map.querySelectorAll('.atlas-nav,.atlas-trip,.orbit-actions,.atlas-credit>a,.atlas-credit summary'),el=>{
      const box=el.getBoundingClientRect();
      return {left:box.left-bounds.left,right:box.right-bounds.left,top:box.top-bounds.top,bottom:box.bottom-bounds.top};
    }).filter(b=>b.right>b.left&&b.bottom>b.top);
  }
  function update(now,observer,current,flight,ground,view){
    if(document.hidden)return;
    if(view?.camera)universe.turn(view.camera,view.frame);
    trackLocal(now,observer,current,view);
    const interval=drag||zoomGoal!=null?33:layerId==='2'?5000:layerId==='3'?350:layerId==='0'&&paths.size<8?150:flight?200:750;
    if(!map.hidden&&now-lastDraw<interval&&optionCount===ui.target.length&&
        previousTarget===ui.target.value&&previousDisabled===ui.target.disabled)return;

    if(map.hidden&&now-stamp<300&&flight===lastLeg&&current===lastBody)return;
    if(lastLeg!==flight||lastBody!==current)stamp=-Infinity;
    lastLeg=flight;lastBody=current;
    const date=view?.date??new Date();
    observer??=position(current,date);
    autoLayer=observer.distanceToSquared(galacticCenter)>(55e3*LY)**2?2:observer.length()>LY*.01?1:0;
    let dest=bodies[+ui.target.value];
    if(!map.hidden&&!planet&&!ui.target.disabled&&!belongs(dest)){
      const next=bodies.find(b=>layerId==='2'?b.galaxy:belongs(b));
      if(next){select(next);dest=next;}
    }
    if(!map.hidden){
      optionCount=ui.target.length;previousTarget=ui.target.value;previousDisabled=ui.target.disabled;
      if(layerId==='0'&&!minor){
        orbitController=new AbortController();minor=minorPlanets(orbitController.signal);
      }
    }
    // During a local pan, zoom or tile fade only the surface changes.
    const entries=(planet&&now-stamp<300?[planet.body]:view?.localBodies||bodies).map(body=>{
      const v=position(body,date);
      return {body,v,km:v.distanceTo(observer)};
    });
    const aim=observer.clone().set(0,0,-1);
    if(view?.camera){
      aim.applyQuaternion(view.camera.quaternion);
      if(view.frame)aim.applyQuaternion(view.frame.clone().invert());
    }else if(ui.headingVector)ui.headingVector(aim,date);
    if(now-stamp>=300){
      stamp=now;
      universe.update(entries,observer,autoLayer);
      syncHost();
      bearing=measure(entries,observer);
      const top=entries.filter(q=>(view||!q.body.craft)&&(flight?q.body!==dest:view?.piloting||q.body!==current)).sort((a,b)=>a.km-b.km);
      if(!autoLayer){
        const bins=top.slice(0,9),max=Math.max(1,...bins.map(q=>q.km));
        contacts=bins.map(({body,v,km})=>{
          const r=.215+.194*Math.log1p(100*km/max)/Math.log(101);
          const offset=v.clone().sub(observer).multiplyScalar(r/Math.max(.001,km));
          return {offset,size:marker(body)/265,color:palette[body.id]||'#a4ebff'};
        });
      }
      const near=top.find(q=>q.body.id!=='Earth');
      // Within one EMBERS host, show only the neighboring source suffix
      // in the HUD. Keep full identifiers in the chart and target picker.
      const host=current.id.match(/^NGC [0-9]+-/)?.[0];
      const neighbor=near&&host&&near.body.id.startsWith(host)?near.body.id.slice(host.length):near&&label(near.body);
      const range=near&&near.km>=100*LY?
        number(near.km/LY,{notation:'compact',maximumFractionDigits:1})+' '+t('space.ly','ly'):near&&distance(near.km);
      nearest=near?neighbor+' · '+(range.length>9&&near.km<=.01*LY?
        compactKm(near.km,1):range):'';
    }
    if(map.hidden)return;
    if(planet){
      const entry=entries.find(q=>q.body===planet.body);
      browse.update(planet.locate(entry.v,observer,aim,date),belongs,ground);
    }else browse.update(entries,belongs,ground,view?.field?.patterns);
    lastDraw=now;
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(w<520?1.5:2,devicePixelRatio||1);
    if(!w||!h)return;
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    if(planet){
      if(autoFrame){
        autoFrame=false;zoom=planet.pixelsPerRadian&&localLayer!==planet.body.id ? .65 : 1;
        ({yaw,pitch}=planet.center());
      }
      if(zoomGoal!=null){
        zoom+=(zoomGoal-zoom)*(1-Math.exp(-Math.max(0,now-zoomTime)/70));
        zoomTime=now;
        if(anchor&&planet.pixelsPerRadian){
          const r=planet.pixelsPerRadian(w,h,zoom);
          yaw=anchor.lon*Math.PI/180-(anchor.x-w/2)/r;
          pitch=anchor.lat*Math.PI/180+(anchor.y-h/2)/r;
        }
        if(Math.abs(zoomGoal-zoom)<.003*zoomGoal){zoom=zoomGoal;zoomGoal=anchor=null;}
      }
      marks=planet.draw(ctx,w,h,yaw,pitch,zoom,drag,captionFont,arrow,reserved(),priority);
      return;
    }
    if(layerId==='3'){
      marks=[];
      tip.textContent=sky.draw(ctx,w,h,view,Math.max(1,zoom),entries,observer,captionFont,bodyFont);
      return;
    }
    if(layerId==='2'){
      if(autoFrame){
        autoFrame=false;
        const frame=universe.frame(yaw,centerOnPlayer);
        pitch=frame.pitch;zoom=frame.zoom;
        anchor=frame.target?{body:frame.target,x:w/2,y:h/2}:null;
        if(header)header.value=frame.target?hostLayer:'2';
      }
      if(zoomGoal!=null){
        zoom*=Math.exp(Math.log(zoomGoal/zoom)*(1-Math.exp(-Math.max(0,now-zoomTime)/85)));
        zoomTime=now;
        if(Math.abs(zoomGoal-zoom)<.002*zoomGoal){zoom=zoomGoal;zoomGoal=null;}
        if(zoom<1e5&&header?.value===hostLayer)header.value='2';
        if(zoom===1&&zoomGoal==null)anchor=null;
      }
      tip.textContent=zoom<=1.02?t('space.universeScale','Universe · Distances from Earth · Tap the horizon to travel'):t('space.estimates','Catalog positions · Estimated distances');
      marks=universe.draw(ctx,w,h,{yaw,pitch,zoom,anchor,observer,aim,entries,priority,dest,current,date,font:captionFont,boxes:reserved(),arrow,moving:!!drag||zoomGoal!=null});
      return;
    }
    const earth=entries.find(q=>q.body.id==='Earth'),moon=entries.find(q=>q.body.id==='Moon');
    if(autoFrame){
      autoFrame=false;
      zoom=layerId==='0'&&earth.km<520000?lunarZoom:1;
      // Frame a nearby Sun or planet using the same km/px as the rest
      // of the chart. Explicitly selecting Solar System opens the overview.
      if(layerId==='0'&&centerOnPlayer&&zoom===1){
        const close=entries.find(({body,km})=>(body.id==='Sun'||localBodies.includes(body))&&km<20*body.radius);
        if(close){
          anchor={body:close.body,x:w/2,y:h/2};
          zoom=31*AU/Math.max(2.5*close.body.radius,1.35*close.km);
        }
      }
    }
    const lunarFocus=layerId==='0'&&(centerOnPlayer?earth.km<520000:dest.id==='Earth'||dest.id==='Moon'||dest.craft);
    const lunar=lunarFocus&&zoom>=500;
    const layer=Number(layerId), size=Math.min(w*.38,h*.49)*zoom;
    let cx=w/2,cy=h/2;
    function project(x,y,z){
      const flat=x*Math.sin(yaw)+z*Math.cos(yaw);
      const depth=y*Math.sin(pitch)+flat*Math.cos(pitch),k=size*4/(4-depth);
      return {x:cx+k*(x*Math.cos(yaw)-z*Math.sin(yaw)),y:cy-k*(y*Math.cos(pitch)-flat*Math.sin(pitch)),depth};
    }
    const span=Math.max(11.6,autoLayer===1?Math.log1p(2*observer.length()/LY)*1.2:0,...[dest,current].filter(b=>b.center&&!b.galaxy&&!b.host)
      .map(b=>Math.log1p(2*b.center.length()/LY)*1.15));
    const follow=centerOnPlayer&&zoom>1?observer:entries.find(q=>q.body===dest)?.v;
    // Keep the focus continuous through the Earth–Moon scale, including
    // a Moon-centred zoom made with the buttons on a touch screen.
    const focus=lunarFocus&&follow?earth.v.clone().lerp(follow,Math.max(0,Math.min(1,zoom/lunarZoom-1))):follow;
    const center=layer===0&&focus?Math.min(1,Math.max(0,(zoom-1)/1.4)):0;
    const px=size/(31*AU);
    function place(v){
      if(layer===0){
        const x=v.x-(focus?.x||0)*center,y=v.y-(focus?.y||0)*center,z=v.z-(focus?.z||0)*center;
        const north=.91748206*y+.39777716*z,flat=.91748206*z-.39777716*y;
        const along=x*Math.sin(yaw)+flat*Math.cos(yaw);
        return {x:cx+px*(x*Math.cos(yaw)-flat*Math.sin(yaw)),
          y:cy-px*(north*Math.cos(pitch)-along*Math.sin(pitch)),depth:north*Math.sin(pitch)+along*Math.cos(pitch)};
      }

      // Rotate J2000 equatorial to ecliptic, then rotate the chart in 3D.
      const d=v.length(),unit=[AU,LY,LY*1e6][layer];
      const r=Math.log1p(d/unit*(layer===0?14:2))/[6.1,span,Math.max(3.1,dest.host?Math.log1p(2*dest.center.length()/(LY*1e6))*1.15:0,Math.log1p(2*observer.length()/(LY*1e6))*1.2)][layer];
      const k=r/(d||1);
      // ICRS to Galactic axes (IAU rotation). Render Y is north and -Z is equatorial Y.
      if(layer===1)return project(
        (-.05487556*v.x+.87343709*v.z-.48383502*v.y)*k,
        (-.86766615*v.x+.19807637*v.z+.45598378*v.y)*k,
        (-.49410943*v.x-.44482963*v.z-.74698224*v.y)*k);
      return project(v.x*k,(.91748206*v.y+.39777716*v.z)*k,(.91748206*v.z-.39777716*v.y)*k);
    }
    // Keep the chart coordinate under the wheel fixed through zoom and
    // rotation. Follow its ephemeris, not a stale projected position.
    if(anchor?.body){
      const v=anchor.body.minor?anchor.body.at(date):entries.find(q=>q.body===anchor.body)?.v;
      if(v){
        const p=place(v);cx+=anchor.x-p.x;cy+=anchor.y-p.y;
      }
    }
    const points=entries.filter(({body})=>!body.minor&&(kind(body)===layer||body.id==='Sun')&&
      (!body.candidate||zoom>1.45||body===dest||body===current||body===priority)&&
      (!body.parent||body===dest||body===current||layer===0&&zoom>500)&&(!body.host||body.type==='hole'||body===dest||body===current))
      .sort((a,b)=>a.v.length()-b.v.length());
    // Cull after projection. A catalog rank or an offscreen centre must
    // never erase a visible neighbour or the limb of a close world.
    marks=points.map(q=>({...q,...place(q.v)})).filter(m=>{
      const r=layer?marker(m.body):Math.max(6,px*(radiusOf(m.body)||0));
      return m.x+r>=0&&m.y+r>=0&&m.x-r<=w&&m.y-r<=h;
    });
    if(layer!==0){
      // Preserve measured coordinates. Reveal crowded neighbours on zoom.
      const rank=m=>m.body===priority||m.body===anchor?.body?-1:m.body===dest?0:m.body===current?1:m.body.id==='Sun'?2:m.body.type?3:4;
      marks.sort((a,b)=>rank(a)-rank(b));
      const kept=[];
      for(const m of marks){
        const r=marker(m.body);
        if(kept.some(other=>Math.hypot(m.x-other.x,m.y-other.y)<Math.max(18,r+marker(other.body)+5)))continue;
        kept.push(m);
      }
      marks=kept;
    }
    ctx.lineWidth=1;
    if(!layer){
      if(lunar){
        // True Earth-relative lunar ephemeris, one sidereal month. The
        // near half is solid and the far half dashed as the chart rotates.
        if(!lunarTrack||Math.abs(+date-lunarTrack.at)>3600000){
          lunarTrack={at:+date,points:Array.from({length:65},(_,i)=>{
            const sample=new Date(+date+(i-32)*27.32166*86400000/64);
            return position(moon.body,sample).sub(position(earth.body,sample));
          })};
        }
        const base=place(earth.v),v=earth.v.clone();
        let prev;
        for(const rel of lunarTrack.points){
          const p=place(v.copy(earth.v).add(rel));
          if(prev){
            const near=p.depth>base.depth;
            ctx.strokeStyle=near?'#a0dafaab':'#8fc6ee6b';
            ctx.setLineDash(near?[]:[3,3]);
            ctx.beginPath();ctx.moveTo(prev.x,prev.y);ctx.lineTo(p.x,p.y);ctx.stroke();
          }
          prev=p;
        }
        ctx.setLineDash([]);
      }else{
        tracks(ctx,points,place,date);
      }
      rocksVisible=!lunar||!!anchor?.body?.minor;
      if(rocksVisible){
        const sparse=minor.draw(ctx,place,date,w,h,zoom)||[];
        for(const hit of sparse)marks.push({x:hit.x,y:hit.y,body:hit.row.body,depth:0});
        if(priority?.minor&&!marks.some(m=>m.body===priority)){
          const p=place(priority.at(date));
          if(p.x>=0&&p.y>=0&&p.x<w&&p.y<h)marks.push({...p,body:priority});
        }
      }
      const n=minor.count();
      tip.textContent=dest.parent?normalTip:n?t('space.sample','{count} JPL orbits · Estimated positions · Scale compressed',{count:number(n)}):normalTip;
      tip.textContent=compactKm(1/px)+'/px · '+number(n)+' JPL';
    }else if(layer===1){
      // Galactocentric distance 8.277 kpc (GRAVITY). Reference rings in
      // the Galactic plane, never a procedural population of measured stars.
      const gc=8277*3.26156;
      ctx.strokeStyle='#a3cef842';
      for(const radius of [4000,12000,27000,50000]){
        ctx.beginPath();
        for(let i=0;i<=144;i++){
          const a=i*Math.PI/72,x=gc+radius*Math.cos(a),z=radius*Math.sin(a);
          const d=Math.hypot(x,z),k=Math.log1p(2*d)/span/d,p=project(x*k,0,z*k);
          ctx.lineTo(p.x,p.y);
        }
        ctx.stroke();
      }
      tip.textContent=normalTip;
    }else tip.textContent=t('space.estimates','Catalog positions · Estimated distances');
    const here=place(observer),there=marks.find(m=>m.body===dest);
    if(there&&!view?.piloting&&kind(current)===layer){
      const origin=!flight&&!view?.piloting&&(current.parent||current.id==='Moon')?(marks.find(m=>m.body===current)||here):here;
      ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(origin.x,origin.y);
      ctx.lineTo(there.x,there.y);ctx.strokeStyle='#ffe599';ctx.stroke();ctx.setLineDash([]);
    }
    // Render the player last, even when a destination shares the pixel.
    const dx=here.x-w/2,dy=here.y-h/2;
    const shrink=Math.max(1,Math.abs(dx)/(w/2-28),Math.abs(dy)/(h/2-40));
    const ux=w/2+dx/shrink,uy=h/2+dy/shrink;
    const caption=t('map.you','You');
    const ty=uy<70?uy+36:uy-36;
    // Reserve the real controls, including the trip card and credits.
    const occupied=reserved();
    occupied.push({left:ux-13,right:ux+13,top:uy-16,bottom:uy+16});
    ctx.font=captionFont;ctx.textBaseline='middle';
    occupied.push({left:ux-22,right:ux+22,top:ty-11,bottom:ty+11});
    marks.sort((a,b)=>Number(b.body===dest)-Number(a.body===dest)||Number(b.body===current)-Number(a.body===current)||b.depth-a.depth);
    if(!layer){
      const order=['Moon','Earth','Sun','Mars','Venus','Mercury','Jupiter','Saturn','Uranus','Neptune'];
      const rank=m=>m.body===dest?-1:order.includes(m.body.id)?order.indexOf(m.body.id):20;
      marks.sort((a,b)=>rank(a)-rank(b));
    }
    if(priority||anchor?.body){
      const rank=m=>m.body===priority?0:m.body===anchor?.body?1:2;
      marks.sort((a,b)=>rank(a)-rank(b));
    }
    // Lay out each named destination as one hit target. If all the label
    // slots are in use, defer the lower-priority pair until zoom resolves it.
    marks=marks.filter(m=>{
      const body=m.body;
      m.name=layer===2&&body.id==='Sun'?label(body)+' · '+t('space.milky','Milky Way'):label(body);
      return mapCaption(m,ctx.measureText(m.name).width,w,h,marks,occupied,layer?17:22,!!layer);
    });
    // Paint every body before the captions so a later disk cannot erase
    // another marker's name. Highest-priority markers draw last.
    for(let i=marks.length-1;i>=0;i--){
      const m=marks[i];
      const {body,x,y}=m,c=body.type==='hole'?'#ffa75f':body.craft?'#87ffce':palette[body.id]||body.color?.getStyle()||'#a4ebff',r=layer?marker(body):px*(radiusOf(body)||0);
      m.tint=c;if(body.minor)continue;
      m.disk=r;
      ctx.fillStyle=ctx.strokeStyle=c;ctx.lineWidth=1.3;ctx.beginPath();
      if(body.type==='hole'){
        ctx.arc(x,y,Math.max(4,r*.75),0,7);ctx.fillStyle='#080918';ctx.fill();ctx.stroke();
        ctx.beginPath();ctx.ellipse(x,y,r+2,r*.36,-.38,0,7);ctx.stroke();
      }else if(r<2){ctx.arc(x,y,2.6,0,7);ctx.stroke();}
      else{ctx.arc(x,y,r,0,7);ctx.fill();}
      if(body===dest||!view?.piloting&&current===body){
        ctx.strokeStyle=body===dest?'#ffda79':'#6fffe7';ctx.lineWidth=2;
        ctx.beginPath();ctx.arc(x,y,r+6,0,7);ctx.stroke();
      }
    }
    for(const m of marks){
      const {body,x,y,name,line,left,right}=m;
      const end=Math.max(left-3,Math.min(right+3,x));
      if(!layer||Math.abs(line-y)>26||end!==x){
        ctx.strokeStyle=m.tint;ctx.lineWidth=1;ctx.globalAlpha=.65;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(end,line);ctx.stroke();ctx.globalAlpha=1;
      }
      ctx.lineWidth=4;ctx.strokeStyle='#071630';ctx.strokeText(name,left,line);
      ctx.fillStyle=body===dest?'#ffdf88':body===current?'#78ffe2':'#fff9e7';ctx.fillText(name,left,line);
    }
    ctx.save();ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#092238';ctx.fillStyle='#7affe3';
    const step=layer===0?1000:Math.max(1,observer.length()*.00001,LY*.00001);
    const forward=place(observer.clone().addScaledVector(aim,step));
    const angle=Math.atan2(forward.x-here.x,here.y-forward.y);
    ctx.strokeText(caption,ux,ty);ctx.fillText(caption,ux,ty);
    ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=1.4;
    ctx.beginPath();ctx.moveTo(ux,uy+Math.sign(ty-uy)*7);ctx.lineTo(ux,ty-Math.sign(ty-uy)*10);ctx.stroke();
    if(shrink>1){
      const angle=Math.atan2(dy,dx);
      ctx.translate(ux,uy);ctx.rotate(angle);
      ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(8,-4);ctx.lineTo(8,4);ctx.fill();
    }
    ctx.restore();
    arrow(ctx,ux,uy,angle);
  }
  return {update,mini,get region(){return universe.host?.id||'';},bearing:()=>bearing,nearest:()=>nearest,show:()=>show(true),hide:()=>{header=null;show(false);},
    attach(select,layer){
      const style=getComputedStyle(panel);
      captionFont=style.getPropertyValue('--map-caption');
      bodyFont=style.fontFamily;
      header=select;show(true);syncHost();
      layerId=select.value=layer===hostLayer?'2':String(layer??localLayer??autoLayer);
      const body=bodies.find(b=>b.id===layerId);
      if(body){
        if(body===nearbyMap?.body)planet=nearbyMap;
        else{
          planetController=new AbortController();
          planet=planetMap(body,planetController.signal,()=>{lastDraw=-Infinity;});
        }
        tip.textContent=label(body)+' · '+(body.id==='Moon'?'LOLA':body.id==='Mars'?'MOLA':
          body.id==='Sun'?t('study.model','Simulated solar activity'):t('space.orbit','Orbit'));
      }else tip.textContent=normalTip;
      yaw=.32;pitch=.91;
      autoFrame=!!planet||layer==null||layerId==='2';centerOnPlayer=layer==null||layer===hostLayer;
      if(!autoFrame)zoom=1;
      if(layerId==='0'){ui.localCatalog?.();ui.orbiters();}
      if(layerId!=='0')suspendOrbits();
      if(!planet&&!ui.target.disabled&&!belongs(bodies[+ui.target.value])){
        const next=bodies.find(b=>layerId==='2'?b.galaxy:belongs(b)&&b!==lastBody);
        if(next)ui.target.value=String(bodies.indexOf(next));
      }
      browse.open(layerId,planet);
      lastDraw=-Infinity;
    }};
}
