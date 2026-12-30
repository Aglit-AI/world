// map-ref: muca-cu-pb · MUCA Campus, Circuito Interior Universitario s/n, CU, CDMX.
// https://muca.unam.mx/contacto/
// https://muca.unam.mx/wp-content/uploads/2026/05/a.01.pdf p1 A.01 (PDF 2019-08-15)
// Campus arrow, 31 x 60.10 m Sala Principal, 8 x 10 m bays, 6.34 m section.
// https://www.openstreetmap.org/way/161099468 v7 museum site, NOT a roof polygon.
// https://regeneracion.mx/wp-content/uploads/2019/09/muca.png
// https://img.chilango.com/2021/10/UNAM_BH-13-1024x682.jpg
// https://media.timeout.com/images/100598063/1920/1080/image.jpg
// https://universes.art/fileadmin/media/images/magazine/2008/era_discrepancia/29_muca/347050-1-eng-GB/29_muca.jpg
// Photos inform arcade, dark frames, white columns, grey paving, overhead rails,
// display cases. Estimate site fit, grades, door hardware/motion, seating, exhibit
// layout, fixtures and roof build-up. Only the main hall. No route through the
// west service bays, auditorium or Benlliure interface until independently aligned.
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'

const id='muca-cu',name='Museo Universitario de Ciencias y Arte · MUCA Campus'
const a=Math.atan2(12.01,100.90),c=Math.cos(a),s=Math.sin(a)
const D=60.1,L=-27.5,R=3.5,H=6.34,run=14,half=1.2
const white='#eeeae1',ink='#283640',steel='#8d9597',glass='glass'
const hall=(x,z)=>x>=L&&x<=R&&z>=0&&z<=D
// A.01 grey floor ends at the stepped Architecture / Benlliure boundary.
const returns=[[1.6,16.1,35.1],[3,35.1,39.9]]
const inReturn=(x,z)=>returns.some(([edge,t,b])=>x>=edge&&x<=R&&z>=t&&z<=b)
const apron=(x,z)=>Math.abs(x)<=1.5&&z>=-run&&z<0

export function apply(data,frame,key,i,j){
  if(i!==3677||j!==7295)return
  const unit=frame.span/4096,ox=(i+3517/4096-frame.ox)*frame.span,oz=(j+102/4096-frame.oz)*frame.span
  // OpenFreeMap 20261220_080001_pt has this POI and separate perimeter
  // structures. Do not turn the surrounding museum parcel into a solid.
  if(!data.names.some(([n,x,z])=>/^MUCA - Museo Universitario de Ciencias y Artes$/.test(n)&&
    Math.hypot(x-ox+8*unit,z-oz-55*unit)<unit))return
  const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const ring=[world(L,0),world(R,0),world(R,D),world(L,D)]
  const [x,z]=world(-12,D/2)
  const inside=ring=>{
    let hit=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [u,v]=ring[i],[p,q]=ring[j]
      if((v>z)!==(q>z)&&x<u+(p-u)*(z-v)/(q-v))hit=!hit
    }
    return hit
  }
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.campusArt?.id===id)return
    if(!h.lift&&h.rim?.length&&inside(h.rim[0])&&!h.rim.slice(1).some(inside))return
  }
  const art=gallery(world,local,ox,oz)
  const k=key(x,z)
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
  data.cells.get(k).houses.push({...handmade,x,z,rim:[ring],size:31*D,height:9.4,
    lift:0,levels:1,shape:'flat',pitched:false,unknown:false,name,colour:white,
    tile:'#b8b6b1',anchor:art.door,campusArt:art})
  const prior=data.mask.paving
  data.mask.paving=(x,z)=>{
    const [u,v]=local(x,z)
    return hall(u,v)||apron(u,v)||!!prior?.(x,z)
  }
}

