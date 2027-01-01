// SI units. Axle spacing, governed speed, launch acceleration and dry grip.
export const tuning={
  0:{wheelbase:2.36,limit:39,power:4.2,grip:.96},
  3:{wheelbase:3.42,limit:41,power:3.8,grip:.87},
  4:{wheelbase:3.30,limit:33,power:2.7,grip:.75},
  10:{wheelbase:3.58,limit:40,power:4.1,grip:.81},
  18:{wheelbase:2.64,limit:56,power:6.6,grip:1.1}
};
export function transmission(type,length,width){
  return {car:true,h:0,type,length,width,steer:0,spin:0,slide:0,roll:0,lock:0,
    gear:1,rpm:900,redline:type===18?7600:type===4||type===10?5200:6500,
    shift:0,braking:false,throttle:0,load:0,pitch:0,weight:0,scrub:0,
    damage:0,impact:'',cooldown:0,elapsed:0,result:0,ready:true};
}

// Road speed at the rev limit in each ratio, relative to top speed.
// Hysteresis prevents gear hunting as the driver balances a corner.
const ratios=[0,.27,.43,.59,.74,.89,1.03];
function gearbox(r,s,u,pedal,brake,hand,h){
  const speed=Math.abs(u),fraction=speed/s.limit;
  const reverse=u<-.12||Math.abs(u)<=.12&&pedal<0;
  let gear=r.gear;
  if(reverse)gear=-1;
  else if(gear<1)gear=1;
  else if(r.shift<=0){
    while(gear<6&&fraction>ratios[gear]*.962)gear++;
    while(gear>1&&fraction<ratios[gear-1]*(brake?.84:.76))gear--;
  }
  if(gear!==r.gear){
    r.shift=gear>0&&r.gear>0?r.type===18?.105:.175:0;
    r.gear=gear;
  }
  const throttle=brake||hand?0:Math.min(1,Math.abs(pedal));
  r.throttle=throttle;r.braking=brake||!!hand;
  r.forward=u;
  const revs=reverse?speed/9:fraction/ratios[gear];
  const target=Math.max(880+throttle*1210,r.redline*Math.min(1,revs));
  r.rpm+=(target-r.rpm)*(1-Math.exp(-h*18));
  const cut=r.shift>0?.24:1;
  r.shift=Math.max(0,r.shift-h);
  return cut;
}

