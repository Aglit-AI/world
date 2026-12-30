// map-ref: zhongzuomen-ground · 中左门 · Palace Museum, 4 Jingshan Front St
// https://www.dpm.org.cn/classify_detail/162046.html visitor passage, 2008
// https://img.dpm.org.cn/static/themes/image/xf/map3.jpg
// https://news.k618.cn/pic/yctp/202612/t20261207_20069392.html visitors, Dec 2026
// https://imaginoso.com/files/china/beijing/2506-forbidden-city-centre-left-gate-south-elevation-4619.jpg
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/13489/6207.pbf
// OFM field 6 is signed, so 26/32/42 on the wire decode to 13/16/21.
// See vector.value and streets.parse. The three #b4a995 substructures
// below are the passage deck and approaches themselves (6383207970).
// Four pedestrian patches 6385077222 through 6385077252. Continuous central
// passage only. Ramp rise, bay widths, colours and open leaf details scaled.
import {handmade} from '../handmade.js'
import {C,G} from '../../../../core.js'
import {bindVisitSlab} from '../terrain.js'

const id='zhongzuomen',name='Central Left Gate · 中左门'
const yaw=.0293,c=Math.cos(yaw),s=Math.sin(yaw),sides=[-1,1]
const half=11.68,end=7.9,landing=10.55,toe=27.55,radius=5.72
const rise=1.84,cap=10.45,ceiling=cap-rise-.22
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
  const [u,v]=frame.position(39.9158956,116.3908139),cx=u+77.28,cz=v+9.71
  const world=(x,z)=>[cx+x*c+z*s,cz+z*c-x*s]
  const local=(X,Z)=>[(X-cx)*c-(Z-cz)*s,(X-cx)*s+(Z-cz)*c]
  // Match all six separate registered volumes, including trapezoidal
  // eave facets. Never consume the gallery, western wall or terrace.
  const candidates=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(Math.abs(h.x-cx)<16&&Math.abs(h.z-cz)<22&&h.rim?.length===1&&h.rim[0].length===4)candidates.add(h)
  function find(lift,height,points){
    const hits=[...candidates].filter(h=>Math.abs((h.lift||0)-lift)<.2&&Math.abs(h.height-height)<.2&&
      points.every(([x,z])=>h.rim[0].some(([X,Z])=>Math.hypot(X-u-x,Z-v-z)<.65)))
    return hits.length===1?hits[0]:null
  }
  const shell=find(0,13,[[65.37,2.26],[88.73,1.35],[89.19,17.38],[65.83,17.84]])
  const inner=[[67.66,5.01],[86.44,4.55],[86.89,14.17],[68.12,14.63]]
  const outer=[[63.54,1.35],[90.1,.43],[90.56,18.3],[64.45,18.75]]
  const skirts=inner.map((p,k)=>find(13,16,[p,inner[(k+1)%4],outer[k],outer[(k+1)%4]]))
  const crown=find(16,21,inner),all=[shell,...skirts,crown]
  if(new Set(all).size!==6||all.some(h=>!h||h.campusArt||h.protected||h.authored||
    h.detailTier===1||h.edited||h.model||h.profile||h.steps||h.colonnade))return
  // This tile also labels each ramp and its common platform as a
  // separate five-metre building. Five triggers neighbourhood height
  // estimation. Identify by finish and surveyed corners even after that
  // pass, never by a blanket containment test or by the tile feature ID.
  const bases=[
    [[71.32,20.59],[82.77,20.59],[83.23,37.53],[71.78,37.53]],
    [[65.37,-.94],[88.73,-1.4],[89.19,20.13],[65.83,21.04]],
    [[70.86,-.94],[70.41,-17.89],[81.86,-18.35],[82.31,-1.4]]
  ]
  const replaced=new Set()
  for(const ring of bases){
    const matches=[...candidates].filter(h=>ring.every(([x,z])=>
      h.rim[0].some(([X,Z])=>Math.hypot(X-u-x,Z-v-z)<.65)))
    if(!matches.length)continue
    const [h]=matches
    if(matches.length!==1||h.lift||h.tiered||h.part||h.authored||h.model||h.profile||
       h.campusArt||h.protected||h.edited||h.detailTier===1||h.steps||h.colonnade||
       h.levels||h.measured||h.surveyHeight||h.entryId||h.draw||h.outlets?.length||
       h.colour?.toLowerCase?.()!=='#b4a995'||!(h.height===5||h.unknown&&h.estimate))return
    replaced.add(h)
  }
  const art=gate(world,local,cx,cz)
  // Same passage and both slopes are now owned by art.interior,
  // drawElevation, walkAt and mapAt. Retain all wall returns.
  for(const cell of data.cells.values()){
    for(let n=cell.houses.length-1;n>=0;n--)
      if(replaced.has(cell.houses[n]))cell.houses.splice(n,1)
  }
  const base={...handmade,unknown:false,pitched:false,shape:'flat'}
  Object.assign(shell,base,{name,height:cap,anchor:art.door,colour:red,tile:wine,campusArt:art})
  // OFM vertical tags describe an exaggerated stack. Retain each eave
  // footprint and its own cap, with a continuous pitched crown above.
  // Lifted parts default to flat in district. Fit their actual sloping
  // tiles explicitly. Keep the flat cap below as the bearing deck.
  function roofArt(k){
    return {wall(){},roof(b,y,{quad,box,tri}){
      const at=(x,z,h)=>{
        const [X,Z]=world(x,z)
        return [X,y+h,Z]
      }
      const lower=1.56,upper=3.08
      if(k===4){
        for(const side of sides){
          for(let j=0;j<56;j++){
            const x=-9.4+18.8*j/56,r=x+18.8/56
            const a=at(x,side*4.8,0),d=at(r,side*4.8,0),m=at(x,0,upper),n=at(r,0,upper)
            quad(...(side>0?[a,d,n,m]:[d,a,m,n]),j%3?tile:'#efac32')
          }
          const x=side*9.4
          tri(at(x,-side*4.8,0),at(x,0,upper),at(x,side*4.8,0),wine)
        }
        box(cx,y+upper+.1,cz,19.1,.26,.38,yaw,gold)
      }else{
        const front=k%2===0,sign=k===0||k===3?-1:1
        const edge=(t,r)=>{
          const a=13.3-3.9*r,d=9-4.2*r
          return at(front?a*t:a*sign,front?d*sign:d*t,lower*r)
        }
        const count=front?56:32
        for(let j=0;j<count;j++){
          const a=j*2/count-1,d=a+2/count
          const q=[edge(a,0),edge(d,0),edge(d,1),edge(a,1)]
          quad(...(k===0||k===1?q.reverse():q),j%3?tile:'#efac32')
        }
      }
      return {clipped:true,height(X,Z){
        const [x,z]=local(X,Z)
        const t=k===4?1-Math.abs(z)/4.8:k%2?(13.3-Math.abs(x))/3.9:(9-Math.abs(z))/4.2
        return y+Math.max(0,Math.min(1,t))*(k===4?upper:lower)
      }}
    }}
  }
  skirts.forEach((h,k)=>Object.assign(h,base,{anchor:art.door,lift:cap,height:cap+.42,colour:gold,tile,campusArt:roofArt(k)}))
  Object.assign(crown,base,{anchor:art.door,lift:cap+.42,height:cap+1.98,colour:wine,tile,campusArt:roofArt(4)})
}

