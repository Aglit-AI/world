// Sabha Niwas (Diwan-e-Aam), Maharaja Sawai Man Singh II Museum, Jaipur.
// https://citypalace.org/pdfs/Brochure.pdf#page=2 2025 visitor plan 3.
// https://www.studiogardere.com/images/studioadriengardere-prog-jaipur-city-palace-2013-937.jpg
// https://citypalace.org/ and museum photos published May 20 2025:
// https://www.cntraveller.in/story/durbar-hall-sabha-niwas-jaipur-rajasthan-city-palace-reopens-as-a-gallery/
// OpenStreetMap contributors, OFM 20261220_080001_pt 14/11642/6918.
// Feature 21816100 is shared by disjoint palaces. Match four points only.
// Courtyard axis from path 170189410. Approximate elevation, levels of
// paving, door travel, benches, painted details and display positions.
import {G} from '../../../../core.js'
import {locale,t} from '../../../../i18n.js'
import {addBench} from '../../benches.js'
import {handmade} from '../handmade.js'
import {LANTERN} from '../../../../characters/look/palette.js'
import {bindVisitSlab} from '../terrain.js'
const id='sabhaniwas',name='Sabha Niwas · Diwan-e-Aam',ends=[-1,1]
const cream='#f2dfbf',rose='#ba6852',tile='#deb48a',wine='#842c32',ink='#38292a',
 gold='#dcaa52',teal='#367671',marble='#f1e7cf',wood='#684032'
const leaf=1.14,panel=1.137,depth=.13,sill=0,half=13.85,rear=-24.7,high=7.7
// https://citypalace.org/visit and visitor map p2 describe the complex.
// Only the court return is identified for this hall. Grade is estimated.
const width=2.65,landing=3,transition=10.2,end=13
const courtLabel=()=>t('floor.exit','Exit')+' · '+(locale.startsWith('es')?'Patio':locale.startsWith('en')?'Courtyard':'Sabha Niwas')
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
const publicAt=(x,z)=>Math.abs(x)<=half&&z>=rear&&z<=0
const onDeck=(x,z)=>Math.abs(x)<=width&&z>=0&&z<=end
export function apply(data,frame,key,i,j){
 if(i!==11642||j!==6918)return
 const [a,b]=frame.position(26.92634111,75.82452804)
 const ring=[[-14.105,-3.19],[14.105,3.19],[8.255,27.69],[-19.965,21.83]]
 const match=(p,q)=>Math.hypot(p[0]-a-q[0],p[1]-b-q[1])<.85
 const hosts=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(h.rim?.length!==1||h.rim[0].length!==4||h.campusArt||h.authored||h.protected||
    h.profile||h.lift||h.part||h.tiered||h.residence||h.model)continue
  if(ring.every(q=>h.rim[0].some(p=>match(p,q))))hosts.push(h)
 }
 if(hosts.length!==1)return
 const h=hosts[0],r=h.rim[0]

 const first=r.findIndex(p=>match(p,ring[1])),second=r.findIndex(p=>match(p,ring[0]))
 const front=(first+1)%4===second?first:(second+1)%4===first?second:-1
 if(front<0)return
 const [x,z]=r[first],[u,v]=r[second],len=Math.hypot(u-x,v-z)
 const c=(u-x)/len,s=(z-v)/len,angle=Math.atan2(s,c)
 const ox=(x+u)/2,oz=(z+v)/2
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


 const art=gallery(world,local,angle,front,len,inHost)
 Object.assign(h,handmade,{name,anchor:art.door,campusArt:art,height:9.6,levels:1,kind:'museum',
  unknown:false,pitched:false,shape:'flat',colour:rose,tile:cream})
 const paved=(x,z)=>onDeck(...local(x,z))
 const fits=data.treeFits
 if(fits)data.treeFits=(x,z,r=0)=>{
  const [u,v]=local(x,z)
  return !(Math.abs(u)<width+r&&v>=-r&&v<=end+r)&&fits(x,z,r)
 }
 if(data.mask){
  const prior=data.mask.paving
  data.mask.paving=(x,z)=>paved(x,z)||prior?.(x,z)
 }
 for(const k of new Set(ends.flatMap(i=>ends.map(j=>key(ox+i*17,oz+j*17))))){
  const cell=data.cells.get(k)
  if(cell)(cell.artTreeChecks??=[]).push(([x,z])=>!paved(x,z))
 }
}

