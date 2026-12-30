// Porta Quercecchio. OSM w1203444599.
// Commons SanGimignanoPortaQuercecchio series 1–5. Masonry heights inferred.
import {mount} from '../tuscanVisit.js'
const c=-.447,s=-Math.sqrt(1-c*c),half=.94,r=1.35
const site={id:'w1203444599',name:'Porta Quercecchio',height:4.86,
  origin:[43.4678131,11.04293975,c,s],shift:[-163.57,101.69],
  anchors:[[-163.03,104.51],[-165.63,99.74],[-163.9,98.88],[-161.73,103.64]],
  source:'https://www.openstreetmap.org/way/1203444599'}
// OSM w1202967373 southern curtain, up to its first projecting buttress.
const curtain=Array.from({length:11},(_,j)=>[3.18+.955*j,.048*j,.965,1.78])
curtain.push([12.18,-1.71,2.14,3.04])
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+site.shift[0],Z=b+site.shift[1]
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.length===1&&h.rim[0].length===4)houses.add(h)
  let street
  mount({cells:new Map([[0,{houses}]])},frame,site,({room,block,entry})=>{
    room('Via di Quercecchio',0,0,r*2,half*2)
    entry(0,half,2*r)
    entry(0,-half,2*r,true)
    for(const d of [-1,1])block(d*(r+.675),0,1.35,2*half)
    for(const f of curtain)block(...f)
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
      if(Math.abs(x)<=r&&Math.abs(z)<=half+1e-7)return street(x,z)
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
        const [u,v]=at(sign*(r+.675),0)
        store.add(solid(offset.x+u,offset.z+v,.675,half,angle,floor-1.8,floor+site.height,'smooth',{noGrip:true}))
      }
      for(const [x,z,w,d] of curtain){
        const [u,v]=at(x,z)
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,angle,floor-4,floor+4.84+.114*(x-2.7),'smooth',{noGrip:true}))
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
  let seed=62312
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
  const sandstone=[0xb49a76,0xc6af88,0xb79e80,0xab906d,0x9f8466,0xb9ab87]
  const fired=[0xc08d5e,0xbf875a,0xaf794e,0xa27051,0xac744b]
  for(const [x,z,w,d] of curtain){
    const h=4.84+.114*(x-2.7)
    box(x,(h-4)/2,z,w,h+4,d,pick())
    for(const sign of [-1,1])for(let j=-12;j<h/.265;j++){
      const a=w*(.32+.36*random())
      box(x+(a-w)/2,j*.265,z+sign*d/2,a-.009,.256,.11,pick())
      box(x+a/2,j*.265,z+sign*d/2,w-a-.009,.256,.11,pick())
    }
    box(x,h+.05,z,w+.012,.15,d+.11,pick())
  }
  const spring=2.67
  // Two concentric rings of brick, with rubbed intrados and iron ties on the valley face.
  for(let j=0;j<42;j++){
    const a=(j+.5)*Math.PI/42
    for(const [radius,t,depth] of [[1.446,.20,2.04],[1.621,.143,1.98]]){
      box(radius*Math.cos(a),spring+radius*Math.sin(a),0,t,.074*radius,depth,pick(fired),a)
    }
  }
  for(const d of [-1,1]){
    box(d*2.025,.56,0,1.35,4.18,1.76,0x97866f)
    for(let row=-5;row<18;row++){
      const y=row*.27+.135
      const cut=y<spring?1.35:y<spring+1.43?Math.sqrt(1.43**2-(y-spring)**2):0
      if(y>spring)box(d*(2.7+cut)/2,y,0,2.7-cut,.28,1.76,0x96745a)
      for(const side of [-1,1]){
        let x=cut
        while(x<2.69){
          const w=Math.min(2.7-x,.29+random()*.38)
          const red=(x<1.76&&d===1)||(y>2.64&&x<2.04)
          for(let k=0;k<(red?3:1);k++)
            box(d*(x+w/2),y+(red?.09*(k-1):0),side*.915,w-.009,red?.083:.256,.15+random()*.087,pick(red?brick:colors))
          x+=w
        }
      }
      for(let k=0;k<4;k++)box(d*2.687,y,(k-1.5)*.47,.125+random()*.083,.264,.46,pick())
    }
    box(d*1.03,3.91,-1.052,.052,.76,.067,0x38291c,d*.79)
    box(d*1.52,2.63,0,.42,.119,2.2,0xd0bb97)
  }
  // Capers spilling over the uphill masonry and a strip of worn kerb.
  for(let i=0;i<35;i++){
    let x=1.84+random()*.97,z=i%2?1.05:-1.05
    for(let j=0;j<4+random()*11;j++){
      box(x,4.9-j*.087,z,.085+random()*.13,.145,.13,pick([0x37452a,0x666938,0x526032]),random())
      x+=random()*.088-.044
    }
  }
  for(let n=0;n<14;n++){
    const z=(n-6.5)*.143,x=1.243
    box(x,(street?street(x,z)-street(0,half):0)+.021,z,.194,.072,.142,pick(brick))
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
