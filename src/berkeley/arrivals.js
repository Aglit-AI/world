// Spatially index only the active map window. A busy plaza should produce
// one arrival, not a sequence of names as the player turns in place.
export function arrivals(frame,roads,list,points,show){
  const bins=new Map(),recent=new Map();
  let version=-1,active,last,next=0,cooldown=0;
  const bin=(x,z)=>Math.floor(x/80)*65536+Math.floor(z/80);
  function add(name,x,z,r){
    if(!name||!Number.isFinite(x+z))return;
    const key=bin(x,z);
    if(!bins.has(key))bins.set(key,[]);
    bins.get(key).push({name,x,z,r,id:name.toLowerCase().trim()});
  }
  function rebuild(){
    version=roads.coverVersion;bins.clear();
    if(frame.home){
      for(const b of list)if(b.name){
        if(b.front)add(b.name,b.front.a,b.front.c,22);
        else add(b.name,b.x,b.z,Math.min(40,b.radius+10));
      }
      for(const [name,x,z] of points)add(name,x,z,12);
    }
    for(const [name,x,z,major,type] of roads.names()){
      if(type==='skip')continue;
      add(name,x,z,type==='place'?65:major?30:10);
    }
  }
  function announce(name,x,z){
    const now=performance.now();
    cooldown=now+6500;last={x,z};active=null;
    for(const [id,time] of recent)if(now-time>60000)recent.delete(id);
    if(!name)return;
    recent.set(name.toLowerCase().trim(),now);
    show(name);
  }
  function follow(x,z){
    const now=performance.now();
    if(now<next||now<cooldown)return;
    next=now+350;
    if(last&&Math.hypot(x-last.x,z-last.z)<15)return;
    if(active&&Math.hypot(x-active.x,z-active.z)<active.r+10)return;
    if(version!==roads.coverVersion)rebuild();
    let best=null,score=Infinity;
    for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
      const rows=bins.get(bin(x,z)+u*65536+v);
      if(!rows)continue;
      for(const p of rows){
        const d=Math.hypot(x-p.x,z-p.z);
        if(d>p.r||now-(recent.get(p.id)??-Infinity)<60000)continue;
        const s=d+(p.r===65?16:p.r===10?6:0);
        if(s<score){score=s;best=p}
      }
    }
    if(best){announce(best.name,x,z);active=best}
  }
  return {follow,announce};
}
