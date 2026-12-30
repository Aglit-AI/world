// Basilica di Santa Maria in Trastevere, Q1137391. Checked 2026-12-28.
// OSM contributors, OpenFreeMap 20261220_080001_pt z14/8759/6088:
// way 51368975, gate nodes 2737611207, 13048434855/6, fountain water
// 122057376 and octagonal island in piazza path 27362703.
// map-ref: Q1137391-PT, Churches of Rome PlanLegend p1 items 1–5, 25–26.
// https://www.churches-of-rome.info/CoR_Info/SMT%20009/PlanLegend.pdf
// https://www.churches-of-rome.info/CoR_Info/SMT%20009/009-Santa%20Maria%20in%20Trastevere.pdf
// Secondary plan, undated. No official measured sheet or Street View verified.
// https://www.turismoroma.it/en/places/basilica-santa-maria-trastevere
// https://www.sovraintendenzaroma.it/node/2659
// Photos: facade, nave looking west, April 2025 restored fountain.
// https://deutsche-roemerin.com/storage/1ff57f8a-3beb-425e-80ab-8aa4bfd9945b_1646331923.jpeg
// https://static.wixstatic.com/media/acfb09_14543b79ee4945df9d836d864a43c1e0~mv2_d_3013_3786_s_4_2.jpg/v1/fill/w_980%2Ch_1231%2Cal_c%2Cq_85%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/acfb09_14543b79ee4945df9d836d864a43c1e0~mv2_d_3013_3786_s_4_2.jpg
// https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Santa_Maria_in_Trastevere_1_%2815767848396%29.jpg/1920px-Santa_Maria_in_Trastevere_1_%2815767848396%29.jpg
// https://www.repstatic.it/video/photo/2025/04/28/1104828/1104828-thumb-onepodcast-800-181731681-fe46f6ce-395e-4b15-888e-f2daa0fa475c.jpg
// High confidence in five arches, four portico columns, three portals,
// 21 nave shafts, campanile lobby, Cosmatesque axis, altar and apse.
// Estimated depths, heights, portal motion, furniture, stairs at fountain,
// and decorative studies. Daytime visit. No claim of side chapel, sacristy,
// sanctuary or tower access. Side shrines are shallow closed elevations.
import {ShapeUtils,Vector2} from 'three'
import {G} from '../../core.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='Q1137391',name='Basilica di Santa Maria in Trastevere'
const ivory='#ead9b9',ash='#aaa197',gold='#d7a34a',iron='#3e403e',stone='#d3bfa2'
const red='#914435',blue='#283c52',jade='#375c50',oak='#633e2b',brick='#b47b57'
const sides=[-1,1],pi=Math.PI,porch=7.5,rise=.11
const free=h=>!(h.protected||h.authored||h.campusArt||h.model||h.profile||h.part||h.lift||h.tiered||h.residence)
export function apply(data,frame,key,i,j){
  if(i!==8759||j!==6088)return
  const [X,Z]=frame.position(41.88943,12.4698)
  const port=[[-.53,9.63],[-.09,-13.93],[11.91,-13.49],[10.58,9.63]]
  const anchors=[port[2],port[3],port[0],[-4.53,-13.93],[-56.55,18.96],[-60.99,-20.16]]
  const near=([x,z],[u,v])=>Math.hypot(x-X-u,z-Z-v)<1.2
  const overlaps=[],owners=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(!r||Math.hypot(h.x-X,h.z-Z)>85)continue
    if(anchors.every(p=>r.some(q=>near(q,p))))owners.push(h)
    // A separate eight-metre solid represents precisely the covered
    // forehall. Require the entire cyclic footprint, never just its centre.
    if(h.rim.length===1&&r.length===4&&r.some((_,n)=>sides.some(k=>
      port.every((p,m)=>near(r[(n+k*m+4)%4],p)))))overlaps.push([cell,h])
  }
  if(owners.length!==1||!free(owners[0])||overlaps.some(([,h])=>!free(h)))return
  const h=owners[0],ring=h.rim[0],n=ring.findIndex(q=>near(q,port[2])),m=ring.findIndex(q=>near(q,port[3]))
  const edge=(n+1)%ring.length===m?n:(m+1)%ring.length===n?m:-1
  if(edge<0)return
  const [a,b]=ring[n],[u,v]=ring[m],len=Math.hypot(a-u,b-v)
  const c=(a-u)/len,s=(v-b)/len,angle=Math.atan2(s,c)
  const ox=a-10.25*c,oz=b+10.25*s
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const rings=h.rim.map(r=>r.map(p=>local(...p)))
  const art=church(world,local,angle,rings,edge,local(X+41.25,Z-10.4))
  for(const [cell,part] of overlaps)cell.houses.splice(cell.houses.indexOf(part),1)
  Object.assign(h,handmade,{name,anchor:art.door,campusArt:art,shape:'flat',pitched:false,
    height:9.52,levels:1,colour:stone,tile:'#ab704f',unknown:false})
  if(data.mask){
    // The octagonal stair and contained water replace only this fountain’s
    // ground-level lake fill. Match all four mapped bounds in this tile.
    data.mask.water=data.mask.water.filter(w=>!(Math.abs(w.left-X-37.7)<.65&&
      Math.abs(w.right-X-44.81)<.65&&Math.abs(w.top-Z+13.49)<.65&&Math.abs(w.bottom-Z+6.82)<.65))
    const prior=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(x,z)||prior?.(x,z)
  }
}

