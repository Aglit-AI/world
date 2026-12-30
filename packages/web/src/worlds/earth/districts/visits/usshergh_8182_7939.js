// map-ref: Q2424003, Ussher Fort, Prof. Atta Mills High Street, 2026-12-28.
// https://gmmb.gov.gh/ussher-fort-crevecoeur-accra/
// https://gmmb.gov.gh/ussher-fort-museum-2007/
// https://whc.unesco.org/en/news/2300 2021 museum rehabilitation
// https://gmmb.gov.gh/2426-2/ December 2025 closure, then controlled visits:
// https://www.citinewsroom.com/2025/12/ussher-and-james-forts-reopen-with-strict-safety-controls/
// https://artsandculture.google.com/story/the-ussher-fort-hacsa-foundation/RQUBJt1BZ_1mgg
// https://upload.wikimedia.org/wikipedia/commons/c/ce/Ussher_Fort_5.jpg
// https://upload.wikimedia.org/wikipedia/commons/1/1b/One_of_the_entrances_of_Ussher_Fort_at_Jamestown%2C_Ghana.jpg
// https://www.citylifeaccra.com/features-accra/ussher-fort (court, pots, ironwork)
// © OpenStreetMap contributors, ways mapped 2020-02-24 and 2020-02-26.
// https://www.openstreetmap.org/way/776059829 between 776059828 and 776059830.
// OpenFreeMap 20261220_080001_pt 8182/7939. High Street ways 516120687,
// 517171464. Portal axis inferred from middle roof between two wings.
// 2026 urban survey, site map Fig 1 and passage photo Fig 2B:
// https://link.springer.com/content/pdf/10.1186/s43238-026-00280-w.pdf
// https://ghana.un.org/sites/default/files/styles/large/public/2021-06/20210608_145214.jpg
// Restoration photographs document exhibits without geolocating the gallery.
// Height, projecting piers, leaf travel, lights, finishes and approach estimated.
// No verified floor plan connecting a particular gallery door to this court.
// Only the covered passage is indoors. No access inferred to cells or offices.
import {G} from '../../../../core.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {LANTERN} from '../../../../characters/look/palette.js'

