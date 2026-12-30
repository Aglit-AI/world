// Private localhost preview. Frozen original geometry.predict → rebuild.make_shape.
// East/up/south metres. Registered Google WTW output only.
import {G} from '../../../core.js';

function requireShape(ok){if(!ok)throw Error('Invalid registered building geometry')}
async function decode(tile){
  const {n,count,base,rotation:[a,b,c,d]}=tile;
  requireShape(n>0&&n<=4096&&count>0&&count<=2048&&Number.isFinite(base)&&
    Math.abs(a*d-b*c-1)<1e-5&&Math.abs(a-d)+Math.abs(b+c)<1e-5);
  const bytes=Uint8Array.from(atob(tile.data),ch=>ch.charCodeAt(0));
  requireShape(bytes.length===tile.bytes&&bytes.length<=32768);
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  requireShape(Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')===tile.sha);
  const raw=new Uint8Array(4+6*n+6*count);
  const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
  let size=0;
  try{
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      requireShape(size+value.length<=raw.length);
      raw.set(value,size);size+=value.length;
    }
  }finally{await reader.cancel()}
  const v=new DataView(raw.buffer);
  requireShape(size===raw.length&&v.getUint32(0,true)===n);
  const points=[],faces=[];
  for(let i=0;i<n;i++){
    const k=4+i*6,x=v.getInt16(k,true)/10,y=v.getInt16(k+2,true)/10,z=v.getInt16(k+4,true)/10;
    requireShape(Math.abs(x)<=66&&Math.abs(z)<=66&&y>=-1&&y<600);
    points.push([a*x+b*z,y+base,c*x+d*z]);
  }
  for(let i=0;i<count;i++){
    const k=4+6*n+i*6;
    const p=points[v.getUint16(k,true)],q=points[v.getUint16(k+2,true)],r=points[v.getUint16(k+4,true)];
    requireShape(p&&q&&r);
    // Rebuild ground walls from the clipped perimeter. Keep raised steps.
    if(Math.min(p[1],q[1],r[1])<=base+.05)continue;
    faces.push({p,q,r,peak:Math.max(p[1],q[1],r[1])-base,left:Math.min(p[0],q[0],r[0]),right:Math.max(p[0],q[0],r[0]),
      near:Math.min(p[2],q[2],r[2]),far:Math.max(p[2],q[2],r[2])});
  }
  return faces;
}
function side(a,b,p){return (b[0]-a[0])*(p[2]-a[2])-(b[2]-a[2])*(p[0]-a[0])}
function clip(poly,a,b){
  const out=[];
  let p=poly.at(-1),u=side(a,b,p);
  for(const q of poly){
    const v=side(a,b,q);
    if((u<0)!==(v<0)){
      const t=u/(u-v);
      out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1]),p[2]+t*(q[2]-p[2])]);
    }
    if(v>=0)out.push(q);
    p=q;u=v;
  }
  return out;
}

