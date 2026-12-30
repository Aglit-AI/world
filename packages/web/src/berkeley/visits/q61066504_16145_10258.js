// Cable Car Museum · 1A Upland Road, Kelburn · map-ref Q61066504 · checked 2026-12-28
// https://www.openstreetmap.org/way/252061659 v12 2026-05-04, node 9364894654.
// OpenFreeMap 20261220_080001_pt /14/16145/10258, 22 vertices, pavement at sill.
// https://wellingtongardens.nz/assets/botanic-garden-map-brochure-WEB.pdf p3 (2022 site plan)
// https://www.museumswellington.org.nz/accessibility-cable-car-museum/ level entry, shop, stair
// https://www.museumswellington.org.nz/cable-car-museum/ car 3 then winding room
// https://saltertonartsreview.com/2025/04/cable-car-museum-wellington/ two levels, car identities
// https://saltertonartsreview.com/wp-content/uploads/2025/12/IMG-20241220-WA0044-1024x768.jpg
// https://wellingtonnz.bynder.com/transform/6b620f2e-345e-497f-8d37-917bdf24463f/Cable-Car-Museum-12
// https://saltertonartsreview.com/wp-content/uploads/2025/12/IMG-20241220-WA0068-1024x768.jpg
// https://images.trvl-media.com/place/6158689/4a568495-616a-4a4b-bc48-4f995c5a89ca.jpg
// Entry-level public seating, 2026-12-28. Museum expressly invites visitors
// onto the Red Rattler. Keep the enclosed driver doors shut. Platform,
// tread dimensions, accessible bench position and rail spacing are inferred.
// https://www.museumswellington.org.nz/cable-car-museum/
// https://saltertonartsreview.com/wp-content/uploads/2025/12/IMG-20241220-WA0031-1024x768.jpg
// WA0044 above shows the side stairs and glazed platform guard.
// No dimensioned interior plan located. Entry location, exhibit sequence and level
// change documented. Door operation, stair alignment, glazing, display sizes,
// floor heights and fixtures estimated. Lift and service wings outside this route.
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {LANTERN} from '../../characters/look/palette.js'


