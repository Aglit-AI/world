// map-ref: q1419469-iziko-national-gallery
// Iziko South African National Gallery, Cape Town. Partial ground floor, 2026-12-28.
// https://www.iziko.org.za/wp-content/uploads/2024/05/2.1-Architectural-Specification-and-drawings-for-Iziko-SA-National-Gallery-ISANG.pdf#page=19
// Osmond Lange B.02, March 2023 tender: 11 steps in two flights, covered
// concrete tile entry FFL 26.680, D110, 109/108 and D113 to Gallery 1 (112),
// timber FFL 26.830. Gallery 22.600 x 7.830 m, crown 8.600, foyer crown 6.150.
// https://www.iziko.org.za/museums/south-african-national-gallery/
// https://www.capetownccid.org/sites/default/files/styles/node/public/2023-07/SA%20National%20Gallery%20%282%29.jpg?itok=YSKgDgTQ
// https://elanatsui.art/cms/2018/06/Iziko-National-Gallery-Meyina-2018-Photo-courtesy-of-Andrea-Lewis.jpg
// CCID (July 2023 path) and Andrea Lewis 2018: white portico, fluted pair,
// reliefs, timber doors, broad stone stair, red paving. Rotating banners omitted.
// https://www.kensingtonplace.co.za/wp-content/uploads/2019/06/South-African-National-Gallery.jpg
// Interior reference for finishes and bench only (room uncertain). Display
// colours are original studies, not a reconstruction of a current hanging.
// OpenFreeMap 20261220_080001_pt 14/9030/9835 building ring + court.
// Portico midpoint -33.92895545,18.41714146. Approach -33.92888427,18.41704389
// facing 131.32 degrees to D110 -33.92897959,18.41717455. Reverse 311.32.
// Fynbos owns Numinous Beast and the lawn sculptures. Preserve their foundations.
// Estimated flight rise, paving limits, door travel, fittings and roof profile.
// No street panorama verified. Further galleries, court and offices out of scope.
import {handmade} from '../handmade.js'
import {G} from '../../../../core.js'
import {t} from '../../../../i18n.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../../../characters/look/palette.js'

const id='Q1419469',name='Iziko South African National Gallery'
const s=-.751,c=-Math.sqrt(1-s*s),angle=Math.atan2(s,c)
const lime='#f3efe3',chalk='#fffcf1',plinth='#ab9e8e',oak='#673f2c',brass='#b48a4a'
const iron='#363635',slate='#7c7771',signs=[-1,1],entry=4.07,inner=7.82
const rise=.16,porch=-.15,grade=porch-11*rise
const courtHalf=6.9,end=14,foot=5.1
export function apply(data,frame,key,i,j){
  if(i!==9030||j!==9835)return
  const [cx,cz]=frame.position(-33.9293,18.4174)
  const ox=cx-23.88,oz=cz-38.355
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.length||Math.hypot(b.x-cx,b.z-cz)>60)continue
    const ring=b.rim[0]
    if(![[-28.34,-33.15],[-19.42,-43.56],[-3.07,-60.41],[42.02,-5.9],
      [-43.7,-14.82],[2.87,26.3]].every(([u,v])=>
      ring.some(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<1.25)))continue
    if(b.campusArt||b.authored||b.protected||b.profile||b.model||b.part||b.lift||b.tiered||b.residence)return
    const rim=ring.map(p=>local(...p))
    const front=rim.findIndex(([x,z],n)=>{
      const [u,v]=rim[(n+1)%rim.length]
      return Math.abs(z)<.55&&Math.abs(v)<.55&&Math.abs(x-u)>13&&Math.abs(x+u)<1
    })
    if(front<0)return
    const art=gallery(world,local,rim,front)
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:11.4,
      levels:1,shape:'flat',pitched:false,unknown:false,colour:lime,tile:slate})
    const previous=data.mask?.paving
    if(data.mask)data.mask.paving=(x,z)=>{
      if(previous?.call(data.mask,x,z))return true
      const [u,v]=local(x,z)
      return art.paved(u,v)
    }
    return
  }
}