// A neighbourhood component can span several parcels. Intersect it with
// the actual triangulated map footprint, preserving recesses and courtyards.
function crop(b,faces,ox,oz,scale){
  const points=b.rim.flat().map(([x,z])=>[(x-ox)/scale,0,(z-oz)/scale]);
  // Clip at the lot even if some of its vertices lie outside the capture.
  // Retain complete faces verbatim across internal triangulation seams.
  const pieces=new Map();

  const lift=b.lift||0,ends=lift?points.map(()=>false):null;
  let total=0,cover=0,height=0;
  for(let i=0;i<b.faces.length;i+=3){
    const a=points[b.faces[i]];
    let l=points[b.faces[i+1]],r=points[b.faces[i+2]];
    if(side(a,l,r)<0)[l,r]=[r,l];
    const area=side(a,l,r);
    if(area<1e-7)continue;
    total+=area;
    const x0=Math.min(a[0],l[0],r[0]),x1=Math.max(a[0],l[0],r[0]);
    const z0=Math.min(a[2],l[2],r[2]),z1=Math.max(a[2],l[2],r[2]);
    for(const f of faces){
      if(f.left>x1||f.right<x0||f.near>z1||f.far<z0)continue;
      // A tall neighbour must not invalidate the whole tile or leak
      // across a low parcel. Require corroborating mapped height.
      if(f.peak>120&&(b.height<=120||Math.abs(f.peak-b.height)>Math.max(12,b.height*.2)))continue;
      let poly=clip([f.p,f.q,f.r],a,l);
      if(poly.length<3)continue;
      poly=clip(poly,l,r);
      if(poly.length<3)continue;
      poly=clip(poly,r,a);
      for(let j=2;j<poly.length;j++){
        const p=poly[0],q=poly[j-1],t=poly[j],det=side(p,q,t);
        const h=Math.hypot((q[1]-p[1])*(t[2]-p[2])-(t[1]-p[1])*(q[2]-p[2]),
          (q[0]-p[0])*(t[1]-p[1])-(t[0]-p[0])*(q[1]-p[1]));
        if(Math.abs(det)+h<.001)continue;
        const roof=Math.abs(det)>Math.max(.001,h*.19);
        if(lift){
          // make_shape heights are relative to the ground datum. Only take
          // the roof at this span's mapped level, never the tower behind it.
          if(!roof||[p,q,t].some(v=>v[1]<lift+1||Math.abs(v[1]-b.height)>3.5))continue;
          for(let m=0;m<points.length;m++)if(!ends[m]){
            const corner=points[m];
            ends[m]=[p,q,t].some(v=>Math.hypot(v[0]-corner[0],v[2]-corner[2])<2);
          }
        }
        if(roof)cover+=Math.abs(det);
        let part=pieces.get(f);
        if(!part){

          pieces.set(f,part={area:0,verts:[]});
        }
        part.area+=Math.abs(det);
        if(det>0)part.verts.push(p,t,q);
        else part.verts.push(p,q,t);
        height=Math.max(height,p[1],q[1],t[1]);

      }
    }
  }
  if(!Number.isFinite(total+height+cover)||total<=0||cover<=0||height<=0)return;
  if(lift&&!ends.every(Boolean))return;
  // A neighbouring tower can span the entire smaller lot in plan.
  // A large disagreement alone is insufficient. Require independent
  // roof area inside the parcel rather than only shared, cut faces.
  let internal=0;
  const triangles=[];
  for(const [{p,q,r},{area,verts}] of pieces){
    const det=side(p,q,r);
    // A vertical step has zero projected area. Keep its clipped endpoints.
    const contained=area>.001&&Math.abs(area-Math.abs(det))<1e-7;
    if(contained)internal+=area;
    const whole=verts.length>3&&contained;
    const face=whole?(det>0?[p,r,q]:[p,q,r]):verts;
    for(const [x,y,z] of face)triangles.push(ox+x*scale,y-lift,oz+z*scale);

  }
  if(!lift&&height>Math.max(b.height+18,b.height*2.5)&&internal<cover*.2)return;
  // Overlapping projected faces can sum to more than the lot area
  // while leaving holes. Sweep missing patches in either case.
  const partial=!lift&&Math.abs(total-cover)>1e-5;
  return {triangles,partial,deck:b.height,coverage:cover/total,
    height:partial?Math.max(height,b.height):height-lift,originalShape:true};
}


