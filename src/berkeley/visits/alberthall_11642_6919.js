// map-ref: osm229590208-albert-g
// Jaipur, Albert Hall Museum. Reviewed 2026-12-28. Visitor route is the
// EAST entry marked on the plan, not the fenced ceremonial north stair.
// https://culturenow.org/site/albert-hall-museum-jaipur
// Existing ground floor drawing, restoration record (2017). Drawing date
// unknown. No current government dimensioned sheet or Street View confirmed.
// https://storage.googleapis.com/cnow/img/637805029368968779/original.jpg
// https://obms-tourist.rajasthan.gov.in/place-details/Government-Central-Museum-Albert-Hall-Jaipur
// https://culture.gov.in/files/inline-documents/Directory_of_Indian_Museums_080620231.pdf#page=496 (2023)
// East arcade, courts and bench, entrance portraits, cases and carpet:
// https://storage.googleapis.com/cnow/img/637805029374849496/original.jpg
// https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Courtyard_of_Albert_Hall_Museum%2C_Jaipur.jpg/1280px-Courtyard_of_Albert_Hall_Museum%2C_Jaipur.jpg
// https://3.bp.blogspot.com/-J0QO6cjLReA/Vuy27vw-apI/AAAAAAAAA-Q/K9hfsSUHhz8cK3zcNsBLiJk93Qi4QoycA/s1600/20150210_130853.jpg
// https://storage.googleapis.com/cnow/img/637776741104302426/original.jpg
// https://storage.googleapis.com/cnow/img/637776741093794571/original.jpg
// https://upload.wikimedia.org/wikipedia/commons/e/e5/Persian_Garden_Carpet%2C_17th_century%2C_Albert_Hall_Museum.jpg
// Photo capture dates uncertain. OSM contributors, group 30780740,
// POI 2295902082, path 5472047030. Entire shell lies in this tile.
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/11642/6919.pbf
// Scale from 36.68 m east wall and 23.5 m projecting porch. High
// confidence in sequence and court circulation. Estimated risers,
// case positions, ornament, bench length, ceiling heights and lighting.
// Partial G only. West exit, towers, upper and rear galleries beyond scope.
// Approach 26.91166319,75.81995913 to arch 26.91168823,75.81984155.
// Turn right in arcade, left around court, left through porch to carpets.
import {handmade} from '../handmade.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../anime/look/palette.js'

const id='osm229590208-albert',name='Albert Hall Museum'
const angle=Math.atan2(35.68,8.52),c=Math.cos(angle),s=Math.sin(angle)
const stone='#d4bb96',cream='#f4e7d0',mint='#bad3c5',green='#436659'
const wood='#61382a',dark='#38251e',brass='#ba914d',red='#973d2a'
const n=10,run=.34,rise=.165,H=n*rise,landing=.68,foot=landing+n*run,halfFlight=2.8
export function apply(data,frame,key,i,j){
  if(i!==11642||j!==6919)return
  const [cx,cz]=frame.position(26.9117,75.8195)
  // x to visitor right (north), d inward (west), plan z=-d.
  const world=(x,d)=>[cx+x*c+(33.28-d)*s,cz-x*s+(33.28-d)*c]
  const local=(x,z)=>[(x-cx)*c-(z-cz)*s,33.28-(x-cx)*s-(z-cz)*c]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.campusArt||b.authored||b.profile||b.model||b.lift||b.part||b.residence)continue
    const r=b.rim?.[0]
    if(!r||![[36.63,-10.1],[28.11,25.58],[-6.5,-26.6],[-35.79,11.74],[-3.84,30.91]]
      .every(([a,v])=>r.some(([x,z])=>Math.hypot(x-cx-a,z-cz-v)<.92)))continue
    const front=r.findIndex(([x,z],k)=>Math.abs(local(x,z)[1])<.7&&
      Math.abs(local(...r[(k+1)%r.length])[1])<.7&&Math.hypot(x-r[(k+1)%r.length][0],z-r[(k+1)%r.length][1])>34)
    if(front<0)continue
    // Insert the two court voids before footprint triangulation. Preserve
    // any already surveyed rings. Both voids wind opposite the exterior.
    const rim=b.rim.slice()
    for(const [a,v] of [[4.4,18.1],[48.8,62.4]]){
      if(!rim.slice(1).some(q=>q.some(p=>Math.abs(local(...p)[1]-a)<1)))
        rim.push([world(-.4,a),world(13.6,a),world(13.6,v),world(-.4,v)])
    }
    const art=visit(world,local,front,r)
    Object.assign(b,handmade,{name,rim,anchor:art.door,campusArt:art,height:14.5,levels:2,
      shape:'flat',pitched:false,unknown:false,colour:stone,tile:'#a37d5b'})
    const old=data.mask?.paving,fits=data.treeFits
    if(data.mask)data.mask.paving=(x,z)=>art.paved(x,z)||!!old?.(x,z)
    if(fits)data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&fits(x,z,r)
    return
  }
}

