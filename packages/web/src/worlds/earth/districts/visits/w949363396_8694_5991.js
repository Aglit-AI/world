import {G} from '../../../../core.js'
// Via Francigena south gate. Wikimedia Commons 691GimignanoPtaSGiovanni and Porta San Giovanni interno.
// The church's demolished central nave is intentionally open to the street.
import {mount} from '../tuscanVisit.js'
const c=1,s=0,half=1.66,r=1.48
const site={id:'w949363396',name:'Porta San Giovanni',height:14.24,
  origin:[43.4678131,11.04293975,c,s],shift:[-27.38,342],
  anchors:[[-27.38,343.75],[-29.55,343.75],[-29.55,340.28],[-25.21,340.28],[-25.21,343.31]],
  source:'https://www.openstreetmap.org/way/949363396'}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+site.shift[0],Z=b+site.shift[1]
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.length===1&&h.rim[0].length===5)houses.add(h)
  let street
  mount({cells:new Map([[0,{houses}]])},frame,site,({room,block,entry})=>{
    room('Via San Giovanni',0,0,r*2,half*2)
    entry(0,half,2*r)
    entry(0,-half,2*r,true)
    for(const d of [-1,1])block(d*(r+.345),0,.69,2*half)
  },(T,root)=>build(T,root,street))
  for(const h of houses){
    const art=h.campusArt
    if(art?.id!==site.id||art.gradedStreet)continue
    art.gradedStreet=true
    const at=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
    const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
    h.levels=2
    const gallery={...art.plans[0],id:'1',floorLabel:'1',y:10.44,features:[],doors:[],footprints:[],
      rooms:[{id:site.id+'-guard',name:'Ballatoio di guardia',kind:'hall',x:-1.97,z:-1.54,w:3.94,d:3.05}]}
    art.plans.push(gallery)
    let oy=0
    const high=()=>street&&Math.abs((G.player?.pos?.y??0)-oy-street(0,half)-10.44)<1.1
    const groundBlock=art.blockedAt
    art.blockedAt=(u,v)=>{
      if(!high())return groundBlock(u,v)
      const [x,z]=local(u,v)
      return Math.abs(x)<=2.17&&Math.abs(z)>1.47&&Math.abs(z)<=1.68
    }
    const base=art.interior,plan=art.mapAt
    // Preserve the road slope between both thresholds, including collision and maps.
    art.walkAt=(u,v)=>{
      if(!street)return
      const [x,z]=local(u,v)
      if(high()&&Math.abs(x)<=2.17&&Math.abs(z)<1.5)return street(0,half)+10.44
      if(Math.abs(x)<=r&&Math.abs(z)<=half)return street(x,z)
    }
    art.mapAt=(u,v,y)=>{const [x,z]=local(u,v);if(y>9&&y<13&&Math.abs(x)<1.97&&Math.abs(z)<1.53)return {name:site.name,plans:art.plans,obstacles:[],id:"1",room:gallery.rooms[0].name,x,z,planAngle:0,outline:true};return street&&plan(u,v,y-(art.walkAt(u,v)??street(0,half))+street(0,half))}
    art.interior=(host,kit)=>{
      base(host,{...kit,store:null})
      const {ground,offset,store,solid}=kit
      oy=offset?.y??0
      street=(x,z)=>ground(...at(x,z))+.05
      for(const door of host.doors)door.y=ground(door.x,door.z)+.05
      if(!offset||!store)return
      const angle=-Math.atan2(s,c),floor=offset.y+street(0,half)
      store.add(solid(offset.x+X,offset.z+Z,2.17,1.68,angle,floor+10.21,floor+10.44,'roof',{noGrip:true}))
      for(const sign of [-1,1]){
        store.add(solid(offset.x+X,offset.z+Z+sign*1.6,2.17,.088,angle,floor+10.44,floor+(sign>0?14:11.25),'smooth',{noGrip:true}))
        const [u,v]=at(sign*(r+.345),0)
        store.add(solid(offset.x+u,offset.z+v,.345,half,angle,floor-1.8,floor+10.44,'smooth',{noGrip:true}))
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
  const pale=[0xcbbb9e,0xd0c2aa,0xbfae95],base=[0x867e6e,0x7e7564,0x918974]
  const spring=4.6
  for(const d of [-1,1]){
    box(1.825*d,4.43,0,.69,11.89,3.28,0x948671)
    for(let j=-5;j<18;j++)box(d*1.562,(j+.5)*.25,0,.166,.247,3.42,pick(pale))
    if(d>0)box(d*2.062,11.94,0,.225,3.18,3.32,0x9d7961)
  }
  box(0,7.71,0,3.21,5.43,3.29,0x968874)
  box(0,10.32,0,4.36,.24,3.36,0xa88765)
  for(let j=0;j<24;j++){
    const a=(j+.5)*Math.PI/24
    box(1.48*Math.cos(a),spring+.42*Math.sin(a),0,.206,.181,3.41,pick(pale),Math.atan2(1.48*Math.sin(a),.42*Math.cos(a)))
  }
  for(const d of [-1,1]){
    for(let j=-6;j<42;j++){
      const y=(j+.5)*.25,cut=y<4.6?1.48:y<5.02?1.48*Math.sqrt(1-((y-4.6)/.42)**2):0
      let x=-2.17
      while(x<2.16){
        if(x>=-cut&&x<cut)x=cut
        let w=Math.min(.28+random()*.355,2.17-x)
        if(x< -cut)w=Math.min(w,-cut-x)
        if(w<.001)break
        box(x+w/2,y,d*1.655,w-.004,.244,.106+random()*.028,pick(y<4.6?base:colors))
        x+=w
      }
    }
    for(let j=0;j<34;j++){
      const a=(j+.5)*Math.PI/34
      box(1.765*Math.cos(a),4.61+1.765*Math.sin(a),d*1.738,.544,.169,.194,pick(pale),a)
    }
    const n=d>0?6:4,step=5.24/n
    for(let j=0;j<=n;j++){
      const x=-2.62+j*step
      for(let l=0;l<6;l++)box(x,9.43+l*.166,d*(1.68+l*.059),.158,.16,.23+l*.103,pick(pale))
      if(j===n)break
      for(const t of [-1,1])for(let l=0;l<10;l++){
        const a=1.04*(l+.5)/10
        box(x+step*.5+t*step*.85*(Math.cos(a)-.5),10.21+step*.85*Math.sin(a),d*2,.124,.108*step,.78,pick(pale),t*a)
      }
    }
  }
  for(let j=0;j<19;j++)for(let i=0;i<16;i++)
    box((i-7.5)*.34,10.86+j*.162,2.17,.335,.158,.47,pick(fired))
  for(const x of [-2.28,-.31,.31,2.28])box(x,12.96,2.414,.18,.33,.051,0x39271f)
  for(const y of [11.72,13.83])box(0,y,2.16,5.7,.107,.87,0x8d6747)
  box(0,13.91,.23,5.68,.18,4.59,0x724b31)
  for(let i=0;i<39;i++)box((i-19)*.146,14.06,.23,.109,.154,4.65,pick(brick))
  box(0,10.79,-1.67,4.33,.78,.24,0xbca87e)
  for(let i=0;i<26;i++){
    const a=(i+.5)*Math.PI/26
    box(1.989*Math.cos(a),11.63+1.989*Math.sin(a),-1.66,.24,.254,.35,pick(pale),a)
  }
  for(let j=0;j<7;j++)box(0,13.69,-1.4+j*.47,4.12,.218,.18,0x573621)
  for(let j=0;j<12;j++)box(0,7.34+j*.123,-1.74,1.72,.119,.14,pick(brick))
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