// Split the existing roof along the measured boundary. The prediction
// and the remaining deck have disjoint interiors, even below the eave.
export function joinRoof(b,roof,tile,coat,tri,inside){
  if(!b.model.partial||!roof.edges?.length)return roof;
  let y=b.base+b.model.deck;
  const rim=[],outer=[],lines=[],sides=new Map();
  for(const ring of b.rim)for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
    if(len>.0001){
      const spans=[];
      sides.set(ring[i],spans);
      rim.push({x,z,u,v,dx,dz,len,parts:[],spans});
    }
  }
  const inLot=(x,z)=>inside(x,z,b.rim[0])&&!b.rim.slice(1).some(r=>inside(x,z,r));
  function outside(x,z,u,v,a,c,gap,spans){
    const edge=[x,z,u,v];
    edge.y0=a;edge.y1=c;edge.gap=gap;
    outer.push(edge);spans.push(edge);
    if(gap)lines.push(edge);
  }
  for(const e of roof.edges){
    const [x,z,u,v]=e;
    const r=rim.find(s=>Math.abs((x-s.x)*s.dz-(z-s.z)*s.dx)<.0001*s.len&&
      Math.abs((u-s.x)*s.dz-(v-s.z)*s.dx)<.0001*s.len&&
      ((x+u-2*s.x)*s.dx+(z+v-2*s.z)*s.dz)>=-.0001&&
      ((x+u-2*s.u)*s.dx+(z+v-2*s.v)*s.dz)<=.0001);
    if(r){
      const a=((x-r.x)*r.dx+(z-r.z)*r.dz)/(r.len*r.len);
      const c=((u-r.x)*r.dx+(v-r.z)*r.dz)/(r.len*r.len);
      r.parts.push([Math.min(a,c),Math.max(a,c)]);
      outside(x,z,u,v,e.y0,e.y1,false,r.spans);
      continue;
    }
    lines.push(e);
  }
  // Small uncovered strips can inherit a generic low map height. Raise
  // only if every interior seam is at least a storey above it. Preserve
  // a lower wing whenever even one edge reaches the mapped deck.
  if(b.model.originalShape && !b.lift && !b.part && !b.authored &&
     !b.campusArt && !b.tagged && b.model.coverage>=.90 && b.model.coverage<=1){
    let low=Infinity, length=0;
    for(const e of lines){
      low=Math.min(low,e.y0,e.y1);
      length+=Math.hypot(e[2]-e[0],e[3]-e[1]);
    }
    if(length>=2 && low>=y+3 && low<=b.base+b.model.height) y=low;
  }
  // One deck datum for the edge walls, deck triangles and landing queries.
  for(const e of lines){
    const [x,z,u,v]=e;
    const a=[x,e.y0,z],d=[u,e.y1,v],p=[x,y,z],q=[u,y,v];
    if((e.y0-y)*(e.y1-y)<0){
      const t=(y-e.y0)/(e.y1-e.y0),k=[x+t*(u-x),y,z+t*(v-z)];
      tri(a,k,p,coat);tri(k,d,q,coat);
    }else{
      if(Math.abs(e.y1-y)>.0001)tri(a,d,q,coat);
      if(Math.abs(e.y0-y)>.0001)tri(a,q,p,coat);
    }
  }
  for(const {x,z,dx,dz,len,parts,spans} of rim){
    let start=0;
    function gap(end){
      end=Math.min(1,end);
      if((end-start)*len>.0001)
        outside(x+start*dx,z+start*dz,x+end*dx,z+end*dz,y,y,true,spans);
    }
    for(const [from,to] of parts.sort((a,c)=>a[0]-c[0])){
      gap(from);start=Math.max(start,to);
    }
    gap(1);
  }
  // Sweep only the uncovered perimeter. The midpoint is used to classify
  // each exact trapezoid, never to approximate the source triangles.
  const events=new Map();
  function event(x){
    if(!events.has(x))events.set(x,{add:[],drop:[]});
    return events.get(x);
  }
  for(const line of lines){
    const lo=Math.min(line[0],line[2]),hi=Math.max(line[0],line[2]);
    if(hi-lo<1e-8)continue;
    event(lo).add.push(line);event(hi).drop.push(line);
  }
  const at=([x,z,u,v],s)=>z+(v-z)*(s-x)/(u-x);
  const active=new Set();
  let left;
  for(const right of [...events.keys()].sort((a,c)=>a-c)){
    if(right-left>1e-7){
      const mid=(left+right)/2;
      const ordered=[...active].sort((a,c)=>at(a,mid)-at(c,mid));
      for(let i=1;i<ordered.length;i++){
        const lo=ordered[i-1],hi=ordered[i],z=(at(lo,mid)+at(hi,mid))/2;
        if(!inLot(mid,z)||roof.footprint(mid,z))continue;
        const a=[left,y,at(lo,left)],c=[right,y,at(lo,right)];
        const d=[right,y,at(hi,right)],p=[left,y,at(hi,left)];
        if(p[2]-a[2]>1e-7)tri(a,p,d,tile,true);
        if(d[2]-c[2]>1e-7)tri(a,d,c,tile,true);
      }
    }
    const {add,drop}=events.get(right);
    for(const e of drop)active.delete(e);
    for(const e of add)active.add(e);
    left=right;
  }
  // The street layer keeps its original lot boundary and collision volume.
  // Only covered positions query the predicted landing surface.
  return {edges:outer,sides,covered:roof.footprint,
    height:(x,z)=>roof.footprint(x,z)?roof.height(x,z):y};
}

