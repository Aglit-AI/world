// Source polygon 86, runtime 76. See Extensions+Addresses/sites.json.
// Scenic midpoint and sill are estimates. Never substitute the Ridge mailing address.
export function scenicHost(h){
  return h.name==='Graduate Theological Union Hewlett Library'&&
    Math.hypot(h.x+355.6,h.z+386.6)<1&&!h.campusArt&&!h.entry&&!h.outlets?.length;
}
export function scenicEdge(h,ring,i){
  if(!scenicHost(h)||ring!==h.rim[0])return false;
  const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length];
  return Math.hypot((x+a)/2+377.7,(z+b)/2+383.2)<.15&&
    Math.abs(Math.hypot(x-a,z-b)-43.5)<.2;
}

// Scenic elevation: timber panels, blue structure, pale fascia lettering.
// https://api.drum.lib.umd.edu/server/api/core/bitstreams/1581926b-6a73-4fdb-a961-c8fc17180d9f/content#page=45
// Spacing estimated around the existing glazed pair. Keep the sill clear.
export function scenicFinish(at,length,y,width){
  const center=length/2,blue='#244969';
  at(center,y+3.045,width+.32,.57,blue,1.65);
  at(center,y+3.39,width+.8,.12,'#beb6a9',2.08);
  for(const side of [-1,1]){
    at(center+side*(width/2-.16),y+1.36,.21,2.72,blue,1.49);
    for(let j=0;j<7;j++){
      const d=center+side*(1.36+j*.176);
      at(d,y+1.39,.164,2.66,j%2?'#995636':'#ad6a41',1.08);
    }
  }
}

// https://www.gtu.edu/library/information/hours-and-directions checked 2026-12-27.
// Berkeley building hours only. No access inferred from chat or SFTS hours.
let pacific,lastMinute,open=false;
export function scenicHours(time=Date.now()){
  const minute=Math.floor(time/60000);
  if(minute===lastMinute)return open;
  pacific??=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',
    year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',
    hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const p=Object.fromEntries(pacific.formatToParts(time).map(t=>[t.type,t.value]));
  const date=p.year+p.month+p.day,t=60*Number(p.hour)+Number(p.minute);
  lastMinute=minute;
  open=p.weekday!=='Sun'&&p.weekday!=='Sat'&&(
    (date>='20270102'&&date<'20270118'&&t>=540&&t<900)||
    (date>='20270119'&&date<'20270522'&&t>=525&&t<(p.weekday==='Fri'?960:1080)));
  return open;
}

export function scenicVenue(host,infer){
  return {id:'hewlett-scenic-r2',host,authored:true,inferred:true,
    name:'Hewlett Library',offset:.8,radius:1.5,yaw:0,site:()=>[host.x,host.z],
    canEnter:scenicHours,
    bind(){
      const door=(host.interiorDoors??host.doors)?.find(d=>d.id===this.id);
      if(!door||!Number.isFinite(door.y))return false;
      if(door===this.threshold)return true;
      const plan=infer(host,door);
      if(plan?.name!=='Hewlett Library')return false;
      Object.assign(this,plan,{threshold:door,floor:door.y});
      [this.x,this.z]=this.site(this.offset);
      return true;
    }};
}
