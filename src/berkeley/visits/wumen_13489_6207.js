// map-ref: wumen-ground
// Meridian Gate / 午门, Palace Museum, Beijing. Inspected 2026-12-28.
// https://www.dpm.org.cn/explore/building/236454.html (12 m platform, three main portals)
// https://www.dpm.org.cn/Visit.html (south-to-north admission since 2011-07-02)
// https://img.dpm.org.cn/static/themes/image/xf/map3.jpg (open areas, no upper-floor claim)
// https://img.dpm.org.cn/Uploads/Picture/2019/12/31/s5e0ad0346e8b3.jpg (north arches)
// https://static.bjd.com.cn/dams-res/editing/image/202312/22/65858cbdd5deca83f8d4ef6a.jpeg (south lintels)
// https://media.odynovotours.com/article/63000/theForbiddenCity16_61382.jpg (axial bridge)
// OpenFreeMap 20261220_080001_pt /14/13489/6207.pbf. Three tunnel paths
// meet the apron at z=366.4–366.8 and lead to the mapped bridge paths.
// Widths, vault profiles, finishes and open leaf positions estimated.
// Covers the three main ground passages, not the tower galleries or side gates.
import {handmade} from '../handmade.js'

const id='wumen',name='Meridian Gate · 午门'
const angle=Math.atan2(3.2,125),c=Math.cos(angle),s=Math.sin(angle)
const depth=27.1,red='#a33a2e',stone='#c7baa3',dark='#77271f',gold='#c69647'
const lanes=[{x:-13.2,r:2.24,label:'West passage'},
  {x:0,r:2.86,label:'Central passage'},{x:13.45,r:2.24,label:'East passage'}]

export function apply(data,frame,key,i,j){
  if(i!==13489||j!==6207)return
  const [cx,cz]=frame.position(39.9158956,116.3908139)
  const ox=cx+13.1,oz=cz+393.7
  const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const candidates=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(Math.abs(b.x-ox)>90||Math.abs(b.z-oz)>110||!b.rim?.[0])continue
    candidates.push(b)
  }
  const match=points=>candidates.find(b=>points.every(([u,v])=>
    b.rim[0].some(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<1.1)))
  const podium=match([[-48.2,368.2],[76.8,365],[53.5,393],[-26.2,394.8],[-45,475.9]])
  const lower=match([[-29.4,372.8],[58.5,370.5],[59,384.3],[-29,386.5]])
  const upper=match([[-14.8,371],[42.9,369.6],[43.4,389.3],[-14.3,391.1]])
  if(!podium||podium.rim.length!==1||podium.lift)return
  if([podium,lower,upper].some(b=>b&&(b.protected||b.authored||b.campusArt||b.profile||
    b.model||b.residence||b.edited||b.colonnade||b.steps||b.detailTier===1)))return
  const art=passages(world,local,podium.rim[0])
  if(!art)return
  // The tile encodes each eave as several rectangular building parts.
  // Replace only those on the north platform, leaving both wings intact.
  const stages=new Set([lower,upper].filter(Boolean))
  const skins=new Set(['20/23','23/28','25/31','31/32','32/37','37/45','30/40','0/30'])
  for(const b of candidates){
    if(!skins.has((b.lift||0)+'/'+b.height)||b.rim.length!==1)continue
    if(!b.rim[0].every(([x,z])=>x-cx>=-49&&x-cx<=78&&z-cz>=364&&z-cz<=396))continue
    if(b.protected||b.authored||b.campusArt||b.model||b.edited||b.profile||b.detailTier<=1)continue
    stages.add(b)
  }
  for(const cell of data.cells.values()){
    for(let k=cell.houses.length-1;k>=0;k--)if(stages.has(cell.houses[k]))cell.houses.splice(k,1)
  }
  Object.assign(podium,handmade,{name,anchor:art.door,campusArt:art,
    height:12,shape:'flat',pitched:false,unknown:false,colour:red,tile:stone})
}

