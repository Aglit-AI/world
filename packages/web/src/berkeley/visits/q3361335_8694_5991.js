// Palazzo Tortoli-Treccani. OSM contributors w182555820. Commons
// San_gimignano_piazza_della_cisterna_10_torre.JPG. Neighboring truncated
// tower excluded. Internal floors inferred from the window registers.
import {mount} from '../tuscanVisit.js'
import {G} from '../../core.js'
const site={id:'q3361335',name:'Palazzo Tortoli-Treccani',height:17.43,
  source:'https://www.openstreetmap.org/way/182555820',
  origin:[43.4678131,11.04293975,-.88294759,.46947156],shift:[93,55.21],
  anchors:[[86.61,51.64],[93.54,48.17],[99.61,58.57],[92.24,62.47]]}
const names=[["Loggia delle stoffe","Laboratorio","Scala","Magazzino"],["Sala delle bifore","Studio","Scala","Archivio"],["Salotto","Camera padronale","Scala","Guardaroba"],["Soffitta","Camera di servizio","Scala","Lavanderia"]]
const rise=4.28
function layout({room,entry,block}){
  for(const x of [-1.92,1.92])entry(x,6,2.16)
  room(names[0][0],0,3,8.2,6)
  room(names[0][1],2.3,-3,3.6,6)
  room(names[0][2],-.86,-3,2.72,6)
  room(names[0][3],-3.16,-3,1.88,6)
  for(const s of [-1,1]){
    block(s*3.96,0,.28,12)
    block(s*3.55,5.85,1.1,.3)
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
  // Adjacent shops follow the recessed edge. Only adopt the separate quadrangle.
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length===1&&h.rim[0].length===4)houses.add(h)
  }
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,buildModel)
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.campusArt?.id!==site.id||h.campusArt.plans.length!==1)continue
    h.levels=4
    attach(h.campusArt,frame)
  }
}
function attach(art,frame){
  const [lat,lon,c,s]=site.origin,[a,b]=frame.position(lat,lon)
  const X=a+93,Z=b+55.21,yaw=-Math.atan2(s,c)
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const plans=art.plans,groundPlan=plans[0]
  for(let k=1;k<4;k++){
    const id=String(k)
    plans.push({...groundPlan,id,floorLabel:id,y:k*rise,doors:[],features:[],footprints:[...groundPlan.footprints,{kind:"partition",points:[[-1.68,5.7],[1.68,5.7],[1.68,6],[-1.68,6]]}],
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
      value+=Math.min(2,Math.max(0,Math.round((y-value)/rise)))*rise
    }else value=rise*Math.min(3,Math.max(0,Math.round(y/rise)))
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
    if(floor!=null&&feet()>12.5&&Math.abs(x+1.52)<.64&&Math.abs(z+.06)<.06)return true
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
    hit(0,5.85,8.2,.3,17.12,12.84,'smooth')
    hit(-1.52,-.06,1.28,.12,3*rise+.92,.92,'smooth')
    for(let k=1;k<4;k++){
      hit(0,3.98,1.29,2.45,k*rise+.94,.94,'smooth')
      hit(3.42,3.22,.62,2.6,k*rise+1,1,'smooth')
    }
    for(let k=0;k<4;k++)hit(2.72,-3.95,1.75,2.52,k*rise+.76,.76,'smooth')
    for(let k=1;k<=3;k++){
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
  let seed=820
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function box(x,y,z,w,h,d,tint,roll=0){
    p.position.set(x,y,z)
    p.rotation.z=roll
    p.scale.set(w,h,d)
    p.updateMatrix()
    parts.push([p.matrix.clone(),tint])
  }
  const brick=[0xb17c50,0xb78a64,0xb78459,0xa87854,0xc08e62]
  const travertine=[0xdbccb1,0xd3c2a4,0xd8c7ab,0xc9b896]
  const wood=0x573627
  const glass=new T.MeshBasicMaterial({color:0xa6d4e3,transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  function pane(x,y,w,h,id){
    const pane=new T.Mesh(new T.BoxGeometry(w,h,.025),glass)
    pane.name='tortoli-'+id
    pane.position.set(x,y+h/2,5.83)
    pane.userData.glass=true
    root.add(pane)
  }
  function course(l,r,y,h,palette){
    if(r-l<.01)return
    box((l+r)/2,y,5.82,r-l,h+.003,.25,0x8b765b)
    while(l<r-.014){
      let w=(palette===brick?.34:.61)+rnd()*.33
      if(l+w+.18>r)w=r-l
      box(l+w/2,y,5.966,w-.011,h-.013,.088+rnd()*.018,palette[Math.floor(rnd()*palette.length)])
      l+=w
    }
  }
  function border(x,y,rx,ry,pointed,depth,thick){
    for(const sign of [-1,1]){
      let u=x+sign*rx,v=y
      for(let i=1;i<=12;i++){
        const t=i/12
        const a=x+sign*rx*(pointed?1-t*t:Math.cos(t*Math.PI/2))
        const b=y+ry*(pointed?1.55*t-.55*t*t:Math.sin(t*Math.PI/2))
        box((u+a)/2,(v+b)/2,depth,Math.hypot(a-u,b-v)+.006,thick,.155,
          i%3?0xc49a72:0xb58a5f,Math.atan2(b-v,a-u))
        u=a;v=b
      }
    }
  }
  for(let k=0;k<4;k++){
    const base=rise*k
    for(const sign of [-1,1]){
      const x=1.92*sign,l=sign<0?-4.04:0,r=sign<0?0:4.04
      const rows=k===0?12:24,h=rise/rows
      for(let j=0;j<rows;j++){
        const a=(j+.5)*h,y=base+a
        const pal=!k||j%6===1?travertine:brick
        if(!k&&a<3.06){
          const dx=1.08*Math.sqrt(1-Math.min(1,Math.max(0,(a-2.34)/.72))**2)
          course(l,x-dx,y,h,pal)
          course(x+dx,r,y,h,pal)
        }else if(k>0&&k<3&&a>.66&&a<3.78){
          if(a<3.12){
            const t=Math.max(0,(a-2.42)/.7),dx=.565*(1-t*t)
            course(l,x-.68-dx,y,h,pal)
            course(x-.68+dx,x+.68-dx,y,h,pal)
            course(x+.68+dx,r,y,h,pal)
          }else{
            const dx=Math.sqrt(Math.max(0,.23**2-(a-3.29)**2))
            course(l,x-dx,y,h,pal)
            course(x+dx,r,y,h,pal)
          }
        }else if(k===3&&a>1.39&&a<2.72){
          course(l,Math.min(r,-.66),y,h,pal)
          course(Math.max(.66,l),r,y,h,pal)
        }else course(l,r,y,h,pal)
      }
      if(!k){
        border(x,2.34,1.14,.77,false,6.026,.136)
        for(const s of [-1,1]){
          box(x+1.16*s,1.15,6.02,.16,2.3,.15,0xd8c9ad)
          box(x+1.16*s,2.32,6.06,.34,.14,.29,0xe3d4bb)
        }
      }else if(k<3){
        for(const s of [-1,1]){
          const m=x+.68*s
          pane(m,base+.65,1.14,2.49,k+'-'+sign+'-'+s)
          border(m,base+2.42,.61,.79,true,6.04,.095)
          box(m,base+1.76,5.89,.047,2.17,.076,wood)
          box(m,base+1.68,5.89,1.13,.056,.076,wood)
        }
        pane(x,base+3,.55,.64,k+'-'+sign+'-oculus')
        for(let n=0;n<20;n++){
          const a=Math.PI*n/10
          box(x+.268*Math.cos(a),base+3.29+.268*Math.sin(a),6.064,.103,.081,.17,0xd9c39a,a)
        }
        border(x,base+2.42,1.42,1.47,true,6.04,.15)
        const shaft=new T.Mesh(new T.CylinderGeometry(.084,.105,1.62,14),new T.MeshStandardMaterial({color:0xe9deca,roughness:.64}))
        shaft.position.set(x,base+1.54,6.12)
        root.add(shaft)
        for(const [dy,w] of [[.73,.36],[.82,.27],[2.29,.28],[2.38,.38],[2.47,.44]])
          box(x,base+dy,6.1,w,.09,w,0xe4d6b7)
        for(let n=-2;n<=2;n++)box(x+.068*n,base+2.34,6.26,.047,.145,.062,0xffedce,n*-.22)
      }
      box(sign*3.96,base+rise/2,0,.28,rise,12,0xc9b08d)
      // Carry the banding around the exposed return above the adjoining shop.
      // Use the back edge of the masonry so no trim projects into its neighbor.
      for(let j=0;j<rows;j++){
        const palette=!k||j%6===1?travertine:brick
        const length=k?.88:1.2
        for(let left=-6;left<5.999;){
          const size=Math.min(6-left,left===-6&&j%2?length*.5:length)
          if(size>.02)box(sign*4.095,base+(j+.5)*h,left+size/2,.045,h-.013,size-.013,
            palette[(j+Math.floor((left+6)*7))%palette.length])
          left+=size
        }
      }
      if(k)box(sign*4.114,base+.62,0,.107,.14,12,0xd4bf99)
    }
    if(k===3){
      pane(0,base+1.35,1.36,1.42,'attic')
      for(const x of [-.64,-.22,.22,.64])box(x,base+2,5.97,.08,1.45,.13,wood)
      box(0,base+1.34,6.02,1.72,.14,.4,0xc2ac87)
    }else if(k){
      box(0,base+.63,6.04,8.18,.14,.46,0xe7d3ae)
      for(let i=0;i<56;i++)box((i-27.5)*.144,base+.5,6.104,.077,.133,.17,0xceb089)
      for(const x of [-3.65,0,3.65]){
        box(x,base+3.85,6.05,.17,.18,.11,0x514533)
        box(x,base+3.67,6.15,.28,.15,.43,0xbca07a)
      }
    }
    box(0,base+rise/2,-5.86,8.18,rise,.28,0xbaa484)
    for(const x of [-2.22,.5])box(x,base+rise/2,-2.9,.14,rise,5.8,0xd3ba97)
    box(-.86,base+rise/2,-1.84,.12,rise,3.68,0xc7a982)
    for(const x of [1.05,3.49])box(x,base+rise/2,-.05,1.06,rise,.14,0xd4be9f)
    box(2.29,base+3.28,-.05,1.46,2,.15,0xd4be9f)
    box(2.29,base+2.28,-.05,1.55,.12,.23,wood)
    for(const x of [1.59,2.96])box(x,base+1.14,-.05,.08,2.28,.2,wood)
    box(0,base-.095,3,8,.18,6,0x846549)
    box(2.3,base-.086,-2.9,3.6,.18,5.8,0xa07c60)
    box(-3.16,base-.086,-2.9,1.88,.18,5.8,0xa07c60)
    for(let j=0;j<12;j++)for(let n=0;n<13;n++)
      box((n-6)*.6,base,.25+j*.5,.595,.019,.49,k?brick[Math.floor(rnd()*5)]:rnd()<.5?0xb5a38a:0xbca88d)
    for(let i=0;i<6;i++)box(0,base+4.05,i+.45,7.8,.21,.16,wood)
    // Merchant's worktable with fabric rolls, then a writing desk.
    for(const x of [-.52,.52])for(const z of [2.91,5.04])
      box(x,base+.4,z,.105,.8,.105,wood)
    box(0,base+.83,3.98,1.29,.11,2.45,0x805136)
    if(k===0){
      box(0,base+.42,5.05,1.23,.81,.14,wood)
      for(let i=0;i<5;i++){
        const bolt=new T.Mesh(new T.CylinderGeometry(.155,.155,1.17,14),
          new T.MeshStandardMaterial({color:[0x7e393a,0x48667a,0xc1a05f,0x726650,0x8f5b41][i]}))
        bolt.rotation.z=Math.PI/2
        bolt.position.set(0,base+1.044,3.18+i*.39)
        root.add(bolt)
      }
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
    if(k<3){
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
  box(0,17.12,0,8.45,.16,12.95,wood)
  for(let j=0;j<46;j++)box((j-22.5)*.185,17.29,0,.169,.17,13.18,brick[Math.floor(rnd()*5)])
  for(let j=0;j<15;j++)box((j-7)*.55,16.98,6.11,.14,.16,.73,wood)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.96}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)

}

