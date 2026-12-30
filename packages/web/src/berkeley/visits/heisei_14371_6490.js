// map-ref: kyohaku-heisei-1 | Kyoto National Museum, Heisei Chishinkan
// https://www.kyohaku.go.jp/jp/assets/about/facilities/floorguide_en.pdf
// Official guide modified 2026-08-13. p3 1F south entrance, information,
// gallery spine and Sculpture 1F-1. p2 Kitajima photographs: approach,
// end elevation, garden glazing, pale counter, bridge and central hall.
// https://www.kyohaku.go.jp/eng/about/facilities/ | reviewed 2026-12-28.
// OSM contributors ODbL 457378541 (2023-08-02), 457378542, 457378543;
// OpenFreeMap 20261220 14/14371/6490. Way 379631490 ends at the porch.
// Estimated heights, glass track and leaf type, furnishings, gallery fit,
// terrain and plan registration. No panorama or measured door schedule.
// Official guide p3: open south side of 1F-1, central throat to 1F-2,
// four south openings and three short cross walls. Preserve the established
// hall registration. Gallery fit and changing displays are interpretive.
// https://www.kyohaku.go.jp/eng/exhibitions/feature/b/2026_tea/
// https://www.smartmagazine.jp/kansai/article/sight/71/ (Sculpture)
// West entrance, vertical links and other levels remain outside this study.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='kyohaku-heisei',name='Heisei Chishinkan'
const angle=-Math.atan(.049),c=Math.cos(angle),s=Math.sin(angle)
const stone='#dbcbb1',plaster='#efe9db',oak='#c49764',metal='#666667'
const glass='glass',dark='#353638',signs=[-1,1]
export function apply(data,frame,key,i,j){
  if(i!==14371||j!==6490)return
  const [u,v]=frame.position(34.9904949,135.7726291)
  const dx=u-5.9*c+17.6*s,dz=v+5.9*s+17.6*c
  const world=(x,z)=>[dx+c*x+s*z,dz-s*x+c*z]
  const local=(x,z)=>[(x-dx)*c-(z-dz)*s,(x-dx)*s+(z-dz)*c]
  const keys=[
    [[-82.2,-.1],[-81.75,-31],[-8.64,-31.14],[51.29,-29.67],[51.08,-14],[12.03,.18]],
    [[-82.2,-.1],[.23,-.22],[-.08,13.51],[-82,13.6]],
    [[-8.42,13.43],[-3.53,13.19],[-3.31,17.59],[-8.7,17.85]]
  ]
  const owners=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.length||Math.hypot(b.x-u,b.z-v)>110)continue
    const ring=b.rim[0].map(p=>local(...p))
    const n=keys.findIndex(points=>points.every(([a,b])=>ring.some(([x,z])=>
      Math.hypot(x-a-5.9,z-b+17.6)<1.15)))
    if(n<0)continue
    if(owners[n]||b.rim.length!==1||b.authored||b.campusArt||b.model||b.protected||
      b.profile||b.residence||b.entryId||b.lift||b.tiered||b.draw)return
    owners[n]=b
  }
  if(!owners[0]||!owners[1]||!owners[2])return
  // One perimeter across the two internal parcel seams. Retain the north
  // setback and east link; the separate U-shaped neighbour stays untouched.
  const outline=[[-76.1,-4.2],[-76.1,-48.8],[-2.6,-48.8],[-2.6,-45],
    [6.7,-45],[6.7,-47],[57,-47],[57,-31.7],[18.1,-31.7],[18.1,-17.6],
    [5.9,-17.6],[5.9,-4.2],[2.6,-4.2],[2.6,0],[-2.6,0],[-2.6,-4.2]]
  const art=museum(world,local,outline)
  for(const cell of data.cells.values())if(cell.houses.some(b=>b===owners[1]||b===owners[2]))
    cell.houses=cell.houses.filter(b=>b!==owners[1]&&b!==owners[2])
  Object.assign(owners[0],handmade,{name,anchor:art.door,campusArt:art,height:16,
    rim:[outline.map(p=>world(...p))],shape:'flat',levels:3,pitched:false,
    unknown:false,colour:stone,tile:metal})
  if(data.mask){
    const prev=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(x,z)||!!prev?.(x,z)
  }
  const fits=data.treeFits
  if(fits)data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&fits(x,z,r)
  southGate(data,frame)
}

