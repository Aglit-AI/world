// Optional traced room, outer contour followed by floor voids. The bounding
// rectangle remains the spatial index, never the walkable area of a void.
export function roomContains(r,x,z){
 if(!(x>=r.x&&z>=r.z&&x<=r.x+r.w&&z<=r.z+r.d))return false
 if(!r.visitRings)return true
 let inside=false
 for(const ring of r.visitRings)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [a,b]=ring[i],[u,v]=ring[j]
  if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside
 }
 return inside
}

// Bounded walkable components in metres. Only constructed floors and
// registered two-way connections participate. Never infer an exit from a name.
// Keep synchronous clients compatible. The indoor map consumes this same
// traversal in small cancellable slices, including on the first selection.
export function checkAccess(site){
 const work=components(site)
 for(;;){const next=work.next();if(next.done)return next.value}
}
export async function checkAccessAsync(site,signal){
 const work=components(site)
 for(;;){
  if(signal?.aborted)return
  const until=performance.now()+4
  do{
   const next=work.next()
   if(next.done)return next.value
  }while(performance.now()<until)
  if(globalThis.scheduler?.yield)await globalThis.scheduler.yield()
  else await new Promise(resolve=>setTimeout(resolve,0))
 }
}

// A short, straight change of grade can lie wholly on one plan. It
// contributes no graph edge. After the public flood, check the actual
// walk surface from upper to lower landing, including the intervening
// stair band. A walkable detour around a blocked flight is insufficient.
function* checkFlight(site,{f,rooms,nearest},p,reached){
 const {upper,lower}=p.sameFloorFlight
 const landing=a=>a?.floor===f.id&&Number.isFinite(a.x)&&Number.isFinite(a.z)&&
   rooms.some(r=>r.kind!=='stairs'&&roomContains(r,a.x,a.z))
 if(!landing(upper)||!landing(lower)||p.x!==lower.x||p.z!==lower.z||
    !Number.isInteger(p.steps)||p.steps<1||p.steps>32||
    !site.obstacles?.length||typeof site.flightHeight!=='function')return false
 const dx=lower.x-upper.x,dz=lower.z-upper.z,d=Math.hypot(dx,dz)
 if(!(d>.64&&d<=16))return false
 const n=Math.ceil(d/.08)
 let node,prev,steps=0
 for(let i=0;i<=n;i++){
  if(i%8===0)yield
  const x=upper.x+dx*i/n,z=upper.z+dz*i/n
  const cell=nearest(x,z,.23)
  if(!cell||!reached.has(cell.node)||(node&&node!==cell.node))return false
  node=cell.node
  const y=site.flightHeight(f,x,z)
  if(!Number.isFinite(y))return false
  const band=rooms.some(r=>r.kind==='stairs'&&roomContains(r,x,z))
  if(!band&&!rooms.some(r=>roomContains(r,x,z)))return false
  if(i){
   const drop=prev-y
   if(Math.abs(drop)>.002){
    if(drop<.04||drop>.23||!band||i*d/n<.32||(n-i)*d/n<.32)return false
    steps++
   }
  }
  prev=y
  // Check at the local height as well as the nominal plan height.
  let k=0
  for(const [u,b,v,w,h,t] of site.obstacles){
   if(++k%512===0)yield
   if(b+h>y+.13&&b<y+1.85&&Math.abs(x-u)<=w/2+.32&&Math.abs(z-v)<=t/2+.32)return false
  }
 }
 return steps===p.steps
}

