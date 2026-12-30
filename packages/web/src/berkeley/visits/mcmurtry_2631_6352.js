// map-ref: Q60741123-court
// McMurtry, 355 Roth Way. Partial B–3, 2026-12-29.
// https://maps.stanford.edu/ada/pdf/ADAMAP07-090.pdf p1 garage / court / Cantor
// https://maps.stanford.edu/ada/building-ada.cfm?FACIL_ID=07-090
// https://library.stanford.edu/library-accessibility Bowes on 2, passenger lift.
// https://dsrny.com/project/mcmurtry-art-and-art-history-building
// 2015 project, westward court, reflected library glazing and open central void.
// https://peregrine-nation.com/2016/05/18/stanford-art-buildings/
// DSCF0985 east apron, 1052 opposed stairs, 1060 flight, 1044 side recess.
// OSM r8530450 v2 outer 493811441, inner 616870189. No tagged outer door.
// OpenFreeMap 20261220 merged polygon 31263520, footway local (53,46.8)
// to (-4.5,44.3). Overture 20261216 0a5f5fe6-ad78-44b0-8ee7-171bdf1781c6
// no parts, one hole, ML 8.70 m not surveyed. Preserve both rings.
// No dimensioned floor sheet found. Estimated stair registration, rises,
// widths, alcove, colours, furniture, lights, grades and roof height.
// Bowes F2 desk, north stacks and study rooms. Southeast lift, B–3 south wing
// and open roof garden. North rooms and faculty 3R at garden height inferred. Door mechanism and fit-out estimated.
// https://news.stanford.edu/stories/2016/06/stroll-bowes-art-architecture-library
// https://library.stanford.edu/libraries/bowes-art-architecture-library
import {installLifts,liftMounts} from '../libraryLifts.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'
const id='Q60741123',name='McMurtry Building',H=5.12
const oak='#ac754c',gold='#d5a556',steel='#423e3b',tile='#c5bcb0',white='#eee7d7'
export function apply(data,frame,key,i,j){
  if(i!==2631||j!==6352)return
  const [X,Z]=frame.position(37.43299274,-122.17188478)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)continue
    if(b.rim?.length!==2||Math.hypot(b.x-X,b.z-Z)>65)continue
    const [outer,hole]=b.rim
    const k=outer.findIndex(([x,z])=>Math.hypot(x-X,z-Z)<1.2)
    if(k<0)continue
    const [u,v]=outer[k],[a,d]=outer[(k+1)%outer.length]
    if(Math.abs(a-u-41.25)>1.2||Math.abs(d-v-10.9)>1.2)continue
    const yaw=Math.atan2(v-d,a-u),c=Math.cos(yaw),s=Math.sin(yaw)
    const world=(x,z)=>[u+c*x+s*z,v-s*x+c*z]
    const local=(x,z)=>[(x-u)*c-(z-v)*s,(x-u)*s+(z-v)*c]
    const [r,h]=b.rim.map(r=>r.map(p=>local(...p)))
    const has=(r,x,z)=>r.some(([a,b])=>Math.hypot(a-x,b-z)<1.1)
    if(!has(r,49.2,56.6)||!has(r,8.4,78.2)||!has(h,18.5,36.8)||!has(h,29.6,41.7))continue
    const east=(k+2)%r.length,west=(k+12)%r.length
    if(r.length!==14||!has([r[west]],5.2,53.1))continue
    if(!has(h,21.68,32.03)||!has(h,26.27,30.82))continue
    const art=court(world,local,yaw,r,h,east,west)
    Object.assign(b,handmade,{name,kind:'university',campusArt:art,anchor:art.door,
      height:15.4,levels:3,shape:'flat',pitched:false,unknown:false,colour:gold,tile:'#948778'})
    return
  }
}
function court(world,local,yaw,r,h,east,west){
  const edge=(i,z)=>{
    const [x,a]=r[i],[u,b]=r[(i+1)%r.length]
    return x+(u-x)*(z-a)/(b-a)
  }
  // The two short reveals sit just inside the diagonal envelope.
  // Use the deck axis through each reveal rather than the footway tangent.
  const portal=i=>i===east?46:5.05
  function entrance(i,primary){
    const [x,b]=world(portal(i),45.5)
    return {x,z:b,normal:yaw+(primary?Math.PI/2:-Math.PI/2),primary,length:6.8,thresholdDepth:0}
  }
  const door=entrance(east,true),back=entrance(west,false)
  const blocks=[],boxes=[],windows=[],benches=[],lamps=[[35,46],[14,47],[12.5,31]]
  const add=(x,z,y,w,t,height,color,solid=true,spin=0)=>{
    const p={x,z,y,w,t,height,color,spin}
    ;(color==='glass'?windows:boxes).push(p)
    if(solid)blocks.push(p)
  }
  function line([x,z],[a,b],y,height,t,color,solid=true){
    add((x+a)/2,(z+b)/2,y,Math.hypot(a-x,b-z),t,height,color,solid,Math.atan2(z-b,a-x))
  }
  const A=11,B=14.2,foot=42,top=30.8,L=17.3
  const stair=(x,z)=>x>=A&&x<=B&&z>=top&&z<=foot
  const landing=(x,z)=>x>=A&&x<=L&&z>=27&&z<=(x<=B?top:31.8)
  function step(z){
    const d=foot-z
    return .16*(d<4.8?1+Math.floor(d/.3):d<6.4?16:Math.min(32,17+Math.floor((d-6.4)/.3)))
  }
  // Follow the surveyed north glazing, keeping the slab hole untouched.
  const north=h.reduce((a,b)=>b[1]<a[1]?b:a)
  const corner=h.find(([x,z])=>Math.hypot(x-21.68,z-32.03)<1.1)
  const library=[[L,27],[north[0],27],north,corner,[L,31.8]]
  // Opposing flight seen across the oculus in DSCF1052. Suspend
  // its upper half above the through path to keep both entrances clear.
  const eastFoot=33.3,eastTop=44.5
  const slot=[[34,eastFoot],[37.2,eastFoot],[37.2,eastTop],[34,eastTop]]
  const eastStair=(x,z)=>x>=34&&x<=37.2&&z>=eastFoot&&z<=eastTop
  const elbow=h.find(([x,z])=>Math.hypot(x-29.66,z-41.64)<1.1)
  const gallery=[[north[0],27],[40,27],[40,53],[30.1,53],[30.1,42],elbow,north]
  const onTwo=()=>offset&&G.player?.pos?.y>floor+offset.y+H/2
  function level(x,z,relative=feet()){
    if(inWing(x,z))return wingLevel(x,z,relative)
    if(northZone(x,z)||relative< -H/2&&belowCourt(x,z))return byHeight(relative).y
    if(relative>H*1.5)return inGarden(x,z)?roofY:undefined
    if(relative< -H/2)return
    const upperFloor=relative>H/2
    if(eastStair(x,z))return !upperFloor&&z>=39.7?0:step(foot-(z-eastFoot))
    if(upperFloor&&inside(x,z,gallery))return H
    if(upperFloor&&(inside(x,z,library)||x>=7&&x<=40&&z>=4&&z<=27.01))return H
    if(stair(x,z))return step(z)
    if(landing(x,z))return H
    if(z>=42&&z<=49&&x>=-4.5&&x<=53)return 0
    if(x>=7&&x<=40&&z>=27&&z<=53&&!(x>=A&&x<=B&&z<foot)&&!(x>B&&x<=L&&z<=31.8))return 0
  }
  const hall=[[7,27],[A,27],[A,foot],[B,foot],[B,31.8],[L,31.8],[L,27],[40,27],
    [40,42],[edge(east,42),42],[edge(east,49),49],[40,49],[40,53],[7,53],
    [7,49],[edge(west,49),49],[edge(west,42),42],[7,42]]
  const upper=[[A,27],[L,27],[L,31.8],[B,31.8],[B,top],[A,top]]
  function room(name,ring,kind='hall'){
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),x=Math.min(...xs),z=Math.min(...zs)
    return {name,x,z,w:Math.max(...xs)-x,d:Math.max(...zs)-z,kind,visitRings:[ring]}
  }
  const flight=room('West stair',[[A,top],[B,top],[B,foot],[A,foot]],'stairs')
  const source='https://maps.stanford.edu/ada/pdf/ADAMAP07-090.pdf'
  const plans=[hall,upper].map((ring,i)=>({
    id:String(i+1),floorLabel:'F'+(i+1),building:id,y:i*H,revision:9,estimated:true,partial:true,source,
    rooms:[room(i?'Bowes Library approach':'Courtyard',ring),flight],
    doors:[[12.6,i?top:foot,B-A,0]],features:[{kind:'stairs',id:id+'-west',connectionId:id+'-west',
      name:'West stair',x:12.6,z:i?top:foot,to:[i?'1':'2']}],windows:[],furniture:[],footprints:[]
  }))
  plans[1].rooms.push(room('Bowes Art & Architecture Library',library))
  plans[1].doors.push([L,29.4,0,2.2])
  plans[1].features.push({kind:'service',name:'Circulation and reference',x:19.6,z:28.8,to:[]})
  const eastRoom=room('Oculus gallery',gallery)
  eastRoom.visitRings.push(slot)
  plans[1].rooms.push(eastRoom)
  plans.forEach((plan,i)=>{
    plan.rooms.push(room('East stair',slot,'stairs'))
    const z=i?eastTop:eastFoot
    plan.doors.push([35.6,z,3.2,0])
    plan.features.push({kind:'stairs',id:id+'-east',connectionId:id+'-east',name:'East stair',x:35.6,z,to:[i?'1':'2']})
  })
  plans[1].doors.push([31.2,27,2.4,0])
  const exits=[]
  for(const i of [east,west]){
    const a=r[i],b=r[(i+1)%r.length],point=z=>[edge(i,z),z]
    const lo=a[1]<b[1]?a:b,hi=lo===a?b:a
    for(const [p,q] of [[lo,point(42)],[point(49),hi]]){
      line(p,q,2.4,4.8,.28,i===east?oak:gold)
      line(p,q,5.1,.6,.36,steel)
    }
    line(point(42),point(49),5.1,.6,.36,steel)
    line(lo,hi,10.4,10,.28,i===east?oak:gold)
    for(let z=lo[1]+.5;z<hi[1]-.5;z+=1.1)add(edge(i,z),z,10.4,.34,.024,10,steel,false)
    const x=portal(i),z=45.5
    for(const side of [-1,1])add(x,z+side*3.45,2.4,.16,.1,4.8,steel)
    add(x,z,4.71,.16,6.8,.18,oak)
    const entryId=id+(i===east?'-cantor':'-garage')
    exits.push({...(i===east?door:back),id:entryId})
    plans[0].doors.push([x,z,0,6.8])
    plans[0].features.push({id:entryId,kind:'exit',name:i===east?'Cantor path':'Garage path',publicEntry:true,outdoors:true,x,z,to:[]})
    const stop=i===east?40:7
    for(const t of [42,49])line(point(t),[stop,t],2.4,4.8,.15,oak)
  }
  // One deck from the east footway across the open court to the garage side.
  add(23.5,40,-.27,33,26,.54,tile)
  add(5,45.5,-.27,4,7,.54,tile)
  add(44.5,45.5,-.27,9,7,.54,tile)
  for(const x of [5,44.5])add(x,45.5,4.9,x===5?4:9,7,.2,oak)
  // Blend only the exposed ends of the footway into the streamed ground.
  const ramps=[[-4.5,3],[49,53]]
  function paving(x,z){
    const t=Math.max(0,(3-x)/7.5,(x-49)/4)
    return t&&terrain?floor+(terrain(...world(x,z))+.025-floor)*t:floor
  }
  for(let x=8;x<40;x++)add(x,40,.002,.012,26,.004,'#9c9488',false)
  for(let z=28;z<53;z++)add(23.5,z,.002,33,.012,.004,'#9c9488',false)
  for(const x of [7,40]){
    for(const [a,b] of [[27,42],[49,53]])add(x,(a+b)/2,2.4,.18,b-a,4.8,x===40?oak:gold)
  }
  // Recessed glazed frontage. Clear behind the panes to the return walls.
  for(const z of [27,53]){
    if(z===53){
      for(const [a,b] of [[7,32],[35,40]]){
        add((a+b)/2,z,2.4,b-a,.08,4.8,'glass')
        for(let j=a;j<b;j+=1.55)add(j,z,2.4,.075,.14,4.8,steel)
      }
      add(33.5,z,3.96,3,.14,1.68,oak)
      continue
    }
    for(const [a,b] of [[L,29.5],[32.5,40]]){
      add((a+b)/2,z,2.4,b-a,.05,4.8,'glass')
      for(let j=a;j<b;j+=1.55)add(j,z,2.4,.075,.14,4.8,steel)
    }
    add(31,z,3.95,3,.1,1.7,'glass')
    add((L+40)/2,z,3.4,40-L,.15,.1,steel,false)
  }
  add(12.15,27,2.4,10.3,.2,4.8,gold)
  for(const [x,z] of [[26,50.5],[31,50.5],[22,50.5]]){
    benches.push([x,z])
    add(x,z,.21,2.6,.68,.42,oak)
    for(let i=-3;i<=3;i++)add(x,z+i*.09,.437,2.6,.08,.034,'#cb935b',false)
    plans[0].furniture.push([x,z,2.6,.68])
  }
  // 16 + 16 risers around a 1.6 m rest. Full slot above both runs.
  for(let n=0;n<33;n++){
    const depth=n===16?1.6:.3
    const z=n===16?36.4:foot-.15-.3*n-(n>16?1.3:0)
    const y=step(z)
    add(12.6,z,y/2,3.2,depth,y,n===16?tile:'#72685e')
    add(12.6,z+depth/2-.026,y+.002,3.14,.05,.004,white,false)
    for(const x of [A,B]){
      add(x,z,y/2+.51,.1,depth,y+1.02,x===A?gold:oak)
      add(x,z,y+1.04,.15,depth,.07,steel,false)
    }
  }
  for(let n=0;n<33;n++){
    const depth=n===16?1.6:.3
    const run=n===16?5.6:.15+.3*n+(n>16?1.3:0)
    const z=eastFoot+run,y=step(foot-run),bottom=n<=16?0:y-.24
    add(35.6,z,(bottom+y)/2,3.2,depth,y-bottom,steel)
    add(35.6,z-depth/2+.025,y+.001,3.12,.05,.002,white,false)
    for(const x of [34,37.2]){
      add(x,z,(y+1.03+bottom)/2,.12,depth,y+1.03-bottom,oak)
      add(x,z,y+1.05,.14,depth,.06,steel,false)
    }
  }
  for(const x of [34,37.2]){
    add(x,38.9,H+.52,.07,11.2,1.04,'glass')
    add(x,38.9,H+1.06,.12,11.2,.06,steel)
  }
  add(35.6,eastFoot,H+.52,3.2,.08,1.04,'glass')
  add(35.6,eastFoot,H+1.06,3.2,.12,.06,steel)
  add(12.6,28.9,H/2,3.2,3.8,H,oak)
  add(15.75,29.4,H/2,3.1,4.8,H,oak)
  add(A,28.9,H+1.5,.12,3.8,3,gold)
  add(14.15,27,H+1.55,6.3,.16,3.1,steel)
  add(15.75,31.8,H+.54,3.1,.06,1.08,'glass')
  add(15.75,31.8,H+1.1,3.1,.1,.06,steel)
  const leaves=[],track=L+.15
  const slide=(sign,t)=>29.4+sign*(.55+1.15*t)
  for(const sign of [-1,1]){
    add(L,29.4+sign*1.75,H+1.55,.05,1.3,3.1,'glass')
    add(L,29.4+sign*1.14,H+1.55,.12,.08,3.1,steel)
    const z=slide(sign,0)
    leaves.push({sign,z,rect:[track,H,z,.07,2.46,1.1]})
  }
  add(L,29.4,H+2.54,.2,2.2,.16,steel)
  add(L,29.4,H+2.86,.05,2.2,.48,'glass')
  add(L,29.4,H+3.65,.14,4.8,1.1,white)
  // North side of the court. Existing floor and glazed oculus edge
  // supply floor contact and the southeast wall, including the return.
  line([L,27],[21.1,27],H+2.1,4.2,.12,oak)
  line([23.4,27],library[1],H+2.1,4.2,.12,oak)
  line([21.1,27],[23.4,27],H+3.56,1.28,.12,oak)
  for(const i of [3])line(library[i],library[i+1],H+2.1,4.2,.12,i===3?'glass':oak)
  for(const i of [1,3,4])line(gallery[i],gallery[i+1],H+2.1,4.2,.13,i===2?'glass':oak)
  line(gallery[0],[30,27],H+2.1,4.2,.13,oak)
  line([32.4,27],gallery[1],H+2.1,4.2,.13,oak)
  line([30,27],[32.4,27],H+3.55,1.3,.13,steel)
  const fittings=[]
  for(const sign of [-1,1]){
    fittings.push([L,H,29.4+sign*1.75,.05,3.1,1.3])
    fittings.push([L,H,29.4+sign*1.14,.12,3.1,.08])
  }
  function fit(x,z,y,w,t,height,color){
    add(x,z,H+y,w,t,height,color)
    fittings.push([x,H+y-height/2,z,w,height,t])
  }
  fit(19.65,27.72,.46,2.64,.8,.92,oak)
  fit(19.65,27.72,.96,2.76,.9,.08,white)
  plans[1].furniture.push([19.65,27.72,2.76,.9])
  add(19.2,27.7,H+1.1,.07,.08,.2,steel,false)
  add(19.2,27.7,H+1.36,.56,.06,.34,steel,false)
  for(let i=0;i<4;i++)add(20.24,27.74,H+1.03+i*.06,.42,.32,.06,i%2?gold:steel,false)
  const lounge=[]
  for(const [x,w,color] of [[24,1.1,'#367e81'],[25.57,1.1,'#45638b']]){
    const z=27.66,t=.78,y=.46
    lounge.push({x,z,w,t,y})
    fit(x,z,.16,w-.16,t-.12,.32,steel)
    fit(x,z,.39,w,t,.14,color)
    fit(x,z-.32,.68,w,.14,.44,color)
    plans[1].furniture.push([x,z,w,t])
  }
  fit(24.78,27.72,.24,.14,.14,.48,steel)
  fit(24.78,27.72,.51,.42,.42,.06,oak)
  plans[1].furniture.push([24.78,27.72,.42,.42])
  // Bowes north wing. Locations inferred from Stanford's June 2016 tour
  // and University Libraries' February 2023 photographs 0052/0083/0101.
  // Stack aisles open at both ends. Keep the desk return clear to the west.
  const northRooms=[
    ['Open stacks',7,12,22,15],['Periodicals',29,12,11,15],
    ['Roth Way reading room',7,4,16,8],['Collections workshop',23,4,10,8],
    ['Media viewing room',33,4,7,8]
  ]
  for(const [label,x,z,w,d] of northRooms)
    plans[1].rooms.push(room(label,[[x,z],[x+w,z],[x+w,z+d],[x,z+d]],'room'))
  plans[1].doors.push([22.25,27,2.3,0],[26,12,2,0],[35.5,12,2,0])
  plans[1].features.push({kind:'service',name:'Media viewing',x:37.6,z:6.4,to:[]})
  add(23.5,15.5,H-.22,33,23,.44,'#565861')
  add(23.5,15.5,H+4.32,33,23,.24,white)
  for(const x of [7,40])add(x,15.5,H+2.1,.15,23,4.2,oak)
  add(20,4,H+2.1,26,.06,4.2,'glass')
  fit(36.5,4,2.1,7,.14,4.2,'#716f68')
  for(let x=7;x<=40;x+=1.5)add(x,4,H+2.1,.074,.14,4.2,steel)
  for(const x of [23,33])fit(x,8,2.1,.16,8,4.2,white)
  for(const [a,b] of [[23,25],[27,34.5],[36.5,40]])fit((a+b)/2,12,2.1,b-a,.14,4.2,white)
  for(const x of [26,35.5])fit(x,12,3.46,2,.16,1.48,oak)
  function furnishing(x,z,w,t,h,color){
    fit(x,z,h/2,w,t,h,color)
    plans[1].furniture.push([x,z,w,t])
  }
  function table(x,z,w,d){
    for(const a of [-1,1])for(const b of [-1,1])fit(x+a*(w/2-.13),z+b*(d/2-.13),.36,.08,.08,.72,steel)
    fit(x,z,.75,w,d,.075,white)
    plans[1].furniture.push([x,z,w,d])
  }
  const bindings=['#d9b392','#7e3432','#ede5ce','#587577','#bbb3a2','#3a465c','#dc8745']
  for(const [row,x] of [9,12,15,18,25,28].entries()){
    furnishing(x,18.5,.62,8,2.08,'#362f2c')
    for(let k=0;k<5;k++){
      const y=H+.12+.38*k
      add(x,18.5,y,.69,8,.035,oak,false)
      for(let j=0;j<32;j++){
        const n=17*j+11*k+row*19
        const height=.23+.014*(n%9)
        add(x,14.64+.247*j,y+.019+height/2,.64,.232,height,bindings[n%7],false)
      }
    }
    for(let j=0;j<=8;j++)add(x,14.5+j,H+1.04,.72,.04,2.08,steel,false)
  }
  for(const x of [10,16,21])table(x,6.4,3.1,1.13)
  table(28.5,7.8,5,1.9)
  table(36.6,8.1,2.8,1.08)
  fit(36.6,4.16,1.78,2,.16,1.18,'#28282b')
  add(36.6,4.25,H+1.78,1.91,.02,1.08,'#647689',false)
  for(let i=0;i<3;i++){
    add(27+i*1.4,7.8,H+.84,.62,.5,.1,i?'#b34f36':steel,false)
    add(27+i*1.4,7.8,H+.902,.56,.44,.03,'#ede3cc',false)
  }
  for(const [x,z,w,color] of [[13.5,23,3.2,'#3669a1'],[34,21,1.1,'#c75e35'],[36,21,1.1,'#248788'],
    [10,7.48,1,'#546776'],[16,7.48,1,'#546776'],[21,7.48,1,'#546776'],
    [36.6,9.21,1,'#464345'],[28.5,9.33,1,'#464345']]){
    const reverse=z<12
    furnishing(x,z,w,.8,.46,color)
    fit(x,z+(reverse?.34:-.34),.73,w,.14,.56,color)
    lounge.push({x,z,w,y:.46,reverse})
  }
  furnishing(35,21,.54,.54,.49,oak)
  furnishing(39.61,18,.58,8,2.18,oak)
  for(let i=0;i<19;i++)for(let j=0;j<4;j++)
    add(39.29,14.33+.4*i,H+.35+j*.49,.08,.34,.42,bindings[(i*3+j)%7],false)
  for(const x of [11,21,30,37])for(const z of [8,16,24]){
    add(x,z,H+4.12,3.9,.14,.08,'#fff8da',false)
    if((x===21||x===37)&&z!==16)lamps.push([x,z])
  }
  lamps.push([31.2,31],[35.6,47])
  lamps.push([19.8,29.3],[24,29.4])
  add(14.15,29.4,H+3.25,6.3,4.8,.3,white)
  // The original roof hole remains open. Build the glazed library edges
  // above court instead of running full-height walls down through the path.
  for(let i=0;i<h.length;i++){
    const a=h[i],b=h[(i+1)%h.length]
    line(a,b,H-.22,.44,.14,oak)
    line(a,b,H+2.1,4.2,.06,'glass')
    line(a,b,H+4.47,.54,.2,white)
    line(a,b,H+5.47,1.46,.06,'glass')
    line(a,b,H+5.88,.06,.12,steel)
    const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.6)
    for(let j=0;j<count;j++)add(a[0]+(b[0]-a[0])*j/count,a[1]+(b[1]-a[1])*j/count,H+2.1,.07,.07,4.2,steel,false)
  }
  // Stanford campus access guide, 07-090: southeast lift, adjacent
  // washrooms, basement shower and library carrels. Estimated partitions.
  // https://art.stanford.edu/about/academic-facilities/oshman-hall
  // https://art.stanford.edu/about/academic-facilities/art-practice-studios
  // DSCF1017 and DSCF1061 (Peregrine Nation, May 2016), roof, court.
  const extra=(id,y)=>({...plans[0],id,floorLabel:id,y,rooms:[],doors:[],features:[],furniture:[],windows:[],footprints:[]})
  const lower=extra('B',-H),third=extra('3',2*H),floors=[lower,...plans,third]
  const bank='mcmurtry-southeast',liftX=37.8,liftZ=55.6
  const inLift=(x,z)=>Math.abs(x-liftX)<1.43&&z<liftZ&&z>liftZ-2.53
  const inRun=(x,z)=>x>=8&&x<=11.2&&z>=57&&z<=68.2
  const inWing=(x,z)=>x>=7&&x<=40&&z>=53&&z<=73
  const garden=[[8,27],[39,27],[39,53],[8,53]]
  const inGarden=(x,z)=>x>=8&&x<=39&&z>=27&&z<53&&!inside(x,z,h)
  const byHeight=y=>floors[Math.max(0,Math.min(3,1+Math.round(y/H)))]
  const mounts=liftMounts()
  const feet=()=>offset&&G.player?.pos?G.player.pos.y-offset.y-floor:0
  function wingLevel(x,z,y){
    if(inLift(x,z))return mounts.current?.lift.surface(x,z,undefined,y)
    if(inRun(x,z)){
      const rise=step(z-26.2)
      return rise+H*Math.max(-1,Math.min(1,Math.round((y-rise)/H)))
    }
    return byHeight(y).y
  }
  const rectangle=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]]
  const shaft=rectangle(36.3,39.3,53.05,55.6),well=rectangle(8,11.2,57,68.2)
  const wingSeats=[],wingLights=[]
  for(const [i,p] of floors.entries()){
    const y=p.y
    const furnish=(x,z,w,d,base,height,color,mark=true)=>{
      add(x,z,y+base+height/2,w,d,height,color)
      fittings.push([x,y+base,z,w,height,d])
      if(mark)p.furniture.push([x,z,w,d])
    }
    const panel=(a,b,c,d,col=white)=>furnish((a+b)/2,(c+d)/2,b-a,d-c,0,H-.28,col,false)
    const slab=(a,b,c,d)=>add((a+b)/2,(c+d)/2,y-.14,b-a,d-c,.28,i===2?'#555965':tile)
    slab(7,36.3,53,55.6);slab(39.3,40,53,55.6)
    slab(7,40,55.6,57);slab(7,8,57,68.2);slab(11.2,40,57,68.2);slab(7,40,68.2,73)
    if(i===0)slab(8,11.2,57,68.2)
    panel(7,7.16,53,73);panel(39.84,40,53,73)
    panel(7,40,72.84,73,i===0?steel:'glass')
    for(let x=8;x<40;x+=1.6)add(x,72.87,y+2.4,.1,.2,4.8,steel,false)
    if(i===0){
      panel(7,15,52.98,53.14,steel);panel(18,40,52.98,53.14,steel)
      p.doors.push([16.5,53,3,0])
      add(16.5,53,y+3.94,3,.16,1.8,steel)
    }
    else if(i>=2){
      panel(7,32,52.94,53.06,i===3?'glass':oak)
      panel(35,40,52.94,53.06,oak)
      add(33.5,53,y+3.9,3,.14,1.88,steel)
    }
    if(i>0)p.doors.push([33.5,53,3,0])
    const lobby=room('South hall',[[7,53],[36.3,53],[36.3,55.6],[39.3,55.6],[39.3,53],[40,53],[40,59],[14,59],[14,73],[7,73]])
    lobby.visitRings.push(well)
    p.rooms.push(lobby,{...room('Passenger lift',shaft,'lift'),id:bank},room('South stair',well,'stairs'))
    p.doors.push([liftX,liftZ,1.56,0])
    p.features.push({kind:'lift',name:'Passenger lift',id:bank,connectionId:bank,x:liftX,z:liftZ,liftDir:1,shaftClear:true,to:floors.filter(q=>q!==p).map(q=>q.id)})
    for(const dir of [-1,1]){
      const dest=floors[i+dir]
      if(!dest)continue
      const z=dir===1?68.2:57,key=id+'-south-'+Math.min(i,i+dir)
      p.doors.push([9.6,z,3.2,0])
      p.features.push({kind:'stairs',name:'South stair',id:key,connectionId:key,x:9.6,z,to:[dest.id]})
    }
    if(i<3)for(let n=0;n<=32;n++){
      const depth=n===16?1.6:.3
      const z=n===16?62.6:68.05-.3*n-(n>16?1.3:0)
      const y1=y+step(z-26.2)
      add(9.6,z,y1-.096,3.2,depth,.192,'#686561')
      add(9.6,z+depth/2-.023,y1+.002,3.12,.045,.004,white,false)
      for(const x of [8,11.2]){
        add(x,z,y1+.46,.08,depth,1.12,oak)
        add(x,z,y1+1.04,.13,depth,.06,steel,false)
      }
    }
    for(const x of [8,11.2])panel(x-.06,x+.06,57,68.2,steel)
    if(i===3)furnish(9.6,68.2,3.2,.1,0,1.15,'glass',false)
    if(!i)furnish(9.6,57,3.2,.1,0,1.15,steel,false)
    for(const x of [12.6,20,28.5,35])wingLights.push([x,56.7,p])
    for(const side of [-1,1]){
      fittings.push([liftX+side*1.44,y,liftZ-1.275,.12,3.65,2.55])
      fittings.push([liftX+side*1.11,y,liftZ-.045,.66,3.65,.23])
    }
    fittings.push([liftX,y,liftZ-2.49,2.8,3.65,.12])
    const layout=[
      [[21,'Film editing'],[28,'Photography studio'],[32,'Shower room'],[36,'Women’s restroom'],[40,'Men’s restroom']],
      [[26,'Oshman Hall'],[32,'Screening Room 115'],[36,'Women’s restroom'],[40,'Men’s restroom']],
      [[26,'Graduate carrels'],[32,'Art reference'],[34,'Women’s restroom 1'],[36,'Women’s restroom 2'],[38,'Men’s restroom 1'],[40,'Men’s restroom 2']],
      [[24,'Painting studio 1'],[34,'Painting studio 2'],[37,'Materials'],[40,'All-gender restroom']]
    ][i]
    let a=14
    for(const [b,label] of layout){
      const center=(a+b)/2,opening=Math.min(2.3,(b-a)*.69)
      const wash=label.includes('restroom')||label==='Shower room'
      const end=wash?63:72.84
      const space=room(label,rectangle(a,b,59,end),wash?'restroom':'room')
      p.rooms.push(space)
      panel(a-.07,a+.07,59,end)
      panel(a,center-opening/2,59,59.15);panel(center+opening/2,b,59,59.15)
      add(center,59.07,y+3.92,opening,.14,1.84,oak)
      p.doors.push([center,59,opening,0])
      wingLights.push([center,wash?61:65,p])
      if(wash){
        panel(a,b,62.86,63)
        furnish(center,62.22,.65,.76,0,.47,white)
        furnish(center,62.62,.67,.24,.47,.58,white,false)
        furnish(a+.32,60.85,.49,.75,.66,.19,white)
        add(a+.13,60.85,y+1.46,.04,.76,.86,'#b0cdcf',false)
        if(label==='Shower room'){
          add(b-.21,61,y+2.14,.32,.15,.13,steel,false)
          furnish(b-.84,61.7,.05,1.82,0,2.14,'glass')
        }
      }else if(i===1){
        // 12 × 13.84 m lecture room. Two banks, center and side aisles.
        const large=a===14,cols=large?14:6,rows=large?9:6
        add(center,72.55,y+2.26,b-a-1.6,.17,3.76,'#28232a',false)
        add(center,72.43,y+2.25,b-a-2,.09,3.3,white,false)
        for(let j=0;j<rows;j++){
          const z=61.2+j*1.04
          for(let k=0;k<cols;k++){
            if(large&&k===0&&j===0)continue
            const x=center+(k-(cols-1)/2)*.57+(k<cols/2?-.64:.64)
            furnish(x,z,.52,.52,0,.46,'#d5d1c6',false)
            add(x,z-.25,y+.67,.52,.09,.54,'#aaa69d')
          }
          for(const sign of [-1,1]){
            const span=cols*.285
            p.furniture.push([center+sign*(.64+span/2),z,span,.58])
          }
        }
        furnish(a+1.12,71,.84,.63,0,1.08,oak)
        add(center,63,y+4.08,.62,.71,.31,steel,false)
        for(const x of [a+.25,b-.25])for(let z=60;z<72;z+=2)if(large||x<center||z<68)
          add(x,z,y+2,.26,1.99,4,'#373439',false)
      }else if(label==='Materials'){
        furnish(a+.47,62,.66,4,0,1.82,oak)
        furnish(center,71.35,2.2,1.2,0,.75,white)
      }else if(i===3&&a<34){
        for(const x of [a+2,b-2])for(const z of [62,66.5,70.4]){
          furnish(x,z,1.25,.8,0,.13,steel)
          for(const sign of [-1,1])add(x+.34*sign,z,y+1.22,.09,.12,2.28,oak,false)
          add(x,z,y+1.96,.1,.12,1.88,oak,false)
          furnish(x,z+.12,1.23,.11,.97,1.23,'#e6ddc9',false)
          add(x,z+.19,y+1.51,.86,.02,.37,x<center?'#b86b40':'#487785',false)
          furnish(x+.9,z+1,.47,.47,0,.63,oak)
        }
        for(const x of [a+1.3,b-1.3])add(x,66,y+4.28,.44,13,.33,'#8f908c',false)
      }else{
        for(const x of [a+1.12,b-1.12])for(const z of [62.1,66.3,70.5]){
          furnish(x,z,1.48,.85,0,.8,oak)
          if(i===0){
            add(x,z,y+1.22,.91,.12,.6,steel,false)
            add(x,z+.07,y+1.22,.83,.03,.54,'#557987',false)
          }else{
            furnish(x,z-.45,1.54,.16,.8,.86,steel,false)
            for(let k=0;k<7;k++)add(x-.62+k*.2,z-.28,y+.98,.18,.2,.35,bindings[k],false)
          }
          furnish(x,z+1,.51,.48,0,.47,'#466370')
        }
      }
      a=b
    }
    const service=[28,32,32,37][i]
    // Access behind washrooms through the adjacent room.
    const utility=['Darkroom','Projection equipment','Library storage','Studio storage'][i]
    p.rooms.push(room(utility,rectangle(service,40,63,72.84),'room'))
    const doorZ=i===1?69:68.6
    panel(service-.07,service+.07,63,doorZ-1);panel(service-.07,service+.07,doorZ+1,72.84)
    p.doors.push([service,doorZ,0,2])
    for(let u=service+1;u<40;u+=2)furnish(u,71.6,1.34,.82,0,1.76,steel)
    wingLights.push([(service+40)/2,68,p])
  }
  add(liftX,liftZ-1.275,-H-.51,3,2.55,.22,steel)
  add(liftX,liftZ-1.275,2*H+3.76,3,2.55,.22,steel)
  // North teaching rooms and the lower production corridor. The program
  // is documented by Stanford, the room boundaries and furniture inferred.
  // https://art.stanford.edu/exhibitions/exhibition-spaces/coulter-art-gallery
  // https://art.stanford.edu/about/academic-facilities
  const northZone=(x,z)=>x>=7&&x<=40&&z>=4&&z<27
  const belowCourt=(x,z)=>x>=7&&x<=40&&z>=27&&z<53
  const drafts=[]
  for(const p of [lower,plans[0],third]){
    const y=p.y,B=p===lower,up=p===third
    const part=(x,z,w,d,b,h,c,table=false)=>{
      add(x,z,y+b+h/2,w,d,h,c)
      fittings.push([x,y+b,z,w,h,d])
      if(table)p.furniture.push([x,z,w,d])
    }
    const wall=(a,b,c,d,col=white)=>part((a+b)/2,(c+d)/2,b-a,d-c,0,H-.29,col)
    const aperture=(a,b,z,x,w,col)=>{
      wall(a,x-w/2,z,z+.12,col);wall(x+w/2,b,z,z+.12,col)
      part(x,z+.06,w,.12,3.14,H-3.43,steel)
      p.doors.push([x,z,w,0])
    }
    const zone=(name,a,b,c,d,kind='room')=>p.rooms.push(room(name,rectangle(a,b,c,d),kind))
    const end=B?53:27
    add(23.5,(4+end)/2,y-.145,33,end-4,.29,B?'#898783':up?'#64625e':'#ada9a2')
    wall(7,7.15,4,end,oak);wall(39.85,40,4,end,oak)
    wall(7,40,4,4.16,B?steel:'glass')
    for(let x=8;x<40;x+=1.55)add(x,4.14,y+2.4,.11,.18,4.8,steel,false)
    zone(up?'Faculty corridor · 3R':B?'Critique corridor':'Studio hall',7,40,18,22,'hall')
    const rooms=up?[[20,'Drawing studio'],[29,'Seminar room'],[34.5,'Faculty office 1'],[40,'Faculty office 2']]:
      B?[[19,'Room 010'],[30,'Green screen studio'],[40,'Equipment checkout']]:
      [[23,'Sculpture studio'],[40,'Printmaking studio']]
    let a=7
    for(const [b,label] of rooms){
      const x=(a+b)/2
      zone(label,a,b,4,18)
      if(a>7)wall(a-.07,a+.07,4,18)
      aperture(a,b,17.88,x,2.18,!B&&!up?'glass':white)
      wingLights.push([x,11,p])
      if(label==='Green screen studio'){
        part(x,4.3,b-a-.55,.24,0,4.2,'#428349')
        add(x,7.7,y+.009,b-a-.53,6.7,.018,'#407e45',false)
        part(x-2,13,.29,.29,0,1.46,steel,true)
        add(x-2,13,y+1.53,.42,.64,.31,'#25282a',false)
      }else if(label==='Room 010'){
        for(let k=0;k<5;k++){
          const u=a+1.45+k*2.25
          add(u,4.26,y+1.68,1.72,.08,1.75,white,false)
          for(let m=0;m<6;m++)add(u-.62+.25*m,4.32,y+1.62+.24*Math.sin(m+k),.2,.04,.95,bindings[(m+k)%7],false)
        }
        part(x,11,4,1.5,0,.41,oak,true)
      }else if(up&&a>=20){
        part(x,10,Math.min(4,b-a-2),1.28,0,.78,oak,true)
        for(const z of [8.8,11.2])part(x,z,.69,.7,0,.47,'#6e503d',true)
        part(x,4.5,b-a-1.6,.53,0,1.55,steel,true)
        add(x,4.8,y+1.8,2.04,.1,.93,'#7a959e',false)
      }else{
        for(const u of [a+2.35,b-2.35])for(const z of [7.4,11.6,15.1]){
          const w=up?2:2.9
          for(const sign of [-1,1])part(u+sign*(w/2-.11),z,.14,1.15,0,.89,steel)
          part(u,z,w,1.3,.86,.09,up?'#685044':oak,true)
          part(u,z+1.03,.46,.46,0,.61,'#936139',true)
          if(up)drafts.push([u,z,y])
          if(label==='Printmaking studio'){
            part(u,z,1.82,.49,.95,.13,steel)
            for(const side of [-1,1])add(u+side*.71,z,y+1.29,.1,.35,.59,steel,false)
            add(u,z,y+1.49,1.68,.31,.24,'#a1a09b',false)
          }else if(label==='Sculpture studio'){
            for(let k=0;k<14;k++){
              const t=k/13
              add(u+.7*Math.sin(Math.PI*t),z,y+1.72+2.7*t,.17,.18,.25,'#312f30',false)
            }
            add(u,z,y+1.56,.42,.38,.25,steel,false)
          }else if(B)part(u,z,1.5,.76,.95,.62,'#4d555a')
        }
        for(let k=0;k<4;k++)add(a+1+k*3,11,y+4.37,.34,13,.31,'#9ea09e',false)
      }
      a=b
    }
    for(const x of [11,22,33])wingLights.push([x,20,p])
    const booths=up?['All-gender restroom 1','All-gender restroom 2','Women’s restroom','Men’s restroom','Faculty office 3','Faculty office 4']:
      B?['Mixing room','Voice booth','Film archive','Edit suite','Studio supply','Electrical room']:
      ['Women’s restroom','Men’s restroom','Kiln room','Materials store','Wash station','Gallery office']
    const limit=B?14:up?28:17
    const unit=(limit-7)/(B?2:up?6:3)
    const count=B?2:up?6:3
    for(let j=0;j<count;j++){
      const l=7+j*unit,r=l+unit,x=(l+r)/2
      zone(booths[j],l,r,22,27)
      wall(r-.07,r+.07,22,27)
      aperture(l,r,22,x,1.48,white)
      part(x,26.22,1.08,.85,0,.67,white,true)
      part(x,26.71,1.06,.12,.67,1.15,steel)
      wingLights.push([x,24,p])
    }
    if(B){
      zone('Production passage',14,19,22,53,'hall')
      wall(7,14,26.93,27.07)
      zone('Sound studio',7,14,27,41)
      zone('Recording control room',7,14,41,53)
      wall(7,14,40.94,41.06,'glass')
      for(const [l,r] of [[27,33],[35,45],[47,53]])wall(13.91,14.05,l,r)
      for(const z of [34,46]){
        p.doors.push([14,z,0,2])
        part(10,z,2.9,1.34,0,.89,steel,true)
        for(let j=0;j<12;j++)add(8.85+.21*j,z,y+.92,.1,.67,.06,bindings[j%7],false)
        wingLights.push([10,z,p])
      }
      for(let j=0;j<4;j++){
        const l=22+7.75*j,r=l+7.75,x=19,z=(l+r)/2
        zone(booths[2+j],x,40,l,r)
        wall(x,40,l,l+.13)
        wall(x,x+.14,l,z-1);wall(x,x+.14,z+1,r)
        p.doors.push([x,z,0,2])
        for(const u of [23,28,33,37]){
          part(u,z,1.38,3.68,0,j===1?.77:1.94,j===1?oak:steel,true)
          for(let k=0;k<4;k++)add(u,z,y+(j===1?.81:.24+k*.45),1.44,3.72,.055,bindings[(k+j)%7],false)
        }
        wingLights.push([27,z,p],[16,z,p])
      }
    }else if(up){
      zone('Garden vestibule',28,39,22,27,'hall')
      p.doors.push([33,27,2.9,0])
    }else{
      zone('Coulter Art Gallery',17,40,22,27)
      aperture(17,40,22,26,3.6,white)
      p.doors.push([31,27,3,0])
      for(const u of [19,23,36.5]){
        part(u,24.5,.94,.94,0,.94,white,true)
        for(let k=0;k<4;k++)add(u,24.5,y+1.04+k*.16,.64-.09*k,.59,.16,bindings[(Math.floor(u)+k)%7],false,.55*k)
      }
      for(let x=18;x<40;x+=2.1)add(x,24.5,y+4.36,.12,4.85,.12,steel,false)
    }
  }
  const terrace=room('Roof garden',garden)
  terrace.visitRings.push(h)
  third.rooms.push(terrace)
  // Interior passages to an enclosed garden are not street entry points.
  third.features.push(
    {kind:'service',id:id+'-garden-north',name:'Roof garden',x:33,z:27,to:[]},
    {kind:'service',id:id+'-garden-south',name:'Roof garden',x:33.5,z:53,to:[]})
  const roofY=2*H
  for(const x of [8,39]){
    add(x,40,roofY+.57,.1,26,1.14,'glass')
    add(x,40,roofY+1.15,.14,26,.08,steel)
  }
  add(19.275,27,roofY+2.42,24.55,.14,4.84,oak)
  add(37.225,27,roofY+2.42,5.55,.14,4.84,oak)
  add(33,27,roofY+3.92,2.9,.14,1.84,oak)
  const roofBeds=[[11,33,4.2,9],[11.5,46,5.2,8],[36.15,37,4.7,14],[26.4,29,9,1.78],[20,51,8,1.4]]
  for(const [x,z,w,d] of roofBeds){
    add(x,z,roofY+.27,w,d,.54,'#acada9')
    add(x,z,roofY+.55,w-.24,d-.24,.08,'#584735',false)
    fittings.push([x,roofY,z,w,.54,d])
    third.furniture.push([x,z,w,d])
  }
  for(const [x,z] of [[15,44],[30.6,31.2],[27,50.8]]){
    add(x,z,roofY+.216,2.6,.68,.432,oak)
    for(let j=-3;j<=3;j++)add(x,z+j*.094,roofY+.443,2.6,.08,.022,'#c4864d',false)
    wingSeats.push([x,z,roofY])
    fittings.push([x,roofY,z,2.6,.454,.68])
    third.furniture.push([x,z,2.6,.68])
  }
  // The glass guard wraps the actual courtyard aperture on the upper deck.
  for(let i=0;i<h.length;i++)line(h[i],h[(i+1)%h.length],roofY+1.1,.075,.105,steel)
  const mergedLight=(x,z,p)=>add(x,z,p.y+4.23,1.9,.31,.065,'#fff1cb',false)
  for(const lamp of wingLights)mergedLight(...lamp)
  let floor,terrain,offset
  const obstacles=benches.map(([x,z])=>[x,0,z,2.6,.454,.68])
  obstacles.push(...fittings,...leaves.map(p=>p.rect))
  const reviewObstacles=()=>leaves.every(p=>p.node&&p.hit)
    ?obstacles.slice(0,-2).concat(leaves.map(p=>[track,H,slide(p.sign,1),.07,2.46,1.1]))
    :obstacles
  let travel=0
  function sync(p){
    p.rect[2]=p.z=slide(p.sign,travel)
    if(p.node)p.node.position.z=p.z
    if(p.hit){
      const [x,z]=world(track,p.z)
      p.hit.x=x+offset.x
      p.hit.z=z+offset.z
    }
  }
  const stairSlot=(x,z)=>eastStair(x,z)||x>=A&&x<=B&&z>=27&&z<=foot||x>B&&x<=L&&z>=27&&z<=31.8
  function inside(x,z,ring){
    let yes=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[c,d]=ring[j]
      if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))yes=!yes
    }
    return yes
  }
  function contains(p,x,z){
    const a=x-p.x,b=z-p.z,c=Math.cos(p.spin),s=Math.sin(p.spin)
    return Math.abs(a*c-b*s)<p.w/2&&Math.abs(a*s+b*c)<p.t/2
  }
  const sx=26.7,sz=38.5,[ax,az]=world(sx,sz)
  const sima={id:'stanford-sima',x:ax,z:az,view:world(sx,sz+5.2),radius:2.29,courtRadius:6.8,
    get viewBase(){return floor},
    edgeAt(dx,dz){
      if(onTwo())return Infinity
      const [x,z]=local(ax+dx,az+dz)
      return Math.hypot(Math.max(0,Math.abs(x-sx)-1.9),Math.max(0,Math.abs(z-sz)-1))
    }}
  for(let i=1;i<simaSections.length;i++){
    const [x,a,b,h]=simaSections[i-1],[u,c,d,k]=simaSections[i]
    const w=u-x,t=(b+d-a-c)/2,X=sx+(x+u)/2,Z=sz+(a+b+c+d)/4,height=(h+k)/2
    blocks.push({x:X,z:Z,y:height/2,w,t,height,spin:0})
    obstacles.unshift([X,0,Z,w,height,t])
  }
  plans[0].features.push({kind:'art',name:'SIMA',x:sx,z:sz,to:[]})
  plans[0].furniture.push([sx,sz,4.572,2.7432])
  // Keep remote wings out of the local movement query. Index the
  // rotated extent, then apply the same precise contact as before.
  const nearby=new Map()
  for(const p of blocks){
    const c=Math.abs(Math.cos(p.spin)),s=Math.abs(Math.sin(p.spin))
    const w=(c*p.w+s*p.t)/2,t=(s*p.w+c*p.t)/2
    for(let i=Math.floor((p.x-w)/4);i<=Math.floor((p.x+w)/4);i++)
      for(let j=Math.floor((p.z-t)/4);j<=Math.floor((p.z+t)/4);j++){
        const key=i+64*j
        if(!nearby.has(key))nearby.set(key,[])
        nearby.get(key).push(p)
      }
  }
  const art={id,art:sima,door,entryId:id+'-cantor',approach:5,pitch:-.07,wall(){},
    roof(b,cap){
      return {clipped:true,height:()=>cap,ownsDeck:true}
    },
    innerRingArt:{splitContact:()=>true,drawElevation:()=>true},
    splitContact:i=>i===east||i===west,
    components:[...wingLights.map(([x,z,p],i)=>({id:'south-light-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position:[x,p.y+4.19,z],floorId:p.id,control:'always',groupId:id}})),...windows.map((_,i)=>({id:'glass-'+i,glass:true,lightSource:false})),
      ...leaves.map(p=>({id:'bowes-'+p.sign,glass:true,lightSource:false})),
      ...lamps.map(([x,z],i)=>({id:'light-'+i,glass:false,lightSource:true,
        light:{kind:'lamp',position:[x,i>2?H+3.98:i===2?H+2.9:4.5,z],floorId:i>=2?'2':'1',control:'always',groupId:id}}))],
    tickEntry(px,pz){
      const active=mounts.current
      if(active&&G.player?.pos){
        active.lift.tick(...local(px,pz),G.player.pos.y-active.base,true)
        active.car.top=active.base+active.lift.surface(liftX,liftZ-1.275)
        active.car.lo=active.car.top-.17
      }
      const [x,z]=local(px,pz)
      const open=onTwo()&&Math.abs(x-track)<3.1&&Math.abs(z-29.4)<2.35
      travel=Math.min(1,Math.max(0,travel+Math.min(.08,G.time.dt||0)*(open?3:-1.7)))
      for(const p of leaves)sync(p)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz),y=level(x,z)
      if(y!=null)return y===0?paving(x,z):floor+y
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(x< -5||x>54||z<0||z>80)return false
      const y=level(x,z)
      if(inLift(x,z))return y==null
      if(y==null)return inside(x,z,r)
      if(y===H&&Math.abs(x-track)<.035&&leaves.some(p=>Math.abs(p.z-z)<.55))return true
      return !!nearby.get(Math.floor(x/4)+64*Math.floor(z/4))?.some(p=>p.y+p.height/2>y+.08&&p.y-p.height/2<y+1.95&&contains(p,x,z))
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),relative=y+terrain(door.x,door.z)-floor
      const v=level(x,z,relative),ride=mounts.current?.lift.ridingFrom(x,z)
      if(v==null||!inside(x,z,r)||Math.abs(relative-v)>2)return
      const plan=ride||byHeight(v)
      const here=inLift(x,z)?'Passenger lift':inRun(x,z)?'South stair':
        (inWing(x,z)||northZone(x,z)||v<0&&belowCourt(x,z))?plan.rooms.find(q=>inside(x,z,q.visitRings[0]))?.name||'South hall':
        v===roofY?'Roof garden':eastStair(x,z)&&(v>0||z<39.7)?'East stair':
        v===H&&inside(x,z,gallery)?eastRoom.name:v===H&&z<=27?
        plan.rooms.slice(3).find(q=>inside(x,z,q.visitRings[0]))?.name:null
      return {id:plan.id,name,x,z,room:here||plan.rooms[stair(x,z)?1:v===H&&inside(x,z,library)?2:0].name,
        plans:floors,obstacles,reviewObstacles,liftStops:()=>mounts.current?.lift.stops()??[],outline:true,planAngle:-yaw}
    },
    interior(b,kit){
      terrain=kit.ground;floor=b.base+.1;offset=kit.offset
      if(!kit.store||!offset)return
      const {T,parent}=kit
      const carRoot=new T.Group()
      const [ox,oz]=world(0,0)
      carRoot.position.set(ox,floor,oz);carRoot.rotation.y=yaw;parent.add(carRoot)
      function put(u,y,v,w,t,d,c){
        const [x,z]=world(u,v)
        kit.box(x,floor+y,z,w,t,d,yaw,c)
      }
      function solid(u,v,w,d,a,b){
        const [x,z]=world(u,v)
        return kit.store.add(kit.solid(x+offset.x,z+offset.z,w/2,d/2,yaw,
          floor+offset.y+a,floor+offset.y+b,'smooth',{noGrip:true}))
      }
      // Preserve a moving cabin through street regrouping. Bind only
      // the contacts of the mounted batch, using the same rotated frame.
      const rig=new T.Group(),base=floor+offset.y
      let trip=mounts.current?.lift.singleTrip()
      const rider=G.player?.pos
      if(rider&&inLift(...local(rider.x-offset.x,rider.z-offset.z))){
        const stop=floors.find(p=>Math.abs(rider.y-base-p.y)<.24)
        if(stop&&(!trip||!trip.to&&trip.y===stop.y))
          trip={from:stop.id,y:stop.y,open:1,riding:false,protectClosing:true}
      }
      const lift=installLifts({G,T,root:rig,base,plans:floors,
        box:put,zone(){},fittedJambs:true,liftBanks:[{id:bank,name:'McMurtry',xs:[liftX],z:liftZ,
          dir:1,singleTrip:trip,levels:['1','B','2','3'],
          labels:{B:'Basement',1:'1 · Oshman Hall',2:'2 · Bowes Library',3:'3 · Roof garden'}}],
        wall(u,y,v,w,t,d,c){put(u,y+t/2,v,w,t,d,c);solid(u,v,w,d,y,y+t)}})
      const accept=lift.prepareBind((u,v,d)=>solid(u,v,1.56,d,0,2.56),base)
      const carY=lift.surface(liftX,liftZ-1.275)
      const car=solid(liftX,liftZ-1.275,2.76,2.55,carY-.17,carY)
      mounts.stage({parent,root:carRoot,store:kit.store,unit:{rig,lift},lift,base,car},accept,()=>{})
      for(const point of [[49,34],[50,39]]){
        const [u,v]=world(...point),y=terrain(u,v)+offset.y
        kit.store.add(kit.solid(u+offset.x,v+offset.z,.13,.13,0,y,y+3.7,'smooth',{noGrip:true}))
      }
      const [gx,gz]=world(23.5,40)
      kit.store.add(kit.solid(gx+offset.x,gz+offset.z,15.5,13,yaw,
        floor+offset.y+roofY-.38,floor+offset.y+roofY,'smooth',
        {noGrip:true,footprint:(a,b)=>!inside(...local(a-offset.x,b-offset.z),h)}))
      for(const p of blocks){
        const [x,z]=world(p.x,p.z),y=floor+p.y+offset.y
        kit.store.add(kit.solid(x+offset.x,z+offset.z,p.w/2,p.t/2,yaw+p.spin,
          y-p.height/2,y+p.height/2,'smooth',{noGrip:true}))
      }
      for(const p of leaves){
        const [x,z]=world(track,p.z)
        p.hit=kit.store.add(kit.solid(x+offset.x,z+offset.z,.035,.55,yaw,
          floor+offset.y+H,floor+offset.y+H+2.46,'smooth',{noGrip:true,sweepRadius:2}))
      }
      for(const [a,b] of ramps){
        const [x,z]=world((a+b)/2,45.5)
        kit.store.add(kit.solid(x+offset.x,z+offset.z,(b-a)/2,3.5,yaw,floor+offset.y-2,floor+offset.y+1,'smooth',
          {noGrip:true,sampleTop:(u,v)=>offset.y+paving(...local(u-offset.x,v-offset.z))}))
      }
      const [x,z]=world(23.5,40)
      kit.store.add(kit.solid(x+offset.x,z+offset.z,16.5,13,yaw,floor+offset.y+H-.44,floor+offset.y+H,'smooth',
        {noGrip:true,footprint:(a,b)=>{
          const [u,v]=local(a-offset.x,b-offset.z)
          return !stairSlot(u,v)&&!inside(u,v,h)
        }}))
    },
    drawElevation(b,{i,T,parent,box,tri,quad}){
      if(i===west)return true
      if(i!==east)return false
      const base=b.base+.1
      const point=(x,z)=>{
        const [u,v]=world(x,z)
        const t=Math.max(0,(3-x)/7.5,(x-49)/4)
        return [u,terrain?base+t*(terrain(u,v)+.025-base):base,v]
      }
      for(const [a,b] of ramps)for(let j=0;j<8;j++)for(let k=42;k<49;k++){
        const x=a+(b-a)*j/8,u=a+(b-a)*(j+1)/8
        quad(point(x,k),point(x,k+1),point(u,k+1),point(u,k),j%2?tile:'#c9c1b7')
      }
      // DSCF0985: a line of narrow crowns in circular wells alongside
      // the east apron. OFM paths checked, positions estimated within the hornbeam row.
      const apron=[]
      for(const [u,v,height] of [[49,34,7.9],[50,39,7.15]]){
        const [a,d]=world(u,v),y=terrain?terrain(a,d):base
        const point=(x,h,z)=>[a+x,y+h,d+z]
        const polar=(r,t,h)=>point(r*Math.cos(t),h,r*Math.sin(t))
        for(let j=0;j<14;j++){
          const t=j*Math.PI/7,k=(j+1)*Math.PI/7
          tri(point(0,.046,0),polar(.77,k,.046),polar(.77,t,.046),'#625340')
          quad(polar(.77,t,.055),polar(.77,k,.055),polar(.87,k,.055),polar(.87,t,.055),'#9b988e')
          quad(polar(.13,t,0),polar(.08,t,3.7),polar(.08,k,3.7),polar(.13,k,0),'#735b48')
        }
        apron.push([[u,y-base,v],height])
      }
      for(const e of exits)b.doors.push({...e,y:base})
      for(const p of boxes){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.height,p.t,yaw+p.spin,p.color)
      }
      const ceiling=[[7,27],[A,27],[A,foot],[B,foot],[B,31.8],[L,31.8],[L,27],[40,27],[40,53],[7,53]]
      const vec=r=>r.map(([x,z])=>new T.Vector2(x,z))
      const vertices=[...ceiling,...h,...slot].map(([x,z])=>world(x,z))
      for(const face of T.ShapeUtils.triangulateShape(vec(ceiling),[vec(h),vec(slot)])){
        for(const y of [H-.44,H]){
          const pts=face.map(k=>[vertices[k][0],base+y,vertices[k][1]])
          tri(pts[0],pts[1],pts[2],y===H?tile:oak)
          tri(pts[2],pts[1],pts[0],y===H?tile:oak)
        }
      }
      for(const [a,b,c] of T.ShapeUtils.triangulateShape(vec(gallery),[])){
        const [u,v,w]=[a,b,c].map(i=>{
          const [x,z]=world(...gallery[i])
          return [x,base+H+4.2,z]
        })
        tri(u,v,w,white);tri(w,v,u,white)
      }
      // One hole at each height. The lower aperture is nested inside
      // the roof garden and must not be repeated in the upper contour.
      const bCap=b.eave??base+15.3,upperDeck=[...r,...garden].map(p=>world(...p))
      for(const face of T.ShapeUtils.triangulateShape(vec(r),[vec(garden)])){
        const [a,b,c]=face.map(k=>[upperDeck[k][0],bCap,upperDeck[k][1]])
        tri(a,b,c,'#9b907f');tri(c,b,a,white)
      }
      const gardenDeck=[...garden,...h].map(p=>world(...p))
      for(const face of T.ShapeUtils.triangulateShape(vec(garden),[vec(h)])){
        const [a,b,c]=face.map(k=>[gardenDeck[k][0],base+roofY,gardenDeck[k][1]])
        tri(a,b,c,tile);tri(c,b,a,tile)
      }
      const lid=library.map(([x,z])=>{
        const [a,b]=world(x,z)
        return [a,base+H+4.2,b]
      })
      for(const [a,b,c] of T.ShapeUtils.triangulateShape(vec(library),[])){
        tri(lid[a],lid[b],lid[c],white)
        tri(lid[c],lid[b],lid[a],white)
      }
      const root=new T.Group(),[x,z]=world(0,0)
      root.position.set(x,base,z);root.rotation.y=yaw;parent.add(root)
      carveSima(T,root,sx,sz)
      const releaseRoof=gardenPlanting(T,root,roofY,roofBeds,apron)
      if(offset)for(const [dx,dz,w,turn] of [[-.88,1,1.02,0],[.72,.81,1.96,0],[.3,-.96,1.25,Math.PI],[-1.86,-.51,.69,-Math.PI/2]]){
        const [a,b]=world(sx+dx,sz+dz)
        addBench(parent,new T.Matrix4().makeRotationY(yaw+turn).scale(new T.Vector3(w/2.78,.45/.52,1))
          .setPosition(a,base,b),offset)
      }
      const geo=new T.BoxGeometry(),glass=new T.MeshPhongMaterial({color:0xb7d4df,transparent:true,opacity:.28,depthWrite:false}),
        glow=new T.MeshBasicMaterial({color:0xffedc9})
      function mesh(x,y,z,w,t,height,mat,spin=0){
        const m=new T.Mesh(geo,mat)
        m.scale.set(w,height,t);m.position.set(x,y,z);m.rotation.y=spin
        m.userData.glass=mat===glass;m.userData.lightSource=mat===glow;root.add(m)
      }
      for(const p of windows)mesh(p.x,p.y,p.z,p.w,p.t,p.height,glass,p.spin)
      const board=new T.MeshStandardMaterial({color:0x946440})
      for(const [x,z,y] of drafts){
        const slope=new T.Mesh(geo,board)
        slope.position.set(x,y+1.23,z);slope.rotation.x=.52
        slope.scale.set(1.78,.08,1.22)
        root.add(slope)
      }
      const metal=new T.MeshStandardMaterial({color:steel})
      for(const p of leaves){
        const g=p.node=new T.Group()
        root.add(g)
        g.position.set(track,H,p.z)
        for(const [y,z,w,t,h,mat] of [[1.23,0,.025,1.02,2.3,glass],
          [.04,0,.07,1.1,.08,metal],[2.42,0,.07,1.1,.08,metal],
          [1.23,-.53,.07,.04,2.3,metal],[1.23,.53,.07,.04,2.3,metal],
          [1.06,0,.04,1.02,.045,metal]]){
          const part=new T.Mesh(geo,mat)
          part.position.set(0,y,z)
          part.scale.set(w,h,t)
          part.userData.glass=mat===glass
          part.userData.lightSource=false
          g.add(part)
        }
      }
      lamps.forEach(([x,z],j)=>{
        const y=j>2?H+3.98:j===2?H+2.9:4.5
        mesh(x,y+.1,z,1,.18,.08,glow)
        const light=new T.PointLight(0xffedc9,52,12,2)
        light.position.set(x,y,z);root.add(light)
      })
      if(offset)for(const [x,z] of benches){
        const [a,b]=world(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(yaw+Math.PI).scale(new T.Vector3(2.6/2.78,.454/.52,1)).setPosition(a,base,b),offset)
      }
      if(offset)for(const seat of lounge){
        const [a,b]=world(seat.x,seat.z)
        addBench(parent,new T.Matrix4().makeRotationY(yaw+(seat.reverse?Math.PI:0))
          .scale(new T.Vector3(seat.w/2.78,seat.y/.52,1)).setPosition(a,base+H,b),offset,
          {get inside(){
            const p=G.player?.pos
            if(!p||Math.abs(p.y-offset.y-base-H)>.6)return false
            const [x,z]=local(p.x-offset.x,p.z-offset.z)
            const d=(z-seat.z)*(seat.reverse?-1:1)
            return (seat.z<27||inside(x,z,library))&&Math.abs(x-seat.x)<seat.w/2&&d>=-.1&&d<1.5
          }})
      }
      for(const [x,z,p] of wingLights){
        mesh(x,p.y+4.19,z,1.87,.29,.04,glow)
      }
      for(const p of floors){
        const light=new T.PointLight(0xffe5c1,91,17,2)
        light.position.set(26,p.y+4,57);root.add(light)
      }
      if(offset)for(const [x,z,y] of wingSeats){
        const [u,v]=world(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(2.6/2.78,.454/.52,1)).setPosition(u,base+y,v),offset)
      }
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[{x:23.5,z:63,w:33,t:20,bottom:-H,top:15.3},{x:23.5,z:15.5,w:33,t:23,bottom:-H,top:15.3},{x:12.5,z:40,w:10,t:26,bottom:0,top:roofY},{x:35,z:40,w:10,t:26,bottom:0,top:roofY},
        {x:24,z:29,w:13,t:3,bottom:0,top:roofY},
        {x:19.45,z:29.4,w:4.3,t:4.8,bottom:0,top:H+4.2},{x:24,z:50,w:13,t:5,bottom:0,top:roofY}])
      const unbind=bindVisitSlab(terrain,parent,[x,z,Math.cos(yaw),Math.sin(yaw)],[[7,40,-73,-4],[-4.5,53,-49,-42]])
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release);covers.delete(root);unbind?.();releaseRoof()
        geo.dispose();glass.dispose();glow.dispose();metal.dispose();board.dispose()
      })
      return true
    }}
  return art
}

