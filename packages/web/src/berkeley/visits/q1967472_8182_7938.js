// map-ref: Q1967472-barnes-1957. Survey 2026-12-28. 2 Barnes Road, Accra.
// https://gmmb.gov.gh/the-national-museum-accra-1957/ opened 5 March 1957.
// https://www.iuav.it/sites/default/files/2024-12/Mimesis_2018-Altre-modernita.pdf#page=50
// pp50–51 historic climate diagram and J. Galli plan/section. Stepped walls,
// paired stairs, annular balcony and south porch. Not a current as-built plan.
// https://www.openstreetmap.org/way/187124244 © OpenStreetMap contributors
// https://insideinside.org/project/national-museum-of-ghana-accra-ghana-africa-1956/
// https://venuetoursgroup.com/restaurant_image/67a23218964b51738682904.jpg
// https://pbs.twimg.com/media/FfwJkmPXwAA_0Ln.jpg
// https://www.graphic.com.gh/images/2022/mar/16/Museum.jpg
// Estimated registration, straightened stair runs, door travel, height, seats,
// exhibition positions and colours. No access inferred for north service wing.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q1967472',name='National Museum of Ghana',yaw=.118,c=Math.cos(yaw),s=Math.sin(yaw)
const white='#f0ede1',stone='#c4b9a1',red='#87382d',wood='#6c4027',black='#282928',gold='#c89646'
const sides=[-1,1],tau=Math.PI*2,up=3.96,run=.32,count=22,rise=up/count
const gate=4.4,front=19.6,outer=12.65,inner=8.05,stairX=10.22,toe=4,head=toe-count*run
// Keep two treads under the balcony (3.32 m clear to its soffit).
// The remaining opening is shared by the slab, contacts, guards and map.
const openingEnd=toe-2*run,splitZ=toe-count/2*run,openingWidth=2.24
const stairSlot=(k,a,b)=>rect(k*stairX,(a+b)/2,openingWidth,b-a)
const radial=(a,r)=>[r*Math.sin(a),r*Math.cos(a)]
const ring=r=>Array.from({length:64},(_,i)=>radial(i*tau/64,r))
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
const hall=[[-11.9,front],[-13.2,14.7],[-12.3,14.7],[-14.7,9.8],[-13.8,9.8],
 [-16,4.9],[-15,4.9],[-17.4,0],[-14.1,-4.8],[-15.2,-4.8],[-12,-9.6],[-13.2,-9.6],
 [-10,-14.4],[-11.2,-14.4],[-8,-19.2],[-9,-19.2],[-6.9,-23.2],
 [6.9,-23.2],[9,-19.2],[8,-19.2],[11.2,-14.4],[10,-14.4],[13.2,-9.6],[12,-9.6],
 [15.2,-4.8],[14.1,-4.8],[17.4,0],[15,4.9],[16,4.9],[13.8,9.8],[14.7,9.8],
 [12.3,14.7],[13.2,14.7],[11.9,front]]
const wing=[[-4.8,-23.2],[-5.1,-29.9],[-12.9,-29.6],[-14,-25.5],[-52.2,-26.5],
 [-52,-38.4],[-13,-39.2],[-12.3,-34.9],[4.5,-34.7],[6.9,-23.2]]
