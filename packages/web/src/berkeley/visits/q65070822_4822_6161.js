// map-ref: q65070822-liberty-island-museum
// Statue of Liberty Museum, Liberty Island. Partial public level, 2026-12-28.
// https://www.openstreetmap.org/node/11635956641 (accessible main entrance, 2024-02-17)
// OSM 888758560 / OpenFreeMap 20261220 z14/4822/6161. +X along the
// entrance towards the glass wing. +Z faces the flag plaza, bearing 135°.
// QA waypoints (Web Mercator, derived bearings): 40.69065575,-74.04600761
// to 40.69073515,-74.04611233 at 315°, then 40.69069704,-74.04622961
// at 246.8°. Approach 40.69072880,-74.04627150 at 315°, reverse 135°.
// Inside turn NE at 40.69076056,-74.04631339, follow the clear aisle at
// 45° to 40.69092444,-74.04609390. Torch 40.69093365,-74.04603903.
// FXCollaborative 2019, floor plan 1/32, spaces 1,2,3,5,6, east elevation:
// https://www.archdaily.com/917627/statue-of-liberty-museum-fxcollaborative
// David Sundberg/Esto April 2019 DS02-004, 009, 011 and 012; two drums,
// flanking swing leaves, track lights, media fins and the original torch.
// https://www.fxcollaborative.com/projects/175/
// https://www.nps.gov/thingstodo/liberty-museum.htm
// Wing corners registered to the mapped parts. Returns, elevations, step
// runs, display positions and hinge travel estimated. Theater and staff
// rooms excluded. The viewing terrace does not represent a second gallery.
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'
import {handmade} from '../handmade.js'

const id='Q65070822',name='Statue of Liberty Museum',yaw=Math.PI/4,c=Math.SQRT1_2
const basalt='#494c4a',bronze='#705347',steel='#393f41',brass='#bc9461'
const stone='#bdb5a6',paving='#afa494',oak='#976b46',glass='glass'
const sides=[-1,1]
const out=[[-11.3,0],[3.8,0],[6,1.6],[8,-2.2],[20,-2.2],[24.3,5.5],
  [45.4,5.5],[35.8,-10.5],[38,-10.9],[37.1,-19.5],[33.2,-18.9],
  [32.9,-21.7],[20.1,-25.6],[11.2,-37.8],[2.2,-36.5],[-1,-42.9],
  [-25,-39.4],[-27.9,-24.9],[-33.7,-26.2],[-37.5,-10.2],
  [-23.8,-7.3],[-24.1,-5.7]]
// Counter-clockwise in screen axes. Do not fill the stair recess.
const publicRing=[...out.slice(0,8),[32,-13],[26,-13],[16,-20],[8,-25],
  [4,-22],[4,-14],[1,-9],[-5,-8],[-11,-12],[-18,-13],[-20,-4]]
function inside(r,x,z){
  let yes=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[j],[u,v]=r[i]
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))yes=!yes
  }
  return yes
}
export function apply(data,frame,key,i,j){
  if(i!==4822||j!==6161)return
  const [X,Z]=frame.position(40.69082,-74.04633)
  const [ox,oz]=frame.position(40.6907288,-74.0462715)
  const world=(x,z)=>[ox+c*(x+z),oz+c*(z-x)]
  const local=(x,z)=>[c*(x-ox-z+oz),c*(x-ox+z-oz)]
  // The zero-height umbrella is normally omitted. The remaining MVT
  // features include the recessed stairs, glazing, back and lift caps.
  // Match each part by surveyed corners, never by a clearance circle.
  const keys=[
    [[-13.87,-24.43],[1.07,-22.16],[7.41,7.27],[-3.01,18.14]],
    [[40.91,-18.09],[25.97,-3.15],[7.41,-12.2],[.16,-6.77]],
    [[-40.59,0],[-26.1,-19.45],[-30.63,-1.79],[-37.42,15.42]],
    [[17.37,5.91],[2.43,-4.96],[7.41,-12.2],[25.97,-3.15]],
    [[17.37,-29.86],[24.16,-24.43],[16.01,-28.05]],
    [[22.8,-22.62],[21.9,-21.26],[15.11,-26.69]],
    [[12.84,-22.16],[15.11,-24.88],[15.56,-19.9]],
    [[-40.59,0],[40.91,-18.09],[-28.82,29.46]]
  ]
  const parts=new Set()
  let host
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!h.rim?.length||Math.hypot(h.x-X,h.z-Z)>65)continue
    const m=keys.findIndex(points=>points.every(([u,v])=>
      h.rim[0].some(([x,z])=>Math.hypot(x-X-u,z-Z-v)<.85)))
    if(m<0)continue
    if(h.authored||h.protected||h.campusArt||h.model||h.profile||h.residence)return
    parts.add(h)
    if(m===0)host=h
  }
  if(!host)return
  // Replace only the matched generic parts with their common shell.
  for(const cell of data.cells.values())if(cell.houses.some(h=>parts.has(h)&&h!==host))
    cell.houses=cell.houses.filter(h=>!parts.has(h)||h===host)
  // Trace the cut at the edge of the climbing deck. The stair solids
  // own the entire notch, so there is no second horizontal roof in it.
  const roof=[...out.slice(0,4),[9,-2.2],[9,-12],[20,-12],...out.slice(4)]
  const art=museum(world,local,roof)
  Object.assign(host,handmade,{name,anchor:art.door,campusArt:art,levels:1,
    height:10.55,lift:0,unknown:false,shape:'flat',pitched:false,colour:basalt,
    tile:'#768156',rim:[roof.reverse().map(p=>world(...p))]})
}