// https://yuliapink.com/sima — 15 × 9 × 6 ft, second-growth redwood.
// Stations read from the artist's two in-situ photographs and Stanford
// Libraries' 2023 courtyard photograph. The joinery and grain are inferred.
// Each cross-section runs from back to front across the carved crest.
const simaSections=[
 // x, back, front, crown, crest z, underside, seat
 [-2.286,-.61,-.45,.43,-.53,0,.36],
 [-2.18,-.94,-.08,.49,-.52,0,.4],
 [-1.96,-1.17,.12,.57,-.43,0,.43],
 [-1.69,-1.21,.35,.69,-.33,0,.44],
 [-1.42,-1.12,.98,1.17,-.21,0,.44],
 [-1.08,-.95,1.32,1.46,-.11,0,.445],
 [-.81,-.82,1.37,1.82,-.09,0,.45],
 [-.63,-.84,1.34,1.8288,-.03,.04,.45],
 [-.39,-.97,1.21,1.56,.02,.22,.46],
 [0,-1.25,1.09,1.29,-.04,.23,.46],
 [.45,-1.372,1.07,1.11,-.15,.23,.46],
 [.88,-1.21,1.08,1.06,-.12,.22,.46],
 [1.19,-.92,1.12,1.11,.05,.18,.455],
 [1.42,-.65,1.18,1.23,.28,0,.45],
 [1.64,-.44,1.2,1.01,.34,0,.445],
 [1.89,-.24,1.17,.55,.51,0,.435],
 [2.17,.03,1.04,.47,.54,0,.415],
 [2.286,.32,.81,.42,.56,0,.37]
]
export function carveSima(T,parent,x=0,z=0,preview=false){
  const pos=[],colors=[],index=[],n=12
  const profile=([u,a,b,h,c,y,s])=>{
    const row=[]
    for(const end of [a,b]){
      const d=end-c,edge=s-.058
      for(const [k,v] of [[.006,h],[.105,h-.027],[.19,s+(h-s)*.73],[.26,s+(h-s)*.38],
        [.29,s+.051],[.36,s+.009],[.55,s],[.89,s+.009],[.976,edge+.035],[1,edge],[.99,y+.047],[.94,y]]){
        row.push([u,Math.min(h,v),c+d*k])
      }
      if(end===a)row.reverse()
    }
    return row
  }
  const tone=new T.Color('#ad5633')
  function strip(p,q,i,j){
    const base=pos.length/3
    for(const row of [p,q])for(const [u,y,v] of row){
      pos.push(u,y,v)
      const ring=Math.sin(27*y+Math.sin(3*u+v)*1.7+2.8*v)
      const seam=Math.min(Math.abs(y-.38),Math.abs(y-.81),Math.abs(y-1.23))
      const shade=(.91+.12*Math.sin(15*i+3*j)+.08*ring+.045*Math.sin(61*v+ring*2))*
        (seam<.012?.56:1)
      colors.push(tone.r*shade,tone.g*shade,tone.b*shade)
    }
    for(let k=0;k<2*n;k++){
      const a=base+k,b=base+(k+1)%(2*n)
      index.push(a,b,a+2*n,b,b+2*n,a+2*n)
    }
  }
  for(let i=1;i<simaSections.length;i++){
    const a=simaSections[i-1],b=simaSections[i]
    const at=t=>profile(a.map((v,k)=>v+t*(b[k]-v)))
    for(let j=0;j<4;j++)strip(at(j/4),at((j+1)/4),i>>1,j>>1)
  }
  for(const i of [0,simaSections.length-1]){
    const row=profile(simaSections[i]),start=pos.length/3
    for(const p of row){pos.push(...p);colors.push(.29,.069,.028)}
    for(let k=0;k<n-1;k++){
      const a=start+k,b=start+2*n-1-k
      index.push(a,a+1,b,b,a+1,b-1)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(index);geometry.computeVertexNormals()
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.39,side:T.DoubleSide})
  const mesh=new T.Mesh(geometry,material)
  mesh.position.set(x,0,z);mesh.userData={artId:'stanford-sima',glass:false,lightSource:false}
  parent.add(mesh)
  if(!preview)parent.addEventListener('removed',function retire(){
    parent.removeEventListener('removed',retire);geometry.dispose();material.dispose()
  })
}

