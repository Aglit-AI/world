// Via San Matteo, Arco della Cancelleria. OSM contributors relation 12819467.
// Commons San_gimignano_via_san_matteo_02_arco.JPG, Via_San_Matteo,_Arco_della_Cancelleria_&_Torre_Pettini.
// This small ring is the street vault alone. Adjoining palazzo walls have their own hosts.
import {mount} from '../tuscanVisit.js'
const c=.852,s=-Math.sqrt(1-c*c),half=1.72,r=1.16
const site={id:'r12819467',name:'Arco della Cancelleria',height:6.28,
  origin:[43.4678131,11.04293975,c,s],shift:[3.82,-61.59],
  anchors:[[3.39,-59.31],[1.66,-62.35],[4.26,-63.65],[5.99,-61.05]],
  source:'https://www.openstreetmap.org/relation/12819467'}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+site.shift[0],Z=b+site.shift[1]
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.length===1&&h.rim[0].length===4)houses.add(h)
  let street
  mount({cells:new Map([[0,{houses}]])},frame,site,({room,block,entry})=>{
    room('Volta di San Matteo',0,0,r*2,half*2)
    entry(0,half,2*r)
    entry(0,-half,2*r,true)
    for(const d of [-1,1])block(d*(r+.17),0,.34,2*half)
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
        const [u,v]=at(sign*(r+.17),0)
        store.add(solid(offset.x+u,offset.z+v,.17,half,angle,floor-1.8,floor+site.height,'smooth',{noGrip:true}))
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
  let seed=19467
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const colors=[0xb3a28a,0xb5a087,0x9c8a71,0xa28f75,0xb9ab94]
  const brick=[0x985e42,0xab6e4d,0x955d44,0xa76848,0xb77a54]
  const pick=(a=colors)=>a[Math.floor(random()*a.length)]
  function box(x,y,z,w,h,d,color,roll=0,pitch=0){
    p.position.set(x,y,z)
    p.rotation.set(pitch,0,roll)
    p.scale.set(w,h,d)
    p.updateMatrix()
    chunks.push([p.matrix.clone(),color])
  }
  const spring=2.83,delta=.54,R=r+delta,arc=Math.acos(delta/R)
  for(const sign of [-1,1]){
    box(sign*(r+.17),.57,0,.34,4.56,3.44,0x796857)
    for(let j=-7;j<14;j++)for(let k=0;k<7;k++)
      box(sign*(r+.17),spring*(j+.5)/14,(k-3)*.493,.363,spring/14-.012,.479,pick())
    for(let j=0;j<17;j++){
      const t=arc*(j+.5)/17
      for(let k=-4;k<=4;k++){
        const outer=Math.abs(k)===4,depth=outer?.39:.23
        const m=R+depth/2
        box(sign*(m*Math.cos(t)-delta),spring+m*Math.sin(t),k*.402,depth,m*arc/17,.4,
          outer?pick():0x796855,sign*t)
      }
    }
    for(let j=0;j<27;j++){
      const y=2.86+(j+.5)*.124
      const gap=Math.max(0,Math.sqrt(Math.max(0,R*R-(y-spring)**2))-delta)
      const palette=y>4.42?brick:colors
      for(const d of [-1,1]){
        let x=gap
        while(x<1.49){
          let width=.19+random()*.26
          if(x+width>1.37)width=1.51-x
          box(d*(x+width/2),y,sign*1.62,width-.008,.119,.18,pick(palette))
          x+=width
        }
      }
    }
    for(let j=0;j<9;j++)box((j-4)*.342,6.22,sign*1.66,.337,.11,.36,pick(brick))
  }
  box(0,5.38,0,3,1.7,3.16,0x915f46)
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
