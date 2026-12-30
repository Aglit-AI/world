// map-ref: uc-davis-mondavi-center-jackson-lobby
// UC Davis Mondavi Center, Jackson Hall. Reviewed 2026-12-28.
// Bora first-floor drawing, 2015/11 archive path. 1 lobby, 2 concessions,
// 3 detached box office. East bank opposite the concessions, not the studio.
// https://bora.co/wp-content/uploads/2015/11/Floor-Plans-01.jpg
// https://bora.co/project/mondavi-center-for-the-arts/
// Slate, sandstone and 40 ft glazed lobby: https://arccadigest.org/mondavi-center/
// https://www.mondaviarts.org/your-visit/know-before-you-go
// https://www.mondaviarts.org/your-visit/accessibility
// Public event configuration. Lobby, north sound lock and orchestra.
// https://www.mondaviarts.org/sites/g/files/dgvnsk17871/files/media/documents/Orchestra-Seating-Map-A.pdf
// https://mondavi-center-assets.s3.amazonaws.com/uploads/2024/11/TECH_SPECS_JH_NOV2024.pdf
// Rake, row geometry, finishes and clearances estimated. No upper
// landings, studio, box office interior or back of house access.
// Oblique and frontal photographs, capture dates unknown:
// https://law.ucdavis.edu/sites/g/files/dgvnsk10866/files/lawweb/about/photo-gallery/images/campus/CampusMondavi.jpg
// https://aggiehero.ucdavis.edu/sites/default/files/styles/sf_landscape_16x9/public/media/images/mondavi-center-night-2000.jpg?h=854a7be2&itok=VG41_mxp
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/2651/6288.pbf
// Mapped shell 19 m. Registration, operable pair, lateral travel,
// terrace grade, stair enclosures and furniture are estimates.
// https://www.mondaviarts.org/events-and-tickets/discounts-group-sales
// Lobby photo with horizontal gallery bands and lit soffits. The galleries
// above remain visual only until their circulation is surveyed.
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'
const id='uc-davis-mondavi-center',name='Mondavi Center · Jackson Hall',lobby='Yocha DeHe Grand Lobby'
const yaw=Math.atan2(-56.6,12.6),c=Math.cos(yaw),s=Math.sin(yaw)
const sides=[-1,1],gap=2.4,H=12.192,pale='#aba399',white='#f6efdf'
const stone='#d3b993',iron='#46474a',fir='#a76239'
function inside(r,x,z){
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[j],[u,v]=r[i]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}

