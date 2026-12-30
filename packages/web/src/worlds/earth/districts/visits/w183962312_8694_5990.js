// Porta delle Fonti. OSM w183962312. Commons Porta_delle_fonti_esterno and interno.
// Five projecting corbels on the downhill side, seven shallower bays towards town.
import {mount} from '../tuscanVisit.js'
const c=.294,s=-Math.sqrt(1-c*c),half=.71,r=1.68
const site={id:'w183962312',name:'Porta delle Fonti',height:10.89,
  origin:[43.4678131,11.04293975,c,s],shift:[170.04,-141.66],
  anchors:[[168.52,-139.06],[170.25,-144.69],[171.55,-144.26],[169.82,-138.63]],
  source:'https://www.openstreetmap.org/way/183962312'}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5990)return
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+site.shift[0],Z=b+site.shift[1]
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.length===1&&h.rim[0].length===4)houses.add(h)
  let street
  mount({cells:new Map([[0,{houses}]])},frame,site,({room,block,entry})=>{
    room('Via delle Fonti',0,0,r*2,half*2)
    entry(0,half,2*r)
    entry(0,-half,2*r,true)
    for(const d of [-1,1])block(d*(r+.635),0,1.27,2*half)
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
        const [u,v]=at(sign*(r+.635),0)
        store.add(solid(offset.x+u,offset.z+v,.635,half,angle,floor-1.8,floor+site.height,'smooth',{noGrip:true}))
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
  const spring=3.92
  for(const sign of [-1,1]){
    box(sign*2.32,3.2,0,1.27,9.63,1.35,0x8d765a)
    for(let j=0;j<21;j++)box(sign*1.74,-1.36+j*.26,0,.138,.254,1.53,pick(sandstone))
  }
  for(const face of [-1,1]){
    const t=face*.702
    const gap=y=>y<spring?r:y<spring+.5?r*Math.sqrt(1-((y-spring)/.5)**2):0
    for(let j=-8;j<38;j++){
      const y=(j+.5)*.215
      for(const d of [-1,1]){
        let x=gap(y)
        while(x<2.949){
          let w=.36+random()*.38
          if(x+w+.21>2.95)w=2.95-x
          box(d*(x+w/2),y,t,w-.007,.209,.114+.05*random(),pick(y>4&&y<5.75&&x<1.94?fired:sandstone))
          x+=w
        }
      }
    }
    for(let k=0;k<33;k++){
      const a=(k+.5)*Math.PI/33
      box(1.83*Math.cos(a),spring+1.83*Math.sin(a),face*.803,.315,.174,.225,pick(fired),a)
    }
    const n=face>0?5:7,step=5.94/n,reach=face>0?.86:.5
    for(let k=0;k<n;k++){
      const x=(k+.5)*step-2.97
      for(let row=0;row<18;row++)for(let i=0;i<2;i++)
        box(x+(i-.5)*step/2,8.21+row*.14,t,step/2-.01,.135,.132,pick(fired))
      if(face<0)box(x,8.11,-.82,.135,.19,.14,0x362e21)
      for(const d of [-1,1])for(let j=0;j<9;j++){
        const a=1.047*(j+.5)/9,R=step*.84
        box(x+d*R*(Math.cos(a)-.5),9.37+R*Math.sin(a),face*(.66+reach/2),.177,R*.12,reach,pick(fired),d*a)
      }
    }
    for(let k=0;k<=n;k++){
      const x=k*step-2.97
      for(let j=0;j<7;j++)box(x,8.21+j*.18,face*(.71+j*reach/14),step*.17,.18,.22+j*reach/7,pick(fired))
      box(x,9.37,face*(.69+reach/2),step*.278,.15,reach+.12,pick(sandstone))
    }
    for(let j=0;j<5;j++)box(0,10.21+j*.12,face*(.7+reach/2),6.09,.122,reach+.12,pick(fired))
  }
  for(let i=0;i<32;i++){
    const a=(i+.5)*Math.PI/32
    box(1.68*Math.cos(a),spring+.52*Math.sin(a),0,.16,.149,1.62,pick(fired),Math.atan2(.52*Math.sin(a),1.68*Math.cos(a)))
  }
  box(0,4.89,.843,.384,.417,.074,0xd5c7a4)
  box(0,4.89,.886,.036,.31,.019,0xa29370)
  box(0,9.26,0,5.89,2.77,1.37,0x83634c)
  box(0,10.815,.17,6.21,.15,2.97,0x756147)
  for(let j=0;j<76;j++){
    const d=j%2?1:-1
    box(d*(2.73+random()*.23),.52+random()*6,.804,.07+random()*.21,.165,.092,pick([0x685637,0x585029,0x706044]))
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
