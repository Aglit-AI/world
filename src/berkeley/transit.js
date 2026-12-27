import { choice } from '../net/choice.js';
import * as T from 'three';
import {G,on,emit} from '../core.js';
import {authored} from './search.js';

// GTFS adds passenger stop and route names. The map supplies track geometry.
// A missing timetable never blocks the scene or prevents boarding.
const modes={bus:'Bus',tram:'Tram',rail:'Train',subway:'Metro',ferry:'Ferry'};
export function transit(frame,roads,origin,ground,blocked){
  const rail=roads.traffic;
  // Resolve again after map recentering. These are platform viewpoints,
  // independent of the optional timetable and live bus feed.
  const platforms=authored.filter(place=>place.name.endsWith('· Caltrain Station'));
  rail.platformAt=(x,z)=>{
    for(const place of platforms){
      const [a,b]=frame.position(...place.loc);
      if(Math.hypot(a-x,b-z)<40)return {x:a,z:b,name:place.title};
    }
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
    clearNearby();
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
  function release(){
    dismount();
    if(seat&&p.deck===seat)p.deck=null;
    if(seat)rail.setRider(false);
    post.enabled=exitRequested=false;seat=null;
  }
  function reset(){
    clearNearby();release();request?.abort();request=last=null;stops=[];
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
    if(choice()==='alone')return;
    if(poll||now<nextPoll||document.hidden)return;
    nextPoll=now+3000;
    const [lat,lon]=frame.coords(x,z);
    if(lat<37.35||lat>37.46||lon< -122.15||lon> -122.01)return;
    nextPoll=now+31000;
    const owner=poll=new AbortController(),timer=setTimeout(()=>owner.abort(),8500);
    fetch('/buses',{signal:owner.signal,headers:{'X-World-Map':'1'},credentials:'omit'})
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
      for(let i=0;i<3;i++){
        const car=rail.train.children[i];
        const {x:a,y,z:b}=car.position;
        consider(a,b,rail.heavy?'Train':modes[rail.mode]||'Train',y+1);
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
      rail.station||(rail.heavy?'Commuter rail':'Local service');
  }
  function pin(){
    const car=rail.train.children[1];
    const {deck,seatX,seatZ}=rail.train.userData;
    point.set(seatX,deck,side*seatZ).applyQuaternion(car.quaternion).add(car.position);
    seat.x=origin.x+point.x;seat.y=origin.y+point.y;seat.z=origin.z+point.z;
    seat.yaw=car.rotation.y+Math.PI/2;
  }
  function leave(){
    const car=rail.train.children[1];
    // Check both platforms for clear, supported ground before releasing the seat.
    const door=rail.heavy?6.45:4.43;
    for(const offset of [-door,door,0,-3,3])for(const s of [side,-side]){
      point.set(offset,0,3.35*s).applyQuaternion(car.quaternion).add(car.position);
      const {x,z}=point,y=ground(x,z);
      if(blocked(x,z)||Math.abs(y-car.position.y)>2.6||y+origin.y<-.25)continue;
      const wx=x+origin.x,wz=z+origin.z;
      if(G.sys.climb.solids.resolve(wx,wz,.42,origin.y+y+.5,{}).hit)continue;
      quiet=performance.now()+1200;
      release();
      G.sys.player.teleport(wx,wz,car.rotation.y+Math.PI/2);
      return true;
    }
    say('No clear platform here. Staying aboard until the next stop.');
    exitRequested=true;return false;
  }
  function use(){
    if(!post.enabled||!rail.train)return false;
    if(seat){
      if(rail.stopped)return leave();
      exitRequested=!exitRequested;
      say(exitRequested?'Getting off at the next stop.':'Staying aboard.');
      return true;
    }
    if(!rail.stopped||p.deck||p.seat||p.climb?.on)return false;
    if(p.ride)G.sys.mount.dismount();
    const mid=rail.train.children[1],yaw=mid.rotation.y;
    side=(p.pos.x-origin.x-mid.position.x)*Math.sin(yaw)+(p.pos.z-origin.z-mid.position.z)*Math.cos(yaw)<0?-1:1;
    seat={trainSeatH:rail.train.userData.cushion};rail.setRider(true);pin();p.deck=seat;
    p.grounded=true;p.vel.x=p.vel.y=p.vel.z=0;stopped=true;
    G.cam.yaw=seat.yaw+side*.86;G.cam.pitch=.21;
    say('All aboard! Use the ride prompt to request a stop.');
    return true;
  }
  let stopped=false,nextBump=0;
  function checkBumper(x,z){
    if(G.mode!=='play'||p.state!=='ground'||!p.grounded||p.deck||p.seat||p.climb?.on||G.uiHold||G.intent.jump)return;
    if(p.ride&&!p.ride.bike){
      roads.autos.smack(x,p.pos.y-origin.y,z);
      return;
    }
    const now=performance.now();
    if(now<quiet||now<nextBump)return;
    const car=roads.autos.bumper(x,p.pos.y-origin.y,z);
    if(!car)return;
    if(p.ride?.bike)G.sys.mount.dismount(true);
    // Deflect toward the closer edge, away from the oncoming wheels.
    const side=(x-car.x)*car.uz-(z-car.z)*car.ux<0?-1:1;
    if(G.sys.player.trafficBump(side*car.uz+.22*car.ux,-side*car.ux+.22*car.uz,side))nextBump=now+3400;
  }
  function follow(x,z){
    if(carSeat)pinCar();
    else if(!seat)checkBumper(x,z);
    feed(x,z);nearby(x,z);
    const train=rail.train;
    if(seat&&(!train||p.deck!==seat||p.state==='dead'))release();
    post.enabled=false;
    if(!train||G.mode!=='play')return;
    if(seat){
      pin();post.enabled=true;post.radius=2.8;
      post.x=p.pos.x;post.z=p.pos.z;post.y=p.pos.y;
      post.prompt=rail.stopped?'Get off':exitRequested?'Stay aboard':'Request stop';
      post.label=rail.stopped?label(x,z):rail.next||'Local service';
      if(!stopped&&rail.stopped&&exitRequested){stopped=true;leave();return}
      stopped=rail.stopped;
      return;
    }
    if(!rail.stopped||p.deck||p.seat||p.climb?.on||performance.now()<quiet)return;
    // Target the near wall, snapping to a doorway within one step. Keep
    // boarding possible beside the full car on short or uneven platforms.
    const door=rail.heavy?6.45:4.43,wall=rail.heavy?1.47:1.39;
    const platform=rail.platform;
    const onPlatform=platform&&Math.hypot(x-platform.x,z-platform.z)<12;
    post.radius=onPlatform?4.2:2.8;
    let best=onPlatform?6.5:4;
    for(let i=0;i<3;i++){
      const car=train.children[i],yaw=car.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw);
      const u=x-car.position.x,v=z-car.position.z;
      const along=c*u-s*v,across=s*u+c*v;
      const end=rail.heavy?12:6;
      let local=T.MathUtils.clamp(along,-end,end);
      if(Math.abs(Math.abs(local)-door)<1.3)local=Math.sign(local)*door;
      point.set(local,0,across<0?-wall:wall).applyQuaternion(car.quaternion).add(car.position);
      const a=point.x,b=point.z,d=Math.hypot(a-x,b-z);
      if(d>=best||Math.abs(p.pos.y-origin.y-point.y)>2.1)continue;
      best=d;
      post.x=origin.x+a;post.z=origin.z+b;post.y=origin.y+point.y;
      post.prompt=rail.mode==='tram'?'Board tram':'Board train';
      post.label=label(a,b);post.enabled=true;
    }
  }
  return {activate,deactivate,reset,follow,names,drawBuses,get tag(){return tag},catchCar,get riding(){return !!(seat||carSeat)}};
}
