// Porta San Matteo. OSM contributors w949389235. Via Francigena.
// Commons San_gimignano,_porta_san_matteo.JPG, 738/739GimignanoPtaSMatteo.
// North has six long pointed recesses. The inner frieze is shorter.
import {mount} from '../tuscanVisit.js'
const c=.876,s=-Math.sqrt(1-c*c),half=1.49,r=1.57
const site={id:'w949389235',name:'Porta San Matteo',height:10.89,
  origin:[43.4678131,11.04293975,c,s],shift:[-150.68,-242.64],
  anchors:[[-147.86,-245.68],[-147,-243.07],[-153.06,-239.61],[-154.8,-242.21]],
  source:'https://www.openstreetmap.org/way/949389235'}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5990)return
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+site.shift[0],Z=b+site.shift[1]
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.length===1&&h.rim[0].length===4)houses.add(h)
  let street
  mount({cells:new Map([[0,{houses}]])},frame,site,({room,block,entry})=>{
    room('Porta sulla Via Francigena',0,0,r*2,half*2)
    entry(0,half,2*r)
    entry(0,-half,2*r,true)
    for(const d of [-1,1])block(d*(r+1.03),0,2.06,2*half)
  },(T,root)=>build(T,root,street))
  for(const h of houses){
    const art=h.campusArt
    if(art?.id!==site.id||art.gradedStreet)continue
    art.gradedStreet=true
    const at=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
    const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
    const base=art.interior,plan=art.mapAt
    // Preserve the road slope between both thresholds, including collision and maps.
    art.walkAt=(u,v)=>{
      if(!street)return
      const [x,z]=local(u,v)
      if(Math.abs(x)<=r&&Math.abs(z)<=half)return street(x,z)
    }
    art.mapAt=(u,v,y)=>street&&plan(u,v,y-(art.walkAt(u,v)??street(0,half))+street(0,half))
    art.interior=(host,kit)=>{
      base(host,{...kit,store:null})
      const {ground,offset,store,solid}=kit
      street=(x,z)=>ground(...at(x,z))+.05
      for(const door of host.doors)door.y=ground(door.x,door.z)+.05
      if(!offset||!store)return
      const angle=-Math.atan2(s,c),floor=offset.y+street(0,half)
      for(const sign of [-1,1]){
        const [u,v]=at(sign*(r+1.03),0)
        store.add(solid(offset.x+u,offset.z+v,1.03,half,angle,floor-1.8,floor+site.height,'smooth',{noGrip:true}))
      }
      for(let n=0;n<12;n++)for(let k=0;k<4;k++){
        const x=(k-1.5)*r/2,z=(n-5.5)*half/6
        const [u,v]=at(x,z),y=offset.y+street(x,z)
        store.add(solid(offset.x+u,offset.z+v,r/4,half/12,angle,y-.24,y+.08,'smooth',
          {stair:true,noGrip:true,sampleTop:(m,n)=>offset.y+street(...local(m-offset.x,n-offset.z))}))
      }
    }
  }
}
function build(T,root,street){
  const p=new T.Object3D(),chunks=[]
  let seed=89235
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const colors=[0xa49b8c,0xb7ab98,0x998b78,0x9f9384,0xb9ad97]
  const brick=[0x985e42,0xab6e4d,0x955d44,0xa76848,0xb77a54]
  const pick=(a=colors)=>a[Math.floor(random()*a.length)]
  function box(x,y,z,w,h,d,color,roll=0,pitch=0){
    p.position.set(x,y,z)
    p.rotation.set(pitch,0,roll)
    p.scale.set(w,h,d)
    p.updateMatrix()
    chunks.push([p.matrix.clone(),color])
  }
  const spring=4.04,delta=.63,R=r+delta,arc=Math.acos(delta/R)
  for(const sign of [-1,1]){
    box(sign*(r+1.03),3.19,0,2.06,8.86,2.76,0x706250)
    for(let j=-6;j<16;j++)for(let k=0;k<6;k++)
      box(sign*(r+.18),spring*(j+.5)/16,(k-2.5)*.48,.38,spring/16-.011,.472,pick())
    for(const face of [-1,1]){
      for(let j=-5;j<33;j++){
        const y=.235*(j+.5)
        const gap=y<spring?r:Math.max(0,Math.sqrt(Math.max(0,R*R-(y-spring)**2))-delta)
        let x=gap
        while(x<3.62){
          let width=.31+random()*.45
          if(x+width+.15>3.63)width=3.63-x
          box(sign*(x+width/2),y,face*1.414,width-.012,.227,.19+.026*random(),pick())
          x+=width
        }
      }
    }
    for(let j=0;j<18;j++){
      const t=arc*(j+.5)/18
      for(let k=-4;k<=4;k++){
        const outer=k===-4,depth=outer?.55:k===4?.34:.24
        const m=R+depth/2
        box(sign*(m*Math.cos(t)-delta),spring+m*Math.sin(t),k*.37,depth,m*arc/18+.004,.374,
          outer?pick([0xdbc9aa,0xd1bfa1,0xbca990]):k===4?pick():0x877862,sign*t)
      }
    }
    box(sign*3.51,7.69,0,.38,.2,3.16,pick())
    for(let n=0;n<12;n++){
      const z=(n-5.5)*.257
      box(sign*3.63,7.9,z,.28,.15,.249,pick())
    }
  }
  box(0,6.93,0,7.23,1.83,2.74,0x8e806c)
  box(0,9.18,0,6.89,2.84,2.41,0x754b38)
  // Deep northern arcade and shallower town-side dentils.
  for(const face of [-1,1]){
    const bays=face<0?6:10,step=6.86/bays
    const start=face<0?7.78:9.46,shoulder=face<0?9.36:9.88
    for(let i=0;i<bays;i++){
      const x=(i+.5)*step-3.43
      for(let row=0;row<16;row++)for(let j=0;j<3;j++)
        box(x+(j-1)*step/3,7.84+row*.173,face*1.23,step/3-.009,.163,.138,pick(brick))
      if(face<0)box(x,8.38,-1.32,.177,.198,.075,0x493527)
      const w=step*.39
      for(const d of [-1,1]){
        for(let n=0;n<11;n++){
          const a=.99*(n+.5)/11,m=w*2
          box(x+d*(m*Math.cos(a)-w),shoulder+m*Math.sin(a),face*1.562,.159,m*.095,.593,pick(brick),d*a)
        }
      }
    }
    for(let j=0;j<=bays;j++){
      const x=j*step-3.43
      box(x,(shoulder+start)/2,face*1.55,step*.221,shoulder-start,.61,pick(brick))
      box(x,start,face*1.5,step*.32,.17,.64,pick())
      box(x,start-.135,face*1.42,step*.26,.119,.55,pick())
    }
    for(const y of face>0?[8.12,8.55,9.01,9.4,10.62]:[10.62])
      box(0,y,face*1.56,7.03,.114,.704,pick(brick))
  }
  for(let i=0;i<36;i++)box((i-17.5)*.195,10.78,0,.188,.123,3.82,pick(brick))
  for(let j=0;j<25;j++){
    const t=Math.PI*(j+.5)/25
    box(1.66*Math.cos(t),3.87+1.66*Math.sin(t),.82,.225,.216,.39,pick(),t)
  }
  box(0,5.34,0,.037,1.40,.037,0x31291e)
  box(0,4.62,0,.26,.291,.26,0xffdf9b)
  for(const y of [4.44,4.8])box(0,y,0,.39,.079,.39,0x39312b)
  for(const x of [-.14,.14])for(const z of [-.14,.14])box(x,4.62,z,.034,.37,.034,0x362e27)
  for(let j=0;j<48;j++){
    const x=(random()-.5)*6.8
    if(Math.abs(x)>2.1)box(x,6.85+random()*.85,-1.549,.085+random()*.2,.12,.097,pick([0x617039,0x7f7841,0x556037]))
  }
  for(let j=0;j<12;j++)for(let k=0;k<4;k++){
    const x=(k-1.5)*r/2,z=(j-5.5)*half/6
    const h=(u,v)=>street?street(u,v)-street(0,half):0
    box(x,h(x,z)-.016,z,r/2-.008,.036,half/6-.008,pick([0x968779,0x91877b,0x9c8f81]),
      Math.atan2(h(x+.2,z)-h(x-.2,z),.4),Math.atan2(h(x,z-.1)-h(x,z+.1),.2))
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),chunks.length)
  chunks.forEach(([mat,color],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
