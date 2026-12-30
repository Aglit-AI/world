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
// West theatre. Arts House Group seating sheets 1–2 and VT technical
// specifications July 2025 pp4–6. Fitted arrangement and staff connections.
// Owner plan, p1. Standard configuration, no reserved seating entitlement.
// https://www.artshousegroup.sg/images/venues-microsite/vtvch/venue/venue-info/victoria-concert-hall/Seating-Plan.pdf
// https://www.artshousegroup.sg/images/venues-microsite/vtvch/venue/venue-info/victoria-concert-hall/VCH_Technical_Specs_(Updated_050725).pdf pp4–5
// https://www.sso.org.sg/the-klais-organ
// Doors 1,2,3 on SSO p5. Door 6 by spiral per venue description.
// Stage dimensions and seat counts from owner. Estimated pitch, flat stalls,
// circle tiers, hinge travel, well, landings, light levels and pipe display.
// straits-raffles already owns the bronze. Do not create another statue.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='victoria-sg',name='Victoria Theatre and Victoria Concert Hall'
const stone='#e3ded2',ivory='#faf5e7',ash='#a39e95',iron='#3e4649',brass='#b4915e'
const sides=[-1,1],H=4.8,back=-46.55,half=4.8
// Empress Lawn, museum-side public walk, outside the reflecting pool.
 // ST 2 Dec 2015, Empress Lawn and bench details. Fitted positions and finish.
 // https://static1.straitstimes.com.sg/s3fs-public/attachments/2015/12/02/st_20151202_civic02_1882560.pdf
 // OFM 14/12918/8133 pedestrian areas 4749825572 and 4745129902.
const lawnX=-56.6,lawnRows=[28,43],lengthLawn=2.4,depthLawn=.56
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
  const args={world,local,angle,c,s,X,Z,front,rear,rim:rim.map(pt=>local(...pt)),holes}
  // A detached rebuild must never take over an occupied scene.
  const staged=new WeakMap(),initial=venue(args),mounted=[]
  const current=()=>mounted.at(-1)??initial
  const art={...initial}
  for(const method of ['tickEntry','walkAt','blockedAt','mapAt'])
   art[method]=(...values)=>current()[method](...values)
  art.interior=(house,ctx)=>{
   const candidate=venue(args),parent=ctx.parent
   staged.set(parent,candidate)
   candidate.interior(house,ctx)
  }
  art.drawElevation=(house,ctx)=>{
   const parent=ctx.parent,candidate=staged.get(parent)
   if(!candidate)return venue(args).drawElevation(house,ctx)
   const done=candidate.drawElevation(house,ctx)
   if(ctx.i===front&&done){
    const on=()=>{
     if(!parent.parent||mounted.includes(candidate))return
     candidate.activate()
     mounted.push(candidate)
    }
    const off=()=>{
     const i=mounted.indexOf(candidate)
     if(i>=0)mounted.splice(i,1)
     candidate.deactivate()
    }
    parent.addEventListener('added',on)
    parent.addEventListener('removed',off)
    on()
   }
   return done
  }
  Object.assign(b,handmade,{campusArt:art,name,anchor:art.door,unknown:false,
    shape:'flat',pitched:false,height:18.6,colour:stone,tile:'#777775'})
  const fits=data.treeFits,paved=data.mask?.paving
  const path=(a,d,r=0)=>{
   const [x,z]=local(a,d)
   // Reserve the walk on existing terrain only. Follow the paved edges
   // across the recessed portico, never the grass or the Raffles pool.
   return Math.abs(x)<=1.65+r&&z>=back-3-r&&z<=10+r||
     x>=-55.55-r&&x<=48.2+r&&Math.abs(z-(10+Math.min(0,x)*.023))<=.82+r||
     Math.abs(x+55.55)<=.82+r&&z>=8.7-r&&z<=44.6+r||
     Math.abs(x-lawnX)<=.42+r&&lawnRows.some(t=>Math.abs(z-t)<=1.42+r)
  }
  if(fits)data.treeFits=(a,d,r=0)=>!path(a,d,r)&&fits(a,d,r)
  if(data.mask)data.mask.paving=(a,d)=>path(a,d)||paved?.(a,d)
  return
 }
}