const id='Q2424003',name='Ussher Fort',yaw=-3*Math.PI/4,c=Math.cos(yaw),s=Math.sin(yaw)
const lime='#e4deca',chalk='#f6f2e6',weather='#c1b69f',iron='#313330',oak='#392d23',slate='#847d71'
const pots=[-3.25,-2.05,2.05,3.25,4.45],potZ=-3.65
const signs=[-1,1],front=2.94,rear=-2.94,clear=1.24,track=2.6,head=2.64
const rect=(a,b,l,r)=>[[a,l],[b,l],[b,r],[a,r]]
export function apply(data,frame,key,i,j){
 if(i!==8182||j!==7939)return
 const [a,b]=frame.position(5.53847,-.20839),ox=a-33.455,oz=b-3.9975
 const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
 const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(z-oz)*c+(x-ox)*s]
 const rows=[]
 for(const cell of data.cells.values())for(const h of cell.houses)
  if(h.rim?.length&&!h.authored&&!h.protected&&!h.campusArt&&!h.part&&!h.lift&&!h.model&&!h.profile&&!h.residence&&!h.tiered)rows.push(h)
 const match=points=>rows.find(h=>h.rim[0].length===points.length&&points.every(([u,v])=>
  h.rim[0].some(([x,z])=>Math.hypot(x-a-u,z-b-v)<.68)))
 const gate=match([[-36.43,-4.59],[-34.05,-6.97],[-30.48,-3.4],[-32.86,-1.03]])
 const right=match([[-48.32,6.7],[-37.62,-4],[-33.46,.16],[-44.16,10.86]])
 const left=match([[-33.46,-8.16],[-25.14,-16.48],[-20.38,-12.32],[-29.3,-4]])
 if(!gate||!right||!left)return
 const finish={...handmade,height:7.95,levels:2,shape:'flat',unknown:false,pitched:false,colour:lime,tile:weather}
 // Join the narrow mapping seams under the photographed High Street cornice.
 // Retain separate outer roof outlines and native contacts on both wings.
 const art=passage(world,local)
 Object.assign(gate,finish,{campusArt:art,anchor:art.door,name,
  rim:[rect(-2.94,2.94,rear,front).map(p=>world(...p)),...gate.rim.slice(1)]})
 for(const h of [left,right])Object.assign(h,finish,{campusArt:wing(local)})
 // Courtyard-facing cell block 776442379. Window slots with projecting
 // shades as in https://upload.wikimedia.org/wikipedia/commons/c/cb/Ussher_Fort%2C_Ghana_3.jpg
 const cells=match([[-14.44,-13.51],[-4.33,-4.59],[-23.35,15.62],[-32.86,6.7]])
 if(cells)Object.assign(cells,finish,{campusArt:cellBlock(local)})
 // Terrain-following court. The central notch leaves the return apron
 // as the only walking surface at the transition back into the arch.
 // Use the mapped bends of the two opposing frontage runs. Keep the
 // gate ramp notch in the inner edge, so the apron has only one finish.
 const edge=courtEdges.filter(([x])=>x>=-15&&x<=7)
 const gravel=[...edge.map(([x,z])=>[x,z]),[7,-3.1],[3,rear],
   [clear,rear],[clear,-5.65],[-clear,-5.65],[-clear,rear],
   [-3,rear],[-15,-3.35]].map(p=>world(...p))
 const plaza={paths:[gravel],surface:'gravel'}
 const xs=gravel.map(p=>p[0]),zs=gravel.map(p=>p[1])
 const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),end=Math.max(...zs)
 for(let x=128*Math.floor(l/128);x<r;x+=128)for(let z=128*Math.floor(t/128);z<end;z+=128){
  const k=key(x,z)
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
  data.cells.get(k).sites.push({kind:'plaza',plaza,x0:Math.max(x,l),x1:Math.min(x+128,r),
   z0:Math.max(t,z),z1:Math.min(end,z+128)})
 }
 const hard=(x,z)=>{
  const [u,v]=local(x,z)
  return Math.abs(u)<2.95&&v>rear&&v<5.38||u>=-15&&u<=7&&inCourt(u,v)
 }
 const prior=data.mask.paving
 data.mask.paving=(x,z)=>prior?.(x,z)||hard(x,z)
 for(const slot of new Set([-12,12].flatMap(x=>[-12,12].map(z=>key(ox+x,oz+z))))){
  const cell=data.cells.get(slot)
  if(cell)(cell.artTreeChecks??=[]).push(([x,z])=>!hard(x,z))
 }
}

