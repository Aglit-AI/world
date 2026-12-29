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
// West stair, carrels and First Floor Study Hall. Daytime route only.
// https://calendar.library.ucla.edu/space/29697 (right up, then left)
// https://www.library.ucla.edu/help/services-resources/overnight-study-space/
// Architecture 3/1997 p106, north at sheet right. First level is raised
// above the foyer. Rise and current fit-out estimated. Group rooms, lifts,
// east wing, ground stacks and south door outside this partial visit.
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
  Object.assign(b,handmade,{name,anchor:{x:cx,z:cz},campusArt:art,shape:'flat',pitched:false,
    colour:terra,tile:'#9b4b37',unknown:false})
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(x-cx,z-cz)||!!prior?.(x,z)
  }
}
function library(cx,cz,rim,edges,left,right){
  const hinge=.27
  const door={x:cx,z:cz+hinge,length:2.6,normal:Math.PI,primary:true}
  const arches=[],boxes=[],hits=[],decks=[],obstacles=[],seats=[],lights=[]
  const plans=[0,H].map((y,n)=>({id:String(n+1),floorLabel:String(n+1),building:id,y,
    revision:2,partial:true,estimated:true,rooms:[],doors:[],features:[],windows:[],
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
  first.doors.push([0,hinge,door.length,0],[0,12,4.8,0],[0,16,4.8,0])
  first.features.push({id:'court',kind:'exit',name:'Royce Quad',x:0,z:hinge,publicEntry:true,outdoors:true,to:[]})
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
  // Short west flight between the two front pairs of columns. The longer
  // return flight at the main landing stays independent of this branch.
  const studyY=1.44,soffit=H-.26
  const facade=rim.findIndex(([x,z],i)=>{
    const [u,v]=rim[(i+1)%rim.length]
    return x< -32&&Math.abs(u+9.47)<.75&&Math.abs(z-2)<.6&&Math.abs(v-z)<.02
  })
  const northZ=facade<0?2:rim[facade][1]
  room(first,'westRise','West foyer stairs',-10,6,4,3,'stairs')
  room(first,'carrels','West reading area',-31,northZ,21,19-northZ,'room')
  room(first,'study','First Floor Study Hall',-31,19,9,50,'room')
  first.doors.push([-6,7.5,0,3],[-10,7.5,0,3],[-25,19,2.8,0])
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
    if(s>0)block(first,6,0,6.11,.24,soffit,11.78,buff)
    else {
      block(first,-6,0,3.11,.24,soffit,5.78,buff)
      block(first,-6,0,10.5,.24,soffit,3,buff)
      block(null,-6,4.94,7.5,.24,soffit-4.94,3,buff)
    }
    block(first,s*4.14,0,11.88,3.48,soffit,.24,buff)
    block(first,s*2.45,0,14,.18,soffit,4,buff)
    block(first,s*5.7,0,16,6.6,soffit,.18,buff)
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
        block(first,x,0,v,.52,soffit,.52,stone)
        for(const y of [.3,5.35])add(x,y,v,.74,.36,.74,buff)
      }
    }
  }
  // No slab under the stair. The reading room slab above ends at x=-29,
  // z=16. Close only the uncovered strips of the study ceiling.
  flight(-8,7.5,4,3,0,studyY,'x',-1,10)
  deck(-20.5,(northZ+19)/2,21,19-northZ,studyY,'#ad8563')
  deck(-26.5,44,9,50,studyY,'#b08a68')
  block(null,-30,soffit,(northZ+16)/2,2,.26,16-northZ,buff)
  block(null,-20.5,soffit,17.5,21,.26,3,buff)
  block(null,-26.5,soffit,44,9,.26,50,buff)
  const clear=soffit-studyY
  for(const z of [5.9,9.1])block(first,-7.99,0,z,3.78,soffit,.2,buff)
  block(first,-10,studyY,(northZ+.1+6)/2,.2,clear,5.9-northZ,buff)
  block(first,-10,studyY,14,.2,clear,10,buff)
  block(first,-31,studyY,(northZ+.1+69)/2,.2,clear,68.9-northZ,buff)
  block(first,-28.65,studyY,19,4.5,clear,.2,buff)
  block(first,-16.85,studyY,19,13.5,clear,.2,buff)
  block(null,-25,studyY+3.1,19,2.8,clear-3.1,.2,oak)
  block(first,-22,studyY,44,.2,clear,49.8,buff)
  block(first,-26.5,studyY,69,8.8,clear,.2,buff)
  for(const x of [-13,-16.5,-22,-25.5])for(const z of [9.8,13.4]){
    block(first,x,studyY,z,.4,clear,.4,stone)
    add(x,studyY+.14,z,.58,.28,.58,oak)
    add(x,soffit-.14,z,.58,.28,.58,buff)
  }
  // One run of actual clear panes through the north wing's street wall.
  // The unmodified parent wall remains the continuous contact at the glass.
  const windows=[]
  if(facade>=0){
    block(first,-20.5,studyY,northZ,21,clear,.2,null)
    let last=-31
    for(const x of [-29,-26.4,-23.8,-18,-15.4,-12.8]){
      const l=x-.86,r=x+.86
      add((last+l)/2,studyY+clear/2,northZ,l-last,clear,.2,buff)
      add(x,studyY+.48,northZ,1.72,.96,.2,stone)
      add(x,studyY+clear-.36,northZ,1.72,.72,.2,buff)
      windows.push([x,studyY+(clear+.24)/2,northZ,1.72,clear-1.68])
      add(x,studyY+(clear+.24)/2,northZ,.065,clear-1.68,.1,oak)
      last=r
    }
    add((last-10)/2,studyY+clear/2,northZ,-10-last,clear,.2,buff)
  }else block(first,-20.5,studyY,2,21,clear,.2,buff)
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
  const leaves=sides.map(s=>({s,angle:0,track:Array.from({length:10},()=>[0,0,0,.13,2.85,.09])}))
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

  }
  // The north transom was a solid beam above eye level. Keep the
  // glazed fanlight open to views in both directions with a thin contact.
  block(null,0,2.85,.09,2.6,.15,.18,oak)
  block(null,0,3,.11,2.6,1,.035,null)
  windows.push([0,3.5,.11,2.6,1])
  add(0,3.5,.11,.085,1,.12,oak)
  block(null,0,4,.11,2.6,H-4,.22,oak)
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
  const studySeats=[],studyLights=[]
  function carrel(x,z){
    block(first,x,studyY,z,1.88,.78,1,null,'furniture')
    add(x,studyY+.735,z,1.88,.09,1,oak)
    for(const k of sides){
      add(x+k*.79,studyY+.345,z,.12,.69,.84,oak)
      const seatZ=z+k*.92
      block(first,x,studyY,seatZ,1.45,.52,.48,null,'furniture')
      add(x,studyY+.47,seatZ,1.45,.1,.48,'#845634')
      for(const t of sides)add(x+t*.55,studyY+.21,seatZ,.1,.42,.36,oak)
      studySeats.push([x,seatZ,k>0?Math.PI:0])
    }
    add(x,studyY+.93,z,1.84,.3,.07,oak)
    add(x,studyY+1.12,z,1.55,.08,.13,LANTERN)
  }
  for(const x of [-28.7,-20.1,-16,-12.6]){
    carrel(x,4.25)
    carrel(x,16.45)
  }
  for(let z=23;z<68;z+=5){
    carrel(-29,z)
    carrel(-23.9,z)
  }
  for(const [x,z] of [[-14,7.5],[-20,11],[-25,15],[-26.5,23],[-26.5,33],
    [-26.5,43],[-26.5,53],[-26.5,63]]){
    add(x,soffit-.22,z,.044,.44,.044,iron)
    add(x,soffit-.5,z,1.64,.12,.46,LANTERN)
    studyLights.push([x,soffit-.62,z])
  }
  const live=obstacles.concat(leaves.flatMap(p=>p.track))
  const reviewed=obstacles.concat(sides.map(s=>[s*1.3,0,hinge+.65,.09,2.85,1.3]))
  let floor,ground,origin,last=0
  // Use the final host floor as the eye datum. The block owns the
  // mounted point and retires it with its other street anchors.
  const relief={id:'ucla-powell-owl',x:cx,z:cz-.17,radius:1.54,
    view:[cx,cz-8.4],get viewBase(){return floor},
    edgeAt(dx,dz){
      if(dz> -1||Math.abs(dx)>3.4)return Infinity
      return Math.hypot(dx,dz)
    }}
  const cut=i=>edges.includes(i)
  function sync(p){
    const a=p.s*p.angle,x=p.s*(1.3-.65*Math.cos(a)),z=hinge+.65*Math.sin(p.angle)
    // Ten adjacent short sections follow the rotating panel for M.
    const c=Math.cos(a),s=Math.sin(a)
    p.track.forEach((row,i)=>{
      const d=(i-4.5)*.13
      row[0]=x+c*d;row[2]=z-s*d
      row[3]=.13*c+.09*Math.abs(s);row[5]=.13*Math.abs(s)+.09*c
    })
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
  return {id,art:relief,door,plans,entryId:id+'-court',approach:14,pitch:-.11,paved,
    wall(){},roof(){return null},tickEntry:move,splitContact:cut,streetEdges:new Set(edges),
    components:[{id:'north-glass',glass:true,lightSource:false},...lights.concat(studyLights).map((position,n)=>({
      id:'pendant-'+n,glass:false,lightSource:true,light:{position,kind:'pendant',
        floorId:n===1||n>=lights.length?'1':'2',control:'always',color:'#ffe1ae',groupId:id}}))],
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
      const x=X-cx,z=Z-cz,feet=height+ground(door.x,door.z)-floor
      if(z<hinge)return
      const y=surface(x,z,feet)
      if(y==null||feet<y-.5||feet>y+2.6)return
      const p=y>4.15||y>=4&&z>=19?second:first
      const q=locate(p,x,z)
      if(q)return {name,plans,id:p.id,x,z,room:q.name||'Main staircase',planAngle:0,obstacles:live,outline:true,
        reviewObstacles:()=>leaves.every(p=>p.hit&&p.group)?reviewed:live}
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
        p.hit=null
        sync(p)
        p.hit=store.add(solid(ox+p.x,oz+p.z,.65,.045,p.a,y,y+2.85,'smooth',{noGrip:true,sweepRadius:2}))
      }
    },
    drawElevation(b,{i,box,T,parent,top}){
      if(i===facade){
        const y=floor??b.base+1.04,[west]=rim[i],[east]=rim[(i+1)%rim.length]
        const panel=(l,r,lo,hi,col)=>box(cx+(l+r)/2,(lo+hi)/2,cz+northZ,r-l,hi-lo,.2,0,col)
        panel(west,east,y-12,y+studyY,terra)
        panel(west,-31,y+studyY,y+soffit,buff)
        panel(-10,east,y+studyY,y+soffit,buff)
        panel(west,east,y+soffit,top,terra)
        // Preserve the rhythm of the wing above the six transparent bays.
        for(const x of [-29,-26.4,-23.8,-18,-15.4,-12.8]){
          box(cx+x,y+H+5.55,cz+northZ-.16,2.1,5.2,.12,0,'#786556')
          for(const t of [-1,0,1])box(cx+x+t*.59,y+H+5.55,cz+northZ-.25,.07,5.2,.06,0,gold)
        }
        return true
      }
      if(!cut(i))return false
      if(i!==edges[0])return true
      const y=floor??b.base+1.04
      b.doors.push({...door,y})
      box(cx+(left+right)/2,(y+H+top)/2,cz+.11,right-left,top-y-H,.22,0,terra)
      box(cx+(left+right)/2,y-6,cz+.11,right-left,12,.22,0,terra)
      for(const [x,h,z,w,t,d,a,c] of boxes)box(cx+x,y+h,cz+z,w,t,d,a,c)
      if(ground){
        bindVisitSlab(ground,parent,[cx,cz,1,0],[[-6,6,-16,0],[-9,9,-22,-16]])
        bindVisitSlab(ground,parent,[cx,cz,1,0],[[-31,-10,-19,-northZ],[-31,-22,-69,-19]])
        bindVisitSlab(ground,parent,[cx,cz,1,0],[[-10,-6,-9,-6]])
        box(cx,y-.85,cz-1,12,1.7,2,0,terra)
        for(let n=0;n<8;n++)for(let k=0;k<6;k++){
          const x=-5+2*k,z=-2-n*.5,h=stairs(x,z)
          box(cx+x,h-.85,cz+z-.25,2,1.7,.5,0,n%2?terra:'#ae6249')
          box(cx+x,h-.042,cz+z-.503,1.99,.074,.022,0,stone)
        }
      }
      const root=new T.Group()
      root.position.set(cx,y,cz);parent.add(root)
      carvePowell(T,root)
      const cube=new T.BoxGeometry(),wood=new T.MeshStandardMaterial({color:oak})
      const trim=new T.MeshStandardMaterial({color:buff})
      const glass=new T.MeshStandardMaterial({color:0xa8c9cf,transparent:true,opacity:.27,depthWrite:false,roughness:.21})
      function mesh(group,x,h,z,w,t,d,material){
        const m=new T.Mesh(cube,material)
        m.position.set(x,h,z);m.scale.set(w,t,d);group.add(m)
        m.userData.glass=material===glass;m.userData.lightSource=false
        return m
      }
      for(const [x,h,z,w,t] of windows)mesh(root,x,h,z,w,t,.035,glass)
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
      if(origin)for(const [x,z,a] of studySeats)addBench(parent,new T.Matrix4().makeRotationY(a)
        .scale(new T.Vector3(1.45/2.78,1,1)).setPosition(cx+x,y+studyY,cz+z),origin)
      for(const n of [0,2,3,5,7]){
        const l=new T.PointLight(0xffeac9,16,10,2)
        l.position.set(...studyLights[n]);l.userData.lightSource=true;root.add(l)
      }
      for(const n of [0,1,2,3,5,9]){
        const l=new T.PointLight(0xffdfad,n===0?54:21,n===0?13:9,2)
        l.position.set(...lights[n]);l.userData.lightSource=true;root.add(l)
      }
      return true
    }}
}