// Bicycle model with separate front/rear slip, bounded lateral forces and
// a low-speed geometric limit. Positive yaw turns toward local +X (left).
export function drive(p,input,dt,surface,imperial=false){
  if(!!p.ride.imperial!==imperial){
    p.ride.imperial=imperial;p.ride.elapsed=p.ride.result=0;p.ride.ready=Math.hypot(p.vel.x,p.vel.z)<.12;
  }
  const r=p.ride,v=p.vel,s=tuning[r.type],a=s.wheelbase/2;
  if(r.touch>0)r.touch-=dt;
  if(r.injuryLock>0)r.injuryLock-=dt;
  if(r.incident&&(r.incidentTime-=dt)<=0)r.incident=null;
  const loose=surface!=null&&!['road','hard','asphalt','paved','bridge'].includes(surface);
  r.loose=loose;
  const grip=s.grip*(surface==='snow'?.32:loose?.58:1);
  const steps=Math.max(1,Math.ceil(dt*120)),h=dt/steps;
  for(let i=0;i<steps;i++){
    const x=Math.sin(p.yaw),z=Math.cos(p.yaw);
    let u=x*v.x+z*v.z,w=z*v.x-x*v.z;
    const speed=Math.abs(u),pedal=r.lock>0?0:input.moveZ;
    const brake=pedal*u<0,hand=input.jumpHeld||input.jump;
    // Give the driver full steering lock when catching a sliding rear axle.
    const catchSlide=input.moveX*w<0?Math.min(1,Math.abs(w)/4):0;
    const steer=-input.moveX*.56/(1+.006*u*u*(1-catchSlide*.92));
    r.steer+=(steer-r.steer)*(1-Math.exp(-10*h));
    const engaged=gearbox(r,s,u,pedal,brake,hand,h);
    const torque=engaged*(loose?.56:1)*pedal*(pedal<0?2.8:s.power)*(1-.6*r.damage);
    // Rolling resistance and drag bleed momentum progressively on the verge.
    const drag=.18+(loose?.48+.009*u*u:0)+(s.power-.18)*(u/s.limit)**2+(hand?3:0)+(r.lock>0?9:0);
    const decel=Math.min(10*grip,drag+(brake?10*Math.abs(pedal):0));
    u-=Math.sign(u)*Math.min(speed,decel*h);
    if(!brake&&!hand)u+=torque*h;
    u=Math.max(-8,Math.min(s.limit,u));
    // Load transfers forward on deceleration. Keep an automatic hill
    // hold near rest so reversing still takes an explicit pedal input.
    const grade=Math.sin(r.grade||0);
    if(speed>.25||pedal&&!brake&&!hand)u-=9.81*grade*h;
    const longitudinal=(u-r.forward)/h;
    r.load+=(Math.max(-1,Math.min(1,longitudinal/10))-r.load)*(1-Math.exp(-11*h));
    const target=-r.load*(r.type===18?.046:.073);
    r.weight+=((target-r.pitch)*154-r.weight*17)*h;
    r.pitch+=r.weight*h;
    const braking=brake?decel:hand?3:0;
    const cap=4.9*grip*Math.sqrt(Math.max(.12,1-(braking/(10*grip))**2));
    const denom=Math.max(4,speed);
    const front=cap*(1-r.load*.18)*Math.tanh(10*(u*Math.tan(r.steer)-w-a*r.spin)/denom);
    const rear=cap*(1+r.load*.18)*(hand?.14:1)*Math.tanh(12*(a*r.spin-w)/denom);
    r.spin+=h*((front-rear)*1.45/a-r.spin*.85);
    const blend=Math.min(1,Math.max(0,(6-speed)/3));
    r.spin+=(u*Math.tan(r.steer)/s.wheelbase-r.spin)*blend;
    r.spin=Math.max(-1.7,Math.min(1.7,r.spin));
    w=(w+(front+rear)*h)*(1-blend)+a*r.spin*blend;
    v.x=x*u+z*w;v.z=z*u-x*w;
    p.yaw+=r.spin*h;
    r.roll+=((front+rear)*.006-r.roll)*h*8;
    const slip=Math.abs(w-a*r.spin);
    const scrub=Math.min(1,Math.max(0,(slip-1.15)/4,(Math.abs(front+rear)/(9.8*grip)-.77)*3,
      hand?speed/16:0,brake&&decel>8?.32:0))*Math.min(1,speed/6);
    r.scrub+=(scrub-r.scrub)*(1-Math.exp(-14*h));
    r.slide=speed>5&&Math.abs(w)>2?Math.abs(w):0;
    r.lock=Math.max(0,r.lock-h);r.cooldown=Math.max(0,r.cooldown-h);
    r.damage=Math.max(0,r.damage-h*.045);
    // A clean standing start times the chosen acceleration benchmark.
    if(Math.hypot(u,w)<.12){r.ready=true;r.elapsed=0}
    else if(r.ready){
      if(u<0)r.ready=false;
      else{
        if(!r.elapsed)r.result=0;
        r.elapsed+=h;
        if(u>=(imperial?60*.44704:100/3.6)){r.result=r.elapsed;r.ready=false}
      }
    }
  }
}

