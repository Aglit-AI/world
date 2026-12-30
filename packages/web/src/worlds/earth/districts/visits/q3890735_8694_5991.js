// Piazza della Cisterna. OSM contributors w182553602. Commons
// Casa_salvestrini_e_palazzo_razzi,_san_Gimignano.jpg. Left tower remnant
// and right paired lights. Interior arrangement and circulation inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const site={id:'q3890735',name:'Palazzo Razzi',height:12.86,
  source:'https://www.openstreetmap.org/way/182553602',
  origin:[43.4678131,11.04293975,-.93969262,.34202014],shift:[72.15,64.55],
  anchors:[[67.54,59],[72.3,57.7],[77.07,68.97],[78.8,68.11],[79.24,70.27],[71.87,72.01]]}
const names=[['Salone','Ufficio','Scala'],['Sala di famiglia','Dispensa','Scala'],['Camera','Guardaroba','Scala']]
const rise=4.16
function layout({room,entry,block}){
  entry(-1.12,6.55,1.56)
  entry(1.12,6.55,1.56)
  room(names[0][0],0,3.275,4.8,6.55)
  room(names[0][1],1.45,-3.25,1.9,6.5)
  room(names[0][2],-.95,-3.25,2.9,6.5)
  for(const s of [-1,1]){
    block(s*2.32,0,.3,13.1)
    block(s*2.14,6.39,.48,.32)
  }
  block(0,6.39,.68,.32)
  block(0,-6.34,4.8,.32)
  block(.5,-3.13,.14,6.25)
  block(-.86,-1.84,.12,3.68)
  block(1.35,-5.78,1.47,.67,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  mount(data,frame,site,layout,buildModel)
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.campusArt?.id!==site.id||h.campusArt.plans.length!==1)continue
    h.levels=3
    attach(h.campusArt,frame)
  }
}
function attach(art,frame){
  const [lat,lon,c,s]=site.origin,[a,b]=frame.position(lat,lon)
  const X=a+72.15,Z=b+64.55,yaw=-Math.atan2(s,c)
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const plans=art.plans,groundPlan=plans[0]
  for(let k=1;k<3;k++){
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
    if(Math.abs(x)>2.4||z>6.55||z< -6.5)return
    let value=0
    if(z<0&&x<.5){
      const progress=Math.min(1,-z/3.8)
      value=(x<-.86?progress:2-progress)*rise/2
      value+=Math.min(1,Math.max(0,Math.round((y-value)/rise)))*rise
    }else value=rise*Math.min(2,Math.max(0,Math.round(y/rise)))
    if(Math.abs(y-value)<1.14)return value
  }
  art.walkAt=(u,v)=>{
    if(floor==null)return
    const y=surface(...local(u,v),feet())
    if(y!=null)return floor+y
  }
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    if(floor!=null){
      const k=Math.round(feet()/rise)
      if(k===0&&Math.abs(x)<.295&&Math.abs(z-3.51)<.91)return true
      if(k===1&&Math.abs(x-1.75)<.345&&Math.abs(z-4.16)<.965)return true
      if(k===2&&Math.abs(x+1.43)<.665&&Math.abs(z-4.16)<1.09)return true
    }
    return (floor!=null&&feet()>7.5&&x<-.88&&x> -2.16&&z<=0&&z>-.12)||blocked(u,v)||(floor!=null&&feet()>3&&z>=6.22&&z<=6.55&&Math.abs(x)<2.4)
  }
  art.mapAt=(u,v,y)=>{
    if(floor==null)return
    const [x,z]=local(u,v),dy=y+grade-floor
    const h=surface(x,z,dy)
    if(h==null)return
    const k=Math.round(h/rise),p=plans[k]
    return {name:site.name,id:p.id,plans,room:names[k][z>=0?0:x>.5?1:2],x,z,planAngle:-yaw,outline:true,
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
    hit(-1.52,-.06,1.28,.12,2*rise+.92,.92,'smooth')
    hit(-1.43,4.16,1.33,2.18,2*rise+.61,.61,'smooth')
    hit(1.75,4.16,.69,1.93,rise+.81,.81,'smooth')
    hit(0,3.51,.59,1.82,.91,.91,'smooth')
    hit(0,6.39,4.8,.32,12.6,8.5,'smooth')
    for(let k=1;k<=2;k++){
      hit(0,3.25,4.6,6.5,k*rise,.17)
      hit(1.43,-3.13,1.86,6.26,k*rise,.17)
      hit(1.35,-5.78,1.47,.67,k*rise+1,1,'smooth')
      const mid=(k-.5)*rise
      hit(-.88,-5,2.7,2.4,mid,.15)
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
  let seed=602
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  function box(x,y,z,w,h,d,tint,roll=0){
    p.position.set(x,y,z)
    p.rotation.z=roll
    p.scale.set(w,h,d)
    p.updateMatrix()
    parts.push([p.matrix.clone(),tint])
  }
  const stone=[0xbaa990,0xad9b80,0xb9ad98,0xc4b7a3,0xb2a592]
  const brick=[0xa6694e,0xae7658,0xb98060,0x9a6245]
  const wood=0x684535
  function pick(t){return t[Math.floor(rnd()*t.length)]}
  function band(l,r,y,h,palette){
    if(r<=l)return
    box((l+r)/2,y,6.36,r-l,h+.001,.24,0x877765)
    while(l<r-.01){
      let w=(palette===brick?.26:.36)+rnd()*.24
      if(l+w+.15>r)w=r-l
      box(l+w/2,y,6.505,w-.011,h-.011,.084+rnd()*.043,pick(palette))
      l+=w
    }
  }
  function arch(x,y,width,tint){
    const radius=width/2+.078
    for(let i=0;i<17;i++){
      const a=Math.PI*(i+.5)/17
      box(x+radius*Math.cos(a),y+radius*Math.sin(a),6.53,.169,radius*.189,.23,tint,a)
    }
  }
  const glass=new T.MeshBasicMaterial({color:0xa6d4e3,transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  function light(x,y,w,h){
    const pane=new T.Mesh(new T.BoxGeometry(w,h+w/2,.024),glass)
    pane.position.set(x,y+h/2+w/4,6.37)
    pane.name='razzi-'+x+'-'+y
    pane.userData.glass=true
    root.add(pane)
    for(const s of [-1,1])box(x+s*w/2,y+h/2,6.4,.054,h,.17,wood)
    box(x,y,6.43,w+.14,.09,.41,0xa59478)
    if(w>.7)box(x,y+h/2,6.41,.049,h+w/2,.12,wood)
  }
  for(let k=0;k<3;k++){
    const base=rise*k
    for(const side of [-1,1]){
      const palette=k&&side>0?brick:stone
      const count=palette===brick?26:16
      const x=side*1.12,w=k?(side>0?1.38:k===1?.5:.98):1.56
      const bottom=k?.99:0,h=k?1.48:2.53
      const l=side<0?-2.46:0,r=side<0?0:2.46
      for(let j=0;j<count;j++){
        const y=(j+.5)*rise/count
        if(y>=bottom&&y<bottom+h+w/2){
          const d=Math.sqrt((w/2)**2-Math.max(0,y-bottom-h)**2)
          band(l,x-d,y+base,rise/count,palette)
          band(x+d,r,y+base,rise/count,palette)
        }else band(l,r,y+base,rise/count,palette)
      }
      arch(x,base+bottom+h,w,palette===brick?0x854e35:0xbba381)
      if(k){
        if(side===1){
          for(const s of [-1,1]){
            light(x+s*.355,base+bottom,.65,h)
            arch(x+s*.355,base+bottom+h,.61,0xa56749)
          }
          box(x,base+1.83,6.43,.112,1.84,.31,0xd7c7a6)
          box(x,base+2.44,6.49,.24,.13,.31,0xd7c7a6)
          for(let i=0;i<7;i++)box(x+(i-3)*.17,base+.66,6.59,.063,.41,.09,0x744333)
        }else light(x,base+bottom,w,h)
      }else{
        box(x,2.57,6.54,1.78,.137,.33,0x897353)
        for(let i=-3;i<=3;i++)box(x+i*.18,2.84,6.43,.034,.49,.046,0x443835)
        if(side>0)arch(x,2.54,1.91,0x997958)
      }
      box(side*2.32,base+rise/2,0,.3,rise,13,0xb8a38a)
    }
    box(0,base+rise/2,-6.34,4.83,rise,.32,0xb19675)
    box(.5,base+rise/2,-3.11,.14,rise,6.22,0xbfaa8a)
    box(-.86,base+rise/2,-1.84,.12,rise,3.68,0xbb9c77)
    box(0,base-.096,3.27,4.58,.18,6.54,0x795c46)
    box(1.39,base-.096,-3.13,1.77,.18,6.26,0x795c46)
    for(let j=0;j<16;j++){
      for(let n=0;n<8;n++)
        box((n-3.5)*.56,base,j*.41+.2,.552,.018,.4,k?pick(brick):pick(stone))
      for(let n=0;n<3;n++)
        box(.84+n*.53,base,-j*.39-.19,.52,.017,.38,pick(brick))
    }
    for(let j=0;j<6;j++)box(0,base+3.93,.6+j,4.42,.2,.18,wood)
    box(1.35,base+.85,-5.78,1.47,.13,.67,wood)
    for(const x of [.74,1.93])for(const z of [-5.55,-6])box(x,base+.41,z,.084,.82,.09,wood)
    for(let n=0;n<4;n++)box(1.23,base+.94+n*.05,-5.79,.42,.045,.34,n%2?0x986744:0xcdad81)
    if(k<2){
      box(-.88,base+rise/2-.08,-5,2.7,.16,2.4,0xb3a58d)
      for(let n=0;n<13;n++)for(const s of [-1,1]){
        const y=base+rise/2+s*(12.5-n)*rise/26
        box(s<0?-1.52:-.19,y-.084,-3.8*(n+.5)/13,1.29,.17,3.8/13+.006,0xb29c80)
      }
    }else box(-1.52,base+.46,-.06,1.28,.91,.12,wood)
  }
  // Central standing desk, dining bench and sleeping alcove.
  box(0,.42,3.51,.52,.84,1.73,wood)
  box(0,.87,3.51,.59,.08,1.82,0xae8654)
  for(let i=0;i<5;i++)box(0,.92+i*.018,3.13,.38,.017,.48,0xe4cea0)
  box(1.75,rise+.77,4.16,.69,.08,1.93,0x916538)
  for(const z of [3.39,4.92])box(1.75,rise+.36,z,.52,.72,.12,wood)
  for(const z of [3.72,4.16,4.6])box(1.75,rise+.84,z,.3,.045,.29,0xcdc8ae)
  box(-1.43,2*rise+.23,4.16,1.33,.46,2.18,wood)
  box(-1.43,2*rise+.51,4.16,1.29,.2,2.1,0xe7d6b9)
  box(-1.43,2*rise+.65,4.89,.95,.1,.43,0xf7edd6)
  box(-1.43,2*rise+.62,3.75,1.32,.04,1.29,0x8c4332)
  for(let i=0;i<3;i++)for(const x of [-2.05,-1.41,-.77,-.19]){
    box(x,4.05+i*3.89,6.56,.115,.15,.04,0x504438)
    box(x,3.89+i*3.89,6.62,.2,.17,.28,0x9c886a)
  }
  box(0,12.5,0,5,.16,13.65,wood)
  for(let i=0;i<28;i++)box((i-13.5)*.186,12.66,0,.17,.18,13.81,pick(brick))
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.96}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