// Five Desert Museum palo verdes, Stanford's 2016 rooftop planting.
// https://trees.stanford.edu/ENCYC/PARKdes.htm (photo 7 July 2022)
// Underplanting and individual locations inferred from DSCF1017.
// These render keys are separate from surveyed specimen IDs.
function gardenPlanting(T,root,level,beds,apron){
  const pos=[],rgb=[],shade=new T.Color()
  const month=G.sys.real?.climate?.monthPosition??new Date().getUTCMonth()
  const bloom=month>=3&&month<8
  const point=(p,a,r,h)=>[p[0]+Math.cos(a)*r,p[1]+h,p[2]+Math.sin(a)*r]
  function face(a,b,c,tint){
    shade.setHex(tint)
    for(const p of [a,b,c]){
      pos.push(...p)
      rgb.push(shade.r,shade.g,shade.b)
    }
  }
  function branch(a,b,r,tint){
    for(let k=0;k<4;k++){
      const u=k*Math.PI/2,v=u+Math.PI/2
      const p=point(a,u,r,0),q=point(a,v,r,0),s=point(b,u,r*.59,0),t=point(b,v,r*.59,0)
      face(p,s,q,tint);face(q,s,t,tint)
    }
  }
  function blade(base,a,r,h,w,color,bend){
    const mid=point(base,a,r*.49,h*.61+bend)
    const l=point(mid,a-1.57,w,0),u=point(mid,a+1.57,w,0)
    const tip=point(base,a,r,h)
    face(base,l,u,color);face(l,tip,u,color)
  }
  function paloVerde(p,phase){
    const fork=point(p,phase,.12,.75)
    branch(p,fork,.101,0x687343)
    for(let i=0;i<6;i++){
      const a=phase+i*2.4
      const elbow=point(fork,a,.48+.26*Math.sin(a),.82+.21*Math.cos(a))
      branch(fork,elbow,.058,0x75803e)
      for(let j=-2;j<=2;j++){
        const b=a+j*.69
        const crown=point(elbow,b,.78+.28*Math.cos(b),.93+.47*Math.sin(3*b))
        branch(elbow,crown,.026,0x828a43)
        for(let k=0;k<6;k++){
          const c=b+k*2.4
          const twig=point(crown,c,.42,.3+.18*Math.cos(c))
          branch(crown,twig,.011,0x879143)
          for(let n=0;n<6;n++){
            const t=n/6,base=crown.map((f,index)=>f+(twig[index]-f)*t)
            const dir=c+(n%2?1:-1)
            blade(base,dir,.25,.085,.048,n%2?0x909d43:0x6f8437,.025)
          }
          if(bloom&&k%2)for(let n=0;n<5;n++)blade(twig,n*1.257,.066,.028,.03,n?0xf8c63f:0xe99426,0)
        }
      }
    }
  }
  function agave(p,a){
    for(let i=0;i<17;i++){
      const t=i/17
      blade(p,a+i*2.4,.39-.28*t,.08+.4*t,.073-.038*t,i%2?0x82a587:0x639484,.07)
    }
  }
  function kangarooPaw(p,a){
    for(let k=0;k<13;k++)blade(p,a+k*2.4,.23,.33+.22*Math.sin(k),.023,0x556c38,.15)
    if(!bloom)return
    for(let i=0;i<4;i++){
      const b=a+i*1.57,top=point(p,b,.23,.8+.24*Math.cos(b))
      branch(p,top,.013,0x993b2d)
      branch(top,point(top,b,.084,.204),.013,0xa02c23)
      for(let n=0;n<7;n++){
        const base=point(top,b,.014*n,.034*n)
        blade(base,b+(n%2 ? .45 : -.45),.1,.065,.021,0xb2332a,-.018)
      }
    }
  }
  // The hornbeam allée continues towards Cantor. Ascending lateral
  // shoots carry short alternate sprays on the pleated outer leaves.
  // https://trees.stanford.edu/ENCYC/CARbe.htm
  function hornbeam(p,height){
    const fall=month>=9&&month<11
    const leaves=fall?[0xc18c35,0xd7b447,0x956328]:[0x547b32,0x72903a,0x40672f]
    const axis=point(p,0,0,1.75)
    branch(axis,point(p,0,0,height-.22),.082,0x827b6d)
    for(let i=0;i<55;i++){
      const t=i/55,a=i*2.39996+p[0]
      const base=point(axis,0,0,(height-3.18)*t)
      const end=point(base,a,(.84+.18*Math.sin(i))*(1-t*t*.83),1.22)
      branch(base,end,.034,0x756652)
      for(let j=-2;j<=2;j++){
        const angle=a+j*.78
        const start=base.map((v,k)=>v+(end[k]-v)*(.84-.15*Math.abs(j)))
        const tip=point(start,angle,.32-.13*t,.38)
        branch(start,tip,.011,0x69563a)
        if(month<2||month>=11)continue
        for(let n=0;n<8;n++){
          const leaf=start.map((v,k)=>v+(tip[k]-v)*n/8)
          const d=angle+(n%2?1.18:-1.18)
          const ridge=point(leaf,d,.09,.046),apex=point(leaf,d,.175,.075)
          for(const k of [-1,1]){
            const edge=point(ridge,d+k*1.57,.056,-.019)
            face(leaf,edge,ridge,leaves[(n+i)%3])
            face(apex,ridge,edge,leaves[(n+i+1)%3])
          }
        }
      }
    }
  }
  const models=new Map([['Carpinus betulus',hornbeam],["Parkinsonia 'Desert Museum'",paloVerde],['Agave attenuata',agave],['Anigozanthos flavidus',kangarooPaw]])
  for(const [p,h] of apron)models.get('Carpinus betulus')(p,h)
  for(const [x,z] of [[11,32],[36,35],[11,46],[36.3,41.2],[11.35,36.2]]){
    models.get("Parkinsonia 'Desert Museum'")([x,level+.58,z],x+z)
  }
  for(const [x,z,w,d] of beds){
    for(let i=0;i<Math.floor(w*d*1.85);i++){
      const a=(i*.618034)%1,b=(i*.414214)%1
      const plant=models.get(i%4===0||Math.abs(a-.5)>.36?'Agave attenuata':'Anigozanthos flavidus')
      plant([x+(w-.86)*(a-.5),level+.585,z+(d-.86)*(b-.5)],i*2.4)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})
  const mesh=new T.Mesh(geo,mat)
  mesh.receiveShadow=true
  root.add(mesh)
  return ()=>{geo.dispose();mat.dispose()}
}