export function impact(p,nx,nz,kind,incoming=0,contact){
  const r=p.ride,v=p.vel,closing=incoming-v.x*nx-v.z*nz;
  if(closing<=0)return;
  const impulse=Math.min(closing*1.09,Math.max(0,closing-incoming)+5);
  v.x+=nx*impulse;v.z+=nz*impulse;
  if(kind==='person'){v.x=v.z=0;r.spin=0;r.incident='person';r.incidentTime=1}
  // A small scrape must not protect against the following hard crash.
  if(closing>11&&!(r.injuryLock>0)){
    p.crashSpeed=Math.max(p.crashSpeed||0,closing);
    r.injuryLock=1.3;
  }
  // Latch sustained pressure against one obstacle, even at low frame rates.
  // Let a new impact through immediately if it is harder than the scrape.
  const pressing=r.touch>0&&r.impact===kind;
  r.touch=.18;
  if(pressing&&closing<=r.hitSpeed+1.5)return;
  if(r.cooldown>1.35&&kind!=='person'&&closing<=r.hitSpeed+1.5)return;
  r.hitSpeed=closing;
  const force=Math.max(.24,Math.min(1,closing/17));
  const u=Math.sin(p.yaw),w=Math.cos(p.yaw);
  r.kick=force;r.kickTime=0;
  r.nose=-(u*nx+w*nz);r.flank=w*nx-u*nz;
  const along=contact??Math.sign(r.nose)*(r.length-r.width);
  if(p.pos)r.burst={kind,nx,nz,force:r.kick,
    x:p.pos.x+u*along-nx*r.width,y:p.pos.y+.65,z:p.pos.z+w*along-nz*r.width};
  r.ready=false;r.elapsed=r.result=0;
  r.impact=kind;r.cooldown=1.65;
  if(closing>=.8)r.damage=Math.min(1,r.damage+closing/32);
  r.lock=Math.max(r.lock,kind==='person'?2.5:Math.min(1.4,closing*.055));
  r.spin=r.spin*.25+(kind==='person'?0:Math.max(-.58,Math.min(.58,along*r.flank*impulse*.038)));
}

// Closest point on the long axis of the rounded body.
export function pedestrianContact(p,n){
  const r=p.ride,x=Math.sin(p.yaw),z=Math.cos(p.yaw);
  const dx=n.x-p.pos.x,dz=n.z-p.pos.z,a=r.length-r.width;
  if(Math.abs(n.y-p.pos.y)>1.1||dx*dx+dz*dz>(r.length+.4)**2)return false;
  const t=Math.max(-a,Math.min(a,dx*x+dz*z));
  const sx=t*x-dx,sz=t*z-dz,d=Math.hypot(sx,sz);
  if(!d||d>r.width+.35||sx*p.vel.x+sz*p.vel.z>=0)return false;
  r.bumpSpeed=Math.hypot(p.vel.x,p.vel.z);
  r.bumpSide=dx*z-dz*x<0?-1:1;
  impact(p,sx/d,sz/d,'person');
  return true;
}

// The first circuit records gates along the route. Later laps must visit
// them in order and cross the start line in the original direction.
export function lapTimer(p,dt,toggle){
  const r=p.ride,{x,y,z}=p.pos;
  if(toggle){
    r.lap=r.lap?null:{x,y,z,u:Math.sin(p.yaw),v:Math.cos(p.yaw),prev:0,
      px:x,pz:z,elapsed:0,distance:0,next:0,gates:[],count:0,best:Infinity};
    return;
  }
  const l=r.lap;
  if(!l)return;
  const delta=Math.hypot(x-l.px,z-l.pz);
  if(delta>12){r.lap=null;return}
  l.px=x;l.pz=z;l.distance+=delta;
  if(l.distance>.01)l.elapsed+=dt;
  if(!l.count&&l.distance>=40*(l.gates.length+1))l.gates.push({x,y,z});
  const gate=l.count&&l.gates[l.next];
  if(gate&&Math.abs(y-gate.y)<3&&Math.hypot(x-gate.x,z-gate.z)<10)l.next++;
  const along=(x-l.x)*l.u+(z-l.z)*l.v;
  if(l.prev<0&&along>=0&&l.distance>=150&&Math.abs(y-l.y)<3&&
      Math.abs((x-l.x)*l.v-(z-l.z)*l.u)<7&&(!l.count||l.next===l.gates.length)){
    l.last=l.elapsed;l.best=Math.min(l.best,l.last);l.count++;
    l.distance=l.elapsed=l.next=0;
  }
  l.prev=along;
}
