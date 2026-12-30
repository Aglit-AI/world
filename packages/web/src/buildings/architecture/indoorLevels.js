// Local metres, like district.ground. Build once on arrival and rebuild after
// frame.center/reset. No tile requests, scene objects or frame subscriptions.
import {downtownBerkeley} from '../../worlds/earth/regions/us/berkeley/downtownBerkeley.js';

// A layout contains [lat,lon,level,feature?] nodes and ordered node keys
// for each mapped way. Shared keys alone join paths, never a plan crossing.
export function indoorLevels(frame,ground,layout=downtownBerkeley){
  const {id,name,nodes,ways,levels,attribution}=layout;
  const points=new Map(),entries=[],segments=[];
  for(const [key,[lat,lon,level,feature]] of Object.entries(nodes)){
    const [x,z]=frame.position(lat,lon);
    const point={key,x,z,level,feature,links:[]};
    points.set(key,point);
    if(feature==='entrance')entries.push(point);
  }
  // Anchor each threshold to terrain. Keep underground floors horizontal.
  const datum=ground(entries[0].x,entries[0].z);
  for(const p of points.values()){
    if(p.level!=null)p.y=p.feature==='entrance'?ground(p.x,p.z):datum+levels[p.level].offset;
  }
  for(const [way,kind,...keys] of ways){
    const path=keys.map(key=>points.get(key));
    // Interior stair vertices carry plan coordinates only.
    let length=0;
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i];
      const dx=b.x-a.x,dz=b.z-a.z,span=Math.hypot(dx,dz);
      const edge={way,kind,a,b,dx,dz,span};
      a.links.push(edge);
      b.links.push(edge);
      segments.push(edge);
      length+=span;
    }
    if(kind==='steps'){
      let distance=0;
      for(let i=1;i<path.length-1;i++){
        const a=path[i-1],p=path[i];
        distance+=Math.hypot(p.x-a.x,p.z-a.z);
        p.y=path[0].y+(path.at(-1).y-path[0].y)*distance/length;
      }
    }
  }
  // Call only in indoor mode with the previous local foot height. The
  // tolerance is a gameplay choice. A miss leaves the caller off the route.
  function surface(x,z,y,radius=1,step=.65){
    let best=radius*radius,height=null;
    for(const {a,b,dx,dz,span} of segments){
      const u=x-a.x,v=z-a.z;
      const t=Math.max(0,Math.min(1,(u*dx+v*dz)/(span*span)));
      const d=(u-t*dx)**2+(v-t*dz)**2;
      if(d>best)continue;
      const h=a.y+t*(b.y-a.y);
      if(Math.abs(h-y)>step)continue;
      best=d;
      height=h;
    }
    return height;
  }
  return {id,name,levels,attribution,entries,points,segments,surface};
}
