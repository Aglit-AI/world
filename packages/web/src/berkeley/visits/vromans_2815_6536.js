// map-ref: vromans-695 · 695 E Colorado Blvd, Pasadena CA 91101.
// https://vromansbookstore.com/store_locations
// https://www.visitpasadena.com/blog/pasadenas-best-bookstores-and-comic-book-shops/
// https://pasadenacharm.com/vromans-bookstore/
// Street, newsstand and recessed 695 threshold (including July 2025 photo).
// https://images.squarespace-cdn.com/content/v1/5a4bea8c90bade38480c14c2/bde589fd-7a0d-4e3e-a076-b7c97d6ff8b9/Vromans-Book-Store-Pasadena.jpg
// https://media.timeout.com/images/102532807/1920/1440/image.jpg
// https://www.pasacondos.com/wp-content/uploads/2025/07/pasadenacondos-vromans2.jpg
// https://scpr.brightspotcdn.com/dims4/default/219b0a8/2147483647/strip/true/crop/730x383%2B0%2B52/resize/1200x630%21/quality/90/?url=http%3A%2F%2Fscpr-brightspot.s3.us-west-2.amazonaws.com%2Flegacy%2Fi%2Fe71954569ff5c3cf3c45d24293f9f795%2F5f7e31876ed855000cc91557-eight.jpg
// Ground-floor reverse angle, cash register, low displays and stock aisles.
// https://pasadena.imgix.net/images/blog-images/VROmans_Russell_Gearhart_28229.jpg?auto=compress%2Cformat&fit=max&q=80&s=7f1a60a27f992da1fc3c370ad0d254c8&w=3840
// https://airlightmagazine.org/app/uploads/2020/12/Screen-Shot-2020-12-09-at-5.30.10-PM.png
// https://ca-times.brightspotcdn.com/dims4/default/0662fa5/2147483647/strip/true/crop/6720x4480%2B0%2B0/resize/1200x800%21/quality/75/?url=https%3A%2F%2Fcalifornia-times-brightspot.s3.amazonaws.com%2Fe3%2F5d%2Fd66250604a24af5a4a58cd957a1f%2Fla-photos-1staff-627545-me-lopez-vromans-02-mjc.jpg
// https://4.bp.blogspot.com/-oNqceRRfmbk/VAoxfyEIwxI/AAAAAAAABMM/DoOrI-Jv7nA/s1600/IMG_1828.JPG
// OpenFreeMap 20261220_080001_pt / OpenStreetMap contributors, z14 2815/6536.
// No dimensioned public plan found. Photographic estimate of ground-floor
// front sales area only. Door axis, swing, head heights, fittings, seats,
// aisle lengths and weathering estimated. No rear, cafe, stairs, lift,
// restroom, children's department or upstairs event route asserted.
import {G} from '../../core.js'
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='vromans-695',name="Vroman’s Bookstore",a=Math.PI
const white='#ead4b6',ink='#572f31',wood='#844f35',glass='glass',metal='#434244'
const half=1.01,H=3.28,D=12.5
const mainRing=[[2016,3560],[1993,3560],[1993,3543],[1981,3543],[1981,3491],[1990,3491],[1990,3479],[1999,3479],[1999,3469],[2015,3469],[2014,3457],[2025,3457],[2025,3441],[2034,3441],[2034,3448],[2041,3448],[2041,3453],[2034,3453],[2034,3457],[2040,3457],[2040,3454],[2051,3454],[2051,3457],[2053,3457],[2053,3558],[2016,3558]]
const stripRing=[[2053,3559],[2016,3560],[2016,3558],[2053,3558]]
export function apply(data,frame,key,i,j){
  if(i!==2815||j!==6536)return
  const unit=frame.span/4096,ox=(i+2034.5/4096-frame.ox)*frame.span,oz=(j+3553/4096-frame.oz)*frame.span
  const at=([u,v])=>[ox+(u-2034.5)*unit,oz+(v-3553)*unit]
  const houses=Array.from(data.cells.values()).flatMap(cell=>cell.houses)
  // Compare full cyclic outer rings including the little return at the cafe.
  // Keep all inner rings and leave any existing artist's claim alone.
  function match(expected){
    const points=expected.map(at)
    const matches=houses.filter(h=>{
      const r=h.rim?.[0]
      if(r?.length!==points.length)return false
      const start=r.findIndex(([x,z])=>Math.hypot(x-points[0][0],z-points[0][1])<.08)
      return start>=0&&points.every(([x,z],k)=>{
        const [u,v]=r[(start+k)%r.length]
        return Math.hypot(x-u,z-v)<.08
      })
    })
    if(matches.length!==1)return
    const h=matches[0]
    if(!(h.protected||h.authored||h.campusArt||h.model||h.profile||h.part||h.lift||h.tiered||h.residence))return h
  }
  const main=match(mainRing),strip=match(stripRing)
  if(!main||!strip)return
  const front=main.rim[0].findIndex(([x,z])=>Math.hypot(x-at([2053,3558])[0],z-at([2053,3558])[1])<.08)
  if(front<0)return
  const world=(x,z)=>[ox-x,oz-z],local=(x,z)=>[ox-x,oz-z]
  const site=bookshop(world,local,ox,oz,unit,front,main.rim)
  const shell={...handmade,shape:'flat',height:8.86,pitched:false,unknown:false,colour:white,tile:'#928982'}
  Object.assign(main,shell,{levels:2,name,campusArt:site.art,anchor:site.art.door})
  // Retain the thin street polygon as the projecting upper facade. Its
  // undercroft stays open. The main renderer joins both at the soffit.
  Object.assign(strip,shell,{levels:1,lift:3.62,anchor:{x:ox,z:oz},
    campusArt:{id:id+'-overhang',wall(){},roof(){return null},streetEdges:new Set(),
      drawElevation(b,{i,x,z,u,v,base,top,quad}){
        // South edge gets its own upper lights and piers from the same kit.
        if(z>oz+5.5*unit&&v>oz+5.5*unit)return true
        if(Math.abs(x-u)<.01)quad([x,top,z],[u,top,v],[u,base,v],[x,base,z],white)
        return true
      }}})
  const prior=data.mask.paving
  data.mask.paving=(x,z)=>site.paved(...local(x,z))||!!prior?.(x,z)
}

