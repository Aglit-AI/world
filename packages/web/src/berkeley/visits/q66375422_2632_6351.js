// map-ref: q66375422-forest-ground
// Downtown Library, 270 Forest Avenue. OSM way 68745087. OpenFreeMap
// 20261220_080001_pt, z14/2632/6351. City survey 2016-03-15, drawing 1/1
// printed p79 and automatic entrance photos pp16-17. See plan.source.
// https://paloaltolibrarycampaign.hberg.com/images/libraries/downtown_floorplan.jpg
// 2008 proposal only. The two recessed central sills are inferred from the
// plan and footprint. Furniture, partitions, finish, sliding travel and
// light levels are estimates. Staff and unsurveyed suites stay closed.
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='Q66375422',name='Palo Alto Downtown Library'
const source='https://www.cityofpaloalto.org/files/assets/public/v/2/public-works/engineering-services/webpages/pf-93009-ada-transition-plan/ada-transition-plan-reports/ada-transition-plan-downtown-library-20210405.pdf#page=79'
const survey=[[-21.38,10.15],[-14.74,1.14],[-17.11,-0.76],[-13.32,-5.97],[-10.47,-4.07],[-6.2,-9.76],[-8.57,-11.66],[-4.31,-17.35],[-1.46,-15.45],[4.7,-23.04],[21.77,-9.76],[13.71,0.19],[17.5,3.04],[13.71,8.25],[10.86,6.36],[8.97,9.2],[11.34,11.1],[7.07,16.31],[3.28,12.99],[-4.31,23.42]]
const cream='#ede6d4',metal='#43545a',wood='#af784b',oak='#d3a572'
const signs=[-1,1]
const turn=(a,x,z)=>[x*Math.cos(a)+z*Math.sin(a),z*Math.cos(a)-x*Math.sin(a)]
const shift=([x,z],[u,v])=>[x+u,z+v]
const mid=([x,z],[u,v])=>[(x+u)/2,(z+v)/2]
function within(poly,x,z){
  let hit=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[u,v]=poly[j]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}

export function apply(data,frame,key,i,j){
  if(i!==2632||j!==6351)return
  const [cx,cz]=frame.position(37.4438772,-122.1591921)
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length!==1||b.rim[0].length!==survey.length||Math.hypot(b.x-cx,b.z-cz)>12)continue
    const ring=survey.map(([u,v])=>b.rim[0].find(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<.85))
    if(new Set(ring).size===20&&!ring.includes(undefined))matches.push({b,ring})
  }
  if(matches.length!==1)return
  const [{b,ring}]=matches
  if(b.campusArt||b.profile||b.protected||b.authored||b.model||b.part||b.residence||b.tiered||b.lift)return
  const art=library(ring,b.rim[0])
  Object.assign(b,handmade,{campusArt:art,anchor:art.door,name,levels:1,height:5,
    shape:'flat',unknown:false,pitched:false,colour:cream,tile:'#d3d1ca'})
  for(const cell of data.cells.values())if(cell.trees?.length){
    cell.trees=cell.trees.filter(([x,z,kind])=>kind==='mapped'||!art.onPaving(x,z))
  }
}