function* components(site){
 const flights=[],verifiedFlights=new Set()
 const issues=[],levels=new Map(),edges=new Map(),reached=new Set(),q=[]
 // The 480k cap is per raster. Retain at most 4 MiB of positive
 // component labels plus one working raster and one shared flood queue.
 let remaining=4*1024*1024,front=new Int32Array(0),entry=false
 const incomplete=id=>({issues,unchecked:id,landing(){}})
 const enqueue=n=>{if(n&&!reached.has(n)){reached.add(n);q.push(n)}}
 for(const f of site.plans){
  const rooms=f.rooms.filter(r=>!r.planOnly),key=String(f.id)
  if(f.planOnly||!rooms.length){issues.push(key+' · unbuilt floor');continue}
  const m=.32,left=Math.min(...rooms.map(r=>r.x))-m,top=Math.min(...rooms.map(r=>r.z))-m
  const W=3+Math.ceil((Math.max(...rooms.map(r=>r.x+r.w))-left)/m)
  const H=3+Math.ceil((Math.max(...rooms.map(r=>r.z+r.d))-top)/m)
  const n=W*H
  if(!Number.isSafeInteger(n)||W<1||H<1||n>480000||n>remaining)return incomplete(key)
  let a=new Int32Array(n)
  if(front.length<n)front=new Int32Array(n)
  function* rect(x,z,w,d,fn){
   const endX=Math.min(W-2,Math.floor((x+w-left)/m)),endZ=Math.min(H-2,Math.floor((z+d-top)/m))
   let work=0
   for(let j=Math.max(1,Math.ceil((z-top)/m));j<=endZ;j++)
    for(let i=Math.max(1,Math.ceil((x-left)/m));i<=endX;i++){
     fn(j*W+i,left+i*m,top+j*m)
     if(++work===1024){work=0;yield}
    }
  }
  for(const r of rooms)yield* rect(r.x,r.z,r.w,r.d,(i,x,z)=>{if(!r.visitRings||roomContains(r,x,z))a[i]=-1})
  let checks=0
  for(const [x,y,z,w,h,d] of site.obstacles||[]){
   if(++checks%512===0)yield
   if(y+h<=(f.y||0)+.13||y>=(f.y||0)+1.85)continue
   yield* rect(x-w/2-.32,z-d/2-.32,w+.64,d+.64,i=>a[i]=0)
  }
  let component=0
  const directions=[-1,1,W,-W]
  for(let i=0;i<n;i++){
   if((i&4095)===4095)yield
   if(a[i]!==-1)continue
   let tail=1;front[0]=i;a[i]=++component
   for(let head=0;head<tail;head++){
    if((head&2047)===2047)yield
    for(const delta of directions){
     const k=front[head]+delta
     if(a[k]===-1){a[k]=component;front[tail++]=k}
    }
   }
  }
  // Zero means blocked. All -1 cells have now been labelled, so narrowing
  // the array is lossless even for rooms with separate islands or voids.
  const bytes=component<=255?1:component<=65535?2:4
  if(n*bytes>remaining)return incomplete(key)
  remaining-=n*bytes
  if(bytes===1)a=new Uint8Array(a)
  if(bytes===2)a=new Uint16Array(a)
  const node=i=>a[i]>0?key+'/'+a[i]:null
  function nearest(x,z,r=1.25,accept=()=>true){
   let best=null,limit=r*r
   // The largest radius is 2.2 m (at most 14 by 14 cells).
   const scan=rect(x-r,z-r,r*2,r*2,(i,X,Z)=>{
    const dist=(X-x)**2+(Z-z)**2
    if(dist<limit&&a[i]>0&&accept(node(i),X,Z)){best={x:X,z:Z,node:node(i)};limit=dist}
   })
   while(!scan.next().done){}
   return best
  }
  levels.set(f.id,{f,rooms,rect,node,nearest})
  yield
 }
 front=null
 const stops=site.liftStops?.()||[]
 for(const {f,nearest} of levels.values())for(const p of f.features||[]){
  if(p.planOnly||p.emergencyOnly)continue
  yield
  const from=nearest(p.x,p.z)?.node
  if(p.publicEntry||p.kind==='entrance'||p.kind==='exit'&&p.outdoors){
   if(from){enqueue(from);entry=true}
  }
  if(!['stairs','lift','elevator'].includes(p.kind))continue
  if(p.kind==='stairs'&&p.sameFloorFlight&&!p.connectionId&&Array.isArray(p.to)&&!p.to.length)
   flights.push([f,p])
  else if(!p.to?.length)issues.push(f.id+' · no destination '+p.id)
  if(!from){issues.push(f.id+' · blocked '+p.id);continue}
  for(const id of p.to||[]){
   const other=levels.get(id),back=other?.f.features?.find(t=>t.kind===p.kind&&!t.planOnly&&t.to?.includes(f.id)&&
    (t.id===p.id||p.kind==='stairs'&&t.connectionId&&t.connectionId===p.connectionId))
   const dest=back&&other.nearest(back.x,back.z)?.node
   if(!dest){issues.push(f.id+' · missing return '+p.id+' to '+id);continue}
   if(p.kind!=='stairs'&&!stops.some(s=>s.floor===f.id&&s.id===p.id&&s.mounted&&s.gate&&s.levels.includes(id)))continue
   if(!edges.has(from))edges.set(from,[])
   edges.get(from).push(dest)
  }
 }
 if(!entry)issues.push('No registered public entry')
 for(let i=0;i<q.length;i++)for(const to of edges.get(q[i])||[])enqueue(to)
 for(const [f,p] of flights){
  if(yield* checkFlight(site,levels.get(f.id),p,reached))verifiedFlights.add(p)
  else issues.push(f.id+' · no destination '+p.id+' · same-floor route unverified')
 }
 for(const {f,rooms,rect,node} of levels.values())for(const r of rooms){
  let found=false
  yield* rect(r.x,r.z,r.w,r.d,(i,x,z)=>{if(!found&&reached.has(node(i))&&(!r.visitRings||roomContains(r,x,z)))found=true})
  if(!found)issues.push(f.id+' · unreachable '+(r.name||r.kind||'room'))
 }
 for(const {f,nearest} of levels.values()){
  yield
  for(const p of f.features||[]){
   if(p.planOnly||p.emergencyOnly)continue
   if(!nearest(p.x,p.z,1.5,n=>reached.has(n)))issues.push(f.id+' · no public approach to '+(p.name||p.id||p.kind))
  }
  for(const [x,z,w,d] of f.doors||[]){
   if(!Number.isFinite(x+z+w+d)){issues.push(f.id+' · malformed door');continue}
   if(Math.max(w,d)<.8||!nearest(x,z,.6,n=>reached.has(n)))issues.push(f.id+' · check doorway at '+x.toFixed(1)+', '+z.toFixed(1))
  }
 }
 if(!site.obstacles)issues.push('Missing collision evidence')
 return {issues,verifiedFlights,landing(f,p,accept){
  if(!entry||p.planOnly||p.emergencyOnly||!site.obstacles)return
  return levels.get(f.id)?.nearest(p.x,p.z,2.2,(id,x,z)=>reached.has(id)&&accept(x,z))
 }}
}
