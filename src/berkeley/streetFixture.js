// Small ground-level street fittings. OSM provides position and kind only.
// Face the closest path, using the existing batched district trim geometry.
export function streetFixture(row,frame){
  const type=row.tags.fixture;
  const [x,z]=frame.position(row.lat,row.lon);
  const radius=type==='bollard'?.16:type==='bicycle_parking'||type==='bicycle_rental'?.85:
    type==='map'||type==='board'?.62:.42;
  return {x,z,type,radius,yaw:0};
}
export function facing(paths,x,z){
  let best=225,yaw=0;
  for(const [a,b,u,v] of paths){
    const t=Math.max(-.5,Math.min(.5,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
    const dx=a+u*t-x,dz=b+v*t-z,d=dx*dx+dz*dz;
    if(d>=best||d<.001)continue;
    best=d;
    yaw=Math.atan2(dx,dz);
  }
  return yaw;
}
export function drawFixture({type,x,z,yaw},ground,{box}){
  const y=ground(x,z),c=Math.cos(yaw),s=Math.sin(yaw);
  if(!Number.isFinite(y)||Math.abs(ground(x+.4*c,z-.4*s)-ground(x-.4*c,z+.4*s))>.24)return;
  const iron='#36464b',steel='#9aa8a7',slot='#172428',cream='#e5dfc8',green='#327665';
  const part=(u,h,v,w,r,d,color)=>box(x+c*u+s*v,y+h,z-s*u+c*v,w,r,d,yaw,color);
  if(type==='bollard'){
    part(0,.41,0,.15,.86,.15,iron);
    part(0,.7,0,.16,.085,.16,cream);
    part(0,.85,0,.18,.055,.18,steel);
  }else if(type==='bicycle_parking'||type==='bicycle_rental'){
    for(const u of [-.52,0,.52]){
      for(const v of [-.32,.32])part(u,.38,v,.055,.8,.055,steel);
      part(u,.79,0,.055,.06,.69,steel);
      part(u,.35,0,.045,.045,.64,iron);
    }
    if(type==='bicycle_rental')part(-.52,.92,0,.08,.25,.31,green);
  }else if(type==='map'||type==='board'){
    for(const u of [-.48,.48])part(u,.96,0,.068,1.98,.08,iron);
    part(0,1.35,0,.96,1.03,.06,iron);
    part(0,1.35,.034,.89,.96,.02,cream);
    part(0,1.76,.049,.88,.13,.02,green);
    part(-.15,1.35,.05,.51,.57,.018,type==='map'?'#94b9a0':'#bda57a');
    for(const h of [1.54,1.43,1.32,1.21])part(.26,h,.05,.23,.029,.015,steel);
  }else if(type==='drinking_water'){
    part(0,.4,0,.24,.84,.24,iron);
    part(0,.84,0,.5,.115,.42,steel);
    part(0,.9,0,.39,.018,.31,slot);
    part(.18,.96,0,.05,.16,.06,steel);
  }else if(type==='charging_station'){
    part(0,.66,0,.37,1.36,.29,steel);
    part(0,1,.15,.32,.39,.04,slot);
    part(0,1.25,.15,.3,.045,.04,green);
    part(.21,.69,0,.055,.51,.09,iron);
  }else{
    const mail=type==='post_box',color=mail?'#a64637':type==='recycling'?green:iron;
    part(0,.1,0,.44,.24,.4,slot);
    part(0,.54,0,.5,.78,.45,color);
    part(0,.95,0,.56,.07,.5,color);
    part(0,.79,.23,.38,mail?.065:.16,.025,slot);
    part(0,.53,.23,.21,.12,.02,cream);
  }
}
