// EFTO-4296. OSM contributors via durantBuildings, aligned to EFTO-4251.
// Search "2415 2419 Durant Berkeley floor plans" (Berkeley Group, Zumper,
// Redfin listing snippets). Unit types only. All subdivisions and stairs inferred.
import {box as contact,createStore} from '../../../../mechanics/climb/solids.js'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const cells=[...data.cells.values()]
 for(const way of [431330561,431330573]){
  const id='durant-west-'+way,apt=way===431330561
  const matches=new Set(cells.flatMap(c=>c.houses).filter(h=>h.campusArt?.id===id))
  if(matches.size!==1)continue
  const [host]=matches, orig=host.campusArt
  if(!host.reconstruction||!orig.blockedAt||orig.mapAt||orig.interior||orig.door||host.plan||host.hidden||host.doors?.length)continue
  const ring=host.rim[0], corner=apt?frame.position(37.8677338,-122.2605064):frame.position(37.8677667,-122.2606737)
  const k=ring.findIndex(([u,v])=>Math.hypot(u-corner[0],v-corner[1])<.8)
  if(k<0)continue
  const [X,Z]=ring[k],[U,V]=ring[(k+ring.length-1)%ring.length]
  const W=Math.hypot(U-X,V-Z),c=(U-X)/W,s=(V-Z)/W,yaw=-Math.atan2(s,c)
  const world=(x,z)=>[X+c*x+s*z,Z+s*x-c*z]
  const local=(u,v)=>[(u-X)*c+(v-Z)*s,(u-X)*s-(v-Z)*c]
  const rim=ring.map(p=>local(...p)),D=Math.max(...rim.map(p=>p[1]))
  if(Math.abs(W-(apt?22:10.1))>.6||Math.abs(D-(apt?34.8:16.5))>.65)continue
  const art={...orig},name=(apt?'2419':'2415')+' Durant · inferred',h={...host,campusArt:art,name}
  const mid=W*(apt?.5:.82),gaps=[[mid,apt?2.04:1.54]]
  if(apt)gaps.push([(.48+W*.135)/2,W*.135-.48])
  const entries=gaps.map(([a,length],n)=>{
   const [x,z]=world(a,.94)
   return {x,z,length,id:id+'/street/'+n,primary:!n,thresholdDepth:1.1,normal:yaw,glazedEntry:true}
  })
  art.door=entries[0];art.entryId=art.door.id
  const parts=[],plans=[],rise=apt?3.22:3.42,N=apt?4:2
  const sx=apt?7.4:1.45,start=apt?14:4,end=start+5.8
  for(let n=0;n<N;n++){
   const y=n*rise,rooms=[],doors=[],features=[],windows=[]
   const put=(x,z,w,d,t,color='#ecdfc9',kind='wall',lo=y)=>{if(w>0&&d>0)parts.push([x,lo,z,w,t,d,color,kind])}
   const room=(label,kind,l,r,a,b)=>rooms.push({id:id+'/'+n+'/'+rooms.length,name:label+' · inferred',kind,x:l,z:a,w:r-l,d:b-a})
   function slab(l,r,a,b){put((l+r)/2,(a+b)/2,r-l,b-a,.12,'#bb9268','floor',y-.12)}
   const bands=apt?[[.32,W-.32,.32,10.9],[5.4,16.3,10.9,27.55],[.8,W-.32,27.55,D-.35]]:[[.32,W-.32,.32,D-.35]]
   if(!n)for(const [x,w] of gaps)doors.push([x,0,w,0])
   for(const [l,r,a,b] of bands){
    if(start>=a&&end<=b){
     slab(l,r,a,start);slab(l,sx-.85,start,end);slab(sx+.85,r,start,end);slab(l,r,end,b)
     if(!n)slab(sx-.85,sx+.85,start,end)
    }else slab(l,r,a,b)
   }
   if(n<N-1)for(let j=0;j<20;j++)put(sx,start+(j+.5)*.29,1.68,.29,(j+1)*rise/20,'#956649','step')
   room('Stair','stairs',sx-.85,sx+.85,start,end)
   for(const dir of [-1,1])if(n+dir>=0&&n+dir<N)
    features.push({id:id+'/stair/'+n+'/'+dir,name:dir>0?'Up':'Down',kind:'stairs',x:sx,z:dir>0?start-.65:end+.65,to:[String(n+1+dir)]})
   for(const x of [sx-.9,sx+.9])put(x,(start+end)/2,.09,end-start,rise-.12,'#c2a584')
   function wing(l,r,a,b,side,labels){
    const wall=side<0?r:l,outer=side<0?l:r
    for(const [m,label] of labels.entries()){
     const depth=(b-a)/labels.length,A=a+m*depth,B=A+depth,z=(A+B)/2
     room(label,label==='Bath'?'bathroom':'room',l,r,A,B)
     if(m||a>1)put((l+r)/2,A,r-l,.11,rise-.12)
     if(m===labels.length-1&&b<D-1)put((l+r)/2,b,r-l,.11,rise-.12)
     for(const sign of [-1,1])put(wall,z+sign*(depth+1.42)/4,.12,(depth-1.42)/2,rise-.12)
     doors.push([wall,z,0,1.42])
     put(wall,z,.12,1.42,rise-2.42,'#b4946a','lintel',y+2.3)
     const x=outer-side*1.25
     if(label==='Bath'){
      put(x,z-.55,.55,.72,.44,'#f4efe7','fixture')
      put(x,z+.6,.68,.46,.83,'#a7c2bd','fixture')
     }else if(label.startsWith('Bed')){
      put(x,z,1.46,2,.45,'#698b92','fixture')
      put(x,z-.7,1.28,.46,.12,'#f8f1de','fixture',y+.45)
     }else{
      put(x,z,.8,1.86,.78,'#9c634b','fixture')
      put(x,z,.86,1.92,.07,'#d7c8a7','fixture',y+.78)
     }
    }
   }
   if(apt){
    for(const side of [-1,1]){
     const l=side<0?.85:mid+1.24,r=side<0?mid-1.24:W-.5
     wing(l,r,!n?3:.55,10.7,side,['Living / kitchen','Bath','Bedroom'])
     wing(l,r,27.65,D-.46,side,['Bedroom','Living / kitchen'])
    }
    wing(mid+1.24,16.15,11.6,26.8,1,['Bedroom','Bath','Living / kitchen','Bath','Bedroom'])
   }else{
    wing(2.72,mid-1.12,.5,D-.5,-1,n?['Living / kitchen','Bedroom','Bath','Bedroom','Bedroom']:['Living / kitchen','Bath','Bedroom','Bath','Bedroom'])
   }
   // Draw circulation behind the room fills. Keep hit testing specific first.
   for(const [l,r,a,b] of bands)room('Hall','hall',l,r,a,b)
   const regions=[...rooms.slice(-bands.length),...rooms.slice(0,-bands.length)]
   const footprints=[],furniture=[]
   for(const [x,lo,z,w,t,d,,kind] of parts){
    if(lo!==y)continue
    if(kind==='fixture')furniture.push([x,z,w,d])
    if(kind==='wall'){
     const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2
     footprints.push({kind:'partition',points:[[l,a],[r,a],[r,b],[l,b]]})
    }
   }
   plans.push({building:id,id:String(n+1),floorLabel:String(n+1),revision:2,estimated:true,partial:true,trainingEligible:false,y,rooms:regions,doors,features,windows,footprints,furniture})
  }
  let base,datum
  art.blockedAt=(u,v)=>{
   const [x,z]=local(u,v)
   return orig.blockedAt(u,v)||parts.some(([a,y,b,w,t,d,,kind])=>y===0&&kind!=='step'&&Math.abs(x-a)<w/2+.04&&Math.abs(z-b)<d/2+.04)
  }
  art.interior=(b,k)=>{
   if(!k.offset||!k.store)return
   const o=k.offset
   for(const [x,y,z,w,t,d] of parts){
    const [u,v]=world(x,z),lo=b.base+o.y+y
    k.store.add(k.solid(u+o.x,v+o.z,w/2,d/2,yaw,lo,lo+t,'smooth',{}))
   }
  }
  h.reconstruction=(b,k)=>{
   host.reconstruction(b,k)
   base=b.base;datum=k.ground(art.door.x,art.door.z)
   for(const e of entries)b.doors?.push({...e,y:base})
   for(const [x,y,z,w,t,d,color] of parts){
    const [u,v]=world(x,z)
    k.box(u,base+y+t/2,v,w,t,d,yaw,color)
   }
   if(!k.visualOnly&&k.parent&&k.offset)art.interior(b,{offset:k.offset,store:k.parent.userData.climb??=createStore(),solid:contact})
  }
  art.mapAt=(u,v,y)=>{
   if(base==null)return
   const [x,z]=local(u,v),height=y+datum-base
   if(height<-.65||height>host.height)return
   const p=plans[Math.min(N-1,Math.max(0,Math.round(height/rise)))]
   const room=p.rooms.findLast(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
   if(room)return {building:id,id:p.id,name,x,z,plans,room:room.name,planAngle:-yaw,outline:true,partial:true,trainingEligible:false,obstacles:parts.filter(q=>q[1]===p.y&&q[7]==='wall').map(q=>q.slice(0,6))}
  }
  for(const cell of cells)if(cell.houses.includes(host))cell.houses=cell.houses.map(q=>q===host?h:q)
 }
}
