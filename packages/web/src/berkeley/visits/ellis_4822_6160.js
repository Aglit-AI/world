// map-ref: ellis-immigration-main
// Ellis Island National Museum of Immigration, Main Building. 2026-12-28.
// NPS floor map, 2016-01-27. Ferries at bottom, public inspection stair
// at RIGHT, not the separate historic west Stairs of Separation.
// https://commons.wikimedia.org/wiki/File:NPS_statue-of-liberty-ellis-island-floor-map.jpg
// https://www.nps.gov/places/000/30-minute-walking-in-the-immigrant-footsteps-tour.htm
// NPS confirms 36 steps. Current exhibit changes, first floor map June 16 2026:
// https://www.nps.gov/elis/getinvolved/ellis-island-reimagined.htm
// https://s-media.nyc.gov/agencies/lpc/lp/1903.pdf#page=7
// NYC LPC LP-1903: Great Hall ~200 x 100 x 56 ft, tiled vault, balcony.
// NPS photos (capture dates unknown), plus chensiyuan 2009 exterior:
// https://www.nps.gov/elis/planyourvisit/images/IMG_2492a.jpg
// https://commons.wikimedia.org/wiki/File:Ellis_island_immigration_museum_entrance.JPG
// https://www.nps.gov/common/uploads/ner/park/elis/6F2AA93A-9146-E050-9157B95345FC2226/6F2AA93A-9146-E050-9157B95345FC2226.jpg
// https://www.nps.gov/common/uploads/cropped_image/primary/4FFBA554-FE94-4773-6087D8DF919FDC8F.jpg
// Great Hall detail: NPS view across both balcony returns, chalk tile
// dado, masonry courses, tall metal sash and vertical pickets. Photo date
// unknown. LP-1903 pp 6–7 confirms the paired sets of three arch bays.
// https://cdn.shopify.com/s/files/1/0738/3387/3636/files/ellisislandnm_registryroom_nps.jpg?v=1751428247
// Arch reveals, secondary frames, lamps and concealed backing space
// estimated. Interior lights behind glass do not imply a public passage.
// OpenFreeMap 20261220_080001_pt 14/4822/6160: 12-vertex shell, 11 m
// default height superseded by hall section. Paired annexes stay separate.
// Main path from 40.69887342,-74.03985140 at 44.018 degrees toward
// 40.69900262,-74.03968673. x right, d inward, z=-d. Return 224.018.
// Estimated ramp, portals, furniture, room registration, flight allocation,
// landing widths and rise. No Street View confirmation. Partial visit excludes
// west stair, corner stairs, lift, side exhibits and third-floor galleries.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='ellis-immigration-main',name='Ellis Island National Museum of Immigration'
const angle=Math.atan2(-25.81,26.71),c=Math.cos(angle),s=Math.sin(angle)
const signs=[-1,1],rise=.165,H=36*rise,width=.94,half=30.48,depth=30.48
const brick='#964d3e',cream='#e9dfc6',stone='#b4a998',iron='#733633',oak='#78452d'
const tile='#b7805c',sage='#a8af91',steel='#888882',dark='#454744',brass='#b08945'
export function apply(data,frame,key,i,j){
  if(i!==4822||j!==6160)return
  const [cx,cz]=frame.position(40.6995,-74.0396)
  const ox=cx-6.205,oz=cz+56.445
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.length||Math.hypot(b.x-cx,b.z-cz)>90)continue
    if(![[-18.2,-16.22],[21.64,.99],[48.35,26.79],[65.55,66.63],[31.15,102.4],
       [7.15,69.35],[-19.56,43.54],[-53.06,19.55]].every(([a,h])=>
      b.rim[0].some(([x,z])=>Math.hypot(x-cx-a,z-cz-h)<1.25)))continue
    if(b.campusArt||b.authored||b.protected||b.profile||b.model||b.part||b.lift||b.tiered||b.residence)return
    matches.push({b,cell})
  }
  if(!matches.length)return
  matches.sort((a,b)=>b.b.rim.length-a.b.rim.length)
  const host=matches[0].b
  const rings=host.rim.map(r=>r.map(p=>local(...p))),rim=rings[0]
  const front=rim.findIndex(([x,z],i)=>{
    const [u,v]=rim[(i+1)%rim.length]
    return Math.abs(z)<.8&&Math.abs(v)<.8&&Math.abs(u-x)>35
  })
  if(front<0)return
  // Require identical cyclic exterior, same base and no extra courts.
  for(const {b,cell} of matches.slice(1)){
    const a=b.rim[0],r=host.rim[0]
    if(b.rim.length!==1||a.length!==r.length||b.height!==host.height||b.lift!==host.lift)continue
    if(!a.some((_,n)=>signs.some(k=>r.every(([x,z],j)=>{
      const [u,v]=a[(n+k*j+a.length)%a.length]
      return Math.hypot(u-x,v-z)<.02
    }))))continue
    cell.houses=cell.houses.filter(q=>q!==b)
  }
  const art=visit(world,local,rings,front)
  Object.assign(host,handmade,{name,anchor:art.door,campusArt:art,height:24.6,
    levels:3,shape:'flat',pitched:false,unknown:false,colour:brick,tile:'#66766d'})
  if(data.mask){
    const previous=data.mask.paving
    data.mask.paving=(x,z)=>previous?.call(data.mask,x,z)||art.paved(...local(x,z))
  }
}

