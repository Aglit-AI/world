// The bird's clock pauses at a stop. Position and velocity match its
// original circuit at both joins. All positions here are district-local.
import {G,hash2} from '../../../core.js';
import {covers,overlapsColumn,surfaceOf} from '../../../mechanics/climb/solids.js';
import {inArea} from '../../../wildlife/distribution.js';
import {terrain} from '../../../wildlife/habitat.js';

const tau=Math.PI*2,clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const wrap=t=>((t%tau)+tau)%tau;
const nearby=(dx,dz)=>Math.hypot(dx,dz);

function cruising(q,bird,t,out){
  const s=Math.sin(t),c=Math.cos(t);
  out.x=q.x+q.dx*q.a*s+q.dz*q.b*c;
  out.z=q.z+q.dz*q.a*s-q.dx*q.b*c;
  const {ambient,burst,soaring}=q.bird.type;
  const lift=ambient?8.5:soaring?6:burst?1.75:3.7,wave=burst?.51:1.65;
  out.y=q.high+lift+.54*bird.i+wave*Math.sin(2*t+bird.phase)+.31*s;
  out.vx=q.dx*q.a*c-q.dz*q.b*s;
  out.vz=q.dz*q.a*c+q.dx*q.b*s;
  out.vy=2*wave*Math.cos(2*t+bird.phase)+.31*c;
  return out;
}

// s=0 feet on the surface, s=1 continuous with the original flight.
// Climb outside the facade, passing over the edge before settling.
function approach(q,bird,p,side,s,out){
  // Give tall climbs more time without changing velocity at the join.
  const t=p.theta+side*p.arc*(p.stretch===1?s:s**p.stretch);
  cruising(q,bird,t,out);
  const d=p.roof?ease(s):s*(2-s),wave=Math.sin(Math.PI*s);
  const h=p.roof?ease((s-.45)/.55):ease(s);
  const foot=p.y+q.size.body*.25;
  out.x=p.x+(out.x-p.x)*d;
  out.z=p.z+(out.z-p.z)*d;
  out.y=foot+(out.y-foot)*h+(p.roof?2.8:.88)*wave*wave;
  return out;
}

export function flightMembers(q,count){
  const type=q.bird.type;
  q.rate=(type.swift||type.water?9:type.gull||type.marine?7.6:type.hummer?4.8:6.8)/((q.a+q.b)*.5);
  q.members=Array.from({length:count},(_,i)=>({
    i,phase:hash2(q.seed,i,31)*tau,offset:q.seed%628*.01-i*.73,ready:q.start,
    pose:{},ahead:{}
  }));
  q.perchTurn=0;
  q.nextPlan=0;
}