const site=[...hall.slice(0,17),...wing,...hall.slice(18)]
const around=(points,fn)=>points.forEach((p,i)=>fn(p,points[(i+1)%points.length],i))
function inside(loop,x,z){
 let yes=false
 for(let i=0,j=loop.length-1;i<loop.length;j=i++){
  const [a,b]=loop[i],[u,v]=loop[j]
  if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))yes=!yes
 }
 return yes
}
export function apply(data,frame,key,i,j){
 if(i!==8182||j!==7938)return
 const [a,b]=frame.position(5.5606,-.2065),ox=a+10.6,oz=b-6
 const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
 const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
 // Complete generalized exterior, OpenFreeMap 20261220_080001_pt z14.
 const survey=[[-5.71,-33.86],[-6.31,-29.7],[-44.34,-26.13],[-45.53,-38.02],[-6.9,-43.37],
 [-5.71,-39.21],[10.93,-40.99],[28.17,-5.33],[18.06,26.76],[15.69,27.36],[12.12,24.98],
 [11.52,16.66],[3.2,16.66],[-6.9,-5.93],[-1.55,-27.92],[3.2,-27.92],[2.01,-35.05]]
 for(const part of data.cells.values())for(const h of part.houses){
  if(h.authored||h.protected||h.model||h.part||h.profile||h.campusArt||h.tiered||h.lift||h.residence||h.rim?.length!==1)continue
  const r=h.rim[0],n=r.length
  if(n!==survey.length||!r.some((_,i)=>sides.some(k=>survey.every(([u,v],j)=>{
    const [x,z]=r[(i+n+j*k)%n]
    return Math.hypot(x-a-u,z-b-v)<.85
  }))))continue
  const art=museum(world,local)
  Object.assign(h,handmade,{name,anchor:art.door,campusArt:art,levels:2,height:8.65,
    shape:'flat',tile:stone,colour:white,unknown:false,pitched:false,rim:[site.map(p=>world(...p))]})
  const paved=data.mask.paving
  const hard=(x,z)=>{
    const [u,v]=local(x,z)
    if(Math.abs(u)>54||Math.abs(v)>41)return false
    return Math.abs(u-gate)<=4&&v>=front&&v<=front+9||inside(site,u,v)
  }
  data.mask.paving=(x,z)=>paved?.(x,z)||hard(x,z)
  const touched=new Set()
  for(let x=-64;x<=64;x+=32)for(let z=-64;z<=64;z+=32)touched.add(key(ox+x,oz+z))
  for(const [slot,block] of data.cells){
    if(!touched.has(slot))continue
    const keep=([x,z])=>!hard(x,z)
    block.trees=block.trees.filter(keep)
    ;(block.artTreeChecks??=[]).push(keep)
  }
  return
 }
}
function museum(world,local){
 const [ox,oz]=world(0,0)
 // South entrance. One track shared by the exterior, G and both leaves.
 const track=front-.3,entryId=id+'-barnes'
 const [dx,dz]=world(gate,track),door={id:entryId,x:dx,z:dz,length:2.4,primary:true,normal:yaw,thresholdDepth:9+front-track}
 const pieces=[],hits=[],glass=[],seats=[],lights=[],obstacles=[],circle=ring(outer),voidRing=ring(inner)
 const openings=sides.map(k=>stairSlot(k,head,openingEnd))
 const balcony=(x,z)=>inside(circle,x,z)&&!inside(voidRing,x,z)&&!openings.some(r=>inside(r,x,z))
 function plan(code,y,title,rings,label){
  const xs=rings[0].map(p=>p[0]),zs=rings[0].map(p=>p[1])
  const x=Math.min(...xs),z=Math.min(...zs)
  return {id:code,building:id,floorLabel:code,y,revision:6,estimated:true,partial:true,
   source:'https://www.iuav.it/sites/default/files/2024-12/Mimesis_2018-Altre-modernita.pdf#page=51',
   rooms:[{name:title,x,z,w:Math.max(...xs)-x,d:Math.max(...zs)-z,kind:'room',visitRings:rings,labelAt:label}],
   footprints:[],furniture:[],features:[],doors:[],windows:[],links:[],mapOrigin:'generated-collision'}
 }
 const g=plan('G',0,'Rotunda',[hall],[0,3])
 // Retain the upper half-flight for picking. The open shaft beyond the
 // floor transition is neither gallery floor nor a second staircase room.
 const f=plan('1',up,'Upper gallery',[circle,voidRing.slice().reverse(),
   ...sides.map(k=>stairSlot(k,splitZ,openingEnd))],[0,10.4])
 const plans=[g,f]
 // The upper gallery looks into the rotunda through its balustrade.
 // Trace only the existing outer clerestory panes on M. No G doors here.
 f.glazingLines=[]
 g.doors.push([gate,track,door.length,0])
 g.features.push({id:id+'-exit',name:'Exit to Barnes Road',x:gate,z:track-1.2,kind:'exit',publicEntry:true,outdoors:true,to:[]})
 function box(x,z,y,w,d,h,color,solid=false,a=0){
  const p={x,z,y,w,d,h,color,a}
  if(color==='glass')glass.push(p)
  else if(color)pieces.push(p)
  if(!solid)return
  p.guard=solid==='guard'
  hits.push(p)
  const co=Math.cos(a),si=Math.sin(a)
  const points=rect(0,0,w,d).map(([u,v])=>[x+u*co+v*si,z+v*co-u*si])
  for(const level of plans)if(y+h/2>level.y+.13&&y-h/2<level.y+1.85&&
    (level===g?z>=-23.21&&z<=front:Math.hypot(x,z)<outer+.3)){
    level.footprints.push({kind:h>1.8?'partition':'furniture',points})
  }
  // Short contact samples follow rotated walls without filling their diagonal.
  const parts=Math.abs(co*si)>.001?Math.ceil(w/.4):1
  for(let i=0;i<parts;i++){
    const u=w*((i+.5)/parts-.5)
    obstacles.push([x+co*u,y-h/2,z-si*u,Math.abs(co)*w/parts+Math.abs(si)*d,h,Math.abs(si)*w/parts+Math.abs(co)*d])
  }
 }
 function bar([x,z],[u,v],y,h,d,color,hit=false){
  box((x+u)/2,(z+v)/2,y,Math.hypot(x-u,z-v),d,h,color,hit,Math.atan2(z-v,u-x))
 }
 around(site,(a,b,i)=>{
  if(i===site.length-1)return
  bar(a,b,1.5,5,.29,white,true)
  bar(a,b,3.88,.26,.63,stone)
  bar(a,b,.29,.58,.33,'#625f56')
  if(Math.hypot(b[0]-a[0],b[1]-a[1])<8)box(...a,1.9,.33,.44,3.8,black)
 })
 bar(wing[0],wing.at(-1),1.9,4.2,.26,white,true)
 for(const [l,r] of [[-11.9,gate-1.2],[gate+1.2,11.9]])box((l+r)/2,front,1.5,r-l,.32,5,white,true)
 box(gate,front,3.4,2.4,.32,1.2,white,true)
 // Relief side panels, deep canopy and the side ramp on the west.
 for(const k of sides){
  for(let i=0;i<3;i++){
   const x=gate+k*(1.58+i*.73)
   box(x,front+.19,1.4,.7,.06,2.8,wood)
   for(let j=0;j<7;j++)box(x,front+.24,.22+j*.38,.58,.04,.3,j%2?gold:red)
  }
  box(gate+k*3.87,front+3.8,1.94,.22,.22,3.88,black,true)
 }
 box(gate,front+2.18,3.95,8.4,4.36,.28,white,true)
 box(gate,front+4.4,3.98,8.52,.14,.48,black)
 // The gallery slab, its actual openings, and the stair landings share geometry.
 around(circle,(p,q,i)=>{
  f.glazingLines.push([...p,...q])
  bar(p,q,up+1.78,3.56,.046,'glass','guard')
  box(...p,up+1.78,.12,.13,3.56,black)
  bar(p,q,up+.22,.44,.15,white)
  bar(p,q,up+1.98,.065,.11,black)
  bar(p,q,up+3.48,.16,.32,white)
  const a=voidRing[i],b=voidRing[(i+1)%64]
  bar(a,b,up+.51,.99,.062,'glass','guard')
  bar(a,b,up+1.03,.08,.11,wood,'guard')
  // Balcony photos above show a second timber rail and narrow translucent lights.
  bar(a,b,up+.2,.067,.094,wood)
  box(...a,up+.51,.046,.085,1,wood)
  for(let n=1;n<4;n++){
   const t=n/4
   box(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),up+.61,.016,.08,.76,black,false,(i+.5)*tau/64)
  }
  if(i%4===2){
   const angle=(i+.5)*tau/64
   const axial=Math.abs(Math.cos(angle))
   if(axial>.37){
    // The inferred 59-degree pier crossed the east approach at x=10.22,
    // z=6.13. Fan the four flanking piers into the diagonal bays. Both
    // ends now stay inside |x|=8.95, including their physical thickness.
    const t=axial<.69?Math.atan2(Math.sign(Math.sin(angle)),Math.sign(Math.cos(angle))):angle
    bar(radial(t,10.7),radial(t,12.5),1.84,3.68,.29,white,'guard')
    const at=radial(t,9.42)
    lights.push([...at,3.6])
    box(...at,3.655,.49,.49,.05,black)
    box(...at,3.6,.45,.45,.06,LANTERN)
   }
  }
 })
 for(const k of sides){
  const x=stairX*k,link=id+'-stair-'+k
  for(const level of plans)level.features.push({id:link+'-'+level.id,connectionId:link,kind:'stairs',x,
    z:level===g?toe+.72:head-.72,name:level===g?'Upper gallery':'Rotunda',to:[level===g?'1':'G']})
  for(let j=0;j<count;j++){
   const h=rise*(j+1),z=toe-run*(j+.5)
   const level=z>splitZ?g:f
   level.footprints.push({kind:'step',points:rect(x,z,2.01,run-.036)})
   box(x,z,h-rise/2,2.2,run,rise,stone)
   box(x,z+run/2-.03,h+.005,2.18,.05,.01,gold)
   for(const sign of sides){
    const u=x+sign*1.045
    box(u,z,h+.53,.07,run,1.06,null,'guard')
    box(u,z,h+.49,.052,.052,.98,black)
   }
  }
  for(const sign of sides){
   const u=x+sign*(openingWidth/2+.04),post=x+sign*1.045
   // Return across the narrow gap to the gallery cap, outside the clear flight.
   box(post,head+.045,up+.495,.07,.09,.99,black)
   box((u+post)/2,head+.045,up+1.08,Math.abs(u-post)-.08,.08,.07,wood)
   box(post,head+.045,up+1.0525,.08,.09,.125,wood)
   box(u,(head+openingEnd)/2,up+.53,.055,openingEnd-head,1.06,'glass','guard')
   box(u,(head+openingEnd)/2,up+1.08,.08,openingEnd-head,.07,wood,'guard')
  }
  box(x,openingEnd+.04,up+.52,openingWidth+.08,.06,1.04,'glass','guard')
  box(x,openingEnd+.04,up+1.06,openingWidth+.08,.08,.08,wood,'guard')
  for(const z of [-6,6]){
   box(k*4.6,z,1.55,4,.17,3.1,z>0?white:red,true)
   for(let i=0;i<4;i++){
    const a=k*4.6+(i-1.5)*.92
    box(a,z+.12,1.64,.76,.07,1.18,black)
    for(let n=0;n<9;n++)box(a,z+.17,1.16+n*.12,.67,.03,.115,[gold,red,wood,'#2f635e'][(n+i)%4])
   }
  }
 }
 // Interpretive cases, stools, pots and textile panels. No copied art assets.
 function display(level,x,z,title){
  const y=level.y
  level.features.push({id:id+'-'+title,kind:'art',name:title,x,z:z+1.1,to:[]})
  box(x,z,y+.34,2.2,.94,.68,wood)
  box(x,z,y+.7,2.25,.99,.04,gold)
  for(const k of sides){
   box(x+k*1.085,z,y+1.22,.03,.94,1,'glass')
   box(x,z+k*.455,y+1.22,2.14,.03,1,'glass')
  }
  box(x,z,y+1.735,2.2,.94,.03,'glass')
  // Contact follows the solid cabinet below and four thin panes above.
  // Keep the glazed interior empty and the wood frame on the perimeter.
  box(x,z,y+.34,2.2,.94,.68,null,'guard')
  box(x,z,y+.7,2.25,.99,.04,null,'guard')
  for(const k of sides){
   box(x+k*1.085,z,y+1.22,.03,.94,1,null,'guard')
   box(x,z+k*.455,y+1.22,2.14,.03,1,null,'guard')
   for(const m of sides)box(x+k*1.085,z+m*.455,y+1.22,.032,.032,1,black)
  }
  box(x,z,y+1.735,2.2,.94,.03,null,'guard')
  if(title==='Stools'){
   for(const k of sides){
    box(x+k*.5,z,y+.76,.7,.45,.08,wood)
    box(x+k*.5,z,y+.98,.21,.24,.36,black)
    box(x+k*.5,z,y+1.21,.8,.46,.1,wood)
   }
  }else for(const k of [-1,0,1])for(let n=0;n<6;n++){
   const w=[.26,.42,.49,.4,.22,.28][n]
   box(x+k*.63,z,y+.78+n*.12,w,w,.12,k===0?gold:red)
  }
 }
 display(g,0,0,'Stools')
 display(g,-3,-14,'Pottery')
 display(f,0,-10.38,'Ceramics')
 // Window-side vitrines visible across the void. Count, placements and clay
 // silhouettes are illustrative, extending the ceramics display without new stops.
 const vessels=[]
 for(const k of sides)for(const t of [.46,.85,Math.PI-.85,Math.PI-.46]){
  const a=k*t,[x,z]=radial(a,11.82)
  const at=(u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a)]
  box(x,z,up+.4,1.86,.8,.8,null,'guard',a)
  box(x,z,up+.08,1.62,.56,.16,black,false,a)
  box(x,z,up+.45,1.8,.74,.58,'#49352d',false,a)
  box(x,z,up+.77,1.86,.8,.06,stone,false,a)
  for(const side of sides){
   box(...at(0,side*.387),up+1.19,1.8,.024,.78,'glass','guard',a)
   box(...at(side*.915,0),up+1.19,.024,.74,.78,'glass','guard',a)
   for(const end of sides)box(...at(side*.915,end*.385),up+1.19,.03,.03,.78,black,false,a)
  }
  box(x,z,up+1.59,1.86,.8,.02,'glass','guard',a)
  // Near-side viewing points, .87 m from the cabinet rim and
  // more than a metre outside the atrium guard. One stop per group.
  if(t===.46){
   const [u,v]=radial(a,10.55)
   f.features.push({id:id+'-vessels-'+k,kind:'art',name:k<0?'West vessels':'East vessels',x:u,z:v,to:[]})
  }
  for(const u of [-.54,0,.54])vessels.push([...at(u,0),u===0?1:.72+u*.22])
 }
 for(const x of [-4.8,4.8]){
  const z=12.5
  seats.push([x,z])
  box(x,z,.46,2.78,.58,.12,wood)
  for(const k of sides)box(x+k*1.06,z,.2,.13,.48,.4,black)
  box(x,z,.26,2.78,.58,.52,null,'guard')
 }
 const leaves=sides.map(k=>({k,x:gate+k*.6,z:track,w:door.length/2,d:.162}))
 // Recess the parked leaves along the solid front returns. Keep both
 // end poses over two body radii apart beyond the width of a panel.
 const position=(k,t)=>gate+k*(.6+2.12*t*t*(3-2*t))
 let base,ground,offset,owner,last=0,t=0
 function doorwayBody(){
  const player=G.player,p=player?.pos
  if(!p||!offset||base==null)return
  const h=p.y-offset.y-base
  if(h>=2.8||h+Math.max(1.65,player.shape?.h??0)<=0)return
  const [x,z]=local(p.x-offset.x,p.z-offset.z)
  return {x,z,r:Math.max(.4,player.shape?.r??.4)}
 }
 function gap(l,body,a,b){
  const x=position(l.k,a),u=position(l.k,b)
  return Math.hypot(Math.max(0,Math.min(x,u)-l.w/2-body.x,body.x-Math.max(x,u)-l.w/2),
   Math.max(0,Math.abs(body.z-l.z)-l.d/2))-body.r
 }
 function syncEntry(){
  for(const l of leaves){
   l.x=position(l.k,t)
   if(l.mesh)l.mesh.position.x=l.x
   if(l.hit){
    const [u,v]=world(l.x,l.z)
    l.hit.x=u+offset.x;l.hit.z=v+offset.z
   }
  }
 }
 function resumeEntry(){
  const body=doorwayBody()
  if(body&&leaves.some(l=>gap(l,body,t,t)<-1e-7)){
   const clearance=f=>Math.min(...leaves.map(l=>gap(l,body,f,f)))
   t=clearance(1)>clearance(0)?1:0
  }
  last=performance.now()
  syncEntry()
 }
 function tickEntry(){
  const now=performance.now()
  if(!G.player?.pos||!offset||base==null||now-last<4)return
  const body=doorwayBody(),step=Math.min(.1,(now-last)/1000)/1.6
  last=now
  const goal=body&&Math.abs(body.x-gate)<3.9&&Math.abs(body.z-front)<3.9?1:0
  if(t===goal)return
  // A visitor waiting flush at the meeting stile must not pin the doors
  // shut. Permit tangent separation only when the entire remaining sweep
  // preserves clearance and ends farther away. Never advance into a body.
  if(body&&leaves.some(l=>{
   const sweep=gap(l,body,t,goal)
   if(sweep>=.004)return false
   const here=gap(l,body,t,t)
   return sweep< -1e-7||sweep<here-1e-7||gap(l,body,goal,goal)<=here+1e-7
  }))return
  t=Math.abs(goal-t)<=step?goal:t+Math.sign(goal-t)*step
  syncEntry()
 }
 const snapshot=open=>obstacles.concat(leaves.map(l=>[open?position(l.k,1):l.x,0,l.z,l.w,2.8,l.d]))
 const stair=(x,z)=>Math.abs(Math.abs(x)-stairX)<openingWidth/2&&z<=toe&&z>=head
 const approach=9
 // The shared edge at x=gate-1.7 has two different profiles. Keep
 // both edge heights for the vertical cheek. Never sample the step
 // profile for a ramp vertex. The same two end samples drive each strip.
 const seam=gate-1.7
 function entryY(x,v,ramp=x<seam,sill=base,sample=ground){
  if(v<=1.5)return sill
  const left=ramp?gate-4:seam,right=ramp?seam:gate+4
  const edge=u=>sample(...world(u,front+approach))+.082
  const a=edge(left),b=edge(right),u=(x-left)/(right-left)
  if(ramp){
   // Quad diagonal from the inner left to the outer right corner.
   const t=(v-1.5)/7.5
   return sill+(a-sill)*t+(b-a)*Math.min(u,t)
  }
  const n=Math.min(6,Math.floor((v-1.5)/.38)+1)
  return sill+(a+(b-a)*u-sill)*n/6
 }
 const roofY=r=>up+3.56+3.1*(1-(r/outer)**2)
 const art={id,entryId,door,approach:door.thresholdDepth,pitch:-.08,tickEntry,wall(){},splitContact:()=>true,
  components:[{id:'clerestory',glass:true,lightSource:false},{id:'entry',glass:true,lightSource:false},
   ...lights.map(([x,z,y],i)=>({id:'spot-'+i,glass:false,lightSource:true,
    light:{position:[x,y,z],floorId:'G',kind:'lamp',color:'#fff2d5',control:'always',groupId:id}}))],
  roof(b,cap){
   // The exterior has a real hole over the rotunda, not a flat ceiling.
   b.faces.splice(0,b.faces.length)
   return {clipped:true,height(x,z){
    const r=Math.hypot(...local(x,z))
    return (base??cap-7.52)+(r<=outer?roofY(r):4)
   }}
  },
  blockedAt(px,pz){
   const [x,z]=local(px,pz)
   if(Math.abs(x)>54||Math.abs(z)>41)return false
   if(inside(wing,x,z))return true
   if(Math.abs(x)>18||Math.abs(z)>24)return false
   tickEntry()
   const feet=offset&&base!=null&&G.player?.pos?G.player.pos.y-offset.y-base:0
   return (feet<2.8&&feet+1.65>0&&leaves.some(l=>Math.abs(x-l.x)<l.w/2&&Math.abs(z-l.z)<l.d/2))||hits.some(p=>{
    if(p.y-p.h/2>=feet+1.65||p.y+p.h/2<=feet+.12)return false
    const a=x-p.x,b=z-p.z,C=Math.cos(p.a),S=Math.sin(p.a)
    return Math.abs(a*C-b*S)<p.w/2&&Math.abs(a*S+b*C)<p.d/2
   })
  },
  walkAt(px,pz){
   if(base==null)return
   const [x,z]=local(px,pz)
   if(Math.abs(x-gate)<=4&&z>=front&&z<=front+approach)return entryY(x,z-front)
   // Only the climb solids support the upper floor and steps.
   if(Math.abs(x)<18&&Math.abs(z)<24&&inside(hall,x,z))return base
  },
  mapAt(px,pz,y){
   if(base==null)return
   const [x,z]=local(px,pz),h=y+ground(dx,dz)-base
   if((z>track&&Math.abs(x-gate)<=door.length/2)||!inside(hall,x,z)||h<-.42||h>up+2.2||Math.hypot(x,z)>outer&&h>2.5)return
   const stairs=stair(x,z)&&Math.abs(h-(toe-z)*rise/run)<.64
   const level=stairs?(z<splitZ?f:g):h>=up-.42&&balcony(x,z)?f:h<2.4?g:null
   if(!level)return
   return {name,id:level.id,plans,x,z,room:stairs?'Gallery stairs':level.rooms[0].name,
    planAngle:-yaw,outline:true,obstacles:snapshot(false),
    reviewObstacles:()=>snapshot(leaves.every(l=>l.hit&&l.mesh))}
  },
  interior(b,ctx){
   owner=ctx.parent;ground=ctx.ground;offset=ctx.offset;base=b.base+1.13
   for(const leaf of leaves){leaf.hit=null;leaf.mesh=null}
   if(!offset||!ctx.store)return
   resumeEntry()
   function hit(x,z,w,d,lo,hi,a=0,more=null,kind='wall'){
    const [u,v]=world(x,z),y=offset.y+base
    const q=ctx.solid(u+offset.x,v+offset.z,w/2,d/2,yaw+a,y+lo,y+hi,kind,more)
    ctx.store.add(q)
    return q
   }
   for(const p of hits)hit(p.x,p.z,p.w,p.d,p.y-p.h/2,p.y+p.h/2,p.a,
     p.guard?{noGrip:true}:null,p.guard?'smooth':'wall')
   const mask=fn=>({footprint:(u,v)=>fn(...local(u-offset.x,v-offset.z))})
   hit(0,0,52,52,-.28,0,0,mask((x,z)=>inside(hall,x,z)))
   hit(0,0,27,27,up-.28,up,0,mask(balcony))
   hit(0,0,52,52,3.72,4,0,mask((x,z)=>inside(hall,x,z)&&!inside(circle,x,z)))
   for(const k of sides)for(let n=0;n<count;n++)
    hit(k*stairX,toe-run*(n+.5),2.2,run,n*rise,(n+1)*rise,0,{stair:true,noGrip:true},'smooth')
   for(const l of leaves)l.hit=hit(l.x,l.z,l.w,l.d,0,2.8,0,{sweepRadius:3,noGrip:true},'smooth')
  },
  drawElevation(b,{i,box:paint,tri,quad,parent,T}){
   if(i!==0)return true
   const y0=b.base+1.13,live=ground&&offset&&parent===owner
   b.doors.push({...door,y:y0})
   const pt=([x,z],h)=>{const [u,v]=world(x,z);return [u,y0+h,v]}
   for(const p of pieces)paint(...pt([p.x,p.z],p.y),p.w,p.h,p.d,yaw+p.a,p.color)
   // A single inclined timber per side. Its centreline crosses each post
   // at tread + 1 m. Vertical end cuts keep the rail inside the existing guards.
   for(const k of sides)for(const sign of sides){
    const x=k*stairX+sign*1.045
    const end=(z,y)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>pt([x+u*.04,z],y+v*.044))
    const lo=end(toe,1+rise/2),hi=end(head+.09,up+1+rise*(.5-.09/run))
    around(lo,(p,q,i)=>quad(p,hi[i],hi[(i+1)%4],q,wood))
    quad(...lo,wood)
    quad(...hi.slice().reverse(),wood)
   }
   const root=new T.Group()
   root.position.set(ox,y0,oz);root.rotation.y=yaw;parent.add(root)
   // Photo-based aggregate and fine joints. Scale and tones estimated.
   // Texture the slab triangles directly so the stair cuts have only one skin.
   const size=256,rgba=new Uint8Array(size*size*4)
   let seed=1957
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   for(let i=0;i<size*size;i++){
    const joint=i%128===0||Math.floor(i/size)%128===0
    const v=joint?166:rand()<.12?110+rand()*145:210+rand()*38
    rgba.set([v,v,v,255],4*i)
   }
   const stoneMap=new T.DataTexture(rgba,size,size)
   stoneMap.wrapS=stoneMap.wrapT=T.RepeatWrapping
   stoneMap.magFilter=T.LinearFilter
   stoneMap.minFilter=T.LinearMipmapLinearFilter
   stoneMap.generateMipmaps=true
   stoneMap.needsUpdate=true
   function slab(poly,holes,h,thick,color,floor=false){
    const path=r=>r.map(([x,z])=>new T.Vector2(x,z))
    const all=[poly,...holes].flat()
    const indices=[]
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(path(poly),holes.map(path))){
     if(floor)indices.push(a,c,b)
     else tri(pt(all[a],h),pt(all[c],h),pt(all[b],h),color)
     tri(pt(all[a],h-thick),pt(all[b],h-thick),pt(all[c],h-thick),white)
    }
    if(floor){
     const surface=new T.BufferGeometry()
     surface.setAttribute('position',new T.Float32BufferAttribute(all.flatMap(([x,z])=>[x,h,z]),3))
     surface.setAttribute('uv',new T.Float32BufferAttribute(all.flatMap(([x,z])=>[x/2,z/2]),2))
     surface.setIndex(indices)
     surface.computeVertexNormals()
     const mat=new T.MeshStandardMaterial({color,map:stoneMap,roughness:.46})
     root.add(new T.Mesh(surface,mat))
     surface.addEventListener('dispose',()=>mat.dispose())
    }
    for(const loop of [poly,...holes])around(loop,(a,b)=>quad(pt(a,h),pt(b,h),pt(b,h-thick),pt(a,h-thick),stone))
   }
   slab(hall,[],0,.28,'#686966',true)
   slab(site,[circle],4,.28,'#ccc8b9')
   slab(circle,[voidRing,...openings],up,.28,'#a29686',true)
   for(let j=0;j<12;j++){
    const r=outer*j/12,R=outer*(j+1)/12
    for(let i=0;i<64;i++){
     const a=i*tau/64,b=(i+1)*tau/64
     const A=pt(radial(a,r),roofY(r)),B=pt(radial(a,R),roofY(R)),C=pt(radial(b,R),roofY(R)),D=pt(radial(b,r),roofY(r))
     tri(A,B,C,j%2?'#d9d8d0':'#d4d3ce',true)
     if(j)tri(A,C,D,j%2?'#d9d8d0':'#d4d3ce',true)
    }
   }
   if(live){
    const P=(x,v,h)=>pt([x,front+v],h-y0)
    for(const [l,r,ramp] of [[gate-4,gate-1.7,true],[gate-1.7,gate+4,false]]){
     const breaks=ramp?[0,1.5,9]:[0,1.5,1.88,2.26,2.64,3.02,3.4,3.78,5,7,9]
     for(let n=1;n<breaks.length;n++){
      const a=breaks[n-1],b=breaks[n],h=(x,v)=>entryY(x,v,ramp,y0,ground)
      const p=(x,v)=>P(x,v,h(x,ramp?v:(a+b)/2))
      const edge=ramp?l:r
      const low=v=>P(edge,v,ground(...world(edge,front+v))-.12)
      quad(p(edge,a),p(edge,b),low(b),low(a),stone)
      if(!ramp&&a>=1.5){
       const side=v=>P(l,v,entryY(l,v,true,y0,ground))
       quad(p(l,a),p(l,b),side(b),side(a),stone)
      }
      const finish=n%2?stone:'#d9cdbb'
      if(ramp){
       tri(p(l,a),p(l,b),p(r,b),finish)
       tri(p(l,a),p(r,b),p(r,a),finish)
      }else quad(p(l,a),p(l,b),p(r,b),p(r,a),finish)
      if(!ramp&&n>=2&&n<=7)quad(P(l,a,h(l,a-.01)),p(l,a),p(r,a),P(r,a,h(r,a-.01)),white)
     }
    }
   }
   const profile=[[0,0],[.12,0],[.2,.2],[.21,.31],[.185,.39],[.09,.48],[.088,.55],[.115,.58],[.083,.58],[.06,.47],[0,.42]]
   const pot=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),16)
   const clay=new T.MeshStandardMaterial({color:0xa55d3e,roughness:.82})
   for(const [x,z,scale] of vessels){
    const mesh=new T.Mesh(pot,clay)
    mesh.position.set(x,up+.8,z);mesh.scale.setScalar(scale);root.add(mesh)
   }
   pot.addEventListener('dispose',()=>clay.dispose())
   const geo=new T.BoxGeometry(),clear=new T.MeshStandardMaterial({
    color:0xbad6df,roughness:.16,transparent:true,opacity:.18,depthWrite:false})
   const trim=new T.MeshStandardMaterial({color:0x4b3023})
   function pane(group,x,y,z,w,h,d,mat){
    const mesh=new T.Mesh(geo,mat)
    mesh.scale.set(w,h,d);mesh.position.set(x,y,z);group.add(mesh)
    return mesh
   }
   for(const p of glass)pane(root,p.x,p.y,p.z,p.w,p.h,p.d,clear).rotation.y=p.a
   for(const l of leaves){
    const m=new T.Group()
    if(live)l.mesh=m
    m.position.set(l.x,0,l.z);root.add(m)
    pane(m,0,1.4,0,1.06,2.56,.024,clear)
    for(const k of sides){
     pane(m,k*.565,1.4,0,.07,2.8,.07,trim)
     pane(m,0,1.4+k*1.34,0,1.06,.12,.07,trim)
     pane(m,-l.k*.4,1.16,k*.055,.04,.42,.052,trim)
    }
   }
   // The light grid and shallow meridian ribs follow the same spherical cap.
   const ribMat=new T.MeshStandardMaterial({color:0x777872})
   for(let i=0;i<16;i++){
    const a=i*tau/16
    for(let j=0;j<8;j++){
     const v=r=>{const [x,z]=radial(a,r);return new T.Vector3(x,roofY(r)-.08,z)}
     const A=v(outer*j/8),B=v(outer*(j+1)/8),D=B.clone().sub(A)
     const rib=pane(root,0,0,0,.052,D.length,.052,ribMat)
     rib.position.copy(A).lerp(B,.5)
     rib.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),D.normalize())
    }
   }
   for(const i of [0,Math.floor(lights.length/2)]){
    const [x,z,h]=lights[i],light=new T.PointLight(0xffebcd,19,10,2)
    light.position.set(x,h-.035,z);root.add(light)
   }
   if(live){
    const origin=offset
    const benches=seats.map(([x,z])=>{
     const frame=new T.Matrix4().makeRotationY(yaw).setPosition(...pt([x,z],0))
     // Both clear approach rectangles face south. Do not reach through
     // the plinth or a pier. Allow the seated lerp to return to the line.
     const access={get inside(){
      const player=G.player,p=player?.pos
      if(!p||Math.abs(p.y-origin.y-y0)>.16)return false
      const [u,v]=local(p.x-origin.x,p.z-origin.z)
      if(!inside(hall,u,v)||Math.abs(u-x)>1.1||v-z>1.55||v-z<-.01)return false
      return !!player.seat?.bench||v-z>=.29+(player.shape?.r??.4)
     }}
     return {frame,access}
    })
    // Root-local strips kept inside the stepped facade. The weather
    // renderer chooses the four nearest, reserving eye and feet first.
    const covers=G.sys.rainCovers??=new Map(),volumes=[]
    const cover=(l,r,a,b,top)=>volumes.push({x:(l+r)/2,z:(a+b)/2,
      w:r-l,t:b-a,bottom:-.28,top})
    cover(-6.9,6.9,-23.2,-19.2,4)
    cover(-8,8,-19.2,-14.4,4)
    cover(-10,10,-14.4,-9.6,4)
    cover(-12,12,-9.6,-4.8,4)
    cover(-14.1,14.1,-4.8,4.9,4)
    cover(-13.8,13.8,4.9,9.8,4)
    cover(-12.3,12.3,9.8,14.7,4)
    cover(-11.9,11.9,14.7,front,4)
    cover(gate-4.2,gate+4.2,front,front+4.36,3.81)
    // A player centre inside the clerestory stays at least .4 m off
    // its panes. Step the cover widths toward the poles of the circle.
    // Each runs down to the slab through the central void and stairs.
    cover(-12.58,12.58,-3.6,3.6,up+3.56)
    for(const k of sides)for(const [a,b] of [[3.6,5.8],[5.8,7.6],
      [7.6,9.4],[9.4,10.8],[10.8,11.9],[11.9,12.6]]){
     const w=Math.sqrt(outer*outer-a*a)
     cover(-w,w,k>0?a:-b,k>0?b:-a,up+3.56)
    }
    let attached=false
    const detach=()=>{attached=false;covers.delete(root)}
    function attach(){
     if(attached)return
     if(owner===parent)resumeEntry()
     attached=true
     covers.set(root,volumes)
     for(const {frame,access} of benches)addBench(parent,frame,origin,access)
    }
    parent.addEventListener('added',attach)
    parent.addEventListener('removed',detach)
    attach()
    geo.addEventListener('dispose',()=>{
     detach()
     parent.removeEventListener('added',attach)
     parent.removeEventListener('removed',detach)
    })
   }
   geo.addEventListener('dispose',()=>{stoneMap.dispose();clear.dispose();trim.dispose();ribMat.dispose()})
   return true
  }}
 return art
}