function gallery(world,local,angle,front,len,inHost){
 const [ox,oz]=world(0,0)
 const door={id:id+'-court',x:ox,z:oz,length:2*leaf,normal:angle,primary:true,thresholdDepth:end}
 const room={name:'Durbar Hall',kind:'room',x:-half,z:rear,w:half*2,d:-rear,
  labelAt:[0,-6],visitRings:[rect(0,rear/2,2*half,-rear)]}
 const low={id:'G',building:id,floorLabel:'G',revision:2,y:0,rooms:[room],
  mapOrigin:'generated-collision',source:'https://citypalace.org/pdfs/Brochure.pdf#page=2',
  estimated:true,footprints:[],furniture:[],doors:[[0,0,leaf*2,0]],windows:[],links:[],
  features:[{id:id+'-court',get name(){return courtLabel()},kind:'exit',publicEntry:true,outdoors:true,x:0,z:-2.05,to:[]},
   {id:id+'-canopy',name:'Royal canopy',kind:'art',x:0,z:-11,to:[]},
   {id:id+'-chairs',name:'Thrones',kind:'art',x:0,z:-17.75,to:[]}]}
 const plans=[low],parts=[],hits=[],panes=[],fixed=[],leaves=[],lamps=[],benches=[]
 function block(x,z,y,w,d,h,color,solid=false){
  const p={x,z,y,w,d,h,color}
  if(color==='glass')panes.push(p)
  else if(color)parts.push(p)
  if(!solid)return
  hits.push(p)
  if(y+h/2<=.12||y-h/2>=1.85||z>.18)return
  low.footprints.push({kind:h>1.8?'partition':'furniture',points:rect(x,z,w,d)})
  fixed.push([x,y-h/2,z,w,h,d])
 }
 // All mapped entry panes are thin. Frame and transom clear the swing.
 for(const k of ends){
  leaves.push({x:0,k,f:0})
  block(k*1.29,0,1.45,.16,.21,2.9,wood,true)
  block(k*1.91,0,1.45,1.08,.048,2.9,'glass',true)
  for(let i=0;i<3;i++)block(k*1.91,.05,.24+i*.98,1.08,.068,.044,gold)
  for(const j of [1,2]){
   const x=k*5.4*j
   block(x,0,1.62,4.84,.055,3.24,'glass',true)
   block(x,-.045,.36,4.84,.18,.72,rose,true)
   for(let n=-2;n<=2;n++)block(x+n*.91,.052,2,.048,.05,2.5,wood)
   for(const y of [.72,2.86])block(x,.045,y,4.84,.08,.074,gold)
  }
  block(k*(len/2+13.22)/2,-.12,2.1,len/2-13.22,.24,5.8,rose,true)
  block(k*(half-.13),rear/2,high/2,.26,-rear,high,cream,true)
 }
 block(0,0,2.78,2.42,.21,.24,wood,true)
 block(0,0,3.07,4.9,.05,.34,'glass',true)
 block(0,-.14,-1.18,len,.28,2.04,rose,true)
 block(0,rear+.15,high/2,half*2,.3,high,cream,true)
 block(0,rear+.39,3.68,half*2,.18,6.7,null,true)
 block(0,rear/2,-.13,half*2,-rear,.26,marble,true)
 block(0,rear/2,high+.09,half*2,-rear,.18,cream,true)
 // Pier shafts, mouldings and fanlights. All five front bays are screened.
 const bays=[-10.8,-5.4,0,5.4,10.8]
 function pier(x,z){
  block(x,z,1.61,.55,.56,3.22,marble,true)
  block(x,z,.185,.79,.8,.37,marble,true)
  for(const y of [.12,.34,2.93,3.16])block(x,z,y,.7,.72,.075,gold)
  block(x,z,3.03,.78,.8,.14,cream)
  for(const k of ends)block(x+k*.19,z+.285,1.65,.023,.033,2.5,gold)
 }
 for(const z of [0,-5,-10,-15,-20]){
  for(const x of [-13.5,-8.1,-2.7,2.7,8.1,13.5])pier(x,z)
  if(z<0)block(0,z,6.39,27.4,.4,2.62,cream,true)
  for(const y of [5.24,5.58,6.96]){
   block(0,z+.205,y,27.48,.078,.1,gold)
   block(0,z-.205,y,27.48,.078,.1,rose)
  }
  for(const x of bays){
   if(z===0)block(x,-.056,4.16,4.86,.04,1.84,'glass',true)
   for(let i=-3;i<=3;i++){
    const u=x+i*.63
    block(u,z+.246,5.98,.18,.045,.29,i%2?teal:wine)
    for(const k of ends)block(u+k*.155,z+.246,6.1,.1,.045,.12,gold)
   }
  }
 }
 // West and east timber display vitrines, solid transparent fronts.
 for(const k of ends){
  for(const z of [-7.5,-12.5,-17.5]){
   const x=k*12.78
   block(x,z,.36,1.12,3.32,.72,wood,true)
   block(x,z,2.49,1.12,3.32,.14,wood,true)
   block(x+k*.51,z,1.57,.1,3.32,1.7,wine,true)
   block(x-k*.54,z,1.57,.04,3.32,1.7,'glass',true)
   for(const j of ends){
    block(x,z+j*1.63,1.57,1.04,.04,1.7,'glass',true)
    for(const s of ends)block(x+s*.51,z+j*1.6,1.59,.065,.09,1.76,gold)
   }
   for(const j of [-1,0,1]){
    block(x,z+j,.83,.59,.63,.22,cream)
    block(x,z+j,1.14,.43,.38,.4,j?gold:teal)
    block(x,z+j,1.36,.24,.24,.04,gold)
   }
  }
  // Freestanding visitor seating is separate from the protected regalia.
  const x=k*5.4,z=-8.32
  benches.push([x,z])
  block(x,z,.46,2.78,.58,.12,wood)
  for(const j of ends)block(x+j*1.07,z,.2,.14,.48,.4,ink)
  block(x,z,.26,2.78,.58,.52,null,true)
 }
 // Marble floor borders, red aisle runner and canopy platform.
 for(let n=-10;n<=10;n++)block(n*1.24,rear/2,.001,.012,-rear,.002,'#bbac97')
 for(let n=1;n<=19;n++)block(0,-n*1.24,.002,half*2,.012,.004,'#bbac97')
 block(0,-6.32,.011,3.5,11.92,.014,wine)
 for(const k of ends)for(const x of [1.46,1.63])block(k*x,-6.32,.02,.052,11.92,.004,gold)
 // Geometric border and repeated woven diamonds kept below ankle height.
 for(let i=0;i<16;i++)for(const k of ends){
  const z=-.75-i*.71
  block(k*1.17,z,.019,.24,.24,.008,teal)
  block(k*1.17,z,.025,.11,.11,.004,gold)
 }
 block(0,-14.2,.25,4.35,3.96,.5,wood,true)
 block(0,-14.2,.54,4.28,3.88,.08,wine,true)
 for(const k of ends)for(const j of ends){
  block(k*1.86,-14.2+j*1.52,1.95,.12,.12,2.74,gold,true)
 }
 block(0,-14.2,3.39,4.28,3.92,.16,wine,true)
 for(let i=-8;i<=8;i++)block(i*.245,-12.26,3.19,.238,.08,i%2?.34:.45,i%2?gold:wine)
 block(0,-20.8,.29,4.8,3.3,.58,wood,true)
 for(const k of ends){
  const x=k*.9
  block(x,-20.8,1.16,1.06,.94,.19,wine)
  block(x,-21.2,1.85,1.03,.18,1.41,wine)
  for(const j of ends){
   block(x+j*.48,-21.2,1.58,.09,.22,2,gold)
   block(x+j*.48,-20.45,1.07,.09,.13,.98,gold)
   block(x+j*.48,-20.8,1.58,.12,.83,.1,gold)
  }
  block(x,-21.2,2.58,1.15,.24,.15,gold)
  block(x,-20.8,1.64,1.14,1.05,2.12,null,true)
 }
 // Paired painted fields behind the ceremonial furniture.
 for(const x of bays){
  block(x,rear+.34,3.68,4.7,.08,6.7,rose)
  block(x,rear+.39,3.69,4.32,.04,6.32,cream)
  block(x,rear+.43,3.69,3.78,.05,5.65,wine)
  for(const k of ends){
   block(x+k*1.94,rear+.45,3.69,.075,.04,5.86,gold)
   block(x,rear+.45,3.69+k*2.91,3.94,.04,.075,gold)
  }
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   block(x+.44*Math.cos(a),rear+.47,4.54+.44*Math.sin(a),.16,.04,.17,gold)
  }
 }
 // Small chandelier tiers with pendant drops and co-located emitters.
 for(const x of [-5.4,0,5.4])for(const z of [-7.5,-17.5]){
  block(x,z,6.92,.044,.044,1.56,gold)
  for(const j of [0,1,2]){
   const y=6.2-j*.37,r=.67-.19*j
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6,u=x+r*Math.cos(a),v=z+r*Math.sin(a)
    block(u,v,y,.067,.075,.36,i%3?marble:LANTERN)
    block(u,v,y+.22,.14,.14,.09,gold)
   }
   block(x,z,y+.22,2*r,.08,.08,gold)
   block(x,z,y+.22,.08,2*r,.08,gold)
   block(x,z,y,.08,.08,.42,gold)
  }
  lamps.push([x,z,5.33])
 }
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
 let samples=[],shoulder
 const lanes=14,pitch=2*width/lanes
 function apron(x,z){
  if(z<=landing)return base
  // The long central run has no crossfall. Only the court end fans
  // out to the surveyed edge. Same diagonal as the visible triangles.
  if(z<=transition)return base+(shoulder-base)*(z-landing)/(transition-landing)
  const f=Math.max(0,Math.min(lanes,(x+width)/pitch)),n=Math.min(lanes-1,Math.floor(f))
  const t=Math.min(1,(z-transition)/(end-transition))
  return shoulder+(samples[n]-shoulder)*t+(samples[n+1]-samples[n])*Math.min(t,f-n)
 }
 return {id,entryId:id+'-court',door,approach:end,pitch:-.065,tickEntry,
  components:[{id:'entry',glass:true,lightSource:false},...lamps.map(([x,z,y],i)=>({
   id:'crystal-'+i,glass:false,lightSource:true,light:{position:[x,y,z],kind:'lamp',
    control:'always',groupId:id,floorId:'G',color:'#ffe0ab'}}))],
  fixtures:true,streetEdges:new Set([front]),splitContact:i=>i===front,
  roof(){return false},
  wall(b,ctx){
   if(ctx.i===front&&!ctx.courtyard)this.drawElevation(b,{...ctx,T:ctx.fixtureKit.T,top:b.eave})
  },
  walkAt(px,pz){
   if(base==null)return
   const [x,z]=local(px,pz)
   if(publicAt(x,z)){tickEntry();return base}
   if(onDeck(x,z)){tickEntry();return apron(x,z)}
  },
  blockedAt(px,pz){
   const [x,z]=local(px,pz)
   if(x<-16||x>16||z<-27||z>1)return false
   if(!publicAt(x,z)&&inHost(x,z))return true
   const h=G.player?.pos&&offset&&base!=null?G.player.pos.y-offset.y-base:0
   tickEntry()
   if(hits.some(p=>h+.14<p.y+p.h/2&&h+1.65>p.y-p.h/2&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))return true
   return h<2.66&&h+1.65>0&&leaves.some(l=>{
    const q=pose(l,l.f),u=x-q.x,v=z-q.z,c=Math.cos(q.a),s=Math.sin(q.a)
    return Math.abs(u*c-v*s)<panel/2&&Math.abs(u*s+v*c)<depth/2
   })
  },
  mapAt(px,pz,y){
   if(base==null)return
   const [x,z]=local(px,pz),h=y+ground(ox,oz)-base
   if(!publicAt(x,z)||h<-.4||h>high)return
   return {name,id:'G',room:room.name,plans,x,z,outline:true,planAngle:-angle,
    obstacles:snapshot(false),reviewObstacles:()=>snapshot(leaves.every(l=>l.hit&&l.mesh))}
  },
  interior(b,ctx){
   owner=ctx.parent;ground=ctx.ground;offset=ctx.offset
   const bed=(x,z)=>ground(...world(x,z))
   samples=Array.from({length:lanes+1},(_,i)=>bed(-width+i*pitch,end)+.082)
   base=Math.max(bed(-leaf,0),bed(leaf,0),bed(0,0),...samples)
   for(let i=0;i<=lanes;i++)for(let j=0;j<=4;j++)
    base=Math.max(base,bed(i*pitch-width,j*landing/4))
   // Keep a level turning space clear of the entire 1.137 m swing.
   // Avoid adding the old fixed 45 cm to the highest point of the court.
   const lowEdge=Math.min(...samples),highEdge=Math.max(...samples)
   shoulder=(lowEdge+highEdge)/2
   base=Math.max(base,bed(0,0)+.18)
   // Sample the sloped run too. Preserve the court seam at z=end.
   for(let i=0;i<=lanes;i++)for(let j=1;j<=12;j++){
    const z=landing+(transition-landing)*j/12
    shoulder=Math.max(shoulder,bed(i*pitch-width,z)+.082)
   }
   base=Math.max(base,shoulder+.1)
   for(const l of leaves){l.hit=null;l.mesh=null}
   if(!ctx.store||!offset)return
   resumeEntry()
   const hit=(x,z,w,d,lo,hi,a=0,more=null)=>{
    const [u,v]=world(x,z),y=offset.y+base
    const solid=ctx.solid(u+offset.x,v+offset.z,w/2,d/2,angle+a,y+lo,y+hi,more?'smooth':'wall',more)
    ctx.store.add(solid)
    return solid
   }
   for(const p of hits)hit(p.x,p.z,p.w,p.d,p.y-p.h/2,p.y+p.h/2,0,
    Math.abs(p.z)<.15&&Math.abs(p.x)<=1.4&&p.w<3?{noGrip:true}:null)
   hit(0,end/2,width*2,end,Math.min(...samples)-base-1,0,0,{
    sampleTop:(u,v)=>offset.y+apron(...local(u-offset.x,v-offset.z))})
   for(const l of leaves){
    const q=pose(l,l.f)
    l.hit=hit(q.x,q.z,panel,depth,0,2.66,q.a,{noGrip:true,sweepRadius:2.6})
   }
   if(b.eave>base+5.08)hit(0,0,len,.4,5.08,b.eave-base)
  },
  drawElevation(b,{i,T,parent,box,tri,quad,top}){
   if(i!==front)return false
   if(b.doors.some(d=>d.primary&&d.x===ox&&d.z===oz))return true
   const live=owner===parent&&base!=null
   const y0=live?base:b.base+.92
   b.doors.push({...door,y:y0,thresholdSteps:live?Array.from({length:12},(_,i)=>({
    from:-width,to:width,y:apron(0,end*i/11)})):[]})
   const pt=(x,z,y)=>{const [u,v]=world(x,z);return [u,y0+y,v]}
   const draw=(x,z,y,w,d,h,col,a=0)=>box(...pt(x,z,y),w,h,d,angle+a,col)
   for(const p of parts)draw(p.x,p.z,p.y,p.w,p.d,p.h,p.color)
   if(top-y0>5.08)draw(0,0,(5.08+top-y0)/2,len,.4,top-y0-5.08,rose)
   draw(0,.21,top-y0-.19,len+.32,.84,.25,cream)
   // Cusped arcade profiles. Inner edges and gilt bands use identical samples.
   for(const z of [0,-5,-10,-15,-20])for(const x of bays){
    function curve(i){
     const a=Math.PI*i/36
     return [x-2.43*Math.cos(a),3.18+1.57*Math.sin(a)+.145*Math.abs(Math.sin(9*a))]
    }
    for(let i=0;i<36;i++){
     const [a,h]=curve(i),[b,j]=curve(i+1)
     for(const k of ends){
      const t=z+k*.202
      quad(pt(a,t,h),pt(b,t,j),pt(b,t,5.08),pt(a,t,5.08),z===0?rose:cream)
      quad(pt(a,t+k*.005,h),pt(b,t+k*.005,j),pt(b,t+k*.005,j+.085),pt(a,t+k*.005,h+.085),gold)
     }
     quad(pt(a,z-.202,h),pt(a,z+.202,h),pt(b,z+.202,j),pt(b,z-.202,j),cream)
    }
   }
   if(live){
    draw(0,landing/2,-.5,width*2,landing,1,tile)
    for(let i=0;i<lanes;i++){
     const x=-width+i*pitch,r=x+pitch
     const col=i===0||i===lanes-1?rose:i%2?tile:'#e5bb90'
     const below=([x,y,z])=>[x,y-1,z]
     const vertex=(u,v)=>pt(u,v,apron(u,v)-base)
     for(const [near,far] of [[landing,transition],[transition,end]]){
      const a=vertex(x,near),b=vertex(x,far),c=vertex(r,far),d=vertex(r,near)
      tri(a,b,c,col);tri(a,c,d,col)
      if(far===end)quad(b,c,below(c),below(b),rose)
      if(i===0)quad(a,b,below(b),below(a),tile)
      if(i===lanes-1)quad(d,c,below(c),below(d),tile)
     }
    }
   }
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

   // Suspended rings join the gilded crossbars at all twelve drops.
   const ringGeo=new T.TorusGeometry(1,.039,6,36)
   for(const [x,z,y] of lamps){
    for(let i=0;i<3;i++){
     const r=.67-.19*i,m=new T.Mesh(ringGeo,metal)
     m.rotation.x=Math.PI/2;m.position.set(x,6.42-i*.37,z);m.scale.setScalar(r);root.add(m)
    }
    if(x===0||z===-7.5){
     const lamp=new T.PointLight(0xffe0ab,43,12,2)
     lamp.position.set(x,y,z);root.add(lamp)
    }
   }
   let release
   if(live&&offset){
    const origin=offset,covers=G.sys.rainCovers??=new Map()
    const volumes=[{x:0,z:rear/2,w:2*half,t:-rear,bottom:-.26,top:high}]
    const unbind=bindVisitSlab(ground,parent,[ox,oz,Math.cos(angle),Math.sin(angle)],
      [[-half,half,0,-rear]])
    const seats=benches.map(([x,z])=>{
     const frame=new T.Matrix4()
     frame.makeRotationY(angle)
     frame.setPosition(...pt(x,z,0))
     const room={get inside(){
      const player=G.player,p=player?.pos
      if(!p||Math.abs(p.y-origin.y-y0)>.16)return false
      const [u,v]=local(p.x-origin.x,p.z-origin.z)
      return publicAt(u,v)&&Math.abs(u-x)<=1.1&&v-z<=1.55&&v-z>=-.01&&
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
     detach();unbind?.()
     parent.removeEventListener('added',attach)
     parent.removeEventListener('removed',detach)
    }
   }
   geo.addEventListener('dispose',()=>{
    ringGeo.dispose()
    release?.();glass.dispose();trim.dispose();metal.dispose()
   })
   return true
  }}
}
