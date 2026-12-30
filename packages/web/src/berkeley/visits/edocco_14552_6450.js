// Kanda Myojin, Chiyoda, reviewed 2026-12-28. Two separate public entries.
// OSM contributors / OpenFreeMap 20261220_080001_pt 14/14552/6450.
// Footways 349065980, POIs 12288479292, 126124190931 and 912349412.
// https://jp-culture.or.jp/wp-content/uploads/2024/01/2024_01_usage_guide.pdf#page=7
// January 2024 1F plan and retail photograph. IKIIKI opens off the front hall.
// https://edocco-studio.com/wp-content/uploads/2023/03/bbe0bbb43789a1cbf23d9af3077edcf6.pdf
// https://static.gltjp.com/glt/data/review/12000/11082/20260307_135413_b6aa263c_w640.webp
// https://stat.ameba.jp/user_images/20181215/01/mariko-kamimori/d3/48/j/o2000150014320953234.jpg
// https://www.kandamyoujin.or.jp/keidai/ and https://www.kandamyoujin.or.jp/museum/
// https://cdn.4travel.jp/img/tcs/t/tips/pict/src/152/852/src_15285279.jpg?updated_at=1517118614
// https://cdn-ak.f.st-hatena.com/images/fotolife/k/koro111koyampi/20190708/20190708145138.jpg
// Photos confirm glazing, porch, steps, right ramp and exterior bench.
// Estimated opening centres, leaf travel, finishes, heights and display layout.
// Museum excerpt ends inside 1F. No verified stairs to 2F/3F, no ritual room,
// cafe, rear exit, basement, hall or lift access implied. Street View unverified.
import {handmade} from '../handmade.js'
import {C,G} from '../../core.js'
import {LANTERN} from '../../characters/look/palette.js'
import {addBench} from '../../worlds/earth/benches.js'

export function apply(data,frame,key,i,j){
  if(i!==14552||j!==6450)return
  const [cx,cz]=frame.position(35.702,139.7679)
  const houses=Array.from(data.cells.values()).flatMap(c=>c.houses)
  function match(a,b,c){
    const close=([x,z],[u,v])=>Math.hypot(x-cx-u,z-cz-v)<.95
    for(const h of houses){
      const r=h.rim?.[0]
      if(!r||!r.some(p=>close(p,c)))continue
      const k=r.findIndex(p=>close(p,a)),m=r.findIndex(p=>close(p,b))
      if(k<0||m<0)continue
      const edge=(k+1)%r.length===m?k:(m+1)%r.length===k?m:-1
      if(edge<0||h.protected||h.authored||h.campusArt||h.profile||h.model||h.part||
         h.lift||h.residence||h.tiered)return
      return {h,r,edge,a:r[k],b:r[m]}
    }
  }
  const front=match([-55.8,40.3],[-37.3,11.2],[-45.6,5.9])
  const rear=match([-63.5,33.5],[-45.6,5.9],[-79,18])
  const annex=match([-7.7,-38.3],[-16,-25.6],[5.8,-33.4])
  if(front&&rear&&front.h!==rear.h){
    mount(front,9.7,false,rear)
    if(front.h.campusArt?.id==='edocco-ikiiki')fitUpperWalk(data,cx,cz)
  }
  if(annex){
    // Retain the surveyed extent for late raw OSM / Overture deduplication
    // while the street-level shell follows the recessed entry below.
    const survey={x:annex.h.x,z:annex.h.z,rim:annex.h.rim}
    mount(annex,5.45,true)
    if(annex.h.rim!==survey.rim)(data.authoredSpans??=[]).push(survey)
  }
}

