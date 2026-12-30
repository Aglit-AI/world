// map-ref: q726781-orangerie-rdc. 2026-12-28. Ground-floor excerpt.
// © OpenStreetMap contributors ODbL way 54188996, node 9812246013.
// OpenFreeMap 20261220_080001_pt 14/8297/5636. Distances fitted to the 101 m shell.
// https://www.musee-orangerie.fr/sites/default/files/2024-05/Plan_Guide_Orangerie_FR_EN_Mai_2024_3.pdf#page=2
// https://art-now-and-then.blogspot.com/2016/02/musee-de-lorangerie-paris.html (upper plan)
// https://locations.filmfrance.net/sites/default/files/styles/colorbox_location_photo_zoomed/public/photos/musee-de-lorangerie-loby-152255/dsc07545.jpg?itok=RDh3VgaD
// https://locations.filmfrance.net/sites/default/files/styles/colorbox_location_photo_zoomed/public/photos/musee-de-lorangerie-loby-152255/dsc07552.jpg?itok=DZQ96zTD
// https://cdn.essentiels.bnf.fr/media/images/cache/crop/rc/i5SRnwdm/uploads/media/image/20240621084046000000_15_2011_12_musee_de_lorangerie.jpg
// https://cdn.mediatheque.epmoo.fr/link/3c9igq/svr1bbrq0b6u2cg.jpg
// Vestibule, paired passages and bench layout fitted. Rakes, mechanism,
// glazing, lights and finishes estimated. No lower-floor route claimed.
import {handmade} from '../handmade.js'
import {G,emit,on} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q726781',name='Musée de l’Orangerie',signs=[-1,1]
const angle=Math.atan2(-2,-1),c=Math.cos(angle),s=Math.sin(angle)
const stone='#d7c7ab',white='#f6f2e8',iron='#565d60',glass='glass'
export function apply(data,frame,key,i,j){
  if(i!==8297||j!==5636)return
  const [cx,cz]=frame.position(48.8639691,2.3220464)
  const world=(x,z)=>[cx+c*x+s*z,cz-s*x+c*z]
  const local=(x,z)=>[c*(x-cx)-s*(z-cz),s*(x-cx)+c*(z-cz)]
  const candidates=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.length||Math.hypot(b.x-cx,b.z-cz)>110)continue
    const rim=b.rim[0].map(p=>local(...p))
    if(![[7.77,0],[-7.16,0],[-7.34,-100.5],[7.42,-100.86]].every(
      ([a,d])=>rim.some(([x,z])=>Math.hypot(x-a,z-d)<1.55)))continue
    if(b.protected||b.authored||b.campusArt||b.model||b.profile||b.part||b.lift||
       b.residence||b.tiered||b.rim.length!==1)return
    candidates.push({b,rim})
  }
  if(candidates.length!==1)return
  const [{b,rim}]=candidates,art=museum(world,local,rim)
  if(!art)return
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:10.8,
    shape:'flat',pitched:false,unknown:false,colour:stone,tile:'#8c9090',fittings:[]})
}
function museum(world,local,rim){
  const [cx0,cz0]=world(0,0)
  const track=-.34,[dx,dz]=world(0,track)
  const door={x:dx,z:dz,length:2.16,normal:angle,primary:true}
  const pieces=[],panes=[],blocks=[],rooms=[],features=[],doors=[],lights=[],seats=[],paint=[]
  const plan={building:id,id:'G',floorLabel:'RDC',revision:3,y:0,estimated:true,excerpt:true,
    source:'https://www.musee-orangerie.fr/sites/default/files/2025-07/Plan_Guide_Orangerie_FR_EN_Mai_2024_1%20(7).pdf#page=2',
    trainingEligible:false,mapOrigin:'generated-collision',rooms,doors,features,
    footprints:[],furniture:[],windows:[],stairs:[],lifts:[]}
  const plans=[plan],obstacles=[]
  const front=i=>Math.min(rim[i][1],rim[(i+1)%rim.length][1])> -2
  const south=i=>Math.min(rim[i][0],rim[(i+1)%rim.length][0])>6.8&&!front(i)
  const owner=rim.findIndex((_,i)=>front(i))
  if(owner<0)return
  const corners=[-7.8,7.8].flatMap(x=>[world(x,0),world(x,-101)])
  const X=corners.map(p=>p[0]),Z=corners.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...X),maxX:Math.max(...X),minZ:Math.min(...Z),maxZ:Math.max(...Z)}
  function fill(x,a,w,b,title=''){
    rooms.push({id:'rdc-'+rooms.length,x:x-w/2,z:-b,w,d:b-a,kind:'hall',name:title})
  }
  function locate(x,d){
    return rooms.find(r=>{
      if(x<r.x||x>r.x+r.w||d< -r.z-r.d-.0001||d> -r.z+.0001)return false
      if(!r.visitRings)return true
      const loop=r.visitRings[0]
      let inside=false
      for(let i=0,j=loop.length-1;i<loop.length;j=i++){
        const [a,b]=loop[i],[u,v]=loop[j]
        if((b> -d)!==(v> -d)&&x<a+(u-a)*(-d-b)/(v-b))inside=!inside
      }
      return inside
    })
  }
  function add(x,d,y,w,h,t,color,solid=false,yaw=0){
    const p={x,z:-d,y,w,h,t,color,yaw}
    if(color===glass)panes.push(p)
    else pieces.push(p)
    if(solid)blocks.push(p)
    return p
  }
  function segment([x,d],[u,v],top=5.6,depth=.18,color=white){
    const w=Math.hypot(u-x,v-d)
    add((x+u)/2,(d+v)/2,top/2,w,top,depth,color,true,Math.atan2(v-d,u-x))
  }
  const gap=(x,d,w)=>doors.push([x,-d,w,0])
  gap(0,-track,door.length)
  features.push({id:'concorde',kind:'exit',outdoors:true,publicEntry:true,to:[],name,x:0,z:track})
  fill(0,-track,13.6,34,'Accueil')
  fill(0,34,3.4,47,'Accès aux Nymphéas')
  // https://www.musee-orangerie.fr/en/visit-orangerie
  // Printed plans at reception. Fitted on the existing north counter.
  // The feature marks the walkable reader position in front of the rack.
  const guide={id:'rdc-plan',kind:'service',name:'Accueil · Plan du musée',
    x:-3.95,z:-3.02,estimated:true,to:[]}
  features.push(guide)
  // The rack sits on the continuous worktop between the monitors.
  const gx=guide.x
  add(gx,4.06,1.077,.78,.034,.39,iron)
  add(gx,4.22,1.284,.77,.38,.034,'#4a5659')
  for(let j=-1;j<=1;j++){
    const x=gx+j*.244
    add(x,4.118,1.228,.211,.271,.093,'#e8e6da')
    add(x,4.066,1.306,.21,.105,.01,j===0?'#719098':'#567772')
    add(x,4.059,1.324,.137,.015,.006,white)
    add(x,4.059,1.289,.096,.009,.006,white)
  }
  add(gx,4.039,1.128,.776,.08,.034,iron)
  for(const k of signs)add(gx+k*.38,4.088,1.23,.022,.3,.28,iron)
  // Entrance, stone orders and glazed head. The leaves run inside the
  // sidelights. No second collision wall at the survey frontage.
  for(const k of signs){
    const end=k<0?7.16:7.77
    add(k*(end+2)/2,0,5.4,end-2,10.8,.45,stone,true)
    add(k*1.54,.142,2.685,.92,.03,.085,iron)
    add(k*1.99,0,2.48,.12,4.96,.2,iron,true)
    for(const x of [2.86,4.23]){
      add(k*x,-.73,.49,1.08,.98,1.44,stone,true)
      add(k*x,-.74,4.31,.78,6.66,1.02,'#e7d9be',true)
      for(let j=-3;j<=3;j++)add(k*x+j*.1,-1.26,4.3,.04,6.45,.05,'#cdbb9c')
      for(const y of [1.14,7.45,7.73])add(k*x,-.74,y,1.06,.2,1.32,white)
    }
    add(k*4.25,14,1.78,3.45,3.56,18,white,true)
    add(k*3.95,4.38,.49,3.44,.98,1.04,'#989892',true)
    add(k*3.95,4.38,1.02,3.55,.08,1.15,iron,true)
    // Gallery reception. October 2025 refurbishment views and earlier lobby:
    // https://www.musee-orangerie.fr/en/articles/work-progress-musee-de-lorangerie-until-october-2025-museum-open-288037
    // https://locations.filmfrance.net/fr/location/musee-de-lorangerie-hall-daccueil
    // Satin counter, recessed kick, monitor plinths and panel seams.
    add(k*3.95,3.849,.075,3.39,.15,.022,'#454548')
    for(const q of [-1.08,0,1.08]){
      const x=k*3.95+q
      add(x,3.844,.563,1.061,.81,.03,'#808384')
    }
    for(const q of [-.86,.86]){
      const x=k*3.95+q
      add(x,4.31,1.077,.34,.034,.22,iron)
      add(x,4.31,1.186,.061,.19,.06,iron)
      add(x,4.31,1.38,.47,.285,.044,'#373c40')
      add(x,4.335,1.38,.433,.246,.009,'#586b72')
    }
    for(let j=0;j<9;j++)add(k*2.518,5.12+j*2.19,1.78,.014,3.52,.023,'#c5c2ba')
    add(k*2.505,14,1.76,.025,3.52,17.91,glass,true)
    add(k*2.46,14,3.49,.12,.09,17.92,LANTERN)
    lights.push([k*2.4,3.43,-14])
    add(k*4.25,14,3.62,3.46,.12,18,white)
    // Close the reveal from masonry and sidelight to the real leaf track.
    add(k*2.045,.187,1.335,.09,2.67,.074,iron,true)
    add(k*1.54,.142,1.335,.92,2.67,.04,glass,true)
    for(const x of [1.1,1.98])add(k*x,.142,1.335,.04,2.67,.096,iron,true)
    // Guard the limits of the bridge above the two unmodelled flights.
    add(k*1.78,39.5,.59,.13,1.18,11,glass,true)
    add(k*1.78,39.5,1.21,.15,.07,11,iron,true)
    add(k*4.34,34,.55,5.1,1.1,.15,glass,true)
    add(k*4.34,45,3,5.1,6,.2,white,true)
    add(k*6.86,17,1,.14,2,34,glass,true)
  }
  add(0,0,3.87,4,2.4,.1,glass,true)
  add(0,0,7.94,4.05,5.75,.46,stone,true)
  add(0,-.79,8.26,10.38,.76,1.54,stone)
  for(let j=0;j<12;j++)add(0,-.72,8.76+.162*j,10.45-.83*j,.163,1.46,j%3?stone:'#e9ddc6')
  for(let j=0;j<20;j++){
    const a=Math.PI*(j+.5)/20
    add(2.18*Math.cos(a),-.34,5.06+2.18*Math.sin(a),.36,.23,.28,white,false,0).roll=a+Math.PI/2
  }
  // Full-height riverside panes. Keep the surveyed side contacts.
  for(let j=0;j<10;j++){
    const d=5.05+j*10.1
    add(7.03,d,4.8,.09,9.6,10.1,glass)
    add(7.03,d,10.2,.33,1.2,10.1,stone)
    for(let n=-3;n<=3;n++)add(7.03,d+n*1.44,4.8,.16,9.6,.08,iron)
    for(const y of [2.7,6.9])add(7.03,d,y,.14,.1,10.1,iron)
    add(7.03,j*10.1,5.3,.5,10.6,.68,stone)
  }
  add(0,17,-.12,13.8,.24,34,'#bdb9b1')
  add(0,40.5,-.12,3.55,.24,13,'#cbc6bb')
  add(0,73,-.12,13.8,.24,52,'#d3d0ca')
  for(let d=1;d<34;d+=1.3)add(0,d,.003,13.6,.006,.016,'#918e88')
  for(let d=2;d<46;d+=4){
    add(0,d,5.7,3,.09,.2,LANTERN)
    lights.push([0,5.7,-d])
  }
  // Vestibule with paired openings on the east side.
  fill(0,47,9.6,53,'Petite rotonde')
  for(const k of signs){
    segment([k*1.7,47],[k*4.8,47])
    segment([k*4.8,47],[k*4.8,53])
  }
  const rx=6.25,rd=10.3,centres=[64.3,87.75]
  const at=(d,i)=>[rx*Math.sin(i*Math.PI/32),d-rd*Math.cos(i*Math.PI/32)]
  const [inner,near]=at(centres[0],4),[outer,far]=at(centres[0],8)
  segment([-inner,53],[inner,53])
  for(const k of signs){
    segment([k*outer,53],[k*4.8,53])
    for(const [start,end,wideA,wideB] of [[53,near,53,far],
      [2*centres[0]-near,near+23.45,2*centres[0]-far,far+23.45]]){
      segment([k*inner,start],[k*inner,end])
      segment([k*outer,wideA],[k*outer,wideB])
      const x=k*(outer+inner)/2
      fill(x,wideA,outer-inner,wideB)
      const throat=(start+end)/2,span=outer-inner
      gap(x,throat,span)
      // The arched reveals keep the original width through shoulder level.
      // https://www.spectacles-selection.com/archives/expositions/fiche_expo_D/decor-impressionniste-V/decor-impressionniste-P.html
      for(const edge of [inner,outer])add(k*edge,throat,1.36,.18,2.72,.26,stone)
      for(let j=0;j<24;j++){
        const q=(j+.5)/12-1,h=2.72+span*.5*Math.sqrt(1-q*q)
        add(x+span*q/2,throat,(h+4.24)/2,span/24,4.24-h,.24,white,true)
        add(x+span*q/2,throat,h-.035,span/24,.07,.275,stone)
      }
      for(const edge of [inner,outer]){
        const sign=edge===inner?1:-1
        add(k*(edge+sign*.09),throat,1.36,.035,2.72,.24,stone,true)
      }
      add(x,throat,3.708,.20,.04,.22,LANTERN)
      lights.push([x,3.66,-throat])
      add(x,(wideA+wideB)/2,4.36,outer-inner,.24,wideB-wideA,white)
    }
  }
  gap(0,47,3.4)
  for(const [n,d] of centres.entries()){
    // One traced ring and one label per oval. The passage rectangles
    // overlap the exact wall chord up to its outside jamb.
    const ring=Array.from({length:64},(_,i)=>{
      const [x,v]=at(d,i)
      return [x,-v]
    })
    rooms.push({id:'monet-'+n,name:'Les Nymphéas · '+(n+1),kind:'hall',
      x:-rx,z:-d-rd,w:2*rx,d:2*rd,visitRings:[ring],labelAt:[0,-d-5.6]})
    for(let i=0;i<64;i++){
      const j=Math.min(i,63-i)
      if((j>=4&&j<8)||(!n&&j>=24&&j<28))continue
      const a=at(d,i),b=at(d,i+1)
      segment(a,b,5.52,.17)
      if(j!==0&&j!==31)paint.push({n,i,a,b})
    }
    // Freestanding picture guards on the long curved hangs. Stop two
    // wall bays before each passage. Dimensions and bronze tone estimated.
    // https://cdn.mediatheque.epmoo.fr/link/3c9igq/jlm1bx8lt6j4334.jpg
    for(const side of signs){
      let prior
      for(let j=10;j<=22;j++){
        const u=j*Math.PI/32,x=side*(rx-.54)*Math.sin(u),v=d-(rd-.62)*Math.cos(u)
        if((j-10)%3===0){
          add(x,v,.32,.034,.64,.034,'#897454')
          add(x,v,.019,.113,.038,.113,'#66563e')
        }
        if(prior){
          const [a,b]=prior,w=Math.hypot(x-a,v-b),yaw=Math.atan2(v-b,x-a)
          const q=add((x+a)/2,(v+b)/2,.645,w+.008,.037,.038,'#af925b',false,yaw)
          // One continuous barrier at player height and in the traced plan.
          blocks.push({...q,w:w+.034,y:.332,h:.664,t:.08})
        }
        prior=[x,v]
      }
    }
    // Open-centre upholstered island with continuous rounded returns.
    // https://cdn.mediatheque.epmoo.fr/link/3c9igq/jlm1bx8lt6j4334.jpg
    for(const k of signs){
      const x=k*.46
      for(const q of [-2.31,-.77,.77,2.31]){
        add(x,d+q,.46,.72,.12,1.533,'#aaa7a1')
        add(x,d+q,.385,.6,.03,1.54,iron)
      }
      for(let j=0;j<=6;j++)for(const side of signs)
        add(x+side*.25,d+(j-3)*.994,.185,.037,.37,.037,iron)
      seats.push([x,d,k])
      for(const side of signs)add(side*.21,d+k*3.56,.2,.042,.4,.042,iron)
    }
    blocks.push({x:0,z:-d,y:.26,w:1.64,t:6.16,h:.52,yaw:0})
    for(const k of signs)for(let j=0;j<5;j++){
      const w=1.64*Math.sqrt(1-((j+.5)/5)**2)
      blocks.push({x:0,z:-d+k*(3.08+.164*(j+.5)),y:.26,w,t:.164,h:.52,yaw:0})
    }
    lights.push([0,5.18,-d])
  }
  let floor,terrain,origin,slide=0,last=0
  const moving=signs.map(k=>({k,x:k*.54,z:track,w:1.08,t:.056}))
  function update(){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now()
    if(now-last<5)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const target=Math.abs(x)<2.7&&Math.abs(z-track)<3.4&&Math.abs(p.y-origin.y-floor)<2.7?1:0
    const amount=Math.min(.1,(now-last)/1000)*3
    last=now
    if(slide===target)return
    slide+=Math.max(-amount,Math.min(amount,target-slide))
    for(const leaf of moving){
      leaf.row[0]=leaf.x=slideX(leaf,slide)
      if(leaf.group)leaf.group.position.x=leaf.x
      if(leaf.hit){
        const [u,v]=world(leaf.x,leaf.z)
        leaf.hit.x=u+origin.x
        leaf.hit.z=v+origin.z
      }
    }
  }
  // Evidence uses local, oriented walls. Subdivide diagonals before
  // projecting collision boxes, and clip the entrance runs to the public slab.
  function record(p){
    let {x,z,w,t,yaw,h,y}=p
    const lo=y-h/2
    if(lo>2.4||z>track+t/2||Math.abs(x)>6.78)return
    if(z+t/2>track&&yaw===0){
      const back=z-t/2
      t=track-back
      if(t<=0)return
      z=back+t/2
    }
    const a=Math.cos(yaw),b=Math.sin(yaw)
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[
      x+(a*i*w+b*j*t)/2,z+(a*j*t-b*i*w)/2])
    plan.footprints.push({kind:h<1.1?'furniture':'partition',points})
    const count=Math.abs(a*b)<.0001?1:Math.ceil(w/.2)
    for(let i=0;i<count;i++){
      const f=((i+.5)/count-.5)*w
      obstacles.push([x+a*f,lo,z-b*f,Math.abs(a)*w/count+Math.abs(b)*t,h,
        Math.abs(b)*w/count+Math.abs(a)*t])
    }
  }
  for(const p of blocks)record(p)
  for(const k of signs){
    record({x:k*6.76,z:-17,w:.08,t:34,yaw:0,h:2,y:1})
    plan.footprints.push({kind:'partition',points:[[k*1.08,track],[k*6.8,track],
      [k*6.8,track-.1],[k*1.08,track-.1]]})
    obstacles.push([k*3.94,0,track-.05,5.72,2.7,.1])
  }
  const contains=(p,x,z)=>{
    const a=Math.cos(p.yaw||0),b=Math.sin(p.yaw||0),u=x-p.x,v=z-p.z
    return Math.abs(u*a-v*b)<p.w/2&&Math.abs(u*b+v*a)<p.t/2
  }
  const groundBlocks=blocks.filter(p=>p.y-p.h/2<1.95)
  const rise=.28
  const step=z=>z<=0?0:z<=.55?-.14:-rise
  const slideX=(p,t)=>p.k*(.54+1.24*t)
  const endX=p=>slideX(p,1)
  const contact=(p,x)=>[x,0,p.z,p.w,2.67,.056]
  const fixed=obstacles.length
  for(const p of moving)obstacles.push(p.row=contact(p,p.x))
  function reviewObstacles(){
    if(!moving.every(p=>p.hit&&p.group))return obstacles
    return obstacles.slice(0,fixed).concat(moving.map(p=>contact(p,endX(p))))
  }
  const art={id,door,entryId:id+'-concorde',approach:10,pitch:-.085,wall(){},floorMapBounds,
    components:[{id:'entry-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'diffuser-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'G',color:'#fff4dc',control:'always',groupId:id}}))],
    splitContact:front,tickEntry:update,
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>8||z>2||z< -102)return false
      update()
      return moving.some(p=>Math.abs(x-p.x)<=p.w/2+1e-9&&Math.abs(z-p.z)<p.t/2)||groundBlocks.some(p=>contains(p,x,z))
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>8||z>6||z< -101)return
      update()
      if(z>=track&&Math.abs(x)<2.1){
        if(z<1.1)return floor+step(z)
        return floor-rise+(terrain(px,pz)-floor+rise)*(z-1.1)/4.9
      }
      if(locate(x,-z))return floor
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+terrain(dx,dz)-floor
      if(z>=track||feet<-.5||feet>2.8)return
      const r=locate(x,-z)
      if(!r)return
      const room=-z>=near?('Les Nymphéas · '+(-z<76?1:2)):r.name||'Vestibule'
      return {name,building:id,plans,id:'G',room,x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      floor=b.base+rise
      origin=offset
      if(!store)return
      for(const p of blocks){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle+p.yaw,y-p.h/2,y+p.h/2,'smooth',{noGrip:true}))
      }
      for(const p of pieces)if(p.y<0&&p.h===.24){
        const [x,z]=world(p.x,p.z),y=offset.y+floor
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle,y-.24,y,'roof',{noGrip:true}))
      }
      for(const leaf of moving){
        const [x,z]=world(leaf.x,leaf.z),y=offset.y+floor
        leaf.hit=store.add(solid(x+offset.x,z+offset.z,.54,.028,angle,y,y+2.67,'smooth',
          {sweepRadius:2.4,noGrip:true}))
      }
      for(let i=0;i<2;i++){
        const [x,z]=world(0,.275+i*.55),y=offset.y+floor
        store.add(solid(x+offset.x,z+offset.z,2.1,.275,angle,y-.65,y-.14*(i+1),'smooth',{noGrip:true}))
      }
    },
    roof(b,top){return {clipped:true,height:()=>top}},
    drawElevation(b,{i,box,quad,T,parent}){
      if(!front(i)&&!south(i))return false
      if(i!==owner)return true
      b.doors.push({...door,y:b.base+rise})
      const base=b.base+rise
      for(const p of pieces){
        if(p.roll!=null)continue
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle+p.yaw,p.color)
      }
      for(let n=0;n<2;n++){
        const [x,z]=world(0,.275+n*.55)
        box(x,base-.14*(n+1)-.18,z,4.2,.36,.55,angle,stone)
      }
      if(terrain){
        const pt=(a,v)=>{
          const [x,z]=world(a,v)
          return [x,base-rise+(terrain(x,z)-base+rise)*(v-1.1)/4.9+.009,z]
        }
        for(let n=0;n<7;n++)for(let i=0;i<6;i++){
          const x=-2.1+i*.7,z=1.1+n*.7
          quad(pt(x,z),pt(x,z+.7),pt(x+.7,z+.7),pt(x+.7,z),n%2?stone:'#d4c6b0')
        }
      }
      const root=new T.Group()
      root.position.set(cx0,base,cz0)
      root.rotation.y=angle
      parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[
        {x:0,z:-17.1,w:13.8,t:34.2,bottom:-.24,top:10.8},
        {x:0,z:-40.5,w:3.55,t:13.4,bottom:-.24,top:10.8},
        {x:0,z:-73,w:13.8,t:52.4,bottom:-.24,top:10.8}
      ])
      for(const [x,d,k] of seats){
        const room={get inside(){
          const p=G.player?.pos
          if(!origin||!p||Math.abs(p.y-origin.y-floor)>.72)return false
          const [u,v]=local(p.x-origin.x,p.z-origin.z)
          const outward=(u-x)*k
          return (outward>=.32||p.seat?.bench?.room===room)&&outward<1.52&&Math.abs(v+d)<3.46
        }}
        const [a,b]=world(x,-d)
        const matrix=new T.Matrix4().makeRotationY(angle+k*Math.PI/2)
        matrix.scale(new T.Vector3(6.16/2.78,1,1)).setPosition(a,base,b)
        addBench(parent,matrix,origin,room)
      }
      // An original wayfinding card, not a copy of a dated guide.
      const card=document.createElement('canvas')
      card.width=512;card.height=208
      const ink=card.getContext('2d')
      ink.fillStyle='#253f43';ink.fillRect(0,0,512,208)
      ink.fillStyle='#faf7ed';ink.font='bold 56px sans-serif'
      ink.fillText('Plan du musée',29,74)
      ink.fillStyle='#d0e3de';ink.font='40px sans-serif'
      ink.fillText('RDC',30,156)
      ink.strokeStyle='#d0e3de';ink.lineWidth=6
      ink.strokeRect(152,119,102,44)
      ink.beginPath();ink.moveTo(254,141);ink.lineTo(302,141);ink.stroke()
      for(const u of [347,436]){
        ink.beginPath();ink.ellipse(u,141,40,26,0,0,Math.PI*2);ink.stroke()
      }
      const print=new T.CanvasTexture(card)
      print.colorSpace=T.SRGBColorSpace
      const label=new T.Mesh(new T.PlaneGeometry(1.03,.42),new T.MeshBasicMaterial({map:print}))
      label.position.set(gx,.61,-3.823)
      root.add(label)
      let mounted=true
      const [gxWorld,gzWorld]=world(gx,guide.z)
      const read={
        id:id+'-rdc-plan',kind:'guide',label:guide.name,prompt:'View map',radius:.24,auto:false,
        x:gxWorld+(origin?.x||0),z:gzWorld+(origin?.z||0),y:base+(origin?.y||0),
        get enabled(){
          const p=G.player?.pos
          if(!mounted||!parent.parent||!origin||!p||Math.abs(p.y-this.y)>.65||
            Math.abs(p.x-this.x)>2||Math.abs(p.z-this.z)>2)return false
          const [x,z]=local(p.x-origin.x,p.z-origin.z)
          return Math.abs(x-gx)<1.43&&z>=-3.46&&z< -1.97
        },
        use(){
          if(!this.enabled||G.mode!=='play'||G.sys.real?.indoorMap?.building!==id)return false
          emit('menu:open',{menu:'map'})
          return true
        }
      }
      G.interactables.push(read)
      // quests.rebuild clears the list even when a preview survives entry.
      const offPlan=on('game:start',()=>queueMicrotask(()=>{
        if(mounted&&parent.parent&&!G.interactables.includes(read))G.interactables.push(read)
      }))
      parent.addEventListener('removed',function releasePlan(){
        mounted=false;offPlan()
        parent.removeEventListener('removed',releasePlan)
        const index=G.interactables.indexOf(read)
        if(index>=0)G.interactables.splice(index,1)
        if(G.focus===read)G.focus=null
        print.dispose();label.material.dispose()
      })
      finish(T,root,paint,pieces,centres)
      const material=new T.MeshStandardMaterial({color:0xaac5ca,opacity:.28,transparent:true,
        roughness:.16,depthWrite:false})
      const geo=new T.BoxGeometry()
      const lightsMesh=new T.InstancedMesh(geo,material,panes.length)
      panes.forEach((p,n)=>lightsMesh.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.t)
        .setPosition(p.x,p.y,p.z)))
      lightsMesh.userData.lightSource=false
      lightsMesh.onBeforeRender=update
      root.add(lightsMesh)
      const rail=new T.MeshStandardMaterial({color:0x505557})
      for(const leaf of moving){
        const group=leaf.group=new T.Group()
        group.position.set(leaf.x,0,leaf.z)
        root.add(group)
        for(const [x,y,w,h,mat] of [[0,1.33,1.08,2.66,material],[-leaf.k*.51,1.33,.05,2.66,rail],
          [0,.08,1.08,.12,rail],[0,2.61,1.08,.08,rail]]){
          const mesh=new T.Mesh(geo,mat)
          mesh.position.set(x,y,0)
          mesh.scale.set(w,h,mat===rail ? .056 : .026)
          group.add(mesh)
        }
      }
      const light=new T.PointLight(0xffe2b9,15,10,2)
      light.position.set(0,5.45,-6)
      root.add(light)
      lightsMesh.addEventListener('dispose',()=>{covers.delete(root);geo.dispose();material.dispose();rail.dispose()})
      return true
    }}
  return art
}

