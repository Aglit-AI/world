// Beijing central axis. OpenFreeMap 14/13489/6208, 20261227.
// Gate tower profiles and passages based on Duanmen and Tiananmen
// photographs (Wikimedia Commons, Britannica, Travel China Guide).
// The mapped tower parts start at ground level and seal the tunnels.
import {handmade,preserved} from '../handmade.js'

const red='#ac4030',stone='#d4c6ae',dark='#70221d',gold='#dea541'
const sites=[
  {id:'duanmen',name:'Duanmen · 端门',south:[-5.5,-113.8],north:[-7.3,-152.8],
    corners:[[-60,-112],[-61.4,-150.9],[56.3,-154.6],[57.3,-116.1]],offsets:[-25,-14,0,14,25]},
  {id:'tiananmen',name:'Tiananmen · 天安门',south:[1.4,71.6],north:[.5,32.7],
    corners:[[-53.1,73],[-54.5,34.5],[63.7,30.4],[64.6,69.4]],offsets:[-23.4,-12.9,0,14.6,25.6]}
]

export function apply(data,frame,key,i,j){
  if(i!==13489||j!==6208)return
  const [cx,cz]=frame.position(39.907804,116.391204)
  const candidates=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(Math.abs(b.x-cx)<70&&Math.abs(b.z-cz)<165&&b.rim?.length===1)candidates.push(b)
  }
  for(const site of sites)mount(site,candidates,cx,cz,frame.span/1876)
}

function mount({id,name,south,north,corners,offsets},houses,cx,cz,scale){
  const podium=houses.find(b=>!b.lift&&corners.every(([a,t])=>
    b.rim[0].some(([x,z])=>Math.hypot(x-cx-a*scale,z-cz-t*scale)<1.2)))
  if(!podium)return
  const [a,,,v]=corners
  const angle=Math.atan2(a[1]-v[1],v[0]-a[0]),c=Math.cos(angle),s=Math.sin(angle)
  const ox=cx+south[0]*scale,oz=cz+south[1]*scale
  const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const depth=(south[1]-north[1])*scale
  const parts=houses.filter(h=>Math.abs(h.x-podium.x)<12&&Math.abs(h.z-podium.z)<9)
  if(parts.some(h=>preserved(h)||h.campusArt||h.profile||h.model||h.edited||h.colonnade||h.steps))return
  const lanes=offsets.map((x,k)=>({x:x*scale,r:x?2.17:3.03,
    label:['West outer passage','West passage','Central passage','East passage','East outer passage'][k]}))
  const art=passages(world,local,podium.rim[0],id,name,angle,depth,lanes)
  if(!art)return
  for(const h of parts){
    if(h===podium||h.lift)continue
    const lift=h.height===21?13:h.height===27?21:h.height===35?27:0
    if(!lift)continue
    if(id==='tiananmen'&&lift===27)h.height=27.05
    Object.assign(h,handmade,{lift,anchor:art.door,colour:dark,shape:'flat',pitched:false,
      tile:gold,campusArt:{wall(){}}})
  }
  Object.assign(podium,handmade,{name,anchor:art.door,campusArt:art,
    height:13,shape:'flat',pitched:false,unknown:false,colour:red,tile:stone})
}

