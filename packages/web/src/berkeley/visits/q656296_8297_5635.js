// map-ref: q656296-tuileries
// Jeu de Paume, Paris. Building study, 2026-12-28. OSM way 54188994,
// https://www.openstreetmap.org/node/6944525700 west entrance. One outer ring,
// OpenFreeMap 20261220_080001_pt z14/8297/5635. No mapped courtyard.
// November 2025 FALC pp14–19: security, counter, numbered galleries, café,
// stairs, bookshop. High confidence adjacency. Diagram scaled to 81 m shell,
// estimated partitions, stair runs, landing heights, estimated opening timing. West approach revised from terrace photographs.
// 2021 report p51 & OPPIC 1262. Internal partitions and lift dimensions estimated.
import {bindVisitSlab} from '../terrain.js'
import {installLifts} from '../libraryLifts.js'
// West elevation, hall and displays (capture dates unknown):
// https://parisjetaime.com/data/layout_image/30210_Jeu-de-Paume-Entr%C3%A9e--630x405--%C2%A9-Eleonora-Alzetta-Jeu-de-Paume_landscape_3-2_xl.jpg?ver=1700685299
// https://cdn.essentiels.bnf.fr/media/images/cache/crop/rc/d24rdjNQ/uploads/media/image/20240705130437000000_krief_aujeudepaume_16.jpg
// https://artlogic-res.cloudinary.com/w_1200%2Ch_816%2Cc_limit%2Cf_auto%2Cfl_lossy%2Cq_auto%3Abest/ws-estherschipper2/usr/images/news/main_image/items/93/93edb8ddd0934559a0b35bf0f3f8543c/tdemand-vue-du-hall-2_3..jpg
// https://cdn.sortiraparis.com/images/1004/105387/1021470-abus-de-souffle-l-exposition-photo-humaniste-et-engagee-de-bertille-bak-se-devoile-au-jeu-de-paume-img20240212110829.jpg
// Frames use original abstract studies, not a reconstruction of an exhibition.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const source='https://jeudepaume.org/wp-content/uploads/2025/11/Livret-dacces-FALC_Web.pdf#page=18'
const id='Q656296',name='Jeu de Paume',angle=Math.atan2(-2,-1),c=Math.cos(angle),s=Math.sin(angle)
const stone='#d6cbb7',white='#f3f2ec',ash='#b5b3ad',metal='#40454a',wood='#b58963'
const ink=['#22455e','#d9bc77','#a94034','#ece6d4','#30343c','#82989b']
// FALC (Nov 2025) pp. 18/19: both east galleries wrap past the
// stair core. The two plans show an open bay, not a door or new room.
// https://jeudepaume.org/wp-content/uploads/2025/11/Livret-dacces-FALC_Web.pdf#page=18
// East reveals in both exhibition plans. Opening dimensions estimated.
// https://jeudepaume.org/wp-content/uploads/2024/03/PJ-56-Planete-Parr.pdf#page=7
// https://jeudepaume.org/wp-content/uploads/2021/04/DossierDocumentaire_EliLotar.pdf#page=9
const axis504=-.375,mouth504=1.80
const tail504=80,back504=tail504-.16,north504=-2.04,south504=1.36
const signs=[-1,1]
export function apply(data,frame,key,i,j){
  if(i!==8297||j!==5635)return
  const [cx,cz]=frame.position(48.8659757,2.3235883)
  const world=(x,z)=>[cx+c*x+s*z,cz-s*x+c*z]
  const local=(x,z)=>[c*(x-cx)-s*(z-cz),s*(x-cx)+c*(z-cz)]
  const candidates=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.length||Math.hypot(b.x-cx,b.z-cz)>75)continue
    const rim=b.rim[0].map(p=>local(...p))
    if(![[-6.87,-.03],[5.95,-.21],[6.13,81.13],[-6.87,80.78]].every(
      ([a,d])=>rim.some(([x,z])=>Math.hypot(x-a,z+d)<1.5)))continue
    if(b.protected||b.authored||b.campusArt||b.model||b.profile||b.part||b.lift||
      b.residence||b.tiered)return
    // Leave future courtyards intact if their bounds intersect the supported deck.
    for(const hole of b.rim.slice(1)){
      const h=hole.map(p=>local(...p))
      if(!h.every(p=>p[0]<-5.85)&&!h.every(p=>p[0]>5.1)&&
        !h.every(p=>p[1]<-tail504)&&!h.every(p=>p[1]>0))return
    }
    candidates.push({b,rim})
  }
  if(candidates.length!==1)return
  const [{b,rim}]=candidates
  if(!rim.some((p,i)=>Math.min(p[1],rim[(i+1)%rim.length][1])> -1.6))return
  const art=museum(world,local,rim)
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:15.76,
    levels:4,shape:'flat',pitched:false,unknown:false,colour:stone,tile:'#858887',fittings:[]})
  if(data.mask){
    const previous=data.mask.paving
    data.mask.paving=function(x,z,...args){
      const [u,v]=local(x,z)
      return (Math.abs(u)<2.8&&v>=0&&v<=5)||(u>=2.34&&u<=5.88&&v>=1.41&&v<=3.14)||(u>=-5.85&&u<=5.1&&v<0&&v>=-tail504)||
        previous?.call(this,x,z,...args)
    }
  }
}