export function birdPose(q,bird,time){
  const out=bird.pose,p=bird.stop;
  const rate=q.rate;
  let t=(time-q.start)*rate+bird.offset;
  let fold=0,legs=0,look=0,rest=false,cruise=1;
  if(p&&time>=p.begin){
    const delta=time-p.land;
    if(time>=p.end){
      // The rest and the extra time climbing to a roof do not advance
      // this bird along the circuit. Rejoin with the original velocity.
      const lag=rate*(p.wait+2*p.travel)-2*p.arc;
      bird.offset-=lag;
      t-=lag;
      bird.stop=null;
      bird.ready=time+(q.bird.type.burst?.65:4);
      cruising(q,bird,t,out);
    }else if(delta>=0&&delta<=p.wait){
      rest=true;
      out.x=p.x;out.z=p.z;out.y=p.y+q.size.body*.25;
      // A small head turn and a turn towards the departure direction.
      const turn=Math.atan2(Math.sin(p.leave-p.face),Math.cos(p.leave-p.face));
      out.yaw=p.face+turn*ease((delta-p.wait+1.7)/1.45);
      look=.43*Math.sin(2.1*delta+bird.phase)*Math.sin(1.15*delta)*Math.sin(Math.PI*delta/p.wait);
      out.pitch=out.bank=0;
      fold=legs=1;
    }else{
      const side=delta<0?-1:1;
      const s=clamp((side<0?-delta:delta-p.wait)/p.travel);
      approach(q,bird,p,side,s,out);
      const next=approach(q,bird,p,side,Math.max(0,s-.004),bird.ahead);
      const dx=side*(out.x-next.x),dz=side*(out.z-next.z),dy=side*(out.y-next.y);
      const run=nearby(dx,dz);
      const blend=ease(s*4);
      out.yaw=run>.00001?Math.atan2(dx,dz):side<0?p.face:p.leave;
      out.pitch=blend*Math.max(-.58,Math.min(.48,-Math.atan2(dy,run)));
      out.bank=ease((s-.62)/.38)*Math.atan2(q.a*q.b*rate*rate,9.81*nearby(out.vx,out.vz));
      legs=1-ease(s*2.75);
      fold=1-ease(s*4.8);
      cruise=ease(s);
    }
  }else cruising(q,bird,t,out);
  if(!rest&&cruise===1){
    const speed=nearby(out.vx,out.vz);
    out.yaw=Math.atan2(out.vx,out.vz);
    out.pitch=-Math.atan2(out.vy,speed);
    out.bank=Math.atan2(q.a*q.b*rate*rate,9.81*speed);
  }
  out.fold=fold;out.legs=legs;out.look=look;out.rest=rest;
  const glide=ease(.42+.49*Math.cos(2*t+bird.phase)+.38*Math.sin(3.1*time+bird.phase));
  const {hummer,burst,water,soaring,marine}=q.bird.type;
  const stroke=hummer?.88:burst||water?.56+.38*glide:soaring||marine?glide*glide:glide;
  out.flap=(1-fold)*(.82+(stroke-.82)*cruise);
  return out;
}

