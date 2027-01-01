// EFTO-4419. Shattuck west. Match EFTO-4234's built shells and openings.
// 2150 Showcase/Colliers partial plans suggest perimeter suites and a
// central service core. All partitions, lifts, stairs and uses inferred.
// 2168 Colliers street photo only. 2190 existing low building, not proposal.
// Local metres along street south, then inward west. No tenant attribution.
const sites=[
 [34616118,14,.5,25,49,[4,12,20,27,35,43]],
 [655106601,3,5/12,29,25,[4,11,18]],
 [34616199,2,.9,23,63,[6,18,29,37,47,57]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [id,count,fraction,width,depth,cuts] of sites){
  const found=[]
  for(const cell of data.cells.values())for(const h of cell.houses)
   if(h.campusArt?.id==='shattuck-west-'+id)found.push(h)
  if(found.length!==1)continue
  const [h]=found
  if(h.hidden||h.interiorMap||h.interior||h.rooms?.length||h.entryId||h.plan||
     typeof h.reconstruction!=='function'||typeof h.campusArt.blockedAt!=='function')continue
  const r=h.rim[0].slice()
  if(r.reduce((sum,[x,z],k)=>sum+x*(r[(k+1)%r.length][1]-z),0)<0)r.reverse()
  const east=Math.max(...r.map(p=>p[0]))
  const k=r.findIndex(([x,z],n)=>{
   const [a,b]=r[(n+1)%r.length],l=Math.hypot(a-x,b-z)
   return l>19&&x>east-7&&(b-z)/l>.94
  })
  if(k<0)continue
  const [x,z]=r[k],[a,b]=r[(k+1)%r.length],len=Math.hypot(a-x,b-z)
  const u=(a-x)/len,v=(b-z)/len,yaw=Math.atan2(-v,u)
  const entrance=len*fraction,mid=count===2?13:entrance
  const bounds=[2,width],walls=[],rooms=[]
  const wall=(s,t,d,e)=>walls.push([s,t,d,e])
  // Open transverse foyer connects the offset corner entrance to the hall.
  for(const side of [-1,1]){
   const edge=side<0?bounds[0]:bounds[1],inner=mid+side*2
   const lo=Math.min(edge,inner),hi=Math.max(edge,inner)
   cuts.forEach((d,n)=>{
    if(!n)return
    const start=cuts[n-1],door=(start+d)/2
    const use=n===cuts.length-1&&side<0?'Bathroom':n===2&&side>0?'Meeting room':'Office'
    rooms.push({bounds:[lo,hi,start,d],door:[inner,door],use})
    if(n===1)wall(lo,hi,start,start)
    wall(lo,hi,d,d)
    wall(inner,inner,start,door-.85)
    wall(inner,inner,door+.85,d)
    wall(edge,edge,start,d)
   })
  }
  const rear=cuts.at(-1)+1.8,stairs=[mid-3.74,rear+.55],lift=[mid+3,rear+.8]
  const deck=count===14?7.3:4.1,low=count===14?2:1
  const y=n=>n<=low?n*deck/low:deck+(n-low)*(h.height-deck-.36)/(count-low)
  const floors=Array.from({length:count},(_,n)=>({
   level:n+1,elevation:y(n),rise:y(n+1)-y(n),stairs,lift,
   hall:[[entrance,2],[mid,2],[mid,rear+.4]],
   rooms:rooms.map(room=>({...room,use:!n&&room.bounds[2]===cuts[0]?
    (count===14?'Reception':'Shop'):room.use}))
  }))
  const shell=h.reconstruction,outer=h.campusArt.blockedAt
  h.interiorMap={origin:[x,z],axis:[u,v],inferred:true,floors}
  h.campusArt={...h.campusArt,blockedAt(X,Z){
   if(outer(X,Z))return true
   const s=(X-x)*u+(Z-z)*v,d=(Z-z)*u-(X-x)*v
   return walls.some(([l,r,t,b])=>s>l-.13&&s<r+.13&&d>t-.13&&d<b+.13)
  }}
  h.reconstruction=(building,ctx)=>{
   shell(building,ctx)
   const door=building.doors?.find(d=>d.primary&&Math.hypot(d.x-x-u*entrance,d.z-z-v*entrance)<.35)
   if(door&&!door.campusRoom&&!door.stock&&!door.booked&&!door.listing){
    const name=({34616118:'2150',655106601:'2168',34616199:'2190'})[id]+' Shattuck'
    Object.assign(door,{y:building.base,side:'Shattuck Avenue',doorType:'hinged',
     campusRoom:{name,depth:rear+4.8,half:Math.max(entrance-1.6,width-entrance),ceiling:floors[0].rise,
      async create(origin,floor,site,angle){
       const [T,{installLifts},{box,createStore,createSolids}]=await Promise.all([
        import('three'),import('../libraryLifts.js'),import('../../../../mechanics/climb/solids.js')])
       return connect({T,installLifts,box,createStore,createSolids,origin,floor,site,angle,
        floors,walls,entrance,width,mid,rear,name,id})
      }}})
   }
   for(const f of floors){
    const {rise}=f
    const put=(s,d,y,w,l,t,c)=>ctx.box(x+s*u-d*v,building.base+f.elevation+y,z+s*v+d*u,w,l,t,yaw,c)
    const slab=(l,r,t,b,c)=>put((l+r)/2,(t+b)/2,-.075,r-l,.15,b-t,c)
    slab(1.6,Math.max(width,entrance+1.1),.15,rear,'#c8b7a3')
    slab(mid-1.6,mid+1.5,rear,rear+.8,'#aba99f')
    slab(mid+1.5,mid+4.5,rear,rear+.8,'#aba99f')
    slab(mid-4.6,mid-1.6,rear,f.level===1?rear+4.75:rear+.5,'#aba99f')
    for(const [l,r,t,b] of walls)
     put((l+r)/2,(t+b)/2,rise/2,r-l+.12,rise,b-t+.12,'#e2ddd3')
    for(const {door:[s,d],bounds:[l,r,t,b],use} of f.rooms){
     put(s,d,(rise+2.3)/2,.13,rise-2.3,1.7,'#82664d')
     if(use==='Bathroom'){
      put(l+1,t+1,.42,1.1,.84,.56,'#ebf2ef')
      put(l+1,b-1,.24,.55,.48,.72,'#ebf2ef')
     }
    }
    if(f.level<count){
     for(let m=0;m<10;m++)for(const back of [false,true]){
      const step=back?19-m:m
      put(mid-(back?2.32:3.74),rear+.65+m*.3,(step+1)*rise/20-.06,1.4,.12,.31,'#92775d')
     }
     for(const s of [mid-4.48,mid-1.57,mid-3.03]){
      const outer=s!==mid-3.03
      put(s,rear+2,rise/2,.08,outer?rise:rise*.92,3,'#726453')
     }
     put(mid-3.03,rear+4.1,rise/2-.06,2.82,.12,1.2,'#92775d')
    }
   }
  }
 }
}