const id='Q61066504',name='Cable Car Museum'
const angle=Math.atan2(2,3),c=Math.cos(angle),s=Math.sin(angle)
const plaster='#e9e2d4',oak='#814929',red='#ba3128',iron='#313434',cream='#f8deab'
const silver='#a6afb1',green='#39745c',brass='#ce9f51',signs=[-1,1],H=3.78
export function apply(data,frame,key,i,j){
  if(i!==16145||j!==10258)return
  const [ox,oz]=frame.position(-41.2853441,174.7674799)
  const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.[0]||Math.hypot(b.x-ox,b.z-oz)>48)continue
    const ring=b.rim[0]
    if(![[2,-24.6],[12.8,-11.1],[-18.2,-12.5],[-11.9,-4.9],[2,-1.3],[-2,1.4]]
      .every(([u,v])=>ring.some(([x,z])=>Math.hypot(x-ox-u,z-oz-v)<.76)))continue
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)return
    const rim=ring.map(p=>local(...p))
    const edge=rim.findIndex(([x,z],i)=>{
      const [u,v]=rim[(i+1)%rim.length]
      return Math.max(Math.abs(z),Math.abs(v))<.5&&x*u<0
    })
    if(edge<0)return
    const art=museum(world,local,rim,edge)
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:6,
      levels:2,shape:'flat',pitched:false,unknown:false,colour:plaster,tile:'#626968'})
    if(data.mask){
      const old=data.mask.paving
      data.mask.paving=(x,z)=>apron(...local(x,z))||old?.(x,z)
    }
    return
  }
}
const apron=(x,z)=>z>=0&&z<=2&&Math.abs(x)<=1.08
function museum(world,local,rim,edge){
  const [dx,dz]=world(0,0)
  const track=-.34,[tx,tz]=world(0,track)
  const door={x:tx,z:tz,length:2.16,width:2.16,normal:angle,primary:true,thresholdDepth:.34}
  const pieces=[],blocks=[],panes=[],lights=[],slabs=[],obstacles=[],covers=[]
  const plans=[-H,0].map((y,i)=>({building:id,id:i?'G':'B',floorLabel:i?'Entry':'Lower',
    y,revision:2,estimated:true,partial:true,trainingEligible:false,mapOrigin:'generated-collision',
    rooms:[],features:[],doors:[],footprints:[],furniture:[]}))
  const [lower,entry]=plans
  // d positive inward. Stair opening at the back of the shop runs east.
  function room(f,id,name,l,r,a,b,kind='hall'){
    f.rooms.push({id,name,x:l,z:-b,w:r-l,d:b-a,kind,estimated:true})
  }
  room(entry,'porch','Entrance',-2,2,-track,2.4)
  room(entry,'shop','Red Rattler and shop',-6,10,2.4,10.1)
  // The landing belongs to both runs physically. Switch floors at its centre.
  entry.rooms[1].visitRings=[[[-6,-10.1],[6.5,-10.1],[6.5,-7],[10,-7],[10,-2.4],[-6,-2.4]]]
  room(lower,'flight','Stairs',6.5,10,7,10.1,'stairs')
  room(lower,'grip','Grip Car No. 3',10,15.4,2.4,18.5)
  room(lower,'winding','Winding machine room',.6,10,12,18.5)
  entry.features.push({kind:'exit',id:'kelburn',name:'Kelburn',publicEntry:true,outdoors:true,x:0,z:track,to:[]})
  entry.doors.push([0,track,2.16,0])
  for(const f of plans)f.features.push({kind:'stairs',name:'Stairs',id:'stairs',connectionId:id+'-stairs',
    x:f===entry?3:10,z:-8.55,to:[f===entry?'B':'G']})
  lower.doors.push([10,-14,0,2])
  lower.features.push({id:'gear',kind:'activity',name:'Original winding machine',x:6.35,z:-13.55,to:[]})
  function add(x,d,y,w,h,t,color,solid=false){
    const p={x,z:-d,y,w,h,t,color}
    if(color)(color==='glass'?panes:pieces).push(p)
    if(solid)blocks.push(p)
    return p
  }
  function slab(l,r,a,b,y,color,h=.18){
    slabs.push(add((l+r)/2,(a+b)/2,y-h/2,r-l,h,b-a,color))
  }
  // Entry 0, landing -1.89, lower -3.78. Floors/landing .18 thick.
  // Ceiling slabs terminate at 3.5, 4.35 and -.22, soffits .18 below.
  const high=4.35-.18,low=-.22-.18
  const carpet='#47464a',stone='#b1ada3'
  slab(-2,2,0,2.4,0,carpet)
  // One surface beneath each part of the carriage and boarding flight.
  slab(-6,10,2.4,2.76,0,carpet)
  slab(-6,2.55,2.76,5.90,0,carpet)
  slab(9.35,10,2.76,5.90,0,carpet)
  slab(6.44,9.35,4.76,5.90,0,carpet)
  slab(-6,10,5.90,7,0,carpet)
  slab(-6,3,7,10.1,0,carpet)
  slab(10,15.4,2.4,18.5,-H,stone)
  slab(.6,10,12,18.5,-H,stone)
  for(const [l,r,a,b,y,top] of [[-2,2,0,2.4,0,3.5],[-6,10,2.4,10.1,-H,4.35],
    [10,15.4,2.4,18.5,-H,-.22],[.6,10,12,18.5,-H,-.22]]){
    slab(l,r,a,b,top,y===-H&&top<0?plaster:oak)
    covers.push({x:(l+r)/2,z:-(a+b)/2,w:r-l,t:b-a,bottom:y-.18,top})
  }
  function wall(l,r,a,b,y,h,color=plaster){
    add((l+r)/2,(a+b)/2,y+h/2,r-l,h,b-a,color,true)
  }
  for(const k of signs){
    add(k*1.805,0,1.335,1.27,2.67,.08,'glass',true)
    add(k*1.125,0,1.335,.09,2.67,.16,iron,true)
    add(k*2.29,.27,1.66,.10,3.32,.46,iron,true)
    add(k*2,1.45,1.66,.12,3.32,1.9,iron,true)
    add(k*2.20,.56,1.66,.28,3.32,.12,iron,true)
  }
  add(0,-.09,4.39,4.9,3.22,.18,red,true)
  add(0,0,2.725,4.9,.11,.22,iron,true)
  wall(-5.94,-2,2.4,2.52,0,high)
  wall(2,9.94,2.4,2.52,0,high)
  wall(-6.06,-5.94,2.4,10.1,0,high)
  wall(-5.94,3,10.04,10.16,0,high)
  wall(3,9.94,10.04,10.16,-H,H+high)
  wall(9.94,10.06,2.4,7,-H,H+high)
  wall(9.94,10.06,7,10.1,low,high-low)
  wall(9.94,10.06,10.1,13,-H,H+low)
  wall(9.94,10.06,15,18.44,-H,H+low)
  wall(.54,.66,12,18.5,-H,H+low)
  wall(.66,9.94,11.94,12.06,-H,H+low)
  wall(.66,15.34,18.44,18.56,-H,H+low)
  wall(10.06,15.34,2.34,2.46,-H,H+low)
  wall(15.34,15.46,2.4,18.5,-H,H+low,'glass')
  for(let j=0;j<9;j++)add(15.4,2.45+2*j,(-H+low)/2,.16,H+low,.07,iron,true)
  const run=.3,start=3,landing=6,resume=7
  function rise(x){
    if(x<start)return 0
    if(x>=10)return -H
    if(x>=landing&&x<resume)return -H/2
    return -(x>=resume?H/2:0)-Math.min(10,1+Math.floor((x-(x>=resume?resume:start))/run))*H/20
  }
  // Continuous side contacts, open ends. Clear 3.38 m at the low lintel.
  wall(3,10,7,7.12,-H,H+1.1,'glass')
  add(6.5,7,1.13,7,.08,.16,oak)
  for(const x0 of [start,resume])for(let n=0;n<10;n++){
    const x=x0+(n+.5)*run,y=rise(x)
    slab(x-run/2,x+run/2,7,10.1,y,n===0?brass:carpet,.2)
    for(const d of [7.15,9.95])add(x,d,y+.95,.3,.07,.08,oak)
  }
  slab(6,7,7,10.1,-H/2,carpet)
  for(const d of [7.15,9.95])add(6.5,d,-H/2+.95,1,.07,.08,oak)
  // Timber roof structure, shop shelving and glazed display case.
  for(let n=0;n<14;n++)add(-5.8+n*1.18,6.25,4,.13,.33,7.7,oak)
  for(let n=0;n<4;n++){
    add(-5.58,6.2,.35+n*.39,.7,.06,5,oak)
    for(let j=0;j<12;j++)add(-5.5,4+j*.39,.5+n*.39,.34,.24,.31,[red,green,cream][(n+j)%3])
  }
  add(-5.58,6.2,.86,.76,1.72,5,null,true)
  add(-2.8,9.2,.49,3.2,.98,.9,oak,true)
  add(-2.8,9.2,1.15,3.2,.32,.9,'glass',true)
  add(-2.8,9.2,1.335,3.24,.05,.94,iron)
  add(-2.8,9.2,1.12,1.1,.22,.46,red)
  // Two original grip cars. Local long axis runs along x above, depth below.
  function car(x,d,y,below){
    const paint=below?'#133e40':red
    function part(u,v,h,w,t,b,color){
      add(x+(below?v:u),d+(below?u:v),y+h,below?t:w,b,below?w:t,color)
    }
    const length=below?7.6:6.8
    add(x,d,y+1.43,below?2.18:length,2.86,below?length:2.18,null,true)
    for(const k of signs){
      part(0,k*.65,.06,length+.28,.1,.12,iron)
      part(0,k*.99,1.06,length,.09,1,paint)
      part(0,k*.75,.91,length-.1,.43,.1,oak)
      part(0,k*.93,2.02,length,.04,.95,'glass')
      for(let n=0;n<=8;n++)part(length*(n/8-.5),k*.99,2,.09,.13,1.12,below?oak:cream)
      for(const j of signs)part(j*2,k*.65,.31,.65,.22,.54,iron)
      part(k*(length/2-.03),0,1.1,.08,2,1.12,below?oak:paint)
    }
    part(0,0,.58,length,2.12,.2,oak)
    part(0,0,2.63,length+.2,2.24,.18,paint)
    part(0,0,2.78,length-.3,1.9,.13,iron)
    for(const k of signs)part(k*.52,0,1.59,.08,2,1.9,oak)
  }
  // Relentless Red Rattler. Four rises lead from the gallery along the
  // side extension. The rider looks out towards the guard, not into the cab.
  const deck=.68,seat={x:4,d:3.74,w:2.34,y:deck}
  const board=(x,d)=>x>=2.55&&x<=5.42&&d>=2.76&&d<=5.90
  const climb=(x,d)=>x>5.42&&x<=6.44&&d>=4.76&&d<=5.90
  const boardY=x=>.17*(1+Math.min(2,Math.max(0,Math.floor((6.44-x)/.34))))
  slab(2.55,5.42,2.76,5.90,deck,oak,.17)
  for(let j=0;j<3;j++){
    const x=6.44-(j+.5)*.34,y=boardY(x)
    slab(x-.17,x+.17,4.76,5.90,y,'#657480',y)
    add(x,5.86,y+.48,.038,.96,.043,silver)
    add(x,5.86,y+.98,.34,.04,.06,silver)
  }
  // Front glazing, stops, floor support and the seat share a local datum.
  add(3.985,5.87,deck+.48,2.87,.96,.055,'glass',true)
  add(3.985,5.87,deck+.99,2.87,.06,.06,iron)
  add(3.985,5.86,deck/2,2.87,deck,.08,iron,true)
  add(2.59,4.33,1.44,.08,2.88,3.14,red,true)
  add(3.985,2.82,1.44,2.71,2.88,.12,red,true)
  add(3.985,3.33,1.38,2.71,1.40,.1,red,true)
  for(let j=0;j<4;j++){
    add(2.97+j*.68,3.33,2.48,.61,.8,.032,'glass',true)
    add(2.66+j*.68,3.33,2.48,.06,.8,.07,cream,true)
  }
  for(let j=0;j<5;j++)add(seat.x,seat.d+(j-2)*.104,deck+.425,seat.w,.085,.10,red)
  add(seat.x,seat.d,deck+.235,seat.w,.47,.52,null,true)
  for(const k of signs){
    add(seat.x+k*.91,seat.d,deck+.19,.085,.38,.43,iron)
    add(5.95,3.85+k*.67,.055,6.8,.11,.10,iron)
    for(const x of [3.46,8.39])add(x,3.85+k*.67,.305,.63,.39,.24,iron)
  }
  add(5.93,5.86,.58,1.02,1.16,.06,null,true)
  // Cab ends at d=4.76. The 4.94 roof overhang is above heads.
  // At x=6.44 allow 1.07 m to the rail (5.83), then 1.02 m
  // around its outside to the main stair cap (5.90 to 6.92).
  add(7.385,3.76,1.44,3.93,2.88,2,null,true)
  add(7.385,3.76,1.04,3.93,.96,2,red)
  add(7.385,2.82,2.2,3.93,1.36,.12,cream)
  for(let i=0;i<4;i++){
    const x=5.92+i*.98
    add(x,4.705,1.02,.95,1.02,.11,red)
    add(x,4.705,2.08,.84,1.1,.035,'glass',true)
    add(x-.44,4.705,2.08,.08,1.1,.09,red)
    add(x,4.705,2.755,.97,.25,.11,red)
  }
  add(5.46,3.77,1.71,.08,2.34,1.75,red)
  add(9.31,3.77,1.71,.08,2.34,1.75,red)
  slab(2.55,9.35,2.76,4.94,3.04,red,.16)
  entry.furniture.push([seat.x,-seat.d,seat.w,.52])
  entry.features.push({id:'rattler',kind:'activity',name:'Relentless Red Rattler',x:4,z:-4.68,to:[]})
  entry.features.push({id:'boarding',kind:'activity',name:'Boarding steps',x:7.1,z:-5.295,to:[]})
  car(13.88,11.9,-H,true)
  // Gear bed and visitor guard, one clear passage around the exhibit.
  add(4.9,16.4,-H+.23,7.1,.46,3.3,iron,true)
  add(2.45,16.5,-H+1.1,1.9,1.28,2.1,green,true)
  // Panelised safety glass and wire guard in front of the original machinery.
  for(let j=0;j<7;j++){
    add(1.9+j,14.76,-H+1.86,.935,1.46,.035,'glass',true)
    for(let k=0;k<8;k++)add(1.49+j+k*.117,14.76,-H+.77,.012,.62,.012,iron)
  }
  add(4.9,14.76,-H+.78,7.1,.64,.052,null,true)
  for(let j=0;j<6;j++)add(4.9,14.746,-H+.51+j*.10,7,.012,.012,iron)
  for(let j=0;j<8;j++)add(1.65+j*.22,15.425,-H+1.10,.07,1.12,.05,'#265743')
  add(3.96,16.5,-H+1.05,.98,1.18,1.54,green)
  add(3.96,16.5,-H+.52,1.22,.12,1.82,iron)
  add(2.45,15.376,-H+1.19,.61,.24,.04,brass)
  // Center the wheels behind the barrier. Keep the public passage clear
  // from the 2 m opening to the interpretation panel on the far wall.
  add(5.25,12.105,-H+1.53,4.5,1.14,.09,oak,true)
  for(let j=0;j<3;j++){
    add(3.82+j*1.43,12.16,-H+1.51,1.33,.98,.02,cream)
    add(3.82+j*1.43,12.18,-H+1.77,1.14,.29,.02,[green,red,iron][j])
    for(let n=0;n<4;n++)add(3.82+j*1.43,12.18,-H+1.47-n*.101,1.06-n*.09,.022,.02,oak)
  }
  for(let n=0;n<=7;n++)add(1.4+n,14.76,-H+1.3,.065,2.6,.12,iron)
  add(4.9,14.74,-H+1.1,7.1,.08,.14,iron)
  for(const x of [1.4,8.4])add(x,16.4,-H+.6,.1,1.2,3.3,iron,true)
  add(4.9,16.4,-H+1.54,7.1,2.48,3.3,null,true)
  const benchX=1.14
  for(let n=-2;n<=2;n++)add(benchX,9.5+n*.115,.46,2.78,.1,.105,oak)
  for(const k of signs)add(benchX+k,9.5,.21,.14,.42,.53,iron)
  add(benchX,9.5,.25,2.78,.5,.58,null,true)
  entry.furniture.push([benchX,-9.5,2.78,.58])
  for(const [x,d,y] of [[0,3,3.6],[5,6,3.6],[11.6,9,-.55],[5,13.6,-.55],[0,8,3.6],[12,16,-.55]]){
    add(x,d,y+.08,.4,.14,.4,iron)
    add(x,d,y,.33,.05,.33,LANTERN)
    lights.push([x,y,-d])
  }
  const stair=(x,d)=>x>=3&&x<10&&d>=7&&d<=10.1
  function locate(x,z){
    const d=-z,on=stair(x,d)
    if(z>track&&z<=0&&Math.abs(x)<=2)return {f:entry,r:entry.rooms[0],h:0,on:false}
    const riding=board(x,d)||climb(x,d)
    for(const f of plans)for(const r of f.rooms){
      if(x<r.x||x>r.x+r.w||z<r.z-.0001||z>r.z+r.d+.0001)continue
      return {f,r,h:on?rise(x):riding?(board(x,d)?deck:boardY(x)):f.y,on,riding}
    }
  }
  function ink(f,x,z,w,t){
    for(const r of f.rooms){
      const a=Math.max(r.x,x-w/2),b=Math.min(r.x+r.w,x+w/2)
      const l=Math.max(r.z,z-t/2),u=Math.min(r.z+r.d,z+t/2)
      if(b>a&&u>l)f.footprints.push({kind:'partition',points:[[a,l],[b,l],[b,u],[a,u]]})
    }
  }

  for(const p of blocks){
    const y=p.y-p.h/2
    obstacles.push([p.x,y,p.z,p.w,p.h,p.t])
    for(const f of plans)if(y<f.y+1.9&&y+p.h>f.y+.12)ink(f,p.x,p.z,p.w,p.t)
  }
  const travel=(k,t)=>k*(.54+1.1*t)
  const opened=obstacles.concat(signs.map(k=>[travel(k,1),0,track,1.08,2.67,.056]))
  let floor,terrain,origin,slide=0,last=0
  const moving=signs.map(k=>({k,x:travel(k,0),z:track,w:1.08,t:.056}))
  for(const p of moving)obstacles.push(p.rect=[p.x,0,p.z,p.w,2.67,.056])
  const reviewObstacles=()=>moving.every(p=>p.group?.parent&&p.hit)?opened:obstacles
  function update(initial=false){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now()
    if(initial!==true&&now-last<5)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const target=Math.abs(x)<2.7&&Math.abs(z-track)<3.4&&Math.abs(p.y-origin.y-floor)<2.7?1:0
    const amount=initial===true?1:Math.min(.1,(now-last)/1000)*3
    last=now
    if(initial!==true&&slide===target)return
    slide+=Math.max(-amount,Math.min(amount,target-slide))
    for(const leaf of moving){
      leaf.x=travel(leaf.k,slide)
      leaf.rect[0]=leaf.x
      if(leaf.group)leaf.group.position.x=leaf.x
      if(leaf.hit){
        const [u,v]=world(leaf.x,leaf.z)
        leaf.hit.x=u+origin.x
        leaf.hit.z=v+origin.z
      }
    }
  }
  const contains=(p,x,z)=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.t/2

  function grade(x,z){
    return floor+(terrain(...world(x,2))+.012-floor)*Math.max(0,Math.min(1,z/2))
  }
  const art={id,door,entryId:id+'-main',approach:3,pitch:-.05,wall(){},roof(){return null},
    edgeHall:true,splitContact:i=>i===edge,tickEntry:update,
    components:[{id:'entry-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'downlight-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:position[1]<0?'B':'G',color:'#ffe3bb',control:'always',groupId:id}}))],
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>22||Math.abs(z)>24)return false
      update()
      const q=locate(x,z),h=q?.h??0
      if(blocks.some(p=>p.y+p.h/2>h+.12&&p.y-p.h/2<h+1.9&&contains(p,x,z))||
        moving.some(p=>contains(p,x,z)))return true
      if(q||apron(x,z))return false
      let inside=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[u,v]=rim[j]
        if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
      }
      return inside
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>18||z>2||z< -19)return
      update()
      if(apron(x,z))return grade(x,z)
      const q=locate(x,z)
      if(q)return floor+q.h
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),q=locate(x,z)
      if(!q||z>=track||Math.abs(y+terrain(tx,tz)-floor-q.h)>1.45)return
      return {name,building:id,plans,id:q.f.id,room:q.on?'Stairs':q.riding?'Relentless Red Rattler':q.r.name,x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground;origin=offset
      floor=ground(dx,dz)+.045
      b.doors.push({...door,y:floor})
      if(!store)return
      const [ax,az]=world(0,1)
      const edge=[-1.08,0,1.08].map(x=>grade(x,2))
      store.add(solid(offset.x+ax,offset.z+az,1.08,1,angle,offset.y+Math.min(floor,...edge)-.18,
        offset.y+Math.max(floor,...edge),'floor',{noGrip:true,
          sampleTop:(X,Z)=>offset.y+grade(...local(X-offset.x,Z-offset.z))}))
      for(const p of [...blocks,...slabs]){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle,y-p.h/2,y+p.h/2,
          slabs.includes(p)?'roof':'smooth',{noGrip:true}))
      }
      for(const leaf of moving){
        const [x,z]=world(leaf.x,leaf.z),y=offset.y+floor
        leaf.hit=store.add(solid(x+offset.x,z+offset.z,.54,.028,angle,y,y+2.67,'smooth',
          {sweepRadius:2.4,noGrip:true}))
      }
      update(true)
    },
    drawElevation(b,{i,box,quad,T,parent,signs:labels}){
      if(i!==edge)return false
      const base=floor??b.base
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle,p.color)
      }
      if(terrain){
        const pt=(u,v)=>{
          const [x,z]=world(u,v)
          return [x,grade(u,v),z]
        }
        for(let n=0;n<4;n++){
          const z=n*.5
          quad(pt(-1.08,z),pt(-1.08,z+.5),pt(1.08,z+.5),pt(1.08,z),n%2?'#b5ada2':'#bdb4a6')
        }
      }
      labels.push({name,engraved:true,theme:{tint:red},plaque:base+3.13,
        projection:.055,letterHeight:.25,front:{a:dx+s*.18,c:dz+c*.18,nx:s,nz:c,l:4.45}})
      for(const [title,x,d,y,w,turn] of [
        ['Red Rattler',5.95,4.96,2.95,3.2,Math.PI],
        ['Grip Car No. 3',12.5,2.48,-H+1.76,2.35,Math.PI],
        ['Winding machine room',4.9,14.635,-H+1.1,3.32,0]
      ]){
        const [a,c]=world(x,-d)
        labels.push({name:title,theme:{tint:iron},engraved:true,plaque:base+y,
          projection:.024,letterHeight:.135,front:{a,c,nx:Math.sin(angle+turn),nz:Math.cos(angle+turn),l:w}})
      }
      const root=new T.Group()
      root.position.set(dx,base,dz)
      root.rotation.y=angle
      parent.add(root)
      const material=new T.MeshStandardMaterial({color:0xaac5ca,opacity:.23,transparent:true,
        roughness:.16,depthWrite:false})
      const geo=new T.BoxGeometry()
      const lightsMesh=new T.InstancedMesh(geo,material,panes.length)
      panes.forEach((p,n)=>lightsMesh.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.t)
        .setPosition(p.x,p.y,p.z)))
      lightsMesh.userData.lightSource=false
      lightsMesh.onBeforeRender=update
      root.add(lightsMesh)
      const rail=new T.MeshStandardMaterial({color:0x503f35})
      for(const leaf of moving){
        const group=leaf.group=new T.Group()
        group.position.set(leaf.x,0,leaf.z)
        root.add(group)
        for(const [x,y,w,h,mat] of [[0,1.33,1.08,2.66,material],[-leaf.k*.51,1.33,.05,2.66,rail],
          [0,.08,1.08,.12,rail],[0,2.61,1.08,.08,rail]]){
          const mesh=new T.Mesh(geo,mat)
          mesh.position.set(x,y,0)
          mesh.scale.set(w,h,mat===rail?.056:.026)
          group.add(mesh)
        }
      }

      for(const q of [seat,{x:benchX,d:9.5,w:2.78,y:0}]){
        const [bx,bz]=world(q.x,-q.d)
        const chair=new T.Matrix4().makeRotationY(q===seat?angle+Math.PI:angle)
        chair.scale(new T.Vector3(q.w/2.78,(q===seat ? .47 : .51)/.52,1))
        chair.setPosition(bx,base+q.y,bz)
        addBench(parent,chair,origin,{get inside(){
          const p=G.player?.pos
          if(!p||!origin||Math.abs(p.y-origin.y-base-q.y)>.56)return false
          const [x,z]=local(p.x-origin.x,p.z-origin.z)
          const at=locate(x,z)
          return at?.f===entry&&!at.on&&(q===seat?board(x,-z)&&-z>=4&&Math.abs(x-seat.x)<1.37:
            !at.riding&&-z<=9.21&&Math.abs(x-q.x)<1.64)
        }})
      }
      const rimGeo=new T.TorusGeometry(1.24,.094,10,48)
      const spoke=new T.MeshStandardMaterial({color:green,metalness:.32,roughness:.54})
      const shaft=new T.CylinderGeometry(.26,.26,2.52,24)
      for(const d of [15.38,17.35]){
        const wheel=new T.Mesh(rimGeo,spoke)
        wheel.position.set(6.35,-H+1.84,-d)
        root.add(wheel)
        for(let j=0;j<4;j++){
          const bar=new T.Mesh(geo,spoke)
          bar.scale.set(2.42,.105,.14)
          bar.rotation.z=j*Math.PI/4
          bar.position.copy(wheel.position)
          root.add(bar)
        }
      }
      const axle=new T.Mesh(shaft,rail)
      axle.rotation.x=Math.PI/2
      axle.position.set(6.35,-H+1.84,-16.37)
      root.add(axle)
      for(const n of [0,1,2,3,5]){
        const [x,y,z]=lights[n]
        const light=new T.PointLight(0xffe2b9,16,8,2)
        light.position.set(x,y-.16,z)
        light.userData.lightSource=true
        root.add(light)
      }
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,covers)
      const axes=[dx,dz,c,s]
      const release=bindVisitSlab(terrain,parent,axes,[[-2,2,0,2.4],[-6,10,2.4,10.1]])
      const retire=bindVisitSlab(terrain,parent,axes,[[10,15.4,2.4,18.5],[.6,10,12,18.5]])
      parent.addEventListener('removed',function dispose(){
        parent.removeEventListener('removed',dispose)
        for(const p of moving)if(p.group?.parent===root)p.group=null
        rain.delete(root);release?.();retire?.()
        lightsMesh.dispose();geo.dispose();material.dispose();rail.dispose()
        rimGeo.dispose();shaft.dispose();spoke.dispose()
      })
      return true
    }}
  return art
}
