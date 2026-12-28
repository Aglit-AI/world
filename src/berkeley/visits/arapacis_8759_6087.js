// Museo dell’Ara Pacis, Rome · visitor level PT · references reviewed 2026-12-28.
// https://www.arapacis.it/sede/il_progetto_meier (municipal, undated)
// https://arapacis.it/en/orari-indirizzi/museo-dellara-pacis
// https://archidiap.com/opera/museo-dellara-pacis/ (2014)
// https://archidiap.com/beta/assets/uploads/2014/09/Pianta-piano-terra4-452x1024.jpg
// https://archidiap.com/beta/assets/uploads/2014/09/Sezione2-1024x236.jpg
// https://www.reed.edu/ara-pacis/meier/exterior/grand-stairs/stairs.php
// https://www.reed.edu/ara-pacis/meier/exterior/front/front-1.php
// https://www.reed.edu/ara-pacis/meier/interior/entry-areas/
// P7101165, P7111901, P7111662, P7101392, Cdm.107031, 2010-P5213524
// (2008–10). Strong evidence for two returns on the steps, left ticket bay,
// separate bookshop, display wall and displaced screen at the hall throat.
// https://www.reed.edu/ara-pacis/altar/model-diagrams/model-diagrams-2/
// OpenFreeMap 20261220_080001_pt/14/8759/6087.pbf © OSM contributors
// https://www.openstreetmap.org/way/201293294  (tile feature 4227520).
// Scaled interpretation, not as-built dimensions. Stair count/grades, portal
// motion, furniture, relief motifs, light and panel spacing are estimates.
// No current Street View or official dimensioned egress drawing verified.
// No lower exhibition, north event access, terrace, lift or altar entry.
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {handmade} from '../handmade.js'

const id='ara-pacis-roma',name='Museo dell’Ara Pacis'
const cream='#f4f2eb',stone='#d1bc9d',grey='#afb5b6',iron='#505456',wood='#97694b'
const sides=[-1,1],H=12,L=-5,R=13.8,A=-7.4,B=16,back=-78
const source='https://archidiap.com/opera/museo-dellara-pacis/'
export function apply(data,frame,key,i,j){
  if(i!==8759||j!==6087)return
  const [X,Z]=frame.position(41.90613,12.475)
  let host,monitor,west,east
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!h.rim?.length||Math.hypot(h.x-X,h.z-Z)>90)continue
    const ring=h.rim[0]
    const find=(x,z)=>ring.findIndex(([p,q])=>Math.hypot(p-X-x,q-Z-z)<1.35)
    const l=find(22.87,49.79),r=find(41.53,52.02)
    const main=Math.min(l,r,find(25.53,27.13),find(47.31,30.24),find(55.75,-43.09))>=0
    const lantern=Math.min(find(37.53,-13.31),find(47.75,-12.43),find(45.53,8.91),find(35.31,7.57))>=0
    if(!main&&!lantern)continue
    if(h.authored||h.protected||h.campusArt||h.model||h.profile||h.residence||h.tiered)return
    if(lantern){monitor=h;continue}
    if(host||h.lift||h.part)return
    host=h;west=ring[l];east=ring[r]
  }
  if(!host)return
  const angle=Math.atan2(west[1]-east[1],east[0]-west[0]),c=Math.cos(angle),s=Math.sin(angle)
  const ox=west[0]+5*c,oz=west[1]-5*s
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(p,q)=>[(p-ox)*c-(q-oz)*s,(p-ox)*s+(q-oz)*c]
  const rim=host.rim[0].map(p=>local(...p))
  const art=museum(world,local,angle,rim)
  Object.assign(host,handmade,{name,campusArt:art,anchor:art.door,height:15.8,
    levels:1,shape:'flat',pitched:false,unknown:false,colour:cream,tile:grey})
  // The little second outline centred above the altar is a roof lantern in
  // section. Keep its own roof, with no ground-level extrusion through PT.
  if(monitor)Object.assign(monitor,handmade,{height:17.2,shape:'flat',pitched:false,
    tile:cream,campusArt:{id:id+'-lantern',wall(){},interior(){},splitContact:()=>true,
      roof(h,cap){return {clipped:true,height:()=>cap}},
      drawElevation(h,{box,x,z,u,v,l,top}){
        box((x+u)/2,top-.83,(z+v)/2,l,1.66,.16,Math.atan2(z-v,u-x),grey)
        return true
      }}})
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(x,z)||prior?.(x,z)
  }
}

