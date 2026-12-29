// map-ref: Q60741123-court
// McMurtry, 355 Roth Way. Partial public route, 2026-12-28.
// https://maps.stanford.edu/ada/pdf/ADAMAP07-090.pdf p1 garage / court / Cantor
// https://maps.stanford.edu/ada/building-ada.cfm?FACIL_ID=07-090
// https://library.stanford.edu/library-accessibility Bowes on 2, passenger lift.
// https://dsrny.com/project/mcmurtry-art-and-art-history-building
// 2015 project, westward court, reflected library glazing and open central void.
// https://peregrine-nation.com/2016/05/18/stanford-art-buildings/
// DSCF0985 east apron, 1052 opposed stairs, 1060 flight, 1044 side recess.
// OSM r8530450 v2 outer 493811441, inner 616870189. No tagged outer door.
// OpenFreeMap 20261220 merged polygon 31263520, footway local (53,46.8)
// to (-4.5,44.3). Overture 20261216 0a5f5fe6-ad78-44b0-8ee7-171bdf1781c6
// no parts, one hole, ML 8.70 m not surveyed. Preserve both rings.
// No dimensioned floor sheet found. Estimated stair registration, rises,
// widths, alcove, colours, furniture, lights, grades and roof height.
// Bowes F2, landing to desk and oculus seating only. Other stair, lift,
// studios, stacks, B and 3 excluded. Door mechanism and fit-out estimated.
// https://news.stanford.edu/stories/2016/06/stroll-bowes-art-architecture-library
// https://library.stanford.edu/libraries/bowes-art-architecture-library
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../benches.js'
import {G} from '../../core.js'
const id='Q60741123',name='McMurtry Building',H=5.12
const oak='#ac754c',gold='#d5a556',steel='#423e3b',tile='#c5bcb0',white='#eee7d7'
export function apply(data,frame,key,i,j){
  if(i!==2631||j!==6352)return
  const [X,Z]=frame.position(37.43299274,-122.17188478)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)continue
    if(b.rim?.length!==2||Math.hypot(b.x-X,b.z-Z)>65)continue
    const [outer,hole]=b.rim
    const k=outer.findIndex(([x,z])=>Math.hypot(x-X,z-Z)<1.2)
    if(k<0)continue
    const [u,v]=outer[k],[a,d]=outer[(k+1)%outer.length]
    if(Math.abs(a-u-41.25)>1.2||Math.abs(d-v-10.9)>1.2)continue
    const yaw=Math.atan2(v-d,a-u),c=Math.cos(yaw),s=Math.sin(yaw)
    const world=(x,z)=>[u+c*x+s*z,v-s*x+c*z]
    const local=(x,z)=>[(x-u)*c-(z-v)*s,(x-u)*s+(z-v)*c]
    const [r,h]=b.rim.map(r=>r.map(p=>local(...p)))
    const has=(r,x,z)=>r.some(([a,b])=>Math.hypot(a-x,b-z)<1.1)
    if(!has(r,49.2,56.6)||!has(r,8.4,78.2)||!has(h,18.5,36.8)||!has(h,29.6,41.7))continue
    const east=(k+2)%r.length,west=(k+12)%r.length
    if(r.length!==14||!has([r[west]],5.2,53.1))continue
    if(!has(h,21.68,32.03)||!has(h,26.27,30.82))continue
    const art=court(world,local,yaw,r,h,east,west)
    Object.assign(b,handmade,{name,kind:'university',campusArt:art,anchor:art.door,
      height:15.4,levels:3,shape:'flat',pitched:false,unknown:false,colour:gold,tile:'#948778'})
    return
  }
}
function court(world,local,yaw,r,h,east,west){
  const edge=(i,z)=>{
    const [x,a]=r[i],[u,b]=r[(i+1)%r.length]
    return x+(u-x)*(z-a)/(b-a)
  }
  function entrance(i,z,primary){
    const [x,b]=world(edge(i,z),z)
    return {x,z:b,normal:yaw+(primary?Math.PI/2:-Math.PI/2),primary,length:7,thresholdDepth:0}
  }
  const door=entrance(east,46.55,true),back=entrance(west,44.65,false)
  const blocks=[],boxes=[],windows=[],benches=[],lamps=[[35,46],[14,47],[12.5,31]]
  const add=(x,z,y,w,t,height,color,solid=true,spin=0)=>{
    const p={x,z,y,w,t,height,color,spin}
    ;(color==='glass'?windows:boxes).push(p)
    if(solid)blocks.push(p)
  }
  function line([x,z],[a,b],y,height,t,color,solid=true){
    add((x+a)/2,(z+b)/2,y,Math.hypot(a-x,b-z),t,height,color,solid,Math.atan2(z-b,a-x))
  }
  const A=11,B=14.2,foot=42,top=30.8,L=17.3
  const stair=(x,z)=>x>=A&&x<=B&&z>=top&&z<=foot
  const landing=(x,z)=>x>=A&&x<=L&&z>=27&&z<=(x<=B?top:31.8)
  function step(z){
    const d=foot-z
    return .16*(d<4.8?1+Math.floor(d/.3):d<6.4?16:Math.min(32,17+Math.floor((d-6.4)/.3)))
  }
  // Follow the surveyed north glazing, keeping the slab hole untouched.
  const north=h.reduce((a,b)=>b[1]<a[1]?b:a)
  const corner=h.find(([x,z])=>Math.hypot(x-21.68,z-32.03)<1.1)
  const library=[[L,27],[north[0],27],north,corner,[L,31.8]]
  const onTwo=()=>offset&&G.player?.pos?.y>floor+offset.y+H/2
  function level(x,z,upperFloor=onTwo()){
    if(upperFloor&&inside(x,z,library))return H
    if(stair(x,z))return step(z)
    if(landing(x,z))return H
    if(z>=42&&z<=49&&x>=-4.5&&x<=53)return 0
    if(x>=7&&x<=40&&z>=27&&z<=53&&!(x>=A&&x<=B&&z<foot)&&!(x>B&&x<=L&&z<=31.8))return 0
  }
  const hall=[[7,27],[A,27],[A,foot],[B,foot],[B,31.8],[L,31.8],[L,27],[40,27],
    [40,42],[edge(east,42),42],[edge(east,49),49],[40,49],[40,53],[7,53],
    [7,49],[edge(west,49),49],[edge(west,42),42],[7,42]]
  const upper=[[A,27],[L,27],[L,31.8],[B,31.8],[B,top],[A,top]]
  function room(name,ring,kind='hall'){
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),x=Math.min(...xs),z=Math.min(...zs)
    return {name,x,z,w:Math.max(...xs)-x,d:Math.max(...zs)-z,kind,visitRings:[ring]}
  }
  const flight=room('West stair',[[A,top],[B,top],[B,foot],[A,foot]],'stairs')
  const source='https://maps.stanford.edu/ada/pdf/ADAMAP07-090.pdf'
  const plans=[hall,upper].map((ring,i)=>({
    id:String(i+1),floorLabel:'F'+(i+1),building:id,y:i*H,revision:2,estimated:true,partial:true,source,
    rooms:[room(i?'Bowes Library approach':'Courtyard',ring),flight],
    doors:[[12.6,i?top:foot,B-A,0]],features:[{kind:'stairs',id:id+'-west',connectionId:id+'-west',
      name:'West stair',x:12.6,z:i?top:foot,to:[i?'1':'2']}],windows:[],furniture:[],footprints:[]
  }))
  plans[1].rooms.push(room('Bowes Art & Architecture Library',library))
  plans[1].doors.push([L,29.4,0,2.2])
  plans[1].features.push({kind:'service',name:'Circulation and reference',x:19.6,z:28.8,to:[]})
  const exits=[]
  for(const i of [east,west]){
    const a=r[i],b=r[(i+1)%r.length],point=z=>[edge(i,z),z]
    const lo=a[1]<b[1]?a:b,hi=lo===a?b:a
    for(const [p,q] of [[lo,point(42)],[point(49),hi]]){
      line(p,q,2.4,4.8,.28,i===east?oak:gold)
      line(p,q,5.1,.6,.36,steel)
    }
    line(point(42),point(49),5.1,.6,.36,steel)
    line(lo,hi,10.4,10,.28,i===east?oak:gold)
    for(let z=lo[1]+.5;z<hi[1]-.5;z+=1.1)add(edge(i,z),z,10.4,.34,.024,10,steel,false)
    const z=i===east?46.55:44.65,x=edge(i,z),entryId=id+(i===east?'-cantor':'-garage')
    exits.push({...(i===east?door:back),id:entryId})
    plans[0].doors.push([edge(i,45.5),45.5,0,7])
    plans[0].features.push({id:entryId,kind:'exit',name:i===east?'Cantor path':'Garage path',publicEntry:true,outdoors:true,x,z,to:[]})
    const stop=i===east?40:7
    for(const t of [42,49])line(point(t),[stop,t],2.4,4.8,.15,oak)
  }
  // One deck from the east footway across the open court to the garage side.
  add(23.5,40,-.27,33,26,.54,tile)
  add(5,45.5,-.27,4,7,.54,tile)
  add(44.5,45.5,-.27,9,7,.54,tile)
  for(const x of [5,44.5])add(x,45.5,4.9,x===5?4:9,7,.2,oak)
  // Blend only the exposed ends of the footway into the streamed ground.
  const ramps=[[-4.5,3],[49,53]]
  function paving(x,z){
    const t=Math.max(0,(3-x)/7.5,(x-49)/4)
    return t&&terrain?floor+(terrain(...world(x,z))+.025-floor)*t:floor
  }
  for(let x=8;x<40;x++)add(x,40,.002,.012,26,.004,'#9c9488',false)
  for(let z=28;z<53;z++)add(23.5,z,.002,33,.012,.004,'#9c9488',false)
  for(const x of [7,40]){
    for(const [a,b] of [[27,42],[49,53]])add(x,(a+b)/2,2.4,.18,b-a,4.8,x===40?oak:gold)
  }
  // Recessed glazed frontage. Clear behind the panes to the return walls.
  for(const z of [27,53]){
    const x=z===27?L:7
    add((x+40)/2,z,2.4,40-x,.05,4.8,'glass')
    for(let j=x;j<40;j+=1.55)add(j,z,2.4,.075,.14,4.8,steel)
    add((x+40)/2,z,3.4,40-x,.15,.1,steel,false)
    add((x+40)/2,z+(z===27?-2:2),-.12,40-x,4,.24,white,false)
  }
  add(12.15,27,2.4,10.3,.2,4.8,gold)
  for(const [x,z] of [[26,50.5],[31,50.5],[34,36]]){
    benches.push([x,z])
    add(x,z,.21,2.6,.68,.42,oak)
    for(let i=-3;i<=3;i++)add(x,z+i*.09,.437,2.6,.08,.034,'#cb935b',false)
    plans[0].furniture.push([x,z,2.6,.68])
  }
  // 16 + 16 risers around a 1.6 m rest. Full slot above both runs.
  for(let n=0;n<33;n++){
    const depth=n===16?1.6:.3
    const z=n===16?36.4:foot-.15-.3*n-(n>16?1.3:0)
    const y=step(z)
    add(12.6,z,y/2,3.2,depth,y,n===16?tile:'#72685e')
    add(12.6,z+depth/2-.026,y+.002,3.14,.05,.004,white,false)
    for(const x of [A,B]){
      add(x,z,y/2+.51,.1,depth,y+1.02,x===A?gold:oak)
      add(x,z,y+1.04,.15,depth,.07,steel,false)
    }
  }
  add(12.6,28.9,H/2,3.2,3.8,H,oak)
  add(15.75,29.4,H/2,3.1,4.8,H,oak)
  add(A,28.9,H+1.5,.12,3.8,3,gold)
  add(14.15,27,H+1.55,6.3,.16,3.1,steel)
  add(15.75,31.8,H+.54,3.1,.06,1.08,'glass')
  add(15.75,31.8,H+1.1,3.1,.1,.06,steel)
  const leaves=[],track=L+.15
  const slide=(sign,t)=>29.4+sign*(.55+1.15*t)
  for(const sign of [-1,1]){
    add(L,29.4+sign*1.75,H+1.55,.05,1.3,3.1,'glass')
    add(L,29.4+sign*1.14,H+1.55,.12,.08,3.1,steel)
    const z=slide(sign,0)
    leaves.push({sign,z,rect:[track,H,z,.07,2.46,1.1]})
  }
  add(L,29.4,H+2.54,.2,2.2,.16,steel)
  add(L,29.4,H+2.86,.05,2.2,.48,'glass')
  add(L,29.4,H+3.65,.14,4.8,1.1,white)
  // North side of the court. Existing floor and glazed oculus edge
  // supply floor contact and the southeast wall, including the return.
  for(const i of [0,1,3])line(library[i],library[i+1],H+2.1,4.2,.12,i===3?'glass':oak)
  const fittings=[]
  for(const sign of [-1,1]){
    fittings.push([L,H,29.4+sign*1.75,.05,3.1,1.3])
    fittings.push([L,H,29.4+sign*1.14,.12,3.1,.08])
  }
  function fit(x,z,y,w,t,height,color){
    add(x,z,H+y,w,t,height,color)
    fittings.push([x,H+y-height/2,z,w,height,t])
  }
  fit(19.65,27.72,.46,2.64,.8,.92,oak)
  fit(19.65,27.72,.96,2.76,.9,.08,white)
  plans[1].furniture.push([19.65,27.72,2.76,.9])
  add(19.2,27.7,H+1.1,.07,.08,.2,steel,false)
  add(19.2,27.7,H+1.36,.56,.06,.34,steel,false)
  for(let i=0;i<4;i++)add(20.24,27.74,H+1.03+i*.06,.42,.32,.06,i%2?gold:steel,false)
  const lounge=[]
  for(const [x,w,color] of [[22.45,1.62,'#367e81'],[24.96,1.62,'#45638b']]){
    const z=27.66,t=.78,y=.46
    lounge.push({x,z,w,t,y})
    fit(x,z,.16,w-.16,t-.12,.32,steel)
    fit(x,z,.39,w,t,.14,color)
    fit(x,z-.32,.68,w,.14,.44,color)
    plans[1].furniture.push([x,z,w,t])
  }
  fit(23.7,27.72,.24,.14,.14,.48,steel)
  fit(23.7,27.72,.51,.58,.58,.06,oak)
  plans[1].furniture.push([23.7,27.72,.58,.58])
  lamps.push([19.8,29.3],[24,29.4])
  add(14.15,29.4,H+3.25,6.3,4.8,.3,white)
  // The original roof hole remains open. Build the glazed library edges
  // above court instead of running full-height walls down through the path.
  for(let i=0;i<h.length;i++){
    const a=h[i],b=h[(i+1)%h.length]
    line(a,b,H-.22,.44,.14,oak)
    line(a,b,H+2.1,4.2,.06,'glass')
    line(a,b,H+4.47,.54,.2,white)
    line(a,b,H+5.3,1.12,.06,'glass')
    line(a,b,H+5.88,.06,.12,steel)
    const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.6)
    for(let j=0;j<count;j++)add(a[0]+(b[0]-a[0])*j/count,a[1]+(b[1]-a[1])*j/count,H+2.1,.07,.07,4.2,steel,false)
  }
  let floor,terrain,offset
  const obstacles=benches.map(([x,z])=>[x,0,z,2.6,.454,.68])
  obstacles.push(...fittings,...leaves.map(p=>p.rect))
  const reviewObstacles=()=>leaves.every(p=>p.node&&p.hit)
    ?obstacles.slice(0,-2).concat(leaves.map(p=>[track,H,slide(p.sign,1),.07,2.46,1.1]))
    :obstacles
  let travel=0
  function sync(p){
    p.rect[2]=p.z=slide(p.sign,travel)
    if(p.node)p.node.position.z=p.z
    if(p.hit){
      const [x,z]=world(track,p.z)
      p.hit.x=x+offset.x
      p.hit.z=z+offset.z
    }
  }
  const stairSlot=(x,z)=>x>=A&&x<=B&&z>=27&&z<=foot||x>B&&x<=L&&z>=27&&z<=31.8
  function inside(x,z,ring){
    let yes=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[c,d]=ring[j]
      if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))yes=!yes
    }
    return yes
  }
  function contains(p,x,z){
    const a=x-p.x,b=z-p.z,c=Math.cos(p.spin),s=Math.sin(p.spin)
    return Math.abs(a*c-b*s)<p.w/2&&Math.abs(a*s+b*c)<p.t/2
  }
  const art={id,door,entryId:id+'-cantor',approach:5,pitch:-.07,wall(){},
    innerRingArt:{splitContact:()=>true,drawElevation:()=>true},
    splitContact:i=>i===east||i===west,
    components:[...windows.map((_,i)=>({id:'glass-'+i,glass:true,lightSource:false})),
      ...leaves.map(p=>({id:'bowes-'+p.sign,glass:true,lightSource:false})),
      ...lamps.map(([x,z],i)=>({id:'light-'+i,glass:false,lightSource:true,
        light:{kind:'lamp',position:[x,i>2?H+3.98:i===2?H+2.9:4.5,z],floorId:i>=2?'2':'1',control:'always',groupId:id}}))],
    tickEntry(px,pz){
      const [x,z]=local(px,pz)
      const open=onTwo()&&Math.abs(x-track)<3.1&&Math.abs(z-29.4)<2.35
      travel=Math.min(1,Math.max(0,travel+Math.min(.08,G.time.dt||0)*(open?3:-1.7)))
      for(const p of leaves)sync(p)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz),y=level(x,z)
      if(y!=null)return y===0?paving(x,z):floor+y
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(x< -5||x>54||z<0||z>80)return false
      const y=level(x,z)
      if(y==null)return inside(x,z,r)
      if(y===H&&Math.abs(x-track)<.035&&leaves.some(p=>Math.abs(p.z-z)<.55))return true
      return blocks.some(p=>p.y+p.height/2>y+.08&&p.y-p.height/2<y+1.95&&contains(p,x,z))
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),v=level(x,z,y+terrain(door.x,door.z)-floor>H/2)
      if(v==null||!inside(x,z,r)||Math.abs(y+terrain(door.x,door.z)-floor-v)>2)return
      const plan=plans[v>H/2?1:0]
      return {id:plan.id,name,x,z,room:plan.rooms[stair(x,z)?1:v===H&&inside(x,z,library)?2:0].name,plans,obstacles,reviewObstacles,outline:true,planAngle:-yaw}
    },
    interior(b,kit){
      terrain=kit.ground;floor=b.base+.1;offset=kit.offset
      if(!kit.store||!offset)return
      for(const p of blocks){
        const [x,z]=world(p.x,p.z),y=floor+p.y+offset.y
        kit.store.add(kit.solid(x+offset.x,z+offset.z,p.w/2,p.t/2,yaw+p.spin,
          y-p.height/2,y+p.height/2,'smooth',{noGrip:true}))
      }
      for(const p of leaves){
        const [x,z]=world(track,p.z)
        p.hit=kit.store.add(kit.solid(x+offset.x,z+offset.z,.035,.55,yaw,
          floor+offset.y+H,floor+offset.y+H+2.46,'smooth',{noGrip:true,sweepRadius:2}))
      }
      for(const [a,b] of ramps){
        const [x,z]=world((a+b)/2,45.5)
        kit.store.add(kit.solid(x+offset.x,z+offset.z,(b-a)/2,3.5,yaw,floor+offset.y-2,floor+offset.y+1,'smooth',
          {noGrip:true,sampleTop:(u,v)=>offset.y+paving(...local(u-offset.x,v-offset.z))}))
      }
      const [x,z]=world(23.5,40)
      kit.store.add(kit.solid(x+offset.x,z+offset.z,16.5,13,yaw,floor+offset.y+H-.44,floor+offset.y+H,'smooth',
        {noGrip:true,footprint:(a,b)=>{
          const [u,v]=local(a-offset.x,b-offset.z)
          return !stairSlot(u,v)&&!inside(u,v,h)
        }}))
    },
    drawElevation(b,{i,T,parent,box,tri,quad}){
      if(i===west)return true
      if(i!==east)return false
      const base=b.base+.1
      const point=(x,z)=>{
        const [u,v]=world(x,z)
        const t=Math.max(0,(3-x)/7.5,(x-49)/4)
        return [u,terrain?base+t*(terrain(u,v)+.025-base):base,v]
      }
      for(const [a,b] of ramps)for(let j=0;j<8;j++)for(let k=42;k<49;k++){
        const x=a+(b-a)*j/8,u=a+(b-a)*(j+1)/8
        quad(point(x,k),point(x,k+1),point(u,k+1),point(u,k),j%2?tile:'#c9c1b7')
      }
      for(const e of exits)b.doors.push({...e,y:base})
      for(const p of boxes){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.height,p.t,yaw+p.spin,p.color)
      }
      const ceiling=[[7,27],[A,27],[A,foot],[B,foot],[B,31.8],[L,31.8],[L,27],[40,27],[40,53],[7,53]]
      const vec=r=>r.map(([x,z])=>new T.Vector2(x,z))
      const vertices=[...ceiling,...h].map(([x,z])=>world(x,z))
      for(const face of T.ShapeUtils.triangulateShape(vec(ceiling),[vec(h)])){
        for(const y of [H-.44,H]){
          const pts=face.map(k=>[vertices[k][0],base+y,vertices[k][1]])
          tri(pts[0],pts[1],pts[2],y===H?tile:oak)
          tri(pts[2],pts[1],pts[0],y===H?tile:oak)
        }
      }
      const lid=library.map(([x,z])=>{
        const [a,b]=world(x,z)
        return [a,base+H+4.2,b]
      })
      for(const [a,b,c] of T.ShapeUtils.triangulateShape(vec(library),[])){
        tri(lid[a],lid[b],lid[c],white)
        tri(lid[c],lid[b],lid[a],white)
      }
      const root=new T.Group(),[x,z]=world(0,0)
      root.position.set(x,base,z);root.rotation.y=yaw;parent.add(root)
      const geo=new T.BoxGeometry(),glass=new T.MeshPhongMaterial({color:0xb7d4df,transparent:true,opacity:.28,depthWrite:false}),
        glow=new T.MeshBasicMaterial({color:0xffedc9})
      function mesh(x,y,z,w,t,height,mat,spin=0){
        const m=new T.Mesh(geo,mat)
        m.scale.set(w,height,t);m.position.set(x,y,z);m.rotation.y=spin
        m.userData.glass=mat===glass;m.userData.lightSource=mat===glow;root.add(m)
      }
      for(const p of windows)mesh(p.x,p.y,p.z,p.w,p.t,p.height,glass,p.spin)
      const metal=new T.MeshStandardMaterial({color:steel})
      for(const p of leaves){
        const g=p.node=new T.Group()
        root.add(g)
        g.position.set(track,H,p.z)
        for(const [y,z,w,t,h,mat] of [[1.23,0,.025,1.02,2.3,glass],
          [.04,0,.07,1.1,.08,metal],[2.42,0,.07,1.1,.08,metal],
          [1.23,-.53,.07,.04,2.3,metal],[1.23,.53,.07,.04,2.3,metal],
          [1.06,0,.04,1.02,.045,metal]]){
          const part=new T.Mesh(geo,mat)
          part.position.set(0,y,z)
          part.scale.set(w,h,t)
          part.userData.glass=mat===glass
          part.userData.lightSource=false
          g.add(part)
        }
      }
      lamps.forEach(([x,z],j)=>{
        const y=j>2?H+3.98:j===2?H+2.9:4.5
        mesh(x,y+.1,z,1,.18,.08,glow)
        const light=new T.PointLight(0xffedc9,52,12,2)
        light.position.set(x,y,z);root.add(light)
      })
      if(offset)for(const [x,z] of benches){
        const [a,b]=world(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(yaw+Math.PI).scale(new T.Vector3(2.6/2.78,.454/.52,1)).setPosition(a,base,b),offset)
      }
      if(offset)for(const seat of lounge){
        const [a,b]=world(seat.x,seat.z)
        addBench(parent,new T.Matrix4().makeRotationY(yaw)
          .scale(new T.Vector3(seat.w/2.78,seat.y/.52,1)).setPosition(a,base+H,b),offset,
          {get inside(){
            const p=G.player?.pos
            if(!p||Math.abs(p.y-offset.y-base-H)>.6)return false
            const [x,z]=local(p.x-offset.x,p.z-offset.z)
            return inside(x,z,library)&&Math.abs(x-seat.x)<seat.w/2&&z>=seat.z-.1&&z<seat.z+1.5
          }})
      }
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[{x:12.5,z:40,w:10,t:26,bottom:0,top:15.3},{x:35,z:40,w:10,t:26,bottom:0,top:15.3},
        {x:24,z:29,w:13,t:3,bottom:0,top:15.3},
        {x:19.45,z:29.4,w:4.3,t:4.8,bottom:0,top:H+4.2},{x:24,z:50,w:13,t:5,bottom:0,top:15.3}])
      const unbind=bindVisitSlab(terrain,parent,[x,z,Math.cos(yaw),Math.sin(yaw)],[[7,40,-53,-27],[-4.5,53,-49,-42]])
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release);covers.delete(root);unbind?.()
        geo.dispose();glass.dispose();glow.dispose();metal.dispose()
      })
      return true
    }}
  return art
}
