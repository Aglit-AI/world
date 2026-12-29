// map-ref: q4796889-michigan
// Art Institute of Chicago building. Partial, F1 entrance to F2 Gallery 200.
// https://www.artic.edu/files/7cf5b966-dbf2-4b7c-b444-836806306f64/VisitorGuide_Fall2025_Winter2026.pdf pp3–4
// https://www.artic.edu/files/df9ef01e-6ba6-4fbc-af3f-3b64fc24c21e/Sensory-Map_Aug-2023.pdf pp8–9
// OpenFreeMap 20261220_080001_pt z14/4204/6089, width 4096. West edge
// (540,1561)–(541,1624), lion POIs (522,1551) and (524,1634).
// https://www.wbez.org/culture-the-arts/2023/02/18/art-institute-exhibit-salvador-dali-the-image-disappears
// https://www.dpeck.info/pictures/wisconsin/wisc2021r-36.jpg (2021 lobby)
// https://paramounteventschicago.com/wp-content/uploads/2024/02/Paramount-Events_Art-Institute-of-Chicago.pdf p1
// https://cdn.choosechicago.com/uploads/2019/06/The-Art-Institute-of-Chicago.-The-Woman%E2%80%99s-Board-Grand-Staircase.-Courtesy-of-the-Art-Institute-of-Chicago.-1800x1200.jpg
// https://www.artic.edu/pdf/static/download-collection.publications.digital-publications-articles.show-39.pdf
// Fig 1, Hartwell Memorial Window (1917), 701 x 487.7 cm. Guide p7, gallery 200.
// https://schulershook.com/projects/art-institute-of-chicago-hartwell-memorial-window
// Original stylized glass, approximate leading, fascia, skylight and side bays.
// Landing bronze is a study from the historic Choose Chicago view above.
// Exhibition dates and simultaneous display of objects are not assumed.
// Diagram-scaled rooms. Door motion, counters, seat, finishes, levels,
// step counts and sculpture poses are estimates. No adjacent galleries,
// ramp, lift stops or modern wing claimed. No current Street View pass.
import {handmade,preserved} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../anime/look/palette.js'

const id='Q4796889',name='Art Institute of Chicago'
const source='https://www.artic.edu/files/7cf5b966-dbf2-4b7c-b444-836806306f64/VisitorGuide_Fall2025_Winter2026.pdf'
const angle=Math.atan2(-63,1),c=Math.cos(angle),s=Math.sin(angle)
const marble='#e7dcc6',stone='#cbbb9f',cream='#fff3d9',bronze='#374340',oak='#663e2e',gold='#c29654'
const sides=[-1,1],lions=[[-18.58,7.93],[18.33,7.62]]
const entry=9.1,foot=11,mid=17.8,cross=21.2,upper=25.28,end=30.8
const rise=.16,run=.34,H=42*rise
// Allerton Lobby, Barozzi Veiga 2025, Simone Marcolin views 0234,
// 0253 and 0256. Only the bays flanking the first run. No new exterior
// door or passage to the library or Fullerton Hall.
const aisleInner=3.4,aisleOuter=10.04,aisleSpan=aisleOuter-aisleInner
const axisBay=(aisleInner+aisleOuter)/2,aisleBack=mid-.08
const bayClear=3.48
const baySeat=9.42,bayDepth=14.24
const inBay=(a,d)=>d>=foot&&d<aisleBack&&a>=aisleInner&&a<=aisleOuter
export function apply(data,frame,key,i,j){
  if(i!==4204||j!==6089)return
  const [dx,dz]=frame.position(41.879560778625,-87.624053657055)
  // x south, z west. All drawings use depth d=-z east from the entrance.
  const world=(x,z)=>[dx+c*x+s*z,dz+c*z-s*x]
  const local=(x,z)=>[c*(x-dx)-s*(z-dz),s*(x-dx)+c*(z-dz)]
  // OpenFreeMap 18705460 groups six exteriors and a negative east court.
  // The street parser attaches that court to the 65-point exterior.
  const eastCourt=[[906,1552],[907,1617],[994,1616],[993,1550]]
  // Keep the east campus, including every vertex outside the shared seam.
  const campus=[[944,1850],[944,1870],[942,1870],[942,1863],[852,1864],[850,1638],[847,1638],[846,1606],[707,1609],[711,1735],[712,1842],[673,1843],[671,1721],[675,1721],[674,1700],[552,1703],[550,1625],[541,1625],[541,1624],[540,1561],[550,1561],[548,1481],[671,1479],[667,1336],[704,1335],[707,1568],[840,1566],[839,1521],[832,1521],[831,1499],[848,1499],[846,1410],[836,1410],[835,1384],[827,1385],[826,1339],[838,1339],[838,1334],[845,1334],[844,1317],[878,1317],[878,1327],[897,1327],[897,1318],[898,1318],[899,1325],[929,1325],[929,1318],[1038,1315],[1038,1334],[1050,1334],[1051,1394],[1038,1394],[1038,1407],[908,1409],[909,1451],[1039,1449],[1039,1464],[1078,1501],[1078,1529],[1069,1529],[1093,1554],[1094,1609],[1070,1634],[940,1636]]
  const library=[[582,1609],[641,1608],[643,1662],[583,1663]]
  const south=[[527,1635],[521,1635],[521,1633],[527,1633]]
  const north=[[525,1552],[519,1552],[519,1550],[525,1550]]
  const fullerton=[[580,1519],[640,1518],[641,1572],[581,1573]]
  const west=[[548,1481],[671,1479],[671,1514],[683,1514],[685,1663],[673,1663],[674,1700],[552,1703],[550,1625],[541,1625],[541,1624],[540,1561],[550,1561]]
  const unit=frame.span/4096
  const point=([x,z])=>[dx+(x-540.5)*unit,dz+(z-1592.5)*unit]
  const matches=(r,shape)=>{
    if(r.length!==shape.length)return false
    const near=([x,z],[a,b])=>Math.hypot(x-a,z-b)<.12
    const start=r.findIndex(p=>near(p,point(shape[0])))
    return start>=0&&sides.some(k=>shape.every((p,n)=>near(r[(start+n*k+r.length)%r.length],point(p))))
  }
  const found=new Map()
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.length||Math.hypot(b.x-dx,b.z-dz)>280)continue
    for(const shape of [west,campus,library,fullerton,north,south]){
      if(!matches(b.rim[0],shape))continue
      if(found.has(shape)||preserved(b)||b.profile||b.campusArt||b.model||b.lift||b.residence||b.tiered||b.part)return
      found.set(shape,b)
    }
  }
  const b=found.get(west),other=found.get(campus)
  if(!b||[...found.values()].some(h=>h!==b&&h!==other&&h.rim.length!==1))return
  if(other&&other.rim.length!==1&&!(other.rim.length===2&&matches(other.rim[1],eastCourt)))return
  const rings=b.rim.map(r=>r.map(p=>local(...p))),rim=rings[0]
  const edge=rim.findIndex(([x,z],n)=>{
    const [u,v]=rim[(n+1)%rim.length]
    return x*u<0&&Math.max(Math.abs(z),Math.abs(v))<.3
  })
  if(edge<0)return
  const art=visit(world,local,rings,edge)
  function replaceExterior(h,r){
    h.rim=[r,...h.rim.slice(1)]
    h.size=Math.abs(r.reduce((sum,[x,z],i)=>{
      const [u,v]=r[(i+1)%r.length]
      return sum+x*v-u*z
    },0))/2
  }
  if(other){
    // Follow the back of the Michigan Avenue building from (674,1700)
    // to (671,1479) instead of wrapping a second shell around its doors.
    replaceExterior(other,[...campus.slice(0,15),...west.slice(2,6).reverse(),...campus.slice(22)].map(point))
  }
  // Preserve the nested halls. Only their inner front corners intersect
  // the paired return flights and Gallery 200. Allow for the wall thickness.
  for(const [shape,k] of [[library,1],[fullerton,-1]]){
    const hall=found.get(shape)
    if(!hall)continue
    const r=hall.rim[0],side=k*(10.2+.6),back=-end-.6
    const outline=[]
    for(let n=0;n<r.length;n++){
      const [x,z]=local(...r[n])
      if(k*x>=k*side||z<=back){outline.push(r[n]);continue}
      const cut=p=>{
        const [u,v]=local(...p)
        const t=k*u>=k*side?(side-x)/(u-x):(back-z)/(v-z)
        return world(x+t*(u-x),z+t*(v-z))
      }
      outline.push(cut(r[(n+r.length-1)%r.length]),world(side,back),cut(r[(n+1)%r.length]))
    }
    replaceExterior(hall,outline)
  }
  // Only the two small plinth boxes are superseded by the sculpted lions.
  const replaced=new Set([north,south].map(q=>found.get(q)).filter(Boolean))
  const previous=data.mask.paving,treeFits=data.treeFits
  data.mask.paving=(x,z)=>art.paved(x,z)||!!previous?.(x,z)
  if(treeFits)data.treeFits=(x,z,r)=>!art.paved(x,z)&&treeFits(x,z,r)
  for(const part of data.cells.values()){
    part.houses=part.houses.filter(h=>!replaced.has(h))
    if(part.trees?.length)part.trees=part.trees.filter(([x,z])=>!art.paved(x,z))
  }
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:Math.max(19.5,b.height),
    shape:'flat',pitched:false,unknown:false,colour:stone})
}