function museum(world,local,rim){
  const [dx,dz]=world(0,0)
  const door={x:dx,z:dz,length:2.16,normal:angle,primary:true}
  const pieces=[],blocks=[],panes=[],seats=[],rooms=[],lights=[],doors=[]
  const plan={building:id,id:'1',floorLabel:'1F',revision:4,y:0,estimated:true,partial:true,
    source:'https://www.kyohaku.go.jp/jp/assets/about/facilities/floorguide_en.pdf#page=3',
    rooms,doors,footprints:[],furniture:[],windows:[],
    features:[{id:id+'-front',kind:'exit',name:'Front Entrance',x:0,z:0,to:[],publicEntry:true,outdoors:true}]}
  const plans=[plan]
  // x points east; d increases north from the south threshold.
  function room(id,name,l,r,a,b,kind='hall'){
    rooms.push({id,name,x:l,z:-b,w:r-l,d:b-a,kind})
  }
  room('entry','Front Entrance',-2.6,2.6,0,4.2)
  room('lobby','Lobby',-76.1,5.9,4.2,12.2)
  room('info','Information',-5,5.9,12.2,27.5)
  // Guide p3: the 1F shop opens directly east of Information.
  // Follow the registered setback rather than extending over the plaza.
  // https://www.kyohaku.go.jp/jp/visit/shop/ (cards and catalogues)
  // Furniture, stock, seating and room proportions are interpretive.
  const shopWest=5.9,shopEast=18.1,shopFront=17.6,shopBack=24
  room('shop','Museum Shop',shopWest,shopEast,shopFront,shopBack,'room')
  const first=shopFront+.08,lastEdge=shopBack-.09
  doors.push([shopWest,-(first+lastEdge)/2,0,lastEdge-first])
  room('spine','Gallery Passage',-63,-5,24,27.5,'passage')
  room('sculpture','1F-1 Sculpture',-50,-11,27.5,45.5,'room')
  room('feature','1F-2 Layered Histories',-63,-50,27.5,45.5,'room')
  const south=[
    ['script','1F-3 Calligraphy',-63,-47,-51.6],
    ['cloth','1F-4 Textiles and Costumes',-47,-34,-38.6],
    ['metal','1F-5 Metalwork',-34,-24.4,-28.8],
    ['lacquer','1F-6 Lacquerware',-24.4,-11,-19]
  ]
  doors.push([0,0,2.16,0],[0,-4.2,4.9,0],[-.5,-12.2,9,0],
    [-5,-25.75,0,3.5],[-30.5,-27.5,38.82,0],[-56.5,-27.5,3.6,0])
  for(const [key,label,l,r,entry] of south){
    room(key,label,l,r,12.2,24,'room')
    doors.push([entry,-24,1.6,0])
    if(l!==-63)doors.push([l,-22.75,0,2.32])
  }
  const locate=(x,d)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&-d>=r.z&&-d<=r.z+r.d+.0001)
  function add(x,d,y,w,h,t,color,solid=false,yaw=0){
    const row={x,z:-d,y,w,h,t,color,yaw}
    if(color===glass)panes.push(row)
    else pieces.push(row)
    if(solid)blocks.push(row)
    return row
  }
  const wall=(x,d,w,t,h=6,color=stone)=>add(x,d,h/2,w,h,t,color,true)
  const panel=(x,d,w,t,h)=>wall(x,d,w,t,h,glass)
  for(const r of rooms){
    const x=r.x+r.w/2,d=-r.z-r.d/2,h=r.id==='entry'?3.35:r.id==='lobby'?9:6
    add(x,d,-.32,r.w,.64,r.d,r.kind==='room'?'#746d64':'#898985')
    add(x,d,h+.09,r.w,.18,r.d,plaster,true)
    for(let k=1;k<r.w/1.6;k++)add(r.x+k*1.6,d,.003,.012,.006,r.d,'#666762')
  }
  // Fixed side lights sit behind both fully retracted leaves.
  for(const k of signs){
    panel(k*1.84,.23,1.52,.04,2.7)
    panel(k*2.56,2.1,.06,4.2,3.35)
    for(const x of [1.12,2.53])add(k*x,.23,1.35,.075,2.7,.12,metal)
    add(k*2.55,4.17,1.675,.1,3.35,.12,metal,true)
  }
  add(0,.23,3.025,5.2,.65,.14,metal,true)
  add(0,2.05,3.47,5.5,.1,4.75,dark)
  // Garden-facing curtain wall with alternating vertical fins.
  for(const [l,r] of [[-76.1,-2.6],[2.6,5.9]]){
    panel((l+r)/2,4.2,r-l,.08,9)
    const n=Math.ceil((r-l)/1.4)
    for(let i=0;i<=n;i++){
      const x=l+(r-l)*i/n
      add(x,4.11,4.5,.075,9,.23,metal)
      add(x,3.98,5.6,.062,6.8,.035,stone)
    }
  }
  add(-35.1,4.19,6.24,82,.1,.16,metal)
  add(0,4.2,6.25,5.2,5.5,.08,glass,true)
  add(-35.1,8.1,9.27,84,.3,12,metal)
  add(-35.1,2.12,9.28,84,.33,.12,dark)
  panel(5.9,8.2,.09,8,9)
  // Rear and east envelope following the union. Internal sides are
  // independently bounded at the edge of the playable gallery route.
  for(let i=0;i<10;i++){
    const [a,b]=rim[i],[x,z]=rim[i+1]
    wall((a+x)/2,-(b+z)/2,Math.abs(x-a)+.16,Math.abs(z-b)+.16,16)
  }
  wall(5.9,14.86,.18,5.32,16)
  add(-35.1,12.23,12.5,82,7,.28,stone)
  add(-35.1,12.23,7.5,82,3,.28,stone,true)
  add(5.9,8.2,12.5,.17,7,8,stone)
  for(let j=0;j<4;j++)add(-35.1,12.08,9.5+j*1.75,82,.024,.026,'#b4a792')
  for(let j=1;j<30;j++)add(-76.1+j*2.72,12.08,12.5,.019,7,.022,'#b4a792')
  wall(-40.05,12.2,72.1,.23,6)
  wall(4.95,12.2,1.9,.23,6)
  wall(-5,18.1,.18,11.8)
  // The shell already carries the south and east sides. Finish only
  // the return behind the shop and the wall at the end of Information.
  wall(shopWest,(shopBack+.09+27.41)/2,.18,27.41-shopBack-.09)
  wall((shopEast-.08+shopWest-.09)/2,shopBack,shopEast-.08-shopWest+.09,.18)
  wall(-2.55,27.5,16.9,.18)
  // Bound the gallery suite once. All openings run down to the slab.
  const across=(l,r,d)=>wall((l+r)/2,d,r-l,.18,6,plaster)
  const along=(x,a,b)=>wall(x,(a+b)/2,.18,b-a,6,plaster)
  along(-63,12.315,45.41)
  along(-11,12.315,23.91)
  along(-11,27.5,45.41)
  along(-50,27.41,45.41)
  across(-63.09,-10.91,45.5)
  across(-62.91,-58.3,27.5)
  across(-54.7,-50.09,27.5)
  let start=-62.91
  for(const [key,label,l,r,entry] of south){
    across(start,entry-.8,24)
    start=entry+.8
    if(l!==-63)along(l,12.315,21.59)
  }
  across(start,-5,24)
  // Recessed vitrine. Opaque backing, transparent front and sides,
  // a single solid envelope for the visitor limit and both maps.
  function vitrine(x,d,w,h,front,island=false){
    const t=1.1
    blocks.push({x,z:-d,w,t,h,y:h/2,yaw:0})
    add(x,d,.32,w,.64,t,dark)
    add(x,d,.67,w,.06,t,stone)
    add(x,d,h-.07,w,.14,t,metal)
    const span=h-.84,y=.7+span/2
    if(island)add(x,d-front*.535,y,w,span,.03,glass)
    else add(x,d-front*.52,y,w,span,.06,'#52493f')
    add(x,d+front*.535,y,w,span,.03,glass)
    for(const k of signs){
      add(x+k*(w/2-.02),d,y,.04,span,.98,glass)
      add(x+k*(w/2-.034),d+front*.50,y,.068,span,.04,metal)
    }
    lights.push([x,h-.1,d+front*.32])
  }
  // Calligraphy and textiles use tall hanging mounts, objects low cases.
  for(const [key,label,l,r] of south){
    const x=(l+r)/2,w=r-l-2
    const tall=key==='script'||key==='cloth'
    vitrine(x,13,w,tall?3.65:1.92,1)
    for(let j=-1;j<=1;j++){
      const u=x+j*w*.29
      if(tall){
        add(u,12.84,2.06,1.65,2.42,.06,key==='script'?'#b29b71':'#884836')
        add(u,12.88,2.06,1.29,1.86,.02,key==='script'?'#eadfbc':'#cca45d')
        if(key==='cloth')for(const k of signs)
          add(u+k*1.08,12.84,2.65,.51,.96,.06,'#884836')
      }else{
        add(u,13,.79,1.34,.18,.72,'#b8ab94')
        if(key==='lacquer'){
          add(u,13,1.05,.81,.34,.52,'#60291f')
          add(u,13,1.245,.84,.05,.55,'#c09249')
          add(u,13,1.32,.84,.1,.55,'#382623')
        }else{
          for(const k of signs)add(u+k*.26,13,1.01,.07,.26,.23,dark)
          add(u,13,1.17,1.01,.06,.14,'#baa878')
        }
      }
    }
    vitrine(x,17.8,w*.52,1.37,-1)
  }
  vitrine(-56.5,44.6,10,2.55,-1)
  // A dated installation study, not a live exhibition feed.
  // https://www.kyohaku.go.jp/eng/exhibitions/feature/b/2026_tea/
  // NDL 1114551, 茶入茶碗名器百図 上巻, 喜左衛門井戸. The protective
  // materials are documented. Case sequence and mounts are interpretive.
  for(const x of [-60,-53]){
    vitrine(x,36.4,3.05,1.52,-1,true)
    add(x,36.4,.79,2.54,.18,.79,'#d0bea4')
  }
  // A purple crepe cushion and a black lacquer inner box.
  for(let i=0;i<3;i++)
    add(-60.38,36.4,.896+i*.032,.41-i*.034,.032,.37-i*.026,['#503a55','#765576','#5a435d'][i])
  function casket(x,w,h,color,edge){
    const t=w-.024
    add(x,36.4,.888,w,.016,t,color)
    for(const k of signs){
      add(x+k*(w-.014)/2,36.4,.896+h/2,.014,h,t,color)
      add(x,36.4+k*(t-.014)/2,.896+h/2,w-.028,h,.014,color)
    }
    // Detached lid next to the open box, within the same glass envelope.
    add(x+w+.052,36.4,.9,w,.04,t,color)
    add(x+w+.052,36.4,.924,w-.018,.008,t-.018,edge)
  }
  casket(-59.93,.221,.176,'#211e22','#423027')
  casket(-53.87,.32,.251,'#b79060','#d6b984')
  casket(-52.98,.423,.33,'#d2b58a','#e6cfaa')
  // Raised close-view mount and a low, warm wash in the north wall case.
  add(-56.5,44.58,.899,1.21,.398,.72,'#625143')
  add(-56.5,44.58,1.11,1.24,.024,.75,'#deceae')
  for(const k of signs)lights.push([-56.5+k*.64,2.45,44.47])
  // A reverse view through the eastern island and a clear stand-up lane.
  seats.push([-53,39.2])
  add(-53,39.2,.437,2.78,.1,.57,oak,true)
  for(const k of signs)add(-53+k,39.2,.194,.12,.388,.51,dark)
  // Viewing seat clear of the centre aisle, facing the passage.
  seats.push([-60,32])
  add(-60,32,.437,2.78,.1,.57,oak,true)
  for(const k of signs)add(-60+k,32,.194,.12,.388,.51,dark)
  // Low catalogue tables, a wall rack and a pause by the eastern end.
  // A single contact per display covers plinth, lip and merchandise.
  const inks=['#385065','#934637','#467469','#c09449','#72586b']
  for(const x of [9.15,13.05]){
    const d=21.05
    blocks.push({x,z:-d,w:2.48,t:1.06,h:1.08,y:.54,yaw:0})
    add(x,d,.06,2.12,.12,.78,dark)
    add(x,d,.47,2.34,.7,.96,oak)
    add(x,d,.86,2.48,.08,1.06,plaster)
    for(let i=0;i<5;i++)for(const k of signs){
      const u=x+(i-2)*.45,v=d+k*.235,h=.06+.035*((i+(k+1))%4)
      add(u,v,.9+h/2,.32,h,.39,'#f2e4c5')
      add(u,v,.906+h,.334,.012,.404,inks[i])
      add(u-.07,v,.915+h,.046,.006,.29,'#e8ce92')
    }
  }
  const rack=shopEast-.38
  blocks.push({x:rack,z:-20.65,w:.52,t:4.1,h:2.15,y:1.075,yaw:0})
  add(rack,20.65,.35,.52,.7,4.1,oak)
  add(rack+.22,20.65,1.425,.08,1.45,4.1,'#674633')
  for(let j=0;j<3;j++){
    const y=.72+j*.47
    add(rack-.04,20.65,y,.44,.04,4.1,oak)
    for(let i=0;i<10;i++){
      const d=18.85+i*.4
      add(rack+.145,d,y+.19,.07,.34,.25,plaster)
      add(rack+.105,d,y+.21,.01,.24,.21,inks[(i+j)%5])
    }
  }
  seats.push([15.4,22.9])
  add(15.4,22.9,.437,2.78,.1,.57,oak,true)
  for(const k of signs)add(15.4+k,22.9,.1935,.12,.387,.51,dark)
  for(const x of [8,12,16])for(const d of [19,22.5]){
    add(x,d,5.92,.34,.12,.34,dark)
    lights.push([x,5.92,d])
  }
  // Pale oak desk below the glazed bridge; circulation stays east of it.
  wall(-3.29,17.6,2.96,.83,1.02,oak)
  add(-3.29,17.6,1.055,3.08,.07,.95,plaster)
  for(let i=0;i<23;i++)add(-4.7+i*.125,17.17,.51,.018,.96,.025,'#aa7e50')
  add(0,9.8,4.53,11.8,.35,2.12,plaster,true)
  for(const d of [8.78,10.82]){
    add(0,d,5.23,11.8,1.05,.043,glass)
    add(0,d,5.77,11.8,.045,.06,metal)
  }
  for(const x of [-5.7,5.6])wall(x,9.8,.38,.38,4.4,plaster)
  for(const x of [-63,-41,-20]){
    seats.push([x,10.8])
    add(x,10.8,.437,2.78,.1,.57,oak,true)
    for(const k of signs)add(x+k,10.8,.194,.12,.388,.51,dark)
  }
  for(const x of [-41,-31,-21]){
    add(x,36,.235,3.6,.47,2.4,'#504941')
    add(x,36,.49,3.7,.04,2.5,stone)
    blocks.push({x,z:-36,w:3.7,t:2.5,h:.51,y:.255,yaw:0})
    add(x,36,1.16,2.36,1.3,1.8,'#79614b')
    add(x,36,1.87,2.5,.12,1.94,stone)
    blocks.push({x,z:-36,w:2.5,t:1.94,h:4.7,y:2.86,yaw:0})
    add(x,44.9,2.75,7,5.48,.55,'#504941',true)
  }
  for(const [a,b,d,h] of [[-72,5,6.7,8.92],[-72,5,11.1,8.92],[-3,4,16,5.92],
    [-4,4,23,5.92],[-60,-6,26,5.92],[-60,-52,33,5.92],[-60,-52,41,5.92],
    [-61,-13,16,5.92],[-61,-13,21,5.92],[-48,-12,33,5.92],[-48,-12,41,5.92]]){
    for(let x=a;x<=b;x+=4){
      lights.push([x,h,d])
      add(x,d,h,.34,.12,.34,dark)
    }
  }
  const paved=(x,z,pad=0)=>{
    const [a,b]=local(x,z)
    return (Math.abs(a)<=3+pad&&b>=-pad&&b<=15+pad)||
      rooms.some(r=>a>=r.x-pad&&a<=r.x+r.w+pad&&b>=r.z-pad&&b<=r.z+r.d+pad)
  }
  const corners=rooms.flatMap(r=>[r.x,r.x+r.w].flatMap(x=>[r.z,r.z+r.d].map(z=>world(x,z))))
  const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)}
  let floor,terrain,origin,slide=0,last=0
  const moving=signs.map(k=>({k,x:k*.54,z:0,w:1.08,t:.055}))
  function update(){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now()
    if(now-last<5)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const target=Math.abs(x)<2.7&&Math.abs(z)<3.4&&Math.abs(p.y-origin.y-floor)<2.7?1:0
    const amount=Math.min(.1,(now-last)/1000)*3
    last=now
    if(slide===target)return
    slide+=Math.max(-amount,Math.min(amount,target-slide))
    for(const leaf of moving){
      leaf.x=leaf.k*(.54+1.24*slide)
      leaf.map[0]=leaf.x
      if(leaf.group)leaf.group.position.x=leaf.x
      if(leaf.hit){
        const [u,v]=world(leaf.x,leaf.z)
        leaf.hit.x=u+origin.x
        leaf.hit.z=v+origin.z
      }
    }
  }
  const contains=(p,x,z)=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.t/2
  const groundBlocks=blocks.filter(p=>p.y-p.h/2<1.95)
  // Ground contacts are axis-aligned in plan space. Clip both map layers
  // to each room, never the physical shell or its collision boxes.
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
    plan.footprints.push({kind:p.h>2?'partition':'furniture',points})
    if(edgeX||edgeZ)continue
    obstacles.push([(x0+x1)/2,0,(z0+z1)/2,x1-x0,p.h,z1-z0])
  }
  for(const leaf of moving){
    leaf.map=[leaf.x,0,leaf.z,leaf.w,2.67,leaf.t]
    // Keep the route graph clear of transient closed leaves. The live
    // obstacle list follows the rendered pairs during both crossings.
    obstacles.push(leaf.map)
  }
  const art={id,door,entryId:id+'-front',approach:14,paved,plans,floorMapBounds,tickEntry:update,pitch:-.1,wall(){},
    components:[{id:'entry-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'downlight-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position:[position[0],position[1],-position[2]],floorId:'1',color:'#ffe3bb',control:'always',groupId:id}}))],
    splitContact:()=>true,
    roof(b,top){return {clipped:true,height:()=>top}},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>95||Math.abs(z)>105)return false
      update()
      if(groundBlocks.some(p=>contains(p,x,z))||moving.some(p=>contains(p,x,z)))return true
      if(locate(x,-z))return false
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
      if(Math.abs(x)>80||z>15||z< -46)return
      update()
      if(locate(x,-z))return floor
      if(z>=0&&z<=15&&Math.abs(x)<=3)return floor+(terrain(px,pz)-floor)*z/15
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),r=locate(x,-z)
      const feet=y+terrain(dx,dz)-floor
      if(!r||z>=0||feet<-.55||feet>4.5)return
      return {name,plans,id:'1',room:r.name,x,z,planAngle:-angle,obstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      floor=Math.max(b.base,ground(dx,dz))
      for(const r of rooms){
        const nx=Math.ceil(r.w/3),nz=Math.ceil(r.d/3)
        for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)
          floor=Math.max(floor,ground(...world(r.x+r.w*i/nx,r.z+r.d*j/nz)))
      }
      floor+=.06
      origin=offset
      if(!store)return
      for(const p of blocks){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle+p.yaw,y-p.h/2,y+p.h/2,'wall'))
      }
      for(const leaf of moving){
        const [x,z]=world(leaf.x,leaf.z),y=offset.y+floor
        leaf.hit=store.add(solid(x+offset.x,z+offset.z,.54,.028,angle,y,y+2.67,'smooth',
          {sweepRadius:2.4,noGrip:true}))
      }
      for(const r of rooms){
        const [x,z]=world(r.x+r.w/2,r.z+r.d/2),y=offset.y+floor
        store.add(solid(x+offset.x,z+offset.z,r.w/2,r.d/2,angle,y-.64,y,'wall'))
      }
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(i!==0)return true
      b.doors.push({...door,y:floor??b.base})
      const base=floor??b.base
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle+p.yaw,p.color)
      }
      if(terrain){
        const pt=(u,v)=>{
          const [x,z]=world(u,v)
          return [x,base+(terrain(x,z)-base)*v/15,z]
        }
        for(let n=0;n<30;n++)for(let k=-3;k<3;k++){
          const x=k,z=n*.5
          quad(pt(x,z),pt(x,z+.5),pt(x+1,z+.5),pt(x+1,z),(n+k)%3?'#b8b5ae':'#c5c0b7')
        }
      }
      if(origin)for(const [x,d] of seats){
        const [u,v]=world(x,-d)
        addBench(parent,new T.Matrix4().makeRotationY(angle)
          .scale(new T.Vector3(1,.487/.52,1)).setPosition(u,base,v),origin)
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
      // Stylised seated forms, modelled from the historical installation
      // silhouette. One instance batch across all three display islands.
      const forms=[]
      for(const x of [-41,-31,-21]){
        const k=x===-31?1:.81,bronze=x===-41?0x846544:x===-31?0xba8c43:0x694c38
        const part=(u,y,z,w,h,d,tint=bronze,rz=0)=>{
          const matrix=new T.Matrix4().makeRotationZ(rz)
          matrix.scale(new T.Vector3(w*k,h*k,d*k))
          matrix.setPosition(x+u*k,1.93+y*k,-36+z*k)
          forms.push([matrix,tint])
        }
        part(0,.18,0,1.12,.18,.79,0x513c2c)
        for(let j=0;j<16;j++){
          const a=j*Math.PI/8
          part(.92*Math.cos(a),.29,.64*Math.sin(a),.2,.23,.18,0x94713c)
        }
        part(0,.56,.05,1.04,.35,.68)
        part(0,1.14,-.04,.65,.85,.47)
        part(0,1.88,0,.25,.33,.25)
        part(0,2.22,.05,.39,.47,.38)
        part(0,2.51,.01,.4,.26,.39,0x332e29)
        part(0,2.77,.01,.18,.14,.18,0x332e29)
        part(0,2.17,.42,.055,.1,.055)
        for(const side of signs){
          part(side*.38,2.13,.04,.066,.19,.08)
          part(side*.15,2.25,.405,.081,.014,.016,0x422f22,-side*.08)
          part(side*.61,1.32,0,.205,.52,.24,bronze,side*.22)
          part(side*.45,.98,.33,.4,.15,.19,bronze,side*.27)
          part(side*.15,.93,.5,.21,.09,.13)
        }
        if(x===-31)for(let j=0;j<42;j++){
          const a=j*Math.PI/21
          part(Math.cos(a),2.03+Math.sin(a),-.52,.22,.035,.04,0xc6994d,a)
        }
      }
      const carving=new T.SphereGeometry(1,14,10)
      const patina=new T.MeshStandardMaterial({roughness:.58,metalness:.22})
      const works=new T.InstancedMesh(carving,patina,forms.length)
      forms.forEach(([matrix,tint],i)=>{
        works.setMatrixAt(i,matrix)
        works.setColorAt(i,new T.Color(tint))
      })
      works.addEventListener('dispose',()=>{carving.dispose();patina.dispose()})
      root.add(works)
      // Museum photograph 20261222_tea.jpg. Double profile with open mouth,
      // hollow foot, throwing ridges and a gently irregular stoneware lip.
      const profile=[[0,.012],[.018,.012],[.021,0],[.027,0],[.026,.009],
        [.028,.016],[.035,.021],[.043,.025],[.046,.029],[.05,.031],
        [.053,.036],[.057,.039],[.063,.048],[.067,.057],[.074,.079],
        [.077,.087],[.077,.09],[.075,.091],[.073,.09],[.071,.083],
        [.064,.061],[.055,.045],[.043,.035],[.027,.029],[0,.028]]
      const clay=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),56)
      const pos=clay.attributes.position,colors=[]
      for(let i=0;i<pos.count;i++){
        const j=i%profile.length,a=Math.floor(i/profile.length)*Math.PI/28
        const tint=new T.Color(j<6?0x99623a:j>15?0xd6a476:0xc88a54)
        tint.multiplyScalar(.94+.08*Math.sin(13*a+j*16)+.05*Math.cos(19*a+j))
        colors.push(tint.r,tint.g,tint.b)
        if(j>5&&j<24)pos.setY(i,pos.getY(i)+.0008*Math.sin(3*a)*j/24)
      }
      clay.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      clay.computeVertexNormals()
      const glaze=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,side:T.DoubleSide,
        emissive:0x351c0c,emissiveIntensity:.35})
      const tea=new T.Mesh(clay,glaze)
      tea.position.set(-56.5,1.122,-44.47)
      root.add(tea)
      // One bilingual sign atlas. Positions in the same x / north frame
      // as the wall reveals. No signs or new contacts across the opening.
      const labels=[
        [-49.9,30.25,1.77,2.8,.59,Math.PI/2,'←  1F-2   特集展示','Layered Histories   ·   via passage'],
        [-52.4,27.398,1.72,3.4,.72,0,'1F-2   特集展示','Layered Histories    2026–27'],
        [-60.6,27.602,1.72,3.4,.72,Math.PI,'←   1F-1   彫刻','Sculpture   ·   via passage'],
        [-60,35.844,.47,1.38,.29,0,'内箱  ・  紫縮緬蒲団','Lacquer box and crepe cushion'],
        [-53,35.844,.47,1.38,.29,0,'中箱  ・  外箱','Paulownia storage boxes'],
        [-56.5,45.052,1.76,1.96,.41,0,'大井戸茶碗  喜左衛門','Kizaemon   ·   Kohō-an, Kyoto']]
      const atlas=document.createElement('canvas')
      atlas.width=1024;atlas.height=1536
      const ctx=atlas.getContext('2d'),xyz=[],uv=[],ix=[]
      ctx.fillStyle='#282625';ctx.fillRect(0,0,1024,1536)
      ctx.textAlign='center';ctx.textBaseline='middle'
      labels.forEach(([x,d,y,w,h,a,title,line],i)=>{
        const top=i*256,b=i*4
        ctx.fillStyle='#d7b47a';ctx.fillRect(12,14+top,8,228)
        ctx.font='600 80px sans-serif';ctx.fillStyle='#fff5e4';ctx.fillText(title,512,79+top,945)
        ctx.font='54px sans-serif';ctx.fillStyle='#f1d6a8';ctx.fillText(line,512,179+top,950)
        for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          xyz.push(x+u*w*.5*Math.cos(a),y+h*.5*v,-d-u*w*.5*Math.sin(a))
          uv.push((512+u*510)/1024,1-(top+128-v*126)/1536)
        }
        ix.push(b,b+1,b+2,b,b+2,b+3)
      })
      const texture=new T.CanvasTexture(atlas),plates=new T.BufferGeometry()
      texture.colorSpace=T.SRGBColorSpace
      plates.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
      plates.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      plates.setIndex(ix)
      const lettering=new T.MeshBasicMaterial({map:texture})
      root.add(new T.Mesh(plates,lettering))
      parent.addEventListener('removed',function releaseTea(){
        parent.removeEventListener('removed',releaseTea)
        clay.dispose();glaze.dispose();texture.dispose();plates.dispose();lettering.dispose()
      })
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
      const glow=new T.MeshBasicMaterial({color:0xffefce})
      const lamps=new T.InstancedMesh(geo,glow,lights.length)
      lights.forEach(([x,y,d],n)=>{
        lamps.setMatrixAt(n,new T.Matrix4().makeScale(.28,.04,.28).setPosition(x,y-.08,-d))
      })
      root.add(lamps)
      for(const [x,y,d] of [[0,4.2,9.8],[-2,5.7,17],[-13,5.7,26],[-31,4.8,33],[-56,4,37],[-38,4,18],[12,4.3,20]]){
        const light=new T.PointLight(0xffe2b9,18,10,2)
        light.position.set(x,y,-d)
        root.add(light)
      }
      lightsMesh.addEventListener('dispose',()=>{geo.dispose();material.dispose();rail.dispose();glow.dispose()})
      return true
    }}
  return art
}

