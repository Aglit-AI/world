// map-ref: Q4672821 Castle Road, Accra. Documented 2024 public foyer, 2026-12-28.
// https://mfa.gov.gh/wp-content/uploads/2021/02/The-Ghanaian-Envoy-Newsletter-2019.pdf#page=46
// https://gpagh.org/wp-content/uploads/2024/11/21st-GIBF-Catalogue-2024.pdf#page=15
// Organizer's 2024 plan p13. Use central entrance and transverse foyer,
// and the ground-floor west exhibition run, without entering the auditorium,
// toilets, press centre or upper levels. The short modular stands depict
// part of the 2024 setup. Their contents and fittings are interpretive.
// https://www.isd.gov.gh/president-mahama-cuts-sod-for-new-accra-international-convention-centre-to-boost-conference-tourism/
// ISD reported renovation closure in March 2026 and a congress in October.
// https://www.isd.gov.gh/president-mahama-urges-agwf-delegates-to-translate-congress-resolutions-into-lasting-community-impact/
// Neither establishes unrestricted admission or a new as-built floor plan.
// https://www.openstreetmap.org/way/25414035 © OpenStreetMap contributors
// OpenFreeMap 20261220_080001_pt z14/8183/7938. Service loop 25414059.
// https://enb.iisd.org/sites/default/files/2022-11/AICC%20-%20GEO%20Week%202022%20-%201Nov2022%20-%20Photo.jpg
// https://www.westafricapharmahealthcare.com/Images/ghana.jpg
// https://cdn.modernghana.com/amp/700/420/accra_int_conf_center.jpg
// https://pub-5bcc3edf34304d04b59dc91e1ad9d2fd.r2.dev/celebrations.tortoisepath.com/uploads/2024/07/12222008/Accra-International-Conference-Centre-Accra-Ghana-Celebrations-TortoisePathcom-6.jpeg
// Twin towers, dark glazing, covered approach and broad stair. Foyer image:
// inset light grids, high rear art wall, timber balcony rails, pale paving.
// Height, canopy depth, leaf motion, side limits, seats, art and finishes
// estimated. No as-built dimensions, LiDAR or current construction survey.
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q4672821',name='Accra International Conference Centre'
const angle=-Math.atan2(18.42,20.21),c=Math.cos(angle),s=Math.sin(angle)
const sides=[-1,1],rose='#e1baaa',plaster='#f6eddd',stone='#d2bca1',bronze='#513528'
const frameInk='#3c4549',blue='#516674',wood='#79442f'
const stairs=11,rise=.18,run=.39,landing=12,toe=landing+stairs*run,apron=22
const half=13.55,wide=23,back=-19,turn=-7
// The shared visit shader takes depth = -Z. Clip only beneath occupied
// slabs. Exterior terrain, roads, stair toe and planting remain unmodified.
// GIBF 2024 printed p13. The 27 m surveyed entry spans ~214 image
// units, the west row ~72. Depth follows the 2 m stall pitch separately.
// End at the north return beyond 59/60. Opening into foyer is not a door.
const west=-27,inner=-18,end=-46
const bands=[[-half,half,0,-turn],[west,wide,-turn,-back]]
const exhibition=[[west,inner,-back,-end]]
const outline=[[-half,0],[half,0],[half,turn],[wide,turn],[wide,back],[inner,back],[inner,end],[west,end],[west,turn],[-half,turn]]
function inside(r,x,z){
 let test=false
 for(let i=0,j=r.length-1;i<r.length;j=i++){
  const [a,b]=r[i],[d,e]=r[j]
  if((b>z)!==(e>z)&&x<a+(d-a)*(z-b)/(e-b))test=!test
 }
 return test
}
export function apply(data,frame,key,i,j){
 if(i!==8183||j!==7938)return
 const [a,b]=frame.position(5.5545,-.193),ox=a-60.145,oz=b+54.11
 const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
 const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(!h.rim?.length||h.campusArt||h.authored||h.protected||h.profile||h.part||h.lift||h.model||h.residence||h.tiered)continue
  const shell=h.rim[0]
  if(![[-50.04,63.32],[-70.25,44.9],[-92.83,24.69],[21.88,-25.24],[13.56,40.14],[-26.27,83.53]]
   .every(([u,v])=>shell.some(([x,z])=>Math.hypot(x-a-u,z-b-v)<1.15)))continue
  const rings=h.rim.map(r=>r.map(p=>local(...p)))
  const front=rings[0].findIndex(([x,z],n,r)=>{
   const [u,v]=r[(n+1)%r.length]
   return Math.abs(z)<.6&&Math.abs(v)<.6&&x*u<0&&Math.abs(u-x)>26
  })
  if(front<0)continue
  const art=foyer(world,local,rings,front)
  Object.assign(h,handmade,{name,campusArt:art,anchor:art.door,levels:3,height:20.5,
    colour:rose,tile:stone,unknown:false,pitched:false,shape:'flat'})
  const hard=(x,z)=>{
   const [u,v]=local(x,z)
   return Math.abs(u)<11.55&&v>=0&&v<=apron||inside(outline,u,v)
  }
  // Dev 7029cffbe8, AICC start/approach/side: the portico was also
  // emitted as an enclosed two-storey Overture house on the public stair.
  // The entrance photos above show an open span here. Reserve it only
  // while the replacement is mounted. A multipart source can reuse an ID.
  const approach=[[-11,0],[11,0],[11,apron],[-11,apron]].map(p=>world(...p))
  ;(data.authoredSpans??=[]).push({rim:[approach],matchesSpan(source){
   if(source.source!=='Overture'||source.id!=='overture-6e2389b0-654d-4ef5-93b6-ce52c2672c4a')return false
   const [x,z]=local(source.x,source.z)
   return Math.abs(x)<=11&&z>=0&&z<=apron
  }})
  const prior=data.mask.paving
  data.mask.paving=(x,z)=>prior?.(x,z)||hard(x,z)
  const slots=new Set()
  for(const x of [-35,0,35])for(const z of [-35,0,35])slots.add(key(ox+x,oz+z))
  for(const k of slots){
   const part=data.cells.get(k)
   if(part)(part.artTreeChecks??=[]).push(([x,z])=>!hard(x,z))
  }
  return
 }
}
function foyer(world,local,rings,front){
 const [ox,oz]=world(0,0),door={x:ox,z:oz,length:3,primary:true,normal:angle}
 const room={id:'foyer',name:'Foyer',kind:'hall',x:west,z:end,w:wide-west,d:-end,visitRings:[outline],labelAt:[0,-10]}
 const plan={building:id,id:'G',floorLabel:'G',revision:2,estimated:true,partial:true,y:0,rooms:[room],
  source:'https://gpagh.org/wp-content/uploads/2024/11/21st-GIBF-Catalogue-2024.pdf#page=15',
  mapOrigin:'generated-collision',footprints:[],furniture:[],doors:[[0,-.34,3,0]],windows:[],links:[],
  features:[{id:id+'-exit',name:'Entrance plaza',x:0,z:-.34,kind:'exit',publicEntry:true,outdoors:true,to:[]}]}
 const stands=[]
 const plans=[plan],parts=[],hits=[],glass=[],obstacles=[],lights=[],seats=[]
 const voidAt=(x,z)=>rings.some((r,i)=>i>0&&inside(r,x,z))
 const foyerAt=(x,z)=>inside(outline,x,z)&&!voidAt(x,z)
 function box(x,z,y,w,d,h,color,solid=false){
  const p={x,z,y,w,d,h,color}
  if(color==='glass')glass.push(p)
  else if(color)parts.push(p)
  if(!solid)return
  hits.push(p)
  if(solid==='outside'||y-h/2>=1.85||y+h/2<=.13)return
  obstacles.push([x,y-h/2,z,w,h,d])
  plan.footprints.push({kind:h>2?'partition':'furniture',points:[
   [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
 }
 // Butt joints at the two changes of span. The west opening is clear
 // under the gallery. No second floor decal, threshold step or terrain gap.
 for(const [left,right,near,far] of [...bands,...exhibition]){
  const x=(left+right)/2,z=-(near+far)/2,w=right-left,d=far-near
  box(x,z,-.14,w,d,.28,'#ddd2be',true)
  if(near!==-back)box(x,z,10.85,w,d,.3,plaster,true)
  for(let i=0;i<d;i++)box(x,z-d/2+i+.5,.002,w,.012,.004,'#ae9f88')
  for(let i=Math.floor(left)+1;i<right;i++)box(i,z,.003,.012,d,.006,'#ae9f88')
 }
 box((wide+inner)/2,back+.15,5.35,wide-inner,.3,10.7,plaster,true)
 // Beam over the clear run and continuous underside of the upper wing.
 const mid=(west+inner)/2,depth=back-end
 box(mid,back+.15,7.5075,inner-west,.3,6.385,plaster,true)
 box(mid,(back+end)/2,4.54,inner-west,depth,.45,plaster,true)
 box(mid,end+.15,2.1575,inner-west,.3,4.315,plaster,true)
 for(const x of [west+.15,inner-.15]){
  box(x,(end+.3+back)/2,2.1575,.3,depth-.3,4.315,plaster,true)
  box(x===west+.15?west+.32:inner-.32,(end+.3+back)/2,.085,.04,depth-.3,.17,bronze,true)
 }
 for(let j=0;j<6;j++){
  const z=back-(j+.5)*depth/6
  box(mid,z,4.26,4.08,3.98,.11,'#d7ccba')
  for(const x of [mid-1.34,mid+1.34]){
   box(x,z,4.18,.48,.48,.05,LANTERN)
   lights.push([x,4.12,z])
  }
 }
 for(const k of sides){
  box(k*(half-.11),turn/2,5.35,.22,-turn,10.7,plaster,true)
  const extent=k<0?-west:wide
  box(k*(extent-.15),k<0?-13.15:-13,5.35,.3,k<0?11.7:11.4,10.7,plaster,true)
  box(k*(half+extent)/2,turn-.15,5.35,extent-half,.3,10.7,plaster,true)
  // Side gallery fronts and timber trim. No unverified circulation beyond.
  box(k*(18.8+extent-.3)/2,-13,4.54,extent-19.1,11.4,.45,plaster,true)
  for(let j=0;j<26;j++)box(k*18.88,-18.45+j*.43,5.29,.12,.071,1.06,bronze)
  box(k*18.88,-13,5.86,.21,11.33,.1,wood)
  for(const z of [-8.3,-17.6])box(k*19.2,z,2.1575,.59,.59,4.315,plaster,true)
  for(const x of [5,15]){
   box(k*x,-18.63,1.55,3.9,.14,3.1,bronze,true)
   for(const l of sides){
    box(k*x+l*.94,-18.54,1.51,1.78,.05,2.85,wood)
    box(k*x+l*.13,-18.46,1.25,.04,.1,.64,stone)
   }
  }
  bench(k*10,-5.9,0)
  // Fixed sidelights in their own track behind the automatic pair.
  const w=(half-1.5)/5
  for(let j=0;j<5;j++){
   const u=k*(1.5+(j+.5)*w)
   box(u,-.14,2.75,w,.046,5.5,'glass',true)
   box(k*(1.54+j*w),-.14,2.75,.08,.14,5.5,frameInk)
  }
  box(k*(half+1.5)/2,-.14,2.98,half-1.5,.16,.12,frameInk)
  box(k*13.59,-.14,2.75,.24,.3,5.5,rose,true)
 }
 // The same seat line drives the surface, legs, outline, prompt and contact.
 function bench(x,z,yaw){
  const cross=yaw!==0
  seats.push({x,z,yaw})
  const part=(a,y,w,d,h,col,hit=false)=>box(x+(cross?0:a),z-(cross?a:0),y,
    cross?d:w,cross?w:d,h,col,hit)
  part(0,.46,2.78,.58,.12,wood)
  for(const l of sides)part(l*1.06,.2,.13,.48,.4,bronze)
  part(0,.26,2.78,.58,.52,null,true)
 }
 bench(west+.84,-12.9,Math.PI/2)
 // Open shell stands on the two sides of the west run. Coordinates
 // from the organiser plan. Leave the breaks and central aisle empty.
 // Numbers follow the fair key rather than naming permanent tenants.
 function row(k,first,z,count){
  const edge=k<0?west+.43:inner-.43
  const x=edge-k,face=edge-2*k
  for(let j=0;j<=count;j++){
   const b=z+j*2*k
   box(x,b,1.14,2,.044,2.28,'#ece9dc',true)
   box(face,b,1.26,.065,.07,2.52,frameInk,true)
   if(j===count)break
   const v=b+k
   box(edge,v,1.14,.045,1.956,2.28,plaster,true)
   box(face,v,2.4,.065,1.93,.24,blue,true)
   stands.push({number:first+j,x:face-k*.038,z:v,k})
   // Shallow display table and unlettered book stacks. No borrowed covers.
   const tx=edge-k*.58
   box(tx,v,.77,.72,1.66,.07,wood)
   for(const a of sides)for(const b of sides)
    box(tx+a*.28,v+b*.72,.3675,.055,.055,.735,frameInk)
   box(tx,v,.4025,.72,1.66,.805,null,true)
   box(tx,v,.869,.33,1.43,.128,null,'outside')
   for(let n=0;n<5;n++){
    const height=.044+.026*((n+first+j)%4)
    const color=[bronze,blue,'#aa6e45','#47635b'][(n+j)%4]
    box(tx,v+(n-2)*.3,.805+height/2,.32,.216,height,'#eee0c6')
    // Reserve the row of books as one contact below.
    box(tx,v+(n-2)*.3,.808+height,.33,.23,.006,color)
   }
  }
 }
 row(-1,52,-22.5,3)
 row(-1,55,-32.4,4)
 row(-1,59,-42.55,1)
 row(1,60,-44.55,3)
 row(1,63,-37.25,3)
 row(1,66,-27,2)
 box(0,-.14,4.25,3,.045,2.5,'glass',true)
 box(0,-.14,3.06,3,.16,.12,frameInk)
 box(0,-.14,5.54,27.36,.24,.14,frameInk)
 for(let x=-12;x<=12;x+=4)for(const z of [-3,-9,-15]){
  box(x,z,10.64,3.91,3.91,.11,'#dfd9ca')
  box(x,z,10.57,.62,.62,.05,LANTERN)
  lights.push([x,10.46,z])
 }
 // Portico, full-width public stair and continuous cheek walls.
 box(0,landing/2,-1.3,22,landing,2.6,stone,'outside')
 box(0,6.1,5.15,22,12.2,.56,rose,'outside')
 for(const k of sides){
  for(const z of [2,6.6,11.53])box(k*10.48,z,2.435,.9,.96,4.87,rose,'outside')
  box(k*10.73,landing/2,.31,.54,landing,.62,rose,'outside')
  for(const z of [3,7,10]){
   box(k*4,z,4.82,.46,.46,.1,LANTERN)
   lights.push([k*4,4.74,z])
  }
 }
 for(let j=0;j<stairs;j++){
  const y=-(j+1)*rise,z=landing+(j+.5)*run
  box(0,z,(y-2.62)/2,22,run,y+2.62,stone,'outside')
  box(0,z+run/2-.025,y+.002,20.92,.049,.004,'#b2987a')
  for(const k of sides)box(k*10.73,z,y+.33,.54,run,.66,rose,'outside')
 }
 const leaves=sides.map(k=>({k,x:k*.75,z:-.34,w:1.5,d:.08}))
 const travel=(k,t)=>k*(.75+1.59*t)
 let floor,ground,offset,slide=0,last=0
 function tickEntry(){
  const p=G.player?.pos,now=performance.now()
  if(!p||!offset||floor==null||now-last<4)return
  const [x,z]=local(p.x-offset.x,p.z-offset.z)
  const open=Math.abs(x)<3.6&&Math.abs(z+.34)<4.2&&Math.abs(p.y-offset.y-floor)<2.6
  slide=Math.max(0,Math.min(1,slide+(open?1:-1)*Math.min(.1,(now-last)/1000)*4))
  last=now
  for(const l of leaves){
   l.x=travel(l.k,slide)
   if(l.mesh)l.mesh.position.x=l.x
   if(l.hit){
    const [u,v]=world(l.x,l.z)
    l.hit.x=u+offset.x;l.hit.z=v+offset.z
   }
  }
 }
 const snapshot=open=>obstacles.concat(leaves.map(l=>[open?travel(l.k,1):l.x,0,l.z,l.w,3,l.d]))
 const contains=(p,x,z)=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2
 function pathY(x,z){
  if(z<landing)return floor
  if(z<toe)return floor-rise*Math.min(stairs,1+Math.floor((z-landing)/run))
  const t=(z-toe)/(apron-toe)
  // Sample across the approach as well as down it. Match the terrain
  // exactly at the street. Preserve the measured crossfall towards the toe.
  const bed=ground(...world(x,z))
  return bed+(floor-stairs*rise-ground(...world(x,toe)))*(1-t)
 }
 return {id,entryId:id+'-main',door,tickEntry,approach:apron,pitch:-.12,
  components:[{id:'entry',glass:true,lightSource:false},...lights.map((position,i)=>({
   id:'lamp-'+i,lightSource:true,glass:false,light:{kind:'lamp',position,floorId:'G',color:'#ffeed7',control:'always',groupId:id}}))],
  // All outer walls drawn from the source ring in one pass. Keep the native
  // triangulated roof (including any holes) and all non-portal edge contacts.
  wall(b,ctx){
   // Subdivided eave edges use wall() instead of drawElevation().
   if(!ctx.courtyard)this.drawElevation(b,{...ctx,T:ctx.fixtureKit.T,top:b.eave})
  },fixtures:true,splitContact:i=>i===front,
  roof(b,cap,{box}){
   for(const k of sides)for(let i=0;i<3;i++){
    const [x,z]=world(k*21,-.7)
    box(x,cap+.48+i*.96,z,9-2*i,.96,8-2*i,angle,blue)
   }
   return false
  },
  blockedAt(px,pz){
   const [x,z]=local(px,pz)
   if(Math.abs(x)>55||z>apron||z< -116)return false
   tickEntry()
   if(voidAt(x,z))return false
   if(leaves.some(p=>contains(p,x,z)))return true
   if(foyerAt(x,z))return hits.some(p=>p.y-p.h/2<1.8&&p.y+p.h/2>.12&&contains(p,x,z))
   if(z>=0&&z<=toe&&Math.abs(x)<=11)
    return Math.abs(x)>10.45||z<landing&&Math.abs(x)>10&&hits.some(p=>p.h>4&&contains(p,x,z))
   return inside(rings[0],x,z)
  },
  walkAt(px,pz){
   if(floor==null)return
   const [x,z]=local(px,pz)
   if(x<west||x>wide||z<end||z>apron)return
   tickEntry()
   if(z>=0&&Math.abs(x)<10.46)return pathY(x,z)
   if(foyerAt(x,z))return floor
  },
  mapAt(px,pz,y){
   if(floor==null)return
   const [x,z]=local(px,pz),feet=y+ground(ox,oz)-floor
   if(z>=-.34||feet<-.45||feet>3||!foyerAt(x,z))return
   return {name,plans,id:'G',room:room.name,x,z,planAngle:-angle,outline:true,
    obstacles:snapshot(false),reviewObstacles:()=>snapshot(leaves.every(l=>l.mesh&&l.hit))}
  },
  interior(b,ctx){
   ground=ctx.ground;offset=ctx.offset
   // Terrarium 14/8183/7938 rises by ~1.6 m from the door to the
   // art wall. Seat the exterior on the highest sampled stair or landing
   // edge, not the surface returns inside. Store the same Y for the
   // approach, leaves, slab contacts, seats and floor membership.
   floor=-Infinity
   for(let i=-10;i<=10;i++){
    const x=i*1.1
    for(const z of [0,3,6,9,landing])floor=Math.max(floor,ground(...world(x,z))+.13)
    for(let j=0;j<stairs;j++){
     const z=landing+j*run
     floor=Math.max(floor,Math.max(ground(...world(x,z)),ground(...world(x,z+run)))+.09+(j+1)*rise)
    }
   }
   for(const leaf of leaves)leaf.hit=null
   if(!ctx.store||!offset)return
   const add=(p,more={noGrip:true})=>{
    const [u,v]=world(p.x,p.z),y=floor+offset.y+p.y
    return ctx.store.add(ctx.solid(u+offset.x,v+offset.z,p.w/2,p.d/2,angle,y-p.h/2,y+p.h/2,'smooth',more))
   }
   const lintel=b.eave-floor-5.61
   if(lintel>0)add({x:0,z:0,w:27.35,d:.27,h:lintel,y:5.61+lintel/2})
   for(const p of hits)add(p,p.z>=landing&&p.w===22?{stair:true,noGrip:true}:{noGrip:true})
   for(const k of sides)add({x:k*11.24,z:18.2,w:.14,d:.14,
    y:ground(...world(k*11.24,18.2))-floor+1.8,h:3.84})
   for(const l of leaves)l.hit=add({...l,y:1.5,h:3},{sweepRadius:2.7,noGrip:true})
   for(const k of sides)for(let i=0;i<3;i++)
    add({x:k*21,z:-.7,y:b.eave-floor+.48+i*.96,w:9-2*i,d:8-2*i,h:.96})
  },
  drawElevation(b,{i,box:paint,quad,parent,T,top}){
   if(b.doors.some(d=>d.primary&&d.x===ox&&d.z===oz))return true
   const y0=floor??b.base+2.035
   b.doors.push({...door,y:y0})
   const at=(x,z,y)=>{const [u,v]=world(x,z);return [u,y0+y,v]}
   const draw=(x,z,y,w,d,h,color,a=0)=>paint(...at(x,z,y),w,h,d,angle+a,color)
   for(const p of parts)draw(p.x,p.z,p.y,p.w,p.d,p.h,p.color)
   const height=top-y0
   // Front towers and outer bays have dark gridded glazing. The public
   // opening alone is cut out of the front edge, with no opaque backing.
   const outer=rings[0]
   for(let n=0;n<outer.length;n++){
    const [x,z]=outer[n],[u,v]=outer[(n+1)%outer.length]
    const len=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x)
    const face=(t,d,y,w,h,col,depth=.09)=>draw(x+t*Math.cos(a)+d*Math.sin(a),
     z-t*Math.sin(a)+d*Math.cos(a),y,w,depth,h,col,a)
    const lo=n===front?5.61:Math.min(-4,(ground?.(...world(x,z))??y0)-y0-.6,(ground?.(...world(u,v))??y0)-y0-.6)
    face(len/2,0,(lo+height)/2,len,height-lo,rose,.27)
    if(n===front)continue
    const tower=Math.abs((x+u)/2)>16&&Math.abs((x+u)/2)<26&&z>5&&v>5
    const count=tower?1:Math.floor(len/6)
    for(let j=0;j<count;j++){
     const t=len*(j+.5)/count,w=tower?4.2:3.95,h=tower?height-2.4:height*.57
     const cy=tower?h/2+.6:h/2+2.6
     face(t,-.172,cy,w,h,blue)
     for(let m=0;m<=3;m++)face(t+w*(m/3-.5),-.235,cy,.084,h,frameInk)
     for(let m=0;m<=7;m++)face(t,-.235,cy+h*(m/7-.5),w,.071,frameInk)
    }
   }
   for(const x of [-6,0,6]){
    draw(x,.2,12.8,4.5,.13,1.87,blue)
    draw(x,.2,14.39,2.1,.13,1.31,blue)
    for(const k of sides)draw(x+k*1.08,.28,12.8,.1,.075,1.87,frameInk)
   }
   draw(0,.19,8.3,26.8,.1,4.95,blue)
   for(let i=-7;i<=7;i++)draw(i*1.9,.28,8.3,.085,.08,4.96,frameInk)
   for(const y of [6,8.3,10.6])draw(0,.28,y,26.8,.08,.094,frameInk)
   for(const k of sides){
    const y=ground?ground(...world(k*11.24,18.2))-y0:-2
    draw(k*11.24,18.2,y+1.8,.14,.14,3.84,frameInk)
    draw(k*11.24,18.2,y+3.79,.86,.86,.14,frameInk)
    draw(k*11.24,18.2,y+3.69,.65,.65,.06,LANTERN)
   }
   if(ground){
    const p=(x,z)=>at(x,z,pathY(x,z)-y0)
    for(let n=-10;n<10;n++){
     const x=n*1.046,u=x+1.046
     for(let j=0;j<6;j++){
      const z=toe+(apron-toe)*j/6,v=toe+(apron-toe)*(j+1)/6
      quad(p(x,z),p(x,v),p(u,v),p(u,z),n%2?stone:'#dbc8ae')
      if(n===-10||n===9){
       const edge=n<0?x:u
       const low=t=>at(edge,t,ground(...world(edge,t))-y0-.09)
       if(n<0)quad(p(edge,z),low(z),low(v),p(edge,v),stone)
       else quad(p(edge,v),low(v),low(z),p(edge,z),stone)
      }
     }
    }
   }
   const root=new T.Group()
   root.position.set(ox,y0,oz);root.rotation.y=angle;parent.add(root)
   const geo=new T.BoxGeometry(),clear=new T.MeshStandardMaterial({color:0xb2d5dd,transparent:true,opacity:.21,depthWrite:false})
   const trim=new T.MeshStandardMaterial({color:0x443937})
   const pane=(g,x,y,z,w,h,d,mat)=>{
    const m=new T.Mesh(geo,mat)
    m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m)
   }
   for(const p of glass)pane(root,p.x,p.y,p.z,p.w,p.h,p.d,clear)
   for(const l of leaves){
    const group=l.mesh=new T.Group()
    group.position.set(l.x,0,l.z);root.add(group)
    pane(group,0,1.5,0,1.38,2.86,.034,clear)
    for(const k of sides){
     pane(group,k*.72,1.5,0,.06,3,.08,trim)
     pane(group,0,1.5+k*1.465,0,1.38,.07,.08,trim)
     pane(group,-l.k*.57,1.23,k*.07,.036,.53,.046,trim)
    }
   }
   // Original abstract relief at the scale of the foyer art wall. No
   // photographic texture, replica of the mural or implied artist credit.
   const palette=['#793c37','#234850','#b16d3e','#4f6759','#aa975d','#44323a']
   draw(0,-18.62,6.88,24,.14,6.98,bronze)
   for(let j=0;j<48;j++){
    const x=(j-23.5)*.49,h=3.15+1.1*Math.sin(.29*j)+.7*Math.cos(.51*j)
    draw(x,-18.48,3.55+h/2,.473,.14,h,palette[Math.floor(j/5)%6])
    draw(x,-18.48,3.55+h+(6.58-h)/2+.04,.473,.14,6.58-h,palette[(2+Math.floor(j/7))%6])
    draw(x,-18.45,3.55+h+.02,.47,.22,.04,'#dbac5d')
   }
   // bindVisitSlab accepts two rectangles per registration.
   const releaseSlab=ground&&bindVisitSlab(ground,parent,[ox,oz,c,s],bands)
   const releaseWest=ground&&bindVisitSlab(ground,parent,[ox,oz,c,s],exhibition)
   geo.addEventListener('dispose',()=>{
    releaseWest?.();releaseSlab?.()
    clear.dispose()
    trim.dispose()
   })
   // One atlas for the temporary fascia numbers. Both lines face the aisle.
   const cv=document.createElement('canvas')
   cv.width=1024;cv.height=512
   const pen=cv.getContext('2d')
   pen.fillStyle=blue;pen.fillRect(0,0,1024,512)
   pen.font='bold 92px sans-serif';pen.fillStyle=plaster
   pen.textAlign='center';pen.textBaseline='middle'
   const texture=new T.CanvasTexture(cv)
   texture.colorSpace=T.SRGBColorSpace
   const ink=new T.MeshStandardMaterial({map:texture,roughness:.82})
   for(const {number,x,z,k} of stands){
    const n=number-52,col=n%4,row=Math.floor(n/4)
    pen.fillText(String(number),col*256+128,row*128+64)
    const face=new T.PlaneGeometry(.42,.21),uv=face.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,(col+uv.getX(i))/4,(3-row+uv.getY(i))/4)
    const tag=new T.Mesh(face,ink)
    tag.rotation.y=-k*Math.PI/2;tag.position.set(x,2.4,z);root.add(tag)
   }
   geo.addEventListener('dispose',()=>{ink.dispose();texture.dispose()})
   // Retain two local light pools along the west run. The remaining
   // fittings share the emissive ceiling finish and the fixture registry.
   for(const [x,y,z] of lights)if(x===0||z===7||
     (x===mid-1.34&&z===back-1.5*depth/6)||(x===mid+1.34&&z===back-4.5*depth/6)){
    const lamp=new T.PointLight(0xffedd3,y>8?62:z<back?29:23,y>8?16:9,2)
    lamp.position.set(x,y,z);root.add(lamp)
   }
   if(offset){
    const origin=offset
    // Each clear approach is a rectangle on the open (+Z) side of its
    // seat, rotated with the cushion. None intersects a post or partition.
    // Recheck on use as benchPrompt has a longer fallback range than
    // nearbyBench. A seated player can reattach on the same seat line.
    const frames=seats.map(({x,z,yaw})=>{
     const matrix=new T.Matrix4().makeRotationY(angle+yaw).setPosition(...at(x,z,0))
     const C=Math.cos(yaw),S=Math.sin(yaw)
     const access={get inside(){
      const player=G.player,p=player?.pos
      if(!p)return false
      const [u,v]=local(p.x-origin.x,p.z-origin.z)
      const dx=u-x,dz=v-z,along=dx*C-dz*S,ahead=dx*S+dz*C
      if(Math.abs(along)>1.1||ahead>1.55||ahead<-.01)return false
      if(!foyerAt(u,v))return false
      const height=p.y-origin.y-y0
      if(player.seat?.bench)return Math.abs(height)<=.16
      return Math.abs(height)<=.16&&ahead>=.29+(player.shape?.r??.4)-.01
     }}
     return {matrix,access}
    })
    let mounted=false
    function attach(){
     if(mounted)return
     mounted=true
     for(const {matrix,access} of frames)addBench(parent,matrix,origin,access)
    }
    parent.addEventListener('removed',()=>{mounted=false})
    parent.addEventListener('added',attach)
    attach()
   }
   return true
  }}
}