function museum(world,local,angle,rim){
  const [dx,dz]=world(0,0),half=1.12,head=2.96
  const door={x:dx,z:dz,normal:angle,length:2*half,width:2*half,thresholdDepth:.15,primary:true}
  const rooms=[
    {id:'ticket',name:'Biglietteria',kind:'hall',x:L,z:-10,w:11,d:10},
    {id:'shop',name:'Libreria',kind:'room',x:6,z:-10,w:R-6,d:10},
    {id:'intro',name:'Galleria introduttiva',kind:'room',x:L,z:-23,w:R-L,d:13},
    {id:'ara',name:'Padiglione centrale',kind:'hall',x:A,z:back,w:B-A,d:-23-back}
  ]
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  const parts=[],blocks=[],lights=[],seats=[],panes=[],steps=[]
  const plan={id:'PT',building:id,revision:1,floorLabel:'PT',y:0,rooms,estimated:true,
    partial:true,trainingEligible:false,source,doors:[[0,0,2*half,0],[9,0,2*half,0],
      [0,-10,3,0],[9,-10,3,0],[1.25,-23,11.5,0],[11.6,-23,3.6,0]],
    windows:[],furniture:[],footprints:[],features:[0,9].map((x,n)=>({
      id:id+'-'+n,kind:'exit',name:'Scalinata · Via di Ripetta',x,z:0,
      publicEntry:true,outdoors:true,to:[]}))}
  const plans=[plan]
  function box(x,y,z,w,h,d,col,solid=false,roll=0,yaw=0){
    const p={x,y,z,w,h,d,col,roll,yaw}
    if(col==='glass')panes.push(p)
    else parts.push(p)
    if(solid)blocks.push(p)
  }
  const wall=(x,z,w,d,height=H,col=cream)=>box(x,height/2,z,w,height,d,col,true)

  // Cut every glazed span around the same clear intervals used by the plan.
  for(const [z,gap,h] of [[0,half,10],[-10,1.5,5]]){
    for(const [l,r] of [[L,-gap],[gap,9-gap],[9+gap,R]]){
      box((l+r)/2,h/2,z,r-l,h,.085,'glass',true)
      plan.windows.push([(l+r)/2,z,r-l,0])
      for(let j=0,n=Math.ceil((r-l)/2.5);j<=n;j++)
        box(l+(r-l)*j/n,h/2,z,.085,h,.17,grey)
    }
    for(const x of [0,9]){
      box(x,(h+head)/2,z,2*gap,h-head,.09,'glass',true)
      box(x,head+.06,z,2*gap,.12,.24,cream)
    }
    for(let y=3.55;y<h;y+=3.2)box(4.4,y,z,18.8,.08,.15,grey)
  }
  box(4.4,11,0,18.8,2,.35,cream,true)
  box(4.4,9.8,2,19,.42,4,cream,true)
  box(.65,3.74,1.3,8,.45,2.6,cream,true)
  wall(6,-5,.24,10,9)
  wall(L,-10,.52,26,H,stone)
  wall(R,-11.5,.32,23)
  for(let j=0;j<11;j++)for(let n=0;n<12;n++)
    box(L+.29,.42+n*.84,1.8-j*2.37,.08,.82,2.34,(j+n)%3?stone:'#c4af91')
  // Side curtain walls with continuous steel shoes and staggered travertine return.
  wall(-6.2,-23,2.4,.32);wall(14.9,-23,2.2,.32)
  for(const x of [A,B]){
    const z=x===A?-31:-23
    if(x===A)wall(A,-27,.38,8,H,stone)
    box(x,H/2,(back+z)/2,.105,H,z-back,'glass',true)
    plan.windows.push([x,(back+z)/2,0,z-back])
    for(let j=0,n=Math.ceil((z-back)/2.95);j<=n;j++)
      box(x,H/2,z-(z-back)*j/n,.23,H,.092,grey)
    for(const y of [.15,3.8,7.6,11.8])box(x,y,(back+z)/2,.18,.14,z-back,cream)
  }
  wall(4.3,back,23.4,.44,H,stone)
  // North conference block remains closed. Follow its registered contour.
  for(let i=0;i<rim.length;i++){
    const [x,z]=rim[i],[u,v]=rim[(i+1)%rim.length]
    if(Math.min(z,v)>-78)continue
    const end=Math.max(z,v)>-78?-78:Math.max(z,v)
    const left=z<=v?x:u,right=(z===v?u:left+(end-Math.min(z,v))/Math.abs(v-z)*(z<v?u-x:x-u))
    const start=Math.min(z,v)
    if(end-start<.001&&Math.abs(right-left)<.001)continue
    box((left+right)/2,4,(start+end)/2,Math.hypot(right-left,end-start),16,.34,cream,true,0,
      Math.atan2(start-end,right-left))
  }
  for(const r of rooms){
    const x=r.x+r.w/2,z=r.z+r.d/2
    box(x,-2.25,z,r.w,4.5,r.d,stone)
    if(r.id!=='ara')box(x,r.id==='intro'?5.1:9.6,z,r.w,.26,r.d,cream,true)
  }
  for(const z of [-28,-68])for(const x of [-2.4,11.1]){
    wall(x,z,.88,.88)
    box(x,11.55,z,1.25,.42,1.25,grey)
  }
  for(let i=0;i<=20;i++)box(4.3,11.47,-23-i*2.74,23.4,.86,.23,cream)
  for(let i=0;i<=9;i++)box(A+i*2.6,11.83,-50.5,.19,.32,55,cream)
  // Ticket desk, displays and book runs.
  wall(-3,-5.3,1.2,5,1.02,wood)
  box(-3,1.065,-5.3,1.4,.09,5.2,stone)
  for(const z of [-4,-6.5]){
    box(-2.98,1.38,z,.1,.44,.7,iron)
    box(-2.92,1.38,z,.02,.37,.6,'#65838b')
  }
  wall(13.12,-5,.74,8,2.38,wood)
  for(let j=0;j<5;j++){
    box(12.7,.32+j*.43,-5,.31,.05,8,cream)
    for(let n=0;n<32;n++)box(12.68,.53+j*.43,-8.85+.246*n,.21,.26+.032*(n%4),.21,
      [stone,iron,'#914635','#466377',cream][(n+2*j)%5])
  }
  wall(11.1,-5,1.3,3.5,.8,stone)
  for(let n=0;n<7;n++)box(11.1,.86,-6.4+n*.46,.85,.12,.36,n%2?wood:cream)
  // Freestanding screen and introductory cast sequence along the split wall.
  wall(8.4,-23,2.8,1.35,9.5,stone)
  for(let i=0;i<7;i++){
    const z=-11.9-i*1.55
    wall(-3.68,z,.62,.64,1.17,grey)
    box(-3.68,1.31,z,.31,.26,.48,cream)
    box(-3.68,1.57,z,.3,.35,.29,stone)
    box(-3.52,1.56,z,.075,.085,.08,stone)
  }
  wall(3.6,-15,3,2.6,.91,iron)
  box(3.6,.96,-15,3.1,.1,2.7,stone)
  for(let i=0;i<12;i++)box(2.6+(i%4)*.64,1.13,-15.8+Math.floor(i/4)*.75,.48,.24,.44,cream)
  // Marble precinct viewed from the south. Keep the steps and the altar
  // together as an exhibit, leaving both longitudinal viewing aisles open.
  const cx=6.9,cz=-53.4,marble='#ece2cd'
  blocks.push({x:cx,z:cz,y:2.55,w:10.62,h:5.1,d:11.62,yaw:0})
  box(cx,.29,cz,10.62,.58,11.62,stone)
  const firstRelief=parts.length
  for(const k of sides){
    const z=cz+k*5.08
    box(cx,2.64,z,11.6,4.12,.45,marble)
    for(const [y,h,d] of [[.73,.27,.68],[2.45,.18,.56],[4.63,.26,.74],[4.87,.22,.85]])
      box(cx,y,z,11.82,h,d,stone)
    for(const t of sides){
      box(cx+t*5.57,2.63,cz+k*3.38,.48,4.1,3.55,marble)
      box(cx+t*5.57,4.8,cz+k*3.38,.72,.22,3.7,stone)
    }
  }
  // Rotate the friezes to the long sides. The open centre faces the steps.
  for(const p of parts.slice(firstRelief)){
    const x=p.x
    p.x=cx+p.z-cz;p.z=cz+cx-x;p.yaw=Math.PI/2
  }
  // Within the existing cornice projection. Retain the central gap and stairs.
  for(const k of sides){
    const z=cz+k*5.57
    box(cx,4.86,z,10.52,.24,.72,marble)
    box(cx,4.57,z,10.32,.18,.62,'#e1d1b8')
    box(cx,4.37,z,3.34,.24,.55,marble)
    for(const t of sides){
      const x=cx+t*3.38
      for(const [y,h,d,col] of [[.72,.22,.66,stone],[.89,.11,.59,marble],
        [2.46,.22,.57,'#beab8d'],[2.59,.05,.64,marble],[2.33,.05,.64,marble]])
        box(x,y,z,3.55,h,d,col)
      for(let i=0;i<14;i++){
        const a=x-1.4+i*.215
        box(a,2.52,z+k*.304,.19,.034,.042,marble)
        box(a-.078,2.462,z+k*.304,.034,.12,.042,marble)
        box(a-.026,2.412,z+k*.304,.122,.034,.042,marble)
        box(a+.025,2.439,z+k*.304,.034,.062,.042,marble)
      }
      for(const u of sides){
        const p=x+u*1.635
        box(p,2.56,z+k*.252,.244,3.54,.153,'#dfd0b5')
        for(let i=-1;i<=1;i++)box(p+i*.067,2.54,z+k*.343,.03,3.21,.033,marble)
        for(const y of [.94,4.28])box(p,y,z+k*.266,.3,.17,.19,marble)
      }
    }
  }
  box(cx,1.44,cz,5.6,1.72,5.3,stone)
  box(cx,2.44,cz,6.1,.28,5.8,marble)
  for(let i=0;i<9;i++){
    const h=.15*(i+1)
    box(cx, h/2,cz+8.44-i*.31,3.6,h,.31,marble,true)
  }
  for(const [x,z] of [[3.72,-7.75],[-3.2,-74],[10,-74]]){
    seats.push([x,z])
    blocks.push({x,z,w:2.78,d:.6,y:.49,h:.98,yaw:0})
    for(let i=0;i<4;i++){
      box(x,.47,z-.21+.14*i,2.78,.1,.12,wood)
      box(x,.68+.13*i,z-.25,2.78,.095,.07,wood)
    }
    for(const k of sides){
      box(x+k*.98,.23,z,.13,.47,.42,iron)
      box(x+k*.98,.76,z-.29,.09,.7,.055,iron)
    }
  }
  for(const [x,z] of [[0,-5],[9,-5],[1,-14],[10,-19],[0,-28],[4,-40],[13,-63]]){
    const h=z< -23?10.9:z< -10?4.8:8.9
    box(x,h,z,2.6,.28,.52,grey)
    box(x,h-.15,z,2.45,.04,.45,'light')
    lights.push([x,h-.18,z])
  }

  // Two L-shaped flights. Each return and its main tread share a height.
  // The south tip stops at the paving, before the fountain. No blanket
  // floor beyond the east nosing on Via di Ripetta.
  const upper=3.6,tip=32,run=.4,landing=1.6
  const stair=(x,z)=>x>=L&&x<=upper+9.6&&z>=0&&z<=tip+9.6
  // Tall travertine flank, corner parapet and a single commemorative column.
  box(-4.86,-.55,21,.42,8.8,36,stone,true)
  box(8.4,-1.84,13.85,9.6,5.8,.3,cream,true)
  box(13.03,-1.84,6.93,.34,5.8,13.86,cream,true)
  wall(-2.32,28,.87,.87,8.7,stone)
  box(-2.32,.32,28,1.36,.64,1.36,cream,true)
  const strips=[]
  let floor,origin,terrain,obstacles
  function buildStairs(){
    strips.length=steps.length=0
    const edge=tip+9.6,foot=terrain(...world(0,edge))+.02
    floor=Math.max(foot+3.2,terrain(dx,dz)+.13)
    for(const r of rooms)for(let i=0;i<=Math.ceil(r.w);i++)for(let j=0;j<=r.d;j++)
      floor=Math.max(floor,terrain(...world(r.x+Math.min(r.w,i),r.z+j))+.13)
    for(let z=0;z<=tip;z++)for(let x=-4;x<=(z<14?13:3);x++)
      floor=Math.max(floor,terrain(...world(x,z))+.08)
    function slab(l,r,a,b,h){
      const x=(l+r)/2,z=(a+b)/2,w=r-l,d=b-a
      strips.push({l,r,a,b,x,z,w,d,h})
      steps.push({x,y:h-2.5,z,w,h:5,d,col:stone,roll:0,yaw:0})
      steps.push({x,y:h-.038,z:b-.035,w:w-.01,h:.064,d:.072,col:cream,roll:0,yaw:0})
    }
    slab(L,upper,0,tip,0)
    slab(upper,upper+9.6,0,14,0)
    const n=Math.max(10,Math.ceil((floor-foot)/.36))
    let t=0
    for(let i=0;i<=2*n;i++){
      const next=i===2*n?9.6:t+(i===n?landing:run*10/n)
      const h=-(i<n?i+1:i)*(floor-foot)/(2*n)
      slab(L,upper+next,tip+t,tip+next,h)
      slab(upper+t,upper+next,14,tip+t,h)
      t=next
    }
  }
  // Both pairs slide in a parallel plane behind fixed sidelights.
  const leaves=[0,9].flatMap(center=>sides.map(k=>({center,k,x:center+k*half/2,
    z:-.145,w:half,d:.072,yaw:0,t:0})))
  let last=0
  function update(mount=false){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    if(now===last&&mount!==true)return
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    for(const l of leaves){
      const near=Math.abs(x-l.center)<3.1&&Math.abs(z)<3.8&&Math.abs(p.y-origin.y-floor)<2.6
      l.t=mount===true&&near?1:Math.max(0,Math.min(1,l.t+dt*(near?3.5:-2)))
      l.x=l.center+l.k*(half/2+(half+.045)*l.t)
      if(l.mesh)l.mesh.position.x=l.x
      if(l.hit){
        const [u,v]=world(l.x,l.z)
        l.hit.x=origin.x+u;l.hit.z=origin.z+v
      }
    }
  }
  const groundBlocks=blocks.filter(p=>p.y-p.h/2<1.85&&p.y+p.h/2>.13&&p.z>=back&&p.z<=0)
  const openBlocks=[...groundBlocks,...leaves.map(l=>({...l,y:head/2,h:head,
    x:l.center+l.k*(1.5*half+.045)}))]
  for(const p of openBlocks)for(const r of rooms){
    const l=Math.max(p.x-p.w/2,r.x),u=Math.min(p.x+p.w/2,r.x+r.w)
    const a=Math.max(p.z-p.d/2,r.z),b=Math.min(p.z+p.d/2,r.z+r.d)
    if(l>=u||a>=b)continue
    plan.footprints.push({kind:p.h>1.8?'partition':'furniture',points:[[l,a],[u,a],[u,b],[l,b]]})
  }
  const contains=(p,x,z)=>{
    const u=x-p.x,v=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    return Math.abs(u*c-v*s)<p.w/2&&Math.abs(u*s+v*c)<p.d/2
  }
  const art={id,door,entryId:id+'-0',approach:tip+10.6,plans,
    components:[{id:'curtain',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'lamp-'+i,glass:false,lightSource:true,light:{position,floorId:'PT',groupId:id,kind:'lamp',
        color:'#ffe5bf',control:'always'}}))],
    wall(){},
    roof(host,cap){return {clipped:true,height:()=>cap}},
    splitContact:()=>true,
    // When the lantern is encoded as a ring its own curb replaces any
    // courtyard extrusion. Its opening above the steel grid stays clear.
    innerRingArt:{splitContact:()=>true,drawElevation(b,{box,x,z,u,v,l,top}){
      box((x+u)/2,top+.21,(z+v)/2,l,.42,.15,Math.atan2(z-v,u-x),grey)
      return true
    }},
    tickEntry:update,
    paved(p,q){
      const [x,z]=local(p,q)
      return stair(x,z)||!!locate(x,z)
    },
    blockedAt(p,q){
      const [x,z]=local(p,q)
      if(x< -16||x>20||z>42||z< -98)return false
      update()
      if(blocks.some(r=>r.y-r.h/2<1.85&&contains(r,x,z))||leaves.some(r=>contains(r,x,z)))return true
      if(stair(x,z)||locate(x,z))return false
      let inside=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[u,v]=rim[j]
        if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
      }
      return inside
    },
    walkAt(p,q){
      if(floor==null)return
      const [x,z]=local(p,q)
      if(locate(x,z))return floor
      if(stair(x,z)){
        const r=strips.find(r=>x>=r.l&&x<=r.r&&z>=r.a&&z<=r.b)
        if(r)return floor+r.h
      }
    },
    mapAt(p,q,y){
      if(floor==null)return
      const [x,z]=local(p,q),room=locate(x,z)
      const feet=y+terrain(dx,dz)-floor
      if(!room||z>=-.23||feet<-.55||feet>3.45)return
      return {name,plans,obstacles,id:'PT',room:room.name,x,z,planAngle:-angle,outline:true}
    },
    interior(host,{ground,offset,store,solid}){
      terrain=ground;origin=offset
      buildStairs()
      host.doors.push({...door,y:floor},{...door,x:world(9,0)[0],z:world(9,0)[1],primary:false,y:floor})
      obstacles=undefined
      if(!store||!offset)return
      function contact(x,z,w,d,lo,hi,kind='smooth',yaw=0,extra={noGrip:true}){
        const [u,v]=world(x,z)
        return store.add(solid(offset.x+u,offset.z+v,w/2,d/2,angle+yaw,
          offset.y+floor+lo,offset.y+floor+hi,kind,extra))
      }
      for(const p of blocks)contact(p.x,p.z,p.w,p.d,p.y-p.h/2,p.y+p.h/2,'smooth',p.yaw)
      for(const r of rooms)contact(r.x+r.w/2,r.z+r.d/2,r.w,r.d,-4.5,0,'roof')
      for(const r of strips)contact(r.x,r.z,r.w,r.d,r.h-5,r.h,'roof',0,{stair:true,noGrip:true})
      for(const l of leaves)l.hit=null
      update(true)
      for(const l of leaves)l.hit=contact(l.x,l.z,l.w,l.d,0,head,'smooth',0,
        {sweepRadius:2.6,noGrip:true})
      obstacles=openBlocks.map(p=>[p.x,p.y-p.h/2,p.z,p.w,p.h,p.d])
    },
    drawElevation(host,{i,T,parent,signs}){
      if(i!==0)return true
      const y=floor??host.base+3.2
      const root=new T.Group()
      root.position.set(dx,y,dz);root.rotation.y=angle;parent.add(root)
      const [a,b]=world(.65,2.62)
      signs.push({name,engraved:true,theme:{tint:cream},plaque:y+3.74,letterHeight:.21,
        projection:.02,front:{a,c:b,nx:Math.sin(angle),nz:Math.cos(angle),l:7.8}})
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[...rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,
        bottom:-.22,top:H+.2})),{x:4.4,z:2,w:19,t:4,bottom:-.22,top:10.02}])
      const materials=[]
      carve(T,root,cx,cz,materials)
      const geometry=new T.BoxGeometry()
      const leafGlass=new T.MeshPhongMaterial({color:'#acccdb',transparent:true,opacity:.3,depthWrite:false})
      const trim=new T.MeshStandardMaterial({color:grey})
      for(const leaf of leaves){
        const g=leaf.mesh=new T.Group()
        root.add(g)
        g.position.set(leaf.x,0,leaf.z)
        for(const [x,h,w,t,d,mat] of [[0,head/2,half,head,.044,leafGlass],
          [0,.06,half,.12,.07,trim],[0,head-.05,half,.1,.07,trim],
          [0,1.49,half,.06,.07,trim],[-leaf.k*.526,head/2,.065,head,.07,trim]]){
          const m=new T.Mesh(geometry,mat)
          m.userData.glass=mat===leafGlass
          m.scale.set(w,t,d);m.position.set(x,h,0);g.add(m)
        }
      }
      for(const [i,row] of lights.entries()){
        if(i!==0&&i!==2&&i!==5&&i!==1)continue
        const light=new T.PointLight(0xffe2be,68,15,2)
        light.position.set(row[0],row[1]-.12,row[2])
        root.add(light)
      }
      for(const [x,z] of seats){
        const [u,v]=world(x,z)
        if(origin)addBench(parent,new T.Matrix4().makeRotationY(angle).setPosition(u,y,v),origin)
      }
      const colors=parts.filter(p=>p.col!=='light').concat(steps)
      const gap=(host.eave??host.base+host.height)-y-H
      if(gap>.001)for(let j=0;j<rim.length;j++){
        const [x,z]=rim[j],[u,v]=rim[(j+1)%rim.length]
        colors.push({x:(x+u)/2,z:(z+v)/2,y:H+gap/2,w:Math.hypot(x-u,z-v),
          h:gap,d:.26,roll:0,yaw:Math.atan2(z-v,u-x),col:cream})
      }
      const sources=parts.filter(p=>p.col==='light')
      for(const rows of [colors,panes,sources]){
        const glass=rows===panes,lit=rows===sources
        const mat=glass?new T.MeshPhongMaterial({transparent:true,opacity:.31,depthWrite:false}):
          lit?new T.MeshBasicMaterial():new T.MeshLambertMaterial()
        if(rows===colors){
          mat.onBeforeCompile=shader=>{
            shader.vertexShader='varying vec3 pt;\n'+shader.vertexShader.replace('#include <begin_vertex>',
              '#include <begin_vertex>\npt=(instanceMatrix*vec4(position,1.)).xyz;')
            shader.fragmentShader='varying vec3 pt;\n'+shader.fragmentShader.replace('#include <color_fragment>',
              `#include <color_fragment>
              float grain=sin(dot(pt,vec3(71.,29.,13.)))*cos(pt.z*64.+pt.y*59.);
              diffuseColor.rgb*=1.+.023*grain;
              if(abs(pt.y)<.004){
                vec2 uv=vec2(pt.x+pt.z,pt.x-pt.z)*1.65;
                vec2 joint=abs(fract(uv)-.5);
                vec2 fade=smoothstep(vec2(.006),vec2(.02)+fwidth(uv),joint);
                diffuseColor.rgb*=.72+.28*min(fade.x,fade.y);
              }`)
          }
        }
        const mesh=new T.InstancedMesh(geometry,mat,rows.length),pose=new T.Object3D()
        rows.forEach((p,n)=>{
          pose.position.set(p.x,p.y,p.z)
          pose.rotation.set(p.tilt||0,p.yaw,p.roll)
          pose.scale.set(p.w,p.h,p.d);pose.updateMatrix()
          mesh.setMatrixAt(n,pose.matrix)
          mesh.setColorAt(n,new T.Color(glass?'#acc5d4':lit?'#ffe7b7':p.col))
        })
        mesh.userData.lightSource=lit;mesh.userData.glass=glass
        if(glass)mesh.onBeforeRender=()=>update()
        materials.push(mat)
        root.add(mesh)
      }
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        covers.delete(root)
        for(const l of leaves)if(l.mesh?.parent===root)l.mesh=null
        for(const m of [...materials,leafGlass,trim])m.dispose()
        geometry.dispose()
      })
      return true
    }}
  return art
}