function visit(world,local,rings,edge){
  const [dx,dz]=world(0,0),door={x:dx,z:dz,length:2.4,normal:angle,primary:true}
  const plans=[0,H].map((y,i)=>({building:id,id:String(i+1),floorLabel:String(i+1),y,
    revision:2,estimated:true,partial:true,mapOrigin:'generated-collision',source:source+'#page='+(i+3),
    rooms:[],doors:[],features:[],windows:[],footprints:[],furniture:[]}))
  const [first,second]=plans
  const pieces=[],contacts=[],panes=[],lights=[],leaves=[],obstacles=[]
  function room(f,key,x,a,w,b,label,kind='hall'){
    f.rooms.push({id:key,x:x-w/2,z:-b,w,d:b-a,name:label,kind})
  }
  room(first,'michigan',0,0,26,foot,'Michigan Avenue Lobby')
  room(first,'grand',0,foot,6.8,mid,'Woman’s Board Grand Staircase','stairs')
  room(first,'split',0,mid,6.8,cross,'Landing')
  room(second,'gallery200',0,upper,20.4,end,'Gallery 200')
  for(const k of sides){
    const key=k<0?'north':'south'
    room(first,key+'-bay',k*axisBay,foot,aisleSpan,aisleBack,'')
    room(first,key,k*5.1,mid,3.4,cross,'','stairs')
    room(second,key,k*8.5,mid,3.4,upper,'','stairs')
    const link={id:id+'-'+key,connectionId:id+'-'+key,kind:'stairs',name:(k<0?'North':'South')+' flight'}
    const runs=[[0,-foot,0,-mid,6.8,20*rise],[k*3.4,-19.5,k*6.8,-19.5,3.4,10*rise],
      [k*8.5,-cross,k*8.5,-upper,3.4,12*rise]]
    first.features.push({...link,x:k*6.2,z:-19.5,to:['2'],flights:[{to:'2',runs}]})
    second.features.push({...link,x:k*7.4,z:-19.5,to:['1']})
  }
  const locate=(f,x,z)=>f.rooms.find(r=>x>=r.x-1e-6&&x<=r.x+r.w+1e-6&&z>=r.z-1e-6&&z<=r.z+r.d+1e-6)
  function at(x,z){
    const d=-z,a=Math.abs(x)
    if(z>=0&&z<=entry&&a<=16)return 0
    if(d<0||d>end)return
    if(inBay(a,d))return 0
    if(d>=upper&&a<=10.2)return H
    if(d>=mid&&d<upper&&a>=6.8&&a<=10.2)return (30+Math.max(0,Math.ceil((d-cross)/run)))*rise
    if(d>=mid&&d<=cross&&a<6.8)return (20+Math.max(0,Math.ceil((a-3.4)/run)))*rise
    if(d>=foot&&d<mid&&a<=3.4)return Math.ceil((d-foot)/run)*rise
    if(d<=foot&&a<=13)return 0
  }
  function add(x,d,y,w,h,t,color,hit=false){
    const p={x,z:-d,y,w,h,t,color}
    if(color==='glass')panes.push(p)
    else pieces.push(p)
    if(hit)contacts.push(p)
    return p
  }
  const barrier=(x,d,y,w,h,t,color=marble)=>add(x,d,y+h/2,w,h,t,color,true)
  const lamp=(x,d,y,f)=>{
    lights.push({position:[x,y,-d],floorId:f.id})
    add(x,d,y+.15,.61,.1,.61,gold)
    add(x,d,y,.47,.21,.47,LANTERN)
  }
  const slab=(x,a,b,w,y)=>add(x,(a+b)/2,y-.16,w,.32,b-a,marble)
  slab(0,0,foot,26,0)
  slab(0,mid,cross,6.8,20*rise)
  slab(0,upper,end,20.4,H)
  // Lobby, coffered ceiling, admission stations and dark floor borders.
  add(0,5.45,6.31,26,.32,10.9,stone)
  for(let i=-4;i<=4;i++){
    add(i*3,5.45,6,.25,.3,10.9,marble)
    add(i*3,5.45,.004,.028,.008,10.9,stone)
  }
  for(const d of [1,4,7,10]){
    add(0,d,5.98,26,.32,.23,marble)
    add(0,d,.005,26,.01,.04,stone)
  }
  for(const x of [-7.5,-1.5,1.5,7.5])for(const d of [2.5,8.5])lamp(x,d,5.94,first)
  for(const k of sides){
    barrier(k*13,5.5,0,.3,6.3,11)
    // Replace the solid cross-wall with a framed opening. A pair of
    // sidelights leaves a straight 3.48 m path between the existing piers.
    slab(k*axisBay,foot,aisleBack,aisleSpan,0)
    barrier(k*11.52,foot,0,2.96,6.2,.36)
    barrier(k*10.18,(foot+mid)/2,0,.28,6.27,mid-foot)
    barrier(k*axisBay,foot,4.38,aisleSpan,1.82,.36,marble)
    for(const [l,r] of [[aisleInner,axisBay-bayClear/2],[axisBay+bayClear/2,aisleOuter]]){
      const m=k*(l+r)/2,w=r-l
      for(const u of [l+.035,r-.035])barrier(k*u,foot,0,.07,4.38,.13,gold)
      for(const h of [.06,4.32])barrier(m,foot,h-.06,w-.14,.12,.13,bronze)
      barrier(m,foot,.12,w-.14,4.14,.046,'glass')
      for(const y of [1.07,1.13,3.55])add(m,foot-.029,y,w-.14,.016,.01,gold)
    }
    add(k*axisBay,foot-.206,4.46,aisleSpan,.16,.052,gold)
    // First half of the transverse flight had no front at ground level.
    // Stop the floor at that face. The outside half already has a wall.
    barrier(k*5.1,mid-.04,0,3.4,20*rise-.2,.08,stone)
    for(let j=0;j<10;j++){
      const h=(j+1)*rise
      add(k*(3.4+(j+.5)*run),mid-.04,3+h/2,run,h,.08,stone)
    }
    // Continue the lobby paving and ceiling rhythm around the first run.
    for(const d of [11.4,13.36,15.32,17.28]){
      add(k*axisBay,d,.004,aisleSpan,.008,.028,stone)
      add(k*axisBay,d,6.12,aisleSpan,.3,.23,marble)
    }
    for(const a of [4.44,8.96]){
      add(k*a,(foot+aisleBack)/2,.005,.035,.01,aisleBack-foot,bronze)
      add(k*a,14.35,6.11,.21,.32,6.32,marble)
    }
    for(let i=0;i<4;i++){
      const d=11.95+i*1.56
      add(k*9.996,d,3.15,.088,5.62,1.53,marble)
      add(k*9.94,d,3.23,.024,4.2,1.22,cream)
    }
    // Centred seat, collision, map and prompt use the same transform.
    // Leave the two original benches in the front room.
    const seatX=k*baySeat
    contacts.push({x:seatX,z:-bayDepth,y:.26,w:.62,h:.52,t:2.78})
    for(const j of [-1,1]){
      add(seatX,bayDepth+j*1.06,.21,.47,.42,.13,bronze)
      add(seatX,bayDepth+j*1.06,.038,.55,.076,.19,gold)
    }
    for(let i=-2;i<=2;i++)add(seatX+k*i*.125,bayDepth,.47,.12,.1,2.78,oak)
    barrier(seatX+k*.275,bayDepth,.52,.07,.4,2.78,oak)
    for(const x of [3.96,9.24]){
      barrier(k*x,9.8,0,1.08,5.9,1.15,stone)
      add(k*x,9.8,5.6,1.37,.32,1.43,cream)
      add(k*x,9.8,.23,1.26,.46,1.28,marble)
    }
    barrier(k*4.3,7.2,0,1.64,1.02,.89,'#c28f3e')
    add(k*4.3,7.2,1.06,1.76,.08,.96,oak)
    add(k*4.3,7.27,1.52,1.55,.84,.03,'glass',true)
    // Long sides of the lower run and the two return parapets.
    slab(k*8.5,mid,cross,3.4,30*rise)
    // Lower cheeks terminate below the nosings. The stepped guard is
    // the only contact above each tread.
    for(let n=0;n<20;n++){
      const h=(n+1)*rise
      barrier(k*3.3,foot+(n+.5)*run,0,.18,Math.max(.01,h-.2),run,stone)
    }
    barrier(k*8.5,mid,0,3.4,30*rise,.16,stone)
    barrier(k*10.18,24.3,0,.28,14.3,13)
    for(const d of [26,29]){
      barrier(k*9.58,d,H,.52,6.9,.52)
      for(const y of [H+.26,H+6.55])add(k*9.58,d,y,.78,.42,.78,cream)
    }
  }
  // Tread contacts and exposed edges use the same run and rise as at().
  function tread(x,d,w,t,n){
    const p=add(x,d,n*rise-.1,w,.2,t,'#af9580',true)
    p.stair=true
    add(x,d,n*rise-.024,w+.014,.05,t+.012,cream)
  }
  const beams=[]
  function beam(a,b,w,h,color){beams.push({a,b,w,h,color})}
  // Keep the continuous safety envelope for hands and route queries.
  // The visible guard is open ironwork with a continuous sloping rail.
  function rail(x,d,h,across=false){
    const p=barrier(x,d,h-.18,across?run:.14,1.16,across ? .14 : run,marble)
    p.guard=true
    p.openwork=true
    const k=across?Math.sign(x):1
    const endAt=(t,y)=>[x+(across?k*t*run:0),h+y+t*rise,-d-(across?0:t*run)]
    beam(endAt(-.5,1),endAt(.5,1),.15,.115,oak)
    beam(endAt(-.5,-.09),endAt(.5,-.09),.19,.24,stone)
    for(const t of [-.32,0,.32]){
      const [u,y,v]=endAt(t,.47)
      add(u,-v,y,.026,1,.026,bronze)
    }
    add(x,d,h+.47,.054,.12,.054,gold)
  }
  // Stone spandrels fill the daylight visible below the split flights.
  for(const k of sides){
    for(let i=0;i<10;i++){
      const h=(21+i)*rise-.2
      add(k*(3.4+(i+.5)*run),19.5,h/2,run,h,3.39,stone)
    }
    for(let i=0;i<12;i++){
      const h=(31+i)*rise-.2
      add(k*8.5,cross+(i+.5)*run,h/2,3.39,h,run,stone)
    }
    add(k*8.5,19.55,2.24,3.39,4.48,3.29,stone)
    // End the upper side walls at the architrave above the lobby.
    add(k*10.18,14.4,10.285,.28,8.03,6.8,marble)
    add(k*axisBay,14.4,6.48,aisleSpan,.42,6.8,stone)
    add(k*6.7,17.74,6.81,6.65,.24,.21,cream)
    for(const x of [4,9.25]){
      barrier(k*x,16.97,0,.92,6.24,.92,stone)
      add(k*x,16.97,6,1.2,.42,1.2,cream)
    }
  }
  for(let i=0;i<20;i++){
    const d=foot+(i+.5)*run
    tread(0,d,6.8,run,i+1)
    for(const k of sides)rail(k*3.29,d,(i+1)*rise)
  }
  for(const k of sides){
    for(let i=0;i<10;i++){
      const x=k*(3.4+(i+.5)*run)
      tread(x,19.5,run,3.4,i+21)
      for(const d of [mid+.08,cross-.08])rail(x,d,(i+21)*rise,true)
    }
    for(let i=0;i<12;i++){
      const d=cross+(i+.5)*run
      tread(k*8.5,d,3.4,run,i+31)
      rail(k*6.9,d,(i+31)*rise)
    }
    barrier(k*8.5,mid+.08,30*rise,3.4,1,.16)
    add(k*8.5,mid+.08,30*rise+1.04,3.4,.08,.21,oak)
  }
  barrier(0,cross,0,6.8,H,.28).openwork=true
  // Recess the pedestal behind the landing boundary. Keep its full
  // collision wall. The recess has a solid rear and two reveals.
  const face=cross-.14
  for(const k of sides){
    add(k*2.15,cross,H/2,2.5,H,.28,marble)
    add(k*.95,cross+.64,4.96,.1,3.52,1,stone)
    for(const y of [3.36,4.81,6.38,6.61])
      add(k*2.15,face-.025,y,2.5,.09,.05,y===6.38?stone:cream)
  }
  add(0,cross+1.24,H/2,1.8,H,.2,stone)
  add(0,cross+.47,3.94,1.8,1.48,1.22,'#a59078')
  add(0,cross+.47,4.73,1.8,.1,1.22,cream)
  add(0,23.23,H-.16,13.6,.32,upper-21.18,marble)
  for(const k of sides){
    add(k*5.1,cross+.22,H/2,3.4,H,.28,stone)
    add(k*5.1,cross+.04,H-.18,3.4,.36,.08,cream)
  }
  barrier(0,upper,H,13.6,1,.2).openwork=true
  for(let i=-55;i<=55;i++){
    add(i*.122,upper,H+.49,.031,1,.031,bronze)
    if(i%4===0)add(i*.122,upper,H+.5,.065,.16,.065,gold)
  }
  add(0,upper,H+1.04,13.6,.08,.24,oak)
  barrier(0,end,H,20.4,7.6,.32)
  // Dark reveals, stone surrounds and ornamental metalwork either side
  // of the illuminated window. Relief stays inside the wall contact.
  for(const k of sides){
    for(const x of [3,6.3,9.5]){
      add(k*x,end-.24,H+3.54,.37,7.08,.16,stone)
      for(const y of [.32,6.62,6.89])add(k*x,end-.29,H+y,.61,.21,.26,cream)
    }
    for(const x of [4.65,7.9]){
      add(k*x,end-.19,H+3.14,2.48,4.8,.06,'#766052')
      add(k*x,end-.24,H+3.14,2.29,4.6,.04,'#d2b693')
      for(const y of [1.1,3.14,5.18])add(k*x,end-.29,H+y,2.11,.11,.06,bronze)
      for(let j=-4;j<=4;j++)add(k*x+j*.244,end-.29,H+3.14,.038,4.08,.045,bronze)
      for(const y of [2.12,4.16])for(const u of [-.49,.49])for(const sign of sides){
        const a=[k*x+u+sign*.47,H+y,-end+.33]
        for(const v of sides)beam(a,[k*x+u,H+y+v*.94,-end+.33],.049,.049,gold)
      }
    }
  }
  // Bronze glazing bars and springing points for the five lights.
  const pitch=4.877/5
  for(let bay=-2;bay<=2;bay++){
    const h=7.01-Math.abs(bay)**1.55*.56
    for(const k of sides){
      if(bay===0||k===Math.sign(bay))add((bay+k*.5)*pitch,end-.228,H+.24+(h-.73)/2,.058,h-.73,.054,bronze)
      let last
      for(let i=0;i<=10;i++){
        const a=i*Math.PI/20
        const point=[pitch*(bay+.5*k*Math.cos(a)),H+.24+h-.73+.73*Math.sin(a),-end+.228]
        if(last)beam(last,point,.052,.052,bronze)
        last=point
      }
    }
    for(let j=1;j*.81<h-.73;j++)
      add(bay*pitch,end-.224,H+.24+j*.81,pitch-.058,.025,.025,bronze)
  }
  for(const y of [.16,7.18])add(0,end-.28,H+y,20,.17,.24,stone)
  for(let j=-6;j<=6;j++)add(j*1.45,28.04,H+.004,.017,.008,5.48,stone)
  for(const d of [25.78,27.2,28.62,30.04])add(0,d,H+.006,20,.012,.024,'#a38873')
  add(0,20.9,14.46,20.6,.32,20,cream,true)
  for(const x of [-7,0,7]){
    add(x,21,14.26,6.6,.06,16,'#c7d6d7')
    for(let i=-3;i<=3;i++)add(x+i,21,14.16,.058,.14,16,bronze)
    for(const d of [15,19,23,27])add(x,d,14.14,6.6,.18,.082,bronze)
    add(x,27,12.75,.06,2.66,.06,bronze)
    lamp(x,27,11.36,second)
  }
  // Keep original fixture indices stable for the Grand Stair.
  const bayLights=lights.length
  for(const k of sides){
    const a=k*axisBay
    add(a,bayDepth,5.73,.052,1.08,.052,gold)
    lamp(a,bayDepth,5,first)
    for(const j of sides){
      add(a+j*.28,bayDepth,5,.034,.26,.55,gold)
      add(a,bayDepth+j*.28,5,.53,.26,.034,gold)
    }
  }
  // West elevation, three recessed arches and separate hinged pairs.
  const bays=[-5.6,0,5.6]
  for(const x of bays){
    first.doors.push([x,0,2.4,0])
    first.features.push({id:id+(x===0?'-main':'-bay'+x),kind:'exit',name:x===0?'Michigan Avenue':'',
      x,z:0,publicEntry:true,outdoors:true,to:[]})
    for(const k of sides){
      const hinge=x+k*1.2
      leaves.push({k,hinge,x:x+k*.6,z:0,a:0,w:1.2,t:.07})
      barrier(x+k*1.27,0,0,.14,2.76,.26,bronze)
      add(x+k*1.76,0,1.38,.84,2.76,.05,'glass',true)
    }
    add(x,0,2.86,4.4,.2,.32,bronze,true)
    for(let i=-10;i<=10;i++){
      const u=i*.21,h=3.15+Math.sqrt(2.21**2-u*u)
      add(x+u,0,(h+2.96)/2,.21,h-2.96,.05,'glass',true)
      add(x+u,0,(6.3+h)/2,.21,6.3-h,.62,stone)
      add(x+u,-.35,h,.22,.19,.24,cream)
    }
  }
  for(const k of sides){
    barrier(k*2.8,0,0,1.2,6.3,.68)
    barrier(k*10.9,0,0,6.2,6.3,.68)
    for(const x of [2.8,8.35,13.45])for(const y of [.3,3.1,5.87])add(k*x,-.39,y,1.09,.23,.29,cream)
    for(let j=0;j<11;j++)add(k*10.9,-.35,.45+j*.49,6.18,.028,.032,stone)
    barrier(k*11.65,5.45,0,.62,.52,2.7,oak)
    add(k*11.94,5.45,.79,.08,.54,2.7,oak,true)
  }
  // Open interior passages. Keep exterior indices and exit features intact.
  for(const k of sides)first.doors.push([k*axisBay,-foot,bayClear,0])
  // The crossing from the lobby into the grand stair remains open.
  // Two broad stair runs separated by a landing. Resolve the actual street
  // height at build time; no terrain cut across the gardens or courtyard.
  const porch=[0,2,2.38,2.76,3.14,3.52,3.9,4.28,6.44,6.82,7.2,7.58,7.96,8.34,8.72,entry]
  const drops=porch.slice(1).map((v,i)=>i<7?i:i-1)
  let floor,terrain,origin,last=0,open=0,riser=.15
  function outside(z){
    const i=porch.findIndex(v=>v>z)
    return i>0?-drops[i-1]*riser:-14*riser
  }
  const paved=(a,b)=>{
    const [x,z]=local(a,b)
    return at(x,z)!=null||lions.some(([u,v])=>Math.abs(x-u)<1&&Math.abs(z-v)<2)
  }
  // Only barriers contribute to routing. Treads are supporting surfaces.
  for(const p of contacts){
    if(p.stair)continue
    const bottom=p.y-p.h/2
    obstacles.push([p.x,bottom,p.z,p.w,p.h,p.t])
    for(const f of plans)for(const r of f.rooms){
      const a=Math.max(p.x-p.w/2,r.x),b=Math.min(p.x+p.w/2,r.x+r.w)
      const u=Math.max(p.z-p.t/2,r.z),v=Math.min(p.z+p.t/2,r.z+r.d)
      if(b<=a||v<=u)continue
      const y=at((a+b)/2,(u+v)/2)??f.y
      if(bottom>y+1.85||bottom+p.h<y+.12)continue
      f.footprints.push({kind:p.guard||p.h>1.2?'partition':'furniture',points:[[a,u],[b,u],[b,v],[a,v]]})
    }
  }
  const inside=(ring,x,z)=>{
    let yes=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[u,v]=ring[j]
      if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes
    }
    return yes
  }
  function pose(p,fraction){
    const a=p.k*fraction*Math.PI/2
    return {a,x:p.hinge-p.k*p.w/2*Math.cos(a),z:p.k*p.w/2*Math.sin(a)}
  }
  const fixed=obstacles.length
  function reviewObstacles(){
    if(!leaves.every(p=>p.hit&&p.group))return obstacles
    const snapshot=obstacles.slice(0,fixed)
    for(const p of leaves){
      const {x,z}=pose(p,1)
      snapshot.push([x,0,z,p.t,2.76,p.w])
    }
    return snapshot
  }
  function liveLeaf(p){
    const insideWidth=Math.max(0,p.w*Math.cos(p.a))
    if(insideWidth>.005)obstacles.push([p.x,0,-.015,insideWidth,2.76,.03])
  }
  function update(){
    const player=G.player?.pos,now=performance.now()
    if(!player||!origin||now-last<4)return
    const [x,z]=local(player.x-origin.x,player.z-origin.z)
    const goal=Math.abs(x)<7.3&&Math.abs(z)<3.25&&Math.abs(player.y-origin.y-floor)<2.4?1:0
    const step=Math.min(100,now-last)*.004
    last=now
    if(goal===open)return
    obstacles.length=fixed
    open+=Math.max(-step,Math.min(step,goal-open))
    for(const p of leaves){
      Object.assign(p,pose(p,open))
      liveLeaf(p)
      if(p.group)p.group.rotation.y=p.a
      if(p.hit){
        const [u,v]=world(p.x,p.z)
        Object.assign(p.hit,{x:u+origin.x,z:v+origin.z,c:Math.cos(angle+p.a),s:Math.sin(angle+p.a)})
      }
    }
  }
  const matches=(p,x,z)=>{
    const a=x-p.x,b=z-p.z,co=Math.cos(p.a||0),si=Math.sin(p.a||0)
    return Math.abs(a*co-b*si)<p.w/2&&Math.abs(a*si+b*co)<p.t/2
  }
  const corners=plans.flatMap(f=>f.rooms.flatMap(r=>[world(r.x,r.z),world(r.x+r.w,r.z),
    world(r.x,r.z+r.d),world(r.x+r.w,r.z+r.d)]))
  const xx=corners.map(p=>p[0]),zz=corners.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...xx),maxX:Math.max(...xx),minZ:Math.min(...zz),maxZ:Math.max(...zz)}
  const art={id,door,paved,floorMapBounds,entryId:id+'-main',approach:12,pitch:-.13,
    streetEdges:new Set(),wall(){},roof(b,top){return {clipped:true,height:()=>top}},
    components:[...panes.map((p,i)=>({id:'pane-'+i,glass:true,lightSource:false})),
      ...leaves.map((p,i)=>({id:'leaf-'+i,glass:true,lightSource:false})),
      ...lights.map(({position,floorId},i)=>({id:'pendant-'+i,glass:false,lightSource:true,
        light:{kind:'lamp',position,floorId,color:'#ffe1b3',control:'always',groupId:id}}))],
    tickEntry:update,splitContact:i=>i===edge,
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      update()
      if(lions.some(([u,v])=>Math.abs(x-u)<.9&&Math.abs(z-v)<1.87))return true
      const y=at(x,z)
      if(y!=null)return leaves.some(p=>matches(p,x,z))||contacts.some(p=>!p.stair&&
        p.y-p.h/2<y+1.85&&p.y+p.h/2>y+.16&&matches(p,x,z))
      return inside(rings[0],x,z)&&!rings.slice(1).some(r=>inside(r,x,z))
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz),h=at(x,z)
      if(h==null)return
      update()
      return floor+(z>0?outside(z):h)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),h=at(x,z)
      if(h==null||z>=-.1)return
      const delta=y+terrain(dx,dz)-floor-h
      if(delta<-.65||delta>2.8)return
      const f=(-z>=upper||(-z>=mid&&Math.abs(x)>=6.8))?second:first
      const room=locate(f,x,z)
      if(!room)return
      return {name,plans,id:f.id,room:room.name||(room.id.endsWith('-bay')?'Michigan Avenue Lobby':'Woman’s Board Grand Staircase'),x,z,
        planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground;origin=offset
      const street=ground(...world(0,entry))
      floor=street+2.1
      // Only compensate for a local high spot within the supported
      // lobby. Never take a roof return as the threshold datum.
      for(let x=-13;x<=13;x+=2)for(let z=-17;z<=0;z++)if(z>=-11||inBay(Math.abs(x),-z))
        floor=Math.max(floor,Math.min(street+2.45,ground(...world(x,z))+.16))
      riser=(floor-street)/14
      if(!store)return
      function hit(p,extra){
        const [a,b]=world(p.x,p.z),y=offset.y+floor+p.y
        return store.add(solid(a+offset.x,b+offset.z,p.w/2,p.t/2,angle+(p.a||0),
          y-p.h/2,y+p.h/2,'wall',extra))
      }
      for(const p of contacts)hit(p,p.stair?{stair:true}:{noGrip:true})
      for(const [x,z] of lions)hit({x,z,w:1.8,t:3.74,h:1.52,y:ground(...world(x,z))-floor+.76})
      for(let i=0;i<drops.length;i++){
        const a=porch[i],b=porch[i+1]
        hit({x:0,z:(a+b)/2,w:32,t:b-a,h:.22,y:-drops[i]*riser-.11},{stair:true})
      }
      for(const x of [-8.5,-2.8,2.8,8.5])
        hit({x,z:5.22,y:outside(5.22)+.98,w:1.5,t:1.5,h:1.96},{noGrip:true})
      for(const x of [-11,11,-1.7,1.7])for(let i=1;i<drops.length;i++){
        const a=porch[i],b=porch[i+1]
        hit({x,z:(a+b)/2,y:.45-drops[i]*riser,w:.055,t:b-a,h:.9},{noGrip:true})
      }
      // Reuse the current pose even if the old block streamed out mid-swing.
      obstacles.length=fixed
      for(const p of leaves){
        Object.assign(p,pose(p,open))
        p.hit=hit({...p,y:1.38,h:2.76},{sweepRadius:2.6,noGrip:true})
        liveLeaf(p)
      }
    },
    drawElevation(b,{i,box,T,parent,top}){
      if(i!==edge)return false
      const base=floor??b.base+2.1
      b.doors.push({...door,y:base})
      function draw(x,y,z,w,h,t,color){
        const [a,d]=world(x,z)
        box(a,base+y,d,w,h,t,angle,color,'windowFrame')
      }
      for(const p of pieces)if(!p.openwork)draw(p.x,p.y,p.z,p.w,p.h,p.t,p.color)
      for(let i=0;i<drops.length;i++){
        const a=porch[i],b=porch[i+1],h=(14-drops[i])*riser+.24
        draw(0,-drops[i]*riser-h/2,(a+b)/2,32,h,b-a,stone)
        for(const x of [-11,11,-1.7,1.7]){
          if(i===0)continue
          draw(x,.89-drops[i]*riser,(a+b)/2,.046,.055,b-a,bronze)
          draw(x,.445-drops[i]*riser,(a+b)/2,.042,.89,.042,bronze)
        }
      }
      for(const x of [-8.5,-2.8,2.8,8.5]){
        const y=outside(5.22)
        draw(x,y+.58,5.22,1.32,1.16,1.32,stone)
        draw(x,y+1.24,5.22,1.54,.16,1.54,cream)
        draw(x,y+1.54,5.22,.92,.44,.92,stone)
        draw(x,y+1.85,5.22,1.5,.18,1.5,marble)
        for(let j=0;j<9;j++){
          const t=j*2.4
          draw(x+.49*Math.sin(t),y+2.03+.07*Math.cos(j),5.22+.49*Math.cos(t),
            .42,.33,.42,j%3?'#526541':'#783938')
        }
      }
      const high=top-base
      if(high>6.3)draw(0,(high+6.3)/2,0,28,high-6.3,.6,stone)
      for(const y of [6.45,6.92,high-1.2,high-.3])draw(0,y,.47,28,.29,.6,cream)
      for(const x of bays){
        draw(x,9.35,.34,4.4,4.38,.1,bronze)
        for(let j=-11;j<=11;j++){
          const h=Math.sqrt(2.23**2-(j*.194)**2)
          draw(x+j*.194,11.54+h/2,.34,.194,h,.1,bronze)
          draw(x+j*.194,11.54+h,.5,.2,.22,.27,cream)
        }
        for(const k of sides){
          draw(x+k*2.38,9.52,.6,.43,4.81,.52,marble)
          draw(x+k*2.38,11.84,.6,.68,.4,.68,cream)
        }
      }
      const root=new T.Group()
      root.position.set(dx,base,dz);root.rotation.y=angle
      parent.add(root)
      if(origin)for(const k of sides){
        const [u,v]=world(k*baySeat,-bayDepth)
        addBench(parent,new T.Matrix4().makeRotationY(angle-k*Math.PI/2).setPosition(u,base,v),origin)
        const [a,b]=world(k*11.65,-5.45)
        addBench(parent,new T.Matrix4().makeRotationY(angle-k*Math.PI/2).setPosition(a,base,b),origin)
      }
      const cube=new T.BoxGeometry()
      const glass=new T.MeshPhongMaterial({color:0x92b7ba,shininess:85,transparent:true,opacity:.32,depthWrite:false})
      const brass=new T.MeshStandardMaterial({color:0x715e45,roughness:.32,metalness:.35})
      const glazing=new T.InstancedMesh(cube,glass,panes.length)
      panes.forEach((p,n)=>glazing.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.t).setPosition(p.x,p.y,p.z)))
      glazing.onBeforeRender=update;glazing.userData.glass=true;root.add(glazing)
      for(const p of leaves){
        const g=p.group=new T.Group()
        g.position.x=p.hinge;g.rotation.y=p.a;root.add(g)
        function part(x,y,w,h,mat){
          const m=new T.Mesh(cube,mat)
          m.position.set(-p.k*x,y,0);m.scale.set(w,h,mat===glass ? .03 : .07)
          m.userData.glass=mat===glass;m.userData.lightSource=false;g.add(m)
        }
        part(.6,1.38,1.08,2.58,glass)
        for(const x of [.03,1.17])part(x,1.38,.06,2.76,brass)
        for(const y of [.045,2.715])part(.6,y,1.08,.09,brass)
        part(.6,1.07,1.08,.06,brass)
      }
      finishCourt(T,root,beams,glazing)
      for(const n of [3,9,bayLights,bayLights+1]){
        const light=new T.PointLight(0xffe1b3,n>=bayLights?43:n===3?65:112,n>=bayLights?8:16,2)
        light.position.set(...lights[n].position);light.position.y-=.18;root.add(light)
      }
      // Original simplified patinated studies of the two Kemeys lions.
      // Long axis north/south, heads turned toward the west sidewalk.
      const masses=[]
      for(const [x,z] of lions){
        const y=terrain?terrain(...world(x,z))-base:-2.1,k=Math.sign(x)
        draw(x,y+.68,z,1.8,1.36,3.74,'#8d897e')
        draw(x,y+1.44,z,1.92,.16,3.85,stone)
        draw(x,y+.13,z,1.97,.26,3.94,'#aca597')
        function mass(a,b,h,w,t,r){
          masses.push([x+k*a,y+1.52+h,z+b,w,r,t])
        }
        mass(0,0,1.16,.49,1.45,.55)
        mass(0,-.89,1.21,.53,.62,.63)
        mass(0,.85,1.41,.65,.75,.86)
        mass(.1,1.28,1.9,.49,.53,.52)
        mass(.13,1.7,1.79,.28,.29,.23)
        for(const side of sides){
          for(const b of [-1,.95]){
            const a=side*.33,u=b+(k<0?side*.17:0)
            mass(a,u,.63,.164,.21,.65)
            mass(a,u+.12,.12,.19,.33,.14)
          }
          mass(.1+side*.34,1.18,2.27,.14,.14,.18)
          for(let n=0;n<5;n++)mass(side*(.5-.023*n),.89+.09*n,1.28+.17*n,.22,.32,.37)
        }
        for(let n=0;n<11;n++)mass(.25+.43*Math.sin(n*.38),-1.28-.35*Math.sin(n*.23),1.46-n*.118,.07,.08,.14)
      }
      const geo=new T.SphereGeometry(1,12,9)
      const patina=new T.MeshStandardMaterial({color:0x417367,metalness:.34,roughness:.59})
      const pair=new T.InstancedMesh(geo,patina,masses.length)
      masses.forEach(([x,y,z,w,h,d],i)=>pair.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)))
      pair.castShadow=true;pair.name='Michigan Avenue lions';root.add(pair)
      glazing.addEventListener('dispose',()=>{glass.dispose();brass.dispose();cube.dispose()})
      pair.addEventListener('dispose',()=>{geo.dispose();patina.dispose()})
      return true
    }}
  return art
}

