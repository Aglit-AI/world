// Space Needle · 400 Broad Street · ground lobby at valet turnaround
// https://www.spaceneedle.com/faq (VIP check-in left of south entry)
// https://space-needle.myshopify.com/ · https://madesignllc.com/project/space-needle/
// OFM 20261227 building 129031322 and path 63832240 share the sill.
// Outline is a fitting envelope, not an as-built shop survey. Keep the
// ticketed spiral and exterior queue separate from the three elevator stops.
import {installLifts,liftMounts} from '../libraryLifts.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'
import {handmade,preserved} from '../handmade.js'
const id='space-needle-base',name='Space Needle'
const inside=(r,x,z)=>{
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}
export function apply(data,frame,key,i,j){
  if(i!==2623||j!==5721)return
  const [X,Z]=frame.position(47.6205,-122.3493),k=frame.span/1648.9
  const world=([x,z])=>[X+x*k,Z+z*k],local=(x,z)=>[(x-X)/k,(z-Z)/k]
  const cells=[...data.cells.values()],all=cells.flatMap(c=>c.houses)
  const near=all.filter(h=>Math.hypot(h.x-X,h.z-Z)<20*k)
  // Only the matched OFM stack on this tile. Do not claim another owner's tower.
  const matches=(h,points)=>points.every(p=>h.rim[0].some(([x,z])=>{
    const [a,b]=local(x,z)
    return Math.hypot(a-p[0],b-p[1])<.85
  }))
  const core=near.find(h=>!h.lift&&matches(h,[[-9.8,-2.2],[8.7,.2],[-3,-9.9],[1,8.7]]))
  if(!core||core.rim.length!==1)return
  const tiers=[[7,16],[37,4],[37,6],[65,6],[153,4],[153,16],[155,23],[155,16],[157,16],[160,4],
    [162,19],[167,16],[168,16],[171,8],[184,23]]
  const stack=near.filter(h=>h.rim?.length&&(h.rim.length===1||h.height===155)&&tiers.some(([y,n])=>h.height===y&&h.rim[0].length===n)&&
    h.rim[0].every(p=>Math.hypot(...local(...p))<22))
  // A changed high tier needs a new fit before replacing any of these parts.
  if(near.some(h=>h.height>=30&&!stack.includes(h)&&h.rim?.[0]?.every(p=>Math.hypot(...local(...p))<22)))return
  if(!stack.includes(core)||near.some(h=>preserved(h)||h.campusArt||h.model||h.profile||h.residence||
      (!stack.includes(h)&&h.size>500*k*k)))return
  // Way 241876407 v5 is an elevated glass roof. OFM drops building=roof
  // and reports a 0–4 m extrusion. Require the complete ring signature.
  const dropoff=[[-2.2,21.9],[2.3,21.9],[1.9,25.2],[10.3,28.4],
    [13.5,30],[15.9,32.4],[9.1,37.6],[4.7,34.8],[1,33.6],
    [-2.2,34],[-6.6,35.6],[-9.4,38],[-16.3,32.4],[-9.4,27.6],[-1.8,25.2]]
  const roofs=all.filter(h=>h.rim?.[0]?.length===dropoff.length&&Math.abs((h.z-Z)/k-30)<10&&
    Math.abs(h.x-X)<10*k&&matches(h,dropoff))
  const roof=roofs.length===1?roofs[0]:null
  const canopy=roof&&roof.height===4&&!roof.lift&&roof.rim.length===1&&!preserved(roof)&&
    !roof.authored&&!roof.campusArt&&!roof.model&&!roof.profile&&!roof.residence?
    dropoff.map(([x,z])=>local(...roof.rim[0].find(p=>Math.hypot(local(...p)[0]-x,local(...p)[1]-z)<.85))):null
  const supports=canopy?[[2,22.27],[-1.9,22.27],[1.75,25.35],[-1.72,25.4],
    [9.9,28.7],[-9.25,28.05],[14.95,32.45],[-15.28,32.43],
    [8.98,36.95],[-9.4,37.28],[4.65,34.3],[-6.48,35.08]]:[]
  // West return, OSM 394260012. The tile merged multiple independent
  // glass roofs under one feature id. Match the entire ring of each one.
  const walks=[]
  function coveredWay(vertices,sections,posts){
    const candidates=all.filter(h=>h.rim?.length===1&&h.rim[0].length===vertices.length&&
      Math.abs(h.x-X)<40*k&&Math.abs(h.z-Z)<46*k&&matches(h,vertices))
    if(candidates.length!==1)return
    const host=candidates[0]
    if(host.height!==4||host.lift||preserved(host)||host.authored||host.campusArt||
       host.model||host.profile||host.residence||host.entry||host.doors?.length)return
    const ring=vertices.map(([x,z])=>host.rim[0].map(p=>local(...p)).find(([u,v])=>Math.hypot(x-u,z-v)<.85))
    walks.push({host,ring,sections,posts})
  }
  if(canopy)coveredWay([[-16.3,32.4],[-13.4,34.8],[-16.3,39.3],[-19.1,38]],
    [[0,1],[3,2]],[[-18.65,37.75],[-16.36,38.73],[-13.92,34.96]])
  // 394260006 is the adjoining six-corner strip. Restore its
  // shared boundary nodes simplified out of the vector tile.
  if(walks.length===1){
    coveredWay([[-33.6,35.6],[-21.5,37.6],[-15.1,40.1],[-15.9,42.1],[-23.9,39.7],[-34,38]],
      [[0,5],[1,4],[2,3]],[[-33.35,35.89],[-33.65,37.77],[-27.55,36.9],[-27.86,38.75],
        [-21.74,37.87],[-23.84,39.4],[-15.57,40.29],[-16.13,41.72]])
    if(walks.length===2){
      const [a,b]=walks
      b.ring.splice(2,0,a.ring[3],a.ring[2])
      b.sections=[[0,7],[1,6],[4,5]]
    }
  }
  // OSM 10202720774/5, backrest=no. Follow the shared bed tangent.
  const westSeats=[[-28.46,30.40],[-29.69,32.98]]
  const yawSeat=Math.atan2(-2.58,-1.23),sc=Math.cos(yawSeat),ss=Math.sin(yawSeat)
  const relativeSeat=(x,z,u,v)=>[(x-u)*sc-(z-v)*ss,(x-u)*ss+(z-v)*sc]
  const owner=cells.find(c=>c.houses.includes(core))
  const inner=[[-4,-6],[-4,3],[2,3],[2,-6]]
  const mounts=liftMounts(),liftId=id+'-skyliner'
  // 2014 Uptown study pp.87-88. Follow the southeast pedestrian
  // boundary on 59144863, leaving the central notch and path untouched.
  const stops=[.23,.67].map(t=>[1.9+5.6*t+.135,25.2+2*t-.378])
  const levels=[{id:'500',floorLabel:'500 · The Loupe',y:152.4,r:14.4},
    {id:'510',floorLabel:'510 · Mezzanine',y:155.448,r:14.4},
    {id:'520',floorLabel:'520 · Observation',y:158.115,r:17.35}]
  const N=48,da=2*Math.PI/N
  const radial=(r,a)=>[-1+r*Math.sin(a),r*Math.cos(a)]
  // Immutable across builds. Every plan reads the same three support rings.
  const toes=Array.from({length:3},(_,j)=>{
    const a=j*2*Math.PI/3,[x,z]=radial(10.75,a)
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
      [x+1.84*u*Math.cos(a)+.94*v*Math.sin(a),z+.94*v*Math.cos(a)-1.84*u*Math.sin(a)])
    return {x,z,a,points}
  })
  const feet=toes.map(t=>t.points)
  const circle=r=>Array.from({length:N},(_,i)=>radial(r,-i*da))
  // Arup Journal 2019 issue 1, Oculus Stairs. Two curved flights and
  // a 1.8 x 3.6 m well. Orientation and tread count fitted to this core.
  const czStair=6.7,ri=.9,ro=2.4
  const arc=(sign,r,t)=>[-1-sign*r*Math.cos(t),czStair+sign*(.9+r*Math.sin(t))]
  const well=r=>[1,-1].flatMap(sign=>Array.from({length:33},(_,j)=>arc(sign,r,j*Math.PI/32)))
  const opening=well(ro),lens=well(ri)
  const flights=[{sign:1,n:17,low:levels[0],high:levels[1]},{sign:-1,n:15,low:levels[1],high:levels[2]}]
  function stairPoint(x,z){
    const sign=z>czStair?1:-1,d=sign*(z-czStair)-.9
    if(d<0||!inside(opening,x,z)||inside(lens,x,z))return
    const flight=flights[sign>0?0:1],{n,low,high}=flight
    const index=Math.min(n-1,Math.floor(Math.atan2(d,-sign*(x+1))*n/Math.PI))
    return {height:low.y+(high.y-low.y)*(index+1)/n,landing:index<n/2?low:high}
  }
  const shaft=(x,z)=>Math.abs(x+1)<1.38&&z>=-6&&z< -3.57
  const outer=[[-2.6,18.3],[-5,17.5],[-8.6,16.3],[-12.2,14.3],[-15.1,11.5],[-17.1,7.9],
    [-18.7,4.2],[-19.1,.2],[-19.1,-3.8],[-17.9,-7.4],[-16.3,-11.1],[-13.4,-14.3],
    [-10.6,-16.7],[-7,-18.3],[-3,-19.5],[1,-19.5],[8.3,-17.5],[13.9,-13.1],
    [17.5,-6.6],[18.8,.6],[16.7,7.5],[12.3,13.5],[6.3,17.1],[.6,18.3]]
  const [dx,dz]=world([-1,18.52])
  const door={id:id+'-south',primary:true,normal:0,x:dx,z:dz,length:3.2*k,thresholdDepth:2.4}
  const [nx,nz]=world([-1,-19.72])
  const north={id:id+'-north',primary:false,normal:Math.PI,x:nx,z:nz,length:3.2*k,thresholdDepth:2.4}
  const rings=[outer,inner],H=5.2
  const metal='#344452',silver='#abb4b5',wood='#b97948',paper='#f0e9d6',blue='#19556f'
  function build(){
  // SpaceBase · MADesign / Space Needle store panorama. Local layout
  // inferred around existing pier exclusions. No partition across the aisle.
  const gateX=3.2,gateZ=10.3,bend=[gateX,gateZ]
  const south=[gateX,18.3-(gateX-.6)*1.2/5.7],east=[16.7-(gateZ-7.5)*4.4/6,gateZ]
  const sales=[bend,east,outer[21],outer[22],south]
  // Include the entrance checkpoint in the contiguous admissions bay.
  // Keep the line clear of both flanking shop islands.
  const cutZ=-12.25
  const atCut=i=>{
    const [x,z]=outer[i],[a,b]=outer[i+1]
    return [x+(a-x)*(cutZ-z)/(b-z),cutZ]
  }
  const westCut=atCut(10),eastCut=atCut(17)
  const arrival=[westCut,...outer.slice(11,18),eastCut]
  const reception={id:'arrival',name:'North admissions',kind:'room',estimated:true,
    x:westCut[0],z:-19.5,w:eastCut[0]-westCut[0],d:19.5+cutZ,y:0,visitRings:[arrival]}
  const lobby=[...outer.slice(0,11),westCut,eastCut,...outer.slice(18,21),east,bend,south,outer[23]]
  const retail={id:'spacebase',name:'SpaceBase',kind:'room',estimated:true,
    x:gateX,z:gateZ,w:east[0]-gateX,d:south[1]-gateZ,y:0,visitRings:[sales]}
  const room={id:'lobby',name:'South Lobby',kind:'room',x:-19.1,z:-19.5,w:37.9,d:37.8,y:0,visitRings:[lobby,inner],estimated:true}
  const plan={id:'0',building:id,revision:8,glazingLines:[],floorLabel:'Ground',y:0,rooms:[room,retail,reception],estimated:true,trainingEligible:false,
    doorIds:[door.id,north.id],doors:[[-1,18.52,3.2,0],[-1,-19.72,3.2,Math.PI]],windows:[],furniture:[],footprints:feet.map(points=>({kind:'partition',points})),
    features:[{id:door.id,name:'Valet turnaround',kind:'exit',publicEntry:true,outdoors:true,x:-1,z:18.52,to:[]},
      {id:north.id,name:'North entrance',kind:'exit',publicEntry:true,outdoors:true,x:-1,z:-19.72,to:[]},
      {id:id+'-screening',name:'Security screening',kind:'service',x:.85,z:-14.35,to:[]},
      {id:id+'-lockers',name:'Lockers',kind:'service',x:4.24,z:-15.77,to:[]},
      {id:id+'-vip',kind:'info',name:'VIP check-in',x:-3.45,z:15.4,to:[]},
      {id:id+'-shop',kind:'info',name:'Art glass',x:4.2,z:13.4,to:[]},
      {id:id+'-till',kind:'service',name:'Checkout',x:8.05,z:11.95,to:[]}]}
  const decks=levels.map(f=>({...f,building:id,estimated:true,trainingEligible:false,
    rooms:[{id:'deck'+f.id,name:f.id==='500'?'The Loupe':f.id==='510'?'Mezzanine':'Observation deck',kind:'room',
      x:-1-f.r,z:-f.r,w:2*f.r,d:2*f.r,y:f.y,visitRings:[circle(f.r),inner]}],
    windows:[],doors:[],doorIds:[],glazingLines:[],features:[],footprints:[],furniture:[],obstacles:[]}))
  const plans=[plan,...decks],rows=[],hits=[],lights=[],obstacles=[]
  let car,cabin
  const gates=[]
  const feetY=()=>G.player?.pos&&offset?G.player.pos.y-offset.y-base:0
  const deckAt=h=>decks.find((f,i)=>h>=f.y-.45&&h<(decks[i+1]?.y??f.y+5)-.45)
  for(const {sign,low,high} of flights){
    for(const [from,to,end] of [[low,high,-1],[high,low,1]]){
      const f=decks.find(d=>d.id===from.id),link=id+'-oculus-'+low.id
      f.features.push({kind:'stairs',id:link,connectionId:link,name:'Oculus Stairs',x:-1+end*sign*1.65,
        z:czStair+sign*.53,to:[to.id]})
    }
  }
  for(const f of decks)if(f.id!=='500')f.rooms[0].visitRings.push(lens)
  for(const f of plans)f.features.push({kind:'lift',id:liftId,connectionId:liftId,name:'Skyliner',
    x:-1,z:-6,liftDir:-1,shaftClear:true,to:plans.filter(t=>t!==f).map(t=>t.id)})
  const box=(x,z,w,d,y,h,col,yaw=0,hit=false)=>{
    const p={x,z,w,d,y,h,col,yaw,c:Math.cos(yaw),s:Math.sin(yaw)}
    rows.push(p)
    if(!hit)return
    hits.push(p)
    const {c,s}=p
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+(a*w*c+b*d*s)/2,z+(b*d*c-a*w*s)/2])
    if(hit==='desk')plan.furniture.push([x,z,w,d])
    else plan.footprints.push({kind:'partition',points})
    const n=Math.max(1,Math.ceil(Math.abs(w*c*s)/.12))
    for(let i=0;i<n;i++){
      const t=w*((i+.5)/n-.5)
      obstacles.push([x+c*t,y,z-s*t,Math.abs(c)*w/n+Math.abs(s)*d,h,Math.abs(s)*w/n+Math.abs(c)*d])
    }
  }
  // Glass spans the actual void from the low rail to the head.
  // No second wall batch. Interior and exterior each see one pane.
  for(let i=0;i<outer.length;i++){
    const [x,z]=outer[i],[a,b]=outer[(i+1)%outer.length]
    const len=Math.hypot(a-x,b-z),u=(a-x)/len,v=(b-z)/len,yaw=-Math.atan2(v,u)
    const part=(m,w,y,h,d,col,hit=false)=>box(x+m*u,z+m*v,w,d,y,h,col,yaw,hit)
    const gate=i===outer.length-1||i===14
    if(i===14)for(const side of [-1,1]){
      const cx=-1+side*1.8
      box(cx,z,.4,.048,.16,2.59,'glass',0,true)
      box(cx,z,.4,.16,0,.16,metal,0,true)
      box(-1+side*1.64,z,.08,.15,0,2.75,silver)
      plan.glazingLines.push([cx-.2,z,cx+.2,z])
    }
    if(!gate)plan.glazingLines.push([x+.063*u,z+.063*v,a-.063*u,b-.063*v])
    part(0,.126,0,H,.18,silver,true)
    part(len/2,len,4.75,.45,.32,metal)
    part(len/2,len,4.77,.055,.345,silver)
    // Continue the curtain head around the actual fitted corners.
    // Project only overhead so the two parking tracks stay unobstructed.
    part(len/2,len,5.14,.06,.44,silver)
    part(len/2,len,5.2,.164,.225,metal)
    part(len/2,len,5.364,.056,.28,silver)
    const n=gate?2:Math.max(1,Math.round(len/1.7)),W=len/n
    for(let j=0;j<n;j++){
      const left=j?.032:.063,right=j===n-1?.063:.032
      const width=W-left-right,m=j*W+left+width/2
      if(j)part(j*W,.064,gate?2.87:.16,gate?1.88:4.59,.112,metal)
      part(m,width,2.87,1.88,.048,'glass',!gate)
      part(m,width,2.79,.08,.142,silver)
      if(!gate){
        part(m,width,.186,2.604,.048,'glass',true)
        part(m,width,.16,.026,.091,silver)
        part((j+.5)*W,W,0,.16,.16,metal,true)
        // Both reveals are inside the original mullion depth.
        for(const s of [-1,1])part(m+s*(width-.014)/2,.014,.186,2.604,.074,'#233039')
      }
    }
  }
  box(-1,18.42,6.7,.48,2.7,.15,metal)
  // Uptown Analysis 2014 pp 87-88. Southern drop-off shelter. Fitted
  // cantilever follows the two entry jambs, stopping short of the plaza notch.
  const shelter={x:-1,z:19.765,w:6.4,t:2.93,bottom:-.2,top:3.71}
  box(-1,19.765,6.4,2.93,3.58,.13,silver)
  box(-1,21.185,6.4,.09,3.405,.175,metal)
  box(-1,21.238,6.4,.016,3.505,.036,silver)
  for(let j=-2;j<=2;j++){
    const x=-1+j*1.6,outer=Math.abs(j)===2
    const u=x-(outer ? .065*Math.sign(j):0)
    box(u,19.72,.13,2.84,3.42,.16,metal)
    if(outer){
      const depth=j<0 ? .54:.34
      box(u,18.30-depth/2,.13,depth,3.42,.16,metal)
    }
    if(j<2){
      const left=u+.065,right=(j===1?2.07:x+1.535)
      const cx=(left+right)/2,width=right-left
      for(let n=0;n<8;n++)box(cx,18.49+n*.352,width,.344,3.528,.052,'#c3c4bf')
      box(cx,20.73,width*.78,.106,3.485,.043,metal)
      box(cx,20.73,width*.75,.084,3.472,.013,'lamp')
    }
    if(Math.abs(j)===1){
      box(x,18.42,.225,.24,3.405,.015,silver)
      box(x,18.42,.225,.24,3.71,.46,silver)
      lights.push([x,3.457,20.73])
    }
  }
  // Operator locates the podium on the visitor's left. All casework,
  // products, lighting positions and display groupings are estimates.
  box(-4.65,15.4,1.05,.76,0,1.06,blue,0,'desk')
  box(-4.65,15.4,1.13,.82,1.06,.065,paper)
  box(-4.65,15.4,.08,.08,1.125,.2,metal)
  box(-4.65,15.4,.45,.07,1.30,.26,metal)
  box(-4.65,15.44,.4,.02,1.33,.2,'#73a6ae')
  for(let i=0;i<8;i++)box(-4.19-i*.13,15.785,.018,.04,.1,.87,silver)
  // One clear display in the former south-east stock island. Both
  // glass faces stand on the wood plinth. Shelves stay inside the posts.
  // Street-facing SpaceBase exhibit. Display registration fitted between
  // the south foot and the glass case, clear of the two entrance pockets.
  const modelX=3.5,modelZ=9.5
  box(modelX,modelZ,2.44,2.44,0,.66,null,0,'desk')
  box(modelX,modelZ,2.28,2.28,0,.115,metal)
  box(modelX,modelZ,2.39,2.39,.115,.46,wood)
  box(modelX,modelZ,2.44,2.44,.575,.085,paper)
  for(const s of [-1,1]){
    box(modelX+s*1.2,modelZ,.014,2.39,.44,.081,blue)
    box(modelX,modelZ+s*1.2,2.39,.014,.44,.081,blue)
  }
  const cx=6,cz=13
  box(cx,cz,1.62,1.27,0,1.92,null,0,'desk')
  box(cx,cz,1.55,1.2,0,.1,metal)
  box(cx,cz,1.62,1.27,.1,.43,wood)
  box(cx,cz,1.61,1.26,.53,.045,paper)
  for(let i=0;i<13;i++)box(cx-.72+i*.12,cz+.64,.022,.018,.11,.41,metal)
  for(const k of [-1,1]){
    for(const j of [-1,1])box(cx+k*.78,cz+j*.605,.06,.06,.575,1.28,metal)
    box(cx,cz+k*.605,1.5,.018,.575,1.28,'glass')
    box(cx+k*.78,cz,.018,1.15,.575,1.28,'glass')
    box(cx,cz+k*.46,1.43,.045,1.816,.039,'lamp')
  }
  box(cx,cz,1.5,1.15,1.168,.025,'glass')
  box(cx,cz,1.62,1.27,1.855,.065,silver)
  const vessels=[]
  for(let tier=0;tier<2;tier++)for(let col=-1;col<=1;col++){
    const x=cx+col*.47,z=cz+col*.12,y=tier?1.193:.575
    box(x,z,.34,.34,y,.044,metal)
    vessels.push([x,y+.044,z,.36+.07*((col+1+tier)%3),['#007480','#ce521f','#3766b3'][1+col]])
  }
  // Floor change is in the existing slab shader, not a second skin.
  const inks=[blue,paper,'#ba472d',metal,'#7da78f']
  for(const [x,z] of [[-8,11],[12,5],[-13,2],[12,-4],[-13.8,-5],[5,-13],[-4,-14]]){
    box(x,z,1.6,1.25,0,.16,metal)
    box(x,z,1.45,1.14,.16,.66,wood)
    for(let j=-4;j<=4;j++)box(x+j*.15,z,.008,1.15,.16,.66,'#93572e')
    box(x,z,1.62,1.27,.82,.07,paper)
    for(let j=0;j<3;j++)for(let l=0;l<4;l++)
      box(x+(j-1)*.46,z+.26,.39,.45,.89+l*.061,.06,inks[(l+j)%5])
    for(let j=-2;j<=2;j++){
      box(x+j*.27,z-.28,.17,.17,.89,.05,metal)
      box(x+j*.27,z-.28,.034,.034,.94,.25,silver)
      box(x+j*.27,z-.28,.152,.152,1.19,.04,blue)
      box(x+j*.27,z-.28,.024,.024,1.23,.09,silver)
    }
    box(x,z,1.62,1.27,0,1.32,null,0,'desk')
  }
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,x=13.8*Math.sin(a)-.55,z=13.8*Math.cos(a)-.6
    box(x,z,3.65,.19,5.05,.15,metal,a)
    box(x,z,2.94,.109,5,.05,'lamp',a)
    if(i%3===0)lights.push([x,4.98,z])
  }
  // Customer west, staff east. The south end is the lower counter.
  for(const [z,len,top] of [[11.37,1.34,1.05],[12.54,1,.84]]){
    box(9.52,z,.91,len,0,top>1?1.56:top,null,0,'desk')
    box(9.52,z,.72,len-.1,0,.105,metal)
    box(9.42,z,.55,len-.09,.105,top-.17,wood)
    box(9.52,z,.91,len-.008,top-.065,.065,paper)
    box(9.125,z,.044,len-.15,.15,top-.27,blue)
    for(let j=-2;j<=2;j++)
      box(9.095,z+j*.14,.022,.026,.17,top-.31,silver)
    for(const h of [.22,.44])box(9.72,z,.32,len-.14,h,.055,metal)
  }
  box(9.51,11.43,.32,.44,1.05,.032,metal)
  box(9.51,11.43,.064,.095,1.082,.19,silver)
  box(9.51,11.43,.075,.43,1.272,.28,metal)
  box(9.552,11.43,.012,.37,1.302,.22,'#598d9f')
  box(9.25,11.84,.24,.16,1.05,.048,metal)
  box(9.25,11.84,.17,.12,1.098,.01,'#62b8b7')
  // Integrated wait bench, facing the inner aisle. One interaction
  // per accepted group with the left return and glazing kept clear.
  const bx=-7.55,bz=14.86
  box(bx,bz,2.78,.54,0,.93,null,0,'desk')
  for(const k of [-1,1]){
    box(bx+k*1.08,bz,.11,.46,0,.435,metal)
    box(bx+k*1.08,bz+.214,.083,.082,.435,.42,silver)
  }
  for(let j=0;j<4;j++)box(bx,bz-.198+j*.132,2.78,.121,.435,.085,wood)
  for(const y of [.63,.797])box(bx,bz+.155,2.78,.078,y,.133,wood)
  box(bx,bz-.195,2.61,.052,.37,.065,metal)
  // spaceneedle.com/uv-and-security-portal-info and Stadium Tech Report
  // Spring 2022 pp.18-19 (Kapustka). Ground-level walk-through equipment.
  // Inferred registration between existing shop islands. The platform is
  // flush, with no contact across the opening or speculative elevator door.
  const checkpoint=-14.35
  for(const side of [-1,1]){
    const x=-1+side*.915
    box(x,checkpoint,.35,1.05,0,2.18,null,0,'desk')
    box(x,checkpoint,.35,1.05,0,.085,metal)
    box(x,checkpoint,.31,.98,.085,.087,silver)
    box(x,checkpoint,.29,.958,.172,1.914,'#185480')
    box(x,checkpoint,.312,.982,2.086,.094,metal)
    for(const end of [-1,1]){
      const face=checkpoint+end*.479
      box(x,face+end*.011,.264,.022,.187,1.868,metal)
      box(x,face+end*.025,.197,.006,.26,1.69,'#206796')
      box(x,face+end*.025,.135,.006,1.98,.036,'lamp')
      box(x+side*.122,face+end*.026,.013,.008,.211,1.79,silver)
    }
    box(x-side*.151,checkpoint,.012,.808,.22,1.821,'#b4bbc0')
    for(const end of [-1,1])box(x-side*.156,checkpoint+end*.433,.022,.039,.193,1.857,metal)
    for(let j=-3;j<=3;j++)box(x+side*.15,checkpoint+j*.095,.01,.052,.276,.12,metal)
  }
  // Operator FAQ and Plan Your Visit. North entrance opposite monorail.
  // Lockers near the entrance, outside queue, ticket kiosks. Positions
  // inferred in this footprint, no lift or spiral access claimed.
  const seatX=-6.52,seatZ=-16.79
  box(seatX,seatZ,2.68,.54,0,.93,null,0,'desk')
  for(const sign of [-1,1]){
    box(seatX+sign,seatZ,.12,.45,0,.435,metal)
    box(seatX+sign,seatZ-.21,.08,.08,.435,.45,silver)
  }
  for(let j=0;j<4;j++)box(seatX,seatZ-.198+j*.132,2.68,.121,.435,.085,wood)
  for(const y of [.63,.797])box(seatX,seatZ-.155,2.68,.078,y,.133,wood)
  const lx=4.24,lz=-17.05
  box(lx,lz,3.12,.72,0,1.94,null,0,'desk')
  box(lx,lz,3.12,.59,0,1.88,metal)
  for(let j=0;j<6;j++)for(let h=0;h<3;h++){
    const x=lx+(j-2.5)*.51,y=.105+h*.59
    box(x,lz+.32,.496,.05,y,.572,h===1?blue:silver)
    box(x+.15,lz+.352,.078,.014,y+.23,.116,metal)
    box(x+.15,lz+.361,.048,.006,y+.31,.012,'lamp')
    // Recessed handle hardware within the existing locker contact.
    box(x-.147,lz+.349,.108,.008,y+.228,.093,metal)
    box(x-.147,lz+.356,.095,.006,y+.296,.017,silver)
    for(const dz of [.06,.094,.128])box(x,lz+.347,.26,.004,y+dz,.011,metal)
  }
  box(lx,lz,3.12,.72,1.88,.06,wood)
  for(const side of [-1,1])box(lx+side*1.545,lz+.026,.03,.642,0,1.88,wood)
  box(lx,lz+.325,3.06,.054,1.873,.007,'lamp')
  lights.push([lx,1.865,lz+.39])
  // Open air queue. Separate solid contacts from indoor map partitions.
  const outside=(x,z,w,d,h)=>{
    const saved=obstacles.length
    box(x,z,w,d,0,h,null,0,true)
    plan.footprints.pop()
    obstacles.length=saved
  }
  // Close the strip from the inner canopy beam to the curtain head.
  box(-1,-19.648,6.01,.296,3.55,.07,silver)
  box(-1,-19.72,6.72,.32,2.7,.15,metal)
  for(const s of [-1,1]){
    const x=-1+s*1.88
    // Let both kiosk approaches rejoin the lane without a U-turn.
    // Split the contacts too. These belt positions are a circulation fit.
    for(const [nearEnd,farEnd] of [[-20.68,-21.48],[-23.46,-24.12]]){
      const mid=(nearEnd+farEnd)/2,span=nearEnd-farEnd
      outside(x,mid,.31,span+.31,1)
      for(const z of [nearEnd,farEnd]){
        box(x,z,.31,.31,0,.055,metal)
        box(x,z,.063,.063,.055,.88,silver)
        box(x,z,.087,.087,.935,.065,metal)
        box(x,z,.075,.075,.735,.042,paper)
      }
      box(x,mid,.026,span-.063,.842,.077,'#562775')
    }
    for(const z of [-20.49,-24.01]){
      const u=-1+s*3.1
      outside(u,z,.17,.17,3.49)
      box(u,z,.17,.17,0,3.49,silver)
    }
    box(-1+s*3.1,-22.25,.19,4.94,3.49,.17,metal)
    box(-1+s*1.43,-22.25,.083,4.89,3.43,.06,'lamp')
    lights.push([-1+s*1.43,3.41,-22.25])
  }
  for(let j=0;j<5;j++)box(-1,-19.84-j*1.2,6.01,.088,3.5,.15,silver)
  for(let j=0;j<4;j++)box(-1,-20.44-j*1.2,6.01,1.11,3.56,.05,'glass')
  for(const side of [-1,1])box(-1+side*1.29,-24.689,.09,.098,3.52,.105,metal)
  box(-1,-24.736,3.25,.104,2.93,.59,'#53277a')
  box(-1,-24.8,3.25,.024,2.93,.073,'#e87e25')
  for(let j=-4;j<=4;j++)
    box(-1+j*.071,-24.801,.071,.026,3.32-Math.abs(j)*.047,.075,paper)
  // Ticket screens face the arriving plaza, outside the moving pockets.
  for(const x of [-3.67,1.67]){
    const lower=x<0?.24:0
    outside(x,-21.4,.7,.51,1.64-lower)
    box(x,-21.4,.7,.51,0,.095,metal)
    box(x,-21.4,.5,.34,.095,.765-lower,silver)
    box(x,-21.4,.69,.43,.86-lower,.78,'#53277a')
    box(x,-21.622,.55,.02,1.09-lower,.46,metal)
    box(x,-21.636,.49,.012,1.12-lower,.4,'#64abab')
    box(x,-21.635,.29,.04,.972-lower,.044,'#ed8b34')
  }
  let base,ground,offset,time=0
  const leaves=[18.52,-19.72].flatMap(z=>[-1,1].map(side=>({side,z,open:0,x:-1+.8*side,row:[0,0,z,1.6,2.7,.094]})))
  function update(mount=false){
    if(!offset)return
    const now=performance.now(),step=Math.min(.065,(now-time)/1000)*2.6
    time=now
    const p=G.player?.pos
    const [x,z]=p?local(p.x-offset.x,p.z-offset.z):[100,100]
    const here=p&&p.y-offset.y-base<2.7&&p.y-offset.y-base> -1.9
    for(const l of leaves){
      const u=(x+1)*l.side,v=z-l.z
      // The stopping pose stays parked when a visitor is in the pocket.
      const pad=Math.max(.41,((G.player?.shape?.r??.4)+.01)/k)
      const swept=(a,b)=>here&&Math.abs(v)<.047+pad&&u>Math.min(a,b)-pad&&u<Math.max(a,b)+1.6+pad
      if(mount&&swept(l.open,l.open))l.open=swept(0,0)?Math.max(2.46,u+pad+.01):0
      const open=here&&Math.abs(x+1)<2.12&&Math.abs(v)<3.56
      const next=open?(l.open>1.67?Math.max(1.67,l.open-step):Math.min(1.67,l.open+step)):Math.max(0,l.open-step)
      if(!swept(l.open,next))l.open=next
      l.x=l.row[0]=-1+l.side*(.8+l.open)
      if(l.hit)l.hit.x=offset.x+X+k*l.x
      if(l.mesh)l.mesh.position.x=l.x
    }
  }
  const floor=(x,z)=>inside(outer,x,z)&&!inside(inner,x,z)&&!feet.some(r=>inside(r,x,z))
  // OFM 59144863 plaza, south return of 129031322. Tie the two
  // sides to the door strip, leaving the turnaround beyond z 21.23.
  const X0=-5,dxCell=.8,columns=12
  const zs=[18.3,18.52,19.1975,19.875,20.5525,21.23]
  const nzs=[19.5,19.72,20.5,21.5,22.5,23.5,24.3,25,25.7,26.4,27.1,27.8,28.5]
  // The plaza folds around the shop. Cross-sections run from the
  // curtain return to just inside the shared pedestrian/woodland edge.
  const walkSections=[
    [4.6,18.30,4.6,21.23],[6.37,17.25,8.96,20.67],
    [12.39,13.64,15.32,16.53],[16.84,7.59,19.75,12.15],
    [18.97,.63,22.19,8.55],[18.43,-2.4,24.03,4.1],
    [17.67,-6.61,26.08,-.69]]
  let apron,plaza
  // South concrete paths 1136496123 and 1136496119. The western
  // branch uses the inside faces of the existing glazed shelter posts.
  const routes=[]
  let westStart=0,westEnd=0,westDrawn=false
  const sweep=[]
  function promenade(x,z){
    const east=x>=4.6&&x<=26.1&&z>=-6.62&&z<=21.24
    if(!east&&(x< -39||x>17||z<0||z>54))return
    for(const {a,b,c} of east?sweep:routes){
      if(x<Math.min(a[0],b[0],c[0])||x>Math.max(a[0],b[0],c[0])||
         z<Math.min(a[2],b[2],c[2])||z>Math.max(a[2],b[2],c[2]))continue
      const px=x-a[0],pz=z-a[2],ux=b[0]-a[0],uz=b[2]-a[2],vx=c[0]-a[0],vz=c[2]-a[2]
      const det=ux*vz-uz*vx
      if(Math.abs(det)<1e-8)continue
      const u=(px*vz-pz*vx)/det,v=(pz*ux-px*uz)/det
      if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001)
        return base+a[1]+u*(b[1]-a[1])+v*(c[1]-a[1])
    }
  }
  function survey(){
    const sample=(x,z)=>ground(...world([x,z]))+.024
    plaza=nzs.map(distance=>Array.from({length:columns+1},(_,i)=>{
      const x=-5.8+i*dxCell,t=Math.max(0,(distance-24.3)/4.2)
      const grade=sample(x,-distance)-base
      const approach=(sample(x,-28.5)-base)*t
      const weight=Math.min(1,i/2,(columns-i)/2)
      return grade+weight*(Math.max(grade,approach)-grade)
    }))
    apron=zs.map((z,j)=>Array.from({length:columns+1},(_,i)=>{
      const x=X0+i*dxCell
      const t=Math.max(0,(z-18.52)/2.71)
      const blend=Math.max(0,Math.min(1,i/3,(columns-i)/5))
      const ramp=base+(sample(x,21.23)-base)*t
      const street=sample(x,z)
      return street+blend*(Math.max(street,ramp)-street)-base
    }))
    sweep.length=0
    const cross=zs.map(z=>(z-18.3)/2.93)
    let prev=zs.map((z,j)=>[4.6,apron[j][columns],z])
    for(let j=1;j<walkSections.length;j++){
      const start=walkSections[j-1],end=walkSections[j]
      const steps=Math.ceil(Math.max(Math.hypot(end[0]-start[0],end[1]-start[1]),
        Math.hypot(end[2]-start[2],end[3]-start[3]))/1.05)
      for(let i=1;i<=steps;i++){
        const [x,z,u,v]=start.map((a,n)=>a+(end[n]-a)*i/steps)
        const next=cross.map(t=>{
          const px=x+(u-x)*t,pz=z+(v-z)*t
          return [px,sample(px,pz)-base,pz]
        })
        for(let m=0;m<cross.length-1;m++){
          const a=prev[m],b=next[m],c=next[m+1],d=prev[m+1]
          const tone=m===0?'#737776':m===4?'#938975':(i+j)%3?'#b9b1a5':'#bdb5a9'
          sweep.push({a,b:c,c:b,tone},{a,b:d,c,tone})
        }
        prev=next
      }
    }
    routes.length=0
    westStart=westEnd=0
    function pave(stations,tones,lip=false,edge,start){
      // Every transverse course has the same edge vertices for draw and
      // support. Reuse the four original samples at the apron seam.
      let prior
      for(let i=1;i<stations.length;i++){
        const from=stations[i-1],to=stations[i]
        const n=Math.ceil(Math.max(...[0,2].map(j=>Math.hypot(to[j]-from[j],to[j+1]-from[j+1])))/.82)
        for(let j=prior?1:0;j<=n;j++){
          const [a,b,c,d]=from.map((v,k)=>v+(to[k]-v)*j/n)
          const row=!prior&&start?start:[0,1,2,3].map(t=>{
            const x=a+(c-a)*t/3,z=b+(d-b)*t/3
            return [x,lip&&!prior?apron[zs.length-1][5+t]:sample(x,z)-base,z]
          })
          if(edge)edge(i,j/n,row[3])
          if(prior)for(let k=0;k<3;k++){
            const p=prior[k],q=prior[k+1],r=row[k+1],u=row[k]
            const tone=tones[k]
            routes.push({a:p,b:r,c:q,tone},{a:p,b:u,c:r,tone})
          }
          prior=row
        }
      }
    }
    if(canopy)pave([[-1,21.23,1.4,21.23],[-1.27,22.5,.89,22.5],[-1.27,23.3,.79,23.3],
      [-1.27,25.1,.79,25.1],[-1.04,25.82,.52,27.46],[-6.42,26.67,-5.96,28.53],
      [-12.15,29.82,-11.11,31.28],[-16.55,34.67,-15.11,35.57],
      [-18.09,38.26,-16.63,38.92],[-18.84,39.44,-17.68,41.04]],
      ['#b4ad9e','#cdc6b7','#b4ad9e'],true)
    const shelterEdge=[]
    if(walks.length===2)pave([[-18.84,39.44,-17.68,41.04],[-22,38.28,-22.38,39.85],
      [-27.42,37.19,-27.67,38.42],[-32.86,36.14,-33.12,37.54]],
      ['#948e80','#c6c0b2','#948e80'],false,(i,t,p)=>shelterEdge.push(p))
    // Walk 329416209 beside the seating, turning along concrete 1136496122.
    // Match the incoming wing edge and the west side of the door neck.
    if(walks.length===2){
      pave([[-32.86,36.14,-33.12,37.54],[-33.53,35.05,-35.15,35.19],
        [-33.08,31.19,-35.02,30.35],[-29.72,27.31,-31.36,26.31],
        [-26.09,20.83,-28.01,20.21],[-25.64,17.83,-27.36,16.03]],
        ['#a49e93','#c9c1b0','#a49e93'])
      const seam=[]
      pave([[-25.64,17.83,-27.36,16.03],[-18.42,17.72,-17.72,15.98],
        [-16.66,19.51,-15.46,18.19],[-13.52,21.86,-12.62,20.26],
        [-10.36,23.45,-9.64,21.83],[-7.15,24.57,-6.71,22.83],
        [-3.29,25.16,-3.17,23.48],[-1.27,25.1,-1.27,23.3]],
        ['#aba497','#ccc5b7','#aba497'],false,(i,t,p)=>seam.push({i,t,p}))
      // West shop front. Reuse the concrete branch boundary, including
      // every intermediate height. Reverse winding from the east sweep.
      westStart=routes.length
      let back=zs.map((z,j)=>[-5,apron[j][0],z])
      const course=(x,z,edge)=>{
        const next=cross.map((t,j)=>{
          if(!j)return [x,sample(x,z)-base,z]
          if(j===cross.length-1)return edge
          const u=x+t*(edge[0]-x),v=z+t*(edge[2]-z)
          return [u,sample(u,v)-base,v]
        })
        for(let m=0;m<next.length-1;m++){
          const a=back[m],b=next[m],c=next[m+1],d=back[m+1]
          const tone=m===0?'#737776':m===4?'#938975':'#bdb5a9'
          routes.push({a,b,c,tone},{a,b:c,c:d,tone})
        }
        back=next
      }
      const frontage=[null,[-15.25,11.6],[-13.65,13.08],[-12.2,14.48],
        [-10.4,15.48],[-8.6,16.48]]
      const fan=(x,z,u,v,n)=>{
        const [a,,b]=back[0],[c,,d]=back[back.length-1]
        for(let j=1;j<=n;j++){
          const t=j/n,q=c+t*(u-c),r=d+t*(v-d)
          course(a+t*(x-a),b+t*(z-b),[q,sample(q,r)-base,r])
        }
      }
      fan(-8.6,16.48,-6.71,22.83,5)
      for(let k=seam.length-1;k>=0;k--){
        const {i,t,p}=seam[k]
        if(i>5||i===5&&t===1||i===1&&t<1)continue
        const [x,z]=frontage[i]
        const [a,b]=frontage[i-1]||frontage[i]
        course(a+t*(x-a),b+t*(z-b),p)
      }
      // Shift the crossfall round the southwest bays, terminating
      // short of the 394259984 planting line and outside the glass.
      fan(-17.28,7.99,-19.45,11.85,6)
      fan(-18.88,4.27,-21.49,7.72,6)
      fan(-19.28,.25,-22.54,1.64,8)
      // 329416209 north from the bench junction. Three intervals on
      // 1136496122 form the shared mouth. Stay east of 329416202.
      const mouth=seam.slice(0,4).reverse().map(({p})=>p)
      const left=mouth[3],right=mouth[0]
      pave([[right[0],right[2],left[0],left[2]],
        [-25.34,15.14,-27.29,15.14],[-25.04,10.55,-26.96,10.75],
        [-26.72,4.1,-28.6,4.62]],
        ['#a49e93','#c9c1b0','#a49e93'],false,null,mouth)
      westEnd=routes.length
      // Continue sidewalk 1136496119 from the open east side of the
      // fork. Use the same 3 subdivisions as the existing door neck.
      const concrete=['#a49e93','#c9c1b0','#a49e93']
      const sidewalk=rows=>pave(rows,concrete)
      sidewalk([[.52,27.46,.79,25.1],[6.28,28.41,5.8,26.69],
        [11,31.22,12.02,29.70],[15.07,35.61,16.53,34.53]])
      // Passenger loading side of 394259994. Follow its outer vertices
      // and end before the moving lane of 12903131. Build broad asphalt
      // courses and the concrete drainage margin as one faceted surface.
      const apronArc=[
        [-16.27,39.07,-13.48,40.22],[-15.24,36.9,-12.6,38.55],
        [-13.46,34.68,-11.12,36.72],[-10.65,32.42,-8.82,34.92],
        [-7.99,30.76,-6.6,33.56],[-4.94,29.56,-4.12,32.48],
        [-1.72,28.96,-1.44,31.96],[.67,28.92,.52,31.97],
        [3.93,29.38,3.2,32.39],[6.95,30.41,5.7,33.21],
        [9.41,31.77,7.7,34.32],[12.07,33.91,9.91,36.12],
        [12.94,34.85,10.64,36.9],[14.85,37.51,12.13,39.1]]
      let lastBand
      for(let j=1;j<apronArc.length;j++){
        const from=apronArc[j-1],to=apronArc[j]
        const n=Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/.78)
        for(let i=lastBand?1:0;i<=n;i++){
          const [x,z,u,v]=from.map((q,k)=>q+(to[k]-q)*i/n)
          const band=[0,.06,.095,.37,.65,.92,1].map(t=>{
            const a=x+t*(u-x),b=z+t*(v-z)
            return [a,sample(a,b)-base,b]
          })
          if(lastBand)for(let k=0;k<6;k++){
            const a=lastBand[k],b=band[k],c=band[k+1],d=lastBand[k+1]
            const tone=['#aca69a','#676863','#565857','#525453','#555756','#5f605c'][k]
            routes.push({a,b:c,c:b,tone},{a,b:d,c,tone})
          }
          lastBand=band
        }
      }
      // 394511980 between the glazed return and Peace Garden. Concrete
      // promenade 22767841 stays in the middle of the wider plaza.
      const exitRow=[]
      let prevBay
      for(const p of shelterEdge){
        const x=p[0],t=Math.min(1,(-17.68-x)/9.68)
        const mid=44.04-2*t-Math.max(0,-27.36-x)*.082
        const end=x>=-20?45.44:x>=-23.75?45.44+(-20-x)*.52:47.39-(-23.75-x)*.15
        const depths=[p[2],(p[2]+mid-1.3)/2,mid-1.3,mid-1.05,mid-.35,mid+.35,
          mid+1.05,mid+1.3,(mid+1.3+end)/2,end]
        const bay=depths.map((z,i)=>i?[x,sample(x,z)-base,z]:p)
        if(exitRow.length<4)exitRow.push(bay[9])
        if(prevBay)for(let j=0;j<9;j++){
          const a=prevBay[j],b=bay[j],c=bay[j+1],d=prevBay[j+1]
          const tone=['#aba497','#b4ad9e','#928b80','#c6c0b2','#cec7ba',
            '#c6c0b2','#928b80','#b4ad9e','#aba497'][j]
          routes.push({a,b,c,tone},{a,b:c,c:d,tone})
        }
        prevBay=bay
      }
      // Leave the combined plaza on the existing sidewalk centreline.
      // From east to west looking south the shared row must reverse.
      exitRow.reverse()
      {
        const [l,,,r]=exitRow
        pave([[l[0],l[2],r[0],r[2]],[-19.78,46.96,-17.96,46.96],
          [-19.21,49.58,-17.49,49.22],[-18.17,53.18,-16.59,52.76]],
          concrete,false,null,exitRow)
      }
    }
  }
  function lip(x,z,levels=zs,grid=apron){
    const a=Math.max(0,Math.min(columns,(x-X0)/dxCell))
    const i=Math.min(columns-1,Math.floor(a)),f=a-i
    const j=Math.max(0,levels.findIndex(h=>h>=z)-1)
    const t=(z-levels[j])/(levels[j+1]-levels[j])
    const l=grid[j],r=grid[j+1]
    // Exact diagonal of the two drawn triangles, including crossfall.
    return base+(1-Math.max(f,t))*l[i]+Math.max(f-t,0)*l[i+1]+
      Math.min(f,t)*r[i+1]+Math.max(t-f,0)*r[i]
  }
  function ride(){
    update()
    if(!car||!offset||!G.player?.pos)return
    const p=G.player.pos,[x,z]=local(p.x-offset.x,p.z-offset.z)
    car.tick(x,z,feetY(),Math.abs(x+1)<5&&Math.abs(z+6)<5)
    const h=car.surface(-1,-4.75)
    if(Number.isFinite(h)){cabin.top=offset.y+base+h;cabin.lo=cabin.top-.17}
  }
  const quiet={splitContact:()=>true,wall(){},drawElevation:()=>true}
  const api={...quiet,id,door,plans,entryId:door.id,innerRingArt:quiet,approach:3,tickEntry:ride,
    components:[{id:'curtain',glass:true,lightSource:false},...lights.map((position,i)=>({id:'rail-'+i,
      lightSource:true,glass:false,light:{position,groupId:id,floorId:'0',kind:'lamp',control:'always',color:'#ffe4bb'}}))],
    blockedAt(a,b){
      const [x,z]=local(a,b)
      if(x< -26&&z>29&&z<35&&feetY()<4&&westSeats.some(([a,b])=>{
        const [t,d]=relativeSeat(x,z,a,b)
        return Math.abs(t)<1.05&&Math.abs(d)<.27
      }))return true
      if(z>32&&z<43&&feetY()<4.5&&walks.some(w=>w.posts.some(([u,v])=>
        Math.abs(x-u)<.145&&Math.abs(z-v)<.145)))return true
      if(z>21.5&&z<38&&feetY()<4&&supports.some(([a,b])=>Math.abs(x-a)<.18&&Math.abs(z-b)<.18))return true
      if(z>24&&z<27&&feetY()<2&&stops.some(([u,v])=>Math.abs(x-u)<.193&&Math.abs(z-v)<.193))return true
      if(Math.abs(x+1)>25||Math.abs(z)>25)return false
      const h=feetY()
      if(shaft(x,z))return z< -5.85&&(Math.abs(x+1)>.78||gates.some(g=>g.top>base+offset.y+h+.05&&g.lo<base+offset.y+h+1.72))
      if(inside(inner,x,z))return true
      if(h>100){
        const f=deckAt(h)
        return !!f&&inside(f.rooms[0].visitRings[0],x,z)&&f.obstacles.some(([u,y,v,w,t,d,r])=>
          Math.abs((x-u)*Math.cos(r)-(z-v)*Math.sin(r))<w/2&&Math.abs((z-v)*Math.cos(r)+(x-u)*Math.sin(r))<d/2)
      }
      if(feet.some(r=>inside(r,x,z)))return true
      if(Math.abs(x)>20||z>20||z< -24.3)return false
      if(leaves.some(l=>Math.abs(l.x-x)<.8&&Math.abs(z-l.z)<.047))return true
      return hits.some(p=>Math.abs((x-p.x)*p.c-(z-p.z)*p.s)<p.w/2&&Math.abs((z-p.z)*p.c+(x-p.x)*p.s)<p.d/2)
    },
    walkAt(a,b){
      if(base==null)return
      const [x,z]=local(a,b)
      const h=feetY()
      if(shaft(x,z)){
        const y=car?.surface(x,z,null,h)
        return Number.isFinite(y)?base+y:undefined
      }
      if(h>5){
        if(inside(opening,x,z)){
          if(inside(lens,x,z))return Math.abs(h-152.4)<.65?base+152.4:undefined
          const t=stairPoint(x,z)
          if(t)return Math.abs(h-t.height)<.55?base+t.height:undefined
        }
        const f=deckAt(h)
        if(f&&!inside(inner,x,z)&&inside(f.rooms[0].visitRings[0],x,z))return base+f.y
        return
      }
      const paving=promenade(x,z)
      if(paving!=null)return paving
      if(Math.abs(x)>21||z>22||z< -28.5)return
      if(z<=-19.5&&x>=-5.8&&x<=3.8)return lip(x+.8,-z,nzs,plaza)
      if(z>=18.3&&z<=21.23&&x>=X0&&x<=X0+columns*dxCell)return lip(x,z)
      if(floor(x,z))return base
    },
    mapAt(a,b,h){
      if(base==null)return
      const [x,z]=local(a,b)
      const y=h+ground(dx,dz)-base,aboard=shaft(x,z)
      const t=stairPoint(x,z)
      const onStair=t&&Math.abs(y-t.height)<.55
      const f=car?.ridingFrom(x,z)??(onStair?decks.find(d=>d.id===t.landing.id):deckAt(y))??(Math.abs(y)<2.1?plan:null)
      if(!f)return
      const liftStops=()=>car?.stops()??[]
      if(aboard||f!==plan){
        if(!aboard&&inside(lens,x,z)&&f.id!=='500')return
        if(!aboard&&(inside(inner,x,z)||!inside(f.rooms[0].visitRings[0],x,z)))return
        return {building:id,id:f.id,name,plans,liftStops,room:aboard?'Skyliner':onStair?'Oculus Stairs':f.rooms[0].name,
          obstacles:f.obstacles??obstacles,x,z,planAngle:0,partial:true,estimated:true,trainingEligible:false}
      }
      if(!floor(x,z))return
      return {building:id,id:'0',name,plans,liftStops,room:z<cutZ?reception.name:inside(sales,x,z)?retail.name:room.name,obstacles,x,z,planAngle:0,partial:true,estimated:true,trainingEligible:false}
    },
    roof(b){
      b.faces.length=0
      return {clipped:true,height:()=>base+H+.22,contactBounds:{underside:base+H,top:base+H+.22}}
    },
    interior(b,kit){
      ground=kit.ground;offset=kit.offset
      base=ground(dx,dz)+.085
      for(let x=-19;x<=19;x+=2)for(let z=-19;z<=19;z+=2)
        if(floor(x,z))base=Math.max(base,ground(...world([x,z]))+.06)
      for(let i=3;i<=7;i++)for(const z of [18.3,18.52])
        base=Math.max(base,ground(...world([X0+i*dxCell,z]))+.04)
      for(let i=2;i<=10;i++)for(const d of nzs)if(d<=24.3)
        base=Math.max(base,ground(...world([-5.8+i*dxCell,-d]))+.04)
      survey()
      b.doors.push({...door,y:base},{...north,y:base})
      if(!kit.store)return
      const Y=base+offset.y
      // Seattle LPB Oct 2023 overall elevation. Local metres above the lobby.
      const {T,parent,store}=kit,root=new T.Group(),resources=[]
      root.position.set(X,base,Z);root.scale.set(k,1,k);parent.add(root)
      const steel=0xe8e7dd,shadow=0x53616b,rail=0xb3c3c7
      const skySeats=[],batch=[[],[],[]],pose=new T.Object3D()
      const place=(x,y,z,w,h,d,color,r=0,m=0)=>{
        pose.position.set(x,y,z);pose.rotation.set(0,r,0);pose.scale.set(w,h,d);pose.updateMatrix()
        batch[m].push([pose.matrix.clone(),color])
      }
      const hit=(x,y,z,w,h,d,r=0,type='smooth')=>{
        const [u,v]=world([x,z]),s=kit.solid(offset.x+u,offset.z+v,w*k/2,d*k/2,r,Y+y,Y+y+h,type,{noGrip:true,stair:type==='floor'&&h<.1})
        const value=store.add(s)
        return Number.isFinite(value?.x)?value:s
      }
      const beam=(a,b,w,d,col)=>{
        const v=b.clone().sub(a)
        pose.position.copy(a).lerp(b,.5);pose.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize())
        pose.scale.set(w,v.length,d);pose.updateMatrix();batch[0].push([pose.matrix.clone(),col])
      }
      const vec=(r,y,a,t=0)=>new T.Vector3(-1+r*Math.sin(a)+t*Math.cos(a),y,r*Math.cos(a)-t*Math.sin(a))
      const band=(r,y,h,d,col,m=0)=>{
        for(let j=0;j<N;j++){
          const a=(j+.5)*da,[x,z]=radial(r,a)
          place(x,y+h/2,z,2*(r+d/2)*Math.tan(da/2),h,d,col,a,m)
        }
      }
      // Three pairs of formed legs, waist 373 ft. Steel toes align with
      // the existing south pad. Flange spacing and curvature are fitted.
      const knots=[[0,10.5,1.14],[6,11,1.35],[31,10.1,1.48],[61,8.5,1.25],
        [83,7.1,1.04],[102,6.2,.86],[113.69,6,.78],[122,6.6,.88],[132,8.1,1.04],
        [141,11.2,1.51],[148,15.4,2.18]]
      for(const {a,x,z} of toes){
        hit(x,0,z,3.68,5.7,1.88,a)
        for(let i=1;i<knots.length;i++){
          const [l,r,t]=knots[i-1],[h,R,D]=knots[i]
          for(const s of [-1,1]){
            const p=vec(r,l,a,s*t),q=vec(R,h,a,s*D)
            beam(p,q,1.04,1.17,steel)
            beam(vec(r-.64,l,a,s*t),vec(R-.64,h,a,s*D),.81,.34,rail)
          }
          if(i>1){
            beam(vec(r,l,a,-t),vec(R,h,a,D),.35,.36,steel)
            beam(vec(r,l,a,t),vec(R,h,a,-D),.35,.36,steel)
          }
          if([2,3,4,5,6,8,9].includes(i)){
            beam(vec(2.5,h,a),vec(R,h,a),1.07,1.05,steel)
            // Replace the 200 ft generic triangle below. Clip the other
            // north chords at the two fixed lift returns, never the cab.
            if(i!==3){
              const p=vec(R,h,a),q=vec(R,h,a+2*Math.PI/3)
              if(a>2&&a<3){
                beam(p,new T.Vector3(1.25,h,p.z),.78,1.02,steel)
                beam(new T.Vector3(-3.25,h,q.z),q,.78,1.02,steel)
              }else beam(p,q,.78,1.02,steel)
            }
          }
        }
      }
      // Solid rear stair core, lift on the north. No slab inside car.
      place(-1,81,-.225,6,162,6.45,shadow)
      hit(-1,0,-.225,6,162,6.45)
      for(const s of [-1,1]){
        place(-1+s*2.25,81,-4.725,1.5,162,2.55,steel)
        hit(-1+s*2.25,0,-4.725,1.5,162,2.55)
        for(const u of [-2.95,2.95])place(-1+s*3.08,76,u,.16,152,.42,steel)
        for(let h=7;h<145;h+=3.6)place(-1+s*3.05,h,0,.1,.22,5.55,rail)
      }
      const prev=mounts.current
      if(prev&&G.player?.pos&&(prev.offset.x!==offset.x||prev.offset.z!==offset.z||Math.abs(prev.Y-Y)>.02)){
        const pos=G.player.pos,[px,pz]=local(pos.x-prev.offset.x,pos.z-prev.offset.z)
        if(shaft(px,pz)||prev.unit.lift.ridingFrom(px,pz))throw new Error('Defer Needle reframe during ride')
      }
      function bank(){
        const rig=new T.Group(),fixed=[]
        const record=wall=>(...a)=>fixed.push([wall,a])
        const lift=installLifts({T,root:rig,plans,base:Y,zone(){},fittedJambs:true,box:record(false),wall:record(true),
          stone:steel,iron:shadow,oak:rail,liftBanks:[{id:liftId,xs:[-1],z:-6,dir:-1,speed:4.06,name:'Skyliner',
          labels:{'0':'Ground','500':'500 The Loupe','510':'510 Mezzanine','520':'520 Observation'},levels:plans.map(f=>f.id)}]})
        root.add(rig)
        return {rig,lift,fixed}
      }
      const unit=prev?.unit??bank()
      for(const [wall,[x,y,z,w,h,d,col]] of unit.fixed){
        place(x,wall?y+h/2:y,z,w,h,d,col)
        if(wall)hit(x,y,z,w,h,d)
      }
      const bind=unit.lift.prepareBind((x,z,d=.12)=>{
        const g=hit(x,0,z,1.56,162,d);gates.push(g);return g
      },Y)
      cabin=hit(-1,unit.lift.surface(-1,-4.725)-.17,-4.725,2.76,.17,2.55,0,'floor')
      // Profile turned about local Y. Bell underside, outer lips and cap.
      const material=new T.MeshStandardMaterial({color:steel,roughness:.43,side:T.DoubleSide})
      function shell(profile){
        const geo=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),N)
        const o=new T.Mesh(geo,material);o.position.x=-1;root.add(o);resources.push(geo)
      }
      // Skyline level. Union boundary of the four 30–37 m OFM parts,
      // walked clockwise from the N face. Inner hole retained round the lift.
      const skylineRing=[[-8.6,-15.1],[7.9,-15.1],[7.9,-7.4],[9.9,-3.8],
        [16.3,-.2],[7.9,13.9],[1,9.9],[-2.6,9.9],[-9,14.3],[-17.9,.6],
        [-11.4,-3.8],[-8.6,-7.4]]
      function edgeRuns(ring,fn){
        ring.forEach(([x,z],j)=>{
          const [u,v]=ring[(j+1)%ring.length],len=Math.hypot(u-x,v-z)
          const c=(u-x)/len,s=(v-z)/len,a=-Math.atan2(s,c)
          const at=(t,y,depth=0)=>new T.Vector3(x+c*t+s*depth,y,z+s*t-c*depth)
          const bar=(t,y,w,h,d,mat,depth=0,m=0)=>{
            const p=at(t,y,depth)
            place(p.x,p.y,p.z,w,h,d,mat,a,m)
          }
          fn(j,len,at,bar,a)
        })
      }
      edgeRuns(skylineRing,(j,len,at,bar,a)=>{
        // Framed glazed room fronts on the three long spans. Opaque
        // shoulders at the three leg crossings only. Bay spacing fitted.
        const leg=j===2||j===6||j===10
        const n=Math.max(2,Math.round(len/1.82)),w=len/n
        bar(len/2,30.69,len,1.38,.34,steel)
        bar(len/2,31.515,len,.27,.42,shadow)
        bar(len/2,35.58,len,.46,.46,shadow)
        bar(len/2,36.405,len,1.19,.34,steel)
        bar(len/2,36.89,len,.14,.6,rail)
        bar(len/2,31.37,len,.085,.12,rail,.22)
        for(let i=0;i<n;i++){
          const t=(i+.5)*w
          bar(t,33.5,w-.09,3.7,leg ? .21:.058,leg?steel:0x57889e,-.095,leg?0:1)
          bar(i*w,33.5,.09,3.7,.23,rail,-.04)
          if(!leg){
            bar(t,34.88,w-.09,.084,.13,shadow,-.008)
            bar(t,35.18,w-.2,.075,.11,0xffd69e,-.49,2)
            bar(t,31.925,w-.09,.055,.085,rail,.022)
          }
          bar(t,30.66,.04,1.24,.048,rail,.178)
        }
        const p=at(len/2,0)
        hit(p.x,30,p.z,len,7,.28,a)
      })
      // OFM 60–65 m polygon. LPB Oct 2023 section identifies a
      // 48-inch-deep 200 ft beam. Recess north chord around lift instead
      // of leaving the original solid triangle across the moving cab.
      const belt=[[-8.6,-3.4],[-7.4,-5],[-3.3,-5],[-3.3,-6.33],
        [1.3,-6.33],[1.3,-5],[6.3,-5],[7.5,-3.4],[.2,7.9],[-1.8,7.9]]
      edgeRuns(belt,(j,len,at,bar,a)=>{
        const mid=len/2,y=60.96
        bar(mid,y,len,1.0392,.19,rail)
        for(const side of [-1,1])bar(mid,y+side*.5646,len,.09,.54,steel)
        const n=Math.max(1,Math.round(len/2.2)),w=len/n
        for(let i=0;i<n;i++){
          bar(i*w,y,.085,1.0392,.48,steel)
          const x=i*w
          beam(at(x,61.57),at(x+w,64.65),.113,.14,rail)
          beam(at(x+w,61.57),at(x,64.65),.113,.14,rail)
          bar(x,63.11,.13,3.08,.145,steel)
        }
        bar(mid,64.825,len,.35,.3,steel)
        const p=at(mid,0)
        hit(p.x,60.3504,p.z,len,1.2192,.54,a)
      })
      // Fitted clipped-corner enclosure above Skyline. Open bays keep
      // the dark stair spine visible behind paired diagonals and rails.
      const cage=[[-4.62,-2.67],[-4.62,2.42],[-3.33,3.68],[1.33,3.68],
        [2.62,2.42],[2.62,-2.67],[1.27,-3.76],[-3.27,-3.76]]
      edgeRuns(cage,(j,len,at,bar)=>{
        if(j===6)return
        // End at stair core 357 ft 2 in. Trim the final bay at the head.
        const roof=108.8644
        bar(0,(roof+37)/2,.19,roof-37,.21,steel)
        if(j===5)bar(len,(roof+37)/2,.19,roof-37,.21,steel)
        for(let k=0;k<20;k++){
          const lo=37+k*3.6,hi=Math.min(roof,lo+3.6)
          bar(len/2,lo+.08,len,.16,.145,rail)
          bar(len/2,lo+1.12,len,.061,.083,steel)
          if(j%2===0){
            const flip=k%2===0
            beam(at(flip ? .1:len-.1,lo+.16,.015),at(flip?len-.1:.1,hi,-.01),.125,.12,steel)
          }
          const count=Math.ceil(len/.39)
          for(let t=1;t<count;t++)bar(t*len/count,lo+.615,.024,.91,.034,rail)
        }
        bar(len/2,roof,len,.19,.27,steel)
      })
      shell([[6.78,142],[7,144],[12,146.6],[16.2,147.9],[18.65,148.42],[18.65,148.88],[12.7,149.6],[10,152.16]])
      shell([[14.4,155.45],[20.95,156.92],[20.95,157.22],[17.35,157.875]])
      shell([[13.2,161.45],[15.1,161.88],[14.9,162.21],[10.9,163.45],[9.2,166.3],[6,168.45],[2,169.48],[0,169.48]])
      band(18.61,148.49,.15,.19,0xffcf80,2)
      band(20.92,156.98,.16,.17,0xffdf98,2)
      for(let j=0;j<N/2;j++){
        const a=j*da*2
        beam(vec(7,144,a),vec(18.55,148.46,a),.23,.26,steel)
        beam(vec(14.38,155.5,a),vec(20.8,157,a),.16,.2,steel)

      }
      for(const [r,y,t] of [[1.2,169.4,174],[.69,174,179.8],[.26,179.8,184.1]])place(-1,(t+y)/2,0,r,t-y,r,steel)
      place(-1,184.254,0,.35,.308,.35,0xff4224,0,2)
      const pane=new T.MeshPhongMaterial({color:0x83bed1,transparent:true,opacity:.31,depthWrite:false,
        side:T.DoubleSide,shininess:105,specular:0xffffff})
      const glow=new T.MeshBasicMaterial(),structure=new T.MeshStandardMaterial({roughness:.54})
      const deckFinish=new T.MeshStandardMaterial({color:0xa8a59c,side:T.DoubleSide,roughness:.58})
      const slab=(outerRing,hole,y,mat,cut)=>{
        const points=outerRing.concat(hole,cut??[])
        const uv=r=>r.map(([x,z])=>new T.Vector2(x,z))
        const geometry=new T.BufferGeometry()
        const list=[]
        for(const face of T.ShapeUtils.triangulateShape(uv(outerRing),[...(hole.length?[uv(hole)]:[]),...(cut?[uv(cut)]:[])]))
          for(const i of face)list.push(points[i][0],y,points[i][1])
        geometry.setAttribute('position',new T.Float32BufferAttribute(list,3));geometry.computeVertexNormals()
        const mesh=new T.Mesh(geometry,mat);mesh.userData.glass=mat===pane
        root.add(mesh);resources.push(geometry)
      }
      // Same angular footprint above and below. No annulus beneath
      // the moving lift and no public landing on this event floor.
      slab(circle(6.78),inner,142,material)
      for(const y of [30,31.65,35.35,37])slab(skylineRing,inner,y,material)
      const addPlate=(ring,lo,hi)=>{
        const [cx,cz]=world([0,0])
        store.add(kit.solid(offset.x+cx,offset.z+cz,19*k,16*k,0,Y+lo,Y+hi,'roof',{
          noGrip:true,footprint:(a,b)=>{
            const [x,z]=local(a-offset.x,b-offset.z)
            return inside(ring,x,z)&&!inside(inner,x,z)
          }}))
      }
      addPlate(skylineRing,30,31.65)
      addPlate(skylineRing,35.35,37)
      for(const f of decks){
        f.footprints.length=f.obstacles.length=f.glazingLines.length=0
        const top=f.id==='520',lower=f.id==='500',r=f.r,y=f.y,perimeter=f.rooms[0].visitRings[0]
        const h=top?3.335:(lower?155.448:158.115)-.24-y
        const edge=lower?10.1:r
        slab(circle(edge),inner,y,deckFinish,opening)
        slab(circle(edge),inner,y-.24,material,opening)
        if(lower){
          slab(perimeter,circle(edge),y,pane)
          for(let j=0;j<N/2;j++){
            const a=j*da*2
            beam(vec(edge,y-.105,a),vec(r,y-.105,a),.085,.15,shadow)
          }
        }
        if(top)slab(circle(13.2),inner,y+h,material)
        // Slab undersides over the Loupe and mezzanine are their ceilings.
        // Landings bridge the cut only at its sides, clear of the glass well.
        for(const side of [-1,1]){
          const x=-1+side*1.65
          place(x,y-.12,czStair,1.5,.24,1.8,0xa8a59c)
          hit(x,y-.24,czStair,1.5,.24,1.8,0,'floor')
        }
        band(r-.055,y-.24,.24,.11,steel)
        // Axis-aligned chords stop at the actual rectangular shaft opening.
        // The outer arc is behind the solid parapet at walking radius.
        for(let i=-40;i<40;i++){
          const z0=i*.5,z1=z0+.5,z=z0+.25
          if(Math.abs(z)>=r)continue
          const half=Math.sqrt(Math.max(0,r*r-z*z))
          if(z0>=3&&z1<=10){
            // Split the support chords at the same well as the visible slab.
            for(let j=0;j<4;j++){
              const v=z0+.0625+j*.125,d=Math.max(0,Math.abs(v-czStair)-.9-.0625)
              const gap=Math.sqrt(Math.max(0,ro*ro-d*d)),end=Math.sqrt(Math.max(0,r*r-v*v))
              for(const side of [-1,1])hit(-1+side*(end+gap)/2,y-.24,v,end-gap,.24,.125,0,'floor')
            }
          }else if(z0>=-6&&z1<=3){
            for(const side of [-1,1])hit(-1+side*(half+3)/2,y-.24,z,half-3,.24,.5,0,'floor')
          }else hit(-1,y-.24,z,2*half,.24,.5,0,'floor')
        }
        function curtain(radius,height,lean,open){
          const width=2*radius*Math.tan(da/2)
          for(let j=0;j<N;j++){
            if(open&&[0,11,12,23,24,35,36,47].includes(j))continue
            const a=(j+.5)*da,[x,z]=radial(radius*Math.cos(da/2),a)
            const [u,v]=radial(radius,da*j),[b,c]=radial(radius,da*(j+1))
            f.glazingLines.push([u,v,b,c])
            hit(x,y,z,width+.025,height,.12,a)
            f.obstacles.push([x,0,z,width,height,.12,a])
            pose.position.copy(vec(radius*Math.cos(da/2)+lean/2,y+height/2,a))
            pose.rotation.set(Math.atan2(lean,height),a,0,'YXZ')
            pose.scale.set(width-.036,Math.hypot(height,lean),.038)
            pose.updateMatrix();batch[1].push([pose.matrix.clone(),0xe0f6ff])
            beam(vec(radius,y,j*da),vec(radius+lean,y+height,j*da),.09,.09,rail)
            place(x,y+.055,z,width,.11,.13,shadow,a)
          }
        }
        curtain(r,top?2.65:h,top?.48:0,false)
        if(!top)band(r-.07,y+h,.24,.13,steel)
        if(top){
          curtain(13.2,h,0,true)
          // 2018 operator fact sheet. Seven-foot glass seats on alternate panes.
          for(let j=0;j<N;j+=2){
            const a=(j+.5)*da,[x,z]=radial(r-.56,a)
            place(x,y+.48,z,2.134,.08,.49,0xa7deec,a,1)
            hit(x,y,z,2.134,.52,.49,a)
            f.obstacles.push([x,0,z,2.134,.52,.49,a])
            f.footprints.push({kind:'partition',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
              [x+u*1.067*Math.cos(a)+v*.245*Math.sin(a),z+v*.245*Math.cos(a)-u*1.067*Math.sin(a)])})
            for(const t of [-.8,.8]){
              const q=vec(r-.56,y,a,t)
              place(q.x,y+.22,q.z,.066,.44,.38,rail,a)
            }
            skySeats.push({x,z,y,a})
          }
        }
        band(top?12.6:13.75,y+h-.09,.075,.18,0xffe5b0,2)
        for(let j=0;j<16;j++){
          if(!top&&[0,1,15].includes(j))continue
          const a=j*Math.PI/8
          beam(vec(7,y+h-.11,a),vec(top?12.42:13.55,y+h-.11,a),.095,.12,rail)
        }
      }
      const vector=(p,y)=>new T.Vector3(p[0],y,p[1])
      const segment=(p,q,y,h,w,col,m,solid=true)=>{
        const dx=q[0]-p[0],dz=q[1]-p[1],width=Math.hypot(dx,dz),a=-Math.atan2(dz,dx)
        const x=(q[0]+p[0])/2,z=(q[1]+p[1])/2
        place(x,y+h/2,z,width,h,w,col,a,m)
        if(solid)hit(x,y,z,width+.012,h,w,a)
      }
      const y0=levels[0].y,y2=levels[2].y
      const fan=(ring,y,mat)=>{
        const verts=[]
        for(let i=0;i<ring.length;i++)verts.push(-1,y,czStair,ring[i][0],y,ring[i][1],ring[(i+1)%ring.length][0],y,ring[(i+1)%ring.length][1])
        const g=new T.BufferGeometry()
        g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals()
        const o=new T.Mesh(g,mat);o.userData.glass=true;root.add(o);resources.push(g)
      }
      fan(lens,y0,pane)
      hit(-1,y0-.085,czStair,1.8,.085,1.8,0,'floor')
      for(const side of [-1,1]){
        const x=-1+side*ri
        segment([x,5.8],[x,7.6],y0,y2-y0+1.1,.044,0xafd8dc,1)
        for(const f of decks)place(x,f.y+1.08,czStair,.068,.06,1.8,rail)
      }
      const treadMat=new T.MeshStandardMaterial({color:0x886345,roughness:.58,side:T.DoubleSide}),vertices=[]
      resources.push(treadMat)
      const face=(a,b,c,d)=>{for(const p of [a,b,c,a,c,d])vertices.push(p.x,p.y,p.z)}
      for(const {low,high,sign,n} of flights){
        const rise=(high.y-low.y)/n,da=Math.PI/n
        // Upper guard and lower slatted return follow the same flight.
        for(let j=0;j<n;j++){
          const a=j*da,b=a+da,t=low.y+(j+1)*rise
          const P=arc(sign,ri,a),Q=arc(sign,ri,b),R=arc(sign,ro,a),S=arc(sign,ro,b)
          const p=vector(P,t),q=vector(Q,t),r=vector(R,t),s=vector(S,t)
          face(p,q,s,r);face(p,r,vector(R,t-rise),vector(P,t-rise))
          beam(p,r,.024,.026,rail)
          beam(vector(P,t+1.03-rise/2),vector(Q,t+1.03+rise/2),.055,.055,steel)
          segment(P,Q,t-rise,1.12+rise,.05,0xb6daea,1)
          segment(R,S,y0,y2-y0+1.1,.075,0x67503e,0)
          for(let i=0;i<3;i++){
            const [x,z]=arc(sign,ro-.052,a+da*(i+.5)/3)
            place(x,(y0+y2+1.1)/2,z,.044,y2-y0+1.1,.048,0xbd895b,-a-da*(i+.5)/3)
          }
          beam(vecFor(a,t+.87-rise/2),vecFor(b,t+.87+rise/2),.047,.047,rail)
          function vecFor(angle,h){return vector(arc(sign,ro-.145,angle),h)}
          const mid=(a+b)/2
          for(let i=0;i<3;i++){
            const radius=ri+.25+.5*i,[x,z]=arc(sign,radius,mid)
            hit(x,t-.045,z,.505,.045,2*radius*Math.sin(da/2),mid,'floor')
          }
          if(sign<0)segment(P,Q,y0,low.y-y0,.045,0xb6daea,1)
        }
        // Close every unused end. Only a landing shared with the flight is open.
        for(const f of decks){
          for(const end of [0,1]){
            if(f.id===(end?high:low).id)continue
            const a=end*Math.PI,p=arc(sign,ri,a),q=arc(sign,ro,a)
            segment(p,q,f.y,1.09,.054,0xaad0da,1)
            beam(vector(p,f.y+1.1),vector(q,f.y+1.1),.06,.06,steel)
            f.obstacles.push([(p[0]+q[0])/2,0,p[1],1.5,1.09,.054,0])
          }
          for(let j=0;j<16;j++){
            const [x,z]=arc(sign,ro,(j+.5)*Math.PI/16)
            f.obstacles.push([x,0,z,.48,1.1,.08,(j+.5)*Math.PI/16-Math.PI/2])
          }
        }
      }
      const plates=new T.BufferGeometry()
      plates.setAttribute('position',new T.Float32BufferAttribute(vertices,3));plates.computeVertexNormals()
      root.add(new T.Mesh(plates,treadMat));resources.push(plates)
      // Interior rain cover follows the inner curtain on the observation level.
      const covers=[]
      for(const f of decks){
        const top=f.id==='520',r=top?13.2:14.4
        for(let z=-14;z<=14;z++)if(Math.abs(z)<r)
          covers.push({x:-1,z,w:2*Math.sqrt(r*r-z*z),t:1,bottom:f.y-.1,top:f.y+(top?3.335:3.05)})
      }
      // Recessed charcoal collars, eased concrete tops. Each base is
      // buried independently in local ground, with no new paving layer.
      const gradeAt=(x,z)=>ground(...world([x,z]))-base
      const postProfile=[[.166,-.2],[.193,.045],[.193,.56],[.181,.57],
        [.181,.615],[.193,.625],[.193,.69],[.181,.7],[.181,.745],[.193,.755],
        [.193,.845],[.184,.875],[.164,.89],[0,.895]]
      const postGeo=new T.LatheGeometry(postProfile.map(([r,y])=>new T.Vector2(r,y)),24)
      const tone=new T.Color(),tints=[],position=postGeo.getAttribute('position')
      for(let j=0;j<position.count;j++){
        const y=position.getY(j)
        tone.set(y>.565&&y<.62||y>.695&&y<.75?0x393a38:y>.87?0xd8d3c5:0xbdb6a9)
        tone.multiplyScalar(.955+.045*Math.cos(j%postProfile.length*13))
        tints.push(tone.r,tone.g,tone.b)
      }
      postGeo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
      const concrete=new T.MeshStandardMaterial({vertexColors:true,roughness:.91})
      resources.push(concrete,postGeo)
      for(const [x,z] of stops){
        const y=gradeAt(x,z),post=new T.Mesh(postGeo,concrete)
        post.position.set(x,y,z);root.add(post)
        hit(x,y-.16,z,.386,1.055,.386)
      }
      // Shared edge of plaza 59144863 and woodland 3942599972. Keep
      // the tree owner intact. Only low, yielding understory on the soil side.
      const border=[[7.1,25.6],[10.7,24.4],[9.5,20.7],[15.5,16.7],
        [20,12.3],[22.4,8.7],[26.4,-.6]]
      const trunks=cells.flatMap(c=>(c.trees??[]).map(([x,z])=>local(x,z)))
      const greens=[],leafTones=[],leafTone=new T.Color()
      const point=(p,c,t)=>{
        greens.push(...p);leafTone.set(c).multiplyScalar(t)
        leafTones.push(leafTone.r,leafTone.g,leafTone.b)
      }
      // A single two-sided mesh of folded, arching blades. Vary clump
      // spread by edge length, without changing positions on a rebind.
      const patch=(x,z,seed,tuft)=>{
        if(trunks.some(([u,v])=>(x-u)**2+(z-v)**2<.64))return
        const y=gradeAt(x,z)-.045
        const height=(tuft ? .41:.58)*(.84+.15*Math.sin(seed*5.78))
        const count=tuft?21:14
        for(let i=0;i<count;i++){
          const a=i*2.39996+seed,sn=Math.sin(a),cs=Math.cos(a)
          const length=(tuft ? .38:.51)*(.64+.36*Math.cos(i*1.97))
          const high=height*(.83+.17*Math.sin(i*4.32))
          const width=(tuft ? .022:.078)*(.9+.1*Math.cos(i))
          const col=tuft?[0x8b9746,0xa3934d,0x91a854][i%3]:[0x3d683b,0x527e42,0x38664b,0x739150][i%4]
          const blade=(r,h,w)=>[x+cs*r*length-sn*w*width,y+h*high,z+sn*r*length+cs*w*width]
          const basePt=blade(.09,0,0),left=blade(.45,.76,-1),right=blade(.45,.76,1)
          const ridge=blade(.52,.84,0),tip=blade(1,1.17-length,0)
          for(const edge of [left,right]){
            point(basePt,col,.34);point(edge,col,.81);point(ridge,col,1)
            point(edge,col,.81);point(tip,col,1.17);point(ridge,col,1)
          }
        }
      }
      for(let j=1;j<border.length;j++){
        const [x,z]=border[j-1],[u,v]=border[j]
        const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
        for(let i=0;i<2;i++){
          const n=Math.floor((length-1.1)/(i ? .56:.41))
          for(let q=0;q<n;q++){
            const seed=97*j+q+41*i
            const along=.55+(q+.5)*(length-1.1)/n
            const depth=.62+.52*i+.08*Math.sin(seed*2.45)
            patch(x+dx*along-dz*depth,z+dz*along+dx*depth,seed,!i)
          }
        }
      }
      // 394259987 bounds the planted wedge between the plaza return
      // and the covered bend. Retain every mapped trunk and walk grade.
      const wedge=[[-23.57,19.01],[-19.73,18.64],[-17.25,20.6],[-14.93,22.18],
        [-11.77,24.02],[-9.61,25.08],[-8.61,25.77],[-7.52,26.88],[-9.61,27.77],
        [-12.43,29.47],[-16.22,32.53],[-18.04,35.4],[-19.1,37.89],[-29.32,35.88],
        [-29.42,33.15],[-28.85,31.55],[-24.25,23.4],[-23.99,22.39]]
      const free=(x,z)=>inside(wedge,x,z)&&!westSeats.some(([u,v])=>{
        const [t,d]=relativeSeat(x,z,u,v)
        return Math.abs(t)<1.82&&d> -1.1
      })&&!trunks.some(([u,v])=>(x-u)**2+(z-v)**2<1.21)
      // Coarse crowns and finer folded leaves share the existing plant batch.
      for(let row=0;row<17;row++)for(let j=0;j<19;j++){
        const seed=41*row+7*j,x=-28.8+j*1.16+.53*(row%2)+.11*Math.sin(seed)
        const z=19.2+row*1.12+.15*Math.cos(seed*.61)
        if(!free(x,z))continue
        const crown=[],shoulder=[],y=gradeAt(x,z),height=.68+.21*Math.cos(j*.73+row*.5)
        const tone=[0x4b673d,0x557440,0x496642,0x607a42][(j+3*row)%4]
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4+.28*row,r=.73+.09*Math.sin(seed+i*1.78)
          const u=x+r*Math.cos(a),v=z+r*Math.sin(a)
          if(!inside(wedge,u,v))break
          const foot=gradeAt(u,v)
          crown.push([u,foot-.075,v])
          shoulder.push([x+.77*(u-x),height*(.62+.12*Math.sin(seed+i))+.55*y+.45*foot,z+.77*(v-z)])
        }
        if(crown.length<8)continue
        const cap=[x+.075*Math.cos(seed),y+height,z+.1*Math.sin(seed)]
        for(let i=0;i<8;i++){
          const n=(i+1)%8
          point(crown[i],tone,.37);point(crown[n],tone,.41);point(shoulder[n],tone,.76)
          point(crown[i],tone,.37);point(shoulder[n],tone,.76);point(shoulder[i],tone,.84)
          point(shoulder[i],tone,.84);point(shoulder[n],tone,.76);point(cap,tone,1.08)
        }
        if(j%3===0)patch(x+.35,z+.38,seed,true)
      }
      for(let i=1;i<=wedge.length;i++){
        const [x,z]=wedge[i-1],[u,v]=wedge[i%wedge.length]
        const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
        for(let d=.32;d<len;d+=.52){
          const a=x+d*dx-.51*dz,b=z+d*dz+.51*dx
          if(free(a,b))patch(a,b,47*i+d,i%3===0)
        }
      }
      // Western landscaping 394259984. Follow the narrow garden tip
      // above the concrete branch, keeping the through path west of it.
      const garden=[[-23.87,15.58],[-24.35,9.07],[-25.55,5.01],[-27.63,-.6],
        [-28.59,-3.53],[-28.59,-6.28],[-27.45,-11.65],[-24.35,-10.57],
        [-22.8,-8.9],[-22.86,-6.46],[-23.33,-2.57],[-23.21,1.6],[-22.74,4.53],
        [-22.08,7.76],[-21.13,10.14],[-19.99,11.93],[-22.44,13.67],[-21.13,15.52]]
      for(let j=0;j<48;j++)for(let i=0;i<15;i++){
        const x=-28.4+i*.58+.22*(j%2),z=-11.17+j*.55
        const seed=i*17+j*83
        if(!inside(garden,x,z)||!inside(garden,x+.43,z)||!inside(garden,x-.43,z)||
          !inside(garden,x,z+.43)||!inside(garden,x,z-.43))continue
        patch(x,z,seed,(Math.sin(z*.87)+Math.cos(x*1.7))>.23)
      }
      if(greens.length){
        const bush=new T.BufferGeometry()
        bush.setAttribute('position',new T.Float32BufferAttribute(greens,3))
        bush.setAttribute('color',new T.Float32BufferAttribute(leafTones,3))
        bush.computeVertexNormals()
        const foliage=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
        root.add(new T.Mesh(bush,foliage));resources.push(bush,foliage)
      }
      // Original stepped interpretation of the white and gold 1962
      // miniature on the sales floor. 4.27 m above the fixture.
      {
        const white=0xefeadd,orange=0xd35a22,gold=0xe8a22c,ink=0x303438
        const mini=(x,y,z,w,h,d,c,a=0)=>place(modelX+x,.66+y+h/2,modelZ+z,w,h,d,c,a)
        mini(0,0,0,1.54,.074,1.54,ink)
        mini(0,.074,0,1.45,.063,1.45,0x8e9c78)
        mini(0,.137,0,.176,3.29,.176,ink)
        for(let i=0;i<3;i++){
          const a=i*2*Math.PI/3
          for(let j=0;j<45;j++){
            const f=j/44,r=.174+.25*(1-f)**1.6+.288*Math.max(0,(f-.75)*4)**2
            const y=.137+j*.073
            for(const side of [-1,1]){
              const x=r*Math.sin(a)+side*.043*Math.cos(a)
              const z=r*Math.cos(a)-side*.043*Math.sin(a)
              mini(x,y,z,.081,.073,.095,white,a)
            }
            if([7,15,23,31,39].includes(j))mini(r*Math.sin(a)/2,y, r*Math.cos(a)/2,.07,.046,r,white,a)
          }
        }
        const courses=[[.42,.045,ink],[.54,.042,white],[.45,.045,orange],[.387,.09,ink],
          [.53,.04,white],[.55,.034,orange],[.435,.08,ink],[.454,.037,white],
          [.405,.045,orange],[.315,.033,gold],[.222,.032,gold],[.119,.029,orange]]
        let y=3.422
        for(const [r,h,c] of courses){
          for(let j=-8;j<=8;j++){
            const z=r*j/8.5
            mini(0,y,z,Math.round(Math.sqrt(r*r-z*z)*40)*.05,h,r/8.5,c)
          }
          y+=h
        }
        mini(0,y,0,.064,4.27-y,.064,white)
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6
          mini(.391*Math.sin(a),3.554,.391*Math.cos(a),.017,.09,.035,white,a)
          mini(.436*Math.sin(a),3.718,.436*Math.cos(a),.019,.08,.035,white,a)
        }
      }
      if(canopy){
        // One level roof from an independent grade survey, not a raised
        // walk surface. Preserve the ground and the existing 917 door hood.
        const soffit=Math.max(...canopy.concat(supports,...walks.map(w=>w.ring.concat(w.posts))).map(([x,z])=>gradeAt(x,z)))+3.57
        const top=soffit+.43
        slab(canopy,[],top,pane)
        const A=(p,h)=>new T.Vector3(p[0],h,p[1])
        for(let i=0;i<canopy.length;i++){
          const a=canopy[i],b=canopy[(i+1)%canopy.length]
          beam(A(a,top-.154),A(b,top-.154),.20,.24,steel)
          beam(A(a,top-.035),A(b,top-.035),.072,.07,shadow)
        }
        // Paired inside/outside stations around the drop-off curve.
        const strips=[[12,11],[13,10],[14,9],[2,8],[3,7],[4,6]]
        const span=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
        for(let i=0;i<strips.length;i++){
          const [a,b]=strips[i].map(k=>canopy[k])
          beam(A(a,soffit+.185),A(b,soffit+.185),.18,.31,rail)
          if(!i)continue
          const [c,d]=strips[i-1].map(k=>canopy[k])
          for(let j=1;j<5;j++){
            const t=j/5
            beam(A(span(a,b,t),top-.05),A(span(c,d,t),top-.05),.072,.096,steel)
          }
          for(let j=1;j<3;j++){
            const t=j/3
            beam(A(span(a,c,t),top-.05),A(span(b,d,t),top-.05),.072,.096,steel)
          }
        }
        beam(A(span(canopy[0],canopy[1],.5),top-.16),A(span(canopy[14],canopy[2],.5),top-.16),.14,.18,steel)
        beam(A(canopy[5],top-.16),A(span(canopy[4],canopy[6],.5),top-.16),.14,.18,steel)
        for(const [x,z] of supports){
          const y=gradeAt(x,z)
          place(x,y+.09,z,.36,.34,.36,rail)
          place(x,(soffit+y+.26)/2,z,.185,soffit-y-.26,.185,steel)
          place(x,soffit+.1,z,.39,.2,.39,shadow)
          hit(x,y-.08,z,.36,soffit-y+.28,.36)
        }
        // Continuous soffit, with glass, box girders and narrow glazing bars.
        for(const {ring,sections,posts} of walks){
          slab(ring,[],top,pane)
          for(let i=0;i<ring.length;i++){
            const p=ring[i],q=ring[(i+1)%ring.length]
            if((i===0&&ring.length===4)||(ring.length===8&&i===2))continue // shared fascia at the bend
            beam(A(p,top-.18),A(q,top-.18),.16,.23,steel)
            beam(A(p,top-.044),A(q,top-.044),.078,.081,shadow)
          }
          for(let j=1;j<sections.length;j++){
            const [l,r]=sections[j-1].map(i=>ring[i]),[m,n]=sections[j].map(i=>ring[i])
            const d=Math.hypot(m[0]-l[0],m[1]-l[1]),count=Math.ceil(d/1.55)
            if(ring.length===8){
              for(const t of [.22,.78]){
                const p=span(l,r,t),q=span(m,n,t)
                beam(A(p,top-.22),A(q,top-.22),.066,.076,shadow)
                for(let v=0;v<3;v++){
                  const a=span(p,q,(v+.22)/3),b=span(p,q,(v+.78)/3)
                  beam(A(a,top-.268),A(b,top-.268),.046,.02,0xffddae)
                }
              }
            }
            beam(A(span(l,r,.5),top-.063),A(span(m,n,.5),top-.063),.083,.09,rail)
            for(let h=1;h<=count;h++){
              const p=span(l,m,h/count),q=span(r,n,h/count),main=h===count
              beam(A(p,top-.14),A(q,top-.14),main ? .14:.083,main ? .24:.12,rail)
            }
          }
          for(const [x,z] of posts){
            const y=gradeAt(x,z)
            place(x,y+.09,z,.29,.32,.29,shadow)
            place(x,(y+.25+soffit)/2,z,.165,soffit-y-.25,.165,steel)
            place(x,soffit+.105,z,.33,.21,.33,rail)
            hit(x,y-.07,z,.29,soffit-y+.28,.29)
          }
          const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
          const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
          const [cx,cz]=world([(x0+x1)/2,(z0+z1)/2])
          store.add(kit.solid(cx+offset.x,cz+offset.z,(x1-x0)*k/2,(z1-z0)*k/2,0,Y+soffit,Y+top,'roof',{
            noGrip:true,footprint:(u,v)=>inside(ring,...local(u-offset.x,v-offset.z))}))
          for(let z=z0;z<=z1;z+=.35){
            let start
            for(let x=x0;x<=x1+.7;x+=.35){
              if(inside(ring,x,z)){start??=x;continue}
              if(start!=null){
                covers.push({x:(start+x-.35)/2,z,w:x-start,t:.35,bottom:soffit-5,top})
                start=undefined
              }
            }
          }
        }
        const [a,b]=world([0,30])
        store.add(kit.solid(a+offset.x,b+offset.z,17*k,9*k,0,Y+soffit,Y+top,'roof',{
          noGrip:true,footprint:(u,v)=>inside(canopy,...local(u-offset.x,v-offset.z))}))
        for(let z=22;z<38;z+=.5){
          let start
          for(let x=-17;x<=17;x+=.5){
            if(inside(canopy,x,z)){start??=x;continue}
            if(start!=null){
              covers.push({x:(start+x-.5)/2,z,w:x-start,t:.5,bottom:soffit-5,top})
              start=undefined
            }
          }
        }
      }
      const seating=[]
      for(const [x,z] of westSeats){
        const grade=(u,v)=>gradeAt(x+u*sc+v*ss,z-u*ss+v*sc)
        const y=Math.max(grade(-.97,0),grade(.97,0),grade(0,0))
        const member=(u,v,h,w,t,d,color)=>place(x+u*sc+v*ss,h,z-u*ss+v*sc,w,t,d,color,yawSeat)
        for(const sign of [-1,1]){
          const u=sign*.79,lo=grade(u,0)-.11
          member(u,0,(lo+y+.39)/2,.11,y+.39-lo,.435,shadow)
          member(u,0,y+.417,.13,.054,.525,rail)
          member(0,sign*.19,y+.362,2.04,.07,.056,shadow)
        }
        for(let j=-3;j<=3;j++)member(0,j*.077,y+.477,2.1,.066,.068,j%2?0x35566a:0x3c6375)
        hit(x,y-.13,z,2.1,.64,.54,yawSeat)
        seating.push({x,z,y})
      }
      const cube=new T.BoxGeometry()
      resources.push(cube,material,pane,glow,structure,deckFinish)
      for(const [i,mat] of [structure,pane,glow].entries()){
        const mesh=new T.InstancedMesh(cube,mat,batch[i].length)
        batch[i].forEach(([m,c],j)=>{mesh.setMatrixAt(j,m);mesh.setColorAt(j,new T.Color(c))})
        mesh.userData.glass=i===1;mesh.userData.lightSource=i===2;root.add(mesh);resources.push(mesh)
      }
      mounts.stage({parent,root,unit,store,Y,offset},()=>{
        bind();car=unit.lift
        G.sys.rainCovers??=new Map()
        G.sys.rainCovers.set(root,covers)
        for(const {x,z,y} of seating){
          const [u,v]=world([x,z])
          const m=new T.Matrix4().makeRotationY(yawSeat)
          m.scale(new T.Vector3(k*2.1/2.78,.51/.52,k));m.setPosition(u,base+y,v)
          addBench(parent,m,offset,{get inside(){
            const p=G.player?.pos
            if(!p||!car||Math.abs(feetY()-y)>.68)return false
            const [b,c]=local(p.x-offset.x,p.z-offset.z),[along,front]=relativeSeat(b,c,x,z)
            return Math.abs(along)<.86&&(G.player.seat?.bench?Math.abs(front)<.16:front>.75&&front<1.25)
          }})
        }
        for(const {x,z,y,a} of skySeats){
          const [u,v]=world([x,z])
          const m=new T.Matrix4().makeRotationY(a+Math.PI)
          m.scale(new T.Vector3(k*2.134/2.78,1,k));m.setPosition(u,base+y,v)
          addBench(parent,m,offset,{get inside(){
            if(!car||!G.player?.pos||Math.abs(feetY()-y)>.62)return false
            const p=G.player.pos,[b,c]=local(p.x-offset.x,p.z-offset.z)
            const dx=b-x,dz=c-z,inward=-dx*Math.sin(a)-dz*Math.cos(a)
            return Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<.96&&
              (G.player.seat?.bench?Math.abs(inward)<.2:inward>.78&&inward<1.3)
          }})
        }
      },()=>{G.sys.rainCovers?.delete(root);car=null;for(const item of resources)item.dispose()})
      hit(shelter.x,3.405,shelter.z,shelter.w,.305,shelter.t)
      for(const x of [-2.6,.6]){
        beam(new T.Vector3(x,4.11,18.52),new T.Vector3(x,3.75,20.94),.054,.054,rail)
        place(x,3.75,20.94,.16,.08,.16,steel)
      }
      const [qx,qz]=world([-1,-22.11])
      kit.store.add(kit.solid(qx+offset.x,qz+offset.z,3.2*k,2.61*k,0,Y+3.43,Y+3.66,'smooth',{noGrip:true}))
      for(const p of hits){
        const [a,v]=world([p.x,p.z])
        kit.store.add(kit.solid(a+offset.x,v+offset.z,k*p.w/2,k*p.d/2,p.yaw,Y+p.y,Y+p.y+p.h,'smooth',{noGrip:true}))
      }
      for(const l of leaves)l.hit=null
      update(true)
      for(const l of leaves){
        const [a,v]=world([l.x,l.z])
        l.hit=kit.solid(offset.x+a,offset.z+v,.8*k,.047*k,0,Y,Y+2.7,'smooth',{noGrip:true,sweepRadius:(Math.max(2.46,l.open)+.9)*k})
        kit.store.add(l.hit)
        if(!obstacles.includes(l.row))obstacles.push(l.row)
      }
    },
    drawElevation(b,{i,T,parent}){
      if(i||base==null)return true
      const root=new T.Group(),dispose=[]
      root.position.set(X,base,Z);root.scale.set(k,1,k);parent.add(root)
      const rain=G.sys.rainCovers??=new Map()
      const bands=[shelter,{x:-1,z:-22.092,w:6.2,t:5.096,bottom:-.2,top:3.66}]
      for(let z=-19;z<18;z++){
        let start
        for(let x=-19;x<=19;x++){
          if(inside(outer,x,z)){start??=x;continue}
          if(start!=null){bands.push({x:(start+x-1)/2,z,w:x-start,t:1,bottom:-.2,top:H});start=undefined}
        }
      }
      let bound=false
      function cover(){
        if(!parent.parent||bound||!offset||!parent.userData.climb)return
        bound=true
        rain.set(root,bands)
        for(const [sx,sz,dir] of [[bx,bz,-1],[seatX,seatZ,1]]){
        const [u,v]=world([sx,sz])
        const seat=new T.Matrix4().makeRotationY(dir<0?Math.PI:0)
        seat.scale(new T.Vector3(k,1,k));seat.setPosition(u,base,v)
        addBench(parent,seat,offset,{
          get inside(){
            const p=G.player?.pos
            if(!p||!parent.parent||Math.abs(p.y-offset.y-base)>.64)return false
            const [x,z]=local(p.x-offset.x,p.z-offset.z)
            if(!floor(x,z)||Math.abs(x-sx)>1.06)return false
            return !!(G.player.seat?.bench&&Math.abs(z-sz)<.12)||
              ((z-sz)*dir>.75&&(z-sz)*dir<1.21)
          }
        })
        }
      }
      parent.addEventListener('added',cover)
      cover()
      const ring=r=>r.map(([x,z])=>new T.Vector2(x,z))
      const pts=outer.concat(inner),verts=[],colors=[]
      function tri(a,b,c,col){
        const color=new T.Color(col)
        for(const p of [a,b,c]){verts.push(...p);colors.push(color.r,color.g,color.b)}
      }
      for(const f of T.ShapeUtils.triangulateShape(ring(outer),[ring(inner)])){
        for(const h of [0,H,H+.22]){
          const p=f.map(j=>[pts[j][0],h,pts[j][1]])
          tri(...p,h===0?'#aa9b89':h===H?'#dedbd1':silver)
        }
      }
      for(let j=0;j<outer.length;j++){
        const [x,z]=outer[j],[a,b]=outer[(j+1)%outer.length]
        for(const [l,h] of [[H,H+.22],...j===outer.length-1?[]:[[-2,0]]]){
          tri([x,l,z],[x,h,z],[a,h,b],metal);tri([x,l,z],[a,h,b],[a,l,b],metal)
        }
      }
      const edge=(i,j)=>[-5.8+i*dxCell,plaza[j][i],-nzs[j]]
      for(let j=0;j<nzs.length-1;j++)for(let i=0;i<columns;i++){
        const a=edge(i,j),b=edge(i+1,j),c=edge(i+1,j+1),d=edge(i,j+1)
        const col=!j&&i>=4&&i<8?silver:i===3||i===8?'#797b79':'#bdb6a7'
        tri(a,b,c,col);tri(a,c,d,col)
      }
      for(let i=0;i<columns;i++)if(i<3||i>=9){
        const a=edge(i,0),b=edge(i+1,0)
        const c=[b[0],b[1]-1,b[2]],d=[a[0],a[1]-1,a[2]]
        tri(a,c,b,metal);tri(a,d,c,metal)
      }
      const corner=(i,j)=>[X0+i*dxCell,apron[j][i],zs[j]]
      for(let j=0;j<zs.length-1;j++)for(let i=0;i<columns;i++){
        const a=corner(i,j),b=corner(i+1,j),c=corner(i+1,j+1),d=corner(i,j+1)
        const col=j===0&&i>=3&&i<7?silver:'#c2b8a9'
        tri(a,c,b,col);tri(a,d,c,col)
      }
      for(const {a,b,c,tone} of sweep)tri(a,b,c,tone)
      for(const {a,b,c,tone} of routes)tri(a,b,c,tone)
      westDrawn=westEnd>westStart
      // Close exposed edge behind the pocket, never across the door.
      for(let i=0;i<columns;i++)if(i<3||i>=7){
        const a=corner(i,0),b=corner(i+1,0)
        const c=[b[0],b[1]-1,18.3],d=[a[0],a[1]-1,18.3]
        tri(a,b,c,metal);tri(a,c,d,metal)
      }
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
      // Aggregate and expansion joints on the floor only.
      const stone=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
      const mat=new T.MeshLambertMaterial(),glass=new T.MeshPhongMaterial({color:'#92c8de',opacity:.24,transparent:true,depthWrite:false})
      const lamp=new T.MeshBasicMaterial({color:'#ffe8c5'}),cube=new T.BoxGeometry()
      // Local falloff in model space for eight sections of the track.
      for(const surface of [mat,stone]){
        surface.customProgramCacheKey=()=>'spaceBase-'+(surface===mat?'case':'stone')
        surface.onBeforeCompile=shader=>{
          shader.uniforms.rails={value:lights.map(p=>new T.Vector3(...p))}
          shader.vertexShader='varying vec3 lobbyPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\n lobbyPos='+(surface===mat?'(instanceMatrix*vec4(position,1.)).xyz':'position')+';')
          shader.fragmentShader='varying vec3 lobbyPos; uniform vec3 rails[13];\n'+shader.fragmentShader
            .replace('#include <color_fragment>',`#include <color_fragment>
              if(lobbyPos.x>4.6 && lobbyPos.z> -6.62 && lobbyPos.y< -0.001 &&
                 dot(lobbyPos.xz+vec2(1.,0.),lobbyPos.xz+vec2(1.,0.))>317.){
                vec2 edge=abs(fract(lobbyPos.xz*vec2(.82,1.64)+.5)-.5);
                float sand=fract(sin(dot(floor(lobbyPos.xz*57.),vec2(17.23,8.85)))*19311.);
                diffuseColor.rgb*=mix(.91,1.04,sand)*mix(.74,1.,smoothstep(.002,.012,min(edge.x,edge.y)));
              }
              if(lobbyPos.z<=-19.5 && lobbyPos.y<.01){
                vec2 grout=abs(fract(lobbyPos.xz*vec2(1.25,2.5)+.5)-.5);
                float grain=fract(sin(dot(floor(lobbyPos.xz*64.),vec2(17.1,42.7)))*27434.);
                diffuseColor.rgb*=mix(.93,1.07,grain)*mix(.69,1.,smoothstep(.004,.019,min(grout.x,grout.y)));
              }
              // Low pile approach, gray deck and yellow edge markings.
              // Existing vertices alone define the walking plane.
              if(abs(lobbyPos.y)<.001 && abs(lobbyPos.x+1.)<1.16 && lobbyPos.z>=-17.45 && lobbyPos.z< -12.25){
                vec2 localGate=abs(lobbyPos.xz+vec2(1.,14.35));
                vec2 fiber=floor(lobbyPos.xz*120.);
                float tuft=fract(sin(dot(fiber,vec2(7.1,13.77)))*24119.);
                diffuseColor.rgb=vec3(.063,.075,.084)*(.84+.32*tuft);
                if(localGate.x<.74 && localGate.y<.79){
                  float ridge=smoothstep(.02,.17,abs(fract(lobbyPos.z*40.)-.5));
                  diffuseColor.rgb=vec3(.235,.24,.243)*(.87+.13*ridge);
                  if(localGate.x>.636 && localGate.x<.704 && localGate.y<.746)
                    diffuseColor.rgb=vec3(.94,.62,.032);
                }
              }
              // Inlaid ribbed entry runner from the sill into admissions.
              // Keep one floor, one walk height, clear of the sliding leaves.
              if(abs(lobbyPos.y)<.001 && abs(lobbyPos.x+1.)<1.6 && lobbyPos.z>=-19.5 && lobbyPos.z< -17.45){
                float edge=min(1.6-abs(lobbyPos.x+1.),min(lobbyPos.z+19.5,-17.45-lobbyPos.z));
                float rib=smoothstep(.08,.25,abs(fract(lobbyPos.z*29.)-.5));
                diffuseColor.rgb=edge<.055?vec3(.47,.48,.43):vec3(.055,.083,.106)*(.74+.26*rib);
              }
              if(abs(lobbyPos.y)<.001 && lobbyPos.x>3.2 && lobbyPos.z>10.3){
                vec2 edge=lobbyPos.xz-vec2(3.2,10.3);
                float seam=min(edge.x,edge.y);
                float grain=sin(lobbyPos.z*85.+sin(lobbyPos.x*2.)*1.3);
                float board=smoothstep(.0,.008,abs(fract(lobbyPos.z*5.+.5)-.5));
                vec3 stain=vec3(.43,.239,.105)*(.96+.04*grain)*mix(.72,1.,board);
                diffuseColor.rgb=seam<.065?vec3(.18,.31,.33):stain;
              }
              `)
            .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
              if(abs(lobbyPos.y)<.001 || (lobbyPos.z>18.301 && lobbyPos.y<.01)){
                vec2 uvM=lobbyPos.xz;
                vec2 grout=abs(fract(uvM/1.22+.5)-.5);
                float fleck=fract(sin(dot(floor(uvM*48.),vec2(12.9898,78.233)))*43758.5453);
                diffuseColor.rgb*=mix(.95,1.05,fleck)*mix(.81,1.,smoothstep(.002,.009,min(grout.x,grout.y)));
              }
              for(int j=0;j<13;j++){
                vec3 q=rails[j]-lobbyPos;
                float d=dot(q,q);
                reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.81,.58)*6.*max(0.,1.-d/64.)/(2.+d);
              }`)
        }
      }
      root.add(new T.Mesh(geo,stone))
      dispose.push(cube,mat,glass,lamp,stone,geo)
      for(const type of ['glass','lamp','case']){
        const batch=rows.filter(p=>p.col&&(['glass','lamp'].includes(p.col)?p.col:'case')===type)
        const mesh=new T.InstancedMesh(cube,type==='glass'?glass:type==='lamp'?lamp:mat,batch.length)
        const pose=new T.Object3D()
        batch.forEach((p,i)=>{
          pose.position.set(p.x,p.y+p.h/2,p.z);pose.rotation.y=p.yaw
          pose.scale.set(p.w,p.h,p.d);pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix)
          if(type==='case')mesh.setColorAt(i,new T.Color(p.col))
        })
        mesh.userData.glass=type==='glass';mesh.userData.lightSource=type==='lamp'
        root.add(mesh);dispose.push(mesh)
      }
      const bowl=new T.LatheGeometry([[.075,0],[.08,.08],[.146,.29],[.137,.58],
        [.056,.78],[.052,.95],[.073,1],[.055,1],[.042,.96],[.04,.8]].map(([x,y])=>new T.Vector2(x,y)),20)
      dispose.push(bowl)
      for(const [x,y,z,h,color] of vessels){
        const glaze=new T.MeshPhongMaterial({color,shininess:85,specular:0xeeeeee,side:T.DoubleSide})
        const vase=new T.Mesh(bowl,glaze)
        vase.position.set(x,y,z);vase.scale.y=h;root.add(vase);dispose.push(glaze)
      }
      const frost=new T.MeshLambertMaterial({color:paper});dispose.push(frost)
      const trim=new T.MeshLambertMaterial({color:metal});dispose.push(trim)
      for(const l of leaves){
        const m=l.mesh=new T.Group()
        root.add(m);m.position.set(l.x,0,l.z)
        const strip=(x,y,w,h,d,material)=>{
          const o=new T.Mesh(cube,material)
          o.position.set(x,y,0);o.scale.set(w,h,d);o.userData.glass=material===glass;m.add(o)
        }
        if(l.z>0){
          // South entrance vinyl seen in reverse in the Oct 2025 shop
          // photograph. Two independent words travel with the actual panes.
          strip(0,1.35,1.48,2.54,.028,glass)
          const glyphs={
            G:[14,17,16,23,17,17,14],I:[31,4,4,4,4,4,31],
            F:[31,16,16,30,16,16,16],T:[31,4,4,4,4,4,4],
            S:[15,16,16,14,1,1,30],H:[17,17,17,31,17,17,17],
            O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16]}
          const word=l.side<0?'GIFT':'SHOP',bars=[]
          for(let i=0;i<4;i++)glyphs[word[i]].forEach((mask,j)=>{
            let run=-1
            for(let col=0;col<=5;col++){
              if(col<5&&(mask&(16>>col))){if(run<0)run=col;continue}
              if(run>=0){
                bars.push([(i*6+(col+run)/2-11.5)*.048,1.57+(3-j)*.049,(col-run)*.048])
                run=-1
              }
            }
          })
          const decal=new T.InstancedMesh(cube,frost,bars.length+2)
          const draw=(i,x,y,w,h)=>decal.setMatrixAt(i,new T.Matrix4().makeScale(w,h,.003).setPosition(x,y,.016))
          bars.forEach(([x,y,w],i)=>draw(i,x,y,w,.049))
          draw(bars.length,0,1.305,1.33,.018)
          draw(bars.length+1,0,1.835,1.33,.018)
          m.add(decal);dispose.push(decal)
        }
        else {
          // Two opaque contrast bands replace narrow glass strips. Both
          // faces follow the same leaf and no separate collision plane.
          for(const [lo,hi] of [[.08,.91],[.963,1.48],[1.533,2.62]])
            strip(0,(lo+hi)/2,1.48,hi-lo,.028,glass)
          for(const h of [.91,1.48]){
            strip(0,h+.013,1.48,.026,.032,trim)
            strip(0,h+.0395,1.48,.027,.032,frost)
          }
        }
        for(const a of [-1,1]){
          strip(a*.77,1.35,.06,2.7,.094,trim)
          strip(0,1.35+a*1.31,1.48,.08,.094,trim)
        }
      }
      parent.addEventListener('removed',function clear(){
        parent.removeEventListener('added',cover)
        parent.removeEventListener('removed',clear);rain.delete(root)
        for(const l of leaves)if(l.mesh?.parent===root)l.mesh=null
        for(const item of dispose)item.dispose()
      })
      return true
    }}
  // The west frontage and north walk reuse the east apron crossfall
  // and west seating path courses. Report only their own drawn triangles.
  return {...api,prepare:()=>update(true),*coverageAreas(){
    if(!westDrawn)return
    for(let i=westStart;i<westEnd;i++){
      const {a,b,c}=routes[i]
      yield {scope:'west paving',revision:'932',rule:'east apron and seating walk',
        coverageTier:3,rim:[[a,b,c].map(([x,,z])=>world([x,z]))]}
    }
  }}
  }
  // Only accepted street groups can become the live walk and door owner.
  const initial=build(),stages=new WeakMap()
  let first=initial,live,building
  const api={...initial,
    *coverageAreas(){if(live&&typeof location!=='undefined'&&
      new URLSearchParams(location.search).get('dev')==='1')yield* live.coverageAreas()},
    get plans(){return (live??initial).plans},
    tickEntry(){live?.tickEntry()},
    mapAt(...args){return live?.mapAt(...args)},
    blockedAt(...args){return live?.blockedAt(...args)??false},
    walkAt(...args){return live?.walkAt(...args)},
    interior(host,kit){
      const group=kit.parent,next=first??build()
      first=null
      building=next
      stages.set(group,next)
      next.interior(host,kit)
      function accept(){
        if(!group.parent||!kit.store||!kit.offset)return
        next.prepare()
        live=next
      }
      group.addEventListener('added',accept)
      group.addEventListener('removed',function retire(){
        group.removeEventListener('added',accept)
        group.removeEventListener('removed',retire)
        stages.delete(group)
        if(live===next)live=null
        if(building===next)building=null
      })
      if(group.parent)accept()
    },
    roof(...args){return (building??live??initial).roof(...args)},
    drawElevation(host,kit){return stages.get(kit.parent)?.drawElevation(host,kit)??true}
  }
  const rim=rings.map(r=>r.map(world))
  if(canopy){
    for(const c of cells)if(c.houses.includes(roof))c.houses=c.houses.filter(h=>h!==roof)
    ;(data.artFootprints??=[]).push((x,z)=>inside(canopy,...local(x,z)))
  }
  for(const {host,ring} of walks){
    for(const c of cells)if(c.houses.includes(host))c.houses=c.houses.filter(h=>h!==host)
    ;(data.artFootprints??=[]).push((x,z)=>inside(ring,...local(x,z)))
  }
  const cell=owner
  for(const c of cells)if(c.houses.some(h=>stack.includes(h)))c.houses=c.houses.filter(h=>!stack.includes(h))
  cell.houses.push({...handmade,x:X,z:Z,rim,size:835*k*k,radius:30*k,height:H+.305,lift:0,shape:'flat',
    pitched:false,unknown:false,colour:silver,tile:metal,name,anchor:door,campusArt:api})
  // Subsequent supplemental building outlines can otherwise re-fill the lobby.
  ;(data.artFootprints??=[]).push((x,z)=>inside(outer,...local(x,z)))
}
