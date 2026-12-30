// map-ref: nhchd-129784716
// Sector 10, checked 2026-12-28. https://www.openstreetmap.org/way/129784716
// 2022-07-03, OSM contributors, OpenFreeMap 20261220_080001_pt 14/11686/6720.
// https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/215045/373971
// https://chandigarhtourism.gov.in/museums/natural_history_museum
// https://chdmuseum.gov.in/index.php/home/restshowcase/NA== (eggs and fossils)
// https://shop.museumsofindia.org/index.php/node/512 (layout and circulation)
// https://shop.museumsofindia.org/sites/default/files/2018-09/Reception%20Area.jpg
// https://shop.museumsofindia.org/sites/default/files/2018-09/Spiral%20Staircase%20Based%20Helix%20Structure_0.jpg
// https://shop.museumsofindia.org/sites/default/files/2018-09/Dinosaur%20Models.jpg
// https://shop.museumsofindia.org/sites/default/files/2018-09/Dinosaur%20Head%20Fossil.jpg
// 2018 upload, capture dates unknown. Strong evidence for waiting, counter,
// helix up to dinosaur exhibits. No measured plan or current panorama found.
// Sill projected from north path end, glazing, sliding action, widths, circular
// fit of the oval well, levels, exhibit poses and extent of rooms estimated.
// https://shop.museumsofindia.org/sites/default/files/2018-09/Fossil%20Exhibits%20Masol%20Gallery.jpg
// https://shop.museumsofindia.org/sites/default/files/2018-09/Human%20Evolution%20Gallery.jpg
// Museums of India layout and photo captions, September 2018 uploads.
// Confirmed levels and collections. The rear fit, paired open spans, lighting,
// specimen studies and case dimensions are inferred. No exterior door added.
// Cyclorama, geology grounds, washrooms, offices and stores outside this fit.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='nhchd-129784716',name='Natural History Museum'
const source='https://shop.museumsofindia.org/index.php/node/512'
const cream='#ede2ca',brick='#a25a46',oak='#994e27',steel='#323638',stone='#bcb4a3'
const rise=4.2,frontDepth=17,depth=28,width=26,apron=3.78,span=2.4
const inside=(x,z)=>Math.abs(x)<=width/2&&z<=0&&z>=-depth
const lane=(x,z)=>Math.abs(x)<=span/2&&z>=0&&z<=apron

export function apply(data,frame,key,i,j){
  if(i!==11686||j!==6720)return
  const [X,Z]=frame.position(30.7481,76.786)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.authored||b.protected||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)continue
    if(!b.rim?.length||Math.hypot(b.x-X,b.z-Z)>40)continue
    const ring=b.rim[0]
    const refs=[[-32.3,-27.9],[20.1,-22.7],[15.5,31.2],[.6,29.6],[2.1,8.6],[-34.8,5.5]]
    const corners=refs.map(([a,d])=>ring.find(([x,z])=>Math.hypot(x-X-a,z-Z-d)<1.3))
    if(!corners.every(Boolean))continue
    const [A,B]=corners
    const front=ring.findIndex((p,k)=>[A,B].includes(p)&&[A,B].includes(ring[(k+1)%ring.length]))
    if(front<0)continue
    const angle=Math.atan2(B[1]-A[1],A[0]-B[0]),c=Math.cos(angle),s=Math.sin(angle)
    const right=(A[0]-X+14.3)*c-(A[1]-Z+29.9)*s
    const ox=A[0]-right*c,oz=A[1]+right*s
    const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
    const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
    if(b.rim.slice(1).some(r=>r.some(p=>inside(...local(...p)))))continue
    const art=museum(world,local,angle,c,s,front,local(...B)[0],right)
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:8.8,levels:2,
      shape:'flat',pitched:false,unknown:false,colour:brick,tile:stone})
    if(data.mask){
      const prior=data.mask.paving
      data.mask.paving=(x,z)=>inside(...local(x,z))||lane(...local(x,z))||!!prior?.(x,z)
    }
    return
  }
}