// Reviewed 2026-12-28 against 05cdc0a4d7 altar and sightline.
// https://www.reed.edu/ara-pacis/meier/exterior/back/back-1.php
// https://www.reed.edu/ara-pacis/altar/front-entrance-west/front-facade-1/PA023439.jpg
// https://www.reed.edu/ara-pacis/altar/front-entrance-west/numa-aeneas-1/PA023162.jpg
// https://www.reed.edu/ara-pacis/altar/front-entrance-west/romulous-remus-1/P7101266.jpg
// https://www.reed.edu/ara-pacis/altar/back-entrance-east/front-facade-1/PA023401.jpg
// https://www.reed.edu/ara-pacis/altar/back-entrance-east/roma-1/
// Reed photographs 2008. Museum south = original west. Viewer left
// Lupercal, right sacrifice. Opposite face Tellus/Pax and fragmentary
// Roma. Identifications debated. The scrolls, folds, figures and breaks
// are original schematic studies, not tracings or restored portraits.
// Generate shallow mesh relief and baked recess shading from one height
// field per motif. Texture and geometry are reused on repeated registers.
function carve(T,root,x,z,materials){
  const cache=new Map()
  function study(kind){
    if(cache.has(kind))return cache.get(kind)
    const c=document.createElement('canvas')
    c.width=512;c.height=320
    const g=c.getContext('2d',{willReadFrequently:true})
    g.scale(2,2);g.lineCap='round';g.lineJoin='round'
    const tone=v=>'rgb('+v+','+v+','+v+')'
    g.fillStyle=tone(40);g.fillRect(0,0,256,160)
    function stroke(path,w,v){
      g.strokeStyle=tone(v);g.lineWidth=w;g.stroke(new Path2D(path))
    }
    function shape(path,v){
      g.fillStyle=tone(v);g.fill(new Path2D(path))
    }
    function oval(a,b,r,h,v,t=0){
      g.fillStyle=tone(v);g.beginPath();g.ellipse(a,b,r,h,t,0,Math.PI*2);g.fill()
    }
    function robe(a,b,s,level){
      g.save();g.translate(a,b);g.scale(s,s)
      oval(0,0,13,16,level)
      oval(-5,-1,9,12,level+24);oval(-13,1,3,2,level+15)
      shape('M-12 14 Q-29 19 -21 55 L-15 114 L12 114 Q15 86 22 60 L15 17 L9 10 Z',level)
      stroke('M11 16 Q18 36 9 53 Q0 56 -20 40 M-12 22 Q-24 43 -43 45',9,level+13)
      for(let j=0;j<5;j++){
        g.translate(0,8)
        stroke('M12 46 Q5 61 -13 68',3,level+40-j*4)
      }
      g.restore()
    }
    if(kind==='scroll'){
      for(const k of [-1,1]){
        g.save();g.translate(128,145);g.scale(k,-1)
        for(const [a,b,r] of [[44,44,35],[93,94,26],[30,106,21],[99,31,16]]){
          g.beginPath();g.moveTo(0,0)
          for(let j=0;j<70;j++){
            const d=r*(1-j/73),t=j*.154-1.62
            g.lineTo(a+d*Math.cos(t),b+d*Math.sin(t))
          }
          g.strokeStyle=tone(145);g.lineWidth=4;g.stroke()
          for(let j=0;j<9;j++){
            const t=j*.63
            oval(a+(r+2)*Math.cos(t),b+(r+2)*Math.sin(t),7,3,115+j*7,t+.8)
          }
          oval(a,b,5,5,224)
        }
        for(let j=0;j<6;j++)oval(7,14+j*17,15,4,177,-.8)
        g.restore()
      }
    }else if(kind==='lupercal'){
      stroke('M128 147 Q94 75 134 7 M112 80 L57 45 M113 57 L86 19 M142 150 L204 37 L239 90 L207 123 L191 141',2,80)
      robe(52,24,.99,109)
      stroke('M44 39 C-3 48 6 119 42 101 M34 13 Q54 -9 69 28',3,147)
      shape('M144 17 L177 10 L210 38 L192 68 L168 78 L130 60 Z',81)
      oval(190,83,10,12,145,.4)
      stroke('M68 144 Q83 82 138 88 L167 105 M95 119 Q122 103 149 145',2,89)
    }else if(kind==='sacrifice'){
      shape('M9 17 L45 4 L71 15 L68 39 L11 39 Z',103)
      robe(36,66,.57,111);robe(77,44,.83,162);robe(155,29,1.05,184)
      stroke('M141 20 Q171 -7 176 68 M175 43 L200 36 L209 73',6,132)
      oval(45,125,36,17,193);oval(76,127,14,10,205,.45)
      stroke('M23 131 L19 146 M60 133 L66 146',6,163)
      shape('M97 147 L97 102 L120 102 L129 147 Z',140)
    }else if(kind==='tellus'){
      robe(126,37,.89,168)
      for(const k of [-1,1]){
        oval(127+21*k,84,10,17,199,k*.6)
        oval(127+80*k,72,29,48,103,k*.3)
        robe(127+77*k,52,.55,137)
        oval(127+42*k,136,29,9,130)
      }
    }else if(kind==='roma'){
      stroke('M60 136 L96 76 L125 53 L125 31 L151 14 L175 45 L152 63 L174 104 L222 137 M95 82 L48 38',2,70)
      oval(129,93,39,12,157,-.16);oval(159,119,24,17,129,.35)
      stroke('M145 116 L160 108 L174 124',3,171)
    }else{
      for(let j=0;j<6;j++)robe(23+j*42,28+6*Math.cos(j),.95,105+j%3*29)
      robe(94,78,.53,170)
    }
    for(const a of [3,253])stroke('M'+a+' 0 v160',3,135)
    for(const b of [3,157])stroke('M0 '+b+' h256',3,145)
    const pixels=g.getImageData(0,0,512,320),d=pixels.data
    const height=new Uint8Array(512*320)
    for(let i=0;i<height.length;i++)height[i]=d[4*i]
    const sample=(i,j)=>height[Math.min(319,Math.max(0,j))*512+Math.min(511,Math.max(0,i))]
    for(let j=0;j<320;j++)for(let i=0;i<512;i++){
      const n=j*512+i,h=height[n]
      const slope=sample(i+3,j+3)-sample(i-3,j-3)
      const v=139+.38*h+.38*slope+7*Math.sin(n*71.53)+4*Math.cos(i*.09+j*.18)
      d[4*n]=v+13;d[4*n+1]=v+3;d[4*n+2]=v-12
    }
    g.putImageData(pixels,0,0)
    const map=new T.CanvasTexture(c)
    map.colorSpace=T.SRGBColorSpace
    const mat=new T.MeshStandardMaterial({map,roughness:.92})
    const geo=new T.PlaneGeometry(1,1,80,50),pos=geo.attributes.position
    for(let i=0;i<pos.count;i++)pos.setZ(i,.00042*sample(Math.round((pos.getX(i)+.5)*511),Math.round((.5-pos.getY(i))*319)))
    geo.computeVertexNormals()
    materials.push(geo,map,mat)
    cache.set(kind,[geo,mat]);return [geo,mat]
  }
  function panel(kind,a,b,h,w,d,yaw){
    const mesh=new T.Mesh(...study(kind))
    mesh.rotation.y=yaw;mesh.position.set(x+a,h,z+b);mesh.scale.set(w,d,1)
    mesh.name='Ara Pacis · '+kind;root.add(mesh)
  }
  for(const k of sides){
    for(const t of sides){
      const yaw=k>0?0:Math.PI
      panel(k>0?(t<0?'lupercal':'sacrifice'):(t>0?'tellus':'roma'),3.38*t,5.812*k,3.49,3.01,1.78,yaw)
      panel('scroll',3.38*t,5.812*k,1.65,3.01,1.41,yaw)
    }
    for(let j=-1;j<=1;j++){
      panel('procession',5.309*k,j*3.56,3.49,3.55,1.78,k*Math.PI/2)
      panel('scroll',5.309*k,j*3.56,1.65,3.55,1.41,k*Math.PI/2)
    }
  }
}