// All detail is local to the elevation group and shares its stream lifetime.
function finishCourt(T,root,beams,owner){
  const resources=[]
  function batch(geometry,material,items){
    const mesh=new T.InstancedMesh(geometry,material,items.length)
    items.forEach(([matrix,color],i)=>{
      mesh.setMatrixAt(i,matrix)
      mesh.setColorAt(i,new T.Color(color))
    })
    root.add(mesh)
    resources.push(geometry,material)
  }
  const axis=new T.Vector3(0,0,1)
  batch(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.46}),beams.map(({a,b,w,h,color})=>{
    const start=new T.Vector3(...a),delta=new T.Vector3(...b).sub(start)
    const scale=new T.Vector3(w,h,delta.length()+.008)
    const center=start.addScaledVector(delta,.5)
    const rotation=new T.Quaternion().setFromUnitVectors(axis,delta.normalize())
    return [new T.Matrix4().compose(center,rotation,scale),color]
  }))
  // Torso study. Lofts through angled sections, cut shoulders and thighs.
  const vertices=[],indices=[]
  const sections=[
    [0,.265,.16,.02],[.14,.34,.216,.02],[.32,.357,.244,.044],
    [.48,.315,.22,.054],[.65,.276,.197,.03],[.83,.302,.223,-.018],
    [1,.353,.24,-.041],[1.12,.405,.243,-.051],[1.23,.428,.196,-.04],
    [1.304,.247,.141,-.029],[1.36,.117,.106,-.016],[1.4,.106,.093,-.014],
    [1.403,0,0,-.014]]
  sections.forEach(([y,w,d,shift],i)=>{
    for(let j=0;j<24;j++){
      const a=j*Math.PI/12+.31*y,x=Math.cos(a),z=Math.sin(a)
      vertices.push(shift+w*x,4.78+y+.047*x*Math.sin(4*y),
        -cross-.37+d*z+.03*Math.sin(5*y)+.022*Math.cos(3*a))
      const n=i*24+j,m=i*24+(j+1)%24
      if(i)indices.push(n-24,n,m,m,m-24,n-24)
    }
  })
  const torso=new T.BufferGeometry()
  torso.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  torso.setIndex(indices);torso.computeVertexNormals()
  const patina=new T.MeshStandardMaterial({color:0x54473c,metalness:.43,roughness:.38})
  const bronzeStudy=new T.Mesh(torso,patina)
  bronzeStudy.name='Landing · historical bronze study'
  root.add(bronzeStudy)
  resources.push(torso,patina)
  // Irregular leaded pieces in five lancets. All vertices sit against the
  // far gallery wall, beyond the last step. No billboard or external image.
  const positions=[],colors=[],lead=new T.Color(0x281f28)
  let seed=1917
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const tone=(x,y)=>{
    const a=Math.abs(x),haze=rand()*.038
    const stream=.026*Math.sin(31*y)+.019*Math.cos(y*18)
    const water=Math.abs(x-stream)
    if(y<.053)return rand()<.4?0xdba453:0x584534
    if(y<.17&&a<.32+haze)return rand()<.24?0xf9dec0:0x517d9e
    if(y<.45&&water<.026+.075*(.45-y)+haze*.6)
      return rand()<.57?0xfff2d4:0x99c6e1
    if(y<.32+.29*a+haze+.046*Math.sin(x*25))
      return rand()<.45?0x283659:0x575076
    const bank=a+.034*Math.sin(39*y+8*x)+haze
    if(bank>.34&&y<.86||bank>.22&&y<.58||y<.42){
      if(Math.abs(a-.367+.061*Math.sin(y*6))<.013&&y<.74)return 0x33283b
      return [0x183f48,0x27635c,0x568156,0x86a03f,0xdbc145,0xd8753e][Math.floor(rand()*6)]
    }
    if(y<.47+.18*Math.max(0,1-4*Math.abs(x-.025))+haze)
      return y>.604?0xffc4a6:0x796ca7
    if(y<.53+a*.19+haze)return 0x4b5993
    if(y<.684+haze)return 0xffcc79
    if(y<.775+.03*Math.sin(14*x)+haze)return 0xf59d89
    return y<.865+haze?0xb08bb6:0x557cc2
  }
  function piece(points){
    const u=points.reduce((a,p)=>a+p[0],0)/4,v=points.reduce((a,p)=>a+p[1],0)/4
    const color=new T.Color(tone(u/4.877,v/7.01)).multiplyScalar(.7+.62*rand())
    for(const j of [0,1,2,0,2,3]){
      const [x,y]=points[j]
      positions.push(x,H+.24+y,-end+.193)
      colors.push(lead.r,lead.g,lead.b)
    }
    for(const j of [0,1,2,0,2,3]){
      const [x,y]=points[j]
      positions.push(u+.935*(x-u),H+.24+v+.935*(y-v),-end+.204)
      colors.push(color.r,color.g,color.b)
    }
  }
  const pitch=4.877/5
  for(let bay=-2;bay<=2;bay++){
    const height=7.01-Math.abs(bay)**1.55*.56
    const rows=Math.round(height/.088),cols=13
    let last
    for(let j=0;j<=rows;j++){
      const line=[]
      for(let i=0;i<=cols;i++){
        const u=(i+(i&&i<cols?(rand()-.5)*.54:0))/cols-.5
        const t=(j+(j&&j<rows?(rand()-.5)*.56:0))/rows
        const top=height-.73*(1-Math.sqrt(1-4*u*u))
        line.push([pitch*bay+u*(pitch-.065),t*height+(top-height)*t**8])
        if(i&&j)piece([last[i-1],last[i],line[i],line[i-1]])
      }
      last=line
    }
  }
  const panes=new T.BufferGeometry()
  panes.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  panes.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const glass=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
  const windowStudy=new T.Mesh(panes,glass)
  windowStudy.name='Hartwell Memorial Window · interpretive study'
  root.add(windowStudy)
  resources.push(panes,glass)
  const wash=new T.PointLight(0xffefd6,105,13,2)
  wash.position.set(0,8.6,-17.9)
  root.add(wash)
  owner.addEventListener('dispose',()=>resources.forEach(r=>r.dispose()))
}
