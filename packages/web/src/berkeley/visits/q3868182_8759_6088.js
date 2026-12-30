// Museo di Roma in Trastevere, Q3868182, Piazza di Sant'Egidio 1/B.
// map-ref: Q3868182-PT. Inspected 2026-12-28. OSM contributors, way
// 203295310 museum, garden 203295312, OpenFreeMap 20261220_080001_pt
// 14/8759/6088. Official location 41.889926,12.469065 is a piazza pin.
// https://www.museodiromaintrastevere.it/it/orari-indirizzi/museo-di-roma-trastevere
// https://www.museodiromaintrastevere.it/it/infopage/accessibilit-disabili
// https://museodiromaintrastevere.it/it/infopage/il-chiostro
// Operator confirms eight exterior steps, tactile plan inside left,
// glazed exhibition walk and benches. Lawn opens only for special events.
// Front (2020 filename) and reverse oblique (February 2024 upload path):
// https://www.museodiromaintrastevere.it/sites/default/files/f_didattica/2020_10_08%20immagine_MRT_%20outside_piazza%20Sant%27Egidio_2_1050.jpg
// https://www.visitlazio.com/app/uploads/2024/02/museo_di_roma_in_trastevere-Foto-Italia.it_.jpg
// Interior and courtyard, capture years unknown:
// https://www.museodiromaintrastevere.it/sites/default/files/f_infopage/Chiostro%20S.Egidio.jpg
// https://www.museodiromaintrastevere.it/sites/default/files/f_infopage/Chiostro_1050_0.jpg
// https://image.wmsm.co/3a02ef066c6ab08882e3a7c1b18aae6e/museo-di-roma-in-trastevere-4.jpg?quality=80&width=1280
// PT south refectory, operator dimensions, five cloister-facing openings,
// five vault bays and 70-seat conference configuration, checked 2026-12-28.
// https://museodiromaintrastevere.it/it/infopage/la-sala-multimediale
// https://www.museodiromaintrastevere.it/sites/default/files/f_infopage/Sala%20Multimediale.jpg
// https://www.estateromana.com/proposte/le-parole-delle-scrittrici-museo-di-roma-in-trastevere/
// 2026 public talks. Event layout only. The first bay meets the enclosed
// walk, the other four are closed to the lawn. Pitch, seat rows, orientation,
// fittings and opening offsets inferred. No new external access.
// Partial PT. No dimensioned public floor sheet or Street View verified.
// Estimate entrance station from the piazza information point and photos.
// Bay pitch, vestibule, display arrangement, hinges, heights and stair
// runs are estimates. Keep No. 1's staffed platform, lift, upper floor,
// WC and other exhibition wings outside this visit until routes are known.
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {handmade} from '../handmade.js'

const id='Q3868182',name='Museo di Roma in Trastevere'
const peach='#d29474',stone='#e2cfb1',cream='#f5e8cc',wood='#634235'
const iron='#403936',wine='#852f39',tile='#a56149',grey='#756e67'
const sides=[-1,1],rise=1.32,run=.34,landing=1.7,end=landing+8*run,depth=1.96

export function apply(data,frame,key,i,j){
  if(i!==8759||j!==6088)return
  const [X,Z]=frame.position(41.889926,12.469065)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.authored||b.protected||b.campusArt||b.model||b.profile||b.part||b.lift||b.residence||b.tiered)continue
    if(b.rim?.length!==1||Math.hypot(b.x-X,b.z-Z)>65)continue
    const ring=b.rim[0]
    const find=(x,z)=>ring.findIndex(([p,q])=>Math.hypot(p-X-x,q-Z-z)<1.4)
    const north=find(-9.4,-17.4),south=find(3.9,20.8),a=find(-14.3,-4.1),bEnd=find(-7.2,15.5)
    if(Math.min(north,south,a,bEnd,find(-20.5,33.3))<0)continue
    const edge=(p,q)=>(p+1)%ring.length===q?p:(q+1)%ring.length===p?q:-1
    const front=edge(north,south),rear=edge(a,bEnd)
    if(front<0||rear<0)continue
    const [nx,nz]=ring[north],[sx,sz]=ring[south],length=Math.hypot(nx-sx,nz-sz)
    const c=(nx-sx)/length,s=(sz-nz)/length,angle=Math.atan2(s,c)
    const ox=nx-12*c,oz=nz+12*s
    const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
    const local=(p,q)=>[(p-ox)*c-(q-oz)*s,(p-ox)*s+(q-oz)*c]
    const rim=ring.map(p=>local(...p))
    const link=viaPaglia(data,X,Z)
    const art=museum(world,local,angle,rim,front,rear,north,south,a,bEnd,link)
    Object.assign(b,handmade,{name,campusArt:art,anchor:art.door,height:11.12,
      levels:2,shape:'flat',pitched:false,unknown:false,colour:peach,tile:'#995d46'})
    if(data.mask){
      const prior=data.mask.paving
      data.mask.paving=(x,z)=>art.paved(x,z)||prior?.(x,z)
    }
    return
  }
}