function museum(world,local,rim){
  const track=-.34,[dx,dz]=world(0,track)
  const door={x:dx,z:dz,length:2.16,normal:angle,primary:true}
  const front=i=>Math.min(rim[i][1],rim[(i+1)%rim.length][1])> -1.6
  const owner=rim.findIndex((_,i)=>front(i))
  const corners=[-6,5.2].flatMap(x=>[world(x,0),world(x,-tail504)])
  const X=corners.map(p=>p[0]),Z=corners.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...X),maxX:Math.max(...X),minZ:Math.min(...Z),maxZ:Math.max(...Z)}
  const pieces=[],panes=[],blocks=[],slabs=[],lights=[],seats=[],obstacles=[]
  const plans=[[0,0],[1,3.15],[2,6.3],[-1,-3.15],[-2,-6.3],[3,11.84]].map(([n,y])=>({building:id,id:String(n),y,floorLabel:'Niveau '+n,
    revision:4,estimated:true,excerpt:true,partial:true,source,trainingEligible:false,
    mapOrigin:'generated-collision',rooms:[],doors:[],features:[],footprints:[],furniture:[],
    windows:[],stairs:[],lifts:[]}))
  const [g,m,u,mez,bas,att]=plans,L=-5.85,R=5.1
  // x across, d inward from the entrance. All contacts and M use z = -d.
  function add(x,d,y,w,h,t,color,kind){
    const p={x,z:-d,y,w,h,t,color,deck:kind==='deck'}
    if(color==='glass')panes.push(p)
    else if(color)pieces.push(p)
    if(kind==='deck')slabs.push(p)
    else if(kind){
      blocks.push(p)
      obstacles.push([x,y-h/2,-d,w,h,t])
      if(kind==='wall'||kind==='fixture')for(const f of plans){
        if(y-h/2>=f.y+1.95||y+h/2<=f.y+.05)continue
        for(const r of f.rooms){
          const a=Math.max(r.x,x-w/2),b=Math.min(r.x+r.w,x+w/2)
          const v=Math.max(r.z,-d-t/2),q=Math.min(r.z+r.d,-d+t/2)
          if(a<b&&v<q)f.footprints.push({kind:kind==='wall'?'partition':'furniture',points:[[a,v],[b,v],[b,q],[a,q]]})
        }
      }
    }
    return p
  }
  function plate(a,b,v,q,y){
    function strip(l,r,i,j){
      if(r>l&&j>i)add((l+r)/2,(i+j)/2,y-.12,r-l,.24,j-i,ash,'deck')
    }
    if(a>=-.5||b<=-3.5||v>=35.35||q<=32.8)return strip(a,b,v,q)
    strip(a,b,v,32.8);strip(a,b,35.35,q)
    strip(a,-3.5,Math.max(v,32.8),Math.min(q,35.35))
    strip(-.5,b,Math.max(v,32.8),Math.min(q,35.35))
  }
  function room(f,a,b,start,end,title='',kind='hall'){
    f.rooms.push({id:f.id+'-'+f.rooms.length,x:a,z:-end,w:b-a,d:end-start,name:title,kind})
    if(f!==g&&kind!=='stairs')plate(a,b,start,end,f.y)
  }
  const locate=(f,x,d)=>f.rooms.find(r=>x>=r.x-.0001&&x<=r.x+r.w+.0001&&d>=-r.z-r.d-.0001&&d<=-r.z+.0001)
  const gap=(f,x,d,w,side=false)=>f.doors.push([x,-d,side?0:w,side?w:0])
  room(g,L,-1,.34,15,'Librairie','room')
  room(g,-1,R,.34,15,'Accueil')
  room(g,-.4,3.3,15,17)
  room(g,1.8,3.3,17,28.4)
  room(g,1.8,R,28.4,33)
  room(g,L,-.4,15,30.4,'Espace éducatif','room')
  room(g,L,1.8,30.4,36.8)
  room(g,L,1.8,36.8,43,'Réserve','room')
  room(m,L,-.4,30,35.45)
  room(g,1.8,R,33,43)
  room(g,L,R,43,64.5,'Salle 1','room')
  room(g,L,R,64.5,75,'Salle 2','room')
  room(m,-.4,1.8,22.4,25)
  room(m,L,-.4,20,30,'Petit Café','room')
  room(u,L,1.8,.34,12,'Salle 7','room')
  room(u,-2.2,1.8,12,16)
  room(u,L,-.4,16,30.4,'Salle 6','room')
  room(u,1.8,R,12,30.4)
  room(u,L,R,30.4,43,'Salle 5','room')
  room(u,L,R,43,61,'Salle 4','room')
  room(u,L,R,61,75,'Salle 3','room')
  // Keep the original gallery label and snap the room readout to
  // that same gallery across its continuation. No duplicate map title.
  const returns504=new Map()
  for(const f of [g,u]){
    const gallery=f.rooms[f.rooms.length-1]
    room(f,north504,south504,75,tail504,'','room')
    gap(f,axis504,75,mouth504)
    returns504.set(f.rooms[f.rooms.length-1],gallery.name)
  }
  gap(g,0,.34,2.16)
  g.features.push({kind:'exit',publicEntry:true,outdoors:true,id:id+'-west',name,x:0,z:track,to:[]})
  const flights=[{from:g,to:m,d:17},{from:m,to:u,d:25}]
  for(const {from,to,d} of flights){
    room(from,-.4,1.8,d,d+2.7,'','stairs')
    room(to,-.4,1.8,d+2.7,d+5.4,'','stairs')
    const connectionId=id+'-stair-'+from.id
    for(const f of [from,to]){
      const start=f===from
      f.features.push({id:connectionId+'-'+f.id,kind:'stairs',connectionId,
        to:[start?to.id:from.id],x:.7,z:-(start?d-.55:d+5.95),name:start?'Montée':'Descente'})
    }
    for(let k=0;k<18;k++){
      const h=from.y+.175*(k+1),v=d+.3*(k+.5)
      add(.7,v,(h+from.y)/2,2.2,h-from.y,.3,white,'deck')
      add(.7,v-.13,h+.003,2,.006,.033,metal)
      for(const side of signs)add(.7+side*1.06,v,h+.36,.08,1.38,.3,white,'wall')
    }
  }
  function wall(a,b,v,q,y,h,color=white){
    add((a+b)/2,(v+q)/2,y+h/2,b-a,h,q-v,color,'wall')
  }
  function partition(f,d,a,b,x,w,h){
    wall(a,x-w/2,d-.09,d+.09,f.y,h)
    wall(x+w/2,b,d-.09,d+.09,f.y,h)
    wall(x-w/2,x+w/2,d-.09,d+.09,f.y+2.6,h-2.6)
    gap(f,x,d,w)
  }
  plate(L,R,0,15,0);plate(L,3.3,15,28.4,0);plate(L,R,28.4,tail504,0)
  for(let d=1;d<15;d++)add(-.375,d,.002,R-L,.004,.012,'#91928f')
  for(let x=-5;x<6;x++)add(x,7.5,.002,.012,.004,15,'#91928f')
  // Ground passage alongside the guarded basement stair and enclosed service core.
  wall(L,-.4,14.86,15,0,6.06)
  wall(-.54,-.4,15,30.4,0,3.15)
  partition(g,30.4,L,-.4,-4,1.6,2.91)
  partition(g,36.8,L,1.8,.57,1.45,6.06)
  wall(-.4,1.8,22.4,30.4,0,2.91)
  add(.7,27.7,3.03,2.2,.24,5.4,white,'deck')
  wall(1.72,1.8,17,22.4,0,2.91)
  wall(-.52,-.4,30,30.4,m.y,2.91)
  wall(1.66,1.8,30.4,31,0,6.06)
  gap(g,1.73,32,2,true)
  wall(1.66,1.8,33,43,0,6.06)
  wall(L,1.8,42.8,43,0,6.06)
  wall(L,L+.12,.46,14.9,6.06,5.54)
  wall(3.3,3.39,15,28.4,0,1.15)
  wall(3.3,R,28.31,28.4,0,1.15)
  for(const d of [43,64.5])partition(g,d,d===43?1.8:L,R,3.18,1.93,6.06)
  wall(L,axis504-mouth504/2,74.84,75,0,11.6)
  wall(axis504+mouth504/2,R,74.84,75,0,11.6)
  wall(north504-.16,north504,75,back504,0,11.6)
  wall(south504,south504+.16,75,back504,0,11.6)
  wall(north504-.16,south504+.16,back504,tail504,0,11.6)
  // Keep both end bays clear. No documented fixed hang or rear entry.
  for(const f of [g,u]){
    const ceiling=f===g?6.06:11.6
    add(.14,77.4,ceiling-.095,.08,.19,4.8,white)
    for(const d of [75.84,77.32,78.8]){
      add(.14,d,ceiling-.254,.14,.128,.14,metal)
      add(.14,d,ceiling-.33,.126,.024,.126,LANTERN)
      lights.push({position:[.14,ceiling-.35,-d],floorId:f.id})
    }
  }
  // Petit Café on the north side. Two ribbon lights in each recessed
  // bay, bounded by the actual mounted stone piers (OSM 54188994).
  // Openings are fitted, not surveyed. Pass the same intervals to both
  // wall skins. An unrecognised facade stays intact.
  const ribbons=[[1.02,1.49],[2.34,2.62]],bays=[]
  for(let i=0;i<rim.length;i++){
    const [x,z]=rim[i],[u,v]=rim[(i+1)%rim.length]
    if(Math.max(x,u)>-6||Math.abs(u-x)>.42||Math.abs(z-v)<2.4)continue
    const a=Math.max(20.38,Math.min(-z,-v)+.22),b=Math.min(29.62,Math.max(-z,-v)-.22)
    if(b-a<1.4)continue
    bays.push({i,a,b,at:d=>x+(u-x)*(d+z)/(z-v)})
  }
  wall(R-.12,R,14.9,75,0,11.6)
  let cursor=14.9
  for(const {a,b,at} of bays.sort((p,q)=>p.a-q.a)){
    wall(L,L+.12,cursor,a,0,11.6)
    cursor=b
    let bottom=0
    for(const [low,high] of ribbons){
      const y=m.y+low,h=high-low
      wall(L,L+.12,a,b,bottom,y-bottom)
      wall(L+.035,L+.085,a,b,y,h,'glass')
      for(const d of [a,(a+b)/2,b])add(L+.07,d,y+h/2,.14,h,.048,metal)
      // Full-depth reveals to the surveyed face, including the jambs.
      for(const d of [a,b])add((at(d)+L)/2,d,y+h/2,L-at(d),h,.045,stone)
      for(const t of [y-.02,y+h+.02]){
        const edge=Math.min(at(a),at(b))
        add((edge+L+.15)/2,(a+b)/2,t,L+.15-edge,.04,b-a,stone)
      }
      bottom=y+h
    }
    wall(L,L+.12,a,b,bottom,11.6-bottom)
  }
  wall(L,L+.12,cursor,75,0,11.6)
  // Café landing opens to the north. Continuous parapets guard the atrium.
  wall(L,-.4,20,20.14,m.y,2.91)
  partition(m,29.93,L,-.4,-3.2,1.55,2.91)
  wall(-.52,-.4,30.4,35.45,m.y,2.91)
  wall(L,-.4,35.35,35.45,m.y,2.91)
  for(const [v,q] of [[20,22.4],[25,30]])wall(-.52,-.4,v,q,m.y,2.91)
  gap(m,-.4,23.7,2.6,true)
  wall(1.69,1.8,22.4,25,m.y,1.05)
  wall(1.8,R,12,12.12,u.y,1.1)
  wall(1.8,1.91,16,30.4,u.y,1.1)
  wall(-.4,1.8,15.88,16,u.y,1.1)
  wall(-2.2,-2.08,12,16,u.y,1.1)
  wall(1.68,1.8,.34,12,u.y,5.3)
  partition(u,12,L,1.8,-1.13,1.76,5.3)
  partition(u,16,L,-.4,-1.24,1.6,5.3)
  wall(-.52,-.4,16,30.4,u.y,5.3)
  wall(L,-.4,30.32,30.48,u.y,5.3)
  for(const d of [43,61])partition(u,d,L,R,2.6,2.12,5.3)
  // The attic deck forms the gallery ceiling.
  // Glazed lobby returns, cast stone reveals, plinths and recessed entrance.
  for(const x of [L+.06,R-.06]){
    wall(x-.06,x+.06,.34,14.9,0,.54,stone)
    wall(x-.06,x+.06,.34,14.9,5.5,6.1,stone)
    wall(x-.04,x+.04,.34,14.9,.54,4.96,'glass')
    for(let k=0;k<=6;k++){
      const d=.34+k*14.56/6
      add(x,d,3,.2,5.1,.14,metal)
      if(k%2===0)add(x,d,3,.36,6,.42,stone,'wall')
    }
    add(x,7.62,3.6,.16,.08,14.56,metal)
  }
  for(const k of signs){
    const a=k<0?-6.86:2.45,b=k<0?-2.45:5.96
    wall(a,b,-.04,.46,0,11.6,stone)
    wall(Math.min(k*1.08,k*2.45),Math.max(k*1.08,k*2.45),.18,.23,0,2.7,'glass')
    for(const x of [1.112,2.4])add(k*x,.2,1.35,.064,2.7,.13,metal)
    for(const x of [3.02,4.46]){
      add(k*x,-.58,.74,1.21,1.48,1.44,stone,'wall')
      add(k*x,-.58,1.52,1.3,.15,1.52,white)
      add(k*x,-.55,5.25,.86,7.32,1,stone,'wall')
      for(let j=-2;j<=2;j++)add(k*x+j*.16,-1.056,5.25,.054,7.3,.025,'#b9ac95')
      add(k*x,-.55,8.97,1.21,.24,1.29,white)
    }
  }
  wall(5.1,5.96,.46,1.02,0,11.6,stone)
  add(5.982,.41,1.34,.042,1.03,.95,null,'wall')
  wall(-2.45,2.45,.16,.25,2.7,3.36,'glass')
  for(const y of [2.72,4.42,6])add(0,.2,y,4.9,.1,.2,metal)
  for(const x of [-1.1,0,1.1])add(x,.2,4.38,.066,3.36,.19,metal)
  wall(-2.45,2.45,.1,.34,6.06,5.54,stone)
  for(let n=0;n<32;n++){
    const t=(n+.5)/16-1,h=2.45*Math.sqrt(1-t*t)
    add(t*2.45,.045,6.06+h/2,4.9/32,h,.07,'#607580')
    add(t*2.45,-.025,6.06+h,4.9/32,.23,.18,white)
    add(t*6.4,-.48,10.03+.78*(1-Math.abs(t)),.4,.23,.98,white)
  }
  for(const y of [9.24,9.75,11.38])add(-.4,-.49,y,12.9,.23,1.58,stone)
  // Book spines, open display tables, reception and café furniture.
  for(let i=0;i<5;i++){
    const d=2.7+2.38*i
    add(-5.15,d,1.04,.46,2.08,2.34,wood,'fixture')
    for(let j=0;j<5;j++){
      add(-5.07,d,.1+.4*j,.65,.064,2.32,white)
      for(let k=0;k<14;k++)add(-4.85,d-1.04+.159*k,.27+.4*j,.22,.27+.035*((k+i)%3),.145,ink[(j+k+i)%6])
    }
  }
  for(const d of [4,8,12]){
    add(-2.72,d,.41,1.22,.82,2.35,white,'fixture')
    for(let j=0;j<12;j++)add(-2.99+j%3*.32,d-.75+Math.floor(j/3)*.5,.88,.3,.12,.42,ink[(d+j)%6])
  }
  add(3.21,7,.52,1.31,1.04,5.6,white,'fixture')
  add(3.21,7,1.07,1.42,.06,5.74,wood)
  for(const v of [5.4,8.6])add(3.34,v,1.33,.07,.46,.7,metal)
  // Rose Bakery, mezzanine. Nicolas Matheus, Paris je t'aime and NDA,
  // April 2024. Seating counts and fit are interpretive.
  // https://jeudepaume.org/visite/cafe-terrasse/
  // https://www.architecture-magazine-design.fr/invitation-a-une-pause-chez-rose-bakery/
  const cafe=(x,d,h,w,y,t,col,kind)=>add(x,d,m.y+h,w,y,t,col,kind)
  const charcoal='#29282a',cream='#f4eee1',bent=[]
  const dining={get inside(){
    const p=G.player?.pos
    if(!origin||!p||Math.abs(p.y-origin.y-floor-m.y)>.85)return false
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    return locate(m,x,-z)?.name==='Petit Café'
  }}
  cafe(-3.8,25,.006,3.84,.012,9.68,'#504e4c')
  // Central doorway and stair landing stay free, including the return.
  for(const d of [21.35,23.77,26.19,28.61]){
    const x=-5.27,chair=d>28?-3.65:-3.48
    cafe(x,d,.47,.74,.92,2.4,null,'fixture')
    cafe(x,d,.221,.64,.418,2.4,charcoal)
    for(let j=0;j<24;j++){
      const v=d-1.15+j*.1,col=j%2?charcoal:cream
      cafe(x+.04,v,.46,.65,.08,.1,col)
      cafe(x-.276,v,.68,.15,.48,.1,col)
    }
    cafe(x-.145,d+.68,.6795,.14,.359,.53,charcoal)
    seats.push([x+.09,d,m.y,Math.PI/2,1.12,.50,dining])
    cafe(-4.36,d,.39,.76,.76,.82,null,'fixture')
    cafe(-4.36,d,.745,.76,.05,.82,'#675956')
    cafe(-4.36,d,.38,.075,.68,.075,charcoal)
    cafe(-4.36,d,.03,.52,.036,.52,charcoal)
    // Front faces the table. The back, legs and seat share one anchor.
    cafe(chair,d,.453,.50,.882,.49,null,'fixture')
    for(const k of signs)for(const j of signs)
      cafe(chair+.159*k,d+.159*j,.229,.035,.434,.035,charcoal)
    bent.push([chair,d])
    seats.push([chair,d,m.y,-Math.PI/2,.48,.48,dining])
  }
  // Low service unit in the end bay, outside the turn from the stairs.
  cafe(-1.68,28.96,.52,1.82,1.04,.78,wood,'fixture')
  cafe(-1.68,28.96,1.069,1.9,.058,.86,cream)
  cafe(-1.75,29,1.285,.63,.37,.49,metal)
  for(const x of [-1.94,-1.71])cafe(x,28.73,1.32,.06,.12,.09,charcoal)
  for(const x of [-5.46,-1.07]){
    cafe(x,25,2.853,.074,.092,8.96,LANTERN)
    for(const d of [22.1,25,27.9])lights.push({position:[x,m.y+2.78,-d],floorId:m.id})
  }
  for(const d of [20.56,29.44])cafe(-3.265,d,2.853,4.316,.092,.074,LANTERN)
  for(const f of [g,u])for(const r of f.rooms){
    if(!r.name.startsWith('Salle'))continue
    const d=-r.z-r.d/2,x=r.x+r.w*.45
    if(r.w>7){
      const gallerySeat={get inside(){
        const p=G.player?.pos
        if(!origin||!p||floor==null||Math.abs(p.y-origin.y-floor-f.y)>.85)return false
        const [a,z]=local(p.x-origin.x,p.z-origin.z)
        return locate(f,a,-z)===r
      }}
      seats.push([x,d,f.y,0,2.78,.49,gallerySeat])
      add(x,d,f.y+.245,2.78,.49,.66,'#344c61','fixture')
    }
    for(const side of signs){
      if(side===1&&r.w<7)continue
      const a=side<0?r.x+.18:r.x+r.w-.18
      for(let j=0;j<Math.floor(r.d/3);j++){
        const v=-r.z-r.d+(j+.5)*r.d/Math.floor(r.d/3)
        add(a,v,f.y+1.61,.08,1.55,2.1,metal)
        add(a-side*.05,v,f.y+1.61,.04,1.47,2.02,white)
        for(let k=0;k<5;k++)add(a-side*.08,v-.68+.34*k,f.y+1.61,.023,
          1.16-.1*((j+k)%4),.34,ink[(j+k+Math.round(d))%6])
      }
    }
  }
  for(const [f,a,b,y,x] of [[g,2,14,5.35,0],[g,16,42,2.66,2.9],[g,45,75,5.38,0],
    [u,2,12,11,-2],[u,17,30,11,-3],[u,33,75,11,.85]]){
    add(x,(a+b)/2,y,.09,.075,b-a,metal)
    for(let d=a+.5;d<b;d+=3){
      add(x,d,y-.13,.21,.22,.21,metal)
      add(x,d,y-.25,.19,.04,.19,LANTERN)
      lights.push({position:[x,y-.29,-d],floorId:f.id})
    }
  }
  // Main landing and south return to Terrasse du Jeu de Paume. Path
  // 741830415, memorial 4655962859. Widths from front and oblique views.
  // https://www.eutouring.com/tuileries_gardens_b15_DSC04615TA_lrg.jpg
  // https://www.eutouring.com/tuileries_gardens_b15_DSC04605TA_lrg.jpg
  // https://commons.wikimedia.org/wiki/File:Plaque_Rose_Valland.jpg
  const rise=.20,edge=2.34,toe=5.88,back=1.41,nose=3.14,stepEnd=3.52
  // Lower promenade. 18 risers between landings, sightline along the south wall.
  const descent=[[g,mez,15],[mez,bas,23]]
  room(mez,L,1.55,0,15,'Réserve librairie','room')
  room(mez,L,1.55,15,23,'Petit Studio','room')
  room(mez,L,1.55,23,30,'Studio','room')
  room(mez,L,1.55,30,37)
  room(mez,L,1.55,37,56,'Atelier','room')
  room(mez,L,1.55,56,80,'Réserve technique','room')
  room(mez,1.55,3.3,0,28.4)
  room(mez,3.3,R,0,15)
  room(mez,3.3,R,20.4,23)
  room(mez,1.55,R,28.4,80)
  room(bas,L,R,0,19,'Cinéma','room')
  room(bas,L,R,19,23,'Foyer')
  room(bas,L,3.3,23,28.4)
  room(bas,L,R,28.4,37)
  room(bas,L,1.55,37,41,'Vestiaire','room')
  room(bas,L,1.55,41,46,'Toilettes','restroom')
  bas.features.push({id:id+'-wc',kind:'restroom',name:'Toilettes',x:.55,z:-43.5,estimated:true,to:[]})
  room(bas,L,1.55,46,56,'Bureau librairie','room')
  room(bas,L,1.55,56,65,'Régie','room')
  room(bas,L,1.55,65,80,'Réserve','room')
  room(bas,1.55,R,37,80)
  room(att,L,1.55,0,15,'Bureaux','room')
  room(att,L,1.55,15,26,'Administration','room')
  room(att,L,1.55,26,30,'Bureau','room')
  room(att,L,1.55,30,37)
  room(att,L,1.55,37,54,'Bureaux','room')
  room(att,L,1.55,54,80,'Local technique','room')
  room(att,1.55,R,0,80)
  for(const [from,to,d] of descent){
    room(from,3.3,R,d,d+2.7,'','stairs')
    room(to,3.3,R,d+2.7,d+5.4,'','stairs')
    const connectionId=id+'-south-'+from.id
    for(const f of [from,to]){
      const down=f===from
      f.features.push({kind:'stairs',id:connectionId+'-'+f.id,connectionId,
        x:4.16,z:-(down?d-.55:d+5.95),name:down?'Descente':'Montée',to:[down?to.id:from.id]})
    }
    for(let k=0;k<18;k++){
      const y=from.y-.175*(k+1),v=d+.3*(k+.5)
      add(4.2,v,y-.09,1.8,.18,.3,ash,'deck')
      add(4.2,v+.13,y+.003,1.55,.006,.033,metal)
      add(3.345,v,y+.45,.09,1.16,.3,white,'wall')
      add(4.91,v,y+.91,.068,.06,.3,metal)
    }
  }
  // Seal the floor-edge thickness at the open stairwell on the south wall.
  // The runs and both landings stay open across their full walkable width.
  wall(R-.12,R,15,28.4,-.24,.24)
  wall(R-.12,R,23,28.4,mez.y-.24,.24)
  wall(3.3,3.39,15,20.4,mez.y,3.15)
  wall(3.3,R,14.9,15,mez.y,2.91)
  wall(3.3,3.39,23,28.4,mez.y,1.15)
  wall(3.3,R,28.31,28.4,mez.y,1.15)
  wall(3.3,3.39,23,28.4,bas.y,2.91)
  wall(3.3,R,22.9,23,bas.y,2.91)
  partition(bas,19,L,R,3.2,1.94,2.91)
  for(const [f,cuts] of [[mez,[0,15,23,30,37,56,80]],[bas,[37,41,46,56,65,80]],[att,[0,15,26,30,37,54,80]]]){
    const h=f===att?3.56:2.91,y=f.y
    wall(L,L+.12,0,80,y,h);wall(R-.12,R,0,80,y,h)
    wall(L,R,0,.14,y,h,f===att?stone:white);wall(L,R,79.86,80,y,h)
    for(let i=1;i<cuts.length;i++){
      const a=cuts[i-1],b=cuts[i],v=(a+b)/2
      if(a>0)wall(L,1.55,a-.07,a+.07,y,h)
      if(a!==30){
        const gate=a===41?1.65:1.5
        wall(1.48,1.62,a,v-gate/2,y,h)
        wall(1.48,1.62,v+gate/2,b,y,h)
        wall(1.48,1.62,v-gate/2,v+gate/2,y+2.36,h-2.36)
        gap(f,1.55,v,gate,true)
        for(const sign of signs)add(1.55,v+sign*(gate/2+.04),y+1.18,.17,2.36,.08,wood)
      }
      if(a===30)continue
      add(-2,v,y+h-.065,2.42,.09,.16,LANTERN)
      lights.push({position:[-2,y+h-.14,-v],floorId:f.id})
    }
    for(let d=3;d<80;d+=6){
      add(2.5,d,y+h-.07,.14,.1,2.5,LANTERN)
      lights.push({position:[2.5,y+h-.15,-d],floorId:f.id})
    }
  }
  add(-.375,40,15.48,R-L,.16,80,stone,'deck')
  function chair(f,x,d,w=.54,yaw=0){
    const r=locate(f,x,d)
    const use={get inside(){
      const p=G.player?.pos
      if(!origin||!p||Math.abs(standing()-f.y)>.75)return false
      const [a,z]=local(p.x-origin.x,p.z-origin.z)
      return locate(f,a,-z)===r
    }}
    seats.push([x,d,f.y,yaw,w,.46,use])
    const col=f===bas&&d<19?'#771538':'#395161'
    add(x,d,f.y+.42,w,.08,.44,col,'fixture')
    add(x,d+.22*Math.cos(yaw),f.y+.64,w,.62,.07,col,'fixture')
    add(x,d,f.y+.19,.11,.38,.14,metal)
    add(x,d,f.y+.025,w*.75,.05,.38,metal)
  }
  function desk(f,x,d,office=true){
    add(x,d,f.y+.385,1.88,.77,.86,null,'fixture')
    for(const k of signs)add(x+k*.82,d,f.y+.36,.055,.72,.78,metal)
    add(x,d,f.y+.745,1.88,.05,.86,wood)
    for(let k=-3;k<=3;k++)add(x,d+k*.112,f.y+.772,1.86,.004,.008,'#965f43')
    if(office){
      add(x,d-.24,f.y+.89,.09,.24,.1,metal)
      add(x,d-.24,f.y+1.18,.71,.42,.055,metal)
      add(x,d-.207,f.y+1.18,.66,.37,.012,'#496577')
      add(x,d+.12,f.y+.79,.45,.033,.16,'#696d71')
    }
    chair(f,x,d+1.15)
  }
  function racks(f,a,b){
    for(let d=a;d<b;d+=2.4){
      add(-5.25,d,f.y+1,.72,2,2.26,metal,'fixture')
      for(let k=0;k<4;k++){
        add(-5.19,d,f.y+.3+.49*k,.69,.36,2.12,k%2?stone:wood)
        add(-4.84,d,f.y+.3+.49*k,.02,.1,.38,white)
      }
    }
  }
  for(const [f,a,b] of [[mez,1.6,14],[mez,39,55],[mez,58,79],[bas,67,79],[g,38.3,42],[att,56,78]])racks(f,a,b)
  for(const [f,ds] of [[g,[17,21,25]],[mez,[17,25,41,48]],[bas,[48,52,59,62]],[att,[2,7,11,17,22,27,39,45,50]]]){
    for(const d of ds)desk(f,-2,d,f===bas||f===att)
  }
  for(const d of [57,63,69,75]){
    add(-1.8,d,att.y+1,2.5,2,2.45,'#838e91','fixture')
    for(let k=0;k<9;k++)add(-.53,d,att.y+.5+k*.14,.045,.046,1.93,metal)
  }
  for(const f of [g,mez])for(const d of f===g?[15.15]:[15.16,23.16]){
    add(-2,d,f.y+1.65,3.5,1.76,.05,metal)
    add(-2,d+.03,f.y+1.65,3.37,1.64,.015,white)
  }
  for(const d of [3,8,13,18]){
    add(-.375,d,bas.y+2.78,1.25,.08,.14,LANTERN)
    lights.push({position:[-.375,bas.y+2.7,-d],floorId:bas.id})
  }
  // Cinema opens westward, two banks of five with a clear centre aisle.
  add(-.375,.23,bas.y+1.48,7.4,2.69,.14,metal,'fixture')
  add(-.375,.31,bas.y+1.48,7.15,2.5,.025,white)
  for(let i=0;i<9;i++)for(const k of signs)for(let j=0;j<5;j++)
    chair(bas,-.375+k*(1.14+j*.67),4+i*1.51,.62)
  for(const k of signs)for(let i=0;i<16;i++)
    add(-.375+k*5.27,1+i*1.1,bas.y+1.46,.14,2.72,.92,i%2?'#381229':'#341026','fixture')
  add(-.375,9.5,bas.y+2.885,R-L-.24,.05,18.72,'#241926')
  for(const k of signs)add(-.375+k*5.19,9.25,bas.y+.49,.025,.98,17.6,'#72122f')
  racks(bas,39,40)
  add(-2,38.2,bas.y+.51,3,1.02,.68,wood,'fixture')
  add(-2,38.2,bas.y+1.05,3.12,.06,.76,white)
  for(const d of [42.33,44.68]){
    add(-1,d+(d<43?-1:1),bas.y+.34,.32,.68,.28,stone)
    add(-5.4,d,bas.y+.45,.34,.9,.56,white,'fixture')
    add(-4.98,d,bas.y+.21,.56,.42,.48,white,'fixture')
    add(-4.98,d,bas.y+.423,.34,.006,.27,'#9eacb0')
    add(-5.46,d+.54,bas.y+.73,.56,.045,.045,metal)
    add(-1,d+(d<43?-1:1),bas.y+.77,.74,.2,.5,white,'fixture')
    add(-1,d+(d<43?-1:1),bas.y+.875,.54,.012,.32,'#a8c6cd')
  }
  for(const k of signs){
    add(-1,43.5+k*2.12,bas.y+.954,.05,.19,.05,metal)
    add(-1,43.5+k*2.04,bas.y+1.04,.05,.045,.2,metal)
    add(-1,43.5+k*2.4,bas.y+1.54,.8,.74,.034,'#a7b9bd')
  }
  wall(L,-2.45,43.44,43.56,bas.y,2.24)
  for(const d of [42.25,44.75]){
    wall(-2.52,-2.4,d-1.25,d-.66,bas.y,2.24)
    wall(-2.52,-2.4,d+.66,d+1.25,bas.y,2.24)
    gap(bas,-2.46,d,1.32,true)
  }
  add(-2,22,2.77,.18,.08,11,LANTERN)
  lights.push({position:[-2,2.7,-22],floorId:g.id})
  // Below the lowest car stop, never flush with the moving car deck.
  add(-2,34.075,bas.y-.58,3,.24,2.55,metal,'deck')
  const liftId=id+'-ascenseur'
  let bank
  plans.sort((a,b)=>a.y-b.y)
  for(const f of plans){
    f.rooms.unshift({id:liftId+f.id,x:-3.38,z:-35.23,w:2.76,d:2.43,name:'Ascenseur',kind:'lift',estimated:true})
    gap(f,-2,32.8,1.56)
    f.features.push({kind:'lift',connectionId:liftId,id:liftId,x:-2,z:-32.8,liftDir:1,
      name:'Ascenseur',shaftClear:true,to:plans.filter(o=>o!==f).map(o=>o.id)})
  }
  const shaft=[[-2,-35.29,2.8,.12],...signs.flatMap(k=>[[-2+k*1.44,-34.075,.12,2.55],[-2+k*1.11,-32.745,.66,.03]])]
  for(const [x,z,w,d] of shaft){
    obstacles.push([x,bas.y,z,w,21.79,d])
    for(const f of plans)f.footprints.push({kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  function mountBank(parent,T,store,solid,offset){
    const Y=floor+offset.y
    if(bank&&bank.Y===Y&&bank.ox===offset.x&&bank.oz===offset.z){
      for(const q of bank.contacts)store.add(q)
      parent.add(bank.root)
    }else{
      bank?.lift.dispose()
      const root=new T.Group(),contacts=[],items=[]
      const [a,b]=world(0,0)
      root.position.set(a,floor,b);root.rotation.y=angle;parent.add(root)
      function contact(x,z,w,d,lo,hi,kind='smooth'){
        const [u,v]=world(x,z)
        const q=solid(u+offset.x,v+offset.z,w/2,d/2,angle,Y+lo,Y+hi,kind,{noGrip:true})
        contacts.push(q);store.add(q);return q
      }
      const box=(...args)=>items.push(args)
      const levels=['0','1','2','-1','-2','3']
      const p=G.player?.pos
      if(p){
        const [x,z]=local(p.x-offset.x,p.z-offset.z)
        if(Math.abs(x+2)<1.42&&z< -32.8&&z> -35.35)
          levels.sort((a,b)=>Math.abs(plans.find(f=>f.id===a).y+Y-p.y)-Math.abs(plans.find(f=>f.id===b).y+Y-p.y))
      }
      const lift=installLifts({T,root,base:Y,plans,zone(){},box,
        wall(x,y,z,w,h,d,col){
          box(x,y+h/2,z,w,h,d,col)
          contact(x,z,w,d,y,y+h)
        },
        liftBanks:[{id:liftId,name:'Ascenseur',xs:[-2],z:-32.8,dir:1,levels,
          labels:{'-2':'Cinéma','-1':'Studio','0':'Accueil','1':'Petit Café','2':'Galeries','3':'Bureaux'}}]})
      lift.bind((x,z)=>contact(x,z,1.56,.085,-6.5,15.49))
      const h=lift.surface(-2,-34.075)
      const car=contact(-2,-34.075,2.78,2.55,h-.17,h,'roof')
      const roof=contact(-2,-34.075,2.78,2.5,h+2.585,h+2.715,'roof')
      const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.56}),items.length)
      items.forEach(([x,y,z,w,t,d,col],i)=>{
        mesh.setMatrixAt(i,new T.Matrix4().makeScale(w,t,d).setPosition(x,y,z))
        mesh.setColorAt(i,new T.Color(col))
      })
      root.add(mesh)
      bank={lift,Y,root,contacts,car,roof,ox:offset.x,oz:offset.z}
    }
    const session=bank
    parent.addEventListener('removed',function release(){
      parent.removeEventListener('removed',release)
      if(session.root.parent!==parent)return
      session.lift.dispose()
      if(bank===session)bank=null
    })
  }
  function updateBank(){
    const b=bank,p=G.player?.pos
    if(!b||!p)return
    const [x,z]=local(p.x-b.ox,p.z-b.oz),near=Math.abs(x+2)<4&&Math.abs(z+33)<5
    if(!near&&!b.active)return
    b.lift.tick(x,z,p.y-b.Y,near)
    const h=b.lift.surface(-2,-34.075)
    b.car.top=b.Y+h;b.car.lo=b.car.top-.17
    b.roof.lo=b.car.top+2.585;b.roof.top=b.car.top+2.715
    b.active=near||!plans.some(f=>Math.abs(f.y-h)<.00001)
  }
  const court=[],moving=[],still=obstacles.length
  let floor,origin,terrain,last=0,makeHit,makeSash,mountOwner
  // The slot belongs to this survey and streamed parent. Visual-only
  // refreshes can reuse a parent or build a new one before the old retires.
  const slabOwners=new WeakMap()
  function bindMuseumGround(ground,parent){
    if(!ground||!parent)return
    const old=slabOwners.get(parent)
    if(old?.ground===ground)return
    old?.release()
    slabOwners.delete(parent)
    const [ox,oz]=world(0,0)
    // The shader projects depth as -localZ. Stop at the paving seam.
    const release=bindVisitSlab(ground,parent,[ox,oz,c,s],[[L,R,0,tail504]])
    if(release)slabOwners.set(parent,{ground,release})
    // bindVisitSlab retires on removed and binds on added. No global
    // reference to a discarded parent, no teardown of a replacement slot.
  }
  function fitCourt(){
    court.length=0
    const grade=(x,z)=>terrain(...world(x,z))-floor
    // Order around each quadrilateral: rear left, front left, front right, rear right.
    function strip(a,b,l,r,p,q,v,t){
      if(![a,b,l,r,p,q,v,t].every(Number.isFinite)||b<=a||r<=l)throw Error('Jeu de Paume terrace')
      const sample=(x,z)=>{
        const u=Math.max(0,Math.min(1,(x-a)/(b-a))),w=Math.max(0,Math.min(1,(z-l)/(r-l)))
        return w>=u?p+(q-p)*w+(v-q)*u:p+(t-p)*u+(v-t)*w
      }
      court.push({a,b,l,r,p,q,v,t,sample})
    }
    strip(-edge,edge,0,nose,0,0,0,0)
    // One exposed lower tread between the landing and the forecourt.
    for(let n=0;n<8;n++){
      const a=edge*(n/4-1),b=edge*((n+1)/4-1)
      const y=grade(a,stepEnd)/2,h=grade(b,stepEnd)/2
      strip(a,b,nose,stepEnd,y,y,h,h)
    }
    for(let n=0;n<4;n++){
      const l=back+(nose-back)*n/4,r=back+(nose-back)*(n+1)/4
      strip(edge,toe,l,r,0,0,grade(toe,r),grade(toe,l))
    }
  }
  // Both leaves pivot out onto the landing. Resolve contact, visible sash
  // and floor review from the same angle, including a streamed return.
  const reach=1.046,half=reach/2,segments=12
  for(const k of signs){
    const rows=Array.from({length:segments},()=>[0,0,track,0,2.66,0])
    moving.push({k,rows,theta:0})
  }
  function poseLeaf(leaf,theta){
    const {k,group,hit,rows}=leaf
    const C=Math.cos(theta),S=Math.sin(theta)
    const x=k*(reach-half*C),z=track+half*S
    if(group){
      group.position.set(x,0,z)
      group.rotation.y=k*theta
    }
    if(hit){
      const [a,b]=world(x,z)
      hit.x=a+origin.x;hit.z=b+origin.z
      hit.c=Math.cos(angle+k*theta);hit.s=Math.sin(angle+k*theta)
    }
    for(let n=0;n<segments;n++){
      const row=rows[n],d=(n+.5)*reach/segments
      row[0]=k*(reach-d*C);row[2]=track+d*S
      row[3]=reach*C/segments+.056*S;row[5]=reach*S/segments+.056*C
    }
  }
  // A hinge can itself be occupied during streaming. Neither a candidate
  // angle nor an unmounted leaf is a valid contact or review obstacle.
  const reviewObstacles=()=>obstacles.slice(0,still).concat(moving.flatMap(({k,hit,group})=>
    hit&&group?[[k*reach,0,track+half,.056,2.66,reach]]:[]))
  function resetSashes(){
    makeSash=makeHit=mountOwner=null
    obstacles.length=still
    for(const leaf of moving){
      leaf.hit=leaf.group=null
      leaf.theta=0
    }
    last=0
  }
  function update(){
    const p=G.player?.pos
    if(!p||!origin||!makeHit||!makeSash)return
    const now=performance.now()
    if(last&&now-last<5)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const dy=p.y-origin.y-floor
    const radius=Math.max(.4,G.player.shape?.r||.4)+.028
    if(![x,z,dy,radius].every(Number.isFinite))return
    const active=dy> -1.95&&dy<2.75
    const target=active&&Math.abs(x)<3.2&&Math.abs(z-track)<4.25?Math.PI/2:0
    const delta=Math.min(.08,(now-last)/1000)*3.6
    last=now
    for(const leaf of moving){
      const a=reach-leaf.k*x,b=z-track
      const clearance=theta=>{
        const C=Math.cos(theta),S=Math.sin(theta)
        const d=Math.min(reach,Math.max(0,a*C+b*S))
        return Math.hypot(a-d*C,b-d*S)
      }
      if(!leaf.hit){
        // Retry each tick even when the desired angle is stationary.
        // No intermediate-angle fallback, no dormant solid in the grid.
        if(active&&clearance(target)<=radius+.002)continue
        leaf.theta=target
        leaf.group=makeSash(leaf)
        leaf.hit=makeHit()
        poseLeaf(leaf,target)
        obstacles.push(...leaf.rows)
        continue
      }
      if(target===leaf.theta)continue
      const next=leaf.theta+Math.max(-delta,Math.min(delta,target-leaf.theta))
      let safe=true
      if(active){
        const pad=reach*Math.abs(next-leaf.theta)/16
        for(let n=0;n<=8;n++){
          if(clearance(leaf.theta+(next-leaf.theta)*n/8)<=radius+pad){safe=false;break}
        }
      }
      if(safe){leaf.theta=next;poseLeaf(leaf,next)}
    }
  }
  function surface(x,d,feet){
    if(Math.abs(x+2)<1.38&&d>32.8&&d<35.23){
      const y=bank?.lift.surface(x,-d,undefined,feet)
      if(y==null)return
      const f=bank.lift.ridingFrom(x,-d)||plans.find(p=>Math.abs(y-p.y)<.1)
      if(f)return {f,y}
      return
    }
    if(x>=3.3&&x<=R)for(const [from,to,start] of descent){
      if(d>=start&&d<start+5.4){
        const y=from.y-.175*Math.min(18,1+Math.floor((d-start)/.3))
        if(Math.abs(feet-y)<1.6)return {y,f:d<start+2.7?from:to}
      }
    }
    if(x>=-.4&&x<=1.8)for(const {from,to,d:start} of flights){
      if(d>=start&&d<start+5.4){
        const y=from.y+.175*Math.min(18,1+Math.floor((d-start)/.3))
        if(Math.abs(feet-y)<1.6)return {y,f:d<start+2.7?from:to}
      }
    }
    for(const f of plans)if(Math.abs(feet-f.y)<1.55&&locate(f,x,d))return {f,y:f.y}
  }
  const standing=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  const art={id,door,entryId:id+'-west',approach:10,pitch:-.085,wall(){},floorMapBounds,
    components:[{id:'west-glass',glass:true,lightSource:false},...lights.map(({position,floorId},i)=>({
      id:'spot-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId,color:'#fff4dc',control:'always',groupId:id}}))],
    splitContact:i=>front(i)||bays.some(q=>q.i===i),tickEntry(){update();updateBank()},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>7||z>2||z< -tail504-1)return false
      update()
      const feet=standing()
      return obstacles.some(([a,y,v,w,h,t])=>y+h>feet+.15&&y<feet+1.88&&
        Math.abs(x-a)<w/2&&Math.abs(z-v)<t/2)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>6||z>5||z< -tail504)return
      update()
      if(z>=track&&z<=0&&Math.abs(x)<edge&&Math.abs(standing())<1.55)return floor
      if(z>0){
        const tile=court.find(t=>x>=t.a&&x<=t.b&&z>=t.l&&z<=t.r)
        if(tile)return floor+tile.sample(x,z)
        return
      }
      const p=surface(x,-z,standing())
      if(p)return floor+p.y
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+terrain(dx,dz)-floor
      if((z>=track&&feet>-.48&&feet<11.6)||feet<bas.y-.48||feet>att.y+1.48)return
      const p=surface(x,-z,feet)
      if(!p)return
      const r=locate(p.f,x,-z)
      if(!r)return
      return {name,building:id,plans,id:p.f.id,room:returns504.get(r)||r.name||name,x,z,planAngle:-angle,
        obstacles,reviewObstacles,outline:true,liftStops:bank?.lift.stops}
    },
    interior(b,{ground,store,offset,solid,T,parent}){
      terrain=ground
      bindMuseumGround(ground,parent)
      floor=ground(dx,dz)+rise
      origin=offset
      fitCourt()
      resetSashes()
      if(!store)return
      if(parent&&T)mountBank(parent,T,store,solid,offset)
      for(const {a,b,l,r,p,q,v,t,sample} of court){
        const [x,z]=world((a+b)/2,(l+r)/2),y=offset.y+floor
        store.add(solid(x+offset.x,z+offset.z,(b-a)/2,(r-l)/2,angle,
          y+Math.min(p,q,v,t)-.22,y+Math.max(p,q,v,t),'roof',{
            noGrip:true,sampleTop:(u,w)=>y+sample(...local(u-offset.x,w-offset.z))}))
      }
      for(const p of [...blocks,...slabs]){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle,y-p.h/2,y+p.h/2,
          p.deck?'roof':'wall',{noGrip:true}))
      }
      const sillY=offset.y+floor
      makeHit=()=>store.add(solid(dx+offset.x,dz+offset.z,half,.028,angle,sillY,sillY+2.66,'smooth',
        {sweepRadius:2.4,noGrip:true}))
    },
    roof(b,top){return {clipped:true,height:()=>top}},
    drawElevation(b,{i,box,quad,tri,T,parent,top,base:groundBase}){
      const a=rim[i],v=rim[(i+1)%rim.length]
      const bay=bays.find(q=>q.i===i)
      if(bay){
        const y=(floor??b.base+rise)+m.y
        const pt=(d,h)=>{const [x,z]=world(bay.at(d),-d);return [x,h,z]}
        const panel=(l,r,lo,hi)=>{
          if(a[1]>v[1])quad(pt(l,hi),pt(r,hi),pt(r,lo),pt(l,lo),stone)
          else quad(pt(r,hi),pt(l,hi),pt(l,lo),pt(r,lo),stone)
        }
        const low=groundBase-9
        panel(Math.min(-a[1],-v[1]),bay.a,low,top)
        panel(bay.b,Math.max(-a[1],-v[1]),low,top)
        let h=low
        for(const [l,r] of ribbons){
          panel(bay.a,bay.b,h,y+l)
          h=y+r
        }
        panel(bay.a,bay.b,h,top)
        return true
      }
      if(!front(i))return a[1]>=-15&&v[1]>=-15&&a[0]*v[0]>24
      if(i!==owner)return true
      const base=floor??b.base+rise
      b.doors.push({...door,y:base})
      bindMuseumGround(terrain,parent)
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle,p.color)
      }
      if(terrain){
        // These are the same triangles sampled by walkAt and climb contacts.
        const point=(x,y,z)=>{
          const [u,v]=world(x,z)
          return [u,base+y,v]
        }
        const fascia=(x,z,X,Z,h,H,low,Low)=>{
          quad(point(x,low,z),point(X,Low,Z),point(X,H,Z),point(x,h,z),'#a69b88')
        }
        const foot=(x,z)=>terrain(...world(x,z))-base-.04
        // Each paired column has a different footprint on the sloping terrace.
        for(const k of signs)for(const x of [3.02,4.46]){
          const x0=k*x-.605,x1=k*x+.605
          const corners=[[x0,-.14],[x1,-.14],[x1,1.3],[x0,1.3]]
          for(let j=0;j<4;j++){
            const [u,w]=corners[j],[U,W]=corners[(j+1)%4]
            fascia(U,W,u,w,0,0,Math.min(-.02,foot(U,W)),Math.min(-.02,foot(u,w)))
          }
        }
        for(const {a,b,l,r,p,q,v,t} of court){
          const A=point(a,p,l),B=point(a,q,r),C=point(b,v,r),D=point(b,t,l)
          tri(A,B,C,stone);tri(A,C,D,stone)
          if(l===nose){
            fascia(a,l,b,l,0,0,p,t)
            fascia(a,r,b,r,q,v,foot(a,r),foot(b,r))
          }
          if(a===-edge)fascia(a,l,a,r,p,q,foot(a,l),foot(a,r))
          if(b===edge&&l===0)fascia(b,back,b,0,0,0,foot(b,back),foot(b,0))
          if(b===edge&&l===nose)fascia(b,r,b,l,v,t,foot(b,r),foot(b,l))
          if(b===toe){
            if(l===back)fascia(b,l,a,l,t,p,foot(b,l),foot(a,l))
            if(r===nose)fascia(a,r,b,r,q,v,foot(a,r),foot(b,r))
          }
        }
        for(const z of [1.4,2.27,nose-.024])
          {const [x,v]=world(0,z);box(x,base+.001,v,edge*2,.002,.012,angle,'#968e82')}
      }
      const root=new T.Group()
      const [ox,oz]=world(0,0)
      root.position.set(ox,base,oz)
      root.rotation.y=angle
      parent.add(root)
      // Side face of the southern return. Original interpretive lettering,
      // never a facsimile of the memorial inscription or a second map pin.
      const tablet=new T.BoxGeometry(.042,1.03,.95)
      const limestone=new T.MeshStandardMaterial({color:0xd7c5ae,roughness:.87})
      const plate=new T.Mesh(tablet,limestone)
      plate.position.set(5.982,1.34,-.41)
      root.add(plate)
      const canvas=document.createElement('canvas')
      canvas.width=512;canvas.height=552
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='#d9c9bd';ctx.fillRect(0,0,512,552)
      for(let i=0;i<4800;i++){
        ctx.fillStyle=i%2?'#75544619':'#fff9f520'
        ctx.fillRect(i*137%512,i*97%551,1,2)
      }
      ctx.textAlign='center';ctx.fillStyle='#473c35';ctx.font='23px serif'
      ctx.fillText('1940 – 1944',256,86)
      ctx.font='bold 34px serif';ctx.fillText('ROSE VALLAND',256,159)
      ctx.font='23px serif'
      const lines=['Au Jeu de Paume, Rose Valland','a consigné en secret le parcours','des œuvres spoliées par les nazis.','Ses notes ont aidé à les retrouver','et à les rendre à leurs propriétaires.']
      lines.forEach((line,i)=>ctx.fillText(line,256,228+i*36))
      ctx.font='19px serif';ctx.fillText('27 AVRIL 2005',256,474)
      const lettering=new T.CanvasTexture(canvas)
      lettering.colorSpace=T.SRGBColorSpace
      const face=new T.PlaneGeometry(.947,1.027)
      const inscription=new T.MeshLambertMaterial({map:lettering})
      const textPlate=new T.Mesh(face,inscription)
      textPlate.rotation.y=Math.PI/2;textPlate.position.set(6.005,1.34,-.41)
      root.add(textPlate)
      const brass=new T.MeshStandardMaterial({color:0xb58d59,metalness:.42,roughness:.48})
      const stud=new T.CylinderGeometry(.016,.016,.043,10)
      for(const a of signs)for(const b of signs){
        const pin=new T.Mesh(stud,brass)
        pin.rotation.z=Math.PI/2;pin.position.set(6.004,1.34+a*.506,-.41+b*.393)
        root.add(pin)
      }
      parent.addEventListener('removed',function retire612(){
        parent.removeEventListener('removed',retire612)
        for(const item of [tablet,limestone,lettering,face,inscription,brass,stud])item.dispose()
        if(mountOwner===root)resetSashes()
      })
      for(const [x,d,y,yaw,width,height,room] of seats){
        const [a,z]=world(x,-d)
        const pose=new T.Matrix4().makeRotationY(angle+yaw)
        pose.scale(new T.Vector3(width/2.78,height/.52,1)).setPosition(a,base+y,z)
        addBench(parent,pose,origin,room)
      }
      const woodwork=new T.MeshStandardMaterial({color:charcoal,roughness:.48})
      const cushion=new T.CylinderGeometry(.235,.233,.04,24)
      const hoop=new T.TubeGeometry(new T.CatmullRomCurve3([
        [.18,.46,-.2],[.215,.76,-.2],[.215,.88,0],[.215,.76,.2],[.18,.46,.2]
      ].map(v=>new T.Vector3(...v))),22,.018,7,false)
      for(const [x,d] of bent){
        for(const shape of [cushion,hoop]){
          const piece=new T.Mesh(shape,woodwork)
          piece.position.set(x,m.y+(shape===cushion ? .46 : 0),-d)
          root.add(piece)
        }
      }
      const glass=new T.MeshStandardMaterial({color:0xb6cdd4,opacity:.24,transparent:true,
        roughness:.16,depthWrite:false})
      const geo=new T.BoxGeometry(),mesh=new T.InstancedMesh(geo,glass,panes.length)
      panes.forEach((p,n)=>mesh.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.t)
        .setPosition(p.x,p.y,p.z)))
      mesh.userData.lightSource=false
      mesh.onBeforeRender=update
      root.add(mesh)
      const rail=new T.MeshStandardMaterial({color:0x434949})
      mountOwner=root
      makeSash=leaf=>{
        const group=new T.Group()
        for(const [x,y,w,h,mat] of [[0,1.33,reach,2.66,glass],[-leaf.k*(half-.025),1.33,.05,2.66,rail],
          [leaf.k*(half-.025),1.33,.05,2.66,rail],[0,.08,reach,.12,rail],
          [0,2.61,reach,.08,rail],[0,1.19,reach,.042,rail]]){
          const bar=new T.Mesh(geo,mat)
          bar.position.set(x,y,0)
          bar.scale.set(w,h,mat===rail?.056:.026)
          group.add(bar)
        }
        root.add(group)
        return group
      }
      // Reattach already-safe leaves on a visual-only refresh. Do not
      // add a second solid or expose an unmounted sibling.
      for(const leaf of moving)if(leaf.hit){
        leaf.group=makeSash(leaf)
        poseLeaf(leaf,leaf.theta)
      }
      update()
      for(const [x,y,z,power,range] of [[-2,2.56,-22,12,8],[-.375,-3.73,-12,10,10],[1,-3.76,-31,15,10],
        [-1,-.64,-24,12,9],[-2,14.77,-28,14,10],[.14,5.71,-77.32,14,7],[.14,11.25,-77.32,14,7],[0,5.06,-5.5,18,10],[0,10.71,-33.5,18,10],
        [-5.46,m.y+2.78,-25,9,6],[-1.07,m.y+2.78,-25,9,6]]){
        const lamp=new T.PointLight(0xffeed9,power,range,2)
        lamp.position.set(x,y,z)
        root.add(lamp)
      }
      mesh.addEventListener('dispose',()=>{geo.dispose();glass.dispose();rail.dispose();woodwork.dispose();cushion.dispose();hoop.dispose()})
      return true
    }}
  return art
}