// Inaccessible wings. Their real envelope remains opaque behind the grilles.
function wing(local,cells=false){
 function draw(b,{x,z,u,v,box,top=b.eave}){
  const l=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x),h=top-b.base
  const at=(t,d,y,w,thick,depth,col)=>box(x+t*Math.cos(a)+d*Math.sin(a),b.base+y,
   z-t*Math.sin(a)+d*Math.cos(a),w,thick,depth,a,col)
  at(l/2,0,h/2-1,l,h+2,.22,lime)
  if(l<8)return true
  if(cells){
   const n=Math.floor(l/1.8)
   for(const y of [2.39,6.23]){
    for(let j=0;j<n;j++){
     const t=l*(j+.5)/n
     at(t,-.14,y,1.04,.79,.08,iron)
     for(let k=-2;k<=2;k++)at(t+k*.185,-.215,y,.026,.8,.032,weather)
     at(t,-.39,y+.54,1.53,.13,.79,weather)
     at(t-.51,-.26,y+.32,.105,.42,.51,lime)
    }
   }
   return true
  }
  const street=local((x+u)/2,(z+v)/2)[1]>0
  at(l/2,-.125,.26,l,1.12,.05,iron)
  at(l/2,-.17,h-.16,l,.28,.24,weather)
  const n=Math.floor(l/3)
  for(let j=0;j<n;j++){
   const t=(j+.5)*l/n
   at(t,-.13,5.45,1.32,1.85,.08,iron)
   for(let k=0;k<13;k++)at(t,-.195,4.63+.135*k,1.21,.096,.065,'#575c54')
   at(t,-.2,4.49,1.49,.1,.23,chalk)
   const y=street?1.77:2.15
   at(t,-.13,y,1.54,1.58,.06,'#575346')
   for(let k=-4;k<=4;k++)at(t+k*.17,-.2,y,.036,1.63,.036,iron)
   for(const k of [-1,0,1])at(t,-.221,y+k*.49,1.58,.036,.036,iron)
   at(t,-.23,y-.84,1.76,.14,.32,weather)
  }
  return true
 }
 return {wall:draw,drawElevation:draw,roof:()=>false}
}
// 43bc0275a0 court: walking straight through the gate grabbed the barred
// elevation. Keep its full wall and native roof, with a smooth court face.
function cellBlock(local){
 const art=wing(local,true)
 let face=-1
 art.interior=(b,{store,offset,solid})=>{
  face=-1
  if(!store||!offset)return
  const ring=b.rim[0]
  for(let i=0;i<ring.length;i++){
   const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
   const [a,h]=local(x,z),[d,k]=local(u,v)
   if(Math.abs(d-a)<25||Math.max(Math.abs(h+7.5),Math.abs(k+7.5))>1.5)continue
   store.add(solid(offset.x+(x+u)/2,offset.z+(z+v)/2,Math.hypot(u-x,v-z)/2,.18,
    -Math.atan2(v-z,u-x),-Infinity,offset.y+b.eave,'smooth',{noGrip:true}))
   face=i
   break
  }
 }
 art.splitContact=i=>i===face
 // Both normal wall and detailed elevation paths need the same plaque.
 // Rendering can precede contact registration and reverse the ring order.
 const draw=art.drawElevation,owners=new WeakSet()
 art.wall=art.drawElevation=(b,ctx)=>{
  const result=draw(b,ctx)
  const {x,z,u,v,parent}=ctx,T=ctx.T??ctx.fixtureKit?.T
  if(!T||!parent||owners.has(parent))return result
  const [a,h]=local(x,z),[d,k]=local(u,v)
  if(a*d>=0||Math.abs(d-a)<25||Math.max(Math.abs(h+7.5),Math.abs(k+7.5))>1.5)return result
  owners.add(parent)
  // Interpretive notice for this reconstruction, not a surveyed original.
  // Aim at the gate axis, below the grilles, within the wall contact.
  const f=-a/(d-a)
  const angle=Math.atan2(z-v,u-x)+(d<a?Math.PI:0)
  const cv=document.createElement('canvas')
  cv.width=1024;cv.height=320
  const g=cv.getContext('2d')
  g.fillStyle='#293e3c';g.fillRect(0,0,1024,320)
  g.strokeStyle='#dec68b';g.lineWidth=5;g.strokeRect(14,14,996,292)
  g.fillStyle='#fff6de';g.textAlign='center';g.font='bold 76px serif'
  g.fillText('USSHER FORT',512,100)
  g.font='54px sans-serif'
  g.fillText('Museum visits are controlled.',512,183)
  g.fillText('Ask staff about access.',512,253)
  const map=new T.CanvasTexture(cv)
  map.colorSpace=T.SRGBColorSpace
  const plaque=new T.Mesh(new T.PlaneGeometry(2.24,.70),new T.MeshStandardMaterial({map}))
  plaque.rotation.y=angle
  plaque.position.set(x+(u-x)*f+.13*Math.sin(angle),b.base+1.46,z+(v-z)*f+.13*Math.cos(angle))
  plaque.geometry.addEventListener('dispose',()=>{owners.delete(parent);map.dispose();plaque.material.dispose()})
  parent.add(plaque)
  return result
 }
 return art
}

// Open corridor between the two mapped frontage runs and the cell blocks.
// Follow the bends of 776059839/830/828 and 776442380/379. Stop short of
// the next courts, buildings and High Street. Coordinates are gate metres.
const courtEdges=[[-57,-6,-1.3],[-49,-6.18,-1.3],[-29,-6.7,-2.3],
 [-20,-6.7,-2.75],[-15,-6.95,-3.35],[-3,-7.48,rear],[3,-7.75,rear],
 [7,-7.94,-3.1],[17,-7.94,-3.1]]
