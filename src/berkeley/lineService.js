import * as T from 'three';
import {lines as muni} from './railPaths.js';
import {caltrainFeed} from './caltrainFeed.js';
import {departures,boardMenu,profile,trainName,scheduled} from './caltrain.js';
import {t,locale} from '../i18n.js';
const lines={...muni,CT:caltrainFeed};
import {guideway,routeFor} from './metroService.js';
import {trainFade} from './railway.js';
import {saloon} from './saloon.js';

const names={PH:'Powell–Hyde Cable Car',PM:'Powell–Mason Cable Car',CA:'California Cable Car',
  F:'F Market & Wharves',CT:'Caltrain'};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

// Keep distance in the feed's fixed metric frame so a map rebase never
// changes the next station. Project into the live frame only when drawing.
function timetable({path,stops,trips,direction,kind}){
  const metres=[0];
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i];
    metres.push(metres[i-1]+111319.49*Math.hypot(c-a,(d-b)*Math.cos(a*Math.PI/180)));
  }
  const stations=stops.map(([i,name,under=0])=>({name,under,s:metres[i],loc:path[i]}));
  function sample(s,frame,out){
    let lo=0,hi=metres.length-1;
    while(hi>lo+1){
      const i=(lo+hi)>>1;
      if(metres[i]<=s)lo=i;else hi=i;
    }
    const f=(s-metres[lo])/(metres[hi]-metres[lo]||1);
    const a=path[lo],b=path[hi];
    const [x,z]=frame.position(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f);
    return out.set(x,0,z);
  }
  // The SF and Gilroy stop coordinates are at the end of the track.
  // Stop with the outermost vehicle inside the buffers.
  if(trips)for(const p of [stations[0],stations.at(-1)]){
    if(p.name==='San Francisco')p.s+=p===stations[0]?90:-90;
    if(p.name==='Gilroy')p.s+=p===stations[0]?85:-85;
  }
  return {stations,sample,trips,direction,kind};
}

