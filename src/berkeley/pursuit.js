// Seconds of actual play only. A witnessed incident opens a pursuit.
// Police on another deck or behind a solid block cannot make an arrest.
const allowPursuits=false;
export function enforcement(state,service,p,x,y,z,dt,blocked,driverRoad){
  const r=p.ride?.car?p.ride:null;
  if(!allowPursuits){
    if(r){r.limit=driverRoad?.limit||0;r.incident=null;r.pursuit=null}
    return;
  }
  if(r?.street?.circuit&&r.street.onCourse&&!state.active){
    r.limit=0;r.incident=null;r.pursuit=null;state.over=0;return;
  }
  const speed=Math.hypot(p.vel.x,p.vel.z);
  let nearest=Infinity,officer=null,units=0;
  for(const car of service.fleet){
    if(car.type!=='police'||car.hit||car.fade<.65||!!car.inBore!==!!service.walkTunnel||Math.abs(car.y-y)>2.4)continue;
    units++;
    const dx=car.x-x,dz=car.z-z,d=Math.hypot(dx,dz);
    if(d>=nearest||d>68)continue;
    let seen=true;
    for(let s=2;s<d-1;s+=2)if(blocked(x+dx*s/d,z+dz*s/d)){seen=false;break}
    if(seen){nearest=d;officer=car}
  }
  state.grace=Math.max(0,(state.grace||0)-dt);
  // A patrol on an adjacent frontage road sees the driver's speed zone.
  const road=driverRoad||officer?.path?.[1]?.link?.seg?.road;
  const limit=driverRoad?.limit||(road?.fast&&!road.ramp?110:60);
  if(r){r.limit=driverRoad?.limit||(officer?limit:0);r.pursuit=state.active?state:null}
  if(!state.active){
    state.over=r&&nearest<42&&speed*3.6>limit+3?(state.over||0)+dt:0;
    if(!r||state.grace||nearest>42||!(state.over>.65||r.incident))return;
    state.active=true;state.lost=state.held=state.age=0;
    state.country=road?.region?.code;state.reason=r.incident||'speed';
    r.pursuit=state;
  }
  state.age+=dt;
  state.units=units;
  state.lost=nearest>56?state.lost+dt:0;
  state.held=nearest<10&&speed<2.4?state.held+dt:0;
  service.dispatch={y,stopping:speed<2.4,x:x+p.vel.x*.7,z:z+p.vel.z*.7,age:state.age};
  if(state.lost<8&&state.held<2.25)return;
  const caught=state.held>=2.25;
  state.grace=10;state.over=0;state.active=false;service.dispatch=null;
  if(r){r.pursuit=null;r.incident=null}
  return caught?'caught':'escaped';
}
