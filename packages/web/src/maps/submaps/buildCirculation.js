// Plan metres. Room adapters provide their normal slab, wall and collision
// builders. No separate coordinate layer or second set of stair elevations.
export function buildCirculation(plans,{slab,wall,covered=()=>false,trim=()=>{}}){
 const made=[],issues=[],floors=new Map(plans.map(f=>[f.id,f]))
 for(const f of plans){
  if(f.planOnly)continue
  for(const r of f.rooms||[]){
   if(!['hall','hallway','corridor','passage'].includes(r.kind)||r.planOnly||covered(f,r))continue
   if(![f.y,r.x,r.z,r.w,r.d].every(Number.isFinite)||Math.min(r.w,r.d)<.9){
    issues.push(f.id+' · missing corridor dimensions');continue
   }
   slab(r.x+r.w/2,f.y,r.z+r.d/2,r.w,r.d)
   // Only documented solid lengths. Never close a side across an entrance.
   for(const [x,z,w,d,h] of r.wallSegments||[])wall(x,f.y,z,w,h,d)
   made.push({id:f.id,x:r.x,z:r.z,w:r.w,d:r.d,y:f.y})
  }
  for(const p of f.features||[]){
   if(p.kind!=='stairs'||p.planOnly||covered(f,p))continue
   for(const id of p.to||[]){
    const top=floors.get(id)
    if(!top||top.planOnly){issues.push(f.id+' · absent landing '+id);continue}
    if(top.y<f.y)continue
    const flight=p.flights?.find(a=>a.to===id)
    const runs=flight?.runs,branches=flight?.branches||[]
    const routes=[runs,...branches.map(b=>[...(runs||[]).slice(0,b.after),...b.runs])]
    // [startX,startZ,endX,endZ,width,rise,stepCount?]. Flat turns use landings.
    if(!runs?.length||!top.features?.some(q=>q.kind==='stairs'&&q.to?.includes(f.id))||
       !routes.every(route=>route.every(([x,z,X,Z,w,h,n])=>[x,z,X,Z,w,h].every(Number.isFinite)&&
        (x===X)!==(z===Z)&&w>=.9&&h>0&&h<=15&&
        (n==null||Number.isInteger(n)&&n>0&&n<=96))&&
       Math.abs(f.y+route.reduce((s,r)=>s+r[5],0)-top.y)<=.025)){
     issues.push(f.id+' · check stair run and return to '+id);continue
    }
    for(const [index,route] of routes.entries()){
     const start=index?branches[index-1].after:0
     let y=f.y+route.slice(0,start).reduce((s,r)=>s+r[5],0)
     for(const [x,z,X,Z,w,h,count] of route.slice(start)){
     const n=count??Math.ceil(h/.17),dx=X-x,dz=Z-z
     for(let i=0;i<n;i++){
      const t=(i+.5)/n,a=x+t*dx,b=z+t*dz,c=y+h*(i+1)/n
      slab(a,c,b,dx?Math.abs(dx)/n+.005:w,dz?Math.abs(dz)/n+.005:w)
      trim(a,c,b,dx,dz,p)
     }
     made.push({id:f.id,to:id,x,z,y,dx,dz,w,h})
     y+=h
     }
    }
   }
  }
 }
 function surface(x,z,feet){
  let best,dist=Infinity
  for(const m of made){
   let y=m.y
   if(m.dx!=null){
    const t=m.dx?(x-m.x)/m.dx:(z-m.z)/m.dz
    if(t<0||t>1||Math.abs(m.dx?z-m.z:x-m.x)>m.w/2)continue
    y+=t*m.h
   }else if(x<m.x||x>m.x+m.w||z<m.z||z>m.z+m.d)continue
   const delta=Math.abs(feet-y)
   if(delta<dist&&delta<1.5){best=y;dist=delta}
  }
  return best
 }
 return {surface,made,issues}
}
