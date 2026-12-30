// Q915603 · Museum of New Zealand Te Papa Tongarewa, 55 Cable Street.
// Route study 2026-12-28. Map-ref: te-papa-main-1-2. Partial public route.
// https://www.openstreetmap.org/way/190557095 (entrance=main -41.2904395,174.7813889)
// OpenFreeMap 20261220_080001_pt z14/16146/10258: façade and two porch roofs.
// https://www.tepapa.govt.nz/assets/76067/1762718397-te-papa-maps-digital_16-oct-25.pdf p1
// https://www.guide.tepapa.govt.nz/info/levels/ confirms Level 2 ticketing.
// https://media.rnztools.nz/rnz/image/upload/s--dPFt-HLO--/ar_16%3A10%2Cc_fill%2Cf_auto%2Cg_auto%2Cq_auto%2Cw_1050/v1644347632/4ML4D40_copyright_image_246178
// https://thejourneytaken.wordpress.com/wp-content/uploads/2023/05/cabe90b4-4061-46ec-a72c-329f1f3784e8.jpeg
// https://www.tepapa.govt.nz/assets/76067/1693364568-te_papa_johnny_hendrikus_2019-22-800wide.jpg
// https://1.bp.blogspot.com/-LPzNy9SPNaI/VfuoUeH-4XI/AAAAAAAAQcs/VeKGO6QZrSE/s1600/DSCN0690.jpg
// https://www.tepapa.govt.nz/assets/76067/1764889738-ticket-desk-800.jpg
// Photographic references for glass sliders, timber stair, bridges and desk.
// Dimensions, tracks, stair rise/run, materials and fixtures estimated. No
// claims of access to galleries, escalator, lifts or the car park.
// 2026-12-28 L1 public side of the lobby. Store first on the left, then
// cafe beside the foot of the stairs. Partial retail and dining bays.
// https://www.tepapa.govt.nz/assets/76067/1768269641-te-papa-floor-plans.pdf p1
// https://www.tepapa.govt.nz/visit/plan-your-visit/facilities (lockers on right)
// https://tepapastore.co.nz/cdn/shop/files/Store_Front-2_1024x1024.jpg?v=1711595157
// https://cdn.shopify.com/s/files/1/0262/8213/1537/files/Te_Papa_Store_-_Store_Front_1024x1024.jpg?v=1629144501
// https://wellingtonnz.bynder.com/transform/e0a433c1-cbb3-41f5-aceb-9025610672fe/Te-Papa-Store-3?io=transform%3Afill%2Cwidth%3A400%2Cheight%3A400
// https://www.tepapa.govt.nz/assets/76067/1757383644-tepapa-2025-tour-stock-24-1.jpg
// https://www.tepapa.govt.nz/assets/76067/1757379752-tepapa-2025-tour-stock-67.jpg
// https://dynamic-media-cdn.tripadvisor.com/media/photo-o/0a/93/dd/be/view.jpg?h=-1&s=1&w=1200
// The plans are schematic. Bay lengths, clear spans, stock and seats are
// estimates. No street access through the store or cafe is implied.
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q915603',name='Museum of New Zealand Te Papa Tongarewa'
const basalt='#43474a',silver='#afb8b8',wood='#925431',cream='#e3daca',iron='#283137'
const sides=[-1,1],height=5.1,span=3.2,track=-.19
const near=([x,z],[a,b])=>Math.hypot(x-a,z-b)<.85

export function apply(data,frame,key,i,j){
  if(i!==16146||j!==10258)return
  const [X,Z]=frame.position(-41.2904395,174.7813889)
  const rel=b=>b.rim[0].map(([x,z])=>[x-X,z-Z])
  const matches=(r,ps)=>ps.every(p=>r.some(q=>near(q,p)))
  const owned=b=>b.campusArt||b.protected||b.authored||b.model||b.profile||b.residence||b.tiered
  const covers=[]
  let host
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length!==1||Math.hypot(b.x-X,b.z-Z)>200)continue
    const r=rel(b)
    if(matches(r,[[2.07,5.42],[-1.97,-4.9],[-20.81,-36.75],[28.1,-27.33],[87.32,70.48]])){
      if(owned(b)||host||b.part||b.lift)return
      host=b
    }
    // Preserve both mapped overhead footprints. Only their exact generic
    // ground-to-roof shells would otherwise wall off the forecourt.
    for(const outline of [
      [[-4.66,9.91],[-8.7,2.73],[-10.49,-6.24],[-6,-4.9],[-1.97,-4.9],[2.07,4.98]],
      [[-23.05,26.96],[-27.09,25.17],[2.07,4.98]]
    ])if(r.length===outline.length&&matches(r,outline)){
      if(owned(b))return
      covers.push(b)
    }
  }
  if(!host)return
  const rim=host.rim[0],r=rel(host)
  const a=r.findIndex(p=>near(p,[-1.97,-4.9])),b=r.findIndex(p=>near(p,[2.07,5.42]))
  const edge=(a+1)%r.length===b?a:(b+1)%r.length===a?b:-1
  if(edge<0)return
  const [u,v]=rim[a],[p,q]=rim[b],half=Math.hypot(p-u,q-v)/2
  if(half<5||half>6)return
  const angle=-Math.atan2(q-v,p-u),c=Math.cos(angle),s=Math.sin(angle)
  const x0=(u+p)/2,z0=(v+q)/2
  const world=(x,z)=>[x0+x*c+z*s,z0+z*c-x*s]
  const local=(x,z)=>[(x-x0)*c-(z-z0)*s,(x-x0)*s+(z-z0)*c]
  const art=visitor(edge,half,world,local,angle,rim)
  Object.assign(host,handmade,{name,campusArt:art,anchor:art.door,shape:'flat',
    height:25,levels:6,pitched:false,unknown:false,colour:'#aa9b87',tile:'#656a70'})
  for(const cover of covers){
    if(cover.lift||cover.part)continue
    Object.assign(cover,handmade,{height:5.8,shape:'flat',pitched:false,tile:iron,
      campusArt:{id:id+'-canopy-'+cover.rim[0].length,edgeHall:true,door:art.door,
        wall(){},interior(){},roof(){return null},drawElevation(){return true},
        splitContact:()=>true,blockedAt:()=>false}})
  }
}

