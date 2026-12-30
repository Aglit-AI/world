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
  // The two stacked timber stages are mapped as zero-bottom solids.
  // Preserve their rings, top heights and the independent lifted roof skins.
  for(const [b,lift] of [[lower,12],[upper,20]]){
    if(!b||b.lift>=lift)continue
    Object.assign(b,handmade,{lift,anchor:art.door,colour:dark,shape:'flat',
      pitched:false,campusArt:{wall(_, {x,z,u,v,l,base,wall,box,sign}){
        if(l<5||wall-base<3)return
        const yaw=-Math.atan2(v-z,u-x),n=Math.round(l/5),bay=l/n
        const at=(f,y,w,h,d,o,t)=>box(x+(u-x)*f+sign*(v-z)/l*o,y,
          z+(v-z)*f-sign*(u-x)/l*o,w,h,d,yaw,t)
        at(.5,wall-.6,l,1,.5,.21,'#255753')
        at(.5,wall-1.14,l,.13,.46,.22,gold)
        for(let k=0;k<n;k++){
          at(k/n,(base+wall)/2,.37,wall-base,.43,.25,red)
          at((k+.5)/n,(base+wall)/2,bay*.75,wall-base-2.65,.16,.1,'#492822')
          at(k/n,wall-.7,1.25,.45,.68,.48,'#24536c')
        }
      }}})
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