// Door frame matches interiorPilot: -u inward, v along the frontage.
function connect({T,installLifts,box,createStore,createSolids,origin,floor,site,angle,
 floors,walls,entrance,width,mid,rear,name,id}){
 const group=new T.Group(),store=createStore(),base=origin.y+floor
 const [x,z]=site(0),rotation=angle-Math.PI/2
 group.position.set(origin.x+x,base,origin.z+z)
 group.rotation.y=rotation
 group.name='Interior'
 const flags={estimated:true,inferred:true,trainingEligible:false}
 Object.assign(group.userData,flags)
 const bank=mid+3-entrance,landing=rear+.8,building='shattuck-west-'+id
 const plans=floors.map(f=>{
  const rooms=f.rooms.map(({bounds:[l,r,t,b],use})=>({
   x:l-entrance,z:t,w:r-l,d:b-t,name:use,kind:'room'}))
  rooms.push({x:bank-1.5,z:landing,w:3,d:2.55,name:'Lift',kind:'lift'},
   {x:mid-4.5-entrance,z:rear+.5,w:2.95,d:4.2,name:'Stairs',kind:'stairs'})
  const doors=f.rooms.map(({door:[s,d]})=>[s-entrance,d,0,1.7])
  if(f.level===1)doors.push([0,0,2.08,0])
  doors.push([bank,landing,1.56,0])
  const features=[{kind:'lift',name:'Lift',x:bank,z:landing,estimated:true,
   to:floors.filter(g=>g!==f).map(g=>'F'+g.level)}]
  for(const dir of [-1,1])if(floors[f.level-1+dir])
   features.push({kind:'stairs',name:dir>0?'Up':'Down',estimated:true,
    x:mid-entrance-(dir>0?3.74:2.32),z:rear+.5,to:['F'+(f.level+dir)]})
  return {...flags,building,id:'F'+f.level,y:f.elevation,rooms,doors,features,furniture:[]}
 })
 // Block the nonexistent down flight at street level and up flight at the top.
 solid(mid-2.32-entrance,0,rear+.5,1.4,2.35,.1)
 solid(mid-3.74-entrance,floors.at(-1).elevation,rear+.5,1.4,2.35,.1)
 const top=floors.at(-1).elevation+floors.at(-1).rise
 function solid(s,y,d,w,h,t){
  const [a,b]=site(-d,s)
  return store.add(box(origin.x+a,origin.z+b,w/2,t/2,rotation,base+y,base+y+h,'smooth',{noGrip:true}))
 }
 for(const [l,r,t,b] of walls)solid((l+r)/2-entrance,0,(t+b)/2,r-l+.12,top,b-t+.12)
 const right=Math.max(width,entrance+1.1)
 for(const s of [1.6,right])solid(s-entrance,0,rear/2,.12,top,rear)
 for(const [l,r] of [[1.6,entrance-1.04],[entrance+1.04,right]])
  if(r>l)solid((l+r)/2-entrance,0,.08,r-l,top,.12)
 solid(0,floors[0].rise,.08,2.08,top-floors[0].rise,.12)
 for(const s of [mid-4.48,mid-1.57,mid-3.03])solid(s-entrance,0,rear+2,.08,top,3)
 solid(mid-3-entrance,0,rear+4.75,3,top,.12)
 const parts=[]
 function part(s,y,d,w,h,t,color){
  if(h>0)parts.push([s,y,d,w,h,t,color])
 }
 function wall(s,y,d,w,h,t,color){
  h=Math.min(h,top-y)
  if(h>0){part(s,y+h/2,d,w,h,t,color);solid(s,y,d,w,h,t)}
 }
 const lifts=installLifts({T,root:group,wall,box:part,zone(){},base,plans,
  liftBanks:[{id:'A',name,levels:plans.map(p=>p.id),xs:[bank],z:landing,dir:-1,speed:2.4}]})
 lifts.bind((s,d)=>solid(s,-.2,d,1.56,top+.2,.14))
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.82}),parts.length)
 const pose=new T.Object3D()
 parts.forEach(([s,y,d,w,h,t,color],i)=>{
  pose.position.set(s,y,d);pose.scale.set(w,h,t);pose.updateMatrix()
  mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,new T.Color(color))
 })
 group.add(mesh)
 const nearest=y=>plans.reduce((a,b)=>Math.abs(a.y-y)<=Math.abs(b.y-y)?a:b)
 function support(s,d,y){
  const car=lifts.surface(s,d,null,y)
  if(car!=null)return car
  const offset=s+entrance-mid
  if(offset< -1.55&&offset> -4.5&&d>=rear+.5){
   const run=Math.max(0,Math.min(.5,(d-rear-.5)/6))
   const t=offset< -3.03?run:1-run
   return floors.slice(0,-1).map(f=>f.elevation+f.rise*t)
    .reduce((a,b)=>Math.abs(a-y)<=Math.abs(b-y)?a:b)
  }
  return nearest(y).y
 }
 return {group,store,floor,sweepEntry:true,totalHeight:top,solids:createSolids([store]),
  contains(u,v){
   const s=v+entrance,d=-u
   return d>=0&&(d<=rear?s>=1.6&&s<=right:
    s>=mid-4.5&&s<=mid+4.5&&d<=rear+(s<mid-1.55?4.75:s>mid+1.5?3.35:.8))
  },
  track(u,v,y,within){lifts.tick(v,-u,y-base,within)},
  floorAt(u,v,y){return floor+support(v,-u,y-base)},
  mapAt(u,v,y){
   const p=lifts.ridingFrom(v,-u)??nearest(y-base)
   const room=p.rooms.find(r=>v>=r.x&&v<=r.x+r.w&&-u>=r.z&&-u<=r.z+r.d)
   return {...flags,building,name,plans,id:p.id,x:v,z:-u,y:y-base,outline:true,
    room:room?.name??'Hall',liftStops:lifts.stops}
  },
  dispose(){
   lifts.dispose();group.removeFromParent();store.clear()
   mesh.geometry.dispose();mesh.material.dispose();mesh.dispose()
  }}
}