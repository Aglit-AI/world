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
// 2026-12-29 museum guide and visitor story. Upper bay positions inferred.
import {installLifts,liftMounts} from '../libraryLifts.js'
import {buildCirculation} from '../../../../maps/submaps/buildCirculation.js'
import {handmade} from '../handmade.js'
import {G} from '../../../../core.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../../../characters/look/palette.js'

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

const mounts=liftMounts()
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
    // District may reuse this same descriptor to stage another block.
    // Keep the old study callable until the candidate's actual added event.
    const create=mask=>visit(mask,b.rim,edge,world,local,angle,left,right)
    let initial=create(data)
    const staged=new WeakMap()
    let live,first=initial
    const art={...initial,
      interior(host,ctx){
        const study=first||create(null)
        first=null
        staged.set(ctx.parent,study)
        study.interior(host,ctx)
      },
      drawElevation(host,ctx){
        const study=staged.get(ctx.parent)
        if(!study)return false
        const drawn=study.drawElevation(host,ctx)
        if(drawn&&ctx.parent.userData.climb){
          const parent=ctx.parent
          const attach=()=>{
            if(parent.parent&&mounts.current?.parent===parent)live=study
          }
          parent.addEventListener('added',attach)
          parent.addEventListener('removed',function drop(){
            if(live===study)live=null
            parent.removeEventListener('added',attach)
            parent.removeEventListener('removed',drop)
            staged.delete(parent)
          })
          attach()
        }
        return drawn
      },
      tickEntry(...args){live?.tickEntry(...args)},
      walkAt(...args){return live?.walkAt(...args)},
      mapAt(...args){return live?.mapAt(...args)},
      blockedAt(...args){return live?.blockedAt(...args)??false}
    }
    initial=null
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,shape:'flat',height:17.3,
      pitched:false,levels:4,unknown:false,colour:slate,tile:'#374658'})
    return
  }
}

