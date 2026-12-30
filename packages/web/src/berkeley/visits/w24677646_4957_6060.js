// map-ref: OSM way 24677646 | door node 7965344691 | Parkman Plaza
// Footprint and level entrance © OpenStreetMap contributors, https://www.openstreetmap.org/copyright
// Boston Common Visitor Information Center, 139 Tremont St
// OSM way 24677646, level 0 entrance 7965344691. BCMP p.115 existing view,
// Meet Boston VIC_1 and Kyle Klein KKP_4697. Existing pavilion footprint.
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {handmade} from '../handmade.js'
const id='w24677646',name='Boston Common Visitor Center',sides=[-1,1]
function within(r,x,z){
  let hit=false
  for(let j=r.length-1,i=0;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}
export function apply(data,frame,key,i,j){
  if(i!==4957||j!==6060)return
  const [ox,oz]=frame.position(42.3554141,-71.0637954)
  const yaw=Math.atan2(.836,.549),c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(X,Z)=>[c*(X-ox)-s*(Z-oz),s*(X-ox)+c*(Z-oz)]
  const cells=[...data.cells.values()],matches=[]
  // The tile omits the parent and draws four parts, including a raised link.
  // Require all four at the surveyed locations before consuming any.
  for(const cell of cells)for(const h of cell.houses){
    if(!h.rim?.[0]||Math.hypot(h.x-ox,h.z-oz)>25)continue
    const [x,z]=local(h.x,h.z)
    if(Math.abs(x)>6.3||z>0||z< -21.6)continue
    if(h.authored||h.campusArt||h.protected||h.model||h.detailTier===1||h.tiered||
       h.profile||h.residence||h.inferred||h.part||h.entryId||h.mountedFloor||h.interiorDoors||h.publicEntrances||h.rim.length!==1)return
    matches.push(h)
  }
  if(matches.length!==4)return
  const partsAt=[[-6.1,95,119],[-.8,17,28],[-17.3,60,80],[-11.8,29,44]]
    .map(([z,min,max],n)=>matches.find(h=>!!h.lift===(n===3)&&h.size>=min&&h.size<=max&&
      within(h.rim[0],...world(0,z))&&h.rim[0].every(p=>Math.abs(local(...p)[0])<(n===0?6.5:n===2?4.7:2.6))))
  if(partsAt.some(h=>!h)||new Set(partsAt).size!==4)return
  const b=partsAt[0],half=6.02,back=-10.48,clear=.94,porch=2.09,end=4.6,H=3.72
  const front=[[-half,back],[half,back],[half,-1.74],[porch,-1.74],[porch,0],[-porch,0],[-porch,-1.74],[-half,-1.74]]
  const outline=[[-4.21,-21.47],[4.21,-21.47],[4.21,-13.12],[porch,-13.12],[porch,back],
    ...front.slice(1),front[0],[-porch,back],[-porch,-13.12],[-4.21,-13.12]]
  const ring=outline.map(p=>world(...p))
  const apron=(x,z)=>Math.abs(x)<=porch&&z>=0&&z<=end
  const door={id:id+'-parkman',x:ox,z:oz,normal:yaw,length:2*clear,width:2*clear,primary:true,glazedEntry:true}
  // Stand in front of the lowest ledge, clear of brochure pockets. The
  // return target stays on the actual hinge line, never on the apron.
  const counterZ=-7.18,pocketZ=counterZ+.53,standZ=pocketZ+.81
  // Static parcel data is shared. Each block build owns its own controller,
  // collision and map rows, terrain sampler, seating and geometry handles.
  function createSession(){
  const plan={building:id,id:'G',floorLabel:'Ground floor',revision:6,y:0,
    source:'https://www.meetboston.com/plan/visitor-center/',
    rooms:[{id:'information',name:'Visitor information',kind:'hall',x:-half,z:back,w:2*half,d:-back,visitRings:[front]}],
    features:[{id:door.id,name:'Parkman Plaza',kind:'exit',publicEntry:true,outdoors:true,x:0,z:0,to:[]},
      {id:id+'-desk',name:'Maps and visitor information',kind:'service',x:0,z:standZ,to:[]}],
    doors:[[0,0,door.width,0]],doorIds:[door.id],glazingLines:[],windows:[],furniture:[],footprints:[]}
  // BCMP p117, existing plan. Local cross sections follow OSM 944825604,
  // 383026781, 1148989904 and 854094244. The brick line turns toward
  // the original Parkman sculptures. Leave the sculpture group untouched.
  const paths=[],faces=[]
  const cross=(x,z,dx,dz)=>[[x-dx,z-dz],[x-dx*.055,z-dz*.055],[x+dx*.055,z+dz*.055],[x+dx,z+dz]]
  function route(rows,kind){
    paths.push({rows,kind,ring:[...rows.map(r=>r[0]),...rows.map(r=>r.at(-1)).reverse()]})
  }
  route([[[-porch,end],[-1,end],[-.11,end],[.11,end],[1,end],[porch,end]],
    [[-2.48,6],[-1,6],[-.11,6],[.11,6],[1,6],[2.48,6]],
    [[-3,7.4],[-1,7.4],[-.11,7.4],[.11,7.4],[1,7.4],[3,7.4]]],'stem')
  const center=z=>[-3,-1,-.11,.11,1,3].map(x=>[x,z])
  route([7.4,9.12,9.34,11.3].map(center),'turn')
  route([[[3,7.4],[3,9.12],[3,9.34],[3,11.3]],
    cross(4.48,9.81,-.37,1.96),cross(6.34,10.25,-.52,1.92),
    cross(7.9,10.72,-.68,1.88),cross(9.17,11.29,-.91,1.78),
    cross(10.69,12.24,-1.11,1.66),cross(12.3,13.38,-1.18,1.34),
    cross(13.54,14.61,-1.21,1.1),cross(14.74,16.03,-1.19,.88),
    cross(15.92,17.69,-1.1,.69)],'trail')
  route([[[-3,7.4],[-3,9.12],[-3,9.34],[-3,11.3]],
    cross(-4,9.48,-.1,1.79),cross(-5.3,9.7,-.83,1.9),
    cross(-6.35,7.55,-1.07,.46),cross(-7.18,5.6,-1,.43),
    cross(-8.31,3,-.97,.42),cross(-9.61,0,-.97,.42),
    cross(-10.23,-1.48,-.98,.42),
    [[-7.44,-3.35],[-9.75,-3.35],[-10,-3.35],[-12.13,-3.35]],
    [[-7.44,-5],[-10.1,-5],[-10.36,-5],[-12.6,-5]],
    [[-7.44,-6.7],[-10.8,-6.7],[-11,-6.7],[-13.06,-6.7]]],'water')
  route([center(11.3),...[[13.4,3.65],[15.9,4.5],[18,4.95],[20.9,5.3],[22.3,5.3],[23.7,5.3]].map(
    ([z,r])=>[-3,-1,.75,2.5,3.6,r].map(x=>[x,z]))],'mall')
  const rings=paths.map(p=>p.ring)
  rings.push([[-porch,0],[porch,0],[porch,end],[-porch,end]])
  plan.rooms.push({id:'parkman',name:'Parkman Plaza',kind:'room',x:-13.06,z:-6.7,w:30.08,d:30.4,
    visitRings:rings,labelAt:[.85,13.8]})
  plan.features.push(
    {id:id+'-guide',kind:'service',name:'Plaza guide',x:4.02,z:-7.3,to:[]},
    {id:id+'-water',kind:'water',name:'Bubbler and bottle refill',x:-9.75,z:-4.95,to:[]},
    {id:id+'-sculpture-view',kind:'art',name:'Parkman sculpture viewpoint',x:14.74,z:16.03,to:[]},
    {id:id+'-seat',kind:'service',name:'Granite seating',x:4.02,z:22.3,to:[]})
  // Exterior drinking water nodes, independent of the indoor washrooms.
  const water=[[42.3553786,-71.0639111],[42.3553765,-71.0638922]].map(p=>local(...frame.position(...p)))
  const curb=[[5.8,19.1],[5.5,20],[5.3,20.9],[5.3,23.7],[5.4,24.7],[5.8,25.6]]
  for(const [x,z] of water)plan.furniture.push([x,z,.56,.48])
  const siteContacts=water.map(([x,z])=>({x,z,C:1,S:0,w:.56,d:.48}))
  for(let j=1;j<curb.length;j++){
    const [x,z]=curb[j-1],[u,v]=curb[j],w=Math.hypot(u-x,v-z)
    siteContacts.push({x:(x+u)/2,z:(z+v)/2,C:(u-x)/w,S:(z-v)/w,w,d:.51})
  }
  plan.furniture.push([5.3,22.3,.51,2.8])
  function plazaAt(x,z){
    if(x< -13.1||x>17.1||z< -6.71||z>23.71||x> -3&&x<3&&z<end)return
    for(const f of faces){
      if(x<f.l||x>f.r||z<f.t||z>f.b)continue
      const u=x-f.x,v=z-f.z
      const i=(u*f.vz-v*f.vx)/f.det,j=(v*f.ux-u*f.uz)/f.det
      if(i>=-1e-6&&j>=-1e-6&&i+j<=1.000001)return f.h+i*f.du+j*f.dv
    }
  }
  const plans=[plan],parts=[],blocks=[],obstacles=[]
  const oak='#ad794a',stone='#b9b3a6',cream='#ede2d1',metal='#373e40'
  function box(x,z,y,w,h,d,color,solid=false,indoor=true){
    const p={x,z,y,w,h,d,color}
    if(color)parts.push(p)
    if(!solid)return
    blocks.push(p)
    if(y-h/2>=2||y+h/2<=0)return
    obstacles.push([x,y-h/2,z,w,h,d])
    if(!indoor)return
    plan.footprints.push({kind:h>2?'partition':'furniture',points:
      [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  const plaster='#d4a88f',framePaint='#50605c',ink='#282f36'
  box(0,-6.11,-.11,12.04,.22,8.74,'#c7c2ac',true)
  box(0,-.87,-.11,4.18,.22,1.74,'#c7c2ac',true)
  for(let n=-5;n<=5;n++)box(n,-6.11,.002,.012,.004,8.62,stone)
  for(let n=2;n<=10;n++)box(0,-n,.002,11.85,.004,.012,stone)
  for(let n=0;n<31;n++)box(0,-.1-n*.2,.005,.22,.009,.193,n%3?'#a05641':'#994c39')
  // BCMP 115–117 establishes public facilities and ranger use, not their
  // exact fit. Inferred single level bounded by OSM link and rear pavilion.
  const rearRooms=[]
  function room(key,name,x,z,w,d,kind='room'){
    const r={id:key,name,x,z,w,d,kind,confidence:'inferred'}
    rearRooms.push(r);plan.rooms.push(r)
  }
  room('link','Passage',-porch,-13.12,2*porch,2.64,'hall')
  room('hall','Restroom hall',-1.16,-17.5,2.32,4.38,'hall')
  room('west','Restroom 1',-4.21,-17.5,3.05,4.38,'restroom')
  room('east','Restroom 2',1.16,-17.5,3.05,4.38,'restroom')
  room('rangers','Ranger Station',-4.21,-21.47,5.94,3.97)
  room('supply','Supplies',1.73,-21.47,2.48,3.97)
  const rearAt=(x,z)=>rearRooms.find(r=>x>=r.x-1e-6&&x<=r.x+r.w+1e-6&&z>=r.z-1e-6&&z<=r.z+r.d+1e-6)
  const inside=(x,z)=>!!rearAt(x,z)||z>=back&&z<0&&Math.abs(x)<=(z<=-1.74?half:porch)
  function opening(key,x,z,w,d){
    plan.doors.push([x,z,w,d]);plan.doorIds.push(id+'-'+key)
  }
  opening('link',0,back,1.52,0)
  opening('passage',0,-13.12,2.32,0)
  const slides=[]
  function slider(key,x,z,side=false){
    const w=1.12
    opening(key,x,z,side?0:w,side?w:0)
    const row=[x,0,z,side?.072:w,2.29,side?w:.072]
    slides.push({row,x,z,side,hit:null,mesh:null})
  }
  // Pocket strips are split into two skins along travel. The opaque
  // privacy leaf moves between them and never sweeps a user's approach.
  function partition(key,x,z,side,L,R){
    const at=t=>side?[x,z+t]:[x+t,z]
    function piece(a,b,h,d,y,v=0){
      const [u,t]=at((a+b)/2)
      box(u+(side?v:0),t+(side?0:v),y,side?d:b-a,h,side?b-a:d,cream,true)
    }
    piece(L,-1.72,3.68,.18,1.84)
    for(const a of sides)piece(-1.72,-.56,2.3,.04,1.15,.07*a)
    piece(.56,R,3.68,.18,1.84)
    piece(-1.72,.56,1.38,.18,2.99)
    slider(key,x,z,side)
  }
  for(const k of sides){
    box(k*3.39,back,1.86,5.26,3.72,.19,plaster,true)
    box(k*1.62,-13.12,1.84,.92,3.68,.18,cream,true)
    partition(k<0?'west':'east',k*1.16,-14.69,true,-2.81,1.48)
  }
  box(0,back,3.04,1.52,1.36,.19,plaster,true)
  partition('rangers',0,-17.5,false,-4.03,4.03)
  partition('supply',1.73,-19.03,true,-2.26,1.44)
  box(0,-11.8,-.11,4.18,.22,2.64,'#b6ad9d',true)
  box(0,-17.295,-.11,8.42,.22,8.35,'#c9c6bd',true)
  box(0,-19.44,.003,3.22,.006,2.74,'#566b67')
  for(const k of sides){
    const label=k<0?'Restroom 1':'Restroom 2'
    plan.features.push({id:id+(k<0?'-wc1':'-wc2'),kind:'restroom',name:label,x:k*2.43,z:-14.73,to:[]})
    // Vanity, backsplash, mirror, drying station and wall-mounted pan.
    box(k*3.73,-14.47,.81,.57,.18,1.35,stone,true)
    box(k*3.93,-14.47,.39,.16,.78,1.21,framePaint)
    box(k*3.72,-14.47,.904,.32,.008,.57,'#76898c')
    box(k*3.9,-14.47,1,.044,.2,.044,metal)
    box(k*3.82,-14.47,1.09,.18,.035,.04,metal)
    box(k*3.99,-14.47,1.62,.035,.91,1.14,'#9fb9bc')
    box(k*3.95,-15.66,1.08,.16,.48,.37,metal,true)
    box(k*2,-16.99,.52,.58,1.04,.29,cream,true)
    box(k*2,-16.52,.29,.47,.36,.65,'#faf7ee',true)
    box(k*2,-16.49,.477,.29,.014,.4,'#747a76')
    box(k*2,-17.29,.86,1.26,.045,.05,metal,true)
    box(k*1.36,-16.72,.86,.05,.045,1.04,metal,true)
    for(let n=0;n<6;n++)box(k*2.64,-13.56-n*.66,.0015,2.74,.003,.012,'#857f74')
    for(let n=0;n<4;n++)box(k*(1.53+n*.68),-15.32,.001,.012,.002,4.12,'#857f74')
    box(k*1.056,-13.72,1.6,.025,.27,.28,framePaint)
  }
  box(-2.87,-20.22,.37,2.1,.74,.76,null,true)
  box(-2.87,-20.22,.71,2.1,.06,.76,oak)
  for(const k of sides)box(-2.87+k*.92,-20.22,.34,.10,.68,.68,framePaint)
  box(-2.74,-20.31,.91,.055,.34,.07,metal)
  box(-2.74,-20.31,1.16,.58,.35,.065,ink)
  box(-3.53,-20.1,.765,.38,.05,.27,cream)
  box(-2.82,-19.29,.23,.62,.46,.56,null,true)
  box(-2.82,-19.29,.41,.62,.1,.56,framePaint)
  for(const k of sides)box(-2.82+k*.245,-19.29,.18,.05,.36,.49,oak)
  for(const x of [2.82]){
    box(x,-18.005,1,1.49,2,.54,null,true)
    for(const k of sides)box(x+k*.72,-18.005,1,.05,2,.54,oak)
    for(let j=0;j<5;j++){
      box(x,-18.005,.09+j*.45,1.39,.05,.54,oak)
      for(let n=0;n<3;n++)box(x-.45+n*.45,-18.005,.26+j*.45,.39,.29,.46,
        [cream,framePaint,stone][(j+n)%3])
    }
  }
  for(const [x,z] of [[-3.115,-21.38],[3.115,-21.38]])plan.glazingLines.push([x-.535,z,x+.535,z])

  for(const k of sides){
    box(k*5.93,-6.11,1.56,.18,4.44,8.74,plaster,true)
    box(k*2,-.87,1.56,.18,4.44,1.74,plaster,true)
    box(k*(porch+clear)/2,0,1.56,porch-clear,4.44,.17,plaster,true)
    for(const x of [1.1,1.42,2])box(k*x,.13,1.86,.125,3.72,.16,framePaint,true,false)
    box(k*5.48,-1.74,1.56,1.08,4.44,.18,plaster,true)
    for(let n=0;n<3;n++){
      const x=k*(2.565+n*.95),lo=n===2?2.17:1.36
      box(x,-1.74,(lo-.66)/2,.95,lo+.66,.18,plaster,true,false)
      box(x,-1.74,3.33,.95,.9,.18,plaster,true)
      box(x,-1.74,(2.88+lo)/2,.95,2.88-lo,.055,'glass',true,false)
      for(const y of new Set([lo,2.17,2.88]))box(x,-1.74,y,.95,.064,.19,metal)
    }
    plan.glazingLines.push([k*porch,-1.74,k*4.94,-1.74])
    for(const x of [2.09,3.04,3.99,4.94,5.96])box(k*x,-1.7,1.86,.095,3.72,.31,framePaint)
    // Original rear pavilion and the connecting walls.
    for(const [x,z,w,d] of [[2,-11.8,.18,2.64],[4.12,-17.295,.18,8.35],[3.15,-13.12,2.12,.18]])
      box(k*x,z,1.39,w,4.78,d,plaster,true,false)
    box(k*4.02,-13.03,1.84,.12,3.68,.15,framePaint)
  }
  // Existing park side, BCMP p.116. Braced center, no public way through.
  box(0,-21.38,1.39,5.16,4.78,.18,plaster,true,false)
  for(const k of sides){
    box(3.93*k,-21.38,1.39,.56,4.78,.18,plaster,true,false)
    box(3.115*k,-21.38,.03,1.07,2.06,.18,plaster,true,false)
    box(3.115*k,-21.38,3.38,1.07,.8,.18,plaster,true,false)
    box(3.115*k,-21.38,2.02,1.07,1.92,.06,'glass',true,false)
    for(const x of [.67,1.34,2.58,3.65,4.05])box(x*k,-21.49,1.86,.073,3.72,.09,framePaint)
    for(const x of [.67,3.115])box(x*k,-21.49,2.02,x===.67?1.34:1.07,.072,.09,framePaint)
  }
  box(0,-21.49,1.86,.074,3.72,.09,framePaint)
  box(0,0,2.58,1.88,.38,.15,framePaint,true)
  box(0,0,3.24,1.88,.94,.055,'glass',true)
  for(const h of [2.39,2.78,3.71])box(0,0,h,2.16,.076,.24,metal)
  // Meet Boston VIC_1, left of the information desk looking in from
  // Parkman Plaza. Reuse the existing merchandise run and its aisle.
  const retail={x:-5.5025,z:-7.3,w:.605,d:3.52}
  const railFace=retail.x+retail.w/2
  plan.features.push({id:id+'-souvenirs',kind:'shop',name:'Souvenirs',
    x:railFace+1.18,z:retail.z,to:[]})
  // Lower writing ledge, flanking brochure pockets and slatted desk.
  for(const k of [-1,0,1]){
    const x=k*1.54,w=k?2.04:1.04,h=k?1.08:.82
    box(x,counterZ,h/2,w,h,.86,ink)
    box(x,counterZ,h,w,.072,.96,'#996045')
    // Keep the outer brochure edge in the map and walking footprint.
    // The three heights share one map footprint across the writing ledge.
    box(x,counterZ+.0775,(h+.036)/2,w,h+.036,1.115,null,true,false)
    for(let n=0;n<7;n++)box(x,-6.74,.11+n*.094,w,.055,.044,'#41474a')
    for(let n=0;n<(k?4:2);n++){
      const u=x-w/2+.25+n*.51
      box(u,pocketZ,.3,.42,.055,.21,metal)
      for(let m=-1;m<2;m++)box(u+m*.127,pocketZ,.49,.118,.34,.1,
        [cream,'#a44334','#48667c','#d2aa70'][(n+m+1)%4])
    }
    if(!k)continue
    box(k*1.26,-7.32,1.28,.1,.38,.12,metal)
    box(k*1.26,-7.32,1.47,.51,.33,.062,ink)
    for(let j=0;j<17;j++)box(k*3.34,-10.35,.11+j*.206,5.04,.201,.072,j%3?oak:'#976445')
    box(k*2.39,-10.26,2,2.08,1.2,.08,ink)
    for(let n=0;n<5;n++)box(k*2.39,-10.21,1.54+n*.23,1.96,.23,.02,
      ['#455866','#667d89','#e2af83','#d2b495','#748f9d'][n])
    if(k<0){
      const {x,z,w,d}=retail
      box(x,z,.73,w,1.46,d,null,true)
      box(x,z,.09,w,.18,d,'#623c2c')
      box(x,z,.19,w,.04,d,oak)
      for(let n=0;n<8;n++)box(x-.26,z,.29+.154*n,.082,.15,d,n%3?oak:'#99643f')
      box(x-.194,z,1.389,.055,.082,d,metal)
      for(let j=-1;j<=1;j++){
        const center=z+j*1.12
        box(x+.018,center,1.39,.536,.032,.032,metal)
        box(railFace-.025,center,1.415,.032,.082,.032,metal)
        for(let n=0;n<4;n++)box(railFace-.086-.095*n,center,1.32,.014,.142,.014,metal)
      }
      continue
    }
    box(k*5.58,-7.3,.67,.45,1.34,3.52,oak)
    box(k*5.5025,-7.3,.67,.605,1.34,3.52,null,true)
    for(let n=0;n<3;n++){
      box(k*5.29,-7.3,.35+n*.43,.18,.045,3.48,metal)
      for(let j=0;j<14;j++)box(k*5.29,-8.89+j*.242,.52+n*.43,.1,.27,.206,
        [cream,'#476071','#a55340','#af9663'][(j+n)%4])
    }
  }
  plan.furniture.push([0,counterZ+.0775,5.12,1.115])
  for(const k of sides)box(k*.794,-10.36,1.18,.068,2.36,.08,framePaint)
  // Swing the glazed pair outwards. Each short contact follows the same
  // pivot as its pane. Fully open before reaching either swept sector.
  const leaves=sides.map(k=>({k,rows:[],hits:[],group:null}))
  const opened=obstacles.slice()
  let attachSlide,attachPair,paired=false
  for(const leaf of leaves)for(let n=0;n<10;n++){
    // The pair of pulls projects beyond the stile at the ninth sample.
    const size=n===8?.216:.108
    const row=[0,0,0,size,2.39,size]
    leaf.rows.push(row)
  }
  // A sill is still a real opening when a moving part is deferred.
  // Only mounted hardware participates in live and review obstacle lists.
  const reviewObstacles=()=>opened
  const solid=blocks.filter(p=>p.y+p.h/2>0&&p.y-p.h/2<2)
  const lights=[[-2,-4],[2,-4],[-2,-8],[2,-8],[0,-.81],[0,-11.8],[0,-15.4],[-2.68,-15.21],[2.68,-15.21],[-1.35,-19.61],[2.85,-19.39]]
  const edges=new Set(ring.map((_,i)=>i))
  let floor,ground,angle=0,origin
  let updated=0
  function tickEntry(px,pz){
    if(!origin||!G.player?.pos||!attachSlide||!attachPair)return
    const now=performance.now(),dt=Math.min(.09,Math.max(0,(now-updated)/1000))
    updated=now
    const pos=G.player?.pos
    const [u,v]=local(pos.x-origin.x,pos.z-origin.z)
    const h=pos.y-origin.y-floor
    if(!Number.isFinite(u+v+h))return
    const active=h<2.39&&h+1.85>0,r=(G.player?.shape?.r??.4)+.012
    for(const p of slides){
      const across=p.side?v-p.z:u-p.x,depth=Math.abs(p.side?u-p.x:v-p.z)
      const axis=p.side?2:0,center=p.side?p.z:p.x,from=p.row[axis]-center
      const goal=active&&Math.abs(across)<1.08&&depth<1.62?-1.13:0
      const safe=(a,b)=>!active||Math.hypot(Math.max(0,Math.min(a,b)-.56-across,across-Math.max(a,b)-.56),
        Math.max(0,depth-.036))>r
      let next=from
      if(!p.mesh){
        next=[goal,from,-1.13,0].find(q=>safe(q,q))
        if(next===undefined)continue
      }
      else{
        const q=from+Math.sign(goal-from)*Math.min(Math.abs(goal-from),dt*2.64)
        if(safe(from,q))next=q
      }
      p.row[axis]=center+next
      const [x,,z]=p.row
      if(!p.mesh)attachSlide(p)
      p.mesh.position.set(x,0,z)
      if(p.hit){
        const [a,b]=world(x,z)
        p.hit.x=origin.x+a;p.hit.z=origin.z+b
      }
    }
    const across=Math.max(0,Math.min(1,(2.06-Math.abs(u))/.58))
    const t=active?across*Math.max(0,Math.min(1,(3.8-Math.abs(v))/1.9)):0
    const want=t*t*(3-2*t)*Math.PI/2
    // Test the complete sector including the projecting paired pulls.
    const safe=(a,b)=>!active||leaves.every(({k})=>{
      const x=clear-k*u,lo=Math.min(a,b),hi=Math.max(a,b),theta=Math.atan2(v,x)
      if(theta>=lo&&theta<=hi&&Math.hypot(x,v)<clear+r+.154)return false
      for(const f of [lo,hi]){
        const c=Math.cos(f),s=Math.sin(f),l=Math.max(0,Math.min(clear,x*c+v*s))
        if(Math.hypot(x-l*c,v-l*s)<r+.154)return false
      }
      return true
    })
    const a=paired?(safe(angle,want)?want:angle):
      [want,angle,Math.PI/2,0].find(q=>safe(q,q))
    if(a===undefined||paired&&a===angle)return
    angle=a
    for(const leaf of leaves){
      if(leaf.group)leaf.group.rotation.y=leaf.k*a
      leaf.rows.forEach((r,n)=>{
        const d=(n+.5)*clear/10
        r[0]=leaf.k*(clear-d*Math.cos(a));r[2]=d*Math.sin(a)
        const hit=leaf.hits[n]
        if(hit){
          const [x,z]=world(r[0],r[2])
          hit.x=origin.x+x;hit.z=origin.z+z
        }
      })
    }
    if(!paired){attachPair();paired=true}
  }
  const grid=[],xs=[-porch,-1,-.11,.11,1,porch]
  function outY(x,z){
    const i=Math.max(0,Math.min(4,xs.findLastIndex(v=>v<=x)))
    const v=Math.max(0,Math.min(16,16*z/end)),j=Math.min(15,Math.floor(v))
    const u=Math.max(0,Math.min(1,(x-xs[i])/(xs[i+1]-xs[i]))),t=v-j,p=grid[j],q=grid[j+1]
    return p[i]*(1-Math.max(u,t))+q[i+1]*Math.min(u,t)+(u>t?p[i+1]*(u-t):q[i]*(t-u))
  }
  const art={id,door,entryId:door.id,approach:end+.78,pitch:-.1,tickEntry,fixtures:true,
    streetEdges:edges,splitContact:()=>true,roof(host,cap){return {clipped:true,height:()=>cap}},wall(){},drawElevation(){return true},
    components:[{id:id+'-glass',glass:true,lightSource:false},...lights.map(([x,z],n)=>({
      id:id+'-lamp-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position:[x,n===4?2.87:3.16,z],floorId:'G',color:'#ffe9c4',control:'always',groupId:id}}))],
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(x>=-13.5&&x<=6.3&&z>=-7&&z<=26)for(const q of siteContacts){
        const a=x-q.x,b=z-q.z
        if(Math.abs(q.C*a-q.S*b)<q.w/2&&Math.abs(q.S*a+q.C*b)<q.d/2)return true
      }
      if(Math.abs(x)>6.25||z< -21.65||z>.99)return false
      if(slides.some(({row:r,mesh})=>mesh&&Math.abs(x-r[0])<r[3]/2&&Math.abs(z-r[2])<r[5]/2))return true
      if(solid.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)||
        paired&&leaves.some(p=>p.rows.some(r=>Math.abs(x-r[0])<r[3]/2&&Math.abs(z-r[2])<r[5]/2)))return true
      return !inside(x,z)&&!apron(x,z)&&within(ring,px,pz)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(inside(x,z))return floor
      if(apron(x,z))return outY(x,z)
      return plazaAt(x,z)
    },
    mapAt(px,pz,y){
      const [x,z]=local(px,pz)
      if(floor==null||!inside(x,z))return
      const h=y+ground(ox,oz)-floor
      if(h>=-.45&&h<H)return {name,plans,id:'G',room:rearAt(x,z)?.name??'Visitor information',x,z,planAngle:-yaw,obstacles,reviewObstacles,outline:true}
    },
    interior(host,k){
      const {parent,T,offset,store,box:put,tri}=k
      origin=store?offset:null;ground=k.ground
      bindVisitSlab(ground,parent,[ox,oz,c,s],[[-porch,porch,-back,13.12],[-4.21,4.21,13.12,21.47]])
      let high=ground(ox,oz)
      for(let z=back;z<0;z+=.5)for(let x=-6;x<=6;x+=.5)
        if(inside(x,z))high=Math.max(high,ground(...world(x,z)))
      for(const x of xs)for(const z of [0,.29,.575,.86,1.15])
        high=Math.max(high,ground(...world(x,z)))
      const y=floor=high+.078,cap=host.eave-y
      for(let j=0;j<=16;j++){
        // Keep both outward swings over the same level landing.
        const z=end*j/16,t=Math.max(0,(z-1.15)/(end-1.15))
        grid[j]=xs.map(x=>!t?y:Math.max(ground(...world(x,z))+.052,
          y*(1-t)+(ground(...world(x,end))+.052)*t))
      }
      function contact(a,c,w,d,turn,lo,hi,kind='smooth',opts={}){
        if(!store||!offset)return
        const shape=k.solid(offset.x+a,offset.z+c,w/2,d/2,turn,
          offset.y+y+lo,offset.y+y+hi,kind,opts)
        const added=store.add(shape)
        return added&&Number.isFinite(added.x)?added:shape
      }
      for(const p of blocks)contact(...world(p.x,p.z),p.w,p.d,yaw,p.y-p.h/2,p.y+p.h/2,
        p.y+p.h/2<=0||p.y>H?'roof':'smooth',{noGrip:true})
      host.doors.push({...door,y,thresholdDepth:end})
      const root=new T.Group()
      root.position.set(ox,y,oz);root.rotation.y=yaw;parent.add(root)
      const weather=G.sys.rainCovers??=new Map()
      const covers=[{x:0,z:-6.11,w:12.04,t:8.74,bottom:-.24,top:cap},
        {x:0,z:-.87,w:4.18,t:1.74,bottom:-.25,top:cap},
        {x:0,z:-11.8,w:4.18,t:2.64,bottom:-.24,top:cap},
        {x:0,z:-17.295,w:8.42,t:8.35,bottom:-.24,top:cap}]
      const signage=[]
      const benches=[]
      function queueBench(...args){benches.push(args)}
      function registerCover(){
        parent.removeEventListener('added',registerCover)
        weather.set(root,covers)
        for(const args of benches)addBench(...args)
        benches.length=0
      }
      parent.addEventListener('added',registerCover)
      const pane=new T.PlaneGeometry(),bar=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0x789695,transparent:true,opacity:.34,roughness:.14,depthWrite:false,side:T.DoubleSide})
      glass.forceSinglePass=true
      const trim=new T.MeshStandardMaterial({color:0x333838})
      const glow=new T.MeshStandardMaterial({color:0xffedd3,emissive:0xffe0a5,emissiveIntensity:1.25})
      parent.addEventListener('removed',function retire(){
        parent.removeEventListener('added',registerCover)
        parent.removeEventListener('removed',retire)
        weather.delete(root)
        for(const p of slides){p.mesh=null;p.hit=null}
        for(const leaf of leaves){leaf.group=null;leaf.hits=[]}
        paired=false;attachSlide=attachPair=origin=null
        for(const p of root.children)if(p.isLight)p.dispose?.()
        // disposeGroup retires mesh geometries after parent removal.
        for(const item of [glass,trim,glow,...signage])item.dispose()
      })
      function mesh(host,geo,mat,x,h,z,w,r,d=1){
        const m=new T.Mesh(geo,mat)
        m.position.set(x,h,z);m.scale.set(w,r,d);host.add(m)
        return m
      }
      function slab(x,z,h,w,r,d,color){
        const [a,c]=world(x,z)
        put(a,y+h,c,w,r,d,yaw,color)
      }
      for(const p of parts){
        if(p.color==='glass')mesh(root,pane,glass,p.x,p.y,p.z,p.w,p.h)
        else slab(p.x,p.z,p.y,p.w,p.h,p.d,p.color)
      }

      // Curved spandrels trim the rectangular transom without a second pane.
      for(const k of sides)for(let n=0;n<20;n++){
        const x=(n+.5)*.047,h=.94-Math.sqrt(.94**2-x*x)
        slab(k*x,.001,3.71-h/2,.048,h,.144,framePaint)
      }
      // Hang shirts down the length of each projecting pin. Bake both
      // sides into the district mesh with no separate textures or draws.
      const cloth=['#26303a','#545957','#373c36','#242529']
      for(let j=-1;j<=1;j++)for(let n=0;n<4;n++){
        const x=railFace-.086-.095*n,z=retail.z+j*1.12,h=1.266-.009*(n%2)
        const shade=cloth[(j+n+1)%4]
        const hem=h-.696-.018*((j+n+1)%3)
        function pt(u,v,dx=0){
          const [a,c]=world(x+dx,z+u)
          return [a,y+v,c]
        }
        function strip(a,b,c,d,t){
          tri(a,b,c,t);tri(a,c,d,t)
          tri(a,c,b,t);tri(a,d,c,t)
        }
        for(const k of sides){
          strip(pt(0,h-.068),pt(k*.091,h),pt(k*.23,h-.046),pt(k*.23,h-.19),shade)
          strip(pt(k*.23,h-.046),pt(k*.413,h-.144),pt(k*.344,h-.303),pt(k*.23,h-.19),shade)
          strip(pt(0,h-.068),pt(k*.23,h-.19),pt(k*.249,hem,.018),pt(0,hem,.032),shade)
          strip(pt(0,h-.068,.003),pt(k*.091,h,.003),pt(k*.102,h-.012,.003),pt(0,h-.088,.003),'#191d20')
        }
        slab(x,z,h-.011,.022,.022,.18,oak)
      }
      attachSlide=p=>{
        const [x,,z,w,h,d]=p.row
        const g=p.mesh=new T.Group()
        g.position.set(x,0,z);root.add(g)
        mesh(g,bar,trim,0,h/2,0,w,h,d)
        for(const k of sides){
          mesh(g,bar,glow,p.side?k*.037:0,1.58,p.side?0:k*.037,p.side?.002:.23,.044,p.side?.23:.002)
          mesh(g,bar,trim,p.side?k*.038:.44,1.06,p.side?.44:k*.038,p.side?.004:.038,.29,p.side?.038:.004)
        }
        p.hit=contact(...world(x,z),w,d,yaw,0,h,'smooth',{noGrip:true,sweepRadius:1.86})
        const q=p.row.slice()
        q[p.side?2:0]=(p.side?p.z:p.x)-1.13
        obstacles.push(p.row);opened.push(q)
        plans[0]={...plan}
      }
      if(offset){
        const [a,b]=world(-2.82,-19.29)
        queueBench(parent,new T.Matrix4().makeRotationY(yaw+Math.PI)
          .scale(new T.Vector3(.62/2.78,.46/.52,1)).setPosition(a,y,b),offset,{get inside(){
            const pos=G.player?.pos
            if(!pos)return false
            const [x,z]=local(pos.x-offset.x,pos.z-offset.z)
            if(rearAt(x,z)?.id!=='rangers')return false
            const h=pos.y-offset.y-y
            if(G.player.seat?.bench)return Math.abs(h)<.8&&Math.abs(x+2.82)<.32&&Math.abs(z+19.29)<.30
            return Math.abs(h)<.17&&Math.abs(x+2.82)<.96&&z> -19.18&&z< -18.05
          }})
      }

      attachPair=()=>{
        for(const leaf of leaves){
          const g=leaf.group=new T.Group(),x=-leaf.k*clear/2
          g.position.set(leaf.k*clear,0,0);g.rotation.y=leaf.k*angle;root.add(g)
          mesh(g,pane,glass,x,1.2,0,clear-.1,2.26)
          for(const k of sides){
            mesh(g,bar,trim,x+k*(clear/2-.025),1.2,0,.05,2.26,.052)
            mesh(g,bar,trim,x,1.2+k*1.16,0,clear,.06,.052)
          }
          mesh(g,bar,trim,x,1,0,clear,.054,.075)
          mesh(g,bar,trim,x,1.68,0,clear,.054,.075)
          mesh(g,bar,trim,x,1.2,0,.043,2.27,.066)
          for(const side of sides){
            const pull=-leaf.k*(clear-.13)
            mesh(g,bar,trim,pull,1.08,side*.089,.035,.34,.034)
            for(const h of [.925,1.235])mesh(g,bar,trim,pull,h,side*.06,.035,.035,.062)
          }
          leaf.hits=leaf.rows.map(r=>contact(...world(r[0],r[2]),r[3],r[5],yaw,0,r[4],'smooth',{noGrip:true,sweepRadius:2.4}))
        }
        for(const leaf of leaves)leaf.rows.forEach((row,n)=>{
          obstacles.push(row)
          opened.push([leaf.k*clear,0,(n+.5)*clear/10,row[3],2.39,row[5]])
        })
        plans[0]={...plan}
      }
      const vertex=(i,j)=>{
        const [a,c]=world(xs[i],end*j/16)
        return [a,grid[j][i],c]
      }
      for(let n=0;n<5;n++)for(let j=0;j<16;j++){
        const a=vertex(n,j),b=vertex(n,j+1),c=vertex(n+1,j+1),d=vertex(n+1,j)
        const tile=n===2?(j%2?'#9f5040':'#a95a42'):(j+n)%2?'#c4beb2':'#c9c3bb'
        if(n!==2){tri(a,b,c,tile);tri(a,c,d,tile)}
        else{
          // Cut brick and mortar out of the same two triangular planes.
          const mix=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t)
          const l=mix(a,b,.047),r=mix(d,c,.047),m=mix(a,c,.047)
          tri(a,l,m,stone);tri(a,m,r,stone);tri(a,r,d,stone)
          tri(l,b,c,tile);tri(l,c,m,tile);tri(m,c,r,tile)
        }
      }
      contact(...world(0,end/2),2*porch,end,yaw,Math.min(...grid.flat())-y-.2,
        Math.max(...grid.flat())-y,'roof',{sampleTop:(a,c)=>offset.y+outY(...local(a-offset.x,c-offset.z))})
      // Use exactly the same two triangles per paving cell for the walking
      // surface. Evaluate grades only while mounting, including apron joints.
      faces.length=0
      function paved(a,b,c,tint){
        const [x,z,h]=a,ux=b[0]-x,uz=b[1]-z,vx=c[0]-x,vz=c[1]-z,det=ux*vz-uz*vx
        if(Math.abs(det)<1e-7)return
        faces.push({x,z,h,ux,uz,vx,vz,det,du:b[2]-h,dv:c[2]-h,
          l:Math.min(x,b[0],c[0]),r:Math.max(x,b[0],c[0]),t:Math.min(z,b[1],c[1]),b:Math.max(z,b[1],c[1])})
        const vertex=([x,z,h])=>{const [X,Z]=world(x,z);return [X,h,Z]}
        if(det<0)tri(vertex(a),vertex(b),vertex(c),tint)
        else tri(vertex(a),vertex(c),vertex(b),tint)
      }
      for(const {rows,kind} of paths){
        const grid=rows.map(row=>row.map(([x,z])=>[x,z,z===end?outY(x,z):ground(...world(x,z))+.052]))
        for(let j=1;j<grid.length;j++)for(let i=1;i<grid[j].length;i++){
          const a=grid[j-1][i-1],b=grid[j][i-1],c=grid[j][i],d=grid[j-1][i]
          const brick=kind==='stem'&&i===3||kind==='trail'&&i===2||
            kind==='turn'&&(j===1&&i===3||j===2&&i>=3)
          const tint=brick?(j%2?'#9f5040':'#a95a42'):kind==='water'&&j>=4?'#797875':
            (i+j)%2?'#c2bcb1':'#cbc4b7'
          paved(a,b,c,tint);paved(a,c,d,tint)
        }
      }
      // 8860459901 bubbler and 8860459902 refill. Fitted service heights
      // and finishes. No claim of potable supply or seasonal operation.
      for(let n=0;n<water.length;n++){
        const [x,z]=water[n],[a,b]=world(x,z)
        const base=plazaAt(x,z)??ground(a,b)
        const fixture=(u,h,w,r,d,tint)=>put(a+c*u,base+h,b-s*u,w,r,d,yaw,tint)
        fixture(0,.055,.48,.11,.46,'#4c5150')
        fixture(.06,.42,.32,.71,.34,'#525e59')
        fixture(0,.782,.54,.078,.44,'#a1a5a1')
        fixture(-.07,.823,.285,.008,.28,'#484e50')
        for(let i=-2;i<=2;i++)fixture(-.07+i*.047,.83,.012,.01,.22,'#85888a')
        if(n){
          fixture(.188,1.068,.139,.56,.35,'#525e59')
          fixture(.015,1.327,.47,.068,.33,'#909795')
          fixture(-.072,1.266,.044,.064,.05,metal)
          fixture(.107,1.011,.028,.072,.09,'#507e88')
        }else{
          fixture(-.194,.864,.064,.094,.072,metal)
          fixture(-.155,.916,.11,.038,.063,'#a1a5a1')
        }
        contact(a,b,.56,.48,yaw,base-y-.06,base-y+(n?1.36:.94),'smooth')
      }
      // West edge of the east planting island, way 862911400. This is
      // separate from the sculpture owner's granite arc north of here.
      for(let j=1;j<curb.length;j++){
        const [x,z]=curb[j-1],[u,v]=curb[j],w=Math.hypot(u-x,v-z)
        const X=(x+u)/2,Z=(z+v)/2,[a,b]=world(X,Z),turn=yaw+Math.atan2(z-v,u-x)
        const base=plazaAt(X,Z)??ground(a,b)+.052
        put(a,base+.135,b,w-.012,.33,.46,turn,'#918d85')
        put(a,base+.367,b,w-.008,.134,.51,turn,'#c4c0b8')
        contact(a,b,w,.51,turn,base-y-.03,base-y+.434,'smooth')
        if(j===3&&offset){
          const matrix=new T.Matrix4().makeRotationY(turn)
            .scale(new T.Vector3((w-.01)/2.78,.434/.52,1)).setPosition(a,base,b)
          queueBench(parent,matrix,offset,{get inside(){
            const pos=G.player?.pos
            if(!pos)return false
            const [u,v]=local(pos.x-offset.x,pos.z-offset.z),h=pos.y-offset.y-base
            if(Math.abs(v-Z)>1.22)return false
            if(G.player.seat?.bench)return Math.abs(u-X)<.27&&Math.abs(h)<.83
            return X-u>.26+(G.player.shape?.r??.4)&&X-u<1.52&&Math.abs(h)<.23
          }})
        }
      }
      // VIC_1 shows the display on this wall. The on-screen diagram is
      // an in-game guide derived from this visit, not archival imagery.
      {
        const board=document.createElement('canvas')
        board.width=1024;board.height=576
        const ctx=board.getContext('2d')
        ctx.fillStyle='#183935';ctx.fillRect(0,0,1024,576)
        const X=x=>210+12*x,Z=z=>238+12*z
        function region(points,color){
          ctx.beginPath()
          points.forEach(([x,z],n)=>n?ctx.lineTo(X(x),Z(z)):ctx.moveTo(X(x),Z(z)))
          ctx.closePath();ctx.fillStyle=color;ctx.fill()
        }
        for(const r of rings)region(r,'#e9dcc1')
        region(outline,'#89cabb')
        ctx.strokeStyle='#b64c31';ctx.lineWidth=4;ctx.lineJoin='round'
        ctx.beginPath();ctx.moveTo(X(0),Z(-4));ctx.lineTo(X(0),Z(9.23))
        for(const r of paths[2].rows)ctx.lineTo(X((r[1][0]+r[2][0])/2),Z((r[1][1]+r[2][1])/2))
        ctx.stroke()
        ctx.fillStyle='#fff8dc';ctx.font='bold 43px sans-serif'
        ctx.fillText('Parkman Plaza',42,62)
        const badges=['guide','water','sculpture-view','seat']
        for(const [n,key] of badges.entries()){
          const f=plan.features.find(q=>q.id===id+'-'+key)
          const line=150+93*n
          for(const [a,b] of [[X(f.x),Z(f.z)],[476,line]]){
            ctx.beginPath();ctx.arc(a,b,17,0,2*Math.PI)
            ctx.fillStyle='#fac559';ctx.fill()
            ctx.fillStyle='#183935';ctx.textAlign='center';ctx.font='bold 23px sans-serif'
            ctx.fillText(String(n+1),a,b+8)
          }
          ctx.textAlign='left';ctx.fillStyle='#fff8dc';ctx.font='bold 32px sans-serif'
          ctx.fillText(n?f.name:'You are here',514,line+11,480)
        }
        const map=new T.CanvasTexture(board)
        map.colorSpace=T.SRGBColorSpace
        const mat=new T.MeshBasicMaterial({map})
        signage.push(map,mat)
        slab(5.69,-7.3,2.09,.28,.18,.35,metal)
        slab(5.5,-7.3,2.09,.11,1.17,2.02,ink)
        contact(...world(5.5,-7.3),.11,2.02,yaw,1.505,2.675)
        mesh(root,pane,mat,5.439,2.09,-7.3,1.94,1.091).rotation.y=-Math.PI/2
      }
      function lettering(label,z,h,w,r,color){
        const canvas=document.createElement('canvas')
        canvas.width=1024;canvas.height=128
        const ctx=canvas.getContext('2d')
        ctx.fillStyle=color;ctx.font='bold 88px Georgia';ctx.textAlign='center'
        ctx.fillText(label,512,96,996)
        const map=new T.CanvasTexture(canvas)
        map.colorSpace=T.SRGBColorSpace
        const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
        mesh(root,pane,mat,0,h,z,w,r)
        signage.push(map,mat)
      }
      lettering('VISITOR',.082,2.67,1.77,.16,'#ead59a')
      lettering('INFORMATION',.082,2.51,1.77,.16,'#ead59a')
      slab(0,-10.22,3.04,6.1,.59,.15,cream)
      lettering('WELCOME TO BOSTON',-10.13,3.04,5.94,.52,'#9e2024')
      for(const k of sides){
        for(const x of [-.42,0,.42]){
          const brace=mesh(root,bar,trim,x,3.24,.04,.026,1.21,.036)
          brace.rotation.z=k*.72
        }
      }
      for(const k of sides)for(const side of sides){
        for(const h of [1,2.84])mesh(root,bar,trim,k*.67,h,-21.52,.056,2.21,.056).rotation.z=side*.625
        for(const h of [1.54,2.5])mesh(root,bar,trim,k*3.115,h,-21.5,.046,1.38,.046).rotation.z=side*.83
      }
      // Continuous eave, shallow hipped courses with a red weathering band.
      const xyz=(x,h,z)=>{const [a,c]=world(x,z);return [a,y+h,c]}
      function hip(mid,w,d,u,v,base,rise){
        const course=t=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>
          xyz(a*(w+t*(u-w)),base+rise*t,mid+b*(d+t*(v-d))))
        for(let n=0;n<12;n++){
          const a=course(n/12),b=course((n+1)/12),color=n===2||n===3?'#965f5d':n%2?'#80858a':'#898d90'
          for(let j=0;j<4;j++){
            const t=(j+1)%4
            tri(a[j],a[t],b[t],color,true);tri(a[j],b[t],b[j],color,true)
          }
        }
        contact(...world(0,mid),2*w,2*d,yaw,base-.09,base+rise,'roof',{sampleTop:(a,b)=>{
          const [x,z]=local(a-offset.x,b-offset.z)
          return offset.y+y+base+rise*Math.max(0,Math.min(1,(w-Math.abs(x))/(w-u),(d-Math.abs(z-mid))/(d-v)))
        }})
      }
      for(const [mid,w,d,u,v] of [[-6.11,6.29,4.55,2.44,1.09],[-17.295,4.48,4.36,1.42,1.35]]){
        slab(0,mid,(3.68+cap)/2,2*w,Math.abs(cap-3.68)+.12,2*d,framePaint)
        hip(mid,w,d,u,v,cap,1.18)
        for(const k of sides){
          mesh(root,pane,glass,0,cap+1.57,mid+k*v,2*u,.78)
          mesh(root,pane,glass,k*u,cap+1.57,mid,2*v,.78).rotation.y=Math.PI/2
          for(const j of [-1,0,1]){
            const x=j*2*u/3
            slab(x+u/3,mid+k*v,cap+1.57,.085,.78,.11,framePaint)
            for(const side of sides)
              mesh(root,bar,trim,x,cap+1.57,mid+k*v,.042,Math.hypot(.68,u*.6),.044).rotation.z=side*Math.atan2(u*.6,.68)
          }
          slab(-u,mid+k*v,cap+1.57,.085,.78,.11,framePaint)
          contact(...world(0,mid+k*v),2*u,.08,yaw,cap+1.18,cap+1.96)
          contact(...world(k*u,mid),.08,2*v,yaw,cap+1.18,cap+1.96)
        }
        slab(0,mid,cap+1.96,2*u+.26,.14,2*v+.26,'#777f80')
        contact(...world(0,mid),2*u+.26,2*v+.26,yaw,cap+1.89,cap+2.03,'roof')
      }
      slab(0,-11.8,(cap+3.68)/2,4.24,Math.abs(cap-3.68)+.12,2.64,framePaint)
      slab(0,-.81,(cap+3.68)/2,4.42,Math.abs(cap-3.68)+.12,1.99,framePaint)
      const peak=cap+1.18
      tri(xyz(-2.31,cap,.17),xyz(2.31,cap,.17),xyz(0,peak,.17),framePaint,true)
      for(const k of sides){
        const a=xyz(k*2.31,cap,.39),b=xyz(0,peak,.39),d=xyz(k*2.31,cap,-4.92),e=xyz(0,peak,-4.92)
        // The two gable slopes mirror, so reverse the east winding.
        if(k>0){tri(a,d,b,'#777c7f',true);tri(d,e,b,'#777c7f',true)}
        else{tri(a,b,d,'#777c7f',true);tri(d,b,e,'#777c7f',true)}
      }
      contact(...world(0,-2.265),4.62,5.31,yaw,cap-.09,peak,'roof',{sampleTop:(a,b)=>
        offset.y+y+peak-1.18*Math.abs(local(a-offset.x,b-offset.z)[0])/2.31})
      lights.forEach(([x,z],n)=>{
        const h=n===4?2.87:3.16,w=n===4?.19:.9,d=n===4?.19:.42
        if(cap>h)slab(x,z,(cap+h)/2,.036,cap-h,.036,metal)
        const bulb=mesh(root,bar,glow,x,h,z,w,.12,d)
        bulb.userData={componentId:id+'-lamp-'+n,lightSource:true}
        contact(...world(x,z),w,d,yaw,h-.06,h+.06)
        const light=new T.PointLight(0xffe9c4,n===4?6:10,5,2)
        light.position.set(x,h-.11,z);root.add(light)
      })
      if(parent.parent)registerCover()
    }}
  return {art,rings,water}
  }

  // streets builds the replacement off-scene. Failed candidates receive
  // 'removed' without 'added'. Never expose their heights, rows or meshes.
  const template=createSession()
  const {rings,water}=template
  let live=null
  const art={...template.art,
    tickEntry(x,z){live?.tickEntry(x,z)},
    blockedAt(x,z){return live?.blockedAt(x,z)??false},
    walkAt(x,z){return live?.walkAt(x,z)},
    mapAt(x,z,y){return live?.mapAt(x,z,y)},
    interior(host,k){
      const next=createSession().art,parent=k.parent
      function accept(){
        parent.removeEventListener('added',accept)
        live=next
        next.tickEntry(ox,oz)
      }
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('added',accept)
        parent.removeEventListener('removed',release)
        if(live===next)live=null
      })
      next.interior(host,k)
      if(parent.parent)accept()
      else parent.addEventListener('added',accept)
    }}
  // Limit the late-outline mask to this mounted, matched four-part parcel.
  ;(data.artFootprints??=[]).push((x,z)=>Math.abs(x-ox)<24&&Math.abs(z-oz)<24&&within(ring,x,z))
  const old=data.mask?.paving
  if(data.mask)data.mask.paving=(x,z)=>{
    if(old?.(x,z))return true
    if(Math.abs(x-ox)>33||Math.abs(z-oz)>33)return false
    const [a,b]=local(x,z)
    if(within(outline,a,b)||rings.some(r=>within(r,a,b)))return true
    // Keep the small trunk radius off the entrance and seat edge even
    // when the candidate center lies just beyond the paving triangle.
    if(Math.abs(a)<=porch+.13&&b>=-.16&&b<=end+.13)return true
    if(Math.abs(a-5.3)<.38&&b>=20.77&&b<=23.83)return true
    return water.some(([u,v])=>Math.abs(a-u)<.4&&Math.abs(b-v)<.36)
  }
  const consumed=new Set(partsAt.slice(1))
  for(const cell of cells)if(cell.houses.some(h=>consumed.has(h)))cell.houses=cell.houses.filter(h=>!consumed.has(h))
  Object.assign(b,handmade,{name,anchor:door,doorType:'hinged',campusArt:art,shape:'flat',pitched:false,height:3.93,
    levels:1,unknown:false,rim:[ring],size:193.845,roofHeight:0})
}
