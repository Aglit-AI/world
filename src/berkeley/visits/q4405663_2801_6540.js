// map-ref: Q4405663 · Powell Library, UCLA · 2026-12-28
// Architecture March 1997 p106, Moore Ruble Yudell renovation. Both plans and
// longitudinal section, north to page right. Reading room ABOVE the portal.
// https://www.usmodernist.org/AJ/A-1997-03.pdf#page=58
// UCLA 2019 main building survey and UCLA Library visitor functions (undated).
// https://www.capitalprograms.ucla.edu/file/pdf/SeismicSafety/PowellLibrary.pdf
// https://www.library.ucla.edu/visit/locations/powell-library/
// https://static.library.ucla.edu/craftassetsprod/documents/PowellArchitecture.pdf
// https://guides.library.ucla.edu/cluster-71/visit (north entry; use plan for bearings)
// UCLA Facilities restoration, stair tile and west/east returns; north door and drum.
// https://facilities.ucla.edu/news/powell-library-stairwell-restored-original-design
// https://s3.amazonaws.com/cms.ipressroom.com/173/files/20209/5f7f61d92cfac252eff55b94_49670415398_c4d99ce1ad_k/49670415398_c4d99ce1ad_k_mid.jpg
// https://static.library.ucla.edu/craftassetsprod/images/_fullscreen/powell-ceiling.jpg
// https://images.squarespace-cdn.com/content/v1/56a79a6889a60afb60913a90/1456263553904-3IMKP13GQ2DTM6OOJINC/image-asset.jpeg
// OSM contributors way 422876626 (2023), node 9335924230 (2021), OFM 20261220.
// Daily Bruin Nov 2024, reopened room, green desk lamps, trusses, end windows.
// https://wp.dailybruin.com/images/2024/11/web.news_.powellmainroom.KW_.jpg
// Strong room adjacency; dimensions, rises, swing, finishes and furniture estimated.
// Only public axial route. No lateral stacks, lifts, lower ground or rear entrance.
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../anime/look/palette.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'

