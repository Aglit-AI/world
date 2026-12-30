import {projection} from '../worlds/earth/geography/projection.js';

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
// Keep intersection work and decorative geometry bounded on mobile.
const MAX_SEGMENTS=96,MAX_METRES=3000;

// The game supplies its current frame. Atlas can derive the same start
// in a frame centered on the public approach without loading Three.js.
export function mallCorridor(mall,frame){
  const entry=mall.entrances[0],level=entry.level;
  if(!frame){
    frame=projection();
    frame.center(entry.lat,entry.lon);
  }
  const [ox,oz]=frame.position(entry.lat,entry.lon);
  function project(lat,lon){
    const [x,z]=frame.position(lat,lon);
    return {x:x-ox,z:z-oz};
  }
  const paths=[];
  let spawn,nearest=Infinity,segments=0,metres=0;
  if(mall.paths.length>MAX_SEGMENTS)throw new Error('Too many mall paths');
  for(const path of mall.paths){
    if(path.level!==level)continue;
    segments+=Math.max(0,path.points.length-1);
    if(segments>MAX_SEGMENTS)throw new Error('Too many mall segments');
    const r=clamp((path.width||5)/2,1.2,12);
    let a;
    for(const [index,point] of path.points.entries()){
      const b=project(...point);
      if(a){
        const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
        metres+=len;
        if(!Number.isFinite(metres)||metres>MAX_METRES)throw new Error('Invalid mall route length');
        if(len>.05){
          const c=dx/len,s=dz/len,h=len/2+r;
          const x=(a.x+b.x)/2,z=(a.z+b.z)/2;
          // Retain centerline lengths for the directory. Only the built
          // footprint loses the overlap allowance at mapped boundaries.
          const start=index===1&&path.limitStart?r:0;
          const end=index===path.points.length-1&&path.limitEnd?r:0;
          paths.push({x,z,c,s,h,r,start,end,id:paths.length,rx:Math.abs(c)*h+Math.abs(s)*r,rz:Math.abs(s)*h+Math.abs(c)*r});
          const t=clamp(-a.x*c-a.z*s,0,len),px=a.x+c*t,pz=a.z+s*t,d=px*px+pz*pz;
          if(d<nearest){
            const sign=t>len/2?-1:1;
            // Leave room for the camera behind an end-of-passage arrival.
            const behind=sign>0?t+r-start:len-t+r-end;
            const ahead=sign>0?len-t:t;
            // A short clipped run may need more than half its length
            // behind the player. Stop at the adjoining centerline node.
            const advance=sign*Math.min(Math.max(0,4-behind),ahead);
            spawn={segment:paths[paths.length-1],x:px+c*advance,z:pz+s*advance,yaw:Math.atan2(sign*c,sign*s)};nearest=d;
          }
        }
      }
      a=b;
    }
  }
  if(!spawn)throw new Error('No mapped corridor on entrance level');
  return {level,ox,oz,project,paths,spawn};
}