function bookshop(world,local,ox,oz,unit,front,rim){
  const R=18.5*unit,L=-R,W=R*2,porch=7*unit,landing=1.5,run=11.8*unit
  const hall=(x,z)=>x>=L&&x<=R&&z>=0&&z<=D
  const apron=(x,z)=>Math.abs(x)<=R&&z>=-run&&z<0
  const door={x:ox,z:oz,length:half*2,normal:0,primary:true}
  const entryId=id+'-colorado'
  const room={id:'books',name:'Books & gifts',kind:'room',x:L,z:0,w:W,d:D}
  const footprints=[],obstacles=[],pieces=[],contacts=[]
  const plan={building:id,id:'1',floorLabel:'First floor',revision:2,y:0,partial:true,estimated:true,
    source:'https://www.visitpasadena.com/blog/pasadenas-best-bookstores-and-comic-book-shops/',
    rooms:[room],footprints,windows:[],furniture:[],doors:[[0,0,2*half,0]],links:[],
    features:[{id:entryId,x:0,z:0,name:'Colorado Boulevard',kind:'exit',to:[],publicEntry:true,outdoors:true},
      {id:id+'-cashier',x:3.3,z:3.06,name:'Cashier',kind:'service',to:[]}]}
  const plans=[plan]
  function add(x,y,z,w,h,d,color,hit=false){
    const p={x,y,z,w,h,d,color}
    pieces.push(p)
    if(!hit)return
    contacts.push(p)
    if(y-h/2>2||z+d/2<0)return
    const l=Math.max(L,x-w/2),r=Math.min(R,x+w/2),t=Math.max(0,z-d/2),b=Math.min(D,z+d/2)
    footprints.push({kind:h>2?'partition':'furniture',points:[[l,t],[r,t],[r,b],[l,b]]})
    obstacles.push([(l+r)/2,0,(t+b)/2,r-l,h,b-t])
  }
  const wall=(x,z,w,d,h=H,color=white)=>add(x,h/2,z,w,h,d,color,true)
  // The visible limit of this visit is a run of bookcases. No fictitious
  // connecting doorway or map boundary through another department.
  wall(L+.09,D/2,.18,D);wall(R-.09,D/2,.18,D);wall(0,D-.09,W-.36,.18)
  const jacket=['#f8e9b6','#275863','#c57146','#694056','#ded3ad','#bd473c','#607a66','#2f3746']
  function rack(x,z,w,rows,dir,news=false){
    const h=rows*.32+.14
    wall(x,z,w,.49,h,news?metal:ink)
    const count=Math.floor(w/.22),pitch=w/count
    for(let r=0;r<rows;r++){
      add(x,.117+r*.32,z+dir*.32,w,.04,.21,news?metal:wood)
      for(let j=0;j<count;j++){
        const u=x-w/2+(j+.5)*pitch,n=(j*5+r*3+Math.floor(Math.abs(x*5)))%8
        const height=.226+.015*(n%4)
        add(u,.14+r*.32+height/2,z+dir*.304,pitch-.016,height,.1,jacket[n])
        if(j%3===0)add(u,.27+r*.32,z+dir*.36,pitch*.79,.031,.014,'#fff4db')
      }
    }
  }
  for(const k of [-1,1]){
    const width=R-half
    const mid=k*(R+half)/2
    // Actual clear panes above the magazine stands and beside the leaves.
    plan.windows.push([mid,0,width,0])
    wall(mid,0,width,.18,.79)
    add(mid,1.68,0,width,1.78,.034,glass,true)
    add(mid,2.925,0,width,.71,.18,white,true)
    for(let i=0;i<=5;i++)wall(k*(half+.055+i*(width-.11)/5),0,.11,.16,2.6,ink)
    for(const y of [.79,2.54])add(mid,y,0,width,.096,.15,ink)
    add(k*1.54,1.49,-porch+.43,.62,3.66,.86,white,true)
    add(k*1.54,.41,-porch+.43,.64,1.42,.88,'#c7b09a')
    add(k*(R-.16),1.49,-porch/2,.32,3.66,porch,white,true)
    rack(k*5.4,-.65,5.85,5,-1,true)
    // Card bays flanking the front sales floor. Keep the glazing clear.
    const side=R-.18
    wall(k*(side-.18),2.87,.36,3.34,2.18,ink)
    for(let row=0;row<5;row++){
      const y=.36+row*.34
      add(k*(side-.395),y,2.87,.07,.04,3.34,wood)
      for(let j=0;j<10;j++){
        const z=1.41+j*.325
        add(k*(side-.38),y+.154,z,.04,.268,.274,jacket[(j*3+row*5+8+k)%8])
        if((j+row)%3===0)add(k*(side-.405),y+.19,z,.01,.07,.17,'#f6edcf')
      }
    }
    for(const x of [2.6,6.65])rack(k*x,D-.47,3.35,6,-1)
    for(const z of [5.6,8.25]){
      rack(k*3.25,z,2.82,2,-1)
      add(k*3.25,.8,z,2.87,.06,.67,wood)
      for(let n=0;n<6;n++){
        const x=k*3.25-.98+n*.39,h=.06+.026*((n+3*k+6)%4)
        add(x,.83+h/2,z,.31,h,.37,'#f5e7ce')
        add(x,.84+h,z,.32,.02,.38,jacket[n])
      }
    }
    for(const z of [4.25,9.4])wall(k*5.54,z,.19,.19,H,'#904736')
  }
  add(0,2.94,0,half*2,.68,.16,white,true)
  // Arcade transom lower rails at the face, above the sloping walk.
  contacts.push({x:0,y:2.96,z:-porch,w:W,h:.638,d:.12})
  add(0,2.57,0,half*2,.06,.21,ink,true)
  // Register on viewer's right looking back out to Colorado.
  wall(4.12,1.98,4.35,.83,1.0,wood)
  add(4.12,1.025,1.98,4.46,.07,.93,ink)
  for(const x of [2.76,5.3]){
    add(x,1.17,1.98,.09,.28,.09,metal)
    add(x,1.4,1.98,.51,.31,.065,metal)
    add(x,1.4,2.018,.45,.25,.012,'#779295')
  }
  add(4.12,2.58,1.98,1.64,.41,.09,'#922e39')
  for(const x of [3.47,4.77])add(x,3.0325,1.98,.026,.495,.026,metal)
  // Small goods on the front of the register, below the projecting top.
  for(let row=0;row<2;row++){
    const y=.19+row*.36
    add(4.12,y,2.42,3.98,.045,.05,ink)
    for(let j=0;j<15;j++)add(2.31+j*.257,y+.153,2.415,.218,.26,.04,jacket[(j+3*row)%8])
  }
  // Aisle furniture and two usable reading seats. Exact positions inferred.
  const benches=[[-6.86,7.35],[6.86,7.35]]
  for(const [x,z] of benches){
    wall(x,z,2.16,.58,.42,wood)
    add(x,.47,z,2.16,.10,.59,'#466053')
    contacts.push({x,y:.47,z,w:2.16,h:.10,d:.59})
    add(x,.73,z+.26,2.16,.56,.09,'#466053',true)
  }
  for(const z of [1.68,4.86,8.04,11.22]){
    add(0,3.16,z,W-.36,.24,.18,metal)
    for(const x of [-5.8,0,5.8])add(x,2.99,z,3.73,.1,.17,'#e0dbcf')
  }
  const lamps=[[-1.54,3.1,-porch-.72],[1.54,3.1,-porch-.72],[0,3.12,-1.56],[0,2.92,4.86],[4.12,2.93,1.68],[-5.8,2.92,8.04]]
  let floor,ground,origin,last=0
  function pose(k,t){
    const angle=k*t*Math.PI/2
    return {angle,x:k*half*(1-Math.cos(angle)/2),z:k*half*Math.sin(angle)/2}
  }
  function bounds({x,z,angle}){
    const u=Math.abs(Math.cos(angle)),v=Math.abs(Math.sin(angle))
    return [x,0,z,half*u+.08*v,2.54,half*v+.08*u]
  }
  const leaves=[-1,1].map(k=>{
    const outline={kind:'partition',points:[]}
    footprints.push(outline)
    const leaf={k,t:0,...pose(k,0),outline,index:obstacles.length}
    obstacles.push(bounds(leaf))
    return leaf
  })
  const reviewObstacles=()=>obstacles.slice(0,-2).concat(leaves.map(l=>bounds(pose(l.k,1))))
  function sync(l){
    const {x,z,angle}=l
    if(l.mesh){l.mesh.position.set(x,0,z);l.mesh.rotation.y=angle}
    if(l.hit){
      const [u,v]=world(x,z)
      Object.assign(l.hit,{x:u+origin.x,z:v+origin.z,c:Math.cos(a+angle),s:Math.sin(a+angle)})
    }
    const u=Math.cos(angle),v=Math.sin(angle)
    l.outline.points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
      [x+i*half*u/2+j*.04*v,z-i*half*v/2+j*.04*u])
    obstacles[l.index]=bounds(l)
  }
  function tickEntry(X,Z){
    const [x,z]=local(X,Z),now=performance.now(),dt=Math.min(.1,(now-last)/1000)*3
    last=now
    const near=Math.abs(x)<2.1&&z> -3.6&&z<4.3
    let changed=false
    for(const l of leaves){
      const t=Math.min(1,Math.max(0,l.t+(near?dt:-dt)))
      if(t===l.t)continue
      Object.assign(l,pose(l.k,t),{t});sync(l);changed=true
    }
    if(changed)plans[0]={...plan}
  }
  const ramp=(x,z)=>floor+(ground(...world(0,-run))+.04-floor)*Math.max(0,(-z-landing)/(run-landing))
  function interior(b,{ground:g,store,offset,solid}){
    ground=g;origin=offset
    // Terrarium z14 samples rise about .20 m north across these first bays.
    floor=g(ox,oz)+.275
    for(const l of leaves)l.hit=null
    if(!store)return
    function put(x,z,w,d,lo,hi,type,angle=0,sweepRadius){
      const [u,v]=world(x,z)
      return store.add(solid(u+offset.x,v+offset.z,w/2,d/2,a+angle,
        offset.y+lo,offset.y+hi,type,{noGrip:true,...(sweepRadius?{sweepRadius}:{})}))
    }
    for(const p of contacts)put(p.x,p.z,p.w,p.d,floor+p.y-p.h/2,floor+p.y+p.h/2,'wall')
    put(0,(D-landing)/2,W,D+landing,floor-1,floor,'smooth')
    put(0,(D-porch)/2,W,D+porch,floor+H,floor+H+.18,'wall')
    const toe=ramp(0,-run)
    const [u,v]=world(0,-(run+landing)/2)
    store.add(solid(u+offset.x,v+offset.z,R,(run-landing)/2,a,offset.y+toe-1,offset.y+toe,
      'smooth',{tilt:floor-toe,thick:1,noGrip:true}))
    for(const l of leaves){
      l.hit=put(l.x,l.z,half,.08,floor,floor+2.54,'smooth',l.angle,2)
      sync(l)
    }
  }
  function drawElevation(b,{i,parent,T,box,quad,top,signs}){
    if(i!==front)return false
    if(floor==null)return false
    // Keep the door-width lane through the newsstand arcade to the apron edge.
    b.doors.push({...door,y:floor,thresholdDepth:run})
    const root=new T.Group()
    root.position.set(ox,floor,oz);root.rotation.y=a;parent.add(root)
    const covers=G.sys.rainCovers??=new Map()
    covers.set(root,[{x:0,z:(D-porch)/2,w:W,t:D+porch,bottom:-1,top:H+.18}])
    // Plan +z points north. Terrain shader uses the negated local depth.
    const release=bindVisitSlab(ground,parent,[ox,oz,-1,0],[[L,R,-D,landing]])
    const cube=new T.BoxGeometry()
    const pane=new T.MeshStandardMaterial({color:0xb5d2d4,roughness:.15,opacity:.23,transparent:true,depthWrite:false})
    const frame=new T.MeshLambertMaterial({color:ink}),post=new T.MeshLambertMaterial({color:white})
    const bulb=new T.MeshLambertMaterial({color:0xfff4de,emissive:0xffe9c2})
    function part(group,x,y,z,w,h,d,mat){
      const mesh=new T.Mesh(cube,mat)
      mesh.position.set(x,y,z);mesh.scale.set(w,h,d)
      mesh.userData.glass=mat===pane;mesh.userData.lightSource=mat===bulb
      group.add(mesh)
    }
    function block(x,y,z,w,h,d,color){
      const [u,v]=world(x,z)
      box(u,floor+y,v,w,h,d,a,color)
    }
    for(const p of pieces){
      if(p.color===glass||p.color==='column')part(root,p.x,p.y,p.z,p.w,p.h,p.d,p.color===glass?pane:post)
      else block(p.x,p.y,p.z,p.w,p.h,p.d,p.color)
    }
    block(0,-.514,(D-landing)/2,W,.972,D+landing,'#706765')
    for(let j=0;j<12;j++)for(let i=0;i<16;i++){
      const x=L+(i+.5)*W/16
      block(x,-.014,(j+.5)*D/12,W/16-.004,.028,D/12-.004,
        Math.abs(x)<1.7?['#437368','#416f63'][j%2]:['#b4a18b','#ae9c86','#ac9985'][(i*3+j*7+i*j)%3])
    }
    for(let j=0;j<4;j++)for(let i=0;i<16;i++)
      block(L+(i+.5)*W/16,-.014,-(j+.5)*landing/4,W/16-.009,.028,landing/4-.009,(i+j)%2?'#b6aea0':'#bbb5ab')
    block(0,H+.09,(D-porch)/2,W,.18,D+porch,'#493735')
    // Portal transoms and cream stucco. Glazed upper openings look into
    // the unoccupied upper shell. Leave the space behind the glass clear.
    const height=top-floor,face=-porch
    block(0,height-.062,face+.25,W,.124,.51,'#928982')
    block(0,4.26,face,W,1.60,.19,'#e4c09d')
    block(0,H+.09,face-.0475,W,.18,.095,'#e4c09d')
    block(0,(height+7.57)/2,face,W,height-7.57,.19,'#ecd1ad')
    block(0,6.315,face,5,2.51,.19,'#e1bd99')
    for(const k of [-1,1]){
      const span=R-3.1
      block(k*(R-.3),6.315,face,.6,2.51,.19,white)
      for(let j=0;j<3;j++){
        const x=k*(2.5+(j+.5)*span/3)
        part(root,x,6.315,face+.09,span/3-.16,2.51,.046,pane)
        for(const u of [-1,1])block(x+u*(span/6-.04),6.315,face,.088,2.51,.26,ink)
        block(x,7.11,face,span/3,.08,.21,ink)
        for(let n=0;n<4;n++)block(x,7.51,face-.12-n*.22,span/3,.065,.089,ink)
        block(x,7.51,face-.45,.065,.09,.94,ink)
      }
      block(k*(R-.07),(height+H)/2,-porch/2,.14,height-H,porch,white)
      const x=k*1.54
      block(x,3.22,face-.38,.046,.046,.8,metal)
      part(root,x,3.17,face-.72,.42,.088,.42,frame)

    }
    for(const [l,r] of [[L+.32,-1.85],[-1.23,1.23],[1.85,R-.32]]){
      part(root,(l+r)/2,2.98,face,r-l,.56,.03,pane)
      for(let u=l;u<r;u+=.56)block(u,2.98,face,.04,.56,.07,ink)
      block((l+r)/2,2.68,face,r-l,.078,.12,ink)
    }
    for(const [label,x,y,z,w,h,tint] of [
      ['VROMAN’S',0,4.18,face-.11,3.61,.73,white],['Newsstand',-5.5,4.18,face-.11,4.4,.7,white],
      ['695',-1.54,2.44,face-.025,.54,.28,ink],['Cashier',4.12,2.58,2.04,1.6,.4,'#922e39']
    ]){
      const [u,v]=world(x,z)
      signs.push({name:label,theme:{tint},engraved:true,letterHeight:h,projection:.018,plaque:floor+y,
        front:{nx:0,nz:label==='Cashier'?-1:1,a:u,c:v,l:w}})
    }
    for(const [x,z] of benches){
      const [u,v]=world(x,z)
      addBench(parent,new T.Matrix4().makeScale(2.16/2.78,1,1).setPosition(u,floor,v),origin)
    }
    for(const l of leaves){
      const g=l.mesh=new T.Group()
      root.add(g);sync(l)
      for(const k of [-1,1])part(g,k*(half/2-.035),1.27,0,.07,2.54,.08,frame)
      for(const y of [.045,1.04,2.495])part(g,0,y,0,half-.14,.09,.08,frame)
      part(g,0,1.27,0,half-.14,2.36,.026,pane)
      part(g,-l.k*.42,1.1,0,.044,.42,.16,frame)
    }
    for(const z of [1.68,4.86,8.04,11.22])for(const x of [-5.8,0,5.8])
      part(root,x,2.92,z,3.62,.04,.135,bulb)
    for(const [x,y,z] of lamps){
      if(z<0){
        if(z> -porch)part(root,x,3.22375,z,.1,.1125,.12,frame)
        part(root,x,y,z,z< -porch?.19:1.48,.095,.22,bulb)
      }
      const light=new T.PointLight(0xfff1d9,z< -porch?4:z<0?9:16,z<0?5:7,2)
      light.userData.lightSource=true;light.userData.glass=false
      light.position.set(x,y-.14,z);root.add(light)
    }
    const pt=(x,z)=>{const [u,v]=world(x,z);return [u,ramp(x,z),v]}
    for(let j=0;j<6;j++)for(let i=0;i<16;i++){
      const l=L+i*W/16,r=l+W/16,t=-run+(run-landing)*j/6,b=t+(run-landing)/6
      quad(pt(l,t),pt(l,b),pt(r,b),pt(r,t),(i+j)%2?'#bfb5a6':'#b8b1a7')
    }
    for(const x of [L,R]){
      const p=pt(x,-run),q=pt(x,-landing)
      const down=([u,h,v])=>[u,h-1,v]
      if(x===L)quad(q,p,down(p),down(q),'#837d73')
      else quad(p,q,down(q),down(p),'#837d73')
    }
    cube.addEventListener('dispose',function dispose(){
      cube.removeEventListener('dispose',dispose)
      covers.delete(root);release?.()
      for(const l of leaves)if(l.mesh?.parent===root)l.mesh=null
      for(const m of [pane,post,frame,bulb])m.dispose()
    })
    return true
  }
  function inside(x,z){
    let occupied=false
    for(const ring of rim)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [u,v]=ring[i],[p,q]=ring[j]
      if((v>z)!==(q>z)&&x<u+(p-u)*(z-v)/(q-v))occupied=!occupied
    }
    return occupied
  }
  const paved=(x,z)=>hall(x,z)||apron(x,z)
  const art={id,door,entryId,approach:11.4*unit,pitch:-.06,tickEntry,interior,drawElevation,
    streetEdges:new Set([front]),wall(){},roof(){return null},splitContact(i){return i===front},
    components:[{id:id+'-entry',glass:true,lightSource:false},{id:id+'-upper-glazing',glass:true,lightSource:false},
      ...lamps.map((position,i)=>({id:id+'-lamp-'+i,glass:false,lightSource:true,
        light:{kind:'lamp',position,color:'#fff1d9',floorId:'1',groupId:id,control:'always'}}))],
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(!paved(x,z))return inside(X,Z)
      if(contacts.some(p=>p.y-p.h/2<2&&Math.abs(x-p.x)<p.w/2+.32&&Math.abs(z-p.z)<p.d/2+.32))return true
      return leaves.some(l=>{
        const u=Math.cos(l.angle),v=Math.sin(l.angle),dx=x-l.x,dz=z-l.z
        return Math.abs(dx*u-dz*v)<half/2+.32&&Math.abs(dx*v+dz*u)<.36
      })
    },
    walkAt(X,Z){
      if(floor==null)return
      const [x,z]=local(X,Z)
      if(hall(x,z))return floor
      if(apron(x,z))return ramp(x,z)
    },
    mapAt(X,Z,h){
      const [x,z]=local(X,Z)
      if(floor==null||!hall(x,z)||z<=.1||Math.abs(h+ground(ox,oz)-floor)>1.4)return
      return {id:'1',name,room:room.name,x,z,plans,planAngle:-Math.PI,obstacles,reviewObstacles,outline:true}
    }}
  return {art,paved}
}