function visitor(edge,half,world,local,angle,rim){
  const [dx,dz]=world(0,0)
  const [doorX,doorZ]=world(0,track)
  const door={id:id+'-main',x:doorX,z:doorZ,thresholdDepth:1.2,length:span,width:span,normal:angle,primary:true}
  const plans=[0,height].map((y,i)=>({building:id,id:String(i+1),floorLabel:'Level '+(i+1),
    y,revision:5,partial:true,estimated:true,trainingEligible:false,mapOrigin:'generated-collision',
    glazingLines:[],rooms:[],features:[],doors:[],footprints:[],furniture:[]}))
  const [groundPlan,upper]=plans
  const pieces=[],panes=[],blocks=[],seats=[],lights=[],obstacles=[]
  // d runs inward. Maps, solids and meshes use z=-d, origin on the sill.
  function room(f,key,title,x,d,w,depth,kind='hall'){
    f.rooms.push({id:key,name:title,x,z:-d-depth,w,d:depth,kind,estimated:true})
  }
  const foot=13,landing=18.1,second=20.1,end=25.2,mid=(landing+second)/2
  room(groundPlan,'lobby','Entrance Lobby',-half,-track,2*half,foot+track)
  room(groundPlan,'lower-flight','',-2.6,foot,5.2,mid-foot,'stairs')
  room(upper,'upper-flight','',-2.6,mid,5.2,end-mid,'stairs')
  room(upper,'foyer','Wellington Foyer',-8,end,16,14)
  groundPlan.features.push({id:door.id,kind:'exit',name:'Main entrance',x:0,z:track,
    publicEntry:true,outdoors:true,to:[]})
  groundPlan.doors.push([0,track,span,0])
  for(const f of plans){
    const lower=f===groundPlan
    f.features.push({kind:'stairs',id:'main-stairs',connectionId:id+'-main-stairs',
      name:'Main stairs',x:-1.25,z:lower?-foot:-end,to:[lower?'2':'1']})
  }
  upper.features.push({kind:'counter',id:'tickets',name:'Tickets and information',x:0,z:-34.6})
  function box(x,d,y,w,h,t,color,solid=false){
    const row={x,z:-d,y,w,h,t,color}
    if(color)(color==='glass'?panes:pieces).push(row)
    if(solid)blocks.push(row)
  }
  // Keep the rain volumes in the same rotated, sill-relative frame as
  // the ceiling solids. The full stair well reaches down to the lobby.
  const shelter=[]
  function ceiling(d,w,t,color,bottom){
    const y=10.91,h=.22
    box(0,d,y,w,h,t,color,true)
    shelter.push({x:0,z:-d,w,t,bottom,top:y+h/2})
  }
  function bench(f,x,d){
    for(let k=-2;k<=2;k++)box(x,d+k*.112,f.y+.47,2.78,.1,.103,wood)
    for(const sign of sides)box(x+sign,d,f.y+.21,.14,.42,.5,iron)
    box(x,d,f.y+.26,2.78,.52,.56,null,true)
    f.furniture.push([x,-d,2.78,.56])
    seats.push([x,f.y,d])
  }
  function lamp(x,d,y){
    box(x,d,y+.04,.42,.09,.42,iron)
    box(x,d,y-.02,.35,.04,.35,LANTERN)
    lights.push([x,y-.02,-d])
  }
  const left=-half-8.4,shopFront=2.4,low=4.05
  const cafeRight=-2.78,cafeBack=19.2
  const opening=[3.25,6.65],storeX=(left-half)/2
  room(groundPlan,'store','Te Papa Store',left,shopFront,8.4,foot-shopFront,'shop')
  room(groundPlan,'cafe','Te Papa Cafe',left,foot,cafeRight-left,cafeBack-foot,'cafe')
  groundPlan.doors.push([-half,-4.95,0,3.4],[(cafeRight-half)/2,-foot,half+cafeRight,0])
  groundPlan.features.push(
    {kind:'activity',id:'lockers',name:'Lockers',x:half-1.4,z:-3.4,to:[]},
    {kind:'counter',id:'coffee',name:'Cafe counter',x:-7.8,z:-17.05,to:[]})
  function bay(l,r,a,b,tint){
    const x=(l+r)/2,d=(a+b)/2
    box(x,d,-.11,r-l,.22,b-a,tint,true)
    box(x,d,low+.11,r-l,.22,b-a,cream,true)

  }
  // One volume across both bays. The inset above the store lies inside
  // the covered lobby. Keep the stairs and L2 shop within the four-box cap.
  shelter.push({x:(left+cafeRight)/2,z:-(shopFront+cafeBack)/2,
    w:cafeRight-left,t:cafeBack-shopFront,bottom:-.22,top:low+.22})
  bay(left,-half,shopFront,foot,'#cda47a')
  bay(left,cafeRight,foot,cafeBack,'#b99a7a')
  box(left+.08,(shopFront+cafeBack)/2,low/2,.16,low,cafeBack-shopFront,cream,true)
  box(storeX+.08,shopFront+.08,low/2,8.24,low,.16,cream,true)
  box(storeX+.08,foot-.08,low/2,8.24,low,.16,cream,true)
  box((left+.16+cafeRight)/2,cafeBack-.08,low/2,cafeRight-left-.16,low,.16,wood,true)
  // Glass returns flank the open retail entrance. No wall across either path.
  for(const [a,b] of [[shopFront+.16,opening[0]],[opening[1],foot-.16]]){
    groundPlan.glazingLines.push([-half-.08,-a,-half-.08,-b])
    box(-half-.08,(a+b)/2,1.6,.04,3.2,b-a,'glass',true)
    for(const d of [a+.025,b-.025])box(-half-.08,d,1.6,.1,3.2,.05,silver,true)
  }
  box(-half-.08,shopFront/2,low/2,.16,low,shopFront,wood,true)
  box(-half-.08,(shopFront+foot)/2,(low+3.2)/2,.16,low-3.2,foot-shopFront,wood,true)
  box(-half-.08,foot/2,(low+10.8+.22)/2,.16,10.8-low-.22,foot,wood,true)
  box(-half-.08,shopFront/2,low+.11,.16,.22,shopFront,wood,true)
  box((-half+cafeRight)/2,foot,(3.2+10.8)/2,half+cafeRight,7.6,.16,wood,true)
  function furnishing(x,d,w,t,h,color){
    box(x,d,h/2,w,h,t,color,true)
    groundPlan.furniture.push([x,-d,w,t])
  }
  // Store book tables, stock bays, framed prints and low display cases.
  const palette=['#a54036','#276f69','#e5b246','#424f67',cream]
  for(const d of [5.25,9.7]){
    furnishing(storeX,d,2.1,1.05,.78,cream)
    for(let i=0;i<5;i++)for(let j=0;j<=i%3;j++)
      box(storeX-.8+i*.4,d,.81+j*.06,.34,.06,.5,palette[(i+j)%5])
    furnishing(left+.53,d,.64,3,1.68,wood)
    for(let i=0;i<10;i++)for(let j=0;j<4;j++)
      box(left+.91,d-1.29+i*.285,.26+j*.4,.12,.28,.225,palette[(i+j)%5])
    box(left+.185,d,2.58,.042,1.22,1.5,iron)
    box(left+.213,d,2.58,.014,1.08,1.36,palette[d<6?1:2])
    lamp(storeX,d,3.95)
    for(const k of sides)lamp(storeX+k*2.65,d,3.95)
  }
  // Cafe service line. Retain the cross aisle and the stair-side return.
  furnishing(-7.8,18.46,5.2,1.04,1,cream)
  box(-7.8,18.46,1.045,5.3,.09,1.13,wood)
  for(let i=0;i<32;i++)box(-10.28+i*.16,17.915,.53,.07,.9,.05,wood)
  box(-7.8,18.48,1.38,1.48,.58,.62,silver)
  for(let i=0;i<6;i++)box(-8.35+i*.22,18.46,1.73,.14,.12,.14,'#348e81')
  for(const x of [-11.8,-8.4,-4.25])lamp(x,16,3.95)
  for(const d of [14.18,17.93])bench(groundPlan,left+1.86,d)
  for(const d of [15.02,17.08]){
    const x=left+1.86
    box(x,d,.72,2.22,.08,.74,wood)
    for(const k of sides)box(x+k*.78,d,.34,.085,.68,.46,iron)
    box(x,d,.38,2.22,.76,.74,null,true)
    groundPlan.furniture.push([x,-d,2.22,.74])
  }
  // Locker fronts face the clear entrance aisle. Keep both leaf pockets free.
  furnishing(half-.47,3.55,.68,3.4,2.06,iron)
  for(let j=0;j<4;j++)for(let i=0;i<7;i++){
    const d=2.11+i*.48
    box(half-.83,d,.28+j*.5,.04,.47,.45,silver)
    box(half-.86,d-.13,.28+j*.5,.02,.1,.045,iron)
  }
  // Te Papa Client Venue Guide p8 and Tāwhiri Soundings guide p2.
  // The only street opening is the paired central slider. Fixed glazing
  // remains clear of its recessed track and the real cut in the front wall.
  for(const k of sides){
    const w=half-span/2
    groundPlan.glazingLines.push([k*span/2,0,k*half,0])
    box(k*(half-w/2),0,1.55,w,3.1,.06,'glass',true)
    const jamb=half-w/2
    for(const x of [span/2,jamb,half])box(k*x,0,1.55,.095,3.1,.13,silver,true)
    // Pale framing in the outer lights. No separate public route confirmed.
    box(k*(half-w/4),0,1.41,.074,2.82,.11,silver,true)
    box(k*(half-w/4),0,2.82,w/2,.105,.11,silver,true)
    box(k*(half-w/2),0,.065,w,.13,.12,iron)
    box(k*(half-w/2),0,1.08,w,.055,.072,silver)
    box(k*(half-.4),-5.4,2.79,.42,5.58,.42,basalt,true)
    for(const d of [10.5,14])box(k*4.3,-d,.47,.26,.94,.26,iron,true)
    for(const d of [10.5,14])box(k*4.3,-d,.95,.27,.045,.27,LANTERN)
    if(k>0)box(k*(half+.08),6.5,5.4,.16,10.8,13,k<0?wood:basalt,true)
    for(let n=0;n<13;n++)if(k>0||n<3||n>6)box(k*(half-.012),n+.5,5.4,.04,10.8,.034,k<0?'#643b27':silver)
    for(const d of [2.5,6.5,10.5])if(k>0||d!==6.5)box(k*(half-.1),d,3.1,.17,.4,.6,LANTERN)
    bench(groundPlan,k*(half-1.85),8)
    if(k>0)box(k*(half+2.6)/2,foot,5.4,half-2.6,10.8,.18,k<0?wood:basalt,true)
  }
  // The fascia projects past the clear transom. Keep the track and
  // both slider pockets behind the wall plane, clear of the header.
  box(0,0,2.99,span,.22,.11,iron,true)
  box(0,0,3.1,2*half,.1,.18,silver)
  box(0,0,6.95,2*half,7.7,.075,'glass',true)
  const fascia=2*half-1.8
  box(0,-.27,3.78,fascia,1.34,.13,'#dde1de',true)
  for(const k of sides){
    box(k*fascia*.36,-.135,3.78,.08,1.12,.14,iron)
    box(k*fascia*.36,-.34,3.78,.022,1.34,.014,basalt)
  }
  // Backed curtain wall above the lobby. No visible invented upper rooms.
  box(0,.19,17.9,2*half,14.2,.3,'#203640',true)
  box(0,-.055,17.9,2*half,14.2,.06,'glass')
  for(let n=-3;n<=3;n++)box(n*half/3,0,14.05,.11,21.9,.22,iron)
  for(const y of [4.53,6.1,7.68,9.25,10.8,12.8,14.8,16.8,18.8,20.8,22.8,24.9])
    box(0,0,y,2*half,.1,.26,iron)
  // Central folded canopy bears on the existing outer posts.
  const eave=half-.4,peak=7.06,slope=(peak-5.58)/eave
  for(let i=-8;i<8;i++){
    const w=eave/8,x=(i+.5)*w
    box(x,-2.95,peak-Math.abs(x)*slope+.1,w,.2,5.6,null,true)
  }
  ceiling(foot/2,2*half,foot,wood,-.22)
  box(0,6.5,-.11,2*half,.22,13,basalt,true)
  // Inlaid joints, flush with the existing floor datum.
  for(let k=-5;k<=5;k++)box(k,6.5,.002,.014,.004,13,'#686868')
  for(let k=1;k<13;k++)box(0,k,.002,2*half,.004,.014,'#686868')
  for(const x of [-3,0,3])lamp(x,2,10.72)
  // Two flights, 15 risers each, with a horizontal half landing.
  const step=height/30,run=(landing-foot)/15
  function rise(d){
    if(d<foot)return 0
    if(d<landing)return step*Math.min(15,1+Math.floor((d-foot)/run))
    if(d<second)return height/2
    return d<end?height/2+step*Math.min(15,1+Math.floor((d-second)/run)):height
  }
  const treads=[]
  function tread(d,t,y){
    box(0,d+.022,y-.11,5.2,.22,t-.044,basalt)
    box(0,d-t/2+.022,y-.11,5.2,.22,.044,silver)
    treads.push({x:0,z:-d,w:5.2,t,y:y-.11,h:.22})
  }
  for(const start of [foot,second])for(let i=0;i<15;i++){
    const d=start+(i+.5)*run,y=rise(d)
    tread(d,run,y)
    for(const k of [-1,0,1]){
      if(i%3===0)box(k*2.46,d,y+.48,.06,.96,.06,silver)
      box(k*2.46,d,y+.94,.1,.09,run,wood)
    }
  }
  tread(mid,second-landing,height/2)
  for(const k of sides){
    box(k*2.69,mid,5.4,.18,10.8,end-foot,k<0?wood:basalt,true)
    for(const d of [15,18,21,24])box(k*2.53,d,rise(d)+2.2,.14,.16,.55,LANTERN)
    box(k*5.3,end,7.95,5.4,5.7,.18,basalt,true)
    if(k<0)box(k*8.09,end+7,7.95,.18,5.7,14,basalt,true)
    bench(upper,k*5.65,29.1)
  }
  for(const x of [-2.46,0,2.46]){
    box(x,mid,height/2+.94,.1,.09,second-landing,wood)
    box(x,mid,height/2+.46,.06,.92,.06,silver)
  }
  blocks.push({x:0,z:-mid,y:height/2+.49,w:.1,h:.98,t:second-landing,rail:true})
  // Only the centre divider crosses the public tread footprint.
  for(const start of [foot,second])for(let n=0;n<5;n++){
    const d=start+(n*3+1.5)*run
    blocks.push({x:0,z:-d,y:rise(d)+.4,w:.09,h:1.12,t:3*run,rail:true})
  }
  ceiling(mid,5.2,end-foot,wood,-.22)
  for(const d of [10,16,22]){
    const w=d<foot?2*half:5.2
    box(0,d,8.6,w,.38,1.8,'#a39c90',true)
    box(0,d-.85,9.37,w,1.16,.055,'glass')
    for(let i=-3;i<=3;i++)box(i*w/6,d-.85,9.37,.065,1.16,.08,silver)
    box(0,d-.85,9.97,w,.07,.1,iron)
    for(const x of [-1.7,0,1.7])lamp(x,d,8.34)
  }
  box(0,end+7,height-.12,16,.24,14,basalt,true)
  // End the partial model at the rear edge of the foyer slab. This
  // represents the extent of the study, not a surveyed gallery wall.
  box(0,end+14-.09,height+2.85,16,5.7,.18,wood,true)
  box(0,end+7,10.91,16,.22,14,cream,true)
  shelter.push({x:5.2,z:-(end+7),w:26.4,t:14,bottom:height-.24,top:11.02})
  // Oct 2025 visitor map p1 places Toa Tamariki beyond the lift symbol,
  // to the right of ticketing on arrival. 2026 venue plan p2 shows the
  // same recess above Soundings; the shop is absent from its venue key.
  // https://www.tepapa.govt.nz/visit/plan-your-visit/te-papa-stores
  // https://www.tepapa.govt.nz/assets/76067/1692742329-kids-store-tepapa-800x600.jpg
  // https://cdn.myportfolio.com/a7475210-af73-435c-b756-d8bf4485399a/0b1424f0-09bf-45c9-97d9-6f750d822c43_rw_3840.jpg?h=87caad1f841837cb461d6be81c6fdc16
  // 2019 entrance and lateral view: dark tiles, pale cabinets, illuminated
  // blue fascia, activity table, books and graphic wall. Open retail edge.
  // Room extent, seat and fixture positions estimated. Original abstraction.
  // No inferred connection to the adjacent slide, lift or function rooms.
  const shopEnd=18.4,shopDepth=14,openingA=30.1,openingB=34.7
  const cyan='#7bc7da',pine='#168569',white='#eeeae1',tile='#384046'
  room(upper,'toa-tamariki','Toa Tamariki',8,end,shopEnd-8,shopDepth,'shop')
  upper.doors.push([8,-(openingA+openingB)/2,0,openingB-openingA])
  upper.features.push({kind:'counter',id:'kids-desk',name:'Toa Tamariki',x:15.6,z:-34.75,to:[]})
  const retail=(x,d,y,w,h,t,col,solid=false)=>box(x,d,height+y,w,h,t,col,solid)
  function fit(x,d,w,t,h,col){
    retail(x,d,h/2,w,h,t,col,true)
    upper.furniture.push([x,-d,w,t])
  }
  // Butt both slabs to the existing foyer. Keep the four rain volumes
  // by covering the contiguous upper floor as a single rectangle.
  retail(13.2,end+7,-.12,10.4,.24,14,tile,true)
  retail(13.2,end+7,5.81,10.4,.22,14,cream,true)
  retail(13.2,end+.09,2.85,10.4,5.7,.18,cyan,true)
  retail(13.2,end+13.91,2.85,10.4,5.7,.18,white,true)
  retail(shopEnd-.09,end+7,2.85,.18,5.7,13.64,cyan,true)
  for(const [a,b] of [[end+.18,openingA],[openingB,end+13.82]]){
    upper.glazingLines.push([8.09,-a,8.09,-b])
    retail(8.09,(a+b)/2,1.6,.06,3.2,b-a,'glass',true)
    for(const d of [a+.05,b-.05])retail(8.09,d,1.6,.16,3.2,.1,silver,true)
    retail(8.09,(a+b)/2,.09,.14,.18,b-a,iron,true)
  }
  retail(8.09,end+7,4.45,.18,2.5,13.64,cyan,true)
  retail(7.97,32.4,3.88,.06,.95,4.3,iron)
  for(let i=1;i<13;i++)retail(8.22+i*.74,end+7,5.635,.075,.13,13.64,silver)
  for(let i=1;i<12;i++)retail(8+.85*i,end+7,.0015,.011,.003,13.64,'#59605d')
  for(let i=1;i<16;i++)retail(13.2,end+.85*i,.0015,10,.003,.011,'#59605d')
  const colours=[pine,'#e69a37','#db6457','#385a85',cream,'#d9bd51']
  for(let j=0;j<24;j++){
    const d=25.86+j*.55
    const h=1.1+.8*Math.sin(.44*j)+.22*Math.cos(1.33*j)
    retail(18.2,d,1.34+h/2,.035,h,.544,j%4===0?'#4a9bb6':'#5eb4c6')
  }
  for(const d of [26.96,29.72,32.48,35.24,38]){
    fit(17.78,d,.82,1.92,.56,white)
    for(const k of sides)retail(17.78,d+k*.925,1.05,.82,1,.07,white,true)
    for(const y of [.59,1.05,1.51]){
      retail(17.78,d,y,.82,.06,1.79,white,true)
      for(let j=0;j<6;j++){
        const h=.23+.04*(j%3)
        retail(17.67,d-.735+j*.294,y+.03+h/2,.21,h,.254,colours[(j+Math.round(y*4))%6])
        retail(17.56,d-.735+j*.294,y+.09+h/2,.015,.07,.15,white)
      }
    }
  }
  // Activity table with seat at the far side facing the tabletop.
  fit(13.5,28.35,3,1.18,.81,null)
  retail(13.5,28.35,.765,3,.09,1.18,wood)
  for(const k of sides)for(const t of sides)
    retail(13.5+1.35*k,28.35+.48*t,.36,.12,.72,.12,iron)
  bench(upper,13.5,30.65)
  // Mark usable floor on the seating side, not the solid table centre.
  upper.features.push({kind:'activity',id:'kids-table',name:'Activity table',x:13.5,z:-29.65,to:[]})
  for(let j=0;j<5;j++)retail(12.42+.54*j,28.35,.829,.42,.038,.57,colours[j])
  fit(15.25,36.35,2.86,1.12,1.02,pine)
  retail(15.25,36.35,1.055,2.86,.07,1.12,wood)
  retail(15.8,36.35,1.24,.11,.3,.13,iron)
  retail(15.8,36.35,1.5,.64,.4,.085,iron)
  for(const d of [27.72,37.04]){
    fit(10.52,d,1.56,2.04,.84,wood)
    for(let j=0;j<4;j++)for(let n=0;n<3;n++)
      retail(10.52+(n-1)*.47,d+(j-1.5)*.46,.95,.42,.22,.39,colours[(n+j)%6])
  }
  for(const x of [10.05,13.75,16.7])for(const d of [27.6,32.4,36.7]){
    retail(x,d,4.76,.034,1.88,.034,iron)
    lamp(x,d,height+3.75)
  }

  for(const x of [-6,-3,0,3,6])for(const d of [27,31,35,38])lamp(x,d,10.72)
  box(0,36.2,height+.52,9,1.04,1.35,silver,true)
  box(0,36.2,height+1.08,9.14,.09,1.44,iron)
  upper.furniture.push([0,-36.2,9,1.35])
  for(const x of [-3.6,-1.8,0,1.8,3.6]){
    box(x,36.2,height+1.33,.08,.41,.09,iron)
    box(x,36.2,height+1.54,.66,.41,.09,iron)
    box(x,36.14,height+1.54,.57,.32,.02,'#4f7781')
  }
  box(0,36.2,8.66,9.5,.83,.24,iron)
  for(const x of [-3,3])box(x,36.2,9.92,.035,1.76,.035,iron)

  let terrain,floor,origin,open=0
  box(half-.47,3.55,2.29,.8,.46,2.4,iron,true)
  const leaves=sides.map(k=>({k,rect:[k*span/4,0,track,span/2,2.88,.086]}))
  const slider=(k,t)=>k*(span/4+(span/2+.09)*t)
  function sync(){
    for(const leaf of leaves){
      const x=slider(leaf.k,open)
      leaf.rect[0]=x
      if(leaf.mesh)leaf.mesh.position.x=x
      if(leaf.hit){
        const [a,b]=world(x,track)
        leaf.hit.x=origin.x+a;leaf.hit.z=origin.z+b
      }
    }
  }
  let last=0,held=false
  function update(mount=false){
    const p=G.player?.pos
    if(!origin||!p||floor==null)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    if(mount!==true&&dt<.004)return
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const target=Math.abs(x)<3.3&&Math.abs(z-track)<4.8&&Math.abs(p.y-origin.y-floor)<3?1:0
    const stroke=span/2+.09,current=open*stroke
    let next=mount===true?current:current+stroke*Math.max(-dt*3,Math.min(dt*3,target-open))
    const radius=Math.max(.4,G.player.shape?.r??.4)+.01
    const dz=Math.max(0,Math.abs(z-track)-.043),y=p.y-origin.y-floor
    held=false
    if(dz<radius&&y<2.88&&y> -2){
      const reach=Math.sqrt(radius*radius-dz*dz)
      const lo=Math.abs(x)-span/2-reach,hi=Math.abs(x)+reach
      if(current<=lo)next=Math.min(next,lo)
      else if(current>=hi)next=Math.max(next,hi)
      else if(mount===true)next=hi<=stroke?stroke:lo>=0?0:Math.min(2.8,hi)
      else next=Math.abs(x)>current+span/4?Math.min(current,next):Math.max(current,next)
      held=next<=lo?stroke>lo:next<hi||stroke<hi
    }
    if(next===current)return
    open=next/stroke
    sync()
  }
  // The live raster follows the actual leaves, including mid travel.
  // Stair rails follow the local support height, not a flat floor datum.
  function ink(f,x,z,w,t){
    for(const r of f.rooms){
      const a=Math.max(x-w/2,r.x),b=Math.min(x+w/2,r.x+r.w)
      const u=Math.max(z-t/2,r.z),v=Math.min(z+t/2,r.z+r.d)
      if(b<a-.001||v<u-.001)continue
      const lo=Math.max(r.x,a-.035),hi=Math.min(r.x+r.w,b+.035)
      const top=Math.max(r.z,u-.035),bottom=Math.min(r.z+r.d,v+.035)
      f.footprints.push({kind:'partition',points:[[lo,top],[hi,top],[hi,bottom],[lo,bottom]]})
    }
  }
  for(const p of blocks){
    const low=p.y-p.h/2,high=p.y+p.h/2
    if(p.rail){
      const f=-p.z<mid?groundPlan:upper
      obstacles.push([p.x,f.y,p.z,p.w,p.h,p.t])
      ink(f,p.x,p.z,p.w,p.t)
    }else{
      obstacles.push([p.x,low,p.z,p.w,p.h,p.t])
      for(const f of plans)if(low<f.y+1.85&&high>f.y+.13&&p.h>2)ink(f,p.x,p.z,p.w,p.t)
    }
  }
  const opened=obstacles.concat(leaves.map(l=>[slider(l.k,1),...l.rect.slice(1)]))
  for(const l of leaves)obstacles.push(l.rect)
  const reviewObstacles=()=>!held&&open<=1&&leaves.every(l=>l.hit&&l.mesh?.parent)?opened:obstacles
  const support=(x,z)=>x<=cafeRight&&-z<=cafeBack+.1?0:rise(-z)
  const locate=(x,z)=>plans.find(f=>f.rooms.some(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z-.0001&&z<=r.z+r.d+.0001))
  function outside(x,z){
    return z>=0&&z<=16&&Math.abs(x)<=6||z>=track&&z<0&&Math.abs(x)<=half
  }
  function grade(x,z){
    const t=Math.max(0,Math.min(1,(z-1)/15))
    return floor+(terrain(...world(x,z))+.016-floor)*t
  }
  return {id,door,entryId:id+'-main',edgeHall:true,approach:12,pitch:-.08,
    wall(){},roof(){return null},splitContact:i=>i===edge,tickEntry:update,
    components:[{id:'main-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'lamp-'+i,glass:false,lightSource:true,light:{kind:'panel',position,
        floorId:-position[2]>=mid?'2':'1',color:'#ffe2bc',control:'always',groupId:id}}))],
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(locate(x,z)||outside(x,z)){
        update()
        const y=support(x,z)
        return blocks.some(p=>p.y+p.h/2>y+.13&&p.y-p.h/2<y+1.85&&
          Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.t/2)||
          Math.abs(z-track)<.043&&leaves.some(l=>Math.abs(x-slider(l.k,open))<=span/4+1e-8)
      }
      let hit=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[u,v]=rim[j]
        if((b>pz)!==(v>pz)&&px<(u-a)*(pz-b)/(v-b)+a)hit=!hit
      }
      return hit
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(outside(x,z)){update();return grade(x,z)}
      if(locate(x,z)){update();return floor+support(x,z)}
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),f=locate(x,z)
      if(!f||z>=track)return
      const r=f.rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z-.0001&&z<=q.z+q.d+.0001)
      const stair=r.kind==='stairs'
      if(Math.abs(y+terrain(doorX,doorZ)-floor-(stair?rise(-z):f.y))>1.65)return
      return {name,building:id,plans,obstacles,reviewObstacles,outline:true,id:f.id,x,z,planAngle:-angle,
        room:stair?'Main stairs':r.name}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground;origin=offset
      // Sample the occupied slab independently of the high rear wing.
      floor=ground(dx,dz)
      for(const x of [-half,0,half])for(const d of [0,3,6,9,13])
        floor=Math.max(floor,ground(...world(x,-d)))
      floor+=.09
      b.doors.push({...door,y:floor})
      if(!store)return
      for(const p of [...blocks,...treads]){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y
        store.add(solid(offset.x+x,offset.z+z,p.w/2,p.t/2,angle,y-p.h/2,y+p.h/2,p.h<=.24?'roof':'smooth',{noGrip:true,stair:treads.includes(p)}))
      }
      for(const leaf of leaves)leaf.hit=null
      update(true)
      for(const leaf of leaves){
        const [x,z]=world(slider(leaf.k,open),track)
        leaf.hit=store.add(solid(offset.x+x,offset.z+z,span/4,.043,angle,offset.y+floor,
          offset.y+floor+2.88,'smooth',{noGrip:true,sweepRadius:4.55}))
      }
      sync()
    },
    drawElevation(b,{i,box,quad,T,parent,signs}){
      if(i!==edge)return false
      const base=floor??b.base
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle,p.color)
      }
      if(terrain){
        function pt(a,t){
          const [x,z]=world(a,t)
          return [x,grade(a,t),z]
        }
        for(let k=-6;k<6;k++)for(let j=0;j<16;j++){
          const tint=k===-3||k===2?'#998678':(j+k)%2?'#c1ab97':'#baa492'
          quad(pt(k,j),pt(k,j+1),pt(k+1,j+1),pt(k+1,j),tint)
        }
      }
      for(const [text,d,y,w] of [['Museum of New Zealand Te Papa Tongarewa',-.35,3.78,fascia-.3],
        ['Tickets',36.06,8.66,4.1]]){
        const [a,c]=world(0,-d)
        signs.push({name:text,engraved:true,theme:{tint:d<0?'#dde1de':iron},plaque:base+y,
          projection:.055,letterHeight:.32,front:{a,c,nx:Math.sin(angle),nz:Math.cos(angle),l:w}})
      }
      for(const [title,x,d,y,yaw,w] of [
        ['Toa Tamariki',7.928,32.4,height+3.88,angle-Math.PI/2,3.5],
        ['Te Papa Store',-half+.015,4.95,3.56,angle+Math.PI/2,3.35],
        ['Te Papa Cafe',(-half+cafeRight)/2,foot-.085,3.62,angle,2.45],
        ['Lockers',half-.89,3.55,2.27,angle-Math.PI/2,2.2]
      ]){
        const [a,c]=world(x,-d)
        signs.push({name:title,engraved:true,theme:{tint:iron},plaque:base+y,projection:.035,
          letterHeight:.19,front:{a,c,nx:Math.sin(yaw),nz:Math.cos(yaw),l:w}})
      }
      const root=new T.Group()
      root.position.set(dx,base,dz);root.rotation.y=angle
      parent.add(root)
      const axes=[dx,dz,Math.cos(angle),Math.sin(angle)]
      const release=bindVisitSlab(terrain,parent,axes,[[left,-half,shopFront,foot],[left,cafeRight,foot,cafeBack]])
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,shelter)
      parent.addEventListener('removed',function retire(){
        parent.removeEventListener('removed',retire)
        release?.()
        for(const l of leaves)if(l.mesh?.parent===root)l.mesh=null
        covers.delete(root)
      })
      const unit=new T.BoxGeometry(),glass=new T.MeshPhongMaterial({color:0x84b9bd,
        opacity:.25,transparent:true,side:T.DoubleSide,depthWrite:false,shininess:65})
      const fixed=new T.InstancedMesh(unit,glass,panes.length)
      panes.forEach((p,k)=>fixed.setMatrixAt(k,new T.Matrix4().makeScale(p.w,p.h,p.t).setPosition(p.x,p.y,p.z)))
      fixed.userData={componentId:id+'/main-glass',glass:true,lightSource:false}
      fixed.onBeforeRender=update
      root.add(fixed)
      const steel=new T.MeshStandardMaterial({color:silver,roughness:.37,metalness:.42})
      for(const k of sides){
        const tilt=-k*Math.atan(slope)
        const length=Math.hypot(eave,peak-5.58)
        // Miter the ridge ends while retaining the square eave cuts.
        function folded(depth){
          const g=unit.clone(),p=g.attributes.position
          for(let i=0;i<p.count;i++)if(k*p.getX(i)<0)
            p.setX(i,p.getX(i)-k*slope*depth*p.getY(i)/length)
          g.computeVertexNormals()
          fixed.addEventListener('dispose',()=>g.dispose())
          return g
        }
        const wing=new T.Mesh(folded(.2),steel)
        wing.rotation.z=tilt
        wing.scale.set(length,.2,5.6)
        wing.position.set(k*eave/2,(peak+5.58)/2+.1,2.95)
        root.add(wing)
        const ribShape=folded(.15)
        for(const z of [.4,2.95,5.58]){
          const rib=new T.Mesh(ribShape,steel)
          rib.rotation.z=tilt
          rib.scale.set(length,.15,.095)
          rib.position.set(k*eave/2,(peak+5.58)/2-.078,z)
          root.add(rib)
        }
      }
      for(const leaf of leaves){
        const group=leaf.mesh=new T.Group()
        group.position.z=track
        root.add(group)
        function part(x,y,w,h,d,mat){
          const mesh=new T.Mesh(unit,mat)
          mesh.scale.set(w,h,d);mesh.position.set(x,y,0)
          mesh.userData={glass:mat===glass,lightSource:false}
          group.add(mesh)
        }
        part(0,1.44,span/2-.045,2.82,.038,glass)
        for(const k of sides){
          part(k*(span/4-.024),1.44,.048,2.88,.085,steel)
          part(0,1.44+k*1.4,span/2,.08,.085,steel)
        }
        part(0,1.06,span/2,.055,.048,steel)
      }
      sync()
      for(const [x,y,d] of seats){
        const [a,c]=world(x,-d)
        // The near cafe row faces inward toward its own tabletop.
        const cafeRow=y===0&&x===left+1.86
        const yaw=cafeRow&&d<16?angle+Math.PI:angle
        addBench(parent,new T.Matrix4().makeRotationY(yaw).setPosition(a,base+y,c),origin,{get inside(){
          const p=G.player?.pos
          if(!p||!origin)return false
          if(cafeRow){
            const [u,v]=local(p.x-origin.x,p.z-origin.z)
            if(Math.abs(p.y-origin.y-base)>1.05||locate(u,v)!==groundPlan)return false
            const gap=(v+d)*(d<16?1:-1)
            // Approach from the clear end beside the table, too. The
            // counter cuts off the rear aisle of the second row.
            if(u-x>1.39)return u-x<=2.42&&gap>=-.55&&gap<=.55
            if(u-x< -1.39)return false
            // Stay on the aisle side of the table. Zero reattaches
            // an occupied seat after a streamed tile replacement.
            return gap>=-.025&&gap<=1.26
          }
          if(y!==height||x!==13.5)return Math.abs(p.y-origin.y-base-y)<1.2&&!!locate(...local(p.x-origin.x,p.z-origin.z))
          if(Math.abs(p.y-origin.y-base-y)>.57)return false
          const [u,v]=local(p.x-origin.x,p.z-origin.z)
          if(locate(u,v)?.y!==y||Math.abs(u-x)>1.39)return false
          const gap=v+d
          if(Math.abs(gap)<.025)return true
          return gap>=.28&&gap<=1.26
        }})
      }
      for(const [x,y,z] of lights.filter(([x,,z])=>x===0&&[-10,-22,-35].includes(z)||x===storeX&&z===-5.25||x===-8.4||x===13.75&&z===-32.4||x===16.7&&z===-36.7)){
        const lamp=new T.PointLight(0xffe2bc,22,10,2)
        lamp.position.set(x,y-.1,z)
        lamp.userData.lightSource=true
        root.add(lamp)
      }
      fixed.addEventListener('dispose',()=>{unit.dispose();glass.dispose();steel.dispose()})
      return true
    }
  }
}
