// map-ref: osm305214613-teichoan-1 | Fushimi Inari, 2026-12-28.
// https://inari.jp/sp/map/spot_19/ (Dec 2017 opening) and https://inari.jp/trip/map01/
// https://maniwa.sakura.ne.jp/work/works-pic/wj2017-fishimiteichouan/wj2017-fishimiteichouan.html
// Architect's 2017 project, photo references 01, 0500 and 0700: wood, tile, garden rail.
// https://www.japantravelguide.site/ja/tourist-attractions/index2.html : free east
// rest area, front and pond-side benches. https://tsubakido.kyoto/inarisaryo/
// OSM contributors ODbL, way 305214613 (2025-05-09), footway 1133052429
// from 301527763, cafe node 6633078638. OpenFreeMap 20261220 z14/14371/6491.
// No measured floor sheet or panorama. East span from tile. Open bay width,
// seat positions, fixtures, section and finishes are estimates. Cafe shell only.
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='osm-way-305214613',name='啼鳥菴',wood='#804f32',beam='#553521'
const ash='#c59769',plaster='#e3d4b5',tile='#4c5053',stone='#aea697'
export function apply(data,frame,key,i,j){
  if(i!==14371||j!==6491)return
  const [cx,cz]=frame.position(34.967693,135.774229)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||
       b.residence||b.tiered||b.entryId||b.draw||b.rim?.length!==1)continue
    const ring=b.rim[0]
    const near=([x,z],u,v)=>Math.hypot(x-cx-u,z-cz-v)<.95
    if(![[-18.48,-4.94],[-13.09,-9.83],[-15.05,4.84],[14.81,-2.5]]
      .every(([u,v])=>ring.some(p=>near(p,u,v))))continue
    const a=ring.find(p=>near(p,.12,2.39)),e=ring.find(p=>near(p,14.81,1.9))
    if(!a||!e)continue
    const art=pavilion(ring,a,e)
    if(!art)continue
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:3.02,
      levels:1,shape:'flat',pitched:false,unknown:false,colour:plaster,tile})
    return
  }
}

