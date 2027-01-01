// map-ref: roda-addison-david
// Berkeley Rep, 2025 Addison St. Roda opened March 2001. Official venue
// guide pp 6–7 and 10–11, exterior and three lobby angles, in circulation
// by 2024. Lower L-shaped lobby, concessions, displays, movable benches,
// track lighting, two-part brick court, ramp, stairs and steel gate.
// https://www.berkeleyrep.org/media/gfkdsuai/facility_use.pdf#page=6
// https://www.berkeleyrep.org/cms_files/File/berkeley-rep-facility-use.pdf#page=10
// https://www.berkeleyrep.org/cms_files/File/seatingcharts.pdf
// https://elsarch.com/project/rhoda-theatre-at-berkeley-rep/
// https://elsarch.com/wp-content/uploads/2017/12/brt_rhoda_kevin-berne.jpg
// https://theatricalindex.com/media_cache/media/theatres/88/theatre/berkleyrodaout.jpg
// https://images.ctfassets.net/6pezt69ih962/5ypI5UuPyifGnffdRoOuRb/37a31e4b52efafd4748d2eedfc570163/Berkeley_Rep.png
// OSM contributors via OpenFreeMap 20261220_080001_pt 14/2627/6327.
// Shared shell includes Peet's. The open court is a concave exterior, not
// a second roof. Entry centers scaled from 31.54 m frontage. No measured
// lobby sheet found. Counter fit, door travel, courtyard rise, lighting,
// sightlines and furniture estimated. Original graphic panels.
// Roda and Peet's share the courtyard. Michael's Second Act is outside this fit.
// Peet's (1980), Osher Lobby, house, stage and backstage. Venue guide
// 2024–25 pp 8–10: wood, benches, white cafe tables, displays, glass,
// concessions and access from the shared stepped court. Published photo
// descriptions and signage designer, no surveyed public lobby drawing.
// https://www.berkeleyrep.org/cms_files/File/berkeley-rep-facility-use.pdf#page=9
// https://radiantbrands.com/our-work/berkeley-repertory-theatre/
// The internal aisles, dressing rooms, kitchen, staff restroom and
// wardrobe use a fitted layout. See the venue guide pp8–9 for the program.
import {handmade} from '../handmade.js'
import {G} from '../../../../core.js'
import {addBench} from '../../benches.js'
import {LANTERN} from '../../../../characters/look/palette.js'
import {bindVisitSlab} from '../terrain.js'
const ref=[[23.17,49.35],[-7,54.07],[-7.94,49.82],[0.54,48.41],[-2.28,29.55],[-3.7,27.67],[-7.94,28.61],[-7,38.98],[-15.01,40.4],[-12.65,55.48],[-43.77,60.67],[-49.89,22.48],[18.93,12.58]]
const id='roda',name='Berkeley Rep · Roda Theatre',source='https://www.berkeleyrep.org/media/gfkdsuai/facility_use.pdf#page=6'
const brick='#914b38',tile='#b36b4b',iron='#36363a',oak='#995734',cream='#eee0c8',purple='#663857',glass='glass'
const face=10.4,gate=13.18,stage=15.8,end=24.2,back=14.8,divide=10.4,run=6.4,lift=.48
const osher=31.6,bay=7.68,peets='Peet’s Theatre · Osher Lobby'
const bands=[[-6,stage,0,6.2],[5.8,end,5.1,back]]
const signs=[-1,1],fronts=[-2.8,0,2.8,5.6,8.4]
function inside(x,z,ring){
  let yes=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[u,v]=ring[j]
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes
  }
  return yes
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const [ox,oz]=frame.position(37.8716,-122.2694),scale=frame.span/1930.832288735
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    const r=b.rim?.[0]
    if(r?.length!==13||Math.hypot(b.x-ox,b.z-oz)>85)continue
    const ix=ref.map(([a,v])=>r.findIndex(([x,z])=>Math.hypot(x-ox-a*scale,z-oz-v*scale)<.4))
    if(ix.includes(-1))continue
    const step=(ix[1]+13-ix[0])%13
    if((step===1||step===12)&&ix.every((n,k)=>n===(ix[0]+k*step)%13))matches.push({cell,b,r,ix,step})
  }
  if(matches.length!==1)return
  const [{b,cell,r,ix,step}]=matches
  if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)return
  const [a,v]=r[ix[10]],[u,t]=r[ix[9]],angle=Math.atan2(v-t,u-a)
  const c=Math.cos(angle),s=Math.sin(angle),dx=a+21.2*c,dz=v-21.2*s
  const world=(x,z)=>[dx+x*c+z*s,dz+z*c-x*s]
  const local=(x,z)=>[(x-dx)*c-(z-dz)*s,(x-dx)*s+(z-dz)*c]
  const edge=n=>ix[step===1?n:n+1]
  const art=theatre(world,local,angle,edge(9),edge(8),edge(3),b.rim.map(path=>path.map(p=>local(...p))))
  // Asphalt is about 11 m from the facade at centerline. Join the
  // promenade to the road atlas, beneath the short threshold grades.
  const path=[world(-21.2,0),world(stage,0),world(stage,6),world(-21.2,6)]
  const xs=path.map(p=>p[0]),zs=path.map(p=>p[1])
  const rect={x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}
  cell.sites.push({kind:'plaza',plaza:{paths:[path],surface:'paved'},...rect})
  const previous=data.mask.paving
  data.mask.paving=(x,z)=>{
    if(Math.abs(x-dx)<36&&Math.abs(z-dz)<26){
      const [l,h]=local(x,z)
      if(inside(x,z,path)||l>=face&&l<=stage&&h<=0&&h>=-back||l>=stage&&l<=osher&&h<=-5.1&&h>=-back)return true
    }
    return previous?.(x,z)??false
  }
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:12.6,shape:'flat',pitched:false,
    levels:2,unknown:false,colour:brick,tile:'#60595a'})
}
function theatre(world,local,angle,front,side,courtEdge,rings){
  const [dx,dz]=world(0,0),door={id:id+'-main',primary:true,normal:angle,x:dx,z:dz,length:1.8}
  const rooms=[],features=[],doors=[],windows=[],footprints=[],fixed=[]
  const plan={building:id,id:'1',floorLabel:'1',y:0,estimated:true,partial:true,revision:9,
    source,rooms,features,doors,glazingLines:windows,footprints,obstacles:fixed,furniture:[]}
  const plans=[plan],pieces=[],panes=[],blocks=[],leaves=[],lights=[],seats=[]
  const room=(key,title,a,b,u,v)=>rooms.push({id:key,name:title,x:a,z:-v,w:b-a,d:v-u,kind:'hall'})
  room('west','Lower lobby',-6,face,0,6.2)
  room('east','East gallery',5.8,face,6.2,back)
  room('court','Narsai M. David Courtyard',face,stage,0,back)
  room('terrace','Upper terrace',stage,end,5.1,back)
  room('osher',peets,end,osher,5.1,back)
  // Peet's Door One and Row A. BRT 2026–27 access chart p1 and
  // facility use pp8–9. The wrap and the chart's world transform are
  // fitted to the host void east of the counter, not survey dimensions.
  // https://www.berkeleyrep.org/cms_files/File/seatingcharts.pdf
  const houseEnd=42.75,houseFront=18.8,turn=8.1,one=40.4,rowA=16.48
  const houseMid=(osher+houseEnd)/2,houseW=houseEnd-osher
  const houseName='Peet’s Theatre',chairs=[]
  room('wrap','Osher Lobby · Door One',osher,houseEnd,5.1,turn)
  room('audience','Peet’s · A–K',osher,houseEnd,turn,houseFront)
  // Roda only. ELS Berkeley-Rep-Site-Plan-2x3, BRT 26/27 chart p2,
  // venue guide pp4–7. North stage, east entry, level cross aisle.
  // Section pitches and registration to the existing gallery are fitted.
  const west=-20.4,east=3.5,axis=(west+east)/2,span=east-west
  const cross=13.22,lip=24.12,tailR=36.65,gridR=10.42
  const landing=15.55,tread=.94,drop=.15,rowH=14.26
  const orchestraSeats=[],houseLights=[]
  room('roda-one','Door One',east,5.8,cross-1.07,cross+1.07)
  room('orchestra','Roda · Orchestra',west,east,6.2,lip)
  const rakeY=d=>-drop*Math.max(0,Math.min(8,1+Math.floor((d-landing)/tread)))
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w+.00001&&z>=r.z&&z<=r.z+r.d+.00001)
  function add(x,d,y,w,h,t,color,hit=false){
    const p={x,z:-d,y,w,h,t,color}
    if(color===glass)panes.push(p)
    else pieces.push(p)
    if(hit)blocks.push(p)
  }
  const wall=(x,d,w,t,h,color)=>add(x,d,h/2,w,h,t,color,true)
  const slab=(a,b,u,v,h,color)=>add((a+b)/2,(u+v)/2,h-.14,b-a,.28,v-u,color)
  slab(-6,face,0,6.2,0,'#ae9582')
  slab(5.8,face,6.2,back,0,'#aa907d')
  // Court slab shares the surveyed outline with paving() below.
  slab(stage+1.28,end,5.1,divide,lift,brick)
  slab(stage+run,end,divide,back,lift,brick)
  // BRT venue guide pp4,6–7, ELS plan, seating chart p2.
  // Use the top of the existing ceiling. Rise and run are fitted.
  const up=4.58,runW=9.3,steps=26,pitchW=runW/steps,landW=-6-runW
  const riseAt=x=>up*Math.min(steps,Math.max(0,Math.floor((-6-x)/pitchW)+1))/steps
  const over={building:id,id:'2',floorLabel:'2',y:up,estimated:true,partial:true,revision:7,
    source:'https://www.berkeleyrep.org/cms_files/File/seatingcharts.pdf#page=2',
    rooms:[],features:[],doors:[],glazingLines:[],footprints:[],obstacles:[],furniture:[]}
  plans.push(over)
  const topRoom=(id,name,a,b,u,v)=>over.rooms.push({id,name,x:a,z:-v,w:b-a,d:v-u,kind:'hall'})
  const stairs=(x,z)=>x>=landW&&x< -6&&z<=0&&z>=-2.7
  room('flight','Addison stair',landW,-6,0,2.7)
  topRoom('foyer','Upper lobby',west,face,0,6.2)
  for(const f of plans)f.features.push({id:'addison-stair',connectionId:'addison-stair',
    kind:'stairs',name:'Addison stair',x:f===plan?-6.67:-14.68,z:-1.35,to:[f===plan?'2':'1']})
  wall(-6,4.45,.2,3.5,4.34,brick)
  wall((landW-6)/2,2.7,runW,.16,up,'#633e35')
  const decks=[]
  function surface(a,b,u,v,y,color,h=.26){
    const x=(a+b)/2,d=(u+v)/2
    add(x,d,y-h/2,b-a,h,v-u,color)
    decks.push({x,z:-d,w:b-a,t:v-u,y:y-h/2,h})
  }
  wall(-.1,6.2,11.8,.24,4.4,'#61342c')
  // Real break in the gallery wall, through to the side of the house.
  wall(5.8,(6.2+cross-1)/2,.23,cross-1-6.2,4.4,purple)
  wall(5.8,(back+cross+1)/2,.23,back-cross-1,4.4,purple)
  add(5.8,cross,3.68,.23,1.44,2,purple,true)
  doors.push([5.8,-cross,0,2])
  wall(8.1,back,4.6,.22,4.4,brick)
  add(2.2,3.1,4.46,16.4,.24,6.2,iron,true)
  add(8.1,10.5,4.46,4.6,.24,8.6,iron,true)
  // Paired glass leaves. Adjacent pockets are on alternate tracks.
  const stop=(k,f)=>k*(.45+1.02*f)
  function pair(x,d,across,track,rise=0){
    const z=-d
    doors.push([x,z,across?0:1.8,across?1.8:0])
    // The two theatre sills open onto the uncovered court. Keep all
    // threshold marks independent of destination icons on this one plan.
    doors[doors.length-1].outdoors=true
    for(const k of signs){
      const cx=x-(across?track:0),cz=z-(across?0:track)
      leaves.push({cx,cz,across,rise,k,x:cx+(across?0:stop(k,0)),z:cz+(across?stop(k,0):0),
        w:across?.067:.9,t:across?.9:.067,h:2.7,y:1.35+rise})
    }
  }
  function exit(key,x,title){
    features.push({id:key,kind:'exit',name:title,x,z:0,to:[],publicEntry:true,outdoors:true})
  }
  fronts.forEach((x,i)=>{
    pair(x,0,false,i%2?.28:.17)
    // One destination marker for the bank. All five modeled openings
    // retain separate door lines, physical leaves and outdoor anchors.
    if(x===0)exit(door.id,x,'Addison Street')
    for(const k of signs){
      wall(x+k*1.15,0,.5,.22,3.6,brick)
      add(x+k*.93,0,1.37,.055,2.74,.26,iron)
    }
    add(x,0,3.15,1.8,.89,.044,glass)
    add(x,0,2.73,1.86,.12,.25,iron)
  })
  // Roda to open court, on the same visitor plan.
  pair(face,3.1,true,.22)
  for(const [u,v] of [[0,2.2],[4,back]]){
    const d=(u+v)/2
    add(face,d,1.96,.06,3.92,v-u,glass,true)
    windows.push([face,-u,face,-v])
    const n=Math.ceil((v-u)/1.55)
    for(let j=0;j<=n;j++)add(face,u+j*(v-u)/n,1.99,.16,3.98,.066,iron)
  }
  add(face,3.1,3.32,.08,1.24,1.8,glass)
  add(face,3.1,2.74,.21,.1,1.83,iron)
  add(face,7.61,8.025,.34,8.25,15.22,brick,true)
  add(face,7.6,-.48,.24,.95,15.2,brick)
  wall(10.1,0,.62,.32,4.2,brick)
  wall(-5.1,0,1.8,.3,4.4,brick)
  doors.push([8.1,-6.2,4.6,0],[gate,0,3.34,0],[stage,-7.7,0,4.8],[stage,-12.6,0,4.1])
  exit('david',gate,'Addison Street · Courtyard gate')
  // Open steel screens folded into the two returns.
  for(const k of signs){
    wall(gate+k*2.22,0,1.08,.2,3.45,iron)
    for(let j=0;j<9;j++)add(gate+k*(1.74+j*.119),-.12,1.72,.038,3.3,.08,'#87938e')
    for(let j=0;j<5;j++)add(gate+k*2.22,-.15,.4+j*.61,1.02,.053,.05,'#a89e87')
  }
  add(gate,0,4.19,5.66,1.51,.5,iron,true)
  // Court: stairs and adjoining 7.5% run have the same two landings.
  for(let n=0;n<4;n++)slab(stage+n*.32,stage+(n+1)*.32,5.1,divide,(n+1)*.12,tile)
  wall((stage+end)/2,5.1,end-stage,.22,.93,brick)
  wall((stage+face)/2,back,stage-face,.32,1,brick)
  wall((stage+end)/2,back,end-stage,.32,1.4,brick)
  // Edge 3 spans d=4.80–23.87. Keep its closed north return and head.
  // The glazing projects to the old parapet line. The two leaves run
  // inside the sidelights so their tracks clear all three cable posts.
  const mid=(osher+end)/2,depth=(5.1+back)/2,width=osher-end
  const ceiling=lift+3.82
  const finish='#c18a55',berry='#873549',teal='#28605e',white='#f6ede2'
  // The textured wood slab is rendered once in drawElevation.
  add(mid,depth,ceiling+.11,width,.22,back-5.1,cream,true)
  wall(mid,5.1,width,.2,ceiling,berry)
  wall(mid,back,width,.2,ceiling,cream)
  // Retain the counter wall, with clear continuation of the public lobby.
  wall(osher,5.35,.22,.5,ceiling,berry)
  wall(osher,(7.6+back)/2,.22,back-7.6,ceiling,berry)
  add(osher,6.6,lift+3.31,.22,1.02,2,berry,true)
  doors.push([osher,-6.6,0,2])
  wall(24.73,19.33,.42,9.15,12.6,brick)
  wall(24.47,4.98,.68,.38,12.6,brick)
  add(end+.24,depth,(12.6+ceiling)/2,.64,12.6-ceiling,back-5.1,brick,true)
  add(end,depth,lift/2-.36,.3,lift+.72,back-5.1,brick)
  pair(end,bay,true,-.2,lift)
  for(const [u,v] of [[5.1,bay-.9],[bay+.9,back]]){
    const d=(u+v)/2,n=Math.ceil((v-u)/1.42)
    add(end,d,lift+1.91,.055,3.82,v-u,glass,true)
    windows.push([end,-u,end,-v])
    for(let k=0;k<=n;k++){
      const station=u+.034+(v-u-.068)*k/n
      add(end,station,lift+1.91,.13,3.82,.068,iron)
    }
    add(end,d,lift+.11,.14,.22,v-u,iron)
  }
  add(end,bay,lift+3.26,.06,1.12,1.8,glass,true)
  add(end,bay,lift+2.77,.18,.14,1.8,iron)
  // Facility guide p9: painted display wall, timber pier with vertical
  // lettering beside the counter and tulip-base cafe tables.
  add(29.97,8.15,lift+1.91,.44,3.82,.46,oak,true)
  for(const y of [.085,3.73])add(29.97,8.15,lift+y,.5,.16,.51,'#65412e')
  for(const d of [8,8.3])add(29.738,d,lift+1.91,.024,3.54,.022,'#d1a875')
  // Concessions and timber battens, screens on the wall behind.
  add(30.72,10.66,lift+.51,1.54,1.02,4.92,oak,true)
  add(30.7,10.66,lift+1.06,1.62,.09,5,cream,true)
  for(let k=0;k<32;k++)add(29.93,8.31+k*.152,lift+.5,.054,.92,.077,finish)
  features.push({id:'osher-counter',kind:'service',name:'Concessions',x:29,z:-10.6,to:[]})
  for(const d of [9.24,11.9]){
    add(30.37,d,lift+1.3,.064,.4,.07,iron)
    add(30.37,d,lift+1.52,.092,.33,.54,iron)
  }
  for(const d of [13.64,9.46,11.83]){
    add(31.42,d,lift+2.19,.15,1.64,1.33,iron)
    add(31.33,d,lift+2.19,.035,1.48,1.19,cream)
    for(let k=0;k<7;k++)add(31.3,d-.48+k*.16,lift+2.15,.04,.5+.42*Math.cos(d+k),.138,k%2?berry:teal)
  }
  // Keep the built-in backs against the wall and leave a continuous
  // approach in front of the seats, including behind both café tables.
  const benchD=14.08,tableD=benchD-.345-1.21-.41
  for(const x of [26.3,29.2]){
    add(x,14.56,lift+.64,2.72,1.28,.28,oak,true)
    add(x,14.38,lift+.9,2.66,.6,.085,berry,true)
    blocks.push({x,z:-tableD,y:lift+.3875,w:.82,h:.775,t:.82})
    add(x,14.665,lift+2.24,1.65,1.18,.065,iron)
    add(x,14.623,lift+2.24,1.56,1.09,.028,berry)
    for(let j=0;j<13;j++){
      const h=.24+.66*Math.sin((j+1)*Math.PI/14)
      add(x+(j-6)*.116,14.602,lift+1.78+h/2,.084,h,.018,[purple,teal,cream][j%3])
    }
  }
  const osherPools=[]
  for(const d of [6.36,10,13.46]){
    add(mid,d,ceiling-.09,width,.18,.13,iron)
    for(const x of [26.3,29.4]){
      add(x,d,ceiling-.27,.16,.22,.16,iron)
      add(x,d,ceiling-.4,.18,.045,.19,LANTERN)
      const emitter=[x,ceiling-.45,-d]
      lights.push(emitter)
      if(x===26.3&&d===6.36||x===29.4&&d===13.46)osherPools.push(emitter)
    }
  }
  wall(stage,2.55,.17,5.1,2.2,iron)
  // Prevent a lateral drop between raised stairs and the low ramp.
  add(stage+run/2,divide,.265,run,.53,.14,brick)
  blocks.push({x:stage+run/2,z:-divide,w:run,t:.14,y:.52,h:1.04})
  for(let j=0;j<=8;j++)add(stage+j*.8,divide,.77+j*.03,.061,.55+j*.06,.07,iron)
  // Brick joints are in the court finish.
  // Concessions, exhibit frames and performance-night seating.
  wall(-1.4,5.19,6.18,1.23,1.03,oak)
  add(-1.4,5.19,1.08,6.29,.11,1.34,'#d5b589',true)
  features.push({id:'bar',kind:'service',name:'Concessions',x:-1.4,z:-3.74,to:[]})
  for(let n=0;n<29;n++)add(-4.38+n*.21,4.55,.53,.092,.94,.052,'#c38957')
  for(const x of [-3.68,-.22]){
    add(x,5,1.31,.065,.38,.06,iron)
    add(x,5,1.51,.58,.38,.11,iron)
  }
  for(const [x,d,y,yaw] of [[3.86,5.55,0,0],[13.02,14.08,0,0],[20.5,5.86,lift,Math.PI],[26.3,benchD,lift,0],[29.2,benchD,lift,0]]){
    const builtIn=x>end
    add(x,d,y+.23,2.68,.46,.68,oak,!builtIn)
    add(x,d,y+.46,2.7,.055,.69,'#ca9657')
    if(builtIn)blocks.push({x,z:-d,y:y+.245,w:2.7,h:.49,t:.69})
    for(let k=-5;k<=5;k++)add(x+k*.237,d,y+.49,.027,.012,.63,iron)
    seats.push([x,d,y,yaw])
  }
  for(const d of [7.33,9.04,10.75]){
    add(6.05,d,1.73,.15,1.86,1.47,iron)
    add(6.15,d,1.73,.06,1.68,1.32,cream)
    for(let j=0;j<7;j++)add(6.19,d-.52+j*.17,1.6,.038,.64+.49*Math.cos(j*.72+d),.144,j%2?purple:brick)
    wall(9.24,d,.56,.56,1.02,iron)
    add(9.24,d,1.046,.86,.064,.86,oak,true)
  }
  for(const d of [1.5,4.35]){
    add(2.2,d,4.24,16.24,.22,.19,iron)
    for(const x of [-4,0,4,8]){
      add(x,d,4,.19,.32,.19,iron)
      add(x,d,3.83,.17,.034,.17,LANTERN)
      lights.push([x,3.76,-d])
    }
  }
  for(const d of [7,10,13]){
    add(8,d,4.17,4.4,.34,.14,iron)
    add(8,d,3.97,.62,.07,.19,LANTERN)
    lights.push([8,3.89,-d])
  }
  // Inset stepped brick joints, independently supported open-air light strings.
  for(let n=0;n<12;n++)add(20.64,5.3+n*.405,lift+.002,7.07,.004,.014,'#76382e')
  for(const d of [6.28,9,12.22])add(end-.04,d,2.25,.084,3.97,.084,iron)
  // Street-facing flight open at the bottom and on the west landing.
  add(-18.71,0,5.2,4.98,14,.34,brick,true)
  add(-11.11,0,10.58,10.22,3.39,.34,brick)
  add(-11.11,0,-.49,10.22,2.61,.34,brick,true)
  add(-11.11,0,4.84,10.22,8.12,.07,glass,true)
  add((west+face)/2,3.1,8.98,face-west,.2,6.2,iron,true)
  add(west,3.1,4.44,.18,8.88,6.2,brick,true)
  surface(west,landW,0,2.7,up,'#837566')
  surface(west,-6,2.7,6.2,up,'#837566')
  add(-10.65,2.7,up+.51,runW,1.02,.12,cream,true)
  add(-10.65,2.7,up+1.04,runW,.055,.19,oak)
  add(-6,1.35,up+.54,.09,1.08,2.7,glass,true)
  add(-6,1.35,up+1.09,.12,.065,2.7,iron)
  over.glazingLines.push([-16.2,0,-6,0],[-6,0,face,0])
  for(let n=0;n<6;n++)add(-16.16+n*2.02,-.08,4.84,.08,8.2,.13,iron)
  for(const y of [3.12,5.86,8.88])add(-11.11,-.08,y,10.22,.102,.14,iron)
  for(let n=0;n<steps;n++){
    const x=-6-(n+.5)*pitchW,h=riseAt(x)
    surface(x-pitchW/2,x+pitchW/2,0,2.7,h,'#ad8165')
    add(x+pitchW/2-.024,1.35,h+.003,.048,.006,2.32,oak)
    if(n%3===0)for(const d of [.19,2.53])add(x,d,h+.51,.047,1.02,.047,iron)
  }
  add(-11.11,1.58,8.71,8.56,.2,.54,LANTERN)
  // Upper lobby band and balcony above the doors.
  add(2.2,0,9.93,16.4,4.66,.36,brick)
  add(2.2,0,4.09,16.4,.98,.36,brick,true)
  add(2.2,0,6.09,16.4,3.02,.051,glass,true)
  for(let n=0;n<=8;n++)add(-6+n*2.05,0,6.09,.086,3.02,.15,iron)
  add(2.14,-.92,3.57,16.46,.2,2.12,iron,true)
  for(let j=0;j<5;j++){
    const x=-3.51+j*2.82
    add(x,-.83,3.44,.76,.08,.41,LANTERN)
    lights.push([x,3.37,.83])
  }
  add(.39,-1.35,4.73,11.62,1.18,.08,glass)
  for(let j=0;j<=8;j++)add(-5.42+j*1.45,-1.34,4.72,.069,1.34,.09,iron)
  add(.39,-1.34,5.38,11.75,.079,.12,iron)
  for(let j=0;j<4;j++){
    const x=-4.78+j*3.42
    add(x,-1.42,8.18,1.19,5.46,.14,[purple,'#b76637','#892e38',purple][j])
    for(const y of [5.48,10.9])add(x,-.84,y,1.35,.083,1.51,iron)
    for(let k=0;k<7;k++)add(x,-1.507,6.19+k*.57,.94-.077*k,.22,.047,k%2?cream:'#d79052')
  }
  // Chart yellow lane enters on house right, turns in front of A14
  // then passes the two wheelchair positions. Do not seat-fill 15/16.
  const cloth='#313038',deckGrey='#4a494d',stageBlack='#1e1b20'
  const grid=lift+6.86,tail=houseFront+37*.3048
  const houseBands=[[osher,houseEnd,5.1,tail]]
  slab(osher,houseEnd,5.1,turn,lift,'#a57249')
  slab(osher,houseEnd,turn,houseFront,lift,deckGrey)
  wall(houseMid,5.1,houseW,.2,ceiling,berry)
  wall(houseEnd,(5.1+houseFront)/2,.18,houseFront-5.1,grid,stageBlack)
  add(osher,(back+houseFront)/2,grid+.06,.18,.12,houseFront-back,stageBlack)
  add(osher,(turn+back)/2,(grid+ceiling)/2,.18,grid-ceiling,back-turn,stageBlack)
  add(houseMid,(turn+5.1)/2,ceiling+.11,houseW,.22,turn-5.1,cream,true)
  add(houseMid,(tail+turn)/2,grid+.1,houseW,.2,tail-turn,stageBlack,true)
  add(houseMid,turn,(ceiling+grid)/2,houseW,grid-ceiling,.18,stageBlack)
  for(const [a,b] of [[osher,one-.9],[one+.9,houseEnd]]){
    wall((a+b)/2,turn,b-a,.18,ceiling,'#492e31')
  }
  add(one,turn,lift+3.26,1.8,1.12,.18,iron,true)
  // One internal opening, same occupancy and motion rules as court doors.
  pair(one,turn,false,.19,lift)
  delete doors[doors.length-1].outdoors
  for(const q of leaves.slice(-2))q.house=true
  // Low aisle lighting, handrail on the outside of the approach.
  for(const x of [33.4,36,38.6,one]){
    add(x,6.54,ceiling-.045,.34,.09,.34,LANTERN)
    lights.push([x,ceiling-.15,-6.54])
  }
  add(houseEnd-.17,12.15,lift+.89,.085,.083,7.1,oak,true)
  for(let n=0;n<7;n++){
    const d=8.73+n*1.12
    add(houseEnd-.135,d,lift+.8,.14,.12,.04,iron)
    add(houseEnd-.098,d,lift+.3,.036,.19,.19,iron)
    add(houseEnd-.12,d,lift+.27,.018,.067,.14,LANTERN)
  }
  // Peet's only. BRT 2026–27 p1, facility guide p8. The numbered
  // aisle seats beside Door One face the thrust. Section fitted within
  // the established A bank. The flat entry continues outside this stair.
  const aisleStart=38.25,aisleEnd=39.66,rakeEnd=15.87,rakeStart=8.87
  const rankPitch=(rakeEnd-rakeStart)/9,rankSeats=[],treads=[]
  const sideSteps=(x,d)=>x>=osher&&x<=aisleEnd&&d<=rakeEnd&&d>=rakeStart
  const sideY=d=>treads.find(t=>d>=t.a-1e-6&&d<=t.b+1e-6)?.y??lift
  const stairCenter=(aisleStart+aisleEnd)/2
  // B/C one and two steps, D/E share the third, then half ranks F–J.
  // K uses the full last pitch as a landing against the rear stop.
  // Continue the solid plinth to the aisle edge. Keep non-aisle chairs
  // out of the interaction list until there is physical walking clearance.
  const section=[1,2,3,3,5,7,9,11,12]
  const bankWidth=aisleStart-osher
  blocks.push({x:osher+bankWidth/2,z:-(rakeStart+rakeEnd)/2,y:lift+1.6,
    w:bankWidth,h:3.2,t:rakeEnd-rakeStart})
  for(const [n,total] of section.entries()){
    const near=rakeEnd-n*rankPitch,far=rakeEnd-(n+1)*rankPitch
    const prev=section[n-1]||0,count=Math.max(1,total-prev)
    const height=total*.17,y=lift+height,d=far+(n===section.length-1?.425:count>1?.235:.35)
    add(osher+bankWidth/2,(near+far)/2,lift+height/2,bankWidth,height,rankPitch,deckGrey)
    for(let i=0;i<count;i++){
      const b=near-i*rankPitch/count,a=i===count-1?far:near-(i+1)*rankPitch/count
      const top=lift+.17*Math.min(total,prev+i+1)
      treads.push({a,b,y:top})
      surface(aisleStart,aisleEnd,a,b,top,deckGrey,top-lift)
      if(total!==prev){
        add(stairCenter,b-.028,top+.004,1.32,.008,.056,'#bcad95')
        add(aisleEnd-.14,b-.029,top+.011,.18,.007,.042,LANTERN)
      }
    }
    // The return keeps the raised run separate from the level yellow
    // approach. The rail ends before the front cross aisle.
    add(aisleEnd,(near+far)/2,lift+(height+1)/2,.11,height+1,rankPitch,'#a66442')
    add(aisleEnd,(near+far)/2,y+1.02,.14,.04,rankPitch,oak)
    add(aisleEnd-.065,(near+far)/2,y+.18,.024,.09,.18,LANTERN)
    for(let j=0;j<(n===0?10:11);j++){
      const x=37.925-j*.565
      add(x,d,y+.214,.13,.428,.21,iron)
      add(x,d+.04,y+.41,.495,.12,.418,cloth)
      add(x,d-.181,y+.61,.501,.71,.108,cloth)
      add(x,d-.182,y+.972,.42,.032,.102,'#514d50')
      for(const k of signs){
        add(x+k*.255,d,y+.31,.032,.62,.055,iron)
        add(x+k*.255,d,y+.635,.047,.048,.42,oak)
      }
      if(!j)rankSeats.push([x,d,y,far,far+rankPitch/count])
    }
  }
  // One continuous collision for the outside return and a stop behind K.
  blocks.push({x:aisleEnd,z:-(rakeStart+rakeEnd)/2,w:.11,t:rakeEnd-rakeStart,y:lift+1.63,h:3.26})
  add(stairCenter,rakeStart,lift+1.63,1.41,3.26,.12,'#a66442',true)
  add(stairCenter,rakeStart,lift+3.29,1.47,.06,.14,oak)
  // Rear acoustic panels and the reflected pool above the upper bank.
  for(let i=0;i<5;i++){
    const x=32.34+i*1.26
    add(x,turn+.115,lift+3.32,1.21,1.34,.046,'#472f31')
    add(x,turn+.163,lift+4.09,1.21,.11,.136,iron)
    add(x,turn+.184,lift+4.02,.58,.033,.085,LANTERN)
    for(let j=0;j<6;j++)add(x-.5+j*.2,turn+.148,lift+3.32,.036,1.34,.02,'#694333')
  }
  houseLights.push([37.7,lift+4,-9.62])
  // Center spacing from the numbered row. Keep two adjacent open pads
  // with no interaction collider or furniture across their entrance.
  for(const [num,x] of [[21,32.73],[20,33.32],[19,33.91],[18,34.5],[17,35.09],[14,37.64]]){
    chairs.push([num,x])
    add(x,rowA,lift+.218,.14,.436,.24,iron)
    add(x,rowA,lift+.407,.51,.106,.47,cloth)
    add(x,rowA-.228,lift+.62,.506,.72,.105,cloth)
    add(x,rowA-.209,lift+.991,.465,.039,.094,'#47434a')
    for(const k of [-1,1]){
      add(x+k*.264,rowA,lift+.34,.046,.68,.066,iron)
      add(x+k*.264,rowA,lift+.68,.05,.045,.445,oak)
    }
    blocks.push({x,z:-rowA,y:lift+.505,w:.58,h:1.01,t:.58})
  }
  for(const x of [35.885,36.845]){
    add(x,16.58,lift+.002,.934,.004,1.32,'#55545a')
    for(const k of [-1,1])add(x+k*.457,16.58,lift+.006,.014,.004,1.32,'#a6a1a0')
  }
  // BRT 26–27 Peet's chart p1 and venue guide pp8–9. Continue the
  // level A aisle round the thrust. Fitted section in the existing ring.
  const sideA=25.22,passX=27.67,rightWing=46.45,staffEnd=36.72
  const crossBack=32.78,doorTwo=17.73,doorThree=27.52
  const newChairs=[],wingSeats=[],roomStart=rooms.length
  room('osher-side','House passage',sideA,passX,back,tail)
  room('side-a','A57–64',passX,osher,back,26.24)
  room('north-a','A88–94',passX,32.82,26.24,tail)
  room('thrust','Thrust stage',32.82,houseEnd,houseFront,tail)
  room('apron-a','House aisle',osher,32.82,houseFront,26.24)
  room('east-wing','Stage wing',houseEnd,rightWing,houseFront,tail)
  room('crossback','Backstage',sideA,rightWing,tail,crossBack)
  // Keep the two lateral house passages open. Mark the physical slots
  // on the same visitor map, with no new exterior arrivals.
  function returnWall(side,line,a,b,slots,col,top=grid){
    const span=(u,v,lo,hi)=>{
      if(v-u<.001)return
      add(side?line:(u+v)/2,side?(u+v)/2:line,(lo+hi)/2,
        side?.16:v-u,hi-lo,side?v-u:.16,col,true)
    }
    for(const t of slots){
      span(a,t-.94,lift,top)
      span(t-.94,t+.94,lift+2.68,top)
      for(const k of signs)add(side?line:t+k*.92,side?t+k*.92:line,lift+1.34,
        side?.24:.04,2.68,side?.04:.24,oak)
      doors.push([side?line:t,side?-t:-line,side?0:1.8,side?1.8:0])
      a=t+.94
    }
    span(a,b,lift,top)
  }
  surface(sideA,osher,back,tail,lift,deckGrey)
  surface(osher,rightWing,houseFront,tail,lift,stageBlack)
  surface(sideA,rightWing,tail,staffEnd,lift,'#827369')
  wall(sideA,(back+staffEnd)/2,.16,staffEnd-back,grid,brick)
  wall(rightWing,(houseFront+staffEnd)/2,.16,staffEnd-houseFront,grid,brick)
  wall((rightWing+houseEnd)/2,houseFront,rightWing-houseEnd,.16,grid,stageBlack)
  wall((sideA+rightWing)/2,staffEnd,rightWing-sideA,.16,grid,brick)
  add((sideA+osher)/2,back,(grid+ceiling)/2,osher-sideA,grid-ceiling,.18,stageBlack)
  returnWall(true,passX,back,tail,[doorTwo,doorThree],'#ac603b')
  returnWall(true,osher,back,houseFront,[doorTwo],stageBlack)
  returnWall(false,tail,sideA,rightWing,[26.45,44.35],stageBlack)
  for(const [a,b,u,v] of [[sideA,osher,back,tail],[houseEnd,rightWing,houseFront,tail],[sideA,rightWing,tail,staffEnd]])
    add((a+b)/2,(u+v)/2,grid+.1,b-a,.2,v-u,stageBlack,true)
  // 14 ft downstage, 28 ft upstage and 37 ft deep. Sectioned deck
  // shares each tread's exact bounds with the support and edge trim.
  const stageSections=[]
  for(let n=0;n<32;n++){
    const a=houseFront+n*(tail-houseFront)/32,b=houseFront+(n+1)*(tail-houseFront)/32
    const w=4.2672*(1+Math.min(1,n/7)),y=lift+.17*Math.min(n+1,4)
    stageSections.push({a,b,w,y})
    surface(houseMid-w/2,houseMid+w/2,a,b,y,n%2?'#363234':'#3b3636',y-lift)
    if(n<4)add(houseMid,a+.024,y+.003,w-.14,.006,.048,'#b19a73')
    if(n>=1)for(const k of signs){
      add(houseMid+k*(w/2-.04),(a+b)/2,y+.014,.08,.028,b-a,stageBlack)
      blocks.push({x:houseMid+k*(w/2-.04),z:-(a+b)/2,y:lift+.46,w:.08,h:.92,t:b-a})
    }
  }
  const peetSupport=(x,d)=>{
    if(d<houseFront||d>=tail)return lift
    const section=stageSections.find(t=>d>=t.a&&d<t.b)
    return section&&Math.abs(x-houseMid)<=section.w/2?section.y:lift
  }
  for(let i=-14;i<=14;i++){
    add(houseMid+i*.288,tail-.2,3.89,.289,5.45,.13+(i%2)*.044,i%2?'#211e23':'#2d282e',true)
  }
  function peetSeat(x,d,dir,usable=true,y=lift){
    // dir = 1 faces +x, 0 faces Addison, -1 faces upstage.
    const side=dir===1,sign=dir===0?1:-1
    add(x,d,y+.212,.142,.424,.174,iron)
    add(x,d,y+.411,side?.45:.50,.106,side?.50:.45,cloth)
    add(side?x-.213:x,side?d:d+.212*sign,y+.623,side?.10:.502,.715,side?.502:.10,cloth)
    for(const k of signs){
      const a=side?x:x+k*.258,b=side?d+k*.258:d
      add(a,b,y+.34,.043,.68,.043,iron)
      add(a,b,y+.661,side?.438:.054,.047,side?.054:.438,oak)
    }
    if(usable){
      blocks.push({x,z:-d,y:y+.496,w:.552,h:.992,t:.552})
      newChairs.push([x,d,dir,y])
    }
    wingSeats.push([x,d,dir,y])
  }
  // The owner chart leaves two clear places at each front bank.
  for(const [number,d] of [[57,19.46],[58,20.05],[59,20.64],[60,21.23],[61,21.82],[64,24.34]])
    peetSeat(30.92,d,1)
  for(const [number,x] of [[88,32.19],[89,31.60],[90,31.01],[93,28.49],[94,27.9]])
    peetSeat(x+.22,29.04,0)
  for(const d of [22.61,23.56])add(30.92,d,lift+.003,1.25,.006,.933,'#55545a')
  for(const x of [30.44,29.49])add(x,29.04,lift+.003,.936,.006,1.23,'#55545a')
  for(let i=0;i<3;i++){
    const x=30.05-i*.83,h=.17*(i+1)
    add(x,21.92,lift+h/2,.83,h,6.4,deckGrey)
    for(let j=0;j<11;j++)peetSeat(x,19.04+j*.575,1,false,lift+h)
  }
  blocks.push({x:29.22,z:-21.92,w:2.49,t:6.4,h:1.62,y:lift+.81})
  for(const d of [17.73,27.52]){
    add(26.46,d,3.31,2.26,.18,.21,iron)
    add(26.46,d,3.2,1.33,.04,.16,LANTERN)
    lights.push([26.46,3.12,-d])
    houseLights.push([30,4.4,-d])
  }
  // Backstage. Two dressing rooms, green room kitchen and support bays.
  const suites=[
    [sideA,31.66,'Green room'],[31.66,35.95,'Dressing room 1'],
    [35.95,40.24,'Dressing room 2'],[40.24,43.24,'Restroom'],[43.24,rightWing,'Wardrobe']]
  for(const [i,[a,b,title]] of suites.entries()){
    const x=(a+b)/2
    room('support-'+i,title,a,b,crossBack,staffEnd)
    if(i)returnWall(true,a,crossBack,staffEnd,[],cream)
    returnWall(false,crossBack,a,b,[x],i%2?berry:cream)
    add(x,34.75,4.24,b-a-.12,.14,staffEnd-crossBack,cream,true)
    add(x,34.75,4.10,1.21,.13,.47,LANTERN)
    lights.push([x,4,-34.75])
    houseLights.push([x,3.85,-34.75])
    if(i<=2){
      add(x,36.17,lift+.41,b-a-.59,.82,.71,oak,true)
      add(x,36.17,lift+.85,b-a-.53,.066,.74,cream)
      for(const k of signs)peetSeat(x+k*.79,34.06,-1)
      if(i){
        add(x,36.57,lift+1.53,2.47,1.12,.072,'#9ca8a8')
        for(let j=-4;j<=4;j++)add(x+j*.308,36.47,lift+2.16,.114,.114,.096,LANTERN)
      }else{
        add(a+.79,35.99,lift+1,1.01,2,.98,'#aaa49e',true)
        add(a+.79,35.47,lift+1.45,.83,.045,.05,iron)
        add(x-.47,36.17,lift+.893,.75,.035,.51,'#727571')
        add(x-.47,36.42,lift+1.04,.058,.31,.06,iron)
        add(x+.75,35.79,lift+.42,.82,.56,.05,iron)
        for(const k of signs)add(x+.75+k*.21,36.15,lift+.9,.31,.037,.38,stageBlack)
        add(b-.9,36.13,lift+1.11,.86,.46,.55,iron)
        add(b-.96,35.84,lift+1.11,.62,.31,.03,stageBlack)
      }
    }else if(i===3){
      features.push({id:'peets-wc',kind:'restroom',name:title,x,z:-34.42,to:[]})
      add(x+.55,36.03,lift+.22,.66,.44,.91,cream,true)
      add(x+.55,36.38,lift+.64,.61,.52,.23,cream,true)
      add(x-.94,35.19,lift+.437,.64,.874,.82,cream,true)
      add(x-.94,35.19,lift+.89,.47,.034,.55,'#878d89')
      add(x-1.13,35.19,lift+1.04,.061,.31,.06,iron)
    }else{
      add(x,36.08,lift+1.03,2.54,2.06,.84,stageBlack,true)
      for(let j=0;j<8;j++)add(x-1+j*.279,35.64,lift+1,.234,1.61,.07,[berry,oak,cream][j%3])
    }
  }
  add(35.84,31.42,4.25,21.1,.13,2.36,stageBlack)
  for(let j=0;j<6;j++){
    const x=27+j*3.4
    add(x,31.42,4.13,.72,.09,.33,LANTERN)
    lights.push([x,4,-31.42])
  }
  const peetRooms=rooms.slice(roomStart)
  houseBands.push([sideA,osher,back,tail])
  const supportBands=[[houseEnd,rightWing,houseFront,tail],[sideA,rightWing,tail,staffEnd]]
  for(const d of [12.5,17.7,21.6]){
    add(houseMid,d,grid-.19,houseW,.38,.23,iron)
    for(const x of [33,35,37,39,41]){
      add(x,d,grid-.55,.23,.39,.26,iron)
      add(x,d,grid-.757,.18,.035,.19,LANTERN)
    }
    lights.push([houseMid,grid-.81,-d])
  }
  // One linked orchestra section, no extra exterior marker. The tracks
  // sit on the house side, clear of the passage returns and the cross aisle.
  const wine='#752733',felt='#635456',walnut='#904c35',black='#242127'
  const pitY=-8*drop
  const seatPitch=.575
  const rwall=(x,d,w,t,top,color)=>add(x,d,(top+pitY)/2,w,top-pitY,t,color,true)
  slab(east,5.8,cross-1.07,cross+1.07,0,'#987f69')
  for(const k of signs){
    wall((east+5.8)/2,cross+k*1.07,5.8-east,.14,3.18,wine)
    add((east+5.8)/2,cross+k*.95,.84,5.8-east,.064,.074,walnut,true)
  }
  add((east+5.8)/2,cross,3.11,5.8-east,.14,2,cream,true)
  rwall(east,(6.2+cross-.9)/2,.19,cross-.9-6.2,gridR,wine)
  rwall(east,(tailR+cross+.9)/2,.19,tailR-cross-.9,gridR,wine)
  add(east,cross,(gridR+2.7)/2,.19,gridR-2.7,1.8,wine,true)
  pair(east,cross,true,.21)
  delete doors[doors.length-1].outdoors
  for(const q of leaves.slice(-2))q.house=true
  rwall(west,(6.2+tailR)/2,.18,tailR-6.2,gridR,wine)
  rwall((west-6)/2,6.2,-6-west,.2,4.34,black)
  add((east+face)/2,6.2,6.73,face-east,4.3,.2,cream,true)
  add(axis,6.2,6.73,17.2,4.3,.19,cream,true)
  add(axis,6.2,9.65,span,1.54,.2,black)
  add(axis,(6.2+tailR)/2,gridR+.12,span,.24,tailR-6.2,black,true)
  slab(west,east,6.2,landing,0,'#534646')
  for(let n=0;n<8;n++){
    const d=landing+n*tread,y=rakeY(d+tread/2)
    slab(west,east,d,n===7?lip:d+tread,y,'#514447')
    for(const k of signs){
      // Depth increases downstage. Fit the marker to the exposed riser below the upper tread.
      const aisleX=axis+k*5.53
      add(aisleX,d-.035,y+drop+.002,1.13,.004,.07,'#c19573')
      add(aisleX,d+.008,y+drop-.026,1.13,.052,.016,black)
      add(aisleX,d+.017,y+drop-.032,1.04,.014,.004,LANTERN)
    }
  }
  // Roda row numbering runs east to west, unlike the Peet's house.
  function orchestraChair(x,d,y,accessible){
    add(x,d,y+.218,.125,.436,.24,black)
    add(x,d,y+.419,.494,.102,.432,felt)
    add(x,d-.214,y+.607,.496,.68,.101,felt)
    add(x,d-.211,y+.948,.44,.042,.101,'#877370')
    for(const k of signs){
      add(x+k*.252,d,y+.306,.035,.612,.076,black)
      add(x+k*.252,d,y+.634,.045,.05,.43,walnut)
    }
    if(accessible)orchestraSeats.push([x,d,y])
  }
  function bank(count,x,d,y,usable=false){
    for(let j=0;j<count;j++)orchestraChair(x+((count-1)/2-j)*seatPitch,d,y,usable)
    blocks.push({x,z:-d,y:y+.485,w:count*seatPitch,h:.97,t:.54})
  }
  bank(16,axis,rowH,0,true)
  // G wheelchair pads on either side of the orchestra, open at the rear.
  // No bench or grip on a wheelchair position.
  for(const k of signs)for(let n=0;n<4;n++){
    const x=axis+k*(6.68+n*.96)
    add(x,14.8,.002,.935,.004,1.37,'#67595a')
    add(x+k*.46,14.8,.005,.015,.002,1.36,'#b59980')
  }
  // Center and side banks follow the owner chart, G to AA. Keep the
  // narrow pitch rows as contacts, with the front row approached from
  // the open apron facing the proscenium.
  for(const [n,count] of [17,16,15,14,13,11,10,7].entries()){
    const d=landing+(n+.46)*tread,y=rakeY(d)
    bank(count,axis,d,y,n===7)
    if(n)for(const k of signs){
      const size=n<3?6:7
      bank(size,axis+k*(6.22+size*seatPitch/2),d,y,n===7)
    }
  }
  // Rear orchestra starts one step above the cross aisle. Keep its
  // narrow unwalked tier out of the walk mesh. P has a central break.
  const rearW=16.85
  blocks.push({x:axis,z:-9.05,y:1.14,w:rearW,h:2.28,t:5.5})
  for(let n=0;n<6;n++){
    const d=11.32-n*.894,y=.17+n*.217
    add(axis,d,y/2,rearW,y,.894,deckGrey)
    for(let j=0;j<(n?29:27);j++){
      if(n===5&&j>=11&&j<=17)continue
      const x=axis+(j-(n?14:13))*seatPitch
      add(x,d-.12,y+.59,.51,.73,.114,felt)
      add(x,d+.118,y+.425,.52,.11,.41,felt)
      add(x+.261,d,y+.64,.036,.046,.43,walnut)
    }
  }
  // Viewed from Row H: balcony soffit, warm house lights, concrete
  // side boxes with red railings, velvet masking and a 40 by 26 ft opening.
  // Replace the solid placeholder balcony with a continuous deck. Keep
  // two side passages outside the rake, entering beside the A row.
  const edge=14.35,bankEdge=8.6,pass=10.275,boxStart=9.6,boxEnd=21.99
  const boxY=d=>up+.17*Math.max(0,Math.min(10,1+Math.floor((d-edge)/.35)))
  const gallerySeats=[]
  topRoom('mezz','Mezzanine · A201–228',axis-bankEdge,axis+bankEdge,6.2,edge)
  surface(west,east,6.2,edge,up,'#564848',.32)
  for(const k of signs){
    const x=axis+k*pass,mid=axis+k*bankEdge,sideName=k<0?'Three':'Four'
    topRoom('pass'+k,'Door '+sideName,x-1.675,x+1.675,6.2,edge)
    add(mid,9.29,7.5,.16,5.84,6.18,wine,true)
    for(let j=0;j<5;j++)add(mid+k*.09,6.88+j*1.14,6.12,.04,2.76,.95,'#98473a')
    for(const s of signs)add(x+s*1.2875,12.03,up+1.35,.775,2.7,.16,black,true)
    add(x,12.03,8.85,3.35,3.14,.16,black,true)
    add(x,12.03,7.21,1.85,.14,.16,iron)
    add(x,12.03,7.13,1.73,.028,.13,LANTERN)
    pair(x,12.03,false,.18,up)
    const mark=doors.pop()
    delete mark.outdoors
    over.doors.push(mark)
    for(const q of leaves.slice(-2))q.upper=q.house=true
    for(const d of [7.24,10.4]){
      add(x,d,8.32,3.35,.18,.19,iron)
      add(x,d,8.2,1.38,.06,.15,LANTERN)
      lights.push([x,8.12,-d])
    }
    // The upper side-box stair and return are a fitted section. Stop
    // at the first four-place EE group. No implied route to FF or DD.
    const bx=axis+k*((span/2+boxStart)/2),bw=span/2-boxStart
    topRoom('loge'+k,k<0?'Loge EE · odd':'Loge EE · even',bx-bw/2,bx+bw/2,edge,boxEnd)
    const guard=(d,y,len)=>{
      const g=axis+k*boxStart
      add(g,d,y+.54,.065,1.08,.065,iron)
      for(const h of [.36,.72,1.06])add(g,d,y+h,.08,.065,len,wine)
      blocks.push({x:g,z:-d,y:y+.54,w:.08,h:1.08,t:len})
    }
    for(let j=0;j<10;j++){
      const a=edge+j*.35,y=boxY(a+.175)
      surface(bx-bw/2,bx+bw/2,a,a+.35,y,'#665857')
      add(bx,a+.024,y+.004,bw-.17,.008,.048,'#cbad70')
      guard(a+.175,y,.35)
    }
    const level=boxY(boxEnd)
    surface(bx-bw/2,bx+bw/2,edge+3.5,boxEnd,level,'#968477')
    for(let j=0;j<4;j++){
      const d=18.94+j*.79,c=bx+k*.67
      guard(edge+3.5+(j+.5)*1.035,level,1.035)
      add(c,d,level+.21,.15,.42,.19,iron)
      add(c,d,level+.42,.45,.1,.51,felt)
      add(c+k*.21,d,level+.64,.1,.67,.5,felt)
      for(const s of signs)add(c,d+s*.27,level+.62,.44,.055,.046,walnut)
      gallerySeats.push([c,d,level,-k])
    }
    blocks.push({x:bx+k*.67,z:-20.125,y:level+.5,w:.53,h:1,t:2.98})
    add(bx,boxEnd,level+.54,bw,1.08,.12,wine,true)
    // Retain the two lower box fronts underneath the stepped section.
    for(const d of [15.4,19.9]){
      const c=axis+k*10.38
      add(c+k*.29,d,3.95,2.54,.41,4.24,'#958277')
      const start=d<16?15.75:d-2.12,len=d+2.12-start
      for(const h of [.32,.58,.91])add(c-k*.98,start+len/2,3.95+h,.08,.066,len,wine)
      for(const s of [.04,.5,.96])add(c-k*.98,start+len*s,4.48,.063,.96,.063,iron)
    }
  }
  for(let i=-7;i<=7;i++){
    add(axis+i*1.36,edge-.04,up+.52,.069,1.04,.065,iron)
    add(axis+i*1.36,12.96,up-.35,.28,.054,.19,LANTERN)
  }
  for(const y of [.28,.66,1.02])add(axis,edge-.04,up+y,19.2,.062,.087,wine)
  blocks.push({x:axis,z:.04-edge,y:up+.53,w:19.2,h:1.06,t:.087})
  bank(28,axis,12.52,up,true)
  blocks.push({x:axis,z:-9.13,y:up+1.28,w:17.2,h:2.56,t:5.86})
  for(let n=1;n<6;n++){
    const y=up+n*.31,d=12.52-n*.99
    add(axis,d,(up+y)/2,17.08,y-up,.99,black)
    for(let j=-14;j<=14;j++){
      const x=axis+j*seatPitch
      add(x,d-.15,y+.57,.51,.76,.13,felt)
      add(x,d+.1,y+.42,.51,.1,.41,felt)
    }
  }
  // Gallery wall, warm spots, exposed beams and window-side chairs.
  for(let i=0;i<7;i++){
    const x=-15.36+i*2.28
    add(x,6.04,6.08,2.27,2.42,.08,'#e4d6ba',true)
    for(let j=0;j<5;j++){
      const a=x-.87+j*.435
      add(a,5.99,6.38,.36,.46+.23*Math.sin(i+j),.03,[oak,iron,purple,brick][(i+j)%4])
      for(let t=0;t<4;t++)add(a,5.99,5.76-t*.083,.34-.023*t,.018,.03,'#79594a')
    }
    add(x,5.47,7.92,2.28,.11,.1,iron)
    add(x,5.47,7.78,.17,.19,.2,iron)
    add(x,5.47,7.66,.17,.05,.2,LANTERN)
    lights.push([x,7.58,-5.47])
  }
  for(let i=0;i<9;i++)add(-18+i*3.34,3.1,8.59,.31,.58,6.2,iron)
  for(const x of [-13,-5,2,8])houseLights.push([x,7.56,-3.7])
  for(const x of [-4,-.7,2.6,5.9]){
    add(x,1.32,up+.37,.1,.74,.1,iron)
    add(x,1.32,up+.76,.7,.06,.7,cream)
    blocks.push({x,z:-1.32,y:up+.4,w:.7,h:.8,t:.7})
    for(const k of signs){
      const a=x+k*.91
      add(a,1.32,up+.43,.48,.08,.52,'#af9478')
      add(a,1.11,up+.69,.48,.45,.065,'#af9478')
      for(const t of signs)add(a+t*.21,1.32,up+.2,.042,.39,.32,iron)
      blocks.push({x:a,z:-1.32,y:up+.45,w:.48,h:.9,t:.52})
      gallerySeats.push([a,1.32,up,0])
    }
  }
  const portal=12.192,portalH=7.925,stageY=pitY+.91
  const jamb=(span-portal)/2
  for(const k of signs){
    rwall(axis+k*(portal+jamb)/2,lip,jamb,.29,gridR,black)
    for(let i=0;i<11;i++)add(axis+k*(portal/2+.24+i*.148),lip-.19,3.86,.123,8.6,.22,i%2?wine:'#491e2a')
    for(let n=0;n<5;n++)add(axis+k*6.34,lip-.42,5.3-.44*n,.54,.41,.45,iron)
  }
  add(axis,lip,(stageY+portalH+gridR)/2,portal,gridR-stageY-portalH,.32,black)
  rwall(axis,lip,portal,.16,stageY,black)
  slab(west,east,lip,tailR,stageY,'#332d30')
  rwall(axis,tailR,span,.14,gridR,black)
  for(let i=-13;i<=13;i++)add(axis+i*.5,tailR-.21,4.12,.45,8.8,.19,i%2?'#29262c':'#393237')
  for(const d of [16.1,21.5,25,29]){
    add(axis,d,8.74,16,.18,.24,iron)
    for(let i=-4;i<=4;i++){
      add(axis+i*1.64,d,8.32,.32,.76,.31,black)
      add(axis+i*1.64,d,7.92,.25,.046,.25,LANTERN)
    }
    lights.push([axis,7.82,-d])
  }
  for(const x of [4.68,-2.4,-11.85]){
    const y=x>east?2.98:3.69
    add(x,cross,y,.33,.045,.26,LANTERN)
    houseLights.push([x,y-.09,-cross])
    lights.push([x,y-.09,-cross])
  }
  houseLights.push([axis,4.88,-23.6])
  const contains=(p,x,z)=>Math.abs(p.x-x)<=p.w/2&&Math.abs(p.z-z)<=p.t/2
  const contacts=blocks.filter(p=>p.y-p.h/2<2.62)
  for(const p of contacts)for(const r of rooms){
    const a=Math.max(p.x-p.w/2,r.x),b=Math.min(p.x+p.w/2,r.x+r.w)
    const u=Math.max(p.z-p.t/2,r.z),v=Math.min(p.z+p.t/2,r.z+r.d)
    if(a>=b||u>=v)continue
    footprints.push({kind:p.h>2?'partition':'furniture',points:[[a,u],[b,u],[b,v],[a,v]]})
    // One plan at the entrance datum. In the sunken bowl express
    // obstacle heights relative to their supporting tread for map access.
    const baseOffset=r.id==='orchestra'?rakeY(-(u+v)/2):0
    fixed.push([(a+b)/2,p.y-p.h/2-baseOffset,(u+v)/2,b-a,p.h,v-u])
  }
  const highContacts=blocks.filter(p=>p.y+p.h/2>up+.12&&p.y-p.h/2<up+2.1)
  for(const p of highContacts)for(const r of over.rooms){
    const a=Math.max(r.x,p.x-p.w/2),b=Math.min(r.x+r.w,p.x+p.w/2)
    const u=Math.max(r.z,p.z-p.t/2),v=Math.min(r.z+r.d,p.z+p.t/2)
    if(a>=b||u>=v)continue
    over.footprints.push({kind:p.h>2?'partition':'furniture',points:[[a,u],[b,u],[b,v],[a,v]]})
    // Project loge barriers to the level datum for the two-floor raster.
    over.obstacles.push([(a+b)/2,Math.max(up,p.y-p.h/2-(-v>=edge?1.7:0)),(u+v)/2,b-a,p.h,v-u])
  }
  const at=(q,f)=>q.across?[q.cx,q.cz+stop(q.k,f)]:[q.cx+stop(q.k,q.upper?f*.66:f),q.cz]
  const row=(q,f)=>{const [x,z]=at(q,f);return [x,q.rise,z,q.w,q.h,q.t]}
  const isPeet=q=>q.rise===lift
  const obstacles=fixed.concat(over.obstacles,leaves.filter(q=>!isPeet(q)).map(q=>q.row=row(q,0)))
  const fixedCount=obstacles.length
  let peetMount
  function clearPeet(){
    peetMount=null
    obstacles.length=fixedCount
    for(const q of leaves)if(isPeet(q)){
      q.node?.removeFromParent()
      q.hit=q.node=null
    }
  }
  function attachPeet(q,x,z,y){
    if(!peetMount?.make)return
    const f=q.f??1,[u,v]=at(q,f)
    const r=Math.max(.4,G.player?.shape?.r||0)+.008
    if(Math.abs(y-q.rise)<2.75&&Math.hypot(Math.max(0,Math.abs(u-x)-q.w/2),
        Math.max(0,Math.abs(v-z)-q.t/2))<r)return
    q.f=f
    q.x=u
    q.z=v
    q.hit=peetMount.contact(q,{sweepRadius:2.24})
    if(!q.hit)return
    peetMount.make(q)
    obstacles.push(q.row=row(q,f))
  }
  function reviewObstacles(){
    if(!leaves.every(q=>q.node&&q.hit))return obstacles
    return fixed.concat(over.obstacles,leaves.map(q=>row(q,1)))
  }
  let origin,floor,terrain,last=0
  function update(){
    const pos=G.player?.pos,now=performance.now()
    if(!pos||!origin||now-last<5)return
    const [x,z]=local(pos.x-origin.x,pos.z-origin.z)
    const step=Math.min(.1,(now-last)/1000)*3.4
    last=now
    for(const q of leaves){
      if(isPeet(q)&&!q.hit){
        attachPeet(q,x,z,pos.y-origin.y-floor)
        continue
      }
      const next=Math.abs(x-q.cx)<(q.across?3.24:1.86)&&Math.abs(z-q.cz)<(q.across?1.86:3.24)&&
        Math.abs(pos.y-origin.y-floor-q.rise)<2.5?1:0
      const f=q.f||0
      if(next===f)continue
      // Test the whole remaining path, including the opening pockets.
      // Permit motion away from someone already touching a stalled leaf.
      const [ex,ez]=at(q,next)
      const radius=Math.max(.4,G.player?.shape?.r||0)+.008
      const gapX=Math.max(0,Math.min(q.x,ex)-x-q.w/2,x-Math.max(q.x,ex)-q.w/2)
      const gapZ=Math.max(0,Math.min(q.z,ez)-z-q.t/2,z-Math.max(q.z,ez)-q.t/2)
      const away=q.across?(ez-q.z)*(q.z-z)>0:(ex-q.x)*(q.x-x)>0
      if(!away&&Math.abs(pos.y-origin.y-floor-q.rise)<2.75&&Math.hypot(gapX,gapZ)<radius)continue
      q.f=f+Math.max(-step,Math.min(step,next-f))
      const [u,v]=at(q,q.f)
      q.row[0]=q.x=u
      q.row[2]=q.z=v
      if(q.node)q.node.position.set(u,q.rise,v)
      if(q.hit){
        const [a,b]=world(u,v)
        q.hit.x=a+origin.x
        q.hit.z=b+origin.z
      }
    }
  }
  const above=(x,z)=>over.rooms.find(r=>x>=r.x-1e-6&&x<=r.x+r.w+1e-6&&z>=r.z-1e-6&&z<=r.z+r.d+1e-6)
  const highY=(x,z)=>stairs(x,z)?riseAt(x):boxY(-z)
  const high=()=>origin&&G.player?.pos&&G.player.pos.y-origin.y-floor>up*.5
  const voidAt=(x,z)=>rings.some((path,i)=>i&&inside(x,z,path))
  const deck=(x,z)=>x>=sideA&&-z>=houseFront?peetSupport(x,-z):sideSteps(x,-z)?sideY(-z):x>=west&&x<=east&&-z>=6.2?rakeY(-z):x<stage?0:-z>=divide?lift*Math.min(1,(x-stage)/run):
    .12*Math.min(4,1+Math.floor((x-stage)/.32))
  function apron(x,z){
    const [u,v]=world(x,z)
    return floor+(terrain(u,v)+.082-floor)*z/6
  }
  return {id,door,entryId:door.id,approach:6,pitch:-.06,wall(){},roof(){return false},tickEntry:update,
    components:[{id:'foyer-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'track-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:position[1]>=up&&-position[2]<edge&&position[0]<=face?'2':'1',groupId:id,color:'#ffddab',control:'always'}}))],
    splitContact:i=>i===front||i===side||i===courtEdge,
    blockedAt(a,b){
      const [x,z]=local(a,b)
      if(x< -24||x>52||z>6||z< -42||voidAt(x,z))return false
      update()
      if(stairs(x,z))return -z<=.16||-z>=2.62
      if(high()&&x<=face&&x>=west&&z<=0&&z>=-lip){
        if(!above(x,z))return true
        return highContacts.some(p=>contains(p,x,z))||leaves.some(p=>p.upper&&contains(p,x,z))
      }
      if(contacts.some(p=>contains(p,x,z))||leaves.some(p=>!p.upper&&(!isPeet(p)||p.hit)&&contains(p,x,z)))return true
      if(z>=0&&x>=-5&&x<=stage||locate(x,z))return false
      return inside(x,z,rings[0])
    },
    walkAt(a,b){
      if(floor==null)return
      const [x,z]=local(a,b)
      if(x<west||x>rightWing||z>6||z< -(x>=sideA?staffEnd:lip)||voidAt(x,z))return
      if(z>=0&&x>=-6&&x<=stage)return apron(x,z)
      if(stairs(x,z)||high()&&above(x,z))return floor+highY(x,z)
      if(locate(x,z))return floor+deck(x,z)
    },
    mapAt(a,b,y){
      if(floor==null)return
      const [x,z]=local(a,b),r=locate(x,z)
      if(z>=-.1||voidAt(x,z))return
      const h=y+terrain(dx,dz)-floor,lo=stairs(x,z)?riseAt(x):deck(x,z)
      const hi=h>up*.5&&above(x,z)
      if(hi&&Math.abs(h-highY(x,z))<=2.36)
        return {name,building:id,plans,id:'2',room:stairs(x,z)?'Addison stair':hi.name,x,z,planAngle:-angle,outline:true,obstacles,reviewObstacles}
      if(!r||Math.abs(h-lo)>2.36)return
      return {name:r.id==='audience'||peetRooms.includes(r)?houseName:r.id==='wrap'||r.id==='osher'?peets:name,building:id,plans,id:'1',room:r.name,x,z,planAngle:-angle,outline:true,obstacles,reviewObstacles}
    },
    interior(b,{ground,store,offset,solid,parent}){
      const previous=peetMount?.parent,scene=previous?.parent,prior=floor,datum=origin
      origin=offset
      terrain=ground
      floor=ground(dx,dz)+.46
      last=0
      clearPeet()
      for(const q of leaves){
        if(isPeet(q))continue
        q.hit=null
        q.node=null
        q.f=1
        const [u,v]=at(q,1)
        q.x=q.row[0]=u
        q.z=q.row[2]=v
      }
      if(!store)return
      function contact(p,extra){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y
        return store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle,y-p.h/2,y+p.h/2,
          'smooth',{noGrip:true,...extra}))
      }
      for(const p of blocks)contact(p)
      for(const p of decks)contact(p)
      // Match the raised deck under the upper landing, sill and lobby.
      contact({x:(end+osher)/2,z:-(5.1+back)/2,y:lift-.14,w:osher-end,t:back-5.1,h:.28})
      contact({x:houseMid,z:-(5.1+houseFront)/2,y:lift-.14,w:houseW,t:houseFront-5.1,h:.28})
      for(const [a,b,u,v] of [[west,east,6.2,landing],[east,5.8,cross-1.07,cross+1.07]])
        contact({x:(a+b)/2,z:-(u+v)/2,y:-.14,w:b-a,t:v-u,h:.28})
      for(let n=0;n<8;n++){
        const u=landing+n*tread,v=n===7?lip:u+tread
        contact({x:axis,z:-(u+v)/2,y:rakeY((u+v)/2)-.14,w:span,t:v-u,h:.28})
      }
      peetMount={parent,contact}
      // The cold survey can leave a walker at replacement roof height.
      // Carry only this same mounted audience slab through a downward regrade.
      if(scene&&datum===offset&&floor<prior-.15&&G.mode==='play'){
        const p=G.player,owner=peetMount,next=floor
        const supported=()=>p&&p===G.player&&p.grounded&&p.state==='ground'&&
          !p.ride&&!p.deck&&!p.seat&&!p.climb?.on&&Math.abs(p.vel.y)<.1&&
          Math.abs(p.pos.y-offset.y-prior-lift)<.03
        if(supported()){
          const {x,y,z}=p.pos,[u,v]=local(x-offset.x,z-offset.z)
          if(locate(u,v)?.id==='audience'&&!voidAt(u,v)&&!above(u,v)&&deck(u,v)===lift){
            parent.addEventListener('added',function carry(){
              parent.removeEventListener('added',carry)
              if(parent.parent===scene&&!previous.parent&&peetMount===owner&&floor===next&&
                 supported()&&p.pos.x===x&&p.pos.y===y&&p.pos.z===z)
                p.pos.y=p.fallStart=offset.y+next+lift
            })
          }
        }
      }
      for(const q of leaves)if(!isPeet(q))q.hit=contact(q,{sweepRadius:2.24})
    },
    drawElevation(b,{i,box,quad,parent,T}){
      if(i===side||i===courtEdge)return true
      if(i!==front)return false
      const base=floor??b.base+.46
      for(const x of [...fronts,gate]){
        const [u,v]=world(x,0)
        b.doors.push({...door,x:u,z:v,y:base,id:x===0?door.id:x===gate?'david':'front'+fronts.indexOf(x),
          primary:x===0,length:x===gate?3.34:1.8})
      }
      for(const [x,d,normal,rise,key,length] of [
        [end,bay,angle-Math.PI/2,lift,'osher-court',1.8],
        [face,3.1,angle+Math.PI/2,0,'roda-court',1.734]]){
        const [u,v]=world(x,-d)
        b.doors.push({x:u,z:v,y:base+rise,normal,id:key,length,primary:false})
      }
      function put(x,y,z,w,h,t,color){
        const [a,b]=world(x,z)
        box(a,base+y,b,w,h,t,angle,color)
      }
      for(const p of pieces)put(p.x,p.y,p.z,p.w,p.h,p.t,p.color)
      function point(x,y,z){
        const [u,v]=world(x,z)
        return [u,base+y,v]
      }
      const ramp=x=>lift*(x-stage)/run
      for(let k=0;k<16;k++){
        const a=stage+k*run/16,b=stage+(k+1)*run/16
        quad(point(a,ramp(a),-back),point(a,ramp(a),-divide),point(b,ramp(b),-divide),
          point(b,ramp(b),-back),k%2?brick:tile)
      }
      if(terrain){
        const pt=(x,z)=>point(x,apron(x,z)+.012,z)
        for(let j=0;j<12;j++)for(let k=0;k<24;k++){
          const a=-6+21.8*k/24,b=-6+21.8*(k+1)/24,z=j*.5
          quad(pt(a,z),pt(a,z+.5),pt(b,z+.5),pt(b,z),(j+k)%2?'#bbb0a1':'#c2b7a8')
        }
      }
      const root=new T.Group()
      root.rotation.y=angle
      root.position.set(dx,base,dz)
      parent.add(root)
      // UVs on the upper box face span the entire planted footprint.
      // Alternating parquet blocks and a separate brick-bordered court
      // repeat at metre scale. Keep the ramp and stair faces independent.
      const finishes=[]
      // Woven upholstery on the exposed backs. One shared fabric batch.
      const seatWeave=document.createElement('canvas')
      seatWeave.width=seatWeave.height=64
      const seatWeaveCtx=seatWeave.getContext('2d')
      for(let j=0;j<64;j++)for(let i=0;i<64;i++){
        const l=40+((i*3+j*7)%8)+((i+j)%2)*8
        seatWeaveCtx.fillStyle='rgb('+l+','+(l-1)+','+(l+5)+')'
        seatWeaveCtx.fillRect(i,j,1,1)
      }
      const clothMap=new T.CanvasTexture(seatWeave)
      clothMap.colorSpace=T.SRGBColorSpace
      const clothGeo=new T.BufferGeometry(),clothPts=[],clothUV=[]
      for(const [x,d,dir,y] of wingSeats)for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
        clothPts.push(dir===1?x-.266:x+(u-.5)*.482,y+.282+v*.675,
          dir===1?-d+(u-.5)*.482:-d+(dir===0?-.266:.266))
        clothUV.push(u,v)
      }
      clothGeo.setAttribute('position',new T.Float32BufferAttribute(clothPts,3))
      clothGeo.setAttribute('uv',new T.Float32BufferAttribute(clothUV,2))
      clothGeo.computeVertexNormals()
      const woven=new T.MeshStandardMaterial({map:clothMap,side:T.DoubleSide,roughness:.95})
      root.add(new T.Mesh(clothGeo,woven))
      finishes.push(clothMap,clothGeo,woven)
      // One woven runner texture across the stair, with breaks at
      // brass nosings. Local depth keeps weave density across half steps.
      const weave=document.createElement('canvas')
      weave.width=128
      weave.height=64
      const brush=weave.getContext('2d')
      for(let j=0;j<64;j++)for(let i=0;i<128;i++){
        const l=26+((i*13+j*7+i*j)%7)+((i+j)%2)*4
        brush.fillStyle='rgb('+(l+8)+','+(l+6)+','+(l+10)+')'
        brush.fillRect(i,j,1,1)
      }
      const runner=new T.CanvasTexture(weave)
      runner.colorSpace=T.SRGBColorSpace
      runner.wrapS=runner.wrapT=T.RepeatWrapping
      const carpet=new T.MeshStandardMaterial({map:runner,roughness:.94})
      const stairMat=new T.BufferGeometry(),vertices=[],uvs=[]
      for(const {a,b,y} of treads){
        for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
          const d=a+.01+v*(b-a-.075)
          vertices.push(stairCenter+(u-.5)*1.24,y+.003,-d)
          uvs.push(u*2,d*3.2)
        }
      }
      stairMat.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
      stairMat.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
      stairMat.computeVertexNormals()
      root.add(new T.Mesh(stairMat,carpet))
      finishes.push(runner,carpet,stairMat)
      function paving(x,y,z,w,d,wood){
        const canvas=document.createElement('canvas')
        canvas.width=canvas.height=512
        const ctx=canvas.getContext('2d')
        let seed=543
        const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
        ctx.fillStyle=wood?'#835535':'#817a72'
        ctx.fillRect(0,0,512,512)
        if(wood){
          for(let i=0;i<8;i++)for(let j=0;j<8;j++){
            ctx.save()
            ctx.translate(i*64+32,j*64+32)
            if((i+j)%2)ctx.rotate(Math.PI/2)
            for(let k=0;k<4;k++){
              const l=44+rand()*16
              ctx.fillStyle='hsl('+(27+rand()*8)+',50%,'+l+'%)'
              ctx.fillRect(-31.6,-31.6+16*k,63.2,15.2)
              ctx.fillStyle='rgba(92,45,18,.16)'
              for(let n=0;n<5;n++)ctx.fillRect(-31+rand()*24,-31+rand()*14+16*k,12+rand()*26,.72)
            }
            ctx.restore()
          }
        }else{
          for(let i=0;i<8;i++)for(let j=0;j<8;j++){
            ctx.fillStyle=i===0||j===0?'#a16758':['#aba89e','#b1ab9c','#a8a599'][Math.floor(rand()*3)]
            ctx.fillRect(64*i+1,64*j+1,62,62)
          }
        }
        const map=new T.CanvasTexture(canvas)
        map.colorSpace=T.SRGBColorSpace
        map.wrapS=map.wrapT=T.RepeatWrapping
        map.repeat.set(w/(wood?1.6:2.7),d/(wood?1.6:2.7))
        map.anisotropy=4
        const mat=new T.MeshStandardMaterial({map,roughness:wood?.4:.85})
        const geom=new T.BoxGeometry(w,.28,d)
        const surface=new T.Mesh(geom,mat)
        surface.position.set(x,y-.14,z)
        root.add(surface)
        finishes.push(map,mat,geom)
      }
      paving(mid,lift,-depth,width,back-5.1,true)
      paving((face+stage)/2,0,-back/2,stage-face,back,false)
      const profile=[[0,0],[.245,0],[.245,.032],[.18,.049],[.11,.098],
        [.063,.17],[.041,.28],[.042,.5],[.079,.62],[.174,.714],
        [.41,.714],[.41,.775],[0,.775]].map(([r,h])=>new T.Vector2(r,h))
      const tulip=new T.LatheGeometry(profile,32)
      const enamel=new T.MeshStandardMaterial({color:white,roughness:.29})
      finishes.push(tulip,enamel)
      for(const x of [26.3,29.2]){
        const table=new T.Mesh(tulip,enamel)
        table.position.set(x,lift,-tableD)
        root.add(table)
      }
      const geo=new T.BoxGeometry()
      const clear=new T.MeshStandardMaterial({color:0xc7dade,opacity:.24,transparent:true,depthWrite:false,roughness:.19})
      const acoustic=new T.MeshStandardMaterial({color:0x473138,roughness:.9})
      finishes.push(acoustic)
      const trim=new T.MeshStandardMaterial({color:0x382f30})
      const mesh=new T.InstancedMesh(geo,clear,panes.length)
      panes.forEach((p,k)=>mesh.setMatrixAt(k,new T.Matrix4().makeScale(p.w,p.h,p.t).setPosition(p.x,p.y,p.z)))
      mesh.onBeforeRender=update
      mesh.userData.lightSource=false
      root.add(mesh)
      const peetOwner=peetMount?.parent===parent?peetMount:null
      function makeDoor(q){
        const node=q.node=new T.Group()
        node.position.set(q.x,q.rise,q.z)
        node.rotation.y=q.across?-Math.PI/2:0
        root.add(node)
        for(const [x,y,w,h,m] of [[0,1.35,.9,2.7,q.house?acoustic:clear],[-q.k*.42,1.35,.06,2.7,trim],
          [q.k*.42,1.35,.06,2.7,trim],[0,.08,.9,.16,trim],[0,2.64,.9,.12,trim],[0,1.06,.9,.06,trim]]){
          const part=new T.Mesh(geo,m)
          part.position.set(x,y,0)
          part.scale.set(w,h,m===trim?.067:.024)
          node.add(part)
        }
      }
      for(const q of leaves)if(!isPeet(q))makeDoor(q)
      if(peetOwner){
        peetOwner.make=makeDoor
        last=-Infinity
        update()
      }
      const rail=new T.Mesh(geo,trim)
      rail.position.set(stage+run/2,1.28,-divide)
      rail.scale.set(Math.hypot(run,lift),.075,.073)
      rail.rotation.z=Math.atan2(lift,run)
      root.add(rail)
      for(const d of [.19,2.53]){
        const rail=new T.Mesh(geo,trim)
        rail.scale.set(Math.hypot(runW,up),.075,.074)
        rail.rotation.z=-Math.atan2(up,runW)
        rail.position.set(-10.65,up/2+up/(2*steps)+1.02,-d)
        root.add(rail)
      }
      const labels=[]
      function sign(title,x,y,z,w,h,color){
        const canvas=document.createElement('canvas')
        canvas.width=1024
        canvas.height=128
        const ctx=canvas.getContext('2d')
        ctx.fillStyle=color
        ctx.fillRect(0,0,1024,128)
        ctx.fillStyle='#ffedca'
        ctx.font='bold 81px sans-serif'
        ctx.textAlign='center'
        ctx.fillText(title,512,93,961)
        const map=new T.CanvasTexture(canvas)
        map.colorSpace=T.SRGBColorSpace
        const label=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
        label.position.set(x,y,z)
        root.add(label)
        labels.push(label)
        return label
      }
      sign('R O D A   T H E A T R E',5.43,3.58,2.008,8.43,.47,iron)
      sign('Berkeley Repertory Theatre',gate,4.29,.267,5.38,.86,iron)
      sign('CONCESSIONS',-1.42,2.65,-6.038,4.9,.58,purple)
      sign('PEET’S THEATRE',end-.092,4.97,-bay,5.24,.77,iron).rotation.y=-Math.PI/2
      const title=sign('O S H E R   L O B B Y',29.744,lift+1.91,-8.15,2.98,.26,oak)
      title.rotation.order='YXZ'
      title.rotation.y=-Math.PI/2
      title.rotation.z=-Math.PI/2
      for(const [x,y,z] of [...houseLights,[one,3.64,-7],[37.25,4.28,-17.95],[36.2,4.45,-20.5],...osherPools,[-1,3.48,-4],[8,3.68,-9],[13,4,-5]]){
        const light=new T.PointLight(0xffdfa9,18,9,2)
        light.position.set(x,y,z)
        root.add(light)
      }
      for(const d of [6.28,9,12.22]){
        put(17.3,4.16,-d,14,.04,.042,iron)
        for(let k=0;k<19;k++)put(10.64+k*.74,4.077,-d,.091,.14,.091,LANTERN)
      }
      if(origin)for(const [x,d,y,yaw] of seats){
        const [a,v]=world(x,-d)
        const m=new T.Matrix4().makeRotationY(angle+yaw)
        m.scale(new T.Vector3(.96,.49/.52,1)).setPosition(a,base+y,v)
        if(x<=end)addBench(parent,m,origin)
        else addBench(parent,m,origin,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-origin.y-base-y)>.85)return false
          const [u,v]=local(p.x-origin.x,p.z-origin.z)
          return locate(u,v)?.id==='osher'&&Math.abs(u-x)<=1.35&&
            -v>=tableD+.41&&-v<=benchD+.09
        }})
      }
      // The side approach must be beside this specific chair on its
      // tread. Stand restores that point. Allow remount at seat center.
      if(origin)for(const [x,d,y,lo,hi] of rankSeats){
        const [u,v]=world(x,-d)
        const m=new T.Matrix4().makeRotationY(angle+Math.PI)
        m.scale(new T.Vector3(.565/2.78,.47/.52,1)).setPosition(u,base+y,v)
        addBench(parent,m,origin,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-origin.y-base-y)>.63)return false
          const [a,b]=local(p.x-origin.x,p.z-origin.z)
          if(G.player?.seat?.bench&&Math.hypot(a-x,b+d)<.15)return true
          // Save only a clear stand position on this exact tread.
          const margin=Math.max(.4,G.player?.shape?.r||0)+.025
          return a>=aisleStart+margin&&a<=aisleEnd-.077-margin&&
            -b>=Math.max(rakeStart+.07+margin,lo+.04)&&-b<=hi-.04&&
            Math.abs(b+d)<.29&&Math.abs(sideY(-b)-y)<.01
        }})
      }
      // A chair owns just its center. Keep the old approach so Stand
      // returns to the aisle, never across the seat back or onto stage.
      if(origin)for(const [,x] of chairs){
        const [u,v]=world(x,-rowA)
        const m=new T.Matrix4().makeRotationY(angle+Math.PI)
        m.scale(new T.Vector3(.58/2.78,.46/.52,1)).setPosition(u,base+lift,v)
        addBench(parent,m,origin,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-origin.y-base-lift)>.79)return false
          const [a,b]=local(p.x-origin.x,p.z-origin.z)
          const front=-b-rowA
          if(locate(a,b)?.id!=='audience')return false
          return Math.hypot(a-x,front)<.16||
            Math.abs(a-x)<=.295&&front>=.29&&front<=1.39
        }})
      }
      if(origin)for(const [x,d,y] of orchestraSeats){
        const [u,v]=world(x,-d)
        const m=new T.Matrix4().makeRotationY(angle+Math.PI)
        m.scale(new T.Vector3(seatPitch/2.78,.472/.52,1)).setPosition(u,base+y,v)
        addBench(parent,m,origin,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-origin.y-base-y)>.79)return false
          const [a,b]=local(p.x-origin.x,p.z-origin.z),ahead=-b-d
          if(y===up?above(a,b)?.id!=='mezz':locate(a,b)?.id!=='orchestra')return false
          return Math.hypot(a-x,ahead)<.16||
            Math.abs(a-x)<=seatPitch/2&&ahead>=.27&&ahead<=(d===rowH?1.24:1.45)
        }})
      }
      if(origin)for(const [x,d,y,dir] of gallerySeats){
        const [u,v]=world(x,-d)
        const m=new T.Matrix4().makeRotationY(angle+(dir?dir*Math.PI/2:Math.PI))
        m.scale(new T.Vector3(.55/2.78,.47/.52,1)).setPosition(u,base+y,v)
        addBench(parent,m,origin,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-origin.y-base-y)>.65)return false
          const [a,b]=local(p.x-origin.x,p.z-origin.z)
          const ahead=dir?dir*(a-x):-b-d,side=dir?-b-d:a-x
          return !!above(a,b)&&(Math.hypot(a-x,b+d)<.16||
            Math.abs(side)<.35&&ahead>=.29&&ahead<1.32)
        }})
      }
      if(origin)for(const [x,d,dir,y] of newChairs){
        const [u,v]=world(x,-d)
        const m=new T.Matrix4().makeRotationY(angle+(dir===1?Math.PI/2:dir===0?0:Math.PI))
        m.scale(new T.Vector3(.55/2.78,.464/.52,1)).setPosition(u,base+y,v)
        addBench(parent,m,origin,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-origin.y-base-y)>.66)return false
          const [a,b]=local(p.x-origin.x,p.z-origin.z)
          if(G.player?.seat?.bench&&Math.hypot(a-x,b+d)<.15)return true
          const forward=dir===1?a-x:dir===0?b+d:-b-d
          const side=dir===1?b+d:a-x
          return peetRooms.includes(locate(a,b))&&Math.abs(side)<.285&&
            forward>.685&&forward<1.32&&Math.abs(deck(a,b)-y)<.02
        }})
      }
      const releaseRoda=terrain&&bindVisitSlab(terrain,parent,[dx,dz,Math.cos(angle),Math.sin(angle)],
        [[west,east,6.2,tailR],[east,5.8,cross-1.07,cross+1.07],[landW,-6,0,2.7]])
      const releaseSupport=terrain&&bindVisitSlab(terrain,parent,[dx,dz,Math.cos(angle),Math.sin(angle)],supportBands)
      const releaseHouse=terrain&&bindVisitSlab(terrain,parent,[dx,dz,Math.cos(angle),Math.sin(angle)],houseBands)
      const releaseSlab=terrain&&bindVisitSlab(terrain,parent,[dx,dz,Math.cos(angle),Math.sin(angle)],bands)
      const releaseOsher=terrain&&bindVisitSlab(terrain,parent,[dx,dz,Math.cos(angle),Math.sin(angle)],[[end,osher,5.1,back]])
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,over.rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,
        bottom:r.id==='foyer'?-.28:up-.32,top:r.id==='foyer'?9.08:gridR+.24})).concat(rooms.filter(r=>['west','east','osher','wrap','audience','roda-one','orchestra'].includes(r.id)||peetRooms.includes(r)).map(r=>({
        x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:r.id==="orchestra"?pitY-.28:r.x>=end?lift-.28:-.28,
        top:r.id==='orchestra'?gridR+.24:r.id==='audience'||peetRooms.includes(r)?grid+.2:r.x>=end?lift+4.04:4.58}))))
      mesh.addEventListener('dispose',()=>{
        covers.delete(root)
        releaseRoda?.()
        if(peetOwner&&peetMount===peetOwner)clearPeet()
        releaseSupport?.()
        releaseHouse?.()
        releaseOsher?.()
        for(const resource of finishes)resource.dispose()
        releaseSlab?.()
        geo.dispose()
        clear.dispose()
        trim.dispose()
        for(const label of labels){
          label.geometry.dispose()
          label.material.map.dispose()
          label.material.dispose()
        }
      })
      return true
    }}
}