export function lineService(scene,ground,frame,local){
  let id,train,run,index,position,speed,remaining,turn,paused=false,aboard=false;
  let last=0,scan=0,clock=0,rebasing=false;
  const bodies=[],front=new T.Vector3(),back=new T.Vector3(),centre=new T.Vector3();
  const routes=Object.fromEntries(Object.entries(lines).map(([k,v])=>[k,v.map(timetable)]));
  let journey,board,leg,waiting,holdUntil=0;
  const heavy=()=>id==='CT';
  let metro,track,stopBoards,retiring,vacated;
  function fadeOut(delay=0){
    if(retiring)retiring.train.userData.dispose();
    retiring={train,start:clock+delay};
    train=null;
  }
  const current=()=>metro?metro.route:routes[id][run];
  const title=()=>metro?metro.model.name:names[id];
  const next=()=>current().stations[index+1];
  function clear(){
    stopBoards?.dispose();stopBoards=null;
    track?.dispose();track=metro=null;
    journey=board=leg=waiting=null;holdUntil=0;
    restTrain=gradeTrain=null;train?.userData.dispose();train=id=null;bodies.length=0;turn=null;
  }
  // Index only nearby pieces of the passenger paths, once per projection.
  // A GTFS centreline can diverge from the vector tile's drawn rail.
  const corridor=new Map();
  let gridX,gridZ,gridScale,lastService;
  function clearTrack(x,z,radius){
    if(gridX!==frame.ox||gridZ!==frame.oz||gridScale!==frame.span){
      gridX=frame.ox;gridZ=frame.oz;gridScale=frame.span;corridor.clear();
      const [lat,lon]=frame.coords(0,0);
      if(lat>36.85&&lat<38.2&&lon> -122.8&&lon< -121.4){
        const seen=new Set();
        for(const runs of Object.values(lines))for(const {path,shape} of runs){
          let [a,b]=frame.position(...path[0]);
          for(let i=1;i<path.length;i++){
            const [u,v]=frame.position(...path[i]),dx=u-a,dz=v-b;
            if(shape){
              const key=[a,b,u,v].map(Math.round).join(',');
              if(seen.has(key)){a=u;b=v;continue}
              seen.add(key);
            }
            const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/32));
            for(let j=0;j<n;j++){
              const m=a+dx*(j+.5)/n,h=b+dz*(j+.5)/n;
              if(Math.abs(m)>13000||Math.abs(h)>13000)continue;
              const key=Math.floor(m/32)*2048+Math.floor(h/32);
              if(!corridor.has(key))corridor.set(key,[]);
              corridor.get(key).push([a+j*dx/n,b+j*dz/n,dx/n,dz/n,!!shape]);
            }
            a=u;b=v;
          }
        }
      }
    }
    if(!corridor.size)return true;
    const i=Math.floor(x/32),j=Math.floor(z/32),clearance=2.15+Math.min(radius,5);
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      const spans=corridor.get(a*2048+b);
      if(!spans)continue;
      for(const [u,v,dx,dz] of spans){
        const t=T.MathUtils.clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1),0,1);
        if((x-u-t*dx)**2+(z-v-t*dz)**2<clearance**2)return false;
      }
    }
    return true;
  }
  // Test actual building edges, including long walls with both corners
  // outside the train envelope. Leave elevated structures and authored sites.
  function onTrack(h,inside){
    if(h.lift>5.5||h.authored||h.campusArt||!h.rim?.[0]?.length)return false;
    if(gridX!==frame.ox||gridZ!==frame.oz||gridScale!==frame.span)clearTrack(h.x,h.z,0);
    if(!corridor.size)return false;
    const ring=h.rim[0];
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
    for(const [x,z] of ring){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z)}
    const gap=2.25;
    if(r-l>1400||b-t>1400)return false;
    for(let i=Math.floor((l-19)/32);i<=Math.floor((r+19)/32);i++)
    for(let j=Math.floor((t-19)/32);j<=Math.floor((b+19)/32);j++){
      const spans=corridor.get(i*2048+j);
      if(!spans)continue;
      for(const [x,z,dx,dz,ct] of spans){
        if(!ct||x+dx/2<l-19||x+dx/2>r+19||z+dz/2<t-19||z+dz/2>b+19)continue;
        const len=Math.hypot(dx,dz);
        if(!len)continue;
        if(inside(x,z,ring)&&!h.rim.slice(1).some(hole=>inside(x,z,hole)))return true;
        // Clip each edge against the oriented rectangle swept by this span.
        let u,v;
        for(let k=0;k<=ring.length;k++){
          const [a,c]=ring[k%ring.length],p=((a-x)*dx+(c-z)*dz)/len,q=((a-x)*dz-(c-z)*dx)/len;
          if(k){
            const du=p-u,dv=q-v;
            let lo=0,hi=1;
            if(du){lo=Math.max(lo,((du>0?-.25:len+.25)-u)/du);hi=Math.min(hi,((du>0?len+.25:-.25)-u)/du)}
            else if(u<-.25||u>len+.25)lo=2;
            if(lo<=hi&&Math.min(v+dv*lo,v+dv*hi)<=gap&&Math.max(v+dv*lo,v+dv*hi)>=-gap)return true;
          }
          u=p;v=q;
        }
      }
    }
    return false;
  }
  // Include local stations skipped by a limited or express service.
  const stops=new Map();
  for(const route of routes.CT)for(const stop of route.stations)stops.set(stop.name,stop.loc);
  function nearby(x,z,radius){
    let name;
    for(const [station,loc] of stops){
      const [a,b]=frame.position(...loc),d=Math.hypot(a-x,b-z);
      if(d<radius){name=station;radius=d}
    }
    return name;
  }
  function prepare(item){
    journey=item;leg=null;holdUntil=0;
    run=item.r;index=item.i;position=item.route.stations[index].s;
    speed=0;remaining=(item.at-Date.now())/1000;
    if(index>0&&remaining>18){index--;position=item.route.stations[index].s}
    train?.userData.dispose();bodies.length=0;
    train=saloon('CT','Caltrain '+item.number,item.kind===4,null,item.number+'  '+item.route.stations.at(-1).name);
    scene.add(train);
    stopBoards??=stationBoards();
  }
  // Keep signs fixed to the stop while the cars move beneath them. These
  // mark a boarding zone without inferring a station footprint or building.
  function stationBoards(){
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=128;
    const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    const signs=new T.InstancedMesh(new T.PlaneGeometry(4.32,.72),new T.MeshBasicMaterial({map}),10);
    const posts=new T.InstancedMesh(new T.BoxGeometry(.093,2.76,.093),new T.MeshStandardMaterial({color:'#475465'}),10);
    for(const m of [signs,posts]){m.frustumCulled=false;scene.add(m)}
    const a=new T.Vector3(),b=new T.Vector3(),pose=new T.Object3D();
    let lastName,placed,ox,oz,span;
    function update(){
      const route=current(),here=route.stations[index],ahead=next();
      const stop=ahead&&ahead.s-position<position-here.s?ahead:here;
      const visible=Math.abs(position-stop.s)<240;
      signs.visible=posts.visible=visible;
      if(!visible)return;
      if(placed===stop&&ox===frame.ox&&oz===frame.oz&&span===frame.span)return;
      placed=stop;ox=frame.ox;oz=frame.oz;span=frame.span;
      if(lastName!==stop.name){
        lastName=stop.name;
        ctx.fillStyle='#17242f';ctx.fillRect(0,0,768,128);
        ctx.fillStyle='#d4303e';ctx.fillRect(0,0,768,14);
        ctx.fillStyle='#ffffff';ctx.font='bold 60px sans-serif';ctx.textAlign='center';
        ctx.fillText(lastName,384,94,726);map.needsUpdate=true;
      }
      let n=0;
      for(let i=-2;i<=2;i++){
        if(stop.name==='College Park'&&(route.direction===1?-i:i)<0)continue;
        const s=stop.s+i*30;
        route.sample(s-1,frame,a);route.sample(s+1,frame,b);
        const yaw=Math.atan2(a.z-b.z,b.x-a.x);
        for(const side of [-1,1]){
          const x=(a.x+b.x)*.5+side*4.76*Math.sin(yaw),z=(a.z+b.z)*.5+side*4.76*Math.cos(yaw);
          const y=ground(x,z);
          pose.rotation.set(0,yaw+(side>0?Math.PI:0),0);
          pose.position.set(x,y+1.38,z);pose.updateMatrix();posts.setMatrixAt(n,pose.matrix);
          pose.translateZ(.075);pose.position.y=y+2.83;pose.updateMatrix();signs.setMatrixAt(n++,pose.matrix);
        }
      }
      for(const m of [signs,posts]){m.count=n;m.instanceMatrix.needsUpdate=true}
    }
    return {update,dispose(){
      for(const m of [signs,posts]){m.removeFromParent();m.dispose();m.geometry.dispose();m.material.dispose()}
      map.dispose();
    }};
  }
  function choose(x,z){
    if(train){
      // Keep the scheduled approach alive beyond the ordinary drawing radius.
      // Otherwise the same consist gets disposed and rebuilt on every scan.
      if(journey&&index<journey.i){
        const [a,b]=frame.position(...journey.route.stations[journey.i].loc);
        if(Math.hypot(a-x,b-z)<120)return;
      }
      if(train.children.some(car=>Math.hypot(car.position.x-x,car.position.z-z)<185))return;
      fadeOut();clear();
    }
    const [lat,lon]=frame.coords(x,z);
    waiting=null;
    if(lat<36.99||lat>37.83||lon< -122.46||lon> -121.54)return;
    let pick,best=46;
    for(const [key,runs] of Object.entries(routes))for(const [r,route] of runs.entries()){
      for(let i=0;i<route.stations.length-1;i++){
        const station=route.stations[i];
        if(Math.abs(lat-station.loc[0])>.0005)continue;
        const [a,b]=frame.position(...station.loc),d=Math.hypot(a-x,b-z);
        // Alternate shared-platform departures when another train arrives.
        const rank=d+(key==='CT'?(route.kind===2||route.kind===3?3:0):lastService===key+r?2:0);
        if(rank<best){pick={key,r,i,station};best=rank}
      }
    }
    if(!pick)return;
    if(pick.key==='CT'){
      const name=pick.station.name;
      if(board?.name!==name)board=departures(routes.CT,name);
      const item=scheduled(board,v=>{
        const [a,b]=frame.position(...v.route.stations[v.i].loc);
        return Math.hypot(a-x,b-z)<55;
      });
      waiting=name;
      if(local.train&&local.heavy)local.reset();
      if(!item||item.at-Date.now()>(item.i?31000:120000))return;
      local.reset();local.paused=paused;
      id='CT';prepare(item);return;
    }
    local.reset();local.paused=paused;
    id=pick.key;run=pick.r;index=pick.i;position=pick.station.s;
    lastService=id+run;
    train=saloon(id,names[id],false,null,current().stations.at(-1).name);scene.add(train);
    speed=0;remaining=27;
  }
  function advanceCaltrain(){
    if(paused||document.hidden)return;
    const now=Date.now();
    // Re-evaluate against the wall clock on every frame, including after
    // a background tab resumes. Finish active doorway crossings first.
    if(now<holdUntil&&remaining>0)return;
    const time=(now-journey.start)/1000;
    while(next()){
      const departure=journey.times[index]*60;
      remaining=Math.max(0,departure-time);
      if(remaining>0){speed=0;return}
      const start=current().stations[index].s;
      const interval=journey.times[index+1]*60-departure;
      leg??=profile(next().s-start,interval-18,journey.kind===4);
      const elapsed=time-departure;
      if(elapsed<leg.duration){
        const [distance,v]=leg.at(elapsed);
        position=start+distance;speed=v;
        return;
      }
      position=next().s;index++;speed=0;leg=null;
      board=departures(routes.CT,current().stations[index].name);
    }
    remaining=1;
    if(!aboard){fadeOut();clear();scan=0}
  }
  function advance(dt){
    if(metro&&!next()){remaining=1;return}
    if(heavy())return advanceCaltrain();
    if(remaining>0){
      remaining=Math.max(0,remaining-dt);
      if(!remaining&&!next()){
        // Single-ended cars turn at the terminus. Double-ended stock
        // reverses traction without turning the cabin under the passenger.
        const reverse=heavy()||id==='CA';
        if(!reverse)turn={yaw:train.children[0].rotation.y,time:0};
        run=1-run;index=0;position=0;
        train.userData.writeSign(current().stations.at(-1).name);
        remaining=reverse?3:7;
      }
      return;
    }
    const left=next().s-position,limit=metro?(metro.speed||(metro.key==='V'?21:metro.key==='NY'?19:metro.key==='JY'?24:32)):id==='F'?9:4.2;
    speed=Math.min(limit,speed+dt*(metro?1.13:1.5),Math.sqrt(2.8*Math.max(0,left)));
    if(left<=speed*dt+.01){
      position=next().s;speed=0;index++;remaining=next()?(metro?17:6):16;
      if(metro?.loop&&next())train.userData.writeSign(next().name);
    }else position+=speed*dt;
  }
  // A single grade profile shared by every bogie. Sample fixed distances,
  // not the changing terrain triangles directly under individual cars.
  const railHeights=new Map(),gradePoint=new T.Vector3();
  let gradeTrain,gradeX,gradeZ;
  function railHeight(s){
    if(gradeTrain!==train||gradeX!==frame.ox||gradeZ!==frame.oz){
      railHeights.clear();gradeTrain=train;gradeX=frame.ox;gradeZ=frame.oz;
    }
    function level(i){
      if(!railHeights.has(i)){
        current().sample(i*8,frame,gradePoint);
        const y=ground(gradePoint.x,gradePoint.z)+.32;
        if(railHeights.size>96)railHeights.delete(railHeights.keys().next().value);
        railHeights.set(i,y);
      }
      return railHeights.get(i);
    }
    const n=Math.floor(s/8),u=s/8-n;
    const smooth=i=>(level(i-2)+4*level(i-1)+6*level(i)+4*level(i+1)+level(i+2))/16;
    return T.MathUtils.lerp(smooth(n),smooth(n+1),u);
  }
  function draw(dt){
    const {pitch,half,w,count}=train.userData;
    // Caltrain car 1 is always at the north end.
    const reverse=heavy()?current().direction===1:run===1&&id==='CA',sign=reverse?-1:1;
    const {sample}=current();
    track?.update(position);stopBoards?.update();
    if(turn)turn.time+=dt;
    const short=heavy()&&current().stations[index].name==='College Park';
    train.userData.open(remaining>0&&!turn,short?3:count);
    for(let i=0;i<count;i++){
      const car=train.children[i],s=position+sign*((count-1)/2-i)*pitch;
      const pivot=heavy()?pitch*.5:half*.69;
      sample(s+pivot,frame,front);sample(s-pivot,frame,back);
      if(!heavy())sample(s,frame,centre);
      const dx=front.x-back.x,dz=front.z-back.z,len=Math.hypot(dx,dz)||1;
      const a=heavy()?railHeight(s+pivot):track?track.level(s+pivot,front):ground(front.x,front.z);
      const b=heavy()?railHeight(s-pivot):track?track.level(s-pivot,back):ground(back.x,back.z);
      const y=track||heavy()?(a+b)*.5:ground(centre.x,centre.z)+.14;
      if(heavy())centre.lerpVectors(front,back,.5);
      const body=bodies[i]??={bounds:[half,w],fade:1};
      const ux=dx/len,uz=dz/len;
      body.prevX=body.x??centre.x;body.prevZ=body.z??centre.z;
      const flip=body.ux*ux+body.uz*uz<0?-1:1;
      body.prevUX=(body.ux??ux)*flip;body.prevUZ=(body.uz??uz)*flip;
      body.x=centre.x;body.z=centre.z;body.ux=ux;body.uz=uz;body.y=y;body.pace=speed;
      let yaw=Math.atan2(-dz*sign,dx*sign);
      if(turn){
        const f=Math.min(1,turn.time/5);
        yaw=turn.yaw+wrap(yaw-turn.yaw)*f*f*(3-2*f);
        body.ux=Math.cos(yaw);body.uz=-Math.sin(yaw);
        if(f===1)turn=null;
      }
      car.position.set(centre.x,y,centre.z);
      const pitchAngle=Math.atan2(sign*(a-b),len);
      car.rotation.set(0,yaw,heavy()?T.MathUtils.clamp(pitchAngle,-.027,.027):pitchAngle,'YXZ');
    }
  }
  let restTrain,restPosition,restTime,restX,restZ;
  function update(x,z,blocks){
    const now=performance.now()/1000,dt=last&&!paused&&!document.hidden?(heavy()||metro?Math.min(10,now-last):Math.min(.15,now-last)):0;
    last=now;clock+=dt;
    if(retiring){
      const f=T.MathUtils.smoothstep(clock-retiring.start,0,1.1);
      trainFade(retiring.train,1-f);
      if(f===1){retiring.train.userData.dispose();retiring=null}
    }
    if(!aboard&&!paused&&!document.hidden&&clock>=scan){scan=clock+.55;choose(x,z)}
    if(!train){
      // A generic ambient tram used to replace the route-specific car
      // under the passenger at the very next frame after stepping off.
      // Station choices remain available while we leave this platform.
      if(vacated){
        const [a,b]=frame.position(...vacated);
        if(Math.hypot(x-a,z-b)<65)return;
        vacated=null;
      }
      local.scheduledRail=!!waiting;
      local.update(x,z,blocks);
      return;
    }
    if(metro){
      let left=dt;
      while(left>0){const step=Math.min(.1,left);advance(step);left-=step}
    }else advance(dt);
    if(!train)return;
    train.userData.appeared??=clock;
    trainFade(train,aboard?1:T.MathUtils.smoothstep(clock-train.userData.appeared,0,.8));
    // A stationary consist only needs occasional terrain refreshes as tiles arrive.
    if(heavy()&&remaining>0&&restTrain===train&&restPosition===position&&restTime>clock&&
       restX===frame.ox&&restZ===frame.oz&&bodies.length)return;
    restTrain=remaining>0?train:null;restPosition=position;restTime=clock+.35;restX=frame.ox;restZ=frame.oz;
    draw(dt);
  }
  function roof(x,z,from,to){
    if(!train){
      const hit=local.roof(x,z,from,to);
      if(hit)aboard=true;
      return hit;
    }
    if(aboard||to>=from)return;
    const {half,w,roof}=train.userData;
    for(const car of train.children){
      const local=new T.Vector3(x,car.position.y+roof,z).sub(car.position).applyQuaternion(car.quaternion.clone().invert());
      if(Math.abs(local.x)>half||Math.abs(local.z)>w)continue;
      local.y=roof;
      const y=local.clone().applyQuaternion(car.quaternion).add(car.position).y;
      if(from>=y-.15&&to<=y){aboard=true;return {car,local}}
    }
  }
  return {update,roof,clearTrack,onTrack,
    get waiting(){return train?null:waiting},
    get tunnel(){
      if(!metro||!aboard)return false;
      const p=train.children[Math.floor(train.userData.count/2)].position;
      return p.y<ground(p.x,p.z)-11;
    },
    get cruising(){return aboard&&!!(journey||metro)&&speed>5},
    get terminal(){return (heavy()||!!metro)&&!next()},
    get metro(){return !!metro},
    get exits(){return metro?.exits?.[index]},
    startMetro(option){
      if(aboard)return;
      // Immediate reboarding must not overlay a second shell or leave
      // the previous car's glazing across the new passenger's view.
      retiring?.train.userData.dispose();retiring=vacated=null;
      clear();local.reset();local.paused=paused;
      metro={...option,route:timetable(routeFor(option))};
      id=option.key;index=run=position=speed=0;remaining=12;
      train=saloon(id,option.model.name,false,option.model,option.destination);
      scene.add(train);track=guideway(scene,current(),frame,ground,option.model,id);
      aboard=true;draw(0);
      return train;
    },
    get shortPlatform(){return heavy()&&remaining>0&&current().stations[index].name==='College Park'},
    get caltrain(){return !!journey},
    timetable(seat,x,z){
      if(seat.bus){
        const station=nearby(x,z,15000);
        return station?boardMenu(departures(routes.CT,station)):null;
      }
      return boardMenu(board);
    },
    nearStation:nearby,
    get destination(){return metro?.loop&&next()?next().name:train?current().stations.at(-1).name:null},
    reset(){
      retiring?.train.userData.dispose();retiring=vacated=null;
      local.reset();local.paused=paused;
      if(rebasing){rebasing=false;draw(0);return}
      clear();aboard=false;scan=last=0;
    },
    rebase(){rebasing=true;bodies.length=0},
    get named(){return !!train},
    get paused(){return paused},set paused(v){if(v!==paused)last=0;paused=local.paused=v},
    get platformAt(){return local.platformAt},set platformAt(fn){local.platformAt=fn},
    get platform(){
      if(!train)return local.platform;
      if(remaining<=0||turn)return null;
      const stop=current().stations[index],[x,z]=frame.position(...stop.loc);
      return {x,z,name:title()+' · '+stop.name};
    },
    get train(){return train||local.train},
    get mode(){return metro?'subway':train?heavy()?'rail':id==='F'?'tram':'cable_car':local.mode},
    get heavy(){return train?heavy():local.heavy},
    get bodies(){return train?bodies:local.bodies},
    get stopped(){return train?remaining>0&&!turn:local.stopped},
    get station(){return train?this.platform?.name||'':local.station},
    get line(){return journey?'Caltrain · '+trainName(journey):train?title():local.line},
    get next(){
      if(!train)return local.next;
      const stop=next()?.name;
      if(journey)return stop?Math.round(speed*2.23694)+' mph · '+(locale.startsWith('es')?'Próxima ':'Next ')+stop:t('ct.end','End of line');
      return title()+' → '+this.destination+(stop&&stop!==this.destination?' · '+stop:'');
    },
    hold(){if(journey)holdUntil=Date.now()+350;else if(train)remaining=Math.max(remaining,1.5);else local.hold()},
    setRider(on,i){
      aboard=on;
      if(metro&&!on){
        vacated=current().stations[index].loc;
        fadeOut(1.5);clear();scan=0;return;
      }
      if(journey){holdUntil=on?Date.now()+450:0;return}
      if(!train)local.setRider(on,i);
      else if(on)remaining=Math.min(remaining,3);
    }
  };
}