function visit(world,local,rings,front){
  function inside(r,x,z){
    let yes=false
    for(let i=0,j=r.length-1;i<r.length;j=i++){
      const [a,b]=r[i],[u,v]=r[j]
      if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes
    }
    return yes
  }
  const court=(x,z)=>rings.some((r,i)=>i>0&&inside(r,x,z))
  const hall=(x,z)=>Math.abs(x)<=half&&z<=0&&z>=-depth&&!court(x,z)
  const paved=(x,z)=>hall(x,z)||z>=0&&z<=21&&Math.abs(x)<=6
  const ports=signs.map(k=>{
    const [x,z]=world(k*1.55,0)
    return {x,z,length:width*2,normal:angle,primary:k<0}
  })
  const [door]=ports,dx=door.x,dz=door.z
  const pieces=[],blocks=[],slabs=[],steps=[],panes=[],lights=[],seats=[],obstacles=[]
  function level(key,y,label){
    return {id:key,building:id,floorLabel:key,y,revision:2,estimated:true,partial:true,
      source:'https://upload.wikimedia.org/wikipedia/commons/b/b2/NPS_statue-of-liberty-ellis-island-floor-map.jpg',
      rooms:[{id:key+'-hall',kind:'hall',x:-half,z:-depth,w:2*half,d:depth,name:label}],
      features:[],doors:[],footprints:[],windows:[],links:[],furniture:[]}
  }
  const lo=level('1',0,'Baggage Room'),hi=level('2',H,'Registry Room · Great Hall'),plans=[lo,hi]
  for(const k of signs){
    lo.doors.push([k*1.55,0,width*2,0])
    lo.features.push({id:id+(k<0?'-main':'-return'),x:k*1.55,z:0,kind:'exit',
      name:'Ferry approach',publicEntry:true,outdoors:true,to:[]})
  }
  const connectionId=id+'-inspection'
  for(const f of plans)f.features.push({id:connectionId+'-'+f.id,connectionId,kind:'stairs',
    name:'Inspection stair',x:f===lo?18.3:22.18,z:-10.9,to:[f===lo?'2':'1']})
  function add(x,d,y,w,h,t,color,solid=false){
    const p={x,z:-d,y,w,h,t,color}
    if(color==='glass')panes.push(p)
    else pieces.push(p)
    if(solid)blocks.push(p)
    return p
  }
  function wall(x,d,y,w,h,t,color){return add(x,d,y+h/2,w,h,t,color,true)}
  function floorRect(a,b,u,v,y,color){
    slabs.push(add((a+b)/2,(u+v)/2,y-.16,b-a,.32,v-u,color))
  }
  floorRect(-half,half,0,depth,0,'#c3b8a4')
  // The two long runs meet the same transverse line. Leave a full
  // slab at the head so the turn into the hall is entirely on level tile.
  const lip=11.4,back=16.52,going=(back-lip)/16
  for(const [a,b,u,v] of [[-half,17,0,depth],[23.48,half,0,depth],
    [17,23.48,19.12,depth],[17,23.48,0,lip]])
    floorRect(a,b,u,v,H,'#a56448')
  // Vertical stanchions and horizontal rails use one continuous contact.
  function rail(x,d,y,w,t){
    blocks.push({x,z:-d,y:y+.52,w,h:1.04,t})
    for(const h of [.19,.41,.64,.88,1.035])add(x,d,y+h,w,h>1?.075:.035,t,h>1?oak:steel)
    const n=Math.max(1,Math.ceil(Math.max(w,t)/1.2))
    for(let i=0;i<n;i++){
      const q=(i+.5)/n-.5
      add(x+q*w,d+q*t,y+.52,.048,1.04,.048,steel)
    }
  }
  // One sloping handrail per flight. Keep continuous collision at the
  // height of each supporting tread even between the spaced uprights.
  const rods=[]
  function run(x,d,y,dx,dd,n){
    const m=Math.ceil(n/3)
    for(let i=0;i<=m;i++){
      const f=i/m
      add(x+f*dx,d+f*dd,y+f*n*rise+.51,.045,1.04,.045,steel)
    }
    for(const h of [.2,.42,.64,.86,1.035])
      rods.push([x,d,y+h,dx,dd,n*rise,h>1])
  }
  function edge(x,d,y,w,t){
    blocks.push({x,z:-d,y:y+.52,w,h:1.04,t})
  }
  for(const x of [17.05,19.55])run(x,lip,0,0,back-lip,16)
  for(const d of [16.57,19.07])run(19.6,d,16*rise,1.28,0,4)
  for(const x of [20.93,23.43])run(x,back,20*rise,0,lip-back,16)
  function tread(x,d,w,t,n){
    const y=n*rise
    steps.push(add(x,d,y-.1,w,.2,t,dark))
    return y
  }
  // Walk inward, right across the rear of the opening, back toward
  // the windows, then left into the Great Hall. No rail across a turn.
  for(let i=0;i<16;i++){
    const d=lip+(i+.5)*going,y=tread(18.3,d,2.6,going,i+1)
    for(const x of [17.05,19.55])edge(x,d,y,.07,going)
  }
  tread(18.3,17.82,2.6,2.6,16)
  for(let i=0;i<4;i++){
    const x=19.6+(i+.5)*.32,y=tread(x,17.82,.32,2.6,i+17)
    for(const d of [16.57,19.07])edge(x,d,y,.32,.07)
  }
  tread(22.18,17.82,2.6,2.6,20)
  for(let i=0;i<16;i++){
    const d=back-(i+.5)*going,y=tread(22.18,d,2.6,going,i+21)
    for(const x of [20.93,23.43])edge(x,d,y,.07,going)
  }
  for(const [x,y] of [[18.3,16*rise],[22.18,20*rise]]){
    rail(x,19.07,y,2.6,.07)
    rail(x<20?17.05:23.43,17.82,y,.07,2.6)
  }
  // The front closure stops at the slab soffit and the side closure
  // starts behind it. Never fill the first 2.60 m flight.
  wall(21.54,lip-.09,0,3.88,H-.32,.18,cream)
  wall(23.48,15.26,0,.14,3.12,7.72,cream)
  wall(20.24,19.12,0,6.48,2.4,.14,cream)
  wall(17,15.26,0,.1,1.32,7.62,cream)
  wall(19.6,13.96,0,.1,1.75,5.12,cream)
  // Guard all four sides except the final tread at x=20.88..23.48.
  rail(16.96,15.26,H,.08,7.72)
  rail(20.24,19.16,H,6.56,.08)
  rail(23.52,15.26,H,.08,7.72)
  rail(18.94,lip-.04,H,3.88,.08)
  // The façade spans the single recessed exterior edge. The surveyed
  // wing returns and original roof continue to belong to the district.
  // Great Hall end walls. Cut a semicircle out of each high wall and
  // fit a deep set fanlight. The solid downstairs wall stops at its slab.
  const ashlar='#ad8c70',grout='#cdb69a',glaze='#f6f0df',frame='#726956'
  const mid=depth/2
  function fan(x,d,side,r,y){
    // Distance along this wall, offset into the room.
    const put=(u,v,h,w,b,t,col)=>side
      ?add(x-Math.sign(x)*v,d+u,h,t,b,w,col)
      :add(x+u,d-v,h,w,b,t,col)
    const count=32,span=2*r/count
    for(let i=0;i<count;i++){
      const a=(i+.5)*span-r,h=Math.sqrt(r*r-a*a)
      put(a,0,y+h/2,span,h,.055,'glass')
      put(a,0,(23.45+y+h)/2,span,23.45-y-h,.32,side?ashlar:cream)
      put(a,.18,y+h+.16,span,.34,.15,grout)
    }
    for(let i=-5;i<=5;i++){
      const a=i*r/6,h=Math.sqrt(r*r-a*a)
      put(a,.045,y+h/2,.069,h,.13,frame)
    }
    for(let i=0;i<5;i++){
      const h=i*r/5
      put(0,.06,y+h,2*Math.sqrt(r*r-h*h),.073,.14,frame)
    }
    put(0,.14,y,2*r+.49,.19,.38,stone)
  }
  for(const k of signs){
    const x=k*(half+.16)
    wall(x,mid,0,.32,H,depth,cream)
    wall(x,mid,H,.32,5.5,depth,cream)
    wall(x,mid,H+5.5,.32,4.37,depth,ashlar)
    fan(x,mid,true,5.78,H+9.87)
    for(const a of signs)
      add(x,mid+a*(mid+5.78)/2,(23.45+H+9.87)/2,.32,23.45-H-9.87,mid-5.78,ashlar)
    // Lower glazed tile band and coursed sandstone above the return.
    for(let i=0;i<=9;i++)add(k*(half-.008),mid,H+.18*i+.025,.022,.012,depth,stone)
    for(let i=0;i<52;i++)add(k*(half-.01),(i+.5)*depth/52,H+.85,.023,1.65,.011,stone)
    for(const y of [.09,1.72,5.27,9.74])add(k*(half-.065),mid,H+y,.14,.14,depth,y<1?oak:grout)
    for(let i=0;i<9;i++){
      const h=H+5.72+i*.455
      add(k*(half-.013),mid,h,.03,.016,depth,grout)
      for(let j=0;j<19;j++)
        add(k*(half-.016),(.28+j+(i%2)*.5)*1.59,h+.223,.035,.45,.015,grout)
    }
    // Closed recessed doors, transoms and paired wall fixtures.
    for(const a of [-9,0,9]){
      const d=mid+a
      wall(k*(half-.04),d,H,.092,3.38,3.26,stone)
      for(const f of signs){
        add(k*(half-.11),d+f*.68,H+1.24,.076,2.48,1.32,oak)
        add(k*(half-.16),d+f*.68,H+1.59,.042,1.48,1.06,frame)
        add(k*(half-.2),d+f*.2,H+1.09,.055,.29,.048,brass)
        add(k*(half-.11),d+f*.68,H+2.89,.06,.55,1.24,dark)
        add(k*(half-.24),d+f*2.05,H+3.23,.48,.065,.085,brass)
        add(k*(half-.43),d+f*2.05,H+3.34,.24,.21,.25,LANTERN)
      }
    }
    wall(k*24.53,.14,0,11.92,19,.28,cream)
  }
  // Preserve the Baggage Room back wall. Above it three glazed bays
  // open into the existing rear volume, without a new public doorway.
  wall(0,depth+.16,0,2*half,H,.32,cream)
  for(const k of signs){
    wall(k*5.45,depth+.16,H,2.3,23.45-H,.32,cream)
    wall(k*(half+15.2)/2,depth+.16,H,half-15.2,23.45-H,.32,cream)
  }
  for(const x of [-10.9,0,10.9]){
    const d=depth+.16
    wall(x,d,H,8.6,9.87,.06,'glass')
    fan(x,d,false,4.3,H+9.87)
    hi.windows.push([x,-depth,8.6,0])
    for(let j=-5;j<=5;j++)add(x+j*.84,d,H+4.935,.075,9.87,.18,frame)
    for(let j=0;j<=7;j++)add(x,d,H+.14+j*1.36,8.6,.086,.18,frame)
    for(const f of signs){
      add(x+f*.84,d-.06,H+1.47,.13,2.94,.19,sage)
      add(x+f*.42,d-.06,H+.26,.84,.52,.16,sage)
    }
    add(x,d-.06,H+2.94,1.81,.12,.19,sage)
  }
  const archSpan=8.6
  for(const x of [-17.435,-5.45,5.45,17.435]){
    const w=Math.abs(x)>10?2.27:2.3
    wall(x,0,-1.6,w,25.2,.55,brick)
    for(let n=0;n<30;n++)add(x,-.31,n*.48+.2,w+.04,.39,.18,cream)
    add(x,-.32,15.15,w+.24,.53,.28,stone)
  }
  for(const x of [-10.9,0,10.9]){
    // Window heads and arched transoms. All glass stops at the portal cut.
    if(x===0){
      for(const k of signs){
        wall(k*3.395,0,0,1.81,3,.06,'glass')
        for(const a of [2.55,3.39,4.22])add(k*a,0,1.5,.108,3,.18,sage)
      }
      wall(0,0,0,1.22,3,.13,sage)
      add(0,-.11,1.7,.75,1.48,.04,iron)
    }else{
      wall(x,0,-1.4,archSpan,2.12,.5,stone)
      wall(x,0,.72,archSpan,2.28,.08,'glass')
      for(let n=-4;n<=4;n++)add(x+n,0,1.86,.093,2.28,.18,sage)
    }
    wall(x,0,3,archSpan,2.47,.06,'glass')
    wall(x,0,5.47,archSpan,1.26,.36,cream)
    wall(x,0,6.73,archSpan,5.47,.06,'glass')
    for(const h of [3.05,3.8,5.38,6.74,8.42,10.2,12.17])add(x,0,h,archSpan,.15,.23,sage)
    for(let n=-5;n<=5;n++)add(x+n*.84,0,7.6,.087,9.2,.2,sage)
    for(let i=0;i<25;i++){
      const a=((i+.5)/25-.5)*archSpan,h=12.2+Math.sqrt(4.3**2-a*a)
      add(x+a,0,(h+12.2)/2,archSpan/25,h-12.2,.055,'glass')
      add(x+a,0,(23.6+h)/2,archSpan/25,23.6-h,.55,brick)
      add(x+a,-.32,h+.31,archSpan/25-.008,.69,.34,cream)
    }
    for(let i=-6;i<=6;i++)add(x+i*.66,0,12.2+Math.sqrt(4.3**2-(i*.66)**2)/2,
      .065,Math.sqrt(4.3**2-(i*.66)**2),.15,sage)
    hi.windows.push([x,0,archSpan,0])
    if(x)lo.windows.push([x,0,archSpan,0])
    else for(const k of signs)lo.windows.push([k*3.395,0,1.81,0])
  }
  for(const h of [17.4,18.1,20.6,21.08,23.45])add(0,-.32,h,37.15,.29,.75,cream)
  for(let i=-17;i<=17;i++)add(i,-.57,20.25,.46,.5,.35,stone)
  // Ferry canopy and gently inclined central walk. Rails split the two
  // lanes on the fixed centre panel between the two pairs of doors.
  for(const x of [-5.5,-3.26,3.26,5.5])for(const z of [2,6,10,14,18]){
    wall(x,-z,-1.8,.64,2.33,.64,stone)
    wall(x,-z,.53,.21,3.54,.21,iron)
    add(x,-z,3.7,.37,.16,.37,iron)
  }
  for(const z of [2,6,10,14,18]){
    add(0,-z,4.06,11.52,.14,.17,iron)
    for(const x of [-5.5,-3.26,3.26,5.5]){
      const roof=6.12-.33*Math.abs(x)
      add(x,-z,(4.06+roof)/2,.095,roof-4.06,.095,iron)
      add(x,-z,3.43,.3,.35,.3,LANTERN)
    }
  }
  // The flat passenger threshold and 1:14.8 incline meet at z=2.
  const ramp=(z)=>-1.08*Math.max(0,Math.min(1,(z-2)/16))
  for(const x of [-3.26,0,3.26])for(let j=0;j<16;j++)
    rail(x,-(2.5+j),ramp(2.5+j),.064,1)
  for(const x of [-5.5,-3.26,0,3.26,5.5])add(x,-9.1,4.08,.14,.19,18.2,iron)
  // Trunks under glass, on dark baggage carts. The through aisle and
  // the entire approach across d=7.5 stay free of exhibits and piers.
  for(const x of [-8,7.9]){
    wall(x,15,0,5.7,.14,3.7,stone)
    for(const k of signs){
      wall(x+k*2.84,15,.14,.036,1.13,3.7,'glass')
      wall(x,15+k*1.84,.14,5.68,1.13,.036,'glass')
    }
    for(const k of signs){
      const u=x+k*1.32
      add(u,15,.43,2.24,.13,1.13,oak)
      for(const a of signs)for(const b of signs)add(u+a*.79,15+b*.42,.26,.24,.24,.12,dark)
      for(let i=0;i<3;i++){
        const w=1.87-i*.29,y=.72+i*.47
        add(u,15,y,w,.45,.92-i*.12,[dark,oak,'#a57b48'][i])
        for(const a of signs)add(u+a*w*.32,15,y,.063,.46,.95-i*.12,brass)
        add(u,14.53+i*.06,y,.27,.08,.04,steel)
      }
    }
  }
  wall(-20,14,0,1.2,1.1,5.6,oak)
  add(-20,14,1.12,1.4,.11,5.86,stone)
  lo.features.push({id:id+'-info',kind:'service',name:'Information',x:-18.4,z:-14,to:[]})
  for(const d of [4.5,10,20.8,26.4]){
    for(const x of [-25,-15,-5,5,15,25]){
      wall(x,d,0,.56,H-.32,.56,cream)
      add(x,d,H-.76,.85,.22,.85,stone)
      add(x,d,H-.58,1.08,.17,1.08,cream)
    }
    if(d===10){
      add(-5.55,d,H-.49,49.86,.34,.14,cream)
      add(27,d,H-.49,6.96,.34,.14,cream)
    }else add(0,d,H-.49,2*half,.34,.38,cream)
  }
  function pendant(x,d,y,h,level){
    add(x,d,(y+h)/2,.045,h-y,.045,brass)
    add(x,d,y,.75,.1,.75,brass)
    add(x,d,y-.065,.63,.055,.63,LANTERN)
    lights.push({position:[x,y-.19,-d],floorId:level})
  }
  for(const d of [5,15,25])for(const x of [-20,-10,0,10,20])
    if(!(x===20&&d===15))pendant(x,d,4.14,H-.32,'1')
  // The upper balcony turns both corners. Slender iron balusters here
  // are distinct from the flat horizontal steel of the inspection stair.
  const pickets=[]
  function balcony(x,d,w,t){
    const y=H+5.75
    edge(x,d,y,w,t)
    add(x,d,y+1.035,w,.078,t,oak)
    add(x,d,y+.105,w,.052,t,steel)
    const count=Math.ceil(Math.max(w,t)/.19)
    for(let j=0;j<count;j++){
      const u=(j+.5)/count-.5,r=j%8===0?.046:.024
      pickets.push([x+u*w,y+.55,-d-u*t,r])
    }
  }
  // Upper gallery benches, glazed tile piers, balcony and barrel vault.
  for(const k of signs){
    for(const x of [-24,-12,0,12,24]){
      // Keep the east bench clear of the stair turn and its approach.
      const d=x===24&&k<0?6.7:15.24+k*6.3
      const seat=wall(x,d,H+.37,4.23,.12,.58,oak)
      seats.push({seat,front:k})
      blocks.push({x,z:seat.z-.26*k,y:seat.y+.3,w:4.21,h:.58,t:.07})
      for(const a of [-1.72,0,1.72])wall(x+a,d,H,.095,.37,.51,iron)
      for(let i=0;i<4;i++)add(x,d+.26*k,H+.57+i*.12,4.21,.084,.07,oak)
      for(const a of signs)add(x+a*1.96,d+.26*k,H+.7,.07,.58,.07,iron)
    }
    const d=15.24+k*11.85
    for(const x of [-27,-18,-9,0,9,18,27]){
      wall(x,d,H,.96,9.6,.96,cream)
      add(x,d,H+.91,.988,1.82,.988,glaze)
      for(let j=1;j<10;j++)add(x,d,H+j*.18,1,.012,1,stone)
      add(x,d,H+.08,1.02,.16,1.02,oak)
      add(x,d,H+5.11,1.24,.4,1.24,stone)
      add(x,d,H+9.36,1.38,.52,1.38,stone)
    }
    add(0,15.24+k*13.5,H+5.54,2*half,.42,3.45,stone)
    balcony(0,mid+k*11.78,2*half-4.9,.09)
    add(k*(half-1.225),mid,H+5.54,2.45,.42,23.55,stone)
    balcony(k*(half-2.45),mid,.09,23.56)
    for(let i=-6;i<=6;i++){
      const x=i*4.35
      add(x,mid+11.86*k,H+5.15,.22,.45,.43,glaze)
    }
    for(const a of [-9,0,9]){
      const d=mid+a
      wall(k*28.6,d,H,.78,5.33,.78,cream)
      add(k*28.6,d,H+5.06,1.12,.29,1.12,stone)
      add(k*28.6,d,H+.88,.81,1.76,.81,glaze)
    }
  }
  function vault(d,x=0){
    const barrel=H+9.6+7.46*Math.sqrt(Math.max(0,1-((d-mid)/mid)**2))
    const u=Math.min(Math.abs(x),Math.abs(Math.abs(x)-10.9))
    if(u>4.3)return barrel
    // Short intersecting vaults expose the full height of the sash heads.
    const arch=Math.sqrt(4.3**2-u*u)
    return Math.max(barrel,(d>mid?H+10.09:12.45)+arch)
  }
  // Curved herringbone lining. The mesh spans only the Registry Room
  // and terminates at its two fanlight walls, below the existing roof.
  function lining(T,root){
    const size=128,texels=new Uint8Array(size*size*4)
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const u=x>>3,v=y>>3,phase=(u+v)%8,horizontal=phase<4
      const joint=horizontal?y%8===0||phase===0&&x%8===0:x%8===0||phase===4&&y%8===0
      const start=horizontal?u-phase:v-phase+4
      const value=joint?133:191+((start*7+(horizontal?v:u)*17+96)%23)
      texels.set([value,value-14,value-37,255],(y*size+x)*4)
    }
    const map=new T.DataTexture(texels,size,size)
    map.colorSpace=T.SRGBColorSpace
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.magFilter=T.LinearFilter
    map.minFilter=T.LinearMipmapLinearFilter
    map.generateMipmaps=true
    map.needsUpdate=true
    const material=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.74})
    const points=[],uv=[],indices=[]
    const row=123
    let length=0,lastD=0,lastY=vault(0,half)
    for(let j=0;j<=88;j++){
      const d=mid*(1-Math.cos(j*Math.PI/88)),y=vault(d,half)
      length+=Math.hypot(d-lastD,y-lastY)
      lastD=d
      lastY=y
      for(let k=0;k<row;k++){
        const x=2*half*k/(row-1)-half,i=j*row+k
        points.push(x,vault(d,x),-d)
        uv.push((x+half)/2.24,length/2.24)
        if(j&&k)indices.push(i-row-1,i-1,i-row,i-row,i-1,i)
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    root.add(new T.Mesh(geo,material))
    return [geo,material,map]
  }
  for(const x of [-20,-7,7,20])for(const d of [7,23])pendant(x,d,H+6.86,vault(d),'2')
  // Warm bowls on brass radial arms beneath the existing pendant rods.
  for(const {position:[x,y,z],floorId} of lights)if(floorId==='2'){
    add(x,-z,y,.85,.3,.85,LANTERN)
    for(const k of signs)for(const axis of [0,1]){
      const u=x+axis*k*.81,d=-z+(1-axis)*k*.81
      add((u+x)/2,(d-z)/2,y+.33,axis?.82:.062,.062,axis?.062:.82,brass)
      add(u,d,y+.23,.39,.18,.39,LANTERN)
      add(u,d,y+.34,.45,.046,.45,brass)
    }
  }
  // Support the centre turn without blocking either 2.6 m flight.
  wall(20.24,13.96,0,1.1,2.56,5.12,cream)
  // Each level gets a single named hall. Stair footprints describe the
  // two parts of the same run. Include every rise in continuous support.
  function trace(f,kind,a,b,u,v){
    f.footprints.push({kind,points:[[a,-u],[b,-u],[b,-v],[a,-v]]})
  }
  for(const p of blocks){
    const low=p.y-p.h/2
    const a=Math.max(-half,p.x-p.w/2),b=Math.min(half,p.x+p.w/2)
    const u=Math.max(0,-p.z-p.t/2),v=Math.min(depth,-p.z+p.t/2)
    if(a>=b||u>=v)continue
    obstacles.push([(a+b)/2,low,-(u+v)/2,b-a,p.h,v-u])
    for(const f of plans)if(low<f.y+1.85&&low+p.h>f.y+.13)
      trace(f,p.h>1.5?'partition':'furniture',a,b,u,v)
  }
  for(const p of steps){
    trace(p.y+.1<H/2?lo:hi,'stairs',p.x-p.w/2,p.x+p.w/2,-p.z-p.t/2,-p.z+p.t/2)
  }
  const fixed=obstacles.length
  const leaves=signs.flatMap(side=>signs.map(k=>({
    d:0,k,center:side*1.55,pivot:side*1.55+k*width,x:side*1.55+k*width/2,z:0,w:width,t:.08,h:3,r:0,open:0
  })))
  function project(){
    obstacles.length=fixed
    for(const p of leaves){
      const a=Math.cos(p.r),b=Math.sin(p.r),n=p.open>0&&p.open<1?5:1
      for(let i=0;i<n;i++){
        const u=((i+.5)/n-.5)*width
        obstacles.push([p.x+a*u,0,p.z-b*u,Math.abs(a)*width/n+Math.abs(b)*p.t,3,
          Math.abs(b)*width/n+Math.abs(a)*p.t])
      }
    }
  }
  project()
  function reviewObstacles(){
    if(!leaves.every(l=>l.hit&&l.group))return obstacles
    return obstacles.slice(0,fixed).concat(leaves.map(l=>[l.pivot,0,-l.d+width/2,l.t,3,width]))
  }
  let terrain,floor,origin,last=0
  function update(){
    const p=G.player?.pos
    if(!origin||!p)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z),y=p.y-origin.y-floor
    if((hall(x,z)&&y>-.55&&y<vault(-z,x))||(z>0&&z<=18.2&&Math.abs(x)<5.75&&
       y>ramp(z)-.55&&y<6.12-.33*Math.abs(x)))G.env.indoors=true
    const now=performance.now()
    if(now-last<5)return
    const amount=Math.min(.09,(now-last)/1000)*3.7
    last=now
    let changed=false
    for(const l of leaves){
      const target=Math.abs(x-l.center)<1.56&&Math.abs(z+l.d)<3.25&&Math.abs(y)<2.8?1:0
      if(target===l.open)continue
      changed=true
      l.open+=Math.max(-amount,Math.min(amount,target-l.open))
      l.r=l.k*Math.PI*.5*l.open*l.open*(3-2*l.open)
      l.x=l.pivot-l.k*width/2*Math.cos(l.r)
      l.z=-l.d+l.k*width/2*Math.sin(l.r)
      if(l.group)l.group.rotation.y=l.r
      if(l.hit){
        const [u,v]=world(l.x,l.z)
        l.hit.x=u+origin.x
        l.hit.z=v+origin.z
        l.hit.c=Math.cos(angle+l.r)
        l.hit.s=Math.sin(angle+l.r)
      }
    }
    if(changed)project()
  }
  function contact(p,x,z){
    const a=x-p.x,b=z-p.z,C=Math.cos(p.r||0),S=Math.sin(p.r||0)
    return Math.abs(a*C-b*S)<p.w/2&&Math.abs(a*S+b*C)<p.t/2
  }
  function deck(x,z,y){
    // A person crossing the upper lip must not fall onto the low run.
    if(x>=17&&x<23.48&&z< -lip&&z>=-19.12){
      const p=steps.find(t=>Math.abs(t.x-x)<t.w/2+.00001&&Math.abs(t.z-z)<t.t/2+.00001)
      if(p)return p.y+.1
    }
    // Occupying the upper half of the open stair changes the map,
    // but the surrounding slab is still overhead until the last steps.
    // The actual slab and its edge stay in the solid store throughout.
    return y>=H-.38?H:0
  }
  function approach(x,z){
    const y=floor+ramp(z)
    const weight=Math.max(0,Math.min(1,(21-z)/3,(6-Math.abs(x))/.85))
    if(weight===1)return y
    return y*weight+(1-weight)*terrain(...world(x,z))
  }
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  return {id,door,paved,entryId:id+'-main',approach:20,pitch:-.07,
    wall(){},roof(){return false},splitContact:i=>i===front,
    components:[{id:'arches',glass:true,lightSource:false},...lights.map(({position,floorId},i)=>({
      id:'pendant-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId,color:'#ffe6bf',control:'always',groupId:id}}))],
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>65||z>22||z< -61)return false
      update()
      const y=feet()
      if(y>23.6)return false
      if(blocks.some(p=>p.y+p.h/2>y+.15&&p.y-p.h/2<y+1.86&&contact(p,x,z)))return true
      if(y<3&&leaves.some(p=>contact(p,x,z)))return true
      return !paved(x,z)&&inside(rings[0],x,z)&&!court(x,z)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(!paved(x,z))return
      update()
      return z>0?approach(x,z):floor+deck(x,z,feet())
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),h=y+terrain(dx,dz)-floor
      if(z>=-.02||!hall(x,z)||h<-.55||h>H+4.2)return
      const f=h>=H/2?hi:lo
      return {name,id:f.id,plans,room:f.rooms[0].name,x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      floor=ground(...world(0,18))+1.14
      for(const x of [-29,-15,0,15,29])for(const d of [0,8,16,24,30])
        floor=Math.max(floor,ground(...world(x,-d))+.08)
      for(const x of [-4,0,4])for(let z=2;z<=18;z+=2)
        floor=Math.max(floor,ground(...world(x,z))+.045-ramp(z))
      origin=offset
      if(!store)return
      for(const p of [...blocks,...slabs,...steps]){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y,stair=steps.includes(p),slab=slabs.includes(p)
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle,y-p.h/2,y+p.h/2,
          stair||slab?'smooth':'wall',stair?{noGrip:true,stair:true}:slab?{noGrip:true}:null))
      }
      for(const l of leaves){
        const [x,z]=world(l.x,l.z),y=offset.y+floor
        l.hit=store.add(solid(x+offset.x,z+offset.z,width/2,l.t/2,angle+l.r,y,y+3,'smooth',
          {sweepRadius:1.7,noGrip:true}))
      }
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(i!==front)return false
      const base=floor??b.base+1.14
      for(const port of ports)b.doors.push({...port,y:base})
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle,p.color)
      }
      if(terrain){
        function point(x,z){
          const [u,v]=world(x,z)
          return [u,approach(x,z),v]
        }
        for(let i=-6;i<6;i++)for(let n=0;n<21;n++)
          quad(point(i,n),point(i,n+1),point(i+1,n+1),point(i+1,n),(i+n)%2?stone:'#bdb19d')
      }
      if(origin)for(const {seat:p,front} of seats){
        const [x,z]=world(p.x,p.z),level=base+H
        const matrix=new T.Matrix4().makeRotationY(angle+(front>0?0:Math.PI))
          .scale(new T.Vector3(p.w/2.78,(p.y+p.h/2-H)/.52,1))
          .setPosition(x,level,z)
        // The front strip is clear along every row. Limit the approach
        // to the same span used by the kit's inset seating line.
        addBench(parent,matrix,origin,{get inside(){
          const player=G.player,pos=player?.pos
          if(!pos||Math.abs(pos.y-origin.y-level)>.14)return false
          const [u,v]=local(pos.x-origin.x,pos.z-origin.z)
          if(Math.abs(u-p.x)>p.w/2-.29+.001||!hall(u,v))return false
          const reach=(v-p.z)*front
          // Allow a seated player to reattach to this line on remount.
          if(player.seat?.bench&&Math.abs(reach)<.2)return true
          return reach>=p.t/2+.30&&reach<=1.25
        }})
      }
      const root=new T.Group()
      const [u,v]=world(0,0)
      root.position.set(u,base,v)
      root.rotation.y=angle
      parent.add(root)
      const unit=new T.BoxGeometry()
      const paint=new T.MeshStandardMaterial({color:sage})
      const metal=new T.MeshStandardMaterial({color:iron})
      const glass=new T.MeshStandardMaterial({color:0x8aafad,transparent:true,opacity:.33,depthWrite:false})
      const cap=new T.MeshStandardMaterial({color:oak})
      const aluminium=new T.MeshStandardMaterial({color:steel,metalness:.28,roughness:.45})
      const liningResources=lining(T,root)
      const uprights=new T.InstancedMesh(unit,aluminium,pickets.length)
      pickets.forEach(([x,y,z,r],i)=>uprights.setMatrixAt(i,new T.Matrix4().makeScale(r,.94,r).setPosition(x,y,z)))
      root.add(uprights)
      const axis=new T.Vector3(1,0,0)
      for(const [x,d,y,dx,dd,dy,wood] of rods){
        const v=new T.Vector3(dx,dy,-dd)
        const beam=new T.Mesh(unit,wood?cap:aluminium)
        beam.position.set(x+dx/2,y+dy/2,-d-dd/2)
        beam.scale.set(v.length()+.018,wood?.068:.032,wood?.078:.045)
        beam.quaternion.setFromUnitVectors(axis,v.normalize())
        root.add(beam)
      }
      const windows=new T.InstancedMesh(unit,glass,panes.length)
      panes.forEach((p,n)=>windows.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.t)
        .setPosition(p.x,p.y,p.z)))
      windows.userData.lightSource=false
      windows.onBeforeRender=update
      root.add(windows)
      for(const k of signs){
        const wing=new T.Group()
        wing.rotation.z=-k*Math.atan(.33)
        wing.position.y=6.12
        root.add(wing)
        function member(x,z,w,t,h,m){
          const p=new T.Mesh(unit,m)
          p.position.set(k*x,0,z)
          p.scale.set(w,h,t)
          wing.add(p)
        }
        member(3.025,9.1,6.05,18.2,.05,glass)
        for(let j=0;j<=9;j++)member(3.025,.1+2*j,6.05,.11,.14,metal)
        for(let j=1;j<=4;j++)member(j*1.5,9.1,.11,18.2,.16,metal)
      }
      for(const l of leaves){
        const group=l.group=new T.Group()
        group.position.set(l.pivot,0,0)
        group.rotation.y=l.r
        root.add(group)
        function panel(u,y,w,h,m){
          const p=new T.Mesh(unit,m)
          p.position.set(-l.k*u,y,0)
          p.scale.set(w,h,m===glass?.034:.08)
          group.add(p)
        }
        panel(width/2,1.5,width,3,glass)
        for(const x of [.04,width-.04])panel(x,1.5,.08,3,paint)
        for(const y of [.14,1.05,2.95])panel(width/2,y,width,y===.14?.28:.1,paint)
      }
      for(const i of [2,6,8,16,19]){
        const light=new T.PointLight(0xffe6bf,i>=14?82:46,i>=14?17:11,2)
        light.position.set(...lights[i].position)
        root.add(light)
      }
      windows.addEventListener('dispose',()=>{for(const m of [unit,paint,metal,glass,cap,aluminium,...liningResources])m.dispose()})
      return true
    }
  }
}
