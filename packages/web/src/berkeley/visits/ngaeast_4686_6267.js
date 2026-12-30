// map-ref: nga-east-fourth-ground
// Washington DC, checked 2026-12-28. NGA Map_012026, PDF pp6–7:
// https://www.nga.gov/sites/default/files/2025-03/nga-map-english.pdf#page=7
// https://www.nga.gov/visit — Fourth Street entry opposite the West Building.
// https://www.nga.gov/visit/explore-campus/zone/18 — E103, French paintings.
// Link, moving walkway and Cascade Cafe are on the concourse below.
// Opposite the old entry, Map_012026 p7 places E106 beyond the atrium
// inside the eastern diamond. Preserve the westward outdoor return.
// https://www.nga.gov/exhibitions/american-places
// https://www.nga.gov/node/856001
// No inferred descent, tunnel, lift, stairs or study center access.
// Door span, wall offsets, studies and gallery ceiling are estimates.
// Exterior and opposite atrium views (capture dates unknown):
// https://api.nga.gov/iiif/6b9289cd-79f7-4c0d-a62a-0e2733d617f7__4000/3%2C0%2C3993%2C2665/%21950%2C634/0/default.jpg
// https://cdnassets.hw.net/37/91/57c5a98a47c4919ed557440b4523/nationalgallery-eastbuilding01.jpg
// https://homepages.bluffton.edu/~SULLIVANM/washdc/natlgalleryeast/intlobbyfrmabove2.jpg
// https://homepages.bluffton.edu/~SULLIVANM/washdc/natlgalleryeast/intlobby.jpg
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/4686/6267.pbf
// Registered 18 m main volume, 9 m lifted entrance and adjoining 33 m
// north tower. High confidence in the west face and room adjacency.
// Ground envelope, north passage, open pair, motion, furnishing locations,
// overhead bridge and small artwork studies estimated, not a survey.
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'
import {bindVisitSlab} from '../terrain.js'
// Map_012026 p7. The drinking fountain precedes the checkroom south
// of the Fourth Street entrance. Only the approach to the counter is public.
// Estimate the depth, finish, counter, lighting and jambs in this envelope.
const checkBay=(x,z)=>x>=-24&&x<=-8.6&&z>=1&&z<=6
const id='nga-east-fourth',name='National Gallery of Art · East Building'
const gap=2.4,H=16,stone='#ddcabb',pale='#d5cabb',iron='#514e4a',sides=[-1,1]
function inside(r,x,z){
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[j],[u,v]=r[i]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}