// EDOCCO guide p7 shows the 2F deck with its exterior stair.
// OpenFreeMap 20261220_080001_pt / 14552 / 6450: bridge 2302905450
// crosses the shop at local z ≈ -4.8. With the 1.41 m half width the
// near fascia was at -3.4. Its upper door is not a street abutment.
// Use the existing shared bridge profile for both faces and climb solids.
// Estimated soffit 4.85 + .082 - .56 = 4.372 above the courtyard,
// clear of the shop ceiling cap (.09 + 3.96 + .18 = 4.23).
function fitUpperWalk(data,cx,cz){
  const landing=[-55.76,30.61],turn=[-44.12,13.15],upper=[-48.48,10.72]
  const foot=[-42.66,38.85],rise=4.85
  const near=([x,z],[u,v])=>Math.hypot(x-cx-u,z-cz-v)<.85
  function matches(path,marks){
    return path.length===marks.length&&(
      marks.every((m,i)=>near(path[i],m))||
      marks.every((m,i)=>near(path[path.length-1-i],m)))
  }
  const level=()=>rise
  for(const cell of data.cells.values())for(const segment of cell.roads){
    const route=segment[7]
    if(!route?.bridge)continue
    const {kind,path,layer}=route
    // MVT field 6 encodes +1 as ZigZag 2. vector.js has already decoded
    // this relative bridge layer. The venue labels the upper deck 2F.
    if(kind==='footway'&&layer===1&&matches(path,[landing,turn,upper])){
      segment.deckFloor=level
    }else if(kind==='steps'&&matches(path,[foot,landing])){
      // Fit the full length of 3726517440 between actual tile vertices.
      // Leave the short approach bridge and the adjacent ground steps alone.
      const [[x,z],[u,v]]=near(path[0],foot)?path:[path[1],path[0]]
      const dx=u-x,dz=v-z,len2=dx*dx+dz*dz
      segment.deckFloor=(a,b)=>rise*Math.min(1,Math.max(0,((a-x)*dx+(b-z)*dz)/len2))
    }
  }
}