function pavilion(ring,a,e){
  const yaw=Math.atan2(a[1]-e[1],e[0]-a[0]),c=Math.cos(yaw),s=Math.sin(yaw)
  const left=-6.08,right=left+Math.hypot(e[0]-a[0],e[1]-a[1])
  const ox=a[0]-left*c,oz=a[1]+left*s
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const rim=ring.map(p=>local(...p))
  const east=i=>Math.max(rim[i][0],rim[(i+1)%rim.length][0])>right-.5
  const front=rim.findIndex(([x,z],i)=>east(i)&&Math.abs(z)<.1&&Math.abs(rim[(i+1)%rim.length][1])<.1)
  if(front<0)return
  const depth=4.4,span=right-left,mid=(left+right)/2,gap=2.36,run=4
  const door={x:ox,z:oz,normal:yaw,length:gap,primary:true}
  const parts=[],hits=[],seats=[],lights=[],obstacles=[]
  function part(x,y,z,w,h,d,color,solid=false){
    parts.push([x,y,z,w,h,d,color])
    if(solid){
      hits.push([x,y,z,w,h,d])
      obstacles.push([x,y-h/2,z,w,h,d])
    }
  }
  const room={id:'rest',name,x:left,z:-depth,w:span,d:depth,kind:'hall'}
  const plan={building:id,id:'1',floorLabel:'1F',revision:2,y:0,estimated:true,partial:true,
    source:'https://www.openstreetmap.org/way/305214613',rooms:[room],doors:[[0,0,gap,0]],
    features:[{id:id+'-path',name,kind:'exit',x:0,z:0,publicEntry:true,outdoors:true,to:[]}],
    furniture:[],windows:[],footprints:[]}
  // The free pavilion is open to the garden. No glass across the veranda.
  part(mid,-.36,-depth/2,span,.6,depth,stone)
  for(let n=0;n<22;n++){
    const z=-(n+.5)*.2
    if(n>=11)part(mid,-.03,z,span,.06,.198,n%3?ash:'#b78357')
    else for(let k=0;k<12;k++)part(left+(k+.5)*span/12,-.03,z,span/12-.004,.06,.198,
      (k+n)%3?'#cec4ae':'#c4bba8')
  }
  part(left,1.42,-2.2,.15,2.84,4.4,plaster,true)
  for(let n=0;n<17;n++)part(left+.09,1.55,-.22-n*.247,.05,2.38,.035,wood)
  const posts=[left+.1,-3.62,-gap/2-.08,gap/2+.08,3.68,6.15,right-.1]
  for(const z of [-.08,-depth+.08]){
    part(mid,2.72,z,span,.24,.2,beam)
    for(const x of posts){
      part(x,1.3,z,.16,2.6,.16,wood,true)
      part(x,.1,z,.18,.2,.18,tile)
      part(x,2.53,z,.38,.14,.22,ash)
    }
  }
  // Exposed timber over the open veranda (Maniwa, views 0500 and 0700).
  // Pair each post with a crossbeam and carry the eaves on lighter joists.
  for(const x of posts)part(x,2.86,-depth/2,.14,.21,5.48,beam)
  for(let bay=1;bay<posts.length;bay++){
    const start=posts[bay-1],step=(posts[bay]-start)/4
    for(let j=1;j<4;j++)part(start+j*step,2.91,-depth/2,.067,.14,5.48,ash)
  }
  function rail(x,z,w,d){
    for(const y of [.18,.91])part(x,y,z,w,.09,d,beam)
    const count=Math.ceil(Math.max(w,d)/.21)
    for(let i=1;i<count;i++)part(x+(w>d?w*(i/count-.5):0),.545,
      z+(d>w?d*(i/count-.5):0),.032,.65,.032,wood)
    hits.push([x,.48,z,w,.96,d])
    obstacles.push([x,0,z,w,.96,d])
  }
  rail(mid,-depth+.08,span,.11)
  rail(right-.1,-depth/2,.11,depth-.16)
  rail((left-gap/2)/2,-.08,-gap/2-left,.11)
  rail((right+gap/2)/2,-.08,right-gap/2,.11)
  for(const x of [-4.65,-2.45,2.48,4.91,7.28]){
    for(const z of [-.58,-3.82]){
      seats.push([x,z])
      part(x,.418,z,1.94,.084,.47,ash,true)
      for(const k of [-1,1])part(x+k*.73,.188,z,.115,.376,.41,beam)
    }
  }
  part(mid,2.76,-depth/2,span,.08,.18,beam)
  for(const x of [-3,0,3.7,7]){
    part(x,2.61,-2.2,.34,.22,.34,wood)
    lights.push([x,2.47,-2.2])
  }
  // The exit is the only point marker. Seat rectangles come from the same
  // physical contacts as the benches. Exclude overhead fittings from 1F.
  plan.furniture=hits.filter(([,y,,,h])=>y-h/2<1.9).map(([x,,z,w,,d])=>[x,z,w,d])
  const plans=[plan]
  let floor,terrain,origin
  const inside=(x,z)=>x>=left&&x<=right&&z<=0&&z>=-depth
  // Paving follows the mapped path centre from the south-west to the sill.
  const path=(x,z)=>z>=0&&z<=run&&Math.abs(x+.7*z/run)<=gap/2
  function level(x,z){
    const [u,v]=world(x,z)
    return floor+(terrain(u,v)-floor)*z/run
  }
  return {id,entryId:id,door,approach:4,pitch:-.09,wall(){},splitContact:east,
    components:lights.map((position,i)=>({id:id+'/lamp/'+i,glass:false,lightSource:true,
      light:{position,kind:'lamp',color:'#ffe0ad',floorId:'1',control:'room',groupId:id}})),
    blockedAt(u,v){
      const [x,z]=local(u,v)
      if(hits.some(([a,,b,w,,d])=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2))return true
      if(inside(x,z)||path(x,z))return false
      let inShell=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[p,q]=rim[j]
        if((b>z)!==(q>z)&&x<a+(p-a)*(z-b)/(q-b))inShell=!inShell
      }
      return inShell
    },
    walkAt(u,v){
      if(floor==null)return
      const [x,z]=local(u,v)
      if(inside(x,z))return floor
      if(path(x,z))return level(x,z)
    },
    mapAt(u,v,y){
      if(floor==null)return
      const [x,z]=local(u,v),feet=y+terrain(ox,oz)-floor
      if(inside(x,z)&&feet>=-.5&&feet<2.6)
        return {name,plans,id:'1',room:name,x,z,planAngle:-yaw,obstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      origin=offset
      floor=Math.max(b.base,ground(ox,oz),...[-.2,-4.18].flatMap(z=>
        [left+.2,0,mid,right-.2].map(x=>ground(...world(x,z)))))+.055
      if(!store)return
      for(const [x,y,z,w,h,d] of [...hits,[mid,-.33,-depth/2,span,.66,depth]]){
        const [u,v]=world(x,z)
        store.add(solid(u+offset.x,v+offset.z,w/2,d/2,yaw,
          offset.y+floor+y-h/2,offset.y+floor+y+h/2,'wall'))
      }
    },
    drawElevation(b,k){
      const {i,T,box,quad,parent}=k
      const base=floor??b.base
      if(!east(i)){
        // Follow the remainder of the actual polygon, including the angled tea wing.
        const angle=-Math.atan2(k.v-k.z,k.u-k.x)
        const x=(k.u+k.x)/2,z=(k.z+k.v)/2
        const bottom=b.base-.72,h=base+3.02-bottom
        box(x,bottom+h/2,z,k.l,h,.14,angle,plaster)
        box(k.x,base+1.36,k.z,.16,3.26,.16,angle,wood)
        for(const y of [.21,2.78])box(x,base+y,z,k.l,.16,.19,angle,beam)
        return true
      }
      if(i!==front)return true
      b.doors.push({...door,y:base})
      for(const [x,y,z,w,h,d,color] of parts){
        const [u,v]=world(x,z)
        box(u,base+y,v,w,h,d,yaw,color)
      }
      const point=(x,y,z)=>{
        const [u,v]=world(x,z)
        return [u,base+y,v]
      }
      const pave=(i,j)=>{
        const z=j*run/8,x=(i/3-.5)*gap-.7*z/run
        return point(x,level(x,z)-base,z)
      }
      if(terrain)for(let j=0;j<8;j++)for(let n=0;n<3;n++)
        quad(pave(n,j),pave(n,j+1),pave(n+1,j+1),pave(n+1,j),
          (j+n)%3?stone:'#bcb6a7')
      // Tiled slopes above the canopy. Keep all trim above the walking volume.
      for(const r of [-1,1]){
        const at=(x,t)=>point(x,3.96-.89*t,-2.2+r*2.85*t)
        for(let j=0;j<12;j++){
          const t=j/12,v=(j+1)/12,l=left-.12,h=right+.53
          const p=[at(l,t),at(l,v),at(h,v),at(h,t)]
          if(r<0)p.reverse()
          quad(...p,j%2?tile:'#555a5c')
        }
        const [x,z]=world(mid+.205,-2.2+r*2.85)
        box(x,2.985+base,z,span+.65,.17,.11,yaw,beam)
      }
      const [rx,rz]=world(mid+.205,-2.2)
      box(rx,base+4,rz,span+.65,.15,.24,yaw,tile)
      if(origin)for(const [x,z] of seats){
        const [u,v]=world(x,z)
        const matrix=new T.Matrix4().makeRotationY(yaw+(z< -2?Math.PI:0))
        matrix.scale(new T.Vector3(1.94/2.78,.46/.52,1)).setPosition(u,base,v)
        addBench(parent,matrix,origin)
      }
      const geo=new T.BoxGeometry(.27,.08,.27)
      const mat=new T.MeshBasicMaterial({color:0xffe0ad})
      const lamps=new T.InstancedMesh(geo,mat,lights.length)
      for(const [n,[x,y,z]] of lights.entries()){
        const [u,v]=world(x,z)
        lamps.setMatrixAt(n,new T.Matrix4().makeRotationY(yaw).setPosition(u,base+y,v))
        if(n===0||n===2){
          const light=new T.PointLight(0xffdfab,5,5,2)
          light.position.set(u,base+y-.07,v)
          parent.add(light)
        }
      }
      lamps.addEventListener('dispose',()=>{geo.dispose();mat.dispose()})
      parent.add(lamps)
      return true
    }}
}