function visit(data,rings,edge,world,local,angle,left,right){
  const [X,Z]=world(0,0),[sx,sz]=world(0,-.125)
  const door={id:id+'-wharf',x:sx,z:sz,length:clear-.08,width:clear-.08,normal:angle,primary:true,thresholdDepth:apron}
  const rooms=[],glazingLines=[],doors=[],features=[],footprints=[],furniture=[],obstacles=[]
  const plans=[{building:id,id:'G',floorLabel:'G',revision:5,y:0,trainingEligible:false,glazingLines,estimated:true,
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
  // Queens Wharf east walk, not a wider entrance trigger. Signed local metres.
  // Yelp mXA5JEZSxHDnBszUtiCyLQ, Expedia 58656, dates unknown.
  // Leave the mapped bench bay on its own street surface and seat contacts.
  const pitch=.45,nx=42,nz=14,half=12.6,north=6.3
  const paving=(x,z)=>x>=-half&&x<=north&&z>=0&&z<=nz*pitch
  if(data?.mask){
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

  partition(-8.5,-13.4,29,.18,dark)
  partition(-23,-7.85,.18,11.1,dark)

  // Both documented passages are doorless. The return bypasses the blue
  // display, with no barrier or one-way trigger at the desk.
  for(const [a,b] of [[2.3,4.25],[6.95,10.05],[12.75,13.4]])partition(-6,-(a+b)/2,.2,b-a,dark)
  for(const z of [-5.6,-11.4]){
    doors.push([-6,z,0,2.7])
    add(-6,z,3.6,.3,2.7,1.2,oak)
    contact(-6,z,.3,2.7,3,H)
    if(z===-11.4)add(-5.832,z,3.49,.036,1.48,.44,iron)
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
  // The museum access guide identifies the floors and facilities, the
  // visitor story distinguishes the central stair from the Attic stair.
  // Fit the bays to the wharf axes. Internal dimensions are inferred.
  const decks=[],upperSeats=[],runs=[],lx=10.8,lz=-10.55
  const carCut=[lx-1.5,lz-2.55,3,2.55]
  const g=plans[0]
  room('water','Te Whanganui-a-Tara',-16,-2.3,10,2.3)
  room('show','Te Wheke',-23,-2.3,7,2.3)
  partition(-23,-1.15,.18,2.3,dark)
  partition(-6,-1.15,.18,2.3,dark)
  for(const [a,b] of [[-23,-17.48],[-15.48,-11.3],[-9.7,-6]])partition((a+b)/2,-2.3,b-a,.15,oak)
  doors.push([-16.48,-2.3,2,0],[-10.5,-2.3,1.6,0])
  for(const x of [-22,-20,-18.45,-14.45,-12.2,-8.5])add(x,-2.18,1.7,1.05,.05,1.6,x%2?blue:brass)
  for(const x of [-20,-13])light(x,-1.1,3.89,1.5,.28)
  room('north','Museum Shop',6,-9.5,8,5.7)
  room('services','Lift lobby',6,-13.4,8,3.9)
  room('staff','Staff office',6,-3.8,4,3.8)
  room('wc','Accessible bathroom',10,-3.8,4,3.8)
  const bay=(key,name,x,z,w,d)=>({id:key,name,x,z,w,d,kind:'hall',estimated:true})
  const levels=[
    [4.4,'Maritime History','The Wahine Disaster','Von Kohorn Room','WH&ESA Room','Captain’s Cabin'],
    [8.8,'Ngā Heke','A Millennium Ago','Object gallery','Collection store','Exhibition workshop'],
    [12.8,'The Attic','The Capital Room','Ngā Hau','Frederick Jersey de Clere Room','Accessible bathroom']
  ]
  for(const [i,[y,title,a,b,c,d]] of levels.entries()){
    const key=String(i+1)
    plans.push({building:id,id:key,floorLabel:key,revision:5,y,estimated:true,trainingEligible:false,
      mapOrigin:'generated-collision',rooms:[
        bay(key+'a',a,-23,-13.4,9,6.7),bay(key+'b',b,-23,-6.7,9,6.7),
        bay(key+'main',title,-14,-13.4,20,13.4),bay(key+'east','Lift lobby',6,-13.4,8,11.3),
        bay(key+'c',c,6,-2.1,4,2.1),bay(key+'d',d,10,-2.1,4,2.1)],
      doors:[],features:[],footprints:[],glazingLines:[],furniture:[]})
  }
  const cuts=new Map()
  function barrier(f,x,z,w,d,h,tint,base=0){
    add(x,z,f.y+base+h/2,w,d,h,tint)
    contact(x,z,w,d,f.y+base,f.y+base+h)
    const a=x-w/2,b=x+w/2,u=z-d/2,v=z+d/2
    f.footprints.push({kind:'partition',points:[[a,u],[b,u],[b,v],[a,v]]})
  }
  function fit(f,x,z,w,d,h,tint){
    add(x,z,f.y+h/2,w,d,h,tint)
    contact(x,z,w,d,f.y,f.y+h)
    f.furniture.push([x,z,w,d])
  }
  function bench(f,x,z){
    for(let j=-2;j<=2;j++)add(x,z+j*.11,f.y+.47,2.78,.102,.1,oak)
    for(const k of sides)add(x+k,z,f.y+.21,.14,.42,.5,iron)
    contact(x,z,2.78,.55,f.y,f.y+.52)
    f.furniture.push([x,z,2.78,.55])
    upperSeats.push([x,z,f])
  }
  function cabinet(f,x,z,tone){
    fit(f,x,z,2.6,.72,.55,dark)
    add(x,z,f.y+1.27,2.54,.68,1.44,'glass')
    contact(x,z,2.6,.72,f.y+.55,f.y+2.06)
    for(const k of sides)add(x+k*1.27,z,f.y+1.27,.054,.72,1.44,brass)
    add(x,z,f.y+2.025,2.6,.72,.07,oak)
    for(let n=-2;n<=2;n++){
      const h=.32+Math.abs(n)*.21
      add(x+n*.45,z,f.y+.55+h/2,.29,.36,h,n%2?tone:brass)
      add(x+n*.45,z,f.y+.57+h,.19,.27,.04,iron)
    }
    light(x,z,f.y+1.83,2.31,.25)
  }
  function subtract(list,[x,z,w,d]){
    return list.flatMap(([a,b,u,v])=>{
      const l=Math.max(a,x),r=Math.min(a+u,x+w),p=Math.max(b,z),q=Math.min(b+v,z+d)
      if(r<=l||q<=p)return [[a,b,u,v]]
      return [[a,b,l-a,v],[r,b,a+u-r,v],[l,b,r-l,p-b],[l,q,r-l,b+v-q]].filter(t=>t[2]>.001&&t[3]>.001)
    })
  }
  function plate(x,y,z,w,d,h,color){
    add(x,z,y-h/2,w,d,h,color)
    decks.push([x,z,w,d,y-h,y])
  }
  for(const [i,f] of plans.entries()){
    const next=plans[i+1],ceiling=(next?.y??16.75)-f.y-.2
    cuts.set(f,[carCut])
    f.features.push({id:'bond-lift',kind:'lift',name:'Lift',x:lx,z:lz,liftDir:1,shaftClear:true,
      to:plans.filter(p=>p!==f).map(p=>p.id)})
    f.doors.push([lx,lz,1.56,0])
    if(i){
      const from=plans[i-1],x=i===3?3:0,z=i===3?-4.3:i===2?-6.6:-8.9,h=f.y-from.y
      const run=[x,z,x+7.6,z,2,h,Math.ceil(h/.17)]
      runs.push({x,z,from,f,h})
      cuts.get(f).push([x,z-1,7.6,2])
      from.features.push({kind:'stairs',id:'steps'+i,name:'Stairs',x,z,to:[f.id],flights:[{to:f.id,runs:[run]}]})
      f.features.push({kind:'stairs',id:'steps'+i,name:'Stairs',x:x+7.6,z,to:[from.id]})
      for(const k of sides){
        const a=z+k*1.055
        barrier(f,x+3.8,a,7.6,.11,1.05,oak)
      }
      barrier(f,x-.055,z,.11,2.2,1.05,oak)
    }
    const front=i?-2.1:-3.8
    if(i)barrier(f,6,-1.05,.14,2.1,ceiling,trim)
    barrier(f,14,-6.7,.16,13.4,ceiling,slate)
    barrier(f,10,-13.4,8,.16,ceiling,slate)
    barrier(f,10,front/2,.13,-front,ceiling,trim)
    for(const [a,b] of [[6,7.15],[8.85,11.15],[12.85,14]])barrier(f,(a+b)/2,front,b-a,.13,ceiling,oak)
    for(const x of [8,12])f.doors.push([x,front,1.7,0])
    if(!i||i===3){
      fit(f,13.3,-.82,.67,.85,.47,trim)
      contact(13.3,-.5,.68,.27,f.y+.47,f.y+1.04)
      add(13.3,-.5,f.y+.75,.68,.27,.57,trim)
      fit(f,10.55,-.65,.78,.66,.85,trim)
      add(10.55,-.65,f.y+.89,.62,.52,.08,iron)
      f.features.push({id:'wc'+i,kind:'restroom',name:'Accessible bathroom',x:12,z:-1.32,to:[]})
    }else cabinet(f,12,-.61,i===1?blue:oak)
    contact(8,-.63,2.95,.75,f.y+.84,f.y+1.16)
    fit(f,8,-.63,2.95,.75,.84,oak)
    for(let j=0;j<5;j++)add(7+j*.5,-.62,f.y+1,.38,.5,.32,j%2?dark:slate)
    if(!i){
      barrier(f,6,-1.9,.15,3.8,ceiling,trim)
      cabinet(f,12.92,-6.2,red)
      light(11,-8,3.79,1.6,.4)
    }else{
      barrier(f,-8.5,-13.4,29,.16,ceiling,slate)
      barrier(f,-23,-6.7,.16,13.4,ceiling,slate)
      barrier(f,-18.5,-6.7,9,.15,ceiling,oak)
      for(const [a,b] of [[-13.4,-11],[-9,-4.8],[-2.8,0]])barrier(f,-14,(a+b)/2,.15,b-a,ceiling,dark)
      for(const m of [-10,-3.8])f.doors.push([-14,m,0,2])
      bench(f,-18.5,-12.8)
      bench(f,-7,-12.8)
      cabinet(f,-10,-1,blue)
      cabinet(f,-3,-1,i===2?red:oak)
      cabinet(f,-21,-7.35,slate)
      if(i===1){
        fit(f,-18.7,-3.6,4.2,1.25,.84,dark)
        for(const k of sides)for(let n=-1;n<=1;n++){
          fit(f,-18.7+n*1.5,-3.6+k*1.18,.58,.6,.49,oak)
          add(-18.7+n*1.5,-3.6+k*1.43,f.y+.74,.58,.09,.56,oak)
        }
        // Timber model vessel and two spars beneath the maritime beams.
        fit(f,-10.9625,-7.4,2.425,1.02,.84,dark)
        contact(-11,-7.4,2.35,1.02,f.y+.84,f.y+2.33)
        for(let j=-5;j<=5;j++){
          const h=.23+.1*(j/5)**2
          add(-11+j*.2,-7.4,f.y+.84+h/2,.195,.72-.018*j*j,h,oak)
        }
        for(const k of sides){
          add(-11+k*.4,-7.4,f.y+1.68,.055,.055,1.26,brass)
          add(-11+k*.4,-7.4,f.y+1.75,.62,.05,.68,trim)
        }
        for(const x of [-12,-8,-4])add(x,-6.7,f.y+3.98,.18,13.18,.32,oak)
        fit(f,-8,-7.5,3.5,1.15,.92,oak)
        contact(-8,-7.5,1,.4,f.y+.92,f.y+2)
        add(-8,-7.5,f.y+1.3,.21,.2,.76,brass)
        f.features.push({id:'helm',kind:'activity',name:'Ship’s wheel',x:-8,z:-6.1,to:[]})
      }else if(i===2){
        for(let j=0;j<13;j++)for(let k=0;k<7;k++)
          add(-8+j*.3,-13.25,f.y+.7+k*.3,.29,.08,.29,(j+k)%4<2?red:trim)
        cabinet(f,-7,-7.5,blue)
      }else{
        for(const k of sides)for(let j=0;j<7;j++)
          add(-4.5,-6.7+k*(6.5-j*.26),f.y+2.87+j*.12,36.7,.27,.15,dark)
        for(const x of [-11,-5,1,5])add(x,-6.7,f.y+3.51,.25,13.18,.3,oak)
        for(const x of [-10,-4,2])cabinet(f,x,-8,brass)
        fit(f,-19,-3.4,2.8,1.7,.56,iron)
        contact(-19,-3.4,2.8,1.7,f.y+.56,f.y+1.74)
        for(let j=-2;j<=2;j++)add(-19+j*.48,-3.4,f.y+1.15,.34,1.2,1.18,brass)
      }
      add(-22.82,-10,f.y+1.7,.12,4.9,2.28,iron)
      add(-22.74,-10,f.y+1.7,.04,4.6,2,i===1?blue:i===2?dark:oak)
      for(const x of [-18,-6,12.9])for(const z of [-10,-5.9])light(x,z,f.y+ceiling-.22,1.52,.28)
    }
    for(const [x,z,w,d] of cuts.get(f).reduce(subtract,f.rooms.map(r=>[r.x,r.z,r.w,r.d])))
      plate(x+w/2,f.y,z+d/2,w,d,i?.2:.22,i===3?dark:i===2?'#776450':i?oak:x===-23?dark:'#635d58')
  }
  const circulation=buildCirculation(plans,{covered:(_,r)=>r.kind==='hall',wall:()=>{},
    slab:(x,y,z,w,d)=>plate(x,y,z,w-.005,d,y>8.8001?4/24:4.4/26,oak)})
  for(const {x,z,from,h} of runs)for(const k of sides){
    for(let j=0;j<38;j++){
      const u=(j+.5)/38,y=from.y+h*u
      const limit=from.y+h-.2
      const top=Math.min(y+1.045,limit),body=Math.min(y,limit)
      if(top>body+.15){
        add(x+7.6*u,z+k*1.055,top-.075,.2,.11,.15,brass)
        if(j%3===0)add(x+7.6*u,z+k*1.055,(body+top-.15)/2,.075,.085,top-body-.15,iron)
      }
      contact(x+7.6*u,z+k*1.055,.2,.11,from.y,top)
      add(x+7.6*u,z+k*1.055,(from.y+body)/2,.2,.11,body-from.y,oak)
    }
  }
  // Keep the original surveyed perimeter except this exact wharf face.
  // Rebuild all of it around the red bay so no shell remains across either track.
  for(const [a,b] of [[left,-2.7],[2.7,right]]){
    const x=(a+b)/2,w=b-a
    // Cut only occupied gallery frontage. Keep neighbouring staff and WC
    // panels opaque and keep the original continuous collision at the glass.
    let groundBays=[[a,-1.66,w,5.86]]
    let bays=[[a,H,w,17.3-H]]
    contact(x,0,w,.31,-1.66,H)
    const count=Math.max(1,Math.round(w/5.4))
    for(let j=0;j<count;j++){
      const u=a+(j+.5)*w/count
      for(const y of [2.04,6.55,10.8,14.75])for(const k of sides){
        const v=u+k*.62
        if(y===2.04&&v> -22.3&&v< -6.55){
          groundBays=subtract(groundBays,[v-.39,1,.78,2.08])
          glazingLines.push([v-.39,0,v+.39,0])
          add(v,.02,y,.78,.045,2.08,'glass')
          for(const sign of sides){
            add(v+sign*.458,.137,y,.136,.27,2.32,trim)
            add(v,.137,y+sign*1.10,.78,.27,.12,trim)
          }
          add(v,.074,1.96,.78,.065,.068,iron)
          add(v,.275,.85,1.18,.27,.12,trim)
          continue
        }
        if(y>H&&v> -22.3&&v<13.3){
          bays=subtract(bays,[v-.44,y-1.04,.88,2.08])
          const f=plans[y<8?1:y<12?2:3]
          f.glazingLines.push([v-.44,0,v+.44,0])
          for(const sign of sides){
            add(v+sign*.48,.12,y,.08,.2,2.24,trim)
            add(v,.12,y+sign*1.08,.88,.2,.08,trim)
          }
          add(v,0,y,.88,.05,2.08,'glass')
          add(v,0,y+.36,.88,.12,.075,iron)
          continue
        }
        add(v,.175,y,1.04,.12,2.32,trim)
        add(v,.25,y,.82,.055,2.08,iron)
        add(v,.291,y,.77,.025,1.99,'glass')
        add(v,.323,y+.36,.92,.07,.075,trim)
      }
      add(a+j*w/count,.21,6.6,.22,.2,13.2,trim)
    }
    for(const [u,v,l,h] of groundBays)add(u+l/2,0,v+h/2,l,.31,h,slate)
    for(const [u,v,l,h] of bays)add(u+l/2,0,v+h/2,l,.31,h,slate)
  }
  // Paired windows over the entrance open into the maritime gallery.
  const fanCuts=[[-.96,5.48,.82,2.14],[.14,5.48,.82,2.14]]
  for(const [a,b,w,h] of fanCuts.reduce(subtract,[[-2.7,4.2,5.4,13.1]]))
    add(a+w/2,0,b+h/2,w,.31,h,slate)
  for(const [a,b,w,h] of fanCuts.reduce(subtract,[[-2.7,4.36,5.4,4.33]]))
    add(a+w/2,.211,b+h/2,w,.112,h,red)
  for(const k of sides){
    add(k*2.68,.25,4.36,.28,.27,8.72,trim)
    plans[1].glazingLines.push([k*.55-.41,0,k*.55+.41,0])
    add(k*.55,.046,6.55,.82,.047,2.14,'glass')
    add(k*1.03,.23,6.55,.14,.29,2.48,trim)
    add(k*.55,.11,6.91,.82,.076,.087,trim)
    add(k*.55,.26,6.55+k*1.155,1.1,.26,.17,trim)
    add(-k*.55,.26,6.55+k*1.155,1.1,.26,.17,trim)
    for(let j=0;j<15;j++){
      const x=(j+.5)*.18
      const y=2.87+.39*Math.sqrt(1-(x/2.7)**2)
      add(k*x,.18,(y+3.35)/2,.181,.26,3.35-y,red)
      add(k*x,.29,y,.182,.15,.115,trim)
    }

  }
  add(0,.214,6.55,.28,.27,2.14,trim)
  // Shielded threshold lamps keep the recessed glass visible at night.
  for(const k of sides){
    add(1.75*k,.41,2.98,.26,.34,.15,iron)
    light(1.75*k,.45,2.862,.2,.16)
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
  let active=false,lift,gateHit,host,owner
  const opened=obstacles.concat(leaves.map(l=>[slide(l.k,1),...l.rect.slice(1)]))

  const reviewObstacles=()=>leaves.every(l=>!l.held&&l.group?.parent&&l.hit)?opened:obstacles
  const street=[]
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
      else if(mount){if(high>stroke&&low<0)return false;next=high<=stroke?stroke:0}
      else next=x*l.k>at+clear/4?Math.min(next,at):Math.max(next,at)
      l.held=next<high&&next>low||next<=low&&low<stroke
    }
    if(at===next)return
    l.t=next/stroke
    sync(l)
  }
  function mountDoors(x,z,y){
    for(const depth of [0,-3.8]){
      const pair=leaves.filter(l=>l.z===depth-.125)
      if(pair[0].hit)continue
      if(pair.some(l=>advance(l,x,z,y,0,true)===false))continue
      for(const l of pair){
        sync(l)
        l.hit=gateHit(l.x,l.z,clear/2,.074,0,2.67,'smooth',{noGrip:true,sweepRadius:3})
        obstacles.push(l.rect)
        if(l.group)l.group.visible=true
      }
      if(!depth){
        const d={...door,y:floor}
        host.doors.push(d)
        if(active)(owner.userData.miniDoorways??=[]).push(d)
      }
    }
  }
  function update(){
    const p=G.player?.pos
    if(!active||!p||!origin||!owner?.parent)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    if(dt<.004)return
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z),feet=p.y-origin.y-floor
    if(leaves.some(l=>!l.hit))mountDoors(x,z,feet)
    for(const l of leaves)if(l.hit)advance(l,x,z,feet,dt,false)
    lift.tick(x,z,feet,x>=-23&&x<=14&&z<0&&z>=-13.4)
  }
  function atRoom(f,x,z){
    return f.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  }
  function level(x,z,y){
    const riding=lift?.ridingFrom(x,z)
    if(riding)return riding
    for(const r of runs){
      const t=(x-r.x)/7.6
      if(t>=0&&t<=1&&Math.abs(z-r.z)<=1&&Math.abs(y-r.from.y-r.h*t)<1.5)return t<.5?r.from:r.f
    }
    return plans.find(f=>y>=f.y-.85&&y<f.y+3&&atRoom(f,x,z))
  }
  const feet=()=>G.player.pos.y-origin.y-floor
  // Same triangle diagonal and heights as the threshold paving below.
  function apronHeight(x,z){
    const u=(x+half)/pitch,v=z/pitch,i=Math.min(nx-1,Math.floor(u)),j=Math.min(nz-1,Math.floor(v))
    const a=grid[j][i],b=grid[j][i+1],c=grid[j+1][i+1],d=grid[j+1][i]
    return u-i>v-j?a+(b-a)*(u-i)+(c-b)*(v-j):a+(d-a)*(v-j)+(c-d)*(u-i)
  }
  return {id,door,entryId:id+'-wharf',edgeHall:true,approach:apron,pitch:-.08,tickEntry:update,
    components:[{id:id+'/blue-canopy',glass:false,lightSource:true,light:{kind:'lamp',position:[dialX,2.64,dialZ],floorId:'G',color:'#429aff',control:'always',groupId:id}},{id:id+'/glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:id+'/lamp/'+i,glass:false,lightSource:true,light:{kind:'panel',position,
        floorId:plans.slice().reverse().find(f=>f.y<=position[1]).id,color:position[1]===2.957?'#ff7643':'#ffe3ba',control:'always',groupId:id}}))],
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
      if(!active)return false
      const y=feet()
      if(y>=2.7)return false
      if(z>=0&&street.some(([u,v,w,d,a,b])=>y<b&&y+1.85>a&&Math.abs(x-u)<w&&Math.abs(z-v)<d))return true
      if(blocks.some(p=>p.lo<1.85&&p.hi>.13&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)||
        leaves.some(l=>l.hit&&Math.abs(x-l.x)<clear/4&&Math.abs(z-l.z)<.037))return true
      return !locate(x,z)&&!paving(x,z)&&inside(rings[0],px,pz)
    },
    walkAt(px,pz){
      if(!active||!owner?.parent||voidAt(px,pz))return
      const [x,z]=local(px,pz)
      if(paving(x,z)&&feet()<2.7)return apronHeight(x,z)
      if(x< -23||x>14||z< -13.4||z>0)return
      const y=feet(),car=lift.surface(x,z,null,y)
      if(car!=null)return floor+car
      const step=circulation.surface(x,z,y)
      if(step!=null)return floor+step
      const f=level(x,z,y)
      if(f&&atRoom(f,x,z)&&!cuts.get(f).some(([a,b,w,d])=>x>a&&x<a+w&&z>b&&z<b+d))return floor+f.y
    },
    mapAt(px,pz,y){
      if(!active||voidAt(px,pz))return
      const [x,z]=local(px,pz),f=level(x,z,y+ground(sx,sz)-floor)
      if(!f||z>=-.125)return
      const r=atRoom(f,x,z)
      if(!r)return
      const view=leaves.every(l=>l.hit)?plans:[{...g,
        doors:doors.filter(([a,b])=>!leaves.some(l=>!l.hit&&a===0&&b===l.z)),
        features:features.filter(p=>!p.publicEntry||leaves[0].hit)},...plans.slice(1)]
      return {name,building:id,plans:view,obstacles,reviewObstacles,id:f.id,room:r.name,x,z,planAngle:-angle,
        circulation,liftStops:lift.stops,outline:true}
    },
    interior(b,ctx){
      const {store,offset,solid}=ctx
      ground=ctx.ground;origin=offset
      floor=ground(X,Z)+.07
      for(const r of rooms){
        const m=Math.ceil(r.w),n=Math.ceil(r.d)
        for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
          const p=world(r.x+r.w*i/m,r.z+r.d*j/n)
          if(!voidAt(...p))floor=Math.max(floor,ground(...p)+.07)
        }
      }
      grid=Array.from({length:nz+1},(_,j)=>Array.from({length:nx+1},(_,i)=>{
        const x=i*pitch-half,z=j*pitch
        const h=ground(...world(x,z))+.015
        const blend=Math.min(1,Math.max(0,(Math.abs(x)-2.7)/3.6,z/apron))
        return blend===0?floor:Math.max(h,floor+(h-floor)*blend)
      }))
      host=b
      if(!store||!offset)return
      function hit(x,z,w,d,lo,hi,type='smooth',extra={noGrip:true}){
        const [a,c]=world(x,z)
        return store.add(solid(a+offset.x,c+offset.z,w/2,d/2,angle,
          offset.y+floor+lo,offset.y+floor+hi,type,extra))
      }
      for(const p of blocks)hit(p.x,p.z,p.w,p.d,p.lo,p.hi)
      for(const deck of decks)hit(...deck,'roof')
      hit((left+right)/2,0,right-left,.31,H,Math.max(H+.1,b.base+b.height-floor),'wall')
      gateHit=hit
      const p=G.player?.pos
      mountDoors(...local(p?.x-origin.x,p?.z-origin.z),p?.y-origin.y-floor)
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
      if(!gateHit||!origin)return true
      owner=parent
      const datum=origin.y+y,prev=mounts.current
      const rig=new T.Group(),carUnit={rig,datum,stops:plans.map(f=>f.y)}
      root.add(rig)
      const who=G.player?.pos
      const [px,pz]=local(who?.x-origin.x,who?.z-origin.z)
      const py=who?.y-datum
      const trip=prev?.unit.lift.singleTrip()
      const landing=plans.find(f=>py>=f.y-1.65&&py<f.y+2.56)
      // Only a cold mount may infer a landing. An empty car can still
      // be travelling to a call while a visitor waits by another gate.
      if(prev&&!trip)throw new Error("Missing Bond Store lift state")
      let transfer=trip
      if(trip?.riding){
        const shift=prev.unit.datum-datum
        const from=plans.find(f=>f.id===trip.from),to=plans.find(f=>f.id===trip.to)
        if(!from||!to||prev.unit.stops.some((h,i)=>h!==plans[i]?.y)||Math.abs(shift)>.12)throw new Error('Bond Store lift datum changed during ride')
        if(trip.y===from.y&&Math.abs(shift)>.001)throw new Error("Bond Store departure changed datum")
        if(trip.y!==from.y){
          const height=trip.y+shift
          if((height-from.y)*(height-to.y)>0)throw new Error('Bond Store ride outside replacement stops')
          transfer={...trip,y:height}
        }
      }else if(!prev&&landing&&Math.abs(px-lx)<1.38&&pz<lz+.50&&pz>lz-2.5){
        transfer={from:landing.id,y:landing.y,riding:false,open:1,protectClosing:true}
      }
      const levels=plans.map(f=>f.id)
      const liftBox=(x,h,z,w,t,d,c)=>{
        const [u,v]=world(x,z)
        box(u,y+h,v,w,t,d,angle,c)
      }
      lift=carUnit.lift=installLifts({T,root:rig,base:datum,plans,fittedJambs:true,
        liftBanks:[{id:'bond-lift',xs:[lx],dir:1,z:lz,levels,singleTrip:transfer,
          labels:{G:'Ground',1:'1 Maritime History',2:'2 Ngā Heke',3:'3 The Attic'}}],
        zone:()=>{},box:liftBox,wall(x,h,z,w,t,d,c){
          liftBox(x,h+t/2,z,w,t,d,c)
          gateHit(x,z,w,d,h,h+t)
          obstacles.push([x,h,z,w,t,d]);opened.push([x,h,z,w,t,d])
        }})
      lift.bind((x,z,d)=>gateHit(x,z,1.56,d,-.2,16.3))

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
      // One continuous textured mesh, with exactly the same diagonals as walkAt.
      function printed(w,h,draw){
        const canvas=document.createElement('canvas')
        canvas.width=w;canvas.height=h
        draw(canvas.getContext('2d'),w,h)
        const map=keep(new T.CanvasTexture(canvas))
        map.colorSpace=T.SRGBColorSpace
        map.anisotropy=4
        return keep(new T.MeshStandardMaterial({map,roughness:.87}))
      }
      const pavingMat=printed(3072,768,(ctx,w,h)=>{
        let seed=1529
        const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
        ctx.fillStyle='#856857';ctx.fillRect(0,0,w,h)
        ctx.save();ctx.translate(w/2,h/2);ctx.rotate(Math.PI/4)
        const colours=['#bc8463','#ce9573','#b67555','#cb8e68','#ac7056','#d29c76']
        // Each four-cell diagonal repeats two horizontal and two vertical cells.
        for(let i=-108;i<=108;i++)for(let j=-108;j<=108;j++){
          const r=(i+j+400)%4
          if(r!==0&&r!==2)continue
          ctx.fillStyle=colours[Math.floor(random()*6)]
          ctx.fillRect(13*i,13*j,r?12:25,r?25:12)
        }
        ctx.restore()
        ctx.save();ctx.translate(w/2,0);ctx.scale(w/25.2,w/25.2)
        ctx.fillStyle='#987259';ctx.fillRect(-half,6.11,25.2,.19)
        for(let j=0;j<120;j++){
          ctx.fillStyle=colours[j%6];ctx.fillRect(-half+j*.21,6.115,.201,.18)
        }
        ctx.fillStyle='#454342';ctx.fillRect(-1.73,0,3.46,3.4)
        ctx.fillStyle='#565555';ctx.fillRect(-1.61,.22,3.22,3.06)
        ctx.fillStyle='#969598';ctx.fillRect(-half,0,25.2,.29)
        for(let j=0;j<504;j++){
          ctx.fillStyle='#656463';ctx.fillRect(-half+j*.05,.04,.013,.21)
        }
        ctx.fillStyle='#ebbd46';ctx.fillRect(2.06,.29,.105,4.58)
        for(let j=0;j<350;j++){
          ctx.fillStyle='rgba(94,63,45,.5)';ctx.fillRect(2.06+random()*.09,.29+random()*4.54,.014,.025)
        }
        ctx.restore()
        for(let j=0;j<54000;j++){
          ctx.fillStyle=j%2?'rgba(37,22,18,.1)':'rgba(241,224,190,.12)'
          ctx.fillRect(random()*w,random()*h,2,1)
        }
      })
      const walk=keep(new T.BufferGeometry()),vertices=[],uv=[],indices=[]
      for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
        vertices.push(i*pitch-half,grid[j][i]-y,j*pitch)
        uv.push(i*pitch/(2*half),1-j/nz)
        if(i<nx&&j<nz){
          const a=j*(nx+1)+i,b=a+1,d=a+nx+1,c=d+1
          indices.push(a,d,c,a,c,b)
        }
      }
      walk.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
      walk.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      walk.setIndex(indices);walk.computeVertexNormals()
      mesh(root,walk,pavingMat,0,0,0).receiveShadow=true
      const grade=(x,z)=>apronHeight(x,z)-y
      const concrete=material('#a39e92'),steel=material('#636b70'),charcoal=material('#272b30')
      function fixed(x,z,w,d,bottom,top){
        gateHit(x,z,w,d,bottom,top)
        street.push([x,z,w/2,d/2,bottom,top])
      }
      function lettering(lines,bg='#29272b',fg='#f9f5e7',tall=false){
        return printed(tall?256:512,tall?512:256,(ctx,w,h)=>{
          ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
          ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle'
          for(const [line,at,size] of lines){
            ctx.font='bold '+size+'px sans-serif'
            ctx.fillText(line,w/2,h*at,w*.9)
          }
        })
      }
      const faceSheet=keep(new T.PlaneGeometry())
      function placard(x,h,z,w,t,yaw,mat){
        const q=mesh(root,faceSheet,mat,x,h,z)
        q.scale.set(w,t,1);q.rotation.y=yaw
      }
      // Low steel welcome barrier south of the bay. Read from the mat.
      const rx=-3.55
      const messages=[
        [['Ngā kura',.4,63],['Wellington Museum',.67,33]],
        [['Tuwhera ia rā',.36,48],['Open daily',.65,57]],
        [['Nau mai',.24,50],['Haere mai',.49,49],['Welcome',.76,58]],
        [['Wellington',.24,62],['Museum',.5,66],['Te Waka Huia o Ngā Taonga Tuku Iho',.81,25]]
      ]
      for(let i=0;i<5;i++){
        const z=.48+i*.96,b=grade(rx,z)
        part(root,rx,b+.55,z,.082,1.1,.082,steel)
        part(root,rx,b+.036,z,.29,.072,.19,frame)
        fixed(rx,z,.29,.19,b-.025,b+.072)
        if(i===4)break
        const top=grade(rx,z+.96),m=(b+top)/2
        for(const t of [.12,1.09]){
          const beam=mesh(root,unit,steel,rx,m+t,z+.48)
          beam.scale.set(.1,.055,Math.hypot(.96,top-b))
          beam.rotation.x=-Math.atan2(top-b,.96)
        }
        part(root,rx,m+.59,z+.48,.04,.8,.86,charcoal)
        placard(rx+.023,m+.59,z+.48,.86,.79,Math.PI/2,lettering(messages[i]))
        fixed(rx,z+.48,.18,.97,Math.min(b,top)-.03,Math.max(b,top)+1.12)
      }
      // Removable street board beside, never across, the sliding pocket.
      const bx=-2.24,bz=1.03,bh=grade(bx,bz)
      part(root,bx,bh+.06,bz,.75,.12,.46,charcoal)
      part(root,bx,bh+.68,bz,.69,1.15,.09,steel)
      const poster=printed(256,512,(ctx,w,h)=>{
        ctx.fillStyle='#183c38';ctx.fillRect(0,0,w,h)
        for(let i=0;i<19;i++){
          ctx.strokeStyle=i%2?'#94b592':'#578378';ctx.lineWidth=3
          ctx.beginPath();ctx.arc(120,120,20+i*7,i*.25,i*.25+3.9);ctx.stroke()
        }
        ctx.fillStyle='#faf4de';ctx.font='bold 36px sans-serif'
        ctx.fillText('Wellington',18,325);ctx.fillText('Museum',18,369)
        ctx.fillRect(0,429,w,85);ctx.fillStyle='#2b3730';ctx.font='bold 25px sans-serif'
        ctx.fillText('Queens Wharf',25,480)
      })
      for(const k of sides)placard(bx,bh+.68,bz+.047*k,.64,1.1,k===1?0:Math.PI,poster)
      fixed(bx,bz,.75,.46,bh,bh+1.26)
      // Blue feather flag. Lettering on separate faces reads in both directions.
      const fx=-4.09,fz=4.1,fh=grade(fx,fz)
      part(root,fx,fh+.05,fz,.54,.1,.54,frame)
      part(root,fx,fh+1.66,fz,.047,3.32,.047,steel)
      fixed(fx,fz,.54,.54,fh,fh+3.32)
      fixed(fx-.295,fz,.59,.144,fh+1.26,fh+3.31)
      const clothFace=lettering([['O',.15,118],['p',.36,118],['e',.59,118],['n',.82,118]],'#307cac','#fada5b',true)
      for(const k of sides){
        const flag=keep(new T.PlaneGeometry(.59,2.05,6,14))
        const p=flag.attributes.position
        for(let j=0;j<p.count;j++){
          const a=p.getX(j)+.295,t=(p.getY(j)+1.025)/2.05
          const u=k>0?a:.59-a
          p.setXYZ(j,p.getX(j),p.getY(j)-.59*u*t**7,k*(.004+.115*u*Math.sin(8*t+u*2)))
        }
        flag.computeVertexNormals()
        mesh(root,flag,clothFace,fx-.295,fh+2.285,fz).rotation.y=k>0?0:Math.PI
      }
      // Heavy wharf posts, leaving a continuous clear cross-aisle at the rail end.
      for(const x of [-11.7,-9.1,-6.5,-1.95,2.4,5.2]){
        const z=5.91,b=grade(x,z)
        part(root,x,b+.43,z,.32,.94,.32,concrete)
        part(root,x,b+.926,z,.307,.052,.307,steel)
        fixed(x,z,.32,.32,b-.04,b+.952)
      }
      // Low iron stock and flukes beside the seats, from the wide wharf view.
      const ax=4.72,az=1.62,ah=grade(ax,az)
      const ringGeo=keep(new T.TorusGeometry(.155,.045,8,24))
      mesh(root,ringGeo,charcoal,ax-1.21,ah+.19,az).rotation.x=Math.PI/2
      part(root,ax-.04,ah+.17,az,2.16,.19,.21,charcoal)
      part(root,ax-.86,ah+.105,az,.135,.15,1.24,steel)
      for(const k of sides){
        const arm=mesh(root,unit,charcoal,ax+.77,ah+.29,az+k*.34)
        arm.scale.set(.19,.19,.98);arm.rotation.y=-k*.61;arm.rotation.x=-k*.34
        const blade=mesh(root,unit,charcoal,ax+.39,ah+.49,az+k*.72)
        blade.scale.set(.51,.095,.39);blade.rotation.z=-.58
      }
      fixed(ax-.08,az,2.7,.46,ah-.02,ah+.3)
      fixed(ax-.86,az,.16,1.24,ah-.02,ah+.2)
      for(const k of sides)fixed(ax+.59,az+k*.53,1.02,.82,ah-.02,ah+.68)
      for(const p of panes)part(root,p.x,p.y,p.z,p.w,p.h,p.d,pane)
      for(const l of leaves){
        const g=l.group=new T.Group()
        g.visible=!!l.hit;root.add(g);sync(l)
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
        if(!(z===.45||x===0||x===-21.45||x===-15&&z===-4.37||x===-3&&z===-11||x===-17.5&&z===-10.3||x===-21&&z===-5.4||x===-13.5&&z===-5.4))continue
        const lamp=new T.PointLight(h===2.957?0xff7643:0xffdcad,h===2.957?4:z===.45?6:15,z===.45?4:8,2)
        lamp.userData.lightSource=true;lamp.position.set(x,h-.12,z);root.add(lamp)
      }
      const halo=new T.PointLight(0x429aff,9,5,2)
      halo.userData.lightSource=true;halo.position.set(dialX,2.64,dialZ);root.add(halo)
      const wheel=keep(new T.TorusGeometry(.39,.037,8,36))
      mesh(root,wheel,timber,-8,5.88,-7.31)
      for(let k=0;k<4;k++)mesh(root,unit,metal,-8,5.88,-7.31).rotateZ(k*Math.PI/4).scale.set(.96,.032,.042)
      for(const f of plans.slice(1)){
        const lamp=new T.PointLight(0xffddac,19,10,2)
        lamp.position.set(-6,(plans[plans.indexOf(f)+1]?.y??16.75)-.54,-5.9);lamp.userData.lightSource=true;root.add(lamp)
      }
      function mountSeats(){
      for(const [x,z,f=g] of [...seats,...upperSeats]){
        const [a,c]=world(x,z)
        const room=atRoom(f,x,z)
        addBench(parent,new T.Matrix4().makeRotationY(angle).setPosition(a,y+f.y,c),origin,{get inside(){
          const p=G.player?.pos
          if(!active||!owner?.parent||!p||!origin||Math.abs(p.y-origin.y-y-f.y)>.57)return false
          const [u,v]=local(p.x-origin.x,p.z-origin.z)
          if(atRoom(f,u,v)!==room||Math.abs(u-x)>1.39)return false
          // Front approach and the seated centreline on a streamed return.
          return Math.abs(v-z)<.02||(v-z>=.275&&v-z<=1.5)
        }})
      }
      }
      mounts.stage({parent,store:parent.userData.climb,root,unit:carUnit},()=>{
        active=true
        covers.set(root,[{x:-4.5,z:-6.7,w:37,t:13.4,bottom:-.22,top:16.85}])
        mountSeats()
      },()=>{active=false;covers.delete(root)})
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