// Preserve flat shading and material breaks when indexing the dense WTW
// surfaces. One block owns these chunks and retires them with its scenery.
export function surfaceWriter(batch,color){
  const chunks=batch.wtw??=[];
  return (a,b,c,t,roof=false)=>{
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2];
    const vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,len=Math.hypot(x,y,z);
    if(!(len>1e-10))return;
    let mesh=chunks.at(-1);
    if(!mesh||mesh.index.length>=12288){
      mesh={v:[],c:[],normal:[],flags:[],index:[],ids:new Map()};
      chunks.push(mesh);
    }
    const {r,g,b:blue}=color(t);
    const normal=[x,y,z].map(n=>Math.round(n*32767/len));
    const key=normal.join(',')+'/'+t+'/'+Number(roof)+'/';
    for(const p of [a,b,c]){
      const id=key+p.join(',');
      let k=mesh.ids.get(id);
      if(k===undefined){
        k=mesh.v.length/3;mesh.ids.set(id,k);
        mesh.v.push(...p);mesh.c.push(r,g,blue);mesh.normal.push(...normal);
        mesh.flags.push(roof?1:0);
      }
      mesh.index.push(k);
    }
  };
}

export async function arrival(tile,frame,offset){
  const faces=await decode(tile);
  const cache=new WeakMap();
  return b=>{
    if(!b.faces?.length||b.faces.length%3||b.faces.length>768||
       !Number.isFinite(b.size+b.height)||b.size<=0||b.height<=0)return;
    const [ox,oz]=frame.position(tile.lat,tile.lon);
    if(Math.max(Math.abs(ox-b.x),Math.abs(oz-b.z))>67+(b.radius||0))return;
    const scale=frame.span*16384/(40075016.686*Math.cos(tile.lat*Math.PI/180));
    if(Math.abs(scale-1)>.003)return;
    const prior=cache.get(b.rim);
    if(prior&&prior.ox===ox&&prior.oz===oz&&prior.floor===b.height)return prior.model;
    const p=G.player?.pos;
    if(p&&(!b.lift||p.y-offset.y+2>=b.base)&&Math.hypot(p.x-offset.x-b.x,p.z-offset.z-b.z)<b.radius+2){
      const x=p.x-offset.x,z=p.z-offset.z;
      let inside=false;
      for(const ring of b.rim)for(let i=0;i<ring.length;i++){
        const [u,v]=ring[i],[a,c]=ring[(i+1)%ring.length],dx=a-u,dz=c-v;
        if((v>z)!==(c>z)&&x<u+(z-v)*dx/dz)inside=!inside;
        const t=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)));
        if(Math.hypot(x-u-t*dx,z-v-t*dz)<1.5)return false;
      }
      if(inside)return false;
    }
    const model=crop(b,faces,ox,oz,scale);
    cache.set(b.rim,{ox,oz,model,floor:b.height});
    return model;
  };
}

