// map-ref: gusmb-f1
// Gus's Community Market, 1101 Fourth Street at Channel, Mission Bay.
// https://gussmarket.com/locations/mission-bay-market/
// OCII MBS Block 2, Sep 5 2023 item 5(d) pp1-2 and parking exhibits:
// https://sfocii.org/sites/default/files/inline-files/MEMO%20MBS%20Bl%202%20Parking%20Garage%20Change%20of%20Use%20with%20attach.pdf
// 185 Channel mixed use, ground retail 8100 sf approved. Garage drawings
// are not a grocery fit-out. Eater reports 10000 sf including 15 seats.
// https://sf.eater.com/2018/12/26/18156446/guss-community-market-opens-mission-bay-san-francisco
// Dec 2018 Chronicle corner and interior views 16672037 / 16672055:
// https://www.sfchronicle.com/food/article/Gus-s-market-Mission-Bay-haight-Bobby-Vardakastani-13481376.php
// Nov 2019 entrance bins and sidewalk tables:
// https://www.potreroview.net/mission-bay-businesses-begin-to-blossom/
// OpenFreeMap 20261220_080001_pt z14 2621/6332, OSM grocery POI at
// 37.77427235,-122.39141285. Corner chamfer, both frontages and Fourth
// return are traced. POI is not a door node. No surveyed fixture plan.
// No independent Overture height, opening or level record established.
// Upper window divisions estimated. Keep existing street vegetation.
// Walk reference from 37.77432826,-122.39150020 at yaw .85196633
// through 37.77431051,-122.39147455 to 37.77427333,-122.39133449.
// Local metres [0,3] [0,0] [.98,-5.5] [0,-8.95] [-5,-8.95] [-5,-12].
// Turn back on the same level. Cross aisle 1.85 m. Lintel 2.54 m.
// F1 partial. Door station, hinges, floor rise, fixture spacing, palette,
// checkout and aisle positions estimated. No garage, apartments, staff
// areas, public toilets or stair links inferred. Retain 20 m tile height.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench,benchPrompt} from '../../worlds/earth/benches.js'
import {roomContains} from '../../maps/submaps/access.js'

