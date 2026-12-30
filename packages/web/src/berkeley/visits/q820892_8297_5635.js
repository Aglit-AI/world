// map-ref: q820892-petit-palais
// 2026-12-28. Niveau 1 public excerpt, not the galleries or the lower level.
// https://www.petitpalais.paris.fr/sites/default/files/document/2026-08/plan_guide_def.pdf
// August 2026 guide, upper level. OSM 2778854, west entry 3455275073,
// exit 3454915701, stair ways 77441356/77441376 (both tagged 22, interpreted
// as a total across the two runs from photos). Rooms 338411743, 338411704,
// 338411915, 338411899 and 338411946. OpenFreeMap 20261220_080001_pt
// 14/8297/5635, 71 outer and 40 inner points. Keep the garden open above.
// Guide p1 shows the north gallery opening, not a central garden door.
// OSM walls 338411736/937 bracket the north lane, 338411922/822 the
// side passage and 338411834/784 the café approach. 338411804 stays solid.
// Gate, paired shafts, paving and terrace views, capture dates uncertain:
// https://p-news-upload.storage.googleapis.com/2025/09/IMG_1884_MD-scaled.jpg
// https://miro.medium.com/v2/resize%3Afit%3A6048/1%2ANvnvOKT85P7FqVJ_CxIskQ.jpeg
// https://images.squarespace-cdn.com/content/v1/62693dad372874079aea2587/59e7a10a-2e4a-4c5e-b60c-baede8d3befa/F898D0EA-8E9F-4DB7-BE6C-35491C89DF03-scaled.jpeg
// Stair rise, glass automation, foyer fittings and overhead heights estimated.
// Garden paths: https://www.openstreetmap.org/way/115040289 and adjacent
// 115040288/290. Full bed outlines rounded to 10 cm. Pools 115040291/292/295.
// Low planting on the path side, blue mosaic water lips, taller foliage behind.
// https://miro.medium.com/v2/resize%3Afit%3A1400/1%2AB08hxXRaDukFv3yjCOvLeA.jpeg
// https://www.cestee.com/images/35/86/163586-2560.jpeg
// https://upload.wikimedia.org/wikipedia/commons/8/8c/Bassin_central_cour_int%C3%A9rieure_Petit_Palais_Paris.jpg
// Photo dates unknown. Border heights and terrace furniture positions estimated.
import {G} from '../../core.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'
const name='Petit Palais',id='Q820892',angle=Math.atan2(-.997,-.077)
const c=Math.cos(angle),s=Math.sin(angle),signs=[-1,1]
const ivory='#f0e4ce',stone='#cfbc9e',gold='#c59b44',iron='#484338',rose='#945f50'
const source='https://www.petitpalais.paris.fr/sites/default/files/document/2026-08/plan_guide_def.pdf'
// Decorative basins OSM 115040291, 292, 295. These are the decoded
// 20261220 water boundaries in the same entrance frame as the garden.
const basins=[
  [[9.94,38.27],[12.77,42.43],[15.21,41.44],[18.44,35.38],[16.6,33.66],[15.04,33.54],[14.28,33.09],[12.47,36.1]],
  [[-15.18,37.12],[-12.02,42.09],[-10.09,42.63],[-6.99,38.15],[-9.61,36.37],[-11.72,33.05],[-12.14,33.41],[-14.13,33.65],[-15,34.77],[-15.82,35.1]],
  [[-3.22,40.41],[-6.33,44.89],[-4.88,46.58],[.54,47.79],[-.03,50.11],[.69,50.95],[2.26,51.07],[2.38,49.51],[1.72,47.88],[7.71,46.77],[9.07,44.51],[5.87,39.93],[1.84,41.19]]
]
export function apply(data,frame,key,i,j){
  if(i!==8297||j!==5635)return
  const [ox,oz]=frame.position(48.8660654,2.3143913)
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const matches=(ring,points)=>points.every(([a,d])=>ring.some(([x,z])=>Math.hypot(a-x,d+z)<1.2))
  const owners=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.length||Math.hypot(b.x-ox,b.z-oz)>115)continue
    const [rim,...courts]=b.rim.map(r=>r.map(p=>local(...p)))
    if(!matches(rim,[[-8.93,-2.98],[11.55,-2.97],[1.49,-.2],[-1.74,.73]]))continue
    if(b.protected||b.authored||b.campusArt||b.model||b.profile||b.part||b.lift||b.residence||b.tiered)return
    const yard=courts.find(r=>matches(r,[[-5.24,25.67],[8.14,25.92],[-3.62,55.74],[4.63,55.98]]))
    if(yard)owners.push({b,rim,yard})
  }
  if(owners.length!==1)return
  const [{b,rim,yard}]=owners,art=visit(rim,yard,world,local)
  if(!art)return
  Object.assign(b,handmade,{campusArt:art,name,anchor:art.door,height:18,levels:2,
    pitched:false,shape:'flat',colour:stone,tile:'#777c80',unknown:false,fittings:[]})
  if(data.mask){
    // Replace just the three ornamental ponds rendered below. The generic
    // lake records otherwise offer fishing on the museum terrace.
    const bounds=basins.map(path=>{
      const points=path.map(([x,d])=>world(x,-d))
      const X=points.map(p=>p[0]),Z=points.map(p=>p[1])
      return [Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z)]
    })
    if(data.mask.water)data.mask.water=data.mask.water.filter(w=>!bounds.some(([l,r,t,b])=>
      Math.max(Math.abs(w.left-l),Math.abs(w.right-r),Math.abs(w.top-t),Math.abs(w.bottom-b))<.65))
    const old=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(x,z)||!!old?.(x,z)
  }
}
function inside(r,x,z){
  let yes=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j]
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes
  }
  return yes
}
function visit(rim,yard,world,local){
  const [ox,oz]=world(0,0),track=-.34,[dx,dz]=world(0,track)
  const door={x:dx,z:dz,length:2.16,width:2.16,normal:angle,primary:true,thresholdDepth:10.55}
  const spans=(r,i,l,h,a,b)=>[r[i],r[(i+1)%r.length]].every(([x,z])=>x>=l&&x<=h&&-z>=a&&-z<=b)
  const front=i=>spans(rim,i,-3.92,7.42,-1,1.3)
  const owner=rim.findIndex((_,i)=>front(i))
  const garden=i=>spans(yard,i,-25.6,-24.4,26.7,31.1)
  const terrace=i=>spans(yard,i,-4.1,5.1,55,56.6)
  const cut=i=>garden(i)||terrace(i)
  if(owner<0||!yard.some((_,i)=>garden(i))||!yard.some((_,i)=>terrace(i)))return
  // Use common sill lines across the small survey skew at both garden portals.
  for(const [test,d] of [[terrace,55.85]])for(let i=0;i<yard.length;i++){
    if(test(i))yard[i][1]=yard[(i+1)%yard.length][1]=-d
  }
  for(let i=0;i<yard.length;i++)if(garden(i))yard[i][0]=yard[(i+1)%yard.length][0]=-25
  const rooms=[],features=[],doors=[],obstacles=[],pieces=[],blocks=[],slabs=[],panes=[],seats=[],lights=[]
  const plan={id:'1',building:id,floorLabel:'Niveau 1',y:0,source,revision:3,
    estimated:true,partial:true,excerpt:true,trainingEligible:false,mapOrigin:'generated-collision',
    rooms,features,doors,footprints:[],furniture:[],windows:[],stairs:[],lifts:[]}
  const plans=[plan]
  const ring=p=>p.map(([x,d])=>[x,-d])
  const beds=[
    [[-5.7,36.2],[-10.9,44],[-12.5,43.5],[-15.2,43.5],[-16.2,42.6],[-18.9,38],[-19.9,34.5],
      [-20.1,32.9],[-20.4,30.3],[-20.3,28.1],[-10.4,28],[-9.8,30.9],[-8.4,33.4],[-7.1,35]],
    [[-2.1,38.1],[-7.6,46.4],[-6.8,47.3],[-6,48.5],[-5.4,50.2],[-4.5,51.1],[-3.4,51.6],
      [-1.9,51.8],[-.5,51.5],[.9,51.5],[5,51.2],[6.6,50.8],[8.2,50.2],[8.8,49.1],[9,47.9],
      [9.8,46.9],[10.4,46.1],[4.8,38.3],[1.1,38.7]],
    [[8.4,36.3],[13.5,44.1],[14.7,43.8],[15.5,43.6],[16.3,43.5],[17,43.4],[17.7,43.5],
      [18.8,43.2],[19.8,42.7],[20.4,41.8],[21.1,40.6],[21.2,39.1],[21.3,38.5],[21.8,37.3],
      [22.4,35.7],[22.9,33.2],[23.2,30.7],[23.3,28.2],[13.1,28.2],[12.8,30.2],[11.6,32.6],[10.2,34.8]]
  ].map(ring)
  function room(title,x,a,b,d,visitRings,labelAt){
    rooms.push({id:'pp'+rooms.length,x,z:-d,w:b-x,d:d-a,kind:'hall',name:title,visitRings,labelAt})
  }
  room('Entrée',-2,.34,5,6)
  room('Vestibule',-6.6,6,9.3,21)
  room('Galerie Nord',-34,7.8,-6.6,19.8)
  room('',-30.7,19.8,-26.5,28.1)
  room('',-30.7,28.1,-25,30.3)
  room('Jardin',-26,20,29,57,[yard,...beds],[1.4,-32])
  room('Péristyle',-3.55,55.85,4.55,62)
  room('Café 1902',-8.9,62,10.95,75)
  function locate(x,z){
    return rooms.find(r=>r.visitRings?inside(yard,x,z)&&!beds.some(q=>inside(q,x,z)):
      x>=r.x&&x<=r.x+r.w&&z>=r.z-.001&&z<=r.z+r.d+.001)
  }
  for(const [x,d,w] of [[0,.34,2.16],[3.3,.34,2.2],[0,6,2.2],[3.3,6,2.2],
    [-28.6,19.8,2.4],[1.15,55.85,1.9],[1,62,2.6]])doors.push([x,-d,w,0])
  doors.push([-6.6,-12,0,6],[-25,-29.2,0,2.2])
  for(const [n,x] of [[0,0],[1,3.3]])features.push({kind:'exit',id:id+'-'+n,name:n?'Sortie':name,
    x,z:track,publicEntry:!n,outdoors:true,to:[]})
  function add(x,d,y,w,h,t,color,type){
    const p={x,z:-d,y,w,h,t,color,deck:type==='deck'}
    if(color==='glass')panes.push(p)
    else if(color)pieces.push(p)
    if(p.deck)slabs.push(p)
    else if(type){
      blocks.push(p)
      if(d+t/2>=.34&&y+h/2>0){
        obstacles.push([x,y-h/2,-d,w,h,t])
        if(type==='wall'&&y-h/2<1.95){
          const a=x-w/2,b=x+w/2,v=-d-t/2,q=Math.min(-.34,-d+t/2)
          if(q>v)plan.footprints.push({kind:'partition',points:[[a,v],[b,v],[b,q],[a,q]]})
        }
      }
    }
    return p
  }
  const wall=(a,b,v,q,h=8,col=ivory)=>add((a+b)/2,(v+q)/2,h/2,b-a,h,q-v,col,'wall')
  const deck=(a,b,v,q,col=stone)=>add((a+b)/2,(v+q)/2,-.13,b-a,.26,q-v,col,'deck')
  for(const r of rooms)if(!r.visitRings){
    const d=-r.z-r.d
    deck(r.x,r.x+r.w,d,d+r.d,ivory)
    add(r.x+r.w/2,d+r.d/2,8.14,r.w,.28,r.d,stone,'deck')
    for(const x of [r.x,r.x+r.w-.15]){
      if(Math.abs(x+6.6)<.2||Math.abs(x+25.15)<.01)continue
      wall(x,x+.15,d,d+r.d)
    }
    for(const x of [r.x+.45,r.x+r.w-.45])add(x,d+r.d/2,.004,.13,.008,r.d,rose)
    if(r.name!=='Galerie Nord')for(let j=1;j<r.d;j++)add(r.x+r.w/2,d+j,.003,r.w,.006,.016,'#b7a886')
  }
  for(const [a,b,d] of [[-6.6,-2,6],[5,9.3,6],[-6.6,9.3,21],[-34,-6.6,7.88],[-34,-29.8,19.8],[-27.4,-6.6,19.8],
    [-30.7,-25,30.3],[-26.5,-25,28.1],
    [-8.9,-.3,62],[2.3,10.95,62],[-8.9,10.95,74.89]])wall(a,b,d-.09,d+.09)
  for(const [a,b,d] of [[-3.65,-1.08,.24],[1.08,2.2,.24],[4.4,7,.24],
    [-2,-1.1,6],[1.1,2.2,6],[4.4,5,6],
    [-3.63,.2,55.85],[2.1,4.64,55.85]]){
    wall(a,b,d-.04,d+.04,3.2,'glass')
    for(const x of [a,b])add(x,d,1.6,.085,3.2,.14,gold)
  }
  for(const [a,b,d] of [[-3.65,7,.24],[-2,5,6],[-3.63,4.64,55.85]]){
    add((a+b)/2,d,5.6,b-a,4.8,.16,stone,'wall')
    add((a+b)/2,d,3.2,b-a,.15,.23,gold)
    if(d!==6)add((a+b)/2,d,10.9,b-a,5.8,.3,stone,'wall')
  }
  wall(1.35,1.5,.34,6,2.6,'glass')
  // Glass transoms above both lanes, the open garden passage and café.
  for(const [x,w,d] of [[0,2.16,.24],[3.3,2.2,.24],[0,2.2,6],[3.3,2.2,6]])
    add(x,d,2.95,w,.5,.06,'glass','wall')
  for(const [x,w,d] of [[1,2.6,62]])add(x,d,5.8,w,4.4,.16,ivory,'wall')
  // The quarter-turns at the inner sill are part of the same supported deck.
  wall(-6.6,-6.45,6,9)
  wall(-6.6,-6.45,15,21)
  wall(-25.12,-24.93,26.9,28.1)
  wall(-25.12,-24.93,30.3,30.86)
  add(-25,28.88,8.55,.2,10.7,3.97,stone,'wall')
  add(-25,29.2,-.19,.5,.28,2.2,null,'deck')
  for(const x of [-10,-14,-18,-22,-25.8,-30.55]){
    add(x,8.07,2,2.6,2.9,.13,gold)
    add(x,8.16,2,2.34,2.64,.08,'#82969a')
    for(let j=0;j<6;j++)add(x-1+j*.4,8.23,1.4,.4,1.16+.7*Math.sin(x+j),.06,j%2?rose:'#635943')
    add(x,18.8,4,.65,8,.65,stone,'wall')
    add(x,12,7.45,.034,1.1,.034,gold)
    add(x,12,6.77,.62,.26,.62,LANTERN)
    lights.push([x,6.52,-12])
  }
  // Galerie Nord, upper floor. Musée des Beaux-Arts de la Ville de Paris.
  // https://www.petitpalais.paris.fr/explorer/le-petit-palais/lhistoire-du-petit-palais
  // https://www.cestee.com/images/35/83/163583-2560.jpeg
  // https://www.parismusees.paris.fr/sites/default/files/styles/visuel_principal_mobile/public/2019-01/galerie_sculptures.jpg?h=edbd182b&itok=m7bPAXDv
  // Mosaic running bands, coffer ribs and the mint-and-ebony base of
  // the Barrias group. Interpretive scale within the existing bay.
  const gx=-20.4,gd=13.8
  for(const k of signs){
    for(const [off,width,col] of [[2.14,.065,iron],[2.39,.38,rose],[2.65,.085,iron],
      [4.35,.08,iron],[4.59,.36,stone],[4.83,.055,rose]])
      add(gx,gd+k*off,.006,26.72,.012,width,col)
    for(let i=0;i<37;i++)add(gx+(i-18)*.72,gd+k*2.39,.014,.085,.004,.36,ivory)
    for(const [y,h,t,col] of [[.22,.44,.22,'#473d38'],[5.61,.22,.36,stone],
      [5.79,.14,.48,ivory],[5.91,.1,.53,gold]])
      add(gx,gd+k*5.66,y,26.72,h,t,col)
  }
  for(const x of [-32.6,-26.5,-20.4,-14.3,-8.2]){
    for(const k of signs){
      add(x,gd+k*5.43,2.73,.42,5.46,.34,ivory,'wall')
      for(const [y,w] of [[.3,.57],[5.17,.62],[5.39,.76]])
        add(x,gd+k*5.43,y,w,.18,.48,stone)
    }
    for(const d of [10.34,17.26]){
      add(x,d,.006,.34,.012,1.58,rose)
      for(const k of signs)add(x+k*.24,d,.006,.06,.012,1.58,iron)
    }
  }
  // A single central island. Both lanes and the bend at -28.6 stay open.
  for(const [bottom,h,w,t,col] of [[0,.14,2.42,2.08,'#29282b'],[.14,.11,2.36,2.02,iron],
    [.25,.37,2.26,1.92,'#acc5b6'],[.62,.09,2.02,1.72,'#534a3f']])
    add(gx,gd,bottom+h/2,w,h,t,col)
  add(gx,gd,.355,2.42,.71,2.08,null,'fixture')
  add(gx,gd,2.035,1.96,2.65,1.66,null,'fixture')
  plan.footprints.push({kind:'partition',points:ring([[gx-1.21,gd-1.04],[gx+1.21,gd-1.04],
    [gx+1.21,gd+1.04],[gx-1.21,gd+1.04]])})
  for(const k of signs)add(gx+k*1.137,gd,.45,.014,.14,.42,ivory)
  add(1.4,55.85,-.19,3,.28,.5,null,'deck')
  // West landing and two flights, with the intermediate landing kept level.
  const rise=3.52,steps=[]
  function step(v,q,h){
    add(1.5,-(v+q)/2,h-.21,10.4,.42,q-v,stone,'deck')
    steps.push({v,q,h})
    for(const x of [-1.3,1.58,4.75]){
      add(x,-(v+q)/2,h+.48,.056,.96,.056,iron,'rail')
      add(x,-(v+q)/2,h+.97,.07,.065,q-v,iron)
    }
    for(const x of [-3.57,6.57])add(x,-(v+q)/2,h-.9,.25,3.5,q-v,stone,'rail')
    add(0,-(v+q)/2,h+.005,2.36,.01,q-v,rose)
  }
  deck(-3.7,6.7,-3.6,.34)
  for(let i=0;i<11;i++)step(3.6+i*.26,3.6+(i+1)*.26,-i*.16)
  step(6.46,7.35,-1.6)
  for(let i=0;i<11;i++)step(7.35+i*.26,7.35+(i+1)*.26,-(11+i)*.16)
  for(const k of signs){
    for(const u of [5.62,7.47]){
      const x=1.45+k*u
      add(x,-1.75,.84,1.83,2.5,2.2,stone,'wall')
      add(x,-1.75,6.9,1.33,9.63,1.5,ivory,'wall')
      for(const y of [2.3,11.45,11.86])add(x,-1.75,y,1.86,.29,2,stone)
    }
    for(let i=0;i<10;i++){
      const x=1.55+k*(2.98+i*.15)
      add(x,-.25,2.53,.058,5.06,.13,gold)
      for(let j=0;j<5;j++)add(x,-.32,1+j*.83+.28*Math.cos(i*.8),.15,.11,.1,gold)
    }
  }
  for(let i=0;i<48;i++){
    const u=(i+.5)/24-1,h=Math.sqrt(1-u*u)*5.2
    add(1.55+u*5.2,-.05,6.2+h/2,.218,h,.18,'#596564')
    add(1.55+u*5.2,-.32,6.2+h,.23,.48,.58,ivory)
    add(1.55+u*5.2,-.43,6.2+h*.65,.23,.15,.45,gold)
  }
  // Pilasters and the ticket counter on the south side.
  for(const x of [-5.7,8.38])for(const d of [7,11,15,19.8]){
    add(x,d,4,.78,8,.78,stone,'wall')
    for(const y of [.32,7.4])add(x,d,y,1.05,.48,1.05,ivory)
  }
  add(6.34,17.8,.53,2.59,1.06,1.22,rose,'fixture')
  add(6.34,17.8,1.1,2.68,.08,1.3,stone)
  add(6.7,17.8,1.36,.55,.42,.14,iron)
  for(const d of [9,14,19,58,66,71])for(const x of [-1.75,3.65]){
    add(x,d,7.29,.035,1.42,.035,gold)
    add(x,d,6.55,.62,.24,.62,LANTERN)
    lights.push([x,6.34,-d])
  }
  // Paired dark shafts on common limestone bases, clear central passage.
  for(const x of [-1.65,3.83]){
    add(x,56.86,.5,1.28,1,1.14,stone,'wall')
    for(const k of signs){
      add(x+k*.33,56.86,4.4,.49,6.8,.5,'#625346','wall')
      for(const y of [1.06,7.68])add(x+k*.33,56.86,y,.64,.18,.68,gold)
    }
  }
  // Café 1902. Museum photographs and counter reference, viewed 2026-12-28.
  // https://www.petitpalais.paris.fr/sites/default/files/content/images/274a6795.jpg
  // https://www.petitpalais.paris.fr/sites/default/files/content/images/274a7179_0.jpg
  // https://dynamic-media-cdn.tripadvisor.com/media/photo-o/33/66/a5/69/caption.jpg?h=500&s=1&w=900
  // https://www.petitpalais.paris.fr/sites/default/files/content/images/274a7188.jpg
  // Fit finishes to the existing visitor floor. Mezzanine edge visible only.
  const oak='#92633f',honey='#d29b39',jade='#284a45',marble='#e7d8c3',brass='#b98a46'
  const cafe=add
  // Inlaid oak boards with a pale stone strip beneath each banquette.
  for(let i=0;i<32;i++){
    const d=62.3+i*.4
    cafe(1,d,.012,19.45,.012,.396,['#c69b70','#c69a69','#bf9166','#c5956c'][i%4])
    for(let j=0;j<4;j++)cafe(-8+j*4.75+(i%3)*.74,d,.019,.014,.002,.396,oak)
  }
  for(const x of [-5,6.4]){
    cafe(x,68.55,.022,3.4,.012,11.35,marble)
    const k=x<0?-1:1,b=x+k*.98
    cafe(b,68.6,.21,.73,.41,10.8,oak,'fixture')
    cafe(b,68.6,.46,.78,.12,10.8,honey)
    cafe(b+k*.32,68.6,.83,.16,.72,10.8,honey,'fixture')
    for(let j=0;j<23;j++)cafe(b+k*.22,63.52+j*.46,.83,.08,.63,.435,'#dda947')
    for(const d of [64.35,66.45,68.55,70.65,72.75]){
      const chair=x-k*.93
      cafe(x,d,.406,.12,.76,.12,brass)
      cafe(x,d,.07,.55,.08,.55,iron)
      cafe(x,d,.806,1.04,.076,1.18,marble)
      cafe(x,d,.44,1.04,.82,1.18,null,'fixture')
      for(const sign of signs){
        cafe(x+sign*.27,d,.858,.31,.028,.34,ivory)
        cafe(x+sign*.27,d-.25,.86,.25,.032,.09,jade)
        for(const side of signs)cafe(chair+sign*.2,d+side*.2,.25,.05,.45,.05,oak)
      }
      cafe(x,d+.37,.915,.14,.14,.14,brass)
      cafe(x,d+.37,1.06,.025,.19,.025,jade)
      cafe(x,d+.37,1.17,.17,.09,.13,'#c67986')
      cafe(chair,d,.49,.53,.082,.54,oak)
      cafe(chair-k*.24,d,.731,.063,.46,.53,oak)
      cafe(chair,d,.49,.56,.93,.55,null,'fixture')
      seats.push([chair,d,-k,true],[b,d,k,true])
    }
  }
  // Full-depth rear cabinetry. Shelf decks touch the liner, and glasses,
  // bottle necks, espresso machine and pastry case rest on their supports.
  cafe(1,74.63,1.86,18.88,3.72,.32,jade,'fixture')
  for(const x of [-8.2,-6,-3.65,-1.5,1,3.5,5.65,8,10.2]){
    cafe(x,74.24,1.87,.11,3.74,.46,oak,'fixture')
    for(const a of [-.3,.3])cafe(x+a,74.37,1.54,.044,2.93,.14,brass)
  }
  cafe(1,74.29,.5,18.6,1,.59,jade,'fixture')
  for(let i=0;i<4;i++){
    const y=1.08+i*.575
    cafe(1,74.21,y,18.6,.074,.54,oak)
    for(let n=0;n<44;n++){
      const x=-7.95+.41*n
      if(Math.abs(x-1)<2.48||n%5===0)continue
      const h=.19+(n%4)*.036
      cafe(x,74.16,y+.037+h/2,.13,h,.13,[jade,rose,ivory,iron][(i+n)%4])
      cafe(x,74.16,y+.087+h,.057,.1,.057,brass)
      cafe(x,74.085,y+.135,.11,.065,.018,ivory)
    }
  }
  cafe(1,72.55,.56,6.32,1.12,1.12,jade,'fixture')
  cafe(1,72.55,1.16,6.56,.08,1.32,'#61716a')
  for(let j=0;j<45;j++)cafe(-2.08+j*.14,71.974,.58,.055,.99,.042,'#365953')
  for(const y of [.11,1.07])cafe(1,71.94,y,6.32,.05,.045,brass)
  cafe(-.71,72.52,1.48,1.19,.56,.65,iron)
  cafe(-.71,72.18,1.63,1.22,.18,.12,'#b6aca0')
  for(const x of [-1.04,-.73,-.42])cafe(x,72.45,1.84,.19,.16,.19,ivory)
  cafe(2.78,72.46,1.53,2.1,.66,.89,'glass','fixture')
  for(const x of [1.75,3.81])for(const d of [72.04,72.88])cafe(x,d,1.53,.04,.66,.04,brass)
  for(const y of [1.23,1.52,1.85])cafe(2.78,72.46,y,2.13,.045,.91,marble)
  for(let i=0;i<5;i++)for(const y of [1.32,1.61])cafe(2.04+.37*i,72.37,y,.28,.135,.36,i%2?honey:oak)
  // Recessed lighting, upper guard glazing and wall panels.
  cafe(1,73.1,3.89,19.57,.32,3.32,ivory,'deck')
  cafe(1,71.53,4.62,19.5,1.14,.06,'glass','wall')
  cafe(1,71.53,5.22,19.5,.07,.09,brass)
  for(let i=0;i<=12;i++){
    const x=-8.6+i*1.6
    cafe(x,71.53,4.62,.045,1.14,.085,brass)
    cafe(x,71.92,3.706,.21,.048,.21,LANTERN)
  }
  for(const x of [-8.6,10.65]){
    cafe(x,68.49,.61,.22,1.2,12.52,oak,'fixture')
    for(let i=0;i<5;i++){
      const d=63.62+i*2.42
      cafe(x,d,2.49,.24,2.47,2.24,oak)
      cafe(x,d,2.49,.26,2.29,2.06,'#c0b69d')
    }
  }
  for(const x of [-5,6.4])for(const d of [65,69,72.8]){
    const top=d>71?3.73:8
    cafe(x,d,(top+2.86)/2,.029,top-2.86,.029,brass)
    cafe(x,d,2.82,.84,.08,.84,brass)
    cafe(x,d,2.75,.74,.06,.74,LANTERN)
    lights.push([x,2.68,-d])
  }
  for(const [a,b] of [[-8.75,-.32],[2.32,10.78]]){
    cafe((a+b)/2,62.15,.66,b-a,1.28,.11,oak,'fixture')
    for(let x=a+.3;x<b;x+=.54)cafe(x,62.23,.66,.049,1.18,.06,brass)
  }
  // Edge mullions sit on the glazing, outside the measured 1.90 m gap.
  for(const x of [-3.18,-2.1,-1,.16,2.14,3.23,4.28]){
    add(x,55.85,1.6,.066,3.2,.16,brass)
  }
  for(const [a,b] of [[-3.55,.2],[2.1,4.55]]){
    for(const y of [.16,1.12,2.86])add((a+b)/2,55.85,y,b-a,.045,.14,brass)
  }
  for(const x of [-2.65,5.04])for(const d of [53.88]){
    add(x,d,.395,.12,.79,.12,iron)
    add(x,d,.82,.89,.06,.82,ivory)
    add(x,d,.44,.9,.88,.82,null,'fixture')
    for(const k of signs){
      const u=x+k*.9
      add(u,d,.486,.5,.068,.5,'#577269')
      add(u+k*.23,d,.68,.045,.41,.46,iron)
      for(const leg of signs)for(const side of signs)add(u+leg*.18,d+side*.18,.227,.037,.454,.037,iron)
      add(u,d,.44,.5,.88,.5,null,'fixture')
      seats.push([x+k*.9,d,k,true])
    }
  }
  // Keep the approach in view from the central basin. The two chair groups
  // leave a clear line to x=1.15, the centre of the real peristyle opening.
  const pools=basins.map(ring)
  // One flush oriented contact per bed edge instead of a chain of square
  // blocks protruding into the path. The outward face lies on the map line.
  const borders=[]
  for(const r of beds){
    plan.footprints.push({kind:'planter',points:r})
    for(let j=0;j<r.length;j++){
      const [a,b]=r[j],[u,v]=r[(j+1)%r.length]
      const length=Math.hypot(u-a,v-b),yaw=Math.atan2(b-v,u-a)
      const C=Math.cos(yaw),S=Math.sin(yaw),mx=(a+u)/2,mz=(b+v)/2
      const inward=inside(r,mx+.03*S,mz+.03*C)?1:-1
      const x=mx+inward*.14*S,z=mz+inward*.14*C
      const h=z< -48 ? .55 : .61
      borders.push({x,z,yaw,length,h})
      const n=Math.ceil(length/.31)
      for(let k=0;k<n;k++){
        const t=length*((k+.5)/n-.5),px=x+C*t,pz=z-S*t
        obstacles.push([px,0,pz,Math.abs(C)*length/n+Math.abs(S)*.28,h,
          Math.abs(S)*length/n+Math.abs(C)*.28])
        if(z> -48&&k%3===1){
          const bx=px+.14*inward*S,bz=pz+.14*inward*C
          add(bx,-bz,h+.047,.15,.095,.15,k%2?'#eec9a0':'#db95a1')
        }
      }
    }
  }
  // Keep the original measured doorway. Set the flanking shafts back
  // from its reveals and carry a stone border around the inside turn.
  for(const x of [-29.71,-27.49])add(x,17.32,.013,.084,.014,5.1,gold)
  for(const d of [28.24,30.12])add(-26.79,d,.013,3.64,.014,.084,gold)
  for(const x of [-29.92,-27.28])add(x,19.66,1.91,.18,3.82,.13,stone)
  add(-28.6,19.61,3.93,2.82,.22,.22,gold)
  add(-28.6,19.56,3.79,2.24,.04,.11,LANTERN)
  // Subtract the beds from the supported deck, including interior contacts.
  for(let d=21.1;d<56;d+=.32){
    const xs=[]
    for(const loop of [yard,...beds])loop.forEach(([a,b],i)=>{
      const [u,v]=loop[(i+1)%loop.length]
      if((b>-d)!==(v>-d))xs.push(a+(-d-b)*(u-a)/(v-b))
    })
    xs.sort((a,b)=>a-b)
    for(let n=1;n<xs.length;n+=2)add((xs[n]+xs[n-1])/2,d,-.13,xs[n]-xs[n-1],.26,.32,null,'deck')
  }
  // Park the right leaf short of the exit jamb at 2.20. Allow for the
  // half-width of the fixed frame. The entrance stays over 2 m clear.
  const travel=1.07,openCenter=.54+travel
  const moving=signs.map(k=>{
    const row=[k*.54,0,track,1.08,2.67,.056]
    obstacles.push(row)
    return {k,row}
  })
  const reviewObstacles=()=>obstacles.slice(0,-2).concat(moving.map(({k,row,hit,group})=>
    hit&&group?[k*openCenter,0,track,1.08,2.67,.056]:row))
  let floor,origin,terrain,last=0,slide=0
  function update(){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now()
    if(now-last<5)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const target=Math.abs(x)<2.7&&Math.abs(z-track)<3.3&&Math.abs(p.y-origin.y-floor)<2.7?1:0
    const amount=Math.min(.1,(now-last)/1000)*3
    last=now
    if(slide===target)return
    slide+=Math.max(-amount,Math.min(amount,target-slide))
    for(const leaf of moving){
      const a=leaf.row[0]=leaf.k*(.54+travel*slide)
      if(leaf.group)leaf.group.position.x=a
      if(leaf.hit){
        const [u,v]=world(a,track)
        leaf.hit.x=u+origin.x
        leaf.hit.z=v+origin.z
      }
    }
  }
  // district.js normally re-adds climbable 'wall' contacts on all inner
  // edges. Substitute only after mounting the matching edge here. Retain
  // the original thickness, bottom and eave, including around both returns.
  const courtEdges=new Set()
  const art={id,door,entryId:id+'-0',approach:13,pitch:.12,wall(){},
    splitContact:front,tickEntry:update,innerRingArt:{
      splitContact(i){return cut(i)||courtEdges.has(i)},
      drawElevation(b,{i}){return cut(i)}
    },
    components:[{id:'entry-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'pendant-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'1',color:'#ffe6bb',control:'always',groupId:id}}))],
    paved(px,pz){
      const [x,z]=local(px,pz)
      return (z>=track&&z<=10.21&&x>=-3.7&&x<=6.7)||inside(yard,x,z)||!!locate(x,z)
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(z>11||z< -76||Math.abs(x)>35)return false
      update()
      return beds.some(r=>inside(r,x,z))||moving.some(l=>Math.abs(x-l.row[0])<.54&&Math.abs(z-track)<.028)||
        blocks.some(p=>p.y-p.h/2<2&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.t/2)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(z>10.21||z< -76||Math.abs(x)>35)return
      update()
      if(z>=track&&x>=-3.7&&x<=6.7){
        const step=steps.find(p=>z>=p.v&&z<=p.q+.00001)
        return floor+(step?.h??0)
      }
      if(locate(x,z))return floor
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+terrain(dx,dz)-floor
      if(z>=track||feet<-.6||feet>3.5)return
      const r=locate(x,z)
      if(!r)return
      return {name,building:id,plans,id:'1',room:r.name||name,x,z,planAngle:-angle,
        obstacles,reviewObstacles,outline:true}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      floor=ground(...world(0,10.21))+rise
      origin=offset
      if(!store)return
      courtEdges.clear()
      const ring=b.rim[1]
      if(b.rim.length===2&&ring.length===yard.length&&Number.isFinite(b.eave)){
        for(let i=0;i<ring.length;i++){
          if(cut(i))continue
          const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
          const len=Math.hypot(u-x,v-z)
          if(len<=.01)continue
          store.add(solid(offset.x+(x+u)/2,offset.z+(z+v)/2,len/2,.18,
            -Math.atan2(v-z,u-x),-Infinity,offset.y+b.eave,'smooth',{noGrip:true}))
          courtEdges.add(i)
        }
      }
      for(const edge of borders){
        const [x,z]=world(edge.x,edge.z),y=offset.y+floor
        store.add(solid(offset.x+x,offset.z+z,edge.length/2,.14,angle+edge.yaw,
          y-.025,y+edge.h,'smooth',{noGrip:true}))
      }
      for(const p of [...blocks,...slabs]){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle,y-p.h/2,y+p.h/2,
          p.deck?'roof':p.z<=-19.6&&p.z>=-58?'smooth':'wall',{noGrip:true}))
      }
      for(const leaf of moving){
        const [x,z]=world(leaf.row[0],track),y=offset.y+floor
        leaf.hit=store.add(solid(x+offset.x,z+offset.z,.54,.028,angle,y,y+2.67,'smooth',
          {sweepRadius:2.4,noGrip:true}))
      }
    },
    roof(b,top){return {clipped:true,height:()=>top}},
    drawElevation(b,{i,box,T,parent}){
      if(!front(i))return false
      if(i!==owner)return true
      const base=floor??b.base+rise
      b.doors.push({...door,y:base})
      for(const edge of borders){
        const [x,z]=world(edge.x,edge.z),yaw=angle+edge.yaw
        box(x,base+.11,z,edge.length,.22,.28,yaw,stone)
        box(x,base+(.22+edge.h)/2,z,edge.length,edge.h-.22,.28,yaw,'#587547')
      }
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle,p.color)
      }
      const root=new T.Group()
      root.position.set(ox,base,oz)
      root.rotation.y=angle
      parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,rooms.filter(r=>!r.visitRings).map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,
        w:r.w,t:r.d,bottom:-.26,top:8.28})))
      const release=terrain&&bindVisitSlab(terrain,parent,[ox,oz,c,s],
        [[-6.6,9.3,6,21],[-8.9,10.95,62,75]])
      const mats=[]
      // Arch profiles run transversely, under the existing roof. One
      // shared indexed mesh for all five mouldings.
      const arch=[]
      for(let j=0;j<=32;j++){
        const a=j*Math.PI/32
        arch.push(new T.Vector3(0,5.91+1.86*Math.sin(a),5.53*Math.cos(a)))
      }
      const rib=new T.TubeGeometry(new T.CatmullRomCurve3(arch),32,.14,8,false)
      const plaster=new T.MeshStandardMaterial({color:ivory})
      mats.push(rib,plaster)
      for(const x of [-32.6,-26.5,-20.4,-14.3,-8.2]){
        const vault=new T.Mesh(rib,plaster)
        vault.position.set(x,0,-gd)
        root.add(vault)
      }
      // Small-scale study of the standing, crowned figure and reclining
      // defender. Front faces the vestibule (+x). Sculpted folds and limbs
      // are aligned between endpoints in metres above the plinth.
      const clay=new T.SphereGeometry(1,14,10)
      const patina=new T.MeshStandardMaterial({color:'#776454',roughness:.67,metalness:.22})
      const group=new T.InstancedMesh(clay,patina,64)
      group.position.set(gx,.71,-gd)
      const axis=new T.Vector3(0,1,0),fit=new T.Object3D()
      let num=0
      function mass(a,b,w,t=w){
        const v=new T.Vector3(...b).sub(new T.Vector3(...a))
        fit.position.set(...a).addScaledVector(v,.5)
        fit.scale.set(w,v.length()/2,t)
        fit.quaternion.setFromUnitVectors(axis,v.normalize())
        fit.updateMatrix()
        group.setMatrixAt(num++,fit.matrix)
      }
      mass([0,-.02,0],[0,.19,0],.98,.81)
      mass([-.29,.02,0],[-.11,1.52,0],.39,.51)
      for(let j=0;j<14;j++){
        const a=j*Math.PI/7,u=Math.cos(a),v=Math.sin(a)
        mass([-.28+.49*u,.08,.62*v],[-.08+.17*u,1.42,.24*v],.094,.106)
      }
      mass([-.12,1.07,0],[-.19,1.94,.03],.26,.37)
      mass([-.18,1.75,0],[-.12,2.03,0],.098)
      mass([-.15,1.89,0],[-.1,2.26,0],.156,.138)
      mass([-.15,2.12,0],[-.15,2.32,0],.178,.17)
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4,x=-.15+.13*Math.cos(a),z=.13*Math.sin(a)
        mass([x,2.19,z],[x,2.37,z],.04)
      }
      mass([-.18,1.82,.26],[-.04,2.13,.44],.107)
      mass([-.04,2.06,.44],[.05,2.5,.46],.082)
      mass([.05,2.39,.46],[.05,2.56,.46],.073)
      mass([-.17,1.8,-.24],[-.15,1.4,-.46],.102)
      mass([-.16,1.48,-.46],[.08,1.19,-.48],.082)
      mass([.31,.17,.23],[.4,.82,-.31],.227)
      mass([.4,.68,-.28],[.5,.99,-.34],.138)
      mass([.36,.7,-.32],[.59,.11,-.52],.097)
      mass([.31,.3,.1],[.54,.48,.47],.145)
      mass([.51,.48,.44],[.78,.11,.54],.103)
      mass([.24,.18,.18],[.23,.14,.73],.115)
      group.count=num
      root.add(group)
      mats.push(clay,patina,group)
      function paving(r,y,color){
        const points=r.map(([x,z])=>new T.Vector2(x,-z))
        const geometry=new T.ShapeGeometry(new T.Shape(points))
        const material=new T.MeshStandardMaterial({color,side:T.DoubleSide})
        const surface=new T.Mesh(geometry,material)
        surface.rotation.x=-Math.PI/2
        surface.position.y=y
        root.add(surface)
        mats.push(geometry,material)
      }
      paving(yard,0,'#d7c5a9')
      for(const bed of beds)paving(bed,.09,'#52724b')
      for(const pool of pools){
        paving(pool,.21,'#657659')
        const path=pool.map(([x,z])=>new T.Vector3(x,.245,z))
        const lip=new T.TubeGeometry(new T.CatmullRomCurve3(path,true,'catmullrom',.035),
          path.length*5,.08,8,true)
        const rimMat=new T.MeshStandardMaterial({color:0x638ca6,roughness:.34})
        root.add(new T.Mesh(lip,rimMat))
        mats.push(lip,rimMat)
      }
      // The slate surround, lettering and inset panels share one canvas.
      const canvas=document.createElement('canvas')
      canvas.width=1024
      canvas.height=512
      const ctx=canvas.getContext('2d')
      ctx.fillStyle=jade
      ctx.fillRect(0,0,1024,512)
      ctx.strokeStyle=brass
      ctx.lineWidth=6
      ctx.strokeRect(14,14,996,484)
      ctx.fillStyle=marble
      ctx.textAlign='center'
      ctx.font='64px Georgia,serif'
      ctx.fillText('C A F É',512,146)
      ctx.font='italic 202px Georgia,serif'
      ctx.fillText('1902',512,351)
      ctx.font='35px Georgia,serif'
      ctx.fillText('P E T I T   P A L A I S',512,438)
      const map=new T.CanvasTexture(canvas)
      map.colorSpace=T.SRGBColorSpace
      const plaque=new T.PlaneGeometry(4.63,2.315)
      const finish=new T.MeshStandardMaterial({map})
      const mark=new T.Mesh(plaque,finish)
      mark.position.set(1,2.25,-73.92)
      root.add(mark)
      mats.push(map,plaque,finish)
      // Green stone veining, level with the stone serving surface.
      const top=new T.PlaneGeometry(6.55,1.311)
      const slab=document.createElement('canvas')
      slab.width=1024
      slab.height=192
      const pen=slab.getContext('2d')
      pen.fillStyle='#465750'
      pen.fillRect(0,0,1024,192)
      for(let i=0;i<89;i++){
        pen.strokeStyle=i%3?'rgba(215,220,196,.23)':'rgba(14,30,27,.37)'
        pen.lineWidth=.6+(i%5)*.32
        pen.beginPath()
        for(let j=0;j<=26;j++){
          const a=i*43%1279-220
          pen.lineTo(a+j*7+14*Math.sin(i*2+j*.54)+3*Math.sin(j*4+i),j*8)
        }
        pen.stroke()
      }
      const grain=new T.CanvasTexture(slab)
      grain.colorSpace=T.SRGBColorSpace
      const rock=new T.MeshStandardMaterial({map:grain,roughness:.33})
      const counter=new T.Mesh(top,rock)
      counter.rotation.x=-Math.PI/2
      counter.position.set(1,1.202,-72.55)
      root.add(counter)
      mats.push(top,grain,rock)
      for(const [x,d,k,side] of seats){
        const [a,z]=world(x,-d)
        const m=new T.Matrix4().makeRotationY(angle+(side?-k*Math.PI/2:k===1?Math.PI:0))
        m.scale(new T.Vector3(.57/2.78,1,1)).setPosition(a,base,z)
        addBench(parent,m,origin)
      }
      const glass=new T.MeshStandardMaterial({color:0xb6cdd4,opacity:.29,transparent:true,
        roughness:.16,depthWrite:false})
      const geo=new T.BoxGeometry(),mesh=new T.InstancedMesh(geo,glass,panes.length)
      panes.forEach((p,n)=>mesh.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.t)
        .setPosition(p.x,p.y,p.z)))
      mesh.userData.lightSource=false
      mesh.onBeforeRender=update
      root.add(mesh)
      const rail=new T.MeshStandardMaterial({color:0x434949})
      for(const leaf of moving){
        const group=leaf.group=new T.Group()
        group.position.set(leaf.row[0],0,track)
        root.add(group)
        for(const [x,y,w,h,mat] of [[0,1.33,1.08,2.66,glass],[-leaf.k*.51,1.33,.05,2.66,rail],
          [0,.08,1.08,.12,rail],[0,2.61,1.08,.08,rail],[0,1.19,1.08,.042,rail]]){
          const bar=new T.Mesh(geo,mat)
          bar.position.set(x,y,0)
          bar.scale.set(w,h,mat===rail?.056:.026)
          group.add(bar)
        }
      }
      for(const [x,y,z] of [[0,4.9,-7],[1,3.02,-70.6],[-28.6,3.5,-20.1]]){
        const lamp=new T.PointLight(0xffeed9,z< -60?38:18,10,2)
        lamp.position.set(x,y,z)
        root.add(lamp)
      }
      mesh.addEventListener('dispose',()=>{covers.delete(root)
        release?.()
        for(const asset of mats)asset.dispose()
        geo.dispose();glass.dispose();rail.dispose()})
      return true
    }}
  return art
}
