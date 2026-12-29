// map-ref: victoria-sg-atrium
// Victoria Theatre and Victoria Concert Hall, Singapore. 2026-12-28.
// OpenFreeMap 20261220_080001_pt 14/12918/8133, 38998200. Match corners,
// not the nonunique id. Mapped inner ring is the glazed atrium roof light.
// https://web-assets.sso.org.sg/documents/SSO-Open-House-Event-Guide.pdf#page=5
// SSO 2026: lawn / tower, central through route, drop-off, right-hand
// stairs to L2 Concert Hall foyer. High confidence topology only.
// https://www.artshousegroup.sg/images/venues-microsite/vtvch/venue/VTVCH_VenueSalesKit_A4%E2%80%932020_Upd10May2023.pdf#page=6
// 10 May 2023 kit, both directions: rusticated arches, glazed roof,
// balcony, dark strip paving and spiral. Front and stair references:
// https://web-assets.sso.org.sg/images/_1200x630_crop_center-center_82_none/Victoria-Concert-Hall-4.jpg?mtime=1773641208
// https://web-assets.sso.org.sg/images/_620xAUTO_crop_center-center_none/174830/SSO-16Feb-234.jpg
// https://www.venuexplorer.com.sg/uploads/VX_VictoriaConcertHall4.jpg
// SSO guide p5 shows two stalls doors. Venue kit p6 shows pale veined
// flooring, bronze mesh on the spiral and a continuous luminous base.
// SSO stair photograph above: suspended tiered brass lamps, black seats.
// Finishes interpreted procedurally. No temporary event exhibits assumed.
// Estimated dimensions, rise, operation of glass leaves, finishes and fittings.
// No ticketed rooms, lifts, toilets, upper spiral access or Theatre wing.
// straits-raffles already owns the bronze. Do not create another statue.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../benches.js'

const id='victoria-sg',name='Victoria Theatre and Victoria Concert Hall'
const stone='#e3ded2',ivory='#faf5e7',ash='#a39e95',iron='#3e4649',brass='#b4915e'
const sides=[-1,1],H=4.8,back=-46.55,half=4.8
export function apply(data,frame,key,i,j){
 if(i!==12918||j!==8133)return
 const [cx,cz]=frame.position(1.2881,103.8506)
 for(const cell of data.cells.values())for(const b of cell.houses){
  if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)continue
  const rim=b.rim?.[0]
  if(!rim||Math.hypot(b.x-cx-110,b.z-cz+27)>35)continue
  const edge=(x,z,u,v)=>rim.findIndex(([a,d],n)=>{
   const [p,q]=rim[(n+1)%rim.length]
   const near=(a,d,x,z)=>Math.hypot(a-cx-x,d-cz-z)<1.35
   return near(a,d,x,z)&&near(p,q,u,v)||near(a,d,u,v)&&near(p,q,x,z)
  })
  const front=edge(137.3,-24.8,121.8,-2.7),rear=edge(89,-36.7,93.7,-43.9)
  if(front<0||rear<0)continue
  const [a,d]=rim[front],[p,q]=rim[(front+1)%rim.length]
  const X=(a+p)/2,Z=(d+q)/2,angle=Math.atan2(Math.abs(q-d),Math.abs(a-p))
  const c=Math.cos(angle),s=Math.sin(angle)
  const world=(x,z)=>[X+x*c+z*s,Z+z*c-x*s]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const holes=b.rim.slice(1)
  // The district passes only an edge number for interior contacts.
  // Never suppress an unrelated courtyard wall.
  if(holes.some(r=>!r.every(pt=>{
   const [x,z]=local(...pt)
   return Math.abs(Math.abs(x)-4.75)<1.4&&Math.abs(z+20.4)<8
  })))continue
  const art=venue({world,local,angle,c,s,X,Z,front,rear,rim:rim.map(pt=>local(...pt)),holes})
  Object.assign(b,handmade,{campusArt:art,name,anchor:art.door,unknown:false,
    shape:'flat',pitched:false,height:18.6,colour:stone,tile:'#777775'})
  const fits=data.treeFits,paved=data.mask?.paving
  const path=(a,d,r=0)=>{
   const [x,z]=local(a,d)
   return Math.abs(x)<=1.65+r&&z>=back-3-r&&z<=4+r
  }
  if(fits)data.treeFits=(a,d,r=0)=>!path(a,d,r)&&fits(a,d,r)
  if(data.mask)data.mask.paving=(a,d)=>path(a,d)||paved?.(a,d)
  return
 }
}

