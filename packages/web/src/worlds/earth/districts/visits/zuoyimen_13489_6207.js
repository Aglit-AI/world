// map-ref: zuoyimen-ground · Palace Museum, Beijing · 左翼门
// https://www.dpm.org.cn/light/368399.html (November 2024)
// https://www.dpm.org.cn/light/372706.html (September 2025)
// https://news.sina.cn/2023-12-31/detail-imzzxhuu1108662.d.html
// https://img.dpm.org.cn/static/themes/image/xf/map3.jpg
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/13489/6207.pbf
// Stair lines 414390160 and footway 427405600. Five bays, west to east.
// The mapped heights and roof rings remain. Door swing, stair rhythm,
// timber section, fittings and pigments are scaled interpretations.
import {handmade} from '../handmade.js'
import {C,G} from '../../../../core.js'
import {bindVisitSlab} from '../terrain.js'

const id='zuoyimen',name='Left Wing Gate · 左翼门'
const yaw=-Math.PI/2+.024,c=Math.cos(yaw),s=Math.sin(yaw),sides=[-1,1]
const half=12.6,end=5.04,radius=7.84
const rise=4,cap=16,ceiling=cap-rise-.22
const red='#a23827',wine='#75291f',blue='#1b4059',green='#227061',gold='#e2ad4c'
const white='#dfd7c8',ash='#afa99e',tile='#db9321'

// Paired boards adapted from this district's Taihemen gate hardware.
// The visitor trigger and clear aperture are model choices.
const angle=yaw,wood=wine,lanes=[0],opening=5.2
const blade=opening/2-.016,depth=.22,leafHeight=5.52,sill=.02
function transform(lane,side,turn){
  const a=-side*turn,co=Math.cos(a),si=Math.sin(a)
  return {a,co,si,x:lane+side*(opening/2-blade/2*co)+depth/2*si,
    z:side*blade/2*si+depth/2*(co-1)}
}

// One shared geometry for the two leaves. Faces meet at the board
// joints. The straps and stud crowns stay within the moving contact.
function gateLeaf(T){
  const positions=[],colors=[]
  function append(g,t,x,y,z){
    const c=new T.Color(t),p=g.attributes.position
    for(let i=0;i<(g.index?.count??p.count);i++){
      const j=g.index?g.index.getX(i):i
      positions.push(x+p.getX(j),y+p.getY(j),z+p.getZ(j))
      colors.push(c.r,c.g,c.b)
    }
  }
  const board=new T.BoxGeometry(blade/9,leafHeight,.112)
  const strap=new T.BoxGeometry(blade,.145,.04)
  const boss=new T.SphereGeometry(.068,10,5,0,Math.PI*2,0,Math.PI/2)
  boss.rotateX(Math.PI/2)
  const collar=new T.CylinderGeometry(.078,.086,.012,12)
  collar.rotateX(Math.PI/2)
  // South is +Z. Wood occupies [-.07,.042], north rails [-.11,-.07].
  boss.scale(1,1,.056/.068)
  for(let i=-4;i<=4;i++){
    const x=i*blade/9
    append(board,i%2?'#a32b20':'#aa3123',x,0,-.014)
    for(let j=-4;j<=4;j++){
      append(collar,'#714020',x,j*.595,.048)
      append(boss,'#d5a044',x,j*.595,.054)
    }
  }
  for(const y of [-2.38,-1.19,0,1.19,2.38])append(strap,wood,0,y,-.09)
  for(const g of [board,strap,boss,collar])g.dispose()
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  return geo
}