function museum(world,local,roof){
  const pieces=[],panes=[],blocks=[],obstacles=[],seats=[],lights=[]
  const rooms=[],features=[],doors=[],footprints=[]
  const plan={building:id,id:'1',floorLabel:'1',revision:2,y:0,estimated:true,partial:true,
    source:'https://www.archdaily.com/917627/statue-of-liberty-museum-fxcollaborative',
    mapOrigin:'generated-collision',rooms,doors,features,footprints,windows:[],furniture:[],links:[]}
  const plans=[plan]
  // Run each occupancy band across the full depth of its aisle.
  // Split disjoint intervals at returns rather than bridging recesses.
  // Keep the logical spaces separate from their map fill. In particular
  // the tapered ends belong to the adjacent aisle, not isolated halls.
  const spaces=[
    {key:'lobby',name:'Lobby',from:-20,to:3.8,marker:[-4,-4]},
    {key:'gallery',name:'Engagement Gallery',from:3.8,to:20,marker:[12,-8]},
    {key:'torch',name:'Inspiration Gallery',from:20,to:45.4,marker:[26,-4.8]}
  ]
  const zone=x=>spaces.find(r=>x<=r.to).name
  const corners=publicRing.map(p=>p[0]).sort((a,b)=>a-b)
  function section(x){
    const hits=[]
    publicRing.forEach(([a,z],i)=>{
      const [b,v]=publicRing[(i+1)%publicRing.length]
      if((a>x)!==(b>x))hits.push(z+(x-a)*(v-z)/(b-a))
    })
    return hits.sort((a,b)=>a-b)
  }
  for(const {key,name,from,to,marker} of spaces){
    mark(key,...marker,'service',name)
    // Keep the pointed ends with one person-width of the adjacent aisle.
    // The exact outline and collision still come from the wall segments.
    const step=.45,cap=1.8,cuts=[from]
    const start=from===corners[0]?from+cap:from
    const end=to===corners.at(-1)?to-cap:to
    if(start>from)cuts.push(start)
    for(const x of corners)if(x-cuts.at(-1)>=step&&end-x>=step)cuts.push(x)
    cuts.push(end)
    if(end<to)cuts.push(to)
    for(let j=1;j<cuts.length;j++){
      const a=cuts[j-1],b=cuts[j]
      const count=a<start||b>end?1:Math.max(1,Math.floor((b-a)/step))
      const w=(b-a)/count
      for(let i=0;i<count;i++){
        const x=a+i*w,hits=section(x+w/2)
        for(let h=1;h<hits.length;h+=2)
          rooms.push({x,z:hits[h-1],w,d:hits[h]-hits[h-1],kind:'hall'})
      }
    }
  }
  function mark(key,x,z,kind,title){
    features.push({id:id+'-'+key,x,z,kind,name:title,to:[],publicEntry:kind==='exit',outdoors:kind==='exit'})
  }
  function trace(p,kind){
    const a=Math.cos(p.r),b=Math.sin(p.r)
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
      [p.x+(u*p.w*a+v*p.t*b)/2,p.z+(v*p.t*a-u*p.w*b)/2])
    if(kind!=='open')footprints.push({kind,points})
    // Keep the diagonal curtain wall out of the middle of the floor.
    const n=Math.abs(a*b)<.00001?1:Math.ceil(p.w/.44)
    for(let i=0;i<n;i++){
      const u=p.w*((i+.5)/n-.5)
      obstacles.push([p.x+u*a,0,p.z-u*b,Math.abs(a)*p.w/n+Math.abs(b)*p.t,p.h,
        Math.abs(b)*p.w/n+Math.abs(a)*p.t])
    }
  }
  function add(x,z,y,w,h,t,color,r=0,kind=''){
    const p={x,z,y,w,h,t,color,r}
    if(color===glass)panes.push(p)
    else pieces.push(p)
    if(kind){
      blocks.push(p)
      if(kind!=='outside')trace(p,kind)
    }
    return p
  }
  function line(a,b,y,h,t,color,kind=''){
    const dx=b[0]-a[0],dz=b[1]-a[1]
    return add((a[0]+b[0])/2,(a[1]+b[1])/2,y,Math.hypot(dx,dz),h,t,color,-Math.atan2(dz,dx),kind)
  }
  function wall(a,b,clear,kind='partition'){
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(length/(clear?1.65:1.12))
    const at=i=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]
    line(a,b,4,8,clear?.065:.3,clear?glass:basalt,kind)
    for(let i=0;i<n;i++)add(...at(i),4,clear?.098:.052,8,clear?.16:.34,steel)
    line(a,b,7.9,.41,.56,bronze)
    if(clear)for(const y of [.14,4.55])line(a,b,y,.075,.12,steel)
  }
  for(let i=1;i<out.length;i++)if(i!==3)wall(out[i],out[(i+1)%out.length],
    i===5||i===6,i<7?'partition':'outside')
  wall([8,-2.2],[9,-2.2],false)
  line([9,-2.2],[20,-2.2],1.995,3.99,.3,basalt,'partition')
  for(let i=0;i<out.length;i++)line(out[i],out[(i+1)%out.length],-2.45,4.9,.34,basalt)
  for(let i=7;i<publicRing.length;i++)wall(publicRing[i],publicRing[(i+1)%publicRing.length],false)
  // Entrance plan: outward swing bypasses flank the two revolving drums.
  // Preserve the drums as static assemblies, not alternative open portals.
  const width=1.68
  const leaves=[0,-8.4].map((x,i)=>{
    const k=i?-1:1,key=i?'west':'main'
    mark(key,x,0,'exit',name)
    doors.push([x,0,width,0])
    const [a,b]=world(x,0)
    const entry={x:a,z:b,normal:yaw,length:width,primary:i===0}
    const leaf={x,z:0,k,pivot:x+k*width/2,entry,open:0,w:width,h:2.64,t:.075,r:0}
    return leaf
  })
  const door=leaves[0].entry
  for(const [a,b] of [[-11.3,-8.4-width/2],[-8.4+width/2,-6.95],[-4.65,-3.75],[-1.45,-width/2],[width/2,3.8]])
    wall([a,0],[b,0],true)
  for(const x of [-5.8,-2.6]){
    const arc=t=>[x+1.15*Math.cos(t),1.15*Math.sin(t)]
    for(const a of [0,Math.PI]){
      for(let j=-3;j<3;j++)line(arc(a+j*.25),arc(a+(j+1)*.25),1.34,2.68,.045,glass)
      for(const k of sides)add(...arc(a+k*.75),1.34,.065,2.68,.065,brass)
    }
    for(let j=0;j<3;j++)line([x,0],arc(j*2*Math.PI/3+.24),1.3,2.6,.045,glass)
    add(x,0,1.32,.12,2.64,.12,brass)
    add(x,0,2.71,2.3,.12,2.3,brass)
    blocks.push({x,z:0,y:1.32,w:2.3,h:2.64,t:2.3,r:0})
    trace({x,z:-.56,w:2.3,h:2.64,t:1.12,r:0},'partition')
  }
  for(const [x,w] of [[-5.8,2.3],[-2.6,2.3],[0,width],[-8.4,width]]){
    add(x,0,5.36,w,5.28,.06,glass)
    add(x,0,2.7,w,.12,.18,brass)
    add(x,0,7.9,w,.41,.56,bronze)
  }
  // Free route along the outer side of the staggered exhibit fins.
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const x=7.8+2.4*i,z=-9.1-2.65*j-(i%2)*.92
    const h=x>=9&&z> -12?(8-z)*.4-.22:7.82
    add(x,z,h/2,.18,h,.18,steel,0,'furniture')
    add(x,z,1.73,.87,2.14,.17,steel,.85,'furniture')
    for(let m=-2;m<=2;m++)add(x-.075,z-.063,1.73+m*.35,.69,.31,.03,
      ['#9bb9be','#365e71','#689589','#3b4653','#6291a2'][(m+i+j+2)%5],.85)
  }
  for(const x of [8,11.4,14.8]){
    add(x,-17,.43,3.25,.86,1.15,steel,0,'furniture')
    add(x,-17,1.85,3.24,2,1.14,glass,0,'furniture')
    for(let j=-2;j<=2;j++){
      const h=.3+.19*(j+2)
      add(x+j*.56,-17,.86+h/2,.32,h,.36,j%2?brass:'#629286')
    }
  }
  for(const [x,z] of [[-6,-6.55],[24,-10.5],[28,-10.5],[32,3.9],[36,3.9]]){
    seats.push([x,z])
    for(let j=-2;j<=2;j++)add(x,z+j*.11,.48,2.78,.08,.1,oak)
    for(const k of sides)add(x+k*1.08,z,.22,.08,.44,.52,steel)
    const seat={x,z,y:.26,w:2.78,h:.52,t:.54,r:0}
    blocks.push(seat)
    trace(seat,'furniture')
  }
  // Original torch display: patinated basket with pierced scrolls,
  // projecting guard and the asymmetric amber-glass flame, not the replica.
  const tx=30,tz=-2.25
  const pedestal={x:tx,z:tz,y:1.25,w:4.5,t:4.5,h:2.5,r:0}
  blocks.push(pedestal)
  trace(pedestal,'furniture')
  for(const [x,z] of [[-5,-4],[1,-5],[7,-6],[15,-14],[21,-6],[26,-3],[30,-6],[34,-2],[30,2]]){
    lights.push([x,7.33,z])
    add(x,z,7.54,.21,.42,.21,steel)
    add(x,z,7.315,.16,.04,.16,LANTERN)
  }
  for(let x=-10;x<40;x+=2){
    if(x>=9&&x<20)continue
    // Run ceiling beams only over the actual gallery section.
    const hits=[]
    publicRing.forEach(([u,v],i)=>{
      const [a,b]=publicRing[(i+1)%publicRing.length]
      if((u>x)!==(a>x))hits.push(v+(x-u)*(b-v)/(a-u))
    })
    hits.sort((a,b)=>a-b)
    for(let i=1;i<hits.length;i+=2)add(x,(hits[i]+hits[i-1])/2,7.76,.13,.42,hits[i]-hits[i-1],steel)
  }
  const fixed=obstacles.length
  function projectLeaves(){
    obstacles.length=fixed
    for(const l of leaves)trace(l,'open')
  }
  projectLeaves()
  function reviewObstacles(){
    if(!leaves.every(l=>l.group&&l.hit))return obstacles
    return obstacles.slice(0,fixed).concat(leaves.map(l=>[l.pivot,0,width/2,l.t,l.h,width]))
  }
  // World consumes indoor shelter on each biome tick. Use the avatar,
  // never a remote walk probe, and leave other shelter owners untouched.
  function covered(x,z,y){
    if(y<-.55||y>=top||!inside(publicRing,x,z))return false
    if(inside(roof,x,z))return true
    // At the roof cut the climbing deck itself covers the gallery.
    // Compare with the underside so the treads remain exposed above.
    return steps.some(p=>y<p.y-p.h/2&&contact(p,x,z))
  }
  let floor,terrain,origin,last=0
  function update(){
    const p=G.player?.pos
    if(!origin||!p)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    if(covered(x,z,p.y-origin.y-floor))G.env.indoors=true
    const now=performance.now()
    if(now-last<5)return
    const dt=Math.min(.09,(now-last)*.001)
    last=now
    let changed=false
    for(const leaf of leaves){
      const {pivot,k,group,hit}=leaf
      const target=Math.abs(x-pivot+k*width/2)<2.55&&Math.abs(z)<4.3&&
        Math.abs(p.y-origin.y-floor)<3?1:0
      if(target===leaf.open)continue
      changed=true
      leaf.open+=Math.min(dt*3,Math.max(-dt*3,target-leaf.open))
      const t=leaf.open
      leaf.r=k*Math.PI*.5*t*t*(3-2*t)
      leaf.x=pivot-k*width*.5*Math.cos(leaf.r)
      leaf.z=k*width*.5*Math.sin(leaf.r)
      if(group)group.rotation.y=leaf.r
      if(hit){
        const [u,v]=world(leaf.x,leaf.z)
        hit.x=origin.x+u
        hit.z=origin.z+v
        hit.c=Math.cos(yaw+leaf.r)
        hit.s=Math.sin(yaw+leaf.r)
      }
    }
    if(changed)projectLeaves()
  }
  function contact(p,x,z){
    const a=x-p.x,b=z-p.z,C=Math.cos(p.r),S=Math.sin(p.r)
    return Math.abs(a*C-b*S)<p.w/2&&Math.abs(a*S+b*C)<p.t/2
  }
  // Terraces estimated from the east elevation. Only the two outside
  // strips are steps on the lower flight, flanking deep sitting tiers.
  const rise=2.55,run=.5,top=8
  const approach=[[-11.3,0],[3.8,0],[6,1.6],[8,-2.2],[20,-2.2],[24.3,5.5],
    [24.3,10],[-2,10],[-11.3,4.5]]
  function approachY(x,z){
    if(z>=10&&z<17.5&&x>=8&&x<=24.3){
      const n=Math.floor((17.5-z)/run)
      return Math.min(0,(x>12&&x<20?3*(1+Math.floor(n/3)):n+1)*.17-rise)
    }
    return inside(approach,x,z)?0:null
  }
  // West end of the glass wall and the lobby roof are separate from
  // this flight. Its soffit clears the gallery below the upper treads.
  const steps=[],guards=[]
  // Parapet along the accessible roof edge, with the stair throat open.
  for(let i=0;i<out.length;i++){
    if(i===3)continue
    const a=out[i],b=out[(i+1)%out.length]
    guards.push(line(a,b,8.54,1.08,.052,glass))
    line(a,b,9.09,.055,.086,steel)
  }
  guards.push(line([8,-2.2],[9,-2.2],8.54,1.08,.052,glass))
  for(let n=0;n<48;n++){
    const z=8-(n+.5)*20/48,h=(n+1)*top/48
    const thick=z> -2.2?h+.12:.21
    const slab=add(14.5,z,h-thick/2,11,thick,20/48,stone)
    steps.push(slab)
    for(const k of sides){
      const cut=z< -2.2
      const height=cut?Math.max(.12,8-h):1.04
      guards.push(add(14.5+k*5.38,z,h+height/2,.11,height,20/48,cut?bronze:glass))
      add(14.5+k*5.38,z,h+1.04,.12,.06,20/48,steel)
    }
  }
  for(let n=0;n<15;n++)for(const [x,w] of [[10,4],[22.15,4.3],[16,8]]){
    if(x===16&&n%3)continue
    const m=x===16?3:1,h=(n+m)*.17
    steps.push(add(x,17.5-(n+m/2)*run,h/2-rise-.22,w,h+.44,run*m,stone))
  }
  function mount(b,{ground,store,offset,solid}){
    terrain=ground
    origin=offset
    floor=b.base+rise
    if(!store)return
    const y=offset.y+floor
    for(const p of [...blocks,...guards,...steps]){
      const [x,z]=world(p.x,p.z)
      store.add(solid(offset.x+x,offset.z+z,p.w/2,p.t/2,yaw+p.r,y+p.y-p.h/2,y+p.y+p.h/2,
        steps.includes(p)?'smooth':'wall',steps.includes(p)?{noGrip:true,stair:true}:null))
    }
    for(const leaf of leaves){
      const [u,v]=world(leaf.x,leaf.z)
      leaf.hit=store.add(solid(offset.x+u,offset.z+v,width/2,leaf.t/2,yaw+leaf.r,
        y,y+leaf.h,'smooth',{sweepRadius:2.8,noGrip:true}))
    }
  }
  function draw(b,{i,box,tri,quad,T,parent}){
    if(i!==0)return true
    const base=floor??b.base+rise
    const pt=(x,z,h=0)=>{
      const [u,v]=world(x,z)
      return [u,base+h,v]
    }
    b.doors.push(...leaves.map(l=>({...l.entry,y:base})))
    function slab(r,tint){
      const points=r.map(([x,z])=>new T.Vector2(x,z))
      for(const [a,b,d] of T.ShapeUtils.triangulateShape(points,[]))
        tri(pt(...r[a]),pt(...r[d]),pt(...r[b]),tint)
    }
    slab(publicRing,'#bdb7ab')
    slab(approach,paving)
    for(let n=0;n<approach.length;n++){
      const a=approach[n],b=approach[(n+1)%approach.length]
      if(n<5||n===6)continue
      quad(pt(...a),pt(...b),pt(...b,-5),pt(...a,-5),stone)
    }
    quad(pt(-2,10),pt(8,10),pt(8,10,-5),pt(-2,10,-5),stone)
    // Survey elevation is terrain dependent. The foot pavement rejoins
    // the actual plaza at the far edge of the fourth metre.
    if(terrain){
      const sample=(x,z)=>{
        const [u,y,v]=pt(x,z,-rise)
        return [u,y+(terrain(u,v)-y)*(z-17.5)/4+.01,v]
      }
      for(let n=0;n<16;n++)for(let j=0;j<8;j++){
        const x=8+n*1.01875,z=17.5+j*.5
        quad(sample(x,z),sample(x,z+.5),sample(x+1.01875,z+.5),sample(x+1.01875,z),paving)
      }
    }
    for(const p of pieces)box(...pt(p.x,p.z,p.y),p.w,p.h,p.t,yaw+p.r,p.color)
    if(origin)for(const [x,z] of seats)addBench(parent,new T.Matrix4().makeRotationY(yaw+(z>0?Math.PI:0))
      .setPosition(...pt(x,z)),origin)
    const root=new T.Group()
    root.rotation.y=yaw
    root.position.set(...pt(0,0))
    parent.add(root)
    const material=new T.MeshStandardMaterial({color:0x8abcc8,roughness:.12,transparent:true,opacity:.21,depthWrite:false})
    const unit=new T.BoxGeometry()
    const windows=new T.InstancedMesh(unit,material,panes.length)
    panes.forEach((p,n)=>windows.setMatrixAt(n,new T.Matrix4().makeRotationY(p.r)
      .scale(new T.Vector3(p.w,p.h,p.t)).setPosition(p.x,p.y,p.z)))
    windows.userData.lightSource=false
    windows.onBeforeRender=update
    root.add(windows)
    const metal=new T.MeshStandardMaterial({color:brass,metalness:.52,roughness:.32})
    for(const l of leaves){
      const frame=l.group=new T.Group()
      frame.position.x=l.pivot
      frame.rotation.y=l.r
      root.add(frame)
      for(const [u,y,w,h,t,m] of [[width/2,1.32,width,2.64,.032,material],
        [.033,1.32,.066,2.64,.075,metal],[width-.033,1.32,.066,2.64,.075,metal],
        [width/2,.08,width,.16,.075,metal],[width/2,2.6,width,.08,.075,metal],
        [width-.16,1.14,.036,.7,.145,metal]]){
        const mesh=new T.Mesh(unit,m)
        mesh.position.set(-l.k*u,y,0)
        mesh.scale.set(w,h,t)
        frame.add(mesh)
      }
    }
    torch(T,root,tx,tz)
    for(const index of [1,6]){
      const lamp=new T.PointLight(0xffe8bc,39,12,2)
      lamp.position.set(...lights[index])
      root.add(lamp)
    }
    windows.addEventListener('dispose',()=>{unit.dispose();material.dispose();metal.dispose()})
    return true
  }
  return {id,door,entryId:id+'-main',approach:6,pitch:-.12,wall(){},splitContact:()=>true,
    interior:mount,drawElevation:draw,
    components:[{id:'curtain',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'spot'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,color:'#ffe8bc',floorId:'1',control:'always',groupId:id}}))],
    blockedAt(x,z){
      const [u,v]=local(x,z)
      if(Math.abs(u)>48||Math.abs(v)>44)return false
      update()
      if(origin&&G.player?.pos.y>origin.y+floor+3.8){
        return guards.some(p=>contact(p,u,v))
      }
      return leaves.some(p=>contact(p,u,v))||blocks.some(p=>contact(p,u,v))||
        inside(out,u,v)&&!inside(publicRing,u,v)
    },
    walkAt(x,z){
      if(floor==null)return
      const [u,v]=local(x,z)
      if(Math.abs(u)>48||Math.abs(v)>44)return
      update()
      if(inside(publicRing,u,v))return floor
      if(v>=17.5&&v<=21.5&&u>=8&&u<=24.3){
        const low=floor-rise
        return low+(terrain(x,z)-low)*(v-17.5)/4
      }
      const h=approachY(u,v)
      if(h!=null)return floor+h
    },
    mapAt(x,z,y){
      if(floor==null)return
      const [u,v]=local(x,z),feet=y+terrain(door.x,door.z)-floor
      if(feet<-.55||feet>3.6||!inside(publicRing,u,v))return
      return {name,id:'1',plans,room:zone(u),x:u,z:v,planAngle:-yaw,obstacles,reviewObstacles,outline:true}
    }}
}

