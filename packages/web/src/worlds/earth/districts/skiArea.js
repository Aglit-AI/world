import {G} from '../../../core.js';
import {t} from '../../../i18n.js';
import {compactGraphics} from '../../../rendering/quality/index.js';
import {skiCells,route,trailMask} from './skiData.js';
import {chairLine,skier} from './skiModels.js';
import {worldDate} from './calendar.js';

const clamp=(a,b,x)=>Math.max(a,Math.min(b,x));
export function skiArea(root,origin,frame,roads,outer,blocked){
  const ground=outer.height;
  let motion=0;
  let cells=[],loads=0,zone='',lines=[],runs=[],region,ride,nearest;
  let changed=false,scanX=Infinity,scanZ=Infinity,lastCheck=-Infinity,retry=0;
  let pageX=Infinity,pageZ=Infinity,lastDay,revision=-1;
  const actors=[],lifts=new Map();
  const prompt={kind:'skiLift',id:'ski_chair',enabled:false,auto:false,radius:2.1,
    prompt:t('ski.board','Board'),label:'',use(){
      const p=G.player;
      if(!prompt.enabled||!nearest?.open||ride||p.seat||p.deck||p.ride||!p.grounded||
         p.climb?.on||p.action||G.mode!=='play'||Math.hypot(p.pos.x-this.x,p.pos.z-this.z)>5)return false;
      const line=nearest;
      // Index zero is the next outbound chair. All others retain spacing.
      const phase=line.distance%line.model.spacing;
      line.offset=phase>line.model.spacing/2?phase-line.model.spacing:phase;
      line.distance=0;
      const seat={skiLift:true,t:0,h:.48,x:p.pos.x,y:p.pos.y,z:p.pos.z,yaw:p.yaw};
      ride={line,seat,start:{...p.pos},elapsed:0};
      p.seat=seat;p.vel.x=p.vel.y=p.vel.z=0;
      prompt.enabled=false;
      return true;
    }};
  function reset(){
    loads++;zone='';cells=[];lines=[];runs=[];region=null;retry=0;
    if(ride&&G.player.seat===ride.seat)G.player.seat=null;
    ride=null;nearest=null;prompt.enabled=false;
    if(G.focus===prompt)G.focus=null;
    const i=G.interactables.indexOf(prompt);
    if(i>=0)G.interactables.splice(i,1);
    for(const line of lifts.values())line.model.free();
    lifts.clear();
    for(const h of actors)h?.free();
    actors.length=0;
    frame.skiRun=null;frame.skiTrail=null;scanX=pageX=Infinity;lastCheck=-Infinity;changed=true;
  }
  function load(x,z,time){
    if(frame.home||time<retry||Math.hypot(pageX-x,pageZ-z)<900)return;
    pageX=x;pageZ=z;
    const [lat,lon]=frame.coords(x,z);
    const id=Math.floor(lat*10)+','+Math.floor(lon*10);
    if(zone===id)return;
    zone=id;
    const n=++loads;
    skiCells(lat,lon).then(rows=>{
      if(n!==loads)return;
      cells=rows;scanX=Infinity;
    }).catch(()=>{
      if(n!==loads)return;
      zone='';pageX=Infinity;retry=time+30;
    });
  }
  function localize(x,z){
    scanX=x;scanZ=z;
    const [lat,lon]=frame.coords(x,z),cos=Math.cos(lat*Math.PI/180);
    const close=([u,v])=>Math.abs(v-lat*1e5)<16000&&Math.abs(u-lon*1e5)*cos<16000;
    const trails=[];
    lines=[];runs=[];
    for(const [chairs,slopes] of cells){
      for(const [name,area,seats,seconds,path] of chairs){
        if(!path.some(close))continue;
        const pathLine=route(frame,path);
        if(!pathLine||pathLine.length<65||pathLine.nearest(x,z).dist>1400)continue;
        const key=path[0].join(',')+'/'+path.at(-1).join(',');
        Object.assign(pathLine,{key,name,area,seats,seconds,width:4});
        lines.push(pathLine);trails.push(pathLine);
      }
      for(const path of slopes){
        if(!path.some(close))continue;
        const run=route(frame,path);
        if(!run||run.nearest(x,z).dist>1000)continue;
        run.width=10;trails.push(run);
        if(run.length>48){
          run.seed=Math.abs(path[0][0]+path[0][1]);
          runs.push(run);
        }
      }
    }
    if(trails.length||frame.skiTrail){
      frame.skiTrail=trails.length?trailMask(trails):null;
      changed=true;
    }
  }
  // Some mapped lift endpoints mark a building centre. Keep the mapped
  // alignment, but move the wheel back until both strands clear the walls.
  function setback(l,end,x,z,minimum){
    const p=end?l.pts.at(-1):l.pts[0];
    if(Math.hypot(p.x-x,p.z-z)>100)return minimum;
    const sign=end?-1:1,limit=Math.min(32,l.length*.19);
    let gap=minimum;
    for(let d=minimum;d<limit;d+=2){
      for(const side of [0,2.1,-2.1]){
        const q=l.at(p.s+sign*d,side);
        if(blocked(q.x,q.z)){
          gap=Math.min(limit,d+5);
          break;
        }
      }
      if(d>=gap+6)break;
    }
    return gap;
  }
  function select(x,z){
    for(const l of lines)l.d=l.nearest(x,z).dist;
    lines.sort((a,b)=>a.d-b.d);
    // Only use an actual loaded valley elevation. Missing elevation
    // tiles otherwise put every distant lift terminal at 96 m.
    const bases=lines.filter(l=>l.d<950).map(l=>outer.elevation(l.pts[0].x,l.pts[0].z)).filter(Number.isFinite);
    region=bases.length?{base:Math.min(...bases),id:lines[0].area}:null;
    const keep=new Set(lines.filter(l=>l.d<390).slice(0,compactGraphics?2:4).map(l=>l.key));
    if(ride)keep.add(ride.line.key);
    for(const [key,l] of lifts)if(!keep.has(key)){l.model.free();lifts.delete(key)}
    for(const l of lines){
      if(!keep.has(l.key))continue;
      const existing=lifts.get(l.key);
      const active=existing&&ride?.line===existing;
      const start=active?existing.start:setback(l,false,x,z,existing?.start||0);
      const finish=setback(l,true,x,z,existing?.finish||0);
      if(existing&&existing.start===start&&existing.finish===finish)continue;
      const length=l.length-start-finish;
      if(active&&existing.distance>length-10)continue;
      const track={...l,length,at:(s,side)=>l.at(start+clamp(0,length,s),side)};
      const model=chairLine(root,track,ground,clamp(1.25,3.4,.54*l.seats));
      const speed=clamp(2,5.6,l.seconds?length/l.seconds:4);
      existing?.model.free();
      const line=existing||{distance:0,open:false};
      Object.assign(line,{route:track,model,speed,start,finish});
      lifts.set(l.key,line);
    }
    for(const r of runs)r.near=r.nearest(x,z);
    runs.sort((a,b)=>a.near.dist-b.near.dist);
  }
  // The mask also includes lift cables. Only offer skiing on actual runs.
  function skiRun(x,z){
    if(!frame.skiTrail?.(x,z)||!roads.winter.snowy(x,z))return null;
    let best=10,match=null;
    for(const run of runs){
      if(run.near.dist>80)break;
      const {dist,s}=run.nearest(x,z);
      if(dist>=best||s>=run.length-1)continue;
      const a=run.at(s),b=run.at(s+6);
      const yaw=Math.atan2(b.x-a.x,b.z-a.z);
      const offset=(z-a.z)*Math.sin(yaw)-(x-a.x)*Math.cos(yaw);
      match={yaw,offset,pitch:Math.atan2(ground(a.x,a.z)-ground(b.x,b.z),Math.max(1,Math.hypot(b.x-a.x,b.z-a.z)))};
      best=dist;
    }
    return match;
  }
  function updateRide(dt){
    const p=G.player,{line,seat,start}=ride;
    if(p.seat!==seat){ride=null;return}
    const at=line.model.point(Math.min(line.distance,line.route.length));
    ride.elapsed+=dt;seat.t=ride.elapsed;
    const k=Math.min(1,ride.elapsed/.75);
    seat.x=start.x+(origin.x+at.x-start.x)*k;
    seat.z=start.z+(origin.z+at.z-start.z)*k;
    seat.y=start.y+(origin.y+at.y-.43-start.y)*k;
    seat.yaw=at.yaw;
    p.pos.x=seat.x;p.pos.y=seat.y;p.pos.z=seat.z;
    if(line.distance<line.route.length)return;
    // Clear the return wheel on the outside of the incoming strand.
    let end=at;
    for(const d of [3,2,4,1,-1,-2,5]){
      const a=at.x+d*Math.cos(at.yaw),b=at.z-d*Math.sin(at.yaw);
      if(!blocked(a,b)&&roads.surface(a,b)!=='water'){end={x:a,z:b};break}
    }
    ride.end??=end;
    const u=Math.min(1,(line.distance-line.route.length)/(line.speed*1.25));
    const ease=u*u*(3-2*u);
    seat.x=p.pos.x=origin.x+at.x+(ride.end.x-at.x)*ease;
    seat.z=p.pos.z=origin.z+at.z+(ride.end.z-at.z)*ease;
    const floor=ground(seat.x-origin.x,seat.z-origin.z);
    seat.y=p.pos.y=origin.y+floor+Math.max(0,at.y-.43-floor)*(1-ease);
    if(u<1)return;
    p.seat=null;ride=null;p.vel.x=p.vel.y=p.vel.z=0;
    p.grounded=true;
  }
  function skiing(x,z,time,daylight){
    const limit=compactGraphics?3:6,candidates=[];
    if(daylight)for(const run of runs){
      if(run.near.dist>120)break;
      // A continuous file of downhill skiers, indexed from the top so
      // that moving the camera or paging the resort never restarts a run.
      const step=49+run.seed%17,speed=6.4+run.seed%3;
      const head=speed*time+run.seed%step;
      const first=Math.ceil((head-Math.min(run.length,run.near.s+115))/step);
      const last=Math.floor((head-Math.max(0,run.near.s-115))/step);
      for(let i=first;i<=last;i++){
        const s=head-i*step,phase=i*2.3;
        const pos=q=>run.at(q,2.1*Math.sin(q*.134+phase));
        const p=pos(s),distance=Math.hypot(p.x-x,p.z-z);
        if(distance>115)continue;
        candidates.push({p,distance,s,pos,phase,id:run.seed+i});
      }
    }
    const used=new Set();
    for(const {p,s,pos,phase,id} of candidates.sort((a,b)=>a.distance-b.distance)){
      if(used.size>=limit)break;
      if(roads.surface(p.x,p.z)!=='snow'||blocked(p.x,p.z))continue;
      const a=pos(s-1),b=pos(s+1),drop=ground(a.x,a.z)-ground(b.x,b.z);
      if(drop<-.16||drop>2.6)continue;
      let slot=(id%limit+limit)%limit;
      while(used.has(slot))slot=(slot+1)%limit;
      const actor=actors[slot]??=skier(root,slot);
      actor.pose(p.x,ground(p.x,p.z),p.z,Math.atan2(b.x-a.x,b.z-a.z),Math.atan2(drop,Math.hypot(b.x-a.x,b.z-a.z)),Math.sin(s*.134+phase));
      used.add(slot);
    }
    actors.forEach((actor,i)=>{if(!used.has(i))actor.hide()});
  }
  function follow(x,z,weather,inside){
    const time=G.time.playSec,dt=G.mode==='play'?Math.min(.25,G.time.fallDt??G.time.dt):0;
    motion+=dt;
    const day=worldDate().getTime();
    load(x,z,time);
    if(Math.hypot(scanX-x,scanZ-z)>360)localize(x,z);
    if(changed||revision!==outer.revision||day!==lastDay||time-lastCheck>.7){
      select(x,z);
      if(revision!==outer.revision)for(const l of lifts.values())l.model.rebuild();
      revision=outer.revision;lastDay=day;lastCheck=time;
      if(roads.winter.update(x,z,weather,region)||changed)roads.seasonsChanged(changed);
      changed=false;
    }
    const hour=weather.clockText||'';
    const daylight=hour>='08:00'&&hour<'16:30';
    nearest=null;let best=6;
    for(const l of lifts.values()){
      const base=l.route.pts[0],riding=ride?.line===l;
      l.open=daylight&&weather.weather!=='storm'&&roads.winter.snowy(base.x,base.z);
      if(riding||l.open){
        l.distance=(l.distance+dt*l.speed)%l.model.loop;

      }
      l.model.move(l.distance,l.offset||0);
      if(inside||ride||!l.open)continue;
      const p=l.model.point(0),d=Math.hypot(x-p.x,z-p.z);
      if(d<best){
        best=d;nearest=l;
        prompt.x=origin.x+p.x;prompt.z=origin.z+p.z;prompt.y=origin.y+ground(p.x,p.z);
        prompt.label=l.route.name||l.route.area||t('ski.lift','Chairlift');
      }
    }
    if(ride)updateRide(dt);
    frame.skiRun=inside||ride||nearest||!runs.length?null:skiRun;
    prompt.enabled=!!nearest&&!G.player.seat;
    if(nearest&&!G.interactables.includes(prompt))G.interactables.push(prompt);
    skiing(x,z,motion,!inside&&daylight&&weather.weather!=='storm');
  }
  return {follow,reset};
}
