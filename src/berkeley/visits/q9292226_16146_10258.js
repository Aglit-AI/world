// Wellington Museum, Queens Wharf. Q9292226 / OSM way 250856271.
// map-ref: wellington-bond-store-ground. References checked 2026-12-28.
// https://www.openstreetmap.org/way/250856271 · OpenFreeMap 20261220_080001_pt
// z14 16146/10258. Node 8779008204 projected to the long wharf frontage;
// bay inferred from red entrance photos, not the north ceremonial doorway.
// https://www.museumswellington.org.nz/wp-content/uploads/2025/07/WM-Access-Map-2505-1.3.pdf
// July 2025 access map text: metal entrance, Visitor Services, low light,
// seat, ramps. Diagram unavailable; dimensions and exhibit layout estimated.
// https://www.museumswellington.org.nz/wp-content/uploads/2021/04/Visiting-Wellington-Museum-Story-for-information3.pdf
// Two automatic glass sets and both public routes around the front desk.
// https://www.museumswellington.org.nz/wellington-museum/history/
// https://images.trvl-media.com/place/6108418/4f37668f-0e77-42e0-b7c0-93032cdeec31.jpg
// https://s3-media0.fl.yelpcdn.com/bphoto/mXA5JEZSxHDnBszUtiCyLQ/o.jpg
// https://wellingtonnz.bynder.com/transform/459aa75b-6f5b-4a62-87cc-482c2ae443f6/Wellington-Museum-22
// https://saltertonartsreview.com/wp-content/uploads/2025/12/IMG-20241220-WA0288-1024x768.jpg
// 2026-12-28 recheck: https://www.museumswellington.org.nz/accessibility-wellington-museum/
// confirms four floors but linked diagram still unavailable. Do not infer
// lift, toilet or stair positions. Retain earlier photo interpretation.
// Timber, lanterns, blue round display and vitrines observed. Interpretive
// objects. No assumed doors to shop, WC, ramps, lift or upper galleries.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../anime/look/palette.js'

const id='Q9292226',name='Wellington Museum',H=4.2,clear=2.36,apron=3.6
const red='#b53e28',slate='#607188',trim='#e4e4dd',oak='#875131',dark='#422e24'
const iron='#283136',brass='#c49a57',blue='#225d92',sides=[-1,1]
function inside(r,x,z){
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j]
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)hit=!hit
  }
  return hit
}

export function apply(data,frame,key,i,j){
  if(i!==16146||j!==10258)return
  const ref=(a,b)=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+(1884+b)/4096)/16384)))*180/Math.PI,
    (i+(1434+a)/4096)*360/16384-180)
  const marks=[[-11,-88],[3,4],[8,38],[-26,44],[-45,-84],[19,24]].map(p=>ref(...p))
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.[0]||b.campusArt||b.authored||b.protected||b.profile||b.model||b.part||b.lift||b.tiered||b.residence)continue
    const rim=b.rim[0],indices=marks.map(([x,z])=>rim.findIndex(([u,v])=>Math.hypot(x-u,z-v)<.92))
    if(indices.includes(-1))continue
    const [n,s]=indices,N=rim.length
    const edge=(n+1)%N===s?n:(s+1)%N===n?s:-1
    if(edge<0)continue
    const [a,d]=rim[n],[u,v]=rim[s],len=Math.hypot(a-u,d-v)
    const angle=Math.atan2(v-d,a-u),c=Math.cos(angle),sn=Math.sin(angle)
    const [mx,mz]=frame.position(-41.2851909,174.7781713)
    const right=(a-mx)*c-(d-mz)*sn,left=right-len
    if(right<14||right>19||left> -23.5)continue
    const X=a-right*c,Z=d+right*sn
    const world=(x,z)=>[X+x*c+z*sn,Z-x*sn+z*c]
    const local=(x,z)=>[(x-X)*c-(z-Z)*sn,(x-X)*sn+(z-Z)*c]
    const art=visit(data,b.rim,edge,world,local,angle,left,right)
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,shape:'flat',height:13.4,
      pitched:false,levels:3,unknown:false,colour:slate,tile:'#374658'})
    return
  }
}