function venue({world,local,angle,c,s,X,Z,front,rear,rim,holes}){
 const door={x:X,z:Z,length:2.4,primary:true,normal:angle}
 const plans=[],pieces=[],contacts=[],obstacles=[],panes=[],leaves=[],lamps=[],benches=[]
 function level(key,y,label,r){
  const x=Math.min(...r.map(p=>p[0])),z=Math.min(...r.map(p=>p[1]))
  const room={name:label,id:id+key,kind:'hall',x,z,w:Math.max(...r.map(p=>p[0]))-x,
   d:Math.max(...r.map(p=>p[1]))-z,visitRings:[r]}
  const f={id:key,floorLabel:key,y,building:id,estimated:true,partial:true,revision:3,
   source:'https://web-assets.sso.org.sg/documents/SSO-Open-House-Event-Guide.pdf#page=5',
   rooms:[room],doors:[],features:[],windows:[],footprints:[],furniture:[]}
  plans.push(f)
  return f
 }
 // Keep the street opening, map exit and contact registration on one ID.
 door.id=id+'-lawn'
 const atrium=level('1',0,'Atrium',[[-half,back],[half,back],[half,-7.5],[8,-7.5],[8,0],[-half,0]])
 const foyer=level('2',H,'Concert Hall Main Foyer',[[half,-15],[23,-15],[23,-2],[8,-2],[8,-7.5],[half,-7.5]])
 for(const f of plans)f.features.push({id:id+'-stair-'+f.id,connectionId:id+'-stair',
   kind:'stairs',name:'Concert Hall stairs',x:6.4,z:f===atrium?-2.6:-12.4,to:[f===atrium?'2':'1']})
 function put(x,z,w,t,lo,hi,col,type){
  const p={x,z,w,t,lo,hi,col,type}
  if(col)pieces.push(p)
  if(!type)return
  contacts.push(p)
  if(type==='roof'||type==='thing')return
  obstacles.push([x,lo,z,w,hi-lo,t])
  for(const f of plans)if(lo<f.y+1.85&&hi>f.y+.13){
   // A wall can rise through both storeys without adjoining both rooms.
   // Trim only the plan footprint, never the physical wall or obstacle.
   if(f===foyer){
    if(hi<=H+1.4&&lo>=H&&x-w/2>=8){
     f.furniture.push([x,z,w,t])
     continue
    }
    if(x+w/2<half-.01||z-t/2> -2||z+t/2< -15)continue
    const a=Math.max(-15.2,z-t/2),b=Math.min(-1.8,z+t/2)
    if(b<=a)continue
    f.footprints.push({kind:'partition',points:[[x-w/2,a],[x+w/2,a],[x+w/2,b],[x-w/2,b]]})
    continue
   }
   if(hi<f.y+1.5)f.furniture.push([x,z,w,t])
   else f.footprints.push({kind:'partition',points:[[-1,-1],[1,-1],[1,1],[-1,1]]
    .map(([a,b])=>[x+a*w/2,z+b*t/2])})
  }
 }
 const wall=(...args)=>put(...args,'wall')
 const slab=(x,z,w,t,y,col)=>put(x,z,w,t,y-.18,y,col,'roof')
 const pane=(x,z,w,lo,hi)=>{panes.push({x,z,w,lo,hi});wall(x,z,w,.045,lo,hi,null)}
 const ends=[{z:0,k:1,title:'Empress Lawn',reach:4},{z:back,k:-1,title:'Drop-off',reach:3}]
 for(const {z,k,title} of ends){
  atrium.features.push({id:k>0?door.id:id+'-dropoff',kind:'exit',name:title,x:0,z,to:[],publicEntry:true,outdoors:true})
  atrium.doors.push([0,z,2.4,0])
  const span=k>0?Math.abs(rim[front][0]-rim[(front+1)%rim.length][0])/2:4.55
  for(const side of sides){
   if(side>0&&k>0){
    // Two existing Empress Lawn axes line up with the upper foyer.
    // Open the shell only above the stone sill. Avoid a second pane
    // in the inner wall. Recess depths and glazing are estimates.
    const width=span-2.7,mid=(span+2.7)/2
    wall(mid,z,width,.42,-2,6,stone)
    wall(mid,z,width,.42,11.4,18.6,stone)
    for(const [a,b] of [[2.7,8.42],[9.78,11.42],[12.78,span]])
     wall((a+b)/2,z,b-a,.42,6,11.4,stone)
   }else wall(side*(span+2.7)/2,z,span-2.7,.42,-2,18.6,stone)
   pane(side*1.95,z-.12*k,1.5,0,2.85)
   for(const j of [1.23,2.66])wall(side*j,z-.12*k,.075,.09,0,2.85,iron)
   const outline={kind:'partition',points:[]}
   atrium.footprints.push(outline)
   leaves.push({k,side,z,x:side*.6,slide:0,outline})
   for(let i=0;i<12;i++)put(side*(span+2.7)/2,z+.23*k,span-2.7,.07,i*.46,i*.46+.4,ash)
  }
  wall(0,z,5.4,.42,4.4,18.6,stone)
  pane(0,z-.12*k,5.4,2.85,4.4)
  put(0,z-.12*k,5.4,.095,2.8,2.88,iron)
  for(let j=-2;j<=2;j++)put(j,z-.12*k,.045,.08,2.88,4.4,iron)
 }
 // The first three metres are a level turn. Stair well stays open above
 // every nosing. The upper landing runs across to the marble foyer.
 slab(0,back/2,9.6,-back,0,'#655d55')
 slab(6.4,-1.5,3.2,3,0,stone)
 slab(6.4,-13.5,3.2,3,H,stone)
 slab(15.5,-8.5,15,13,H,null)
 for(let i=0;i<30;i++){
  const z=-3-(i+.5)*.3,y=(i+1)*.16
  put(6.4,z,3.2,.3,-.15,y,i%2?stone:'#d4cbbc','thing')
  put(6.4,z+.12,3.1,.04,y,y+.004,brass)
  // The former left guard (4.845..4.935) was inside the wall
  // (4.8..4.98). Keep handrails on the exposed faces of both strings.
  for(const x of [5.07,7.85])put(x,z,.065,.3,y,y+1,null,'wall')
 }
 wall(4.89,(back-3)/2,.18,-back-3,0,12,stone)
 wall(-4.89,back/2,.18,-back,0,12,stone)
 // Stop the stair cheek at the underside of the foyer slab. Split off
 // the short section ahead of it so its top still meets the guard.
 wall(8.09,-7,.18,10,0,H-.18,stone)
 wall(8.09,-1.105,.18,1.79,0,H,stone)
 wall(7.98,-7,.12,10,H,H+1.05,stone)
 // https://www.venuexplorer.com.sg/uploads/VX_VictoriaConcertHall5.jpg
 // Marble foyer, side daylight, counter and moulded ceiling beside stalls.
 // https://www.dbz.de/imgs/102508729_cec91dda5a.jpg
 // Retain the spiral and both stalls approaches. No public exit here.
 wall(15.5,-1.9,15,.2,H,6,stone)
 wall(15.5,-1.9,15,.2,10.8,11,stone)
 for(const [a,b] of [[8,8.42],[9.78,11.42],[12.78,23]])
  wall((a+b)/2,-1.9,b-a,.2,6,10.8,stone)
 for(const x of [9.1,12.1]){
  for(const k of sides)put(x+k*.73,-1.005,.1,1.59,6,10.8,ivory)
  put(x,-1.005,1.36,1.59,5.86,6,stone)
  put(x,-1.005,1.36,1.59,10.8,11.4,ivory)
  pane(x,.08,1.36,6,11.4)
  for(const k of sides)put(x+k*.645,.155,.07,.12,6,11.4,brass)
  put(x,.155,.055,.12,6,11.4,iron)
  for(let n=1;n<8;n++)put(x,.15,1.22,.08,6+n*.675-.02,6+n*.675+.02,ivory)
 }
 // Counter footprint includes the overhang. Leave a clear visitor aisle
 // between its face and the circular guard. No implied service interaction.
 const counter={x:20.9,z:-6.8,w:1.08,d:4.1}
 wall(counter.x,counter.z,counter.w,counter.d,H,H+1.06,null)
 put(counter.x,counter.z,.87,3.89,H,H+.10,brass)
 put(counter.x,counter.z,.96,3.98,H+.10,H+.98,ivory)
 for(const k of sides)put(counter.x+k*.49,counter.z,.02,3.98,H+.18,H+.21,brass)
 for(const z of [-12.9,-3.6])put(15.5,z,15,.18,10.69,11,ivory)
 for(const x of [10.4,14,18,21.6])put(x,-8.25,.16,9.12,10.76,11,stone)
 wall(23.1,-8.5,.2,13,H,11,stone)
 wall(13.9,-15.1,18.2,.2,H,11,stone)
 slab(13.9,-7.5,18.2,15,11.18,ivory)
 wall(4.89,-1.5,.18,3,4.6,12,ivory)
 // Roof opening follows the mapped light well. End soffits stop at the glass.
 slab(0,-6.65,9.6,13.3,12.18,stone)
 slab(0,(back-27.45)/2,9.6,-back-27.45,12.18,stone)
 put(0,-20.375,9.6,14.15,12,12.08,null,'roof')
 for(let i=0;i<=10;i++)put(0,-13.3-i*1.415,9.6,.1,11.8,12,iron)
 for(let j=-2;j<=2;j++)put(j*1.8,-20.375,.07,14.15,11.88,12,iron)
 // Rusticated arcade, alternating oak strips, paired column bases.
 for(let j=0;j<92;j++){
  put(0,-.4-j*.5,9.59,.488,0,.009,['#766e66','#615751','#857970','#675d52'][j%4])
 }
 for(const k of sides){
  for(let j=0;j<7;j++){
   const z=-6-j*5.85
   wall(k*4.53,z,.55,.72,0,11.95,ivory)
   put(k*4.5,z,.72,1,0,.48,ash)
   for(const h of [3.5,5.6,10.5])put(k*4.5,z,.77,1,h,h+.3,stone)
   if(j===6)continue
   const mid=z-2.925
   put(k*4.77,mid,.08,3.5,0,3.5,iron)
   // Curved heads and stone archivolts share the spring line.
   for(const side of sides)put(k*4.69,mid+side*1.86,.22,.22,0,3.5,stone)
   for(let m=-2;m<=2;m++)put(k*4.69,mid+m*.62,.09,.045,0,3.5,brass)
   for(let m=0;m<9;m++)put(k*4.72,mid,.17,5.85,6.4+m*.52,6.44+m*.52,ivory)
  }
  put(k*4.53,-23,.56,39,5.87,6.22,ivory)
  const z=k<0?-10:-34
  benches.push([k*3.5,z,-k*Math.PI/2])
  wall(k*3.5,z,.58,2.78,0,.52,null)
  put(k*3.5,z,.44,2.5,0,.29,'#252727')
  put(k*3.5,z,.58,2.78,.29,.32,brass)
  for(let n=-1;n<=1;n++)put(k*3.5,z+n*.926,.58,.917,.32,.52,iron)
  for(const x of [5.25,9.1,12.1]){
   if(k>0&&x>8){
    put(x,.32,1.77,.26,11.4,11.68,ivory)
    continue
   }
   put(k*x,.31,1.36,.23,6,11.4,iron)
   for(let m=-1;m<=1;m++)put(k*x+.58*m,.45,.065,.1,6,11.4,ivory)
   for(let m=0;m<8;m++)put(k*x,.45,1.34,.1,6+m*.75,6.06+m*.75,ivory)
   put(k*x,.4,1.77,.4,11.4,11.68,ivory)
  }
  for(const x of [3.2,3.98])put(k*x,.46,.54,.8,5,15.4,ivory)
 }
 for(const h of [5,14.75,15.3,18.35])put(0,.4,27,.8,h,h+.24,ivory)
 // Cross-gallery above the passage. Keep the route below clear.
 slab(0,-8.5,9.6,2.5,6.22,stone)
 for(const z of [-9.72,-7.28]){
  put(0,z,9.6,.22,7.12,7.29,ivory)
  for(let n=-15;n<=15;n++)put(n*.3,z,.145,.15,6.22,7.12,ivory)
 }
 // Clock tower and belfry.
 put(0,-3.5,7.3,7.3,18.6,41,stone,'wall')
 for(const h of [19,20,34.5,39.3,40.7])put(0,-3.5,8.1,8.1,h,h+.45,ivory)
 for(let n=-2;n<=2;n++)put(n*1.15,.19,.75,.1,35.6,38.5,iron)
 for(let m=0;m<15;m++)put(0,-3.5,8-m*.46,8-m*.46,41.15+m*.29,41.44+m*.29,ivory)
 // Closed timber stalls doors with recessed panels, pulls and stone reveals.
 for(const x of [12,19]){
  wall(x,-14.94,2.65,.16,H,H+3.34,'#603c2a')
  for(const k of sides){
   put(x+k*1.42,-14.92,.18,.23,H,H+3.5,ivory)
   put(x+k*.66,-14.845,1.18,.035,H+.24,H+3.19,'#815439')
   for(let n=0;n<6;n++)put(x+k*(.16+n*.2),-14.823,.012,.012,H+.25,H+3.18,'#65432e')
   put(x+k*.12,-14.78,.04,.055,H+.83,H+1.47,brass)
   for(const h of [.86,1.44])put(x+k*.12,-14.81,.035,.08,H+h,H+h+.035,brass)
   put(x+k*.66,-14.83,1.26,.035,H+.03,H+.18,brass)
  }
  put(x,-14.91,3.1,.26,H+3.34,H+3.58,ivory)
  put(x,-14.88,3.24,.31,H+3.55,H+3.64,stone)
 }
 for(const [a,b] of [[4.98,10.48],[13.52,17.48],[20.52,23]]){
  put((a+b)/2,-14.96,b-a,.08,H,H+.22,ash)
  put((a+b)/2,-14.95,b-a,.1,H+1,H+1.06,ivory)
 }
 for(const h of [9.95,10.15,10.55])put(13.99,-14.91,18.02,.2,h,h+.12,ivory)
 // Guard around the sculptural spiral. No fictitious third-floor stop.
 wall(16,-8,4.5,4.5,H,H+.9,null)
 for(const [x,z,h] of [[0,-4,5],[0,-15,7],[0,-26,7],[0,-39,5],[6.4,-10,8],[12,-11,9],[20.9,-6.8,8.55]]){
  lamps.push([x,h,z])
  const ceil=x?11:12
  put(x,z,.048,.048,h,ceil,brass)
  put(x,z,.2,.2,h,h+.08,brass)
 }
 let floor,origin,terrain,last=0
 function sync(l){
  l.x=l.side*(.6+1.36*l.slide)
  l.outline.points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
   [l.x+.6*u,l.z+.045*l.k+.035*v])
  l.group?.position.set(l.x,0,l.z+.045*l.k)
  if(l.hit){
   const [x,z]=world(l.x,l.z+.045*l.k)
   l.hit.x=origin.x+x;l.hit.z=origin.z+z
  }
 }
 for(const leaf of leaves)sync(leaf)
 let live
 function refresh(){
  live=obstacles.concat(leaves.map(l=>[l.x,0,l.z+.045*l.k,1.2,2.8,.07]))
  plans[0]={...atrium}
 }
 refresh()
 function tick(init=false){
  const p=G.player?.pos
  if(!origin||!p)return
  const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
  if(init!==true&&dt<.004)return
  last=now
  const [x,z]=local(p.x-origin.x,p.z-origin.z)
  let changed=false
  for(const l of leaves){
   const open=Math.abs(p.y-origin.y-floor)<2.7&&Math.hypot(x,z-l.z)<3.8
   const next=init===true?Number(open):Math.max(0,Math.min(1,l.slide+(open?1:-1)*dt*4))
   if(next===l.slide)continue
   l.slide=next
   sync(l)
   changed=true
  }
  if(changed)refresh()
 }
 function route(x,z){
  if(z<back||z>0)return
  if(Math.abs(x)<=half)return 0
  if(x>=half&&x<=8&&z>=-15)return Math.min(H,Math.max(0,Math.floor((-z-3)/.3+1)*.16))
  if(x>=8&&x<=23&&z>=-15&&z<=-2)return H
 }
 function inside(x,z){
  let hit=false
  for(let n=0,m=rim.length-1;n<rim.length;m=n++){
   const [a,d]=rim[n],[p,q]=rim[m]
   if((d>z)!==(q>z)&&x<a+(p-a)*(z-d)/(q-d))hit=!hit
  }
  return hit
 }
 const apron=(x,z)=>Math.abs(x)<=1.65&&((z>=0&&z<=4)||(z<=back&&z>=back-3))
 function grade(x,z){
  const e=z>=0?ends[0]:ends[1]
  const u=Math.min(5,Math.max(0,Math.floor((x+1.65)/.55))),a=(x+1.65)/.55-u
  const d=(z-e.z)*e.k/.5,v=Math.min(e.reach*2-1,Math.max(0,Math.floor(d))),b=d-v
  const [A,B]=e.grid[v].slice(u),[D,C]=e.grid[v+1].slice(u)
  return a>b?A*(1-a)+B*(a-b)+C*b:A*(1-b)+D*(b-a)+C*a
 }
 const edges=new Set([front,rear])
 return {id,door,entryId:id+'-lawn',approach:7,pitch:-.09,streetEdges:edges,wall(){},
  tickEntry:()=>tick(),splitContact:i=>edges.has(i),roof(){return false},
  innerRingArt:{splitContact:()=>true,drawElevation(b,{x,z,u,v,box,top,base}){
   const y=(floor??base)+12
   if(top>y)box((x+u)/2,(top+y)/2,(z+v)/2,Math.hypot(u-x,v-z),top-y,.16,Math.atan2(z-v,u-x),stone)
   return true
  }},
  components:[{id:'atrium-glass',glass:true,lightSource:false},...lamps.map((position,n)=>({
   id:id+n,glass:false,lightSource:true,light:{position,kind:'lamp',floorId:position[0]?'2':'1',
     control:'always',groupId:id,color:'#ffedcb'}}))],
  blockedAt(a,d){
   const [x,z]=local(a,d)
   if(Math.abs(x)>42||z>10||z< -57)return false
   tick()
   const h=route(x,z)
   if(h==null&&!apron(x,z)&&inside(x,z))return true
   if(leaves.some(l=>Math.abs(x-l.x)<.6&&Math.abs(z-l.z-.045*l.k)<.035))return true
   return contacts.some(p=>p.type==='wall'&&p.lo<(h??0)+1.8&&p.hi>(h??0)+.13&&
    Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.t/2)
  },
  walkAt(a,d){
   if(floor==null)return
   const [x,z]=local(a,d),h=route(x,z)
   if(h!=null){tick();return floor+h}
   if(apron(x,z)){tick();return grade(x,z)}
  },
  mapAt(a,d,y){
   if(floor==null)return
   const [x,z]=local(a,d),h=route(x,z),feet=y+terrain(X,Z)-floor
   if(h==null||z>=0||z<=back||feet<h-.65||feet>h+2.3)return
   const f=(x>8||(x>half&&z<=-7.5))?foyer:atrium
   return {name,plans,id:f.id,room:f.rooms[0].name,x,z,planAngle:-angle,obstacles:live,outline:true}
  },
  interior(b,{ground,offset,store,solid,tri}){
   terrain=ground;origin=offset
   floor=ground(X,Z)+.065
   for(const e of ends){
    const {z,k,reach}=e
    e.grid=Array.from({length:reach*2+1},(_,j)=>Array.from({length:7},(_,i)=>{
     const t=j*.5/reach
     return floor+(ground(...world(i*.55-1.65,z+k*reach))+.015-floor)*t
    }))
    const node=(i,j)=>{
     const [a,d]=world(i*.55-1.65,z+k*j*.5)
     return [a,e.grid[j][i],d]
    }
    for(let j=0;j<reach*2;j++)for(let i=0;i<6;i++){
     const A=node(i,j),B=node(i+1,j),C=node(i+1,j+1),D=node(i,j+1)
     const col=(i+j)%2?ash:'#b6b0a5'
     if(k>0){tri(A,D,C,col);tri(A,C,B,col)}
     else{tri(A,B,C,col);tri(A,C,D,col)}
    }
   }
   b.doors.push({...door,y:floor})
   const [a,d]=world(0,back)
   b.doors.push({id:id+'-dropoff',x:a,z:d,length:2.4,normal:angle+Math.PI,y:floor})
   if(!store||!offset)return
   const hit=(x,z,w,t,lo,hi,type,extra={})=>{
    const [p,q]=world(x,z),y=offset.y+floor
    return store.add(solid(p+offset.x,q+offset.z,w/2,t/2,angle,y+lo,y+hi,type,{noGrip:true,...extra}))
   }
   for(const p of contacts)hit(p.x,p.z,p.w,p.t,p.lo,p.hi,p.type==='wall'?'smooth':p.type,
    p.type==='thing'?{stair:true}:{})
   for(const e of ends){
    const heights=e.grid.flat()
    hit(0,e.z+e.k*e.reach/2,3.3,e.reach,Math.min(...heights)-.18,Math.max(...heights),'smooth',{
     sampleTop(a,d){
      const [x,z]=local(a-offset.x,d-offset.z)
      return offset.y+grade(Math.max(-1.65,Math.min(1.65,x)),e.z+e.k*Math.max(0,Math.min(e.reach,e.k*(z-e.z))))
     }
    })
   }
   for(const r of holes)r.forEach((pt,n)=>{
    const [x,z]=pt,[u,v]=r[(n+1)%r.length]
    store.add(solid(offset.x+(x+u)/2,offset.z+(z+v)/2,Math.hypot(x-u,z-v)/2,.08,
     Math.atan2(z-v,u-x),offset.y+floor+12,offset.y+b.base+b.height,'wall'))
   })
   for(const l of leaves)l.hit=null
   tick(true)
   for(const l of leaves){
    sync(l)
    l.hit=hit(l.x,l.z+.045*l.k,1.2,.07,0,2.8,'smooth',{sweepRadius:2.5})
   }
  },
  drawElevation(b,{i,box,T,parent,base}){
   if(i!==front)return i===rear
   const y=floor??base
   for(const p of pieces){
    const [x,z]=world(p.x,p.z)
    box(x,y+(p.lo+p.hi)/2,z,p.w,p.hi-p.lo,p.t,angle,p.col)
   }
   const releaseSlab=terrain&&bindVisitSlab(terrain,parent,[X,Z,c,s],
    [[-half,half,0,-back],[-1.65,1.65,-4,3-back]])
   // Walker return c3be3a76e5: sloping street tiles through the turn.
   // The entry and rear pavement share the first slot. The third rectangle
   // fits only the supported side landing and staircase, never the street.
   const releaseStair=terrain&&bindVisitSlab(terrain,parent,[X,Z,c,s],[[half,8,0,12]])
   const root=new T.Group()
   root.position.set(X,y,Z);root.rotation.y=angle;parent.add(root)
   const covers=G.sys.rainCovers??=new Map()
   covers.set(root,[{x:0,z:back/2,w:9.6,t:-back,bottom:-.18,top:12.18},
    {x:6.4,z:-7.5,w:3.2,t:15,bottom:-.18,top:11.18},
    {x:15.5,z:-8.5,w:15,t:13,bottom:H-.18,top:11.18}])
   for(const [x,z,r] of benches){
    const [p,q]=world(x,z)
    const seating={get inside(){
     const pos=G.player?.pos
     if(!pos||!origin||Math.abs(pos.y-origin.y-y)>.65)return false
     const [a,b]=local(pos.x-origin.x,pos.z-origin.z)
     return route(a,b)===0&&Math.abs(b-z)<2.4&&Math.abs(a)<=Math.abs(x)+.06
    }}
    addBench(parent,new T.Matrix4().makeRotationY(angle+r).setPosition(p,y,q),origin,seating)
   }
   const plane=new T.PlaneGeometry(),cube=new T.BoxGeometry(),dial=new T.CircleGeometry(1,48)
   const glass=new T.MeshStandardMaterial({color:0xb2d8e4,transparent:true,opacity:.23,
    side:T.DoubleSide,depthWrite:false,forceSinglePass:true,roughness:.13})
   const dark=new T.MeshStandardMaterial({color:iron}),white=new T.MeshStandardMaterial({color:ivory})
   const gold=new T.MeshStandardMaterial({color:brass,metalness:.35,roughness:.35})
   function mesh(owner,geo,mat,x,h,z,w,t,d){
    const obj=new T.Mesh(geo,mat)
    obj.position.set(x,h,z);obj.scale.set(w,t,d);owner.add(obj)
    return obj
   }
   mesh(root,plane,glass,0,12,-20.375,9.6,14.15,1).rotation.x=-Math.PI/2
   for(const p of panes)mesh(root,plane,glass,p.x,(p.lo+p.hi)/2,p.z,p.w,p.hi-p.lo,1)
   const groups=[]
   for(const l of leaves){
    const group=new T.Group()
    groups.push(group);root.add(group);l.group=group;sync(l)
    mesh(group,plane,glass,0,1.4,0,1.2,2.8,1).onBeforeRender=()=>tick()
    for(const k of sides){
     mesh(group,cube,dark,k*.582,1.4,0,.036,2.8,.055)
     mesh(group,cube,dark,0,1.4+k*1.365,0,1.2,.07,.06)
     mesh(group,cube,gold,-l.side*.48,1.22,k*.05,.032,.58,.05)
    }
   }
   const arch=new T.CircleGeometry(1.75,36,0,Math.PI)
   const reveal=new T.RingGeometry(1.75,1.98,36,1,0,Math.PI)
   for(const k of sides)for(let j=0;j<6;j++){
    const z=-8.925-j*5.85
    mesh(root,arch,dark,k*4.73,3.5,z,1,1,1).rotation.y=-k*Math.PI/2
    mesh(root,reveal,white,k*4.59,3.5,z,1,1,1).rotation.y=-k*Math.PI/2
   }
   const glow=new T.MeshBasicMaterial({color:0xffeac0})
   const drum=new T.CylinderGeometry(1,1,1,32)
   for(const [x,h,z] of lamps){
    const radius=x?.25:.49
    for(const dy of (x?[0]:[0,.52,.99])){
     mesh(root,drum,gold,x,h+dy,z,radius,.09,radius)
     mesh(root,drum,glow,x,h+dy-.14,z,radius*.89,.2,radius*.89)
     mesh(root,drum,gold,x,h+dy-.25,z,radius*.93,.04,radius*.93)
    }
   }
   // Pitch follows the unchanged 30 x 160 mm rise and 300 mm going.
   for(const x of [5.07,7.85]){
    for(const [mat,h,w] of [[gold,.92,.072],[glow,.83,.028]]){
     mesh(root,cube,mat,x,h+2.48,-7.5,w,w,10.2).rotation.x=Math.atan2(H,9)
    }
    for(let n=0;n<30;n+=3)mesh(root,cube,dark,x,n*.16+.61,-3.15-n*.3,.045,.9,.045)
   }
   // Veining and joints share a single repeating texture. Preserve the
   // structural floor and put its polished finish below the door kickplates.
   const pixels=new Uint8Array(256*256*4),tau=Math.PI*2
   for(let j=0;j<256;j++)for(let i=0;i<256;i++){
    const u=tau*i/256,v=tau*j/256
    const vein=Math.sin(2*u+v+1.2*Math.sin(2*v)+.23*Math.sin(7*u+4*v)+.07*Math.sin(35*v))
    const g=Math.round(202+6*Math.sin(4*u-3*v)+4*Math.cos(6*v+u)
      -28*Math.exp(-Math.abs(vein)*28)-(i%64===0||j%64===0?38:0))
    pixels.set([g+4,g+1,g-3,255],(j*256+i)*4)
   }
   const marble=new T.DataTexture(pixels,256,256)
   marble.colorSpace=T.SRGBColorSpace
   marble.wrapS=marble.wrapT=T.RepeatWrapping
   marble.repeat.set(3.75,3.25)
   marble.generateMipmaps=true;marble.minFilter=T.LinearMipmapLinearFilter
   marble.magFilter=T.LinearFilter;marble.needsUpdate=true
   const polish=new T.MeshStandardMaterial({map:marble,roughness:.34})
   mesh(root,cube,polish,15.5,H-.09,-8.5,15,.18,13)
   mesh(root,cube,polish,counter.x,H+1.02,counter.z,counter.w,.08,counter.d)
   const halo=new T.RingGeometry(2.11,2.24,80)
   mesh(root,halo,glow,16,H+.011,-8,1,1,1).rotation.x=-Math.PI/2
   // Bronze perforated spiral around the well, beneath the foyer ceiling.
   // Continuous helicoid underside behind the screen, no climbable
   // treads. Open vertical slots in the bronze follow the rolling edge.
   const verts=[],faces=[]
   for(let n=0;n<=80;n++){
    const t=n*Math.PI/40,h=H+.22+4.55*n/80
    const a=Math.sin(t),b=Math.cos(t)
    for(const r of [.38,2.1])verts.push(r*a,h,r*b)
    if(n===80)break
    const i=2*n
    faces.push(i,i+1,i+2,i+1,i+3,i+2)
    mesh(root,cube,gold,16+2.09*a,(h+11)/2,-8+2.09*b,.15,11-h,.045).rotation.y=t
    if(n%8===0)mesh(root,cube,dark,16+2.2*a,H+.44,-8+2.2*b,.028,.88,.028)
   }
   const ribbon=new T.BufferGeometry()
   ribbon.setAttribute('position',new T.Float32BufferAttribute(verts,3))
   ribbon.setIndex(faces);ribbon.computeVertexNormals()
   const enamel=new T.MeshStandardMaterial({color:ivory,side:T.DoubleSide})
   mesh(root,ribbon,enamel,16,0,-8,1,1,1)
   mesh(root,drum,white,16,(H+11)/2,-8,.39,11-H,.39)
   const rim=new T.TorusGeometry(2.2,.024,8,80)
   mesh(root,rim,gold,16,H+.88,-8,1,1,1).rotation.x=Math.PI/2
   mesh(root,dial,white,0,32,.19,1.93,1.93,1)
   for(let n=0;n<12;n++){
    const t=n*Math.PI/6
    mesh(root,cube,dark,1.66*Math.sin(t),32+1.66*Math.cos(t),.23,.105,.31,.06).rotation.z=-t
   }
   for(const t of [-1,.98]){
    const h=t<0?.48:.74
    mesh(root,cube,dark,h*Math.sin(t),32+h*Math.cos(t),.28,.11,2*h,.07).rotation.z=-t
   }
   lamps.forEach(([x,h,z],n)=>{
    const light=new T.PointLight(0xffedcb,x?42:58,13,2)
    light.position.set(x,h-.42,z);light.userData={componentId:id+n,lightSource:true}
    root.add(light)
   })
   plane.addEventListener('dispose',function release(){
    plane.removeEventListener('dispose',release)
    releaseStair?.()
    releaseSlab?.()
    covers.delete(root)
    marble.dispose()
    for(const m of [glass,dark,white,gold,polish,glow,enamel])m.dispose()
    for(const l of leaves)if(groups.includes(l.group))l.group=null
   })
   return true
  }
 }
}