function gate(world,local,cx,cz){
  // A rejected tile must never redirect live hinges to a detached store.
  const staged=new WeakMap(),seed=build()
  let live=null
  return {...seed,
    tickEntry(){live?.tickEntry?.()},
    blockedAt(x,z){return (live||seed).blockedAt(x,z)},
    walkAt(x,z){return live?.walkAt(x,z)},
    mapAt(x,z,h){return live?.mapAt(x,z,h)},
    interior(host,ctx){
      const parent=ctx.parent,next=build(live?.angles())
      staged.set(parent,next)
      next.interior(host,ctx)
      const accept=()=>{
        if(parent.parent&&staged.get(parent)===next&&ctx.store)live=next
      }
      const retire=()=>{
        if(live===next)live=null
        if(staged.get(parent)===next)staged.delete(parent)
        parent.removeEventListener('added',accept)
        parent.removeEventListener('removed',retire)
      }
      parent.addEventListener('added',accept)
      parent.addEventListener('removed',retire)
      accept()
    },
    drawElevation(host,ctx){
      let view=staged.get(ctx.parent)
      if(!view){
        // A facade preview skips interior(). Prepare its own elevation
        // without registering player contacts or activating a second map.
        view=build(live?.angles())
        view.interior(host,{ground:live?.terrain()??(()=>host.base)})
        staged.set(ctx.parent,view)
      }
      return view.drawElevation(host,ctx)
    }
  }
  function build(turns=[]){
    return gateModel(world,local,cx,cz,turns)
  }
}

