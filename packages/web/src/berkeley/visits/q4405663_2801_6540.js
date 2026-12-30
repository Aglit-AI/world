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
// above the foyer. Rise and current fit-out estimated. Partial floor coverage.
// Ground circulation inferred from UCLA directions, section and stacks guide.
// The sloped south hall is fitted between the southeast wing and terrain.
import {installLifts} from '../libraryLifts.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'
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
    height:22.25,colour:terra,tile:'#9b4b37',unknown:false})
  // UCLA Dickson Plaza aerial and MRY planting plan (p106).
  // Keep the east-west walk and the paired stair approaches unobstructed.
  for(const side of sides)for(const [x,z,height] of [[14,-2,11.8],[27,-2.3,13.5],
    ...Array.from({length:16},(_,j)=>[8.7+j*1.51,-.52,.72+.16*Math.cos(j)])]){
    const a=cx+side*x,d=cz+z
    const cell=data.cells.get(Math.floor(a/128)+','+Math.floor(d/128))
    if(!cell?.trees||cell.trees.some(([u,v])=>Math.hypot(u-a,v-d)<(height>2?3.6:1.25)))continue
    cell.trees.push([a,d,'garden',{kind:height>2?'tree_round_a':'shrub',height}])
  }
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
    revision:5,partial:true,estimated:true,rooms:[],doors:[],features:[],windows:[],
    obstacles,footprints:[],furniture:[],source:'https://www.usmodernist.org/AJ/A-1997-03.pdf#page=58'}))
  const [first,second]=plans
  function room(p,key,label,x,z,w,d,kind='hall'){
    p.rooms.push({id:key,name:label,x,z,w,d,kind,estimated:true})
  }
  room(first,'foyer','Entrance foyer',-6,0,12,12)
  room(first,'rise','Main staircase',-2.4,12,4.8,4,'stairs')
  room(first,'turn','',-9,16,18,3,'stairs')
  room(second,'landing','Upper landing',-2.4,16,4.8,6)
  room(second,'reading','Powell Main Reading Room',-29,2,58,14,'room')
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
    if(s>0){
      block(first,6,0,1.36,.24,soffit,2.28,buff)
      block(first,6,0,5.65,.24,soffit,.7,buff)
      block(first,6,4.94,10.5,.24,soffit-4.94,3,buff)
      block(null,6,4.94,7.5,.24,soffit-4.94,3,buff)
    }else {
      block(first,-6,0,1.36,.24,soffit,2.28,buff)
      block(first,-6,0,5.65,.24,soffit,.7,buff)
      block(first,-6,4.94,10.5,.24,soffit-4.94,3,buff)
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
    for(const z of [24.75,33.25])block(second,s*7,H,z,.2,13.7,5.5,terra)
    block(null,s*7,H+3.45,29,.2,10.25,3,terra)
    second.doors.push([s*7,29,0,3])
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
  block(first,-10,studyY,15.34,.2,clear,7.32,buff)
  block(first,-31,studyY,(northZ+.1+69)/2,.2,clear,68.9-northZ,buff)
  block(first,-28.65,studyY,19,4.5,clear,.2,buff)
  block(first,-16.85,studyY,19,13.5,clear,.2,buff)
  block(null,-25,studyY+3.1,19,2.8,clear-3.1,.2,oak)
  // The six west room openings are cut by openings() below.
  block(first,-26.5,studyY,69,8.8,clear,.2,buff)
  for(const x of [-13,-16.5,-22,-25.5])for(const z of [9.8,13.4]){
    block(first,x,studyY,z,.4,clear,.4,stone)
    add(x,studyY+.14,z,.58,.28,.58,oak)
    add(x,soffit-.14,z,.58,.28,.58,buff)
  }
  // One run of actual clear panes through the north wing's street wall.
  // The unmodified parent wall remains the continuous contact at the glass.
  const courtCenters=[-29,-26.4,-23.8,-18,-15.4,-12.8]
  const windows=[]
  if(facade>=0){
    block(first,-20.5,studyY,northZ,21,clear,.2,null)
    let last=-31
    for(const x of courtCenters){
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
  for(const side of sides)block(second,side*4.25,H,36,5.5,13.7,.2,terra)
  block(null,0,H+3.45,36,3,10.25,.2,terra)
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
  // MRY plan p106 (1997), north at right. Register the two long wings
  // to the foyer and the east and west carrel aisles. The six present
  // rooms are placed by the first floor hall. Fit-out is approximate.
  // https://calendar.library.ucla.edu/reserve/powellstudyrooms
  // https://www.library.ucla.edu/visit/locations/powell-library/
  const W=(p,x,z,w,d)=>block(p,x,p===first?studyY:H,z,w,p===first?clear:5.25,d,buff)
  function openings(p,x,z,end,gaps){
    let a=z
    for(const [b,w] of gaps){
      W(p,x,(a+b-w/2)/2,.18,b-w/2-a)
      p.doors.push([x,b,0,w])
      block(null,x,(p===first?studyY:H)+3,b,.18,(p===first?clear:5.25)-3,w,oak)
      a=b+w/2
    }
    W(p,x,(a+end)/2,.18,end-a)
  }
  const groupDoors=Array.from({length:6},(_,j)=>[25.5+5*j,1.8])
  openings(first,-22,19.1,68.9,[...groupDoors,[54.7,2.1]])
  deck(-19.75,38,4.5,30,studyY,'#a47b59')
  W(first,-17.5,38,.2,30)
  for(let j=0;j<=6;j++)W(first,-19.75,23+j*5,4.5,.18)
  groupDoors.forEach(([z],j)=>{
    room(first,'group-'+j,'Group Study Room '+(j+1),-22,z-2.5,4.5,5,'room')
    carrel(-19.55,z)
    add(-17.63,studyY+1.56,z,.095,1.17,2.05,iron)
    add(-17.69,studyY+1.56,z,.035,1.05,1.93,'#496271')
    add(-19.8,soffit-.14,z,1.48,.09,.48,LANTERN)
  })
  // A second rise leaves the vestibule between the columns. Hand the
  // east wing back to the same datum as the existing west study floor.
  room(first,'east-rise','East foyer stairs',6,6,4,3,'stairs')
  room(first,'east-reading','East reading area',10,2,21,17,'room')
  room(first,'east-walk','East gallery',18.5,19,12.5,19)
  room(first,'east-lab','CLICC Lab · Powell 145',18.5,38,12.5,31,'room')
  room(first,'lending','Book stacks',-17.5,23,36,27,'room')
  first.doors.push([6,7.5,0,3],[10,7.5,0,3],[23,19,2.8,0],[23,38,2.8,0])
  flight(8,7.5,4,3,0,studyY,'x',1,10)
  for(const z of [5.9,9.1])block(first,8,0,z,3.8,soffit,.2,buff)
  deck(20.5,10.5,21,17,studyY,'#b98e6a')
  deck(24.75,44,12.5,50,studyY,'#ae8864')
  deck(.5,36.5,36,27,studyY,'#a68460')
  W(first,20.5,2,21,.18)
  W(first,31,35.5,.2,67)
  W(first,10,4,.18,4)
  W(first,10,15.34,.18,7.32)
  W(first,15.8,19,11.6,.2)
  W(first,27.7,19,6.6,.2)
  W(first,20.05,38,3.1,.18)
  W(first,27.7,38,6.6,.18)
  W(first,24.75,69,12.5,.2)
  openings(first,18.5,19,69,[[33,3]])
  W(first,.5,23,36,.2)
  W(first,.5,50,36,.2)
  for(const x of [-14,-10.6,-7.2,-3.8,3.8,7.2,10.6,14])for(const z of [28,42.5]){
    block(first,x,studyY,z,.74,2.05,6,oak,'furniture')
    for(let k=0;k<5;k++)for(let n=0;n<4;n++)
      add(x,studyY+.24+k*.38,z-2.25+n*1.5,.8,.31,1.42,[iron,terra,'#596859','#805043'][(n+k)%4])
  }
  for(const x of [13,18,23,28])for(const z of [4.6,14.5])carrel(x,z)
  for(const x of [21.2,28.4])for(let z=42;z<68;z+=5){
    carrel(x,z)
    add(x,studyY+1.36,z,.96,.55,.1,iron)
  }
  // Only cap spans which aren't already covered by an upper deck.
  for(const [x,z,w,d] of [[30,9,2,14],[14,17.5,8,3],[-19.75,20,4.5,6],
    [0,22.5,36,1],[0,46.5,17,7],[-19.75,48,4.5,10]])
    block(null,x,soffit,z,w,.26,d,buff)

  // Rotunda openings from the second-floor plate. The published UCLA
  // guide distinguishes the north Main Reading Room and the smaller
  // Rose Gilbert Reading Room beyond the rotunda.
  for(const side of sides){
    const a=side<0?-18:7
    room(second,'side'+side,side<0?'Circulation Desk':'Consultation room',a,23,11,12,'room')
    deck(side*12.5,29,11,12,H,'#b0835e')
    for(const z of [23,35])W(second,side*12.5,z,11,.19)
    openings(second,side*18,16,69,[[29,2.8],[39,2.8]])
    if(side<0){
      room(second,'238','Powell 238',-31,16,13,29,'room')
      room(second,'west-stacks','West stacks',-31,45,13,24,'room')
    }else {
      room(second,'east-stacks','East stacks',18,16,13,29,'room')
      room(second,'media','Media Lab · Powell 270',18,45,13,24,'room')
      W(second,19.25,45,2.5,.18)
      W(second,27,45,8,.18)
      second.doors.push([21.75,45,2.5,0])
      for(const z of [50,55,60,65])for(const x of [23,25,27]){
        add(x,H+1.13,z,.083,.66,.12,iron)
        add(x,H+1.47,z,1.06,.66,.12,iron)
        add(x,H+1.47,z-.068,.98,.58,.018,'#516c78')
      }
    }
    if(side>0)deck(side*24.5,42.5,13,53,H,'#c09a72')
    W(second,side*31,42.5,.2,53)
    W(second,side*24.5,69,13,.18)
    W(second,side*30,16,2,.2)
    if(side>0)block(null,side*24.5,H+5.25,42.5,13,.2,53,buff)
    block(null,side*12.5,H+5.25,29,11,.2,12,buff)
    for(const z of [20,25,34,45,50,55,60,65]){
      if(z===45)continue
      desk(side*25,z,5.4)
      add(side*25,H+5,z,1.6,.13,.55,LANTERN)
    }
    if(side<0){
      block(second,-12,H,26.3,5.3,1.02,1.1,oak,'furniture')
      add(-12,H+1.08,26.3,5.5,.13,1.2,stone)
      for(const x of [-13.5,-11])add(x,H+1.44,26.3,.72,.5,.15,iron)
    }else desk(12,26,3.2)
    W(second,side*12.5,36,11,.2)
    W(second,side*12.5,42,11,.2)
    room(second,'south'+side,'',a,36,11,6)
    deck(side*12.5,39,11,6,H)
    block(null,side*12.5,H+5.25,39,11,.2,6,buff)
    openings(second,side*7,36,45,[[39,2.8]])
  }
  room(second,'gilbert','Rose Gilbert Reading Room',-7,36,14,9,'room')
  second.doors.push([0,36,3,0])
  deck(0,40.5,14,9,H,'#ae8563')
  W(second,0,45,14,.19)
  block(null,0,H+5.25,40.5,14,.2,9,buff)
  for(const x of [-4,4])desk(x,42.4,3.4)
  for(const z of [37.8,42])add(0,H+5,z,2,.16,1.1,LANTERN)
  // UCLA Cluster 71 directions (2026, North entrance): pass the group
  // rooms, turn left for the elevator, then 238 or 330. Door centres,
  // shaft offset and 330 dimensions inferred from the end of this bay.
  // https://guides.library.ucla.edu/cluster-71/visit
  const lx=-20.2,lz=56.3,thirdY=H+5.51
  const third={building:id,id:'3',floorLabel:'3',y:thirdY,revision:5,partial:true,
    estimated:true,rooms:[],doors:[],features:[],footprints:[],windows:[],furniture:[],obstacles,
    source:'https://guides.library.ucla.edu/cluster-71/visit'}
  plans.push(third)
  // North datum is the foyer between two levels. The fall 2026 UCLA
  // directions place the south entrance in the east wing opposite the dock.
  // https://guides.library.ucla.edu/cluster-71/visit
  // https://guides.library.ucla.edu/universitystudies/books
  // https://bruinlife.com/guide-to-elevators-on-campus/
  const low=-2.32,head=studyY-.26-low
  const lower={...first,id:'G',floorLabel:'G',y:low,rooms:[],doors:[],features:[],
    windows:[],footprints:[],furniture:[],source:'https://guides.library.ucla.edu/cluster-71/visit'}
  plans.unshift(lower)
  const south=rim.findIndex(([x,z],n)=>{
    const [u,v]=rim[(n+1)%rim.length]
    return Math.min(z,v)>75&&Math.min(x,u)>16&&Math.min(x,u)<20&&Math.max(x,u)>32
  })
  const sx=25,sz=south<0?76.4:(()=>{
    const [x,z]=rim[south],[u,v]=rim[(south+1)%rim.length]
    return z+(v-z)*(sx-x)/(u-x)
  })()
  const rear=(x,z)=>low+(ground(cx+x,cz+sz+1)-floor-low)*Math.max(0,Math.min(1,(z-66)/(sz-65)))
  const lowWall=(x,z,w,d)=>block(lower,x,low,z,w,head,d,buff)
  const platforms=[]
  for(const sign of sides){
    const side=sign<0?'West':'East',stair=id+'-down-'+side
    // Short descent under the carrels. At the low landing 3.5 m
    // separates the tread from the underside of the study deck.
    room(lower,stair,side+' stairs',sign<0?-10:6,2.5,4,2.8,'stairs')
    flight(sign*8,3.9,4,2.8,low,-low,'x',-sign,14)
    for(const z of [2.4,5.4])block(first,sign*8,low,z,4,soffit-low,.2,stone)
    block(null,sign*8,soffit,3.9,4,.26,2.8,buff)
    for(const p of [lower,first]){
      const upper=p===first,x=sign*(upper?6:10)
      p.features.push({id:stair,connectionId:stair,kind:'stairs',name:side+' stairs',x,z:3.9,to:[upper?'G':'1']})
      p.doors.push([x,3.9,0,2.8])
    }
    // Foyer platforms move independently of the full-height west car.
    const x=sign*8,z=10.44
    const pl={x,z,sign,y:0,target:0,aboard:false}
    platforms.push(pl)
    room(first,'platform-'+side,side+' platform lift',sign<0?-10:6,9.2,4,2.48)
    first.doors.push([sign*6,z,0,2.48],[sign*10,z,0,2.48])
    first.features.push({id:'platform-'+side,kind:'ramp',name:side+' platform lift',x,z,to:[]})
    decks.push({x,z,w:4,d:2.48,y:studyY,low:-.15,height:()=>pl.y,platform:pl})
    block(first,x,0,11.77,4,soffit,.18,buff)
    for(const v of [9.24,11.64])add(x,1.17,v,4,.08,.08,gold)
    const wing=sign<0?-31:10
    room(lower,'north-'+side,side+' study area',wing,2,21,21,'room')
    deck(sign*20.5,12.5,21,21,low,'#ab8866')
    lowWall(sign*20.5,2,21,.2)
    lowWall(sign*10,2.25,.2,.5)
    lowWall(sign*10,14.15,.2,17.7)
    lowWall(sign*31,sign<0?35.5:34,.2,sign<0?67:64)
    lowWall(sign*13.75,23,7.5,.18)
    lower.doors.push([sign*24.25,23,13.5,0])
    for(const u of [15,21,27])for(const v of [9,16]){
      const a=sign*u
      block(lower,a,low,v,3.35,.82,1.2,oak,'furniture')
      add(a,low+.84,v,3.4,.07,1.23,'#b79463')
      for(const t of sides)block(lower,a,low,v+t*1.13,2.4,.45,.48,stone,'furniture')
      add(a,studyY-.36,v,2,.14,.43,LANTERN)
    }
    block(null,sign*13.75,studyY-.26,21,7.5,.26,4,stone)
  }
  room(lower,'oversize','Oversize books',-17.5,23,35,7,'room')
  room(lower,'qc-z','Stacks · QC–Z',-17.5,30,35,15,'room')
  room(lower,'south-study','South study area',-17.5,45,35,7,'room')
  room(lower,'sw','West elevator lobby',-31,23,13.5,37)
  room(lower,'se','Exhibit gallery',17.5,23,13.5,37)
  room(lower,'workroom','Book processing',-31,60,13.5,9,'room')
  room(lower,'entry','South entrance hall',19,60,12,sz-60)
  deck(0,37.5,35,29,low,stone)
  deck(-24.25,46,13.5,46,low,stone)
  deck(24.25,41.5,13.5,37,low,stone)
  deck(sx,63,12,6,low,stone)
  lowWall(0,23,35,.2)
  lowWall(0,52,35,.2)
  block(null,0,studyY-.26,51,35,.26,2,stone)
  block(null,-19.75,studyY-.26,64.15,4.5,.26,9.7,stone)
  block(null,18,studyY-.26,55,1,.26,10,stone)
  for(const sign of sides){
    lowWall(sign*17.5,56,.2,8)
    lower.doors.push([sign*17.5,48.5,0,7])
    for(const z of [26.5,33,40.5]){
      for(const dx of [3,6.2,9.4,12.6,15.8]){
        const x=dx*sign
        block(lower,x,low,z,.74,2.13,4.5,'#904732','furniture')
        for(let n=0;n<5;n++){
          add(x,low+.27+n*.39,z,.79,.31,4.36,['#754034','#43605a','#775c49','#594759','#a07149'][(n+Math.round(dx))%5])
          add(x,low+.11+n*.39,z,.85,.04,4.5,iron)
        }
        add(x,low+1.65,z+2.26,.52,.3,.06,buff)
      }
      add(sign*8,studyY-.36,z,14,.14,.29,LANTERN)
    }
    for(const x of [5,12])block(lower,x*sign,low,46.7,3.6,.83,1.24,oak,'furniture')
  }
  lowWall(-17.5,64.5,.2,9)
  lowWall(-24.25,69,13.5,.18)
  lowWall(-28.7,60,4.6,.18)
  lowWall(-20.8,60,6.6,.18)
  lower.doors.push([-25.25,60,2.3,0])
  for(const x of [-28,-21]){
    block(lower,x,low,65,3.5,.89,1.4,oak,'furniture')
    add(x,low+.96,65,3.6,.14,1.48,stone)
  }
  // Tall stacks end before the west turn to the lift. Exhibition case
  // at the east end of the cross aisle and glazed sidelights at the turn.
  block(lower,14,low,50.8,4.6,1.04,.88,oak,'furniture')
  windows.push([14,low+1.44,51.21,4.54,.8],[14,low+1.44,50.39,4.54,.8])
  add(14,low+1.88,50.8,4.6,.08,.9,gold)
  for(let i=0;i<4;i++)add(12.5+i,low+1.14,50.8,.67,.14,.44,i%2?terra:iron)
  for(const s of sides){
    const x=sx+s*3.74
    block(lower,x,low,60,4.52,head,.12,null)
    windows.push([x,low+head/2,60,4.52,head])
    for(const u of [-2.22,0,2.22])add(x+u,low+head/2,60,.09,head,.14,iron)
    for(const y of [.12,1.15,head-.09])add(x,low+y,60,4.52,.12,.16,gold)
  }
  lowWall(18.25,60,1.5,.15)
  lowWall(19,63,.18,6)
  lower.doors.push([sx,60,3,0],[sx,sz,3,0])
  lower.features.push({id:'south',kind:'exit',name:'South entrance',x:sx,z:sz,publicEntry:true,outdoors:true,to:[]})
  const run=sz-65
  decks.push({x:sx,z:66+run/2,w:12,d:run,y:0,low:-10,height:rear,rear:true})
  // Sample the grade after terrain installation. Only the short
  // threshold reaches outdoors. The remaining run is inside the east hall.
  function backHall(box,y){
    for(let n=0;n<32;n++){
      const z=66+run*(n+.5)/32,h=rear(sx,z)
      box(cx+sx,y+h-.11,cz+z,12,.22,run/32+.007,0,n%2?stone:buff)
      for(const s of sides)box(cx+sx+s*5.94,y+h+.54,cz+z,.11,1.08,run/32+.007,0,oak)
    }
  }
  for(const s of sides)block(lower,sx+s*6,-9,(66+sz)/2,.2,16,sz-66,buff)
  block(null,sx,7,(69+sz)/2,12,.22,sz-69,buff)
  for(const z of [31,42,55,64])for(const s of sides)add(s*25,studyY-.39,z,2,.12,.48,LANTERN)
  const liftId='powell-west-lift'
  for(const p of plans){
    p.features.push({id:liftId,x:lx,z:lz,name:'West elevator',kind:'lift',liftDir:-1,
      shaftClear:true,to:plans.filter(f=>f!==p).map(f=>f.id)})
    p.doors.push([lx,lz,1.56,0])
    p.footprints.push({kind:'partition',points:[[lx-1.5,lz],[lx-1.5,lz+2.55],[lx+1.5,lz+2.55],[lx+1.5,lz]]})
  }
  room(first,'lift-lobby','Elevator lobby',-22,53,4,6.3)
  deck(-20,54.65,4,3.3,studyY)
  W(first,-18,56.15,.18,6.3)
  W(first,-20,59.3,4,.18)
  room(third,'330','Powell 330',-31,16,13,29,'room')
  room(third,'west-landing','West elevator lobby',-31,45,13,24)
  // Share both holes with the visible landings and solid decks.
  function pierced(y){
    for(const [l,r,a,b] of [[y===thirdY?-27.9:-31,-18,16,lz],[y===thirdY?-27.9:-31,-18,lz+2.55,69],
      [y===thirdY?-27.9:-31,lx-1.5,lz,lz+2.55],[lx+1.5,-18,lz,lz+2.55]])
      deck((l+r)/2,(a+b)/2,r-l,b-a,y,'#bc9167')
  }
  pierced(H);pierced(thirdY)
  deck(-29.45,32,3.1,32,thirdY,stone)
  deck(-29.45,64.5,3.1,9,thirdY,stone)
  // The guide also mentions the staircase from 238 to 330. The exact
  // run and the northern exit of the stair are inferred.
  flight(-29.45,54,3.1,12,H,thirdY-H,'z',-1,31)
  block(second,-27.87,H,54,.14,thirdY-H+1.04,12,stone)
  block(third,-29.45,thirdY,60,3.1,1.04,.17,stone)
  for(const p of [second,third]){
    p.features.push({id:'330-stair',connectionId:id+'-330',kind:'stairs',name:'Classroom stair',
      x:-29.45,z:p===second?60:48,to:[p===second?'3':'2']})
    p.doors.push([-29.45,p===second?60:48,3,0])
  }

  for(const x of [-31,-18])block(third,x,thirdY,42.5,.2,4.35,53,buff)
  for(const z of [16,69])block(third,-24.5,thirdY,z,13,4.35,.2,buff)
  block(null,-24.5,thirdY+4.35,42.5,13,.22,53,buff)
  for(const [p,h] of [[second,H],[third,thirdY]]){
    for(const [x,w] of [[-26.85,8.3],[-19.15,2.3]])block(p,x,h,45,w,p===third?4.35:5.25,.16,oak)
    p.doors.push([-21.5,45,2.4,0])
  }
  for(const z of [23,28,33,38]){
    block(third,-25.5,thirdY,z,7.6,.79,1.05,null,'furniture')
    add(-25.5,thirdY+.73,z,7.6,.12,1.05,oak)
    for(const x of [-28.9,-22.1])add(x,thirdY+.35,z,.18,.7,.89,iron)
    add(-25,thirdY+4.07,z,4,.1,.4,LANTERN)
  }
  add(-24,thirdY+2.15,19.14,5.8,2.6,.12,iron)
  let lift,car
  function mountLift({T,parent,box,solid,store},ox,oz,base){
    const root=new T.Group()
    root.position.set(cx,floor,cz);parent.add(root)
    const paint=(x,y,z,w,h,d,col)=>box(cx+x,floor+y,cz+z,w,h,d,0,col)
    const contact=(x,z,w,d,lo,hi)=>store.add(solid(ox+x,oz+z,w/2,d/2,0,base+lo,base+hi,'smooth',{noGrip:true}))
    const wall=(x,y,z,w,h,d,col)=>{
      paint(x,y+h/2,z,w,h,d,col)
      contact(x,z,w,d,y,y+h)
    }
    const api=installLifts({fittedJambs:true,G,T,root,base,wall,box:paint,zone(){},
      plans:[lower,{...first,y:studyY},second,third],liftBanks:[{id:liftId,name:'West elevator',xs:[lx],z:lz,
        levels:['1','G','2','3'],dir:-1,singleTrip:lift?.singleTrip()}]})
    api.bind((x,z,d)=>contact(x,z,1.56,d,low-.2,thirdY+3.5))
    lift=api
    const h=api.surface(lx,lz+1.25)??studyY
    car=contact(lx,lz+1.275,2.78,2.55,h-.17,h)
    parent.addEventListener('removed',function detach(){
      parent.removeEventListener('removed',detach)
      if(lift===api){lift=null;car=null}
      api.dispose()
    })
  }
  // UCLA aerial, Dickson Plaza, 2025. The 39 m map height is the
  // pinnacle, not a uniform street wall. The lower octagon belongs to
  // the rotunda. The pitch and offsets below are proportional estimates.
  // https://newsroom.ucla.edu/stories/california-voters-across-parties-agree-uc-research-important-beneficial
  function powellRoof(b,cap,{tri,quad,box}){
    const point=(x,h,z)=>[cx+x,cap+h,cz+z]
    const emit=(x,h,z,w,t,d,a,c)=>box(cx+x,cap+h,cz+z,w,t,d,a,c)
    const surfaces=[]
    function gable(x,z,w,d,h,long){
      const p=(a,t,u)=>long?point(x+a,t,z+u):point(x+u,t,z+a)
      const half=(long?w:d)/2,run=(long?d:w)/2
      for(const sign of sides){
        const a=sign*half
        quad(p(a,0,-run),p(a,0,run),p(0,h,run),p(0,h,-run),sign<0?'#a95036':'#bd6444')
        tri(p(-half,0,sign*run),p(half,0,sign*run),p(0,h,sign*run),terra)
        for(let j=0;j<25;j++){
          const u=sign*run,v=-half+2*half*(j+.5)/25,t=h*(1-Math.abs(v)/half)
          emit(long?x+v:x+u,t-.13,long?z+u:z+v,.24,.25,.24,0,buff)
        }
      }
      surfaces.push((a,v)=>Math.abs(a-x)<=w/2&&Math.abs(v-z)<=d/2?h*(1-Math.abs(long?a-x:v-z)/half):0)
    }
    gable(0,9.4,67,15.8,4.1,false)
    for(const sign of sides)gable(sign*25.6,46.6,14,59,3.8,true)
    function drum(z,r,h,rise,tall){
      const chord=2*r*Math.sin(Math.PI/8),flat=r*Math.cos(Math.PI/8)
      const at=(i,y,d=r)=>point(d*Math.sin(i*Math.PI/4),y,z+d*Math.cos(i*Math.PI/4))
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4,u=Math.sin(a),v=Math.cos(a)
        const face=(t,y,out,w,b,d,c)=>emit(u*(flat+out)+v*t,y,z+v*(flat+out)-u*t,w,b,d,a,c)
        quad(at(i-.5,0),at(i+.5,0),at(i+.5,h),at(i-.5,h),terra)
        tri(at(i-.5,h,r+.23),at(i+.5,h,r+.23),point(0,h+rise,z),i%2?terra:'#b55c3c')
        for(const t of [h-.22,h-4.1])face(0,t,.08,chord+.16,.29,.38,buff)
        const gap=chord*.25
        for(const s of [-1,0,1]){
          face(s*gap,h-2.4,.075,gap*.73,2.27,.12,iron)
          for(let j=0;j<9;j++){
            const t=(j-4)/4.5
            face(s*gap+t*gap*.365,h-1.265+.26*Math.sqrt(1-t*t),.075,gap*.081,.52*Math.sqrt(1-t*t),.12,iron)
          }
          face(s*gap,h-2.36,.16,.055,2.51,.08,gold)
        }
        if(tall)face(0,4,.12,chord,.35,.4,stone)
      }
      surfaces.push((x,d)=>{
        const v=Math.abs(d-z),u=Math.abs(x),q=Math.max(u,v,(u+v)*Math.SQRT1_2)
        return q<=flat+.2?h+rise*(1-q/(flat+.2)):0
      })
    }
    drum(29,7.25,5.25,3.4,false)
    drum(9.4,8.5,10.2,4.15,true)
    emit(0,15.2,9.4,.39,1.8,.39,0,'#5d8374')
    emit(0,16.35,9.4,.12,.78,.12,0,'#456b61')
    return {clipped:true,contactBounds:{underside:cap-.22,top:cap+16.75},height(x,z){
      return cap+Math.max(0,...surfaces.map(f=>f(x-cx,z-cz)))
    }}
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
  const cut=i=>i===south||edges.includes(i)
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
    for(const p of platforms){
      const u=(v.x-origin.x-cx)*p.sign,w=Math.abs(v.z-origin.z-cz-p.z),h=v.y-origin.y-floor
      const near=w<1.23&&u>4&&u<12&&h>-.55&&h<studyY+.65
      if(!near||u<6||u>10){
        p.aboard=false
        if(near)p.target=u<6?0:studyY
      }else if(!p.aboard&&u>7&&u<9&&Math.abs(h-p.y)<.4){
        p.target=p.y<studyY/2?studyY:0
        p.aboard=true
      }
      p.y+=Math.max(-step*.26,Math.min(step*.26,p.target-p.y))
      if(p.mesh)p.mesh.position.y=p.y-.075
      if(p.hit){p.hit.top=origin.y+floor+p.y;p.hit.lo=p.hit.top-.15}
    }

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
    const cabin=lift?.surface(x,z,null,feet)
    if(cabin!=null)return cabin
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
  const paved=(x,z)=>forecourt(x,z)||!!locate(first,x,z)||!!locate(second,x,z)||!!locate(lower,x,z)||(Math.abs(x-sx)<=6&&z>=sz&&z<=sz+1)
  // Dickson Plaza, Powell_Library,_UCLA_(front_view).jpg and
  // Powell_Library_overlooking_Janss_Steps,_UCLA.jpg (Commons).
  // Only the two court wings and the west return visible from Shapiro.
  // The wall callback decorates the district's existing shell. The west
  // study edge instead provides its own wall and six clear lower panes.
  const streetEdges=new Set([...edges,south])
  rim.forEach(([x,z],i)=>{
    if(cut(i)||i===facade)return
    const [u,v]=rim[(i+1)%rim.length]
    const north=Math.max(z,v)<3&&Math.min(z,v)>=0
    const west=Math.max(x,u)<-30&&v<z
    if(north||west)streetEdges.add(i)
  })
  function courtWing({i,x,z,u,v,l,box,tri,quad},y,top,study=false){
    if(l<2.8)return
    const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx)
    const at=(s,h,d)=>[x+dx*s+dz*d,y+h,z+dz*s-dx*d]
    const band=(s,h,w,t,d,col,offset=0)=>box(...at(s,h,offset+d/2),w,t,d,yaw,col)
    const span=(h,t,d,c)=>band(l/2,h,l,t,d,c)
    const high=top-y
    span(1.21,.38,.25,stone)
    span(5.64,.31,.26,buff)
    span(8.34,.36,.31,buff)
    span(high-.51,.34,.3,buff)
    // Upper lights are backed like the existing portal lights. Keep
    // them out of the automatic pane cutter and the door registry.
    const pitch=l/Math.max(1,Math.round(l/3.8))
    const bays=study?courtCenters.map(a=>a-rim[i][0]):
      Array.from({length:Math.round(l/pitch)},(_,k)=>(k+.5)*pitch)
    for(const s of bays){
      const r=study ? .99 : Math.min(1.08,pitch*.32),spring=high-4.42
      const foot=8.54,glass='#486070'
      band(s,(foot+spring)/2,2*r,spring-foot,.21,glass)
      const arc=(n,R,d)=>at(s+R*Math.cos(n*Math.PI/12),spring+R*Math.sin(n*Math.PI/12),d)
      for(let j=0;j<12;j++){
        tri(at(s,spring,.21),arc(j,r,.21),arc(j+1,r,.21),glass)
        quad(arc(j,r,.27),arc(j+1,r,.27),arc(j+1,r+.175,.27),arc(j,r+.175,.27),j%3?stone:buff)
        quad(arc(j,r,.21),arc(j+1,r,.21),arc(j+1,r,.27),arc(j,r,.27),oak)
        quad(arc(j,r+.175,.27),arc(j+1,r+.175,.27),arc(j+1,r+.175,0),arc(j,r+.175,0),terra)
      }
      for(const k of sides)band(s+k*(r+.0875),(foot+spring)/2,.175,spring-foot,.27,stone)
      for(const k of [-1,0,1]){
        const h=spring-foot+r*(k ? .866 : 1)
        band(s+k*r*.5,foot+h/2,.056,h,.055,iron,.21)
      }
      for(let j=1;j<=4;j++)band(s,foot+(spring-foot)*j/4,2*r,.075,.06,iron,.21)
      if(!study){
        band(s,3.81,1.72,2.82,.21,glass)
        for(const k of [-1,0,1])band(s+k*.815,3.81,.09,2.82,.05,buff,.21)
      }
      band(s,2.28,2,.2,.26,buff)
    }
    // Stop the horizontal masonry at the actual lower openings.
    for(const h of [1.84,2.76,3.65,4.54,5.29]){
      let start=0
      for(const s of bays){
        if(s-.86>start)band((start+s-.86)/2,h,s-.86-start,.105,.18,stone)
        start=s+.86
      }
      if(start<l)band((start+l)/2,h,l-start,.105,.18,stone)
    }
  }
  return {id,art:relief,door,plans,entryId:id+'-court',approach:14,pitch:-.11,paved,
    wall(b,kit){
      if(!cut(kit.i))courtWing(kit,floor??b.base+1.04,kit.wall)
    },roof:powellRoof,tickEntry(X,Z){
      move()
      if(!lift||!origin)return
      lift.tick(X-cx,Z-cz,playerHeight(),true)
      const h=lift.surface(lx,lz+1.25)
      if(h!=null){car.top=origin.y+floor+h;car.lo=car.top-.17}
    },splitContact:cut,streetEdges,
    components:[...['stair-rails','frontage-coping','group-screens','rotunda-drums','roof-tiles','finial','gable','stacks']
      .map(key=>({id:id+'/'+key,glass:false,lightSource:false})),{id:'north-glass',glass:true,lightSource:false},...lights.concat(studyLights).map((position,n)=>({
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
      const riding=lift?.ridingFrom(x,z)
      const p=riding??(y>=thirdY-.05?third:y<-.05||z>69||z>66&&Math.abs(x-sx)<6&&Math.abs(y-rear(x,z))<.01?lower:y>4.15||y>=4&&z>=19?second:first)
      const q=locate(p,x,z)
      if(q)return {name,plans,id:p.id,x,z,room:q.name||'Main staircase',planAngle:0,obstacles:live,liftStops:lift?.stops,outline:true,
        reviewObstacles:()=>leaves.every(p=>p.hit&&p.group)?reviewed:live}
    },
    interior(b,kit){
      const {ground:g,store,offset,solid}=kit
      ground=g;origin=offset
      floor=Math.max(g(cx,cz)+1.04,...[-6,0,6].map(x=>g(cx+x,cz-6)+.95))
      if(!store)return
      const ox=offset.x+cx,oz=offset.z+cz,y=offset.y+floor
      mountLift(kit,ox,oz,y)
      for(const p of hits)store.add(solid(ox+p.x,oz+p.z,p.w/2,p.d/2,p.a,
        y+p.y,y+p.y+p.h,'smooth',{noGrip:true}))
      if(south>=0){
        const [a,b]=[rim[south][0],rim[south+1][0]].sort((u,v)=>u-v)
        for(const [l,r] of [[a,sx-1.5],[sx+1.5,b]])
          store.add(solid(ox+(l+r)/2,oz+sz,(r-l)/2,.12,0,-Infinity,offset.y+24+floor,'smooth',{noGrip:true}))
        store.add(solid(ox+sx,oz+sz,1.5,.12,0,y+rear(sx,sz)+3.1,y+24,'smooth',{noGrip:true}))
      }
      for(const p of platforms)p.hit=store.add(solid(ox+p.x,oz+p.z,2,1.24,0,y+p.y-.15,y+p.y,'roof'))
      for(const p of decks)if(!p.platform)store.add(solid(ox+p.x,oz+p.z,p.w/2,p.d/2,0,
        y+p.low,y+(p.rear?Math.max(low,rear(sx,sz+1)):p.y),'roof',p.height?{sampleTop:(X,Z)=>y+p.height(X-ox,Z-oz)}:{}))
      store.add(solid(ox,oz-3,6,3,0,-Infinity,y,'roof',
        {sampleTop:(X,Z)=>offset.y+stairs(X-ox,Z-oz)}))
      for(const [lo,hi] of [[-Infinity,y],[y+H,offset.y+b.eave]])
        store.add(solid(ox+(left+right)/2,oz+.11,(right-left)/2,.11,0,lo,hi,'smooth',{noGrip:true}))
      for(const sign of sides)for(const u of [3.85,5.68]){
        const x=sign*u
        for(let j=0;j<8;j++){
          const z=-1.96-j*.5,h=offset.y+stairs(x,z)
          store.add(solid(ox+x,oz+z,.043,.25,0,h-.09,h+1.05,'smooth',{noGrip:true}))
        }
      }
      for(const p of leaves){
        p.hit=null
        sync(p)
        p.hit=store.add(solid(ox+p.x,oz+p.z,.65,.045,p.a,y,y+2.85,'smooth',{noGrip:true,sweepRadius:2}))
      }
    },
    drawElevation(b,kit){
      const {i,box,T,parent,top}=kit
      if(i===south){
        const y=floor??b.base+1.04,h=ground?y+rear(sx,sz):y
        const x1=Math.min(rim[i][0],rim[i+1][0]),x2=Math.max(rim[i][0],rim[i+1][0])
        const wall=(a,b,lo,hi,c)=>box(cx+(a+b)/2,(hi+lo)/2,cz+sz,b-a,hi-lo,.24,0,c)
        wall(x1,sx-1.5,y-12,top,terra)
        wall(sx+1.5,x2,y-12,top,terra)
        wall(sx-1.5,sx+1.5,h+3.1,top,terra)
        wall(sx-1.5,sx+1.5,y-12,h-.15,stone)
        for(const s of sides){
          const x=sx+s*1.72
          box(cx+x,h+1.6,cz+sz,.4,3.2,.7,0,buff)
          for(const u of [2.9,4.9]){
            box(cx+sx+u*s,h+1.77,cz+sz+.14,1.48,2.4,.09,0,iron)
            for(const w of [-.32,.32])box(cx+sx+u*s+w,h+1.77,cz+sz+.2,.57,2.26,.06,0,'#728a8d')
          }
        }
        box(cx+sx,h+3.24,cz+sz,4.2,.28,1.05,0,buff)
        b.doors.push({x:cx+sx,z:cz+sz,y:h,length:3,normal:0,primary:false})
        if(ground)backHall(box,y)
        return true
      }
      if(i===facade){
        const y=floor??b.base+1.04,[west]=rim[i],[east]=rim[(i+1)%rim.length]
        const panel=(l,r,lo,hi,col)=>box(cx+(l+r)/2,(lo+hi)/2,cz+northZ,r-l,hi-lo,.2,0,col)
        panel(west,east,y-12,y+studyY,terra)
        panel(west,-31,y+studyY,y+soffit,buff)
        panel(-10,east,y+studyY,y+soffit,buff)
        panel(west,east,y+soffit,top,terra)
        courtWing({...kit,z:cz+northZ-.1,v:cz+northZ-.1},y,top,true)
        return true
      }
      if(!cut(i))return false
      if(i!==edges[0])return true
      const y=floor??b.base+1.04
      b.doors.push({...door,y})
      box(cx+(left+right)/2,(y+H+top)/2,cz+.11,right-left,top-y-H,.22,0,terra)
      box(cx+(left+right)/2,y-6,cz+.11,right-left,12,.22,0,terra)
      for(const [x,h,z,w,t,d,a,c] of boxes)box(cx+x,y+h,cz+z,w,t,d,a,c)
      // The portal photograph shows a pair of narrow flanking shafts,
      // a striped sandstone base, paired lower arches and triple glazing.
      const front=(a,h,z,w,t,d,col)=>box(cx+a,h,cz+z,w,t,d,0,col)
      const drumBase=top-y
      for(const sign of sides){
        const a=sign*8.24
        front(a,(top+y)/2,-.2,.88,drumBase,.94,stone)
        for(let j=0;j<29;j++)front(a,y+.45+j*.72,-.24,.95,.09,.98,buff)
        front(a,top+.34,-.2,1.18,.68,1.21,buff)
        for(let j=0;j<10;j++)front(a,top+.77+j*.17,-.2,1.12-j*.105,.18,1.12-j*.105,terra)
        for(const u of [3.5,4.65]){
          const x=u*sign
          for(let j=0;j<11;j++){
            const v=(j-5)/5.5
            front(x+v*.47,y+3.53+.235*Math.sqrt(1-v*v),-.1,.086,.47*Math.sqrt(1-v*v),.105,'#615044')
          }
          for(const k of sides)front(x+k*.49,y+2.38,-.16,.095,2.34,.17,buff)
        }
        for(let j=0;j<12;j++)front(sign*5.15,y+.35+j*.31,-.065,6.39,.052,.07,terra)
      }
      for(let i=0;i<32;i++){
        const a=i*Math.PI/16
        front(1.23*Math.cos(a),top-2.34+1.23*Math.sin(a),-.11,.25,.25,.19,buff)
        for(let k=1;k<6;k++)front(k*.2*Math.cos(a),top-2.34+k*.2*Math.sin(a),-.09,.21,.21,.12,i%4?'#505c62':stone)
      }
      front(0,top-2.34,-.12,.39,.39,.14,gold)
      for(let j=-15;j<=15;j++){
        const h=top-.54-Math.abs(j)*.245
        front(j*.53,h,-.115,.49,.24,.26,buff)
        front(j*.53,h-.28,-.09,.24,.36,.2,stone)
      }
      if(ground){
        bindVisitSlab(ground,parent,[cx,cz,1,0],[[-31,31,-52,-2],[19,31,-sz-1,-52]])
        bindVisitSlab(ground,parent,[cx,cz,1,0],[[-31,-17.5,-69,-52],[17.5,19,-60,-52]])
        // Bronze handrails descend with the same transverse samples as
        // the stair. Leave the centre aisle clear from the court.
        for(const sign of sides)for(const u of [3.85,5.68]){
          const x=sign*u
          for(const z of [-1.72,-3.8,-5.76])box(cx+x,stairs(x,z)+.49,cz+z,.064,.98,.064,0,iron)
          for(let j=0;j<20;j++){
            const z=-1.72-j*.21
            box(cx+x,stairs(x,z)+.985,cz+z,.081,.085,.22,0,iron)
          }
        }
        // Keep the centre free. Border the planted strips with thin
        // brick headers and a light stone edge, matching the court grid.
        for(const k of sides)for(let j=0;j<13;j++){
          const x=k*(7.1+j*2),z=-5.61,h=ground(cx+x,cz+z)
          box(cx+x,h+.042,cz+z,2,.14,.35,0,terra)
          box(cx+x,h+.13,cz+z,1.99,.05,.37,0,buff)
        }

        bindVisitSlab(ground,parent,[cx,cz,1,0],[[-6,6,-16,0],[-9,9,-22,-16]])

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
      for(const p of platforms)p.mesh=mesh(root,p.x,p.y-.075,p.z,4,.15,2.48,wood)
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