function passages(world,local,ring,id,name,angle,depth,lanes){
  const rim=ring.map(p=>local(...p)),[dx,dz]=world(0,0)
  const door={x:dx,z:dz,length:lanes[2].r*2,normal:angle,primary:true}
  const rooms=[],features=[],doors=[],obstacles=[],pieces=[],contacts=[],footprints=[]
  const plan={building:id,id:'G',floorLabel:'G',revision:1,y:.055,estimated:true,partial:true,
    rooms,features,doors,footprints,furniture:[],windows:[]}
  const bounds=ring.reduce((q,[x,z])=>({minX:Math.min(q.minX,x),maxX:Math.max(q.maxX,x),
    minZ:Math.min(q.minZ,z),maxZ:Math.max(q.maxZ,z)}),
    {minX:Infinity,minZ:Infinity,maxX:-Infinity,maxZ:-Infinity})
  const cuts=new Map()
  for(let i=0;i<rim.length;i++){
    const [x,z]=rim[i],[u,v]=rim[(i+1)%rim.length]
    if(Math.abs(x-u)<90)continue
    const face=z<-depth/2?-depth:0
    if(Math.max(Math.abs(z-face),Math.abs(v-face))>1.1)return
    cuts.set(i,[[x,z,Math.sign(x)*33,face],[Math.sign(u)*33,face,u,v]])
  }
  if(cuts.size!==2)return
  const first=cuts.keys().next().value
  function add(x,z,w,d,lo,hi,color,solid=false){
    const item={x,z,w,d,lo,hi,color}
    pieces.push(item)
    if(solid)contacts.push(item)
  }
  function pier(a,b){
    const x=(a+b)/2,w=b-a
    add(x,-depth/2,w,depth,-.25,1.03,stone,true)
    add(x,-depth/2,w,depth,1.03,13,red,true)
    for(const z of [.03,-depth-.03]){
      add(x,z,w,.06,1,1.15,'#e2d5bc')
      add(x,z,w,.06,12.48,13.08,'#817666')
    }
  }
  let left=-33
  for(const {x,r,label} of lanes){
    pier(left,x-r)
    left=x+r
    const spring=x===0?4.3:3.55
    rooms.push({id:'lane-'+rooms.length,name:label,kind:'hall',x:x-r,z:-depth,w:2*r,d:depth})
    for(const north of [false,true]){
      const z=north?-depth:0
      doors.push([x,z,2*r,0])
      features.push({id:id+'-'+features.length,x,z,kind:'exit',outdoors:true,
        publicEntry:!north,to:[],name:north?'North court':'South court'})
    }
    const count=28,w=2*r/count
    for(let k=0;k<count;k++){
      const u=(k+.5)*w-r,y=spring+Math.sqrt(r*r-u*u)
      add(x+u,-depth/2,w,depth,y,13,red,true)
      add(x+u,-depth/2,w,depth,y-.075,y,'#b68a64',true)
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
  pier(left,33)
  // White parapets and two projecting courses of painted timber.
  const axis=(id==='duanmen'?1.1:3.1)*depth/39
  for(const side of [-1,1]){
    const edge=side>0?0:-depth
    const parapet=(id==='duanmen'?4.3:3.2)*depth/39
    add(parapet,edge,117,.52,13,13.54,stone)
    for(let i=-28;i<=28;i++)add(parapet+i*2,edge,.27,.44,13.54,14,stone)
    for(const [y,w,d] of [[21,65,36],[27,57,28]]){
      const front=-depth/2+side*d/2
      add(axis,front,w,.7,y-1.1,y-.12,'#255257')
      add(axis,front,w,.92,y-.12,y+.2,gold)
      for(let i=-4;i<=4;i++){
        const x=axis+i*6.35
        add(x,front-side*.8,.53,.56,y===21?13:23,y-.5,red)
        add(x,front,1.6,1,y-1.32,y-.84,'#266861')
        add(x,front,1.05,1.12,y-1.15,y-1.02,gold)
      }
      for(let k=0;k<6;k++)for(const dir of [-1,1])
        add(axis+dir*(w/2+k*.4),front+side*k*.17,.43,1,y-.14+k*k*.04,y+.25+k*k*.04,gold)
    }
  }
  const laneAt=(x,z)=>z<=0&&z>=-depth&&lanes.find(l=>Math.abs(l.x-x)<l.r)
  const blocked=(x,z)=>contacts.some(p=>p.lo<1.95&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)
  const plans=[plan]
  let floor
  return {id,door,entryId:id+'-south',approach:12,pitch:-.09,floorMapBounds:bounds,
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
      // The mapped rim can extend past the squared-off arches. In the cut
      // use the same pier and leaf contacts as the physics store on both sides.
      if(Math.abs(x)<33)return blocked(x,z)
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
        quad(point(x,z,-1),point(u,v,-1),point(u,v,13),point(x,z,13),red)
      }
      if(i!==first)return true
      if(id==='tiananmen'){
        // Nested eaves. Each ring shares its lifted corners with the end slopes.
        for(const [y,w,d,inset,rise] of [[21,35,19,7,3],[27,31,15,14.8,7]]){
          const point=(edge,u,t,dy=0)=>{
            const a=w-inset*t,h=d-inset*t
            const [x,z]=world(axis+[a*u,a,-a*u,-a][edge],
              -depth/2+[h,-h*u,-h,h*u][edge])
            return [x,b.base+y+.22+rise*t*(.36+.64*t)+1.45*u**8*(1-t)**2+dy,z]
          }
          for(let edge=0;edge<4;edge++){
            const n=edge%2?16:32
            for(let k=0;k<n;k++){
              const p=(j,t,dy)=>point(edge,2*(k+j)/n-1,t,dy)
              quad(p(0,0,-.36),p(1,0,-.36),p(1,0),p(0,0),'#bf7625')
              for(let l=0;l<6;l++){
                const t=l/6,v=(l+1)/6
                quad(p(0,t),p(1,t),p(1,v),p(0,v),k%2?gold:'#e6af48')
                quad(p(0,v,-.36),p(1,v,-.36),p(1,t,-.36),p(0,t,-.36),dark)
              }
            }
          }
        }
        const [x,z]=world(axis,-depth/2)
        box(x,b.base+34.4,z,34,.58,.85,angle,gold)
      }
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