export function apply(data,frame,key,i,j){
  if(i!==4686||j!==6267)return
  const [cx,cz]=frame.position(38.8913,-77.0163)
  const stock=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses)
    if(b.rim?.[0]&&Math.hypot(b.x-cx,b.z-cz)<135)stock.add(b)
  const corner=(r,u,v)=>r.find(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<1.35)
  const match=(...points)=>[...stock].find(b=>points.every(p=>corner(b.rim[0],...p)))
  const A=[-68.4,-20],B=[-67.9,8.4],N=[-54,-14.9]
  const hall=match(A,B,N,[-53.5,3.2],[-26.1,-6])
  const tower=match(N,[-80,-23.7],[-80,-42.3],[-54,-33.5])
  const canopy=match(A,B,[-80,-23.7],[-79.5,12.5])
  if(!hall||!tower||!canopy||canopy.lift<8||hall.lift||tower.lift)return
  if([hall,tower,canopy].some(b=>b.protected||b.authored||b.profile||b.campusArt||b.model||b.part||b.tiered||b.residence))return
  const r=hall.rim[0],a=corner(r,...A),b=corner(r,...B),L=Math.hypot(b[0]-a[0],b[1]-a[1])
  const c=(a[0]-b[0])/L,s=(b[1]-a[1])/L,yaw=Math.atan2(s,c)
  const ox=(a[0]+b[0])/2,oz=(a[1]+b[1])/2
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const edge=(ring,p,q)=>ring.findIndex((u,n)=>{
    const v=ring[(n+1)%ring.length]
    return u===p&&v===q||v===p&&u===q
  })
  const entrance=edge(r,a,b),north=edge(r,a,corner(r,...N))
  const tr=tower.rim[0],baseEdge=edge(tr,corner(tr,...N),corner(tr,-80,-23.7))
  if(Math.min(entrance,north,baseEdge)<0)return
  const holes=[...hall.rim.slice(1),...tower.rim.slice(1)].map(q=>q.map(p=>local(...p)))
  const paved=(x,z)=>inFloor(x,z)||plaza(x,z)
  if(holes.some(q=>q.some(p=>paved(...p))||inside(q,0,5)||inside(q,17,5)))return
  for(const h of stock)if(h!==hall&&h!==tower&&h!==canopy&&!h.lift&&
    [[0,-19],[0,-6],[0,4],[11,6],[18,6],[0,25]].some(p=>inside(h.rim[0],...world(...p))))return
  // The west tip of the east tower is shared by two unequal pairs of
  // footprint edges. The narrow part of the diamond is already inside
  // the approach. Leaving either shell would wall off the new floor.
  const tip=[-26.08,-6.05],far=match(tip,[-.51,-15.34],[25.05,-6.98],[-.05,2.32])
  function join(){
    if(!far||far.lift||far.protected||far.authored||far.profile||far.model||far.campusArt||
       far.part||far.tiered||far.residence||far.rim.length!==1)return
    const diamond=far.rim[0]
    const cuts=(ring,ends)=>ends.map(p=>edge(ring,corner(ring,...tip),corner(ring,...p)))
    const west=cuts(r,[[-13.99,-10.7],[12.5,6.5]])
    const east=cuts(diamond,[[-.51,-15.34],[-.05,2.32]])
    if(Math.min(...east,...west)<0)return
    if(!american.every(p=>inside(diamond,...world(...p))))return
    for(const h of stock)if(h!==far&&h!==hall&&!h.lift){
      if([[0,38],[0,48],[0,57],[0,67],[0,76],...american].some(p=>inside(h.rim[0],...world(...p))))return
    }
    const points=diamond.map(p=>local(...p)),nose=local(...corner(diamond,...tip))
    const ends=east.map(i=>{
      const p=points[i],q=points[(i+1)%points.length]
      return p[1]>q[1]?p:q
    })
    return {west,east:new Set(east),nose,ends}
  }
  const link=holes.some(q=>q.some(([x,z])=>extension(x,z))||inside(q,0,43))?null:join()
  // Like the north tower, the south tower overlaps a shorter edge on
  // the 18 m shell. Keep its full exterior outside the common passage.
  const S=[-53.5,3.2],W=[-79.5,12.5]
  const south=match(S,W,[-53.5,22.3],[-79,31.5])
  function serviceJoin(){
    if(!south||south.lift||south.protected||south.authored||south.profile||south.model||
       south.campusArt||south.part||south.tiered||south.residence||south.rim.length!==1)return
    const ring=south.rim[0],p=corner(ring,...W),q=corner(ring,...S)
    const main=edge(r,b,corner(r,...S)),side=edge(ring,p,q)
    if(Math.min(main,side)<0)return
    const start=local(...p),end=local(...q)
    if(start[1]>=0||end[1]<=6)return
    const at=z=>[start[0]+(end[0]-start[0])*(z-start[1])/(end[1]-start[1]),z]
    // The main wall starts at an extra quantized PBF vertex on this
    // continuous party wall. Allow at most one grid unit at the seam.
    if(at(1)[0]>-9||at(6)[0]<-23||Math.abs(at(0)[0]+L/2)>.47)return
    const insideBay=([x,z])=>checkBay(x,z)
    if(holes.some(h=>h.some(insideBay)))return
    for(const h of stock)if(h!==hall&&h!==south&&!h.lift&&h.rim[0].some(v=>insideBay(local(...v))))return
    // Validate the full width on both sides of the seam, including turns.
    for(let i=0;i<=31;i++)for(let j=0;j<=10;j++){
      const u=-24+i*15.4/31,v=1+j*.5,[x,z]=world(u,v)
      if(holes.some(h=>inside(h,u,v)))return
      if(!inside(r,x,z)&&!inside(ring,x,z)&&Math.abs(u-at(v)[0])>.47)return
      for(const h of stock)if(h!==hall&&h!==south&&!h.lift&&inside(h.rim[0],x,z))return
    }
    return {main,side,start,end,at}
  }
  const bay=serviceJoin()
  const hard=(x,z)=>paved(x,z)||!!link&&extension(x,z)||!!bay&&checkBay(x,z)
  const closed=(x,z)=>(inside(r,x,z)||inside(tr,x,z)||bay&&inside(south.rim[0],x,z)||link&&inside(far.rim[0],x,z))&&!holes.some(q=>inside(q,...local(x,z)))
  const art=visit(world,local,yaw,c,s,L,entrance,north,closed,link,bay)
  const applyPart=(h,component)=>Object.assign(h,handmade,{name,campusArt:component,
    colour:stone,shape:'flat',pitched:false,unknown:false})
  applyPart(hall,art)
  hall.anchor=art.door
  // Replace only the common wall. The rest of this tower and the elevated
  // west canopy keep the district roof and independent perimeter contacts.
  applyPart(tower,{id:id+'-north',streetEdges:new Set([baseEdge]),wall(){},roof(){return false},
    splitContact:n=>n===baseEdge,drawElevation:(b,{i})=>i===baseEdge,blockedAt:art.blockedAt,interior(){}})
  if(bay)applyPart(south,{id:id+'-south',streetEdges:new Set([bay.side]),wall(){},roof(){return false},
    splitContact:n=>n===bay.side,drawElevation:(b,{i})=>i===bay.side,
    blockedAt:art.blockedAt,interior(){}})
  if(link)applyPart(far,{id:id+'-east',streetEdges:link.east,wall(){},roof(){return false},
    splitContact:n=>link.east.has(n),drawElevation:(b,{i})=>link.east.has(i),
    blockedAt:art.blockedAt,interior(){}})
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>hard(...local(x,z))||!!prior?.(x,z)
  }
  for(const cell of data.cells.values())if(cell.trees?.length)
    cell.trees=cell.trees.filter(([x,z,k])=>k==='mapped'||!hard(...local(x,z)))
}
const plaza=(x,z)=>Math.abs(x)<=8&&z>=-25&&z<=0
const inFloor=(x,z)=>z>=0&&z<=34&&x>=-8.6&&x<=(z<=12?24:7)
// Local +z east from Fourth Street and +x north. Keep the public
// hexagon inside the mapped diamond, short of the stair at the far end.
const american=[[-4.1,54],[3.1,54],[7.1,67],[3.1,79],[-4.1,79],[-8.1,67]]
const extension=(x,z)=>z>=34&&z<=54&&x>=-4.1&&x<=3.1||inside(american,x,z)
function visit(world,local,yaw,c,s,L,entrance,north,closed,link,bay){
  const floor=(x,z)=>inFloor(x,z)||!!link&&extension(x,z)||!!bay&&checkBay(x,z)
  const cuts=new Set([entrance,north,...(link?.west??[])])
  if(bay)cuts.add(bay.main)
  const checkroom='Checkroom'
  const title='E106 · American Art'
  const track=.15,[dx,dz]=world(0,track)
  const door={x:dx,z:dz,normal:yaw+Math.PI,length:gap,width:gap,thresholdDepth:2.15,primary:true,id:id+'-main'}
  const pieces=[],glass=[],blocks=[],lights=[],obstacles=[],furnishings=[]
  const atrium='Atrium',gallery='E103 · French Paintings'
  const spans=[{x:-8.6,z:0,w:19.6,d:12,h:H},{x:-8.6,z:12,w:15.6,d:22,h:H},{x:11,z:0,w:13,d:12,h:5.6}]
  const rooms=[{id:'atrium',name:atrium,kind:'hall',x:-8.6,z:0,w:19.6,d:34,
    visitRings:[[[-8.6,0],[11,0],[11,12],[7,12],[7,34],[-8.6,34]]]},
    {id:'french',name:gallery,kind:'room',x:11,z:0,w:13,d:12}]
  if(link){
    spans.push({x:-4.1,z:34,w:7.2,d:20,h:5.6})
    rooms[0].d=54
    rooms[0].visitRings[0].splice(5,0,[3.1,34],[3.1,54],[-4.1,54],[-4.1,34])
    rooms.push({id:'american',name:title,kind:'room',x:-8.1,z:54,w:15.2,d:25,visitRings:[american]})
  }
  const plans=[{building:id,id:'G',floorLabel:'Ground Level',y:0,revision:2,estimated:true,partial:true,
    trainingEligible:false,mapOrigin:'generated-collision',rooms,footprints:[],doors:[[0,track,gap,0],[11,6,0,3.6]],
    features:[{id:id+'-main',kind:'exit',name:'Fourth Street plaza',outdoors:true,publicEntry:true,x:0,z:track,to:[]},
      {id:id+'-info',kind:'service',name:'Information',x:-4,z:9,to:[]}],
    furniture:furnishings,windows:[],links:[],source:'https://www.nga.gov/sites/default/files/2025-03/nga-map-english.pdf#page=7'}]
  if(link)plans[0].doors.push([-.5,53.9,3.6,0])
  if(bay){
    const plan=plans[0]
    plan.revision=3
    rooms.push({id:'checkroom',name:checkroom,kind:'room',x:-24,z:1,w:15.4,d:5})
    spans.push({x:-24,z:1,w:15.4,d:5,h:4.2})
    plan.doors.push([-8.6,3.5,0,3.6])
    plan.features.push({id:id+'-check',kind:'service',name:checkroom,x:-20.8,z:1.97,to:[]},
      {id:id+'-water',kind:'water',name:'Drinking fountain',x:-10.65,z:1.39,to:[]})
  }
  function piece(x,z,w,d,lo,hi,color,hit=false,a=0){
    const row={x,z,w,d,lo,hi,color,a}
    const batch=(color==='glass'?glass:pieces)
    batch.push(row)
    if(hit)blocks.push(row)
    return row
  }
  const line=(p,q,t,lo,hi,color,hit=false)=>{
    const [x,z]=p,[u,v]=q
    return piece((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),t,lo,hi,color,hit,-Math.atan2(v-z,u-x))
  }


  function fixed(x,z,w,d,h,color,show=false){
    piece(x,z,w,d,0,h,color,true).noGrip=true
    obstacles.push([x,0,z,w,h,d])
    if(show)furnishings.push([x,z,w,d])
  }

  // Faces of the two adjoining mapped volumes, open only into E103.
  for(const k of sides){
    fixed(k*(8.6+gap/2)/2,0,8.6-gap/2,.056,8.9,'glass')
    fixed(k*(L/2+8.6)/2,0,L/2-8.6,.24,8.9,stone)
    for(let i=0;i<5;i++)piece(k*(gap/2+.05+i*1.8),0,.096,.18,0,8.9,iron)
  }
  piece(0,0,gap,.06,2.85,8.9,'glass',true)
  piece(0,0,L,.26,8.9,18,stone,true)
  for(const y of [2.85,4.1,6.5,8.79])piece(0,0,17.2,.19,y,y+.095,iron)
  piece(0,-1,17.2,2,3.43,3.87,stone,true)
  line([18.11,-11.53],[L/2,0],.24,-1,33,stone,true).noGrip=true
  line([L/2,0],[8.85,14.31],.22,H,33,stone,true)
  if(!bay)fixed(-8.6,17,.18,34,H,stone)
  else{
    fixed(-8.6,.85,.18,1.7,H,stone)
    fixed(-8.6,19.65,.18,28.7,H,stone)
    piece(-8.6,3.5,.18,3.6,3.45,H,stone,true)
    // No full wall, contact or climb strip remains across the passage.
    line(bay.start,bay.at(1),.2,-1,33,stone,true)
    line(bay.at(1),bay.at(6),.2,4.32,33,stone,true)
    line(bay.at(6),bay.end,.2,-1,33,stone,true)
    fixed(-24,3.5,.18,5,4.2,stone)
    for(const z of [1,6]){
      fixed(-16.3,z,15.4,.18,4.2,stone)
      piece(-16.3,z===1?1.11:5.89,15.2,.04,0,.14,iron)
    }
    // West counter and return. The public side runs along +z.
    fixed(-20.8,1.6,6.2,1.02,.96,'#83553a',true)
    piece(-20.8,1.6,6.23,1.03,.96,1.025,pale)
    for(let i=0;i<20;i++)piece(-23.67+i*.3,2.11,.025,.015,.08,.93,'#543c32')
    piece(-20.8,1.14,5.8,.08,1.12,2.55,'#5f4336')
    // Hanger motif in metal on the back panel.
    piece(-20.8,1.2,.94,.04,1.53,1.57,'#edd9b2')
    for(let i=0;i<=8;i++)for(const k of i?sides:[1])
      piece(-20.8+k*i*.055,1.2,.063,.04,1.79-i*.03,1.83-i*.03,'#edd9b2')
    piece(-20.8,1.2,.04,.04,1.81,1.95,'#edd9b2')
    piece(-20.86,1.2,.16,.04,1.95,1.99,'#edd9b2')
    piece(-20.92,1.2,.04,.04,1.9,1.97,'#edd9b2')
    fixed(-10.65,1.39,.82,.58,.82,'#777c7e',true)
    piece(-10.65,1.39,.84,.59,.82,.87,'#c8cece')
    piece(-10.65,1.38,.54,.36,.87,.88,'#525b5c')
    piece(-10.95,1.47,.06,.07,.86,.98,'#c8cece')
    for(const x of [-11,-15.5,-20.8])lights.push([x,4.14,3.35])
  }
  if(!link)fixed(-.8,34,15.6,.18,H,stone)
  else{
    // Full-height returns stop at the connector. Both low portals are
    // cut in the stone and the solids; no alternate entry through a tower.
    fixed(-6.35,33.91,4.5,.18,H,stone)
    fixed(5.05,33.91,3.9,.18,H,stone)
    piece(-.5,33.91,7.2,.18,5.6,H,stone,true)
    for(const k of sides){
      fixed(-.5+k*3.51,43.9,.18,19.8,5.6,stone)
      fixed(-.5+k*2.7,53.9,1.8,.2,5.6,stone)
    }
    piece(-.5,53.9,3.6,.2,3.6,5.6,stone,true)
    for(const end of link.ends){
      const [x,z]=link.nose
      const t=(54-z)/(end[1]-z),cut=[x+t*(end[0]-x),54]
      line(link.nose,cut,.22,5.72,33,stone,true)
      line(cut,end,.22,-1,33,stone,true).noGrip=true
    }
    for(let i=1;i<american.length;i++)
      line(american[i],american[(i+1)%american.length],.18,0,5.6,'#e5ded1',true).noGrip=true
    for(const x of [-2.8,1.8])for(const z of [37,42,47,52,57,62,67,72,77])
      lights.push([x,5.54,z])
  }
  fixed(7,23,.18,22,H,stone)
  fixed(9,12,4,.18,H,stone)
  for(const z of [2.1,9.9])fixed(11,z,.26,4.2,H,stone)
  piece(11,6,.26,3.6,3.55,H,stone,true)
  fixed(24,6,.22,12,5.6,'#e4ddcb')
  fixed(17.5,12,13,.22,5.6,'#e4ddcb')
  fixed((L/2+24)/2,0,24-L/2,.22,5.6,'#e4ddcb')
  fixed(-4,10,4.2,1.22,.98,'#926243',true)
  piece(-4,10,4.28,1.28,.98,1.045,'#d4c3a9')
  for(const x of [-5,-3])piece(x,10.1,.64,.08,1.045,1.48,iron)
  // Bronze entrance study, on the north side of the plaza route.
  // https://www.nga.gov/artworks/56664-knife-edge-mirror-two-piece
  piece(4.9,-6.4,3.85,2.8,-.04,.21,stone)
  piece(4.9,-6.4,3.85,2.8,0,3.8,null,true).noGrip=true
  if(link){
    const a=Math.atan2(13,4)
    obstacles.push([-.5,.86,78.857,2.28,1.56,.106])
    piece(-.5,78.857,2.28,.106,.86,2.42,null,true).noGrip=true
    piece(-6.1+.143*Math.sin(a),60.5+.143*Math.cos(a),2.28,.106,.86,2.42,null,true,a).noGrip=true
  }
  for(const x of [16,20]){
    piece(x,.178,1.52,.136,.7,2.52,null,true).noGrip=true
    obstacles.push([x,.7,.178,1.52,1.82,.136])
  }
  const seats=[[-5.6,17],[3.5,30],[17.5,7.7]]
  if(link)seats.push([-.5,68])
  for(const [x,z] of seats){
    fixed(x,z,2.78,.58,.52,'#765344',true)
  }
  const trees=[[-4.9,21.3],[3.8,21.3],[-.5,26.3]]
  for(const [x,z] of trees)fixed(x,z,2.4,2.4,.52,null,true)
  // High bridge and glass balustrades. No low slab over the atrium.
  piece(-.8,29,15.6,2.7,7.4,8.05,stone,true)
  for(const z of [27.7,30.3]){
    piece(-.8,z,15.6,.06,8.05,9.19,'glass',true)
    piece(-.8,z,15.6,.09,9.19,9.25,iron)
  }
  for(let z=2;z<34;z+=2)piece(-.8,z,15.4,.014,.001,.003,'#978679')
  for(let x=-8;x<=6;x+=2)piece(x,17,.014,33.8,.001,.003,'#978679')
  for(const side of sides)for(let n=0;n<5;n++){
    const z=4+6*n
    line([-.8+side*7.75,z-3],[-.8-side*7.75,z+3],.11,15.54,15.71,iron)
    piece(-.8,z-3,15.5,.14,15.53,15.8,stone)
  }
  for(const x of [-6,0,6])for(const z of [-1,-4,-8,-11])lights.push([x,z===-1?3.37:8.7,z])
  for(const x of [13,17.5,22])for(const z of [2,10])lights.push([x,5.47,z])
  let base,ground,origin,last=0,progress=0,bound=false
  const leaves=sides.map(k=>({k,x:k*gap/4,z:track,w:gap/2,d:.086,a:0}))
  const openX=gap/2+gap/4+.06
  const route=obstacles.slice()
  for(const l of leaves)route.push(l.row=[l.x,0,l.z,l.w,2.85,l.d])
  function reviewObstacles(){
    update()
    return route
  }
  function update(){
    const p=G.player?.pos
    if(!origin||!p||!leaves[0].hit)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const target=Math.abs(x)<2.25&&Math.abs(z-track)<3.8&&Math.abs(p.y-origin.y-base)<2.8?1:0
    if(target===progress)return
    progress+=Math.sign(target-progress)*Math.min(Math.abs(target-progress),dt*3.2)
    for(const leaf of leaves){
      leaf.row[0]=leaf.x=leaf.k*(gap/4+progress*(openX-gap/4))
      if(leaf.mesh)leaf.mesh.position.x=leaf.x
      const [a,b]=world(leaf.x,leaf.z)
      leaf.hit.x=origin.x+a
      leaf.hit.z=origin.z+b
    }
  }
  const contains=(p,x,z)=>{
    const u=x-p.x,v=z-p.z,C=Math.cos(p.a),S=Math.sin(p.a)
    return Math.abs(C*u-S*v)<p.w/2&&Math.abs(S*u+C*v)<p.d/2
  }
  const lower=blocks.filter(p=>p.lo<1.9)
  // One sampled plaza grid, with both the walk and the paving using the
  // same triangle diagonal. Feather back into the district at the edges.
  const grid=new Map()

  function level(x,z){
    const key=x+100*z
    if(!grid.has(key)){
      const g=ground(...world(x,z))
      const f=Math.max(0,Math.min(1,(8-Math.abs(x))/2,(25+z)/12))
      grid.set(key,g+.015+(base-g-.015)*f)
    }
    return grid.get(key)
  }
  function grade(x,z){
    const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
    return u+v<=1?level(i,j)*(1-u-v)+level(i+1,j)*u+level(i,j+1)*v:
      level(i+1,j+1)*(u+v-1)+level(i,j+1)*(1-u)+level(i+1,j)*(1-v)
  }

  return {id,door,plans,entryId:id+'-main',approach:20,pitch:-.11,edgeHall:true,
    components:[{id:'fourth',glass:true,lightSource:false},...lights.map((position,n)=>({
      id:'downlight-'+n,lightSource:true,glass:false,light:{position,kind:'lamp',floorId:'G',
        groupId:id,control:'always',color:'#ffedcd'}}))],
    streetEdges:cuts,wall(){},roof(){return false},
    splitContact:i=>cuts.has(i),tickEntry:update,
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>50||Math.abs(z)>90)return false
      update()
      if(lower.some(p=>contains(p,x,z))||leaves.some(p=>contains(p,x,z)))return true
      if(floor(x,z)||plaza(x,z))return false
      return closed(px,pz)
    },
    walkAt(px,pz){
      if(base==null)return
      const [x,z]=local(px,pz)
      if(!floor(x,z)&&!plaza(x,z))return
      update()
      return floor(x,z)?base:grade(x,z)
    },
    mapAt(px,pz,y){
      if(base==null)return
      const [x,z]=local(px,pz),feet=y+ground(dx,dz)-base
      const room=bay&&checkBay(x,z)?checkroom:z>=54?title:x>=11?gallery:atrium
      if(!floor(x,z)||feet<-.5||feet>=(room===checkroom?4.2:z>=34||room===gallery?5.6:H)||Math.abs(x)<=gap/2&&z<=track)return
      return {building:id,name,id:'G',room,x,z,plans,planAngle:-yaw,
        obstacles:route,reviewObstacles,outline:true,estimated:true,partial:true,trainingEligible:false}
    },
    interior(b,{ground:sample,offset,store,solid}){
      ground=sample;origin=offset;grid.clear()
      base=Math.max(b.base,sample(dx,dz))+.09
      for(const r of spans)for(let x=r.x;x<=r.x+r.w;x+=2)for(let v=r.z;v<=r.z+r.d;v+=2)
        base=Math.max(base,sample(...world(x,v))+.06)
      for(let z=-13;z<0;z++)for(let x=-6;x<=6;x+=2)base=Math.max(base,sample(...world(x,z))+.04)
      if(link)for(let z=54;z<=79;z++){
        const half=3.6+4*Math.min((z-54)/13,(79-z)/12)
        for(let n=-5;n<=5;n++)base=Math.max(base,sample(...world(-.5+n*half/5,z))+.06)
      }
      const previous=b.doors.find(d=>d.id===door.id)
      if(previous)previous.y=base
      else b.doors.push({...door,y:base})
      if(!store){origin=null;return}
      for(const p of blocks){
        const [x,z]=world(p.x,p.z)
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,yaw+p.a,
          offset.y+base+p.lo,offset.y+base+p.hi,'wall',p.noGrip?{noGrip:true}:null))
      }

      for(const r of spans){
        const [x,z]=world(r.x+r.w/2,r.z+r.d/2)
        store.add(solid(x+offset.x,z+offset.z,r.w/2,r.d/2,yaw,
          offset.y+base-.16,offset.y+base,'roof'))
        store.add(solid(x+offset.x,z+offset.z,r.w/2,r.d/2,yaw,
          offset.y+base+r.h,offset.y+base+r.h+.12,'roof'))
      }
      if(link){
        const [x,z]=world(-.5,66.5)
        const footprint=(a,b)=>inside(american,...local(a-offset.x,b-offset.z))
        for(const [lo,hi] of [[-.16,0],[5.6,5.72]])
          store.add(solid(x+offset.x,z+offset.z,13,13,0,offset.y+base+lo,offset.y+base+hi,'roof',{footprint}))
      }
      // Rebind to the current leaf pose even when the animation is idle.
      if(!bound&&G.player?.pos){
        const p=G.player.pos,[x,z]=local(p.x-offset.x,p.z-offset.z)
        if(Math.abs(x)<gap/2+.35&&Math.abs(z-track)<.75&&Math.abs(p.y-offset.y-base)<2.8)progress=1
      }
      bound=true
      for(const leaf of leaves){
        leaf.row[0]=leaf.x=leaf.k*(gap/4+progress*(openX-gap/4))
        if(leaf.mesh)leaf.mesh.position.x=leaf.x
        const [x,z]=world(leaf.x,leaf.z)
        leaf.hit=store.add(solid(offset.x+x,offset.z+z,leaf.w/2,.043,yaw,
          offset.y+base,offset.y+base+2.85,'smooth',{noGrip:true,sweepRadius:2.3}))
      }
    },
    drawElevation(b,{i,box,tri,parent,T}){
      if(i!==entrance)return cuts.has(i)
      const y=base??b.base+.085
      for(const p of pieces){
        const [a,v]=world(p.x,p.z)
        if(p.color!=null)box(a,y+(p.lo+p.hi)/2,v,p.w,p.hi-p.lo,p.d,yaw+p.a,p.color)
      }

      for(const r of spans){
        const [x,z]=world(r.x+r.w/2,r.z+r.d/2)
        box(x,y-.08,z,r.w,.16,r.d,yaw,r.h===H||r.h===4.2?'#cdbca9':'#b98f66')
        box(x,y+r.h+.06,z,r.w,.12,r.d,yaw,r.h===H?'#e3edef':'#eee6da')
      }
      const point=(x,z,h)=>{const [a,v]=world(x,z);return [a,h,v]}
      if(ground)for(let x=-8;x<8;x++)for(let z=-25;z<0;z++){
        const p=(u,v)=>point(u,v,level(u,v)),color=(x+z)%3?pale:'#c6b8a7'
        tri(p(x,z),p(x,z+1),p(x+1,z),color)
        tri(p(x+1,z),p(x,z+1),p(x+1,z+1),color)
      }
      const root=new T.Group(),[ax,az]=world(0,0)
      root.position.set(ax,y,az);root.rotation.y=yaw;parent.add(root)
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,[...spans.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.2,top:r.h})),
        {x:0,z:-5.7,w:L,t:11.4,bottom:-.2,top:9}])
      const release=ground&&bindVisitSlab(ground,parent,[ax,az,c,s],[[-8.6,24,-12,0],[-8.6,7,-34,-12]])
      // The terrain shader takes -localZ. The centre strip and one
      // inscribed band never cut the exterior beyond the angled walls.
      const releaseEast=link&&ground?bindVisitSlab(ground,parent,[ax,az,c,s],
        [[-4.1,3.1,-79,-34],[-6,5,-73,-61]]):null
      const releaseBay=bay&&ground?bindVisitSlab(ground,parent,[ax,az,c,s],[[-24,-8.6,-6,-1]]):null
      const resources=new Set()
      const own=o=>{resources.add(o);return o}
      const geo=new T.BoxGeometry()
      root.addEventListener('removed',()=>geo.dispose())
      const clear=new T.MeshStandardMaterial({color:0xadc6ce,transparent:true,opacity:.2,depthWrite:false,roughness:.14})
      const frame=new T.MeshStandardMaterial({color:0x697172,metalness:.45,roughness:.31})
      const glow=new T.MeshStandardMaterial({color:0xfff3db,emissive:0xffedcd,emissiveIntensity:.85})
      geo.addEventListener('dispose',function cleanup(){
        geo.removeEventListener('dispose',cleanup)
        rain.delete(root);release?.();releaseEast?.();releaseBay?.()
        for(const o of resources)o.dispose()
        clear.dispose();frame.dispose();glow.dispose()
        for(const leaf of leaves)if(leaf.mesh?.parent===root)leaf.mesh=null
      })
      function mesh(owner,x,h,z,w,t,d,mat,key,a=0){
        const item=new T.Mesh(geo,mat)
        item.position.set(x,h,z);item.rotation.y=a;item.scale.set(w,t,d)
        item.userData={componentId:id+'-'+key,glass:mat===clear,lightSource:mat===glow}
        owner.add(item)
        return item
      }

      for(const [n,p] of glass.entries()){
        const pane=mesh(root,p.x,(p.lo+p.hi)/2,p.z,p.w,p.hi-p.lo,p.d,clear,'pane-'+n,p.a)
        pane.userData.glazing={kind:'clear',collision:'fixed',transmission:.8}
        if(!n)pane.onBeforeRender=update
      }
      for(const leaf of leaves){
        const group=leaf.mesh=new T.Group()
        group.position.set(leaf.x,0,leaf.z);root.add(group)
        mesh(group,0,1.42,0,leaf.w-.088,2.64,.036,clear,'door-'+leaf.k).userData.glazing=
          {kind:'clear',collision:'moving',transmission:.8}
        for(const k of sides){
          mesh(group,k*(leaf.w/2-.022),1.42,0,.044,2.84,.082,frame,'stile-'+leaf.k+'-'+k)
          mesh(group,0,1.42+k*1.37,0,leaf.w-.088,.1,.082,frame,'rail-'+leaf.k+'-'+k)
        }
      }
      for(const [n,[x,h,z]] of lights.entries()){
        mesh(root,x,h,z,.17,.075,.17,glow,'downlight-'+n)
      }

      const material=color=>own(new T.MeshStandardMaterial({color,roughness:.68}))
      if(link){
        const shape=new T.Shape(american.map(([x,z])=>new T.Vector2(x,-z)))
        for(const [lo,depth,color] of [[-.16,.16,0xb78b62],[5.6,.12,0xf0e8de]]){
          const slab=own(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}))
          slab.rotateX(-Math.PI/2)
          const deck=new T.Mesh(slab,material(color))
          deck.position.y=lo;deck.receiveShadow=true;root.add(deck)
        }
        // Clip the cover in short strips to the true gallery width.
        const cover=rain.get(root)
        for(let z=54;z<79;z++){
          const w=7.2+8*Math.min((z-54)/13,(78-z)/12)
          cover.push({x:-.5,z:z+.5,w,t:1,bottom:-.16,top:5.6})
        }
      }
      const bronze=own(new T.MeshStandardMaterial({color:0xaf7436,metalness:.54,roughness:.34}))
      const disk=own(new T.CylinderGeometry(1,1,1,32)),leaf=own(new T.IcosahedronGeometry(1,1))
      const cream=material(0xd0b89d),trunk=material(0x655344)
      const greens=[0x465c3d,0x698258,0x577448].map(material)
      function item(g,m,x,h,z,w,t,d){
        const obj=new T.Mesh(g,m)
        obj.position.set(x,h,z);obj.scale.set(w,t,d);root.add(obj)
        return obj
      }
      const sweep=new T.CatmullRomCurve3([
        new T.Vector3(3.64,3.25,-6.77),new T.Vector3(3.74,1.16,-6.66),
        new T.Vector3(4.65,.72,-6.28),new T.Vector3(5.31,1.17,-6.52),
        new T.Vector3(5.47,3.18,-6.6)])
      root.add(new T.Mesh(own(new T.TubeGeometry(sweep,40,.52,20,false)),bronze))
      for(const end of [0,1]){
        const cap=item(disk,bronze,...sweep.getPoint(end).toArray(),.52,.035,.52)
        cap.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),sweep.getTangent(end))
      }
      item(leaf,bronze,5.74,2.07,-5.91,.89,1.92,.64).rotation.z=.16
      for(const [x,z] of trees){
        item(disk,cream,x,.26,z,1.2,.52,1.2)
        item(disk,trunk,x,.53,z,1,.04,1)
        item(disk,trunk,x,2.04,z,.15,3.08,.15)
        for(let i=0;i<9;i++){
          const a=i*2.4
          item(leaf,greens[i%3],x+.82*Math.cos(a),3.74+.16*i,z+.82*Math.sin(a),1.23,1.55,1.24)
        }
      }
      // Suspended colour study below the roof lattice and clear of the bridge.
      const red=material(0xcb3f22),black=material(0x252223)
      function wire(a,b){
        const v=new T.Vector3(...b),u=new T.Vector3(...a),mid=u.clone().lerp(v,.5)
        const o=item(disk,black,mid.x,mid.y,mid.z,.026,u.distanceTo(v),.026)
        o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize())
      }
      wire([0,16,15],[0,11,15])
      for(const k of sides){
        const elbow=[k*3.4,11+k*.62,15+k*2]
        wire([0,11,15],elbow)
        for(const j of sides){
          const pin=[elbow[0]+k*j*1.31,elbow[1]-.86,elbow[2]-j*1.8]
          wire(elbow,pin)
          item(disk,k===1&&j===1?black:red,...pin,1.86,.055,.83).rotation.set(.48*j,.43*k,.25*j)
        }
      }
      // Small, hand-drawn colour studies based on the NGA E103 catalogue.
      // No borrowed textures. Hangs and sizes are illustrative.
      function study(x,z,angle,portrait){
        const canvas=document.createElement('canvas')
        canvas.width=360;canvas.height=440
        const ctx=canvas.getContext('2d')
        function oval(a,b,w,h,color,turn=0){
          ctx.beginPath();ctx.ellipse(a,b,w,h,turn,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
        }
        ctx.fillStyle=portrait?'#95553b':'#54877d';ctx.fillRect(0,0,360,440)
        if(portrait){
          oval(170,382,152,180,'#202333',-.16)
          oval(182,132,90,119,'#302627',.14)
          oval(183,156,64,97,'#e9ae83',.16)
          oval(171,77,72,35,'#292328',-.28)
          for(const u of [154,215])oval(u,147,17,5,'#36434a',.1)
          oval(177,173,4,30,'#985b40',.19)
          oval(173,216,16,5,'#b23933')
          oval(221,352,76,98,'#6694ac',.36)
          oval(211,294,39,47,'#f4c699');oval(213,267,46,19,'#ce8174')
        }else{
          for(let i=0;i<13;i++){
            ctx.fillStyle=i%2?'#efe0be':'#3d3035'
            ctx.fillRect(9+i*15,92,15,96)
          }
          oval(258,134,40,66,'#d08862',.24)
          oval(254,266,71,95,'#32486a')
          for(let i=0;i<7;i++)for(let j=0;j<5;j++){
            ctx.fillStyle=(i+j)%2?'#b1422e':'#f6c264'
            ctx.fillRect(10+i*35,280+j*30,35,30)
          }
        }
        const texture=own(new T.CanvasTexture(canvas));texture.colorSpace=T.SRGBColorSpace
        const paint=own(new T.MeshBasicMaterial({map:texture}))
        const g=new T.Group();g.position.set(x,1.61,z);g.rotation.y=angle;root.add(g)
        mesh(g,0,0,0,1.52,1.82,.12,cream,'frame')
        mesh(g,0,0,.068,1.34,1.64,.016,paint,'study')
      }
      study(16, .17,0,true)
      study(20, .17,0,false)

      if(link){
        // Original small colour studies from the NGA checklist. Facing
        // west on the back wall, with insets against both splayed returns.
        const view=(x,z,angle,city)=>{
          const canvas=document.createElement('canvas')
          canvas.width=540;canvas.height=360
          const ctx=canvas.getContext('2d')
          const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
          if(city){
            rect(0,0,540,360,'#9ba8a8')
            for(let i=0;i<11;i++){
              const y=18+(i*47)%83
              rect(i*51,y,51,229-y,['#554743','#a68163','#405056'][i%3])
              for(let j=y+8;j<192;j+=19)for(let k=0;k<3;k++)
                rect(i*51+5+k*15,j,8,12,(i+j+k)%4?'#353539':'#e3bf7d')
            }
            rect(0,204,540,156,'#938477')
            for(let j=0;j<6;j++)for(let i=0;i<25;i++){
              const x=i*22+(j*13+i*5)%17,y=202+j*23+(i*7)%18
              rect(x,y,6+j,11+j*3,['#272829','#833826','#54463c','#313945'][i*j%4])
              rect(x-2,y,10+j,3,'#231d17')
            }
            rect(151,217,160,38,'#b4542d');rect(147,210,168,8,'#393633')
            for(let i=0;i<8;i++)rect(157+i*19,222,13,21,'#e7c891')
          }else{
            rect(0,0,540,360,'#a3bccc');rect(0,125,540,235,'#dad0ae')
            rect(0,131,540,13,'#4a6978');rect(0,144,540,28,'#7499a6')
            rect(0,0,108,360,'#5c6052');rect(434,0,106,360,'#474636')
            for(const x of [104,409])for(let i=0;i<10;i++){
              ctx.fillStyle=i%2?'#f4e9cd':'#dfd9bd'
              ctx.beginPath();ctx.moveTo(x+i*2,0)
              ctx.quadraticCurveTo(x+(x<200?132:-126),148,x+i*5,270+i*7)
              ctx.lineTo(x+i*4,0);ctx.fill()
            }
            rect(86,332,365,28,'#73634f')
          }
          const tex=own(new T.CanvasTexture(canvas));tex.colorSpace=T.SRGBColorSpace
          const mat=own(new T.MeshBasicMaterial({map:tex}))
          const g=new T.Group();root.add(g);g.rotation.y=angle;g.position.set(x,1.64,z)
          mesh(g,0,0,0,2.28,1.56,.09,cream,'east-frame')
          mesh(g,0,0,.053,2.1,1.4,.016,mat,'east-study')
        }
        view(-.5,78.865,Math.PI,true)
        const a=Math.atan2(13,4)
        view(-6.1+.135*Math.sin(a),60.5+.135*Math.cos(a),a,false)
        const lamp=new T.PointLight(0xfff0d8,29,17,2)
        lamp.position.set(-.5,4.9,66);root.add(lamp)
        const corridor=new T.PointLight(0xfff0d8,17,13,2)
        corridor.position.set(-.5,4.9,44);root.add(corridor)
      }
      for(const [x,h,z] of [[0,6,6],[-2,8,19],[18,4.8,5]]){
        const lamp=new T.PointLight(0xfff1da,26,13,2)
        lamp.position.set(x,h,z);root.add(lamp)
      }
      if(origin)for(const [u,v] of seats){
        const [x,z]=world(u,v),matrix=new T.Matrix4().makeRotationY(yaw)
        matrix.setPosition(x,y,z)
        addBench(parent,matrix,origin)
      }
      return true
    }}
}
