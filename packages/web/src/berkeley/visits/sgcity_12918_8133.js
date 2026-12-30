// map-ref: sgcity-empress-1
// National Gallery Singapore, 1 St Andrew's Road. Partial L1 and B1, 2026-12-28.
// https://www.nationalgallery.sg/content/dam/visit/guides/accessibility/access-advisories/National-Gallery-Singapore-Access%20Guide-Oct-2026.pdf
// PDF pp7,9,14,16. Coleman and Padang have separate public entries. The
// Spine Hall connects them on B1. The owner also describes an L1
// corridor past the Gallery Store to Padang Atrium (Gallery in 2 hours,
// stop 1). Its path is outside this partial plan, not a closed route.
// https://www.nationalgallery.sg/content/dam/visit/guides/accessibility/Social-Story-Gallery-Nov2026.pdf
// pp4–8. Paired automatic swing doors, brass posts, mat and kiosks.
// https://www.nationalgallery.sg/content/dam/visit/visitor-information/visitor-information-level-1-city-hall-courtyard.webp
// https://images.divisare.com/images/f_auto%2Cq_auto%2Cw_auto/v1468575957/ksmjhcyye8u6qhgjwfzu/studio-milou-architecture-national-gallery.jpg
// https://www.nationalgallery.sg/content/dam/about/venue-rental/padang-atrium/padang-atrium-masthead-3.webp
// https://upload.wikimedia.org/wikipedia/commons/d/d3/Padang_Atrium%2C_National_Gallery_Singapore_-_20151127-03.jpg
// https://www.nationalgallery.sg/sg/en/architecture-and-history/padang-atrium.html
// OpenFreeMap 20261220_080001_pt z14/12918/8133, City Hall eight-corner
// outline in 38998200 / 444145890. Estimated bay offsets from street ends,
// ceiling heights, furniture, Padang hinge action, grade and landing extent.
// October 2026 access guide pp14,16 and November Social Story pp12,13,20.
// https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Escalator_and_staircase_in_the_National_Gallery_Singapore.jpg/3840px-Escalator_and_staircase_in_the_National_Gallery_Singapore.jpg
// https://www.nationalgallery.sg/content/dam/about/photoshoots-and-filming/padang-atrium.webp
// https://images.divisare.com/images/f_auto%2Cq_auto%2Cw_auto/v1468575953/vmrwgey7qbwo77uqxcaf/studio-milou-architecture-national-gallery.jpg
// Stair alignments and the turn are plan-based. Runs, drops, landings,
// surface grades, lights and desk sizes are estimates. No escalator ride,
// lift, auditorium or Supreme Court Wing connection modelled.
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'

const id='sgcity',name='National Gallery Singapore'
const ivory='#f3efe2',stone='#bbb6a7',brass='#c5ab70',dark='#363533',oak='#946646'
const signs=[-1,1],turn=Math.PI/2

export function apply(data,frame,key,i,j){
  if(i!==12918||j!==8133)return
  const [cx,cz]=frame.position(1.29,103.8516)
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length!==1||Math.hypot(b.x-cx,b.z-cz)>115)continue
    const ring=b.rim[0]
    const corners=[[14.7,-141],[70.2,-110],[61.3,-94.5],[20.7,-22.8],[5.7,4],[-49.2,-27.6]]
      .map(([u,v])=>ring.findIndex(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<1.45))
    if(corners.includes(-1))continue
    if(b.authored||b.protected||b.campusArt||b.model||b.profile||b.lift||b.residence)return
    matches.push({b,ring,corners})
  }
  if(matches.length!==1)return
  const [{b,ring,corners}]=matches
  const edge=(a,b)=>(a+1)%ring.length===b?a:(b+1)%ring.length===a?b:-1
  const [a,h,,p,q]=corners
  const coleman=edge(a,h),padang=edge(p,q)
  if(coleman<0||padang<0)return
  const [ax,az]=ring[a],[bx,bz]=ring[h]
  const yaw=Math.atan2(bz-az,ax-bx),c=Math.cos(yaw),s=Math.sin(yaw)
  const ox=(ax+bx)/2,oz=(az+bz)/2
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const [u,v]=local(...ring[p]),[w,t]=local(...ring[q])
  const entries=[
    {key:'coleman',edge:coleman,angle:yaw,at:(x,z)=>[x,z],inv:(x,z)=>[x,z],
      width:Math.hypot(ax-bx,az-bz),shift:0,half:10,depth:25,high:10,outer:5.4,
      title:'City Hall Courtyard',street:'Coleman Street',bays:[-2.6,2.6]},
    {key:'padang',edge:padang,angle:yaw-turn,at:(x,z)=>[(u+w)/2-z,(v+t)/2-4+x],
      inv:(x,z)=>[z-(v+t)/2+4,(u+w)/2-x],width:Math.abs(v-t),shift:4,
      half:7.4,depth:8.4,high:16,outer:4.2,title:'Padang Atrium',street:'Padang Entrance',bays:[0]}
  ]
  const art=gallery(entries,yaw,world,local,ring.map(p=>local(...p)))
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:Math.max(23,b.height),
    unknown:false,pitched:false,shape:'flat',colour:stone})
  const fits=data.treeFits
  if(fits)data.treeFits=(x,z,r=0)=>{
    const pt=local(x,z)
    for(const e of entries){
      const [a,b]=e.inv(...pt)
      if(Math.abs(a)<=e.half+r&&b>=-e.depth-r&&b<=e.outer+r)return false
    }
    return fits(x,z,r)
  }
}