// Original colour studies for the curved hangs. No scans or external textures.
// One continuous painted strip per room, with the splayed entries left clear.
function finish(T,root,paint,pieces,centres){
  const canvas=document.createElement('canvas')
  canvas.width=2048;canvas.height=384
  const ctx=canvas.getContext('2d')
  let seed=1927
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let n=0;n<2;n++){
    const top=n*192
    ctx.save();ctx.beginPath();ctx.rect(0,top,2048,192);ctx.clip()
    const tones=n?['#314c4c','#466860','#486674','#6e8284','#96a58a','#716d8a']:
      ['#756789','#8298ac','#b7b9be','#759999','#638380','#456462']
    ctx.fillStyle=tones[1];ctx.fillRect(0,top,2048,192)
    for(let i=0;i<16500;i++){
      const x=rand()*2048,y=rand()*192
      ctx.fillStyle=tones[Math.floor(Math.max(0,Math.min(5,y/40+Math.sin(x/81)+rand()*2-1)))]
      ctx.globalAlpha=.14+rand()*.4
      ctx.fillRect(x,top+y,3+rand()*27,1+rand()*6)
    }
    for(let i=0;i<75;i++){
      const u=rand()*2048,v=top+rand()*180
      for(let j=0;j<22;j++){
        const x=u+rand()*64,y=v+rand()*19
        ctx.fillStyle=j%8===0?'#edb7a4':j%2?'#456d55':'#a6a56e'
        ctx.globalAlpha=.36+rand()*.49
        ctx.beginPath();ctx.ellipse(x,y,1+rand()*6,1+rand()*2,rand()*.4-.2,0,2*Math.PI);ctx.fill()
      }
    }
    ctx.restore()
  }
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace
  const vertices=[],uv=[]
  for(const {a,b,i,n} of paint){
    const v=(p,h,t)=>{
      vertices.push(p[0]*.978,h,-centres[n]-(p[1]-centres[n])*.987)
      uv.push(t/64,1-(n+(h<1?.99:.01))/2)
    }
    v(a,.82,i);v(b,.82,i+1);v(b,2.86,i+1)
    v(a,.82,i);v(b,2.86,i+1);v(a,2.86,i)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const mat=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide})
  const panels=new T.Mesh(geo,mat)
  panels.name='Les Nymphéas · Claude Monet · études'
  root.add(panels)
  const curve=new T.Shape()
  curve.absarc(0,0,.82,0,Math.PI,false)
  curve.lineTo(-.10,0)
  curve.absarc(0,0,.10,Math.PI,0,true)
  curve.closePath()
  const endCap=new T.ExtrudeGeometry(curve,{depth:.12,bevelEnabled:false,curveSegments:20})
  const upholstery=new T.MeshStandardMaterial({color:'#aaa7a1',roughness:.89})
  const ceiling=new T.CircleGeometry(1,64)
  const cove=new T.RingGeometry(.79,1,64)
  const plaster=new T.MeshStandardMaterial({color:'#f2eee6',side:T.DoubleSide})
  const linen=new T.MeshBasicMaterial({color:0xfffbf1,side:T.DoubleSide})
  for(const d of centres){
    for(const k of signs){
      const pad=new T.Mesh(endCap,upholstery)
      pad.rotation.x=-Math.PI/2
      pad.rotation.z=k<0?Math.PI:0
      pad.position.set(0,.4,-d-k*3.08)
      root.add(pad)
    }
    const rim=new T.Mesh(cove,plaster)
    rim.rotation.x=-Math.PI/2
    rim.scale.set(6.25,10.3,1)
    rim.position.set(0,5.43,-d)
    root.add(rim)
    const mesh=new T.Mesh(ceiling,linen)
    mesh.rotation.x=-Math.PI/2
    mesh.scale.set(6.25,10.3,1)
    mesh.position.set(0,5.46,-d)
    root.add(mesh)
    const light=new T.PointLight(0xfff6e5,30,12,2)
    light.position.set(0,5.24,-d)
    root.add(light)
  }
  // Fixed arched museum identification without a dated exhibition banner.
  const sign=document.createElement('canvas')
  sign.width=1024;sign.height=192
  const pen=sign.getContext('2d')
  pen.fillStyle='#40392f'
  pen.textAlign='center'
  pen.font='bold 75px serif'
  pen.fillText('MUSÉE DE',512,74)
  pen.fillText('L’ORANGERIE',512,167)
  const letters=new T.CanvasTexture(sign)
  letters.colorSpace=T.SRGBColorSpace
  const board=new T.PlaneGeometry(3.68,.69)
  const type=new T.MeshBasicMaterial({map:letters,transparent:true,alphaTest:.4})
  const title=new T.Mesh(board,type)
  title.position.set(0,5.94,.245)
  root.add(title)
  const blocks=pieces.filter(p=>p.roll!=null)
  const stoneGeo=new T.BoxGeometry(),finish=new T.MeshLambertMaterial({color:0xeee1c7})
  const arch=new T.InstancedMesh(stoneGeo,finish,blocks.length)
  blocks.forEach((p,i)=>{
    const m=new T.Matrix4().makeRotationZ(p.roll)
    arch.setMatrixAt(i,m.scale(new T.Vector3(p.w,p.h,p.t)).setPosition(p.x,p.y,p.z))
  })
  root.add(arch)
  arch.addEventListener('dispose',()=>{
    geo.dispose();tex.dispose();mat.dispose();ceiling.dispose();linen.dispose()
    letters.dispose();board.dispose();type.dispose()
    stoneGeo.dispose();finish.dispose();endCap.dispose();upholstery.dispose();cove.dispose();plaster.dispose()
  })
}