// Original 1886 torch as displayed in the museum, not a second statue.
function torch(T,parent,x,z){
  const hub=new T.Group()
  hub.position.set(x,0,z)
  parent.add(hub)
  const copper=new T.MeshStandardMaterial({color:0x608273,metalness:.4,roughness:.59,side:T.DoubleSide})
  const dark=new T.MeshStandardMaterial({color:0x35443c,roughness:.62})
  const amber=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.25,metalness:.28})
  const owned=[]
  function mesh(geo,mat){
    const item=new T.Mesh(geo,mat)
    hub.add(item)
    owned.push(geo)
    return item
  }
  const section=[[.72,1],[.86,1],[.88,1.15],[1.08,1.17],[1.23,1.39],[1.98,1.57],
    [2.02,1.82],[2.08,1.91],[2.02,1.97],[.76,1.98],[.76,3.84],[.85,3.92]]
  mesh(new T.LatheGeometry(section.map(p=>new T.Vector2(...p)),56),copper)
  const rods=[]
  function rod(a,b,r){
    const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p)
    const turn=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize())
    rods.push(new T.Matrix4().compose(p.lerp(q,.5),turn,new T.Vector3(r,v.length(),r)))
  }
  function radial(a,r,y){return [Math.sin(a)*r,y,Math.cos(a)*r]}
  const tau=Math.PI*2
  for(let n=0;n<16;n++){
    const a=n*tau/16
    if(n%4===0)rod(radial(a,.68,0),radial(a,.68,1.09),.07)
    for(const k of sides){
      let p=radial(a,2,1.95)
      for(let j=1;j<=7;j++){
        const t=j/7,q=radial(a+k*t*t*tau/32,2-.27*Math.sin(t*Math.PI),1.95+1.22*Math.sin(t*Math.PI/2))
        rod(p,q,.06)
        p=q
      }
      rod(radial(a,.96,1.16),radial(a+k*.08,1.94,1.63),.046)
    }
    if(n%2===0)rod(radial(a,1.88,3.13),radial(a,1.88,3.62),.022)
  }
  mesh(new T.TorusGeometry(1.88,.026,6,56).rotateX(Math.PI/2).translate(0,3.62,0),dark)
  const rings=[[3.91,.74,0],[4.14,.98,0],[4.48,1.08,-.04],[4.86,1,-.12],
    [5.22,.89,-.26],[5.58,.78,-.49],[5.99,.63,-.8],[6.4,.52,-1.15],
    [6.82,.37,-1.48],[7.24,.19,-1.71],[7.55,.025,-1.91]]
  function pane(i,j){
    const [y,r,u]=rings[i],p=radial(j*tau/18,r,y)
    p[0]+=u
    return p
  }
  const vertices=[],colors=[]
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<18;j++){
    const a=pane(i,j),b=pane(i,j+1),d=pane(i+1,j),e=pane(i+1,j+1)
    rod(a,b,.025)
    rod(a,d,.033)
    const tint=new T.Color([0xd29436,0xeab447,0x916631,0xc7a25b,0x939365][(i*7+j*3+j*i)%5])
    for(const v of [a,b,d,b,e,d]){
      vertices.push(...v)
      colors.push(tint.r,tint.g,tint.b)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  mesh(geo,amber)
  const tube=new T.CylinderGeometry(1,1,1,6)
  const cage=new T.InstancedMesh(tube,dark,rods.length)
  rods.forEach((m,i)=>cage.setMatrixAt(i,m))
  hub.add(cage)
  cage.addEventListener('dispose',()=>{
    for(const resource of [...owned,tube,amber,copper,dark])resource.dispose()
  })
}