function museum(world,local,angle,rim,front,rear,north,south,a,bEnd,link){
  const [dx,dz]=world(0,0),half=.98,head=3.12
  const door={x:dx,z:dz,normal:angle,length:half*2,width:half*2,primary:true,thresholdDepth:depth-.08}
  const L=rim[bEnd][0],R=rim[a][0],back=(rim[a][1]+rim[bEnd][1])/2
  const wallZ=-4.6,hallLeft=-4.35,hallRight=2.4,H=4.72,top=11.12-rise
  // QA 136fd4775d: the estimated vestibule return ended at x=-.15,
  // directly across the portal axis. End the opening at the inside face
  // of the mapped arcade return. The span is inferred, not surveyed.
  const left=-3.15,right=R-.12,span=right-left,midDoor=(right+left)/2
  const rooms=[
    {id:'entry',name:'Ingresso',kind:'hall',x:hallLeft,z:wallZ,w:hallRight-hallLeft,d:-wallZ},
    {id:'portico',name:'Chiostro',kind:'room',x:L,z:back,w:R-L,d:wallZ-back}
  ]
  // Align the surveyed south wing to the cloister return. Require the
  // measured room to fit the actual shell, independently of ring winding.
  const turn=rear===bEnd?(bEnd+rim.length-1)%rim.length:bEnd
  const [ex,ez]=rim[turn===bEnd?(turn+1)%rim.length:turn]
  const near=rim[bEnd][1],far=wallZ-23
  const slope=(ex-L)/(ez-near),faceAt=z=>L+slope*(z-near)
  const courtEnd=Math.max(far,ez)
  const edgeX=Math.min(L,faceAt(courtEnd))-.18,outerX=edgeX-5
  // Raised speaker deck is floor support, not a wall or a room obstacle.
  const dais={x:edgeX-2.5,z:far+1.64,w:4.8,d:3.08,h:.14}
  function inShell(x,z){
    let yes=false
    for(let i=0,j=rim.length-1;i<rim.length;j=i++){
      const [a,b]=rim[i],[u,v]=rim[j]
      if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes
    }
    return yes
  }
  // The garden edge need not be as long as the room. Fit only the
  // four fixed glazed bays to the measured court edge; masonry continues
  // beyond the return. Check the wing on both sides of each ring vertex.
  const cuts=[wallZ+.095,far-.095,...rim.flatMap(([,z])=>
    z<wallZ&&z>far?[z-.001,z+.001]:[])]
  const hall=near-courtEnd>=11&&Number.isFinite(edgeX)&&Math.abs(slope)<.17&&
    cuts.every(z=>[outerX-.095,edgeX-2.5,edgeX+.02].every(x=>inShell(x,z))&&
      !rim.some(([x,t])=>x>outerX-.095&&x<edgeX+.02&&t>far-.095&&t<wallZ+.095))
  const onDeck=(x,z)=>hall&&Math.abs(x-dais.x)<=dais.w/2&&Math.abs(z-dais.z)<=dais.d/2
  if(hall)rooms.push({id:'refettorio',name:'Sala multimediale',kind:'room',
    x:outerX,z:far,w:5,d:23})
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d+.0001)
  const parts=[],blocks=[],lights=[],seats=[],panes=[]
  const plan={id:'PT',building:id,revision:5,floorLabel:'PT',y:0,rooms,estimated:true,
    partial:true,trainingEligible:false,source:'https://www.museodiromaintrastevere.it/it/infopage/accessibilit-disabili',
    doors:[[0,0,2*half,0],[midDoor,wallZ,span,0]],windows:[],furniture:[],footprints:[],
    features:[{id:id+'-1b',kind:'exit',name:"Piazza di Sant’Egidio",x:0,z:0,
      publicEntry:true,outdoors:true,to:[]}]}
  const plans=[plan]
  function box(x,y,z,w,h,d,col,solid=false,roll=0,yaw=0){
    const p={x,y,z,w,h,d,col,roll,yaw}
    if(col==='glass')panes.push(p)
    else parts.push(p)
    if(solid)blocks.push(p)
  }
  const wall=(x,z,w,d,height=H,col=cream)=>box(x,height/2,z,w,height,d,col,true)
  // Street wall. Every sash replaces masonry over the full wall thickness.
  function skin(l,r,y,h,col){
    if(r>l)box((l+r)/2,y+h/2,0,r-l,h,.42,col,true)
  }
  function sash(x,y,w,h){
    box(x,y+h/2,0,w,h,.045,'glass',true)
    for(const k of sides){
      box(x+k*w/2,y+h/2,0,.105,h,.49,stone)
      box(x,y+h/2+k*h/2,0,w+.2,.12,.51,stone)
    }
    for(let j=-3;j<=3;j++)box(x+j*w/8,y+h/2,.17,.034,h,.035,iron)
    box(x,y+h*.52,.17,w,.045,.04,iron)
    if(y<2&&x>hallLeft&&x<R)plan.windows.push([x,0,w,0])
  }
  const west=rim[south][0],east=rim[north][0]
  let cursor=west
  for(const x of [-23,-13,-7.25,-2.65,0,3.9,8.3]){
    const radius=x===0?half:.71
    skin(cursor,x-radius,-3,H+3,peach)
    if(x===0){
      skin(-half,half,head,H-head,peach)
      for(const k of sides)box(k*(half+.1),head/2,.225,.2,head,.16,stone)
      box(0,head+.12,.23,2.48,.24,.22,stone)
    }else{
      skin(x-radius,x+radius,-3,3.93,peach)
      sash(x,.93,radius*2,2.25)
      skin(x-radius,x+radius,3.18,H-3.18,peach)
    }
    cursor=x+radius
  }
  skin(cursor,east,-3,H+3,peach)
  cursor=west
  for(const x of [-22,-12,2.5]){
    const w=x>0?2.4:1.55
    skin(cursor,x-w/2,H,top-H,peach)
    skin(x-w/2,x+w/2,H,1.32,peach)
    sash(x,H+1.32,w,2.36)
    skin(x-w/2,x+w/2,H+3.68,top-H-3.68,peach)
    cursor=x+w/2
  }
  skin(cursor,east,H,top-H,peach)
  box((west+east)/2,top-.11,0,east-west,.23,.89,wood)
  box(-10.25,2,.265,2.85,2.3,.1,wine)
  for(let j=0;j<3;j++){
    box(-5.92+j*.87,1.95,.265,.78,2.65,.095,[wood,wine,grey][j])
    box(-5.92+j*.87,2.6,.32,.61,.1,.03,cream)
  }
  // Keep unvisited street bays separate from the public vestibule.
  for(const [x,w] of [[(west+hallLeft)/2,hallLeft-west],[(hallRight+east)/2,east-hallRight]]){
    box(x,-.12,-2.3,w,.24,4.6,tile)
    box(x,H+.11,-2.3,w,.22,4.6,cream)
  }
  // Ground floor. The partial lobby opens into a single glazed arcade.
  wall(hallLeft,-2.3,.22,4.6)
  wall(hallRight,-2.3,.24,4.6)
  wall(R,(wallZ+back)/2,.24,wallZ-back)
  if(!hall)wall(L,(wallZ+back)/2,.3,wallZ-back)
  else{
    const mouth=wallZ-2.3
    // Continuous portico return into the easternmost bay. Leave the
    // other glazed doors closed. They are not exits into the garden.
    const strip=L-edgeX
    rooms[1].x=edgeX;rooms[1].w=R-edgeX
    plan.doors.push([edgeX,mouth,0,1.84])
    wall(edgeX,(mouth+.92+wallZ)/2,.2,wallZ-mouth-.92)
    wall(edgeX,(back+mouth-.92)/2,.2,mouth-.92-back)
    box(edgeX,(H+3)/2,mouth,.2,H-3,1.84,cream,true)
    wall(edgeX-2.5,wallZ,5,.18)
    wall(edgeX-2.5,far,5,.18)
    wall(outerX,wallZ-11.5,.18,23)
    if(strip>.01)wall((edgeX+L)/2,wallZ,strip,.27)
    // Match all four fixed lights to the actual edge. Solid glazing
    // and horizontal and vertical rails share the same rotation.
    const rot=Math.atan(slope),stretch=Math.hypot(1,slope)
    const leaf=(lo,hi,h,t,d,color,solid=false)=>{
      const z=(lo+hi)/2
      box(faceAt(z),h,z,d,t,(hi-lo)*stretch,color,solid,0,rot)
    }
    let z=near
    for(let n=1;n<=4;n++){
      const m=near+(courtEnd-near)*(n-.5)/4
      leaf(m+.94,z,H/2,H,.28,peach,true)
      leaf(m-.94,m+.94,(3+H)/2,H-3,.28,peach,true)
      for(const k of sides){
        const p=m+k*.895
        leaf(p-.045,p+.045,1.5,3,.18,wood)
        const q=m+k*.445
        leaf(q-.405,q+.405,1.65,2.56,.052,'glass')
        leaf(q-.405,q+.405,.185,.37,.12,wood)
        leaf(q-.405,q+.405,2.965,.07,.12,wood)
      }
      leaf(m-.04,m+.04,1.5,3,.15,wood)
      blocks.push({x:faceAt(m),z:m,w:.12,d:1.88*stretch,h:3,y:1.5,yaw:rot})
      plan.windows.push([faceAt(m),m,0,1.88])
      z=m-.94
    }
    leaf(ez,z,H/2,H,.28,peach,true)
    if(ez>far){
      wall(edgeX,(ez+far)/2,.16,ez-far)
      const gap=ex-edgeX
      if(gap>.08)wall((ex+edgeX)/2,ez,gap,.16)
    }
    leaf(ez,near,(H+top)/2,top-H,.28,peach)
    leaf(ez,near,-1.5,3,.28,peach,true)
    // Finish the deep sills out to the court without laying a second
    // slab across the hall. Stop foot movement on the inboard edge.
    blocks.push({x:edgeX+.04,z:(back+far)/2,w:.08,d:back-far,h:3,y:1.5,yaw:0})
    const cx=edgeX-2.5
    // Static visitor path (core.js HERO_RADIUS=.4): ±.595 aisle,
    // z=-9.23 first row centreline crossing; walk through to -24.05,
    // turn to x=cx+1.84 at the desk end, cross +.14 to z=-25.75.
    // Table aisle 1.02 deep, right approach 1.1 wide, .48 cushions.
    // Standard .40 m radius. 11 rows of six and a front row of four.
    // 1.34 pitch minus .44 including back = .90 m. Centre aisle 1.19.
    for(let n=0;n<12;n++){
      const z=wallZ-3.96-n*1.34
      for(const d of [-1.97,-1.4,-.83,.83,1.4,1.97]){
        if(n===11&&Math.abs(d)>1.4)continue
        const x=cx+d
        box(x,.435,z,.47,.09,.44,wine)
        box(x,.72,z+.195,.47,.48,.05,wine)
        for(const k of sides)box(x+.18*k,.195,z,.04,.39,.36,iron)
        blocks.push({x,z,w:.47,d:.44,y:.48,h:.96,yaw:0})
        seats.push([x,z,.47,.48,Math.PI])
      }
    }
    // Lecturer table, shallow dais, side monitor, lectern and screen.
    box(cx,dais.h/2,dais.z,dais.w,dais.h,dais.d,wood)
    for(const dx of [-.9,-.3,.3,.9]){
      box(cx+dx,.565,far+1.12,.46,.11,.45,wine,true)
      box(cx+dx,.86,far+.94,.46,.48,.09,wine,true)
      for(const k of sides)box(cx+dx+.18*k,.325,far+1.12,.035,.37,.32,iron)
      seats.push([cx+dx,far+1.12,.46,.48,0,.14])
    }
    const desk=far+2.68
    box(cx,1.01,desk,2.6,.1,.63,wood,true)
    for(const dx of [-.9,-.3,.3,.9]){
      box(cx+dx,1.15,desk+.14,.023,.18,.023,iron)
      box(cx+dx,1.26,desk+.14,.047,.04,.085,grey)
    }
    for(const k of sides)box(cx+k*1.16,.55,desk,.08,.82,.6,wood,true)
    box(cx+.94,1.27,desk,.52,.42,.08,iron,true)
    box(cx-1.73,.73,desk,.5,1.18,.46,wood,true)
    box(cx-1.73,1.43,desk,.02,.22,.02,iron)
    box(cx,2.32,far+.16,3.72,2.11,.14,cream,true)
    box(cx,3.44,far+.19,3.92,.13,.2,iron)
    box(cx+.56,3.5,wallZ-11.5,.52,.19,.44,grey)
    box(cx+.56,4.123,wallZ-11.5,.05,1.056,.05,iron)
    for(let n=0;n<5;n++){
      const z=mouth-n*4.6
      lights.push([cx,4.02,z])
      box(cx,4.38,z,.06,.64,.06,iron)
      box(cx,4.02,z,.6,.08,.26,'light')
    }
  }
  for(const [l,r] of [[L,left],[right,hallRight]])wall((l+r)/2,wallZ,r-l,.27)
  box(midDoor,4.14,wallZ,span,1.16,.27,cream,true)
  for(const r of rooms){
    const x=r.x+r.w/2,z=r.z+r.d/2
    box(x,-.12,z,r.w,.24,r.d,tile)
    const soffit=r.id==='portico'?5.5:H
    box(x,soffit+.11,z,r.w,.22,r.d,cream,true)
  }
  // Six arch bays face the garden. Each round head is segmented into
  // translucent and opaque portions on opposite sides of the same curve.
  // Museum quotes the portico height as 5.50 m. Local H is the
  // adjacent vestibule soffit. Close only the returns above that datum.
  const arcade=5.5
  const portico=rooms[1]
  box(portico.x+portico.w/2,(arcade+H)/2,wallZ,portico.w,arcade-H,.27,cream)
  for(const x of [portico.x,R])box(x,(arcade+H)/2,(wallZ+back)/2,.24,arcade-H,wallZ-back,cream)
  const pitch=(R-L)/6,w=pitch-.49,spring=2.86
  box((L+R)/2,-1.5,back,R-L,3,.45,peach,true)
  box((L+R)/2,(arcade+top)/2,back,R-L,top-arcade,.45,peach,true)
  for(let i=0;i<=6;i++){
    const x=L+i*pitch
    wall(x,back,.49,.48,arcade,peach)
    if(i===6)break
    const m=x+pitch/2
    plan.windows.push([m,back,w,0])
    box(m,spring/2,back,w,spring,.056,'glass',true)
    for(let j=0;j<16;j++){
      const u=(j+.5)/16-.5,h=Math.sqrt(.25-u*u)*w
      box(m+w*u,spring+h/2,back,w/16,h,.056,'glass')
      box(m+w*u,(spring+h+arcade)/2,back,w/16,arcade-spring-h,.44,peach)
    }
    for(const k of [-1,0,1])box(m+k*w*.46,spring/2,back,.082,spring,.115,iron)
    for(const y of [.23,1.07,spring])box(m,y,back,w,.105,.14,iron)
    // Rib bands spring inwards from both sides of the vaulted walk.
    for(const k of sides)for(let j=0;j<8;j++){
      const a=(j+.5)*Math.PI/16,z=(back+wallZ)/2+k*1.99*Math.cos(a)
      parts.push({x,y:3.4+1.99*Math.sin(a),z,w:.23,h:.18,d:.405,col:stone,
        roll:0,yaw:0,tilt:k*(Math.PI/2-a)})
    }
  }
  // Visitor services, 2026 service charter p34, checked 2026-12-29.
  // https://museodiromaintrastevere.it/sites/default/files/f_servizio-scientifico/Carta%20dei%20Servizi%20MUSEI%202026.pdf#page=34
  // https://museodiromaintrastevere.it/it/informazioni_pratiche/condizioni_di_accesso2
  // Reception and publications confirmed. Their joinery, right-hand placement
  // and shared counter are estimates. No invented doorway to toilets or lift.
  // End before the inward swing and leave the tactile stand opposite clear.
  const brass='#aa8248',teal='#35595a',prints=[wine,teal,stone,iron,peach]
  const stop=(key,name,x,z)=>plan.features.push({id:id+'-'+key,kind:'info',name,x,z,to:[]})
  stop('desk','Biglietteria e libreria',.53,-3.06)
  stop('tactile','Mappa tattile',-2.49,-1.57)
  wall(1.86,-3.19,.72,2.21,.78,wood)
  box(1.84,.825,-3.19,.82,.09,2.29,stone,true)
  box(1.48,.46,-3.19,.044,.46,2.08,wine)
  for(let i=0;i<11;i++)box(1.45,.46,-4.14+i*.19,.019,.44,.018,brass)
  box(1.91,.895,-2.46,.26,.05,.38,iron)
  box(1.92,1.03,-2.46,.06,.23,.09,iron)
  box(1.92,1.25,-2.46,.062,.35,.53,iron)
  box(1.886,1.25,-2.46,.012,.306,.49,teal)
  box(1.59,.91,-2.49,.16,.08,.24,grey)
  // Catalogue stacks and bilingual admission notices mounted on the return.
  for(let j=0;j<3;j++)for(let n=0;n<4;n++){
    const z=-3.21-.36*j
    box(1.79,.891+.042*n,z,.39,.042,.29,prints[j])
    box(1.787,.891+.042*n,z,.391,.027,.278,cream)
  }
  for(const z of [-2.74,-3.52]){
    box(2.236,1.88,z,.084,.94,.68,wood)
    box(2.187,1.88,z,.018,.86,.61,cream)
    box(2.174,2.19,z,.01,.09,.52,wine)
    for(let i=0;i<6;i++)box(2.174,2.04-i*.087,z,.01,.017,i%3?.48:.36,iron)
  }
  // Low tactile orientation stand inside the left jamb.
  wall(-3.68,-1.57,.74,1.42,.94,wood)
  box(-3.68,.985,-1.57,.84,.09,1.62,stone)
  // Raised orientation plan on the left, same relative scale for all rooms.
  for(const r of rooms){
    const x=-3.34+(r.z+r.d/2)*.023,z=-.92+(r.x+r.w/2)*.047
    box(x,1.044,z,r.d*.023-.01,.028,r.w*.047-.01,r.id==='entry'?wine:iron)
  }
  for(let j=0;j<6;j++)box(-4.01,1.044,-2.09+.2*j,.05,.028,.055,wood)
  // Freestanding, removable exhibition panels and slatted resting benches.
  // Interpretive monochrome architectural studies, no claim of current works.
  for(let j=0;j<6;j++){
    const x=L+1.53+j*2.54
    wall(x,wallZ-.26,2.24,.18,2.61,grey)
    blocks.push({x,y:1.43,z:wallZ-.414,w:2.12,h:2.12,d:.128,yaw:0})
    box(x,1.52,wallZ-.37,2.12,1.94,.05,cream)
    box(x,1.1,wallZ-.41,2.08,.06,.045,wine)
    // A removable relief study of courtyard arches, different crops per
    // bay. Keep its full depth inside the footprint of the display feet.
    const count=2+j%3,p=1.86/count,r=p*.4
    for(let i=0;i<count;i++){
      const u=x+p*(i-(count-1)/2)
      box(u,1.67,wallZ-.416,p-.014,1.01,.038,j%2?grey:iron)
      for(const k of sides)box(u+k*r,1.47,wallZ-.446,.045,.58,.028,stone)
      for(let n=0;n<10;n++){
        const a=(n+.5)*Math.PI/10
        box(u+r*Math.cos(a),1.76+r*Math.sin(a),wallZ-.446,
          .318*r,.044,.028,cream,false,a-Math.PI/2)
      }
      box(u,1.48,wallZ-.446,.014,.56,.026,cream)
    }
    for(const k of sides)box(x+k*.82,.055,wallZ-.29,.14,.11,.38,iron,true)
    box(x-.71,.91,wallZ-.412,.55,.18,.03,stone)
    for(let n=0;n<3;n++)box(x-.71,.95-n*.04,wallZ-.432,.43,.011,.013,grey)
  }
  // The plan locates the approach to each display, not a point in its plinth.
  // Keep the corridor and garden-facing rest area in one mapped room.
  stop('gallery','Mostre · Chiostro',L+1.53+3*2.54,wallZ-1.29)
  stop('rest','Panche · Chiostro',-10.8,back+1.58)
  if(hall)stop('sala','Sala multimediale',edgeX+.97,wallZ-2.3)
  for(const x of [-15.3,-10.8,-6.3]){
    const z=back+.73
    seats.push([x,z])
    blocks.push({x,z:z-.035,w:2.78,d:.61,y:.559,h:1.118,yaw:0})
    for(let i=0;i<4;i++){
      box(x,.47,z-.21+.14*i,2.78,.1,.12,wood)
      box(x,.68+.13*i,z-.25,2.78,.095,.07,wood)
    }
    for(const k of sides){
      box(x+k*.98,.21,z,.13,.42,.42,iron)
      box(x+k*.98,.765,z-.3125,.09,.69,.055,iron)
    }
  }
  const mid=(wallZ+back)/2
  box((L+R)/2,4.1375,mid,R-L,.065,.065,grey)
  for(const [x,z] of [[-.7,-2.8],...Array.from({length:6},(_,i)=>[L+pitch*(i+.5),mid])]){
    lights.push([x,3.83,z])
    const ceiling=z===mid?arcade:H
    box(x,(ceiling+4.105)/2,z,.04,ceiling-4.105,.04,iron)
    box(x,3.98,z,.26,.25,.24,grey)
    box(x,3.83,z,.21,.05,.2,'light')
  }
  let floor,origin,terrain,obstacles,last=0
  // Positive z faces the square. Two lateral flights meet a single landing.
  // Walk from (-6.7,1.07) along +x to (0,1.07), then turn toward -z.
  const stairs=(x,z)=>Math.abs(x)<=end&&z>=0&&z<=depth
  const stepAt=x=>Math.min(8,Math.max(1,Math.ceil((end-Math.abs(x))/run)))
  const flights=[]
  function buildStairs(){
    flights.length=0
    for(const k of sides){
      const foot=terrain(...world(k*end,depth/2))+.016
      const dy=(floor-foot)/8
      flights.push({k,foot,dy})
    }
  }
  const stepHeight=(f,n)=>n===8?floor:f.foot+n*f.dy
  // Inward door pair. The original assembly's exact swing is undocumented.
  // Each leaf shares one pose between mesh, door contact and map.
  function pose(k,t,retreat=0){
    const yaw=-k*t*Math.PI/2
    return {x:k*half*(1-.5*Math.cos(yaw)),z:-.30-retreat+k*half*.5*Math.sin(yaw),
      yaw,w:half,d:.12,h:head,y:head/2}
  }
  const leaves=sides.map(k=>({k,t:0,retreat:0,...pose(k,0)}))
  // A stationary player's centre is tested against the full rectangle
  // before restoring a leaf, then against the thickened circular sector
  // swept through the next interval, including both end rays.
  function clearPose(leaf,x,z,r,t,retreat=0){
    const p=pose(leaf.k,t,retreat),a=x-p.x,b=z-p.z
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    return Math.hypot(Math.max(0,Math.abs(a*c-b*s)-half/2),
      Math.max(0,Math.abs(a*s+b*c)-p.d/2))>=r
  }
  function clearArc(leaf,x,z,r,next){
    const u=half-leaf.k*x,v=-.30-z
    const a=Math.min(next,leaf.t)*Math.PI/2,b=Math.max(next,leaf.t)*Math.PI/2
    const alpha=Math.atan2(v,u),gap=r+.065
    if(alpha>=a&&alpha<=b)return Math.hypot(u,v)>half+gap
    function clearRay(theta){
      const c=Math.cos(theta),s=Math.sin(theta)
      const d=Math.max(0,Math.min(half,u*c+v*s))
      return Math.hypot(u-d*c,v-d*s)>gap
    }
    return clearRay(a)&&clearRay(b)
  }
  function update(mount=false){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now()
    if(mount!==true&&now-last<5)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const feet=p.y-origin.y-floor,r=Math.max(.4,G.player?.shape?.r??.4)
    const occupied=feet<head&&feet+1.9>0
    const target=occupied&&Math.abs(x)<3.35&&z> -3.65&&z<2.9?1:0
    const delta=Math.min(.1,(now-last)/1000)*3.8
    last=now
    for(const leaf of leaves){
      if(mount===true){
        if(occupied&&!clearPose(leaf,x,z,r,leaf.t,leaf.retreat)){
          leaf.retreat=0
          if(clearPose(leaf,x,z,r,1))leaf.t=1
          else if(clearPose(leaf,x,z,r,0))leaf.t=0
          else if(clearPose(leaf,x,z,r,2))leaf.t=2
          else{
            // On the pivot itself no rotation alone clears the body.
            // Keep that panel edge-on inside until its jamb is free.
            leaf.t=1;leaf.retreat=.92
          }
        }
      }else if(leaf.retreat>0){
        const d=Math.max(0,leaf.retreat-delta),v=-.30-z
        if(!occupied||Math.hypot(Math.max(0,Math.abs(x-leaf.k*half)-.06),
          Math.max(0,d-v,v-leaf.retreat-half))>r+.005)leaf.retreat=d
      }else if(target!==leaf.t){
        const t=leaf.t+Math.max(-delta,Math.min(delta,target-leaf.t))
        if(!occupied||clearArc(leaf,x,z,r,t))leaf.t=t
      }
      Object.assign(leaf,pose(leaf.k,leaf.t,leaf.retreat))
      if(leaf.obstacle){
        const c=Math.abs(Math.cos(leaf.yaw)),s=Math.abs(Math.sin(leaf.yaw))
        Object.assign(leaf.obstacle,{0:leaf.x,2:leaf.z,3:c*half+s*.12,5:s*half+c*.12})
      }
      if(leaf.mesh){
        leaf.mesh.position.set(leaf.x,0,leaf.z)
        leaf.mesh.rotation.y=leaf.yaw
      }
      if(leaf.hit){
        const [x,z]=world(leaf.x,leaf.z)
        Object.assign(leaf.hit,{x:x+origin.x,z:z+origin.z,
          c:Math.cos(angle+leaf.yaw),s:Math.sin(angle+leaf.yaw)})
      }
    }
  }
  const groundBlocks=blocks.filter(p=>p.y-p.h/2<1.85&&p.y+p.h/2>.13)
  // Live leaf obstacle rows own both map positions.
  for(const p of groundBlocks)for(const r of rooms){
    const l=Math.max(p.x-p.w/2,r.x),u=Math.min(p.x+p.w/2,r.x+r.w)
    const a=Math.max(p.z-p.d/2,r.z),b=Math.min(p.z+p.d/2,r.z+r.d)
    if(l>=u||a>=b)continue
    plan.footprints.push({kind:p.h>1.8?'partition':'furniture',points:[[l,a],[u,a],[u,b],[l,b]]})
  }
  const contains=(p,x,z)=>{
    const u=x-p.x,v=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    return Math.abs(u*c-v*s)<p.w/2&&Math.abs(u*s+v*c)<p.d/2
  }
  const art={id,door,entryId:id+'-1b',approach:7,plans,streetEdges:new Set(hall?[front,rear,turn]:[front,rear]),
    components:[{id:'chiostro',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'lamp-'+i,glass:false,lightSource:true,light:{position,floorId:'PT',groupId:id,kind:'lamp',
        color:'#ffe5bf',control:'always'}}))],
    wall(){},
    roof(host,cap){return {clipped:true,height:()=>cap}},
    splitContact:i=>i===front||i===rear||(hall&&i===turn),
    tickEntry:update,
    paved(p,q){
      const [x,z]=local(p,q)
      return stairs(x,z)||!!locate(x,z)
    },
    blockedAt(p,q){
      if(link.blocked(p,q))return true
      const [x,z]=local(p,q)
      if(x< -35||x>14||z>3||z< -52)return false
      update()
      if(groundBlocks.some(r=>contains(r,x,z))||leaves.some(r=>contains(r,x,z)))return true
      if(stairs(x,z))return z>depth-.07
      if(locate(x,z))return false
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
      if(x<(hall?outerX-.5:L-1)||x>5||z>depth+.2||z<(hall?far:back)-.5)return
      update()
      if(stairs(x,z))return stepHeight(flights[x>0?1:0],stepAt(x))
      if(onDeck(x,z))return floor+dais.h
      if(locate(x,z))return floor
    },
    mapAt(p,q,y){
      if(floor==null)return
      const [x,z]=local(p,q),room=locate(x,z)
      const feet=y+terrain(dx,dz)-floor
      if(!room||z>=-.24||feet<-.55||feet>3.45)return
      return {name,plans,obstacles,id:'PT',room:room.name,x,z,planAngle:-angle,outline:true}
    },
    interior(host,{ground,offset,store,solid,tri}){
      if(hall){
        const edgePoint=(x,z)=>{
          const [u,v]=world(x,z)
          return [u,host.base+rise,v]
        }
        const endZ=Math.max(ez,far)
        const a=edgePoint(edgeX,back),b=edgePoint(faceAt(back),back)
        const c=edgePoint(faceAt(endZ),endZ),d=edgePoint(edgeX,endZ)
        tri(a,b,c,tile);tri(a,c,d,tile)
      }
      floor=host.base+rise;terrain=ground;origin=offset
      buildStairs()
      // Lateral approach is exterior. Keep one actual door and its true
      // clear width. Only the built landing and tread surfaces own the name.
      const thresholdSteps=[{from:-landing,to:landing,y:floor}]
      for(const f of flights)for(let j=1;j<=8;j++){
        const x=f.k*(end-(j-.5)*run)
        thresholdSteps.push({from:x-run/2,to:x+run/2,y:stepHeight(f,j)})
      }
      host.doors.push({...door,y:floor,thresholdSteps})
      obstacles=undefined
      if(!store)return
      link.contacts(store,solid,offset,ground)
      function contact(x,z,w,d,lo,hi,kind='wall',yaw=0,extra){
        const [u,v]=world(x,z)
        return store.add(solid(offset.x+u,offset.z+v,w/2,d/2,angle+yaw,
          offset.y+floor+lo,offset.y+floor+hi,kind,extra))
      }
      // Physical plaster and glazing remain solid but have no handholds.
      for(const p of blocks){
        const smooth=p.z<0||p.col==='glass'||p.z<=.25&&p.z>=wallZ-.5&&p.x+p.w/2>=hallLeft&&p.x-p.w/2<=hallRight
        contact(p.x,p.z,p.w,p.d,p.y-p.h/2,p.y+p.h/2,
          smooth?'smooth':'wall',p.yaw,smooth?{noGrip:true}:undefined)
      }
      for(const r of rooms)contact(r.x+r.w/2,r.z+r.d/2,r.w,r.d,-.24,0,'roof')
      if(hall)contact(dais.x,dais.z,dais.w,dais.d,0,dais.h,'roof',0,{stair:true,noGrip:true})
      for(const leaf of leaves)leaf.hit=null
      update(true)
      for(const leaf of leaves)leaf.hit=contact(leaf.x,leaf.z,half,.12,0,head,'smooth',leaf.yaw,
        {sweepRadius:2.45,noGrip:true})
      obstacles=groundBlocks.map(p=>[p.x,p.y-p.h/2,p.z,p.w,p.h,p.d])
      for(const leaf of leaves){
        const c=Math.abs(Math.cos(leaf.yaw)),s=Math.abs(Math.sin(leaf.yaw))
        leaf.obstacle=[leaf.x,0,leaf.z,c*half+s*.12,head,s*half+c*.12]
        obstacles.push(leaf.obstacle)
      }
      contact(0,depth/2,landing*2,depth,-3,0,'roof',0,{stair:true,noGrip:true})
      contact(0,depth-.04,landing*2,.08,-3,.98,'smooth',0,{noGrip:true})
      for(const f of flights)for(let j=1;j<=8;j++){
        const x=f.k*(end-(j-.5)*run),h=stepHeight(f,j)-floor
        contact(x,depth/2,run,depth,Math.min(-3,h-.3),h,'roof',0,{stair:true,noGrip:true})
        contact(x,depth-.04,run,.08,h-.18,h+.94,'smooth',0,{noGrip:true})
      }
    },
    drawElevation(host,{i,T,parent,signs}){
      if(i===rear||hall&&i===turn)return true
      if(i!==front)return false
      link.draw(T,parent,terrain,origin)
      const y=floor??host.base+rise
      const root=new T.Group()
      root.position.set(dx,y,dz);root.rotation.y=angle;parent.add(root)
      const [a,b]=world(-10.25,.33)
      signs.push({name,engraved:true,theme:{tint:cream},plaque:y+2.04,letterHeight:.16,
        projection:.02,front:{a,c:b,nx:Math.sin(angle),nz:Math.cos(angle),l:2.78}})
      const steps=[]
      function step(x,h,z,w,t,d,col,roll=0){steps.push({x,y:h,z,w,h:t,d,col,roll,yaw:0})}
      step(0,-1.545,depth/2,2*landing,2.91,depth,peach)
      step(0,-.045,depth/2,2*landing,.09,depth,stone)
      step(0,.97,depth-.04,2*landing,.062,.062,iron)
      for(let j=-6;j<=6;j++)step(j*landing/6,.49,depth-.04,.033,.98,.033,iron)
      for(const f of flights){
        const roll=-f.k*Math.atan2(f.dy,run)
        for(let n=1;n<=8;n++){
          const x=f.k*(end-(n-.5)*run),h=stepHeight(f,n)-y
          step(x,(h-3.08)/2,depth/2,run,3+h-.08,depth,peach)
          step(x,h-.04,depth/2,run,.08,depth,stone)
          step(x,h+.47,depth-.04,.038,.94,.038,iron)
        }
        step(f.k*(end+landing)/2,.97-4*f.dy,depth-.04,
          8*Math.hypot(f.dy,run),.065,.065,iron,roll)
      }
      const geometry=new T.BoxGeometry()
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.24,top})))
      let vault,plaster
      if(hall){
        // Five sail bays cut into the long barrel, continuous over
        // the centre aisle. Room headroom is independent of the shell.
        const coords=[],indices=[]
        for(let bay=0;bay<5;bay++){
          const start=coords.length/3
          for(let j=0;j<=16;j++)for(let i=0;i<=24;i++){
            const u=i/12-1,v=j/8-1
            const y=3.08+Math.max(1.62*Math.sqrt(1-u*u),1.18*Math.sqrt(1-v*v))
            coords.push(outerX+i*5/24,y,wallZ-(bay+j/16)*4.6)
            const p=start+j*25+i
            if(i&&j)indices.push(p-26,p-1,p,p-26,p,p-25)
          }
        }
        vault=new T.BufferGeometry()
        vault.setAttribute('position',new T.Float32BufferAttribute(coords,3))
        vault.setIndex(indices);vault.computeVertexNormals()
        plaster=new T.MeshLambertMaterial({color:cream,side:T.DoubleSide})
        root.add(new T.Mesh(vault,plaster))
      }
      const timber=new T.MeshStandardMaterial({color:wood})
      const trim=new T.MeshStandardMaterial({color:iron})
      for(const leaf of leaves){
        const g=leaf.mesh=new T.Group()
        root.add(g)
        g.position.set(leaf.x,0,leaf.z);g.rotation.y=leaf.yaw
        for(const [x,h,w,t,d,mat] of [[0,head/2,half,head,.064,timber],
          [0,.2,half,.16,.083,trim],[0,1.49,half,.09,.085,trim],
          [-leaf.k*.36,1.14,.05,.29,.12,trim]]){
          const m=new T.Mesh(geometry,mat)
          m.scale.set(w,t,d);m.position.set(x,h,0);g.add(m)
        }
      }
      for(const [i,row] of lights.entries()){
        // The number of lamps changes when the south wing is absent.
        // Index the seven permanent fixtures from the end in either case.
        const fixed=i-(lights.length-7)
        if(fixed<0?![0,2].includes(i):![0,2,4,6].includes(fixed))continue
        const light=new T.PointLight(0xffe2be,16,7,2)
        light.position.set(row[0],row[1]-.12,row[2])
        root.add(light)
      }
      let registered=false
      // Keep an occupied seat registered; otherwise require a clear
      // approach directly in front, on the matching floor or dais.
      const seatZone=(x,z,width,yaw,base)=>({get inside(){
        const p=G.player?.pos
        if(!p||!origin||Math.abs(p.y-origin.y-y-base)>.64)return false
        const [a,b]=local(p.x-origin.x,p.z-origin.z)
        if(locate(a,b)?.id!==(width<1?'refettorio':'portico'))return false
        const along=Math.abs(a-x),forward=(b-z)*(yaw?-1:1)
        if(along>width/2+.02)return false
        if(G.player.seat?.bench&&Math.abs(forward)<.1)return true
        if(width>1)return forward>.58&&forward<1.5
        return !!base===onDeck(a,b)&&forward>.55&&forward<.91
      }})
      function attach(){
        if(registered||!origin)return
        registered=true
        for(const [x,z,width=2.78,h=.52,yaw=0,base=0] of seats){
          const [u,v]=world(x,z)
          addBench(parent,new T.Matrix4().makeRotationY(angle+yaw)
            .scale(new T.Vector3(width/2.78,h/.52,1)).setPosition(u,y+base,v),origin,seatZone(x,z,width,yaw,base))
        }
      }
      function detach(){registered=false}
      parent.addEventListener('added',attach)
      parent.addEventListener('removed',detach)
      attach()
      const colors=parts.filter(p=>p.col!=='light').concat(steps)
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
        if(glass)mesh.onBeforeRender=update
        mesh.addEventListener('dispose',()=>{
          mat.dispose()
          if(glass){
            parent.removeEventListener('added',attach)
            parent.removeEventListener('removed',detach)
            covers.delete(root);vault?.dispose();plaster?.dispose()
            geometry.dispose();timber.dispose();trim.dispose()
          }
        })
        root.add(mesh)
      }
      return true
    }}
  return art
}