function passages(world,local,ring){
  const rim=ring.map(p=>local(...p)),[dx,dz]=world(0,0)
  const door={x:dx,z:dz,length:lanes[1].r*2,normal:angle,primary:true}
  const rooms=[],features=[],doors=[],obstacles=[],pieces=[],contacts=[],footprints=[]
  const plan={building:id,id:'G',floorLabel:'G',revision:1,y:.055,estimated:true,partial:true,
    source:'https://img.dpm.org.cn/static/themes/image/xf/map3.jpg',
    rooms,features,doors,footprints,furniture:[],windows:[]}
  const bounds=ring.reduce((q,[x,z])=>({minX:Math.min(q.minX,x),maxX:Math.max(q.maxX,x),
    minZ:Math.min(q.minZ,z),maxZ:Math.max(q.maxZ,z)}),
    {minX:Infinity,minZ:Infinity,maxX:-Infinity,maxZ:-Infinity})
  // The southern edge is split at a surveyed vertex in the west opening.
  // Trim each crossing edge independently, keeping every return of the U.
  const cuts=new Map()
  for(let i=0;i<rim.length;i++){
    const [x,z]=rim[i],[u,v]=rim[(i+1)%rim.length]
    if(Math.abs(u-x)<1||Math.min(x,u)>=20||Math.max(x,u)<=-20)continue
    const near=t=>Math.max(Math.abs(z-t),Math.abs(v-t))<.7
    if(!near(0)&&!near(-depth))continue
    const runs=[]
    for(const [a,b] of [[Math.min(x,u),Math.min(-20,Math.max(x,u))],
      [Math.max(20,Math.min(x,u)),Math.max(x,u)]]){
      if(b<=a)continue
      const at=t=>Math.abs(t)===20?(near(0)?0:-depth):z+(v-z)*(t-x)/(u-x)
      runs.push([a,at(a),b,at(b)])
    }
    cuts.set(i,runs)
  }
  if(cuts.size<2)return
  const first=cuts.keys().next().value
  function add(x,z,w,d,lo,hi,color,solid=false){
    const item={x,z,w,d,lo,hi,color}
    pieces.push(item)
    if(solid)contacts.push(item)
  }
  function pier(a,b){
    const x=(a+b)/2,w=b-a
    add(x,-depth/2,w,depth,-.25,1.03,stone,true)
    add(x,-depth/2,w,depth,1.03,12,red,true)
    for(const z of [.03,-depth-.03]){
      add(x,z,w,.06,1,1.15,'#e2d5bc')
      add(x,z,w,.06,11.4,11.93,'#817666')
    }
  }
  let left=-20
  for(const {x,r,label} of lanes){
    pier(left,x-r)
    left=x+r
    const spring=x===0?3.55:3.2
    rooms.push({id:'lane-'+rooms.length,name:label,kind:'hall',x:x-r,z:-depth,w:2*r,d:depth})
    for(const north of [false,true]){
      const z=north?-depth:0
      doors.push([x,z,2*r,0])
      features.push({id:id+'-'+features.length,x,z,kind:'exit',outdoors:true,
        publicEntry:!north,to:[],name:north?'Inner Golden Water Bridges · Court':'South court · Admission only'})
    }
    // Rectangular south reveal with a gold lintel. Beyond it the exposed
    // barrel vault continues to the arched north face. No backing wall.
    const peak=spring+r
    add(x,-.34,2*r,.68,peak,12,red,true)
    add(x,.06,2*r+.43,.12,peak-.05,peak+.33,gold)
    const count=28,w=2*r/count
    for(let k=0;k<count;k++){
      const u=(k+.5)*w-r,y=spring+Math.sqrt(r*r-u*u)
      add(x+u,-(depth+.68)/2,w,depth-.68,y,12,red,true)
      add(x+u,-(depth+.68)/2,w,depth-.68,y-.075,y,'#b68a64',true)
    }
    // Paving is the supporting floor, continuous with the open court.
    for(let k=0;k<18;k++){
      const run=depth/18
      add(x,-(k+.5)*run,2*r,run,-.1,.055,k%2?'#b7ac98':'#bbb19d')
    }
    for(const sign of [-1,1]){
      // Gate leaves are secured against the reveals during admission.
      const a=x+sign*(r-.115),z=-.43-r/2
      add(a,z,.23,r,.055,spring+.32,dark,true)
      for(let row=0;row<8;row++)for(let col=0;col<5;col++)
        add(a-sign*.136,z+r*((col+.5)/5-.5),.05,.083,.39+row*.39,.48+row*.39,gold)
      obstacles.push([a,0,z,.23,spring+.32,r])
      const l=a-.115,h=a+.115,n=z-r/2,f=z+r/2
      footprints.push({kind:'partition',points:[[l,n],[h,n],[h,f],[l,f]]})
    }
  }
  pier(left,20)
  const laneAt=(x,z)=>z<=0&&z>=-depth&&lanes.find(l=>Math.abs(l.x-x)<l.r)
  const blocked=(x,z)=>contacts.some(p=>p.lo<1.95&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)
  const plans=[plan]
  let floor
  return {id,door,entryId:'wumen-south',approach:12,pitch:-.09,floorMapBounds:bounds,
    components:[{id:'vermilion-passage',glass:false,lightSource:false}],
    wall(){},
    splitContact(i,wall){
      if(!cuts.has(i))return false
      for(const [x,z,u,v] of cuts.get(i))wall(...world(x,z),...world(u,v))
      return true
    },
    blockedAt(px,pz){
      if(px<bounds.minX||px>bounds.maxX||pz<bounds.minZ||pz>bounds.maxZ)return false
      const [x,z]=local(px,pz)
      if(laneAt(x,z))return blocked(x,z)
      let inside=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[u,v]=rim[j]
        if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
      }
      return inside
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(laneAt(x,z)&&!blocked(x,z))return floor+.055
    },
    mapAt(px,pz,y){
      const [x,z]=local(px,pz),lane=laneAt(x,z)
      if(floor==null||!lane||blocked(x,z)||y<-.28||y>3.1)return
      return {name,id:'G',plans,room:lane.label,x,z,planAngle:-angle,obstacles,outline:true}
    },
    interior(b,{store,offset,solid}){
      floor=b.base
      if(!store)return
      for(const [mid,w,d,h] of halls){
        const [x,z]=world(mid,-13.6)
        store.add(solid(x+offset.x,z+offset.z,w,d,angle,
          offset.y+floor+12,offset.y+floor+h,'wall',{noGrip:true}))
      }
      for(const p of contacts){
        const [x,z]=world(p.x,p.z)
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,angle,
          offset.y+floor+p.lo,offset.y+floor+p.hi,'wall',{noGrip:true}))
      }
    },
    drawElevation(b,{i,box,quad}){
      if(!cuts.has(i))return false
      for(const [x,z,u,v] of cuts.get(i)){
        const point=(a,t,y)=>{const [X,Z]=world(a,t);return [X,b.base+y,Z]}
        quad(point(x,z,-1),point(u,v,-1),point(u,v,12),point(x,z,12),red)
      }
      if(i!==first)return true
      towers(world,b.base,box,quad)
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,b.base+(p.lo+p.hi)/2,z,p.w,p.hi-p.lo,p.d,angle,p.color)
      }
      for(const {x,r} of lanes)for(const z of [0,-depth]){
        const [a,t]=world(x,z)
        b.doors.push({x:a,z:t,y:b.base+.055,length:r*2,normal:z?angle+Math.PI:angle,primary:!z&&!x})
      }
      return true
    }}
}

