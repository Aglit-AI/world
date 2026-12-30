// Casa Salvestrini, Piazza della Cisterna. OSM contributors w165386238.
// Commons Casa_salvestrini_e_palazzo_razzi,_san_Gimignano.jpg. Former
// pilgrim hostel. Five facade registers observed, hotel layout inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const site={id:'q3661162',name:'Casa Salvestrini',height:18.82,
  source:'https://www.openstreetmap.org/way/165386238',
  origin:[43.4678131,11.04293975,-.91354546,.40673664],shift:[78.65,61.67],
  anchors:[[80.1,55.1],[85.31,65.51],[77.07,68.97],[72.3,57.7],[80.1,54.67]]}
const names=[['Ricevimento','Cucina','Scala','Deposito'],
  ['Sala della colazione','Dispensa','Scala','Biancheria'],
  ['Salotto','Camera 201','Scala','Bagno'],
  ['Biblioteca','Camera 301','Scala','Bagno'],
  ['Sala mansardata','Camera 401','Scala','Lavanderia']]
const rise=3.68
function layout({room,entry,block}){
  for(const x of [-1.92,1.92])entry(x,6,2.16)
  room(names[0][0],0,3,8.2,6)
  room(names[0][1],2.3,-3,3.6,6)
  room(names[0][2],-.86,-3,2.72,6)
  room(names[0][3],-3.16,-3,1.88,6)
  for(const s of [-1,1]){
    block(s*3.96,0,.28,12)
    block(s*3.55,5.85,1.1,.3)
    for(const t of [-1,1])block(s*1.92+t*1.16,6.065,.15,.13,2.14)
  }
  block(0,5.85,1.68,.3)
  block(0,-5.86,8.2,.28)
  block(.5,-2.9,.14,5.8)
  block(-2.22,-2.9,.14,5.8)
  block(-.86,-1.84,.12,3.68)
  block(1.05,-.05,1.1,.14)
  block(3.49,-.05,1.05,.14)
  block(0,3.98,1.29,2.45,1)
  block(3.42,3.22,.62,2.6,1)
  block(-3.05,-5.31,1.38,.65,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  mount(data,frame,site,layout,buildModel)
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.campusArt?.id!==site.id||h.campusArt.plans.length!==1)continue
    h.levels=5
    attach(h.campusArt,frame)
  }
}
function attach(art,frame){
  const [lat,lon,c,s]=site.origin,[a,b]=frame.position(lat,lon)
  const X=a+78.65,Z=b+61.67,yaw=-Math.atan2(s,c)
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const plans=art.plans,groundPlan=plans[0]
  for(let k=1;k<5;k++){
    const id=String(k)
    plans.push({...groundPlan,id,floorLabel:id,y:k*rise,doors:[],features:[],
      rooms:groundPlan.rooms.map((r,n)=>({...r,id:r.id+'-'+k,name:names[k][n]}))})
  }
  for(const [k,p] of plans.entries()){
    for(const step of [-1,1]){
      const dest=plans[k+step]
      if(dest)p.features.push({id:site.id+'-stairs-'+k+'-'+step,kind:'stairs',name:'Scala',
        x:step>0?-1.51:-.19,z:-.05,to:[dest.id]})
    }
  }
  const interior=art.interior,blocked=art.blockedAt
  let floor,offY,grade
  const feet=()=>(G.player?.pos?.y??offY+floor)-offY-floor
  function surface(x,z,y){
    if(Math.abs(x)>4.1||z>6.001||z< -6)return
    let value=0
    if(z<0&&x<.5&&x> -2.22){
      const progress=Math.min(1,-z/3.8)
      value=(x<-.86?progress:2-progress)*rise/2
      value+=Math.min(3,Math.max(0,Math.round((y-value)/rise)))*rise
    }else value=rise*Math.min(4,Math.max(0,Math.round(y/rise)))
    if(Math.abs(y-value)<1.14)return value
  }
  art.walkAt=(u,v)=>{
    if(floor==null)return
    const y=surface(...local(u,v),feet())
    if(y!=null)return floor+y
  }
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    if(floor!=null&&z< -2.68&&z> -5.23&&x>1.85&&x<3.6)return true
    if(floor!=null&&feet()>14&&Math.abs(x+1.52)<.64&&Math.abs(z+.06)<.06)return true
    return blocked(u,v)||(floor!=null&&feet()>3&&z>=5.7&&z<=6&&Math.abs(x)<4.1)
  }
  art.mapAt=(u,v,y)=>{
    if(floor==null)return
    const [x,z]=local(u,v),dy=y+grade-floor
    const h=surface(x,z,dy)
    if(h==null)return
    const k=Math.round(h/rise),p=plans[k]
    return {name:site.name,id:p.id,plans,room:names[k][z>=0?0:x>.5?1:x< -2.22?3:2],x,z,planAngle:-yaw,outline:true,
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
    hit(0,5.85,8.2,.3,18.6,14.92,'smooth')
    hit(-1.52,-.06,1.28,.12,4*rise+.92,.92,'smooth')
    for(let k=1;k<5;k++){
      hit(0,3.98,1.29,2.45,k*rise+.94,.94,'smooth')
      hit(3.42,3.22,.62,2.6,k*rise+1,1,'smooth')
    }
    for(let k=0;k<5;k++)hit(2.72,-3.95,1.75,2.52,k*rise+.76,.76,'smooth')
    for(let k=1;k<=4;k++){
      hit(0,3,8.1,6,k*rise,.17)
      hit(2.3,-2.9,3.6,5.8,k*rise,.17)
      hit(-3.16,-2.9,1.88,5.8,k*rise,.17)
      hit(-3.05,-5.31,1.38,.65,k*rise+1,1,'smooth')
      const mid=(k-.5)*rise
      hit(-.88,-4.8,2.7,2,mid,.15)
      for(const dir of [-1,1])for(let n=0;n<13;n++){
        const z=-3.8*(n+.5)/13
        const top=mid+dir*(13-n)*rise/26
        hit(dir<0?-1.52:-.19,z,1.29,3.8/13,top+(dir<0?rise/26:0),.31,'smooth',{
          stair:true,sampleTop:(u,v)=>offY+floor+mid+dir*rise/2*Math.max(0,Math.min(1,1+local(u-offset.x,v-offset.z)[1]/3.8))
        })
      }
    }
  }
}
export function buildModel(T,root){
  const p=new T.Object3D(),parts=[]
  let seed=238
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function box(x,y,z,w,h,d,tint,roll=0){
    p.position.set(x,y,z)
    p.rotation.z=roll
    p.scale.set(w,h,d)
    p.updateMatrix()
    parts.push([p.matrix.clone(),tint])
  }
  const brick=[0x9a6747,0xab7957,0xb58862,0x996b50,0xb37e56]
  const wood=0x5a3829
  function band(l,r,y){
    box((l+r)/2,y,5.82,r-l,.185,.26,0x84634a)
    while(l<r-.01){
      let w=.28+rnd()*.33
      if(l+w+.17>r)w=r-l
      box(l+w/2,y,5.977,w-.011,.172,.092,brick[Math.floor(rnd()*5)])
      l+=w
    }
  }
  const glass=new T.MeshBasicMaterial({color:0xa6d4e3,transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  for(let k=0;k<5;k++){
    const base=k*rise,bottom=k?.92:0,h=k?1.45:2.12,r=k?.67:1.08
    for(const s of [-1,1]){
      const x=s*1.92
      for(let j=0;j<20;j++){
        const y=(j+.5)*.184
        if(y>=bottom&&y<bottom+h+(k===4?0:r)){
          const w=Math.sqrt(r*r-Math.max(0,y-bottom-h)**2)
          band(s<0?-4.08:0,x-w,y+base)
          band(x+w,s<0?0:4.08,y+base)
        }else band(s<0?-4.08:0,s<0?0:4.08,y+base)
      }
      if(k!==4)for(let n=0;n<21;n++){
        const a=Math.PI*(n+.5)/21
        box(x+(r+.1)*Math.cos(a),base+bottom+h+(r+.1)*Math.sin(a),6.034,.21,(r+.1)*.155,.2,0x815138,a)
      }
      if(!k){
        for(const t of [-1,1]){
          box(x+t*.58,3.13,6.05,1.42,.115,.16,0x784632,-t*.57)
          box(x+t*1.16,1.07,6.03,.15,2.14,.2,0x9c7758)
        }
      }else{
        const H=h+(k===4?0:r)
        const pane=new T.Mesh(new T.BoxGeometry(2*r,H,.018),glass)
        pane.position.set(x,base+bottom+H/2,5.84)
        pane.name='salvestrini-'+k+'-'+s
        pane.userData.glass=true
        root.add(pane)
        box(x,base+bottom,5.94,1.56,.11,.42,0xbaab8b)
        box(x,base+bottom+H/2,5.89,.071,H,.085,wood)
        box(x,base+bottom+1.09,5.89,1.35,.059,.084,wood)
        for(const t of [-1,1])box(x+t*r,base+bottom+h/2,5.89,.066,h,.1,wood)
      }
      for(let n=0;n<8;n++)box(3.91*s,base+.23+n*.46,6.01,.33+rnd()*.16,.45,.15,0xb4a07d)
      box(3.96*s,base+rise/2,0,.28,rise,12,0xccb297)
    }
    for(const x of [-2.85,-.85,.85,2.85])box(x,base+.21,6.039,.14,.15,.05,0x624734)
    box(0,base+rise/2,-5.86,8.18,rise,.28,0xbaa484)
    for(const x of [-2.22,.5])box(x,base+rise/2,-2.9,.14,rise,5.8,0xd3ba97)
    box(-.86,base+rise/2,-1.84,.12,rise,3.68,0xc7a982)
    for(const x of [1.05,3.49])box(x,base+rise/2,-.05,1.06,rise,.14,0xd4be9f)
    box(2.29,base+2.98,-.05,1.46,1.4,.15,0xd4be9f)
    box(2.29,base+2.28,-.05,1.55,.12,.23,wood)
    for(const x of [1.59,2.96])box(x,base+1.14,-.05,.08,2.28,.2,wood)
    box(0,base-.095,3,8,.18,6,0x846549)
    box(2.3,base-.086,-2.9,3.6,.18,5.8,0xa07c60)
    box(-3.16,base-.086,-2.9,1.88,.18,5.8,0xa07c60)
    for(let j=0;j<12;j++)for(let n=0;n<13;n++)
      box((n-6)*.6,base,.25+j*.5,.595,.019,.49,k?brick[Math.floor(rnd()*5)]:rnd()<.5?0xb5a38a:0xbca88d)
    for(let i=0;i<6;i++)box(0,base+3.46,i+.45,7.8,.21,.16,wood)
    // Reception ledger below, breakfast service and reading tables above.
    for(const x of [-.52,.52])for(const z of [2.91,5.04])
      box(x,base+.4,z,.105,.8,.105,wood)
    box(0,base+.83,3.98,1.29,.11,2.45,0x805136)
    if(k===0){
      box(0,base+.42,5.05,1.23,.81,.14,wood)
      for(const s of [-1,1])box(s*.186,base+.91,4.56,.35,.053,.56,0xf6e8bd,.063*s)
      box(.36,base+.99,3.21,.16,.21,.16,0x484859)
    }else for(let i=0;i<4;i++){
      box(.09,base+.91+i*.058,3.59,.42,.056,.55,i%2?0x6a4132:0xb68b46)
      box(-.17,base+.922,4.22+.2*i,.37,.053,.14,k===1?0xe3dacf:0x947762)
    }
    for(const z of [1.96,4.48])box(3.42,base+.57,z,.59,1.15,.09,wood)
    for(let n=0;n<3;n++){
      box(3.42,base+.08+.45*n,3.22,.62,.072,2.6,wood)
      for(let j=0;j<11;j++)box(3.42,base+.25+.45*n,2.12+.22*j,.37,.21+.1*rnd(),.187,
        [0x89603a,0x784934,0x7c815d,0x604535][Math.floor(rnd()*4)])
    }
    if(k<4){
      box(-.88,base+rise/2-.08,-4.8,2.7,.16,2,0x9b8b79)
      for(let n=0;n<13;n++)for(const s of [-1,1]){
        const y=base+rise/2+s*(12.5-n)*rise/26
        box(s<0?-1.52:-.19,y-.076,-3.8*(n+.5)/13,1.29,.153,3.8/13+.005,0xb19b85)
      }
    }else box(-1.52,base+.46,-.06,1.28,.91,.12,wood)
    box(-3.05,base+.44,-5.31,1.38,.88,.65,wood)
    box(-3.05,base+.92,-5.31,1.42,.08,.68,0xb6a991)
    if(k<2){
      box(2.72,base+.36,-3.95,1.69,.72,2.45,wood)
      box(2.72,base+.73,-3.95,1.75,.06,2.52,0xd9cdba)
      for(let j=0;j<5;j++)box(2.34,base+.81,-4.8+j*.42,.31,.08,.31,0xece0c5)
    }else{
      box(2.72,base+.26,-3.95,1.75,.52,2.52,wood)
      box(2.72,base+.6,-3.95,1.72,.16,2.49,0xf6e5ce)
      box(2.72,base+.71,-3.54,1.75,.08,1.62,[0,0,0x764133,0x717046,0x476778][k])
      for(const x of [2.31,3.15])box(x,base+.75,-4.79,.69,.135,.53,0xffeddd)
    }
  }
  box(0,18.4,0,8.45,.16,12.95,wood)
  for(let j=0;j<46;j++)box((j-22.5)*.185,18.57,0,.169,.17,13.18,brick[Math.floor(rnd()*5)])
  for(let j=0;j<15;j++)box((j-7)*.55,18.26,6.11,.14,.16,.73,wood)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.96}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
  hederaHelix(T,root,rnd)
}

// Evergreen climbing juvenile shoots, alternate leaves with five lobes.
export function hederaHelix(T,root,random){
  const shape=new T.Shape()
  shape.moveTo(0,-.32)
  for(const [x,y] of [[-.43,-.47],[-.29,-.14],[-.57,.15],[-.19,.09],[0,.64],[.18,.07],[.55,.14],[.26,-.16],[.4,-.46],[0,-.32]])shape.lineTo(x,y)
  const shoots=[],leaves=[],p=new T.Object3D()
  for(const line of [
    [[-3.74,.5],[-3.59,4.33],[-3.36,8.64],[-2.86,11.8],[-.73,14.95],[.25,17.99]],
    [[-3.48,6.8],[-2.27,7.32],[-.34,9.42],[.13,11.77],[-.3,14.9],[-1.13,17.93]],
    [[-3.21,9.51],[-3.38,12.9],[-3.55,15.1],[-2.86,17.89]],
    [[-.38,13.54],[1.3,14.48],[2.85,15.15],[3.59,18.04]],
    [[-3.53,4.31],[-1.48,4.02],[-.42,5.17]]]){
    for(let j=1;j<line.length;j++){
      const [x,y]=line[j-1],[u,v]=line[j],d=Math.hypot(u-x,v-y)
      p.position.set((x+u)/2,(y+v)/2,6.18)
      p.rotation.set(0,0,Math.atan2(x-u,v-y))
      p.scale.set(.044,d,.038)
      p.updateMatrix()
      shoots.push(p.matrix.clone())
      for(let i=0;i<d*25;i++){
        const t=i/(d*25),s=i%2?1:-1
        const a=x+t*(u-x)+s*(.05+random()*.29),b=y+t*(v-y)
        if(b<3.65&&Math.abs(a)<3.3)continue
        p.position.set(a,b,6.18+random()*.1)
        p.rotation.set(random()-.5,random()-.5,s*(.36+random()*1.75))
        p.scale.setScalar(.115+random()*.122)
        p.updateMatrix()
        leaves.push(p.matrix.clone())
      }
    }
  }
  for(const [list,geometry,color] of [[shoots,new T.BoxGeometry(),0x57432a],[leaves,new T.ShapeGeometry(shape),0xffffff]]){
    const m=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({color,side:T.DoubleSide}),list.length)
    list.forEach((matrix,i)=>{
      m.setMatrixAt(i,matrix)
      if(list===leaves)m.setColorAt(i,new T.Color([0x465625,0x3b5623,0x5d7136,0x35491d][Math.floor(random()*4)]))
    })
    m.name='Hedera helix'
    root.add(m)
  }
}
