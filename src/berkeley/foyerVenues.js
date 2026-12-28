// Bind existing provisional arrivals only at their own live door.
// These identifiers do not establish surveyed floors, hours or upper access.
const entries=new Map([
  ['North Gate Hall',['cal-north-gate-south/press',-164.6,-321.2,.35,5,5.25]],
  ['Alumni House',['cal-alumni-south/welcome',-311,268.3,.25,5,5.25]],
  ['Anthony Hall',['cal-pelican-south/foyer',-30.8,161.8,.25,5,5.25]],
  ['Blum Hall',['cal-blum-east/arrival',-69,-331.7,.25,5,5.25]],
  ['South Hall',['cal-south-east/vestibule',-53.8,77.55,.18,8,8]]
]);

// Keep a distractor door, tenant, gallery or unfitted footprint on its
// existing path. A remounted block owns fresh door objects.
export function foyerVenues(hosts,infer){
  const bound=new WeakSet(),venues=[];
  for(const host of hosts){
    const spec=entries.get(host.name);
    if(!spec)continue;
    const [id,x,z,tolerance,width,depth]=spec;
    venues.push({id,host,name:host.name,authored:true,inferred:true,
      offset:.8,radius:1,yaw:0,site:()=>[x,z],
      bind(){
        const door=(host.interiorDoors??host.doors)?.find(d=>
          !d.gallery&&!d.stairs&&!d.front&&Math.hypot(d.x-x,d.z-z)<tolerance);
        if(door&&this.threshold===door)return true;
        if(this.threshold)bound.delete(this.threshold);
        this.threshold=null;
        if(!door)return false;
        const plan=infer(host,door);
        if(!plan||plan.name!==host.name||plan.half*2<width||plan.depth<depth)return false;
        const floor=Number.isFinite(door.y)?door.y:undefined;
        Object.assign(this,plan,{threshold:door,source:door,floor});
        [this.x,this.z]=this.site(this.offset);
        bound.add(door);
        return true;
      }});
  }
  return {venues,bound};
}
