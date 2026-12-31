import {reassurance} from '../../../berkeley/carBounce.js';
import {enforcement} from '../../../berkeley/pursuit.js';
import {impact as carImpact} from '../../../berkeley/driving.js';
import {thirdStops} from '../../../berkeley/muniStops.js';
import {bumpApology} from '../../../berkeley/bumpApology.js';
import {selected} from '../../../berkeley/calendar.js';
import {cityHeaders} from '../../../session.js';
import {nearbyLines,metroMenu,boardPrompt} from '../../../berkeley/metroService.js';
import {greeting,driverName} from './traffic/trafficCulture.js';
import {vehicles,narrow} from './roadVehicles.js';
import {busDoor,busPoint,walkBus} from '../../../berkeley/busRide.js';
import { choice } from '../../../net/choice.js';
import * as T from 'three';
import {G,on,emit} from '../../../core.js';
import {t,locale} from '../../../i18n.js';
import {walkCabin,doorPath} from '../../../berkeley/cabin.js';
import {authored} from '../../../berkeley/search.js';

// GTFS adds passenger stop and route names. The map supplies track geometry.
// A missing timetable never blocks the scene or prevents boarding.
const modes={bus:'Bus',tram:'Tram',rail:'Train',subway:'Metro',ferry:'Ferry'};
export function transit(frame,roads,origin,ground,blocked){
  const rail=roads.traffic,autos=roads.autos;
  let offer,transition;
  let pursuit={over:0};
  // Prefer mapped line names. Regional names describe the simulation,
  // never a live trip or a promised destination.
  function serviceName(x,z,bus){
    const [lat,lon]=frame.coords(x,z);
    const sf=lat>37.706&&lat<37.815&&lon> -122.52&&lon< -122.355;
    if(bus){
      if(sf)return 'Muni · '+t('transit.bus','Bus');
      if(lat>37.47&&lat<37.96&&lon> -122.39&&lon< -121.9)return 'AC Transit';
      if(lat>37.2&&lat<37.46&&lon> -122.15&&lon< -121.75)return 'VTA';
      if(lat>37.46&&lat<37.706&&lon> -122.53&&lon< -122.15)return 'SamTrans';
      return t('transit.bus','Bus');
    }
    if(rail.line)return rail.line;
    if(rail.mode==='cable_car'||rail.mode==='funicular')return sf?'Muni · Cable Car':t('transit.cable','Cable car');
    if(rail.mode==='subway'&&lat>37.32&&lat<38.04&&lon> -122.5&&lon< -121.75)return 'BART';
    if(rail.mode==='light_rail'&&lat>37.2&&lat<37.47&&lon> -122.15&&lon< -121.75)return 'VTA';
    if(sf&&!rail.heavy)return 'Muni';
    return modes[rail.mode]||t('transit.train','Train');
  }
  // Resolve again after map recentering. These are platform viewpoints,
  // independent of the optional timetable and live bus feed.
  const platforms=authored.filter(place=>place.name.endsWith('· Caltrain Station')||place.name.startsWith('San Francisco · ')&&place.key.includes('sf muni historic'));
  const mappedPlatform=rail.platformAt;
  rail.platformAt=(x,z)=>{
    for(const place of platforms){
      const [a,b]=frame.position(...place.loc);
      if(Math.hypot(a-x,b-z)<40)return {x:a,z:b,name:place.title,muni:place.key.includes('sf muni historic')};
    }
    for(const [lat,lon,name] of thirdStops){
      const [a,b]=frame.position(lat,lon);
      if(Math.hypot(a-x,b-z)<38)return {x:a,z:b,name:'T Third Street · '+name,muni:true};
    }
    return mappedPlatform?.(x,z);
  };
  let carSeat=null;
  let stops=[],request,last,seat,exitRequested=false,side=1,quiet=0;
  const p=G.player,point=new T.Vector3();
  const post={id:'real-train',kind:'train',x:0,y:0,z:0,radius:2.8,
    prompt:'Board train',label:'',enabled:false,auto:false,use};
  const say=text=>emit('toast',{text,kind:'info'});
  const subscriptions=[];
  function activate(){
    if(!G.interactables.includes(post))G.interactables.push(post);
    if(!subscriptions.length)subscriptions.push(on('player:teleport',release),on('player:dead',release));
  }
  function deactivate(){
    clearNearby();release();
    for(const off of subscriptions.splice(0))off();
    const i=G.interactables.indexOf(post);
    if(i>=0)G.interactables.splice(i,1);
  }
  function dismount(){
    if(!carSeat)return;
    if(carSeat.local)rail.setRider(false);
    else carSeat.car.rider=false;
    if(p.deck===carSeat)p.deck=null;
    carSeat=null;
    quiet=performance.now()+500;
  }
  function pinCar(){
    const car=carSeat.car;
    if(car.gone||p.deck!==carSeat||p.state==='dead'){dismount();return}
    if(carSeat.local){
      if(!rail.train||car.parent!==rail.train){dismount();return}
      point.copy(carSeat.local).applyQuaternion(car.quaternion).add(car.position);
      // Even at the 150 ms simulation cap the fastest train moves 2.1 m.
      // Drop the attachment in place if streamed track abruptly relocates it.
      if(carSeat.x!==undefined&&point.distanceToSquared(carSeat.previous)>16){dismount();return}
      carSeat.previous.copy(point);
      carSeat.x=origin.x+point.x;carSeat.y=origin.y+point.y;carSeat.z=origin.z+point.z;
      carSeat.yaw=car.rotation.y+Math.PI/2;
      return;
    }
    carSeat.x=origin.x+car.x;carSeat.y=origin.y+roads.autos.height(car);carSeat.z=origin.z+car.z;
    carSeat.yaw=Math.atan2(car.ux,car.uz);
  }
  function catchCar(x,z,from,to){
    if(p.state==='swim'||G.sys.real?.underwater)return false;
    if(seat||p.deck||p.ride||p.seat||p.climb?.on||performance.now()<quiet)return false;
    const a=x-origin.x,b=z-origin.z,high=from-origin.y,low=to-origin.y;
    const roof=rail.roof(a,b,high,low);
    const car=roof?.car||roads.autos.roof(a,b,high,low);
    if(!car)return false;
    carSeat=p.deck={car,dismount,local:roof?.local,previous:roof&&new T.Vector3()};
    pinCar();
    if(!carSeat)return false;
    p.pos.x=carSeat.x;p.pos.y=carSeat.y;p.pos.z=carSeat.z;
    p.vel.x=p.vel.y=p.vel.z=0;
    say('Riding on the roof · Jump to hop off');
    return true;
  }
  // Trace each body in the inspection camera, even under an opaque road deck.
  let outline;
  function traceCars(train){
    if(!outline){
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(rail.bodies.length*24),3));
      outline=new T.LineSegments(geometry,new T.LineBasicMaterial({
        color:0x71efff,transparent:true,opacity:.85,depthTest:false,depthWrite:false,fog:false
      }));
      outline.frustumCulled=false;outline.renderOrder=999;
      train.parent.add(outline);
    }
    const attr=outline.geometry.attributes.position;
    let i=0;
    for(const {x,y,z,ux,uz,bounds:[half,width]} of rail.bodies){
      function corner(a,b){
        attr.setXYZ(i++,x+a*half*ux-b*width*uz,y+4.6,z+a*half*uz+b*width*ux);
      }
      for(const k of [-1,1]){
        corner(k,k);corner(-k,k);corner(-k,k);corner(-k,-k);
      }
    }
    attr.needsUpdate=true;
  }
  function untrace(){
    if(!outline)return;
    outline.removeFromParent();outline.geometry.dispose();outline.material.dispose();outline=null;
  }
  function release(){
    untrace();
    clearDriver();nextGreeting=0;previous=false;nextBump=0;
    dismount();
    if(seat&&p.deck===seat)p.deck=null;
    if(seat?.bus)seat.bus.alighting=seat.bus.doorsOpen=seat.bus.rider=seat.bus.occupied=seat.bus.requestStop=false;
    else if(seat)rail.setRider(false);
    transition=offer=null;
    if(G.focus===post)G.focus=null;
    post.enabled=exitRequested=false;seat=null;
  }
  function reset(shift){
    if(!shift){pursuit={over:0};autos.service.dispatch=null}
    clearDriver();clearNearby();scanAt=0;options=[];
    if(shift&&seat?.cabin&&!seat.localRail){
      rail.rebase();
      seat.x+=shift.dx;seat.z+=shift.dz;
      if(transition)for(const v of [transition.from,transition.target,...transition.via]){
        v.x+=shift.dx;v.z+=shift.dz;
      }
    }else release();
    request?.abort();request=last=null;stops=[];
  }
  function feed(x,z){
    if(location.hostname!=='localhost'||request)return;
    const now=performance.now();
    if(last&&(now<last.after||Math.hypot(x-last.x,z-last.z)<380))return;
    last={x,z,after:now+30000};
    const [lat,lon]=frame.coords(x,z);
    const owner=request=new AbortController(),timer=setTimeout(()=>owner.abort(),24500);
    fetch('/dev/transit?lat='+lat.toFixed(5)+'&lon='+lon.toFixed(5),
      {signal:owner.signal,headers:{'X-World-Map':'1'},credentials:'omit'})
      .then(r=>r.ok?r.json():null).then(data=>{
        if(request!==owner)return;
        if(!data?.stops){last={x:Infinity,z,after:performance.now()+90000};return}
        stops=[];
        for(const s of data.stops){
          if(!Object.hasOwn(modes,s.mode)||!s.name||!Number.isFinite(s.lat+s.lon))continue;
          const [a,b]=frame.position(s.lat,s.lon);
          if(Math.hypot(x-a,z-b)>1500)continue;
          stops.push({...s,x:a,z:b});
        }
      }).catch(()=>{if(request===owner)last={x:Infinity,z,after:performance.now()+90000}})
      .finally(()=>{clearTimeout(timer);if(request===owner)request=null});
  }
  // A report is a point in time. Never advance a vehicle between reports.
  let tag=null,scan=0,nextPoll=0,poll,buses=[];
  function clearNearby(){
    roads.busSigns.reset();
    poll?.abort();poll=null;
    tag=null;scan=nextPoll=0;buses=[];
  }
  function refresh(x,z,now){
    if(selected){
      if(poll||buses.length)clearNearby();
      return;
    }
    if(choice()==='alone')return;
    if(poll||now<nextPoll||document.hidden)return;
    nextPoll=now+3000;
    const [lat,lon]=frame.coords(x,z);
    if(lat<37.35||lat>37.46||lon< -122.15||lon> -122.01)return;
    nextPoll=now+31000;
    const owner=poll=new AbortController(),timer=setTimeout(()=>owner.abort(),8500);
    fetch('/buses',{signal:owner.signal,headers:{'X-World-Map':'1',...cityHeaders()},credentials:'omit'})
      .then(r=>r.ok?r.json():null).then(data=>{
        if(poll!==owner)return;
        if(!Array.isArray(data?.buses)||data.unavailable){nextPoll=now+120000;return}
        buses=[];
        for(const b of data.buses.slice(0,48)){
          if(!Number.isFinite(b.lat+b.lon+b.time)||!fresh(b))continue;
          const [x,z]=frame.position(b.lat,b.lon);
          buses.push({x,z,time:b.time});
        }
      }).catch(()=>{if(poll===owner)nextPoll=now+120000})
      .finally(()=>{clearTimeout(timer);if(poll===owner)poll=null});
  }
  function fresh(b){
    if(selected)return false;
    const age=Date.now()/1000-b.time;
    return age>=-5&&age<=90;
  }
  function report(b){
    return 'MVgo bus · '+Math.max(0,Math.floor(Date.now()/1000-b.time))+'s ago · ODC-BY';
  }
  function nearby(x,z){
    const now=performance.now();
    if(now<scan)return;
    scan=now+190;tag=null;
    if(G.mode!=='play'||document.hidden)return;
    refresh(x,z,now);
    const poles=roads.busSigns.update(x,z,stops,now,roads.generation);
    autos.service.poles=poles;
    const [gx,gz]=frame.position(37.781132,-122.464492);
    autos.service.curb=Math.hypot(x-gx,z-gz)<8?{x:gx,z:gz,ux:-.998,uz:-.05}:null;
    let best=12**2;
    function consider(a,b,name,y){
      const d=(a-x)**2+(b-z)**2;
      if(!(d<best))return;
      const height=origin.y+(y??ground(a,b));
      if(!Number.isFinite(height)||Math.abs(height-p.pos.y)>7)return;
      best=d;
      tag={x:a+origin.x,y:height+2.75,z:b+origin.z,name};
    }
    for(const b of buses)if(fresh(b))consider(b.x,b.z,report(b));
    if(tag)return;
    if(!seat&&rail.train?.visible){
      for(let i=0;i<(rail.train.userData.count||3);i++){
        const car=rail.train.children[i];
        const {x:a,y,z:b}=car.position;
        consider(a,b,serviceName(a,b),y+1);
      }
    }
    for(const {p,lines} of poles)if(lines.length){
      const label=lines.slice(0,4).join(' · ')+(lines.length>4?' +'+(lines.length-4):'');
      consider(p.x,p.z,'Bus · '+label);
    }
    const tagged=!!tag;
    for(const s of stops)if(!tagged||s.mode!=='bus')consider(s.x,s.z,[modes[s.mode],s.line||s.name].filter(Boolean).join(' · '));
    if(!tag)for(const {p} of poles)consider(p.x,p.z,'Bus stop');
  }
  function drawBuses(ctx,ppm){
    if(!buses.length)return;
    ctx.save();ctx.fillStyle='#147783';ctx.strokeStyle='#fff';ctx.lineWidth=1.5/ppm;
    for(const b of buses)if(fresh(b)){
      ctx.beginPath();ctx.arc(b.x,b.z,4/ppm,0,Math.PI*2);ctx.fill();ctx.stroke();
    }
    ctx.restore();
  }
  function names(){
    const rows=stops.map(s=>{
      const service=[modes[s.mode],s.agency,s.line].filter(Boolean).join(' · ');
      return [s.name+' · '+service,s.x,s.z,s.mode!=='bus','transit',s.name];
    });
    for(const b of buses)if(fresh(b)){
      const title='MVgo bus · '+new Date(b.time*1000).toLocaleTimeString()+' · ODC-BY';
      rows.push([title,b.x,b.z,true,'transit',title]);
    }
    return rows;
  }
  function label(x,z){
    let distance=65,nearest;
    for(const s of stops){
      if(s.mode!==(rail.heavy?'rail':rail.mode==='subway'?'subway':'tram'))continue;
      const d=Math.hypot(x-s.x,z-s.z);
      if(d<distance){nearest=s;distance=d}
    }
    return nearest?[nearest.agency,rail.station||nearest.name].filter(Boolean).join(' · '):
      rail.station||serviceName(x,z);
  }
  function pin(dt=0){
    if(seat.cabin)return walkCabin(rail.train,seat,origin,dt);
    const {bus,carriage:car,row}=seat;
    if(bus){
      if(seat.windowSeat&&(G.intent.moveX||G.intent.moveZ)&&!G.uiHold){
        seat.windowSeat=false;seat.view=0;seat.across=0;delete seat.trainSeatH;
      }
      if(!seat.windowSeat)return walkBus(seat,origin,dt);
      const yaw=Math.atan2(bus.ux,bus.uz);
      G.cam.yaw+=yaw-seat.bearing;seat.bearing=yaw;
      const pos=busPoint(bus,origin,row,seat.across);
      seat.x=pos.x;seat.y=pos.y;seat.z=pos.z;seat.yaw=yaw;
    }else{
      const {deck,seatX,seatZ}=rail.train.userData;
      point.set(row+seatX,deck,side*seatZ).applyQuaternion(car.quaternion).add(car.position);
      seat.x=origin.x+point.x;seat.y=origin.y+point.y;seat.z=origin.z+point.z;
      seat.yaw=car.rotation.y+Math.PI/2;
      if(seat.bearing!=null)G.cam.yaw+=seat.yaw-seat.bearing;
      seat.bearing=seat.yaw;
    }
  }
  function crossing(target,leaving,via=[]){
    const from=new T.Vector3().copy(p.pos);
    if(!leaving&&(seat.bus||seat.cabin)){
      const yaw=seat.bearing+(seat.bus?-side:side)*Math.PI/2;
      seat.boarding={yaw};seat.yaw=yaw;seat.walking=true;
    }
    via.push(target);
    const dest=via.shift();
    transition={from,target:dest,via,leaving,time:0,at:performance.now(),duration:Math.max(.16,from.distanceTo(dest)/3.6)};
    Object.assign(seat,{x:from.x,y:from.y,z:from.z});
  }
  function stepAcross(){
    const move=transition;
    if(seat.bus){autos.hold(seat.bus,1.5);seat.bus.doorsOpen=true}
    else rail.hold();
    const now=performance.now();
    const dt=rail.caltrain&&!seat.bus?Math.min(.5,(now-move.at)/1000):G.time.dt;
    move.at=now;
    const f=Math.min(1,(move.time+=dt)/move.duration);
    point.lerpVectors(move.from,move.target,f*f*(3-2*f));
    seat.x=point.x;seat.y=point.y;seat.z=point.z;
    if(f<1)return;
    if(move.via.length){
      move.from=move.target;move.target=move.via.shift();move.time=0;
      move.duration=Math.max(.14,move.from.distanceTo(move.target)/3.6);
      return;
    }
    transition=null;
    delete seat.boarding;
    if(seat.bus)seat.bus.doorsOpen=false;
    if(move.leaving){
      Object.assign(p.pos,{x:point.x,y:point.y,z:point.z});quiet=performance.now()+1200;
      release();
    }
  }
  function boardMetro(option){
    if(p.deck||p.seat||!p.grounded||seat)return;
    const train=rail.startMetro(option);
    if(!train)return;
    if(p.ride)G.sys.mount.dismount();
    const index=Math.floor(train.userData.count/2),carriage=train.children[index];
    side=1;
    seat={cabin:true,ferry:!!option.model.ferry,index,carriage,row:train.userData.door,across:0};
    G.cam.yaw=carriage.rotation.y-Math.PI/2;G.cam.pitch=.04;
    pin();p.deck=seat;stopped=true;exitRequested=false;
    // A station choice places us on the platform. Enter through the
    // actual open portal instead of appearing in the aisle.
    seat.cameraLimit=train.userData.half-.22;
    const edge=doorPath(train,seat,origin,side).at(-1);
    const a=seat.bearing+Math.PI/2;
    Object.assign(p.pos,{x:edge.x-Math.sin(a)*1.32,y:edge.y,z:edge.z-Math.cos(a)*1.32});
    crossing(new T.Vector3(seat.x,seat.y,seat.z),false,[edge]);
    p.vel.x=p.vel.y=p.vel.z=0;
    post.enabled=false;offer=null;
  }
  function leaveMetro(){
    const exits=rail.exits;
    if(!exits?.length)return surfaceExit();
    if(exits.length===1)return surfaceExit(exits[0]);
    G.sys.ui.openMenu('caltrain',{
      title:rail.platform.name,
      render(esc){
        return '<div class="scroll explore-list">'+exits.map(([lat,lon,name],i)=>
          '<button class="row" data-act="ctPick" data-arg="'+i+'"><span class="row-main"><b>'+
          esc(name||((es?'Salida ':'Exit ')+(i+1)))+'</b><small>'+lat.toFixed(5)+', '+lon.toFixed(5)+'</small></span></button>'
        ).join('')+'</div>';
      },
      pick(key){return rail.exits===exits&&!!exits[+key]&&surfaceExit(exits[+key])}
    });
    return true;
  }
  function surfaceExit(exit){
    // Only return to the surface at a stop. Check the actual destination
    // tiles first, including station buildings, the waterfront and traffic.
    const station=rail.platform;
    if(!station)return false;
    const [cx,cz]=exit?frame.position(exit[0],exit[1]):[station.x,station.z];
    for(const radius of exit?[0,.75,1.5,2.5,4,6,8,9.5,...(blocked(cx,cz)?[11,13,15,17,19]:[])]:[0,4,8,13,19,26,36,48,64,85,110]){
      const n=radius===0?1:24;
      for(let j=0;j<n;j++){
        const angle=2*Math.PI*j/n;
        const x=cx+radius*Math.sin(angle),z=cz+radius*Math.cos(angle),y=ground(x,z);
        if(!Number.isFinite(y)||blocked(x,z)||roads.surface(x,z)==='water'||autos.contact(x,y,z))continue;
        const wx=x+origin.x,wz=z+origin.z,wy=y+origin.y;
        if(G.sys.climb.solids.resolve(wx,wz,.42,wy+.5,{}).hit)continue;
        release();options=[];scanAt=0;quiet=performance.now()+1000;
        Object.assign(p.pos,{x:wx,y:wy,z:wz});p.fallStart=wy;
        p.vel.x=p.vel.y=p.vel.z=0;
        return true;
      }
    }
    say(t('transit.blocked','No clear exit here. Staying aboard until the next stop.'));
    rail.hold();return false;
  }
  function leave(){
    if(rail.metro)return leaveMetro();
    const {bus,carriage:car,row}=seat;
    if(seat.cabin&&rail.shortPlatform&&seat.index>=3){
      say(t('ct.short','Only the three northern cars open at College Park. Walk there to exit.'));
      rail.hold();return false;
    }
    const exit=seat.cabin?(row<0?-1:1)*rail.train.userData.door:row;
    for(const s of [side,-side])for(const offset of [exit,exit-1,exit+1]){
      if(bus)point.set(bus.x+offset*bus.ux+s*3.1*bus.uz,bus.y,bus.z+offset*bus.uz-s*3.1*bus.ux);
      else point.set(offset,0,3.35*s).applyQuaternion(car.quaternion).add(car.position);
      const {x,z}=point,y=ground(x,z);
      if(!Number.isFinite(y)||blocked(x,z)||Math.abs(y-point.y)>2.6||y+origin.y<-.25||
         roads.surface(x,z)==='water'||autos.contact(x,y,z))continue;
      const wx=x+origin.x,wz=z+origin.z;
      if(G.sys.climb.solids.resolve(wx,wz,.42,origin.y+y+.5,{}).hit)continue;
      crossing(new T.Vector3(wx,y+origin.y,wz),true,seat.cabin?doorPath(rail.train,seat,origin,s):[]);
      return true;
    }
    say(t('transit.blocked','No clear exit here. Staying aboard until the next stop.'));
    exitRequested=true;
    if(bus){bus.lastStop={x:bus.x,z:bus.z};bus.requestStop=false}
    return false;
  }
  // Walk along the moving aisle first. Keep testing the landing against
  // traffic, water and walls while stepping off, including on turns.
  function alight(dt){
    const {bus,exitDoor}=seat;
    if(Math.abs(seat.row-exitDoor)>.01)return;
    bus.doorsOpen=true;
    const now=seat.exitTime??0;
    for(const s of now?[seat.exitSide]:[bus.path[1].link.seg.road.left?1:-1,bus.path[1].link.seg.road.left?-1:1]){
      const end=busPoint(bus,origin,exitDoor,s*2.42);
      const x=end.x-origin.x,z=end.z-origin.z,y=ground(x,z);
      if(!Number.isFinite(y)||blocked(x,z)||Math.abs(y-bus.y)>1.6||roads.surface(x,z)==='water'||
        autos.contact(x,y,z)||G.sys.climb.solids.resolve(end.x,end.z,.4,origin.y+y+.42,{}).hit)continue;
      seat.exitSide=s;seat.exitTime=now+dt;
      const f=Math.min(1,seat.exitTime/.53);
      point.set(seat.x,seat.y,seat.z).lerp(end,f);
      point.y+=Math.sin(f*Math.PI)*.18+(origin.y+y-end.y)*f*f;
      seat.x=point.x;seat.y=point.y;seat.z=point.z;
      if(f<1)return;
      Object.assign(p.pos,{x:seat.x,y:seat.y,z:seat.z});
      p.vel.x=bus.ux*bus.pace+s*bus.uz;p.vel.z=bus.uz*bus.pace-s*bus.ux;
      quiet=performance.now()+900;release();return;
    }
    seat.exitTime=0;bus.requestStop=true;
  }
  const es=locale.startsWith('es');
  function nearbyAction(x,z){
    const {bus,row,bearing,upper,stair,windowSeat,view,carriage}=seat;
    if(windowSeat||view||stair||bus?.alighting||seat.hop||(!bus&&!seat.cabin))return;
    const gaze=Math.sin(G.cam.yaw-bearing);
    const door=bus?busDoor(bus):rail.train.userData.door;
    if(!upper&&Math.abs(Math.abs(row)-door)<.73){
      if((bus?row>0&&rail.nearStation(x,z,15000):rail.caltrain)&&Math.abs(gaze)>.46)return 'schedule';
      return;
    }
    // Keep the exit action available down the aisle at every row.
    if(Math.abs(gaze)<.32)return;
    const sign=(gaze<0?-1:1)*(bus?1:-1);
    if(bus){
      const r=Math.round(row/.85)*.85;
      if(Math.abs(r)>door-.97||Math.abs(r-row)>.37)return;
      for(const side of [sign,-sign]){
        if(!bus.riders?.some(v=>v?.row===r&&v.sign===side))
          return {row:r,across:side*(vehicles[bus.type][1]-.43),dir:1};
      }
    }else{
      let best=.54,target;
      for(const place of carriage.userData.places){
        const d=Math.abs(place.row-row)+(place.across*sign<0?.09:0);
        if(place.upper===!!upper&&d<best){best=d;target=place}
      }
      return target;
    }
  }
  // Door waypoints stay in the car's frame while the train continues.
  function hop(dt){
    const {carriage:car,hop:h}=seat;
    const {door}=rail.train.userData;
    const k=seat.row<0?-1:1;
    const path=doorPath(rail.train,seat,origin,side);
    path.unshift(new T.Vector3(seat.x,seat.y,seat.z));
    h.distance+=dt*5;
    let left=h.distance;
    for(let i=1;i<path.length-1;i++){
      const a=path[i-1],b=path[i],len=a.distanceTo(b);
      if(left<len){
        point.lerpVectors(a,b,left/len);
        Object.assign(seat,{x:point.x,y:point.y,z:point.z,walking:true});return;
      }
      left-=len;
    }
    const start=path.at(-2);
    for(const s of h.side?[h.side]:[side,-side]){
      point.set(k*door,0,s*3.65).applyQuaternion(car.quaternion).add(car.position);
      const {x,z}=point,y=ground(x,z);
      if(!Number.isFinite(y)||blocked(x,z)||Math.abs(y-point.y)>2.1||y+origin.y<-.25||
         roads.surface(x,z)==='water'||autos.contact(x,y,z)||
         G.sys.climb.solids.resolve(x+origin.x,z+origin.z,.42,origin.y+y+.5,{}).hit)continue;
      h.side=s;
      const f=Math.min(1,left/3.65);
      point.set(x+origin.x,y+origin.y,z+origin.z).lerp(start,1-f);
      point.y+=Math.sin(Math.PI*f)*.48;
      Object.assign(seat,{x:point.x,y:point.y,z:point.z});
      if(f>=1){
        Object.assign(p.pos,{x:seat.x,y:seat.y,z:seat.z});
        quiet=performance.now()+1200;release();
      }
      return;
    }
    h.distance-=left;h.side=0;
    Object.assign(seat,{x:start.x,y:start.y,z:start.z});
  }
  function atStop(){return seat.bus?autos.stopped(seat.bus):rail.stopped}
  function use(){
    if(!post.enabled||transition)return false;
    if(seat){
      if(seat.action==='schedule'){
        const menu=rail.timetable(seat,p.pos.x-origin.x,p.pos.z-origin.z);
        if(menu)G.sys.ui.openMenu('caltrain',menu);
        return true;
      }
      if(seat.action){
        Object.assign(seat,seat.action,{view:seat.inTunnel?0:2,windowSeat:true,trainSeatH:.46,walking:false,action:null});
        G.cam.yaw=seat.windowAngle!=null?seat.bearing+seat.windowAngle:
          seat.dir===0?seat.bearing+Math.sign(seat.across)*Math.PI/2:
          seat.bearing+(seat.dir<0?Math.PI:0)+Math.sign(seat.across)*(seat.bus?1:-seat.dir)*.98;
        G.cam.pitch=.015;
        say(es?'Salta para cambiar de vista. Muévete para levantarte.':'Jump to change views. Move to stand.');
        return true;
      }
      if(seat.hop){delete seat.hop;return true}
      if(rail.caltrain&&!seat.bus&&!atStop()){
        seat.view=0;seat.windowSeat=false;delete seat.trainSeatH;
        seat.hop={distance:0,at:performance.now()};return true;
      }
      if(seat.bus){
        seat.bus.alighting=!seat.bus.alighting;
        seat.exitDoor=(seat.row>=0?1:-1)*busDoor(seat.bus);
        seat.exitTime=0;seat.view=0;seat.bus.doorsOpen=false;
        seat.windowSeat=false;delete seat.trainSeatH;seat.bus.requestStop=false;
        return true;
      }
      if(atStop())return leave();
      exitRequested=!exitRequested;
      if(seat.bus)seat.bus.requestStop=exitRequested;
      say(exitRequested?t('transit.requested','Getting off at the next stop.'):t('transit.staying','Staying aboard.'));
      return true;
    }
    if(!offer||p.deck||p.seat||p.climb?.on)return false;
    const flight=offer.flight&&flyingDoor(offer.bus)?.flight;
    if(offer.flight?!flight:!p.grounded)return false;
    if(offer.metro){
      G.sys.ui.openMenu('caltrain',metroMenu(offer.metro,boardMetro));
      return true;
    }
    if(offer.waiting){
      say(es?'Caltrain sigue el horario del Pacífico. Sube cuando se abran las puertas.':'Caltrain follows the Pacific timetable. Board when the doors open.');
      return true;
    }
    if(offer.stanford){
      say(t('ct.event','Stanford · Football only. No scheduled trip in this timetable.'));
      return true;
    }
    const {bus,car,index,row}=offer;
    if(bus?bus.gone||bus.hit||bus.rider||!flight&&!autos.stopped(bus):!rail.stopped||rail.train?.children[index]!==car)return false;
    if(p.ride)G.sys.mount.dismount();
    if(flight){p.grounded=true;p.airTime=0;p.fallStart=p.pos.y}
    side=offer.side;
    seat={bus,carriage:car,index,row,trainSeatH:.46};
    if(bus){
      seat.lastStop=bus.lastStop;
      bus.rider=bus.occupied=bus.doorsOpen=true;if(!flight)autos.hold(bus,2);
      seat.cameraLimit=busDoor(bus)+.72;
      bus.caltrainInfo=!!rail.nearStation(bus.x,bus.z,15000);
      seat.row=(row>=0?1:-1)*busDoor(bus);
      seat.across=0;delete seat.trainSeatH;
      seat.bearing=Math.atan2(bus.ux,bus.uz);
      G.cam.yaw=seat.bearing+(row>0?Math.PI:0);G.cam.pitch=.04;
    }
    else{
      rail.setRider(true,index);
      seat.localRail=!rail.named;seat.caltrain=rail.caltrain;seat.cabin=true;seat.across=0;
      seat.cameraLimit=rail.train.userData.half-.22;
      delete seat.trainSeatH;
      G.cam.yaw=car.rotation.y+Math.PI/2+(row>0?Math.PI:0);
      G.cam.pitch=.015;
    }
    pin();
    const entry=bus?[busPoint(bus,origin,(row>=0?1:-1)*busDoor(bus),side*1.17)]:seat.cabin?doorPath(rail.train,seat,origin,side).slice(-1):[];
    if(!flight&&entry.length){
      // Approach along the outside wall before turning through the door.
      const a=seat.bearing+(bus?-side:side)*Math.PI/2,edge=entry[0];
      const dx=p.pos.x-edge.x,dz=p.pos.z-edge.z;
      if(Math.abs(dx*Math.cos(a)-dz*Math.sin(a))>.68)
        entry.unshift(new T.Vector3(edge.x-.68*Math.sin(a),p.pos.y,edge.z-.68*Math.cos(a)));
    }
    crossing(new T.Vector3(seat.x,seat.y,seat.z),false,entry);
    if(flight){
      // Stay in the moving bus frame for the entire transfer, even on turns.
      transition=null;seat.transfer={...flight,time:0};
    }
    p.deck=seat;p.vel.x=p.vel.y=p.vel.z=0;stopped=true;
    post.enabled=false;
    if(bus||seat.cabin)say(es?'Mira hacia un asiento para sentarte y ver.':'Face a seat to sit and view.');
    return true;
  }
  let options=[],scanX=Infinity,scanZ=Infinity,scanAt=0;
  let stopped=false,nextBump=0,previous=false,px=0,pz=0;
  let speaker=null,nextGreeting=0;
  function clearDriver(){
    if(speaker?.hello)speaker.car.greetSlot=null;
    if(G.trafficSpeaker===speaker)G.trafficSpeaker=null;
    speaker=null;
  }
  const ramLines=[
    t('traffic.ohDear','Oh dear!'),
    t('traffic.whoa','Whoa!'),
    t('traffic.hangOn','Hang on!'),
    t('traffic.myWheels','My wheels!'),
  ];
  let nextRamLine=0;
  function driverLine(car,ram,hello=null){
    if(!car)return;
    const now=performance.now();
    if(!hello){
      if(now<(car.speechUntil||0)||speaker&&!speaker.hello&&speaker.bark.t>1.65)return;
      if(speaker?.hello)clearDriver();
      car.speechUntil=now+3250;
    }
    const text=hello||(ram?ramLines[nextRamLine]:bumpApology());
    if(!hello&&ram)nextRamLine=(nextRamLine+1)%ramLines.length;
    const name=car.bounds?t('traffic.operator','Train operator'):narrow(car.type)?t('traffic.rider','Rider'):
      car.type===5?t('traffic.passenger','Passenger'):driverName(car)+' · '+t('traffic.driver','Driver');
    speaker={car,hello,bark:{text,t:2.7},def:{name,model:{height:1.5}}};
    G.trafficSpeaker=speaker;
  }
  function greetNearby(x,z){
    if(speaker||seat||carSeat||p.deck||p.seat||!p.grounded||p.state!=='ground'||G.mode!=='play'||G.uiHold)return;
    const now=performance.now();
    if(now<nextGreeting)return;
    nextGreeting=now+500;
    let best=5.5**2,car=null,slot=0;
    for(const v of autos.service.fleet){
      if(!v.occupants||v.greeted||v.gone||v.hit||v.rider||v.fade<.7||v.pace>.55||now<v.speechUntil)continue;
      const index=v.type===5?v.occupants.findIndex(h=>h?.root.visible):0;
      const root=v.occupants[index]?.root;
      if(!root?.visible||Math.abs(root.position.y-p.pos.y)>1.6)continue;
      const dx=root.position.x-p.pos.x,dz=root.position.z-p.pos.z,d=dx*dx+dz*dz;
      if(d>=best||d>9&&blocked(x+dx*.5,z+dz*.5))continue;
      best=d;car=v;slot=index;
    }
    if(!car)return;
    car.greeted=true;car.greetSlot=slot;car.greetProgress=0;
    car.greetSide=Math.sign((x-car.x)*car.uz-(z-car.z)*car.ux)||1;
    nextGreeting=now+15000+Math.random()*9000;
    driverLine(car,false,greeting(car.trafficRegion));
  }
  function followDriver(){
    if(!speaker)return;
    if(speaker.walker){
      const pose=G.sys.player.trafficPose();
      if(p.state==='dead')return clearDriver();
      if(!speaker.bark.text&&(!pose||pose.time>=.65))speaker.bark.text=reassurance(locale);
      if(speaker.bark.text&&(speaker.bark.t-=G.time.dt)<=0)return clearDriver();
      speaker.x=p.pos.x;speaker.y=p.pos.y+(pose?.lift||0);speaker.z=p.pos.z;
      return;
    }
    const {car,bark}=speaker;
    if((bark.t-=G.time.dt)<=0)return clearDriver();
    if(speaker.hello){
      if(car.gone||car.hit||!car.occupants?.[car.greetSlot]?.root.visible)return clearDriver();
      car.greetProgress=Math.min(1,(2.7-bark.t)/1.45);
    }
    if(car.gone&&speaker.x!=null)return;
    const driver=(car.occupants?.[0]||car.occupants?.find(Boolean))?.root;
    if(driver?.visible){
      speaker.x=driver.position.x;speaker.z=driver.position.z;
      speaker.y=driver.position.y+(car.passenger?.58:.04);
    }else{
      speaker.x=origin.x+car.x;speaker.z=origin.z+car.z;
      speaker.y=origin.y+(car.bounds?car.y+1.4:autos.height(car)-1.45);
    }
  }
  function checkBumper(x,z){
    const sweep=previous&&(px-x)**2+(pz-z)**2<9;
    const fromX=sweep?px:x,fromZ=sweep?pz:z;
    previous=false;
    if(G.mode!=='play'||p.state!=='ground'||!p.grounded||p.deck||p.seat||p.climb?.on||G.uiHold||(G.intent.jump&&!p.ride?.car))return;
    if(p.ride?.car){
      const r=p.ride,a=r.length-r.width;
      const u=Math.sin(p.yaw),v=Math.cos(p.yaw);
      let best;
      for(const offset of [a,0,-a]){
        const dx=u*offset,dz=v*offset;
        const hit=autos.contact(x+dx,p.pos.y-origin.y,z+dz,fromX+dx,fromZ+dz,r.width);
        if(hit&&(!best||hit.t<best.t||hit.t===best.t&&hit.depth>best.depth))best=hit;
      }
      if(best){
        const {car,nx,nz,depth}=best;
        const incoming=(car.pace||0)*(nx*car.ux+nz*car.uz);
        const approach=-p.vel.x*nx-p.vel.z*nz;
        if(approach>4&&approach+incoming>4){r.incident='traffic';r.incidentTime=1}
        carImpact(p,nx,nz,'traffic',incoming);
        if(!car.bounds)autos.hold(car,.8);
        if(approach+incoming>2&&!car.bounds&&!G.settings?.reducedMotion)car.bump=Math.min(1,(approach+incoming)/20);
        if(!car.rival&&approach+incoming>1)driverLine(car,approach>.3);
        G.sys.player.trafficSlide(nx,nz,depth);
      }
      previous=true;px=p.pos.x-origin.x;pz=p.pos.z-origin.z;
      return;
    }
    if(p.ride&&!p.ride.bike){
      // Use relative motion at the contact normal, including side and rear
      // impacts. Only road vehicles that support the stunt can roll over.
      previous=true;px=x;pz=z;
      const impact=autos.contact(x,p.pos.y-origin.y,z,fromX,fromZ,.62,false,true);
      if(impact?.car.passenger&&flyingDoor(impact.car))return;
      const struck=autos.smack(x,p.pos.y-origin.y,z);
      if(!p.ride.space){
        if(impact){
          const {car,nx,nz}=impact;
          const approach=sweep?((fromX-x)*nx+(fromZ-z)*nz)/Math.max(.008,G.time.dt):
            -p.vel.x*nx-p.vel.z*nz;
          const incoming=car.pace*(nx*car.ux+nz*car.uz);
          if(approach>.3||incoming>.55)driverLine(car,approach>.3);
        }else if(struck){
          const dx=struck.x-x,dz=struck.z-z;
          const toward=p.vel.x*dx+p.vel.z*dz>.2;
          if(toward||struck.pace>1&&struck.ux*dx+struck.uz*dz<0)driverLine(struck,toward);
        }
      }
      return;
    }
    const now=performance.now();
    if(now<quiet)return;
    previous=true;px=x;pz=z;
    const hit=roads.autos.contact(x,p.pos.y-origin.y,z,fromX,fromZ,p.ride?.bike ? .5 : .36);
    if(!hit)return;
    const {car,side,front,nx,nz,depth}=hit;
    const speed=Math.min(car.pace*front,hit.closing/Math.max(.008,G.time.dt));
    // Sprinting into a parked car also gets a tumble. A stationary
    // overlap or a gentle nudge never launches the player.
    const running=Math.min(hit.closing/Math.max(.008,G.time.dt),-p.vel.x*nx-p.vel.z*nz);
    const strike=Math.max(speed,running>3.3?running:0);
    if(speed>.55&&strike<=2.3&&now>=nextBump)driverLine(car,false);
    // Keep resolving contact during recovery without restarting the fall.
    if(now>=nextBump&&strike>2.3){
      const strength=Math.min(1,.7+.035*strike);
      if(p.ride?.bike)G.sys.mount.dismount(true);
      if(G.sys.player.trafficBump(nx,nz,side,strength,strike)){
        clearDriver();
        speaker={walker:true,bark:{text:'',t:2.8},def:{name:t('traffic.you','You'),model:{height:1.6}}};
        G.trafficSpeaker=speaker;
        if(speed>11)p.crashSpeed=Math.max(p.crashSpeed||0,speed);
        nextBump=now+1800;
      }
    }
    G.sys.player.trafficSlide(nx,nz,depth);
    px=p.pos.x-origin.x;pz=p.pos.z-origin.z;
  }
  // Use movement toward the opening, not proximity alone. Walking
  // alongside a vehicle or facing it while idle must never board it.
  const flyingPet=()=>p.ride?.flight&&!p.ride.space&&!p.ride.rocket;
  function flyingDoor(bus){
    if(!flyingPet()||bus.gone||bus.hit||bus.rider||bus.fade<.65)return;
    const dx=p.pos.x-origin.x-bus.x,dz=p.pos.z-origin.z-bus.z;
    const along=dx*bus.ux+dz*bus.uz,across=dx*bus.uz-dz*bus.ux;
    const row=Math.sign(along)*busDoor(bus),w=vehicles[bus.type][1];
    const h=p.pos.y-origin.y-bus.y;
    if(h<-.4||h>1.85||Math.abs(along-row)>.95||Math.abs(across)<w-.25||Math.abs(across)>w+1.4)return;
    return {bus,row,side:Math.sign(across),flight:{along,across,h}};
  }
  function enteringDoor(along,across,wall,nx,nz){
    if((p.ride&&!flyingPet())||G.uiHold||G.intent.jump||Math.abs(along)>.62||
       Math.abs(across)<wall-.25||Math.abs(across)>wall+.78)return false;
    const {moveX,moveZ}=G.intent,c=Math.cos(G.cam.yaw),s=Math.sin(G.cam.yaw);
    return Math.sign(across)*((s*moveZ-c*moveX)*nx+(c*moveZ+s*moveX)*nz)<-.28;
  }
  // Keep live observations in the existing optional guest meter. No
  // telemetry, gameplay HUD, or per-frame footprint scans for players.
  function inspectRail(meter){
    const now=performance.now();
    const audit=seat.audit??={at:0,count:0,obstacles:0,cars:0,last:[]};
    if(now<audit.at)return;
    audit.at=now+95;audit.count++;
    for(const body of rail.bodies){
      if(body.inBore)continue;
      const car=autos.railOverlap(body);
      function note(kind,x,z){
        const [lat,lon]=frame.coords(x,z);
        const key=kind+' '+lat.toFixed(4)+','+lon.toFixed(4);
        if(!audit.last.includes(key)){
          audit[kind]++;audit.last.unshift(key);audit.last.length=Math.min(5,audit.last.length);
        }
      }
      if(car)note('cars',car.x,car.z);
      for(const offset of [-10,-5,0,5,10]){
        const x=body.x+body.ux*offset,z=body.z+body.uz*offset;
        if(blocked(x,z))note('obstacles',x,z);
      }
    }
    meter.fleetAt=now;
    meter.fleet='Caltrain · '+audit.count+' samples · '+audit.cars+' road overlaps · '+audit.obstacles+' blocked points · '+audit.last.join(' / ');
  }
  function follow(x,z){
    autos.service.rail=rail.bodies;
    autos.service.walkTunnel=roads.inPassage;
    autos.service.walker=!seat&&!p.deck&&!p.ride&&p.grounded?{x,z,y:p.pos.y-origin.y}:null;
    if(carSeat)pinCar();
    else if(!seat){
      const meter=G.sys.guestFrameCosts;
      const start=meter?.timingArrivals?performance.now():0;
      checkBumper(x,z);
      if(G.mode==='play'&&!G.uiHold&&!G.sys.mapTravelLocked&&(p.ride?.car||pursuit.active)){
        if(autos.raceFrame(p,x,p.pos.y-origin.y,z,Math.min(.1,G.time.dt))==='unavailable')
          emit('toast',{text:t('drive.align','Stop facing along a clear stretch of road outside a pursuit.'),kind:'info'});
        const street=p.ride?.car&&roads.driverRoad?.(x,z,p.pos.y-origin.y,p.vel);
        const result=enforcement(pursuit,autos.service,p,x,p.pos.y-origin.y,z,Math.min(.1,G.time.dt),blocked,street);
        if(result==='escaped')emit('toast',{text:t('drive.free','Pursuit ended'),kind:'info'});
        if(result==='caught'){
          const [lat,lon]=frame.coords(x,z);
          if(p.ride?.car)G.sys.mount.dismount();
          p.vel.x=p.vel.z=0;
          G.sys.ui.openMenu('countyBooking',{lat,lon,country:pursuit.country,reason:pursuit.reason});
          return;
        }
      }
      if(start){
        meter.contactMs+=performance.now()-start;
        if(!meter.fleetAt||start-meter.fleetAt>=1000){
          meter.fleetAt=start;meter.fleet=roads.autos.fleetSummary();
        }
      }
    }
    greetNearby(x,z);followDriver();feed(x,z);nearby(x,z);
    const train=rail.train;
    if(seat&&(p.deck!==seat||p.state==='dead'||
      (seat.bus?seat.bus.gone:train?.children[seat.index]!==seat.carriage)))release();
    if(seat?.caltrain&&seat.view===4&&train?.parent)traceCars(train);
    else untrace();
    post.enabled=false;offer=null;
    if(G.mode!=='play')return;
    if(seat){
      if(transition){stepAcross();return}
      if(seat.caltrain&&G.sys.guestFrameCosts?.timingArrivals)inspectRail(G.sys.guestFrameCosts);
      if(!seat.bus)rail.riderAt(seat.index);
      seat.inTunnel=seat.bus?seat.bus.inBore:rail.tunnel;
      pin(seat.hop||seat.transfer?0:G.time.dt);
      if(seat.transfer){
        const m=seat.transfer,b=seat.bus;
        const f=T.MathUtils.smoothstep(m.time+=G.time.dt,0,.64);
        const pos=busPoint(b,origin,T.MathUtils.lerp(m.along,seat.row,f),m.across*(1-f));
        pos.y=T.MathUtils.lerp(origin.y+b.y+m.h,pos.y,f);
        seat.boarding.yaw=seat.bearing-side*Math.PI/2;
        Object.assign(seat,{x:pos.x,y:pos.y,z:pos.z,yaw:seat.boarding.yaw,walking:true});
        Object.assign(p.pos,{x:pos.x,y:pos.y,z:pos.z});
        if(f===1){delete seat.transfer;delete seat.boarding;b.doorsOpen=false}
        G.sys.player.cabinView();return;
      }
      if(seat.hop&&seat.inTunnel)seat.hop.at=performance.now();
      if(seat.hop&&!seat.inTunnel){
        const now=performance.now(),dt=Math.min(.3,(now-seat.hop.at)/1000);
        seat.hop.at=now;hop(dt);if(!seat)return;
      }
      if(seat.bus?.alighting&&!seat.inTunnel){alight(G.time.dt);if(!seat)return}
      if(seat.cabin||seat.bus||seat.localRail){
        // Vehicle transforms are evaluated after the normal camera pass.
        // Track this frame's aisle even at low frame rates.
        Object.assign(p.pos,{x:seat.x,y:seat.y,z:seat.z});
        G.sys.player.cabinView();
      }
      post.enabled=true;post.radius=2.8;
      post.x=p.pos.x;post.z=p.pos.z;post.y=p.pos.y;
      const here=atStop();
      // A traffic light can stop a bus without serving a stop. The bus
      // controller records an arrival only for an actual passenger dwell.
      if(seat.bus?seat.bus.lastStop!==seat.lastStop:here&&!stopped){
        G.sys.audio?.play('transitArrival');
        if(seat.bus)seat.lastStop=seat.bus.lastStop;
      }
      post.prompt=seat.bus?.alighting?t('transit.stay','Stay aboard'):here||seat.bus?t('transit.exit','Get off'):exitRequested?t('transit.stay','Stay aboard'):t('transit.request','Request stop');
      post.label=seat.bus?serviceName(x,z,true):here?label(x,z):rail.next||serviceName(x,z);
      if(seat.cabin&&rail.caltrain&&!here){
        const now=performance.now();
        if(!seat.locationAt||now>=seat.locationAt){
          const a=p.pos.x-origin.x,b=p.pos.z-origin.z;
          seat.place=rail.nearStation(a,b,425)||roads.passingPlace?.(a,b)||G.sys.real?.mapCity||seat.place;
          seat.locationAt=now+1250;
        }
        const place=seat.place;
        post.label=(place?place+' · ':'')+rail.next;
        post.prompt=seat.inTunnel?(es?'Bajar al salir del túnel':'Hop off after tunnel'):(es?'Bajar en marcha':'Hop off');
      }
      seat.action=nearbyAction(x,z);
      if(seat.bus&&seat.inTunnel&&!seat.bus.alighting)post.prompt=es?'Bajar al salir del túnel':'Get off after tunnel';
      if(seat.hop)post.prompt=t('transit.stay','Stay aboard');
      if(seat.action==='schedule')post.prompt=es?'Horario de Caltrain':'Caltrain timetable';
      else if(seat.action)post.prompt=es?'Sentarse y ver':t('transit.sitView','Sit and view');
      if(seat.cabin&&rail.terminal)post.label=t('ct.end','End of line')+' · '+rail.destination;
      if(!stopped&&here&&exitRequested){stopped=true;exitRequested=false;leave();return}
      stopped=here;
      return;
    }
    if(p.deck||p.seat||p.climb?.on||performance.now()<quiet)return;
    if(flyingPet()){
      for(const bus of autos.service.fleet){
        if(!bus.passenger||bus.inBore)continue;
        const near=flyingDoor(bus);
        if(!near)continue;
        offer=near;
        post.enabled=true;post.radius=2.8;
        post.x=p.pos.x;post.y=p.pos.y;post.z=p.pos.z;
        post.prompt=t('transit.boardBus','Board bus');post.label=serviceName(bus.x,bus.z,true);
        const {along,across}=near.flight;
        if(enteringDoor(along-near.row,across,vehicles[bus.type][1],bus.uz,-bus.ux))use();
        return;
      }
      if(!p.grounded)return;
    }
    if(!p.grounded)return;
    let best=5.7;
    post.radius=2.8;
    for(const bus of autos.service.fleet){
      if(!bus.passenger||bus.inBore||bus.hit||bus.rider||bus.fade<.65||Math.abs(p.pos.y-origin.y-bus.y)>1.2||!autos.stopped(bus))continue;
      const dx=x-bus.x,dz=z-bus.z,along=dx*bus.ux+dz*bus.uz;
      const across=dx*bus.uz-dz*bus.ux,s=across<0?-1:1;
      const limit=bus.type==='minibus'?2:4,row=T.MathUtils.clamp(Math.round(along),-limit,limit);
      const distance=Math.hypot(along-row,Math.abs(across)-1.15);
      if(distance>=best||Math.abs(across)<.9||Math.abs(along)>limit+2.8)continue;
      if(distance>2.8){
        const middleX=(x+bus.x+row*bus.ux)*.5,middleZ=(z+bus.z+row*bus.uz)*.5;
        if(blocked(middleX,middleZ)||roads.surface(middleX,middleZ)==='water')continue;
      }
      post.radius=Math.max(2.8,distance+.4);
      best=distance;offer={bus,row,side:s};
      post.x=origin.x+bus.x+row*bus.ux+s*1.15*bus.uz;
      post.z=origin.z+bus.z+row*bus.uz-s*1.15*bus.ux;
      post.y=origin.y+bus.y;post.enabled=true;
      post.prompt=t('transit.boardBus','Board bus');post.label=serviceName(bus.x,bus.z,true);
      const door=(along<0?-1:1)*busDoor(bus);
      if(enteringDoor(along-door,across,vehicles[bus.type][1],bus.uz,-bus.ux)){
        offer.row=door;
        if(use())return;
      }
    }
    best=Math.min(best,2.8);
    if(!offer){
      const now=performance.now();
      if(now>=scanAt||Math.hypot(x-scanX,z-scanZ)>12){
        options=nearbyLines(frame,x,z,blocked);scanAt=now+650;scanX=x;scanZ=z;
      }
      // A streetcar can share the entrance of a subway station. Keep the
      // door interaction beside that car, but do not mask the whole station.
      if(options.length&&(!rail.named||!rail.stopped||rail.terminal||
          !train.children.some(c=>Math.hypot(c.position.x-x,c.position.z-z)<train.userData.half+1.8))){
        // Keep this as a fallback while checking real platform doors below.
        offer={metro:options};post.enabled=true;post.radius=2;
        post.x=p.pos.x;post.y=p.pos.y;post.z=p.pos.z;
        post.prompt=boardPrompt(options[0].model);post.label=options[0].name;
        if(!rail.caltrain||!rail.stopped||rail.terminal)return;
      }
    }
    if(!offer&&rail.waiting&&rail.nearStation(x,z,36)){
      offer={waiting:true};post.enabled=true;post.radius=2;
      post.x=p.pos.x;post.y=p.pos.y;post.z=p.pos.z;
      post.prompt=es?'Servicio de Caltrain':'Caltrain service';post.label=rail.waiting;
      return;
    }
    if(!offer&&!rail.named){
      const [a,b]=frame.position(37.43895,-122.15715);
      if(Math.hypot(x-a,z-b)<9){
        offer={stanford:true};post.enabled=true;post.radius=2;
        post.x=p.pos.x;post.y=p.pos.y;post.z=p.pos.z;
        post.prompt=t('ct.board','Caltrain departures');post.label='Stanford';return;
      }
    }
    if(!train||!rail.stopped||rail.terminal)return;
    // Target the near wall, snapping to a doorway within one step. Keep
    // boarding possible beside the full car on short or uneven platforms.
    const door=train.userData.door??(rail.heavy?6.45:4.43),wall=train.userData.w??(rail.heavy?1.47:1.39);
    const platform=rail.platform;
    const onPlatform=platform&&Math.hypot(x-platform.x,z-platform.z)<(rail.caltrain?20:12);
    if(!offer||offer.metro)best=onPlatform&&rail.named?(rail.caltrain?14:10):onPlatform?6.5:4;
    for(let i=0;i<(rail.train.userData.count||3);i++){
      if(rail.shortPlatform&&i>=3)continue;
      const car=train.children[i],yaw=car.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw);
      const u=x-car.position.x,v=z-car.position.z;
      const along=c*u-s*v,across=s*u+c*v;
      const local=along<0?-door:door;
      point.set(local,0,across<0?-wall:wall).applyQuaternion(car.quaternion).add(car.position);
      const a=point.x,b=point.z,d=Math.hypot(a-x,b-z);
      if(d>=best||Math.abs(p.pos.y-origin.y-point.y)>2.1)continue;
      best=d;
      post.radius=onPlatform&&rail.named?Math.max(8,d+.65):onPlatform?4.2:2.8;
      post.x=origin.x+a;post.z=origin.z+b;post.y=origin.y+point.y;
      offer={car,index:i,row:local,side:across<0?-1:1};
      post.prompt=serviceName(a,b).includes('Cable Car')||rail.platform?.name?.includes('Cable Car')?
        t('transit.boardCable','Board cable car'):rail.mode==='tram'?t('transit.boardTram','Board tram'):t('transit.boardTrain','Board train');
      post.label=rail.named?rail.line+' → '+rail.destination:label(a,b);post.enabled=true;
      if(enteringDoor(along-local,across,wall,s,c)&&use())return;
    }
  }
  return {activate,deactivate,reset,follow,names,drawBuses,get tag(){return tag},catchCar,get riding(){return !!(seat||carSeat)}};
}