// A complete clipped roof can have dozens of tiny edges per street
// wall. Match them back to their original sides so missing materials
// use the ordinary continuous facade, including its doors and windows.
// Keep the projected boundary for collision. Reject split or overlapping
// spans, internal outlines, and shapes whose perimeter differs from the lot.
function fullSides(rings,edges){
  let count=0;
  for(const ring of rings)count+=ring.length;
  if(!count||count*edges.length>24000)return;
  const sides=new Map(),walls=[];
  for(const ring of rings)for(let i=0;i<ring.length;i++){
    const a=ring[i],[x,z]=a,[u,v]=ring[(i+1)%ring.length];
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
    if(len<.001)return;
    const spans=[];
    walls.push({x,z,ux:dx/len,uz:dz/len,len,spans,parts:[]});
    sides.set(a,spans);
  }
  const eps=.001;
  for(const e of edges){
    if(!Number.isFinite(e.y0+e.y1))return;
    const [x,z,u,v]=e;
    let matched=false;
    for(const w of walls){
      if(Math.abs((x-w.x)*w.uz-(z-w.z)*w.ux)>eps||
         Math.abs((u-w.x)*w.uz-(v-w.z)*w.ux)>eps)continue;
      const a=(x-w.x)*w.ux+(z-w.z)*w.uz,b=(u-w.x)*w.ux+(v-w.z)*w.uz;
      const lo=Math.min(a,b),hi=Math.max(a,b);
      if(lo< -eps||hi>w.len+eps)continue;
      w.parts.push([lo,hi]);w.spans.push(e);matched=true;break;
    }
    if(!matched)return;
  }
  for(const w of walls){
    let end=0;
    for(const [a,b] of w.parts.sort((a,b)=>a[0]-b[0])){
      if(Math.abs(a-end)>eps)return;
      end=b;
    }
    if(Math.abs(w.len-end)>eps)return;
  }
  return sides;
}

// The same projected edges supply the exterior skin and the climb store.
export function exterior(b,roof,coat,frame,quad,box,tri,batches){
  if(!roof.edges?.length||!(roof.footprint||roof.covered))throw Error('Missing shape boundary');
  if(b.lift){
    // Use the same clipped roof projection for the soffit. Leave the
    // mapped passage open and omit ground-floor residential decoration.
    const t=b.model.triangles,point=i=>[t[i],b.base,t[i+2]];
    for(let i=0;i<t.length;i+=9)tri(point(i),point(i+6),point(i+3),frame);
    for(const [x,z,u,v] of roof.edges){
      quad([x,roof.height(x,z),z],[u,roof.height(u,v),v],[u,b.base,v],[x,b.base,z],frame);
    }
    return;
  }
  if(!roof.sides&&!b.model.partial)roof.sides=fullSides(b.rim,roof.edges);
  // Both partial and fully matched roofs share the street perimeter. The district
  // renderer draws its normal facade on every span without a WTW chart.
  if(roof.sides){
    if(!b.model.observed)return 0;
    let count=0;
    for(const e of roof.edges){
      if(b.model.observed(batches,e[0],e.y0,e[1],e[2],e.y1,e[3])){
        e.painted=true;count++;
      }
    }
    return count;
  }
  let bays=0,mapped=0;
  for(const edge of roof.edges){
    const [x,z,u,v]=edge;
    const y=edge.y0??roof.height(x,z),h=edge.y1??roof.height(u,v),dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
    if(!Number.isFinite(y+h+len))throw Error('Invalid shape edge');
    if(len<.001)continue;
    if(b.model.observed?.(batches,x,y,z,u,h,v)){mapped++;continue}
    quad([x,y,z],[u,h,v],[u,b.base-5,v],[x,b.base-5,z],coat);
    if(len<2||bays>=64)continue;
    const yaw=-Math.atan2(dz,dx),cols=Math.min(12,Math.max(1,Math.round(len/3)));
    for(let level=b.base+(b.outlets?.length?5.35:2);level<Math.min(y,h)-.9&&bays<64;level+=3.35){
      for(let j=0;j<cols&&bays<64;j++,bays++){
        const t=(j+.5)/cols,w=Math.min(1.8,len/cols*.62);
        box(x+t*dx,level,z+t*dz,w,1.48,.14,yaw,'#384e60');
        box(x+t*dx,level-.8,z+t*dz,w+.18,.12,.26,yaw,frame);
      }
    }
  }
  return mapped;
}
