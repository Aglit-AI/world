// map-ref: chandigarh-architecture-museum-225023241
// City Museum, Sector 10-C. Partial visitor fit, 2026-12-28.
// https://www.openstreetmap.org/way/225023241 (2022-07-03), OSM contributors.
// OpenFreeMap 20261220_080001_pt 14/11686/6720. One exterior, no holes.
// https://chdmuseum.gov.in/index.php/home/aboutarchitecturemuseum
// S.D. Sharma, 1997. Twin concrete parasols over open terrace.
// https://chandigarhtourism.gov.in/museums/chandigarh_architecture_museum
// https://chandigarhtourism.gov.in/uploads/cam.jpg (undated frontage)
// Basement first, then Le Corbusier's team and designs. No public route
// claimed on the external ramp. Upper fit from the four-level directory:
// https://culture.gov.in/files/inline-documents/Directory_of_Indian_Museums_080620231.pdf#page=730
// https://shop.museumsofindia.org/sites/default/files/2018-12/DSC_0013.JPG
// https://shop.museumsofindia.org/sites/default/files/2018-12/DSC_0073.JPG
// https://shop.museumsofindia.org/sites/default/files/2018-12/DSC_0107.JPG
// December 2018 uploads. Gallery furnishings, chart and terrace use documented.
// Repeated stair geometry and higher canopy clearance inferred. Snack service
// and a separate exterior route not verified. No additional public door.
// https://shop.museumsofindia.org/node/533 (reception and early planning)
// https://worldarchitecture.org/architecture-news/epgpe/housed-in-le-corbusiers-pavilion-chandigarh-architecture-museum-celebra
// 24 Dec 2018, Bahga photos dsc_9811b, archmuseum20b, dsc_9798b,
// archmuseum02bb, dsc_9727b, dsc_9732b: sunken approach on right, tower,
// staggered glazing, return stair, drawing tables, cane and grey stone.
// https://media.getty.edu/Text/cacc841a-f891-5441-a13b-66bd8aa37baf.pdf#page=159
// 2026 A.1 only establishes the adjacent plaza. No measured City Museum
// plans verified. NW sill, depths, runs, leaf operation, exhibits and offsets
// inferred. Schematic studies only. Local +z out into the plaza.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const name='Chandigarh Architecture Museum',id='chd-architecture-225023241'
const source='https://chandigarhtourism.gov.in/museums/chandigarh_architecture_museum'
const concrete='#a39480',lime='#c5b8a3',dark='#6b6259',metal='#434447',silver='#cecfd0'
const oak='#774732',cane='#c1975e',paper='#f3e4bf',gold='#cc9b34',teal='#54776f'
const rise=3.6,drop=2.4,axis=9,sides=[-1,1]
const plaza=(x,z)=>x>=3&&x<=15&&z>=9&&z<=15
const stairway=(x,z)=>Math.abs(x-axis)<=1.6&&z>=0&&z<=9
const indoor=(x,z)=>Math.abs(x)<=14&&z<=0&&z>=-13.5

export function apply(data,frame,key,i,j){
  if(i!==11686||j!==6720)return
  const [X,Z]=frame.position(30.7482244,76.7869376)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.authored||b.protected||b.campusArt||b.part||b.lift||b.model||b.profile||b.residence||b.tiered)continue
    if(Math.hypot(b.x-X,b.z-Z)>6||!b.rim?.length)continue
    const ring=b.rim[0]
    const points=[[-15.7,2.9],[7.9,-14],[15.6,-2.7],[-7.5,14.2]].map(([a,h])=>
      ring.find(([x,z])=>Math.hypot(x-X-a,z-Z-h)<1))
    if(!points.every(Boolean)||ring.length!==4)continue
    const [[a,h],[u,v]]=points,angle=Math.atan2(v-h,a-u),c=Math.cos(angle),s=Math.sin(angle)
    const ox=(a+u)/2,oz=(h+v)/2
    const world=(x,z)=>[ox+x*c+z*s,oz+z*c-x*s]
    const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
    // The mapped sunken approach is outside the envelope. Do not deck
    // over a future survey's inner court.
    if(b.rim.slice(1).some(r=>r.some(p=>indoor(...local(...p)))))continue
    const art=gallery(world,local,angle,c,s)
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,levels:4,height:12.1,
      shape:'flat',pitched:false,unknown:false,colour:concrete,tile:lime})
    if(data.mask){
      const prior=data.mask.paving
      data.mask.paving=(x,z)=>{
        const [a,h]=local(x,z)
        return indoor(a,h)||stairway(a,h)||plaza(a,h)||!!prior?.(x,z)
      }
    }
    return
  }
}

