// San Gimignano, Torre del Diavolo. OSM contributors w182531754, w182531753.
// Commons San_gimignano_piazza_della_cisterna_07_torre.JPG. Preserve a route
// beneath the tall pointed opening to the former goldbeaters' lane.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const site={id:'q3995411',name:'Torre del Diavolo',height:29.54,
  source:'https://www.openstreetmap.org/way/182531754',
  origin:[43.4678131,11.04293975,.99500417,.09983342],shift:[79.11,26.72],
  anchors:[[75.77,30.83],[75.77,21.73],[81.84,22.6],[82.7,31.7]]}
const front=[[80.1,33.43],[75.77,33.43],[75.77,30.83],[82.7,31.7],[82.27,33.87]]
const names=[["Vicolo dell’Oro","Bottega del battiloro","Scala"],["Loggia","Deposito","Scala"],["Sala delle mensole","Studio","Scala"],["Sala del camino","Dispensa","Scala"],["Camera padronale","Guardaroba","Scala"],["Sala alta","Camera di servizio","Scala"],["Altana","Ripostiglio","Scala"]]
const rise=4.2
function layout({room,entry,block}){
  entry(.22,4.5,2.34)
  entry(.78,-4.5,1.87,true)
  room(names[0][0],0,2.34,6.38,4.32)
  room(names[0][1],1.54,-2.16,3.3,4.68)
  room(names[0][2],-1.65,-2.16,3.08,4.68)
  for(const s of [-1,1])block(3.06*s,0,.29,9)
  block(-2.075,4.34,2.25,.32)
  block(2.295,4.34,1.81,.32)
  block(-1.675,-4.34,3.04,.32)
  block(2.455,-4.34,1.48,.32)
  block(-1.53,-1.34,.1,3.04)
  block(-.11,-2.03,.13,4.42)
  block(2.48,-1.79,.72,3.24,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const [u,v]=frame.position(...site.origin.slice(0,2))
  const unique=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)unique.add(h)
  function find(ring){
    const matches=[...unique].filter(h=>h.rim?.length===1&&h.rim[0].length===ring.length&&ring.every(([a,b])=>
      h.rim[0].some(([x,z])=>Math.hypot(x-u-a,z-v-b)<.76)))
    return matches.length===1&&matches[0]
  }
  const tower=find(site.anchors),strip=find(front)
  for(const h of [tower,strip]){
    if(!h||h.campusArt||h.protected||h.authored||h.profile||h.part||h.model||h.residence||
      h.lift||h.tiered||h.edited||h.doors?.length||h.outlets?.length)return
  }
  const only=h=>({cells:new Map([[0,{houses:[h]}]])})
  mount(only(tower),frame,site,layout,buildModel)
  if(tower.campusArt?.id!==site.id)return
  tower.levels=7
  attach(tower.campusArt,frame)
  // Separate shallow polygon at the foot. An open paving apron connects
  // the piazza to the tower, without replacing the neighboring palace.
  mount(only(strip),frame,{...site,id:site.id+'-soglia',name:'Soglia del vicolo',
    height:.06,anchors:front,shift:[79.64,32.51]},({room,entry})=>{
      room('Soglia',0,0,6.49,2.45)
      entry(0,1.19,6.4)
      entry(0,-1.19,6.4,true)
    },apron)
}
function apron(T,root){
  const m=new T.InstancedMesh(new T.BoxGeometry(.79,.024,.465),new T.MeshStandardMaterial({roughness:.92}),40)
  const p=new T.Matrix4()
  for(let i=0;i<40;i++){
    m.setMatrixAt(i,p.makeTranslation((i%8-3.5)*.801,0,(Math.floor(i/8)-2)*.48))
    m.setColorAt(i,new T.Color([0xb09f89,0xa89785,0xb4a795,0xa69885,0xb6aa92][(i*7+Math.floor(i/8))%5]))
  }
  root.add(m)
}
function attach(art,frame){
  const [lat,lon,c,s]=site.origin,[a,b]=frame.position(lat,lon)
  const X=a+79.11,Z=b+26.72,yaw=-Math.atan2(s,c)
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const plans=art.plans,groundPlan=plans[0]
  for(let k=1;k<7;k++){
    const id=String(k)
    plans.push({...groundPlan,id,floorLabel:id,y:k*rise,doors:[],features:[],footprints:[...groundPlan.footprints,...[4.34,-4.34].map(z=>({kind:"partition",points:[[-3,z-.16],[3,z-.16],[3,z+.16],[-3,z+.16]]}))],
      rooms:groundPlan.rooms.map((r,n)=>({...r,id:r.id+'-'+k,name:names[k][n]}))})
  }
  for(const [k,p] of plans.entries()){
    for(const step of [-1,1]){
      const dest=plans[k+step]
      if(dest)p.features.push({id:site.id+'-stairs-'+k+'-'+step,kind:'stairs',name:'Scala',
        x:step>0?-2.21:-.83,z:.18,to:[dest.id]})
    }
  }
  const interior=art.interior,blocked=art.blockedAt
  let floor,offY,grade,ramp
  const feet=()=>(G.player?.pos?.y??offY+floor)-offY-floor
  function surface(x,z,y){
    if(Math.abs(x)>3.19||Math.abs(z)>4.501)return
    let value=0
    if(z<.18&&x<-.11){
      const progress=Math.min(1,(.18-z)/3.04)
      value=(x< -1.53?progress:2-progress)*rise/2
      value+=Math.min(5,Math.max(0,Math.round((y-value)/rise)))*rise
    }else value=rise*Math.min(6,Math.max(0,Math.round(y/rise)))
    if(Math.abs(y-value)<1.14)return value
  }
  art.walkAt=(u,v)=>{
    if(floor==null)return
    const lane=ramp?.(...local(u,v))
    if(lane!=null)return lane
    const y=surface(...local(u,v),feet())
    if(y!=null)return floor+y
  }
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    if(floor!=null&&feet()>24&&x< -1.53&&x> -2.95&&Math.abs(z-.18)<.07)return true
    return blocked(u,v)||(floor!=null&&feet()>3&&Math.abs(z)>=4.18&&Math.abs(z)<=4.5&&Math.abs(x)<3.2)
  }
  art.mapAt=(u,v,y)=>{
    if(floor==null)return
    const [x,z]=local(u,v),dy=y+grade-floor
    const h=surface(x,z,dy)
    if(h==null)return
    const k=Math.round(h/rise),p=plans[k]
    return {name:site.name,id:p.id,plans,room:names[k][z>=.18?0:x>-.11?1:2],x,z,planAngle:-yaw,outline:true,
      obstacles:p.footprints.map(f=>{
        const [[l,t],,[r,b]]=f.points
        return [(l+r)/2,0,(b+t)/2,r-l,f.kind==='partition'?rise:1,b-t]
      })}
  }
  art.interior=(host,kit)=>{
    interior(host,kit)
    const {solid,store,offset}=kit
    grade=kit.ground(art.door.x,art.door.z)
    floor=grade+.05
    offY=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,y,depth,kind='roof',extra={}){
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,w/2,d/2,yaw,
        offY+floor+y-depth,offY+floor+y,kind,{noGrip:true,...extra}))
    }
    // The north lane falls away from the piazza. Use the same sloping
    // flagstones in the terrain sampler, rendered surface and contacts.
    const world=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
    const end=-10.1
    const edges=Array.from({length:9},(_,i)=>-.92+i*.4)
    const heights=edges.map(x=>kit.ground(...world(x,end))+.035)
    ramp=(x,z)=>{
      // Keep transformed mesh edges in the sampler despite rounded survey axes.
      const eps=1e-6
      if(x<edges[0]-eps||x>edges[8]+eps||z>end+5.61||z<end-eps)return
      x=Math.max(edges[0],Math.min(edges[8],x))
      const q=(x-edges[0])/.4,n=Math.min(7,Math.floor(q)),f=q-n
      const t=Math.min(1,Math.max(0,(-4.5-z)/5.6))
      return floor+(heights[n]-floor)*Math.min(1-f,t)+(heights[n+1]-floor)*Math.max(0,t+f-1)
    }
    const point=(x,z)=>{
      const [u,v]=world(x,z)
      return [u,ramp(x,z),v]
    }
    for(let n=0;n<8;n++){
      const l=edges[n],r=edges[n+1],L=point(l,-4.5),R=point(r,-4.5)
      const P=point(l,end),Q=point(r,end)
      const tint=['#a89781','#ad9f8c','#b6a695'][n%3]
      kit.tri?.(L,R,P,tint)
      kit.tri?.(R,Q,P,tint)
      // A single full-height bound presents a wall to the uphill player.
      for(let j=0;j<28;j++){
        const z=-4.6-j*.2
        const [u,v]=world((l+r)/2,z)
        const top=ramp((l+r)/2,z)
        store.add(solid(offset.x+u,offset.z+v,.2,.1,yaw,offY+top-.18,
          offY+top+.055,'smooth',{stair:true,noGrip:true,
          sampleTop:(m,n)=>offY+(ramp(...local(m-offset.x,n-offset.z))??top)}))
      }
    }
    for(const z of [-4.34,4.34])hit(0,z,6.16,.32,29.35,25.15,'smooth')
    hit(-2.21,.18,1.34,.12,6*rise+.96,.96,'smooth')
    for(let k=1;k<=6;k++){
      hit(0,2.27,6.12,4.18,k*rise,.17)
      hit(1.42,-2.04,3.07,4.44,k*rise,.17)
      hit(2.48,-1.79,.72,3.24,k*rise+1,1,'smooth')
      const mid=(k-.5)*rise
      hit(-1.53,-3.56,2.81,1.4,mid,.16)
      for(const dir of [-1,1])for(let n=0;n<13;n++){
        const z=.18-3.04*(n+.5)/13
        const top=mid+dir*(12.5-n)*rise/26
        hit(dir<0?-2.21:-.83,z,1.31,3.04/13,top+rise/52,.33,'smooth',{
          stair:true,sampleTop:(u,v)=>offY+floor+mid+dir*rise/2*Math.max(0,Math.min(1,1+(local(u-offset.x,v-offset.z)[1]-.18)/3.04))
        })
      }
    }
  }
}
export function buildModel(T,root){
  const parts=[],p=new T.Object3D()
  let seed=754
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const buff=[0xb7a789,0xc4b59e,0xb1a18a,0xccc0aa,0xb9b099]
  const brick=[0xb67a53,0xa2674b,0x93583b,0xb17d5c]
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const wood=0x674533
  function box(x,y,z,w,h,d,color,roll=0,yaw=0){
    p.position.set(x,y,z)
    p.rotation.set(0,yaw,roll)
    p.scale.set(w,h,d)
    p.updateMatrix()
    parts.push([p.matrix.clone(),color])
  }
  const glass=new T.MeshBasicMaterial({color:0xa6d4e3,transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  // From the piazza: two-storey pointed opening with inset loggia,
  // narrow round-headed lights, then an open brick belvedere.
  const bays=[[.22,0,1.17,5.8,1.72],[.22,9.46,.36,1.84,.39],
    [.22,13.88,.54,1.56,.48],[.22,18.02,.37,.88,0],[.22,22.15,.31,.93,0],
    [.22,26.02,.69,1.65,.69]]
  for(let side=0;side<4;side++){
    const a=side*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
    const span=side%2?4.48:3.17,depth=side%2?3.17:4.48
    const lights=side===0?bays:side===2?[[-.78,0,.935,2.35,.9],[0,26.02,.69,1.65,.69]]:[[0,26.02,.69,1.65,.69]]
    function stone(x,y,z,w,h,d,color){
      box(c*x+s*z,y,c*z-s*x,w,h,d,color,0,a)
    }
    function band(l,r,y,h,palette){
      if(r-l<.02)return
      stone((l+r)/2,y,depth-.19,r-l,h+.004,.307,0x948370)
      while(l<r-.02){
        let w=.39+.53*rnd()
        if(l+w+.19>r)w=r-l
        stone(l+w/2,y,depth-.016,w-.016,h-.014,.121+rnd()*.022,pick(palette))
        l+=w
      }
    }
    for(let j=0;j<92;j++){
      const y=(j+.5)*.318
      const pal=y>25.25?brick:buff
      const light=lights.find(([,lo,,h,cap])=>y>=lo&&y<lo+h+cap)
      if(!light){band(-span,span,y,.318,pal);continue}
      const [x,lo,r,h,cap]=light,t=cap?Math.max(0,(y-lo-h)/cap):0
      const w=r*(side===0&&lo===0?1-t*t:Math.sqrt(1-t*t))
      band(-span,x-w,y,.318,pal)
      band(x+w,span,y,.318,pal)
    }
    for(const [x,lo,r,h,cap] of lights){
      if(lo===0||lo>25)continue
      const pane=new T.Mesh(new T.BoxGeometry(2*r,h+cap,.021),glass)
      pane.position.set(x,lo+(h+cap)/2,4.28)
      pane.name='diavolo-'+lo
      pane.userData.glass=true
      root.add(pane)
      box(x,lo,4.45,2*r+.31,.1,.54,0xdbc5a8)
      for(const sign of [-1,1])box(x+sign*r,lo+h/2,4.38,.065,h,.12,wood)
    }
    for(let j=0;j<8;j++){
      const x=span*((j+.5)/4-1)
      stone(x,24.82,depth+.36,.4,.75,1.01,0x9e8f77)
      stone(x,24.32,depth+.19,.38,.29,.64,0xb2a081)
      stone(x,25.14,depth+.54,.58,.18,.96,0xcab89d)
    }
    stone(0,25.28,depth+.29,2*span+1.24,.21,1.48,0xb8aa93)
    stone(0,29.31,depth,2*span+.26,.22,.59,0x795541)
    for(const y of [8.25,12.5,16.68,20.93,23.5]){
      for(const x of [-2.31,-.96,1.37,2.61]){
        stone(x,y,depth+.074,.157,.21,.062,0x534939)
        if(y<13)stone(x,y-.26,depth+.19,.28,.26,.52,0x8f826f)
      }
    }
  }
  // Continue the footing to the lower lane grade below the threshold.
  for(let n=0;n<13;n++){
    box(0,-.16-n*.32,-4.29,6.33,.322,.39,pick(buff))
    for(const side of [-1,1])box(side*3.01,-.16-n*.32,0,.32,.322,8.83,pick(buff))
  }
  // Radiating ashlar and the projecting balcony interrupt the tall opening.
  for(const sign of [-1,1]){
    for(let j=0;j<14;j++){
      const t=(j+.5)/14
      box(.22+sign*1.3*(1-t*t),5.8+t*1.84,4.54,.27,Math.hypot(1.84,2.6*t)/14+.008, .26,0xd1c2a6,Math.atan2(sign*2.6*t,1.84))
    }
    box(.22+sign*1.25,5.8,4.55,.41,.19,.46,0xbdac8d)
    box(.22+sign*.97,3.93,4.7,.3,.42,.77,0x948570)
  }
  box(.22,4.18,4.56,2.68,.165,1.13,0xbeb399)
  for(let j=0;j<14;j++)box(-.95+.18*j,4.7,5.05,.043,.96,.043,0x443831)
  box(.22,5.19,5.05,2.48,.075,.075,0x47352e)
  for(const y of [8.44,12.7])box(0,y,4.56,6.46,.113,.27,0xc2b297)
  for(let k=0;k<7;k++){
    const base=k*rise
    box(0,base-.093,2.25,6.1,.18,4.14,wood)
    box(1.41,base-.093,-2.03,3.04,.18,4.43,wood)
    for(let i=0;i<10;i++)for(let j=0;j<8;j++){
      box((i-4.5)*.586,base,.45+.536*j,.578,.021,.53,k===0?pick(buff):pick(brick))
      if(i<5)box(.218+i*.586,base,-.091-.536*j,.578,.021,.53,k===0?pick(buff):pick(brick))
    }
    for(let j=0;j<5;j++)box(0,base+3.96,.58+j*.79,6,.23,.18,wood)
    box(-.11,base+rise/2,-2.03,.13,rise,4.42,0xbba886)
    box(-1.53,base+rise/2,-1.34,.1,rise,3.04,0xbda78d)
    if(k<6){
      box(-1.53,base+rise/2-.08,-3.56,2.81,.16,1.4,0xbeb09a)
      for(let n=0;n<13;n++)for(const d of [-1,1]){
        const y=base+rise/2+d*(12.5-n)*rise/26
        box(d<0?-2.21:-.83,y-.085,.18-3.04*(n+.5)/13,1.31,.17,3.04/13+.005,0xac977b)
      }
    }else box(-2.21,base+.64,.18,1.34,1.28,.12,wood)
    for(const z of [-.34,-3.15])box(2.48,base+.42,z,.66,.84,.117,wood)
    box(2.48,base+.9,-1.79,.72,.12,3.24,wood)
    if(!k){
      // Thin leaves and the broad-faced hammer evoke the goldbeaters' trade.
      for(let i=0;i<7;i++)box(2.41,.967+.006*i,-.71,.41,.006,.43,i%2?0xc39537:0xecbe42)
      box(2.49,1.02,-1.66,.062,.087,.68,0x996236)
      box(2.49,1.056,-1.97,.33,.19,.19,0x555458)
      box(2.46,1.13,-2.67,.54,.32,.72,0xb79b74)
    }else if(k===4||k===5){
      box(2.48,base+1.04,-1.82,.721,.155,2.26,0xede2ca)
      box(2.48,base+1.15,-1.51,.727,.086,1.59,k===4?0x8f453b:0x577570)
      box(2.48,base+1.18,-2.69,.63,.115,.38,0xffe9d1)
    }else{
      for(let n=0;n<6;n++)box(2.51,base+.99+.061*n,-1,.4,.06,.56,n%2?0xe0c69a:0x874c31)
    }
  }
  box(0,29.4,0,6.51,.14,9.18,0x8a5540)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.97}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