function visit(world,local,front,ring){
  const [dx,dz]=world(6.6,0),door={x:dx,z:dz,normal:angle,length:2.22,primary:true}
  const parts=[],hits=[],decks=[],glass=[],seats=[],lights=[],obstacles=[]
  const plan={building:id,id:'G',floorLabel:'G',y:0,estimated:true,partial:true,revision:2,
    source:'https://storage.googleapis.com/cnow/img/637805029368968779/original.jpg',
    rooms:[],features:[],doors:[],footprints:[],windows:[],furniture:[],obstacles}
  const plans=[plan]
  const point=(key,x,d,kind,title)=>plan.features.push({id:id+'-'+key,x,z:-d,
    kind,name:title,outdoors:kind==='exit',publicEntry:kind==='exit',to:[]})
  point('east',6.6,0,'exit','East entrance')
  const loop=(a,b,u,v)=>[[a,-u],[b,-u],[b,-v],[a,-v]]
  function room(key,title,a,b,u,v,kind){
    const r={id:key,name:title,kind,x:a,z:-v,w:b-a,d:v-u}
    plan.rooms.push(r)
    return r
  }
  const arcade=room('east','East arcade',-4.3,16,0,22.5,'hall')
  arcade.visitRings=[loop(-4.3,16,0,22.5),loop(-.4,13.6,4.4,18.1)]
  room('porch','Main Porch',13.6,24,22.5,44.4,'hall')
  room('carpet','Carpet Gallery',-.4,13.6,22.5,44.4,'room')
  const court=(x,d)=>x>-.4&&x<13.6&&d>4.4&&d<18.1
  const locate=(x,d)=>plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&-d>=r.z&&-d<=r.z+r.d)
  function add(x,d,w,t,lo,hi,color,type){
    const p={x,d,w,t,lo,hi,color}
    if(color)parts.push(p)
    if(type==='deck')decks.push(p)
    if(type!=='wall')return
    hits.push(p)
    if(lo>=1.85||hi<=.13)return
    obstacles.push([x,lo,-d,w,hi-lo,t])
    plan.footprints.push({kind:hi>3?'partition':'furniture',points:loop(x-w/2,x+w/2,d-t/2,d+t/2)})
  }
  const wall=(x,d,w,t,h=10.9,col=mint)=>add(x,d,w,t,0,h,col,'wall')
  // Section in metres. Finish 0, arcade underside -3.20, gallery -2.40. The first
  // step from the apron is -1.485, the last tread and landing both 0.
  // Head clearances: east arch >=3.24, porch 4.10, gallery 3.49.
  // Arcade ceiling 5.54..5.75 and porch/gallery lid 10.90..11.17.
  // A continuous colonnade surrounds two shallow descents into the open
  // court. Every band is four abutting pieces, with matching foot support.
  const courtFloor=(x,d)=>{
    const inset=Math.min(x+.4,13.6-x,d-4.4,18.1-d)
    return inset<.42?0:inset<.82?-.125:-.25
  }
  const slab=(a,b,u,v,col)=>{
    const x=(a+b)/2,d=(u+v)/2
    add(x,d,b-a,v-u,-3.2,courtFloor(x,d),col,'deck')
  }
  function frame(a,b,u,v,l,r,p,q,col){
    slab(a,b,u,p,col)
    slab(a,b,q,v,col)
    slab(a,l,p,q,col)
    slab(r,b,p,q,col)
  }
  frame(-4.3,16,0,22.5,-.4,13.6,4.4,18.1,cream)
  frame(-.4,13.6,4.4,18.1,.02,13.18,4.82,17.68,stone)
  frame(.02,13.18,4.82,17.68,.42,12.78,5.22,17.28,cream)
  // Dark corner inlays on warm marble, laid in the floor itself.
  const pitch=12.36/10
  for(let i=0;i<10;i++)for(let j=0;j<10;j++){
    const a=.42+i*pitch,u=5.22+j*1.206
    const tint=(i+j)%2?'#d4c7b6':'#cfc4b6'
    add(a+pitch/2,u+.553,pitch,1.106,-3.2,-.25,tint)
    add(a+pitch/2-.05,u+1.156,pitch-.1,.1,-3.2,-.25,tint)
    add(a+pitch-.05,u+1.156,.1,.1,-3.2,-.25,green)
  }
  slab(.42,12.78,5.22,17.28,null)
  add(18.8,33.45,10.4,21.9,-2.4,0,cream,'deck')
  add(6.6,33.45,14,21.9,-2.4,0,null,'deck')
  for(let j=0;j<30;j++)add(6.6,22.5+(j+.5)*.73,14,.73,-2.4,0,j%2?'#855137':'#905e42')
  // Visitor stair inside the wider projecting east plinth on the drawing.
  add(6.6,-landing/2,halfFlight*2,landing,-3.2,0,cream,'deck')
  for(let j=0;j<n;j++)
    add(6.6,-landing-(j+.5)*run,halfFlight*2,run,-3.2,-j*rise,stone,'deck')
  for(const side of [-1,1]){
    const width=6.95-halfFlight
    add(6.6+side*(halfFlight+width/2),-foot/2,width,foot,-3.2,0,stone,'deck')
  }
  wall(-4.3,11.35,.2,22.3,5.54)
  wall(16,11.35,.2,22.3,5.54)
  wall(-.4,33.45,.25,21.9)
  wall(24,33.45,.2,21.9)
  wall(11.8,44.4,24.4,.22)
  wall(4.65,22.56,17.9,.12)
  wall(20,22.56,8,.12)
  plan.doors.push([14.8225,-22.5,2.155,0])
  add(14.8,22.56,2.4,.12,4.1,10.9,cream,'wall')
  // Split the outside elevation at the end piers. Only the portion
  // below the finished floor continues down past courtyard grade.
  for(const [a,b] of [[-18.35,-.69],[13.89,18.33]]){
    add((a+b)/2,0,b-a,.4,-4,0,stone)
    add((a+b)/2,0,b-a,.4,0,5.54,stone,'wall')
    add((a+b)/2,0,b-a,.4,5.75,12,stone)
    add((a+b)/2,-.1,b-a,.2,5.54,5.75,cream)
    const end=b<0?Math.min(-4.3,b):Math.max(a,16)
    const limit=b<0?a:b
    add((end+limit)/2,.1,Math.abs(limit-end),.2,5.54,5.75,cream)
  }
  // Five pointed arches along each court face and the east entrance.
  function row(side,v,start,length,entry=false){
    const span=length/5
    function put(u,w,t,lo,hi,col,type){
      if(side)add(v,u,t,w,lo,hi,col,type)
      else add(u,v,w,t,lo,hi,col,type)
    }
    for(let i=0;i<=5;i++){
      const u=start+i*span
      if(!side||i>0&&i<5){
        put(u,.58,.58,0,.42,stone)
        put(u,.38,.38,.42,3.19,cream)
        put(u,.58,.58,0,3.35,null,'wall')
        put(u,.64,.64,3.12,3.35,stone)
        put(u,.44,.44,3.35,5.54,cream)
      }
      if(i===5)break
      const x=u+span/2,w=(span-.44)/13
      if(entry&&i===2)plan.doors.push([x,0,span-.58,0])
      // The other four arches admit light across low stone parapets.
      if(entry&&i!==2){
        put(x,span-.58,.46,0,.42,stone,'wall')
        for(let j=-4;j<=4;j++)put(x+j*.228,.075,.105,.42,.82,wood)
        put(x,span-.58,.15,.82,.91,wood)
        put(x,span-.58,.105,.42,.82,null,'wall')
      }
      for(let k=-6;k<=6;k++){
        const h=3.24+1.39*Math.sqrt(1-Math.abs(k/6.5))
        put(x+k*w,w,.36,h,5.54,cream)
        put(x+k*w,w,.39,h-.084,h,stone)
      }
      put(x,span,.39,5.75,12,stone)
      put(x,span-.6,.42,6.3,9.36,wood)
      for(let j=-2;j<=2;j++)put(x+j*.32,.047,.45,6.34,9.36,cream)
      for(let j=-3;j<=3;j++)put(x+j*.34,.09,.69,5.62,6.21,cream)
    }
    // Carved caps and paired corbels at the arcade spring line.
    for(let i=side?1:0;i<=(side?4:5);i++){
      const u=start+i*span
      put(u,.49,.49,.42,.51,stone)
      put(u,.48,.48,2.94,3.04,stone)
      put(u,.53,.53,3.04,3.12,cream)
      for(const k of [-1,1])put(u+.17*k,.11,.72,5.22,5.54,stone)
    }
    for(const y of [6.17,9.75])put(start+length/2,length,.82,y,y+.15,cream)
  }
  add(6.6,-.1,14.58,.2,5.54,5.75,cream)
  row(false,0,-.4,14,true)
  for(const d of [4.4,18.1])row(false,d,-.4,14)
  for(const x of [-.4,13.6])row(true,x,4.4,13.7)
  for(const [a,b,u,v] of [[-4.3,16,0,4.4],[-4.3,16,18.1,22.5],
    [-4.3,-.4,4.4,18.1],[13.6,16,4.4,18.1]])
    add((a+b)/2,(u+v)/2,b-a,v-u,5.54,5.75,cream,'wall')
  // Porch wall contains the three paired-leaf openings on the drawing.
  // Open during the visit, fixed timber leaves against the returns.
  for(const [u,v] of [[22.5,27.9],[30.3,32.25],[34.65,36.5],[38.9,44.4]])wall(13.6,(u+v)/2,.29,v-u)
  for(const d of [29.1,33.45,37.7]){
    plan.doors.push([13.6,-d,0,2.34])
    add(13.6,d,.3,2.4,3.49,10.9,cream,'wall')
    for(const k of [-1,1]){
      wall(13.6,d+k*1.24,.46,.14,3.68,wood)
      wall(14.27,d+k*1.23,1.13,.085,3.39,wood)
      add(14.8,d+k*1.23,.065,.16,1.12,1.47,brass)
    }
  }
  add(11.8,33.45,24.4,21.9,10.9,11.17,cream,'wall')
  // Freestanding piers at the inner porch corners in the ground plan.
  for(const d of [26.95,39.9]){
    wall(22.25,d,.86,.86,.56,stone)
    add(22.25,d,.62,.62,.56,9.95,cream,'wall')
    add(22.25,d,1.05,1.05,9.95,10.9,stone)
  }
  // Bench backs on the south wall, away from both turns.
  for(const d of [8,15]){
    seats.push([-3.78,d])
    add(-3.78,d,.56,2.12,.41,.52,wood)
    add(-4.08,d,.085,2.12,.52,1.24,dark)
    for(const side of [-1,1])add(-3.78,d+side*.9,.5,.11,0,.41,dark)
    add(-3.78,d,.67,2.12,0,1.24,null,'wall')
  }
  // High portrait frieze above the main porch dado.
  for(let j=0;j<8;j++){
    const d=24.35+j*2.6
    add(23.8,d,.2,2.54,4.1,7.84,brass)
    add(23.66,d,.08,2.36,4.23,7.72,dark)
    add(23.57,d,.1,.8,4.42,6.34,j%2?green:red)
    add(23.57,d,.1,.41,6.34,6.82,stone)
    add(23.57,d,.1,.6,6.82,7.05,cream)
  }
  // Glazed textile cases. Each viewing point lies on the public side.
  function display(x,d,w,t){
    add(x,d,w,t,0,.48,dark)
    add(x,d,w,t,2.26,2.36,wood)
    add(x,d,w,t,0,.48,null,'wall')
    add(x,d,w,t,2.26,2.36,null,'wall')
    for(const k of [-1,1]){
      add(x,d+k*(t/2-.013),w,.026,.48,2.26,null,'wall')
      add(x+k*(w/2-.013),d,.026,t-.052,.48,2.26,null,'wall')
    }
    for(const k of [-1,1]){
      glass.push([x,1.37,d+k*(t/2-.013),w-.1,1.78,.026])
      glass.push([x+k*(w/2-.013),1.37,d,.026,1.78,t-.1])
      add(x,d+k*(t/2-.12),w-.24,.04,2.19,2.26,LANTERN)
      for(const j of [-1,1])add(x+j*(w/2-.025),d+k*(t/2-.025),.05,.05,.48,2.26,wood)
    }
    // Bordered garden quadrants in a single horizontal textile surface.
    const cols=Math.floor(w/.46),rows=Math.floor(t/.46)
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const border=!i||!j||i===cols-1||j===rows-1
      const path=Math.abs(i-cols/2)<.6||Math.abs(j-rows/2)<.6
      add(x-w/2+(i+.5)*w/cols,d-t/2+(j+.5)*t/rows,w/cols,t/rows,.48,.51,
        border?wood:path?brass:(i+j)%3?red:green)
    }
  }
  display(6.6,41.3,10.3,3.14)
  display(2.95,26,3.65,4.1)
  display(2.95,33.5,3.65,5)
  point('garden',6.6,38.65,'exhibit','Persian Garden Carpet')
  for(const [x,d,y] of [[6.6,2.2,5.54],[14.8,11,5.54],[18,33,10.9],[7,32,10.9]]){
    const h=y>6?6.2:4.32
    add(x,d,.052,.052,h,y,brass)
    add(x,d,.62,.62,h-.09,h,brass)
    add(x,d,.36,.36,h-.47,h-.09,LANTERN)
    lights.push([x,h-.55,-d])
  }
  const inner={splitContact:()=>true,drawElevation:()=>true,wall(){}}
  // Far court retains its enclosure. Only the east court is entered.
  for(const d of [48.8,62.4])wall(6.6,d,14,.24,11.8,stone)
  for(const x of [-.4,13.6])wall(x,55.6,.24,13.36,11.8,stone)
  // Bind floor and grade together for each bake, including a visual pass
  // before the solids store is published. Keep the previous bake out.
  let floor,terrain
  function datum(ground){
    let y=-Infinity
    for(const x of [-.35,3,6.6,10,13.55])for(const d of [-foot,-1.7,0])
      y=Math.max(y,ground(...world(x,d))+H+.115)
    for(const x of [-4,0,6.6,12,15,20,24])for(const d of [0,5,10,15,20,23,30,37,44]){
      if(locate(x,d))y=Math.max(y,ground(...world(x,d))+.15-courtFloor(x,d))
    }
    return y
  }
  const snapshots=new WeakMap()
  const onSteps=(x,d)=>Math.abs(x-6.6)<=6.95&&d<0&&d>=-foot
  function apron(x,d,sample=terrain,base=floor){
    const h=sample(...world(x,d))+.105
    return h+(base-H-h)*Math.max(0,Math.min(1,(d+12)/(12-foot)))
  }
  return {id,door,plans,entryId:id+'-east',approach:12,pitch:-.04,
    innerRingArt:inner,wall(){},roof(){return false},splitContact:i=>i===front,
    components:lights.map((position,i)=>({id:id+'-lamp-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'G',color:'#ffdfbd',control:'always',groupId:id}})),
    paved(px,pz,r=0){
      const [x,d]=local(px,pz)
      return x>=-4.3-r&&x<=16+r&&d>=-13-r&&d<=22.5+r||
        x>=-.4-r&&x<=24+r&&d>=22.5-r&&d<=44.4+r
    },
    blockedAt(px,pz){
      const [x,d]=local(px,pz)
      if(Math.abs(x)>30||d< -foot||d>71)return false
      if(hits.some(p=>p.lo<1.9&&Math.abs(x-p.x)<p.w/2&&Math.abs(d-p.d)<p.t/2))return true
      if(locate(x,d)||d<.01)return false
      let inside=false
      for(let i=0,j=ring.length-1;i<ring.length;j=i++){
        const [a,b]=ring[i],[u,v]=ring[j]
        if((b>pz)!==(v>pz)&&px<(u-a)*(pz-b)/(v-b)+a)inside=!inside
      }
      return inside
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,d]=local(px,pz)
      if(locate(x,d))return floor+courtFloor(x,d)
      if(onSteps(x,d)){
        if(d>=-landing||Math.abs(x-6.6)>halfFlight)return floor
        return floor-rise*Math.min(n-1,Math.floor((-d-landing)/run))
      }
      if(d>=-12&&d< -foot&&Math.abs(x-6.6)<=6.95)return apron(x,d)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,d]=local(px,pz),r=locate(x,d)
      if(!r||d<=0||court(x,d)||Math.abs(y+terrain(dx,dz)-floor)>2.8)return
      return {name,plans,id:'G',room:r.name,x,z:-d,planAngle:-angle,obstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      floor=datum(ground)
      snapshots.set(b,{base:floor,ground,offset})
      if(!store)return
      function contact(p,slab){
        const [x,z]=world(p.x,p.d),y=offset.y+floor
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle,y+p.lo,y+p.hi,
          slab?'wall':'smooth',slab?{noGrip:true,stair:p.hi<0||p.d<0}:{noGrip:true}))
      }
      for(const p of hits)contact(p,false)
      for(const p of decks)contact(p,true)
    },
    drawElevation(b,{i,box,quad,T,parent,top}){
      if(i!==front)return false
      const snapshot=snapshots.get(b)
      const base=snapshot?.base??b.base+H
      b.doors.push({...door,y:base})
      for(const p of parts){
        const [x,z]=world(p.x,p.d)
        const hi=p.hi===12||p.hi===11.8?top-base:p.hi
        if(hi>p.lo)box(x,base+(p.lo+hi)/2,z,p.w,hi-p.lo,p.t,angle,p.color)
      }
      if(snapshot){
        function pt(x,d){
          const [u,v]=world(x,d)
          return [u,apron(x,d,snapshot.ground,base),v]
        }
        for(let i=0;i<14;i++)for(let j=0;j<12;j++){
          const a=-.35+i*13.9/14,b=a+13.9/14,u=-12+j*(12-foot)/12,v=u+(12-foot)/12
          quad(pt(a,v),pt(a,u),pt(b,u),pt(b,v),(i+j)%2?stone:'#cfb18c')
        }
      }
      const root=new T.Group(),[ox,oz]=world(0,0)
      root.position.set(ox,base,oz)
      root.rotation.y=angle
      parent.add(root)
      const geo=new T.BoxGeometry()
      const mat=new T.MeshStandardMaterial({color:0xb9d7da,transparent:true,opacity:.14,
        roughness:.13,depthWrite:false})
      const panes=new T.InstancedMesh(geo,mat,glass.length)
      glass.forEach(([x,y,d,w,h,t],j)=>panes.setMatrixAt(j,new T.Matrix4().makeScale(w,h,t).setPosition(x,y,-d)))
      panes.userData.lightSource=false
      panes.addEventListener('dispose',()=>{geo.dispose();mat.dispose()})
      root.add(panes)
      for(const pos of lights){
        const light=new T.PointLight(0xffe4c2,28,12,2)
        light.position.set(...pos)
        root.add(light)
      }
      if(snapshot?.offset)for(const [x,d] of seats){
        const [u,v]=world(x,d)
        addBench(parent,new T.Matrix4().makeRotationY(angle+Math.PI/2)
          .scale(new T.Vector3(2.12/2.78,1,1)).setPosition(u,base,v),snapshot.offset)
      }
      return true
    }}
}
