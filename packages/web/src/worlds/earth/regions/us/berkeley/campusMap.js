// The campus mesh and terrain use a metre frame anchored at the Campanile.
// Keep that projection independent of long-distance travel and tile zoom.
import {projection,N} from '../../../geography/projection.js';
const home=projection();
export const undergroundName=name=>/^(?:David (?:P\. )?Gardner |Gardner )?Main Stacks(?: Library)?$/i.test(name||'');
// South survey opening, metres in the landing frame. The campus map is
// also available before the physical door and its room have streamed in.
export const wheelerPortal=Object.freeze({edge:8,half:1.2,head:2.76,jamb:.08,
  id:'campus-slot-122',side:'South mezzanine · Wheeler 150',floorId:'M'});
export function campusEntry(b){
 // entranceSteps publishes the approach before the moving pair streams.
 if(b.name==='Wheeler Hall'&&b.entry?.id==='cal-wheeler-main')
   return {...b.entry,id:wheelerPortal.id,side:wheelerPortal.side,floorId:wheelerPortal.floorId,length:2*wheelerPortal.half};
 if(b.entry?.id&&Number.isFinite(b.entry.normal))return b.entry;
 const d=(b.interiorDoors??b.doors)?.find(d=>d.primary&&Number.isFinite(d.normal));
 if(!d)return;
 // Publish the south sill without serialising its moving collision objects.
 if(b.name==='Wheeler Hall'&&d.id==='campus-slot-122'){
   const {id,x,z,normal,approach,side,length,floorId}=d;
   return {id,x,z,normal,approach,side,length,floorId};
 }
 const slot=b.name==='Moffitt Undergraduate Library'?29:b.name==='Bancroft Library'?22:b.name==='C V Starr East Asian Library'?11:0;
 if(slot)return {...d,id:'campus-slot-'+slot,approach:slot===11?11:6,side:slot===29?'Free Speech Movement Café':slot===11?'East Entrance':'Entrance'};
 return d.id?d:undefined;
}
// Choose the widest interior interval near the survey centre, avoiding
// courtyards and the empty corner of L-shaped wings.
export function campusAnchor(b){
 const ring=b.rim[0],zs=ring.map(p=>p[1]),lo=Math.min(...zs),hi=Math.max(...zs);
 let score=-Infinity,anchor=[b.x,b.z];
 for(let j=0;j<=10;j++){
  const z=j?lo+(hi-lo)*(j-.5)/10:b.z,xs=[];
  for(const r of b.rim)for(let k=0;k<r.length;k++){
   const [a,c]=r[k],[d,e]=r[(k+1)%r.length];
   if((c>z)!==(e>z))xs.push(a+(d-a)*(z-c)/(e-c));
  }
  xs.sort((a,b)=>a-b);
  for(let i=1;i<xs.length;i+=2){
   const x=(xs[i]+xs[i-1])/2,s=xs[i]-xs[i-1]-1.6*Math.hypot(x-b.x,z-b.z);
   if(s>score){score=s;anchor=[x,z]}
  }
 }
 return anchor;
}
export function campusLayer(svg,buildings,project,frame=home){
 const bounds=frame!==home&&buildings?.walkMap&&buildings.walkBounds;
 if(!buildings?.length&&!bounds)return ()=>{};
 // Remote streets typically start at (6000,6000), outside the campus
 // clip. Rebase the path and its bounds on the actual mounted plans.
 let x0=0,z0=0,rx=900,rz=900;
 if(frame!==home){
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
  for(const building of buildings)for(const ring of building.rim)for(const [x,z] of ring){
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z);
  }
  // Street paint can stream before the first neighboring building.
  if(!Number.isFinite(l+r+t+b)){
   if(!bounds)return ()=>{};
   l=bounds[0];t=bounds[1];r=l+bounds[2];b=t+bounds[3];
  }
  x0=(l+r)/2;z0=(t+b)/2;rx=(r-l)/2;rz=(b-t)/2;
 }
 const origin=project(...frame.coords(x0,z0)),unit=1/(N*frame.span);
 const path=document.createElementNS(svg.namespaceURI,'path');
 path.style.cssText='fill:#916467;fill-opacity:.72;stroke:#563f49;stroke-width:1.25;stroke-opacity:.85;fill-rule:evenodd;vector-effect:non-scaling-stroke;pointer-events:none';
 path.setAttribute('d',buildings.filter(b=>!undergroundName(b.name)).flatMap(b=>b.rim.map(r=>'M'+r.map(([x,z])=>(x-x0)+','+(z-z0)).join(' ')+'Z')).join(''));
 svg.append(path);
 // Only an explicitly bounded site or mounted crossing supplies a walk overlay.
 // Reuse the compact painter in its own metre frame, once per mount.
 let walk;
 if(bounds){
  const [left,top,width,height]=bounds;
  rx=Math.max(rx,x0-left,left+width-x0);
  rz=Math.max(rz,z0-top,top+height-z0);
 }
 return (cx,cy,scale,w,h)=>{
  const u=(origin[0]-cx-Math.round(origin[0]-cx))*scale,v=(origin[1]-cy)*scale,s=unit*scale;
  const show=scale>=256*2**16&&Math.abs(u)<w/2+rx*s&&Math.abs(v)<h/2+rz*s;
  path.style.display=show?'':'none';
  if(show)path.setAttribute('transform','translate('+(w/2+u)+' '+(h/2+v)+') scale('+s+')');
  if(!bounds)return;
  const detail=show&&s>=1.25;
  if(detail&&!walk){
   const [left,top,width,height]=bounds;
   const canvas=document.createElement('canvas');
   canvas.width=4*width;canvas.height=4*height;
   canvas.style.cssText='display:block;width:100%;height:100%;pointer-events:none';
   const ctx=canvas.getContext('2d');
   if(!ctx)return;
   ctx.setTransform(4,0,0,4,-4*left,-4*top);
   buildings.walkMap(ctx);
   walk=document.createElementNS(svg.namespaceURI,'foreignObject');
   walk.setAttribute('x',left-x0);walk.setAttribute('y',top-z0);
   walk.setAttribute('width',width);walk.setAttribute('height',height);
   walk.style.cssText='pointer-events:none;opacity:.84';
   walk.append(canvas);svg.append(walk);
  }
  if(walk){
   walk.style.display=detail?'':'none';
   if(detail)walk.setAttribute('transform',path.getAttribute('transform'));
  }
 };
}