const id='gusmb',name="Gus’s Community Market",paper='#e7e2d4',wood='#b98253',green='#195438',ink='#343a36'
export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6332)return
  const [cx,cz]=frame.position(37.77427235,-122.39141285)
  const marks=[[0,7.55],[-3.3,8.02],[-7.08,-2.36],[-3.78,-6.14],[34.93,-9.44],[36.82,11.33],[23.13,12.74]]
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    const ring=b.rim?.[0]
    if(!ring||ring.length<marks.length||b.lift)continue
    const first=ring.findIndex(([x,z])=>Math.hypot(x-cx,z-cz-7.55)<.82)
    if(first<0)continue
    const idx=n=>(first+n)%ring.length
    if(marks.every(([a,d],n)=>{
      const [x,z]=ring[idx(n)]
      return Math.hypot(x-cx-a,z-cz-d)<.82
    }))matches.push({b,ring,idx})
  }
  if(matches.length!==1)return
  const {b,ring,idx}=matches[0]
  if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.tiered)return
  const edge=idx(2),streetEdges=new Set([idx(1),edge,idx(3)])
  const [u,v]=ring[edge],[a,d]=ring[idx(3)],len=Math.hypot(u-a,v-d)
  const c=(u-a)/len,s=(d-v)/len,angle=Math.atan2(s,c),ox=(u+a)/2,oz=(v+d)/2
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const door={x:ox,z:oz,normal:angle,length:2.2,primary:true,side:'Fourth & Channel'}
  const shell=b.rim.map(r=>r.map(p=>local(...p)))
  const shape={x:-250,z:-250,w:500,d:500,visitRings:shell}
  const inShell=(x,z)=>roomContains(shape,...local(x,z))
  const [D,C,B,A,F]=[0,1,2,3,4].map(n=>shell[0][idx(n)])
  const E=[-14,F[1]*(-14-A[0])/(F[0]-A[0])]
  const outline=[A,B,C,D,[D[0],-18],[-14,-18],E]
  const room={id:'market',name:'Market',labelAt:[0,-8.35],kind:'room',
    x:-14,z:-18,w:14+C[0],d:18,visitRings:[outline]}
  // Preserve interior voids in the slab and map as well as the host roof.
  for(const hole of shell.slice(1)){
    if(hole.length>=3&&hole.every(([x,z])=>roomContains(room,x,z)))room.visitRings.push(hole)
  }
  const rooms=[room],inRoom=(x,z)=>roomContains(room,x,z)&&roomContains(shape,x,z)?room:null
  const prior=data.mask.paving
  const apron=(x,z)=>Math.abs(x)<=2.45&&z>=0&&z<=3
  data.mask.paving=(px,pz)=>{
    const [x,z]=local(px,pz)
    return !!inRoom(x,z)||apron(x,z)||!!prior?.(px,pz)
  }
  const plan={building:id,id:'F1',floorLabel:'F1',revision:1,y:0,estimated:true,partial:true,
    source:'https://gussmarket.com/locations/mission-bay-market/',rooms,
    doors:[[0,0,2.2,0]],windows:[[-(len+2.2)/4,0,len/2-1.1,0],[(len+2.2)/4,0,len/2-1.1,0]],
    footprints:[],furniture:[],features:[
      {id:'gusmb-out',name:'Fourth & Channel',x:0,z:0,kind:'exit',outdoors:true,publicEntry:true,to:[]},
      {id:'gusmb-checkout',name:'Checkout',x:.98,z:-5.5,kind:'service',to:[]}]}
  const plans=[plan],pieces=[],panes=[],blocks=[],lights=[],obstacles=[],seats=[],goods=[],fruit=[]
  const box=(x,y,z,w,h,t,color,yaw=0)=>pieces.push({x,y,z,w,h,t,color,yaw})
  function contact(x,z,w,t,h,kind='furniture'){
    blocks.push({x,z,w,t,h})
    if(z>0)return
    obstacles.push([x,0,z,w,h,t])
    plan.footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,z+j*t/2])})
  }
  const H=4.15
  for(const [x,z,w,t] of [[-13.92,(-18+E[1])/2,.16,18+E[1]],
    [(D[0]-14)/2,-17.92,D[0]+14,.16],[D[0]-.08,(-18+D[1])/2,.16,18+D[1]]]){
    box(x,H/2,z,w,H,t,paper);contact(x,z,w,t,H,'partition')
  }
  // Trace angled side glass in plan; the original two walls still carry
  // full-height collision. Only the entry itself substitutes its contacts.
  function rimLine(p,q){
    const X=q[0]-p[0],Z=q[1]-p[1],l=Math.hypot(X,Z),n=Math.ceil(l/.14)
    const points=[p,q,[q[0]+Z/l*.12,q[1]-X/l*.12],[p[0]+Z/l*.12,p[1]-X/l*.12]]
    plan.footprints.push({kind:'partition',points})
    for(let i=0;i<n;i++)obstacles.push([p[0]+X*(i+.5)/n,0,p[1]+Z*(i+.5)/n,.32,H,.32])
  }
  rimLine(E,A);rimLine(B,C);rimLine(C,D)
  for(const k of [-1,1])contact(k*(len+2.2)/4,-.07,len/2-1.1,.14,H,'partition')
  // Public glazing, clerestory, jambs and retained residential courses.
  for(const n of streetEdges){
    const [x,z]=shell[0][n],[X,Z]=shell[0][(n+1)%ring.length]
    const l=Math.hypot(X-x,Z-z),yaw=Math.atan2(z-Z,X-x)
    function run(at,y,depth,w,h,t,color){
      const x1=x+(X-x)*at/l+Math.sin(yaw)*depth,z1=z+(Z-z)*at/l+Math.cos(yaw)*depth
      if(color==='glass')panes.push([x1,y,z1,w,h,yaw])
      else box(x1,y,z1,w,h,t,color,yaw)
    }
    const width=n===idx(3)?Math.hypot(E[0]-x,E[1]-z):l
    if(width<l)run((l+width)/2,H/2-.25,0,l-width,H+.5,.15,'#aaa99e')
    for(const [lo,hi] of n===edge?[[0,l/2-1.1],[l/2+1.1,l]]:[[0,width]]){
      const count=Math.ceil((hi-lo)/1.48),w=(hi-lo)/count
      run((lo+hi)/2,-.12,0,hi-lo,.74,.14,ink)
      for(let j=0;j<count;j++){
        run(lo+(j+.5)*w,1.4,0,w-.05,2.3,.025,'glass')
        run(lo+(j+.5)*w,2.93,0,w-.05,.66,.025,'glass')
      }
      for(let j=0;j<=count;j++)run(lo+j*w,1.75,0,.055,3,.125,ink)
    }
    run(width/2,2.575,0,width,.07,.15,ink)
    if(n===edge)run(l/2,2.93,0,2.16,.66,.025,'glass')
    run(width/2,3.705,0,width,.89,.24,n===edge?green:'#c5c3ba')
    const rise=(b.height-H)/5
    for(let k=0;k<5;k++){
      const y=H+k*rise,count=Math.ceil(l/3.1),w=l/count
      run(l/2,y+.45,0,l,.9,.2,paper)
      run(l/2,y+rise-.24,0,l,.48,.2,'#b7b4ac')
      for(let j=0;j<count;j++){
        const m=(j+.5)*w,h=rise-1.38
        run(m,y+.9+h/2,.22,w,h,.05,(j+k)%3?'#576873':'#837c72')
        run(m,y+.9+h/2,0,w*.72,h,.025,'glass')
        for(const side of [-1,1])run(m+side*.43*w,y+.9+h/2,.035,.14*w,h,.42,paper)
      }
    }
  }
  let seed=1101
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const paint=['#b6422c','#d9ae47','#8d393e','#335476','#ede2b7','#688e50','#d77836']
  function bin(x,z,w,t){
    contact(x,z,w,t,1.02)
    box(x,.41,z,w,.82,t,'#805139')
    for(let k=0;k<4;k++)box(x,.24+k*.185,z,w,.15,t+.02,wood)
    box(x,.84,z,w,.06,t,ink)
    const cols=Math.floor(w/.135),rows=Math.floor(t/.135)
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)
      fruit.push([x-w/2+(i+.5)*w/cols,.916+rand()*.065,z-t/2+(j+.5)*t/rows,
        ['#94ad44','#e89831','#b83723','#638442'][Math.floor(4*i/cols)]])
    for(const k of [-1,1]){
      box(x+k*(w-.045)/2,.917,z,.045,.15,t,wood)
      box(x,.918,z+k*(t-.045)/2,w,.155,.045,wood)
      box(x,.83,z+k*t/2,.24,.12,.022,'#f7ca48')
    }
  }
  // Exterior bins sit on the apron, beyond the sweep of either leaf.
  bin(-1.92,.7,.86,.85);bin(1.92,.7,.86,.85)
  bin(-2.75,-4.15,1.42,1.7);bin(-4.8,-7.25,2.25,1.48)
  // Register and bagging counter. The marker belongs on its customer side.
  contact(2.49,-5.42,1.22,3.2,1.35)
  box(2.49,.47,-5.42,1.15,.94,3.14,green)
  box(2.49,.96,-5.42,1.22,.08,3.2,wood)
  box(2.49,1.01,-6,.95,.025,1.83,ink)
  box(2.5,1.11,-4.62,.08,.21,.09,ink)
  box(2.5,1.29,-4.62,.1,.28,.43,ink)
  box(2.44,1.29,-4.62,.011,.22,.36,'#819b92')
  // Walk down either side of the stocked runs and return via the cross aisle.
  for(const x of [-10.7,-7,-2.75]){
    contact(x,-12.48,1.06,5.28,1.72)
    box(x,.85,-12.48,.09,1.7,5.24,green)
    for(const k of [-1,1])box(x,.85,-12.48+k*2.6,1.06,1.7,.075,wood)
    for(let row=0;row<5;row++){
      const y=.11+row*.387
      box(x,y,-12.48,1.05,.052,5.24,'#eae2d5')
      if(row===4)continue
      for(const k of [-1,1])for(let j=0;j<32;j++){
        const h=.16+.15*rand(),z=-14.96+j*.16
        const color=paint[(row*5+Math.floor(j/4)+Math.floor(-x))%paint.length]
        goods.push([x+k*.352,y+.026+h/2,z,.275,h,.146,color])
        goods.push([x+k*.492,y+.026+h*.52,z,.008,h*.32,.115,paper])
        if(j%4===1)goods.push([x+k*.527,y,z,.01,.056,.135,'#fcdd79'])
      }
    }
  }
  // Small sample of documented café seating, within the public sales area.
  for(const z of [-9.3,-13.6]){
    const x=3.18
    box(x,.76,z,1.18,.075,.87,wood)
    box(x,.37,z,.11,.74,.11,ink)
    box(x,.042,z,.66,.084,.55,ink)
    contact(x,z,1.18,.87,.8)
    for(const k of [-1,1]){
      const Z=z+k*.99
      box(x,.42,Z,.51,.08,.49,wood)
      box(x,.72,Z+k*.215,.5,.38,.055,green)
      for(const e of [-1,1])for(const j of [-1,1])box(x+e*.19,.19,Z+j*.19,.04,.38,.04,ink)
      contact(x,Z,.51,.49,.91)
      seats.push([x,Z,k>0?Math.PI:0])
    }
  }
  // Rear chilled case and stainless prep counter, no service passage.
  contact(-5,-17.2,14.7,1.03,1.32)
  box(-5,.56,-17.2,14.7,1.12,1.03,'#8e9996')
  box(-5,1.18,-17.2,14.7,.12,1.05,'#c2caca')
  for(let j=0;j<12;j++){
    box(-11.71+j*1.22,.65,-16.674,1.19,.63,.017,'#3b5049')
    box(-11.71+j*1.22,1.05,-16.665,.39,.08,.023,paper)
  }
  for(const [x,z] of [[0,-2.2],[-2.6,-5.6],[2.6,-5.6],[-5,-8.6],[2,-9.3],
    [-12,-13],[-8.8,-13],[-4.85,-13],[.1,-13],[3.6,-13],[-10,-16],[-4.9,-16]]){
    lights.push([x,3.34,z])
    for(const k of [-1,1])box(x+k*.46,3.8,z,.026,.7,.026,ink)
    box(x,3.41,z,1.25,.13,.27,ink)
  }
  // The door opening is shared by exterior glass, the plan and both hinges.
  function pose(leaf,t){
    leaf.turn=leaf.k*t
    leaf.x=leaf.k*(1.1-.55*Math.cos(t))
    leaf.z=.55*Math.sin(t)
    return leaf
  }
  const leaves=[-1,1].map(k=>pose({k},0))
  // Dev reviews the fully opened threshold, even down an aisle.
  // Never move a mounted leaf or substitute this pose for live travel.
  const opened=leaves.map(({k})=>pose({k},Math.PI/2))
  let floor,ground,origin,last=0,swing=0
  const landing=(x,z)=>floor+(ground(...world(x,z))-floor)*Math.max(0,(z-1.2)/1.8)
  function update(){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now(),dt=Math.min(.1,(now-last)*.001)
    if(dt<.003)return
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const open=Math.abs(x)<2.35&&Math.abs(z)<3.5&&Math.abs(p.y-origin.y-floor)<2
    swing=Math.min(Math.PI/2,Math.max(0,swing+(open?1:-1)*dt*3.8))
    for(const leaf of leaves){
      const {group,hit}=pose(leaf,swing)
      if(group)group.rotation.y=leaf.turn
      if(hit){
        const [px,pz]=world(leaf.x,leaf.z)
        hit.x=origin.x+px;hit.z=origin.z+pz
        hit.c=Math.cos(angle+leaf.turn);hit.s=Math.sin(angle+leaf.turn)
      }
    }
  }

  function clearance(pair){
    // Access raster accepts only axial boxes. Trace each leaf in short
    // slices instead of filling the entire swept quadrant.
    const moving=[]
    for(const q of pair){
      const C=Math.cos(q.turn),S=Math.sin(q.turn)
      for(let j=0;j<10;j++){
        const a=(j-4.5)*.11
        moving.push([q.x+a*C,0,q.z-a*S,.11*C+.064*Math.abs(S),2.54,.11*Math.abs(S)+.064*C])
      }
    }
    return obstacles.concat(moving)
  }

  const art={id,entryId:id+'-entry',door,approach:3,streetEdges,pitch:-.1,
    components:[{id:id+'-glass',glass:true,lightSource:false},
      ...lights.map((position,n)=>({
      id:id+'-pendant-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'F1',color:'#fff1da',control:'always',groupId:id}}))],
    tickEntry:update,
    splitContact(n){return n===edge},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>220||Math.abs(z)>220)return false
      update()
      if(blocks.some(q=>Math.abs(x-q.x)<q.w/2&&Math.abs(z-q.z)<q.t/2))return true
      for(const q of leaves){
        const X=x-q.x,Z=z-q.z,C=Math.cos(q.turn),S=Math.sin(q.turn)
        if(Math.abs(X*C-Z*S)<=.55+1e-9&&Math.abs(X*S+Z*C)<.035)return true
      }
      if(Math.abs(x)<1.06&&Math.abs(z)<.02)return false
      return !inRoom(x,z)&&inShell(px,pz)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>24||Math.abs(z)>20)return
      update()
      if(inRoom(x,z))return floor
      if(apron(x,z))return landing(x,z)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+ground(ox,oz)-floor
      if(!inRoom(x,z)||z>=0||feet<-.42||feet>3.48)return
      update()
      return {name,plans,id:'F1',room:inRoom(x,z).name,x,z,planAngle:-angle,outline:true,
        obstacles:clearance(leaves),reviewObstacles:()=>clearance(opened)}
    },
    interior(host,kit){
      ground=kit.ground;origin=kit.offset;floor=host.base+.085
      // Anchor to the curb-facing door. Limit correction to low relief in
      // the sales area. A high terrain return cannot set the entry datum.
      const street=ground(...world(0,3))
      const limit=Math.max(floor,Math.min(host.base+.18,street+.18))
      for(const r of rooms)for(let i=0;i<=Math.ceil(r.w);i++)for(let j=0;j<=Math.ceil(r.d);j++){
        const X=r.x+Math.min(r.w,i),Z=r.z+Math.min(r.d,j)
        if(!inRoom(X,Z))continue
        const y=ground(...world(X,Z))
        if(Number.isFinite(y))floor=Math.min(limit,Math.max(floor,y+.045))
      }
      const {store,solid}=kit
      if(!store||!origin)return
      const y=origin.y+floor
      function add(x,z,w,t,lo,hi,kind,more){
        const [X,Z]=world(x,z)
        return store.add(solid(origin.x+X,origin.z+Z,w/2,t/2,angle,y+lo,y+hi,kind,more))
      }
      store.add(solid(ox+origin.x,oz+origin.z,24,24,0,y-.21,y,'floor',{
        noGrip:true,footprint:(px,pz)=>!!inRoom(...local(px-origin.x,pz-origin.z))
      }))
      add(0,.6,4.9,1.2,-.21,0,'floor',{noGrip:true})
      add(0,0,2.2,.12,2.54,H,'smooth',{noGrip:true})
      for(const q of blocks)add(q.x,q.z,q.w,q.t,0,q.h,'smooth',{noGrip:true})
      for(const q of leaves){
        q.hit=add(q.x,q.z,1.1,.064,0,2.54,'smooth',{noGrip:true,sweepRadius:2.4})
        q.hit.c=Math.cos(angle+q.turn);q.hit.s=Math.sin(angle+q.turn)
      }
    },
    roof(){return false}, // district fits and collides the original full ring
    wall(host,{x,z,u,v,base,wall,quad}){
      quad([x,base-.45,z],[x,wall,z],[u,wall,v],[u,base-.45,v],paper)
    },
    drawElevation(host,kit){
      const {i,T,parent,signs,quad}=kit
      if(!streetEdges.has(i))return false
      if(i!==edge)return true
      const base=floor??host.base+.085
      host.doors.push({...door,y:base})
      signs.push({name,theme:{tint:green},plate:true,eave:base+4.08,
        front:{nx:s,nz:c,a:ox+.15*s,c:oz+.15*c,l:4.95}})
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        const scale=p.y>H?(host.eave-base-H)/(host.height-H):1
        kit.box(x,base+H+(p.y-H)*scale,z,p.w,p.h*scale,p.t,angle+p.yaw,p.color)
      }
      if(ground){
        const corner=(x,z)=>{
          const [u,v]=world(x,z)
          return [u,landing(x,z),v]
        }
        for(let i=-2;i<2;i++)for(let j=0;j<10;j++){
          const x=i*1.225,z=j*.3
          quad(corner(x,z),corner(x,z+.3),corner(x+1.225,z+.3),corner(x+1.225,z),(i+j)%2?'#bdbcb6':'#c8c7c1')
        }
      }
      const root=new T.Group()
      root.position.set(ox,base,oz);root.rotation.y=angle
      parent.add(root)
      const cube=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0xb3d6e9,roughness:.14,transparent:true,opacity:.22,depthWrite:false})
      const metal=new T.MeshStandardMaterial({color:0x465264,metalness:.42})
      const lamp=new T.MeshStandardMaterial({color:0xffeed3,emissive:0xffe9c7,emissiveIntensity:1.7})
      cube.addEventListener('dispose',function cleanup(){
        cube.removeEventListener('dispose',cleanup)
        glass.dispose();metal.dispose();lamp.dispose()
      })
      function mesh(parent,mat,x,y,z,w,h,t){
        const m=new T.Mesh(cube,mat)
        m.scale.set(w,h,t);m.position.set(x,y,z)
        m.userData.glass=mat===glass;m.userData.lightSource=mat===lamp
        parent.add(m)
        return m
      }
      // The cap and walkable floor share the same cut line and holes.
      const contours=room.visitRings.map(r=>r.map(([x,z])=>new T.Vector2(x,z)))
      const indices=T.ShapeUtils.triangulateShape(contours[0],contours.slice(1)).flat()
      const pts=contours.flat(),slab=new T.BufferGeometry()
      slab.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>[p.x,0,p.y]),3))
      slab.setAttribute('uv',new T.Float32BufferAttribute(pts.flatMap(p=>[p.x*.5,p.y*.5]),2))
      slab.setIndex(indices);slab.computeVertexNormals()
      const pixels=new Uint8Array(128*128*4)
      for(let i=0;i<128*128;i++){
        const joint=i%64===0||Math.floor(i/128)%64===0
        const tone=joint?143:170+Math.floor(16*rand())
        pixels.set([tone+6,tone+2,tone-7,255],4*i)
      }
      const tile=new T.DataTexture(pixels,128,128)
      tile.wrapS=tile.wrapT=T.RepeatWrapping
      tile.colorSpace=T.SRGBColorSpace;tile.generateMipmaps=true
      tile.minFilter=T.LinearMipmapLinearFilter;tile.needsUpdate=true
      slab.addEventListener('dispose',()=>tile.dispose())
      root.add(new T.Mesh(slab,new T.MeshStandardMaterial({map:tile,roughness:.64,side:T.DoubleSide})))
      const soffit=new T.Mesh(slab,new T.MeshLambertMaterial({color:0xd8d5cb,side:T.DoubleSide}))
      soffit.position.y=H;root.add(soffit)

      const matrix=new T.Matrix4(),swatch=new T.Color()
      function stock(geo,items){
        const batch=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),items.length)
        items.forEach(([x,y,z,w,h,t,color],j)=>{
          batch.setMatrixAt(j,matrix.makeScale(w,h,t).setPosition(x,y,z))
          batch.setColorAt(j,swatch.set(color))
        })
        root.add(batch)
      }
      stock(cube,goods)
      stock(new T.IcosahedronGeometry(.066,1),fruit.map(([x,y,z,color])=>[x,y,z,1,.94,1,color]))
      for(const [x,y,z,w,h,yaw] of panes){
        const scale=y>H?(host.eave-base-H)/(host.height-H):1
        mesh(root,glass,x,H+(y-H)*scale,z,w,h*scale,.023).rotation.y=yaw
      }
      if(origin){
        // Indoor seating uses the native short reach and return-to-approach
        // behavior. The shared prompt has no per-chair label parameter.
        const chairRoom={get inside(){
          const p=G.player?.pos
          return !!p&&Math.abs(p.y-origin.y-base)<1.05&&
            !!inRoom(...local(p.x-origin.x,p.z-origin.z))
        }}
        const chairs=[]
        for(const [x,z,yaw] of seats){
          const [X,Z]=world(x,z)
          const m=new T.Matrix4().makeRotationY(angle+yaw)
          m.scale(new T.Vector3(.51/2.78,.46/.52,1))
          m.setPosition(X,base,Z)
          addBench(parent,m,origin,chairRoom)
          chairs.push([X+origin.x,Z+origin.z])
        }
        // Delegate only this batch's nearest chair to the native sit action.
        // Keep its focus position and radius. Never relabel the shared prompt.
        let mounted=true
        function selected(){
          if(!mounted||!chairRoom.inside)return
          const p=benchPrompt()
          if(p?.id==='bench-sit'&&chairs.some(([x,z])=>Math.abs(p.x-x)<.001&&Math.abs(p.z-z)<.001))return p
        }
        const chair={
          id:id+'-chair',kind:'seat',prompt:'Sit',label:'Chair',radius:.4,
          get enabled(){return !!selected()},
          get x(){return selected()?.x??Infinity},
          get y(){return base+origin.y},
          get z(){return selected()?.z??Infinity},
          use(){return selected()?.use()??false}
        }
        G.interactables.push(chair)
        parent.addEventListener('removed',function retire(){
          mounted=false
          parent.removeEventListener('removed',retire)
          const n=G.interactables.indexOf(chair)
          if(n>=0)G.interactables.splice(n,1)
        })
      }
      for(const q of leaves){
        const g=q.group=new T.Group(),k=q.k
        g.position.x=k*1.1;g.rotation.y=q.turn;root.add(g)
        mesh(g,glass,-k*.55,1.27,0,1.04,2.42,.025).onBeforeRender=update
        for(const x of [.017,1.083])mesh(g,metal,-k*x,1.27,0,.034,2.54,.064)
        for(const y of [.035,2.505])mesh(g,metal,-k*.55,y,0,1.06,.07,.064)
        for(const side of [-1,1])mesh(g,metal,-k*.95,1.2,side*.044,.035,.65,.065)
      }
      lights.forEach(([x,y,z],n)=>{
        mesh(root,lamp,x,y,z,1.16,.025,.22).name=id+'-pendant-'+n
        if(n===0||n===3||n===7){
          const light=new T.PointLight(0xffeedb,24,8,2)
          light.position.set(x,y-.06,z);root.add(light)
        }
      })
      return true
    }}
  Object.assign(b,handmade,{name,anchor:door,campusArt:art,shape:'flat',
    pitched:false,unknown:false,colour:b.colour||paper})
}