function gallery(entries,yaw,world,local,rim){
  const rooms=[],doors=[],features=[],parts=[],blocks=[],leaves=[],lights=[],benches=[],covers=[]
  const plan={building:id,id:'1',floorLabel:'1',revision:7,estimated:true,partial:true,y:0,
    source:'https://www.nationalgallery.sg/content/dam/visit/guides/accessibility/access-advisories/National-Gallery-Singapore-Access%20Guide-Oct-2026.pdf#page=16',
    rooms,doors,features,footprints:[],furniture:[],windows:[]}
  // Work in the registered street frame. The stair wells continue the two
  // existing sills on perpendicular axes, meeting below the education centre.
  // Empress Place via Esplanade Park and the St Andrew's Road crossing.
  // https://www.lta.gov.sg/content/dam/ltagov/news/press/2021/211105_Map_of_pedestrianisation_of_Connaught_Drive_AnnexB.pdf
  // OpenFreeMap 20261220_080001_pt 14/12918/8133 already supplies the public
  // walks and crossings 2561536860 and 4752178952. No replacement road deck.
  // Gallery Social Story Nov 2026 PDF pp4–5: Coleman canopy lettering,
  // yellow kerb returns, brass posts and stone courses. Dimensions estimated.
  const [coleman,padang]=entries
  const forecourt=[]
  const [px,pz]=padang.at(0,-padang.depth)
  const west=px+16,half=-west,near=pz+padang.half,far=pz-padang.half
  const start=-coleman.depth-16
  const lower={...plan,id:'B1',floorLabel:'B1',source:plan.source.replace('#page=16','#page=14'),
    rooms:[],doors:[],footprints:[],features:[],furniture:[],windows:[]}
  const hallLights=[],linkParts=[],linkBlocks=[],rails=[]
  // A single map rotation matches the official landscape sheets, including
  // picking coordinates, obstacle extents, player arrow and doorway spans.
  function landscape(p){
    const output={...p,
      rooms:p.rooms.map(r=>({...r,x:r.z,z:-r.x-r.w,w:r.d,d:r.w})),
      features:p.features.map(f=>({...f,x:f.z,z:-f.x})),
      doors:p.doors.map(([x,z,w,d])=>[z,-x,d,w]),
      footprints:p.footprints.map(f=>({...f,points:f.points.map(([x,z])=>[z,-x])}))}
    return output
  }
  function room(f,key,title,x,z,w,d,kind='hall'){
    f.rooms.push({id:key,name:title,x,z,w,d,kind})
  }
  room(lower,'spine','The Spine Hall',west,near,2*half,start-near)
  room(lower,'turn','Padang Atrium',west,far,2*half,near-far)
  lower.features.push({id:'sgcity-b1-info',kind:'service',name:'Visitor Services',x:half-3,z:near+9,to:[]})
  // B1 plan p14, City Hall side beside the Concourse Gallery. Bay, depth
  // and furniture offsets are estimates within the registered Spine frame.
  // https://www.nationalgallery.sg/content/dam/visit/guides/accessibility/Social-Story-The-Calm-Room-Nov2026.pdf pp4–11
  // https://www.nationalgallery.sg/content/dam/visit/guides/accessibility/Calm%20Room%20Social%20Story-Web.pdf p6 (sliding pair)
  let basement=-7
  const calmZ=start-40,span=3.5,depth=8.6,vest=2.6
  const calm={angle:yaw+turn,delta:basement,at:(a,b)=>[west+b,calmZ-a],
    inv:(x,z)=>[calmZ-z,x-west]}
  room(lower,'calm-entry','Anteroom',west-vest,calmZ-span,vest,2*span)
  room(lower,'calm','Calm Room',west-depth,calmZ-span,depth-vest,2*span)
  lower.doors.push([west,calmZ,0,2.4],[west-vest,calmZ,0,2.2])
  const quietSeats=[]
  for(const k of signs)leaves.push({e:calm,a:0,k,open:0})
  const flights=entries.map(e=>{
    const main=e===coleman,H=main?half:padang.half
    const at=(x,d)=>e.at(x,-e.depth-d)
    const key=e.key+'-stairs'
    // Reserve both halves for the pre-mount world bounds. Once the real
    // drop is known, split only between treads, never through a flat tread.
    const halves=[plan,lower].map((f,i)=>{
      const r={id:key,name:e.title+' Stairs',kind:'stairs'}
      const pin={id:key+'-'+f.id,connectionId:key,kind:'stairs',name:e.title,to:[i?'1':'B1']}
      f.rooms.push(r)
      f.features.push(pin)
      return {r,pin}
    })
    function align(split,upper,lowerLanding){
      for(const [i,{r,pin}] of halves.entries()){
        const [x,z]=at(-H,i?split:0),[u,v]=at(H,i?16:split)
        Object.assign(r,{x:Math.min(x,u),z:Math.min(z,v),w:Math.abs(x-u),d:Math.abs(z-v)})
        const [a,b]=at(0,i?lowerLanding:upper)
        pin.x=a;pin.z=b
      }
    }
    align(8,14/3+.5,28/3+1.5)
    return {e,H,at,main,steps:[],align}
  })
  let plans,obstacles
  const pointIn=(x,z,l,r,a,b)=>x>=l&&x<=r&&z>=a&&z<=b
  function route(x,z){
    for(const {e,H,steps} of flights){
      const [a,b]=e.inv(x,z),d=-b-e.depth
      if(Math.abs(a)>H||d<0||d>16)continue
      const step=steps.find(t=>d<t.end)
      return {h:step?.h??basement,level:step?.level??'B1',title:e.title+' Stairs'}
    }
    if(pointIn(x,z,west-depth,west,calmZ-span,calmZ+span))
      return {h:basement,level:'B1',title:x<west-vest?'Calm Room':'Anteroom'}
    if(pointIn(x,z,west,half,far,start))
      return {h:basement,level:'B1',title:z<near?'Padang Atrium':'The Spine Hall'}
  }
  function buildLink(){
    linkParts.length=linkBlocks.length=hallLights.length=rails.length=0
    lower.y=basement
    const ceil=basement+5.1
    function block(x,z,y,w,h,t,color,solid=false,angle=yaw){
      const p={x,z,y,w,h,t,color,angle}
      linkParts.push(p)
      if(solid)linkBlocks.push(p)
    }
    for(const {e,H,at,main,steps,align} of flights){
      const drop=e.delta-basement,count=3*Math.ceil(drop/.54),rise=drop/count
      const run=14/count,finish=main?oak:stone
      steps.length=0
      const piece=(x,d,y,w,h,t,col,hit=false)=>block(...at(x,d),y,w,h,t,col,hit,e.angle)
      let d=0
      for(let i=1;i<=count;i++){
        const len=run+(i<count&&i%(count/3)===0?1:0)
        const h=e.delta-i*rise
        // Each landing extends its preceding tread. Contacts have the same
        // horizontal limits, so there is no ramp or slab across the flight.
        piece(0,d+len/2,h-.14,2*H,.28,len,ivory,true)
        linkBlocks[linkBlocks.length-1].tread=true
        steps.push({end:d+len,h,level:2*i<=count?'1':'B1'})
        for(const k of signs){
          const point=(v,y)=>{
            const [x,z]=at(k*(H-.24),v)
            return [x,y,z]
          }
          if(i%(count/3)===1)rails.push([point(d,h+.91+rise),point(d+run*count/3,h+.91-rise*(count/3-1))])
          if(len>1)rails.push([point(d+run,h+.91),point(d+len,h+.91)])
          if(i%3===1||len>1)piece(k*(H-.24),d+.12,h+.45,.052,.9,.052,brass)
        }
        d+=len
      }
      // Both pins belong on the extra metre where the handrails run
      // level. The two halves share the last upper tread's trailing edge.
      align(steps[Math.floor(count/2)-1].end,
        steps[count/3-1].end-.5,steps[2*count/3-1].end-.5)
      const top=e.delta+e.high
      for(const k of signs){
        piece(k*(H+.13),8,(top+basement)/2,.26,top-basement,16,finish,true)
        for(let j=1;j<16;j+=2)
          piece(k*(H-.015),j,(top+basement)/2,.035,top-basement,.045,brass)
      }
      piece(0,8,top+.12,H*2,.24,16,ivory,true)
      for(let j=1;j<16;j+=2)piece(0,j,top-.17,2*H,.34,.15,brass)
      piece(0,16.12,(top+ceil)/2,H*2,top-ceil,.24,finish,true)
      // Carry the existing warm fixtures from the soffit over each
      // descending route. One shared light per pair, clear of the landing.
      const lampY=e.delta+2.9
      for(const k of signs){
        const a=k*H*.64
        piece(a,7,lampY,1.8,.09,.25,'#ffedc5')
        const bottom=lampY+.045
        for(const side of signs)piece(a+side*.67,7,(top-.34+bottom)/2,
          .024,top-.34-bottom,.024,brass)
      }
      const [lampX,lampZ]=at(0,7)
      hallLights.push([lampX,lampY-.13,lampZ])
      // Close the two shoulders where the narrower flight meets the court.
      if(main)for(const k of signs){
        const spare=e.half-H
        piece(k*(H+spare/2),.15,e.delta+e.high/2,spare,e.high,.3,ivory,true)
      }
    }
    // The turn shares the Spine's floor, with a full opening to the west.
    const length=start-far,mid=(start+far)/2
    block(0,mid,basement-.18,2*half,.36,length,'#af7950',true)
    block(0,mid,ceil+.15,2*half,.3,length,ivory,true)
    block(half+.14,mid,basement+2.55,.28,5.1,length,ivory,true)
    calm.delta=basement
    quietSeats.length=0
    const sideWall=(a,b)=>block(west-.14,(a+b)/2,basement+2.55,.28,5.1,b-a,ivory,true)
    sideWall(near,calmZ-1.2)
    sideWall(calmZ+1.2,start)
    // Use the existing cap to x=-10 and butt the remaining roof to it.
    const extra=depth+half-10
    block(-10-extra/2,calmZ,ceil+.15,extra,.3,2*span,stone,true)
    const fit=(u,d,h,w,len,thick,col,hit=false)=>block(...calm.at(u,-d),basement+h,w,len,thick,col,hit,calm.angle)
    fit(0,vest/2,-.18,2*span,.36,vest,oak,true)
    fit(0,(vest+depth)/2,-.18,2*span,.36,depth-vest,'#595653',true)
    fit(0,depth+.11,2.55,2*span,5.1,.22,dark,true)
    fit(0,.14,3.9,2.4,2.4,.28,oak,true)
    fit(0,-.035,3.09,3.16,.64,.07,oak)
    for(const k of signs){
      fit(k*(span+.11),(depth+.28)/2,2.55,.22,5.1,depth-.28,ivory,true)
      fit(k*1.27,-.035,1.385,.14,2.77,.07,oak,true)
      // The glass retracts behind the jamb, clear of the stationary wall.
      fit(k*2.3,vest,2.55,2.4,5.1,.1,'#ae802d',true)
      for(let j=0;j<12;j++){
        fit(k*(1.2+j*.2),vest-.07,2.55,.075,5.1,.06,'#d4a945')
        fit(k*(span-.065),2.9+j*.48,2.55,.13,5.1,.23,'#47454a')
      }
    }
    fit(0,vest,4.02,2.2,2.16,.1,dark,true)
    for(let j=-16;j<=16;j++)fit(j*.205,depth-.065,2.55,.105,5.1,.13,'#47454a')
    // Open shoe cubbies across from the upholstered waiting seat.
    for(let j=0;j<4;j++)fit(3.19,1.42,.04+j*.31,.54,.08,1.88,oak,true)
    for(let j=0;j<5;j++)fit(3.19,.5+j*.46,.505,.54,.85,.04,oak,true)
    const seat=(a,d,w,h,col)=>{
      fit(a,d,h/2,.72,h,w,col,true)
      quietSeats.push([...calm.at(a,-d),w,h,a>0?yaw:yaw+Math.PI])
    }
    seat(-2.93,1.46,1.68,.46,'#46464c')
    for(const d of [3.96,5.64,7.32])seat(-2.48,d,.92,.45,'#477c9d')
    // Fan-backed upholstered shells, open toward the centre aisle.
    for(const [d,h] of [[4.28,.42],[6.96,.53]]){
      seat(2.16,d,1.24,h,'#d8c9aa')
      for(let j=-5;j<=5;j++){
        const t=j*Math.PI/11
        const [x,z]=calm.at(2.16+.86*Math.cos(t),-d-.86*Math.sin(t))
        block(x,z,basement+1.01,.252,2.02,.12,'#e2d5bc',yaw+t,true)
      }
      for(const k of signs)fit(1.94,d+k*.71,.35,.55,.7,.18,'#cbbc9f',true)
    }
    for(const d of [1.46,4.3,7.06]){
      fit(0,d,5.035,.68,.13,.68,'#fff1c9')
      hallLights.push([west-d,ceil-.27,calmZ])
    }
    block(0,far-.14,basement+2.55,2*half,5.1,.28,stone,true)
    for(let x=-6;x<=6;x+=.5)block(x,mid,basement+.002,.012,.004,length,oak)
    for(let j=0;j<10;j++){
      const z=start-4-j*8
      for(const k of signs){
        const x=k*(half-.24)
        if(k>0||z>near)block(x,z,basement+2.54,.46,5.08,.68,stone,true)
        block(k*(half-1.8),z,ceil-.075,.26,.15,5.8,'#fff0cd')
      }
      block(0,z,ceil-.15,2*half,.3,.36,ivory)
      if(j%2===0)hallLights.push([0,ceil-.44,z])
    }
    hallLights.push([0,ceil-.44,pz])
    const x=half-1.95,z=near+9
    // The one mapped B1 counter is already drawn through linkBlocks.
    // Give the contact its actual overhang and omit the duplicate map rect.
    block(x,z,basement+.54,1.1,1.08,5.6,oak)
    block(x,z,basement+1.13,1.21,.1,5.72,'#c58c57')
    linkBlocks.push({...linkParts.at(-1),y:basement+.59,h:1.18})
    block(x+.22,z,basement+1.33,.54,.3,3.1,oak)
    // Cap only the buried side strips under the unbuilt education spaces.
    for(const k of signs)block(k*(10+half)/2,(near-25)/2,ceil+.15,10-half,.3,-25-near,stone,true)
    block((half+10)/2,pz,ceil+.15,10-half,.3,near-far,stone,true)
    lower.footprints=linkBlocks.filter(p=>p.y+p.h/2>basement+.14&&p.y-p.h/2<basement+1.8&&!p.tread)
      .map(p=>{
        const c=Math.cos(p.angle-yaw),s=Math.sin(p.angle-yaw)
        return {kind:p.h>2?'partition':'furniture',points:[[-1,-1],[1,-1],[1,1],[-1,1]]
          .map(([a,b])=>[p.x+(a*p.w*c+b*p.t*s)/2,p.z+(b*p.t*c-a*p.w*s)/2])}
      })
    plans=[landscape(lower),landscape(plan)]
    obstacles=[...blocks,...linkBlocks].filter(p=>!p.tread&&p.y+p.h/2>(p.e?.delta??basement)+.12)
      .map(p=>{
        const across=Math.abs(Math.sin(p.angle-yaw))>.5
        return [p.z,p.y-p.h/2-(p.e?.delta??0),-p.x,across?p.w:p.t,p.h,across?p.t:p.w]
      })
  }

  let floor,origin,terrain,last=0
  for(const e of entries){
    const {half:H,depth:D,high:Y,at}=e,main=e===entries[0]
    const [x1,z1]=at(-H,-D),[x2,z2]=at(H,0)
    rooms.push({id:e.key,x:Math.min(x1,x2),z:Math.min(z1,z2),w:Math.abs(x2-x1),d:Math.abs(z2-z1),name:e.title,kind:'hall'})
    function put(a,b,y,w,h,t,color,solid=false,rot=0){
      const [x,z]=at(a,b),angle=e.angle+rot
      const row={x,z,y,w,h,t,color,angle,e,baseY:y}
      parts.push(row)
      if(!solid)return
      blocks.push(row)
      if(y+h/2<=0||y-h/2>=2||b>0||w>H)return
      const c=Math.cos(angle-yaw),s=Math.sin(angle-yaw)
      plan.footprints.push({kind:h>=2?'partition':'furniture',points:
        [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+(i*w*c+j*t*s)/2,z+(j*t*c-i*w*s)/2])})
    }
    function marker(key,title,kind,a,b){
      const [x,z]=at(a,b)
      features.push({id:id+'-'+e.key+'-'+key,x,z,name:title,kind,to:[],outdoors:kind==='exit',publicEntry:kind==='exit'})
    }
    // One physical slab and one room boundary per documented public space.
    put(0,-D/2,-.21,2*H,.42,D,'#d2be9f',true)
    put(0,-D/2,Y+.12,2*H,.24,D,ivory,true)
    covers.push({x:(x1+x2)/2,z:(z1+z2)/2,w:Math.abs(x2-x1),t:Math.abs(z2-z1),bottom:0,top:Y+.24})
    for(let n=1;n*1.2<D-.05;n++)put(0,-n*1.2,.002,2*H,.004,.014,'#ad9d84')
    for(let n=-Math.floor(H/1.2);n<=Math.floor(H/1.2);n++)
      put(n*1.2,-D/2,.0025,.013,.005,D,'#ad9d84')
    for(const k of signs)put(k*(H+.13),-D/2,Y/2,.26,Y,D,ivory,true)
    // Both rear thresholds open directly to their descending stairs.
    // A continuous front wall except the actual door bays. Return jambs
    // finish at the pivots. The leaf travels toward the approach.
    e.doors=[]
    let left=e.shift-e.width/2
    const facade=(l,r)=>put((l+r)/2,0,1.85,r-l,3.7,.38,stone,true)
    for(const a of e.bays){
      facade(left,a-1.29)
      left=a+1.29
      const [x,z]=at(a,0),[px,pz]=world(x,z)
      doors.push([x,z,main?2.4:0,main?0:2.4])
      const bay='entry'+e.bays.indexOf(a)
      marker(bay,e.street,'exit',a,0)
      // Share the existing L1 exit ID. The street threshold collector
      // accepts secondary sills by id. Keep the single primary travel pin.
      const door={id:id+'-'+e.key+'-'+bay,x:px,z:pz,normal:e.angle,length:2.4,primary:main&&a===2.6}
      e.doors.push(door)
      put(a,-.93,.012,2.34,.024,1.38,dark)
      put(a,0,3.29,2.4,.82,.022,'glass')
      put(a,0,2.8,2.4,.16,.2,brass,true)
      for(const k of signs){
        put(a+k*1.245,0,1.85,.09,3.7,.42,brass,true)
        put(a+k*1.61,2.22,.47,.21,.94,.21,brass,true)
        forecourt.push({row:parts.at(-1),x:a+k*1.61,z:2.22})
        leaves.push({e,a,k,x:x+k*1.2*Math.cos(e.angle-yaw),z:z-k*1.2*Math.sin(e.angle-yaw),open:0})
      }
    }
    facade(left,e.shift+e.width/2)
    put(e.shift,0,4.1,e.width,.8,.45,ivory,true)
    if(main){
      put(0,1.91,3.86,20,.19,3.82,brass,true)
      put(0,1.91,3.7,19.9,.13,3.8,oak)
      for(let n=-4;n<=4;n++)put(n*2.2,1.96,5.6,.13,.2,3.9,brass)
      put(0,1.96,5.74,18,.04,3.9,'glass')
      covers.push({x:0,z:1.91,w:20,t:3.82,bottom:0,top:4})
      for(const x of [-8.8,-.3,8.8]){
        put(x,3.5,1.84,.24,3.68,.24,stone,true)
        forecourt.push({row:parts.at(-1),x,z:3.5,column:true})
      }
      // Keep the existing two 2.4 m swing openings free to their jambs.
      for(const [x,w] of [[-6.945,6.11],[0,2.62],[6.945,6.11]]){
        for(const h of [.34,1.12,1.64,2.84])put(x,.195,h,w,.035,.012,'#938d7f')
        put(x,.204,1.17,w,.063,.028,ivory)
      }
      put(0,3.78,4.23,12.1,.56,.08,'#807252')
      // July 2026 visitor-information-jul-2026-web-banner.jpg and
      // November Social Story pp8–11. One white service island with
      // paired pass dispensers and staffed end. Detail dimensions estimated.
      // Keep the public aisle and the original worktop envelope.
      const white='#fafaf6',ink='#292d32'
      put(6.9,-17,.07,4.46,.14,.81,dark)
      put(6.9,-17,.62,4.74,.96,1.03,white,true)
      const counter=parts.at(-1)
      parts[parts.length-1]={...counter}
      counter.baseY=counter.y=.645
      counter.h=1.01
      // Oct 2026 access guide PDF p17 gives ~1.15 m. The single
      // contact includes the cap, with no second mapped rectangle.
      put(6.9,-17,1.125,4.74,.05,1.03,'#e7e7e2')
      // Slim reveal, individual cabinet doors and recessed seams.
      put(6.9,-16.477,1.055,4.68,.022,.016,brass)
      for(let i=1;i<6;i++)put(4.53+i*.79,-16.48,.59,.012,.88,.01,'#b2b3ae')
      for(const x of [5.02,6.98]){
        put(x,-16.97,1.535,.63,.77,.58,white)
        put(x,-16.666,1.655,.47,.39,.028,ink)
        put(x,-16.648,1.66,.416,.342,.008,'#618291')
        put(x,-16.669,1.32,.42,.064,.022,dark)
        put(x,-16.603,1.253,.46,.026,.154,ivory)
        put(x+.19,-16.65,1.393,.035,.016,.016,'#7fd6ae')
      }
      put(6,-17.06,1.695,1.21,1.09,.08,white)
      put(6,-17.012,2.11,1.08,.119,.016,ink)
      // Dark terminal at the host end. No simulated ticket transaction.
      put(8.36,-17.08,1.23,.12,.16,.11,dark)
      put(8.36,-17.08,1.47,.55,.32,.055,dark)
      marker('desk','Visitor Services','service',8.36,-15.78)
      marker('passes','Gallery Pass printing','service',6,-15.78)
      for(const z of [-5,-7.2]){
        put(-9.68,z,1.04,.58,2.08,.94,dark,true)
        put(-9.37,z,1.54,.04,.73,.75,'#4a7988')
        put(-9.36,z,.97,.05,.08,.38,brass)
      }
      marker('ticket','Ticketing','service',-8.72,-6.1)
      for(const k of signs)for(const x of [7.3]){
        put(k*x,-D+.2,Y/2,.47,Y,.4,ivory,true)
        for(const y of [5.4,8.3])put(k*x,-D+.19,y,.64,.32,.51,stone)
      }
      for(const y of [4.96,9.64])put(0,-D+.28,y,2*H,.26,.62,ivory)
      for(let n=-6;n<=6;n++)put(n*1.52,-D/2,Y-.2,.09,.4,D,ivory)
    }else{
      // Screen battens beneath the veil, leaving the paved sill open.
      for(let i=-28;i<=28;i++){
        const z=2.65-.0019*i*i
        put(i*.26,z,10,.065,12,.11,brass)
      }
      put(0,1.39,4.03,15,.22,2.9,brass,true)
      const [vx,vz]=at(0,1.39)
      covers.push({x:vx,z:vz,w:2.9,t:15,bottom:0,top:4.14})
      // Owner Visitor Information, Level 1 (Padang Atrium): 1.13 m.
      // One contact and map footprint at the actual worktop perimeter.
      // Retain the undercut on the visible cabinet, not a second collider.
      put(-4,-5,.565,4.22,1.13,.98,oak,true)
      const shell=parts.at(-1)
      parts[parts.length-1]={...shell,w:4.1,t:.86,baseY:.525,y:.525,h:1.05}
      e.counterContact=shell
      put(-4,-5,1.09,4.22,.08,.98,dark)
      marker('desk','Visitor Services','service',-4,-4)
      for(let i=-15;i<=15;i++)put(i*.47,-D/2,Y-.33,.09,.66,D,brass)
    }
    const seatX=main?-6:4.65,seatZ=main?-15:-6.9
    put(seatX,seatZ,.46,2.78,.12,.58,oak,true)
    for(const k of signs)put(seatX+k,seatZ,.2,.1,.4,.52,dark,true)
    benches.push([...at(seatX,seatZ),e])
    for(const k of signs)for(const d of [.28,.75]){
      const a=k*H*.53,b=-D*d,y=main?4.45:5.1
      put(a,b,(y+Y)/2,.035,Y-y,.035,dark)
      put(a,b,y,.42,.14,.42,'#fff3cc')
      lights.push([...at(a,b),y-.13])
    }
  }
  const door=entries[0].doors.find(d=>d.primary)
  const solids=blocks.filter(p=>p.y+p.h/2>.1&&p.y-p.h/2<2)

  const edges=new Set(entries.map(e=>e.edge))
  const bounds=[...rooms,...lower.rooms].flatMap(r=>[[r.x,r.z],[r.x+r.w,r.z],[r.x,r.z+r.d],[r.x+r.w,r.z+r.d]]).map(p=>world(...p))
  const floorMapBounds={minX:Math.min(...bounds.map(p=>p[0])),maxX:Math.max(...bounds.map(p=>p[0])),
    minZ:Math.min(...bounds.map(p=>p[1])),maxZ:Math.max(...bounds.map(p=>p[1]))}
  // Closest distance to a moving panel centreline, in its entry frame.
  // The two pull faces project 65 mm. Use the whole swept radius even
  // on the thinner glass to keep a lateral approach clear of the stile.
  function clearance(l,x,z,t){
    const u=l.k*(x-l.a)
    if(l.e===calm)return Math.hypot(Math.max(0,Math.abs(u-.6-1.22*t)-.6),z-.16)
    const c=Math.cos(t*turn),s=Math.sin(t*turn)
    const along=Math.max(0,Math.min(1.2,(1.2-u)*c+z*s))
    return Math.hypot(u-1.2+along*c,z-along*s)
  }
  function safeTravel(l,x,z,next){
    // Maximum tip travel per substep < 3 cm, even after a frame stall.
    const n=Math.ceil(Math.abs(next-l.open)*64)
    let clear=clearance(l,x,z,l.open),t=l.open
    for(let i=1;i<=n;i++){
      const f=l.open+(next-l.open)*i/n,d=clearance(l,x,z,f)
      if(d<.495&&d<clear)break
      clear=d;t=f
    }
    return t
  }
  function pose(l){
    const slide=l.e===calm
    const angle=l.e.angle+(slide?0:l.k*l.open*turn)
    l.angle=angle
    l.w=1.2;l.t=.13
    const [x,z]=slide?calm.at(l.k*(.6+1.22*l.open),.16):l.e.at(l.a+l.k*(1.2-.6*Math.cos(l.open*turn)),.6*Math.sin(l.open*turn))
    l.x=x;l.z=z
    if(l.group){
      l.group.position.set(x,l.e.delta,z)
      l.group.rotation.y=angle-yaw
    }
    if(l.hit){
      const [u,v]=world(x,z)
      l.hit.x=u+origin.x;l.hit.z=v+origin.z
      l.hit.c=Math.cos(angle);l.hit.s=Math.sin(angle)
    }
  }
  for(const l of leaves)pose(l)
  function update(){
    const p=G.player?.pos
    if(!origin||!p||floor==null)return
    const now=performance.now()
    if(now-last<4)return
    const step=Math.min(.1,(now-last)/1000)*2.7
    last=now
    const pt=local(p.x-origin.x,p.z-origin.z)
    for(const l of leaves){
      const [x,z]=l.e.inv(...pt)
      const target=Math.abs(x-l.a)<2.15&&z>-3.35&&z<4.3&&Math.abs(p.y-origin.y-floor-l.e.delta)<2.5?1:0
      if(l.open===target)continue
      const next=l.open+Math.max(-step,Math.min(step,target-l.open))
      l.open=Math.abs(p.y-origin.y-floor-l.e.delta)<2.5?safeTravel(l,x,z,next):next
      pose(l)
    }
  }
  function contains(p,x,z){
    const c=Math.cos(p.angle-yaw),s=Math.sin(p.angle-yaw)
    return Math.abs((x-p.x)*c-(z-p.z)*s)<p.w/2&&Math.abs((x-p.x)*s+(z-p.z)*c)<p.t/2
  }
  // Preserve the registered entry frames and both independent finish levels.
  // One continuous paved approach per entrance. Hold the thresholds level
  // through the jambs, then fan back into the outer and side sidewalk edges.
  function fitApron(e){
    e.paving=Array.from({length:17},(_,n)=>{
      const x=e.half*(n/8-1),rim=terrain(...world(...e.at(x,e.outer)))
      return Array.from({length:9},(_,j)=>{
        const z=e.outer*j/8,[u,v]=world(...e.at(x,z))
        const y=!j?e.grade:j===8?rim:n===0||n===16?terrain(u,v):
          e.grade+(rim-e.grade)*(j-1)/7
        return [u,y,v]
      })
    })
  }
  function apron(e,x,z){
    // Barycentric interpolation on the same AC split used by the kerb inlay.
    const a=Math.max(0,Math.min(16,8+8*x/e.half))
    const b=Math.max(0,Math.min(8,8*z/e.outer))
    const n=Math.min(15,Math.floor(a)),j=Math.min(7,Math.floor(b))
    const u=a-n,v=b-j,L=e.paving[n],R=e.paving[n+1]
    const A=L[j][1],B=L[j+1][1],C=R[j+1][1],D=R[j][1]
    return v>=u?A+(B-A)*v+(C-B)*u:A+(D-A)*u+(C-D)*v
  }
  return {id,door,entryId:id+'-coleman-entry1',pitch:-.12,approach:7,streetEdges:edges,
    floorMapBounds,wall(){},roof(){return null},splitContact:i=>edges.has(i),
    components:[{id:id+'-glass',glass:true,lightSource:false},...lights.map(([x,z,y],n)=>({
      id:id+'-lamp-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position:[x,y,z],floorId:'1',control:'always',color:'#ffeac4',groupId:id}}))],
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(x< -40||x>35||z>7||z< -133)return false
      update()
      if(route(x,z))return leaves.some(l=>l.e===calm&&contains(l,x,z))||linkBlocks.some(p=>!p.tread&&p.y+p.h/2>basement+.12&&p.y-p.h/2<basement+1.9&&contains(p,x,z))
      if(solids.some(p=>contains(p,x,z))||leaves.some(p=>contains(p,x,z)))return true
      for(const e of entries){
        const [u,v]=e.inv(x,z)
        if(Math.abs(u)<=e.half&&v>=-e.depth&&v<=e.outer)return false
      }
      // Keep the unmapped remainder of the City Hall block solid.
      let inside=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[u,v]=rim[j]
        if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside
      }
      return inside
    },
    walkAt(px,pz){
      if(floor==null)return
      const pt=local(px,pz),link=route(...pt)
      if(link){update();return floor+link.h}
      for(const e of entries){
        const [x,z]=e.inv(...pt)
        if(Math.abs(x)>e.half||z< -e.depth||z>e.outer)continue
        update()
        return z<=0?floor+e.delta:apron(e,x,z)
      }
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const feet=y+terrain(door.x,door.z)-floor
      const [x,z]=local(px,pz)
      const result=(level,title)=>({name,id:level,plans,room:title,x:z,z:-x,planAngle:turn-yaw,obstacles,outline:true})
      const crossing=route(x,z)
      if(crossing&&feet>=crossing.h-.7&&feet<crossing.h+2.4)return result(crossing.level,crossing.title)
      for(const e of entries){
        const [u,v]=e.inv(x,z)
        if(Math.abs(u)<=e.half&&v<-.16&&v>=-e.depth&&feet>=e.delta-.45&&feet<e.delta+4.1)
          return result('1',e.title)
      }
    },
    interior(b,{ground,offset,store,solid}){
      origin=offset;terrain=ground
      // Sample the existing approach at each doorway. The old maximum
      // across the 130 m block made the Padang apron a near-vertical wall.
      for(const e of entries){
        const grades=e.bays.map(x=>ground(...world(...e.at(x,e.outer))))
        e.grade=Math.max(...grades)+.045
        fitApron(e)
      }
      floor=coleman.grade
      for(const e of entries)e.delta=e.grade-floor
      basement=Math.min(0,padang.delta)-6.8
      for(const p of parts)p.y=p.baseY+p.e.delta
      padang.counterContact.y=padang.counterContact.baseY+padang.delta
      // Fit each existing contact and its visible base to the same apron
      // sample on every mount. Columns keep their upper canopy connection.
      for(const {row,x,z,column} of forecourt){
        const foot=apron(row.e,x,z)-floor
        row.h=column?3.68-foot:.94
        row.y=foot+row.h/2
      }
      covers[2].bottom=padang.delta
      covers[2].top=padang.delta+padang.high+.24
      covers[3].bottom=padang.delta
      covers[3].top=padang.delta+4.14
      // Existing roof extents, expressed relative to the Coleman floor.
      // Rebuild after sampling both streets. Never cover the open forecourts.
      covers.length=4
      for(const {e,H,at,main} of flights){
        const [x,z]=at(0,8)
        covers.push({x,z,w:main?2*H:16,t:main?16:2*H,
          bottom:basement,top:e.delta+e.high+.24})
      }
      covers.push({x:0,z:(start+far)/2,w:2*half,t:start-far,bottom:basement,top:basement+5.4},
        {x:west-depth/2,z:calmZ,w:depth,t:2*span,bottom:basement,top:basement+5.4})
      buildLink()
      if(!store)return
      for(const p of [...blocks,...linkBlocks]){
        const [a,b]=world(p.x,p.z),y=offset.y+floor+p.y
        store.add(solid(a+offset.x,b+offset.z,p.w/2,p.t/2,p.angle,y-p.h/2,y+p.h/2,'wall'))
      }
      for(const l of leaves){
        // Restore without materialising a closed leaf across occupied feet.
        const p=G.player?.pos,y=floor+l.e.delta+offset.y
        if(p&&Math.abs(p.y-y)<2.5){
          const [a,b]=l.e.inv(...local(p.x-offset.x,p.z-offset.z))
          if(clearance(l,a,b,l.open)<.495){
            let best=l.open
            for(let i=0;i<=32;i++)if(clearance(l,a,b,i/32)>clearance(l,a,b,best))best=i/32
            l.open=best
          }
        }
        l.hit=null
        pose(l)
        const [x,z]=world(l.x,l.z)
        l.hit=store.add(solid(x+offset.x,z+offset.z,.6,l.t/2,l.angle,y,y+2.7,'smooth',
          {sweepRadius:2.5,noGrip:true}))
        pose(l)
      }
    },
    drawElevation(b,{i,box,quad,tri,signs:streetSigns,parent,T,base,top}){
      const e=entries.find(e=>e.edge===i)
      if(!e)return false
      const level=e.grade??base+.09
      for(const d of e.doors)b.doors.push({...d,y:level})
      const [a,bz]=world(...e.at(e.shift,0))
      const lintel=level+4.5
      if(top>lintel)box(a,(top+lintel)/2,bz,e.width,top-lintel,.38,e.angle,stone)
      if(level>base)box(a,(base+level)/2,bz,e.width,level-base,.38,e.angle,stone)
      // Recessed upper window surrounds remain part of these two street faces.
      const count=Math.floor(e.width/4.5)
      for(let n=0;n<count;n++){
        const x=e.shift+e.width*((n+.5)/count-.5)
        if(e===entries[1]&&Math.abs(x)<7.8)continue
        for(let y=level+7.6;y+1.9<top;y+=4.6){
          const draw=(u,v,d,w,h,t,color)=>{
            const [px,pz]=world(...e.at(x+u,d))
            box(px,y+v,pz,w,h,t,e.angle,color)
          }
          draw(0,0,.24,1.92,3,.1,dark)
          for(const k of signs){
            draw(k,0,.36,.13,3.25,.27,ivory)
            draw(0,k*1.56,.36,2.2,.13,.27,ivory)
          }
          draw(0,0,.32,.06,3,.08,ivory)
          draw(0,.56,.32,1.92,.06,.08,ivory)
        }
      }
      if(terrain){
        const node=(n,j)=>e.paving[n][j]
        for(let n=0;n<16;n++)for(let j=0;j<8;j++){
          const A=node(n,j),B=node(n,j+1),C=node(n+1,j+1),D=node(n+1,j)
          const color=(n+j)%2?stone:'#c1bdaf'
          if(e!==coleman||j!==7||n===7||n===8){
            tri(A,B,C,color);tri(A,C,D,color)
            continue
          }
          // Divide the two existing triangles rather than layering paint
          // above a slope. Leave the centre of the drop-off flush and clear.
          const slice=(p,q)=>p.map((v,i)=>v+.89*(q[i]-v))
          const L=slice(A,B),M=slice(A,C),R=slice(D,C),yellow='#dcb654'
          tri(A,L,M,color);quad(L,B,C,M,yellow)
          quad(A,M,R,D,color);tri(M,C,R,yellow)
        }
      }
      if(e!==entries[0])return true
      const [sx,sz]=world(...coleman.at(0,3.82))
      streetSigns.push({name:'NATIONAL GALLERY SINGAPORE',engraved:true,projection:.014,
        letterHeight:.54,plaque:level+4.23,theme:{tint:'#807252'},
        front:{a:sx,c:sz,nx:Math.sin(yaw),nz:Math.cos(yaw),l:12}})
      // The resident terrain mask accepts two adjoining rectangles. It
      // unregisters them with this street group. Ends exactly at the apron edges.
      // Keep the original two supported strips in this visit's own slot.
      // Local depth is -Z. The two bands share the seam at the B1 turn.
      const left=px-padang.depth-padang.outer,right=coleman.half
      const release=terrain&&bindVisitSlab(terrain,parent,
        [...world(0,0),Math.cos(yaw),Math.sin(yaw)],
        [[-right,right,-coleman.outer,-near],[left,right,-near,-far]])
      const root=new T.Group()
      const [rx,rz]=world(0,0)
      root.position.set(rx,level,rz)
      root.rotation.y=yaw
      parent.add(root)
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,covers)
      const glass=new T.MeshStandardMaterial({color:0xadd0da,transparent:true,opacity:.22,
        side:T.DoubleSide,depthWrite:false,roughness:.14,forceSinglePass:true})
      const metal=new T.MeshStandardMaterial({color:brass})
      const plane=new T.PlaneGeometry(),cube=new T.BoxGeometry()
      for(const p of [...parts,...linkParts]){
        if(p.color==='glass'){
          const pane=new T.Mesh(plane,glass)
          pane.position.set(p.x,p.y,p.z)
          pane.rotation.y=p.angle-yaw
          if(p.h<.1)pane.rotateX(-turn)
          pane.scale.set(p.w,p.h<.1?p.t:p.h,1)
          root.add(pane)
        }else{
          const [x,z]=world(p.x,p.z)
          box(x,level+p.y,z,p.w,p.h,p.t,p.angle,p.color)
        }
      }
      const [mx,mz]=world(...calm.at(0,.07))
      streetSigns.push({name:'CALM ROOM',engraved:true,projection:.012,
        letterHeight:.23,plaque:level+basement+3.09,theme:{tint:'#64442e'},
        front:{a:mx,c:mz,nx:Math.sin(calm.angle),nz:Math.cos(calm.angle),l:2.7}})
      // A white illuminated reveal on the counter, distinct from the
      // overhead pendants. Mounted in the same local frame as the island.
      const strip=new T.MeshStandardMaterial({color:0xfffefa,emissive:0xfffdf4,emissiveIntensity:.85})
      const bar=new T.Mesh(cube,strip)
      bar.position.set(6.9,1.094,-16.476)
      bar.scale.set(4.68,.036,.018)
      root.add(bar)
      const wash=new T.PointLight(0xfffdf8,4,3.4,2)
      wash.position.set(6.9,1.02,-16.14)
      root.add(wash)
      const groups=[]
      for(const l of leaves){
        const g=l.group=new T.Group()
        groups.push(g);root.add(g);pose(l)
        const pane=new T.Mesh(plane,glass)
        pane.position.y=1.35;pane.scale.set(1.12,2.58,1);pane.onBeforeRender=update
        g.add(pane)
        for(const [x,y,w,h,t] of [[-.578,1.35,.04,2.7,.074],[.578,1.35,.04,2.7,.074],
          [0,.03,1.12,.06,.074],[0,2.67,1.12,.06,.074],[-l.k*.46,1.22,.035,.61,.13]]){
          const part=new T.Mesh(cube,metal)
          part.scale.set(w,h,t);part.position.set(x,y,0);g.add(part)
        }
      }
      if(origin)for(const [x,z,w,h,angle] of quietSeats){
        const [u,v]=world(x,z)
        // The shoe room and main Calm Room are divided at d=vest.
        // The bench kit otherwise offers Sit through the partition and
        // can stand the visitor behind a pod instead of at their approach.
        const [seatA,seatB]=calm.inv(x,z)
        const waiting=-seatB<vest
        const seating={get inside(){
          const p=G.player?.pos
          if(!p||!origin||Math.abs(p.y-origin.y-level-basement)>.65)return false
          const [a,b]=calm.inv(...local(p.x-origin.x,p.z-origin.z))
          const d=-b
          if(Math.abs(a)>=span||d<=0||d>=depth||(d<vest)!==waiting)return false
          // Keep the approach on the aisle side and between the arms.
          // Include the seated line itself for reattachment after streaming.
          const forward=(seatA-a)*Math.sign(seatA)
          const along=Math.abs(b-seatB)
          // Pod arms sit at ±.71 with .09 half thickness. Subtract
          // the standard .4 m radius from the remaining half opening.
          const limit=seatA > 0 ? .71-.09-.4 : w/2
          if(forward<-.05||forward>1.55||along>limit)return false
          const end=Math.max(0,along-Math.max(0,w/2-.29))
          return forward*forward+end*end<=1.55*1.55
        }}
        addBench(parent,new T.Matrix4().makeRotationY(angle).scale(new T.Vector3(w/2.78,h/.52,1))
          .setPosition(u,level+basement,v),origin,seating)
      }
      if(origin)for(const [x,z,entry] of benches){
        // Especially at Padang the rear of the seat is less than two
        // metres from the descending flight. Keep sitting on the room side.
        const [seatX,seatZ]=entry.inv(x,z)
        const seating={get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-origin.y-entry.grade)>.65)return false
          const [a,b]=entry.inv(...local(p.x-origin.x,p.z-origin.z))
          return Math.abs(a)<entry.half&&b<-.16&&b> -entry.depth&&
            Math.abs(a-seatX)<=1.75&&b>=seatZ-.08&&b<=seatZ+1.55
        }}
        const [u,v]=world(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(entry.angle).setPosition(u,entry.grade,v),origin,seating)
      }
      for(const [a,b] of rails){
        const rail=new T.Mesh(cube,metal)
        const start=new T.Vector3(...a),end=new T.Vector3(...b)
        rail.position.lerpVectors(start,end,.5)
        rail.scale.set(.06,.06,start.distanceTo(end))
        rail.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),end.sub(start).normalize())
        root.add(rail)
      }
      for(const [x,y,z] of hallLights){
        const light=new T.PointLight(0xffedd0,23,13,2)
        light.position.set(x,y,z)
        root.add(light)
      }
      for(const n of [0,3,4,6]){
        const [x,z,y]=lights[n]
        const light=new T.PointLight(0xffeac4,19,10,2)
        light.position.set(x,y+(n>=4?padang.delta:0),z)
        light.userData={componentId:id+'-lamp-'+n,lightSource:true}
        root.add(light)
      }
      plane.addEventListener('dispose',function cleanup(){
        plane.removeEventListener('dispose',cleanup)
        release?.()
        rain.delete(root)
        glass.dispose();metal.dispose();strip.dispose()
        for(const l of leaves)if(groups.includes(l.group))l.group=null
      })
      return true
    }}
}