export function apply(data,frame,key,i,j){
  if(i!==2651||j!==6288)return
  const [cx,cz]=frame.position(38.534,-121.75)
  const shells=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses)
    if(b.rim?.[0]&&Math.hypot(b.x-cx,b.z-cz)<125)shells.add(b)
  const host=[...shells].find(b=>[[104.6,-76.2],[117.2,-19.6],[34.6,-5.2],[23.3,-56.1],[88.7,-91.1]]
    .every(([a,v])=>b.rim[0].some(([x,z])=>Math.hypot(x-cx-a,z-cz-v)<1.7)))
  if(!host||host.protected||host.authored||host.model||host.part||host.lift||host.profile||host.residence||host.tiered||host.campusArt)return
  const [ox,oz]=host.rim[0].find(([x,z])=>Math.hypot(x-cx-104.6,z-cz+76.2)<1.7)
  const world=(x,z)=>[ox+c*(x+34.1)+s*z,oz+c*z-s*(x+34.1)]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz)-34.1,s*(x-ox)+c*(z-oz)]
  const [shell,...holes]=host.rim.map(r=>r.map(p=>local(...p)))
  const inRoute=([x,z])=>Math.abs(x)<18.1&&z>=-16&&z<9.3
  if(holes.some(r=>r.some(inRoute)||inside(r,0,4)))return
  for(const b of shells)if(b!==host&&(b.rim[0].some(p=>inRoute(local(...p)))||
    inside(b.rim[0],...world(0,4))))return
  // Expand only inside the same protected footprint. On a conflict
  // keep the original lobby and do not disturb the other part.
  const additions=([x,z])=>x>=-17.99&&x<=-14.5&&z>=9.2&&z<=36.6||
    Math.abs(x)<=14.75&&z>=25.9&&z<=61.95
  const fits=[[-17.9,9.3],[-17.9,36.5],[-14.6,61.9],[14.6,61.9],[14.6,26],[-14.6,26]]
  const extended=fits.every(([x,z])=>inside(shell,x,z))&&
    !holes.some(r=>r.some(additions)||fits.some(p=>inside(r,...p)))&&
    ![...shells].some(b=>b!==host&&(b.rim[0].some(p=>additions(local(...p)))||
      fits.some(p=>inside(b.rim[0],...world(...p)))))
  const art=visit(world,local,shell,holes,extended)
  for(const cell of data.cells.values())if(cell.trees?.length)
    cell.trees=cell.trees.filter(([a,b,k])=>k==='mapped'||!inRoute(local(a,b))&&(!extended||!additions(local(a,b))))
  Object.assign(host,handmade,{name,anchor:art.door,campusArt:art,height:19,
    pitched:false,unknown:false,shape:'flat',tile:'#b9af9e',colour:stone})
}
function visit(world,local,shell,holes,extended){
  const track=.15,[dx,dz]=world(0,track)
  const door={x:dx,z:dz,normal:yaw+Math.PI,length:gap,floorId:'G',primary:true,id:id+'-main'}
  const pieces=[],glass=[],blocks=[],lights=[],obstacles=[],furnishings=[]
  const outline=[[-18,0],[18,0],[18,9.2],[-18,9.2]]
  const spans=[{x:-18,z:0,w:36,d:9.2,kind:'hall',name:lobby}]
  // The original .755 m pinch at the mullion trapped the window side.
  // Keep a 1.105 m clear strip to the backless bench (placement estimated).
  const seat=[-10,1.48,2.78,.58]
  const plans=[{building:id,id:'G',floorLabel:'Ground · Jackson Hall',y:0,revision:5,estimated:true,partial:true,
    trainingEligible:false,mapOrigin:'generated-collision',rooms:spans,footprints:[],doors:[[0,track,door.length,0]],
    features:[{id:door.id,kind:'exit',name:'East plaza',outdoors:true,publicEntry:true,x:0,z:track,to:[]},
      {id:id+'-counter',kind:'service',name:'Concessions',x:5.9,z:7.75,to:[]},
      {id:id+'-north-counter',kind:'service',name:'Concessions',x:-5.9,z:7.75,to:[]},
      {id:id+'-bench',kind:'seat',name:'Lobby bench',x:seat[0],z:seat[1]+1.05,to:[]}],
    furniture:furnishings,windows:[],glazingLines:[],links:[],source:'https://bora.co/wp-content/uploads/2015/11/Floor-Plans-01.jpg'}]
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

  // Keep the district roof and every mapped ring. Split only the long
  // east facade. Infill the remainder down to the sandstone base.
  for(const ring of [shell,...holes])for(let j=0;j<ring.length;j++){
    const a=ring[j],b=ring[(j+1)%ring.length]
    if(ring===shell&&Math.abs(a[1])<.3&&Math.abs(b[1])<.3&&Math.abs(a[0]-b[0])>50){
      for(const p of [a,b])line(p,[Math.sign(p[0])*18,0],.2,-2,19,stone,true)
      piece(0,0,36,.22,H,19,stone)
    }else line(a,b,.21,-2,19,stone,true)
  }
  function fixed(x,z,w,d,h,color,show=false){
    piece(x,z,w,d,0,h,color,true).noGrip=true
    obstacles.push([x,0,z,w,h,d])
    if(show)furnishings.push([x,z,w,d])
  }
  for(const k of sides){
    fixed(k*18,4.6,.16,9.2,H,stone)
    // Clear east curtain wall. Draw the actual opening on both maps.
    // Mullions project 85 mm from the glass plane. The sliding panels
    // run inside on their own track, clear of the projection.
    const bay=(17.92-gap/2)/8
    for(let j=0;j<8;j++){
      const start=gap/2+j*bay,end=start+bay
      const a=start+.083,b=end
      fixed(k*(start+.0415),0,.083,.17,H,iron)
      fixed(k*(a+b)/2,0,b-a,.05,H,'glass')
      plans[0].glazingLines.push([k*a,0,k*b,0])
    }
    // Fir doors to ticketed hall remain closed.
    fixed(k*1.35,9.2,2.7,.21,3.2,fir)
    piece(k*.21,9.04,.048,.09,.87,1.58,'#e2b36c')
    if(k>0||!extended)fixed(k*10.35,9.2,15.3,.21,H,stone)
    else fixed(-8.65,9.2,11.9,.21,H,stone)
    piece(k*5.9,8.705,5.35,.78,0,1.03,fir)
    piece(k*5.9,8.675,5.42,.84,1.03,1.11,iron)
    blocks.push({x:k*5.9,z:8.675,w:5.42,d:.84,lo:0,hi:1.11,a:0,noGrip:true})
    obstacles.push([k*5.9,0,8.675,5.42,1.11,.84])
    furnishings.push([k*5.9,8.675,5.42,.84])
    for(let j=-9;j<=9;j++)piece(k*5.9+j*.27,8.309,.018,.025,.08,.99,'#6f4227')
    piece(k*5.9,8.51,5.44,1.17,2.93,3.19,fir)
    // Guard the unmodeled stair zone. No steps leading to a false stop.
    fixed(k*15.1,3.35,4.6,2.35,1.25,'glass',true)
    piece(k*15.1,3.35,4.55,2.3,0,1.16,stone)
    for(const a of sides)piece(k*15.1,3.35+a*1.17,4.65,.065,1.24,1.31,iron)
    // Recessed counter lights over the service edge.
    for(let j=-2;j<=2;j++)lights.push([k*5.9+j,2.90,8.14])
  }
  // Return the gallery fronts over the centre portal. End each slab at
  // the inside face of the sandstone and keep the entire floor clear.
  for(const h of [4.3,8.05]){
    piece(0,7.905,35.84,2.38,h,h+.24,fir,true)
    piece(0,6.77,35.84,.045,h+.24,h+1.42,'glass',true)
    piece(0,6.77,35.84,.085,h+1.42,h+1.47,iron)
    for(let j=-8;j<=8;j++){
      piece(2.1*j,6.77,.045,.075,h+.24,h+1.42,iron)
      lights.push([2.1*j,h-.035,7.08])
    }
  }
  piece(0,9.2,5.4,.21,3.2,H,stone)
  // Carry the fixed transom down to the horizontal framing. The
  // recessed track head meets its inside face and clears both leaves.
  piece(0,0,gap,.05,2.935,H,'glass',true).noGrip=true
  piece(0,0,gap,.18,2.845,2.935,iron,true).noGrip=true
  piece(0,track,2*(gap+.06+1),.12,2.845,2.935,iron,true).noGrip=true
  for(const k of sides)piece(k*9.6,0,16.8,.18,2.845,2.935,iron)
  for(const h of [4.54,6.2,8.1,10.2,12.1])piece(0,0,36,.18,h-.045,h+.045,iron)
  for(let x=-17;x<18;x+=2)for(let z=1;z<9;z+=2)lights.push([x,H-.08,z])

  piece(...seat,.41,.52,fir)
  blocks.push({x:seat[0],z:seat[1],w:seat[2],d:seat[3],lo:0,hi:.52,a:0,noGrip:true})
  obstacles.push([seat[0],0,seat[1],seat[2],.52,seat[3]])
  furnishings.push(seat)
  for(const k of sides)piece(seat[0]+k*1.02,seat[1],.12,.49,0,.41,iron)
  piece(seat[0],seat[1],2.04,.09,.23,.35,fir)
  for(let x=-17;x<18;x++)piece(x,4.6,.011,9.2,.001,.003,iron)
  for(let z=.92;z<9;z+=.92)piece(0,z,36,.01,.001,.003,iron)
  // Open plaza trellis and glazed door hood.
  for(let x=-15;x<=15;x+=6){
    fixed(x,-10.5,.24,.24,H,white)
    piece(x,-6,.17,12,H-.28,H,white)
    lights.push([x,H-.38,-8])
  }
  for(let i=0;i<34;i++)piece(0,-.34-i*.35,37,.092,H,H+.19,white)
  piece(0,-1.44,21,2.86,3.21,3.43,iron,true)
  for(const k of sides)fixed(k*10.4,-2.71,.23,.23,3.21,white)
  // Bora first floor: north side passage, two pairs of doors and a
  // return at the orchestra cross aisle. Event pose with leaves held open.
  // +x is house left (south), +z is toward the stage.
  const plan=plans[0],chairs=[],audience=[],floors=[]
  const bank=(x,z,w,d,name)=>({x,z,w,d,name,kind:'hall'})
  const north=bank(-17.9,9.2,3.3,27.3,'North passage')
  const hall=bank(-14.6,26,29.2,23.8,'Jackson Hall · Orchestra')
  const aisle=-16.25
  const zone=(x,z)=>spans.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  // Keep the level cross aisle through the wheelchair places. The
  // running slopes away from it are estimates, not surveyed elevations.
  const rake=z=>Math.max(0,33.5-z)*.105-Math.max(0,z-36.25)*.075
  if(extended){
    spans.push(north,hall)
    const wall=(x,z,w,d,lo,hi,color)=>{
      const p=piece(x,z,w,d,lo,hi,color,true)
      p.noGrip=true
      obstacles.push([x,lo,z,w,hi-lo,d])
    }
    const strip=(left,right,start,end,h,color)=>{
      floors.push({left,right,start,end,h,color})
    }
    const lockWidth=1.958
    strip(-17.9,-14.6,9.2,36.5,()=>0,'#665047')
    for(const [a,b] of [[26,33.5],[33.5,36.25],[36.25,49.8]])
      strip(-14.6,14.6,a,b,rake,'#614237')
    const roofPanel=(x,z,w,d,h)=>{
      piece(x,z,w,d,h,h+.17,'#4e3c34',true)
    }
    roofPanel(aisle,22.85,3.3,27.3,3.75)
    roofPanel(0,37.9,29.2,23.8,15.45)
    wall(-17.9,22.85,.16,27.3,0,3.75,stone)
    wall(aisle,36.5,3.3,.16,0,3.75,fir)
    wall(-14.6,21.25,.16,24.1,-.1,3.75,fir)
    wall(-14.6,42.65,.16,14.3,-1.1,3.75,fir)
    wall(-14.6,37.9,.16,23.8,3.75,15.45,fir)
    wall(14.6,37.9,.16,23.8,-1.1,15.45,fir)
    wall(0,26,29.2,.18,0,15.45,'#693a27')
    // Only cut the north return. Preserve the central doors and counters.
    piece(aisle,9.2,3.3,.21,3.75,H,stone,true)
    plan.doors.push([aisle,9.2,3.14,0],[-14.6,34.4,0,2.2])
    for(const z of [25.8,31.8]){
      plan.doors.push([aisle,z,lockWidth,0])
      for(const k of sides){
        wall(aisle+k*(3.3+lockWidth)/4,z,(3.3-lockWidth)/2,.18,0,2.6,iron)
        const x=aisle+k*(lockWidth/2+.04)
        wall(x,z-.49,.075,.98,0,2.55,fir)
        piece(x-k*.038,z-.83,.004,.12,.84,1.31,'#c7924f')
      }
      wall(aisle,z,3.3,.19,2.6,3.75,fir)
    }
    for(let n=0;n<12;n++){
      const z=10.5+n*2.2
      lights.push([aisle,3.70,z])
      piece(-17.8,z,.05,.07,.14,3.74,iron)
      if(z<33.3)piece(-14.7,z,.05,.07,.14,3.74,iron)
    }
    for(const x of [-17.78,-14.72])piece(x,21.25,.06,24.1,.07,.2,'#3b302d')
    // Orchestra chart p1. A–R downstage, S–Y behind the level aisle.
    // Side banks curve toward the stage. Q has four groups of three.
    const rows='ABCDEFGHJKLMNPQRSTUVWXY'
    const centre=[12,12,12,12,13,14,15,15,15,15,15,15,15,15,12,14,11,12,15,14,15,14,15]
    const wings=[5,6,6,7,8,8,9,10,10,11,11,11,11,11,11,10,10,10,10,11,11,0,0]
    const shellWood='#b26d41',brass='#c59b58'
    function chair(x,z,usable){
      const h=rake(z)
      chairs.push([x,z,h])
      if(usable)audience.push([x,z,h])
    }
    function groupRow(xs,z0,side,i){
      const zs=xs.map(x=>z0+(side?(Math.abs(x)-5.65)*.117:x*x*.012))
      // Group short contiguous runs for collision and M. Keep the centre
      // aisles, cross aisle and each row R wheelchair space unobstructed.
      for(let j=0;j<xs.length;j+=4){
        const end=Math.min(xs.length-1,j+3)
        const x=(xs[j]+xs[end])/2,z=(zs[j]+zs[end])/2
        const w=Math.abs(xs[end]-xs[j])+.54,d=Math.abs(zs[end]-zs[j])+.5
        const lo=rake(z+d/2)-.025,hi=rake(z-d/2)+.94
        blocks.push({x,z,w,d,lo,hi,a:0,noGrip:true})
        obstacles.push([x,lo,z,w,hi-lo,d])
        furnishings.push([x,z,w,d])
      }
      xs.forEach((x,j)=>chair(x,zs[j],i===0||side&&i===15&&j===0))
    }
    for(let i=0;i<rows.length;i++){
      const z=i<16?47.95-i*.826:32.92-(i-16)*.88
      const n=centre[i],m=wings[i]
      groupRow(Array.from({length:n},(_,j)=>(j-(n-1)/2)*.56+
        (rows[i]==='Q'?(Math.floor(j/3)-1.5)*.24:0)),z,false,i)
      if(!m)continue
      for(const k of sides){
        const first=rows[i]==='R'?2:1
        groupRow(Array.from({length:m-first+1},(_,j)=>k*((first===2?6.98:5.74)+j*.56)),z,true,i)
      }
    }
    for(const k of sides){
      // Keep the bank clear of the flared side boxes. No public upper-tier
      // route is implied by the high gallery fronts.
      for(let j=0;j<19;j++){
        const z=26.8+1.22*j
        if(k<0&&z>32.6&&z<36)continue
        piece(k*14.49,z,.055,1.18,rake(z),15.35,j%3?shellWood:'#915131')
      }
      for(const h of [4.55,8.22]){
        piece(k*13.15,35.1,2.78,17.96,h,h+.32,iron)
        piece(k*11.8,35.1,.18,17.96,h+.32,h+1.35,shellWood)
        piece(k*11.8,35.1,.19,17.96,h+1.35,h+1.405,brass)
        for(let j=0;j<15;j++)piece(k*11.7,26.7+j*1.18,.035,.035,h+.32,h+1.35,'#78412d')
      }
      for(let j=0;j<9;j++)lights.push([k*12.55,4.5,27.1+j*1.92])
    }
    // November 2024 Jackson Hall technical specifications pp10–11.
    // 49 ft 6 in clear portal, 7 ft 1 in apron, black oak stage.
    const deck=rake(49.8)+1.11,pro=49.8+2.16
    wall(0,49.93,29.2,.26,rake(49.8)-.12,deck,iron)
    piece(0,55.93,29.2,11.74,deck-.22,deck,'#221f21')
    piece(0,49.79,29.2,.04,deck-.08,deck,brass)
    for(const k of sides){
      piece(k*11.0725,pro,7.055,.42,deck,15.45,fir)
      piece(k*7.625,pro-.25,.16,.15,deck,10.2,brass)
      for(let j=0;j<15;j++)piece(k*(7.85+j*.44),pro-.26,.06,.13,deck,10.2,'#643825')
      piece(k*14.6,55.8,.2,12,deck,15.45,iron)
    }
    piece(0,pro,15.09,.42,10.2,15.45,fir)
    piece(0,55.8,29.2,12,15.45,15.62,iron)
    piece(0,61.8,29.2,.18,deck,15.45,iron)
    for(let j=-32;j<=32;j++)
      piece(j*.233,pro+.42+.08*Math.cos(j*1.7),.243,.24,deck,10.25,j%2?'#51242b':'#713038')
    for(let j=0;j<6;j++){
      const z=28.3+j*3.82
      piece(0,z,21,2.88,13.7,13.9,'#ceb48c')
      for(let k=-3;k<=3;k++)lights.push([k*3,13.65,z])
    }
    const dest=(suffix,name,x,z)=>plan.features.push({id:id+'-'+suffix,name,x,z,kind:'seat',to:[]})
    dest('R-right','Orchestra Right · R · wheelchair space / companion',-6,35.62)
    dest('R-left','Orchestra Left · R · wheelchair space / companion',6,35.62)
    dest('A','Orchestra Center · A · 101–112',0,48.94)
  }
  let base,ground,origin,last=0
  const leaves=sides.map(k=>({k,x:k*gap/4,z:track,w:gap/2,d:.086,a:0}))
  const openX=gap/2+gap/4+.06
  const openLeaves=leaves.map(({k,w,z,d})=>[k*openX,0,z,w,2.84,d])
  const route=obstacles.slice()
  const firstLeaf=route.length
  for(const l of leaves)route.push(l.row=[l.x,0,l.z,l.w,2.84,l.d])
  function reviewObstacles(){
    if(!leaves.every(l=>l.mesh&&l.hit))return route
    const snapshot=route.slice()
    snapshot.splice(firstLeaf,leaves.length,...openLeaves)
    return snapshot
  }
  // Complete swept interval of a sliding rectangle. Resolve each leaf
  // independently so a side approach does not push the other panel.
  function clear(l,from,to,x,z,r){
    const dx=Math.max(0,Math.min(from,to)-l.w/2-x,x-Math.max(from,to)-l.w/2)
    return Math.hypot(dx,Math.max(0,Math.abs(z-track)-l.d/2))>=r-1e-7
  }
  function update(){
    const p=G.player?.pos
    if(!origin||!p||!leaves[0].hit)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const y=p.y-origin.y-base,r=G.player.shape?.r??.4
    const overlap=y<2.84&&y+(G.player.shape?.h??1.85)>0
    const near=overlap&&Math.abs(x)<2.25&&Math.abs(z-track)<3.8
    for(const leaf of leaves){
      const goal=leaf.k*(near?openX:gap/4),delta=goal-leaf.x
      if(!delta||!leaf.hit)continue
      const next=leaf.x+Math.sign(delta)*Math.min(Math.abs(delta),dt*3.2*(openX-gap/4))
      if(overlap&&!clear(leaf,leaf.x,next,x,z,r))continue
      leaf.row[0]=leaf.x=next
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
  const plaza=(x,z)=>Math.abs(x)<=18&&z>=-17&&z<=0
  function level(x,z){
    const key=x+100*z
    if(!grid.has(key)){
      const g=ground(...world(x,z))
      // Bring the entire inner edge up to the slate at the curtain wall.
      const f=Math.max(0,Math.min(1,Math.max(1+z/3,(18-Math.abs(x))/2),(17+z)/4))
      const apron=z===0?base:g+.015+(base-g-.015)*f
      // Ease the central approach across the distance from the pavement
      // to the level landing. Keep the original return under the posts.
      if(z< -3&&Math.abs(x)<2.75){
        const toe=ground(...world(x,-17))+.015
        const ramp=toe+(base-toe)*(17+z)/14
        const weight=Math.min(1,(2.75-Math.abs(x))/1.25)
        grid.set(key,Math.max(g+.015,apron+(ramp-apron)*weight))
      }else grid.set(key,apron)
    }
    return grid.get(key)
  }
  function grade(x,z){
    const i=Math.min(17,Math.floor(x)),j=Math.min(-1,Math.floor(z)),u=x-i,v=z-j
    return u+v<=1?level(i,j)*(1-u-v)+level(i+1,j)*u+level(i,j+1)*v:
      level(i+1,j+1)*(u+v-1)+level(i,j+1)*(1-u)+level(i+1,j)*(1-v)
  }
  return {id,door,plans,entryId:door.id,approach:16,pitch:-.12,edgeHall:true,
    components:[{id:'lobby-front',glass:true,lightSource:false},...lights.map((position,n)=>({
      id:'downlight-'+n,lightSource:true,glass:false,light:{position,kind:'lamp',floorId:'G',
        groupId:id,control:'always',color:'#ffedcd'}}))],
    wall(){},roof(){return false},splitContact:()=>true,tickEntry:update,
    innerRingArt:{splitContact:()=>true,drawElevation:()=>true},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>60||Math.abs(z)>90)return false
      update()
      if(lower.some(p=>contains(p,x,z))||leaves.some(p=>contains(p,x,z)))return true
      if(Math.abs(x)<gap/2&&z<track)return false
      return inside(shell,x,z)&&!zone(x,z)&&!holes.some(r=>inside(r,x,z))
    },
    walkAt(px,pz){
      if(base==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>18||z>49.8||z< -17)return
      update()
      const room=zone(x,z)
      if(room)return base+(room===hall?rake(z):0)
      if(plaza(x,z))return grade(x,z)
    },
    mapAt(px,pz,y){
      if(base==null)return
      const [x,z]=local(px,pz),feet=y+ground(dx,dz)-base
      const room=zone(x,z)
      if(!room||feet<(room===hall?rake(z):0)-.45||
        feet>=(room===north?3.75:room===hall?15.45:H)||Math.abs(x)<=gap/2&&z<=track)return
      return {building:id,name,id:'G',room:room.name,x,z,plans,planAngle:-yaw,
        obstacles:route,reviewObstacles,outline:true,estimated:true,partial:true,trainingEligible:false}
    },
    interior(b,{ground:sample,offset,store,solid}){
      ground=sample;origin=offset;grid.clear()
      base=Math.max(b.base,sample(dx,dz))+.085
      for(const r of [spans[0]])for(let x=r.x;x<=r.x+r.w;x+=3)for(let v=-13;v<=10;v++)
        base=Math.max(base,sample(...world(x,v))+.05)
      // Sample the actual lane and both jambs in this terrain bake.
      for(let x=-18;x<=18;x++)base=Math.max(base,sample(...world(x,0))+.05)
      for(const x of [-2,-1.2,-1,0,1,1.2,2])for(let z=-4;z<=0;z++)
        base=Math.max(base,sample(...world(x,z))+.05)
      const previous=b.doors.find(d=>d.id===door.id)
      if(previous)previous.y=base
      else b.doors.push({...door,y:base})
      if(!store){origin=null;return}
      for(const p of blocks){
        const [x,z]=world(p.x,p.z)
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,yaw+p.a,
          offset.y+base+p.lo,offset.y+base+p.hi,'wall',p.noGrip?{noGrip:true}:null))
      }
      for(const f of floors){
        const {left,right,start,end,h}=f
        const [x,z]=world((left+right)/2,(start+end)/2)
        const floor=offset.y+base
        store.add(solid(x+offset.x,z+offset.z,(right-left)/2,(end-start)/2,yaw,
          floor+Math.min(h(start),h(end))-.18,floor+Math.max(h(start),h(end)),'roof',{
            sampleTop(X,Z){
              const depth=local(X-offset.x,Z-offset.z)[1]
              return floor+h(Math.max(start,Math.min(end,depth)))
            }
          }))
      }
      for(const r of [spans[0]]){
        const [x,z]=world(r.x+r.w/2,r.z+r.d/2)
        store.add(solid(x+offset.x,z+offset.z,r.w/2,r.d/2,yaw,
          offset.y+base+H,offset.y+base+H+.12,'roof'))
      }
      // Ground support matches the slate and plaza triangles, including
      // the approach from the outer pavement after a new terrain bake.
      const [fx,fz]=world(0,4.6),floor=offset.y+base
      store.add(solid(fx+offset.x,fz+offset.z,18,4.6,yaw,floor-.16,floor,'roof'))
      const [px,pz]=world(0,-8.5)
      let low=Infinity,high=-Infinity
      for(let x=-18;x<=18;x++)for(let z=-17;z<=0;z++){
        const h=offset.y+level(x,z)
        low=Math.min(low,h);high=Math.max(high,h)
      }
      store.add(solid(px+offset.x,pz+offset.z,18,8.5,yaw,low-.22,high,'roof',{
        sampleTop(X,Z){
          const [x,z]=local(X-offset.x,Z-offset.z)
          return offset.y+grade(Math.max(-18,Math.min(18,x)),Math.max(-17,Math.min(0,z)))
        }
      }))
      last=performance.now()
      const pos=G.player?.pos,r=G.player?.shape?.r??.4
      if(pos&&pos.y<floor+2.84&&pos.y+(G.player.shape?.h??1.85)>floor){
        const [x,z]=local(pos.x-offset.x,pos.z-offset.z)
        for(const l of leaves){
          if(clear(l,l.x,l.x,x,z,r))continue
          // A lateral arrival can straddle both normal positions.
          // The track continues behind the fixed pane for this case.
          const safe=[l.k*openX,l.k*gap/4,l.k*(openX+1)].find(a=>clear(l,a,a,x,z,r))
          if(safe!==undefined)l.x=safe
        }
      }
      for(const leaf of leaves){
        leaf.row[0]=leaf.x
        if(leaf.mesh)leaf.mesh.position.x=leaf.x
        const [x,z]=world(leaf.x,leaf.z)
        leaf.hit=store.add(solid(offset.x+x,offset.z+z,leaf.w/2,leaf.d/2,yaw,
          offset.y+base,offset.y+base+2.84,'smooth',{noGrip:true,sweepRadius:3.1}))
      }
    },
    drawElevation(b,{i,box,tri,parent,T}){
      if(i)return true
      const y=base??b.base+.085
      for(const p of pieces){
        const [a,v]=world(p.x,p.z)
        box(a,y+(p.lo+p.hi)/2,v,p.w,p.hi-p.lo,p.d,yaw+p.a,p.color)
      }
      const point=(x,z,h)=>{const [a,v]=world(x,z);return [a,h,v]}
      for(const face of T.ShapeUtils.triangulateShape(outline.map(p=>new T.Vector2(...p)),[])){
        const [a,v,d]=face.map(n=>outline[n])
        tri(point(...a,y),point(...d,y),point(...v,y),'#8d8981')
        tri(point(...a,y+H),point(...v,y+H),point(...d,y+H),white)
      }
      if(ground)for(let x=-18;x<18;x++)for(let z=-17;z<0;z++){
        if(!plaza(x+.5,z+.5))continue
        const p=(u,v)=>point(u,v,level(u,v))
        const color=(x+z)%3?pale:'#aaa194'
        tri(p(x,z),p(x,z+1),p(x+1,z),color)
        tri(p(x+1,z),p(x,z+1),p(x+1,z+1),color)
      }
      for(const {left,right,start,end,h,color} of floors){
        const a=point(left,start,y+h(start)),b=point(right,start,y+h(start))
        const c=point(left,end,y+h(end)),d=point(right,end,y+h(end))
        tri(a,c,b,color);tri(b,c,d,color)
        // Woven border follows the rake. Break at the level cross aisle.
        if(left===hall.x&&start!==33.5)for(const k of sides)for(const u of [4.32,5.32]){
          const x=k*u
          const l=point(x,start,y+h(start)+.006),r=point(x+.035,start,y+h(start)+.006)
          const v=point(x,end,y+h(end)+.006),w=point(x+.035,end,y+h(end)+.006)
          tri(l,v,r,'#bc9164');tri(r,v,w,'#bc9164')
        }
      }
      const root=new T.Group()
      const [ax,az]=world(0,0)
      root.position.set(ax,y,az);root.rotation.y=yaw
      parent.add(root)
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,[...extended?[{x:aisle,z:22.85,w:3.3,t:27.3,bottom:-.2,top:3.92},
        {x:0,z:43.9,w:29.2,t:35.8,bottom:-1.2,top:15.62}]:[],{x:0,z:4.6,w:36,t:9.2,bottom:-.2,top:H},
        {x:0,z:-1.44,w:21,t:2.86,bottom:-.2,top:3.43}])
      const releaseHall=extended&&ground&&bindVisitSlab(ground,parent,[ax,az,c,s],
        [[-17.9,-14.6,-36.5,-9.2],[-14.6,14.6,-61.8,-26]])
      const release=ground&&bindVisitSlab(ground,parent,[ax,az,c,s],[[-18,18,-9.2,0]])
      const geo=new T.BoxGeometry()
      const retire=()=>geo.dispose()
      parent.addEventListener('removed',retire)
      const clear=new T.MeshStandardMaterial({color:0xadc6ce,transparent:true,opacity:.2,depthWrite:false,roughness:.14})
      const frame=new T.MeshStandardMaterial({color:0x697172,metalness:.45,roughness:.31})
      const glow=new T.MeshStandardMaterial({color:0xfff3db,emissive:0xffedcd,emissiveIntensity:.85})
      geo.addEventListener('dispose',function cleanup(){
        geo.removeEventListener('dispose',cleanup)
        parent.removeEventListener('removed',retire)
        rain.delete(root);release?.();releaseHall?.()
        for(const leaf of leaves)if(leaf.mesh?.parent===root)leaf.mesh=null
        clear.dispose();frame.dispose();glow.dispose()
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
        // Fit the glass between the stiles and rails on both faces.
        const inner=leaf.w-2*.044
        mesh(group,0,1.42,0,inner,2.64,.036,clear,'door-'+leaf.k).userData.glazing=
          {kind:'clear',collision:'moving',transmission:.8}
        for(const k of sides){
          mesh(group,k*(leaf.w/2-.022),1.42,0,.044,2.84,leaf.d,frame,'stile-'+leaf.k+'-'+k)
          mesh(group,0,1.42+k*1.37,0,inner,.1,leaf.d,frame,'rail-'+leaf.k+'-'+k)
        }
      }
      for(const [n,[x,h,z]] of lights.entries()){
        mesh(root,x,h,z,.17,.075,.17,glow,'downlight-'+n)
      }
      for(const [x,h,z] of [[-5.9,2.90,8.14],[5.9,2.90,8.14],[0,4.265,7.08]]){
        const lamp=new T.PointLight(0xffecd3,11,7,2)
        lamp.position.set(x,h-.06,z);root.add(lamp)
      }
      // One instance batch for the cushions, backs, standards and arm caps.
      if(extended){
        const velvet='#8a3135',shellWood='#b26d41'
        const upholstery=new T.MeshStandardMaterial({roughness:.78})
        const seats=new T.InstancedMesh(geo,upholstery,chairs.length*5)
        const M=new T.Matrix4(),tint=new T.Color()
        let n=0
        function chairPart(x,y,z,w,h,d,color){
          seats.setMatrixAt(n,M.makeScale(w,h,d).setPosition(x,y,z))
          seats.setColorAt(n++,tint.set(color))
        }
        for(const [x,z,h] of chairs){
          chairPart(x,h+.44,z,.48,.115,.44,velvet)
          chairPart(x,h+.665,z-.205,.49,.55,.075,'#743131')
          chairPart(x,h+.19,z,.15,.4,.26,iron)
          for(const k of sides)chairPart(x+k*.246,h+.53,z,.048,.22,.46,shellWood)
        }
        seats.name='Jackson Hall · Orchestra'
        root.add(seats)
        geo.addEventListener('dispose',()=>{seats.dispose();upholstery.dispose()})
        for(const [x,z] of [[0,50],[-7,35],[7,35]]){
          const lamp=new T.PointLight(0xffdfac,x===0?64:23,13,1.65)
          lamp.position.set(x,5.5,z);root.add(lamp)
        }
      }
      if(origin){
        const offsetForChairs=origin
        for(const [a,b,h] of audience){
          const [u,v]=world(a,b)
          const m=new T.Matrix4().makeRotationY(yaw)
          m.scale(new T.Vector3(.19,.4975/.52,1))
          m.setPosition(u,y+h,v)
          addBench(parent,m,offsetForChairs,{get inside(){
            const player=G.player,p=player?.pos
            if(!p||Math.abs(p.y-offsetForChairs.y-y-h)>.5)return false
            const [x,z]=local(p.x-offsetForChairs.x,p.z-offsetForChairs.z)
            if(zone(x,z)!==hall)return false
            if(player.seat?.bench)return Math.hypot(x-a,z-b)<.19
            return b>45?z>b+.25:Math.abs(x)<Math.abs(a)-.28&&z>34.4&&z<36.2
          }})
        }
        const [x,z]=world(seat[0],seat[1])
        // One seating line. Approach from the aisle to face the hall,
        // or along the glazing to look across the plaza. Only the nearer
        // face offers Sit. The room contract restores the approach on Stand.
        const offset=origin
        for(const side of sides){
          const matrix=new T.Matrix4().makeRotationY(side>0?yaw:yaw+Math.PI)
          matrix.setPosition(x,y,z)
          addBench(parent,matrix,offset,{get inside(){
            const player=G.player,p=player?.pos
            if(!p||Math.abs(p.y-offset.y-y)>.65)return false
            const [u,v]=local(p.x-offset.x,p.z-offset.z)
            if(!inside(outline,u,v))return false
            // Once seated both face centres coincide. Keep the chosen yaw
            // when the tile remounts and the shared bench registry rebinds.
            if(player.seat?.bench)return side*Math.cos(player.seat.yaw-yaw)>0
            return side===(v<seat[1]?-1:1)
          }})
        }
      }
      return true
    }}
}