const red='#ad382c',gold='#dda753',oak='#a7693f',ash='#e1bc86',ink='#302f36'
const stone='#cec6b9',paper='#f2e4ca',metal='#686768',signs=[-1,1]
function mount({h,r,edge,a,b},fromRight,museum,rear){
  const angle=Math.atan2(a[1]-b[1],b[0]-a[0]),c=Math.cos(angle),s=Math.sin(angle)
  const extent=Math.hypot(a[0]-b[0],a[1]-b[1])
  const ox=museum?a[0]+fromRight*c:b[0]-fromRight*c
  const oz=museum?a[1]-fromRight*s:b[1]+fromRight*s
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const left=museum?-fromRight:fromRight-extent,right=left+extent
  const id=museum?'kanda-shrine-museum':'edocco-ikiiki'
  const name=museum?'Kanda Myojin Museum':'EDOCCO · IKIIKI'
  const [dx,dz]=world(0,-.11)
  const door={x:dx,z:dz,id:id+'-court',length:2.2,normal:angle,primary:true}
  const half=museum?2.5:6.4,depth=museum?3.8:16,head=museum?3.18:3.96
  // The open glass leaves alone do not define a hole in the base polygon.
  // Trace the ground-level perimeter behind the 1F vestibule. Preserve
  // winding, other vertices and any inner rings. The glazing and the two
  // jambs below supply the contacts between the court and this recess.
  if(museum){
    const side=r[edge]===a?-half:half
    const returns=[world(side,0),world(side,-depth),world(-side,-depth),world(-side,0)]
    h.rim=[[...r.slice(0,edge+1),...returns,...r.slice(edge+1)],...h.rim.slice(1)]
  }
  const recess=i=>museum&&i>=edge&&i<=edge+4
  const rooms=[],features=[],doors=[[0,-.11,2.2,0]],footprints=[],obstacles=[],components=[]
  const plan={building:id,id:'1',floorLabel:'1F',revision:museum?4:3,y:0,estimated:true,excerpt:true,
    source:museum?'https://www.kandamyoujin.or.jp/museum/':'https://jp-culture.or.jp/wp-content/uploads/2024/01/2024_01_usage_guide.pdf#page=7',
    mapOrigin:'generated-collision',trainingEligible:false,rooms,features,doors,footprints,
    furniture:[],windows:[],stairs:[],lifts:[],cuts:[],screens:[]}
  const plans=[plan]
  const room=(key,label,start,end)=>rooms.push({id:id+'-'+key,name:label,kind:'hall',
    x:-half,z:-end,w:2*half,d:end-start,estimated:true})
  room('entry',museum?'Museum entrance':'Entrance hall',0,museum?depth:7)
  if(!museum){
    room('shop','IKIIKI',7,depth)
    doors.push([0,-7,2*half,0])
  }
  features.push({id:door.id,kind:'exit',publicEntry:true,outdoors:true,to:[],x:0,z:-.11,name:'Shrine courtyard'})
  const pieces=[],contacts=[],glass=[]
  function part(x,y,z,w,t,d,color){
    pieces.push([x,y,z,w,t,d,color])
  }
  function mark(x,z,w,d,lo,hi){
    const l=Math.max(-half,x-w/2),u=Math.min(half,x+w/2)
    const n=Math.max(-depth,z-d/2),v=Math.min(0,z+d/2)
    if(u<=l||v<=n)return
    obstacles.push([(l+u)/2,lo,(n+v)/2,u-l,hi-lo,v-n])
    footprints.push({kind:hi>2?'partition':'furniture',points:[[l,n],[u,n],[u,v],[l,v]]})
  }
  function block(x,z,w,d,lo,hi,color,kind='wall',noGrip=false){
    if(color==='glass')glass.push([x,(lo+hi)/2,z,w,hi-lo,d])
    else part(x,(lo+hi)/2,z,w,hi-lo,d,color)
    contacts.push([x,z,w,d,lo,hi,kind,noGrip])
    if(kind==='wall'&&lo<2&&hi>.08)mark(x,z,w,d,lo,hi)
  }
  // The museum floor continues through the opening to the outer stair.
  // Use a single contact across the track, including on a streamed rebuild.
  const porch=museum?1.8:0
  block(0,(porch-depth)/2,2*half,depth+porch,museum?-.82:-.24,0,museum?stone:oak,'roof')
  block(0,-depth/2,2*half,depth,head,head+.18,paper,'roof')
  for(let k=1;k<depth*2;k++)part(0,.002,-k/2,2*half,.004,.012,museum?metal:'#795136')
  block(0,-depth+.08,2*half,.16,0,head,museum?red:oak)
  for(const k of signs){
    block(k*(half-.08),-depth/2,.16,depth,0,head,museum?red:paper)
    if(museum){
      block(k*(half+1.1)/2,0,half-1.1,.066,0,2.72,'glass','wall',true)
      // Keep the visible entrance mullions in the contact and plan too.
      contacts.push([k*1.1,0,.055,.09,0,2.72,'wall',true])
      mark(k*1.1,0,.055,.09,0,2.72)
    }
    else{
      // Clear fixed pane, steel mullions and a shallow bottom shoe.
      const center=k*(half+1.1)/2
      block(center,0,half-1.1,.066,0,2.72,'glass','wall',true)
      block(center,0,half-1.1,.09,0,.088,metal,'wall',true)
      for(let x=1.1;x<half;x+=1.23){
        contacts.push([k*x,0,.055,.09,0,2.72,'wall',true])
        mark(k*x,0,.055,.09,0,2.72)
      }
    }
    for(let x=1.1;x<half;x+=1.23)part(k*x,1.36,0,.055,2.72,.09,metal)
    part(k*(half+1.1)/2,1.03,0,half-1.1,.048,.072,paper)
    block(k*(half-.15),0,.3,.42,-.3,head,museum?red:ink,'wall',!museum)
  }
  part(0,2.76,0,half*2,.1,.28,metal)
  for(let z=-1;z> -depth;z-=3)for(const k of signs){
    const x=k*half*.55
    part(x,head-.046,z,.34,.092,.34,ink)
    part(x,head-.106,z,.27,.03,.27,LANTERN)
    components.push({id:id+'-lamp-'+components.length,lightSource:true,glass:false,
      light:{kind:'downlight',position:[x,head-.12,z],floorId:'1',color:'#ffe4bf',control:'always',groupId:id}})
  }
  components.push({id:id+'-glazing',glass:true,lightSource:false})
  if(museum){
    // Landing, four risers and the adjacent continuous ramp.
    // The dark approach made all four fronts read as one wall. Pick out
    // the leading edge on each riser, below the unchanged walking surface.
    for(let n=0;n<4;n++){
      const z=1.97+n*.34,y=-.16*n
      block(-.65,z,3.7,.34,-.82,y,stone,'roof')
      part(-.65,y-.018,z+.172,3.54,.036,.004,metal)
    }
    // Keep the right-hand ramp open past the portico. The center
    // guard starts at the post, leaving a transverse landing by the door.
    // The crown follows the adjacent tread or ramp rather than slicing it.
    for(const x of [-2.42,1.2,2.42]){
      const inner=x===1.2,ramp=x>1.2
      const start=inner?1.54:.74,finish=ramp?6.2:3.16
      const count=Math.ceil((finish-start)/.24),pitch=(finish-start)/count
      for(let i=0;i<count;i++){
        const z=start+(i+.5)*pitch
        const drop=Math.max(0,z-1.8)*(ramp?.64/4.4:.64/1.36)
        const top=.88-(inner?Math.max(0,z-1.8)*.64/4.4:drop)
        block(x,z,.048,pitch,-.66,top-.035,'glass','wall',true)
        block(x,z,.068,pitch,top-.035,top+.035,metal,'wall',true)
        if(i===0||i===count-1||i%5===0)
          part(x,top/2-.33,z,.058,top+.66,.044,metal)
      }
    }
    for(const k of signs){
      const x=k*1.2
      block(x,1.38,.31,.31,0,3.15,red)
      block(x,1.38,.33,.33,.04,.4,gold)
      for(let j=0;j<4;j++)part(x,2.8+j*.14,1.38,.4+j*.18,.12,.5,j%2?red:gold)
    }
    for(let i=-17;i<=17;i++){
      const x=i*.155,y=3.55+.55*Math.cos(x*1.5)
      part(x,y,.99,.157,.32,2.25,red)
      part(x,y+.21,.99,.157,.12,2.4,ink)
      part(x,y-.04,2.13,.157,.064,.04,gold)
    }
    part(0,2.99,1.39,3.2,.25,.27,red)
    for(let k=-3;k<=3;k++)part(k*.37,2.75,1.4,.035,.24,.026,paper)
    // Keep the existing panels on the vestibule side of the closed
    // return. No new public exhibition, ticket counter or ritual access.
    const panelZ=-depth+.19
    for(let i=-2;i<=2;i++){
      const x=i*.72
      block(x,panelZ,.58,.06,.84,2.28,i%2?ash:paper)
      for(const k of signs){
        part(x+k*.274,1.56,panelZ+.036,.032,1.44,.012,oak)
        part(x,1.56+.7*k,panelZ+.036,.52,.04,.012,oak)
      }
    }
    // Stone joints and a contrasting metal sill stay flush with the slab.
    for(let i=-3;i<=3;i++)for(let n=0;n<6;n++)
      part(i*.64+(n%2?.16:0),.002,-.3-n*.5,.008,.004,.4,metal)
    part(0,.005,-.11,2.2,.01,.15,metal)
  }else{
    // Covered forecourt and backless seat beside the shop window.
    block(-4.35,1.1,2.78,.52,.42,.52,red,'wall',true)
    for(const x of [-5.4,-3.3])block(x,1.1,.16,.42,0,.42,ink,'wall',true)
    for(const k of signs)part(-4.35,.47,1.1+k*.262,2.72,.024,.004,gold)
    // Stagger the seams between the existing timber boards. No second floor.
    for(let row=0;row<32;row++)for(let j=-2;j<=2;j++)
      part(j*2.48+(row%3-1)*.73,.002,-.25-row*.5,.009,.004,.48,'#795136')
    part(0,4.21,1.03,17,.4,2.5,ink)
    for(let k=-3;k<=3;k++)part(k*.75,3.35,.3,.736,1.16,.046,'#303442')
    for(let i=-6;i<=6;i++)part(i*1.23,7.3,.07,1.18,5.6,.12,'#647782')
    for(const y of [4.66,7.3,10.05])part(0,y,.15,16,.08,.12,ink)
    for(const x of [-3.65,3.9]){
      for(const z of [-4.3,-9.1,-13.3]){
        // IKIIKI. Face-framed counters and staggered boxed stock.
        // https://jp-culture.or.jp/wp-content/uploads/2024/01/2024_01_usage_guide.pdf#page=7
        const w=2.46,d=1.6,cap=.915
        contacts.push([x,z,w,d,0,cap,'wall',true])
        mark(x,z,w,d,0,cap)
        part(x,.05,z,w-.16,.10,d-.16,ink)
        part(x,.4725,z,w,.745,d-.036,oak)
        part(x,cap-.035,z,w,.07,d,ash)
        for(const k of signs){
          for(let j=-2;j<=2;j++){
            part(x+j*.472,.47,z+k*.788,.45,.53,.012,ash)
            part(x+j*.472,.47,z+k*.797,.395,.46,.006,oak)
          }
          for(let n=-3;n<=3;n++){
            const i=(n+3+(k+1))%4,h=[.16,.23,.19,.21][i]
            const u=x+n*.303,v=z+k*.36
            part(u,cap+h/2,v,.272,h,.46,[red,paper,ink,gold][i])
            part(u,cap+h+.005,v,.276,.01,.464,i===1?ash:paper)
            part(u,cap+h+.013,v,.065,.006,.464,i===2?gold:red)
          }
        }
        for(const k of signs)part(x+1.12*k,1.645,z,.088,1.46,.088,ash)
        part(x,2.425,z,2.52,.10,.11,ash)
        for(const k of signs){
          part(x+1.19*k,2.515,z,.14,.08,1.86,oak)
          part(x,2.515,z+k*.86,2.24,.08,.08,ash)
        }
        for(let i=-6;i<=6;i++){
          const y=2.97-Math.abs(i)*.06
          part(x+i*.21,y,z,.21,.11,1.86,ash)
          for(const k of signs)part(x+i*.21,y,z+k*.94,.21,.11,.02,oak)
        }
      }
    }
    for(let k=-8;k<=8;k++)part(k*.7,head-.085,-8,.065,.12,15.8,ash)
    for(let k=-6;k<=6;k++)part(k*.82,1.64,-15.76,.72,2.88,.12,k%2?ash:oak)
  }
  // Jamb begins at half-.3. Hold the museum leaf just inside that
  // plane at full travel. Shop recovery still has its longer sidelight.
  const stroke=Math.min(1.22,half-.3-1.1-.01)
  const leafX=(k,t)=>k*(.55+stroke*t)
  const leaves=signs.map(k=>({k,x:leafX(k,0)}))
  const opened=obstacles.slice()
  for(const leaf of leaves){
    leaf.bounds=[leaf.x,0,-.11,1.1,2.7,.06]
    obstacles.push(leaf.bounds)
    opened.push([leafX(leaf.k,1),0,-.11,1.1,2.7,.06])
  }
  const reviewObstacles=()=>leaves.every(l=>l.group?.parent&&l.hit)&&!held?opened:obstacles
  plan.obstacles=obstacles
  let floor,terrain,origin,last=0,slide=0
  let held=false
  function safeShop(next,mount){
    const p=G.player?.pos
    held=false
    if(!p||!origin)return next
    const [u,v]=local(p.x-origin.x,p.z-origin.z),y=p.y-origin.y-floor
    const radius=(G.player.shape?.r??C.HERO_RADIUS)+.01
    const dz=Math.max(0,Math.abs(v+.11)-.03)
    if(y< -C.HERO_HEIGHT||y>2.71||dz>=radius)return next
    // Fold both leaves into the positive half-axis. Restrict the full
    // swept interval, including motion past a visitor beside the sidelight.
    const x=Math.abs(u),reach=Math.sqrt(radius*radius-dz*dz)
    const before=(x-1.1-reach)/stroke,after=(x+reach)/stroke
    held=slide<=before?before<1:slide<after||after>1
    if(slide<=before)return Math.min(next,before)
    if(slide>=after)return Math.max(next,after)
    if(mount)return after<=1?1:before>=0?0:Math.min(museum?1:2,after)
    return x<stroke*slide+.55?Math.max(next,slide):Math.min(next,slide)
  }
  function tickEntry(){
    const p=G.player?.pos,now=performance.now()
    if(!p||!origin||now-last<4)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const target=Math.abs(x)<2.5&&Math.abs(z)<3.45&&Math.abs(p.y-origin.y-floor)<2.5?1:0
    const dt=Math.min(.1,(now-last)/1000)*3.5
    last=now
    const next=slide+Math.max(-dt,Math.min(dt,target-slide))
    const allowed=safeShop(next,false)
    if(allowed===slide)return
    slide=allowed
    for(const leaf of leaves){
      leaf.x=leafX(leaf.k,slide)
      leaf.bounds[0]=leaf.x
      if(leaf.group)leaf.group.position.x=leaf.x
      const [u,v]=world(leaf.x,-.11)
      if(leaf.hit){leaf.hit.x=origin.x+u;leaf.hit.z=origin.z+v}
    }
  }
  function inside([ring,...holes],x,z){
    function test(r){
      let yes=false
      for(let i=0,j=r.length-1;i<r.length;j=i++){
        const [a,b]=r[i],[u,v]=r[j]
        if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))yes=!yes
      }
      return yes
    }
    return test(ring)&&!holes.some(test)
  }
  const locate=(x,z)=>rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
  const hit=(x,z)=>contacts.some(([a,b,w,d,lo,hi,kind])=>kind==='wall'&&lo<2&&hi>.08&&
    Math.abs(a-x)<w/2&&Math.abs(b-z)<d/2)||leaves.some(l=>Math.abs(x-l.x)<.55&&Math.abs(z+.11)<.03)
  // Both footprints share the same line. Preserve the flanking panels
  // and upper storeys on both shells, cut only the public retail width.
  // One datum for the shared upper panel, the retail slab and its contact.
  const shopDatum=ground=>ground(dx,dz)+.09
  let panelSill
  function seam(ring,index,owner){
    const p=ring[index],q=ring[(index+1)%ring.length]
    const [a]=local(...p),[b]=local(...q)
    const at=x=>p.map((v,j)=>v+(q[j]-v)*(x-a)/(b-a))
    const l=at(Math.sign(a)*half),u=at(Math.sign(b)*half)
    return {
      splitContact(i,wall){
        if(i!==index)return false
        wall(...p,...l);wall(...u,...q)
        return true
      },
      drawElevation(host,{i,quad,top,base}){
        if(i!==index)return false
        const pt=([x,z],y)=>[x,y,z]
        const panel=(m,n,lo)=>quad(pt(m,top),pt(n,top),pt(n,lo),pt(m,lo),paper)
        if(owner){panel(p,l,base-6);panel(u,q,base-6)}
        if(owner){
          const sill=panelSill??((floor??base)+head+.18)
          if(top>sill)panel(l,u,sill)
        }
        return true
      }
    }
  }
  let join
  if(rear){
    const p=rear.r[rear.edge],q=rear.r[(rear.edge+1)%rear.r.length]
    const same=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.08
    const n=r.findIndex((a,i)=>same(a,p)&&same(r[(i+1)%r.length],q)||same(a,q)&&same(r[(i+1)%r.length],p))
    if(n<0)return
    join=seam(r,n,false)
    Object.assign(rear.h,handmade,{name,anchor:door,shape:'flat',pitched:false,unknown:false,
      campusArt:{id:id+'-rear',door,wall(){},roof(){return false},edgeHall:true,
        ...seam(rear.r,rear.edge,true),
        // The rear shell also contains the 1F shop. Without its own interior
        // district.js extends the entire rear roof down through the aisle.
        // Keep the solid upper seam panel and the two flanking contacts.
        // The main module supplies the continuous floor, ceiling and back wall.
        interior(host,{ground,store,solid,offset}){
          // district.js supplies ground only here, before drawElevation.
          panelSill=shopDatum(ground)+head+.18
          if(!store)return
          const [a]=local(...p),[b]=local(...q)
          const mid=p.map((v,j)=>v-(q[j]-v)*a/(b-a))
          const lo=offset.y+panelSill,hi=offset.y+host.eave
          if(hi>lo)store.add(solid(offset.x+mid[0],offset.z+mid[1],
            half*Math.hypot(q[0]-p[0],q[1]-p[1])/Math.abs(b-a),.08,
            Math.atan2(p[1]-q[1],q[0]-p[0]),lo,hi,'wall',{noGrip:true}))
        },
        blockedAt(u,v){return !locate(...local(u,v))&&inside(rear.h.rim,u,v)}}})
  }
  const art={id,door,entryId:door.id,approach:museum?4:7,edgeHall:true,plans,components,
    tickEntry,wall(){},roof(){return false},
    splitContact(i,wall){
      if(recess(i)){
        // Keep the two original flank walls. The three return contacts
        // already exist as the side and rear walls of the physical room.
        if(i===edge||i===edge+4){
          const rim=h.rim[0]
          wall(...rim[i],...rim[(i+1)%rim.length])
        }
        return true
      }
      if(i!==edge)return join?.splitContact(i,wall)??false
      // Only masonry flanks use district's full-height .36 m wall.
      // The shop has its own glass and a separate solid above the header.
      const jamb=museum?1.1:half
      wall(...world(left,0),...world(-jamb,0))
      wall(...world(jamb,0),...world(right,0))
      return true
    },
    blockedAt(u,v){
      const [x,z]=local(u,v)
      if(Math.abs(x)>50||Math.abs(z)>48)return false
      if(hit(x,z))return true
      return !locate(x,z)&&inside(h.rim,u,v)
    },
    walkAt(u,v){
      if(floor==null)return
      const [x,z]=local(u,v)
      if(locate(x,z))return floor
      if(z<0)return
      if(!museum){
        if(Math.abs(x)<=half&&z<3)return floor
        if(Math.abs(x)<=half&&z<5)return floor-.003*(z-3)
      }else if(Math.abs(x)<=2.5){
        if(z<1.8)return floor
        if(x>1.2&&z<6.2)return floor-.64*(z-1.8)/4.4
        if(x<=1.2&&z<3.16)return floor-.16*Math.floor((z-1.8)/.34)
      }
    },
    mapAt(u,v,y){
      if(floor==null||!Number.isFinite(y))return
      const [x,z]=local(u,v),room=locate(x,z)
      if(!room||z>=-.11||hit(x,z))return
      const feet=y+terrain(dx,dz)-floor
      if(feet<-.45||feet>2.55)return
      return {name,building:id,plans,id:'1',x,z,room:room.name,obstacles,reviewObstacles,outline:true,planAngle:-angle}
    },
    interior(host,{ground,store,offset,solid}){
      terrain=ground
      floor=shopDatum(ground)+(museum?.64:0)
      origin=offset
      const sill={...door,y:floor}
      host.doors.push(sill)
      // Keep the outdoor threshold available on a visual-only shell
      // rebuild as well as the original mounted parcel. Preserve prior lists.
      if(!h.publicEntrances&&!h.interiorDoors)h.publicEntrances=[sill]
      else if(h.publicEntrances?.length===1&&h.publicEntrances[0]?.id===sill.id)
        h.publicEntrances=[sill]
      if(!store)return
      const y=offset.y+floor
      // The visitor paving was drawn and sampled by walkAt but absent
      // from the solid store. Match its flat apron then its existing fall.
      if(!museum){
        const [a,b]=world(0,1.5),[u,v]=world(0,4)
        store.add(solid(offset.x+a,offset.z+b,half,1.5,angle,y-.22,y,'roof',{noGrip:true}))
        store.add(solid(offset.x+u,offset.z+v,half,1,angle,y-.226,y,'roof',
          {noGrip:true,tilt:-.006,thick:.22}))
      }
      for(const [x,z,w,d,lo,hi,kind,noGrip] of contacts){
        const [u,v]=world(x,z)
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,angle,y+lo,y+hi,kind,{noGrip}))
      }
      slide=safeShop(slide,true)
      for(const leaf of leaves){
        leaf.bounds[0]=leaf.x=leafX(leaf.k,slide)
        const [x,z]=world(leaf.x,-.11)
        leaf.hit=store.add(solid(x+offset.x,z+offset.z,.55,.03,angle,y,y+2.7,'smooth',{sweepRadius:museum?2:3.01,noGrip:true}))
      }
      if(!museum){
        const x=offset.x+ox,z=offset.z+oz
        store.add(solid(x,z,half,.08,angle,y-5,y-.015,'wall',{noGrip:true}))
        store.add(solid(x,z,half,.14,angle,y+2.71,y+2.81,'wall',{crossbar:true,noGrip:true}))
        if(offset.y+host.eave>y+2.72)
          store.add(solid(x,z,half,.08,angle,y+2.72,offset.y+host.eave,'wall',{crossbar:true}))
      }
      if(museum){
        // Close the roof over the cut with the same dimensions as its mesh.
        const [u,v]=world(0,-depth/2),cap=offset.y+host.eave
        store.add(solid(u+offset.x,v+offset.z,half,depth/2,angle,cap-.22,cap,'roof'))
        // The recessed rim omits the facade above the sliding leaves.
        // Match the metal header and the red wall from drawElevation.
        const fx=offset.x+ox,fz=offset.z+oz
        store.add(solid(fx,fz,half,.14,angle,y+2.71,y+2.81,'wall',{crossbar:true,noGrip:true}))
        store.add(solid(fx,fz,half,.08,angle,y+2.72,cap,'wall',{crossbar:true,noGrip:true}))
        const [x,z]=world(1.85,4)
        store.add(solid(x+offset.x,z+offset.z,.65,2.2,angle+Math.PI,y-.82,y-.64,'roof',{tilt:.64,thick:.18}))
      }
    },
    drawElevation(host,kit){
      const {i,box,quad,parent,T,top,base}=kit
      if(recess(i)&&i!==edge)return true
      if(i!==edge)return join?.drawElevation(host,kit)??false
      const level=floor??base
      const paint=museum?red:ink
      function fill(a,b,lo,hi){
        const [u,v]=world((a+b)/2,0)
        box(u,(lo+hi)/2,v,b-a,hi-lo,.16,angle,paint)
      }
      if(museum){
        const [u,v]=world(0,-depth/2)
        box(u,top-.11,v,2*half,.22,depth,angle,host.tile)
      }
      fill(left,-half,base-5,top);fill(half,right,base-5,top)
      fill(-half,half,base-5,level-.015);fill(-half,half,level+2.72,top)
      for(const [x,y,z,w,t,d,color] of pieces){
        const [u,v]=world(x,z)
        box(u,level+y,v,w,t,d,angle,color)
      }
      function paving(x1,x2,z1,z2,y1,y2,color){
        const pt=(x,z,y)=>{
          const [u,v]=world(x,z)
          return [u,level+y,v]
        }
        quad(pt(x1,z1,y1),pt(x1,z2,y2),pt(x2,z2,y2),pt(x2,z1,y1),color)
      }
      if(museum)paving(1.2,2.5,1.8,6.2,0,-.64,stone)
      else{
        for(let k=-8;k<8;k++)for(let n=0;n<10;n++){
          const y=t=>-.003*Math.max(0,t-3)
          paving(k*.8,k*.8+.8,n*.5,n*.5+.5,y(n*.5),y(n*.5+.5),(k+n)%2?stone:'#bdb8b0')
        }
        const [x,z]=world(-4.35,1.1)
        // Use the saved approach on stand, not a point behind the glass.
        const offset=origin
        const court={get inside(){
          const player=G.player,p=player?.pos
          if(!p||!offset)return false
          const seated=player.seat?.bench
          const pos=seated?player.seat:p
          const [u,v]=local(pos.x-offset.x,pos.z-offset.z)
          if(Math.abs(pos.y-offset.y-level)>.32)return false
          if(seated)return Math.abs(v-1.1)<.12&&Math.abs(u+4.35)<1.3
          return v>=1.36+(player.shape?.r??C.HERO_RADIUS)-.01&&v<=2.6&&Math.abs(u+4.35)<=1.33
        }}
        addBench(parent,new T.Matrix4().makeRotationY(angle).setPosition(x,level,z),offset,court)
      }
      const root=new T.Group()
      root.position.set(ox,level,oz);root.rotation.y=angle
      parent.add(root)
      if(museum){
        const covers=G.sys.rainCovers??=new Map()
        covers.set(root,[{x:0,z:-depth/2,w:2*half,t:depth,bottom:-.24,top:head+.18},
          {x:0,z:.9,w:2*half,t:1.8,bottom:-.24,top:3.18}])
        parent.addEventListener('removed',function release(){
          parent.removeEventListener('removed',release)
          covers.delete(root)
          for(const leaf of leaves)if(leaf.group?.parent===root){leaf.group=null;leaf.hit=null}
        })
      }else{
        const covers=G.sys.rainCovers??=new Map()
        covers.set(root,[{x:0,z:-depth/2,w:2*half,t:depth,bottom:-.24,top:head+.18},
          {x:0,z:1.14,w:2*half,t:2.28,bottom:-.24,top:4.41}])
        parent.addEventListener('removed',function release(){
          parent.removeEventListener('removed',release)
          covers.delete(root)
          for(const leaf of leaves)if(leaf.group?.parent===root){leaf.group=null;leaf.hit=null}
        })
      }
      const pane=new T.MeshStandardMaterial({color:0xc1deeb,transparent:true,opacity:.24,depthWrite:false,roughness:.2})
      const frame=new T.MeshStandardMaterial({color:0x514943})
      const geo=new T.BoxGeometry()
      function mesh(node,x,y,z,w,h,d,mat){
        const m=new T.Mesh(geo,mat)
        m.position.set(x,y,z);m.scale.set(w,h,d);node.add(m)
        return m
      }
      for(const p of glass)mesh(root,...p,pane)
      for(const leaf of leaves){
        const g=leaf.group=new T.Group()
        g.position.set(leaf.x,0,-.11)
        root.add(g)
        mesh(g,0,1.35,0,1.1,2.7,.028,pane).onBeforeRender=tickEntry
        for(const k of signs){
          mesh(g,k*.53,1.35,0,.04,2.7,.06,frame)
          mesh(g,0,1.35+k*1.3,0,1.1,.1,.06,frame)
        }
      }
      const canvas=document.createElement('canvas')
      canvas.width=512;canvas.height=112
      const ctx=canvas.getContext('2d')
      ctx.font='bold 78px sans-serif';ctx.fillStyle='#fff2cc';ctx.textAlign='center'
      ctx.fillText(museum?'資料館':'EDOCCO',256,84)
      const texture=new T.CanvasTexture(canvas)
      texture.colorSpace=T.SRGBColorSpace
      const label=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false})
      mesh(root,0,museum?3:3.35,museum?1.54:.34,museum?1.1:2.68,museum?.24:.59,.01,label)
      if(museum)for(const k of signs){
        const lamp=new T.PointLight(0xffe4bf,9,4.8,2)
        lamp.position.set(k*half*.55,head-.12,-1)
        root.add(lamp)
      }
      if(!museum)for(const z of [-1,-7,-13]){
        const lamp=new T.PointLight(0xffe2b9,13,8,2)
        lamp.position.set(0,head-.24,z);root.add(lamp)
      }
      geo.addEventListener('dispose',()=>{texture.dispose();label.dispose();frame.dispose();pane.dispose()})
      return true
    }}
  Object.assign(h,handmade,{name,anchor:door,campusArt:art,shape:'flat',pitched:false,
    unknown:false,colour:museum?red:ink,tile:museum?'#395757':metal,height:museum?11.6:12.3})
}