function gallery(world,local,rim,front){
  // d increases inward. z=-d throughout rendering, contacts and plan.
  const [dx,dz]=world(0,-entry),width=.84
  const door={x:dx,z:dz,length:2*width,normal:angle,primary:true}
  const rooms=[],features=[],doors=[],pieces=[],blocks=[],panes=[],steps=[],lights=[],seats=[]
  const plan={building:id,id:'G',floorLabel:'G',revision:7,y:0,estimated:true,partial:true,
    source:'https://www.iziko.org.za/wp-content/uploads/2024/05/2.1-Architectural-Specification-and-drawings-for-Iziko-SA-National-Gallery-ISANG.pdf#page=19',
    rooms,features,doors,footprints:[],windows:[],furniture:[]}
  const plans=[plan]
  function room(key,x,w,a,b,label){
    rooms.push({id:key,name:label,x,z:-b,w,d:b-a,kind:key==='109'?'hall':'room'})
  }
  room('109',-3.12,6.24,entry,8.35,'Entrance foyer')
  room('108',3.12,3.02,4.46,7.29,'Reception')
  room('112',-11.3,22.6,8.35,16.18,'Gallery 1')
  // B.02 113 / D115 and 105 / D107. Include each reveal in the
  // destination plan polygon to keep the full traverse on one map.
  const cross=11.51,near=7.97,far=16.45
  const wings=[{side:-1,thick:.79,span:7.785,key:'113',label:'Gallery 2'},
    {side:1,thick:.785,span:7.795,key:'105',label:'Gallery 11'}]
  for(const a of wings){
    const w=a.thick+a.span
    room(a.key,a.side<0?-11.3-w:11.3,w,near,far,a.label)
    doors.push([a.side*(11.3+a.thick/2),-cross,0,2*width])
  }
  // B.02 rooms 124 and 121, D126 and D106. FFL 26.830. Width, beam and dome heights
  // dimensioned. Depth and pier centres scaled from the 11830 mm bay.
  const halfBay=5.915,begin=far+1.05,sill=far+.40
  const bays=[{axis:-16.16,back:begin+18.7,key:'124',label:'Gallery 3'},
    {axis:16.16,back:begin+18.695,key:'121',label:'Gallery 10'}]
  for(const {axis,back,key,label} of bays){
    room(key,axis-halfBay,2*halfBay,far,back,label)
    doors.push([axis,-sill,2*width,0])
  }
  // B.02 room 104, scaled against the 3325 x 7850 oval and D105.
  // IG02 Rev A confirms the plan form, but its door symbols predate B.02.
  // https://www.iziko.org.za/wp-content/uploads/2022/05/6432IG02-RevA.pdf
  const reveal=11.3+wings[1].thick+wings[1].span
  const ovalStart=reveal+.90,ovalEnd=ovalStart+3.325,ovalAxis=(ovalStart+ovalEnd)/2
  const d105=(reveal+ovalStart)/2
  room('104',reveal,ovalEnd-reveal,cross-3.925,cross+3.925,'Gallery 11A')
  doors.push([d105,-cross,0,width*2])
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d+.00001)
  function paved(x,z){
    return z>=0&&z<=end&&Math.abs(x)<=courtHalf||
      z<0&&z>=-entry&&Math.abs(x)<=2.6||!!locate(x,z)
  }
  features.push({id:id+'-main',kind:'exit',x:0,z:-entry,name:'Company’s Garden',to:[],publicEntry:true,outdoors:true})
  for(const d of [entry,inner])doors.push([0,-d,width*2,0])
  function add(x,d,y,w,h,t,color,solid=false){
    const p={x,z:-d,y,w,h,t,color}
    if(color==='glass')panes.push(p)
    else pieces.push(p)
    if(solid)blocks.push(p)
    return p
  }
  function wall(x,d,w,t,h,color=lime,low=0){
    return add(x,d,low+h/2,w,h,t,color,true)
  }
  // B.02 shows six lower and five upper risers, separated by a landing.
  const edges=[foot,4.8,4.5,4.2,3.9,3.6,2.5,2.2,1.9,1.6,1.3,0]
  for(let n=0;n<11;n++){
    const hi=edges[n],lo=edges[n+1],y=grade+(n+1)*rise
    steps.push(add(0,-(hi+lo)/2,(grade-.3+y)/2,7.92,y-grade+.3,hi-lo,plinth))
    add(0,-hi+.028,y+.003,7.91,.006,.054,slate)
  }
  for(const k of signs){
    for(const p of steps){
      const y=p.y+p.h/2+.32
      wall(k*4.16,-p.z,.4,p.t,y-grade+.4,slate,grade-.4)
      add(k*4.16,-p.z,y,.45,.07,p.t,plinth)
    }
    // Office windows W106 and W007 flank the recessed portico.
    wall(k*3.32,.06,1.44,.32,9.9,lime,grade-.35)
    wall(k*6.15,.06,1.42,.32,9.9,lime,grade-.35)
    wall(k*4.74,.06,1.4,.32,1-grade,plinth,grade-.35)
    wall(k*4.74,.06,1.4,.32,4.38,lime,3)
    add(k*4.74,.06,1.825,1.4,2.35,.045,'glass',true)
    for(const u of [-.68,0,.68])add(k*4.74+u,.01,1.825,.06,2.35,.15,oak)
    for(const y of [.66,2.05,2.99])add(k*4.74,.01,y,1.42,.065,.15,oak)
    wall(k*2.72,2.05,.25,3.85,7.1,lime,porch)
    wall(k*2.18,.43,.76,.76,.55,plinth,porch)
    blocks.push({x:k*2.18,z:-.43,w:.72,t:.72,y:3.185,h:5.57})
    wall(k*2.18,.43,.66,.66,.29,chalk,5.97)
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6
      add(k*2.18+.328*Math.cos(a),.43+.328*Math.sin(a),3.185,.07,5.57,.07,chalk)
    }
    for(const y of [.37,.49,5.86,6])add(k*2.18,.43,y,.81,.13,.81,lime)
  }
  add(0,1.84,porch-.24,5.2,.48,3.68,plinth)
  for(let i=0;i<8;i++)for(let j=0;j<6;j++)
    add((i-3.5)*.65,(j+.5)*3.68/6,porch+.006,.638,.012,.6,(i+j)%2?'#d3c9b9':'#ccc1b2')
  wall(0,1.86,5.2,3.72,.24,lime,6.63)
  wall(0,.05,5.2,.86,1.21,lime,6.17)
  for(const [y,h,w] of [[7.39,.24,14.06],[7.61,.12,14.34],[7.82,.31,13.8],[8.04,.16,14.2]])
    add(0,.02,y,w,h,.77,chalk)
  wall(0,.07,13.72,.38,1.38,lime,8.12)
  for(let i=-11;i<=11;i++)add(i*.55,-.38,7.14,.29,.25,.19,plinth)
  // Two 3 m high double door openings. Fixed shoulders extend through the
  // full wall depth so closed offices cannot be entered along a return.
  for(const d of [entry,inner]){
    const t=d===entry?.78:1.06
    for(const k of signs){
      wall(k*(6.42+width)/2,d,6.42-width,t,6.15)
      for(const f of signs)add(k*(width+.05),d+f*t/2,1.53,.105,3.06,.09,oak)
    }
    wall(0,d,2*width,t,3.15,lime,3)
    add(0,d,3.03,2*width,.06,t+.02,oak)
  }
  add(0,entry-.195,porch-.12,5.2,.24,.39,plinth)
  wall(-3.25,5.875,.26,2.83,6.15)
  wall(6.27,5.875,.26,2.83,6.15)
  wall(0,5.875,12.6,2.83,.2,chalk,6.15)
  wall(2.72,6.48,.61,1.62,1.02,oak)
  const counter=wall(2.72,6.48,.71,1.62,.09,plinth,1.02)
  // B.02 room 108. The destination is in the foyer, clear of the
  // counter edge, staff side, and both front door sweeps.
  features.push({id:id+'-reception',kind:'service',x:counter.x-counter.w/2-.75,
    z:counter.z,get name(){return t('izisang.reception','Reception')},to:[],estimated:true})
  for(let i=0;i<14;i++)add(2.408,5.75+i*.111,.48,.025,.87,.035,'#986844')
  // Timber floors and the doorway reveals share the ground datum.
  for(const r of rooms){
    const x=r.x+r.w/2,d=-r.z-r.d/2
    add(x,d,-.14,r.w,.28,r.d,'#8e6346')
    const n=Math.ceil(r.d/.22)
    for(let i=0;i<n;i++)add(x,d-r.d/2+(i+.5)*r.d/n,.003,r.w,.006,r.d/n-.006,
      ['#ad7753','#bc8961','#b7815c','#ab7856'][i%4])
  }
  // Close the boundary of this partial visit at the real cross-doors.
  wall(0,16.315,22.6,.27,8.6)
  wall(0,16.485,20.49,.07,8.6)
  for(const k of signs){
    // The paired sides of the pocket below replace the old end cap.
    wall(k*8.86,8.18,4.88,.34,8.6)
    wall(k*3.21,8.18,6.42,.34,2.45,lime,6.15)
    add(k*.55,16.165,1.5,1.09,3,.05,oak)
    for(const d of [8.39,16.14])for(const h of [.13,4.52,5.55]){
      const half=d<10&&h<3?1.08:0
      add(k*(11.3+half)/2,d,h,11.3-half,.14,.09,h<1?oak:chalk)
    }
    // Closed framed works stand off the plaster. No invented external view.
    for(let n=0;n<4;n++){
      const x=k*(2.52+n*2.36),h=[1.24,1.76,1.06,1.61][n]
      for(const f of signs){
        const d=12.265+f*3.84
        add(x,d,1.72,1.63,h,.09,oak)
        add(x,d-f*.05,1.72,1.49,h-.14,.025,lime)
        for(let j=0;j<4;j++)add(x+(j-1.5)*.33,d-f*.071,1.72,.33,h-.32,.02,
          ['#a84431','#c7974f','#456362','#3d3646','#e2cb9a'][(n+j+(f+k+2))%5])
        add(x+.96,d,1.31,.18,.11,.05,chalk)
      }
    }
    const seat=wall(5.9*k,12.27,2.5,.57,.1,oak,.37)
    seats.push(seat)
    for(const t of signs)wall(5.9*k+t*.93,12.27,.12,.5,.37,iron)
    for(const x of [2,6,10]){
      add(x*k,12.265,7.435,.06,2.33,.06,iron)
      add(x*k,12.265,6.27,.08,.08,6.3,iron)
      for(const d of [9.4,15.1]){
        add(x*k,d,6.12,.23,.26,.23,iron)
        add(x*k,d,5.976,.2,.035,.2,LANTERN)
        lights.push([x*k,5.85,-d])
      }
    }
  }
  // Coved section rising to the 8.6 m crown.
  for(let i=0;i<31;i++){
    const t=(i+.5)/31*2-1,h=5.67+2.93*Math.sqrt(1-t*t)
    add(0,12.265+t*7.83/2,(8.79+h)/2,22.6,8.79-h,7.83/31,chalk)
  }
  for(const d of [1.98,5.91]){
    add(0,d,d<3?5.48:5.28,.05,d<3?2.3:1.74,.05,iron)
    add(0,d,4.36,.52,.22,.52,brass)
    add(0,d,4.23,.45,.05,.45,LANTERN)
    lights.push([0,4.12,-d])
  }
  // Side rooms share the central gallery timber datum. Each pair slides
  // into a recess between two real cheek walls. Close the far cross-doors.
  for(const {side:k,thick,span} of wings){
    const start=11.3+thick,mid=start+span/2,out=start+span
    const centre=(near+far)/2
    for(const [a,b] of [[near,cross-width],[cross+width,far]]){
      const cheek=(thick-.14)/2
      for(const x of [11.3+cheek/2,start-cheek/2])
        wall(k*x,(a+b)/2,cheek,b-a,7)
    }
    wall(k*(11.3+thick/2),cross,thick,2*width,7-2.85,lime,2.85)
    wall(k*(11.3+thick/2),centre,thick,far-near,1.6,lime,7)
    if(k<0)wall(k*(out+.15),centre,.3,far-near,7)
    else{
      wall(d105,centre,.9,far-near,7-4.6,lime,4.6)
      wall(d105,cross,.9,width*2,4.6-2.85,lime,2.85)
      for(const [lo,hi] of [[cross-3.925,cross-width],[cross+width,far]]){
        for(const f of signs)wall(d105+f*.26,(lo+hi)/2,.38,hi-lo,4.6)
        wall(d105,lo<cross?lo+.07:hi-.07,.14,.14,2.85)
      }
    }
    for(const f of signs){
      const face=f<0?near:far
      if(f<0){
        wall(k*(mid-thick/2),face+f*.15,span+thick,.3,7)
        add(k*mid,face-f*.04,.09,span,.18,.08,oak)
      }
      add(k*mid,face-f*.055,4.72,span,.14,.11,chalk)
      if(k<0)add(k*(out-.026),cross+f*.43,1.425,.052,2.85,.85,oak)
      // D126 and D106 now use moving leaves.
      // Framed colour studies behind shallow glazing on the front wall.
      for(const j of [0,1]){
        const x=k*mid+f*(.94+j*1.8)
        wall(x,near+.075,1.42,.15,1.68,oak,.95)
        add(x,near+.154,1.79,1.32,1.58,.009,chalk)
        for(let n=0;n<5;n++)add(x+(n-2)*.23,near+.164,1.79,.22,1.34,.009,
          ['#b66540','#246469','#c9b278','#45384a','#e7d3ac'][(n+j+(k+f+2))%5])
        add(x,near+.18,1.79,1.3,1.56,.012,'glass',true)
      }
      const x=k*mid+f*2.2
      add(x,centre,5.08,.065,.08,5.7,iron)
      for(const d of [centre-2.58,centre+2.58]){
        add(x,d,5.93,.04,1.7,.04,iron)
        add(x,d,4.96,.28,.17,.28,iron)
        add(x,d,4.855,.24,.04,.24,LANTERN)
        lights.push([x,4.76,-d])
      }
    }
    // Stepped plaster coves end at the seven metre dome crown.
    for(let j=0;j<27;j++){
      const u=(j+.5)/27*2-1,y=5.52+1.48*Math.sqrt(1-u*u)
      add(k*mid,centre+u*(far-near)/2,(7.19+y)/2,span,7.19-y,(far-near)/27,chalk)
    }
  }
  // One continuous board floor through the reveal. Separate wall skins
  // stop either side of the sliding panels and the recessed pulls.
  const galleryLamp=lights.length
  for(const {axis,back,key} of bays){
  wall(axis,(far+begin)/2,2*halfBay,begin-far,3.75,lime,2.85)
  for(const k of signs){
    const run=halfBay-width,x=axis+k*(width+run/2)
    // B.02: panel line 0.40 into the 1.05 reveal, not centred.
    wall(x,(far+sill-.07)/2,run,sill-.07-far,2.85)
    wall(x,(begin+sill+.07)/2,run,begin-sill-.07,2.85)
    wall(axis+k*1.96,sill,.16,.14,2.85)
    add(x,begin+.035,.085,run,.17,.07,oak)
    const edge=axis+k*halfBay
    wall(edge+k*.14,(begin+back)/2,.28,back-begin,6.6)
    // Shared Sky installation photo: recessed grey hanging field,
    // stepped white dado, top mouldings and square pier plinths.
    if(key==='121'){
      const z=(begin+back)/2
      add(edge-k*.009,z,1.78,.018,2.68,back-begin,'#696674')
      for(const [y,h,t] of [[.15,.3,.12],[.37,.14,.085],[.47,.06,.13],
        [3.14,.08,.08],[3.65,.09,.12],[3.74,.09,.16],[3.86,.15,.2]])
        add(edge-k*t/2,z,y,t,h,back-begin,chalk)
    }else add(edge-k*.03,(begin+back)/2,.09,.06,.18,back-begin,oak)
    const col=axis+k*1.49
    for(const d of [begin+6,back-6]){
      wall(col,d,.39,.78,4)
      wall(col,d,.56,.94,.19,plinth)
      if(key==='121'){
        for(const [y,h,w] of [[.26,.14,.515],[.59,.52,.47],[.88,.06,.535],[.96,.1,.49],[3.73,.08,.49]])
          wall(col,d,w,.78+w-.39,h,chalk,y-h/2)
      }
      add(col,d,3.89,.55,.98,.22,chalk)
    }
    add(col,(begin+back)/2,4.3,.39,.6,back-begin,chalk)
    // Barrel-profile plaster returns outside the central flat ceiling.
    const span=halfBay-1.685
    for(let i=0;i<32;i++){
      const f=(i+.5)/32,under=4.6+2*Math.sqrt(4*f*(1-f))
      add(axis+k*(1.685+f*span),(begin+back)/2,(6.8+under)/2,
        span/32,6.8-under,back-begin,chalk)
    }
    const rail=axis+k*3.8
    add(rail,(begin+back)/2,3.92,.055,.08,15,iron)
    for(const d of [begin+3.4,begin+9.35,back-3.4]){
      add(rail,d,5.23,.034,2.54,.034,iron)
      add(rail,d,3.79,.32,.18,.32,iron)
      add(rail,d,3.68,.285,.04,.285,LANTERN)
      lights.push([rail,3.61,-d])
    }
    for(let j=0;j<5;j++){
      const d=begin+2.55+j*3.4
      wall(edge-k*.06,d,.12,1.94,1.48,oak,.96)
      add(edge-k*.126,d,1.7,.012,1.36,1.82,chalk)
      // Original colour studies, no claim of a specific exhibition.
      for(let n=0;n<4;n++)add(edge-k*.14,d+(n-1.5)*.39,1.7,.012,1.11,.382,
        ['#843e35','#c59965','#204a49','#424255','#d9bd99'][(n+j+(key==='121'?2:0))%5])
      add(edge-k*.162,d,1.7,.012,1.29,1.76,'glass',true)
    }
    const bx=axis+k*3.59,bd=begin+9.35
    seats.push(wall(bx,bd,2.5,.57,.1,oak,.37))
    for(const f of signs)wall(bx+f*.93,bd,.12,.5,.37,iron)
  }
  for(const d of [begin+6,back-6])add(axis,d,4.3,2.59,.6,.78,chalk)
  add(axis,(begin+back)/2,5.7,3.37,2.2,back-begin,chalk)
  add(axis,(far+begin)/2,6.7,2*halfBay,.2,begin-far,chalk)
  wall(axis,back+.15,2*halfBay,.3,6.6)
  for(const k of signs)add(axis+k*.425,back-.05,1.425,.84,2.85,.1,oak)
  }
  // Keep D101 closed at the end of the documented visit. The two
  // rounded ends have no windows. Use the same facets for map and solids.
  wall(ovalEnd+.14,cross,.28,7.85,4.6)
  add(ovalAxis,cross,4.70,3.325,.20,7.85,chalk)
  add(d105,(near+cross-3.925)/2,4.70,.90,.20,near-cross+3.925,chalk)
  const ovalLamp=lights.length
  for(const k of signs){
    add(ovalEnd-.043,cross+k*.42,1.425,.086,2.85,.838,oak)
    const count=40,step=3.325/count
    for(let j=0;j<count;j++){
      const x=ovalStart+(j+.5)*step
      // Returns step in around a 2.42 m diameter curved recess.
      const u=Math.min(1,Math.abs(x-ovalAxis)/1.21)
      const inset=1.21*(1-Math.sqrt(1-u*u))
      const d=cross+k*(3.925-inset/2)
      wall(x,d+k*.07,step,inset+.14,4.6,lime)
      const face=cross+k*(3.925-inset)
      add(x,face-k*.018,.085,step,.17,.036,oak)
      add(x,face-k*.045,3.91,step,.14,.09,chalk)
      add(x,face-k*.035,3.991,step,.022,.05,LANTERN)
    }
    lights.push([ovalAxis,4.08,-cross-k*3.45])
  }
  // Use the same backless seats for both map scales and the sit action.
  for(const seat of seats)plan.furniture.push([seat.x,seat.z,seat.w,seat.t])
  const groundBlocks=blocks.filter(p=>p.y-p.h/2<1.95)
  const obstacles=[]
  for(const p of groundBlocks)for(const r of rooms){
    const x0=Math.max(p.x-p.w/2,r.x),x1=Math.min(p.x+p.w/2,r.x+r.w)
    const z0=Math.max(p.z-p.t/2,r.z),z1=Math.min(p.z+p.t/2,r.z+r.d)
    if(x1<x0-.0001||z1<z0-.0001)continue
    // A wall flush against the outside of a slab has only an edge in
    // common. Ink that edge inside the plan without obstructing the room.
    const edgeX=x1-x0<.001,edgeZ=z1-z0<.001
    if(edgeX&&edgeZ)continue
    const a=edgeX?Math.max(r.x,x0-.04):x0,b=edgeX?Math.min(r.x+r.w,x1+.04):x1
    const u=edgeZ?Math.max(r.z,z0-.04):z0,v=edgeZ?Math.min(r.z+r.d,z1+.04):z1
    const points=[[a,u],[b,u],[b,v],[a,v]]
    if(!seats.includes(p))plan.footprints.push({kind:p.h>2?'partition':'furniture',points})
    if(edgeX||edgeZ)continue
    obstacles.push([(x0+x1)/2,p.y-p.h/2,(z0+z1)/2,x1-x0,p.h,z1-z0])
  }
  const fixed=obstacles.length
  const leaves=[entry,inner].flatMap(d=>signs.map(k=>({
    d,k,pivot:k*width,x:k*width/2,z:-d,w:width,t:.204,h:3,r:0,open:0
  })))
  for(const {side,thick} of wings)for(const k of signs){
    const pivot=side*(11.3+thick/2)
    leaves.push({slide:true,k,d:cross,pivot,x:pivot,z:-cross+k*width/2,
      w:width,t:.08,h:2.85,r:-Math.PI/2,open:0})
  }
  for(const {axis} of bays)for(const k of signs)leaves.push({slide:true,transverse:true,k,d:sill,pivot:axis,
    x:axis+k*width/2,z:-sill,w:width,t:.08,h:2.85,r:0,open:0})
  for(const k of signs)leaves.push({slide:true,k,d:cross,pivot:d105,x:d105,
    z:-cross+k*width/2,w:width,t:.08,h:2.85,r:-Math.PI/2,open:0})
  function project(){
    obstacles.length=fixed
    for(const p of leaves){
      const a=Math.cos(p.r),b=Math.sin(p.r),n=p.open>0&&p.open<1?5:1
      for(let i=0;i<n;i++){
        const u=((i+.5)/n-.5)*width
        obstacles.push([p.x+a*u,0,p.z-b*u,Math.abs(a)*width/n+Math.abs(b)*p.t,p.h,
          Math.abs(b)*width/n+Math.abs(a)*p.t])
      }
    }
  }
  project()
  function reviewObstacles(){
    if(!leaves.every(l=>l.hit&&l.group))return obstacles
    return obstacles.slice(0,fixed).concat(leaves.map(l=>l.transverse?
      [l.pivot+l.k*1.5*width,0,-sill,width,l.h,l.t]:l.slide?
      [l.pivot,0,-cross+l.k*1.5*width,l.t,l.h,width]:[l.pivot,0,-l.d+width/2,l.t,l.h,width]))
  }
  let terrain,floor,origin,mount,last=0
  // Outward swing. In hinge coordinates the leaf turns from +u to +v.
  // Test the whole pending sector, including the pull envelope.
  function swingClear(l,x,z,from,to){
    const u=l.k*(l.pivot-x),v=z+l.d
    const radius=(G.player?.shape?.r??.4)+l.t/2+.004
    const a=Math.min(from,to),b=Math.max(from,to)
    const phi=Math.max(a,Math.min(b,Math.atan2(v,u)))
    for(const t of [a,b,phi]){
      const C=Math.cos(t),S=Math.sin(t)
      const q=Math.max(0,Math.min(width,u*C+v*S))
      if(Math.hypot(u-q*C,v-q*S)<radius)return false
    }
    return true
  }
  function update(){
    const p=G.player?.pos
    if(!origin||!p)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z),y=p.y-origin.y-floor
    if(y>-.55&&y<5.85&&z<0&&paved(x,z))G.env.indoors=true
    const now=performance.now()
    if(now-last<5)return
    const amount=Math.min(.09,(now-last)/1000)*3.7
    last=now
    let changed=false
    for(const l of leaves){
      const nearDoor=l.transverse?Math.abs(x-l.pivot)<1.9&&Math.abs(z+sill)<3:l.slide?Math.abs(x-l.pivot)<3&&Math.abs(z+cross)<1.75:
        Math.abs(x)<2.4&&Math.abs(z+l.d)<3.25
      const target=nearDoor&&Math.abs(y)<2.8?1:0
      if(target===l.open)continue
      if(!l.slide&&y> -1.85&&y<l.h&&!swingClear(l,x,z,Math.abs(l.r),target*Math.PI/2))continue
      changed=true
      l.open+=Math.max(-amount,Math.min(amount,target-l.open))
      const travel=l.open*l.open*(3-2*l.open)
      if(l.transverse){
        l.x=l.pivot+l.k*width*(.5+travel)
        if(l.group)l.group.position.x=l.x+l.k*width/2
      }else if(l.slide){
        l.z=-cross+l.k*width*(.5+travel)
        if(l.group)l.group.position.z=l.z+l.k*width/2
      }else{
        l.r=l.k*Math.PI*.5*travel
        l.x=l.pivot-l.k*width/2*Math.cos(l.r)
        l.z=-l.d+l.k*width/2*Math.sin(l.r)
        if(l.group)l.group.rotation.y=l.r
      }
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
  function paving(x,z){
    const [u,v]=world(x,z)
    const weight=Math.min(1,(end-z)/2,(courtHalf-Math.abs(x))/1.8)
    const ground=terrain(u,v)
    return ground+(floor+grade-ground)*weight+.016*Math.max(0,weight)
  }
  function datum(ground){
    const [u,v]=world(0,foot)
    let y=ground(u,v)+.045-grade
    for(const r of rooms)for(let a=0;a<=4;a++)for(let n=0;n<=3;n++)
      y=Math.max(y,ground(...world(r.x+r.w*a/4,r.z+r.d*n/3))+.09)
    return y
  }
  return {id,door,paved,entryId:id+'-main',approach:16.07,pitch:-.1,
    wall(){},roof(){return false},splitContact:i=>i===front,
    components:[{id:'office',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'pendant-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'G',color:'#ffe6bf',control:'always',groupId:id}}))],
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>40||z>15||z< -75)return false
      update()
      if(groundBlocks.some(p=>contact(p,x,z))||leaves.some(p=>contact(p,x,z)))return true
      if(paved(x,z))return false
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
      if(!paved(x,z))return
      update()
      if(z<=-entry)return floor
      if(z<=0)return floor+porch
      if(z<=foot&&Math.abs(x)<=3.96){
        const n=edges.findIndex(edge=>edge<z)
        return floor+grade+n*rise
      }
      return paving(x,z)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),r=locate(x,z),feet=y+terrain(dx,dz)-floor
      if(!r||z>=-entry||feet<-.55||feet>5.8)return
      return {name,plans,id:'G',room:r.name,x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid,parent}){
      mount=parent
      terrain=ground
      floor=datum(ground)
      origin=offset
      if(!store)return
      const pos=G.player?.pos
      for(const l of leaves){
        l.group=l.hit=null
        if(l.transverse||!pos)continue
        const [u,v]=local(pos.x-offset.x,pos.z-offset.z)
        const y=pos.y-offset.y-floor
        if(y< -1.85||y>=l.h)continue
        if(l.slide){
          if(Math.abs(u-l.pivot)<3&&Math.abs(v+cross)<1.75){
            l.open=1
            l.z=-cross+l.k*width*1.5
          }
        }else if(Math.abs(u)<2.4&&Math.abs(v+l.d)<3.25){
          const right=Math.PI/2
          if(swingClear(l,u,v,right,right))l.open=1
          else if(!swingClear(l,u,v,Math.abs(l.r),Math.abs(l.r))&&swingClear(l,u,v,0,0))l.open=0
          l.r=l.k*right*l.open*l.open*(3-2*l.open)
          l.x=l.pivot-l.k*width/2*Math.cos(l.r)
          l.z=-l.d+l.k*width/2*Math.sin(l.r)
        }
      }
      for(const l of leaves)if(l.transverse){
        l.group=l.hit=null
        if(pos){
          const [u,v]=local(pos.x-offset.x,pos.z-offset.z)
          if(Math.abs(u-l.pivot)<1.9&&Math.abs(v+sill)<3&&Math.abs(pos.y-offset.y-floor)<2.8)
            l.open=1
        }
        l.x=l.pivot+l.k*width*(.5+l.open*l.open*(3-2*l.open))
      }
      project()
      for(const p of [...blocks,...steps]){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y,stair=steps.includes(p)
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle,y-p.h/2,y+p.h/2,
          stair?'smooth':'wall',stair?{noGrip:true,stair:true}:null))
      }
      for(const l of leaves){
        const [x,z]=world(l.x,l.z),y=offset.y+floor
        const body=solid(x+offset.x,z+offset.z,width/2,l.t/2,angle+l.r,y,y+l.h,'smooth',
          {sweepRadius:1.7,noGrip:true})
        const registered=store.add(body)
        l.hit=registered&&Number.isFinite(registered.x)?registered:body
      }
    },
    drawElevation(b,{i,box,quad,T,parent,base:groundBase}){
      if(i!==front)return false
      const mounted=mount===parent&&floor!=null
      const base=mounted?floor:groundBase-grade
      b.doors.push({...door,y:base})
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle,p.color)
      }
      if(mounted){
        const pt=(x,z)=>{
          const [u,v]=world(x,z)
          return [u,paving(x,z),v]
        }
        // Abut the lowest riser and both cheeks. Taper the perimeter to
        // the actual garden path rather than adding a raised apron lip.
        for(const [left,right,start] of [[-courtHalf,-4.36,0],[-4.36,4.36,foot],[4.36,courtHalf,0]]){
          const nx=Math.ceil((right-left)/.8),nz=Math.ceil((end-start)/.42)
          for(let j=0;j<nz;j++)for(let n=0;n<nx;n++){
            const a=left+(right-left)*n/nx,u=left+(right-left)*(n+1)/nx
            const v=start+(end-start)*j/nz,w=start+(end-start)*(j+1)/nz
            quad(pt(a,v),pt(a,w),pt(u,w),pt(u,v),['#a96650','#ad7056','#aa6951'][(n+2*j)%3])
          }
        }
      }
      if(mounted&&origin)for(const p of seats){
        const [x,z]=world(p.x,p.z)
        for(const side of signs){
          const matrix=new T.Matrix4().makeRotationY(angle+(side>0?0:Math.PI))
            .scale(new T.Vector3(p.w/2.78,(p.y+p.h/2)/.52,1)).setPosition(x,base,z)
          addBench(parent,matrix,origin,{get inside(){
            const pos=G.player?.pos
            if(!pos||Math.abs(pos.y-origin.y-base)>.14)return false
            const [u,v]=local(pos.x-origin.x,pos.z-origin.z)
            if(Math.abs(u-p.x)>p.w/2-.29+.001||locate(u,v)?.id!==locate(p.x,p.z)?.id)return false
            const reach=(v-p.z)*side
            if(G.player.seat?.bench&&Math.abs(reach)<.2)
              return Math.cos(G.player.seat.yaw-angle)*side>0
            return reach>=.58&&reach<=1.25
          }})
        }
      }
      const root=new T.Group()
      const [u,v]=world(0,0)
      root.position.set(u,base,v)
      root.rotation.y=angle
      parent.add(root)
      if(mounted){
        const covers=G.sys.rainCovers??=new Map()
        covers.set(root,[...rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,
          bottom:-.2,top:r.id==='104'?4.8:(r.id==='124'||r.id==='121')?6.8:r.id==='112'?8.79:wings.some(a=>a.key===r.id)?7.19:6.35})),
          {x:0,z:-entry/2,w:5.2,t:entry,bottom:-.32,top:6.63}])
        parent.addEventListener('removed',function release(){
          parent.removeEventListener('removed',release)
          covers.delete(root)
          for(const child of root.children)if(child.isLight)child.dispose?.()
        })
      }
      const unit=new T.BoxGeometry(),column=new T.CylinderGeometry(.31,.35,5.57,24)
      const paint=new T.MeshStandardMaterial({color:lime})
      const wood=new T.MeshStandardMaterial({color:oak})
      const inset=new T.MeshStandardMaterial({color:0x865739})
      const metal=new T.MeshStandardMaterial({color:brass,roughness:.34,metalness:.58})
      const glass=new T.MeshStandardMaterial({color:0x819899,transparent:true,side:T.DoubleSide,opacity:.31,depthWrite:false})
      for(const k of signs){
        const shaft=new T.Mesh(column,paint)
        shaft.position.set(k*2.18,3.185,-.43)
        root.add(shaft)
      }
      // Each closed pane has two interfaces. Combined normal opacity
      // is about .52. Preserve the narrow contact on the same centreline.
      glass.forceSinglePass=true
      for(const p of panes){
        const pane=new T.Mesh(unit,glass)
        pane.position.set(p.x,p.y,p.z)
        pane.scale.set(p.w,p.h,p.t)
        pane.userData.lightSource=false
        pane.userData.glass=true
        root.add(pane)
      }
      for(const l of leaves){
        const group=new T.Group()
        if(mounted)l.group=group
        group.position.set(l.transverse?l.x+l.k*width/2:l.pivot,0,l.slide&&!l.transverse?l.z+l.k*width/2:-l.d)
        group.rotation.y=l.r
        root.add(group)
        function panel(u,y,z,w,h,t,material){
          const part=new T.Mesh(unit,material)
          part.position.set(-l.k*u,y,z)
          part.scale.set(w,h,t)
          group.add(part)
        }
        panel(width/2,l.h/2,0,width,l.h,.06,wood)
        for(const f of signs){
          for(const h of [.48,1.5,2.52])panel(width/2,h*l.h/3,.035*f,.6,.75,.01,inset)
          panel(l.slide?.1:.727,1.14,(l.slide?.036:.068)*f,.035,.39,l.slide?.008:.068,metal)
        }
      }
      for(const i of [2,9,12,13,14,17,18,21,galleryLamp+1,galleryLamp+4,galleryLamp+7,galleryLamp+10,ovalLamp,ovalLamp+1]){
        const light=new T.PointLight(0xffe5bf,34,10,2)
        light.position.set(...lights[i])
        root.add(light)
      }
      // Keep the leaf transform live in both directions after remount.
      if(mounted)root.children[0].onBeforeRender=update
      root.children[0].addEventListener('dispose',()=>{
        for(const m of [unit,column,paint,wood,inset,metal,glass])m.dispose()
      })
      return true
    }
  }
}
