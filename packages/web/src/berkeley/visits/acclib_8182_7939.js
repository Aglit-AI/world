// Accra Children's Library · Thorpe Drive · Accra Central Library campus
// OSM node 11059561205 and south building ring (© OpenStreetMap contributors).
// ArchiAfrika / Getty Conservation Management Plan, 14 Feb 2018, photos 6–9,
// 44–47, first and second floor plans, condition sheets. Historical public
// layout. Dimensions, glazing, furniture, rail pitches and ramp grade inferred.
// https://static1.squarespace.com/static/5a9821db25bf021fc40a9be1/t/61c835cd308f6460210c1dda/1640510930999/Conservation+Plan+Accra+Children%27s+Library+20180214+UPLOADED+TO+FLUXX.pdf
// https://www.archiafrika.com/initiatives
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {handmade} from '../handmade.js'
import {LANTERN} from '../../characters/look/palette.js'


const id='acclib',name="Accra Children’s Library",ends=[-1,1]
const cream='#eee6d3',terra='#ab543b',tile='#c9a897',wood='#8f4c30',ink='#353431'
const leaf=1.14,panel=1.137,depth=.13,sill=0,up=3.06,high=7.48,west=-10.8,east=19.6,rear=-16
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
const room=(name,l,r,b,t,labelAt)=>({name,x:l,z:b,w:r-l,d:t-b,labelAt,visitRings:[rect((l+r)/2,(b+t)/2,r-l,t-b)]})
const publicAt=(x,z)=>z<=0&&z>=rear&&x>=-4&&x<=east&&(x<=4||z>=-12)
const inUpper=(x,z)=>x>=west&&x<=east&&z>=rear&&z<=0&&!(x<-6&&z<-12)&&!(z<-7&&z>-10.5&&Math.abs(x)<3.5)
const width=1.36,turn=3,run=20,edgeZ=5.5
const onDeck=(x,z)=>z>=0&&(z<=2.5?Math.abs(x)<=width:x>=turn?
 x<=turn+run&&Math.abs(z-edgeZ)<=width:Math.abs(Math.hypot(x-turn,z-2.5)-turn)<=width)