function gallery(world,local,angle,c,s){
  // Approx approach 30.74832213,76.78674124 to sill 30.74822719,76.78682035.
  const track=-.22,entryId=id+'-entry'
  const [dx,dz]=world(axis,track)
  const door={id:entryId,x:dx,z:dz,normal:angle,length:2.2,primary:true,thresholdDepth:2-track}
  const rows=[],panes=[],blocks=[],decks=[],seats=[],lights=[]
  const plans=['1','2','3','4'].map((level,i)=>({building:id,id:level,floorLabel:'L'+level,
    revision:3,source,partial:true,estimated:true,y:i*rise,rooms:[],doors:[],features:[],
    furniture:[],windows:[],footprints:[]}))
  const [lower,,,terrace]=plans
  const room=(p,x,z,w,d,title,kind='room')=>p.rooms.push({x,z,w,d,name:title,kind})
  for(const p of plans){
    if(p===terrace){
      room(p,-14,-13.5,28,13.5,'Sculpture terrace','hall')
      p.rooms[0].visitRings=[[[-14,0],[14,0],[14,-13.5],[-14,-13.5]],
        [[-2,-4],[2,-4],[2,-10],[-2,-10]]]
      room(p,-2,-10,4,6,'Return stair','stairs')
      p.doors.push([-1,-4,1.8,0])
      continue
    }
    const third=p.id==='3'
    room(p,2,-13.5,12,13.5,p===lower?'Reception':third?'Chandigarh Today and Tomorrow':'Architects and plans')
    room(p,-14,-13.5,12,13.5,p===lower?'Partition and early planning':third?'Architecture and furniture':'Building models')
    room(p,-2,-4,4,4,'','hall')
    room(p,-2,-13.5,4,3.5,'','hall')
    room(p,-2,-10,4,6,'Return stair','stairs')
    for(const x of [-2,2])p.doors.push([x,-2,0,3.7],[x,-11.75,0,3.2])
    if(p!==lower)p.doors.push([-1,-4,1.8,0])
    p.doors.push([1,-4,1.8,0])
  }
  lower.features.push({id:entryId,kind:'exit',publicEntry:true,outdoors:true,to:[],name,x:axis,z:track})
  for(let i=0;i<3;i++){
    const from=plans[i],to=plans[i+1]
    const link={id:'central-'+i,connectionId:id+'-central-'+i,kind:'stairs',name:'Return stair'}
    from.features.push({...link,x:1,z:-3.6,to:[to.id],flights:[{to:to.id,
      runs:[[1,-4,1,-8,2,1.8,12],[-1,-8,-1,-4,2,1.8,12]]}]})
    to.features.push({...link,x:-1,z:-3.6,to:[from.id]})
  }
  lower.doorIds=lower.doors.map(()=>null)
  lower.doorIds.push(entryId)
  lower.doors.push([axis,track,door.length,0])
  function box(x,y,z,w,h,d,t,solid=false){
    const p={x,y,z,w,h,d,t}
    if(t==='glass')panes.push(p)
    else rows.push(p)
    if(solid)blocks.push(p)
    return p
  }
  function wall(x,z,w,d,y,h,t=concrete){box(x,y+h/2,z,w,h,d,t,true)}
  function slab(x,z,w,d,y,t,step=false){
    const p=box(x,y-.09,z,w,.18,d,t)
    p.step=step
    decks.push(p)
  }
  // Deck edges never pass across the stairwell. No stair has an upper slab
  // below 3.42 m of headroom. The turn is a single full-width landing.
  slab(0,-6.75,28,13.5,0,'#747777')
  for(const k of sides)wall(k*14,-6.75,.28,13.7,0,terrace.y)
  wall(0,-13.5,28,.24,0,terrace.y)
  wall(-1,-4,2,.12,0,rise-.18)
  wall(1,-4,2,.12,terrace.y,1.04,metal)
  wall(0,-6,.1,4,0,terrace.y+1.04,metal)
  wall(0,-10,4,.14,0,terrace.y+1.04)
  for(const k of sides){
    wall(k*2,-7,.13,6,0,terrace.y+1.04,concrete)
    box(k*2,terrace.y+1.07,-7,.17,.06,6,oak)
  }
  for(const level of plans.slice(1)){
    const y=level.y,t=level===terrace?concrete:'#777a79'
    for(const k of sides)slab(8*k,-6.75,12,13.5,y,t)
    slab(0,-2,4,4,y,t)
    slab(0,-11.75,4,3.5,y,t)
    slab(0,-9,4,2,y-rise/2,'#928779',true)
    for(let i=0;i<12;i++){
      const z=-4-(i+.5)/3
      for(const k of sides){
        const top=k===1?y-rise+(i+1)*.15:y-i*.15
        slab(k,z,2,1/3,top,'#928779',true)
        // Contrast the down edge on each run, including the return.
        // Inset into the existing tread. Its walk surface stays at top.
        box(k,top+.001,z+k*.139,1.78,.002,.038,lime)
        box(k*1.91,top+1.02,z,.06,.065,1/3,oak)
        if(i===0||i===11||i%3===2)
          box(k*1.91,top+.50,z,.045,1,.045,metal)
      }
    }
  }
  // The descent is open to the weather. Keep a level apron inside each
  // end and a separate stepped surface, no geological slope through it.
  slab(axis,1,3.2,2,0,lime)
  for(let i=0;i<16;i++)slab(axis,2+(i+.5)*.375,3.2,.375,(i+1)*.15,'#928779',true)
  slab(axis,8.5,3.2,1,drop,lime)
  for(const k of sides){
    wall(axis+k*1.66,4.5,.18,9,0,drop+.92)
    box(axis+k*1.66,drop+.95,4.5,.26,.08,9,lime)
  }
  // Basement glazing surrounds the aperture. Door tracks sit behind it.
  wall(-5.5,0,17,.3,0,10.8)
  wall(4.25,0,2.5,.3,0,3.42)
  wall(12.9,0,2.2,.3,0,3.42)
  wall(8.65,0,6.3,.24,2.68,.74)
  for(const [a,b] of [[5.5,7.9],[10.1,11.8]]){
    wall((a+b)/2,0,b-a,.046,0,2.68,'glass')
    for(let x=a;x<b;x+=.61)box(x,1.34,0,.058,2.68,.14,silver)
  }
  for(const k of sides)wall(axis+k*1.15,0,.1,.24,0,2.68,silver)
  wall(8.5,0,11,.3,3.42,.18)
  for(const y of [rise,7.2]){
    wall(8.5,0,11,.26,y,.2)
    wall(8.5,0,11,.046,y+.2,3.22,'glass')
    for(let i=0;i<=16;i++){
      const x=3+11*i/16
      box(x,y+1.8,0,.072,3.3,.22,silver)
      box(x+.33,y+(i%2?1:2.4),0,.66,.05,.08,silver)
    }
    wall(8.5,0,11,.3,y+3.42,.18)
  }
  for(let i=0;i<12;i++)box(-5.5,3.9+i*.56,.16,17,.02,.03,dark)
  // The roof columns land outside the clear stair and door widths.
  for(const x of [-13.5,-4,4,13.5])for(const z of [-.34,-13.15])
    wall(x,z,.56,.63,0,x<0?14.32:14.46,concrete)
  // Open guard geometry with a single continuous anti-climb contact per edge.
  for(const k of sides){
    const z=-6.75+k*6.46
    blocks.push({x:0,z,y:terrace.y+.55,w:27.1,h:1.1,d:.09},
      {x:k*13.5,z:-6.75,y:terrace.y+.55,w:.09,h:1.1,d:12.92})
    for(const h of [.29,.66,1.07]){
      box(0,terrace.y+h,z,27.1,.06,.09,metal)
      box(k*13.5,terrace.y+h,-6.75,.09,.06,12.92,metal)
    }
    for(let i=-6;i<=6;i++)box(i*2,terrace.y+.55,z,.06,1.1,.06,metal)
    for(let i=-3;i<=3;i++)box(k*13.5,terrace.y+.55,-6.75+i*1.8,.06,1.1,.06,metal)
  }
  // Textured slate joints and alternating gallery panels. Schematic
  // diagrams use original shapes, not reproductions of collection objects.
  for(const y of [0,rise]){
    for(const k of sides){
      for(let n=0;n<8;n++)box(k*(2.75+1.5*n),y+.004,-6.75,.018,.008,13.42,dark)
      for(let n=1;n<9;n++)box(k*8,y+.004,-1.5*n,11.9,.008,.018,dark)
      for(const z of [-3,-7,-11]){
        box(k*13.78,y+1.65,z,.15,2.18,3.38,teal)
        box(k*13.68,y+1.62,z,.06,1.6,3.03,paper)
        for(let j=0;j<5;j++){
          const a=z-1.16+j*.57
          box(k*13.62,y+1.63,a,.045,1.19,.48,j%2?gold:lime)
          for(let m=0;m<4;m++)box(k*13.58,y+2-m*.18,a,.024,.03,.34,dark)
        }
      }
      for(const z of [-3.5,-9]){
        const x=k*7.4
        lights.push([x,y+2.96,z])
        box(x,y+3.23,z,2.3,.16,.29,metal)
        box(x,y+3.12,z,2.14,.06,.22,LANTERN)
      }
    }
    for(const x of [-8,8]){
      box(x,y+1.68,-13.29,5.5,2.6,.12,teal)
      for(let j=0;j<8;j++)for(let m=0;m<4;m++)
        box(x-2.16+j*.61,y+.89+m*.52,-13.2,.54,.45,.08,(j+m)%4?paper:gold)
    }
    for(const x of [-8,7]){
      wall(x,-8,3.44,1.61,y,.82,oak)
      box(x,y+.86,-8,3.6,.09,1.73,paper)
      for(let j=0;j<6;j++)for(let m=0;m<3;m++){
        const h=y===0?.022:.1+((j+2*m)%5)*.06
        box(x-1.38+.55*j,y+.91+h/2,-8.48+m*.48,.46,h,.4,(j+m)%3?lime:teal)
      }
    }
    wall(-8,-4,2.78,.59,y+.39,.13,oak)
    for(const a of [-1,1])box(-8+a,y+.2,-4,.16,.4,.48,oak)
    box(-8,y+.72,-4.27,2.78,.4,.06,cane)
    seats.push([-8,y,-4])
  }
  // L3. Long colour-keyed growth chart and display vitrines. Schematic
  // studies, not copies of the historic documents or collection furniture.
  const third=plans[2].y
  wall(7.9,-13.23,10.5,.16,third+.69,2.06,oak)
  for(let i=0;i<15;i++)for(let j=0;j<5;j++){
    const x=3.06+i*.69,y=third+1+j*.36
    box(x,y,-13.13,.635,.315,.04,i?paper:[metal,gold,teal,oak,'#af4636'][j])
    if(i)box(x,y,-13.103,.16+.07*((i+j)%6),.04+.03*((i*3+j)%6),.018,j%2?teal:cane)
  }
  for(const k of sides){
    const x=k*8
    for(const z of [-3,-9]){
      lights.push([x,third+2.94,z])
      box(x,third+3.29,z,2.28,.13,.29,metal)
      box(x,third+3.19,z,2.12,.07,.23,LANTERN)
    }
    const z=-8.1
    // The protected model is not a step. Bound the whole display to
    // the glass lid, with one footprint rather than four partition marks.
    const height=2.04
    blocks.push({x,z,y:third+height/2,w:3.54,h:height,d:1.82,display:true})
    plans[2].features.push({id:id+(k>0?'-secretariat':'-assembly'),
      kind:'specimen',name:k>0?'Secretariat model':'Assembly model',
      x,z:z+1.62,to:[],estimated:true})
    for(const a of sides)for(const b of sides){
      box(x+a*1.62,third+.37,z+b*.78,.085,.74,.085,metal)
      box(x+a*1.745,third+1.42,z+b*.885,.035,1.2,.035,silver)
    }
    box(x,third+.78,z,3.54,.08,1.82,metal)
    for(const a of sides){
      box(x+a*1.76,third+1.42,z,.02,1.2,1.8,'glass')
      box(x,third+1.42,z+a*.9,3.5,1.2,.02,'glass')
    }
    box(x,third+2.03,z,3.54,.02,1.82,'glass')
    if(k===1){
      // Secretariat: repeating recessed bays behind the sun screen.
      box(x,third+1.17,z,2.97,.7,.54,dark)
      for(let i=0;i<17;i++)box(x-1.44+i*.18,third+1.17,z+.31,.035,.7,.1,lime)
      for(let i=0;i<6;i++)box(x,third+.84+i*.137,z,3.08,.025,.76,concrete)
    }else{
      box(x,third+.94,z,2.81,.24,1.23,lime)
      // Museums of India, node 533, L3. Small schematic Open Hand
      // study on the free end of the existing model deck. Placement inferred.
      const u=x+1.04,v=z+.16,h=third+1.06
      box(u,h+.029,v,.43,.058,.36,concrete)
      box(u,h+.198,v,.049,.28,.049,metal)
      box(u,h+.39,v,.23,.12,.042,silver)
      for(let j=0;j<4;j++){
        const length=[.10,.14,.17,.19][j]
        box(u-.077+j*.054,h+.45+length/2,v,.044,length,.042,silver)
      }
      for(let j=0;j<4;j++)
        box(u-.126-j*.025,h+.412+j*.021,v,.04,.061,.042,silver)
      // Stacked sections of the Assembly tower, with an offset neck.
      for(let j=0;j<16;j++){
        const t=(j+.5)/16,w=.51+.92*(t-.6)**2
        box(x+.17*t,third+1.06+.049*(j+.5),z,w,.049,w,concrete)
      }
      for(let j=0;j<8;j++)box(x-.99,third+1.28,z-.49+j*.14,.08,.44,.045,oak)
    }
  }
  // Furniture exhibit on a raised plinth. Visitor seats are separate.
  wall(-8,-12,5.1,1.46,third,.26,concrete)
  for(const x of [-9.4,-8,-6.6]){
    box(x,third+.72,-12,.58,.07,.59,oak)
    box(x,third+.98,-12.26,.55,.46,.06,cane)
    for(const a of sides)for(const b of sides)
      box(x+a*.235,third+.475,-12+b*.21,.055,.43,.055,oak)
  }
  blocks.push({x:-8,z:-12,y:third+.74,w:4,h:.96,d:.65})
  // The directory identifies sculpture on the terrace. Abstract studies
  // stand clear of the stair and the public lookout along the parapet.
  for(const k of sides){
    const x=9*k,z=-8.7
    wall(x,z,1.75,1.75,terrace.y,.55,concrete)
    for(const a of sides)wall(x+a*.51,z,.3,.47,terrace.y+.55,1.37+a*k*.25,teal)
    box(x,terrace.y+1.55,z,1.4,.22,.48,teal)
    for(const y of [third,terrace.y]){
      const sx=x*.8,sz=-3.8
      wall(sx,sz,2.78,.59,y+.39,.13,oak)
      for(const a of sides)wall(sx+a,sz,.16,.48,y,.39,oak)
      wall(sx,sz-.27,2.78,.06,y+.52,.4,cane)
      seats.push([sx,y,sz])
    }
  }
  // Plaza bench rests on the flat central band of the approach.
  wall(12,10.5,2.78,.54,drop+.39,.13,metal)
  for(const x of [11,13])box(x,drop+.2,10.5,.13,.4,.5,metal)
  for(let j=0;j<4;j++)box(12,drop+.59+j*.105,10.24,2.78,.075,.055,metal)
  seats.push([12,drop,10.5])
  wall(5,-3.7,2.8,1.1,0,.98,oak)
  box(5,1.03,-3.7,2.95,.1,1.2,dark)
  box(4.65,1.31,-3.7,.55,.45,.09,metal)
  for(const y of [0,rise]){
    for(const x of [-5,5]){
      box(x,y+1.7,-13.25,1.6,2,.11,metal)
      for(let j=0;j<7;j++)box(x,y+2.35-j*.19,-13.18,1.19-.07*(j%3),.04,.025,paper)
    }
  }
  const leafX=(k,t)=>axis+k*(.55+1.22*t)
  const leaves=sides.map(k=>({k,x:leafX(k,0),z:track,w:door.length/2,d:.065,y:1.34,h:2.68}))
  const contact=p=>[p.x,p.y-p.h/2,p.z,p.w,p.h,p.d]
  const fixed=blocks.map(contact)
  const access=fixed.concat(leaves.map(p=>p.row=contact(p)))
  const opened=fixed.concat(leaves.map(p=>contact({...p,x:leafX(p.k,1)})))
  const reviewObstacles=()=>leaves.every(p=>p.hit&&p.group)?opened:access
  for(const f of plans)for(const p of blocks){
    if(p.y-p.h/2>=f.y+1.85||p.y+p.h/2<=f.y+.13)continue
    const a=Math.max(-14,p.x-p.w/2),b=Math.min(14,p.x+p.w/2)
    const l=Math.max(-13.5,p.z-p.d/2),r=Math.min(0,p.z+p.d/2)
    if(p.display){
      f.furniture.push([p.x,p.z,p.w,p.d])
      continue
    }
    if(b>a&&r>l)f.footprints.push({kind:p.h>1?'partition':'furniture',points:[[a,l],[b,l],[b,r],[a,r]]})
  }
  let origin,ground,floor,open=0,last=0
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  function tickEntry(X,Z){
    if(!origin)return
    const [x,z]=local(X,Z),now=performance.now(),dt=Math.min(.08,(now-last)/1000)
    last=now
    const goal=Math.abs(x-axis)<2.4&&Math.abs(z)<3.5&&Math.abs(feet())<2.2?1:0
    if(goal===open)return
    open+=Math.max(-dt*4,Math.min(dt*4,goal-open))
    for(const p of leaves){
      p.x=leafX(p.k,open)
      p.row[0]=p.x
      if(p.group)p.group.position.x=p.x
      if(p.hit){
        const [a,b]=world(p.x,p.z)
        p.hit.x=origin.x+a
        p.hit.z=origin.z+b
      }
    }
  }
  const landing=(x,z,y)=>{
    if(Math.abs(x)>2||z> -4||z< -10)return
    const n=Math.min(11,Math.floor((-z-4)*3))
    const localY=z<=-8?rise/2:x>0 ? .15*(n+1):rise-.15*n
    // Pick the copy of this tread nearest the feet. In particular the
    // shared half-landing must not wrap to the flight on another storey.
    return localY+rise*Math.max(0,Math.min(2,Math.round((y-localY)/rise)))
  }
  function plazaY(x,z){
    const blend=Math.min(1,(15-z)/3,(x-3)/3,(15-x)/1.5,Math.max(z-9,Math.min(x-6,12-x)))
    return floor+drop+(ground(...world(x,z))-floor-drop)*(1-Math.max(0,blend))
  }
  const roofY=(x,z)=>{
    const k=x<0?-1:1
    const t=Math.max(Math.abs(x-k*7)/7,Math.abs(z+6.75)/6.75)
    return 14.46+k*1.28*(1-Math.min(1,t))
  }
  return {id,door,entryId,approach:13-track,wall(){},splitContact:()=>true,tickEntry,
    components:lights.map((position,n)=>({id:'strip-'+n,lightSource:true,glass:false,
      light:{kind:'lamp',position,floorId:plans[Math.floor(position[1]/rise)].id,color:'#fff2d3',control:'always',groupId:id}})),
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(Math.abs(x)>16||Math.abs(z)>16)return false
      const y=feet()
      return blocks.some(p=>p.y-p.h/2<y+1.4&&p.y+p.h/2>y+.24&&
        Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)||
        y<2.68&&leaves.some(p=>Math.abs(x-p.x)<=p.w/2+1e-8&&Math.abs(z-p.z)<p.d/2)
    },
    walkAt(X,Z){
      if(floor==null)return
      const [x,z]=local(X,Z)
      if(plaza(x,z))return plazaY(x,z)
      if(stairway(x,z))return floor+.15*Math.max(0,Math.min(16,Math.ceil((z-2)/.375)))
      const y=feet()
      if(!indoor(x,z)||y>terrace.y+1.8||y< -1)return
      return floor+(landing(x,z,y)??rise*Math.max(0,Math.min(3,Math.round(y/rise))))
    },
    mapAt(X,Z,Y){
      if(floor==null)return
      const [x,z]=local(X,Z)
      if(!indoor(x,z)||z>=track-.0325)return
      const y=Y+ground(dx,dz)-floor,h=landing(x,z,y)
      // The three half-landings belong to the upper map in either
      // direction. Do not round 5.4 / 3.6 differently after a frame transform.
      const f=plans[Math.max(0,Math.min(3,Math.floor((h??y)/rise+.5+1e-7)))]
      if(Math.abs(y-(h??f.y))>1.72)return
      const room=f.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      return {name,id:f.id,plans,room:h!=null?'Return stair':room?.name||'Gallery landing',x,z,planAngle:-angle,outline:true,obstacles:access,reviewObstacles}
    },
    interior(b,k){
      origin=k.offset
      ground=k.ground
      floor=ground(...world(axis,9))+.04-drop
      if(!k.store)return
      for(const p of [...blocks,...decks,...leaves]){
        const [x,z]=world(p.x,p.z),y=origin.y+floor+p.y
        const moving=leaves.includes(p)
        const hit=k.store.add(k.solid(origin.x+x,origin.z+z,p.w/2,p.d/2,angle,
          y-p.h/2,y+p.h/2,'smooth',moving?{noGrip:true,sweepRadius:2}:{noGrip:true,stair:!!p.step}))
        if(moving)p.hit=hit
      }
    },
    roof(b,top,{tri}){
      const datum=floor??b.base-drop
      const point=(x,z,h=0)=>{
        const [a,d]=world(x,z)
        return [a,datum+roofY(x,z)+h,d]
      }
      for(const k of sides){
        const mid=k*7,ring=[[mid-7,0],[mid+7,0],[mid+7,-13.5],[mid-7,-13.5]]
        for(let i=0;i<4;i++){
          const a=ring[i],d=ring[(i+1)%4]
          tri(point(...a),point(...d),point(mid,-6.75),lime)
          tri(point(...d,-.22),point(...a,-.22),point(mid,-6.75,-.22),concrete)
          if(a[0]===0&&d[0]===0)continue
          tri(point(...a),point(...a,-.22),point(...d),dark)
          tri(point(...d),point(...a,-.22),point(...d,-.22),dark)
        }
      }
      return {clipped:true,height:(x,z)=>datum+roofY(...local(x,z))}
    },
    drawElevation(b,{i,parent,T,box:draw,quad}){
      if(i!==0)return true
      const base=floor??b.base-drop
      b.doors.push({...door,y:base})
      // Both rectangles end at supported edges. The streamed block owns
      // removal. No cut into the open plaza or neighbouring museum.
      parent.userData.forumCut=[...world(0,-6.75),c,s,14,6.75,axis,11.25,1.6,4.5]
      for(const p of rows){
        const [x,z]=world(p.x,p.z)
        draw(x,base+p.y,z,p.w,p.h,p.d,angle,p.t)
      }
      if(ground){
        const pt=(x,z)=>{
          const [a,d]=world(x,z)
          return [a,plazaY(x,z)+.014,d]
        }
        for(let x=3;x<15;x++)for(let z=9;z<15;z++)
          quad(pt(x,z),pt(x,z+1),pt(x+1,z+1),pt(x+1,z),(x+z)%3?lime:concrete)
      }
      const root=new T.Group()
      const [ox,oz]=world(0,0)
      root.position.set(ox,base,oz)
      root.rotation.y=angle
      parent.add(root)
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,[{x:0,z:-6.75,w:28,t:13.5,bottom:-.18,top:14.24}])
      const glass=new T.MeshStandardMaterial({color:0x9fb6bd,transparent:true,opacity:.28,depthWrite:false,roughness:.22})
      const trim=new T.MeshStandardMaterial({color:0xbfc1bf})
      const geo=new T.BoxGeometry()
      function panel(owner,x,y,z,w,h,d,mat){
        const m=new T.Mesh(geo,mat)
        m.position.set(x,y,z)
        m.scale.set(w,h,d)
        m.userData.glass=mat===glass
        owner.add(m)
      }
      for(const p of panes)panel(root,p.x,p.y,p.z,p.w,p.h,p.d,glass)
      for(const p of leaves){
        const group=p.group=new T.Group()
        group.position.set(p.x,0,p.z)
        root.add(group)
        panel(group,0,p.y,0,p.w,p.h,.03,glass)
        for(const k of sides)panel(group,.525*k,p.y,0,.05,p.h,p.d,trim)
        for(const y of [.07,2.61])panel(group,0,y,0,p.w,.14,p.d,trim)
        panel(group,-.39*p.k,1.23,0,.047,.57,.16,trim)
      }
      if(origin)for(const [x,y,z] of seats){
        const [a,d]=world(x,z)
        // All indoor backs are on the -z edge. Keep the visitor on
        // the open side and restore the approach on stand, even on L4.
        const offset=origin
        const room=z>0?null:{get inside(){
          const player=G.player,p=player?.pos
          if(!p||Math.abs(p.y-offset.y-base-y)>.18)return false
          const [u,v]=local(p.x-offset.x,p.z-offset.z)
          return Math.abs(u-x)<=1.1&&v-z<=1.55&&
            v-z>=(player.seat?.bench?-.01:.295+(player.shape?.r??.4)-.01)
        }}
        addBench(parent,new T.Matrix4().makeRotationY(angle).setPosition(a,base+y,d),offset,room)
      }
      for(const n of [0,2,5,7,8,10]){
        const lamp=new T.PointLight(0xfff2d3,21,10,2)
        lamp.position.set(...lights[n])
        root.add(lamp)
      }
      geo.addEventListener('dispose',function cleanup(){
        geo.removeEventListener('dispose',cleanup)
        rain.delete(root)
        glass.dispose()
        trim.dispose()
        for(const p of leaves)if(p.group?.parent===root)p.group=null
      })
      return true
    }}
}