// North courtyard elevation. Half-spans in metres. The hall and two
// corner pavilions share a platform but have separate double eaves.
const halls=[[1,28,8,35],[-49,7,7,29],[52,7,7,29]]
function towers(world,base,box,quad){
  const block=(x,z,y,w,d,h,t)=>{
    const [a,b]=world(x,z)
    box(a,base+y,b,w,h,d,angle,t)
  }
  const jade='#196065',blue='#244261',tile='#d58721'
  for(const [mid,w,d,h] of halls){
    const main=w>10,e=main?21:18,n=main?9:3
    const put=(x,z,y,a,b,c,t)=>block(mid+x,z-13.6,y,a,b,c,t)
    put(0,0,(12+e)/2,w*2,d*2,e-12,dark)
    put(0,0,e+3,w*2-1,d*2-1,6,jade)
    for(const side of [-1,1]){
      const bay=w*2/n
      for(let k=0;k<=n;k++){
        const x=k*bay-w
        put(x,side*(d+.6),(12+e)/2,.68,.68,e-12,red)
        put(x,side*(d+.6),12.45,.94,.94,.9,stone)
        for(let j=0;j<3;j++)put(x,side*(d+1+j*.35),e-1.6+j*.38,1+j*.75,1,.38,j===1?gold:jade)
        if(k===n)continue
        const center=x+bay/2
        put(center,side*(d+.1),e-4,bay-.9,.25,3.9,'#39201d')
        for(let m=-3;m<=3;m++)put(center+m*(bay-.9)/6,side*(d+.26),e-4,.09,.12,4,gold)
        for(const y of [e-6,e-4,e-2])put(center,side*(d+.26),y,bay-.8,.12,.12,gold)
      }
      for(const y of [e,e+5]){
        put(0,side*(d+1),y-.54,2*w+4,1,.86,blue)
        put(0,side*(d+1),y-.15,2*w+5,1,.15,gold)
      }
    }
    // Shrinking rectangular courses form four curved hips. Lift the
    // corners most at the drip edge and taper to a straight ridge.
    for(const upper of [false,true]){
      const y=upper?e+5:e,rise=upper?h-y:3.4
      const a=w+(upper?3:4),b=d+(upper?3:4),run=upper?b:5
      const point=(i,f,t)=>{
        const x=[-1,f,1,-f][i],z=[-f,-1,f,1][i]
        const [X,Z]=world(mid+x*(a-t*run),-13.6+z*(b-t*run))
        return [X,base+y+rise*(.45*t+.55*t*t)+1.55*Math.pow(f,8)*(1-t)**2,Z]
      }
      for(let i=0;i<4;i++){
        const count=i%2&&main?64:24
        for(let j=0;j<count;j++){
          const f=2*j/count-1,g=f+2/count
          const p=point(i,f,0),q=point(i,g,0)
          quad(p,q,[q[0],q[1]-.46,q[2]],[p[0],p[1]-.46,p[2]],gold)
          for(let k=0;k<6;k++){
            const t=k/6,u=(k+1)/6
            quad(point(i,f,t),point(i,f,u),point(i,g,u),point(i,g,t),
              j===0||j===count-1?gold:j%2?tile:'#e19a32')
          }
        }
      }
    }
    put(0,0,h+.2,2*(w-d)+1,.65,.65,gold)
    for(const x of main?[d-w,w-d]:[0])put(x,0,h+.75,.54,.54,1.4,gold)
  }
  for(let x=-59;x<=60;x+=2)block(x,-26,12.65,.34,.34,1.3,stone)
  for(const y of [12.35,13])block(.5,-26,y,120,.24,.2,stone)
}