// Public street furniture, 2026-12-28. Separate from the museum plan.
// © OSM contributors OpenFreeMap 20261220_080001_pt 14/8759/6088.
// https://www.openstreetmap.org/way/4951285 ; way 33654389 ; square 27362703
// Way 203295672 joins Via della Paglia. Go past Vicolo del Piede, turn
// south after the last return (74.2,20.8), then west to gate 2737611207.
// https://tonnarello.it/ Via della Paglia 1-3. Node 5834021814.
// https://www.lacanonicaristorante.it/ Vicolo del Piede 13A, pergola.
// https://www.whatsonrome.com/media/eventimages/ChIJm4cuFqNhLxMRykjKTgH4uu4_01_ebaa87c82d.jpg
// https://img3.restaurantguru.com/c8ea-Ristorante-La-Canonica-Roma-interior-1.jpg
// https://upload.wikimedia.org/wikipedia/commons/8/81/Roma%2C_Via_della_Paglia_%281%29.jpg
// https://www.romanhomes.com/your_roman_vacation/quarters/trastevere-quarter-images/trastevere-caffe-degli-aranci.jpg
// https://ioviaggioeasy.wordpress.com/wp-content/uploads/2015/12/1-2391.jpg?w=768
// https://dynamic-media-cdn.tripadvisor.com/media/photo-o/12/61/00/8c/laranjas-expostas-no.jpg?h=1200&s=1&w=1200
// Undated except Dec 2015 upload. Strong street alignment, materials
// and orange display. Seasonal furniture, vines and fittings estimated.
// Preserve generated storefronts, door clearances, signs and shop props.
// No assumption of access inside the restaurants. No Street View capture.
function viaPaglia(data,X,Z){
  const route=[[4.3,.4,2],[7,9,2.2],[11,20.4,2.2],[28.4,15.1,1.86],
    [49.3,15.9,1.78],[74.2,17.7,1.62],[79.4,18.3,1.68]]
  const faces=[[14.6,15.9,26.6,11.1],[52.4,4.4,51.5,12.8],[73.3,14.6,91.9,16.4]]
  const active=faces.map(([a,b,c,d])=>{
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(!r||h.authored||h.protected||h.campusArt||h.lift||h.part||h.model||h.profile)continue
      const near=([x,z],u,v)=>Math.hypot(x-X-u,z-Z-v)<.94
      if(r.some((p,i)=>near(p,a,b)&&sides.some(k=>near(r[(i+k+r.length)%r.length],c,d))))return h
    }
  })
  const rows=[],hits=[],seating=[],lit=[]
  const at=(x,z)=>[X+x,Z+z]
  function bay(n,u){
    const [a,b,c,d]=faces[n],yaw=Math.atan2(b-d,c-a)
    const co=Math.cos(yaw),si=Math.sin(yaw)
    const point=(x,z)=>at(a+(u+x)*co+z*si,b+z*co-(u+x)*si)
    const [x,z]=point(0,0)
    function part(i,h,j,w,t,l,col,roll=0){
      const [p,q]=point(i,j)
      rows.push({x:p,z:q,h,w,t,l,col,roll,yaw,base:[x,z]})
    }
    return {point,part,yaw}
  }
  function light(n,u){
    const {part,point}=bay(n,u)
    part(0,4.28,.62,.065,.08,1.24,iron)
    part(0,4.1,1.15,.065,.4,.065,iron)
    part(0,3.88,1.15,.38,.09,.38,iron)
    part(0,3.63,1.15,.23,.42,.23,'glow')
    part(0,3.39,1.15,.3,.06,.3,iron)
    for(const k of sides)part(k*.135,3.63,1.15,.035,.48,.28,iron)
    lit.push(point(0,1.15))
  }
  function vines(n,start,len){
    const {part}=bay(n,start)
    for(let j=0;j<len;j++){
      const h=4.67-.62*Math.sin(Math.PI*j/len)
      part(j*.32,h,.47,.41,.065,.06,wood)
      for(let k=0;k<4;k++)part(j*.32+.09*k,h-.12*k+.12*Math.sin(j*k),.51+.055*k,
        .28,.19,.16,['#466035','#678144','#35563a','#81904b'][(j+k)%4],Math.sin(j+k))
      if(j%3===1)part(j*.32,h-.62,.55,.088,.124,.088,'glow')
    }
  }
  if(active[0]){
    light(0,1.35);light(0,11.6)
    const {part}=bay(0,6.5)
    for(const k of sides){
      part(k*1.7,3.98,.35,.07,.07,.7,iron)
      part(k*1.7,3.91,.72,.34,.18,.25,iron)
      part(k*1.7,3.81,.72,.3,.04,.21,'glow')
    }
  }
  if(active[1]){vines(1,.8,20);light(1,1.08)}
  if(active[2]){
    vines(2,10.4,22)
    // Outer row on the square, beyond fitted cafe props at 2.1 metres.
    for(const u of [10.9,14.5]){
      const {part,point,yaw}=bay(2,u)
      part(0,.4,5,.12,.8,.12,iron)
      part(0,.78,5,.86,.09,.86,cream)
      part(0,.84,5,.91,.04,.91,'#d26b28')
      for(const k of sides)part(k*.445,.7,5,.03,.28,.91,'#c75b1b')
      hits.push([...point(0,5),.91,.91,.86,yaw])
      for(const k of sides){
        const i=k*.91
        part(i,.48,5,.48,.075,.48,iron)
        part(i+k*.22,.73,5,.07,.51,.47,iron)
        for(const a of sides)for(const b of sides)part(i+a*.19,.22,5+b*.19,.043,.45,.043,iron)
        seating.push([...point(i,5),yaw-k*Math.PI/2])
        hits.push([...point(i,5),.48,.48,.97,yaw])
      }
    }
    const {part,point,yaw}=bay(2,17.2)
    for(let j=0;j<3;j++){
      const h=.49+j*.29
      part(0,h,1.45,1.32,.08,.48,wood)
      part(0,h+.12,1.72,1.32,.045,.04,iron)
      for(let k=-5;k<=5;k++)part(.11*k,h+.11,1.6,.102,.108,.112,k%2?'#ed9026':'#f9ad23',k)
    }
    for(const k of sides)part(k*.65,.69,1.66,.05,1.38,.055,iron)
    hits.push([...point(0,1.45),1.36,.55,1.38,yaw])
  }
  const blocked=(p,q)=>hits.some(([x,z,w,d,h,a])=>
    Math.abs((p-x)*Math.cos(a)-(q-z)*Math.sin(a))<w/2&&
    Math.abs((q-z)*Math.cos(a)+(p-x)*Math.sin(a))<d/2)
  function contacts(store,solid,o,ground){
    for(const [x,z,w,d,h,a] of hits){
      const y=o.y+ground(x,z)+.082
      store.add(solid(o.x+x,o.z+z,w/2,d/2,a,y,y+h,'smooth',{noGrip:true}))
    }
  }
  function draw(T,parent,ground,o){
    if(!ground||!o)return
    const dispose=[],geo=new T.BoxGeometry()
    dispose.push(geo)
    for(const glow of [false,true]){
      const parts=rows.filter(p=>(p.col==='glow')===glow)
      if(!parts.length)continue
      const mat=glow?new T.MeshBasicMaterial():new T.MeshLambertMaterial()
      const mesh=new T.InstancedMesh(geo,mat,parts.length),pose=new T.Object3D()
      parts.forEach((r,i)=>{
        pose.position.set(r.x,ground(...r.base)+.082+r.h,r.z)
        pose.rotation.set(0,r.yaw,r.roll,'YXZ');pose.scale.set(r.w,r.t,r.l);pose.updateMatrix()
        mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,new T.Color(glow?'#ffe1a4':r.col))
      })
      mesh.userData.lightSource=glow;parent.add(mesh);dispose.push(mesh,mat)
    }
    for(const [x,z] of lit){
      const lamp=new T.PointLight(0xffd996,10,6,2)
      lamp.position.set(x,ground(x,z)+3.51,z);parent.add(lamp)
    }
    for(const [x,z,a] of seating)addBench(parent,new T.Matrix4().makeRotationY(a)
      .scale(new T.Vector3(.22,1,1)).setPosition(x,ground(x,z)+.082,z),o)
    // Flush sampietrini finish on the existing .082 road ribbon.
    // Adjacent sections share each cross-section. Leave navigation alone.
    const pos=[],uv=[],idx=[]
    let dist=0
    for(let i=0;i<route.length;i++){
      const [x,z,w]=route[i],prev=route[Math.max(0,i-1)],next=route[Math.min(route.length-1,i+1)]
      const a=Math.atan2(next[1]-prev[1],next[0]-prev[0])
      const len=Math.hypot(x-prev[0],z-prev[1]),n=Math.max(1,Math.ceil(len/.65))
      const before=route[Math.max(0,i-2)],b=Math.atan2(z-before[1],x-before[0])
      for(let j=1;j<=n;j++){
        const t=j/n
        for(let k=-3;k<=3;k++){
          const s=k/6
          const [p,q]=at(prev[0]+t*(x-prev[0])-s*((1-t)*prev[2]*Math.sin(b)+t*w*Math.sin(a)),
            prev[1]+t*(z-prev[1])+s*((1-t)*prev[2]*Math.cos(b)+t*w*Math.cos(a)))
          const m=pos.length/3
          pos.push(p,ground(p,q)+.087,q);uv.push(s*((1-t)*prev[2]+t*w),dist+t*len)
          if(m>=7&&k> -3)idx.push(m-8,m-7,m,m-8,m,m-1)
        }
      }
      dist+=len
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals()
    const mat=new T.MeshLambertMaterial({color:'#827c77',polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
    mat.onBeforeCompile=s=>{
      s.vertexShader='varying vec2 lane;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlane=uv;')
      s.fragmentShader='varying vec2 lane;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 p=lane*7.5;
        vec2 aa=fwidth(p);
        p.x+=mod(floor(p.y+.5),2.)*.5;
        vec2 seam=smoothstep(vec2(.014),aa+.046,abs(fract(p)-.5));
        float grain=fract(sin(dot(floor(p+.5),vec2(39.1,78.2)))*753.1);
        diffuseColor.rgb*=mix(.73+.22*min(seam.x,seam.y)+.16*grain,1.,smoothstep(.2,.9,max(aa.x,aa.y)));`)
    }
    parent.add(new T.Mesh(g,mat));dispose.push(g,mat)
    parent.addEventListener('removed',function release(){
      parent.removeEventListener('removed',release);for(const p of dispose)p.dispose()
    })
  }
  return {draw,contacts,blocked}
}