export function apply(data,frame,key,i,j){
  if(i!==13489||j!==6207)return
  const [u,v]=frame.position(39.9158956,116.3908139)
  const cx=u+111.4,cz=v+49.44
  const world=(x,z)=>[cx+x*c+z*s,cz+z*c-x*s]
  const local=(X,Z)=>[(X-cx)*c-(Z-cz)*s,(X-cx)*s+(Z-cz)*c]
  const candidates=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.lift||Math.abs(h.x-cx)>22||Math.abs(h.z-cz)>17)continue
    // Hidden aggregate outline 88543060 must not be a second active wall.
    if(h.height===10&&h.rim?.[0]?.length===12&&Math.abs(h.x-cx)<4)return
    if(h.rim?.length===1&&h.rim[0].length===4)candidates.add(h)
  }
  function find(height,points){
    const hits=[...candidates].filter(h=>h.height===height&&points.every(([x,z])=>
      h.rim[0].some(([a,b])=>Math.hypot(a-u-x,b-v-z)<.68)))
    return hits.length===1?hits[0]:null
  }
  const body=find(16,[[106.13,37.07],[116.21,36.62],[116.67,61.81],[106.59,62.26]])
  const podium=find(4,[[99.72,33.87],[120.79,32.95],[121.7,64.56],[101.09,65.47]])
  const west=find(4,[[100.64,56.31],[87.35,57.23],[86.89,41.65],[99.72,40.74]])
  const east=find(4,[[121.25,56.77],[120.79,40.74],[131.32,40.28],[131.78,56.31]])
  const hosts=[body,podium,west,east]
  if(new Set(hosts).size!==4||hosts.some(h=>!h||h.authored||h.protected||h.detailTier===1||
      h.model||h.edited||h.profile||h.campusArt||h.steps||h.colonnade||h.part))return
  const common={...handmade,unknown:false,pitched:false,shape:'flat'}
  const datum=g=>g(cx,cz)+rise
  const flights=[{k:1,lip:11.22,toe:24.29,axis:-.62},{k:-1,lip:9.63,toe:20.16,axis:-.43}]
  const clear=radius-.42,span=15.8
  function grades(g){
    const y=datum(g)
    const runs=flights.map(({k,lip,toe,axis})=>{
      // Sample across both toes, including the door-jamb lines.
      const cuts=[-radius,-clear,-6,-4,-2.6-axis,-1,0,1,2.6-axis,4,6,clear,radius]
      const samples=cuts.map(x=>g(...world(axis+x,k*toe)))
      const count=Math.max(20,Math.ceil((y-Math.min(...samples))/.18))
      const pitch=(toe-lip)/count
      const bands=samples.slice(1).map((h,i)=>{
        const lo=cuts[i],hi=cuts[i+1],start=Math.max(h,samples[i])+.055
        return {lo,hi,start}
      })
      function height(x,z){
        const n=Math.min(count-1,Math.max(0,Math.floor((toe-Math.abs(z))/pitch)))
        const {start}=bands.find(b=>x-axis<=b.hi)||bands[bands.length-1]
        return start+(y-start)*n/(count-1)
      }
      return {k,lip,toe,axis,height,count,bands,pitch}
    })
    return runs
  }
  const art=passage(world,local,cx,cz,datum,grades,flights,span)
  Object.assign(body,common,{name,colour:red,tile:wine,campusArt:art})
  const plain={wall(){},roof(){return null},splitContact(){return true},blockedAt(){return false}}
  function mount(h,x,z,w,d,flight){
    // Quantized input boundaries differ by a few centimetres. The
    // reviewed contacts and finishes share the same two landing edges.
    h.rim=[[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>world(x+a*w/2,z+b*d/2))]
    Object.assign(h,common,{campusArt:plain,colour:ash,steps:{flight}})
  }
  mount(podium,0,.795,2*span,20.85,(b,{box,ground})=>{
    const y=datum(ground),[X,Z]=world(0,.795)
    // The north apron falls away below the centre datum. Embed the
    // same stone core under its perimeter without moving the paving.
    const top=y-.09
    let bottom=top-4.5
    for(const sign of sides){
      for(let i=0;i<=8;i++)bottom=Math.min(bottom,ground(...world(span*(i/4-1),.795+sign*10.425))-.45)
      for(let i=1;i<6;i++)bottom=Math.min(bottom,ground(...world(sign*span,.795+10.425*(i/3-1)))-.45)
    }
    box(X,(top+bottom)/2,Z,2*span,top-bottom,20.85,yaw,ash)
    for(let j=0;j<18;j++)for(let i=0;i<16;i++){
      const w=span/8,d=20.85/18,[x,z]=world((i-7.5)*w,(j-8.5)*d+.795)
      box(x,y-.045,z,w,.09,d,yaw,['#c4baaa','#bdb6a8','#cec6b5'][(j+i*2+i*j)%3])
    }
    return ()=>y
  })
  for(const [index,h] of [west,east].entries()){
    const {axis,k,toe,lip}=flights[index]
    mount(h,axis,k*(toe+lip)/2,2*radius,toe-lip,(b,{box,ground})=>{
      const {count,pitch,height,bands}=grades(ground)[index]
      for(let j=0;j<count;j++){
        const z=k*(toe-(j+.5)*pitch)
        for(const {lo,hi,start} of bands){
          const x=axis+(lo+hi)/2,t=height(x,z),bottom=start-.52
          const [X,Z]=world(x,z)
          box(X,(t+bottom)/2,Z,hi-lo,t-bottom,pitch,yaw,j%2?'#c7c2b4':'#d0cbbb')
        }
      }
      return (X,Z)=>height(...local(X,Z))
    })
  }
}