function library(ring,raw){
  const origin=mid(ring[4],ring[5])
  const angle=Math.atan2(ring[9][1]-ring[0][1],ring[0][0]-ring[9][0])
  const world=(x,z)=>shift(origin,turn(angle,x,z))
  const local=(x,z)=>turn(-angle,x-origin[0],z-origin[1])
  const rim=ring.map(p=>local(...p))
  const pieces=[],fittings=[],obstacles=[],lamps=[],seats=[],leaves=[]
  const plan={building:id,id:'G',floorLabel:'G',revision:2,partial:true,estimated:true,source,y:0,
    mapOrigin:'generated-collision',rooms:[],doors:[],windows:[],features:[],footprints:[],furniture:[]}
  const plans=[plan]
  function add(x,y,z,w,h,t,color,yaw=0){
    const p={x,y,z,w,h,t,color,yaw}
    pieces.push(p)
    return p
  }
  function item(x,z,w,d,h){
    fittings.push({x,z,w,d,h})
    plan.furniture.push([x,z,w,d])
    obstacles.push([x,0,z,w,h,d])
  }
  function trace(a,b,t=.16){
    const dx=b[0]-a[0],dz=b[1]-a[1],k=t/2/Math.hypot(dx,dz)
    const p=(v,s)=>shift(v,[-dz*k*s,dx*k*s])
    plan.footprints.push({kind:'partition',points:[p(a,1),p(b,1),p(b,-1),p(a,-1)]})
  }
  // The west service wing is partitioned off at the inside of the bay.
  const limit=11.6
  const cut=(a,b)=>[limit,a[1]+(b[1]-a[1])*(limit-a[0])/(b[0]-a[0])]
  const north=cut(rim[0],rim[1]),south=cut(rim[18],rim[19])
  const publicRing=[north,...rim.slice(1,19),south]
  trace(south,north)
  add(limit,2.3,(south[1]+north[1])/2,.18,4.6,north[1]-south[1],cream)
  fittings.push({x:limit,z:(south[1]+north[1])/2,w:.18,d:north[1]-south[1],h:4.6})
  obstacles.push([limit,0,(south[1]+north[1])/2,.18,4.6,north[1]-south[1]])
  // M checks each room for a reachable position. Model the connected
  // spaces, not individual raster rows of the sloping perimeter. Snap
  // shared boundaries once. The traced walls and exact publicRing still
  // own the perimeter, floor membership and all physical contacts.
  const xAt=(a,b)=>mid(rim[a],rim[b])[0]
  const zAt=(a,b)=>mid(rim[a],rim[b])[1]
  const front=zAt(4,5),rear=zAt(14,15)
  const east=xAt(11,12),west=xAt(17,18)
  function hall(id,left,right,back,face){
    plan.rooms.push({id,x:left,z:back,w:right-left,d:face-back,kind:'hall',name:''})
  }
  // The through hall reaches both door centres. Its flanking stack
  // aisles end at the shoulders of the parking-side recesses.
  hall('through',east,west,rear,front)
  hall('east-stacks',xAt(9,10),east,zAt(10,11),front)
  hall('west-stacks',west,limit,mid(rim[18],south)[1],front)
  // Keep the outdoor recesses between each pair of reading bays.
  hall('forest-east',xAt(7,8),xAt(5,6),front,zAt(6,7))
  hall('forest-west',xAt(3,4),xAt(1,2),front,zAt(2,3))
  hall('parking-east',east,xAt(13,14),zAt(12,13),rear)
  hall('parking-west',xAt(15,16),west,zAt(16,17),rear)
  const edges=rim.map((a,i)=>{
    const b=rim[(i+1)%rim.length],dx=b[0]-a[0],dz=b[1]-a[1]
    const yaw=-Math.atan2(-dz,-dx),length=Math.hypot(dx,dz),center=mid(a,b)
    const at=(u,v=0)=>shift(center,turn(yaw,u,v))
    const uv=(x,z)=>turn(-yaw,x-center[0],z-center[1])
    const index=raw.findIndex((p,k)=>[p,raw[(k+1)%raw.length]].includes(ring[i])&&
      [p,raw[(k+1)%raw.length]].includes(ring[(i+1)%raw.length]))
    const entry=i===4||i===14
    const half=i===4?1.04:Math.min(.82,length/4-.035)
    if(entry){
      const [x,z]=center
      plan.doors.push([x,z,2*half,0])
      plan.features.push({id:id+(i===4?'-north':'-south'),kind:'exit',
        name:i===4?'Forest Avenue':name,x,z,to:[],publicEntry:true,outdoors:true})
      for(const side of signs){
        trace(at(side*half),at(side*length/2))
        const mark={kind:'partition',points:[]}
        plan.footprints.push(mark)
        const obstacle=[0,0,0,half,2.45,.06]
        obstacles.push(obstacle)
        leaves.push({obstacle,side,mark,at,yaw,half,uv,slide:0,edge:i})
      }
    }else if(i<19)trace(i===0?north:a,i===18?south:b)
    return {at,uv,index,entry,half,length,yaw,center,i}
  })
  const entries=edges.filter(e=>e.entry)
  const doors=entries.map(e=>{
    const [x,z]=world(...e.center)
    return {x,z,normal:angle+e.yaw,width:2*e.half,length:2*e.half,primary:e.i===4,gallery:true}
  })
  // Stacks in short runs so the window seats and both cross aisles connect.
  const colors=['#99634e','#46716f','#354664','#e4c692','#a24635','#75885b']
  function stack(x,z,h,count){
    const w=3.5,d=.68
    item(x,z,w,d,h)
    add(x,h/2,z,w-.04,h,.11,wood)
    for(const s of signs)add(x+s*(w/2-.04),h/2,z,.08,h,d,oak)
    for(let k=0;k<=count;k++){
      const pitch=(h-.06)/count
      add(x,.03+k*pitch,z,w,.06,d,oak)
      if(k===count)break
      for(let n=0;n<15;n++){
        const r=(n*7+k*3+Math.floor(-z))%17
        const height=pitch-.09-.004*r
        add(x+(n-7)*.225,.06+k*pitch+height/2,z,.215,height,.55,colors[r%6])
      }
    }
  }
  for(const x of [-13.8,-8.3])for(const z of [-6,-9,-12,-15])stack(x,z,1.79,5)
  for(const z of [-9,-12,-15])stack(7.6,z,1.16,3)
  // Service counter leaves a continuous central route in both directions.
  item(3.9,-5,3.4,1.1,.91)
  add(3.9,.42,-5,3.25,.84,.97,'#528487')
  add(3.9,.875,-5,3.4,.07,1.1,oak)
  for(const x of [3.2,4.65]){
    add(x,1.04,-5,.08,.27,.12,metal)
    add(x,1.28,-5,.57,.36,.065,metal)
  }
  function reading(x,z){
    item(x,z,2.35,1,.76)
    add(x,.72,z,2.35,.08,1,oak)
    for(const s of signs){
      add(x+s*.88,.34,z,.09,.68,.82,metal)
      const q=z+s*1.18
      item(x,q,2.12,.46,.47)
      add(x,.42,q,2.12,.1,.46,'#54878b')
      for(const k of signs)add(x+k*.85,.185,q,.08,.37,.39,metal)
      seats.push({x,z:q,yaw:s===1?Math.PI:0})
    }
  }
  for(const x of [-13,-7.5,6.2])reading(x,-18.75)
  reading(-13,-2.7)
  for(const x of [-17,-11,-5,0,5,9])for(const z of [-3,-8,-13,-18]){
    lamps.push([x,3.98,z])
    add(x,4.07,z,1.95,.1,.36,metal)
  }
  let floor,terrain,offset,last=0
  const apron=e=>e.i===4?8:5
  const onPaving=(px,pz)=>{
    if(Math.abs(px-origin[0])>38||Math.abs(pz-origin[1])>38)return false
    const [x,z]=local(px,pz)
    return entries.some(e=>{
      const [u,v]=e.uv(x,z)
      return Math.abs(u)<1.52&&v>=0&&v<=apron(e)
    })
  }
  function slope(e,u,v){
    const [x,z]=world(...e.at(u,apron(e)))
    return floor+(terrain(x,z)+.04-floor)*v/apron(e)
  }
  // Use the same piecewise planar triangles as the path, including crossfall.
  function paving(e,u,v){
    const length=apron(e),f=v/length
    const i=Math.min(5,Math.max(0,Math.floor(2*u+3))),a=i*.5-1.5,t=2*(u-a)
    const left=slope(e,a,length),right=slope(e,a+.5,length)
    return floor*(1-f)+left*Math.max(0,f-t)+right*Math.min(t,f)
  }
  function place(leaf){
    const {side,half,slide,at,mark,group,hit,obstacle}=leaf
    const u=side*half*(.5+slide),v=-.115
    const [x,z]=at(u,v)
    leaf.u=u
    obstacle[0]=x;obstacle[2]=z
    mark.points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>at(u+a*half/2,v+b*.03))
    if(group)group.position.set(x,0,z)
    if(hit){
      const [a,b]=world(x,z)
      hit.x=offset.x+a;hit.z=offset.z+b
    }
  }
  function reviewObstacles(){
    if(!leaves.every(l=>l.hit&&l.group))return obstacles
    return obstacles.map(row=>{
      const l=leaves.find(q=>q.obstacle===row)
      if(!l)return row
      const [x,z]=l.at(l.side*l.half*1.5,-.115)
      return [x,0,z,l.half,2.45,.06]
    })
  }
  for(const leaf of leaves)place(leaf)
  function tickEntry(px,pz){
    const [x,z]=local(px,pz),now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    last=now
    let changed=false
    for(const leaf of leaves){
      const [u,v]=leaf.uv(x,z)
      const want=Math.abs(u)<2.3&&Math.abs(v)<3.5?1:0
      if(leaf.slide===want)continue
      leaf.slide+=Math.sign(want-leaf.slide)*Math.min(Math.abs(want-leaf.slide),dt*(want?3.8:1.5))
      place(leaf)
      changed=true
    }
    if(changed)plans[0]={...plan}
  }
  let occupied=false
  const room={get inside(){return occupied}}
  return {id,entryId:id+'-north',door:doors[0],approach:7,pitch:-.09,wall(){},onPaving,
    components:[{id:'forest-glazing',glass:true,lightSource:false},...lamps.map((position,n)=>({
      id:'forest-light-'+n,lightSource:true,glass:false,
      light:{kind:'lamp',position,floorId:'G',color:'#ffebca',groupId:id,control:'always'}
    }))],
    splitContact(index,wall){
      const e=entries.find(q=>q.index===index)
      if(!e)return false
      for(const side of signs)wall(...world(...e.at(side*e.half)),...world(...e.at(side*e.length/2)))
      return true
    },
    tickEntry(px,pz){
      tickEntry(px,pz)
      occupied=within(publicRing,...local(px,pz))
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>24||Math.abs(z)>30)return false
      if(leaves.some(l=>{
        const [u,v]=l.uv(x,z)
        return Math.abs(u-l.u)<l.half/2&&Math.abs(v+.115)<.03
      }))return true
      if(fittings.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))return true
      for(const e of edges){
        const [u,v]=e.uv(x,z)
        if(Math.abs(v)<.08&&Math.abs(u)<e.length/2&&(!e.entry||Math.abs(u)>e.half))return true
      }
      return within(rim,x,z)&&!within(publicRing,x,z)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>24||Math.abs(z)>34)return
      if(within(publicRing,x,z))return floor
      for(const e of entries){
        const [u,v]=e.uv(x,z)
        if(Math.abs(u)<=1.5&&v>=0&&v<=apron(e))return paving(e,u,v)
      }
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+terrain(...origin)-floor
      if(feet<-.45||feet>4.1||!within(publicRing,x,z))return
      return {name,plans,id:'G',room:name,x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,k){
      terrain=k.ground;offset=k.offset
      floor=Math.max(b.base,...ring.map(p=>terrain(...p)))+.055
      for(const e of entries){
        const point=(u,v)=>{
          const [x,z]=world(...e.at(u,v))
          return [x,slope(e,u,v),z]
        }
        for(let n=-3;n<3;n++){
          const u=n*.5,v=apron(e)
          const a=point(u,0),b=point(u+.5,0),c=point(u+.5,v),d=point(u,v)
          k.tri(a,d,c,'#c1bcb0');k.tri(a,c,b,'#c1bcb0')
        }
      }
      b.doors.push(...doors.map(d=>({...d,y:floor})))
      if(!k.store)return
      function solid(x,z,w,d,y,h,yaw,kind,options){
        const [a,b]=world(x,z),base=offset.y+floor+y
        return k.store.add(k.solid(a+offset.x,b+offset.z,w/2,d/2,angle+yaw,base,base+h,kind,options))
      }
      for(const p of fittings)solid(p.x,p.z,p.w,p.d,0,p.h,0,'wall')
      solid(0,-11,64,64,-.2,.2,0,'roof',{
        footprint:(x,z)=>within(publicRing,...local(x-offset.x,z-offset.z))
      })
      for(const e of entries)solid(...e.center,2*e.half,.16,2.45,2,e.yaw,'wall')
      for(const l of leaves){
        l.hit=solid(...l.at(l.side*l.half,-.115),l.half,.06,0,2.45,l.yaw,'smooth',
          {noGrip:true,sweepRadius:1.6})
        place(l)
      }
    },
    drawElevation(b,{i,T,parent,box,top,tri}){
      const e=edges.find(p=>p.index===i)
      if(!e)return false
      const base=floor??b.base,head=top-base
      const frame=(u,y,w,h,t,col,v=0)=>{
        const [x,z]=world(...e.at(u,v))
        box(x,base+y,z,w,h,t,angle+e.yaw,col)
      }
      const side=e.length/2
      const glazed=[2,6,8,9,10,12,16].includes(e.i)
      const glass=e.entry||glazed?new T.MeshStandardMaterial({color:0xa7c6cf,roughness:.18,transparent:true,
        opacity:.22,depthWrite:false,side:T.DoubleSide}):null
      if(glass)glass.forceSinglePass=true
      function pane(u,y,w,h){
        const [x,z]=world(...e.at(u))
        const sheet=new T.Mesh(new T.PlaneGeometry(w,h),glass)
        sheet.rotation.y=angle+e.yaw;sheet.position.set(x,base+y,z)
        parent.add(sheet)
      }
      if(e.entry){
        frame(0,(head+2.45)/2,e.length,head-2.45,.22,cream)
        frame(0,2.48,e.length,.12,.24,metal)
        for(const s of signs){
          const w=side-e.half
          frame(s*(side+e.half)/2,-.5,w,1.1,.18,cream)
          for(const u of [e.half+.04,side-.04])frame(s*u,1.24,.08,2.4,.12,metal)
          pane(s*(side+e.half)/2,1.235,w-.16,2.37)
        }
        const rail=new T.MeshStandardMaterial({color:0x44555b})
        for(const l of leaves.filter(l=>l.edge===e.i)){
          const group=l.group=new T.Group()
          group.rotation.y=l.yaw
          const carrier=new T.Group()
          carrier.position.set(origin[0],base,origin[1]);carrier.rotation.y=angle
          parent.add(carrier);carrier.add(group)
          const sheet=new T.Mesh(new T.PlaneGeometry(l.half-.11,2.25),glass)
          sheet.position.y=1.245;group.add(sheet)
          for(const [u,y,w,h] of [[0,.06,l.half,.12],[0,2.41,l.half,.08],
            [0,1.07,l.half-.11,.05],...signs.map(s=>[s*(l.half-.055)/2,1.245,.055,2.25])]){
            const bar=new T.Mesh(new T.BoxGeometry(w,h,.06),rail)
            bar.position.set(u,y,0);group.add(bar)
          }
          place(l)
        }
        const span=Math.min(5.6,e.length-.2)
        frame(0,3.14,span,.2,2.9,cream,1.42)
        if(e.i===4){
          // https://tmccormick.files.wordpress.com/2012/01/img_07611.jpg
          const board=document.createElement('canvas')
          board.width=512;board.height=64
          const ctx=board.getContext('2d')
          ctx.fillStyle='#604933';ctx.fillRect(0,0,512,64)
          ctx.fillStyle='#fff8ed';ctx.font='bold 48px sans-serif'
          ctx.textAlign='center';ctx.fillText('L I B R A R Y',256,49)
          const label=new T.CanvasTexture(board);label.colorSpace=T.SRGBColorSpace
          const sign=new T.Mesh(new T.PlaneGeometry(4.32,.54),new T.MeshStandardMaterial({map:label}))
          const [x,z]=world(...e.at(0,3.02))
          sign.position.set(x,base+3.26,z);sign.rotation.y=angle+e.yaw
          sign.geometry.addEventListener('dispose',()=>label.dispose())
          parent.add(sign)
        }
        for(let n=-5;n<=5;n++)frame(span*n/11,3.32,.106,.16,3.04,wood,1.47)
      }else if(glazed){
        frame(0,-.14,e.length,1.72,.18,cream)
        frame(0,(head+3.3)/2,e.length,head-3.3,.18,cream)
        const count=Math.ceil(e.length/2.25),pitch=(e.length-.1)/count
        for(let j=0;j<=count;j++){
          const u=-side+.05+j*pitch
          frame(u,2.01,.1,2.58,.14,metal)
          if(j<count)pane(u+pitch/2,2.01,pitch-.1,2.58)
        }
      }else frame(0,(head-1)/2,e.length,head+1,.18,cream)
      if(e.i!==4)return true
      // Reuse the same triangulation as the registered roof, including recesses.
      const verts=[],uv=[]
      for(let n=0;n<b.faces.length;n+=3){
        const points=b.faces.slice(n,n+3).map(j=>[raw[j][0],base,raw[j][1]])
        const [a,c,d]=points
        if((c[0]-a[0])*(d[2]-a[2])>(d[0]-a[0])*(c[2]-a[2]))points.reverse()
        for(const [x,y,z] of points){
          verts.push(x,y,z)
          const [a,b]=local(x,z)
          uv.push(a/1.2,b/1.2)
        }
        tri(...points.reverse().map(([x,y,z])=>[x,top-.18,z]),'#f1e9db')
      }
      const surface=new T.BufferGeometry()
      surface.setAttribute('position',new T.Float32BufferAttribute(verts,3))
      surface.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      surface.computeVertexNormals()
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=128
      const c=canvas.getContext('2d')
      c.fillStyle='#a39e90';c.fillRect(0,0,128,128)
      for(let n=0;n<128;n+=2){
        c.fillStyle=n%6?'#999688':'#b8b1a0'
        c.fillRect(0,n,64,1);c.fillRect(64,n+64,64,1)
        c.fillRect(n,0,1,64);c.fillRect(n-64,64,1,64)
      }
      const weave=new T.CanvasTexture(canvas)
      weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.colorSpace=T.SRGBColorSpace
      parent.add(new T.Mesh(surface,new T.MeshStandardMaterial({map:weave,roughness:.93})))
      surface.addEventListener('dispose',()=>weave.dispose())
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle+p.yaw,p.color)
      }
      const root=new T.Group()
      root.position.set(origin[0],base,origin[1])
      root.rotation.y=angle;parent.add(root)
      const mat=new T.MeshStandardMaterial({color:0xfff5da,emissive:0xffe3ad,emissiveIntensity:1.4})
      const strips=new T.InstancedMesh(new T.BoxGeometry(1.86,.04,.31),mat,lamps.length)
      lamps.forEach(([x,y,z],n)=>strips.setMatrixAt(n,new T.Matrix4().makeTranslation(x,y,z)))
      strips.userData.lightSource=true;root.add(strips)
      for(const x of [-10,2]){
        const light=new T.PointLight(0xffedca,29,14,2)
        light.position.set(x,3.85,-8);root.add(light)
      }
      if(offset)for(const seat of seats){
        const [x,z]=world(seat.x,seat.z)
        const matrix=new T.Matrix4().makeRotationY(angle+seat.yaw)
        matrix.scale(new T.Vector3(2.12/2.78,.47/.52,1)).setPosition(x,base,z)
        addBench(parent,matrix,offset,room)
      }
      return true
    }}
}