function visit(data,rings,edge,world,local,angle,left,right){
  const [X,Z]=world(0,0),[sx,sz]=world(0,-.125)
  const door={id:id+'-wharf',x:sx,z:sz,length:clear-.08,width:clear-.08,normal:angle,primary:true,thresholdDepth:apron}
  const rooms=[],glazingLines=[],doors=[],features=[],footprints=[],furniture=[],obstacles=[]
  const plans=[{building:id,id:'G',floorLabel:'G',revision:4,y:0,trainingEligible:false,glazingLines,partial:true,estimated:true,
    mapOrigin:'generated-collision',rooms,doors,features,footprints,furniture}]
  // +x toward the north end, +z out to the wharf. All contacts and
  // markers share the same signed plan coordinates as the room boxes.
  function room(key,title,x,z,w,d){
    rooms.push({id:key,name:title,x,z,w,d,estimated:true,kind:'hall'})
  }
  room('entry','Entrance',-2.7,-3.8,5.4,3.8)
  room('desk','Visitor Services',-6,-13.4,12,9.6)
  room('bond','The Bond Store',-23,-13.4,17,11.1)
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w+.0001&&z>=r.z&&z<=r.z+r.d+.0001)
  const voidAt=(x,z)=>rings.slice(1).some(r=>inside(r,x,z))
  const paving=(x,z)=>Math.abs(x)<=2.7&&z>=0&&z<=apron
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>paving(...local(x,z))||prior?.(x,z)
  }
  features.push({kind:'exit',id:id+'-wharf',x:0,z:-.125,name:'Queens Wharf',publicEntry:true,outdoors:true,to:[]})
  // Public stopping points, clear of cases on the complete out-and-back loop.
  features.push(
    {id:'services',kind:'counter',name:'Visitor Services',x:-3.06,z:-8.5,to:[]},
    {id:'cases',kind:'activity',name:'Display cases',x:-12.6,z:-4.56,to:[]},
    {id:'cargo',kind:'activity',name:'Bonded cargo',x:-18.53,z:-7.85,to:[]},
    {id:'sacks',kind:'activity',name:'Stacked sacks',x:-21.43,z:-7.85,to:[]},
    {id:'table',kind:'activity',name:'Cargo records',x:-15,z:-9.65,to:[]})
  const pieces=[],panes=[],blocks=[],leaves=[],lights=[],seats=[]
  function add(x,z,y,w,d,h,color){
    const batch=color==='glass'?panes:pieces
    batch.push({x,z,y,w,d,h,color})
  }
  function contact(x,z,w,d,lo,hi){
    blocks.push({x,z,w,d,lo,hi})
    obstacles.push([x,lo,z,w,hi-lo,d])
  }
  function partition(x,z,w,d,color){
    add(x,z,H/2,w,d,H,color)
    contact(x,z,w,d,0,H)
    const a=x-w/2,b=x+w/2,u=z-d/2,v=z+d/2
    footprints.push({kind:'partition',points:[[a,u],[b,u],[b,v],[a,v]]})
  }
  function item(x,z,w,d,h){
    contact(x,z,w,d,0,h)
    furniture.push([x,z,w,d])
  }
  function light(x,z,y,w=.38,d=.38){
    add(x,z,y+.065,w+.07,d+.07,.1,iron)
    add(x,z,y,w,d,.035,LANTERN)
    lights.push([x,y,z])
  }
  const slide=(k,t)=>k*(clear/4+t*(clear/2+.075))
  for(const z of [0,-3.8]){
    doors.push([0,z-.125,clear-.08,0])
    for(const k of sides){
      const w=2.7-clear/2
      glazingLines.push([k*clear/2,z,k*2.7,z])
      // Stop the fixed lights at the opaque header instead of embedding
      // the top metre and a half of transparent material in the lintel.
      add(k*(clear/2+w/2),z,1.35,w,.06,2.7,'glass')
      contact(k*(clear/2+w/2),z,w,.06,0,2.7)
      const a=k*clear/2,b=k*2.7
      footprints.push({kind:'partition',points:[[a,z-.03],[b,z-.03],[b,z+.03],[a,z+.03]]})
      for(const x of [clear/2,2.63]){
        add(k*x,z,1.37,.08,.15,2.74,iron)
        contact(k*x,z,.08,.15,0,2.74)
      }
      const leaf={k,z:z-.125,t:0,x:slide(k,0)}
      leaves.push(leaf)
      leaf.rect=[slide(k,0),0,leaf.z,clear/2,2.67,.074]
    }
    add(0,z,3.45,5.4,.23,1.5,z===0?red:dark)
    contact(0,z,5.4,.23,2.7,H)
    add(0,z-.1,2.75,5.4,.32,.13,iron)
  }
  for(const k of sides){
    partition(k*2.7,-1.9,.16,3.8,trim)
    partition(k*4.35,-3.8,3.3,.16,trim)
  }
  partition(6,-8.6,.18,9.6,trim)
  partition(-8.5,-13.4,29,.18,dark)
  partition(-23,-7.85,.18,11.1,dark)
  partition(-14.5,-2.3,17,.18,oak)
  // Both documented passages are doorless. The return bypasses the blue
  // display, with no barrier or one-way trigger at the desk.
  for(const [a,b] of [[2.3,4.25],[6.95,10.05],[12.75,13.4]])partition(-6,-(a+b)/2,.2,b-a,dark)
  for(const z of [-5.6,-11.4]){
    doors.push([-6,z,0,2.7])
    add(-6,z,3.6,.3,2.7,1.2,oak)
    contact(-6,z,.3,2.7,3,H)
    if(z===-11.4)add(-5.832,z,3.49,.036,1.48,.44,iron)
  }
  for(const r of rooms){
    const x=r.x+r.w/2,z=r.z+r.d/2
    add(x,z,-.11,r.w,r.d,.22,r.id==='bond'?dark:'#635d58')
    add(x,z,H+.1,r.w,r.d,.2,r.id==='bond'?dark:trim)
  }
  for(let i=0;i<66;i++)add(-14.5,-13.4+(i+.5)*11.1/66,.004,16.97,11.1/66-.007,.008,
    ['#75492f','#805537','#87583d','#71442d'][i%4])
  for(let x=-22.5;x< -6;x+=.68)add(x,-7.85,4.05,.16,11.1,.3,oak)
  for(const x of [-20,-15,-10]) {
    add(x,-7.85,3.75,.34,11.1,.35,dark)
    for(const z of [-3.25,-12.42]){
      partition(x,z,.31,.31,oak)
      for(const y of [.23,3.44])add(x,z,y,.41,.41,.19,iron)
    }
  }
  // Reception desk, lit information displays and timber slatted fascia.
  item(-4.57,-8.5,1.3,3,1.12)
  add(-4.57,-8.5,.51,1.2,2.94,1.02,dark)
  add(-4.57,-8.5,1.07,1.3,3,.1,trim)
  for(let i=0;i<24;i++)add(-3.95,-9.9+i*.12,.53,.062,.073,.96,oak)
  for(const z of [-9.25,-7.75]){
    add(-4.53,z,1.28,.12,.09,.34,iron)
    add(-4.53,z,1.5,.09,.61,.39,iron)
    add(-4.48,z,1.5,.018,.53,.31,blue)
  }
  // Old gallery seat was 12.5 - 11.6 - .5 - .275 = .125 m from
  // the barrels. Use the unobstructed rear bay between posts instead.
  for(const [x,z] of [[3.7,-12.98],[-12.6,-12.98]]){
    for(let n=-2;n<=2;n++)add(x,z+n*.11,.47,2.78,.102,.1,oak)
    for(const k of sides)add(x+k,z,.21,.14,.42,.5,iron)
    item(x,z,2.78,.55,.52);seats.push([x,z])
  }
  for(const [x,z] of [[0,-1.9],[-3,-6],[2,-6],[-3,-11],[2,-11]])light(x,z,4.05,.74,.46)
  // Glazed cargo table, stacked cases and brass-banded maritime objects.
  const barrels=[]
  const woodTint='#b28354'
  function cargo(x,z,y,w,d,h){
    add(x,z,y+h/2,w,d,h,oak)
    for(const k of sides){
      add(x+k*w*.36,z,y+h/2,.064,d+.026,h+.028,dark)
      add(x,z+k*d/2,y+.1,w,.043,.13,woodTint)
      add(x,z+k*d/2,y+h-.1,w,.043,.13,woodTint)
    }
  }
  for(const z of [-4.1,-11.6]){
    for(const x of [-21.67,-20.55]){
      item(x,z,1.06,1.1,1.48)
      cargo(x,z,0,1.04,1.08,.77)
      cargo(x,z,.77,.92,.98,.7)
    }
    for(const x of [-19.16,-18]){
      item(x,z,1,1,1.25)
      barrels.push([x,z])
    }
  }
  // Ground-floor reconstructed cargo, Salterton Arts Review March 2025.
  // https://saltertonartsreview.com/wp-content/uploads/2025/12/IMG-20241220-WA0248-1024x768.jpg
  // Stack against timber lining, beside casks. Interpretive staging inside
  // the existing gallery. A clear return links the two aisles behind the
  // freestanding cases without cutting a portal in the external wall.
  const crateX=-20,sackX=-22.52,sackZ=-7.85
  item(crateX,sackZ,1.38,3.18,1.84)
  for(let i=-1;i<=1;i++){
    const z=sackZ+i*1.05
    cargo(crateX,z,0,1.22,.98,.88)
    cargo(crateX,z,.88,1.14,.93,.92)
    for(const y of [.44,1.34]){
      add(crateX+.62,z,y,.11,.44,.23,trim)
      for(let j=-1;j<=1;j++)add(crateX+.679,z,y+j*.055,.008,.25+.04*j,.022,dark)
    }
  }
  item(sackX,sackZ,.76,3.06,2.02)
  for(let j=-2;j<=2;j++)add(sackX,sackZ+j*.61,.05,.75,.596,.1,dark)
  add(-21.45,sackZ,3.64,.045,.045,.52,iron)
  light(-21.45,sackZ,3.29,.32,.54)
  item(-15,-7.85,3.6,1.56,1.35)
  for(const k of sides)for(const t of sides)add(-15+k*1.6,-7.85+t*.62,.45,.14,.14,.9,dark)
  add(-15,-7.85,.91,3.6,1.56,.17,oak)
  add(-15,-7.85,1.31,3.46,1.44,.02,'glass')
  for(const k of sides){
    add(-15,-7.85+k*.735,1.148,3.5,.02,.306,'glass')
    add(-15+k*1.74,-7.85,1.148,.02,1.45,.306,'glass')
  }
  for(const k of sides){
    add(-15,-7.85+k*.75,1.32,3.58,.055,.055,brass)
    add(-15+k*1.76,-7.85,1.32,.055,1.54,.055,brass)
  }
  for(let j=0;j<7;j++){
    add(-16.32+.44*j,-7.85,1.01,.36,.68,.028,trim)
    for(let n=-2;n<=2;n++)add(-16.32+.44*j,-7.85+n*.085,1.03,.23,.014,.01,slate)
  }
  for(const x of [-12.6,-8.3]){
    item(x,-3.04,2.55,1,2.52)
    add(x,-3.04,.27,2.55,1,.54,dark)
    add(x,-3.04,1.52,2.48,.98,1.98,'glass')
    for(const k of sides)add(x+k*1.24,-3.04,1.52,.07,1,2,brass)
    for(const y of [.63,1.21,1.8,2.42]){
      add(x,-3.04,y,2.5,.96,.055,oak)
      if(y<2)for(let j=-2;j<=2;j++){
        add(x+j*.42,-3.04,y+.17,.21,.26,.29,j%2?blue:brass)
        add(x+j*.42,-3.04,y+.36,.08,.12,.12,iron)
      }
    }
    light(x,-3.04,2.46,2.26,.31)
  }
  for(const x of [-21,-17.5,-13.5,-9])for(const z of [-5.4,-10.3]){
    add(x,z,3.67,.044,.044,.7,iron)
    light(x,z,3.28,.45,.45)
  }
  // Red suspended lanterns beside the aisle, IMG-20241220-WA0288.
  for(const x of [-20,-15,-10])for(const z of [-4.37,-11.33]){
    add(x,z,3.44,.045,.045,.27,iron)
    add(x,z,3.16,.245,.245,.31,'#b43424')
    for(const h of [2.99,3.33])add(x,z,h,.285,.285,.052,iron)
    for(const k of sides)add(x+k*.121,z,3.16,.022,.05,.31,iron)
    add(x,z,2.957,.19,.19,.018,LANTERN)
    lights.push([x,2.957,z])
  }
  const dialX=-9.55,dialZ=-7.85
  // Story for Information pp 6–7 and WellingtonNZ Museum 22.
  // Both desk passages work in both directions. Neither is an outside exit.
  features.push({kind:'activity',id:'blue-circle',name:'Blue circle',x:dialX+1.72,z:dialZ,to:[]})
  item(dialX,dialZ,1.78,1.78,2.28)
  contact(dialX,dialZ,.36,.36,2.24,3.05)
  contact(dialX,dialZ,2.94,2.94,3.02,3.23)
  // Keep the original surveyed perimeter except this exact wharf face.
  // Rebuild all of it around the red bay so no shell remains across either track.
  for(const [a,b] of [[left,-2.7],[2.7,right]]){
    const x=(a+b)/2,w=b-a
    add(x,0,1.27,w,.31,5.86,slate)
    contact(x,0,w,.31,-1.66,H)
    const count=Math.max(1,Math.round(w/5.4))
    for(let j=0;j<count;j++){
      const u=a+(j+.5)*w/count
      for(const y of [2.04,6.55,10.8])for(const k of sides){
        const v=u+k*.62
        add(v,.175,y,1.04,.12,2.32,trim)
        add(v,.25,y,.82,.055,2.08,iron)
        add(v,.291,y,.77,.025,1.99,'glass')
        add(v,.323,y+.36,.92,.07,.075,trim)
      }
      add(a+j*w/count,.21,6.6,.22,.2,13.2,trim)
    }
  }
  add((right+left)/2,0,8.8,right-left,.31,9.2,slate)
  add(0,.2,6.58,5.4,.14,4.44,red)
  for(const k of sides){
    add(k*2.68,.25,4.36,.28,.27,8.72,trim)
    add(k*.55,.3,6.55,1.1,.11,2.5,trim)
    add(k*.55,.37,6.55,.82,.09,2.14,iron)
    add(k*.55,.42,6.91,.9,.06,.09,trim)
    for(let j=0;j<15;j++){
      const x=(j+.5)*.18
      const y=2.87+.39*Math.sqrt(1-(x/2.7)**2)
      add(k*x,.18,(y+3.35)/2,.181,.26,3.35-y,red)
      add(k*x,.29,y,.182,.15,.115,trim)
    }
    for(const x of [3.7,5.4]){
      add(k*x,3.35,.46,.18,.18,.92,iron)
      add(k*x,3.35,.92,.22,.22,.09,brass)
      contact(k*x,3.35,.2,.2,0,.97)
    }
  }
  for(const y of [4.25,8.8,13.28]){
    add((right+left)/2,.19,y,right-left,.54,.22,trim)
  }
  add(0,.26,3.74,4.36,.14,.62,trim)
  add(0,.34,3.74,4.17,.05,.48,red)
  add(-4.54,-8.56,2.78,2.93,.12,.52,iron)
  for(const x of [-5.54,-3.54])add(x,-8.56,3.62,.033,.033,1.16,brass)
  // Preserve live leaf bounds for both tracks. Only route review may
  // consider the fully open positions, after all four leaves mount.
  const opened=obstacles.concat(leaves.map(l=>[slide(l.k,1),...l.rect.slice(1)]))
  for(const l of leaves)obstacles.push(l.rect)
  const reviewObstacles=()=>leaves.every(l=>!l.held&&l.group?.parent&&l.hit)?opened:obstacles
  let origin,floor,ground,last=0,grid
  function sync(l){
    l.rect[0]=l.x=slide(l.k,l.t)
    if(l.group)l.group.position.set(l.x,0,l.z)
    if(l.hit){
      const [x,z]=world(l.x,l.z)
      l.hit.x=origin.x+x;l.hit.z=origin.z+z
    }
  }
  // Inward edge of each moving panel, expressed on its own signed axis.
  // Clamp both sweeps, including the side pocket during an opening.
  function advance(l,x,z,y,dt,mount){
    const stroke=clear/2+.075,at=l.t*stroke
    const target=Math.abs(x)<2.6&&Math.abs(z-l.z)<3.35&&Math.abs(y)<2.8?stroke:0
    let next=mount?at:at+Math.max(-dt*2.8*stroke,Math.min(dt*2.8*stroke,target-at))
    const radius=Math.max(.4,G.player?.shape?.r??.4)+.01
    const gap=Math.max(0,Math.abs(z-l.z)-.037)
    l.held=false
    if(gap<radius&&y<2.67&&y> -2){
      const reach=Math.sqrt(radius*radius-gap*gap)
      const low=x*l.k-reach-clear/2,high=x*l.k+reach
      if(at<=low)next=Math.min(next,low)
      else if(at>=high)next=Math.max(next,high)
      else if(mount)next=high<=stroke?stroke:low>=0?0:at
      else next=x*l.k>at+clear/4?Math.min(next,at):Math.max(next,at)
      l.held=next<high&&next>low||next<=low&&low<stroke
    }
    if(at===next)return
    l.t=next/stroke
    sync(l)
  }
  function update(){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    if(dt<.004)return
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    for(const l of leaves)advance(l,x,z,p.y-origin.y-floor,dt,false)
  }
  // Same triangle diagonal and heights as the threshold paving below.
  function apronHeight(x,z){
    const u=(x+2.7)/.45,v=z/.45,i=Math.min(11,Math.floor(u)),j=Math.min(7,Math.floor(v))
    const a=grid[j][i],b=grid[j][i+1],c=grid[j+1][i+1],d=grid[j+1][i]
    return u-i>v-j?a+(b-a)*(u-i)+(c-b)*(v-j):a+(d-a)*(v-j)+(c-d)*(u-i)
  }
  return {id,door,entryId:id+'-wharf',edgeHall:true,approach:apron,pitch:-.08,tickEntry:update,
    components:[{id:id+'/blue-canopy',glass:false,lightSource:true,light:{kind:'lamp',position:[dialX,2.64,dialZ],floorId:'G',color:'#429aff',control:'always',groupId:id}},{id:id+'/glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:id+'/lamp/'+i,glass:false,lightSource:true,light:{kind:'panel',position,
        floorId:'G',color:position[1]===2.957?'#ff7643':'#ffe3ba',control:'always',groupId:id}}))],
    splitContact:i=>i===edge,
    wall(b,{x,z,u,v,l,wall,box}){
      if(l>.4)box((x+u)/2,wall-.15,(z+v)/2,l,.22,.34,-Math.atan2(v-z,u-x),trim)
    },
    roof(b,cap,{box}){
      const [x,z]=world((right+left)/2,0)
      box(x,cap+.04,z,right-left,.14,.47,angle,trim)
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(voidAt(px,pz))return false
      update()
      if(blocks.some(p=>p.lo<1.85&&p.hi>.13&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)||
        leaves.some(l=>Math.abs(x-l.x)<clear/4&&Math.abs(z-l.z)<.037))return true
      return !locate(x,z)&&!paving(x,z)&&inside(rings[0],px,pz)
    },
    walkAt(px,pz){
      if(!grid||voidAt(px,pz))return
      const [x,z]=local(px,pz)
      if(paving(x,z)){update();return apronHeight(x,z)}
      if(locate(x,z)){update();return floor}
    },
    mapAt(px,pz,y){
      if(floor==null||voidAt(px,pz))return
      const [x,z]=local(px,pz),r=locate(x,z),feet=y+ground(sx,sz)-floor
      if(!r||z>=-.125||feet<-.7||feet>2.95)return
      return {name,building:id,plans,obstacles,reviewObstacles,id:'G',room:r.name,x,z,planAngle:-angle,outline:true}
    },
    interior(b,ctx){
      const {store,offset,solid,tri}=ctx
      ground=ctx.ground;origin=offset
      floor=ground(X,Z)+.07
      for(const r of rooms){
        const m=Math.ceil(r.w),n=Math.ceil(r.d)
        for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
          const p=world(r.x+r.w*i/m,r.z+r.d*j/n)
          if(!voidAt(...p))floor=Math.max(floor,ground(...p)+.07)
        }
      }
      grid=Array.from({length:9},(_,j)=>Array.from({length:13},(_,i)=>{
        if(!j)return floor
        const g=ground(...world((i-6)*.45,j*.45))+.015
        return Math.max(g,floor+(g-floor)*j/8)
      }))
      const pt=(i,j)=>{const [x,z]=world((i-6)*.45,j*.45);return [x,grid[j][i],z]}
      for(let j=0;j<8;j++)for(let i=0;i<12;i++){
        const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1)
        const color=i>=3&&i<9?(j%2?'#56575a':'#606265'):(i+j)%2?'#a86b52':'#bb785a'
        tri(a,d,c,color);tri(a,c,b,color)
      }
      b.doors.push({...door,y:floor})
      if(!store||!offset)return
      function hit(x,z,w,d,lo,hi,type='smooth',extra={noGrip:true}){
        const [a,c]=world(x,z)
        return store.add(solid(a+offset.x,c+offset.z,w/2,d/2,angle,
          offset.y+floor+lo,offset.y+floor+hi,type,extra))
      }
      for(const p of blocks)hit(p.x,p.z,p.w,p.d,p.lo,p.hi)
      for(const r of rooms){
        hit(r.x+r.w/2,r.z+r.d/2,r.w,r.d,-.22,0,'roof')
        hit(r.x+r.w/2,r.z+r.d/2,r.w,r.d,H,H+.2,'roof')
      }
      hit((left+right)/2,0,right-left,.31,H,Math.max(H+.1,b.base+b.height-floor),'wall')
      const pos=G.player?.pos
      for(const l of leaves){
        l.hit=null
        if(pos){
          const [x,z]=local(pos.x-origin.x,pos.z-origin.z)
          advance(l,x,z,pos.y-origin.y-floor,0,true)
        }
        sync(l)
        l.hit=hit(l.x,l.z,clear/2,.074,0,2.67,'smooth',{noGrip:true,sweepRadius:3})
        sync(l)
      }

    },
    drawElevation(b,{i,box,T,parent,base,signs}){
      if(i!==edge)return false
      const y=floor??base+.07
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,y+p.y,z,p.w,p.h,p.d,angle,p.color)
      }
      for(const [label,x,z,h,w,color] of [['Museum Entrance',0,.375,3.74,4,red],
        ['Visitor Services',-4.54,-8.46,2.78,2.9,iron],['The Bond Store',-15,-13.28,2.62,4,dark]]){
        const [a,c]=world(x,z)
        signs.push({name:label,engraved:true,theme:{tint:color},plaque:y+h,letterHeight:.23,
          projection:.045,front:{a,c,nx:Math.sin(angle),nz:Math.cos(angle),l:w}})
      }
      // The exit-labelled bypass is also a permitted inward route.
      const [ex,ez]=world(-5.81,-11.4)
      signs.push({name:'Exit',engraved:true,theme:{tint:iron},plaque:y+3.49,
        projection:.035,letterHeight:.22,front:{a:ex,c:ez,nx:Math.cos(angle),nz:-Math.sin(angle),l:1.48}})
      const root=new T.Group()
      root.position.set(X,y,Z);root.rotation.y=angle;parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.22,top:H+.2})))
      const resources=new Set()
      function keep(o){resources.add(o);return o}
      const unit=keep(new T.BoxGeometry())
      const pane=keep(new T.MeshPhongMaterial({color:0xa4cbd3,transparent:true,opacity:.2,
        depthWrite:false,side:T.DoubleSide,shininess:65}))
      const material=color=>keep(new T.MeshStandardMaterial({color,roughness:.56}))
      const frame=material(iron),metal=material(brass),paint=material(blue),timber=material(oak)
      const glow=keep(new T.MeshBasicMaterial({color:0x90cdff}))
      let serial=0
      function mesh(owner,geo,mat,x,h,z){
        const obj=new T.Mesh(geo,mat)
        obj.position.set(x,h,z);owner.add(obj)
        obj.userData={componentId:id+'/detail/'+serial++,lightSource:mat===glow,glass:mat===pane}
        return obj
      }
      const part=(g,x,h,z,w,t,d,m)=>mesh(g,unit,m,x,h,z).scale.set(w,t,d)
      for(const p of panes)part(root,p.x,p.y,p.z,p.w,p.h,p.d,pane)
      for(const l of leaves){
        const g=l.group=new T.Group()
        root.add(g);sync(l)
        part(g,0,1.34,0,clear/2-.065,2.56,.034,pane)
        for(const k of sides){
          part(g,k*(clear/4-.025),1.34,0,.05,2.67,.074,frame)
          part(g,0,1.34+k*1.29,0,clear/2,.085,.074,frame)
        }
        part(g,0,1.1,0,clear/2,.048,.051,metal)
      }
      // Pinched ends and a shallow belly on the filled canvas sacks.
      // One local instanced batch, retaining the box's UVs and disposal.
      const bag=keep(new T.BoxGeometry(1,1,1,4,2,8))
      const pos=bag.attributes.position
      for(let i=0;i<pos.count;i++){
        const a=pos.getX(i),h=pos.getY(i),c=pos.getZ(i)
        const end=Math.pow(2*c,4)
        pos.setXYZ(i,a*(1-.12*end),h*(1-.74*end-.54*a*a)+.045*Math.sin(7*c+3*a),c)
      }
      bag.computeVertexNormals()
      const linen=material('#ffffff')
      const stack=new T.InstancedMesh(bag,linen,30)
      const pose=new T.Object3D(),cloth=new T.Color()
      let index=0
      for(let row=0;row<10;row++)for(let col=-1;col<=1;col++){
        pose.position.set(sackX+.019*Math.sin(row+col),.202+.19*row,sackZ+col+.022*Math.cos(row))
        pose.rotation.set(0,.038*Math.sin(row*3+col),.025*Math.cos(row+col))
        pose.scale.set(.66-.006*row,.201,1.005)
        pose.updateMatrix()
        stack.setMatrixAt(index,pose.matrix)
        stack.setColorAt(index++,cloth.set(['#cabb9d','#b6a588','#d3c7b0','#c6b396'][(row+col+1)%4]))
      }
      stack.receiveShadow=true
      root.add(stack)
      resources.add(stack)
      const cylinder=keep(new T.CylinderGeometry(1,1,1,24))
      const disc=(x,h,z,r,t,mat)=>mesh(root,cylinder,mat,x,h,z).scale.set(r,t,r)
      for(const [x,z] of barrels){
        disc(x,.62,z,.47,1.24,timber)
        for(const h of [.1,.4,.88,1.14])disc(x,h,z,.49,.061,frame)
      }
      // Eight framed faces under a round light ring. Keep every panel
      // within the existing display footprint and use the kit box UVs.
      const drum=keep(new T.CylinderGeometry(.855,.855,2.24,8,1,false,Math.PI/8))
      mesh(root,drum,paint,dialX,1.12,dialZ)
      const ivory=material('#d7dfdc')
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4
        const face=new T.Group()
        face.position.set(dialX,0,dialZ);face.rotation.y=a;root.add(face)
        part(face,0,1.42,.795,.61,1.34,.018,ivory)
        part(face,0,.412,.795,.61,.42,.018,ivory)
        part(face,0,.425,.81,.31,.315,.02,frame)
        for(const k of sides)part(face,k*.312,1.12,.788,.022,2.04,.038,frame)
        part(face,0,1.967,.81,.4,.122,.018,metal)
        part(face,0,1.967,.824,.32,.072,.014,frame)
      }
      disc(dialX,2.63,dialZ,.18,.84,frame)
      disc(dialX,3.12,dialZ,1.47,.2,paint)
      for(const h of [.15,.68,2.15])disc(dialX,h,dialZ,.875,.09,frame)
      const lens=keep(new T.CircleGeometry(.184,24))
      const rim=keep(new T.TorusGeometry(.19,.022,6,24))
      for(let k=0;k<24;k++){
        const t=k*Math.PI/12,s=Math.sin(t),c=Math.cos(t)
        disc(dialX+1.35*s,3,dialZ+1.35*c,.062,.055,glow)
        if(k%3)continue
        for(const h of [1.03,1.68]){
          mesh(root,lens,glow,dialX+.836*s,h,dialZ+.836*c).rotation.y=t
          mesh(root,rim,metal,dialX+.85*s,h,dialZ+.85*c).rotation.y=t
        }
      }
      for(const [x,h,z] of lights){
        if(!(x===0||x===-21.45||x===-15&&z===-4.37||x===-3&&z===-11||x===-17.5&&z===-10.3||x===-21&&z===-5.4||x===-13.5&&z===-5.4))continue
        const lamp=new T.PointLight(h===2.957?0xff7643:0xffdcad,h===2.957?4:15,8,2)
        lamp.userData.lightSource=true;lamp.position.set(x,h-.12,z);root.add(lamp)
      }
      const halo=new T.PointLight(0x429aff,9,5,2)
      halo.userData.lightSource=true;halo.position.set(dialX,2.64,dialZ);root.add(halo)
      if(origin)for(const [x,z] of seats){
        const [a,c]=world(x,z)
        const room=locate(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(angle).setPosition(a,y,c),origin,{get inside(){
          const p=G.player?.pos
          if(!p||!origin||Math.abs(p.y-origin.y-y)>.57)return false
          const [u,v]=local(p.x-origin.x,p.z-origin.z)
          if(locate(u,v)!==room||Math.abs(u-x)>1.39)return false
          // Front approach and the seated centreline on a streamed return.
          return Math.abs(v-z)<.02||(v-z>=.275&&v-z<=1.5)
        }})
      }
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        for(const l of leaves)if(l.group?.parent===root)l.group=null
        covers.delete(root)
        for(const resource of resources)resource.dispose()
      })
      return true
    }
  }
}