// South Gate | reviewed 2026-12-28. OSM contributors ODbL 100610966,
// passage 511099696, 511099695 to the sidewalk. Crossing 510790974 is
// WEST of the gate. Keep the street, ticket office and temple wall intact.
// https://www.kyohaku.go.jp/eng/assets/about/facilities/map.png
// https://www.kyohaku.go.jp/jp/assets/visit/access/bus-map.pdf (2025-03-11)
// https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/18/229938/103844.jpg
// https://ht-atelier.com/wp-content/uploads/images/R0039666.jpg
// https://www.japan365days.com/img/kyoto/kyoto_national_museum/kyoto-national-museum-entrance.jpg
// https://stat.ameba.jp/user_images/20240715/09/ecrit-cotocoto/fe/b3/j/o1080081015463269664.jpg
// Open canopy, basin, side flight and booth. Dimensions and grade estimated.
// Public stair route only. Ramp alignment and booth interior unconfirmed.
function southGate(data,frame){
  const [ox,oz]=frame.position(34.9895,135.772)
  const cx=ox+46.145,cz=oz+11.82
  const world=(x,z)=>[cx+c*x+s*z,cz-s*x+c*z]
  const local=(x,z)=>[(x-cx)*c-(z-cz)*s,(x-cx)*s+(z-cz)*c]
  let gate
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(Math.hypot(b.x-cx,b.z-cz)>3||b.rim?.length!==1)continue
    const ring=b.rim[0].map(p=>local(...p))
    if(![[-5.87,-4.17],[5.87,-4.17],[5.87,4.17],[-5.87,4.17]].every(
      ([a,d])=>ring.some(([x,z])=>Math.hypot(x-a,z-d)<.65)))continue
    if(gate||b.authored||b.campusArt||b.model||b.protected||b.profile||
       b.residence||b.entryId||b.lift||b.tiered||b.draw||b.part)return
    gate=b
  }
  if(!gate)return
  const [x,z]=world(0,-4.2)
  const door={x,z,normal:angle+Math.PI,length:3,primary:true}
  const stoneGrey='#aaa8a1',granite='#494e50'
  // Each rectangle supplies both the visible body and its physical extents.
  const slab=[2.15,0,16,8.4]
  const blade=[-4.95,0,.36,8.2],pool=[-1.4,2.6,6.6,3.2]
  const booth=[3.1,.17,2.26,2.12]
  const steps=Array.from({length:6},(_,k)=>[8.0,4.4+.4*k,4.3,.4])
  const rise=.14
  let ground,deck,soffit
  const inside=([a,b,w,d],x,z,r=0)=>Math.abs(x-a)<=w/2+r&&Math.abs(z-b)<=d/2+r
  const approaches=[[5.85,10.15,6.6,13],[-2.5,2.5,-12,-4.2]]
  function paved(px,pz,r=0){
    const [x,z]=local(px,pz)
    return inside(slab,x,z,r)||inside([8,8.6,4.3,8.8],x,z,r)||inside([0,-8.1,5,7.8],x,z,r)
  }
  function level(x,z){
    const h=ground(...world(x,z))+.035
    if(z<0)return h+Math.max(0,deck-h)*(z+12)/7.8
    return h+Math.max(0,deck-6*rise-h)*(13-z)/6.4
  }
  const art={id:'kyohaku-south',door,wall(){},splitContact:()=>true,
    // mountedStudies collects walkAt through mapAt. The open gate stays outdoors.
    mapAt(){return undefined},
    roof(b,top,{box}){
      soffit=top-.22
      box(cx,top-.11,cz,11.74,.22,8.34,angle,'#979a9c')
      return {clipped:true,height:()=>top}
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      return inside(blade,x,z)||inside(pool,x,z)||inside(booth,x,z)
    },
    walkAt(px,pz){
      if(!ground||!paved(px,pz))return
      const [x,z]=local(px,pz)
      if(inside(slab,x,z))return deck
      if(z>=4.2&&z<6.6)return deck-rise*Math.min(6,1+Math.floor((z-4.2)/.4))
      return level(x,z)
    },
    interior(b,ctx){
      ground=ctx.ground
      deck=b.base
      for(let i=0;i<=16;i++)for(let j=0;j<=9;j++)
        deck=Math.max(deck,ground(...world(i-5.85,-4.2+j*8.4/9))+.085)
      for(let i=0;i<=5;i++)for(let j=0;j<=6;j++)
        deck=Math.max(deck,ground(...world(5.85+.86*i,4.2+.4*j))+.085+rise*Math.min(j+1,6))
      const {offset,store,solid}=ctx
      if(!store)return
      function contact([a,d,w,t],low,high,stair=false){
        const [x,z]=world(a,d)
        store.add(solid(x+offset.x,z+offset.z,w/2,t/2,angle,
          offset.y+low,offset.y+high,'smooth',{noGrip:true,stair}))
      }
      contact(slab,deck-1.15,deck,true)
      steps.forEach((p,k)=>contact(p,deck-1.15,deck-rise*(k+1),true))
      contact(blade,deck,b.eave-.22)
      contact(booth,deck,b.eave-.22)
      contact(pool,deck,deck+.32)
    },
    drawElevation(b,{i,box,quad}){
      if(i!==0||!ground)return true
      const h=soffit-deck
      function body([a,d,w,t],lo,hi,color){
        const [x,z]=world(a,d)
        box(x,deck+(lo+hi)/2,z,w,hi-lo,t,angle,color)
      }
      body(slab,-1.15,0,stoneGrey)
      steps.forEach((p,k)=>body(p,-1.15,-rise*(k+1),k%2?'#b4b1a9':stoneGrey))
      body(blade,0,h,stone)
      body(pool,0,.25,granite)
      body([-1.4,2.6,6.32,2.92],.25,.27,'#476669')
      for(const j of signs){
        body([-1.4,2.6+j*1.53,6.6,.14],.25,.32,dark)
        body([-1.4+j*3.23,2.6,.14,2.92],.25,.32,dark)
      }
      body(booth,0,.93,dark)
      body(booth,.93,h-.28,'#587276')
      body(booth,h-.28,h,metal)
      for(const j of signs)for(const k of [-1,0,1])
        body([3.1+k*1.08,.17+j*1.08,.08,.04],.93,h-.28,dark)
      for(const [l,r,a,d] of approaches){
        const point=(i,j)=>{
          const x=l+(r-l)*i/3,z=a+(d-a)*j/8,[u,v]=world(x,z)
          return [u,level(x,z),v]
        }
        for(let i=0;i<3;i++)for(let j=0;j<8;j++)
          quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),
            (i+j)%3?'#bcb9b0':'#b5b2aa')
      }
      return true
    }}
  Object.assign(gate,handmade,{name:'京都国立博物館 南門',anchor:door,campusArt:art,
    height:4.65,levels:1,shape:'flat',pitched:false,unknown:false,colour:stone,tile:metal})
  if(Number.isFinite(gate.base))gate.eave=gate.base+gate.height
  if(data.mask){
    const prev=data.mask.paving
    data.mask.paving=(x,z)=>paved(x,z)||!!prev?.(x,z)
  }
  const fits=data.treeFits
  if(fits)data.treeFits=(x,z,r)=>!paved(x,z,r)&&fits(x,z,r)
}