function museum(world,local,angle,c,s,front,left,right){
  const [ox,oz]=world(0,0)
  const door={x:ox,z:oz,normal:angle,length:span,primary:true,thresholdDepth:apron}
  const plans=['G','1'].map((level,i)=>({building:id,id:level,floorLabel:level,revision:2,
    source,estimated:true,partial:true,y:i*rise,features:[],doors:[],windows:[],footprints:[],furniture:[],
    rooms:[{x:-13,z:-frontDepth,w:width,d:frontDepth,kind:'hall',name:i?'Dinosaur Gallery':'Reception'},
      {x:-13,z:-depth,w:width,d:depth-frontDepth,kind:'room',name:i?'Human Evolution':'Masol Gallery'}]}))
  const [g,u]=plans
  g.features.push({kind:'exit',name,id:id+'-main',x:0,z:0,to:[],publicEntry:true,outdoors:true})
  g.doors.push([0,0,span,0])
  const rows=[],blocks=[],panes=[],supports=[],lights=[],seats=[]
  function add(x,y,z,w,h,d,color,hit=false,a=0){
    const p={x,y,z,w,h,d,color,a}
    if(color==='glass')panes.push(p)
    else if(color)rows.push(p)
    if(hit)blocks.push(p)
    return p
  }
  const deck=(x,z,w,d,y)=>supports.push(add(x,y-.1,z,w,.2,d,stone))
  deck(0,-depth/2,width,depth,0)
  supports.push(add(0,8.49,-depth/2,width,.16,depth,cream))
  for(const x of [-13,13])add(x,4.2,-depth/2,.22,8.7,depth,cream,true)
  add(0,4.2,-depth,width,8.7,.23,cream,true)
  const portal=7,clear=3.2,inner=portal-clear/2,outer=portal+clear/2
  for(const f of plans){
    const y=f.y
    add(0,y+2.04,-frontDepth,2*inner,4.08,.2,cream,true)
    for(const k of [-1,1]){
      f.doors.push([k*portal,-frontDepth,clear,0])
      add(k*(13+outer)/2,y+2.04,-frontDepth,13-outer,4.08,.2,cream,true)
      add(k*portal,y+3.45,-frontDepth,clear,1.26,.2,oak,true)
    }
  }
  for(const [a,b] of [[left,-13],[13,right]])add((a+b)/2,4.3,0,b-a,9,.24,brick,true)
  add(0,3.5,0,span,1.6,.24,cream,true)
  add(0,3.27,.135,4.82,.82,.025,steel)
  add(0,6.55,0,span,4.5,.24,brick,true)
  for(const k of [-1,1]){
    add(1.9*k,1.99,0,1.4,4.42,.2,cream,true)
    add(1.9*k,6.5,0,1.4,4.6,.2,brick,true)
    for(const p of plans){
      const y=p.y,x=7.8*k
      add(x,y+.36,0,10.4,.92,.24,brick,true)
      add(x,y+2.02,0,10.4,2.4,.045,'glass',true)
      add(x,y+(y?3.91:3.66),0,10.4,y?1.38:.88,.24,cream,true)
      p.windows.push([x,0,10.4,0])
      for(let j=0;j<=8;j++)add((2.6+j*1.3)*k,y+2.02,0,.075,2.4,.14,steel)
      for(let j=0;j<5;j++)add(x,y+2.5+j*.16,.19,10.4,.05,.38,stone)
    }
  }
  const leaves=[-1,1].map(k=>({x:k*.6,k,y:1.35,z:.15,w:1.2,h:2.7,d:.095,a:0}))
  // Three quarters of a turn, climbing counterclockwise in plan coordinates.
  const cx=-6,cz=-8,R=3.6,r=1.35,N=24,delta=Math.PI/16
  const polar=(a,d)=>[cx+d*Math.cos(a),cz-d*Math.sin(a)]
  const path=i=>polar(i*delta,(R+r)/2)
  const link={kind:'stairs',id:'helix',connectionId:id+'-helix',name:'Spiral stair'}
  const runs=Array.from({length:N},(_,i)=>[...path(i),...path(i+1),R-r,rise/N])
  g.features.push({...link,x:cx+(R+r)/2,z:cz,to:['1'],flights:[{to:'1',runs}]})
  u.features.push({...link,x:cx,z:cz+(R+r)/2,to:['G']})
  deck(0,-(depth+11.6)/2,width,depth-11.6,rise)
  deck(0,-2.2,26,4.4,rise)
  deck(-11.3,cz,3.4,7.2,rise)
  deck(5.3,cz,15.4,7.2,rise)
  deck(cx+R/2,cz+R/2,R,R,rise)
  // Fill the three deck corners with narrow strips outside the well.
  // walkAt supplies the remaining curved margin, never a lid over the flight.
  for(const k of [-1,1])for(const n of [-1,1]){
    if(k===1&&n===1)continue
    for(let i=1;i<36;i++){
      const w=R-Math.sqrt(R*R-i*i*.01)
      supports.push({x:cx+k*(R-w/2),z:cz+n*(i+.5)*.1,y:rise-.1,w,h:.2,d:.1,a:0})
    }
  }
  const facets=[]
  for(let i=0;i<N;i++){
    const a=i*delta,b=a+delta,m=(a+b)/2,y=(i+1)*rise/N
    const pt=(t,d,h)=>[...polar(t,d),h]
    const edge=t=>R/Math.max(Math.abs(Math.sin(t)),Math.abs(Math.cos(t)))
    facets.push([pt(a,r,y),pt(a,R,y),pt(b,R,y),pt(b,r,y),cream],
      [pt(a,r,y-rise/N),pt(a,R,y-rise/N),pt(a,R,y),pt(a,r,y),stone],
      [pt(a,r,y-.2),pt(b,r,y-.2),pt(b,R,y-.2),pt(a,R,y-.2),stone],
      [pt(a,R,rise),pt(a,edge(a),rise),pt(b,edge(b),rise),pt(b,R,rise),stone])
    const [x,z]=polar(m,(r+R)/2)
    supports.push({...add(x,y-.09,z,R-r,.18,(R+r)*Math.tan(delta/2),null,false,m),step:true})
    for(const [radius,h,color] of [[r,y,steel],[R,y,cream],...(i===N-1?[]:[[R,rise,steel]])]){
      const [a,b]=polar(m,radius),length=2*radius*Math.tan(delta/2)
      if(color===cream)add(a,h+.39,b,.12,1.18,length,cream,true,m)
      else {
        add(a,h+.51,b,.055,1.02,.055,steel,false,m)
        add(a,h+.51,b,.08,1.02,length,null,true,m)
      }
      add(a,h+1.02,b,.09,.08,length,steel,false,m)
    }
  }
  add(cx+R/2,rise+.52,cz,R,1.04,.09,cream,true)
  add(cx,rise+.52,cz+r/2,.09,1.04,r,cream,true)
  // Close access under the ascending flight from the ground hall.
  for(let i=0;i<32;i++){
    const a=(i+.5)*delta,[x,z]=polar(a,i<N?R+.07:r-.07)
    const h=i<N?Math.min(rise-.2,(i+1)*rise/N):rise
    add(x,h/2,z,.12,h,2*(i<N?R+.07:r-.07)*Math.tan(delta/2),stone,true,a)
  }
  add(cx,rise/2-.1,cz+(r+R)/2,.13,rise-.2,R-r,cream,true)
  // Reception desk, oak battens and waiting seats.
  add(1.5,.55,-9.5,5.6,1.1,.85,'#51342b',true)
  add(3.86,.55,-11.15,.88,1.1,2.45,'#51342b',true)
  add(1.5,1.13,-9.5,5.8,.06,1,stone)
  add(-.28,1.43,-9.48,.62,.53,.08,steel)
  for(let n=0;n<19;n++)add(-1.17+n*.297,.57,-9.06,.036,.92,.04,oak)
  add(1.6,1.73,-13.4,7.4,3.46,.2,oak,true)
  for(let i=0;i<4;i++){
    add(-1.14+i*1.83,1.72,-13.28,1.7,3.19,.05,cream)
    for(let j=-6;j<=6;j++)add(-1.14+i*1.83+j*.12,1.72,-13.245,.028,3.19,.03,stone)
  }
  for(const y of [0,rise]){
    // Keep both portal approaches and the desk return clear.
    for(const [x,z] of [[-3.5,-15.7],[10.6,-15.7],[0,-26.6]]){
      seats.push([x,y,z])
      add(x,y+.43,z,2.78,.18,.62,steel,true)
      add(x,y+.76,z-.27,2.78,.48,.1,steel,true)
      for(const k of [-1,1])add(x+k,y+.17,z,.09,.34,.5,steel)
    }
    for(const [x,z] of [[0,-4],[7,-6],[4,-11],[-6,-14],[-9,-2]]){
      lights.push([x,y+3.72,z])
      add(x,y+3.93,z,2.35,.13,.32,steel)
      add(x,y+3.84,z,2.21,.05,.23,LANTERN)
    }
    for(let i=1;i<13;i++){
      const x=-13+i*2
      // No unsupported joint stripes across the helix opening.
      if(y===rise&&Math.abs(x-cx)<R){
        add(x,y+.003,-2.2,.014,.006,4.1,'#978d7d')
        add(x,y+.003,-19.7,.014,.006,15.9,'#978d7d')
      }else add(x,y+.003,-depth/2,.014,.006,depth-.3,'#978d7d')
    }
  }
  // Front gallery specimen island and glazed clutch cabinets.
  add(2,rise+.4,-4,5.2,.8,2.1,oak,true)
  add(2,rise+.84,-4,5.32,.08,2.18,cream)
  for(const y of [0,rise]){
    add(10,y+.42,-8,1.6,.84,4.4,oak,true)
    add(10,y+1.55,-8,1.58,1.42,4.38,'glass',true)
    add(10,y+2.29,-8,1.6,.06,4.4,steel)
    for(const k of [-1,1])for(const n of [-1,1])add(10+k*.78,y+1.55,-8+n*2.17,.04,1.42,.04,steel)
  }
  // Freestanding glazed tables leave a continuous circuit behind the screens.
  // Use the district batch for the casework and specimens, no per-piece draw.
  const clay='#95644a',bone='#e2c79c',charcoal='#393433',umber='#614334'
  for(const y of [0,rise]){
    for(const x of [-4,4]){
      const z=-22.1
      add(x,y+.395,z,3.2,.79,1.54,null,true)
      add(x,y+.7,z,3.2,.18,1.54,oak)
      add(x,y+1.22,z,3.16,.86,1.5,'glass',true)
      for(const k of [-1,1])for(const n of [-1,1]){
        add(x+k*1.51,y+.305,z+n*.68,.065,.61,.065,steel)
        add(x+k*1.565,y+1.22,z+n*.735,.025,.86,.025,steel)
      }
      for(let j=-1;j<=1;j++){
        const a=x+j*.94,h=j===0?.23:.1
        add(a,y+.79+h/2,z,.83,h,.94,cream)
        add(a,y+.8,z+.6,.46,.02,.16,cream)
        const top=y+.79+h
        if(y){
          // Flaked stone tools on presentation pads.
          for(let i=0;i<5;i++){
            const size=1-Math.abs(i-1.5)*.25
            add(a+.028*i,top+.045,z+(i-2)*.111,.42*size,.09,.12,i%2?charcoal:umber,false,.1)
          }
        }else{
          // Irregular fragments in ochre matrix with embedded fossil ridges.
          for(let i=-2;i<=2;i++){
            const height=.22-.045*Math.abs(i)
            add(a+i*.127,top+height/2,z,.133,height,.54-.06*Math.abs(i),i%2?clay:umber)
            add(a+i*.127,top+height+.016,z+i*.02,.074,.032,.29,bone,false,.18)
          }
        }
      }
    }
    for(const x of [-8,0,8]){
      add(x,y+3.87,-22.3,.33,.12,4,steel)
      add(x,y+3.78,-22.3,.25,.06,3.8,LANTERN)
      lights.push([x,y+3.64,-22.3])
    }
  }
  for(const k of [-1,1]){
    // Masol return: fluted cream panels, oak uprights, shallow glass cases.
    for(let i=0;i<4;i++){
      const x=k*(2.8+i*2.45)
      add(x,1.52,-27.55,2.45,3.04,.22,oak,true)
      add(x,1.52,-27.42,2.31,2.89,.045,cream)
      add(x,1.98,-27.38,1.48,1.47,.04,umber)
      add(x,1.98,-27.35,1.37,1.36,.025,bone)
      for(let j=0;j<4;j++)add(x,1.62+j*.19,-27.325,1.12,.14,.018,[stone,clay,umber,cream][(i+j)%4])
      add(x,.43,-26.86,1.38,.86,.89,oak,true)
      add(x,1.14,-26.86,1.36,.56,.87,'glass',true)
      for(let j=-1;j<=1;j++)add(x+j*.33,.95,-26.86,.28,.18,.34,j?umber:stone,false,j*.2)
    }
    // Human Evolution: red ceiling band and glazed, dark-framed landscape bays.
    add(k*6.4,rise+4.15,-22.5,12.8,.12,10.6,'#883b32')
    for(const z of [-20.25,-24.8]){
      const x=k*11.5
      add(x,rise+1.59,z,2.5,3.18,4.28,null,true)
      for(const h of [.32,2.86])add(x,rise+h,z,2.5,.64,4.28,charcoal)
      for(const n of [-1,1])add(x,rise+1.59,z+n*2.06,2.5,1.9,.16,charcoal)
      add(k*10.27,rise+1.59,z,.04,1.9,3.96,'glass')
      add(k*12.65,rise+1.59,z,.1,1.9,3.96,'#91aaa8')
      add(k*11.7,rise+.68,z,2.32,.08,3.96,clay)
      for(let j=-3;j<=3;j++){
        const h=.45+.22*Math.cos(j*2+z)
        add(k*12.49,rise+.72+h/2,z+j*.54,.2,h,.54,'#797652')
      }
      for(const j of [-1,1]){
        add(k*11.91,rise+1.36,z+j*1.27,.09,1.28,.1,umber)
        for(let i=-1;i<=1;i++)add(k*11.9,rise+2.01-.1*Math.abs(i),z+j*1.27+i*.26,.51,.36,.31,'#525f3e')
      }
      add(k*11.4,rise+2.5,z,.22,.06,3.6,LANTERN)
    }
  }
  // The access API takes unrotated rectangles. Subdivide each curved rail
  // into short spans in plan space. Leave the physical oriented boxes intact.
  function contact(p){
    const x=Math.max(-13,p.x-p.w/2),X=Math.min(13,p.x+p.w/2)
    const z=Math.max(-depth,p.z-p.d/2),Z=Math.min(0,p.z+p.d/2)
    return [(x+X)/2,p.y-p.h/2,(z+Z)/2,X-x,p.h,Z-z]
  }
  function obstacle(p){
    if(!p.a)return [contact(p)].filter(row=>row[3]>0&&row[5]>0)
    const n=Math.ceil(p.d/.16),q=p.d/n
    return Array.from({length:n},(_,i)=>{
      const d=(i+.5)*q-p.d/2
      return contact({...p,x:p.x+d*Math.sin(p.a),z:p.z+d*Math.cos(p.a),
        w:Math.abs(p.w*Math.cos(p.a))+Math.abs(q*Math.sin(p.a)),
        d:Math.abs(q*Math.cos(p.a))+Math.abs(p.w*Math.sin(p.a))})
    })
  }
  const fixed=blocks.flatMap(obstacle),access=fixed.concat(leaves.map(p=>p.row=contact({...p,z:0})))
  const opened=fixed.concat(leaves.map(p=>contact({...p,z:0,x:p.k*1.87})))
  const reviewObstacles=()=>leaves.every(p=>p.hit&&p.group)?opened:access
  const intersects=(p,y)=>p.y+p.h/2>y+.23&&p.y-p.h/2<y+1.92
  for(const f of plans)for(const p of blocks){
    if(!intersects(p,f.y)||p.x-p.w/2>=13||p.x+p.w/2<=-13)continue
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[
      Math.max(-13,Math.min(13,p.x+(a*p.w*Math.cos(p.a)+b*p.d*Math.sin(p.a))/2)),
      Math.max(-depth,Math.min(0,p.z+(b*p.d*Math.cos(p.a)-a*p.w*Math.sin(p.a))/2))])
    f.footprints.push({kind:p.h>1?'partition':'furniture',points})
  }
  let terrain,origin,floor,last=0,open=0
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  function tickEntry(X,Z){
    if(!origin)return
    const now=performance.now(),dt=Math.min(.08,(now-last)/1000)
    last=now
    const [x,z]=local(X,Z)
    const goal=Math.abs(x)<2.6&&Math.abs(z-.15)<3.3&&Math.abs(feet())<2.6?1:0
    if(goal===open)return
    open+=Math.max(-dt*3.6,Math.min(dt*3.6,goal-open))
    for(const p of leaves){
      p.x=p.row[0]=p.k*(.6+1.27*open)
      if(p.group)p.group.position.x=p.x
      if(p.hit){
        const [a,b]=world(p.x,p.z)
        p.hit.x=origin.x+a
        p.hit.z=origin.z+b
      }
    }
  }
  function step(x,z){
    const d=Math.hypot(x-cx,z-cz)
    if(d<r||d>R)return
    const t=(Math.atan2(cz-z,x-cx)+2*Math.PI)%(2*Math.PI)
    if(t<N*delta)return (1+Math.floor(t/delta))*rise/N
  }
  function contains(p,x,z){
    const a=x-p.x,b=z-p.z
    return Math.abs(a*Math.cos(p.a)-b*Math.sin(p.a))<p.w/2&&
      Math.abs(a*Math.sin(p.a)+b*Math.cos(p.a))<p.d/2
  }
  return {id,door,entryId:id+'-main',approach:8,tickEntry,wall(){},splitContact:i=>i===front,
    components:lights.map((position,i)=>({id:'light-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:position[1]<rise?'G':'1',control:'always',groupId:id,color:'#fff3db'}})),
    blockedAt(X,Z){
      const [x,z]=local(X,Z),y=feet()
      if(x<left-.2||x>right+.2||z>1||z< -depth-.3)return false
      if(Math.hypot(x-cx,z-cz)<r)return true
      return blocks.some(p=>intersects(p,y)&&contains(p,x,z))||y<2.7&&leaves.some(p=>Math.abs(x-p.x)<=p.w/2+1e-8&&Math.abs(z-p.z)<p.d/2)
    },
    walkAt(X,Z){
      if(floor==null)return
      const [x,z]=local(X,Z)
      if(lane(x,z))return floor+(terrain(X,Z)-floor)*z/apron
      if(!inside(x,z)||Math.hypot(x-cx,z-cz)<r)return
      return floor+(step(x,z)??(feet()>rise/2?rise:0))
    },
    mapAt(X,Z,Y){
      if(floor==null)return
      const [x,z]=local(X,Z)
      if(!inside(x,z)||Math.hypot(x-cx,z-cz)<r)return
      const y=Y+terrain(ox,oz)-floor,h=step(x,z)
      const f=plans[(h??y)>=rise/2?1:0]
      if(Math.abs(y-(h??f.y))>1.75)return
      return {name,plans,id:f.id,x,z,room:h==null?f.rooms[z< -frontDepth?1:0].name:'Spiral stair',
        planAngle:-angle,outline:true,obstacles:access,reviewObstacles}
    },
    interior(b,{ground,store,offset,solid}){
      origin=offset
      terrain=ground
      floor=Math.max(b.base,ground(ox,oz))+.05
      if(!store)return
      for(const p of [...supports,...blocks,...leaves]){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y
        const moving=leaves.includes(p)
        const hit=store.add(solid(offset.x+x,offset.z+z,p.w/2,p.d/2,angle+p.a,
          y-p.h/2,y+p.h/2,'smooth',moving?{noGrip:true,sweepRadius:2}:{noGrip:true,stair:!!p.step}))
        if(moving)p.hit=hit
      }
    },
    drawElevation(b,{i,T,parent,box,quad}){
      if(i!==front)return false
      const base=floor??b.base
      b.doors.push({...door,y:base})
      for(const p of rows){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.d,angle+p.a,p.color)
      }
      const point=([x,z,y])=>{
        const [a,d]=world(x,z)
        return [a,base+y,d]
      }
      for(const [a,h,j,k,t] of facets)quad(point(a),point(h),point(j),point(k),t)
      if(terrain){
        const pt=(x,z)=>{
          const [a,d]=world(x,z)
          return point([x,z,(terrain(a,d)-base)*z/apron+.008])
        }
        for(let j=0;j<6;j++){
          const a=j*apron/6,d=(j+1)*apron/6
          quad(pt(-1.2,a),pt(-1.2,d),pt(1.2,d),pt(1.2,a),j%2?stone:'#b5ae9f')
        }
      }
      const root=new T.Group()
      root.position.set(ox,base,oz)
      root.rotation.y=angle
      parent.add(root)
      const release=terrain&&bindVisitSlab(terrain,parent,[ox,oz,c,s],[[-13,13,0,depth]])
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[{x:0,z:-depth/2,w:width,t:depth,bottom:-.22,top:b.eave-base}])
      const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,14,10)
      const plate=new T.OctahedronGeometry(.5),spike=new T.ConeGeometry(.5,1,10)
      const mats=new Map()
      function mesh(owner,geo,x,y,z,w,h,d,color,turn=0){
        if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial(color==='glass'?
          {color:0xb5d9e7,opacity:.19,transparent:true,depthWrite:false,roughness:.16}:{color,roughness:.81}))
        const m=new T.Mesh(geo,mats.get(color))
        m.position.set(x,y,z)
        m.rotation.z=turn
        m.scale.set(w,h,d)
        m.userData.glass=color==='glass'
        owner.add(m)
        return m
      }
      const labels=[]
      function label(text,x,y,z,w,h){
        const canvas=document.createElement('canvas')
        canvas.width=768
        canvas.height=128
        const ctx=canvas.getContext('2d')
        ctx.fillStyle='#334840'
        ctx.fillRect(0,0,768,128)
        ctx.fillStyle='#fff2cd'
        ctx.textAlign='center'
        ctx.font='bold 50px sans-serif'
        ctx.fillText(text,384,82,728)
        const map=new T.CanvasTexture(canvas)
        map.colorSpace=T.SRGBColorSpace
        labels.push(map)
        const mat=new T.MeshStandardMaterial({map})
        mats.set(text,mat)
        mesh(root,cube,x,y,z,w,h,.035,text)
      }
      label('NATURAL HISTORY MUSEUM',0,3.27,.16,4.8,.8)
      label('RECEPTION',1.5,.61,-9.01,1.83,.305)
      label('MASOL  ·  REDEFINING THE PAST',0,2.52,-16.87,4.58,.76)
      label('HUMAN EVOLUTION',0,rise+2.52,-16.87,4.58,.76)
      label('FOSSIL REMAINS',-4,.73,-21.21,1.74,.15)
      label('EARLY STONE TOOLS',-4,rise+.73,-21.21,1.74,.15)
      // Small interpretive figures behind case glass. No interactive actors.
      for(const k of [-1,1])for(const z of [-20.25,-24.8]){
        const x=k*11.26,y=rise+.72,lean=z===-20.25?.16:.035
        const cast='#85543b'
        mesh(root,ball,x,y+.99,z,.35,.67,.43,cast,k*lean)
        mesh(root,ball,x-k*lean,y+1.411,z,.25,.31,.26,umber)
        for(const n of [-1,1]){
          mesh(root,ball,x,y+.38,z+n*.12,.17,.785,.174,cast,n*.13)
          mesh(root,ball,x-k*.1,y+.94,z+n*.229,.133,.64,.13,cast,-k*.32)
        }
      }
      label('STEGOSAURUS',2,rise+.47,-2.92,1.9,.32)
      cube.addEventListener('dispose',function clean(){
        cube.removeEventListener('dispose',clean)
        covers.delete(root)
        release?.()
        for(const map of labels)map.dispose()
        for(const mat of mats.values())mat.dispose()
        for(const geo of [ball,plate,spike])geo.dispose()
        for(const p of leaves)if(p.group?.parent===root)p.group=null
      })
      for(const p of panes)mesh(root,cube,p.x,p.y,p.z,p.w,p.h,p.d,'glass')
      for(const p of leaves){
        const group=p.group=new T.Group()
        root.add(group)
        group.position.set(p.x,0,p.z)
        mesh(group,cube,0,1.35,0,1.2,2.7,.03,'glass')
        for(const k of [-1,1])mesh(group,cube,k*.58,1.35,0,.04,2.7,.068,steel)
        for(const y of [.08,2.62])mesh(group,cube,0,y,0,1.2,.16,.068,steel)
        mesh(group,cube,-p.k*.49,1.21,0,.05,.58,.095,steel)
      }
      // Stegosaurus study. Offset dorsal rows, low beak and paired tail spines.
      const skin='#898247',rust='#7f422b'
      const body=(geo,x,y,z,w,h,d,t=skin,a=0)=>mesh(root,geo,2+x,rise+.88+y,-4+z,w,h,d,t,a)
      body(ball,0,.1,0,4.96,.26,1.87,'#c9b08b')
      body(ball,-.25,1.02,0,2.18,1.14,.91,skin,.15)
      body(ball,-1.33,.78,0,1.04,.46,.41,skin,.39)
      body(ball,-1.89,.56,0,.56,.31,.33)
      body(ball,-2.13,.51,0,.23,.17,.26,'#564029')
      body(spike,1.33,.94,0,.67,2.17,.63,skin,-1.69)
      for(const k of [-1,1]){
        body(ball,-1.93,.6,k*.151,.056,.056,.03,steel)
        for(const x of [-.92,.21]){
          body(ball,x,x<0?.57:.69,k*.29,x<0?.29:.46,x<0?.79:1.02,.33)
          body(ball,x-.05,.27,k*.29,.34,.18,.31,'#71673b')
        }
        for(const x of [1.89,2.15])body(spike,x,.88,k*.23,.12,.58,.12,cream,-.32).rotation.x=k*1.12
      }
      for(let j=0;j<14;j++){
        const x=-1.49+j*.237,h=1-.53*Math.abs(x+.14)
        body(plate,x,1.03+.67*h+(x>0?.04:0),j%2?.12:-.12,.46,.24+.72*h,.13,rust,-x*.29)
      }
      for(const y of [0,rise])for(let j=0;j<3;j++){
        const z=-9.35+j*1.35
        mesh(root,ball,10,y+.93,z,1.39,.21,1.23,'#96744a')
        for(let n=0;n<6;n++){
          const a=n*Math.PI/3
          mesh(root,ball,10+.38*Math.cos(a),y+1.17,z+.36*Math.sin(a),.26,.4,.27,
            y?cream:'#a19a87',.37*Math.cos(a))
        }
      }
      if(origin)for(const [x,y,z] of seats){
        const [a,d]=world(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(angle).setPosition(a,base+y,d),origin)
      }
      for(const j of [0,2,5,6,11,14]){
        const lamp=new T.PointLight(0xfff1d8,29,12,2)
        lamp.position.set(...lights[j])
        root.add(lamp)
      }
      return true
    }}
}