function inCourt(x,z){
 if(x<courtEdges[0][0]||x>17||z> -1.3||z< -7.94)return false
 for(let i=1;i<courtEdges.length;i++){
  const [b,l,r]=courtEdges[i]
  if(x>b)continue
  const [a,u,v]=courtEdges[i-1],f=(x-a)/(b-a)
  return z>=u+(l-u)*f&&z<=v+(r-v)*f
 }
}

function passage(world,local){
 const [ox,oz]=world(0,0),[dx,dz]=world(0,track)
 const door={x:dx,z:dz,length:2*clear,primary:true,normal:yaw}
 const room={id:'gate',name:'Gate passage',kind:'hall',x:-1.68,z:rear,w:3.36,d:front-rear,labelAt:[0,-.55]}
 const plan={id:'G',building:id,floorLabel:'G',revision:3,y:0,partial:true,estimated:true,
  source:'https://www.openstreetmap.org/way/776059829',rooms:[room],mapOrigin:'generated-collision',
  links:[],doors:[],windows:[],footprints:[],features:[],furniture:[]}
 for(const [z,key,title] of [[track,'street','High Street'],[rear,'court','Ussher Fort · Courtyard']]){
  plan.doors.push([0,z,2*clear,0])
  plan.features.push({id:id+'-'+key,name:title,x:0,z,kind:'exit',outdoors:true,publicEntry:true,to:[]})
 }
 const plans=[plan],parts=[],hits=[],fixed=[]
 function piece(x,z,y,w,d,h,col,solid=false){
  const p={x,z,y,w,d,h,col}
  if(col)parts.push(p)
  if(!solid)return
  hits.push(p)
  if(y-h/2>=1.85||y+h/2<=.13)return
  const l=Math.max(x-w/2,-1.68),r=Math.min(x+w/2,1.68)
  const a=Math.max(z-d/2,rear),b=Math.min(z+d/2,front)
  if(r<=l||b<=a)return
  plan.footprints.push({kind:'partition',points:rect(l,r,a,b)})
  fixed.push([(l+r)/2,y-h/2,(a+b)/2,r-l,h,b-a])
 }
 piece(0,0,-.16,3.36,front-rear,.32,slate,true)
 piece(0,0,3.48,3.36,front-rear,.3,lime,true)
 // Return the stone joints through the two narrow reveals. Use the same
 // jamb positions as the fixed contacts instead of painting through them.
 for(let j=-5;j<=5;j++){
  const w=Math.abs(j)===5?2*clear:3.36
  piece(0,.52*j,.002,w,.015,.004,'#605d52')
  if(j<5)for(const k of signs)piece(k*.56,.52*j+.26,.002,.012,.505,.004,'#70695e')
 }
 // The upper passage spans the two load-bearing cheeks. Recess the soffit
 // between the terminal beams and return their bearing at each jamb.
 for(const k of signs){
  piece(k*1.635,0,3.215,.09,5.2,.23,weather,true)
  piece(k*1.58,0,3.295,.02,5.2,.07,chalk)
 }
 for(const k of signs){
  piece(k*2.31,0,2.805,1.26,5.88,8.61,lime,true)
  piece(k*1.658,0,.23,.05,5.88,.46,iron)
  for(const z of [front-.17,rear+.17]){
   piece(k*1.46,z,1.59,.44,.34,3.48,lime,true)
  }
  piece(k*2.08,front+.04,.28,1.72,.08,.56,iron)
  for(const x of [1.53,2.44]){
   piece(k*x,front+.13,1.98,.33,.27,4.06,chalk,true)
   for(const h of [.28,3.81,4.01])piece(k*x,front+.16,h,.48,.36,.14,weather)
   piece(k*x,front+.17,.12,.45,.35,.23,iron)
  }
  // Hooded, barred lights above the inscription.
  piece(k*1.1,front+.04,6.43,.85,.09,.76,iron)
  for(let n=-2;n<=2;n++)piece(k*1.1+n*.14,front+.11,6.43,.027,.04,.76,weather)
  piece(k*1.1,front+.29,6.89,1.2,.63,.075,iron)
 }
 piece(0,0,5.37,3.36,5.88,3.48,lime,true)
 piece(0,front-.17,(head+3.33)/2,2.48,.34,3.33-head,chalk,true)
 piece(0,rear+.165,3.08,2.48,.33,.5,weather,true)
 piece(0,front+.17,4.23,5.85,.41,.32,chalk)
 piece(0,front+.08,4.61,5.76,.18,.44,lime)
 piece(0,front+.16,4.92,5.88,.45,.18,weather)
 piece(0,0,3.27,.42,.42,.12,LANTERN)
 // Fixed lintel under a recessed segmental fan. Relief is outside the clear opening.
 let floor,ground,offset,last=0,t=0
 const leaves=signs.map(k=>({k}))
 function pose(k,f){
  const a=-k*f*Math.PI/2
  return {x:k*(clear-.5*clear*Math.cos(a)),z:track+k*.5*clear*Math.sin(a),a}
 }
 function tickEntry(){
  const p=G.player?.pos,now=performance.now()
  if(!p||!offset||floor==null||now-last<4)return
  const [x,z]=local(p.x-offset.x,p.z-offset.z)
  const open=Math.abs(x)<2.8&&Math.abs(z-track)<4.1&&Math.abs(p.y-offset.y-floor)<2.65
  t=Math.max(0,Math.min(1,t+(open?1:-1)*Math.min(.1,(now-last)/1000)*3.4))
  last=now
  for(const l of leaves){
   const {x,z,a}=pose(l.k,t)
   if(l.mesh)l.mesh.rotation.y=a
   if(l.hit){
    const [u,v]=world(x,z)
    Object.assign(l.hit,{x:u+offset.x,z:v+offset.z,c:Math.cos(yaw+a),s:Math.sin(yaw+a)})
   }
  }
 }
 const snapshot=f=>fixed.concat(leaves.map(({k})=>{
  const {x,z,a}=pose(k,f),u=Math.abs(Math.cos(a)),v=Math.abs(Math.sin(a))
  return [x,0,z,clear*u+.1*v,head,clear*v+.1*u]
 }))
 function path(x,z){
  if(z>=rear&&z<=front)return floor
  const end=z>front?5.38:-5.65,start=z>front?front:rear
  // Same four triangle pairs as the rendered apron. Interpolate along
  // the sloping outer edge, with the inner vertices on the level sill.
  const pitch=clear/2,a=Math.min(1,Math.max(-2,Math.floor(x/pitch)))*pitch
  const u=(x-a)/pitch,f=(z-start)/(end-start)
  const right=end>front?Math.min(u,f):Math.max(0,u+f-1)
  return floor*(1-f)+ground(...world(a,end))*(f-right)+ground(...world(a+pitch,end))*right
 }
 const within=(x,z)=>Math.abs(x)<=clear&&z>=-5.65&&z<=5.38
 const art={id,door,entryId:id+'-high',approach:3.5,pitch:-.08,tickEntry,
  components:[{id:'passage-light',lightSource:true,glass:false,
   light:{kind:'lamp',position:[0,3.1,0],floorId:'G',color:'#ffedcf',control:'always',groupId:id}}],
  roof(){return false},splitContact:()=>true,
  blockedAt(px,pz){
   const [x,z]=local(px,pz)
   if(Math.abs(z-potZ)<.208&&pots.some(p=>Math.abs(p-x)<.208))return true
   if(Math.abs(x)>3||Math.abs(z)>3.45)return false
   tickEntry()
   if(hits.some(p=>p.y-p.h/2<1.8&&p.y+p.h/2>.13&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))return true
   return leaves.some(({k})=>{
    const q=pose(k,t),u=x-q.x,v=z-q.z,C=Math.cos(q.a),S=Math.sin(q.a)
    return Math.abs(u*C-v*S)<clear/2&&Math.abs(u*S+v*C)<.05
   })
  },
  walkAt(px,pz){
   if(floor==null)return
   const [x,z]=local(px,pz)
   if(Math.abs(x)>4||Math.abs(z)>8)return
   tickEntry()
   if(within(x,z))return path(x,z)
   if(Math.abs(x)<1.68&&z>=rear&&z<=front)return floor
  },
  // This study already has mapAt, so it uses the mounted study branch
  // of plazaAt. Never claim an indoor floor in the uncovered courtyard.
  outdoorTitleAt(px,pz,feet){
   if(floor==null)return
   const [x,z]=local(px,pz)
   if(!inCourt(x,z))return
   const y=within(x,z)?path(x,z):ground(px,pz)
   if(Math.abs(feet-y)<=.8)return 'Ussher Fort · Courtyard'
  },
  mapAt(px,pz,y){
   if(floor==null)return
   const [x,z]=local(px,pz),h=y+ground(dx,dz)-floor
   // Include the timber threshold itself. The outward return apron is
   // uncovered. Reject the solid side cheeks at both ends of the plan.
   // The lintel shelters another 340 mm in front of the pivot line.
   // Keep the leaf and its live swept contacts at track, not at the drip edge.
   if(z>front||z<=rear||h<-.43||h>3.2)return
   if(Math.abs(x)>(z<=rear+.34||z>=track-1e-6?clear:1.68))return
   return {name,room:room.name,x,z,id:'G',plans,outline:true,planAngle:-yaw,
    obstacles:snapshot(t),reviewObstacles:()=>snapshot(leaves.every(l=>l.mesh&&l.hit)?1:t)}
  },
  interior(b,ctx){
   ground=ctx.ground;offset=ctx.offset
   floor=ground(ox,oz)+.09
   for(const x of [-1.68,0,1.68])for(const z of [rear,front])floor=Math.max(floor,ground(...world(x,z))+.09)
   for(const l of leaves)l.hit=null
   if(!ctx.store||!offset)return
   const hit=(x,z,y,w,d,h,a=0,more={noGrip:true})=>{
    const [u,v]=world(x,z),base=offset.y+floor+y
    return ctx.store.add(ctx.solid(u+offset.x,v+offset.z,w/2,d/2,yaw+a,base-h/2,base+h/2,'smooth',more))
   }
   for(const p of hits)hit(p.x,p.z,p.y,p.w,p.d,p.h)
   for(const x of pots)hit(x,potZ,ground(...world(x,potZ))-floor+.215,.416,.416,.43)
   for(const l of leaves){
    const q=pose(l.k,t)
    l.hit=hit(q.x,q.z,head/2,clear,.1,head,q.a,{noGrip:true,sweepRadius:2.65})
   }
  },
  wall(b,ctx){if(!ctx.courtyard)this.drawElevation(b,{...ctx,T:ctx.fixtureKit.T,top:b.eave})},
  fixtures:true,
  drawElevation(b,{box,quad,parent,T,top}){
   if(b.doors.some(d=>d.primary&&d.x===dx&&d.z===dz))return true
   const y0=floor??b.base+.09
   b.doors.push({...door,y:y0})
   const pt=(x,z,y)=>{const [u,v]=world(x,z);return [u,y0+y,v]}
   const draw=(x,z,y,w,d,h,col,a=0)=>box(...pt(x,z,y),w,h,d,yaw+a,col)
   for(const p of parts)draw(p.x,p.z,p.y,p.w,p.d,p.h,p.col)
   const cap=top-y0
   if(cap>7.11)draw(0,0,(cap+7.11)/2,5.88,5.88,cap-7.11,lime)
   draw(0,0,cap-.14,6.15,6.15,.23,weather)

   if(ground)for(const [lo,hi] of [[-5.65,rear],[front,5.38]]){
    const p=(x,z)=>pt(x,z,path(x,z)-y0)
    for(let j=-2;j<2;j++){
     const a=j*clear/2,u=a+clear/2
     quad(p(a,lo),p(a,hi),p(u,hi),p(u,lo),weather)
    }
    for(const k of signs){
     const x=k*clear,a=p(x,lo),b=p(x,hi)
     const lower=q=>[q[0],q[1]-.46,q[2]]
     if(k>0)quad(a,b,lower(b),lower(a),weather)
     else quad(b,a,lower(a),lower(b),weather)
    }
   }
   const root=new T.Group(),geo=new T.BoxGeometry()
   root.position.set(ox,y0,oz);root.rotation.y=yaw;parent.add(root)
   const dark=new T.MeshStandardMaterial({color:0x302b26})
   const raised=new T.MeshStandardMaterial({color:0x4c4036})
   const beam=(group,x,z,y,w,d,h,mat)=>{
    const m=new T.Mesh(geo,mat)
    m.position.set(x,y,z);m.scale.set(w,h,d);group.add(m)
    return m
   }
   for(const l of leaves){
    const g=l.mesh=new T.Group()
    root.add(g);g.position.set(l.k*clear,0,track);g.rotation.y=pose(l.k,t).a
    const x=-l.k*clear/2
    beam(g,x,0,head/2,clear,.072,head,dark)
    // Recessed panel fields, rails and stiles stay on the moving leaf.
    // All relief is inside the same 100 mm contact at every swing angle.
    for(const k of signs){
     for(let n=0;n<4;n++){
      const y=.34+n*.65
      beam(g,x,k*.041,y,.94,.010,.39,raised)
      for(const a of signs){
       beam(g,x+a*.494,k*.043,y,.048,.014,.47,raised)
       beam(g,x,k*.043,y+a*.215,.94,.014,.04,raised)
      }
     }
    }
   }
   const moulding=new T.MeshStandardMaterial({color:0xf4efd9})
   const arch=(a,b,rise=.1)=>{
    const [x,y]=a,[u,v]=b
    const m=beam(root,(x+u)/2,front+.088,(y+v)/2,Math.hypot(u-x,v-y)+.014,.176,rise,moulding)
    m.rotation.z=Math.atan2(v-y,u-x)
   }
   const fan=t=>[clear*Math.cos(t),head+.64*Math.sin(t)]
   for(let n=0;n<20;n++)arch(fan(n*Math.PI/20),fan((n+1)*Math.PI/20),.16)
   for(const k of signs){
    arch([k*2.78,5.12],[k*.38,5.89])
    arch([k*.38,5.89],[0,6.33])
   }
   // Lettering is carried by the masonry. The arch is a permanent gap.
   const labels=[]
   for(const [text,y,z,w,h] of [['USSHER FORT',4.62,front+.176,2.8,.38],['GATEWAY REBUILT',5.53,front+.06,1.89,.21],['1924',5.27,front+.06,.61,.17]]){
    const cv=document.createElement('canvas')
    cv.width=768;cv.height=112
    const ctx=cv.getContext('2d')
    ctx.font='bold 94px serif';ctx.fillStyle='#282722';ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillText(text,384,56,740)
    const map=new T.CanvasTexture(cv)
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
    m.position.set(0,y,z);root.add(m);labels.push(m)
   }
   const lamp=new T.PointLight(0xffedcf,12,5.3,2)
   lamp.position.set(0,3.1,0);root.add(lamp)
   if(ground){
    const pot=new T.CylinderGeometry(.208,.142,.43,12)
    const clay=new T.MeshStandardMaterial({color:0x9c543b})
    const green=new T.MeshStandardMaterial({color:0x64733b})
    const blade=new T.SphereGeometry(1,7,4)
    for(const x of pots){
     const y=ground(...world(x,potZ))-y0
     const vessel=new T.Mesh(pot,clay)
     vessel.position.set(x,y+.215,potZ);root.add(vessel)
     for(let n=0;n<7;n++){
      const a=n*2.4,d=.16+.022*n
      const p=new T.Vector3(x,y+.41,potZ)
      const v=new T.Vector3(d*Math.sin(a),.56-.043*n,d*Math.cos(a))
      const leaf=new T.Mesh(blade,green)
      leaf.position.copy(p).addScaledVector(v,.5)
      leaf.scale.set(.044,v.length()/2,.071)
      leaf.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
      root.add(leaf)
     }
    }
    pot.addEventListener('dispose',()=>{clay.dispose();green.dispose()})
   }
   // Terrain previously broke through both ramps. The second band follows
   // their actual width and stop lines. Shader depth is negative local z.
   const release=ground&&bindVisitSlab(ground,parent,[ox,oz,c,s],
    [[-1.68,1.68,-front,-rear],[-clear,clear,-5.38,5.65]])
   geo.addEventListener('dispose',()=>{
    release?.();dark.dispose();raised.dispose();moulding.dispose()
    for(const m of labels){m.material.map.dispose();m.material.dispose()}
   })
   return true
  }}
 return art
}
