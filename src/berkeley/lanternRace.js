// One heat per five-second boundary. Estimate friendly standings from existing
// room snapshots. No messages, invites, peer records or server-side grants.
export const gates=[45,103,164,224,284,344,410,480];
export const lights=[0,3.5,0,-3.5,0,3.5,0,0];
export function heat(now,shared=true){
  return {start:shared?Math.ceil((now+1200)/5000)*5000:now,me:{next:0},others:new Map()};
}
export function cross(racer,s,offset,now,start){
  if(racer.out||racer.finish||now<start)return;
  if(now-start>60000||Math.abs(offset)>12||s<0||s>16+(now-start)*.033||
     (racer.last!=null&&Math.abs(s-racer.last)>28)){racer.out=true;return}
  racer.last=s;
  const gate=gates[racer.next];
  if(s<gate)return;
  if(s>gate+9||Math.abs(offset)>7.5){racer.out=true;return}
  const i=racer.next++;
  if(racer.next===gates.length)racer.finish=now-start;
  return i;
}
export function rivals(h,net,locate,now){
  if(!net?.live)return;
  for(const f of net.heroes.all()){
    if(!f.seen||f.hidden||f.dead||f.idle)continue;
    const {s,offset}=locate(f.pos);
    let r=h.others.get(f.slot);
    if(!r&&now>=h.start-1500&&now<=h.start+1300&&s<15&&Math.abs(offset)<8){
      r={next:0};h.others.set(f.slot,r);
    }
    if(r)cross(r,s,offset,now,h.start);
  }
}