function gallery(world,local,ox,oz){
  const door={id:id+'-campus',glazedEntry:true,x:ox,z:oz,normal:a+Math.PI,length:2*half,primary:true}
  const entryId=id+'-campus'
  const room={id:'sala',kind:'room',name:'Sala Principal',x:L,z:0,w:31,d:D}
  const seats=[],footprints=[],obstacles=[],pieces=[],contacts=[]
  const plan={building:id,id:'PB',floorLabel:'Planta baja',revision:2,y:0,partial:true,estimated:true,
    source:'https://muca.unam.mx/wp-content/uploads/2026/05/a.01.pdf',
    rooms:[room],footprints,windows:[],furniture:[],doors:[[0,0,2*half,0]],links:[],
    features:[{id:entryId,x:0,z:0,name:'Acceso Campus',kind:'exit',to:[],publicEntry:true,outdoors:true}]}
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
  wall(L+.1,D/2,.2,D)
  wall(-12,D-.1,30.6,.2)
  // Solid returns stay on the common slab and appear as partitions on PB.
  let start=0
  for(const [edge,t,b] of returns){
    if(t>start)wall(R-.1,(start+t)/2,.2,t-start)
    wall((edge+R)/2,(t+b)/2,R-edge,b-t)
    start=b
  }
  wall(R-.1,(start+D)/2,.2,D-start)
  wall(-15.4,.1,23.8,.2)
  // Northern return and screen stop before the campus bay.
  wall(-24,.58,7,.15,3.3);wall(-12,.58,16,.15,3.3)
  for(const k of [-1,1]){
    const w=3.5-half
    plan.windows.push([k*(half+w/2),0,w,0])
    add(k*(half+w/2),1.31,0,w,2.62,.034,glass,true)
    for(const u of [half+.05,2.35,3.43])wall(k*u,0,.1,.14,3.55,ink)
    for(const y of [.06,1,2.59])add(k*(half+w/2),y,0,w,.08,.12,ink)
    for(const z of [-5.5,-2.7])wall(k*2.49,z,.31,.31,3.56,'#c3bfb4')
  }
  add(0,3.08,0,7,.9,.04,glass,true)
  add(0,2.59,0,7,.1,.16,ink,true)
  add(0,3.69,-3.1,6.6,.26,6.2,white,true)
  add(0,3.69,-6.2,6.6,.31,.09,'#78352f')
  add(0,(H+3.53)/2,0,7,H-3.53,.22,white,true)
  for(let j=0;j<6;j++){
    const z=.6+j*10
    for(const x of [-20,-12,-4])wall(x,z,.64,.64,H,'column')
    add(-12,6.14,z,30.6,.38,.25,white)
    for(let i=0;i<5;i++){
      add(-12,5.9,z+i*2,30.6,.09,.058,'#643d32')
      for(const x of [-24,-16,-8,0])add(x,5.79,z+i*2,3.5,.105,.17,steel)
    }
  }
  // Movable white display walls and abstract studies, independent of room boundaries.
  for(const z of [9,23,37,51])for(const x of [-21,-8]){
    wall(x,z,5,.25,3.1)
    for(const k of [-1,1])for(let n=-1;n<=1;n++){
      const u=x+n*1.48
      add(u,1.62,z+k*.155,1.15,1.46,.055,ink)
      add(u,1.62,z+k*.19,1.08,1.39,.02,'#f6f0dd')
      for(let i=0;i<4;i++)add(u-.3+i*.2,1.61,z+k*.208,.154,.5+.21*((n+i+z)%4),.018,
        ['#964636','#567985','#d89d42','#373935'][(n+i+z)%4])
    }
    seats.push([x,z+3.3])
    add(x,.20,z+3.3,2.32,.40,.64,'#36393a')
    add(x,.44,z+3.3,2.32,.08,.64,'#202426')
    contacts.push({x,y:.24,z:z+3.3,w:2.32,h:.48,d:.64})
    obstacles.push([x,0,z+3.3,2.32,.48,.64])
    footprints.push({kind:'furniture',points:[[x-1.16,z+2.98],[x+1.16,z+2.98],[x+1.16,z+3.62],[x-1.16,z+3.62]]})
  }
  for(const z of [6,17,30,44,56]){
    wall(-2.3,z,.9,2.5,.87)
    add(-2.3,.895,z,.62,.03,1.79,'#ac8861')
    add(-2.3,1.07,z,.9,.37,2.5,glass,true)
  }
  const lamps=[[0,3.46,-2.8],[0,5.65,4.6],[-16,5.65,24.6],[-16,5.65,46.6]]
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
  // Grade adjustment for the coarse terrain mesh. Keep the last metre level.
  const ramp=(x,z)=>floor+(ground(...world(0,-run))+.05-floor)*Math.max(0,(-z-1)/(run-1))
  function interior(b,{ground:g,store,offset,solid}){
    ground=g;origin=offset
    // Datum from central aisle and threshold, not the roof or highest return.
    floor=Math.max(b.base+.12,g(...world(-8,34))+.62)
    for(const l of leaves)l.hit=null
    if(!store)return
    function put(x,z,w,d,lo,hi,type,angle=0,sweepRadius){
      const [u,v]=world(x,z)
      return store.add(solid(u+offset.x,v+offset.z,w/2,d/2,a+angle,
        offset.y+lo,offset.y+hi,type,{noGrip:true,...(sweepRadius?{sweepRadius}:{})}))
    }
    for(const p of contacts)put(p.x,p.z,p.w,p.d,floor+p.y-p.h/2,floor+p.y+p.h/2,'wall')
    put(-12,D/2,31,D,floor-4,floor,'smooth')
    put(-12,D/2,31,D,floor+H,floor+H+.18,'wall')
    const toe=ramp(0,-run)
    const [u,v]=world(0,-(run+1)/2)
    store.add(solid(u+offset.x,v+offset.z,1.5,(run-1)/2,a,offset.y+toe-4,offset.y+toe,
      'smooth',{tilt:floor-toe,thick:4,noGrip:true}))
    put(0,-.5,3,1,floor-4,floor,'smooth')
    for(const l of leaves){
      l.hit=put(l.x,l.z,half,.08,floor,floor+2.54,'smooth',l.angle,2)
      sync(l)
    }
  }
  function drawElevation(b,{i,parent,T,box,quad,top,signs}){
    if(i!==0)return true
    if(floor==null)return false
    b.doors.push({...door,y:floor})
    const root=new T.Group()
    root.position.set(ox,floor,oz);root.rotation.y=a;parent.add(root)
    // The shader's second plan coordinate is -z. Rain volumes use scene z.
    const release=bindVisitSlab(ground,parent,[ox,oz,c,s],[[L,R,-D,0],[-1.5,1.5,0,1]])
    const covers=G.sys.rainCovers??=new Map()
    covers.set(root,[{x:-12,z:D/2,w:31,t:D,bottom:-4,top:H+.18},
      {x:0,z:-3.1,w:6.6,t:6.2,bottom:3.56,top:3.82}])
    for(const [x,z] of seats){
      const [u,v]=world(x,z)
      addBench(parent,new T.Matrix4().makeRotationY(a+Math.PI)
        .scale(new T.Vector3(2.32/2.78,.48/.52,1)).setPosition(u,floor,v),origin)
    }
    const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,20)
    const pane=new T.MeshStandardMaterial({color:0xb5d2d4,roughness:.15,opacity:.23,transparent:true,depthWrite:false})
    const frame=new T.MeshLambertMaterial({color:ink}),post=new T.MeshLambertMaterial({color:white})
    const bulb=new T.MeshLambertMaterial({color:0xfff4de,emissive:0xffe9c2})
    function part(group,x,y,z,w,h,d,mat){
      const mesh=new T.Mesh(mat===post?tube:cube,mat)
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
    block(-12,-2.011,D/2,31,3.978,D,'#716d69')
    for(let j=0;j<40;j++)for(let i=0;i<20;i++){
      block(L+(i+.5)*1.55,-.011,(j+.5)*D/40,1.541,.022,D/40-.009,
        ['#969493','#989795','#928f8e'][(i*7+j*11+i*j)%3])
    }
    block(-12,H+.09,D/2,31,.18,D,'#e8e6dd')
    const rise=top-floor-H-.18
    if(rise>0){
      for(const z of [.1,D-.1])block(-12,H+.18+rise/2,z,30.6,rise,.2,white)
      for(const x of [L+.1,R-.1])block(x,H+.18+rise/2,D/2,.2,rise,D,white)
    }
    const [u,v]=world(0,-.2)
    signs.push({name:'MUCA',theme:{tint:'#1d405c'},engraved:true,letterHeight:.8,projection:.03,plaque:floor+5.12,
      front:{nx:-s,nz:-c,a:u,c:v,l:4.2}})
    for(const l of leaves){
      const g=l.mesh=new T.Group()
      root.add(g);sync(l)
      for(const k of [-1,1])part(g,k*(half/2-.035),1.27,0,.07,2.54,.08,frame)
      for(const y of [.045,1.04,2.495])part(g,0,y,0,half-.14,.09,.08,frame)
      part(g,0,1.27,0,half-.14,2.36,.026,pane)
      part(g,-l.k*.48,1.1,0,.044,.42,.16,frame)
    }
    for(const [x,y,z] of lamps){
      const mount=z<0?3.56:5.79-.105/2
      part(root,x,(mount+y+.0475)/2,z,.12,mount-y-.0475,.11,frame)
      part(root,x,y,z,1.48,.095,.22,bulb)
      const light=new T.PointLight(0xfff1d9,z<0?15:48,z<0?6:12,2)
      light.userData.lightSource=true;light.userData.glass=false
      light.position.set(x,y-.14,z);root.add(light)
    }
    const pt=(x,z)=>{const [u,v]=world(x,z);return [u,ramp(x,z),v]}
    for(let j=0;j<run;j++)for(let i=0;i<4;i++){
      const l=-1.5+i*.75,r=l+.75
      quad(pt(l,-j-1),pt(l,-j),pt(r,-j),pt(r,-j-1),(i+j)%2?'#877f77':'#89837c')
    }
    for(const x of [-1.5,1.5])for(let j=0;j<run;j++){
      const p=pt(x,-j),q=pt(x,-j-1)
      const down=([u,h,v])=>[u,h-4,v]
      if(x<0)quad(p,q,down(q),down(p),'#837d73')
      else quad(q,p,down(p),down(q),'#837d73')
    }
    cube.addEventListener('dispose',function dispose(){
      cube.removeEventListener('dispose',dispose)
      covers.delete(root);release?.()
      for(const l of leaves)if(l.mesh?.parent===root)l.mesh=null
      for(const m of [pane,post,frame,bulb])m.dispose()
    })
    return true
  }
  return {id,door,entryId,approach:6,pitch:-.06,tickEntry,interior,drawElevation,
    wall(){},roof(){return null},splitContact(){return true},
    components:[{id:id+'-entry',glass:true,lightSource:false},{id:id+'-cases',glass:true,lightSource:false},
      ...lamps.map((position,i)=>({id:id+'-lamp-'+i,glass:false,lightSource:true,
        light:{kind:'lamp',position,color:'#fff1d9',floorId:'PB',groupId:id,control:'always'}}))],
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(x<L-1||x>R+1||z< -run||z>D+1)return false
      if(contacts.some(p=>p.y-p.h/2<2&&Math.abs(x-p.x)<p.w/2+.32&&Math.abs(z-p.z)<p.d/2+.32))return true
      return leaves.some(l=>{
        const u=Math.cos(l.angle),v=Math.sin(l.angle),dx=x-l.x,dz=z-l.z
        return Math.abs(dx*u-dz*v)<half/2+.32&&Math.abs(dx*v+dz*u)<.36
      })
    },
    walkAt(X,Z){
      if(floor==null)return
      const [x,z]=local(X,Z)
      if(hall(x,z)&&!inReturn(x,z))return floor
      if(apron(x,z))return ramp(x,z)
    },
    mapAt(X,Z,h){
      const [x,z]=local(X,Z)
      if(floor==null||!hall(x,z)||inReturn(x,z)||z<=.1||Math.abs(h+ground(ox,oz)-floor)>1.4)return
      return {id:'PB',name,room:room.name,x,z,plans,planAngle:-a,obstacles,reviewObstacles,outline:true}
    }}
}