function passage(world,local,cx,cz,datum,grades,flights,span){
  const [dx,dz]=world(0,end),door={id:id+'-west',x:dx,z:dz,normal:yaw,length:5.2,primary:true}
  const pieces=[],solids=[],obstacles=[],features=[],footprints=[],doors=[[0,0,5.2,0]]
  const room={id:'passage',name:'Covered passage',kind:'hall',x:-half,z:-end,w:2*half,d:2*end}
  const plans=[{id:'G',building:id,floorLabel:'G',revision:1,estimated:true,y:0,
    source:'https://img.dpm.org.cn/static/themes/image/xf/map3.jpg',
    rooms:[room],doors,features,footprints,windows:[],furniture:[]}]
  function add(x,z,w,d,lo,hi,t,hit=false){
    const p={x,z,w,d,lo,hi,t}
    pieces.push(p)
    if(!hit)return
    solids.push(p)
    if(lo>=2||hi<=0||Math.abs(z)>=end)return
    obstacles.push([x,lo,z,w,hi-lo,d])
    const a=x-w/2,b=x+w/2,n=z-d/2,f=z+d/2
    footprints.push({kind:'partition',points:[[a,n],[b,n],[b,f],[a,f]]})
  }

  for(const k of sides){
    const z=k*(end-.66)
    features.push({id:id+(k>0?'-west':'-east'),kind:'exit',x:0,z:k*end,
      name:k>0?'Supreme Harmony court':'Archery Pavilion court',outdoors:true,publicEntry:true,to:[]})
    doors.push([0,k*end,5.2,0])
    add(k*(half-.31),0,.62,2*end,0,ceiling,red,true)
    add(k*2.74,0,.28,.64,0,ceiling,wine,true)
    add(k*7.43,0,9.1,.64,0,ceiling,red,true)
    for(const x of [-11.34,-7.25,-3.05,3.05,7.25,11.34]){
      add(x,z,1.12,1.12,0,.38,white,true)
      add(x,z,.86,.86,.38,6.32,red,true)
      add(x,z,.98,.98,6.32,6.54,gold)
      for(let j=0;j<3;j++)add(x,z,1.1+j*.55,1+j*.25,6.54+j*.32,6.86+j*.32,[green,blue,green][j])
    }
    add(0,z,23.96,.76,7.5,ceiling,blue,true)
    for(let i=-2;i<=2;i++){
      if(!i&&k>0)continue
      add(i*4.86,z+k*.42,3.82,.08,7.62,8.21,green)
      add(i*4.86,z+k*.49,3.38,.06,7.78,8.03,gold)
    }
    const {axis,lip}=flights.find(f=>f.k===k)
    for(const side of sides){
      const edge=axis+side*radius,w=span-side*edge
      add(edge+side*w/2,k*(lip-.26),w,.52,0,.79,white,true)
      for(let j=0;j<4;j++)add(edge+side*(j+.5)*w/4,k*(lip-.26),.36,.36,.79,1.18,white)
    }
    // Tall upper beam fields and stacked transverse ties below the cap.
    for(const x of [-9.3,-5.15,0,5.15,9.3]){
      add(x,z+k*.41,3.85,.06,8.72,10.62,green)
      for(const h of [8.85,10.38])add(x,z+k*.465,3.6,.05,h,h+.1,gold)
      for(let j=-2;j<=2;j++)add(x+j*.55,z+k*.47,.21,.06,9.33,9.98,blue)
    }
  }
  add(0,0,5.2,.64,5.6,ceiling,blue,true)
  for(const k of sides){
    add(0,k*.37,5.2,.1,5.66,5.86,gold)
    add(0,k*.37,5.12,.1,6.12,6.83,green)
    for(let j=1;j<=2;j++)add(0,k*j*1.51,23.96,.27,7.92,ceiling,wine)
  }
  // Upright battens, dark wooden lattice and painted borders beside
  // the passage. The applied faces stop short of the open jambs.
  for(const side of sides)for(const face of sides){
    const mid=side*7.43
    for(let i=-2;i<=2;i++){
      const x=mid+i*1.46
      add(x,face*.33,1.29,.02,2.02,5.73,'#412321')
      for(let j=-2;j<=2;j++)add(x+j*.25,face*.35,.045,.02,2.02,5.73,wine)
      for(let j=0;j<=8;j++)add(x,face*.37,1.29,.02,2.02+j*.45,2.09+j*.45,red)
      add(x,face*.34,1.12,.04,.45,1.74,wine)
      add(x,face*.38,.18,.04,1.34,1.52,gold)
    }
    for(const h of [1.85,5.73])add(mid,face*.35,7.63,.06,h,h+.1,gold)
  }
  // The sign has a real border and a recessed blue field at the west beam.
  add(0,end-.10,2.12,.36,6.37,8.35,gold)
  let floor,ground,origin,last=0
  let runs=[]
  function rails(put){
    for(const {k,lip,axis,toe,pitch,count,height} of runs)for(const side of sides){
      const x=axis+side*(radius-.21)
      for(let j=0;j<count;j++){
        const z=k*(toe-(j+.5)*pitch),h=height(x,z)
        put(x,z,.42,pitch,h,h+.24,white)
        put(x,z,.32,pitch,h+.85,h+1.08,white)
        if(j%3===0||j===count-1){
          put(x,z,.29,.29,h+.24,h+.85,ash)
          put(x,z,.26,.26,h+1.08,h+1.29,white)
        }
      }
    }
  }
  const opened=obstacles.slice()
  const leaves=lanes.flatMap(lane=>sides.map(side=>{
    const polygon={kind:'partition',points:[]}
    // Connection analysis uses the clear aperture at full travel. Live
    // footprints and contacts use the current rotation, including stops.
    const open=transform(lane,side,Math.PI/2)
    opened.push([open.x,sill,open.z,depth,leafHeight,blade])
    const obstacle=[0,sill,0,blade,leafHeight,depth]
    obstacles.push(obstacle)
    footprints.push(polygon)
    return {lane,side,polygon,obstacle,turn:0}
  }))
  function reviewObstacles(){
    return leaves.every(p=>p.solid&&p.mesh?.parent?.parent)?opened:obstacles
  }
  function pose(p){
    const {a,co,si,x,z}=transform(p.lane,p.side,p.turn),h=blade/2,r=depth/2
    p.x=x;p.z=z;p.co=co;p.si=si
    // Plan-local bounds follow the same rotation as the leaf and contact.
    const ca=Math.abs(co),sa=Math.abs(si)
    p.obstacle[0]=x;p.obstacle[2]=z
    p.obstacle[3]=blade*ca+depth*sa
    p.obstacle[5]=blade*sa+depth*ca
    const [u,v]=world(x,z)
    if(p.mesh){
      p.mesh.position.set(u,floor+sill+leafHeight/2,v)
      p.mesh.rotation.y=angle+a
    }
    if(p.solid){
      p.solid.x=origin.x+u;p.solid.z=origin.z+v
      p.solid.c=Math.cos(angle+a);p.solid.s=Math.sin(angle+a)
    }
    p.polygon.points=[[-h,-r],[h,-r],[h,r],[-h,r]].map(([i,j])=>
      [x+i*co+j*si,z+j*co-i*si])
  }
  function gap(q,x,z){
    const u=Math.abs((x-q.x)*q.co-(z-q.z)*q.si)-blade/2
    const v=Math.abs((z-q.z)*q.co+(x-q.x)*q.si)-depth/2
    return Math.hypot(Math.max(0,u),Math.max(0,v))
  }
  // Bound each leading-corner sweep to 1 cm. Stop a leaf independently
  // before contact, allowing a visitor already beside it to move away.
  function advance(p,target,x,z,r){
    const n=Math.ceil(Math.abs(target-p.turn)*Math.hypot(blade,depth)/.01)
    if(!n)return
    const from=p.turn
    let before=gap(p,x,z)
    for(let j=1;j<=n;j++){
      const turn=from+(target-from)*j/n
      const next=gap(transform(p.lane,p.side,turn),x,z)
      if(next<r+.01&&next<before)break
      p.turn=turn
      before=next
    }
    if(p.turn!==from)pose(p)
  }
  function update(){
    const player=G.player?.pos
    if(!origin||!player||floor==null)return
    const now=performance.now()
    if(now-last<4)return
    const [x,z]=local(player.x-origin.x,player.z-origin.z)
    const step=Math.min(.08,(now-last)/1000)*3.5
    last=now
    for(const p of leaves){
      const near=Math.abs(x-p.lane)<3.9&&Math.abs(z)<6.8&&Math.abs(player.y-origin.y-floor)<3.2
      const next=near?Math.min(Math.PI/2,p.turn+step):Math.max(0,p.turn-step)
      if(next!==p.turn)advance(p,next,x,z,G.player.shape?.r??C.HERO_RADIUS)
    }
  }
  for(const p of leaves)pose(p)
  const flight=(x,z)=>runs.find(f=>z*f.k>f.lip&&z*f.k<=f.toe&&Math.abs(x-f.axis)<=radius)
  const onDeck=(x,z)=>Math.abs(x)<=span&&z>=-9.63&&z<=11.22
  function blocked(x,z){
    const f=flight(x,z)
    return leaves.some(p=>gap(p,x,z)===0)||solids.some(p=>p.lo<2&&Math.abs(x-p.x)<p.w/2&&
      Math.abs(z-p.z)<p.d/2)||!!f&&Math.abs(x-f.axis)>radius-.42
  }
  return {id,name,door,plans,entryId:door.id,approach:23,pitch:-.12,
    paved(X,Z){const [x,z]=local(X,Z);return onDeck(x,z)||!!flight(x,z)},
    components:[{id:'painted timber',glass:false,lightSource:false}],
    wall(){},roof(){return null},splitContact(){return true},
    tickEntry:update,blockedAt(X,Z){update();return blocked(...local(X,Z))},
    walkAt(X,Z){
      const [x,z]=local(X,Z)
      update()
      if(floor==null)return
      return onDeck(x,z)?floor:flight(x,z)?.height(x,z)
    },
    mapAt(X,Z,h){
      update()
      const [x,z]=local(X,Z)
      if(floor==null||Math.abs(x)>=half||Math.abs(z)>=end||blocked(x,z)||
        Math.abs(h+ground(dx,dz)-floor)>2.5)return
      return {id:'G',name,room:room.name,plans,x,z,obstacles,reviewObstacles,planAngle:-yaw,outline:true}
    },
    interior(b,{ground:g,store,solid,offset}){
      ground=g;floor=datum(g);origin=offset;runs=grades(g)
      for(const p of leaves){p.solid=null;p.mesh=null}
      if(!store)return
      for(const p of leaves){
        pose(p)
        const [x,z]=world(p.x,p.z)
        p.solid=store.add(solid(offset.x+x,offset.z+z,blade/2,depth/2,angle-p.side*p.turn,
          offset.y+floor+sill,offset.y+floor+sill+leafHeight,'smooth',{noGrip:true,sweepRadius:4.6}))
        pose(p)
      }
      function hit(x,z,w,d,lo,hi,type='wall',extra={}){
        const [u,v]=world(x,z)
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,yaw,offset.y+lo,offset.y+hi,type,extra))
      }
      for(const p of solids)hit(p.x,p.z,p.w,p.d,floor+p.lo,floor+p.hi,'wall',
        p.z===0&&p.w===.28?{noGrip:true}:{})
      rails((x,z,w,d,l,h)=>hit(x,z,w,d,l,h))
    },
    drawElevation(b,{i,box,quad,tri,parent,T}){
      if(i!==0)return true
      if(!ground)return false
      const y=floor
      const at=(x,h,z)=>{const [u,v]=world(x,z);return [u,h,v]}
      for(const p of pieces)box(...at(p.x,y+(p.lo+p.hi)/2,p.z),p.w,p.hi-p.lo,p.d,yaw,p.t)
      // Painted soffit terminates at the district roof slab underside.
      quad(at(-half,y+ceiling,-end),at(half,y+ceiling,-end),
        at(half,y+ceiling,end),at(-half,y+ceiling,end),wine)
      for(const k of sides){
        const [x,z]=world(0,k*end)
        b.doors.push({...door,id:id+(k>0?'-west':'-east'),x,z,y,normal:k>0?yaw:yaw+Math.PI,primary:k>0})
      }
      rails((x,z,w,d,l,h,t)=>box(...at(x,(l+h)/2,z),w,h-l,d,yaw,t))
      const geo=gateLeaf(T)
      const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.65})
      for(const p of leaves){
        p.mesh=new T.Mesh(geo,paint)
        p.mesh.onBeforeRender=update
        parent.add(p.mesh)
        pose(p)
      }
      const root=new T.Group()
      root.position.set(cx,y,cz);root.rotation.y=yaw
      parent.add(root)
      const board=document.createElement('canvas')
      board.width=192;board.height=192
      const ink=board.getContext('2d')
      ink.fillStyle='#133462';ink.fillRect(0,0,192,192)
      ink.fillStyle='#eec773';ink.font='bold 57px serif';ink.textAlign='center'
      for(let j=0;j<3;j++)ink.fillText('左翼門'[j],96,52+j*60)
      const paintMap=new T.CanvasTexture(board)
      paintMap.colorSpace=T.SRGBColorSpace
      const plaque=new T.Mesh(new T.PlaneGeometry(1.93,1.82),new T.MeshStandardMaterial({map:paintMap}))
      plaque.position.set(0,7.36,end+.085)
      root.add(plaque)
      plaque.material.addEventListener('dispose',()=>paintMap.dispose())
      const rain=G.sys.rainCovers??=new Map()
      const volumes=[{x:0,z:0,w:half*2,t:end*2,bottom:-.25,top:ceiling}]
      const mount=()=>{if(parent.parent&&root.parent===parent)rain.set(root,volumes)}
      const retire=()=>rain.delete(root)
      parent.addEventListener('added',mount)
      parent.addEventListener('removed',retire)
      root.addEventListener('removed',retire)
      mount()
      bindVisitSlab(ground,parent,[cx,cz,c,s],[[-span,span,-11.22,9.63]])
      return true
    }}
}