function venue({world,local,angle,c,s,X,Z,front,rear,rim,holes}){
 const mounts=[]
 let active=false
 const upper=9.35,axis=21.25,left=axis-9.54,right=axis+9.54
 const step=.16,stage=-44.45,end=stage-9.56,tau=2*Math.PI,N=28
 const door={x:X,z:Z,length:2.4,primary:true,normal:angle}
 const plans=[],pieces=[],contacts=[],obstacles=[],panes=[],leaves=[],lamps=[],benches=[]
 function level(key,y,label,r){
  const x=Math.min(...r.map(p=>p[0])),z=Math.min(...r.map(p=>p[1]))
  const room={name:label,id:id+key,kind:'hall',x,z,w:Math.max(...r.map(p=>p[0]))-x,
   d:Math.max(...r.map(p=>p[1]))-z,visitRings:[r]}
  const f={id:key,floorLabel:key,y,building:id,estimated:true,partial:true,revision:7,
   source:'https://web-assets.sso.org.sg/documents/SSO-Open-House-Event-Guide.pdf#page=5',
   rooms:[room],doors:[],features:[],windows:[],footprints:[],furniture:[]}
  plans.push(f)
  return f
 }
 // Keep the street opening, map exit and contact registration on one ID.
 door.id=id+'-lawn'
 const atrium=level('1',0,'Atrium',[[-half,back],[half,back],[half,-7.5],[8,-7.5],[8,0],[-half,0]])
 const foyer=level('2',H,'Concert Hall Main Foyer',[[half,-15],[right,-15],[right,-10.5],[23,-10.5],[23,-2],[8,-2],[8,-7.5],[half,-7.5]])
 for(const f of plans)f.features.push({id:id+'-stair-'+f.id,connectionId:id+'-stair',
   kind:'stairs',name:'Concert Hall stairs',x:6.4,z:f===atrium?-2.6:-12.4,to:[f===atrium?'2':'1']})
 const circle=level('3',upper,'Circle Foyer',[[16,-15],[23.6,-15],[23.6,-8],[16,-8]])
 const room=(f,key,name,a,b,l,r,kind='hall')=>f.rooms.push({id:id+'-'+key,name,kind,x:a,z:l,w:b-a,d:r-l,estimated:true})
 room(foyer,'stalls','Stalls',left,right,stage,-15)
 room(foyer,'side','Door 3 foyer',8,left,stage,-15)
 room(circle,'circle','Circle',left,right,-23.4,-15)
 room(circle,'coil','Spiral staircase',13.83,18.17,-8,-5.83,'stairs')
 const ring=[]
 for(const radius of [2.17,.69])for(let j=0;j<=14;j++){
  const t=Math.PI+(radius>1?j:14-j)*Math.PI/14
  ring.push([16+radius*Math.cos(t),-8-radius*Math.sin(t)])
 }
 circle.rooms.at(-1).visitRings=[ring]
 function mark(f,key,kind,title,x,z,to=[]){
  f.features.push({id:id+'-'+key,kind,name:title,x,z,to})
 }
 mark(foyer,'counter','service','Foyer counter',19.34,-6.8)
 mark(foyer,'organ','landmark','Klais organ',axis,-43.2)
 for(const f of [foyer,circle])f.features.push({id:id+'-spiral-'+f.id,connectionId:id+'-spiral',
  kind:'stairs',name:'Spiral staircase',x:17.43,z:f===foyer?-5.16:-10.85,to:[f===foyer?'3':'2']})
 const seats=[],banks=[],portals=[],rake=[],turns=[]
 function put(x,z,w,t,lo,hi,col,type){
  const p={x,z,w,t,lo,hi,col,type}
  if(col)pieces.push(p)
  if(!type)return
  contacts.push(p)
  if(type==='roof'||type==='thing')return
  obstacles.push([x,lo,z,w,hi-lo,t])
  for(const f of plans)if(lo<f.y+1.85&&hi>f.y+.13){
   if(x<=-5){
    if((f===foyer||f===circle)||f===atrium&&lo>=2)continue
    if(hi<f.y+1.45)f.furniture.push([x,z,w,t])
    else f.footprints.push({kind:'partition',points:[[x-w/2,z-t/2],[x+w/2,z-t/2],[x+w/2,z+t/2],[x-w/2,z+t/2]]})
    continue
   }
   // A wall can rise through both storeys without adjoining both rooms.
   // Trim only the plan footprint, never the physical wall or obstacle.
   if(f===circle){
    if(x+w/2<left||z-t/2> -8||z+t/2< -23.5)continue
    const a=Math.max(-23.5,z-t/2),b=Math.min(-8,z+t/2)
    if(b>a)f.footprints.push({kind:'partition',points:[[x-w/2,a],[x+w/2,a],[x+w/2,b],[x-w/2,b]]})
    continue
   }
   if(f===foyer&&z< -15.19){
    const a=Math.max(stage-.12,z-t/2),b=z+t/2
    if(x+w/2>=8&&b>a)f.footprints.push({kind:'partition',points:[[x-w/2,a],[x+w/2,a],[x+w/2,b],[x-w/2,b]]})
    continue
   }
   if(f===foyer){
    if(hi<=H+1.4&&lo>=H-.43&&x-w/2>=8&&x!==23.1&&x!==8.09){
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
 // NHB Civic District Heritage Trail 2025, victoria-theatre-2025.jpg.
 // Restrict the semicircular fanlight to the lawn. The rear is unchanged.
 const fanRise=2.15,spring=2.85,crown=spring+fanRise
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
  wall(0,z,5.4,.42,k>0?crown:4.4,18.6,stone)
  if(k>0){
   wall(0,-.12,5.4,.045,spring,crown,null)
   for(let j=-2;j<=2;j++){
    const top=spring+fanRise*Math.sqrt(1-(j/2.7)**2)
    put(j,-.078,.045,.038,2.88,top,iron)
   }
  }else{
   pane(0,z-.12*k,5.4,2.85,4.4)
   for(let j=-2;j<=2;j++)put(j,z-.12*k,.045,.08,2.88,4.4,iron)
  }
  put(0,z-.12*k,5.4,.095,2.8,2.88,iron)
 }
 // The first three metres are a level turn. Stair well stays open above
 // every nosing. The upper landing runs across to the marble foyer.
 slab(0,back/2,9.6,-back,0,'#655d55')
 slab(6.4,-1.5,3.2,3,0,stone)
 slab(6.4,-13.5,3.2,3,H,stone)
 // Arts House Group, VCH-1.jpg. Three risers from the spiral
 // court to the stalls. Retain the upper cross aisle to both doors.
 // https://www.artshousegroup.sg/images/venues-microsite/vtvch/venue/gallery/victoria-concert-hall/VCH-1.jpg
 const court=H-.42
 // Each strip owns one top. Edges run from the back wall toward the lawn.
 const strips=[
  [-15,-12,H,8],[-12,-11.6,H,8.18],[-11.6,-11.2,H-.14,8.18],
  [-11.2,-10.8,H-.28,8.18],[-10.8,-2,court,8.18]
 ]
 for(const [a,b,h,l] of strips){
  const mid=(l+23)/2,z=(a+b)/2
  put(mid,z,23-l,b-a,h-.18,h,null,h===H||h===court?'roof':'thing')
  if(b<=-10.8&&b>=-11.6)put(mid,b-.032,23-l,.035,h,h+.003,brass)
  if(l>8){
   // Match the guard footprint to the full stair cheek. The landing
   // remains open behind -12 and the lawn wall takes over at -2.
   wall(8.09,z,.18,b-a,0,h,stone)
   wall(8.09,z,.18,b-a,h,H+1.05,stone)
  }
 }
 mark(foyer,'court-steps','stairs','Foyer steps',11.48,-11.2)
 const courtAt=z=>strips.find(([a,b])=>z>=a&&z<=b)?.[2]??H
 for(let i=0;i<30;i++){
  const z=-3-(i+.5)*.3,y=(i+1)*.16
  put(6.4,z,3.2,.3,-.15,y,i%2?stone:'#d4cbbc','thing')
  put(6.4,z+.12,3.1,.04,y,y+.004,brass)
  // The former left guard (4.845..4.935) was inside the wall
  // (4.8..4.98). Keep handrails on the exposed faces of both strings.
  for(const x of [5.07,7.85])put(x,z,.065,.3,y,y+1,null,'wall')
 }
 wall(4.89,(back-3)/2,.18,-back-3,0,12,stone)
 wall(-4.89,-3.75,.18,7.5,0,12,stone)
 wall(-4.89,(-10.35+back)/2,.18,-back-10.35,0,12,stone)
 wall(-4.89,-8.925,.18,2.85,3.5,12,stone)
 // Stop the stair cheek at the underside of the foyer slab. Split off
 // the short section ahead of it so its top still meets the guard.
 wall(8.09,-1.105,.18,1.79,0,court,stone)

 // Retain the open landing at z <= -12. Close only the exposed side
 // of the upper east passage where it meets the three lower surfaces.
 wall(23.1,-11.05,.2,1.1,H,H+.94,stone)
 put(23.1,-11.05,.2,1.1,court,H-.18,stone)
 put(23.1,-11.05,.2,1.1,H+.94,H+1,brass)
 // https://www.venuexplorer.com.sg/uploads/VX_VictoriaConcertHall5.jpg
 // Marble foyer, side daylight, counter and moulded ceiling beside stalls.
 // https://www.dbz.de/imgs/102508729_cec91dda5a.jpg
 // Retain the spiral and both stalls approaches. No public exit here.
 wall(15.5,-1.9,15,.2,court,6,stone)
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
 wall(counter.x,counter.z,counter.w,counter.d,court,court+1.06,null)
 put(counter.x,counter.z,.87,3.89,court,court+.10,brass)
 put(counter.x,counter.z,.96,3.98,court+.10,court+.98,ivory)
 for(const k of sides)put(counter.x+k*.49,counter.z,.02,3.98,court+.18,court+.21,brass)
 for(const z of [-12.9,-3.6])put(15.5,z,15,.18,15.69,16,ivory)
 for(const x of [10.4,14,18,21.6])put(x,-8.25,.16,9.12,15.76,16,stone)
 wall(23.1,-6.25,.2,8.5,court,8.95,stone)
 wall((23.2+right)/2,-10.4,right-23.2,.2,H,8.95,stone)
 slab((23+right)/2,-12.75,right-23,4.5,H,ivory)
 slab((23+right)/2,-12.75,right-23,4.5,9.13,ivory)
 slab(13.9,-7.5,18.2,15,16.18,ivory)
 wall(15.5,-1.9,15,.2,11,16,stone)
 wall(23.1,-4,.2,8,8.95,16,stone)
 wall(right,-12.75,.2,4.5,H,8.95,stone)
 wall(23.7,-11.5,.2,7,upper,16,stone)
 slab(23.3,-11.5,.6,7,16.18,ivory)
 wall(6.4,-15.1,3.2,.2,H,16,stone)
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
   if(k<0&&j===0)continue
   const mid=z-2.925
   put(k*4.77,mid,.08,3.5,0,3.5,iron)
   // Curved heads and stone archivolts share the spring line.
   for(const side of sides)put(k*4.69,mid+side*1.86,.22,.22,0,3.5,stone)
   for(let m=-2;m<=2;m++)put(k*4.69,mid+m*.62,.09,.045,0,3.5,brass)
   for(let m=0;m<9;m++)put(k*4.72,mid,.17,5.85,6.4+m*.52,6.44+m*.52,ivory)
  }
  put(k*4.53,-23,.56,39,5.87,6.22,ivory)
  const z=k<0?-15.1:-34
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
 for(const h of [5.56,14.75,15.3,18.35])put(0,.4,27,.8,h,h+.24,ivory)
 // Paired, shuttered ground bays and divided upper lights. The two foyer
 // panes retain their full openings. Shutters are solid exterior joinery.
 for(const k of sides){
  for(const x of [6.68,10.92]){
   put(k*x,.37,2.05,.18,1.37,3.92,ivory)
   for(const dx of [-.44,.44]){
    put(k*x+dx,.49,.8,.09,1.55,3.76,'#8d8983')
    for(let n=0;n<9;n++)put(k*x+dx,.56,.78,.1,1.62+n*.232,1.79+n*.232,stone)
   }
   put(k*x,.48,2.33,.44,1.22,1.37,ivory)
  }
  put(k*8.1,.43,10.68,.31,-.24,1.22,'#aba59f')
  contacts.push({x:k*8.1,z:.43,w:10.68,t:.31,lo:-.24,hi:1.22,type:'wall'})
  for(const x of [7.2,10.6]){
   put(k*x,.38,.43,.33,5.8,14.32,ivory)
   put(k*x,.42,.75,.42,14.32,14.75,ivory)
  }
  for(const x of [5.25,9.1,12.1]){
   put(k*x,.43,1.84,.45,5.8,6,ivory)
   put(k*x,.46,1.9,.28,11.68,11.83,ivory)
  }
 }
 // Projecting central frame between the fluted pairs.
 put(0,.38,4.76,.34,6.08,11.85,ivory)
 for(const x of [-1.34,0,1.34]){
  put(x,.59,1.13,.12,6.51,11.23,iron)
  for(const dx of [-.19,.19])put(x+dx,.695,.047,.09,6.51,11.23,ivory)
  for(let j=1;j<=6;j++)put(x,.69,1.13,.068,6.51+j*.67,6.57+j*.67,ivory)
 }
 put(0,.59,4.9,.52,6,6.25,ivory)
 put(0,.58,4.9,.46,11.85,12.1,ivory)
 // Cross-gallery above the passage. Keep the route below clear.
 slab(0,-8.5,9.6,2.5,6.22,stone)
 for(const z of [-9.72,-7.28]){
  put(0,z,9.6,.22,7.12,7.29,ivory)
  for(let n=-15;n<=15;n++)put(n*.3,z,.145,.15,6.22,7.12,ivory)
 }
 // Clock tower and belfry.
 put(0,-3.5,7.3,7.3,18.6,41,stone,'wall')
 for(const h of [19,20,41,46.8])put(0,-3.5,8.1,8.1,h,h+.45,ivory)
 // Open belfry, no opaque backing across the gaps.
 put(0,-3.5,8.1,8.1,41,41.45,null,'roof')
 put(0,-3.5,8.1,8.1,46.8,47.25,null,'roof')
 put(0,-3.5,6.1,6.1,47.25,48.66,null,'wall')
 for(const k of sides)for(const u of [-1.08,1.08]){
  put(u,-3.5+k*3.36,.46,.46,41.45,46.8,null,'wall')
  put(k*3.36,-3.5+u,.46,.46,41.45,46.8,null,'wall')
 }
 for(const k of sides)for(const j of sides){
  put(k*3,-3.5+j*3,1.27,1.27,41.45,46.8,stone,'wall')
  for(let i=0;i<7;i++)put(k*3,-3.5+j*3,1.42,1.42,41.66+i*.76,42.06+i*.76,ivory)
 }
 for(const k of sides){
  put(k*3.46,.35,.65,.66,18.59,23.23,ivory)
  put(k*3.46,.37,.99,.9,23.23,23.62,ivory)
 }
 put(0,.27,.72,.25,20.65,23.36,iron)
 for(let n=0;n<6;n++)put(0,.42,.72,.055,20.82+n*.44,20.86+n*.44,stone)
 put(0,.3,1.28,.43,23.36,23.66,ivory)
 put(0,.29,.22,.29,26.62,27.85,iron)
 // Door 1 and 2 open off the main foyer. Door 3 returns along the
 // west side of the hall. The adjacent hospitality suite stays separate.
 const sage='#a8b8aa',oak='#a7794f',walnut='#6c4937',velvet='#8b7565'
 function portal(f,num,x,z,side=false){
  const y=f.y
  f.doors.push([x,z,side?0:2.64,side?2.64:0])
  for(const k of sides){
   const u=side?x:x+k*1.41,v=side?z+k*1.41:z
   put(u,v,side ? .34:.18,side ? .18:.34,y,y+3.52,ivory)
   const outline={kind:'partition',points:[]}
   f.footprints.push(outline)
   portals.push({x,z,y,k,side,num,t:0,outline})
  }
  put(x,z,side ? .34:3.15,side?3.15:.34,y+3.34,y+3.6,ivory)
  // Fitted room numerals follow the venue sheet. Only the four
  // public apertures with actual approaches receive a number.
  const badge=(a,b,w,h,d,col)=>put(side?x-d:x+a,side?z+a:z+d,
   side ? .012:w,side?w:.012,y+3.47+b-h/2,y+3.47+b+h/2,col)
  badge(0,0,.32,.236,.178,walnut)
  for(const i of ({1:[1,2],2:[0,1,3,4,6],3:[0,1,2,3,6],5:[0,2,3,5,6],6:[0,2,3,4,5,6]})[num]){
   const [u,v]=[[0,2],[1,1],[1,-1],[0,-2],[-1,-1],[-1,1],[0,0]][i]
   badge(u*.043,v*.042,u ? .013 : .087,u ? .079 : .012,.191,ivory)
  }
  wall(x,z,side ? .2:2.64,side?2.64:.2,y+3.34,x<0?(f===atrium?4.02:14):f===circle?16:upper-.18,sage)
 }
 const one=axis-5.65,two=axis+5.65,three=-42.88
 portal(foyer,1,one,-15.1)
 portal(foyer,2,two,-15.1)
 portal(foyer,3,left,three,true)
 portal(circle,6,axis,-15.1)
 for(const [a,b] of [[left,one-1.32],[one+1.32,two-1.32],[two+1.32,right]]){
  wall((a+b)/2,-15.1,b-a,.2,H,upper-.18,sage)
  for(const h of [.13,1.02,3.92])put((a+b)/2,-14.96,b-a,.08,H+h,H+h+.065,ivory)
 }
 for(const [a,b] of [[left,axis-1.32],[axis+1.32,right]])
  wall((a+b)/2,-15.1,b-a,.2,upper-.18,16,sage)
 wall(9.855,-44.55,left-8,.2,H,9.15,stone)
 wall(7.9,-29.725,.2,29.45,H,9.15,stone)
 slab((8+left)/2,-29.725,left-8,29.45,H,stone)
 slab((8+left)/2,-29.725,left-8,29.45,9.33,ivory)
 for(const [a,b] of [[end,three-1.32],[three+1.32,-15.2]])
  wall(left,(a+b)/2,.2,b-a,H,16,sage)
 wall(left,three,.2,2.64,upper-.18,16,sage)
 wall(right,(stage-15)/2,.2,-15-stage,H,16,sage)
 wall(right,(stage+end)/2,.2,stage-end,H,16,sage)
 wall(axis,end-.1,19.08,.2,H,16,ivory)
 slab(axis,(stage-15)/2,19.08,-15-stage,H,'#95765c')
 slab(axis,(end-15.2)/2,19.08,-15.2-end,16.18,ivory)
 // Parquet platform and organ case. The apron remains a solid boundary.
 wall(axis,(stage+end)/2,19.08,9.56,H,H+.96,oak)
 for(let k=0;k<40;k++)put(axis,stage-.12-k*.235,18.86,.009,H+.96,H+.963,walnut)
 put(axis,-53.28,10.5,1.18,H+.96,14.95,walnut)
 for(let j=-2;j<=2;j++){
  const x=axis+j*2.02,top=14.6-.49*Math.abs(j)
  put(x,-52.63,1.86,.14,7.5,top,iron)
  for(const k of sides)put(x+k*.96,-52.46,.13,.29,6.1,top+.17,oak)
  put(x,-52.44,2.04,.34,top,top+.19,brass)
  put(x,-52.44,1.98,.3,7.27,7.48,brass)
 }
 for(const k of sides)for(let j=0;j<7;j++){
  const x=axis+k*9.13,z=-17.1-j*5.51
  put(x,z,.62,.64,H,15.46,ivory)
  for(const [h,w] of [[H,.85],[H+.32,.73],[12.9,.88],[13.2,1.04],[15.28,.92]])
   put(x,z,w,w,h,h+.22,stone)
  put(x,z,.72,.94,10.6,10.74,brass)
 }
 for(let j=0;j<11;j++){
  const z=-16.85-j*3.47
  put(axis,z,18.87,.22,15.61,16,ivory)
  for(const k of [-2,-1,0,1,2])put(axis+k*3.58,z,.37,.32,15.43,15.61,brass)
 }
 for(let k=-2;k<=2;k++)put(axis+k*3.58,-34.6,.18,38.8,15.76,16,ivory)
 // Owner chart A–Y skips I. L is the cross aisle between the centre
 // banks. Preserve the alternating 15 / 16 centres and short rear row.
 // Fitted folded envelope shared by map, review and live contacts.
 // Keep A behind the entire Door 3 sweep and AA clear of the rail.
 const folded=.16,panOffset=.18
 function bank(f,x,z,n,y){
  const pitch=.59,w=n*pitch
  banks.push({x,z,w,y})
  f.furniture.push([x,z,w,folded])
  obstacles.push([x,y,z,w,1.01,folded])
  for(let j=0;j<n;j++)seats.push([x+(j-(n-1)/2)*pitch,z,y])
 }
 for(let j=0;j<24;j++){
  const z=-41.31+j*1.065
  if(j!==10)bank(foyer,axis,z,j===23?13:j%2?16:15,H)
  if(j<23)for(const k of sides)bank(foyer,axis+k*7.25,z,4,H)
 }
 // The circle has six alternating rows and two stepped side aisles.
 // Split each tier rise into two for the stair going along both ends.
 function tier(a,b,y){
  slab(axis,(a+b)/2,19.08,b-a,y,'#96755c')
  rake.push({a,b,y})
 }
 tier(-16.6,-15,upper)
 for(let j=0;j<6;j++){
  const z=-16.6-j*1.12,y=upper-j*.26
  bank(circle,axis,z-.105,j%2?22:23,y)
  tier(z-.56,z,y)
  tier(z-1.12,z-.56,y-.13)
 }
 tier(-23.4,-23.32,upper-1.43)
 wall(axis,-23.39,19.08,.14,upper-1.64,upper-.43,ivory)
 put(axis,-23.39,19.08,.19,upper-.43,upper-.36,brass)
 for(let j=-27;j<=27;j++)put(axis+j*.338,-23.48,.12,.045,7.94,8.68,stone)
 // Preserve the centre and outside of the bronze stair. Its final
 // quarter passes over the approach, the first below the upper landing.
 slab(19.8,-11.5,7.6,7,upper,ivory)
 wall(16,-11.5,.1,7,upper,upper+1.04,brass)
 wall(20.9,-8,5.4,.1,upper,upper+1.04,brass)
 const rise=(upper-court)/N
 const turnAt=(x,z)=>((Math.atan2(-8-z,x-16)+tau)%tau)
 const turnIndex=(x,z)=>Math.min(N-1,Math.floor(turnAt(x,z)*N/tau))
 for(let i=0;i<N;i++){
  const t=(i+.5)*tau/N,y=court+rise*(i+1)
  turns.push({i,t,y})
  const arc=(r,h)=>[16+r*Math.cos(h),-8-r*Math.sin(h)]
  const markArc=(f,r)=>f.footprints.push({kind:'partition',points:[
   arc(r-.045,i*tau/N),arc(r+.045,i*tau/N),arc(r+.045,(i+1)*tau/N),arc(r-.045,(i+1)*tau/N)]})
  markArc(foyer,.71)
  if(i<21)markArc(foyer,2.14)
  if(i>=N/2){markArc(circle,.71);markArc(circle,2.14)}
 }
 for(const [x,z,h] of [[axis,-27,13],[axis,-38,12],[axis,-48,12],
   [9.8,-24,8],[9.8,-38,8],[19.9,-12,13],[26,-13,8.4]])lamps.push([x,h,z])
 for(const [x,z,h] of [[0,-4,5],[0,-15,7],[0,-26,7],[0,-39,5],[6.4,-10,8],[12,-11,9],[20.9,-6.8,8.55]]){
  lamps.push([x,h,z])
  const ceil=x===9.8?9.15:x===26?8.95:x?16:12
  put(x,z,.048,.048,h,ceil,brass)
  put(x,z,.2,.2,h,h+.08,brass)
 }
 // West stack. The 24 treads occupy the same void on each storey.
 const vtX=-18.85,vtY=4.2,vtBack=-44,vtFront=-.5,vtEdge=-28.7
 const deck=(key,h,label,a,b,l,r)=>{
  const f=level(key,h,label,[[a,l],[b,l],[b,r],[a,r]])
  f.source='https://www.artshousegroup.sg/images/venues-microsite/vtvch/venue/venue-info/victoria-theatre/VT_Technical_Specs_(Updated_050725).pdf'
  return f
 }
 const laundry=deck('B2',-8.4,'Laundry',vtEdge,-17,-24,-7)
 const dressing=deck('B1',-4.2,'Backstage corridor',-11.1,-5,-24,-7)
 const balcony=deck('1M',vtY,'Theatre Circle',vtEdge,-9,-20,-7)
 const stack=[laundry,dressing,atrium,balcony]

 const rect=(a,b,l,r,h,col)=>slab((a+b)/2,(l+r)/2,b-a,r-l,h,col)
 const line=(x,a,b,y,h,col=walnut)=>wall(x,(a+b)/2,.14,b-a,y,h,col)
 const cross=(z,a,b,y,h,col=walnut)=>wall((a+b)/2,z,b-a,.14,y,h,col)
 const pass=(f,x,z,side,width)=>f.doors.push([x,z,side?0:width,side?width:0])
 const flight=(x,z)=>x>=-7.15&&x<=-5&&z> -21.2&&z< -14
 const vtFloor=(x,z,h)=>{
  if(x<vtEdge||x> -4.8||z<vtBack||z>vtFront)return
  if(x> -5)return z>=-10.35&&z<=-7.5?0:undefined
  if(flight(x,z)){
   const t=.175*Math.min(24,1+Math.floor((z+21.2)/.3))
   return t+vtY*Math.max(-2,Math.min(0,Math.round((h-t)/vtY)))
  }
  if(h< -2.1&&z>=-24&&z<=-7)return h< -6.3?-8.4:-4.2
  if(h>2.1&&(z>=-20||x>=-9&&z>=-24))return vtY
  if(z< -28.5&&x<=-9)return 1
  if(x> -9&&z< -29&&z>=-31)return Math.min(1,Math.ceil((-29-z)*3)/6)
  if(x> -9&&z< -31)return 1
  return 0
 }
 room(atrium,'vt-lobby','Theatre Main Foyer',vtEdge,-5,-7,vtFront)
 // Fitted hospitality room and audience WC off the return gallery.
 room(atrium,'vt-suite','Theatre Suite',vtEdge,-21,-4.1,vtFront)
 line(-21,-4.1,vtFront,0,4.02)
 cross(-4.1,vtEdge,-25.8,0,4.02)
 cross(-4.1,-24.2,-21,0,4.02)
 pass(atrium,-25,-4.1,false,1.6)
 wall(-27,-2.85,1.3,.65,0,.77,oak)
 bank(atrium,-27,-1.1,3,0)
 room(atrium,'vt-toilets','Restrooms',-16,-10,-4.1,vtFront,'restroom')
 for(const x of [-16,-10])line(x,-4.1,vtFront,0,4.02,stone)
 cross(-4.1,-16,-13.8,0,4.02,stone)
 cross(-4.1,-12.2,-10,0,4.02,stone)
 pass(atrium,-13,-4.1,false,1.6)
 mark(atrium,'vt-wash','restroom','Restrooms',-13,-3)
 wall(-10.47,-2.15,.64,2,0,.85,ivory)
 for(const x of [-15.17,-13.62]){
  line(x+.76,-2.22,-.5,0,2.16,stone)
  wall(x,-1.02,.47,.74,0,.44,ivory)
 }
 lamps.push([-13,3.42,-2.5],[-25,3.42,-2.5])
 room(atrium,'vt-audience','Theatre Stalls',vtEdge,-9,-28.5,-7)
 room(atrium,'vt-side','Theatre Passage',-9,-5,-29,-7)
 room(atrium,'vt-stage','Theatre Stage',vtEdge,-9,-44,-28.5)
 room(atrium,'vt-wings','Backstage',-9,-5,-44,-29)
 room(balcony,'vt-landing','Circle Landing',-9,-5,-24,-5)
 room(balcony,'vt-return','Gallery Return',-9.5,-5,-5,vtFront)
 room(balcony,'vt-gallery','Dressing Room Gallery',vtEdge,-9,-7,-5)
 room(dressing,'vt-cross','Dressing Room Passage',vtEdge,-11.1,-24,-21)
 room(laundry,'wardrobe','Wardrobe',-17,-5,-24,-7)
 pass(atrium,-4.89,-8.925,true,2.85)
 for(const [i,f] of stack.entries()){
  const y=f.y,top=y+4.02
  const col=i<2?'#9d9b94':i===2?'#775449':'#643838'
  if(i===0)rect(vtEdge,-5,-24,-7,y,col)
  else{
   if(i===3){
    rect(-9,-7.15,-24,-7,y,col)
    rect(vtEdge,-9,-20,-7,y,col)
   }else rect(vtEdge,-7.15,-24,-7,y,col)
   rect(-7.15,-5,-24,-21.2,y,col)
   rect(-7.15,-5,-14,-7,y,col)
  }
  if(i<2){
   for(const x of [vtEdge,-5])line(x,-24,-7,y,top,ash)
   for(const z of [-24,-7])cross(z,vtEdge,-5,y,top,ash)
  }
  if(i===3){
   line(-5,-24,-7,y,top,stone)
   cross(-21.2,-7.15,-5,y,y+1.04,iron)
  }
  if(i===0)cross(-14,-7.15,-5,y,y+1.04,iron)
  line(-7.15,-21.2,-14,y,i===3?y+1.08:top,iron)
  room(f,'vt-flight-'+i,'Theatre stairs',-7.15,-5,-21.2,-14,'stairs')
  f.features.push({id:id+'-vt-step-'+i,connectionId:id+'-vt-step',kind:'stairs',name:'Theatre stairs',
   x:-6.08,z:i===3?-13.5:-21.7,to:[stack[i-1],stack[i+1]].filter(Boolean).map(a=>a.id)})
  if(i<3)for(let j=0;j<24;j++){
   const h=y+.175*(j+1),z=-21.2+.3*(j+.5)
   put(-6.04,z,2.08,.3,h-.21,h,stone,'thing')
   put(-6.04,z-.12,2.08,.04,h,h+.003,brass)
  }
  for(const z of [-22.6,-11])lamps.push([-8.08,y+3.5,z])
 }
 // Dressing suites face their circulation strip. Each has a recessed WC.
 function suite(f,n,x,z,w,d){
  const y=f.y,top=y+4.02,b=x+w,r=z+d
  room(f,'vt-dress-'+n,'Dressing Room '+n,x,b,z,r)
  cross(z,x,x+.35,y,top)
  cross(z,x+1.65,b,y,top)
  pass(f,x+1,z,false,1.3)
  line(b,z,r,y,top)
  line(b-1.55,r-1.98,r,y,top,stone)
  cross(r-1.98,b-.42,b,y,top,stone)
  pass(f,b-1,r-1.98,false,1.13)
  room(f,'vt-wc-'+n,'Toilet',b-1.55,b,r-1.98,r,'restroom')
  mark(f,'wc-'+n,'restroom','Toilet',b-.8,r-.93)
  wall(b-.79,r-.48,.48,.65,y,y+.44,ivory)
  wall(x+.78,r-.28,1.13,.5,y,y+.8,oak)
  put(x+.78,r-.09,1.09,.04,y+.9,y+1.86,'#a3bdc2')
  lamps.push([x+.85,y+3.35,z+1.25])
 }
 for(let i=0;i<6;i++)suite(balcony,i+1,vtEdge+3.2*i,-5,3.2,4.5)
 for(let i=0;i<4;i++)suite(dressing,i+7,vtEdge+4.4*i,-21,4.4,14)
 for(const z of [-10,-12]){
  wall(-24,z,1.4,1.05,-8.4,-7.36,ivory)
  put(-24,z-.54,.77,.035,-8.24,-7.53,iron)
 }
 for(const x of [-20,-14])wall(x,-15,.72,8,-8.4,-6.7,oak)
 line(-17,-24,-16.5,-8.4,-4.38,stone)
 line(-17,-14.5,-7,-8.4,-4.38,stone)
 pass(laundry,-17,-15.5,true,2)
 // Upper gallery and stage house. Two front apertures per auditorium.
 rect(vtEdge,-5,-7,vtFront,0,null)
 rect(vtEdge,-5,-7,vtFront,vtY,'#a78164')
 rect(vtEdge,-5,-28.5,-24,0,'#775449')
 rect(-9,-5,-29,-28.5,0,ash)
 rect(-9,-5,-44,-31,1,iron)
 rect(vtEdge,-9,-44,-28.5,1,'#353333')
 for(let j=0;j<6;j++)put(-7,-29-(j+.5)/3,4,1/3,0,(j+1)/6,stone,'thing')
 rect(vtEdge,-5,vtBack,vtFront,14.18,iron)
 line(vtEdge,vtBack,vtFront,0,14)
 cross(vtBack,vtEdge,-5,0,14,iron)
 cross(vtFront,vtEdge,-5,0,14,stone)
 line(-5,-44,-24,0,14,stone)
 line(-5,-24,-7,8.22,14,stone)
 line(-5,-7,vtFront,4.2,14,stone)
 cross(-24,-9,-5,vtY,14)
 cross(-20,vtEdge,-9,vtY,vtY+.96,walnut)
 put(-18.85,-20,19.7,.17,vtY+.96,vtY+1.02,brass)
 for(const [f,y] of [[atrium,0],[balcony,vtY]]){
  const top=y?14:4.02
  for(const [a,b] of [[vtEdge,-26.52],[-23.88,-14.12],[-11.48,-9]])cross(-7,a,b,y,top)
  for(const [x,n] of [[-25.2,1],[-12.8,2]]){
   portal(f,n+(y?4:0),x,-7)
  }
 }
 // Side passage. Leave a full cross aisle in front of the first row.
 line(-9,-44,-34,0,14)
 line(-9,-31,-28.48,0,14)
 line(-9,-26.96,-7,0,14)
 line(-9,-34,-31,4,14)
 line(-9,-28.48,-26.96,3.2,14)
 pass(atrium,-9,-32.5,true,3)
 pass(atrium,-9,-27.72,true,1.52)
 for(const [a,b] of [[vtEdge,-24],[-14,-9]])cross(-28.5,a,b,1,14,iron)
 cross(-28.5,-24,-14,7.5,14,iron)
 for(const k of sides)for(let j=0;j<4;j++)
  put(vtX+k*5.6,-30-j*3,.6,.18,1,9,'#201d1b')
 // Short staggered banks echo the horseshoe, preserving clear returns.
 function theatreRow(f,z,n){
  const flank=Math.floor(n*.23),middle=n-2*flank
  bank(f,vtX,z,middle,f.y)
  for(const k of sides)bank(f,vtX+k*(middle*.295+1.05+flank*.295),z-.28,flank,f.y)
 }
 for(let j=0;j<18;j++)theatreRow(atrium,-26.35+j*1.04,[14,19,22,23][j]??(j===17?16:22))
 for(let j=0;j<9;j++)theatreRow(balcony,-18.48+j*1.08,26)
 for(const k of sides){
  for(let i=0;i<46;i++){
   const z=-7.4-i*.422
   put(k<0?-28.56:-9.14,z,.125,.23,.08,12.6,i%3?'#b87c48':'#cc995c')
  }
  for(const h of [2.4,6.6,10.8])put(k<0?-28.47:-9.23,-16.9,.065,19.55,h,h+.083,iron)
 }
 for(let j=-4;j<=4;j++){
  put(vtX+j*2,-17.8,1.85,21,12.65,12.83,'#884b32')
  for(const z of [-11,-17,-24])put(vtX+j*2,z,.15,.15,12.59,12.65,'#ffe7a2')
 }
 for(const [x,y,z] of [[-18,3.4,-3.4],[-18,3.55,-14],[-19,11,-23],[-19,10,-35],[-19,10,-11],
  [-24,-5,-18],[-11,-5,-17]])lamps.push([x,y,z])
 // Per-mount data only. The same local extents feed rendering,
 // collision and seat eligibility. Stand returns to the clear path.
 const lawnSeats=[]
 let floor,origin,terrain,last=0
 const foot=()=>G.player?.pos&&origin?G.player.pos.y-origin.y-floor:0
 function openPose(l,a){
  // Circle leaves open into the broad rear cross aisle. Keep the
  // dressing gallery clear for its full length even with both pairs open.
  if(l.x<0&&l.y===vtY)a=-a
  const rot=(l.side?Math.PI/2:0)+l.k*a
  const u=l.k*(1.32-.66*Math.cos(a)),v=.66*Math.sin(a)
  const x=l.x+(l.side?v:u),z=l.z+(l.side?-u:v)
  return {x,z,rot}
 }
 function align(l){
  const {x,z,rot}=openPose(l,l.t)
  Object.assign(l,{u:x,v:z,rot})
  l.outline.points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
   [x+.66*a*Math.cos(rot)+.08*b*Math.sin(rot),z-.66*a*Math.sin(rot)+.08*b*Math.cos(rot)])
  if(l.group){
   l.group.position.set(x,l.y,z)
   l.group.rotation.y=rot
  }
  if(l.hit){
   const [a,b]=world(x,z)
   Object.assign(l.hit,{x:a+origin.x,z:b+origin.z,c:Math.cos(angle+rot),s:Math.sin(angle+rot)})
  }
 }
 function distance(l,x,z,t){
  const p=openPose(l,t),a=x-p.x,b=z-p.z
  const u=Math.abs(a*Math.cos(p.rot)-b*Math.sin(p.rot)),v=a*Math.sin(p.rot)+b*Math.cos(p.rot)
  return Math.hypot(Math.max(0,u-.66),v)
 }
 const panel=(l,t)=>{
  const p=openPose(l,t),a=Math.abs(Math.cos(p.rot)),b=Math.abs(Math.sin(p.rot))
  return [p.x,l.y,p.z,a*1.32+b*.16,3.34,b*1.32+a*.16]
 }
 const reviewObstacles=()=>obstacles.concat(leaves.map(l=>[l.side*1.96,0,l.z+.045*l.k,1.2,2.8,.15]),
  portals.map(l=>panel(l,Math.PI/2)))
 for(const l of portals)align(l)
 function sync(l){
  l.x=l.side*(.6+1.36*l.slide)
  l.outline.points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
   [l.x+.6*u,l.z+.045*l.k+.075*v])
  l.group?.position.set(l.x,0,l.z+.045*l.k)
  if(l.hit){
   const [x,z]=world(l.x,l.z+.045*l.k)
   l.hit.x=origin.x+x;l.hit.z=origin.z+z
  }
 }
 for(const leaf of leaves)sync(leaf)
 let live
 function refresh(){
  live=obstacles.concat(leaves.map(l=>[l.x,0,l.z+.045*l.k,1.2,2.8,.15]),portals.map(l=>panel(l,l.t)))
  plans[0]={...atrium};plans[1]={...foyer};plans[2]={...circle}
 }
 refresh()
 function tick(init=false){
  const p=G.player?.pos
  if(!origin||!p||(!active&&init!==true))return
  const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
  if(init!==true&&dt<.004)return
  last=now
  const [x,z]=local(p.x-origin.x,p.z-origin.z)
  let changed=false
  for(const l of leaves){
   const open=Math.abs(p.y-origin.y-floor)<2.7&&Math.hypot(x,z-l.z)<3.8
   const next=init===true?Number(open):Math.max(0,Math.min(1,l.slide+(open?1:-1)*dt*4))
   if(next===l.slide)continue
   const here=foot()>-1.8&&foot()<2.85&&Math.abs(z-l.z-.045*l.k)<.58
   const gap=t=>Math.abs(x-l.side*(.6+1.36*t))
   if(here&&init===true&&gap(next)<1.11&&gap(0)>gap(next)){
    l.slide=0;sync(l);changed=true;continue
   }
   if(here&&init!==true&&gap(next)<1.11&&gap(next)<=gap(l.slide))continue
   l.slide=next
   sync(l)
   changed=true
  }
  for(const l of portals){
   const here=foot()-l.y> -1.8&&foot()-l.y<3.4
   const near=here&&Math.hypot(x-l.x,z-l.z)<3.85
   const target=near?Math.PI/2:0
   if(init===true){
    l.t=target
    if(here&&distance(l,x,z,target)<.51){
     for(let j=0;j<=32;j++){
      const t=j*Math.PI/64
      if(distance(l,x,z,t)>distance(l,x,z,l.t))l.t=t
     }
    }
    align(l);changed=true
   }else if(target!==l.t){
    const goal=l.t+Math.max(-3.8*dt,Math.min(3.8*dt,target-l.t))
    while(Math.abs(l.t-goal)>1e-6){
     const t=l.t+Math.max(-.021,Math.min(.021,goal-l.t))
     const d=distance(l,x,z,t)
     if(here&&d<.51&&d<=distance(l,x,z,l.t))break
     l.t=t
    }
    align(l);changed=true
   }
  }
  if(changed)refresh()
 }
 function route(x,z,h=foot()){
  if(z>0||z<back)return
  if(x< -half)return vtFloor(x,z,h)
  if(Math.abs(x)<=half)return 0
  if(x>=half&&x<=8&&z>=-15)return Math.min(H,Math.max(0,Math.floor((-z-3)/.3+1)*step))
  if(x<8||x>right||z<stage)return
  const r=Math.hypot(x-16,z+8)
  if(r<2.17){
   if(r<.69)return
   const j=turnIndex(x,z)
   if(j>=21&&h<court+1.65)return court
   if(j<7&&h>upper-1.65)return upper
   return turns[j].y
  }
  if(h>H+2.35&&x>=16&&x<=23.6&&z>=-15&&z<=-8)return upper
  if(h>H+2.35&&x>=left&&z<=-15&&z>=-23.4)
   return rake.find(t=>z>=t.a&&z<=t.b)?.y
  if(x>=8.18&&x<=23&&z>=-15&&z<=-2)return courtAt(z)
  if(z<=-10.5||x<=23&&z<=-2)return H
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
 return {activate(){active=true;tick(true);for(const [on] of mounts)on()},
  deactivate(){active=false;for(const [,off] of mounts)off()},
  id,door,entryId:id+'-lawn',approach:7,pitch:-.09,streetEdges:edges,wall(){},
  tickEntry:()=>tick(),splitContact:i=>edges.has(i),roof(){return false},
  innerRingArt:{splitContact:()=>true,drawElevation(b,{x,z,u,v,box,top,base}){
   const y=(floor??base)+12
   if(top>y)box((x+u)/2,(top+y)/2,(z+v)/2,Math.hypot(u-x,v-z),top-y,.16,Math.atan2(z-v,u-x),stone)
   return true
  }},
  components:[...sides.map(k=>({id:id+'-entry-'+k,glass:false,lightSource:true,
   light:{position:[k*3.57,2.81,1.05],kind:'lamp',floorId:'1',control:'always',groupId:id,color:'#ffda9a'}})),
   {id:'atrium-glass',glass:true,lightSource:false},...lamps.map((position,n)=>({
   id:id+n,glass:false,lightSource:true,light:{position,kind:'lamp',floorId:position[0]<0?(position[1]<-4.2?'B2':position[1]<0?'B1':position[1]>4.2?'1M':'1'):n===5?'3':position[0]?'2':'1',
     control:'always',groupId:id,color:'#ffedcb'}}))],
  blockedAt(a,d){
   const [x,z]=local(a,d)
   if(Math.abs(x-lawnX)<depthLawn/2&&lawnSeats.some(p=>Math.abs(z-p.z)<lengthLawn/2))return true
   if(Math.abs(x)>42||z>10||z< -57)return false
   tick()
   const h=route(x,z)
   if(h==null&&!apron(x,z)&&inside(x,z))return true
   if(leaves.some(l=>Math.abs(x-l.x)<.6&&Math.abs(z-l.z-.045*l.k)<.075))return true
   if(portals.some(l=>Math.abs(foot()-l.y)<2&&distance(l,x,z,l.t)<.08))return true
   if(banks.some(p=>Math.abs(foot()-p.y)<.54&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<folded/2))return true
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
   const [x,z]=local(a,d),feet=y+terrain(X,Z)-floor,h=route(x,z,feet)
   if(h==null||feet<h-.65||feet>h+2.3||Math.abs(x)<=half&&(z>=-.12||z<=back+.12))return
   if(x< -half){
    const f=stack[Math.max(0,Math.min(3,Math.round(h/vtY)+2))]
    const r=[...f.rooms].reverse().find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
    return {name,plans,id:f.id,room:r?.name??'Theatre',x,z,planAngle:-angle,obstacles:live,reviewObstacles,outline:true}
   }
   const f=h>(H+upper)/2?circle:(x>8||(x>half&&z<=-7.5))?foyer:atrium
   const room=Math.hypot(x-16,z+8)<2.17?'Spiral staircase':f===atrium?'Atrium':f===circle?(z< -15?'Circle':'Circle Foyer'):
     z< -15?(x<left?'Door 3 foyer':'Stalls'):'Concert Hall Main Foyer'
   return {name,plans,id:f.id,room,x,z,planAngle:-angle,obstacles:live,reviewObstacles,outline:true}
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
     const col=k<0?((i+j)%2?ash:'#b6b0a5'):
      i===0||i===5?'#706e68':j===0?'#aaa292':(i+j)%2?'#d3cabc':'#c9c2b6'
     if(k>0){tri(A,D,C,col);tri(A,C,B,col)}
     else{tri(A,B,C,col);tri(A,C,D,col)}
    }
   }
   b.doors.push({...door,y:floor})
   const [a,d]=world(0,back)
   b.doors.push({id:id+'-dropoff',x:a,z:d,length:2.4,normal:angle+Math.PI,y:floor})
   lawnSeats.length=0
   if(!store||!offset)return
   for(const z of lawnRows){
    const [u,v]=world(lawnX,z)
    const levels=[ground(u,v)]
    for(const side of sides)for(const dx of [-.28,.28,1.05])
     levels.push(ground(...world(lawnX+dx,z+side*1.2)))
    const low=Math.min(...levels),high=Math.max(...levels)
    if(!Number.isFinite(low+high)||high-low>.18)continue
    const base=(low+high)/2
    lawnSeats.push({u,v,z,base,low})
    store.add(solid(offset.x+u,offset.z+v,depthLawn/2,lengthLawn/2,angle,
      offset.y+low-.04,offset.y+base+.46,'smooth',{noGrip:true}))
   }
   const hit=(x,z,w,t,lo,hi,type,extra={})=>{
    const [p,q]=world(x,z),y=offset.y+floor
    return store.add(solid(p+offset.x,q+offset.z,w/2,t/2,angle,y+lo,y+hi,type,{noGrip:true,...extra}))
   }
   // Dome follows its curved radial section in the same yaw frame.
   const [dx,dz]=world(0,-3.5)
   hit(0,-3.5,6.54,6.54,48.66,53.06,'roof',{
    footprint:(a,d)=>Math.hypot(a-offset.x-dx,d-offset.z-dz)<=3.27,
    sampleTop(a,d){
     const r=Math.hypot(a-offset.x-dx,d-offset.z-dz)/3.27
     return offset.y+floor+48.66+4.4*Math.sqrt(Math.max(0,1-r*r))
    }
   })
   hit(0,-3.5,.78,.78,53.02,54,'smooth')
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
   // Folded seat banks, one contact per bank. The visible seat pan
   // opens only at the selected position, keeping the row usable.
   for(const p of banks)hit(p.x,p.z,p.w,folded,p.y,p.y+1.01,'smooth')
   for(const l of portals)l.hit=null
   for(const l of leaves)l.hit=null
   tick(true)
   for(const l of leaves){
    sync(l)
    l.hit=hit(l.x,l.z+.045*l.k,1.2,.15,0,2.8,'smooth',{sweepRadius:2.5})
   }
   for(const l of portals){
    const [x,z]=world(l.u,l.v)
    l.hit=store.add(solid(x+offset.x,z+offset.z,.66,.08,angle+l.rot,
      offset.y+floor+l.y,offset.y+floor+l.y+3.34,'smooth',{sweepRadius:2.9,noGrip:true}))
   }
   hit(16,-8,1.38,1.38,court,upper+1,'smooth')
   for(const {i,t,y} of turns){
    const a=Math.cos(t),b=Math.sin(t)
    const localPoint=(x,z)=>local(x-offset.x,z-offset.z)
    const footprint=(x,z)=>{
     const [u,v]=localPoint(x,z),r=Math.hypot(u-16,v+8)
     return r>=.66&&r<=2.17&&turnIndex(u,v)===i
    }
    const [cx,cz]=world(16,-8)
    store.add(solid(offset.x+cx,offset.z+cz,2.18,2.18,0,offset.y+floor+y-.15,offset.y+floor+y,
      'roof',{footprint,noGrip:true,stair:true}))
    const rail=(r,l,h)=>{
     const [x,z]=world(16+r*a,-8-r*b)
     store.add(solid(offset.x+x,offset.z+z,.247,.044,angle+t+Math.PI/2,
       offset.y+floor+l,offset.y+floor+h,'smooth',{noGrip:true}))
    }
    if(i<21)rail(2.14,court,y+1)
    else rail(2.14,y-.15,y+1)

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
   const releaseWest=terrain&&bindVisitSlab(terrain,parent,[X,Z,c,s],[[-28.7,-5,.5,44]])
   const releaseStair=terrain&&bindVisitSlab(terrain,parent,[X,Z,c,s],[[half,8,0,12]])
   const root=new T.Group()
   root.position.set(X,y,Z);root.rotation.y=angle;parent.add(root)
   const covers=G.sys.rainCovers??=new Map()
   const queueBench=(owner,m,off,gate)=>mounts.push([()=>addBench(owner,m,off,gate),()=>{}])
   const shelter=[{x:-16.85,z:-22.25,w:23.7,t:43.5,bottom:-8.6,top:14.18},{x:0,z:back/2,w:9.6,t:-back,bottom:-.18,top:12.18},
    {x:6.4,z:-7.5,w:3.2,t:15,bottom:-.18,top:11.18},
    {x:15.5,z:-8.5,w:15,t:13,bottom:court-.18,top:16.18},
    {x:(right+23)/2,z:-12.75,w:right-23,t:4.5,bottom:H-.18,top:9.13},
    {x:(left+8)/2,z:-29.725,w:left-8,t:29.45,bottom:H-.18,top:9.33},
    {x:axis,z:(end-15)/2,w:19.08,t:-15-end,bottom:H-.18,top:16.18}]
   mounts.push([()=>covers.set(root,shelter),()=>covers.delete(root)])
   for(const {u,v,z,base,low} of lawnSeats){
    // Two recessed stone supports and five continuous timber boards.
    for(const k of sides){
     const [a,b]=world(lawnX,z+k*.84)
     box(a,(low-.04+base+.365)/2,b,.47,base+.405-low,.27,angle,'#85847e')
    }
    box(u,base+.38,v,.53,.03,2.32,angle,'#433e39')
    for(let i=-2;i<=2;i++){
     const [a,b]=world(lawnX+i*.113,z)
     box(a,base+.4275,b,.108,.065,lengthLawn,angle,i%2?'#845c45':'#95705a')
    }
    const access={get inside(){
     const pos=G.player?.pos
     if(!pos||!origin||Math.abs(pos.y-origin.y-base)>.62)return false
     const [a,b]=local(pos.x-origin.x,pos.z-origin.z)
     const d=a-lawnX
     // Include the occupied centre for streamed reattachment.
     return Math.abs(b-z)<=1.12&&((G.player.seat?.bench&&Math.abs(d)<.06)||d>=.64&&d<=1.55)
    }}
    queueBench(parent,new T.Matrix4().makeRotationY(angle+Math.PI/2)
     .scale(new T.Vector3(lengthLawn/2.78,.46/.52,1)).setPosition(u,base,v),origin,access)
   }
   for(const [x,z,r] of benches){
    const [p,q]=world(x,z)
    const seating={get inside(){
     const pos=G.player?.pos
     if(!pos||!origin||Math.abs(pos.y-origin.y-y)>.65)return false
     const [a,b]=local(pos.x-origin.x,pos.z-origin.z)
     return route(a,b)===0&&Math.abs(b-z)<2.4&&Math.abs(a)<=Math.abs(x)+.06
    }}
    queueBench(parent,new T.Matrix4().makeRotationY(angle+r).setPosition(p,y,q),origin,seating)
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
   const wood=new T.MeshStandardMaterial({color:walnut,roughness:.44})
   const cloth=new T.MeshStandardMaterial({color:velvet,roughness:.92})
   const fabric=new T.MeshStandardMaterial({color:'#cab99e',roughness:.91})
   for(const l of portals){
    const g=l.group=new T.Group()
    groups.push(g);root.add(g);align(l)
    mesh(g,cube,wood,0,1.67,0,1.316,3.34,.085)
    for(const side of sides){
     mesh(g,cube,wood,0,1.71,side*.049,1.18,2.89,.019)
     for(let n=0;n<6;n++)mesh(g,cube,dark,(n-2.5)*.2,1.71,side*.06,.011,2.88,.006)
     mesh(g,cube,gold,-l.k*.51,1.15,side*.067,.039,.64,.025)
     mesh(g,cube,gold,0,.13,side*.048,1.27,.15,.013)
    }
   }
   // Folded upholstery and rails share four instanced draws across both levels.
   const packs=[]
   function rowBatch(m,w,h,d,dx,dy,dz){
    const set=new T.InstancedMesh(cube,m,seats.length)
    const matrix=new T.Matrix4()
    seats.forEach(([x,z,y],i)=>{
     set.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x+dx,y+dy,z+dz))
     if(m===fabric||m===cloth)set.setColorAt(i,new T.Color(x<0?'#ac3443':'#ffffff'))
    })
    root.add(set);packs.push(set)
   }
   rowBatch(wood,.544,.91,.056,0,.55,.051)
   rowBatch(fabric,.487,.58,.06,0,.69,-.007)
   rowBatch(cloth,.475,.34,.041,0,.43,-.058)
   rowBatch(wood,.04,.61,folded,.267,.31,0)
   const pan=mesh(root,cube,cloth,0,0,0,.48,.085,.39)
   pan.visible=false
   const placePan=()=>{
    const b=G.player?.seat?.bench
    pan.visible=!!b&&b.owner===parent.id&&b.room?.concert===root
    if(pan.visible)pan.position.set(b.room.x,b.room.y+.427,b.room.z-panOffset)
   }
   packs[0].onBeforeRender=placePan
   const chairMatrix=new T.Matrix4(),chairScale=new T.Vector3(.58/2.78,.47/.52,1)
   if(origin)for(const [x,z,h] of seats){
    // Register the unfolded cushion centre, forward of the hard back.
    // The room gate still uses the row line for streaming and stand-up.
    const [u,v]=world(x,z-panOffset)
    const seat={concert:root,x,z,y:h,get inside(){
     const p=G.player?.pos
     if(!p||Math.abs(p.x-origin.x-u)>1.2||Math.abs(p.z-origin.z-v)>1.2||Math.abs(foot()-h)>.61)return false
     const [a,b]=local(p.x-origin.x,p.z-origin.z)
     return Math.abs(a-x)<.39&&b<=z+.05&&b>=z-.95
    }}
    mounts.push([()=>addBench(parent,chairMatrix.makeRotationY(angle+Math.PI)
     .scale(chairScale).setPosition(u,y+h,v),origin,seat),()=>{}])
   }
   const arch=new T.CircleGeometry(1.75,36,0,Math.PI)
   const reveal=new T.RingGeometry(1.75,1.98,36,1,0,Math.PI)
   for(const k of sides)for(let j=0;j<6;j++){
    if(k<0&&j===0)continue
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
   mesh(root,cube,polish,-16.85,-.09,-3.75,23.7,.18,6.5)
   for(const [a,b,h,l] of strips)
    mesh(root,cube,polish,(l+23)/2,h-.09,(a+b)/2,23-l,.18,b-a)
   mesh(root,cube,polish,counter.x,court+1.02,counter.z,counter.w,.08,counter.d)
   // Stone wedges have top, soffit and riser. Physics tests the same
   // angular intervals in the venue's local frame after every mount.
   const pos=[],uv=[]
   const face=(a,b,c,d)=>{
    for(const p of [a,b,c,a,c,d])pos.push(...p)
    uv.push(0,0,1,0,1,1,0,0,1,1,0,1)
   }
   const enamel=new T.MeshStandardMaterial({color:ivory,side:T.DoubleSide})
   const pt=(r,t,h)=>[16+r*Math.cos(t),h,-8-r*Math.sin(t)]
   for(const {i,t,y:h} of turns){
    const l=i*tau/N,r=(i+1)*tau/N
    const a=pt(.66,l,h),b=pt(2.17,l,h),c=pt(2.17,r,h),d=pt(.66,r,h)
    const low=p=>[p[0],p[1]-.15,p[2]]
    face(a,b,c,d);face(low(d),low(c),low(b),low(a))
    face(a,low(a),low(b),b);face(b,low(b),low(c),c);face(d,c,low(c),low(d))
    for(const radius of [2.14,.71]){
     const [x,,z]=pt(radius,t,h),w=2*radius*Math.tan(Math.PI/N)
     mesh(root,cube,gold,x,h+.975,z,w,.071,.07).rotation.y=t+Math.PI/2
     mesh(root,cube,glow,x,h+.092,z,w,.023,.05).rotation.y=t+Math.PI/2
     const bottom=radius>1&&i<21?court:h-.15
     for(let n=-2;n<=2;n++){
      const [a,,b]=pt(radius,t+n*tau/(5*N),h)
      mesh(root,cube,gold,a,(bottom+h+.95)/2,b,.038,h+.95-bottom,.04).rotation.y=t
     }
    }
   }
   const ribbon=new T.BufferGeometry()
   ribbon.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   ribbon.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   ribbon.computeVertexNormals()
   mesh(root,ribbon,enamel,0,0,0,1,1,1)
   mesh(root,drum,white,16,(court+upper+1)/2,-8,.69,upper+1-court,.69)
   // Visible speaking-front groups only. No claim to model all 2,012 pipes.
   const silver=new T.MeshStandardMaterial({color:'#c6ced2',metalness:.42,roughness:.3})
   for(let j=-2;j<=2;j++)for(let i=-5;i<=5;i++){
    const h=6.73-Math.abs(j)*.49-Math.abs(i)*.35,x=axis+j*2.02+i*.158
    mesh(root,drum,silver,x,7.55+h/2,-52.39,.071,h,.071)
    mesh(root,cube,dark,x,8.12,-52.317,.077,.089,.009)
   }
   // NHB lawn elevation and URA conservation award 2015, p2.
   // Repeated projecting details share the existing instance disposal.
   const outside=[],work=new T.Object3D()
   function block(x,h,z,w,t,d,colour,rz=0,ry=0){
    work.position.set(x,h,z);work.scale.set(w,t,d)
    work.rotation.set(0,ry,rz,'YXZ');work.updateMatrix()
    outside.push([work.matrix.clone(),colour])
   }
   const profiles=[],turned=[]
   function spindle(x,h,z,r,t){
    turned.push(new T.Matrix4().makeScale(r,t,r).setPosition(x,h,z))
   }
   for(const k of sides){
    // Pair of warm wall lanterns flanking the arch, kept off the glass.
    const x=k*3.57
    block(x,2.54,.36,.24,.66,.26,iron)
    block(x,2.48,.648,.088,.078,.46,iron)
    mesh(root,drum,glow,x,2.83,.815,.148,.51,.148)
    for(const h of [2.55,3.11])mesh(root,drum,dark,x,h,.815,.21,.066,.21)
    for(const j of sides)block(x+j*.152,2.83,.82,.026,.52,.032,iron)
    const lamp=new T.PointLight(0xffda9a,8,5,2)
    lamp.position.set(x,2.81,1.05)
    lamp.userData={componentId:id+'-entry-'+k,lightSource:true}
    root.add(lamp)
   }
   function form(geo,mat,x,h,z,w=1,t=1,d=1){
    profiles.push(geo)
    return mesh(root,geo,mat,x,h,z,w,t,d)
   }
   // One curved pane between two solid haunches, clear below spring.
   const fan=new T.CircleGeometry(1,48,0,Math.PI)
   form(fan,glass,0,spring,-.12,2.7,fanRise,1)
   // Separate halves meet at the tangent. No self-touching polygon.
   for(const k of sides){
    const haunch=new T.Shape()
    haunch.moveTo(k*2.7,0);haunch.lineTo(k*2.7,fanRise)
    for(let j=24;j>=0;j--){
     const a=Math.PI*j/48
     haunch.lineTo(k*2.7*Math.cos(a),fanRise*Math.sin(a))
    }
    form(new T.ExtrudeGeometry(haunch,{depth:.42,bevelEnabled:false}),white,0,spring,-.21)
   }
   const archivolt=new T.RingGeometry(1,1.115,48,1,0,Math.PI)
   form(archivolt,white,0,spring,.39,2.7,fanRise,1)
   for(const k of sides){
    block(k*2.85,spring/2,.32,.30,spring,.18,ivory)
    for(const x of [6.68,10.92]){
     mesh(root,arch,dark,x*k,3.92,.36,.58,.56,1)
     mesh(root,reveal,white,x*k,3.92,.41,.58,.56,1)
     for(let j=-2;j<=2;j++){
      const a=j*.48
      block(x*k+.52*Math.sin(a),3.92+.51*Math.cos(a),.415,.052,.99,.045,stone,-a)
     }
    }
    // Circular louvres, rosettes below and pediments over the tall lights.
    for(const x of [5.25,9.1,12.1]){
     const u=k*x
     mesh(root,dial,dark,u,13.39,.26,.763,.763,1)
     for(let n=-3;n<=3;n++){
      const w=2*Math.sqrt(.72*.72-(n*.18)**2)
      block(u,13.39+n*.18,.315,w,.046,.085,ash)
     }
     for(const j of sides)
      block(u+j*.49,12.01,.445,1.07,.115,.32,ivory,-j*.37)
     block(u,12.51,.413,.28,.28,.28,ivory,Math.PI/4)
    }
   }
   const collar=new T.RingGeometry(.71,.89,36)
   profiles.push(collar)
   for(const k of sides)for(const x of [5.25,9.1,12.1])
    mesh(root,collar,white,k*x,13.39,.405,1,1,1)
   // Broad segmental pediment between paired corner columns.
   mesh(root,arch,white,0,15.57,.72,2.36,1.44,1)
   mesh(root,reveal,white,0,15.57,.81,2.36,1.44,1)
   mesh(root,reveal,dark,0,15.57,.83,2.09,1.27,1)
   for(let j=-8;j<=8;j++){
    const a=j*.16
    block(3.78*Math.sin(a),15.57+2.36*Math.cos(a),.89,.15,.21,.28,ivory,-a)
   }
   for(const k of sides)for(const x of [3.2,3.98]){
    spindle(k*x,10.32,.84,.29,8.58)
    for(const h of [6.04,14.63]){
     spindle(k*x,h,.84,.354,.32)
     spindle(k*x,h+.19,.84,.377,.09)
    }
   }
   // All four faces use the same fixed reading. Clockwise from lawn.
   const rimClock=new T.RingGeometry(1.78,2.07,48)
   const innerClock=new T.RingGeometry(.96,1.08,48)
   profiles.push(rimClock,innerClock)
   for(let f=0;f<4;f++){
    const a=f*Math.PI/2,u=Math.cos(a),v=Math.sin(a)
    const onFace=(geo,mat,h,r,size)=>mesh(root,geo,mat,r*v,h,-3.5+r*u,size,size,1).rotation.y=a
    const trim=(x,h,r,w,t,d,col,tilt=0)=>block(x*u+r*v,h,-3.5-x*v+r*u,w,t,d,col,tilt,a)
    onFace(dial,dark,38,3.708,1.84)
    onFace(rimClock,white,38,3.74,1)
    onFace(dial,white,38,3.755,1)
    onFace(innerClock,gold,38,3.778,1)
    for(let j=0;j<12;j++){
     const t=j*Math.PI/6
     trim(1.41*Math.sin(t),38+1.41*Math.cos(t),3.78,.126,.46,.058,ivory,-t)
     trim(.80*Math.sin(t),38+.80*Math.cos(t),3.79,.049,.36,.047,iron,-t)
    }
    for(const t of [-1,.98]){
     const h=t<0?.55:.79
     trim(h*Math.sin(t),38+h*Math.cos(t),3.87,.119,2*h,.087,brass,-t)
    }
    onFace(dial,gold,38,3.935,.19)
    for(let j=0;j<22;j++)trim(0,24.1+j*.51,3.657,7.29,.06,.042,ash)
    for(const k of sides){
     trim(k*2.95,38,3.78,1.44,.21,.26,ivory)
     const x=k*1.08
     for(const [h,r,d] of [[44.12,.205,4.84],[41.94,.34,.46],[46.35,.36,.48],[44,.28,.21]])
      spindle(x*u+3.36*v,h,-3.5-x*v+3.36*u,r,d)
    }
    trim(0,46.59,3.40,4.77,.40,.52,ivory)
    for(let n=-6;n<=6;n++)trim(n*.568,40.81,3.7,.29,.33,.47,ivory)
   }
   const copper=new T.MeshStandardMaterial({color:0x58938b,roughness:.61,metalness:.26})
   const patina=new T.MeshStandardMaterial({color:0x38685f,roughness:.69})
   // Recessed bell silhouettes between the open columns.
   const bell=new T.LatheGeometry([[0,0],[.73,0],[.57,.24],[.44,.93],[.31,1.11],[0,1.18]]
     .map(([r,h])=>new T.Vector2(r,h)),20)
   profiles.push(bell)
   for(const [x,z,h] of [[0,0,43.7],[1.24,1.24,44.4],[-1.24,1.24,44.4],[1.24,-1.24,44.4],[-1.24,-1.24,44.4]]){
    mesh(root,bell,gold,x,h,z-3.5,1,1,1)
    mesh(root,drum,dark,x,(46.8+h+1.12)/2,z-3.5,.09,46.8-h-1.12,.09)
   }
   spindle(0,47.91,-3.5,3.05,1.32)
   mesh(root,drum,patina,0,48.58,-3.5,3.31,.17,3.31)
   const lid=new T.SphereGeometry(1,48,16,0,Math.PI*2,0,Math.PI/2)
   form(lid,copper,0,48.66,-3.5,3.27,4.4,3.27)
   const roofPath=[]
   for(let n=0;n<=16;n++){
    const t=n*Math.PI/32
    roofPath.push(new T.Vector3(3.27*Math.cos(t),4.4*Math.sin(t),0))
   }
   const rib=new T.TubeGeometry(new T.CatmullRomCurve3(roofPath),16,.042,5,false)
   profiles.push(rib)
   for(let n=0;n<16;n++)mesh(root,rib,patina,0,48.66,-3.5,1,1,1).rotation.y=n*Math.PI/8
   mesh(root,drum,gold,0,53.16,-3.5,.404,.28,.404)
   for(let n=0;n<8;n++){
    const a=n*Math.PI/4
    block(.32*Math.cos(a),53.49,-3.5+.32*Math.sin(a),.115,.49,.115,brass)
   }
   mesh(root,drum,gold,0,53.61,-3.5,.085,.78,.085)
   const shafts=new T.InstancedMesh(drum,white,turned.length)
   turned.forEach((matrix,i)=>shafts.setMatrixAt(i,matrix))
   root.add(shafts);packs.push(shafts)
   const finish=new T.InstancedMesh(cube,white,outside.length)
   outside.forEach(([matrix,col],i)=>{
    finish.setMatrixAt(i,matrix)
    // Compensate for the shared ivory base material.
    const tint=new T.Color(col)
    tint.r/=white.color.r;tint.g/=white.color.g;tint.b/=white.color.b
    finish.setColorAt(i,tint)
   })
   root.add(finish);packs.push(finish)
   packs.push(...profiles,copper,patina)
   lamps.forEach(([x,h,z],n)=>{
    const light=new T.PointLight(0xffedcb,x?42:58,13,2)
    light.position.set(x,h-.42,z);light.userData={componentId:id+n,lightSource:true}
    root.add(light)
   })
   plane.addEventListener('dispose',function release(){
    plane.removeEventListener('dispose',release)
    releaseWest?.()
    releaseStair?.()
    releaseSlab?.()
    covers.delete(root)
    for(const obj of [...packs,wood,cloth,fabric,silver])obj.dispose()
    for(const l of portals)if(groups.includes(l.group))l.group=null
    marble.dispose()
    for(const m of [glass,dark,white,gold,polish,glow,enamel])m.dispose()
    for(const l of leaves)if(groups.includes(l.group))l.group=null
   })
   return true
  }
 }
}