function church(world,local,angle,rings,edge,[fx,fz]){
  const [ox,oz]=world(0,0)
  const door={x:ox,z:oz,normal:angle,length:3.2,primary:true}
  // +z faces the square, +x toward the tower. The fountain is off-axis
  // on the right. Door centres are measured in the same frame as the pews.
  const portals=[[-8.6,2.32,3.8],[0,3.14,5.3],[8.16,2.32,3.8]]
  const parts=[],hits=[],seats=[],lamps=[],rooms=[],doors=[],features=[]
  const plan={id:'PT',floorLabel:'PT',revision:2,building:id,y:0,estimated:true,partial:true,
    trainingEligible:false,source:'https://www.churches-of-rome.info/CoR_Info/SMT%20009/PlanLegend.pdf',rooms,doors,
    features,footprints:[],windows:[],furniture:[]}
  const plans=[plan]
  function room(key,label,l,r,start,end){
    rooms.push({id:key,name:label,x:l,z:-end,w:r-l,d:end-start,kind:'hall'})
  }
  room('nave','Navata centrale',-5.8,5.8,porch,42)
  room('left','Navata sinistra',-11.3,-5.8,porch,42)
  room('tower','Ingresso del campanile',5.8,10,porch,13.5)
  room('right','Navata destra',5.8,11.3,13.5,42)
  room('cross','Transetto',-11.3,11.3,42,47.2)
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d+.0001)
  function box(x,y,z,w,h,d,col,solid=false,yaw=0,roll=0,kind='box'){
    const p={x,y,z,w,h,d,col,yaw,roll,kind}
    parts.push(p)
    if(solid)hits.push(p)
    return p
  }
  const round=(x,y,z,w,h,d,col,hit=false)=>box(x,y,z,w,h,d,col,hit,0,0,'round')
  const wall=(x,z,w,d,h,col)=>box(x,h/2,z,w,h,d,col,true)
  const pane=(x,y,z,w,h,d)=>box(x,y,z,w,h,d,'#abc4ce',false,0,0,'glass')
  function lamp(x,y,z){
    lamps.push([x,y,z])
    box(x,y,z,.27,.44,.27,'#ffe6ac',false,0,0,'lamp')
    for(const k of sides)round(x,y+k*.24,z,.43,.055,.43,iron)
  }
  function arch(x,z,w,y,h,d,col){
    for(let j=0;j<18;j++){
      const a=(j+.5)*pi/18,t=x+w*.5*Math.cos(a),b=y+w*.5*Math.sin(a)
      box(t,b,z,w*.092,.23,d+.08,ivory,false,0,a-pi/2)
      const u=(j+.5)/18-.5,base=y+w*Math.sqrt(.25-u*u)
      box(x+u*w,(base+h)/2,z,w/18,h-base,d,col,true)
    }
  }
  // Centre and outer bays are open. Fixed grilles only across the two
  // intermediate bays. No continuous collision sheet across the gate.
  // The porch posts, grilles, soffit and portal returns form a single
  // pedestrian passage. Keep their solids distinct from the nave walls.
  const firstPorchHit=hits.length
  const pitch=4.32
  for(let i=-2;i<=2;i++){
    const x=i*pitch
    arch(x,-.34,3.48,4.02,6.35,.66,stone)
    if(Math.abs(i)===1){
      for(let j=-8;j<=8;j++)box(x+j*.2,2,-.19,.04,4,.04,iron)
      for(const h of [.3,1.6,3.97])box(x,h,-.19,3.5,.078,.08,iron)
      hits.push({x,y:2,z:-.19,w:3.48,h:4,d:.09,yaw:0})
    }
    for(let j=-7;j<=7;j++){
      const h=1.68*Math.sqrt(1-(j/8)**2)
      box(x+j*.205,4+h/2,-.2,.035,h,.04,iron)
    }
  }
  for(const i of [-1.5,-.5,.5,1.5]){
    const x=i*pitch
    wall(x,-.57,.84,.68,6.37,ivory)
    round(x,3,.02,.66,5.5,.66,'#797b76',true)
    for(const y of [.33,5.72,6.04])box(x,y,.02,.92,.34,.92,stone,y<1)
    round(x,8.48,-.4,.69,1.68,.65,ivory)
    round(x,9.48,-.4,.43,.48,.42,stone)
    for(const k of sides)box(x+.34*k,8.77,-.4,.17,.76,.22,ivory,false,0,k*.26)
  }
  const left=Math.min(...[rings[0][edge],rings[0][(edge+1)%rings[0].length]].map(p=>p[0]))
  wall((left-10.38)/2,-.4,-10.38-left,.8,6.4,stone)
  wall(10.2,-.45,.52,.85,6.4,stone)
  box(-1.29,6.97,-3.74,23.14,1.32,7.52,ivory,true)
  for(const y of [6.4,7.64])box(-1.29,y,-.12,23.1,.21,.71,stone)
  for(let i=-19;i<=19;i++)round(i*.34,8.02,-.38,.13,.62,.13,ivory)
  box(0,8.4,-.38,13.55,.21,.49,ivory)
  // Spolia and hanging lamps along the loggia.
  for(const k of sides){
    wall(k<0?-12.38:9.96,-3.95,.34,6.86,6.34,stone)
    for(let n=0;n<6;n++)box(k<0?-12.11:9.69,2.4,-1.62-n*.86,.16,1.72,.69,n%2?ivory:ash)
    box(k*4.4,5.38,-3.5,.04,1.93,.04,iron)
    lamp(k*4.4,4.38,-3.5)
  }
  let end=-12.54
  for(const [x,w,h] of portals){
    const a=x-w/2
    wall((end+a)/2,-porch,a-end,.54,9.39,stone)
    box(x,(h+9.39)/2,-porch,w,9.39-h,.54,stone,true)
    box(x,h+.27,-porch+.34,w+.84,.27,.37,ivory)
    for(const k of sides)box(x+k*(w/2+.11),h/2,-porch+.3,.22,h,.27,ivory)
    doors.push([x,-porch,w-.10,0])
    features.push({id:id+'-exit-'+x,name:'Piazza di Santa Maria in Trastevere',
      kind:'exit',outdoors:true,publicEntry:x===0,x,z:-porch,to:[]})
    end=x+w/2
  }
  wall((end+10)/2,-porch,10-end,.54,9.39,stone)
  // QA 136fd4775d: a return through the outer bays acquired a wall
  // grip. The plinths and shafts are stacked up to the portico roof.
  // Exclude both the initial touch and the top of the stack from survey.
  for(let i=firstPorchHit;i<hits.length;i++)hits[i].noGrip=true
  // Campanile lobby and its real internal passage to the right aisle.
  // PlanLegend 25/26 and the accompanying guide p13 (URLs above).
  // The nave sees the brass oil cupboard, the lobby the carved screens
  // and wooden crucifix. Returns, colours and relief depths estimated.
  // Begin at the inner face of the portal wall.
  wall(5.8,-10.635,.35,5.73,9.41,stone).noGrip=true
  const oilZ=-10.62
  {
    box(5.535,1.62,oilZ,.18,1.5,1.16,ivory,true).noGrip=true
    for(const k of sides){
      round(5.39,1.62,oilZ+k*.44,.116,1.26,.116,ivory)
      for(const y of [1.04,2.2])box(5.39,y,oilZ+k*.44,.18,.1,.17,gold)
      box(5.394,2.47,oilZ+k*.31,.23,.088,.62,ivory)
    }
    for(const h of [.88,2.36])box(5.4,h,oilZ,.23,.132,1.37,stone,true).noGrip=true
    box(5.427,1.62,oilZ,.046,.87,.63,iron)
    box(5.394,1.62,oilZ,.024,.79,.56,gold)
    round(5.364,1.62,oilZ,.052,.24,.052,oak)
    box(5.47,2.78,oilZ,.12,.82,.072,gold)
    box(5.47,2.94,oilZ,.12,.072,.49,gold)
  }
  features.push({id:id+'-oil',kind:'info',name:'Olea Sancta',x:4.42,z:oilZ,to:[]})
  for(const z of [-9.46,-10.85,-12.24]){
    box(6.055,1.16,z,.16,1.54,1.26,ivory,true).noGrip=true
    for(let j=0;j<8;j++){
      const a=j*pi/4
      box(6.148,1.16+.42*Math.cos(a),z+.42*Math.sin(a),.036,.29,.144,stone)
    }
    box(6.15,1.16,z,.04,.51,.084,ash)
    box(6.15,1.16,z,.04,.084,.43,ash)
  }
  box(9.77,2.7,-11.3,.16,3.64,.19,oak,true).noGrip=true
  box(9.77,3.51,-11.3,.16,.19,2.16,oak)
  box(9.62,2.93,-11.3,.18,1.09,.31,stone)
  box(9.62,3.45,-11.3,.14,.13,1.72,stone)
  box(9.62,3.69,-11.3,.24,.32,.24,ivory,false,0,0,'orb')
  for(const k of sides)box(9.655,1.54,-11.3+k*.46,.07,.42,.62,ivory)
  features.push({id:id+'-cross',kind:'info',name:'Crocifisso',x:8.23,z:-11.3,to:[]})
  wall(10,-10.635,.3,5.73,9.41,stone).noGrip=true
  for(const x of [6.32,9.48])wall(x,-13.5,1.04,.34,9.41,stone).noGrip=true
  doors.push([7.9,-13.5,2.12,0])
  // Cosmatesque discs, paired timber benches, granite spolia and clerestory.
  const porchSlab=box(-1.18,-.13,-porch/2,22.72,.26,porch,ash)
  for(const r of rooms)box(r.x+r.w/2,-.13,r.z+r.d/2,r.w,.26,r.d,ivory)
  for(let j=0;j<13;j++){
    const z=-9.2-2.84*j
    round(0,.012,z,2.19,.022,2.19,j%2?jade:red)
    round(0,.025,z,1.87,.012,1.87,ivory)
    round(0,.035,z,1.27,.012,1.27,j%2?red:jade)
    for(let i=0;i<16;i++){
      const a=i*pi/8
      box(.78*Math.cos(a),.035,z+.78*Math.sin(a),.15,.012,.15,ash,false,-a)
    }
  }
  for(const k of sides){
    const x=5.8*k
    for(let j=k>0?1:0;j<11;j++){
      const z=-10.68-j*2.86
      round(x,4.0325,z,.82,7.265,.82,[ash,'#92847c','#777471'][j%3],true).noGrip=true
      box(x,.2,z,1.03,.4,1.03,stone,true).noGrip=true
      // Trabeated spolia, guide p5. Order and distribution are studies.
      round(x,7.73,z,.94,.13,.94,ivory)
      round(x,8.02,z,.99,.45,.99,stone)
      box(x,8.39,z,1.16,.28,1.16,ivory)
      if(j%3===0)for(const t of sides){
        box(x-k*.46,8.08,z+t*.38,.3,.34,.34,ivory,false,0,0,'orb')
        box(x-k*.594,8.08,z+t*.38,.058,.155,.155,ash,false,0,0,'orb')
      }
      else for(let n=0;n<9;n++){
        const a=n*pi*2/9
        box(x+.473*Math.sin(a),8,z+.473*Math.cos(a),.13,.41,.123,ivory,false,a,.25,'orb')
      }
    }
    for(let n=0;n<19;n++)if(n!==9){
      const z=-12.5-n*1.44,a=3.19*k
      seats.push([a,z])
      box(a,.465,z,3.46,.11,.52,oak)
      box(a,.72,z+.21,3.46,.43,.09,oak)
      for(const j of sides)box(a+1.42*j,.24,z,.14,.48,.39,oak)
      hits.push({x:a,y:.47,z,w:3.46,h:.94,d:.52,yaw:0,noGrip:true})
    }
    wall(k*11.3,k>0?-30.35:-27.35,.4,k>0?33.7:39.7,9.4,stone)
    for(let j=0;j<6;j++){
      const z=-16.9-j*4.85
      box(10.96*k,3.37,z,.24,4.8,3.62,red)
      box(10.8*k,3.45,z,.13,4.35,3.21,blue)
      for(const t of sides)round(10.6*k,3.07,z+t*1.59,.28,5.62,.28,ivory,true)
      wall(10.59*k,z,1.04,2.49,1.05,ivory)
      box(10.69*k,3.1,z,.14,2.85,.84,gold)
      box(10.65*k,4,z,.14,.28,1.77,gold)
    }
    box(x,9.49,-30.75,.72,1.92,46.5,ivory,true)
    for(let n=0;n<10;n++){
      const z=-9.825-n*4.65
      for(const t of sides)box(x,12.53,z+t*1.69,.46,4.16,1.27,stone)
      pane(x,12.53,z,.045,4.16,2.11)
      box(x,12.53,z,.094,4.16,.08,iron)
      for(const h of [11.52,13.6])box(x,h,z,.1,.08,2.12,iron)
      box(x,15.89,z,.5,2.56,4.65,brick)
      box(x-k*.28,15.87,z,.095,2.29,4.21,blue)
      for(const t of sides)box(x-k*.35,15.89,z+1.04*t,.08,1.93,.76,gold)
    }
    box(k*3.01,18.37,-30.75,6.54,.29,47.5,brick,false,0,-k*.32)
  }
  box(0,17.21,-30.75,11.84,.23,46.5,blue,true)
  for(let j=0;j<18;j++){
    const z=-8.8-j*2.58
    box(0,16.95,z+1.23,11.65,.25,.2,gold)
    for(let i=-2;i<=2;i++){
      const x=i*2.29
      box(x,16.98,z,1.48,.17,1.48,gold,false,pi/4)
      box(x,16.86,z,1.12,.1,1.12,red,false,pi/4)
      round(x,16.77,z,.75,.26,.75,gold)
    }
  }
  for(let i=-2;i<=2;i++)box(i*2.29,16.89,-30.75,.2,.21,46.5,gold)
  // Mosaic fascia, three pierced windows and a shallow gable.
  for(let j=-1;j<=1;j++){
    const x=j*3.89
    for(const k of sides)box(x+1.33*k,11.29,-7.52,1.23,3.8,.49,brick)
    pane(x,11.29,-7.52,1.43,3.8,.06)
    for(const y of [10.3,11.3,12.3])box(x,y,-7.52,1.44,.06,.09,iron)
    box(x,11.29,-7.52,.085,3.8,.09,iron)
  }
  box(0,15.22,-7.52,11.72,4.1,.53,brick)
  box(0,14.62,-7.2,11.68,2.56,.14,gold)
  for(let j=-5;j<=5;j++){
    const x=j*1.01
    box(x,14.28,-7.09,.69,1.52,.15,j%2?blue:red)
    round(x,15.32,-7.05,.51,.58,.32,ivory)
  }
  for(let j=-16;j<=16;j++){
    const h=2.03*(1-Math.abs(j)/17)
    box(j*.36,17.21+h/2,-7.52,.36,h,.51,stone)
  }
  // Clock tower above the northeast entrance lobby.
  box(8.49,17.23,-11.43,5.51,15.72,5.46,brick)
  for(const y of [14,19.4,22.4,25.1])box(8.49,y,-11.43,5.93,.29,5.94,stone)
  for(const y of [20.67,23.83])for(const j of [-1,0,1]){
    box(8.49+1.3*j,y,-8.65,.71,1.99,.14,iron)
    box(11.3,y,-11.43+1.3*j,.14,1.99,.71,iron)
  }
  for(let i=0;i<24;i++){
    const t=i*pi/12
    box(8.49+1.94*Math.cos(t),16.67+1.94*Math.sin(t),-8.62,.55,.27,.24,ivory,false,0,t+pi/2)
  }
  box(8.49,17.4,-8.46,.12,1.52,.1,iron)
  box(8.04,16.67,-8.46,.98,.13,.11,iron)
  // Sanctuary seen across a permanent low boundary, no public path through it.
  wall(0,-47.2,22.6,.2,.91,oak)
  box(0,.18,-51.1,22.6,.36,7.6,stone)
  box(0,8.78,-54,11.8,17.5,.51,gold)
  for(let i=-5;i<=5;i++){
    box(i,6.06,-53.54,.85,5,.4,i%2?red:blue)
    round(i,9.1,-53.54,.88,1.05,.42,ivory)
  }
  for(const k of sides)for(const z of [-48.1,-51.8]){
    round(k*2.35,4,z,.38,7.36,.38,ash)
    round(k*4.05,1.76,z,.11,3.52,.11,iron)
    lamp(k*4.05,3.62,z)
  }
  box(0,7.75,-49.95,5.6,.71,4.86,ivory)
  box(0,8.33,-49.95,4.9,.47,4.22,gold)
  box(0,1.01,-49.95,3.8,1.32,1.76,ivory)
  // Close the rear of the side volumes behind the raised sanctuary.
  for(const k of sides){
    wall(k*11.3,-50.6,.4,6.8,9.4,stone)
    wall(k*8.48,-54,5.66,.38,9.4,brick)
  }
  // Piazza plant pots flanking the approach. Keep the full central lane.
  const pots=[[-3.58,2.96],[3.58,2.96]]
  const leaves=portals.flatMap(([x,w,h])=>sides.map(k=>({x,w:w/2,h,k,t:0})))
  function pose(leaf,t){
    const {x,w,k,h}=leaf,yaw=-k*pi*t/2
    return {x:x+k*w*(1-.5*Math.cos(yaw)),z:-porch-.36+k*w*.5*Math.sin(yaw),
      y:h/2,w,h,d:.1,yaw}
  }
  function move(leaf){
    const p=pose(leaf,leaf.t)
    leaf.p=p
    if(obstacles)obstacles[solidRows.length+leaves.indexOf(leaf)]=bounds(p)
    if(leaf.mesh){
      leaf.mesh.position.set(p.x,0,p.z)
      leaf.mesh.rotation.y=p.yaw
    }
    if(leaf.hit){
      const [a,b]=world(p.x,p.z)
      Object.assign(leaf.hit,{x:origin.x+a,z:origin.z+b,c:Math.cos(angle+p.yaw),s:Math.sin(angle+p.yaw)})
    }
  }
  let floor,origin,terrain,last=0,obstacles
  function bounds(p){
    const c=Math.abs(Math.cos(p.yaw||0)),s=Math.abs(Math.sin(p.yaw||0))
    return [p.x,p.y-p.h/2,p.z,c*p.w+s*p.d,p.h,c*p.d+s*p.w]
  }
  function reviewObstacles(){
    return leaves.every(l=>l.hit&&l.mesh)?openRows.map(bounds):obstacles
  }
  function update(){
    if(!origin||!G.player?.pos)return
    const now=performance.now()
    if(now-last<5)return
    const p=G.player.pos,[x,z]=local(p.x-origin.x,p.z-origin.z)
    const rate=Math.min(.1,(now-last)/1000)*3.6
    last=now
    for(const leaf of leaves){
      const target=Math.abs(x-leaf.x)<3&&Math.abs(z+porch)<5.3&&Math.abs(p.y-origin.y-floor)<2.8?1:0
      if(target===leaf.t)continue
      leaf.t+=Math.max(-rate,Math.min(rate,target-leaf.t))
      move(leaf)
    }
  }
  const solidRows=hits.filter(p=>p.y-p.h/2<1.85&&p.y+p.h/2>.13)
  const openRows=solidRows.concat(leaves.map(l=>{
    const p=pose(l,1)
    return {...p,w:p.d,d:p.w,yaw:0}
  }))
  for(const p of openRows)for(const r of rooms){
    const l=Math.max(r.x,p.x-p.w/2),u=Math.min(r.x+r.w,p.x+p.w/2)
    const a=Math.max(r.z,p.z-p.d/2),b=Math.min(r.z+r.d,p.z+p.d/2)
    if(l<u&&a<b)plan.footprints.push({kind:p.h>1.8?'partition':'furniture',points:[[l,a],[u,a],[u,b],[l,b]]})
  }
  const oct=(x,z)=>{
    const a=Math.abs(x-fx),b=Math.abs(z-fz)
    return Math.max(a,b,(a+b)*Math.SQRT1_2)
  }
  let fountainBase
  const ringsOut=[6,5.54,5.08,4.62,4.16]
  const stairY=i=>fountainBase+(i+1)*.156
  const grade=(x,z)=>z<=0?floor:floor+(terrain(...world(x,z))+.012-floor)*Math.min(1,z/6)
  function hit(p,x,z){
    const a=x-p.x,b=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    return Math.abs(c*a-s*b)<p.w/2&&Math.abs(s*a+c*b)<p.d/2
  }
  const porchAt=(x,z)=>x>=-12.38&&x<=9.96&&z>=-porch&&z<=0
  for(const leaf of leaves)leaf.p=pose(leaf,0)
  const art={id,door,entryId:id+'-exit-0',approach:12,plans,tickEntry:update,
    wall(){},streetEdges:new Set([edge]),splitContact:i=>i===edge,
    components:[{id:'clerestory',glass:true,lightSource:false},...lamps.map((position,n)=>({
      id:'lamp'+n,glass:false,lightSource:true,light:{position,kind:'lamp',floorId:'PT',groupId:id,
        color:'#ffda95',control:'dusk'}}))],
    paved(p,q){
      const [x,z]=local(p,q)
      return !!locate(x,z)||porchAt(x,z)||(z>=0&&z<=6&&Math.abs(x)<10)||oct(x,z)<=6
    },
    blockedAt(p,q){
      const [x,z]=local(p,q)
      if(z>37||z< -72||Math.abs(x)>28)return false
      if(oct(x,z)<3.78||pots.some(([a,b])=>Math.hypot(x-a,z-b)<.51))return true
      if(z>.8)return false
      update()
      if(solidRows.some(r=>hit(r,x,z))||leaves.some(r=>hit(r.p,x,z)))return true
      if(locate(x,z)||porchAt(x,z))return false
      const inside=r=>{
        let yes=false
        for(let i=0,j=r.length-1;i<r.length;j=i++){
          const [a,b]=r[i],[u,v]=r[j]
          if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes
        }
        return yes
      }
      return inside(rings[0])&&!rings.slice(1).some(inside)
    },
    walkAt(p,q){
      if(floor==null)return
      const [x,z]=local(p,q)
      if(z>37||z< -48||Math.abs(x)>16)return
      const distance=oct(x,z)
      if(distance<=6){
        if(distance<3.78)return
        return stairY(ringsOut.findLastIndex(r=>distance<=r))
      }
      if(z>0&&z<=6&&Math.abs(x)<=10)return grade(x,z)
      update()
      if(locate(x,z)||porchAt(x,z))return floor
    },
    mapAt(p,q,y){
      if(floor==null)return
      const [x,z]=local(p,q),r=locate(x,z)
      const feet=y+terrain(ox,oz)-floor
      if(!r||z> -porch-.24||feet<-.7||feet>4.6)return
      return {name,room:r.name,plans,id:'PT',x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    roof(host,cap,{tri}){
      // Keep the mapped side roofs and voids, cutting only the raised nave.
      const hole=[[-5.8,-7.5],[5.8,-7.5],[5.8,-54],[-5.8,-54]]
      const loops=[...rings,hole].map(r=>r.map(([x,z])=>new Vector2(x,z)))
      const faces=ShapeUtils.triangulateShape(loops[0],loops.slice(1)),points=loops.flat()
      host.faces.length=0
      for(const face of faces){
        const [a,b,c]=face.map(i=>{
          const [x,z]=world(points[i].x,points[i].y)
          return [x,cap,z]
        })
        tri(a,c,b,'#a5694b',true)
      }
      return {clipped:true,height(p,q){
        const [x,z]=local(p,q)
        if(Math.abs(x-8.49)<2.76&&Math.abs(z+11.43)<2.74)return cap-9.41+25.25
        if(Math.abs(x)<5.8&&z< -7.5&&z> -54)return cap-9.41+19.5-.33*Math.abs(x)
        return cap
      }}
    },
    interior(host,{ground,offset,solid,store}){
      terrain=ground;origin=offset;floor=host.base+rise
      fountainBase=ground(...world(fx,fz-6))
      host.doors.push({...door,y:floor})
      obstacles=undefined
      if(!store)return
      const contact=(x,z,w,d,lo,hi,yaw=0,type='wall',extra)=>{
        const [u,v]=world(x,z)
        return store.add(solid(offset.x+u,offset.z+v,w/2,d/2,angle+yaw,
          offset.y+lo,offset.y+hi,type,extra))
      }
      for(const p of hits)contact(p.x,p.z,p.w,p.d,floor+p.y-p.h/2,floor+p.y+p.h/2,
        p.yaw,p.noGrip?'smooth':'wall',p.noGrip?{noGrip:true}:undefined)
      // The outdoor portico already has walkAt support. Give the solid
      // query the same thin floor without adding an indoor map region.
      contact(porchSlab.x,porchSlab.z,porchSlab.w,porchSlab.d,
        floor-porchSlab.h,floor,0,'roof',{noGrip:true})
      for(const r of rooms)contact(r.x+r.w/2,r.z+r.d/2,r.w,r.d,floor-.26,floor,0,'roof')
      for(const l of leaves){
        const p=l.p=pose(l,l.t)
        l.hit=contact(p.x,p.z,p.w,p.d,floor,floor+p.h,p.yaw,'smooth',{sweepRadius:1.8,noGrip:true})
      }
      obstacles=solidRows.map(bounds).concat(leaves.map(l=>bounds(l.p)))
      for(const [x,z] of pots)contact(x,z,1.02,1.02,grade(x,z),grade(x,z)+.75)
      // Match each level to the apothem of the rendered stair.
      for(const [i,r] of ringsOut.entries()){
        const [x,z]=world(fx,fz)
        const footprint=(p,q)=>oct(...local(p-offset.x,q-offset.z))<=r
        store.add(solid(offset.x+x,offset.z+z,1.1*r,1.1*r,0,offset.y+fountainBase-.6,
          offset.y+stairY(i),'roof',{footprint,noGrip:true,stair:true}))
      }
      for(let j=0;j<8;j++){
        const a=j*pi/4
        contact(fx+3.58*Math.sin(a),fz+3.58*Math.cos(a),3.12,.4,stairY(4),stairY(4)+1.17,a)
      }
    },
    drawElevation(host,{i,T,parent,tri}){
      if(i!==edge)return false
      const base=floor??host.base+rise,rows=parts.slice()
      const root=new T.Group()
      root.position.set(ox,base,oz);root.rotation.y=angle;parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      const cover=(l,r,a,b,top)=>({x:(l+r)/2,z:(a+b)/2,w:r-l,t:b-a,bottom:-.26,top})
      covers.set(root,[cover(-5.8,5.8,-54,-porch,17.1),
        cover(-11.3,-5.8,-54,-porch,9.41),cover(5.8,11.3,-54,-porch,9.41),
        cover(-12.38,9.96,-porch,0,6.31)])
      const owned=[]
      function add(kind,x,y,z,w,h,d,col,yaw=0,roll=0){
        rows.push({kind,x,y,z,w,h,d,col,yaw,roll})
      }
      if(terrain){
        // Blend the existing cobbles into a level portico, no vertical lip.
        function at(x,z){
          const [u,v]=world(x,z)
          return [u,grade(x,z),v]
        }
        for(let x=-10;x<10;x++)for(let j=0;j<12;j++){
          const z=j*.5,a=at(x,z),b=at(x+1,z),c=at(x+1,z+.5),d=at(x,z+.5)
          const col=(x+j)%2?'#8a8279':'#878078'
          tri(a,c,b,col);tri(a,d,c,col)
        }
        for(const [x,z] of pots){
          const y=grade(x,z)-base
          add('round',x,y+.36,z,1.02,.72,1.02,stone)
          add('round',x,y+1.12,z,.09,.98,.09,oak)
          add('orb',x,y+1.83,z,1.26,1.34,1.26,'#456548')
        }
        const ring=(r,h,y,col)=>add('oct',fx,y-h/2,fz,2*r/Math.cos(pi/8),h,2*r/Math.cos(pi/8),col,pi/8)
        for(const [j,r] of ringsOut.entries())ring(r,j?.156:.76,stairY(j)-base,ivory)
        const y=stairY(4)-base
        ring(3.77,.94,y+.94,'#696866')
        ring(3.85,.18,y+1.12,ash)
        ring(3.49,.046,y+1.15,'#649994')
        for(const [h,w,t] of [[1.34,1.62,.38],[2.03,.86,1.12],[2.72,1.38,.27],
          [3.05,2.21,.43],[3.32,2.53,.14]])add('round',fx,y+h,fz,w,t,w,'#706e69')
        for(let j=0;j<4;j++){
          const a=j*pi/2,dx=Math.sin(a),dz=Math.cos(a)
          for(let k=-3;k<=3;k++){
            const x=fx+dx*3.42+dz*k*.19,z=fz+dz*3.42-dx*k*.19
            add('orb',x,y+1.55,z,.29,1.24-.1*Math.abs(k),.49,ash,a,-k*.17)
          }
          add('round',fx+dx*1.17,y+2.19,fz+dz*1.17,.046,2.04,.046,'#90b2bb')
        }
      }
      for(const kind of ['box','round','oct','orb','glass','lamp']){
        const batch=rows.filter(p=>p.kind===kind)
        const glass=kind==='glass',lit=kind==='lamp'
        const mat=glass?new T.MeshPhongMaterial({transparent:true,opacity:.36,depthWrite:false}):
          lit?new T.MeshBasicMaterial():new T.MeshLambertMaterial()
        const geo=kind==='orb'?new T.SphereGeometry(.5,10,7):
          kind==='round'||kind==='oct'?new T.CylinderGeometry(.5,.5,1,kind==='oct'?8:20):new T.BoxGeometry()
        if(kind==='box'||kind==='round'){
          mat.onBeforeCompile=shader=>{
            shader.vertexShader='varying vec3 basilica;\n'+shader.vertexShader.replace('#include <begin_vertex>',
              '#include <begin_vertex>\nbasilica=(instanceMatrix*vec4(position,1.)).xyz;')
            shader.fragmentShader='varying vec3 basilica;\n'+shader.fragmentShader.replace('#include <color_fragment>',
              `#include <color_fragment>
              vec3 p=basilica;
              float vein=sin(p.z*8.+p.x*5.+.21*sin(p.y*14.));
              diffuseColor.rgb*=1.+.028*vein+.017*cos(dot(p,vec3(53.,29.,41.)));
              if(abs(p.y)<.004){
                vec2 tile=p.xz*1.5;
                vec2 joint=abs(fract(tile)-.5);
                vec2 cover=smoothstep(vec2(.003),vec2(.012)+fwidth(tile),joint);
                diffuseColor.rgb*=.82+.18*min(cover.x,cover.y);
              }`)
          }
        }
        const mesh=new T.InstancedMesh(geo,mat,batch.length),o=new T.Object3D()
        batch.forEach((p,n)=>{
          o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.yaw,p.roll)
          o.scale.set(p.w,p.h,p.d);o.updateMatrix()
          mesh.setMatrixAt(n,o.matrix);mesh.setColorAt(n,new T.Color(p.col))
        })
        mesh.userData.glass=glass;mesh.userData.lightSource=lit
        if(glass)mesh.onBeforeRender=update
        owned.push(mesh,geo,mat)
        root.add(mesh)
      }
      for(const leaf of leaves){
        const g=leaf.mesh=new T.Group()
        root.add(g);move(leaf)
        const geometry=new T.BoxGeometry(),wood=new T.MeshStandardMaterial({color:oak})
        const trim=new T.MeshStandardMaterial({color:'#ac834a'})
        for(let j=0;j<5;j++){
          const m=new T.Mesh(geometry,j?trim:wood)
          m.position.y=j?leaf.h*j/5:leaf.h/2
          m.scale.set(leaf.w,j?.065:leaf.h,j?.098:.08)
          g.add(m)
        }
        owned.push(geometry,wood,trim)
      }
      for(const [i,p] of lamps.entries()){
        if(i===3||i===5)continue
        const light=new T.PointLight(0xffda98,21,10,2)
        light.position.set(...p);root.add(light)
      }
      // Pitch 1.44 minus .52 leaves .92. With a .40 radius, approach
      // from the nave at z = row-.72, then stand in that same aisle.
      let attached=false
      function registerPews(){
        if(attached||!origin)return
        attached=true
        for(const [x,z] of seats){
          const [u,v]=world(x,z)
          addBench(parent,new T.Matrix4().makeRotationY(angle+pi).scale(new T.Vector3(3.46/2.78,1,1))
            .setPosition(u,base,v),origin,{get inside(){
              const p=G.player?.pos
              if(!p||Math.abs(p.y-origin.y-base)>.64)return false
              const [a,b]=local(p.x-origin.x,p.z-origin.z)
              if(locate(a,b)?.id!=='nave'||Math.abs(a-x)>1.73)return false
              return (G.player.seat?.bench&&Math.abs(z-b)<.1)||(z-b>=.65&&z-b<=.79)
            }})
        }
      }
      parent.addEventListener('added',registerPews)
      registerPews()
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        parent.removeEventListener('added',registerPews)
        covers.delete(root)
        for(const l of leaves)if(l.mesh?.parent===root)l.mesh=null
        for(const resource of owned)resource.dispose()
      })
      return true
    }}
  return art
}