export function apply(data,frame,key,i,j){
 if(i!==8182||j!==7939)return
 const [a,b]=frame.position(5.5442884,-.20543564)
 const ring=[[-12.49,-18.43],[21.39,-18.43],[20.2,0],[-11.89,0]]
 const match=(p,q)=>Math.hypot(p[0]-a-q[0],p[1]-b-q[1])<.85
 const hosts=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(h.rim?.length!==1||h.rim[0].length!==4||h.campusArt||h.authored||h.protected||
    h.profile||h.lift||h.part||h.tiered||h.residence||h.model)continue
  if(ring.every(q=>h.rim[0].some(p=>match(p,q))))hosts.push(h)
 }
 if(hosts.length!==1)return
 const h=hosts[0],r=h.rim[0]

 const first=r.findIndex(p=>match(p,ring[3])),second=r.findIndex(p=>match(p,ring[2]))
 const front=(first+1)%4===second?first:(second+1)%4===first?second:-1
 if(front<0)return
 const [x,z]=r[first],[u,v]=r[second],len=Math.hypot(u-x,v-z)
 const c=(u-x)/len,s=(z-v)/len,angle=Math.atan2(s,c)
 const ox=x+c*11.89,oz=z-s*11.89
 const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
 const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
 // blockedAt replaces the full streets.js house test. Retain the actual
 // matched polygon, including its oblique sides, outside the public cut.
 // This host is explicitly single-ring. Other mapped parts own their tests.
 const shell=r.map(([x,z])=>local(x,z))
 const xs=shell.map(p=>p[0]),zs=shell.map(p=>p[1])
 const minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs)
 function inHost(x,z){
  if(x<minX||x>maxX||z<minZ||z>maxZ)return false
  let inside=false
  for(let i=0,j=shell.length-1;i<shell.length;j=i++){
   const [a,b]=shell[j],[u,v]=shell[i]
   if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside
  }
  return inside
 }

 const art=library(world,local,angle,front,-11.89,len-11.89,inHost)
 Object.assign(h,handmade,{name,anchor:art.door,campusArt:art,height:11,levels:3,kind:'library',
  unknown:false,pitched:false,shape:'flat',colour:cream,tile:terra})
 const paved=(x,z)=>onDeck(...local(x,z))
 if(data.mask){
  const prior=data.mask.paving
  data.mask.paving=(x,z)=>paved(x,z)||prior?.(x,z)
 }
 for(const k of new Set(ends.flatMap(i=>ends.map(j=>key(ox+i*28,oz+j*12))))){
  const cell=data.cells.get(k)
  if(cell)(cell.artTreeChecks??=[]).push(([x,z])=>!paved(x,z))
 }
}
function library(world,local,angle,front,left,right,inHost){
 const [ox,oz]=world(0,0),dx=ox,dz=oz
 const door={x:dx,z:dz,length:2*leaf,normal:angle,primary:true}
 const lobby=room('Lobby',-4,4,rear,0,[0,-3]),reading=room('Reading room',4,east,-12,0,[11,-4])
 const hall=room('Exhibition hall',west,east,rear,0,[9,-5])
 // Exclude the rear west store on the published hall plan.
 hall.visitRings[0]=[[-6,rear],[east,rear],[east,0],[west,0],[west,-12],[-6,-12]]
 const plans=[[0,[lobby,reading]],[up,[hall]]].map(([y,rooms],i)=>({
  building:id,id:String(i+1),y,floorLabel:String(i+1),revision:2,estimated:true,partial:true,
  source:'https://www.archiafrika.com/initiatives',mapOrigin:'generated-collision',
  rooms,footprints:[],furniture:[],features:[],doors:[],windows:[],links:[]}))
 const [low,topPlan]=plans,parts=[],hits=[],panes=[],fixed=[],leaves=[],lamps=[],benches=[]
 low.doors.push([0,0,2*leaf,0],[4,-3,0,2.6])
 low.features.push({id:id+'-exit',kind:'exit',name:'Thorpe Drive ramp',x:0,z:-1,publicEntry:true,outdoors:true,to:[]})
 for(const plan of plans)plan.features.push({id:id+'-turn-'+plan.id,connectionId:id+'-turn',
  kind:'stairs',name:plan===low?'Exhibition hall':'Lobby',x:plan===low?-2.1:2.1,z:-6.1,to:[plan===low?'2':'1']})
 function block(x,z,y,w,d,h,color,solid=false,a=0){
  const p={x,z,y,w,d,h,color,a}
  if(color==='glass')panes.push(p)
  else if(color)parts.push(p)
  if(!solid)return
  hits.push(p)
  if(z>.21||solid==='slab'||z===.17)return
  const c=Math.cos(a),s=Math.sin(a)
  const points=rect(0,0,w,d).map(([u,v])=>[x+u*c+v*s,z+v*c-u*s])
  for(const plan of plans)if(y+h/2>plan.y+.12&&y-h/2<plan.y+1.8&&(plan===topPlan||publicAt(x,Math.min(z,0))))
   plan.footprints.push({kind:h>1.8?'partition':'furniture',points})
  if(y+h/2>.12&&y-h/2<up+1.8)fixed.push([x,y-h/2,z,Math.abs(c)*w+Math.abs(s)*d,h,Math.abs(s)*w+Math.abs(c)*d])
 }
 // South elevation. Exposed undercroft face, screened stacks and lobby.
 block((right+left)/2,-.12,-2.15,right-left,.24,4,cream,true)
 for(const k of ends)leaves.push({x:0,k,f:0})
 block(0,0,2.73,2.42,.19,.14,ink,true)
 for(const k of ends){
  block(k*1.29,0,1.4,.16,.18,2.8,ink,true)
  block(k*2.685,0,1.4,2.63,.05,2.8,'glass',true)
  for(let i=0;i<8;i++)block(k*(1.44+.35*i),.057,1.4,.033,.04,2.8,ink)
  for(let j=0;j<7;j++)block(k*2.685,.057,.2+j*.4,2.63,.04,.036,ink)
 }
 for(const [l,r] of [[left,-4],[4,right]])block((l+r)/2,-.13,1.4,r-l,.26,2.8,cream,true)
 // Parquet above and in reading room. The upper deck stops at the actual stair cut.
 const floors=[]
 function floor(l,r,b,t,y,col){
  floors.push([l,r,b,t,y,col])
  block((l+r)/2,(b+t)/2,y-.13,r-l,t-b,.26,null,'slab')
 }
 floor(-4,4,rear,0,0,tile);floor(4,east,-12,0,0,wood)
 floor(west,east,-7,0,up,wood);floor(-6,east,rear,-10.5,up,wood);floor(west,-6,-12,-10.5,up,wood)
 for(const [l,r] of [[west,-3.5],[3.5,east]])floor(l,r,-10.5,-7,up,wood)
 block(-3.9,-8,1.4,.2,16,2.8,cream,true)
 block(0,-15.9,1.4,7.6,.2,2.8,cream,true)
 for(const [b,t] of [[-16,-4.3],[-1.7,0]])block(4,(b+t)/2,1.4,.18,t-b,2.8,cream,true)
 block(4,-3,2.59,.18,2.6,.42,cream,true)
 block(11.85,-11.9,1.4,15.5,.2,2.8,cream,true)
 block(east-.1,-6,1.4,.2,11.6,2.8,cream,true)
 // Upper louvres and projecting terracotta screen.
 const mid=(left+right)/2,span=right-left
 block(mid,-.12,2.93,span,.24,.26,cream,true)
 block(mid,-.12,up+.42,span,.24,.84,cream,true)
 block(mid,-.12,5.4,span,.05,3,'glass',true)
 for(let i=0;i<=18;i++)block(left+span*i/18,-.09,5.4,.07,.09,3,ink)
 for(let j=0;j<=12;j++)block(mid,-.09,3.9+.25*j,span,.09,.035,ink)
 for(const [l,r,b,t] of [[left,-4,0,up],[4,right,0,up],[left,right,up,7]]){
  const n=Math.round((r-l)/.64),m=Math.round((t-b)/.43)
  for(let i=0;i<=n;i++)block(l+i*(r-l)/n,.17,(t+b)/2,.102,.32,t-b,i%4?terra:'#bc6a49')
  for(let j=b===up?1:0;j<=m;j++)block((l+r)/2,.17,b+j*(t-b)/m,r-l,.32,.086,terra)
  // The inner glazing or masonry supplies the reachable room-side contact.
  block((l+r)/2,.17,(t+b)/2,r-l,.32,t-b,null,true)
 }
 for(const x of [west+.12,east-.12])block(x,-8,5.27,.24,16,4.42,cream,true)
 block(4.4,-15.87,5.27,29.92,.26,4.42,cream,true)
 block(-8.4,-12.1,5.27,4.8,.2,4.42,cream,true)
 block(-6.1,-14.1,5.27,.2,3.8,4.42,cream,true)
 block(4.4,-8,high+.08,30.4,16,.16,cream,'slab')
 for(let i=0;i<15;i++)block(-9.6+i*2,-8,high-.12,.14,16,.24,cream)
 for(let j=0;j<8;j++)block(4.4,-1-j*2,high-.12,30.4,.14,.24,cream)
 // Low shelves under the boarded clerestory, with individual book spines.
 for(const x of [6,9,12,15,18]){
  block(x,-11.55,1.01,2.92,.46,2.02,wood,true)
  for(let j=0;j<5;j++){
   block(x,-11.29,.12+j*.38,2.9,.14,.04,'#deaa6d')
   for(let i=0;i<18;i++){
    const h=.205+.033*((x+i*3+j)%5)
    block(x-1.33+i*.156,-11.264,.14+.38*j+h/2,.14,.14,h,
     ['#397c77','#cba143','#b34232','#344562','#e9c780'][(x+j+i)%5])
   }
  }
 }
 for(const x of [8,13,17]){
  benches.push([x,-8.9])
  block(x,-8.9,.46,2.78,.58,.12,wood)
  for(const k of ends)block(x+k*1.04,-8.9,.2,.14,.52,.4,ink)
  block(x,-8.9,.26,2.78,.58,.52,null,true)
  block(x,-6.28,.695,2.74,.98,.07,'#dbab71')
  for(const k of ends)for(const j of ends)block(x+k*1.22,-6.28+j*.39,.33,.08,.08,.66,ink)
  block(x,-6.28,.365,2.74,.98,.73,null,true)
 }
 for(const x of [-3.39,3.39])block(x,-5.4,1.4,.36,.36,2.8,'#a43928',true)
 for(const y of [2.8,high-.26])for(const x of (y<3?[0,8,13,17]:[-8,-4,0,6,12,18]))
  for(const z of (x===0?[-3]:[-3,-9])){
   block(x,z,y-.04,1.26,.22,.08,ink)
   block(x,z,y-.095,1.17,.15,.03,LANTERN)
   lamps.push([x,z,y-.14])
  }
 // A half turn around the lobby well. North is negative local z.
 const count=18,da=Math.PI/count,inner=1.06,outer=3.18
 const polar=(i,r)=>[-r*Math.cos(i*da),-7-r*Math.sin(i*da)]
 // Include the occupied right-hand half flight in the second map.
 hall.visitRings[1]=[[-3.5,-7],...Array.from({length:10},(_,n)=>polar(18-n,inner)),
  ...Array.from({length:10},(_,n)=>polar(9+n,outer)),[3.5,-7],[3.5,-10.5],[-3.5,-10.5]]
 const stairs=[],rails=[]
 for(let i=0;i<count;i++){
  const h=(i+1)*up/count
  const points=[polar(i,inner),polar(i,outer),polar(i+1,outer),polar(i+1,inner)]
  stairs.push({points,h})
  plans[i<count/2?0:1].footprints.push({kind:'step',points})
  for(const r of [inner,outer]){
   const p=polar(i,r),q=polar(i+1,r),[x,z]=polar(i+.5,r*Math.cos(da/2))
   const w=2*r*Math.sin(da/2),a=Math.atan2(p[1]-q[1],q[0]-p[0])
   rails.push([p,q,h-up/count+.99,h+.99])
   block(x,z,h+.455,.045,.045,.91,ink)
   block(x,z,h+.395,w,.065,.89,null,true,a)
  }
 }
 function straight(l,r,z,y){
  const n=Math.ceil((r-l)/.52)
  const point=i=>[l+(r-l)*i/n,z]
  for(let i=0;i<=n;i++){
   const [x,b]=point(i)
   block(x,b,y+.51,.048,.048,1.02,ink)
  }
  block((l+r)/2,z,y+1,r-l,.064,.06,ink)
  block((l+r)/2,z,y+.51,r-l,.064,1.02,null,true)
 }
 straight(-3.5,inner,-7,up)
 straight(outer,3.5,-7,up)
 for(const x of [-3.5,3.5]){
  block(x,-8.75,up+1,.07,3.5,.06,ink)
  block(x,-8.75,up+.51,.07,3.5,1.02,null,true)
  for(let i=0;i<=7;i++)block(x,-7-i*.5,up+.5,.05,.05,1,ink)
 }
 straight(-3.5,3.5,-10.5,up)
 // The bottom has no opening into the high end of the stair or its well.
 straight(-inner,3.76,-7,0)
 let base,ground,offset,owner,last=0
 // Each panel pivots 1.14 m off axis. The tip reveal keeps even
 // the 65 mm outer pull envelope clear of its opposite at small angles.
 const pose=(l,f)=>{
  const a=l.k*f*Math.PI/2
  return {x:l.x+l.k*(leaf-.5*panel*Math.cos(a)),z:sill+l.k*.5*panel*Math.sin(a),a}
 }
 // The floor renderer consumes four local points. The access reader
 // independently consumes horizontal boxes at the same actual pose.
 for(const l of leaves)low.footprints.push({kind:'partition',get points(){
  const q=pose(l,l.f),c=Math.cos(q.a),s=Math.sin(q.a)
  return rect(0,0,panel,depth).map(([u,v])=>[q.x+u*c+v*s,q.z+v*c-u*s])
 }})
 function occupant(){
  const player=G.player,p=player?.pos
  if(!p||!offset||base==null)return
  const y=p.y-offset.y-base
  if(y>=2.66||y+Math.max(1.85,player.shape?.h??0)<=0)return
  const [x,z]=local(p.x-offset.x,p.z-offset.z)
  return {x,z,r:Math.max(.4,player.shape?.r??.4)}
 }
 function clearance(l,{x,z,r},f){
  const q=pose(l,f),c=Math.cos(q.a),s=Math.sin(q.a),u=x-q.x,v=z-q.z
  return Math.hypot(Math.max(0,Math.abs(u*c-v*s)-panel/2),
   Math.max(0,Math.abs(u*s+v*c)-depth/2))-r
 }
 // In hinge coordinates the centreline sweeps a sector. Account for
 // the full remaining travel including both end rays and the tip arc.
 function clearSweep(l,{x,z,r},goal){
  const u=leaf-l.k*(x-l.x),v=z-sill,margin=r+depth/2+.005
  const lo=Math.min(l.f,goal)*Math.PI/2,hi=Math.max(l.f,goal)*Math.PI/2
  const bearing=Math.atan2(v,u)
  if(bearing>=lo&&bearing<=hi)return Math.hypot(u,v)>panel+margin
  function clearRay(a){
   const c=Math.cos(a),s=Math.sin(a),t=Math.min(panel,Math.max(0,u*c+v*s))
   return Math.hypot(u-t*c,v-t*s)>margin
  }
  return clearRay(lo)&&clearRay(hi)
 }
 function publish(l){
  const q=pose(l,l.f)
  if(l.mesh)l.mesh.rotation.y=q.a
  if(l.hit){
   const [u,v]=world(q.x,q.z)
   Object.assign(l.hit,{x:u+offset.x,z:v+offset.z,c:Math.cos(angle+q.a),s:Math.sin(angle+q.a)})
  }
 }
 // Initial bake and cached parent reattachment only. Keep a clear
 // existing pose. If occupied choose the open side away from the body.
 // For an invalid spawn on the fixed pivot maximise separation.
 function resumeEntry(){
  last=performance.now()
  const body=occupant()
  for(const l of leaves){
   if(body&&clearance(l,body,l.f)<-1e-7){
    const away=body.z>=sill?-1:1
    let best=l.f
    for(const f of [away,-away,0]){
     if(clearance(l,body,f)>clearance(l,body,best))best=f
     if(clearance(l,body,best)>=-1e-7)break
    }
    l.f=best
   }
   publish(l)
  }
 }
 function tickEntry(){
  const now=performance.now()
  if(!G.player?.pos||!offset||base==null||now-last<4)return
  const body=occupant(),delta=Math.min(.1,(now-last)/1000)*3.6
  last=now
  for(const l of leaves){
   const near=body&&Math.abs(body.x-l.x)<1.85&&Math.abs(body.z-sill)<3.7
   let goal=near?(l.f<0?-1:1):0
   if(goal===l.f)continue
   if(body&&!clearSweep(l,body,goal)){
    // At rest a late arrival can open toward the empty side. A moving
    // panel can only hold or reverse along a newly checked clear path.
    if(!near||l.f!==0||!clearSweep(l,body,-1))continue
    goal=-1
   }
   l.f=Math.abs(goal-l.f)<=delta?goal:l.f+Math.sign(goal-l.f)*delta
   publish(l)
  }
 }
 const snapshot=open=>fixed.concat(leaves.flatMap(l=>{
  const q=pose(l,open?(l.f<0?-1:1):l.f),c=Math.cos(q.a),s=Math.sin(q.a)
  const n=Math.abs(c*s)<1e-6?1:12,w=panel/n
  return Array.from({length:n},(_,i)=>{
   const t=(i+.5)*w-panel/2
   return [q.x+t*c,0,q.z-t*s,Math.abs(c)*w+Math.abs(s)*depth,2.66,Math.abs(s)*w+Math.abs(c)*depth]
  })
 }))
 let samples=[]
 const strips=8,stepZ=2*width/strips
 function slope(x,z){
  if(x<=turn)return 0
  const f=Math.max(0,Math.min(strips,(z-edgeZ+width)/stepZ))
  const n=Math.min(strips-1,Math.floor(f)),t=Math.min(1,(x-turn)/run)
  return (samples[n]-base)*t+(samples[n+1]-samples[n])*Math.min(t,f-n)
 }
 // Stations pair left/right edges, first on the landing then around the bend.
 function station(i,k){
  if(i<0)return [k*width,0]
  if(i>16)return [turn+(i-16)*.5,edgeZ-k*width]
  const t=i*Math.PI/32,r=turn-k*width
  return [turn-r*Math.cos(t),2.5+r*Math.sin(t)]
 }
 const approach=[]
 function bakeRamp(){
  approach.length=0
  for(const k of ends){
   const add=(p,q)=>{
    const a=slope(...p),b=slope(...q),x=(p[0]+q[0])/2,z=(p[1]+q[1])/2
    approach.push({p,q,x,z,a,b,yaw:Math.atan2(p[1]-q[1],q[0]-p[0]),length:Math.hypot(p[0]-q[0],p[1]-q[1])})
   }
   for(let n=0;n<5;n++)add([k*width,n*.5],[k*width,(n+1)*.5])
   for(let i=0;i<56;i++)add(station(i,k),station(i+1,k))
  }
 }
 return {id,entryId:id+'-ramp',door,approach:2,pitch:-.04,tickEntry,
  components:[{id:'lobby',glass:true,lightSource:false},...lamps.map(([x,z,y],i)=>({
   id:'tube-'+i,glass:false,lightSource:true,light:{position:[x,y,z],kind:'lamp',
    control:'always',groupId:id,floorId:y<up?'1':'2',color:'#fff4e2'}}))],
  fixtures:true,streetEdges:new Set([front]),splitContact:i=>i===front,
  roof(){return false},
  wall(b,ctx){
   if(ctx.i===front&&!ctx.courtyard)this.drawElevation(b,{...ctx,T:ctx.fixtureKit.T,top:b.eave})
  },
  walkAt(px,pz){
   if(base==null)return
   const [x,z]=local(px,pz)
   if(publicAt(x,z)){tickEntry();return base}
   if(onDeck(x,z)){tickEntry();return base+slope(x,z)}
  },
  blockedAt(px,pz){
   const [x,z]=local(px,pz)
   if(x<left-2||x>24||z<-20||z>7)return false
   const h=(G.player?.pos?.y??0)-(offset?.y??0)-(base??0)
   if(!publicAt(x,z)&&!(h>=up-.44&&inUpper(x,z))&&inHost(x,z))return true
   const near=(dx,dz,a,w,d)=>Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<w/2&&Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<d/2
   if(z>0&&approach.some(p=>near(x-p.x,z-p.z,p.yaw,p.length,.074)))return true
   tickEntry()
   if(hits.some(p=>h+.14<p.y+p.h/2&&h+1.65>p.y-p.h/2&&near(x-p.x,z-p.z,p.a,p.w,p.d)))return true
   return h<2.66&&leaves.some(l=>{const q=pose(l,l.f);return near(x-q.x,z-q.z,q.a,panel,depth)})
  },
  mapAt(px,pz,y){
   if(base==null)return
   const [x,z]=local(px,pz),h=y+ground(dx,dz)-base
   const r=Math.hypot(x,z+7),theta=Math.atan2(-7-z,-x)
   const flight=z<=-7&&r>=inner-.08&&r<=outer+.08&&Math.abs(h-theta/Math.PI*up)<.52
   const level=flight?(theta>Math.PI/2?topPlan:low):
    h>=up-.42&&h<high&&inUpper(x,z)?topPlan:h>=-.4&&h<2.7&&publicAt(x,z)?low:null
   if(!level)return
   return {name,id:level.id,room:flight?'Stair':level===topPlan?hall.name:x>4?reading.name:lobby.name,
    plans,x,z,outline:true,planAngle:-angle,obstacles:snapshot(false),
    reviewObstacles:()=>snapshot(leaves.every(l=>l.hit&&l.mesh))}
  },
  interior(b,ctx){
   owner=ctx.parent;ground=ctx.ground;offset=ctx.offset
   const bed=(x,z)=>ground(...world(x,z))
   samples=Array.from({length:strips+1},(_,i)=>bed(23,edgeZ-width+i*stepZ)+.082)
   base=Math.max(bed(0,0),bed(-leaf,0),bed(leaf,0),...samples)+2.12
   bakeRamp()
   for(const l of leaves){l.hit=null;l.mesh=null}
   if(!ctx.store||!offset)return
   resumeEntry()
   const hit=(x,z,w,d,lo,hi,a=0,more=null)=>{
    const [u,v]=world(x,z),y=offset.y+base
    const solid=ctx.solid(u+offset.x,v+offset.z,w/2,d/2,angle+a,y+lo,y+hi,more?'smooth':'wall',more)
    ctx.store.add(solid)
    return solid
   }
   for(const p of hits)hit(p.x,p.z,p.w,p.d,p.y-p.h/2,p.y+p.h/2,p.a,
    p.z>=-.12&&Math.abs(p.x)<=1.4?{noGrip:true}:null)
   for(const {points,h} of stairs){
    const [a,b,c,d]=points
    const side=([x,z],[u,v],p,q)=>(u-x)*(q-z)-(v-z)*(p-x)
    hit(0,-7,6.5,6.5,h-.22,h,0,{stair:true,noGrip:true,footprint:(u,v)=>{
     const [x,z]=local(u-offset.x,v-offset.z)
     return side(a,b,x,z)>=-1e-6&&side(b,c,x,z)>=-1e-6&&side(c,d,x,z)>=-1e-6&&side(d,a,x,z)>=-1e-6
    }})
   }
   for(const p of approach)hit(p.x,p.z,p.length,.074,Math.min(p.a,p.b),Math.max(p.a,p.b)+1.02,p.yaw)
   const coords=(x,z)=>local(x-offset.x,z-offset.z)
   hit(10,3.5,26,7,Math.min(...samples)-base-.2,0,0,{
    footprint:(u,v)=>onDeck(...coords(u,v)),
    sampleTop:(u,v)=>offset.y+base+slope(...coords(u,v))})
   for(const l of leaves){
    const q=pose(l,l.f)
    l.hit=hit(q.x,q.z,panel,depth,0,2.66,q.a,{noGrip:true,sweepRadius:2.6})
   }
   if(b.eave>base+6.9)hit(mid,0,span,.26,6.9,b.eave-base)
  },
  drawElevation(b,{i,T,parent,box,tri,quad,top}){
   if(i!==front)return false
   if(b.doors.some(d=>d.primary&&d.x===dx&&d.z===dz))return true
   const live=owner===parent&&base!=null
   const y0=live?base:b.base+2.12
   b.doors.push({...door,y:y0})
   const pt=(x,z,y)=>{const [u,v]=world(x,z);return [u,y0+y,v]}
   const draw=(x,z,y,w,d,h,col,a=0)=>box(...pt(x,z,y),w,h,d,angle+a,col)
   for(const p of parts)draw(p.x,p.z,p.y,p.w,p.d,p.h,p.color,p.a)
   if(top-y0>6.9)draw(mid,-.13,(6.9+top-y0)/2,span,.26,top-y0-6.9,cream)
   for(const {points,h} of stairs){
    const a=points.map(p=>pt(...p,h)),b=points.map(p=>pt(...p,h-.22))
    quad(...a.slice().reverse(),tile)
    quad(...b,cream)
    for(let j=0;j<4;j++)quad(a[j],a[(j+1)%4],b[(j+1)%4],b[j],terra)
   }
   function tube(p,q,a,b,col){
    const theta=Math.atan2(q[1]-p[1],q[0]-p[0])
    const end=([x,z],y)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
     pt(x-.032*u*Math.sin(theta),z+.032*u*Math.cos(theta),y+.032*v))
    const l=end(p,a),r=end(q,b)
    for(let i=0;i<4;i++)quad(l[i],r[i],r[(i+1)%4],l[(i+1)%4],col)
   }
   for(const rail of rails)tube(...rail,ink)
   if(live){
    for(let i=-1;i<16;i++){
     const face=[station(i,-1),station(i+1,-1),station(i+1,1),station(i,1)]
     quad(...face.map(p=>pt(...p,0)),terra)
     quad(...face.reverse().map(p=>pt(...p,-.2)),cream)
    }
    for(let i=0;i<strips;i++){
     const z=edgeZ-width+stepZ*i
     const a=pt(turn,z,0),b=pt(turn,z+stepZ,0),c=pt(23,z+stepZ,samples[i+1]-base),d=pt(23,z,samples[i]-base)
     tri(a,b,c,terra);tri(a,c,d,terra)
     const lower=([x,y,z])=>[x,y-.2,z]
     quad(...[d,c,b,a].map(lower),cream)
     quad(d,c,lower(c),lower(d),terra)
    }
    for(const {p,q,a,b} of approach){
     quad(pt(...p,a),pt(...q,b),pt(...q,b-.2),pt(...p,a-.2),cream)
     draw(...p,a+.5,.045,.045,1,cream)
     for(const h of [.47,1])tube(p,q,a+h,b+h,cream)
    }
    for(const x of [3,8,13,18,21])draw(x,edgeZ,(slope(x,edgeZ)-4.2)/2,.35,1.8,3.8+slope(x,edgeZ),cream)
    let seed=47
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    for(let n=0;n<1100;n++){
     const x=turn+.04+rand()*(run-.08),z=edgeZ+(rand()-.5)*2.48
     const point=(u,v)=>pt(u,v,slope(u,v)+.003)
     tri(point(x-.014,z),point(x,z+.018),point(x+.021,z-.01),n%3?tile:wood)
    }
   }
   // Expose the slab reveal only on the four sides of the opening.
   const rim=rect(0,-8.75,7,3.5)
   rim.forEach((p,i)=>{
    const q=rim[(i+1)%4]
    quad(pt(...p,up),pt(...q,up),pt(...q,up-.26),pt(...p,up-.26),cream)
   })
   const root=new T.Group()
   root.position.set(ox,y0,oz);root.rotation.y=angle
   parent.add(root)
   const geo=new T.BoxGeometry()
   const glass=new T.MeshStandardMaterial({transparent:true,opacity:.2,depthWrite:false,
    color:0xaac7c9,roughness:.14,metalness:.08})
   const trim=new T.MeshStandardMaterial({color:0x403631,roughness:.46})
   const metal=new T.MeshStandardMaterial({color:0xc29a58,metalness:.4,roughness:.31})
   function piece(group,x,y,z,w,h,d,mat){
    const m=new T.Mesh(geo,mat)
    m.position.set(x,y,z);m.scale.set(w,h,d)
    group.add(m)
   }
   for(const p of panes)piece(root,p.x,p.y,p.z,p.w,p.h,p.d,glass)
   for(const l of leaves){
    const m=new T.Group(),x=-l.k*panel/2
    m.position.set(l.x+l.k*leaf,0,sill);m.rotation.y=pose(l,l.f).a
    root.add(m)
    if(live)l.mesh=m
    piece(m,x,1.33,0,panel-.12,2.5,.024,glass)
    for(const k of ends){
     piece(m,x+k*(panel/2-.03),1.33,0,.06,2.66,.068,trim)
     piece(m,x,1.33+k*1.29,0,panel-.12,.08,.068,trim)
     piece(m,x-l.k*.395,1.2,k*.05,.033,.54,.03,metal)
    }
   }
   // Horizontal mahogany staves and seeded terrazzo. Single exposed skin.
   const materials=[]
   for(const col of [tile,wood]){
    const size=128,rgba=new Uint8Array(size*size*4)
    let seed=1962
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    for(let i=0;i<size*size;i++){
     const x=i%size,y=Math.floor(i/size),n=Math.floor(y/16)
     const v=col===wood?(y%16===0||(x+n*31)%64===0?145:208+16*Math.sin(n*8.7+y*.5)+30*random()):
      x===0||y===0?171:random()<.22?115+140*random():222+33*random()
     rgba.set([v,v,v,255],i*4)
    }
    const map=new T.DataTexture(rgba,size,size)
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
    map.generateMipmaps=true;map.needsUpdate=true
    const mat=new T.MeshStandardMaterial({color:col,map,roughness:.51})
    materials.push(mat)
    for(const [l,r,b,t,y,key] of floors)if(key===col){
     const g=new T.PlaneGeometry(r-l,t-b),uv=g.attributes.uv
     for(let i=0;i<uv.count;i++)uv.setXY(i,(l+uv.getX(i)*(r-l))/1.25,(uv.getY(i)*(t-b)-t)/1.25)
     const m=new T.Mesh(g,mat)
     m.position.set((l+r)/2,y,(t+b)/2);m.rotation.x=-Math.PI/2;root.add(m)
     quad(pt(l,b,y-.26),pt(r,b,y-.26),pt(r,t,y-.26),pt(l,t,y-.26),cream)
    }
   }
   for(const [x,z,y] of lamps)if((x===0||x===13||x===12||x===-8)&&z===-3){
    const lamp=new T.PointLight(0xfff6e7,24,11,2)
    lamp.position.set(x,y,z);root.add(lamp)
   }
   let release
   if(live&&offset){
    const origin=offset
    const covers=G.sys.rainCovers??=new Map()
    const volumes=[{x:0,z:-8,w:8,t:16,bottom:-.26,top:high},
     {x:11.8,z:-6,w:15.6,t:12,bottom:-.26,top:high},
     {x:-7.4,z:-8,w:6.8,t:16,bottom:2.8,top:high},
     {x:11.8,z:-14,w:15.6,t:4,bottom:2.8,top:high}]
    const seats=benches.map(([x,z])=>{
     const frame=new T.Matrix4()
     frame.makeRotationY(angle)
     frame.setPosition(...pt(x,z,0))
     const room={get inside(){
      const player=G.player,p=player?.pos
      if(!p||Math.abs(p.y-origin.y-y0)>.16)return false
      const [u,v]=local(p.x-origin.x,p.z-origin.z)
      return publicAt(u,v)&&u>4&&Math.abs(u-x)<=1.1&&v-z<=1.55&&v-z>=-.01&&
       (player.seat?.bench||v-z>=.28+(player.shape?.r??.4))
     }}
     return {frame,room}
    })
    let mounted=false
    function attach(){
     if(mounted)return
     if(owner===parent)resumeEntry()
     mounted=true
     covers.set(root,volumes)
     for(const seat of seats)addBench(parent,seat.frame,origin,seat.room)
    }
    function detach(){mounted=false;covers.delete(root)}
    parent.addEventListener('added',attach)
    parent.addEventListener('removed',detach)
    attach()
    release=()=>{
     detach()
     parent.removeEventListener('added',attach)
     parent.removeEventListener('removed',detach)
    }
   }
   geo.addEventListener('dispose',()=>{
    for(const m of materials){m.map.dispose();m.dispose()}
    release?.();glass.dispose();trim.dispose();metal.dispose()
   })
   return true
  }}
}