function gateModel(world,local,cx,cz,turns){
  const [dx,dz]=world(0,end),door={id:id+'-south',x:dx,z:dz,normal:yaw,length:5.2,primary:true}
  const pieces=[],solids=[],obstacles=[],features=[],footprints=[],doors=[[0,0,5.2,0]]
  const room={id:'passage',name:'Covered passage',kind:'hall',x:-half,z:-end,w:2*half,d:2*end}
  const plans=[{id:'G',building:id,floorLabel:'G',revision:4,estimated:true,y:0,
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
  // Stone is subdivided through the surface rather than overlaid.
  add(0,0,2*half,2*landing,-rise-.45,-.09,ash)
  for(let j=0;j<16;j++)for(let i=0;i<12;i++){
    const w=half/6,d=landing/8
    add((i-5.5)*w,(j-7.5)*d,w,d,-.09,0,['#bdb6a8','#c9c2b6','#c2bbaf'][(i+2*j+i*j)%3])
  }
  for(const k of sides){
    const z=k*(end-.66)
    features.push({id:id+(k>0?'-south':'-north'),kind:'exit',x:0,z:k*end,
      name:k>0?'Hall of Supreme Harmony court':'Central Harmony east stair · Preserving Harmony',outdoors:true,publicEntry:true,to:[]})
    doors.push([0,k*end,5.2,0])
    add(k*(half-.31),0,.62,2*end,0,ceiling,red,true)
    add(k*6.83,0,8.46,.64,0,ceiling,red,true)
    for(const x of [-10.4,-3.34,3.34,10.4]){
      add(x,z,1.12,1.12,0,.38,white,true)
      add(x,z,.86,.86,.38,6.32,red,true)
      add(x,z,.98,.98,6.32,6.54,gold)
      for(let j=0;j<3;j++)add(x,z,1.1+j*.55,1+j*.25,6.54+j*.32,6.86+j*.32,[green,blue,green][j])
    }
    // Projecting timber ends under the eave and stepped transverse
    // bracket arms. Colour and spacing estimated from south elevation.
    // Ends sit against the existing bracket faces.
    for(const x of [-10.4,-3.34,3.34,10.4]){
      for(let i=0;i<3;i++){
        const face=z+k*(.5+i*.125),lo=6.54+i*.32
        add(x,face+k*.19,.36,.38,lo+.04,lo+.27,wine)
        add(x,face+k*.395,.26,.03,lo+.07,lo+.24,gold)
        for(const side of sides)add(x+side*(.42+i*.26),face+k*.04,.17,.08,lo+.06,lo+.25,blue)
      }
    }
    add(0,z,22.12,.76,7.5,ceiling,blue,true)
    for(let n=-32;n<=32;n++){
      const x=n*.34
      add(x,k*8.25,.16,1.26,ceiling-.16,ceiling,n%2?green:blue)
      add(x,k*8.91,.14,.06,ceiling-.14,ceiling-.02,gold)
    }
    for(let i=-1;i<=1;i++){
      add(i*6.95,z+k*.42,5.12,.08,7.62,8.21,green)
      const x=i*6.95
      add(x,z+k*.49,3.96,.06,7.78,8.03,gold)
      add(x,z+k*.53,3.86,.02,7.82,7.99,blue)
      for(const side of sides){
        add(x+side*2.25,z+k*.48,.12,.04,7.65,8.18,gold)
        add(x+side*.89,z+k*.55,1.22,.02,7.88,7.93,green)
      }
      add(x,z+k*.55,.28,.02,7.83,7.98,gold)
    }
    for(const side of sides){
      const w=half-radius
      add(side*(radius+w/2),k*(landing-.26),w,.52,0,.76,white,true)
      for(let j=0;j<4;j++)add(side*(radius+(j+.5)*w/4),k*(landing-.26),.36,.36,.76,1.18,white)
    }
  }
  add(0,0,5.2,.64,5.6,ceiling,blue,true)
  for(const k of sides){
    add(0,k*.37,5.2,.1,5.66,5.86,gold)
    add(0,k*.37,5.12,.1,6.12,6.83,green)
    for(let j=1;j<=4;j++)add(0,k*j*1.51,22.12,.27,7.92,ceiling,wine)
  }
  let floor,ground,origin,last=0
  const opened=obstacles.slice()
  let hinge=0
  const leaves=lanes.flatMap(lane=>sides.map(side=>{
    const polygon={kind:'partition',points:[]}
    // Connection analysis uses the clear aperture at full travel. Live
    // footprints and contacts use the current rotation, including stops.
    const open=transform(lane,side,Math.PI/2)
    opened.push([open.x,sill,open.z,depth,leafHeight,blade])
    const obstacle=[0,sill,0,blade,leafHeight,depth]
    obstacles.push(obstacle)
    footprints.push(polygon)
    return {lane,side,polygon,obstacle,turn:turns[hinge++]??0}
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
    const [x,z]=local(player.x-origin.x,player.z-origin.z)
    // Guest placement may follow the tile bind in the same frame. Clear
    // an occupied sill before throttling, including both tips at the seam.
    if(Math.abs(z)<1.1&&Math.abs(player.y-origin.y-floor)<3.2){
      const r=(G.player.shape?.r??C.HERO_RADIUS)+.08
      for(const p of leaves){
        if(p.turn===Math.PI/2||gap(p,x,z)>=r)continue
        if(gap(transform(p.lane,p.side,Math.PI/2),x,z)<r)continue
        p.turn=Math.PI/2
        pose(p)
        p.mesh?.updateMatrixWorld(true)
      }
    }
    if(now-last<4)return
    const step=Math.min(.08,(now-last)/1000)*3.5
    last=now
    for(const p of leaves){
      const near=Math.abs(x-p.lane)<3.9&&Math.abs(z)<6.8&&Math.abs(player.y-origin.y-floor)<3.2
      const next=near?Math.min(Math.PI/2,p.turn+step):Math.max(0,p.turn-step)
      if(next!==p.turn)advance(p,next,x,z,G.player.shape?.r??C.HERO_RADIUS)
    }
  }
  for(const p of leaves)pose(p)
  // Four exposed edges of the two approaches are independent of the
  // hall anchor. Sample both sides of each paving joint on this bake.
  const cuts=[-radius,-radius+.4,-4.78,-.72,0,.72,4.78,radius-.4,radius]
  const toes=new Map()
  function bakeToe(){
    for(const k of sides)toes.set(k,cuts.map(x=>ground(...world(x,k*toe))+.025))
  }
  function top(x,z){
    const d=Math.abs(z)
    if(d<=landing)return floor
    const edge=toes.get(Math.sign(z))
    if(!edge)return floor
    const f=Math.min(32,(d-landing)*32/(toe-landing)),j=Math.min(31,Math.floor(f)),v=f-j
    let i=0
    while(i<cuts.length-2&&x>cuts[i+1])i++
    const u=Math.max(0,Math.min(1,(x-cuts[i])/(cuts[i+1]-cuts[i])))
    // Across each row use the same near-left to far-right diagonal as the mesh.
    const a=(edge[i]-floor)/32,b=(edge[i+1]-floor)/32
    return floor+j*((1-u)*a+u*b)+Math.min(u,v)*b+Math.max(0,v-u)*a
  }
  const paved=(x,z)=>Math.abs(z)<=landing?Math.abs(x)<=half:Math.abs(z)<=toe&&Math.abs(x)<=radius
  const blocked=(x,z)=>leaves.some(p=>gap(p,x,z)===0)||solids.some(p=>p.lo<2&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)||
    (Math.abs(z)>landing&&Math.abs(z)<toe&&Math.abs(Math.abs(x)-radius+.2)<.2)
  return {id,name,door,plans,entryId:door.id,approach:22,pitch:-.11,
    paved(X,Z){return paved(...local(X,Z))},
    components:[{id:'painted timber',glass:false,lightSource:false}],
    wall(){},roof(){return null},splitContact(){return true},
    tickEntry:update,blockedAt(X,Z){update();return blocked(...local(X,Z))},
    walkAt(X,Z){
      const [x,z]=local(X,Z)
      update()
      if(floor!=null&&paved(x,z))return top(x,z)
    },
    mapAt(X,Z,h){
      update()
      const [x,z]=local(X,Z)
      if(floor==null||Math.abs(x)>=half||Math.abs(z)>=end||blocked(x,z)||
        Math.abs(h+ground(dx,dz)-floor)>2.5)return
      return {id:'G',name,room:room.name,plans,x,z,obstacles,reviewObstacles,planAngle:-yaw,outline:true}
    },
    terrain:()=>ground,
    angles:()=>leaves.map(p=>p.turn),
    interior(b,{ground:g,store,solid,offset}){
      ground=g;floor=b.base+rise;origin=offset;bakeToe()
      for(const p of leaves){p.solid=null;p.mesh=null}
      if(!store)return
      const player=G.player?.pos
      for(const p of leaves){
        if(player&&Math.abs(player.y-offset.y-floor)<3.2){
          const [x,z]=local(player.x-offset.x,player.z-offset.z)
          const r=(G.player.shape?.r??C.HERO_RADIUS)+.05
          if(gap(p,x,z)<r){
            // On a reload inside the threshold, start with the furthest
            // open nonintersecting pose and register it before first draw.
            for(let n=90;n>=0;n--){
              const turn=n*Math.PI/180
              if(gap(transform(p.lane,p.side,turn),x,z)>=r){p.turn=turn;break}
            }
          }
        }
        pose(p)
        const [x,z]=world(p.x,p.z)
        p.solid=store.add(solid(offset.x+x,offset.z+z,blade/2,depth/2,angle-p.side*p.turn,
          offset.y+floor+sill,offset.y+floor+sill+leafHeight,'smooth',{noGrip:true,sweepRadius:4.6}))
        pose(p)
      }
      function hit(x,z,w,d,lo,hi,type='wall',extra={}){
        const [u,v]=world(x,z)
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,yaw,offset.y+lo,offset.y+hi,type,{noGrip:true,...extra}))
      }
      for(const p of solids)hit(p.x,p.z,p.w,p.d,floor+p.lo,floor+p.hi)
      hit(0,0,2*half,2*landing,floor-rise-.45,floor,'roof')
      for(const k of sides){
        const mid=k*(toe+landing)/2
        const sampleTop=(X,Z)=>offset.y+top(...local(X-offset.x,Z-offset.z))
        hit(0,mid,2*radius,toe-landing,-Infinity,floor,'roof',{sampleTop})
        for(const side of sides){
          const x=side*(radius-.2)
          hit(x,mid,.4,toe-landing,-Infinity,floor+1,'wall',
            {sampleTop:(X,Z)=>sampleTop(X,Z)+1})
          for(let n=0;n<32;n++)if(n%4===0||n===31){
            const z=k*(n===31?toe-.24:landing+n*(toe-landing)/32+.24),h=top(x,z)
            hit(x,z,.29,.29,h+.97,h+1.23)
          }
        }
      }
    },
    drawElevation(b,{i,box,quad,parent,T}){
      if(i!==0)return true
      if(!ground)return false
      const y=b.base+rise
      const at=(x,h,z)=>{const [u,v]=world(x,z);return [u,h,v]}
      for(const p of pieces)box(...at(p.x,y+(p.lo+p.hi)/2,p.z),p.w,p.hi-p.lo,p.d,yaw,p.t)
      // Painted soffit terminates at the district roof slab underside.
      quad(at(-half,y+ceiling,-end),at(half,y+ceiling,-end),
        at(half,y+ceiling,end),at(-half,y+ceiling,end),wine)
      for(const k of sides){
        const [x,z]=world(0,k*end)
        b.doors.push({...door,id:id+(k>0?'-south':'-north'),x,z,y,normal:k>0?yaw:yaw+Math.PI,primary:k>0})
        const length=toe-landing
        const pt=(u,a,h=0)=>at(u,top(u,k*a)+h,k*a)
        const strip=(l,r,a,f,h)=>{
          const q=[pt(l,a,h),pt(l,f,h),pt(r,f,h),pt(r,a,h)]
          quad(...((r-l)*k*(h===.86?-1:1)<0?q.reverse():q),white)
        }
        for(let n=0;n<32;n++){
          const a=landing+n*length/32,f=a+length/32
          const edge=radius-.4
          const row=(l,r,t)=>{
            const q=[pt(l,a),pt(l,f),pt(r,f),pt(r,a)]
            quad(...(k<0?[q[0],q[3],q[2],q[1]]:q),t)
          }
          // Separate pale flagstone margins and staggered centre slabs.
          // Each joint follows the same continuous top() as the walker.
          for(let j=1;j<cuts.length-2;j++){
            const seam=n%2?.72:-.72
            row(cuts[j],cuts[j+1],j===1||j===cuts.length-3?white:
              cuts[j]<seam?(n%2?'#aba69b':'#b8b4a9'):(n%3?'#b5b0a4':'#aeaa9e'))
          }
          for(const side of sides){
            const l=side*edge,r=side*radius
            for(const h of [0,.86]){
              const t=h?1:.24
              strip(l,r,a,f,t)
              for(const u of [l,r]){
                const face=[pt(u,a,h),pt(u,f,h),pt(u,f,t),pt(u,a,t)]
                if(u===l?k*side<0:k*side>0)face.reverse()
                quad(...face,u===l?ash:white)
              }
              if(h)strip(l,r,a,f,h)
              if(!n||n===31){
                const e=n?f:a
                const endFace=[pt(l,e,h),pt(r,e,h),pt(r,e,t),pt(l,e,t)]
                if(n?k*side<0:k*side>0)endFace.reverse()
                quad(...endFace,white)
              }
            }
            if(n%4===0||n===31){
              const d=n===31?f-.24:a+.24
              // Socket the vertical support into both sloping faces.
              box(...pt((l+r)/2,d,.55),.32,.7,.32,yaw,white)
              for(const [w,h,t,col] of [[.29,.97,.085,ash],[.24,1.055,.055,white],
                [.29,1.11,.075,white],[.22,1.185,.045,'#e9e1d3']])
                box(...pt((l+r)/2,d,h+t/2),w,t,w,yaw,col)
            }
          }
        }
        for(let i=1;i<cuts.length;i++){
          const a=cuts[i-1],f=cuts[i]
          const face=[pt(a,toe),pt(f,toe),pt(f,toe,-.45),pt(a,toe,-.45)]
          quad(...(k>0?face.reverse():face),ash)
        }
        for(const side of sides){
          const x=side*radius
          for(let n=0;n<32;n++){
            const a=landing+n*length/32,f=a+length/32
            const base=d=>at(x,Math.min(ground(...world(x,k*d)),top(x,k*d))-.45,k*d)
            const face=[pt(x,a),pt(x,f),base(f),base(a)]
            quad(...(side*k<0?face.reverse():face),n%2?ash:'#b7ab98')
          }
        }
      }
      const geo=gateLeaf(T)
      const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.65})
      for(const p of leaves){
        p.mesh=new T.Mesh(geo,paint)
        p.mesh.onBeforeRender=update
        parent.add(p.mesh)
        pose(p)
      }
      if(!origin)return true
      const root=new T.Group()
      root.position.set(cx,y,cz);root.rotation.y=yaw
      parent.add(root)
      const rain=G.sys.rainCovers??=new Map()
      const volumes=[{x:0,z:0,w:half*2,t:end*2,bottom:-.25,top:ceiling}]
      const mount=()=>{if(parent.parent&&root.parent===parent)rain.set(root,volumes)}
      const retire=()=>rain.delete(root)
      parent.addEventListener('added',mount)
      parent.addEventListener('removed',retire)
      root.addEventListener('removed',retire)
      mount()
      bindVisitSlab(ground,parent,[cx,cz,c,s],[[-half,half,-landing,landing],[-radius,radius,-toe+.12,toe-.12]])
      return true
    }}
}