const id='ucla-powell',name='Powell Library',sides=[-1,1]
const buff='#e3bd91',terra='#a75740',oak='#68412c',iron='#3b3534',gold='#cd9957',stone='#d69d78'
const H=6.2
export function apply(data,frame,key,i,j){
  if(i!==2801||j!==6540)return
  const [ax,az]=frame.position(34.0716,-118.4422)
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)continue
    const r=b.rim?.[0]
    if(!r||b.rim.length!==1||![[ -7.24,-34.62],[11.06,-34.62],[35.8,-33.14],
      [35.3,41.56],[-29.99,42.05],[-31.97,-32.64]].every(([u,v])=>
      r.some(([x,z])=>Math.hypot(x-ax-u,z-az-v)<.75)))continue
    matches.push(b)
  }
  if(matches.length!==1)return
  const b=matches[0],r=b.rim[0],[cx,north]=frame.position(34.0719108,-118.4421759)
  const cz=Math.min(...r.map(p=>p[1]))
  if(Math.abs(cz-north)>.65)return
  const rim=r.map(([x,z])=>[x-cx,z-cz])
  const edges=rim.map((p,i)=>i).filter(i=>Math.max(rim[i][1],rim[(i+1)%r.length][1])<.05)
  const ends=edges.flatMap(i=>[rim[i][0],rim[(i+1)%r.length][0]])
  if(Math.min(...ends)>-8||Math.max(...ends)<8)return
  const art=library(cx,cz,rim,edges,Math.min(...ends),Math.max(...ends))
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,shape:'flat',pitched:false,
    colour:terra,tile:'#9b4b37',unknown:false})
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(x-cx,z-cz)||!!prior?.(x,z)
  }
}
function library(cx,cz,rim,edges,left,right){
  const door={x:cx,z:cz,length:2.6,normal:Math.PI,primary:true}
  const arches=[],boxes=[],hits=[],decks=[],obstacles=[],seats=[],lights=[]
  const plans=[0,H].map((y,n)=>({id:String(n+1),floorLabel:String(n+1),building:id,y,
    revision:1,partial:true,estimated:true,rooms:[],doors:[],features:[],windows:[],
    obstacles,footprints:[],furniture:[],source:'https://www.usmodernist.org/AJ/A-1997-03.pdf#page=58'}))
  const [first,second]=plans
  function room(p,key,label,x,z,w,d,kind='hall'){
    p.rooms.push({id:key,name:label,x,z,w,d,kind,estimated:true})
  }
  room(first,'foyer','Entrance foyer',-6,0,12,12)
  room(first,'rise','Main staircase',-2.4,12,4.8,4,'stairs')
  room(first,'turn','',-9,16,18,3,'stairs')
  room(second,'landing','Upper landing',-2.4,16,4.8,6)
  room(second,'reading','Rose Gilbert Reading Room',-29,2,58,14,'room')
  room(second,'rotunda','Rotunda',-7,22,14,14,'room')
  first.doors.push([0,0,door.length,0],[0,12,4.8,0],[0,16,4.8,0])
  first.features.push({id:'court',kind:'exit',name:'Royce Quad',x:0,z:0,publicEntry:true,outdoors:true,to:[]})
  second.doors.push([0,16,4.8,0],[0,22,4.8,0])
  for(const s of sides){
    room(second,'flight'+s,'',s<0?-9:2.4,19,6.6,3,'stairs')
    second.doors.push([2.4*s,20.5,0,3])
    for(const p of plans){
      const lower=p===first
      p.features.push({id:'return'+s,connectionId:id+'-stair'+s,kind:'stairs',
        name:(s<0?'West':'East')+' stair',x:s*7.7,z:lower?17.5:20.5,to:[lower?'2':'1']})
    }
  }
  const locate=(p,x,z)=>p.rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
  const add=(x,y,z,w,h,d,c,a=0)=>boxes.push([x,y,z,w,h,d,a,c])
  function block(p,x,y,z,w,h,d,c,kind='partition',a=0){
    if(c)add(x,y+h/2,z,w,h,d,c,a)
    hits.push({x,y,z,w,h,d,a})
    if(!p)return
    if(!a)obstacles.push([x,y,z,w,h,d])
    const u=Math.cos(a),v=Math.sin(a)
    p.footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
      [x+(u*i*w+v*j*d)/2,z+(u*j*d-v*i*w)/2])})
  }
  function deck(x,z,w,d,y,c=buff){
    add(x,y-.13,z,w,.26,d,c)
    decks.push({x,z,w,d,y,low:y-.26})
  }
  deck(0,6,12,12,0,terra)
  deck(0,17.5,4.8,3,2,stone)
  deck(0,19,4.8,6,H,stone)
  deck(0,9,58,14,H,'#c49567')
  deck(0,29,14,14,H,iron)
  // Positive travel along X or Z. The same linear profile supports both
  // directions. Keep the upper crossing separate from the first landing.
  function flight(x,z,w,d,y,rise,axis,sign,n){
    const span=axis==='x'?w:d
    const height=(u,v)=>y+rise*Math.min(1,Math.max(0,.5+sign*(axis==='x'?u-x:v-z)/span))
    decks.push({x,z,w,d,y:y+rise,low:y-.21,height})
    for(let i=0;i<n;i++){
      const t=sign*((i+.5)/n-.5)*span,h=rise*(i+1)/n
      const u=x+(axis==='x'?t:0),v=z+(axis==='z'?t:0)
      add(u,y+h/2-.1,v,axis==='x'?w/n:w,h+.2,axis==='z'?d/n:d,i%2?terra:'#b76a4d')
    }
  }
  flight(0,14,4.8,4,0,2,'z',1,12)
  for(const s of sides){
    const turnY=4.1
    deck(s*7.7,19,2.6,6,turnY,terra)
    flight(s*4.4,17.5,4,3,2,turnY-2,'x',s,12)
    flight(s*4.4,20.5,4,3,turnY,H-turnY,'x',-s,12)
    block(first,s*6,0,6,.24,H,12,buff)
    block(first,s*4.2,0,12,3.6,H,.24,buff)
    block(first,s*2.45,0,14,.18,H,4,buff)
    block(first,s*5.7,0,16,6.6,H,.18,buff)
    block(second,s*5.7,H,16,6.6,5,.18,buff)
    block(first,s*9,0,17.5,.22,H+5,3,buff)
    block(second,s*9,0,20.5,.22,H+5,3,buff)
    block(first,s*4.4,2,19,4,H-2,.16,stone)
    block(second,s*4.4,H,19,4,.92,.16,null)
    block(second,s*2.48,H,17.5,.16,1.1,3,stone)
    block(second,s*19,H,16,20,11,.22,buff)
    block(null,s*5.7,H+5,16,6.6,6,.18,buff)
    block(second,s*29,H,9,.24,11,14,buff)
    // The south wall backs the whole return down to the half landing.
    // Starting it at H left a walk-through gap under both flights' end walls.
    const sill=turnY-.26
    block(second,s*5.7,sill,22,6.6,H+13.7-sill,.2,terra)
    block(second,s*7,H,29,.2,13.7,14,terra)
    for(const t of sides)block(second,s*5.05,H,29+t*5.05,5.5,13.7,.22,terra,'partition',s*t*Math.PI/4)
    {
      const x=s*3.55
      for(const v of [5,9]){
        block(first,x,0,v,.52,H,.52,stone)
        for(const y of [.3,5.35])add(x,y,v,.74,.36,.74,buff)
      }
    }
  }
  block(first,0,2,19,4.8,H-2-.26,.18,buff)
  block(null,0,H+5,22,4.8,8.7,.2,terra)
  block(null,0,H+5,16,4.8,6,.18,buff)
  block(second,0,H,2,58,11,.2,buff)
  block(second,0,H,36,14,13.7,.2,terra)
  block(null,0,H+11,9,58,.24,14,stone)
  block(null,0,H+5,19,18,.22,6,buff)
  block(null,0,H+13.7,29,14,.22,14,'#d69a61')
  // The paired glazed doors rotate into the foyer. Keep the review
  // footprints at full opening while the live colliders follow the pivots.
  const leaves=sides.map(s=>({s,angle:0}))
  for(const s of sides){
    const end=s<0?left:right
    block(first,(end+s*1.3)/2,0,.11,Math.abs(end)-1.3,H,.22,buff)
    block(null,s*1.72,0,-.55,.35,4.8,.44,stone)
    add(s*1.72,4.7,-.55,.55,.38,.6,buff)
    for(let n=0;n<6;n++)add(s*1.72,.12+n*.18,-.55,.42,.085,.52,terra)
    for(const x of [3.5,4.65]){
      add(s*x,2.47,-.042,1.04,2.24,.08,'#71574b')
      add(s*x,2.47,-.09,.85,2.07,.04,'#839697')
      add(s*x,3.54,-.12,1.13,.14,.15,stone)
    }
    for(let j=0;j<4;j++)add(s*5.25,4.04+.44*j,-.03,6.5,.078,.048,terra)
    obstacles.push([s*1.3,0,.65,.09,2.85,1.3])
    first.footprints.push({kind:'partition',points:[[1.255*s,0],[1.345*s,0],[1.345*s,1.3],[1.255*s,1.3]]})
  }
  block(null,0,2.85,.11,2.6,H-2.85,.22,oak)
  add(0,3.49,-.018,2.39,1.03,.045,'#637575')
  add(0,3.49,-.054,.085,1.03,.06,oak)
  add(0,4.43,-.3,3.12,.47,.61,buff)
  function arch(x,y,z,r,depth){
    for(let n=0;n<19;n++){
      const a=(n+.5)*Math.PI/19
      arches.push([x+r*Math.cos(a),y+r*Math.sin(a),z,r*.166,depth,a-Math.PI/2])
    }
  }
  arch(0,4.8,-.51,1.71,.72)
  for(let i=0;i<3;i++){
    const x=3.45*(i-1)
    add(x,9.95,-.08,2.55,5.61,.12,'#526165')
    for(let n=-2;n<=2;n++)add(x+n*.5,9.95,-.17,.055,5.61,.06,gold)
    for(let n=0;n<6;n++)add(x,7.32+n,-.17,2.54,.05,.07,gold)
    arch(x,12.76,-.15,1.27,.24)
  }
  // Foyer courses, carved landing rails and open space over the returns.
  for(let n=1;n<16;n++)add(0,.003,n*.75,11.8,.006,.018,oak)
  for(let n=-7;n<=7;n++)add(n*.75,.004,6,.017,.005,12,oak)
  for(const s of sides){
    for(let n=0;n<8;n++){
      const x=s*(2.65+n*.5)
      add(x,H+.48,19,.12,.96,.22,buff)
    }
    add(s*4.4,H+1,19,4,.14,.28,terra)
    for(const z of [17.5,20.5]){
      add(s*8.87,7.7,z,.045,3.2,2.12,'#a6bcc4')
      for(const dz of [-.91,0,.91])add(s*8.83,7.7,z+dz,.07,3.2,.082,oak)
    }
  }
  for(let i=0;i<8;i++)add(0,H+4.84,16.4+i*.78,17.84,.32,.19,oak)
  // Octagonal clerestory, paired and triplet openings and central pendant.
  for(let n=0;n<8;n++){
    const a=n*Math.PI/4,u=Math.sin(a),v=Math.cos(a)
    for(const y of [H+7.55,H+13.38])add(u*6.77,y,29+v*6.77,5.66,.23,.28,stone,a)
    const count=n%2?2:3
    for(let i=0;i<count;i++){
      const t=(i-(count-1)/2)*1.48,x=6.82*u+t*v,z=29+6.82*v-t*u
      add(x,H+10,z,1.2,3.95,.12,'#bdd0d2',a)
      for(const h of [9,10,11])add(x-.09*u,H+h,z-.09*v,1.2,.048,.06,iron,a)
      add(x-.09*u,H+10,z-.09*v,.048,3.95,.06,iron,a)
    }
    add(u*3.44,H+13.58,29+v*3.44,.12,.2,6.75,gold,a)
  }
  for(let i=0;i<16;i++)for(let j=i%2;j<16;j+=2)
    add((i-7.5)*.875,H+.005,29+(j-7.5)*.875,.875,.01,.875,'#a84b39')
  function pendant(x,z,top,bottom,size){
    add(x,(top+bottom)/2,z,.048,top-bottom,.048,iron)
    for(const dy of [-.19,.19])add(x,bottom+dy,z,size+.09,.08,size+.09,iron)
    add(x,bottom,z,size,.3,size,LANTERN)
    lights.push([x,bottom-.31,z])
  }
  pendant(0,29,H+13.7,H+6.25,1.6)
  pendant(0,7,H-.26,3.97,.78)
  for(const s of sides)pendant(s*7.7,19,H+4.8,8.25,.7)
  function seat(x,z,a){
    seats.push([x,z,a])
    block(second,x,H,z,1.45,.88,.52,null,'furniture')
    add(x,H+.47,z,1.45,.1,.5,oak)
    for(const k of sides)add(x+.56*k,H+.21,z,.12,.42,.39,oak)
    for(const k of sides)add(x+.56*k,H+.69,z-Math.cos(a)*.22,.07,.36,.07,oak)
    for(const h of [.63,.82])add(x,H+h,z-Math.cos(a)*.22,1.45,.11,.07,oak)
  }
  function desk(x,z,w){
    block(second,x,H,z,w,.78,1.16,null,'furniture')
    add(x,H+.73,z,w,.1,1.16,'#966139')
    for(const k of sides)add(x+k*(w/2-.25),H+.34,z,.14,.68,.94,oak)
    add(x,H+.786,z,w-.16,.012,.98,'#48655c')
    add(x,H+1,z,.055,.44,.055,gold)
    add(x,H+1.25,z,.7,.12,.22,LANTERN)
    add(x,H+1.34,z,.71,.07,.25,'#244c40')
    for(const k of sides)seat(x,z+k*.98,k===1?Math.PI:0)
  }
  for(const s of sides){
    desk(s*3.42,29,2.45)
    for(const x of [6,13,20,26]){
      for(const z of [5.6,12.3])desk(s*x,z,4.38)
      pendant(s*x,9,H+11,H+5.5,1.14)
      add(s*x,H+10.7,9,.33,.6,13.85,oak)
    }
    for(let i=0;i<5;i++){
      const x=s*(3+i*5.47)
      add(x,H+5.55,2.16,3.41,5.2,.12,'#a1b3b6')
      for(let n=-2;n<=2;n++)add(x+n*.75,H+5.55,2.25,.065,5.2,.079,oak)
      block(second,x,H,2.46,4.85,1.96,.62,oak,'furniture')
      for(let j=0;j<4;j++){
        add(x,H+.1+j*.47,2.8,4.85,.065,.1,stone)
        for(let k=0;k<8;k++)add(x-2.04+k*.58,H+.32+j*.47,2.79,.54,.35,.042,
          [terra,'#485951',gold,'#71554c','#3e4d5a'][(k+j+i)%5])
      }
    }
  }
  for(const s of sides)for(const z of [5.9,9,12.1]){
    add(s*28.81,H+5.65,z,.14,6.46,2.18,'#705341')
    for(let n=-2;n<=2;n++)add(s*28.7,H+5.65,z+n*.42,.065,6.44,.042,gold)
    for(let n=0;n<6;n++)add(s*28.7,H+3.12+n,z,.068,.048,2.15,gold)
  }
  for(let n=0;n<36;n++)add(-28+n*1.6,H+10.59,9,.12,.22,13.75,oak)
  for(let n=0;n<11;n++)add(0,H+10.43,3+n*1.2,57.75,.12,.14,oak)
  let floor,ground,origin,last=0
  const cut=i=>edges.includes(i)
  function sync(p){
    const a=p.s*p.angle,x=p.s*(1.3-.65*Math.cos(a)),z=.65*Math.sin(p.angle)
    p.x=x;p.z=z;p.a=a
    if(p.group){p.group.position.set(x,0,z);p.group.rotation.y=a}
    if(p.hit)Object.assign(p.hit,{x:origin.x+cx+x,z:origin.z+cz+z,c:Math.cos(a),s:Math.sin(a)})
  }
  function move(){
    const v=G.player?.pos
    if(!origin||!v)return
    const now=performance.now(),step=Math.min(.1,(now-last)*.001)*4.8
    last=now
    const near=Math.abs(v.x-origin.x-cx)<2.4&&Math.abs(v.z-origin.z-cz)<3.6&&Math.abs(v.y-origin.y-floor)<3
    for(const p of leaves){
      p.angle=Math.max(0,Math.min(Math.PI/2,p.angle+(near?step:-step)))
      sync(p)
    }
  }
  const forecourt=(x,z)=>Math.abs(x)<=6&&z>=-6&&z<=0
  function stairs(x,z){
    if(z>=-2)return floor
    const t=Math.min(1,(-z-2)/4)
    return floor+(ground(cx+x,cz-6)-floor)*t
  }
  function onDeck(d,x,z){
    return Math.abs(x-d.x)<=d.w/2+.001&&Math.abs(z-d.z)<=d.d/2+.001
  }
  function surface(x,z,feet){
    let best,dist=Infinity
    for(const d of decks)if(onDeck(d,x,z)){
      const y=d.height?d.height(x,z):d.y
      if(Math.abs(y-feet)<dist){dist=Math.abs(y-feet);best=y}
    }
    return best
  }
  function playerHeight(){
    return origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  }
  const paved=(x,z)=>forecourt(x,z)||!!locate(first,x,z)||!!locate(second,x,z)
  return {id,door,plans,entryId:id+'-court',approach:14,pitch:-.11,paved,
    wall(){},roof(){return null},splitContact:cut,streetEdges:new Set(edges),
    components:[{id:'north-glass',glass:true,lightSource:false},...lights.map((position,n)=>({
      id:'pendant-'+n,glass:false,lightSource:true,light:{position,kind:'pendant',
        floorId:n===1?'1':'2',control:'always',color:'#ffe1ae',groupId:id}}))],
    walkAt(X,Z){
      if(floor==null)return
      const x=X-cx,z=Z-cz
      if(!paved(x,z))return
      move()
      if(forecourt(x,z))return stairs(x,z)
      const h=surface(x,z,playerHeight())
      if(h!=null)return floor+h
    },
    blockedAt(X,Z){
      const x=X-cx,z=Z-cz
      if(Math.abs(x)>39||z< -7||z>79)return false
      move()
      const feet=playerHeight()
      if(hits.some(p=>{
        if(feet>=p.y+p.h||feet+1.8<=p.y)return false
        const u=x-p.x,v=z-p.z,c=Math.cos(p.a),s=Math.sin(p.a)
        return Math.abs(u*c-v*s)<p.w/2&&Math.abs(v*c+u*s)<p.d/2
      }))return true
      if(feet<2.85&&leaves.some(p=>Math.abs((x-p.x)*Math.cos(p.a)-(z-p.z)*Math.sin(p.a))<.65&&
        Math.abs((z-p.z)*Math.cos(p.a)+(x-p.x)*Math.sin(p.a))<.045))return true
      if(paved(x,z))return false
      let inside=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[u,v]=rim[j]
        if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
      }
      return inside
    },
    mapAt(X,Z,height){
      if(floor==null)return
      const x=X-cx,z=Z-cz,feet=height+ground(cx,cz)-floor
      if(z<.13)return
      const y=surface(x,z,feet)
      if(y==null||feet<y-.5||feet>y+2.6)return
      const p=y>4.15||y>=4&&z>=19?second:first
      const q=locate(p,x,z)
      if(q)return {name,plans,id:p.id,x,z,room:q.name||'Main staircase',planAngle:0,obstacles,outline:true}
    },
    interior(b,{ground:g,store,offset,solid}){
      ground=g;origin=offset
      floor=Math.max(g(cx,cz)+1.04,...[-6,0,6].map(x=>g(cx+x,cz-6)+.95))
      if(!store)return
      const ox=offset.x+cx,oz=offset.z+cz,y=offset.y+floor
      for(const p of hits)store.add(solid(ox+p.x,oz+p.z,p.w/2,p.d/2,p.a,
        y+p.y,y+p.y+p.h,'smooth',{noGrip:true}))
      for(const p of decks)store.add(solid(ox+p.x,oz+p.z,p.w/2,p.d/2,0,
        y+p.low,y+p.y,'roof',p.height?{sampleTop:(X,Z)=>y+p.height(X-ox,Z-oz)}:{}))
      store.add(solid(ox,oz-3,6,3,0,-Infinity,y,'roof',
        {sampleTop:(X,Z)=>offset.y+stairs(X-ox,Z-oz)}))
      for(const [lo,hi] of [[-Infinity,y],[y+H,offset.y+b.eave]])
        store.add(solid(ox+(left+right)/2,oz+.11,(right-left)/2,.11,0,lo,hi,'smooth',{noGrip:true}))
      for(const p of leaves){
        sync(p)
        p.hit=store.add(solid(ox+p.x,oz+p.z,.65,.045,p.a,y,y+2.85,'smooth',{noGrip:true,sweepRadius:2}))
      }
    },
    drawElevation(b,{i,box,T,parent,top}){
      if(!cut(i))return false
      if(i!==edges[0])return true
      const y=floor??b.base+1.04
      b.doors.push({...door,y})
      box(cx+(left+right)/2,(y+H+top)/2,cz+.11,right-left,top-y-H,.22,0,terra)
      box(cx+(left+right)/2,y-6,cz+.11,right-left,12,.22,0,terra)
      for(const [x,h,z,w,t,d,a,c] of boxes)box(cx+x,y+h,cz+z,w,t,d,a,c)
      if(ground){
        bindVisitSlab(ground,parent,[cx,cz,1,0],[[-6,6,-16,0],[-9,9,-22,-16]])
        box(cx,y-.85,cz-1,12,1.7,2,0,terra)
        for(let n=0;n<8;n++)for(let k=0;k<6;k++){
          const x=-5+2*k,z=-2-n*.5,h=stairs(x,z)
          box(cx+x,h-.85,cz+z-.25,2,1.7,.5,0,n%2?terra:'#ae6249')
          box(cx+x,h-.042,cz+z-.503,1.99,.074,.022,0,stone)
        }
      }
      const root=new T.Group()
      root.position.set(cx,y,cz);parent.add(root)
      const cube=new T.BoxGeometry(),wood=new T.MeshStandardMaterial({color:oak})
      const trim=new T.MeshStandardMaterial({color:buff})
      const glass=new T.MeshStandardMaterial({color:0xa8c9cf,transparent:true,opacity:.27,depthWrite:false,roughness:.21})
      function mesh(group,x,h,z,w,t,d,material){
        const m=new T.Mesh(cube,material)
        m.position.set(x,h,z);m.scale.set(w,t,d);group.add(m)
        m.userData.glass=material===glass;m.userData.lightSource=false
        return m
      }
      for(const [x,h,z,w,d,a] of arches)mesh(root,x,h,z,w,.25,d,trim).rotation.z=a
      for(const p of leaves){
        const group=p.group=new T.Group()
        root.add(group)
        mesh(group,0,1.51,0,1.08,2.46,.033,glass).onBeforeRender=move
        for(const s of sides)mesh(group,s*.595,1.425,0,.11,2.85,.09,wood)
        for(const h of [.14,1.12,2.795])mesh(group,0,h,0,1.08,h===.14?.28:.11,.092,wood)
        sync(p)
      }
      if(origin)for(const [x,z,a] of seats)addBench(parent,new T.Matrix4().makeRotationY(a)
        .scale(new T.Vector3(1.45/2.78,1,1)).setPosition(cx+x,y+H,cz+z),origin)
      for(const n of [0,1,2,3,5,9]){
        const l=new T.PointLight(0xffdfad,n===0?54:21,n===0?13:9,2)
        l.position.set(...lights[n]);l.userData.lightSource=true;root.add(l)
      }
      return true
    }}
}
