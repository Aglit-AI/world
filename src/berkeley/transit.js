import * as T from 'three';
import {G,on,emit} from '../core.js';

// GTFS adds passenger stop and route names. The map supplies track geometry.
// A missing timetable never blocks the scene or prevents boarding.
const modes={bus:'Bus',tram:'Tram',rail:'Train',subway:'Metro',ferry:'Ferry'};
export function transit(frame,roads,origin,ground,blocked){
  const rail=roads.traffic;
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
    for(const off of subscriptions.splice(0))off();
    const i=G.interactables.indexOf(post);
    if(i>=0)G.interactables.splice(i,1);
  }
  function dismount(){
    if(!carSeat)return;
    carSeat.car.rider=false;
    if(p.deck===carSeat)p.deck=null;
    carSeat=null;
    quiet=performance.now()+500;
  }
  function pinCar(){
    const car=carSeat.car;
    if(car.gone||p.deck!==carSeat||p.state==='dead'){dismount();return}
    carSeat.x=origin.x+car.x;carSeat.y=origin.y+roads.autos.height(car);carSeat.z=origin.z+car.z;
    carSeat.yaw=Math.atan2(car.ux,car.uz);
  }
  function catchCar(x,z,from,to){
    if(seat||p.deck||p.ride||p.seat||p.climb?.on||performance.now()<quiet)return false;
    const car=roads.autos.roof(x-origin.x,z-origin.z,from-origin.y,to-origin.y);
    if(!car)return false;
    carSeat=p.deck={car,dismount};
    pinCar();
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
    release();request?.abort();request=last=null;stops=[];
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
  function names(){
    return stops.map(s=>{
      const service=[modes[s.mode],s.agency,s.line].filter(Boolean).join(' · ');
      return [s.name+' · '+service,s.x,s.z,s.mode!=='bus','transit',s.name];
    });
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
    point.set(0,rail.train.userData.deck,side*.84).applyQuaternion(car.quaternion).add(car.position);
    seat.x=origin.x+point.x;seat.y=origin.y+point.y;seat.z=origin.z+point.z;
    seat.yaw=car.rotation.y+Math.PI/2;
  }
  function leave(){
    const car=rail.train.children[1];
    // Check both platforms for clear, supported ground before releasing the seat.
    for(const offset of [0,-3,3,-7,7])for(const s of [side,-side]){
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
    if(!rail.stopped||p.deck||p.ride||p.seat||p.climb?.on)return false;
    const mid=rail.train.children[1],yaw=mid.rotation.y;
    side=(p.pos.x-origin.x-mid.position.x)*Math.sin(yaw)+(p.pos.z-origin.z-mid.position.z)*Math.cos(yaw)<0?-1:1;
    seat={};rail.setRider(true);pin();p.deck=seat;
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
    feed(x,z);
    const train=rail.train;
    if(seat&&(!train||p.deck!==seat||p.state==='dead'))release();
    post.enabled=false;
    if(!train||G.mode!=='play')return;
    if(seat){
      pin();post.enabled=true;
      post.x=p.pos.x;post.z=p.pos.z;post.y=p.pos.y;
      post.prompt=rail.stopped?'Get off':exitRequested?'Stay aboard':'Request stop';
      post.label=rail.stopped?label(x,z):rail.next||'Local service';
      if(!stopped&&rail.stopped&&exitRequested){stopped=true;leave();return}
      stopped=rail.stopped;
      return;
    }
    if(!rail.stopped||p.deck||p.ride||p.seat||p.climb?.on||performance.now()<quiet)return;
    let best=5.1;
    for(const car of train.children.slice(0,3)){
      const yaw=car.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw);
      const u=x-car.position.x,v=z-car.position.z;
      const along=T.MathUtils.clamp(c*u-s*v,rail.heavy?-12:-6,rail.heavy?12:6);
      const a=car.position.x+c*along,b=car.position.z-s*along,d=Math.hypot(a-x,b-z);
      if(d>=best||Math.abs(p.pos.y-origin.y-car.position.y)>2.1)continue;
      best=d;
      post.x=origin.x+a;post.z=origin.z+b;post.y=origin.y+car.position.y;
      post.prompt=rail.mode==='tram'?'Board tram':'Board train';
      post.label=label(a,b);post.enabled=true;
    }
  }
  return {activate,deactivate,reset,follow,names,catchCar,get riding(){return !!(seat||carSeat)}};
}