// Powell's north portal, seen from Dickson Plaza. Original shallow relief
// study in the existing archivolt. Dimensions are proportional estimates.
// https://static.library.ucla.edu/craftassetsprod/documents/PowellArchitecture.pdf p2
// https://wp.dailybruin.com/images/2022/05/Copy-of-MK3_2008-1-1024x683.jpg
export function carvePowell(T,root,preview=false){
  // The design occupies a 640 by 320 semicircle. Layered raised fields
  // and incised strokes become an actual lit, textured stone surface.
  const field=document.createElement('canvas')
  field.width=640;field.height=320
  const c=field.getContext('2d')
  c.lineCap=c.lineJoin='round'
  const tone=n=>'rgb('+n+','+n+','+n+')'
  function line(path,t,w){
    c.strokeStyle=tone(t);c.lineWidth=w;c.stroke(new Path2D(path))
  }
  function cut(path,t){
    c.fillStyle=tone(t);c.fill(new Path2D(path));line(path,66,2.6)
  }
  function ring(x,y,r,b,n){
    c.beginPath();c.ellipse(x,y,r,b,0,0,Math.PI*2)
    c.fillStyle=tone(n);c.fill();c.strokeStyle=tone(70);c.lineWidth=2;c.stroke()
  }
  c.fillStyle=tone(95);c.fillRect(0,0,640,320)
  // Rope moulding, voussoirs and a smaller arch around the owl.
  for(const r of [305,243,180,80]){
    c.beginPath();c.arc(320,320,r,Math.PI,2*Math.PI)
    c.strokeStyle=tone(72);c.lineWidth=4;c.stroke()
  }
  for(let i=0;i<58;i++){
    const a=(i+.5)*Math.PI/58
    c.save();c.translate(320-300*Math.cos(a),320-300*Math.sin(a));c.rotate(a)
    line('M-6 6Q-2 -6 7 -7',158,5);c.restore()
  }
  c.beginPath();c.arc(320,142,69,Math.PI,2*Math.PI)
  c.strokeStyle=tone(169);c.lineWidth=14;c.stroke()
  for(let i=0;i<17;i++){
    c.save();c.translate(320,142);c.rotate(Math.PI*i/16)
    line('M-55 0Q-38 -5 -18 0',170,5)
    line('M-75 0L-63 4',87,3);c.restore()
  }
  ring(320,142,21,20,204)
  cut('M243 141H397V162H243Z',164)
  cut('M236 300H404V319H236Z',156)
  cut('M283 285H357L363 300H277Z',191)
  for(const side of [-1,1]){
    c.save()
    if(side===1){c.translate(640,0);c.scale(-1,1)}
    for(let i=0;i<8;i++)line('M'+(253+i*8)+' 161v-8',77,3)
    cut('M242 156H262V299H242Z',155)
    for(let j=0;j<18;j++){
      c.save();c.translate(252,170+7*j)
      line('M-8 -3L0 2L8 -3',201,3);c.restore()
    }
    cut('M234 140H270L262 161H242Z',182)
    ring(252,147,8,6,126)
    // Two kneeling readers with different attributes and robe hems.
    cut('M26 307Q40 254 68 205Q104 111 146 123Q180 128 160 192L169 225Q213 247 201 298Q179 319 92 308L52 315Z',141)
    cut('M57 303Q47 272 74 236L128 248L134 274L91 280L85 310Z',163)
    cut(side<0?'M113 246Q196 235 189 296Q177 313 113 298Q93 288 113 246Z':
      'M100 243Q169 179 182 240L205 303L164 309L148 274L100 265Z',180)
    for(let j=0;j<5;j++){
      c.save();c.translate(j*6,j*3)
      line('M67 248Q78 218 121 198',87,2)
      line('M81 188Q95 158 129 165',110,2)
      line(side<0?'M112 258Q99 276 107 292':'M130 237Q147 254 171 256',98,2)
      c.restore()
    }
    cut('M135 134L148 106Q154 79 191 91Q219 98 208 126L214 139L206 140L199 155L182 149L166 161Z',186)
    cut('M132 129Q137 80 175 86Q198 82 210 108Q168 100 163 139Z',158)
    for(let j=0;j<4;j++){
      c.save();c.translate(j*6,0);line('M140 125Q143 102 167 94',97,2);c.restore()
    }
    line('M191 119L201 125M198 143L204 144M183 144L175 132',65,3)
    cut('M123 156Q153 150 151 202L206 191L239 181Q245 194 215 204Q158 232 129 224Q109 199 123 156Z',197)
    line('M199 193L203 207M205 196L226 191',88,2)
    if(side<0){
      cut('M178 170Q205 176 235 160L221 182H193Z',195)
      cut('M227 159Q220 152 230 138Q238 153 227 159Z',206)
    }else{
      cut('M180 181L222 153L238 170L195 191Z',171)
      line('M190 180L225 158',226,4)
    }
    c.restore()
  }
  ring(320,227,33,58,171)
  for(let j=0;j<10;j++)for(let i=-2;i<=2;i++){
    if(j>7&&Math.abs(i)===2)continue
    c.save();c.translate(320+i*9,204+j*7);line('M-4 0Q0 7 4 0',106,2);c.restore()
  }
  cut('M293 198L294 169L320 178L346 169L347 198Q320 218 293 198Z',178)
  for(const s of [-1,1]){
    ring(320+s*13,191,10,10,224);ring(320+s*13,191,4,4,32)
    ring(320+s*12,265,10,18,190)
    for(let i=-1;i<=1;i++)line('M'+(320+s*12+i*5)+' 278v9',225,3)
  }
  cut('M315 196L320 207L325 196Z',222)
  // Sample a half disc radially so the perimeter follows the masonry.
  const pixels=c.getImageData(0,0,640,320).data
  const pos=[],colors=[],index=[],steps=256
  for(let i=0;i<=128;i++)for(let j=0;j<=steps;j++){
    const r=1.54*i/128,t=j*Math.PI/steps,x=r*Math.cos(t),h=r*Math.sin(t)
    const u=Math.max(0,Math.min(639,Math.floor(320-x*320/1.54)))
    const v=Math.max(0,Math.min(319,Math.floor(320-h*320/1.54)))
    const value=pixels[(u+640*v)*4]/255
    const grain=Math.sin(193*u+97*v)*Math.cos(37*u-71*v)
    const depth=.118+value*.082+grain*.001
    pos.push(x,4.8+h,-depth)
    const light=.72+.42*value+grain*.043
    colors.push(.76*light,.55*light,.36*light)
    if(i&&j){
      const k=i*(steps+1)+j,a=k-steps-2
      index.push(a,k,k-1)
      if(i>1)index.push(a,a+1,k)
    }
  }
  // Return the rim to the existing wall. Keep stone clear of the
  // glazed transom and the inner radius of the portal.
  function skirt(a,b){
    const i=pos.length/3
    for(const k of [a,b]){
      pos.push(pos[k*3],pos[k*3+1],.006)
      colors.push(.42,.28,.18)
    }
    index.push(a,i,b,b,i,i+1)
  }
  const stride=steps+1,base=128*stride
  for(let j=0;j<steps;j++)skirt(base+j,base+j+1)
  for(let i=0;i<128;i++){
    const k=i*stride
    skirt(k,k+stride);skirt(k+stride+steps,k+steps)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(index);geo.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.93})
  const sculpture=new T.Mesh(geo,mat)
  sculpture.userData={artId:'ucla-powell-owl',glass:false,lightSource:false}
  root.add(sculpture)
  if(preview)return
  root.addEventListener('removed',function retire(){
    root.removeEventListener('removed',retire);geo.dispose();mat.dispose()
  })
}