// Query the same live exterior solids that support climbing. A height
// alone is insufficient: sampled roofs can have courtyards or dormers.
export function landingPlanner(frame,roads,ground,origin,blocked){
  const sample={},a={},b={};
  function each(x,z,r,fn){
    G.sys.climb.solids.each(x+origin.x,z+origin.z,r,fn,Infinity);
  }
  function clear(x,y,z,pad,headroom){
    let open=true;
    each(x,z,pad,s=>{
      if(open&&overlapsColumn(s,x+origin.x,z+origin.z,pad,origin.y+y,origin.y+y+headroom))open=false;
    });
    return open;
  }
  function roofTop(x,z){
    const X=x+origin.x,Z=z+origin.z;
    let high=-Infinity;
    each(x,z,0,s=>{
      if(s.kind==='roof'&&covers(s,X,Z)){
        const y=surfaceOf(s,X,Z);
        if(Number.isFinite(y))high=Math.max(high,y-origin.y);
      }
    });
    return high;
  }
  function supported(q,p){
    const {x,y,z,roof}=p;
    const {type,site}=q.bird;
    if(p.tree){
      let live=false;
      each(p.tx,p.tz,.1,s=>{if(s===p.tree)live=true});
      return live&&!roads.indoorHabitat(x,z,y,.3)&&clear(x,y+.02,z,.32,.88);
    }
    if(type.burst&&roof)return false;
    if(!roof&&(type.bankOnly||type.burst||site==='bank'||site==='coast')&&
      !terrain(roads,x,z).includes(type.bankOnly?'bank':site))return false;
    const pad=Math.max(.13,q.size.body*.41);
    if(!roof&&(blocked(x,z)||roads.fishingWater(x,z,true)||!roads.clearSite(x,z,pad)))return false;
    if(!roof){
      const surface=roads.surface(x,z);
      if(surface==='hard'||surface==='court'||surface==='water'||roads.indoorHabitat(x,z,y,pad))return false;
    }
    const floor=roof?roofTop:ground;
    if(!(Math.abs(floor(x,z)-y)<.018))return false;
    for(const [dx,dz] of [[pad,0],[-pad,0],[0,pad],[0,-pad]]){
      if(!(Math.abs(floor(x+dx,z+dz)-y)<.055))return false;
    }
    return clear(x,y+.055,z,pad,.88);
  }
  function valid(q,bird,p){
    if(!supported(q,p))return false;
    for(const side of [-1,1]){
      for(let j=1;j<=16;j++){
        const s=j/16;
        const {x,y,z}=approach(q,bird,p,side,s,sample);
        const pad=Math.min(.48,q.size.span*.45)*ease(s*4);
        const foot=y-Math.min(.14,q.size.body*.19);
        if(roads.indoorHabitat(x,z,foot,pad)||!(ground(x,z)<=foot)||!clear(x,foot,z,pad,.65))return false;
      }
    }
    return true;
  }
  function stop(q,bird,p,time){
    const arc=p.roof?1.48:1.06;
    p.arc=arc;
    const travel=arc/q.rate;
    p.stretch=p.roof?Math.max(1,nearby(p.x-q.x,p.z-q.z)/(7.6*travel),
      (p.y-q.high)/(3.6*travel)):1;
    p.travel=travel*p.stretch;
    if(!valid(q,bird,p))return;
    const angle=(time-q.start)*q.rate+bird.offset;
    const turn=wrap(p.theta-arc-angle);
    p.begin=time+(tau-turn<1e-7?0:turn)/q.rate;
    p.land=p.begin+p.travel;
    p.wait=(q.bird.type.burst?24:p.roof?9:7)+hash2(q.seed,q.perchTurn,492)*5;
    p.end=p.land+p.wait+p.travel;
    approach(q,bird,p,-1,.035,a);
    approach(q,bird,p,1,.035,b);
    p.face=Math.atan2(p.x-a.x,p.z-a.z);
    p.leave=Math.atan2(b.x-p.x,b.z-p.z);
    return p;
  }
  // Use the trunk facing the flight path. The rendered limb ends just beyond the feet.
  function branch(q,bird,time){
    const spots=[],seen=new Set();
    each(q.x,q.z,26,s=>{
      if(!s.tree||s.low||seen.has(s)||!(s.r>0&&s.r<1.6))return;
      seen.add(s);
      const tx=s.x-origin.x,tz=s.z-origin.z,dx=q.x-tx,dz=q.z-tz;
      const gap=nearby(dx,dz),base=ground(tx,tz);
      if(!(gap>2&&gap<26&&base>-95))return;
      const y=Math.min(base+3.1,s.top-origin.y-.65);
      if(!(y>base+1.65))return;
      const reach=s.r+1.12,x=tx+dx*reach/gap,z=tz+dz*reach/gap;
      if(!inArea(q.bird.coverage,...frame.coords(x,z)))return;
      const theta=Math.atan2((dx*q.dx+dz*q.dz)/q.a,(dx*q.dz-dz*q.dx)/q.b);
      spots.push({tree:s,tx,tz,x,y,z,theta,gap});
    });
    spots.sort((a,b)=>a.gap-b.gap);
    for(const spot of spots.slice(0,8)){
      const p=stop(q,bird,spot,time);
      if(p){p.wait+=14;p.end+=14;return p}
    }
  }
  function lawn(q,bird,time){
    // Pick a point ahead of this bird on the already supported orbit.
    // Keep the first landing in sight of a player entering a clearing.
    const angle=(time-q.start)*q.rate+bird.offset+1.06;
    for(let i=0;i<16;i++){
      const theta=angle+tau*i/16;
      const {x,z}=cruising(q,bird,theta,sample);
      const surface=roads.surface(x,z);
      if(surface==='water'||surface==='snow')continue;
      const y=ground(x,z);
      if(!surface&&y<=-95.8)continue;
      const p=stop(q,bird,{x,y,z,theta,roof:false},time);
      if(p)return p;
    }
  }
  function roofEdge(roof,x,z){
    if(roof.boundary)return roof.boundary(x,z);
    // Hand-built halls also use simple oriented boxes for flat roofs.
    // Never infer a rim from the bounds of an irregular shape.
    if(roof.footprint||roof.project||roof.r!==undefined||roof.ridge||roof.tilt)return;
    const {c,s,hx,hz}=roof,dx=x-roof.x,dz=z-roof.z;
    const u=Math.max(-hx,Math.min(hx,dx*c-dz*s));
    const v=Math.max(-hz,Math.min(hz,dx*s+dz*c));
    return {x:roof.x+u*c+v*s,z:roof.z-u*s+v*c};
  }
  function rooftop(q,bird,time){
    if(q.bird.type.bankOnly||q.bird.type.burst)return;
    const X=q.x+origin.x,Z=q.z+origin.z;
    const seen=new Set(),spots=[];
    each(q.x,q.z,35,roof=>{
      if(roof.kind!=='roof'||seen.has(roof))return;
      seen.add(roof);
      const edge=roofEdge(roof,X,Z);
      if(!edge)return;
      const gap=nearby(edge.x-X,edge.z-Z);
      if(!(gap>.1&&gap<34))return;
      const ux=(edge.x-X)/gap,uz=(edge.z-Z)/gap;
      // Just inside the eave, with room to fold the wings. Nearest
      // boundary alone does not imply which side is actually solid.
      for(const inset of [Math.max(.18,q.size.body*.52),.74,1.46]){
        const x=edge.x+ux*inset-origin.x,z=edge.z+uz*inset-origin.z;
        if(!covers(roof,x+origin.x,z+origin.z))continue;
        const y=roofTop(x,z);
        if(!Number.isFinite(y)||y-ground(x,z)<2.25||y-q.high>20)continue;
        const [lat,lon]=frame.coords(x,z);
        if(!inArea(q.bird.coverage,lat,lon))continue;
        const theta=Math.atan2((ux*q.dx+uz*q.dz)/q.a,(ux*q.dz-uz*q.dx)/q.b);
        spots.push({x,y,z,theta,roof:true,score:gap+.6*(y-q.high)+inset});
      }
    });
    spots.sort((a,b)=>a.score-b.score);
    for(const spot of spots.slice(0,6)){
      const p=stop(q,bird,spot,time);
      if(p)return p;
    }
  }
  return function plan(q,time,dirty){
    if(!q.members||!G.sys.climb?.solids||q.bird.type.aerial)return;
    if(!dirty&&time<q.nextPlan)return;
    let roof=false,floor=false;
    for(const bird of q.members){
      const p=bird.stop;
      if(!p)continue;
      if(!(dirty?valid(q,bird,p):supported(q,p))){
        // A newly streamed building removed this landing. Don't leave a
        // perched bird hanging in the air or cut through a new obstruction.
        bird.stop=null;bird.ready=time+4;bird.hiddenUntil=time+1;
      }else if(p.roof)roof=true;
      else floor=true;
    }
    if(time<q.nextPlan)return;
    q.nextPlan=time+(q.bird.type.burst?1.5:4);
    if(roof&&floor)return;
    const slots=q.members.length>2?2:1;
    let free=slots-Number(roof)-Number(floor);
    const next=q.perchTurn;
    for(let j=0;j<q.members.length&&free>0;j++){
      const bird=q.members[(next+j)%q.members.length];
      if(bird.stop||bird.ready>time)continue;
      const wantRoof=!roof&&(floor||q.perchTurn%2===0);
      let p=q.bird.type.owl&&!floor?branch(q,bird,time):null;
      if(!p&&wantRoof)p=rooftop(q,bird,time);
      if(!p&&!floor)p=lawn(q,bird,time);
      if(!p&&!wantRoof&&!roof)p=rooftop(q,bird,time);
      if(!p)break;
      bird.stop=p;
      if(p.roof)roof=true;else floor=true;
      free--;q.perchTurn++;
    }
  };
}
