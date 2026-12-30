// map-ref: q20981944-iziko-slave-lodge
// Iziko Slave Lodge / Slawelosie, Adderley Street. Ground visitor circuit, partial.
// https://www.iziko.org.za/museums/slave-lodge/
// https://www.iziko.org.za/exhibitions/new-slavery-exhibitions/
// https://www.iziko.org.za/wp-content/uploads/2024/05/4.2-Structural-Engineer-Specifications-ISL.pdf#page=2
// OpenFreeMap 20261220_080001_pt. Keep the complete unroofed court.
// Plan below, pp. 20-21. +12.660 vestibule, +13.110 hall, +12.600 east.
// Adderley: radial fanlight, round crest, fluted bays, dark louvres and brick paving.
// https://museumexplorer.co.za/wp-content/uploads/2023/02/Slave-Lodge-1-1024x784.jpg
// https://traveltalk.me.uk/wp-content/uploads/2013/02/p1100024.jpg
// Interior references for finishes and display types, not room assignment.
// https://hyperallergic.com/content/images/hyperallergic-newspack-s3-amazonaws-com/uploads/2019/01/aj_under-cover-of-darkness_hires_053.jpg
// https://dynamic-media-cdn.tripadvisor.com/media/photo-o/2e/ef/39/34/caption.jpg?h=446&s=1&w=674
// Fit, lighting, displays, leaf speeds and furnishings estimated. No office access.
import {handmade} from '../handmade.js'
import {t} from '../../i18n.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='Q20981944',name='Iziko Slave Lodge'
const source='https://www.iziko.org.za/wp-content/uploads/2024/05/4.1-Architectural-Specification-and-drawings-for-Iziko-Slave-Lodge-ISL.pdf#page=21'
const chalk='#f6efdc',sand='#dbcaa6',oak='#633f30',clay='#af664b',green='#24423c'
const brass='#c59b58',linen='#fff7e3',slate='#51494a',signs=[-1,1]
const court=[[1378,-30],[1373,-35],[1370,-32],[1384,-20],[1387,-15],[1387,-9],[1382,-4],[1377,-3],[1372,-4],[1356,-17],[1352,-12],[1357,-8],[1351,0],[1392,36],[1399,29],[1393,23],[1416,-3],[1422,2],[1426,-3],[1400,-26],[1397,-22],[1389,-29],[1392,-33],[1386,-39]]
const L=Math.hypot(53,61),c=-53/L,s=-61/L,angle=Math.atan2(s,c)
export function apply(data,frame,key,i,j){
  if(i!==9030||j!==9835)return
  const u=frame.span/4096
  const xy=([a,b])=>[(i-frame.ox)*frame.span+a*u,(j-frame.oz)*frame.span+b*u]
  // Join the uncut corners across the 9834/9835 clipping planes.
  // Clipped vertex means fall on opposite sides of their owning tiles.
  const outer=[[1321,-5],[1374,-66],[1467,14],[1414,76]].map(xy)
  const [X,Z]=xy([1394,5]),[a,b]=xy([1347.5,-35.5])
  const ox=a-c*.96,oz=b+s*.96
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const [px,pz]=xy([1433,8])
  if(!data.names?.some(([title,x,z])=>/Slave Lodge|Slawelosie/i.test(title)&&Math.hypot(x-px,z-pz)<2))return
  let host
  for(const cell of data.cells.values())for(const h of cell.houses){
    const [x,z]=local(h.x,h.z)
    if(Math.abs(x)>21||z>1||z< -62)continue
    if(host||h.authored||h.campusArt||h.model||h.protected||h.part||h.profile||h.lift||h.tiered||h.residence)return
    if(h.rim?.length!==2||!outer.every(([a,b])=>h.rim[0].some(([x,z])=>Math.hypot(a-x,b-z)<1.7)))return
    host=h
  }
  const k=key(X,Z)
  if(!host){
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
    host={x:X,z:Z,size:Math.abs(61*80+53*93)*u*u,lift:0}
    data.cells.get(k).houses.push(host)
  }
  const rim=[outer,court.map(xy)]
  const art=lodge(world,local,L*u/2)
  Object.assign(host,handmade,{name,rim,height:10.7,levels:2,shape:'flat',pitched:false,
    unknown:false,colour:sand,tile:chalk,anchor:art.door,campusArt:art})
  if(data.mask){
    const old=data.mask.paving
    data.mask.paving=(x,z)=>old?.call(data.mask,x,z)||art.paved(...local(x,z))
  }
}

function lodge(world,local,half){
  const [dx,dz]=world(0,0),[ex,ez]=world(0,-.08),door={x:ex,z:ez,length:1.98,width:1.98,normal:angle,primary:true}
  const rooms=[],obstacles=[],pieces=[],blocks=[],lights=[],glass=[],seats=[],leaves=[]
  const plan={building:id,id:'G',floorLabel:'G',revision:2,partial:true,estimated:true,y:0,source,
    rooms,footprints:[],furniture:[],windows:[],doors:[[0,-.08,1.98,0],[0,-1.64,1.98,0],
      [0,-5.62,4.3,0],[-4.2,-6.64,0,1.5],[-12.6,-6.64,0,1.64],[-14,-10.5,1.5,0],
      [-4.2,-3.14,0,1.22],[-5.58,-5.62,1.88,0],[4.2,-6.64,0,1.5],
      [-11.46,-7.66,1.88,0],[11.61,-7.66,2.12,0],
      [-10.86,-9.35,1,0],[11.84,-9.13,1.08,0]],
    features:[{id:id+'-main',x:0,z:-.08,kind:'exit',publicEntry:true,outdoors:true,name:'Adderley Street',to:[]},
      {id:id+'-desk',x:1.1,z:-3.72,kind:'service',get name(){return t('lodge.reception','Reception')},to:[]},
      {id:id+'-men',x:-10.86,z:-10.34,kind:'restroom',get name(){return t('lodge.men','Men’s restroom')},to:[]},
      {id:id+'-women',x:11.84,z:-10.34,kind:'restroom',get name(){return t('lodge.women','Women’s restroom')},to:[]}]}
  const plans=[plan]
  function room(id,name,l,r,a,b){
    rooms.push({id,name,x:l,w:r-l,z:-b,d:b-a,kind:'hall'})
  }
  room('porch','Entrance',-1.06,1.06,0,1.64)
  room('desk','Reception',-4.2,4.2,1.64,5.62)
  room('hall','Entrance and reception hall',-4.2,4.2,5.62,19)
  room('east','East hallway',-12.6,-4.2,5.62,7.66)
  room('one','Gallery 1',-18.36,-12.6,5.62,10.5)
  room('two','Gallery 2',-18.36,-12.6,10.5,16.65)
  // ISL drawing p21. Both public-side lobbies stop at closed lift walls.
  room('landing','Stairwell A landing',-6.92,-4.2,1.92,5.62)
  room('turn','East lobby',-12.6,-9.94,7.66,9.35)
  room('men',null,-12.6,-6.98,9.35,11.3)
  room('west','West hallway',4.2,10.55,5.62,7.66)
  room('lobby','West lobby',10.55,12.67,5.62,9.35)
  room('women',null,7.9,12.67,9.35,11.3)
  for(const r of rooms)if(!r.name){
    const mark=plan.features.find(f=>f.id===id+'-'+r.id)
    Object.defineProperty(r,'name',{enumerable:true,get:()=>mark.name})
  }
  const locate=(x,d)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&d>=-r.z-r.d-1e-6&&d<=-r.z+1e-6)
  const paved=(x,z)=>!!locate(x,-z)||z>=0&&z<=4&&Math.abs(x)<=1.35
  const clip=t=>Math.min(1,Math.max(0,t))
  function height(x,d){
    // Tile datums relative to reception FFL 12.660 m.
    if((d>7.66&&x<=-9.94)||(d>=9.35&&x<=-6.98))return -.06
    if(d>=9.35&&x>=7.9)return .21
    if(d>=5.62&&Math.abs(x)>4.2)return .45-(x<0?.51:.24)*clip((Math.abs(x)-7.42)/3.13)
    if(x<=-4.2&&d>=1.92)return .45
    if(x< -1.32&&d>=2.53&&d<=3.75)return .45*clip((-x-1.32)/2.88)
    if(d>=5.62)return .45
    if(d<4.63||Math.abs(x)>2.15)return 0
    return .15*Math.min(3,1+Math.floor((d-4.63)/.33))
  }
  function add(x,d,w,t,y,h,color,solid=false){
    const p={x,d,w,t,y,h,color}
    pieces.push(p)
    if(solid)blocks.push(p)
    return p
  }
  function wall(x,d,w,t,y=-.15,top=3.68,color=chalk){
    return add(x,d,w,t,y,top-y,color,true)
  }
  function pane(x,d,w,t,y,h){
    const p={x,d,w,t,y,h}
    glass.push(p);blocks.push(p)
  }
  // Adderley elevation. The two door sets are separated by a clear lobby.
  for(const k of signs){
    const edge=half+k*.96
    wall(k*(edge+1.06)/2,.21,edge-1.06,.42,-.65,10.7,sand)
    wall(k*2.64,1.03,3.16,1.22,0,3.68)
    for(const d of [.08,1.64])wall(k*1.065,d,.15,.18,0,3.4,green).jamb=true
    for(const x of [1.61,3.96,7.31]){
      for(const f of [-.16,0,.16])for(const y of [.7,4.74])
        add(k*x+f,-.395,.052,.04,y,3.45,'#d3c8b7')
      add(k*x,-.19,.56,.38,0,8.8,chalk)
      for(const y of [.14,.47,8.35,8.68])add(k*x,-.24,.78,.5,y,.19,linen)
    }
    for(const x of [5.6,9.4,12.36,15.25,18.12])for(const y of [.86,5.43]){
      add(k*x,-.055,1.23,.14,y,2.38,'#182525')
      for(const side of signs){
        add(k*x+side*.305,-.09,.58,.14,y,2.38,green)
      }
      for(let j=0;j<16;j++)add(k*x,-.175,1.12,.045,y+.07+j*.148,.036,'#3c574c')
      for(const f of [-.61,0,.61])add(k*x+f,-.192,.065,.05,y,2.38,'#172a26')
      add(k*x,-.18,1.46,.38,y-.12,.12,linen)
    }
    add(k*10.91,-.31,1.38,.09,2.05,6.52,k===1?'#ae5734':'#a48560')
    add(k*10.91,-.32,1.38,.1,1.41,.64,slate)
    for(let j=0;j<22;j++){
      const y=.26+j*.45
      if(y<8.83)add(k*(edge+7.63)/2,-.014,edge-7.63,.034,y,.018,'#b9a68d')
    }
    for(let j=0;j<22;j++)add(k*(.18+j*.333),-.344,.135,.22,8.7,.17,linen)
  }
  wall(0,.21,2.12,.42,3.4,10.7,chalk)
  wall(0,1.64,2.12,.18,3.4,3.68,oak)
  for(const y of [4.32,8.88,9.24,10.48])add(.96,-.23,2*half,.5,y,.18,chalk)
  add(0,-.21,2.78,.49,3.4,.23,linen)
  for(let j=0;j<10;j++)add(0,-.22,2.65-j*.255,.46,3.63+j*.061,.061,chalk)
  add(0,-.08,2.48,.24,4.25,.19,linen)
  // Tiled risers end exactly at the higher floor.
  for(let j=0;j<3;j++){
    const top=.15*(j+1)
    wall(0,4.795+j*.33,4.3,.33,0,top,clay).step=true
    add(0,4.64+j*.33,4.3,.023,top-.035,.035,brass)
  }
  for(const k of signs)wall(k*3.175,5.125,2.05,.99,0,.45,clay)
  wall(2.92,3.42,2.28,2.08,0,1,oak)
  wall(2.92,3.42,2.4,2.2,1,1.08,slate)
  add(2.52,3.32,.58,.12,1.08,.39,green)
  // Ramp cheeks prevent stepping across the exposed rise.
  for(const d of [2.47,3.81])wall(-2.76,d,2.88,.12,0,.58,clay)
  wall(-4.3,2.085,.2,.89)
  wall(-4.3,3.14,.2,1.22,2.91)
  wall(-4.3,4.785,.2,2.07)
  wall(-7.02,3.66,.2,3.48)
  wall(-5.66,1.82,2.52,.2)
  wall(-9.56,5.51,6.08,.22)
  wall(-4.52,5.51,.24,.22)
  wall(-5.58,5.51,1.88,.22,2.91)
  wall(4.3,3.73,.2,4.18)
  for(const side of signs){
    wall(side*4.3,8.33,.2,1.74)
    wall(side*4.3,6.64,.2,1.64,2.91)
    for(const k of signs)wall(side*4.28,6.64+k*.785,.24,.07,.45,2.91,oak).jamb=true
  }
  wall(8.535,5.51,8.27,.22)
  wall(12.77,8.46,.2,5.68)
  wall(7.475,7.77,6.15,.22)
  wall(10.45,8.505,.2,1.25)
  wall(-7.46,7.77,6.12,.22)
  wall(-9.84,8.505,.2,1.25)
  wall(-11.46,7.77,1.88,.22,2.5)
  // Open men's reveal and outward swinging ladies' leaf on the lobby side.
  for(const [left,right,x,w,y] of [[-12.4,-6.98,-10.86,1,-.06],[7.9,12.67,11.84,1.08,.21]]){
    const a=x-w/2,b=x+w/2
    wall((left+a)/2,9.24,a-left,.22,-.26)
    wall((right+b)/2,9.24,right-b,.22,-.26)
    wall(x,9.24,w,.22,y+2.4)
    wall((left+right)/2,11.4,right-left,.2,-.26)
    wall(left<0?right+.1:left-.1,10.215,.2,2.17,-.26)
    add((left+right)/2,11.288,right-left,.024,y,1.17,linen)
  }
  wall(-12.5,10.96,.2,.68,-.26)
  wall(-10.05,9.79,.1,.88,-.06,2.04,oak)
  function basin(x,y){
    wall(x,9.55,.52,.4,y+.69,y+.85,linen)
    add(x,9.58,.39,.26,y+.85,.012,'#b2c3c1')
    add(x,9.4,.04,.05,y+.85,.19,brass)
    add(x,9.48,.04,.19,y+1,.04,brass)
    add(x,9.44,.09,.09,y,.69,slate)
  }
  for(const x of [-11.86,-9.12])basin(x,-.06)
  basin(10.02,.21)
  for(const d of [9.72,10.28,10.84]){
    wall(-12.25,d,.3,.36,.34,.75,linen)
    add(-12.36,d,.08,.36,.75,.38,linen)
    add(-12.095,d,.018,.24,.46,.22,'#b2c3c1')
  }
  for(const [x,k,d,y] of [[-6.98,-1,9.86,-.06],[7.9,1,10.69,.21]]){
    wall(x+k*.11,d,.22,.45,y,y+.83,linen)
    wall(x+k*.44,d,.44,.38,y,y+.4,linen)
    add(x+k*.44,d,.48,.41,y+.4,.04,oak)
    add(x+k*.45,d,.31,.25,y+.44,.009,linen)
    add(x+k*.11,d,.05,.08,y+.83,.013,brass)
  }
  for(const d of [5.72,9.04])wall(-12.5,d,.2,d<6?.2:3.16)
  wall(-12.5,6.64,.2,1.64,2.91)
  wall(-18.46,11.135,.2,11.03)
  wall(-15.48,5.52,5.76,.2)
  wall(-15.48,16.75,5.76,.2)
  wall(-12.5,13.635,.2,6.03)
  wall(-16.555,10.5,3.61,.2)
  wall(-12.925,10.5,.65,.2)
  wall(-14,10.5,1.5,.2,2.62)
  // Double-height hall and courtyard lights. Glazing sits in the masonry openings.
  for(const k of signs){
    for(const d of [9.2,12.42,15.64]){
      const x=k*4.05
      wall(x,d+1.61,.3,3.22,.45,1.58)
      wall(x,d+1.61,.3,3.22,4.78,7.43)
      for(const sign of signs)wall(x,d+1.61+sign*1.205,.3,.81,1.58,4.78)
      pane(x,d+1.61,.056,1.6,1.58,3.2)
      add(x,d+1.61,.13,.07,1.58,3.2,oak)
      add(x,d+1.61,.13,1.6,3.3,.08,oak)
      plan.windows.push([x,-d-1.61,0,1.6])
    }
    for(const d of [8.28,11.53,14.76,17.94]){
      wall(k*3.65,d,.52,.66,.45,7.43,sand)
      add(k*3.65,d,.68,.86,7.05,.35,linen)
    }
    wall(k*4.05,18.93,.3,.14,.45,7.43)
    wall(k*4.05,7.41,.3,3.58,3.68,7.43)
  }
  wall(0,19.14,8.4,.28,.45,7.43)
  wall(0,5.62,8.4,.22,3.68,7.43)
  for(const r of rooms){
    const x=r.x+r.w/2,d=-r.z-r.d/2,top=r.id==='hall'?7.43:3.68
    add(x,d,r.w,r.d,top,.22,chalk)
    if(r.id==='desk'){
      add(0,2.085,8.4,.89,-.2,.2,clay)
      add(1.44,3.14,5.52,1.22,-.2,.2,clay)
      add(0,4.19,8.4,.88,-.2,.2,clay)
    }else if(r.id!=='east'&&r.id!=='west'){
      const y=height(x,d),len=r.d
      const start=-r.z-r.d
      add(x,start+len/2,r.w,len,y-.2,.2,r.id==='one'||r.id==='two'?oak:clay)
      for(let n=1;n<len/.56;n++)add(x,start+n*.56,r.w,.012,y,.003,'#875441')
    }
    for(const f of r.id==='hall'?[-4,0,4]:[0]){
      const h=top-.54
      add(x,d+f,.05,.05,h,.54,brass)
      add(x,d+f,.58,.58,h-.12,.12,linen)
      lights.push([x,h-.16,-d-f])
    }
  }
  // Museum photographs show wood decking, beams and a ten-panel sequence.
  // Abstract reliefs only. No reproduction of exhibited works.
  for(const d of [6.2,8.2,10.1,11.4,13.4,15.4])
    add(-15.48,d,5.76,.19,3.42,.26,oak)
  for(const y of [.88,1.63])for(let j=0;j<5;j++){
    const x=-17.53+j*1.02
    add(x,16.595,.92,.085,y,.64,slate)
    add(x,16.54,.84,.035,y+.042,.55,['#bdae91','#c5b299','#89736d'][j%3])
    for(let k=0;k<4;k++)add(x-.28+.184*k,16.515,.117,.024,y+.115,.12+((j+k)%4)*.08,oak)
  }
  for(const d of [8.54,11.9,14.08])add(-12.63,d,.055,1.39,.09,2.56,'#4c3035')
  // Sealed exhibition cases and interpretive panels, no invented objects.
  for(const d of [8.65,12.23]){
    wall(-17.78,d,.94,1.94,-.06,.69,oak)
    for(const k of signs){
      pane(-17.78+k*.45,d,.04,1.94,.69,1.28)
      pane(-17.78,d+k*.95,.86,.04,.69,1.28)
    }
    add(-17.78,d,.94,1.94,1.97,.08,brass)
    add(-17.78,d,.52,1.27,.69,.08,linen)
  }
  for(const x of [-2.63,2.63])for(const d of [10.1,14.53]){
    wall(x,d,.18,1.78,.45,2.83,green)
    for(let i=0;i<7;i++)add(x-Math.sign(x)*.1,d,.026,1.32,1.62+i*.104,.023,sand)
    add(x-Math.sign(x)*.1,d,.026,1.48,2.5,.14,brass)
  }
  for(const [x,d] of [[0,17.97],[-15.48,15.42]]){
    const y=height(x,d)
    seats.push(wall(x,d,2.4,.52,y+.37,y+.47,oak))
    for(const k of signs)wall(x+k*1.155,d,.09,.52,y,y+.37,slate)
  }
  const fixed=blocks.filter(p=>p.y<2.46&&!p.step)
  for(const {x,d,w,t,y,h} of fixed){
    if(d<0||Math.abs(x)>18.6||d<.5&&w>8)continue
    obstacles.push([x,y,-d,w,h,t])
    plan.footprints.push({kind:h>1.55?'partition':'furniture',points:[
      [x-w/2,-d-t/2],[x+w/2,-d-t/2],[x+w/2,-d+t/2],[x-w/2,-d+t/2]]})
  }
  const count=obstacles.length
  for(const d of [.08,1.64])for(const k of signs){
    const bound=[0,0,0,0,3.4,0]
    obstacles.push(bound)
    leaves.push({d,k,bound,w:.99,h:3.4})
  }
  for(const side of [1,2])for(const k of signs){
    const bound=[0,.45,0,0,2.46,0]
    obstacles.push(bound)
    leaves.push({k,bound,w:.75,h:2.46,side,bank:side})
  }
  const wcBound=[0,.21,0,0,2.4,0]
  obstacles.push(wcBound)
  leaves.push({k:1,bound:wcBound,w:1.08,h:2.4,d:9.13,bank:3})
  // The outer pair may fold out on occupied remount. The inner pair must
  // never fold back into an inward opening outer pair.
  // In hinge coordinates u is along the closed leaf and v along its opening.
  let base,origin,mount,ground,last=0,open=0,east=0,west=0,wc=0,diverge=false
  for(const l of leaves){
    l.hx=l.bank===3?12.38:l.side===2?4.2:l.side?-4.2:l.k*l.w
    l.hz=l.side?-6.64-l.k*l.w:-l.d
  }
  function opening(l){return l.bank===3?wc:l.bank===2?west:l.bank===1?east:open}
  function fraction(l,f){return (l.bank===3||l.bank===2||(!l.bank&&diverge&&l.d>1))?-f:f}
  function geometry(l,f){
    f=fraction(l,f)
    const r=((l.side?1:0)-l.k*f)*Math.PI/2,C=Math.cos(r),S=Math.sin(r)
    return {r,C,S,x:l.hx-l.k*l.w*C/2,z:l.hz+l.k*l.w*S/2}
  }
  function pose(){
    for(const l of leaves){
      const {r,C,S,x,z}=geometry(l,opening(l))
      l.r=r;l.x=x;l.z=z
      const a=l.bound
      a[0]=x;a[2]=z;a[3]=l.w*Math.abs(C)+.12*Math.abs(S);a[5]=l.w*Math.abs(S)+.12*Math.abs(C)
      if(l.group)l.group.rotation.y=r
      if(l.body){
        const [u,v]=world(x,z)
        Object.assign(l.body,{x:u+origin.x,z:v+origin.z,c:Math.cos(angle+r),s:Math.sin(angle+r)})
      }
    }
  }
  function tick(reset=false){
    if(!origin||!G.player?.pos)return
    const p=G.player.pos,[x,z]=local(p.x-origin.x,p.z-origin.z)
    const h=p.y-origin.y-base,radius=G.player.shape?.r??.4
    const now=performance.now(),step=4*Math.min(.08,Math.max(0,(now-last)/1000))
    last=now
    function advance(side,value,want){
      const overlap=side===3?h+1.85>.21&&h+.16<2.61:h+1.85>(side ? .45 : 0)&&h+.16<(side?2.91:3.4)
      const goal=want&&overlap?(value<0?-1:1):0
      if(!overlap)return value+Math.max(-step,Math.min(step,goal-value))
      if(reset){
        // Stationary placement only. Prefer a usable opening in the
        // occupied lobby. Try the divergent fold before closing both sets.
        const previous=diverge
        const candidates=want?[[goal,goal<0&&previous],[-1,true],[-1,false],[value,previous],[0,false]]:
          [[value,previous],[0,false],[1,false],[-1,true],[-1,false]]
        for(const [f,apart] of candidates){
          if(!side)diverge=apart
          if(leaves.every(l=>{
            if((l.bank||0)!==side)return true
            const q=geometry(l,f),u=x-q.x,v=z-q.z
            return Math.hypot(Math.max(0,Math.abs(u*q.C-v*q.S)-l.w/2),
              Math.max(0,Math.abs(u*q.S+v*q.C)-.06))>=radius-1e-7
          }))return f
        }
        if(!side)diverge=previous
        return value
      }
      if(!side&&value===0)diverge=false
      if(value===goal)return value
      for(const l of leaves){
        if((l.bank||0)!==side)continue
        const start=fraction(l,value),end=fraction(l,goal)
        const lo=Math.min(start,end)*Math.PI/2,hi=Math.max(start,end)*Math.PI/2
        const u=l.side?l.k*(z-l.hz):l.k*(l.hx-x),v=l.side?l.hx-x:l.hz-z
        const clearance=radius+.06+.005
        if(Math.hypot(u,v)>l.w+clearance)continue
        const bearing=Math.atan2(v,u)
        if(bearing>=lo&&bearing<=hi)return value
        for(const t of [lo,hi]){
          const a=Math.cos(t),b=Math.sin(t),r=Math.max(0,Math.min(l.w,u*a+v*b))
          if(Math.hypot(u-r*a,v-r*b)<=clearance)return value
        }
      }
      return value+Math.max(-step,Math.min(step,goal-value))
    }
    open=advance(0,open,Math.abs(x)<2.85&&z<3.35&&z> -5.1)
    west=advance(2,west,Math.abs(x-4.2)<3.4&&Math.abs(z+6.64)<2.48)
    wc=advance(3,wc,Math.abs(x-11.84)<1.95&&Math.abs(z+9.13)<2.3)
    east=advance(1,east,Math.abs(x+4.2)<3.4&&Math.abs(z+6.64)<2.48)
    pose()
    if(z<-.08&&locate(x,-z)&&Math.abs(h-height(x,-z))<2)G.env.indoors=true
  }
  pose()
  function floor(x,d){
    if(d>=0)return base+height(x,d)
    return base+(ground(...world(x,-d))+.012-base)*clip(-d/4)
  }
  function measure(sample){
    ground=sample
    base=-Infinity
    for(const r of rooms)for(let i=0;i<=6;i++)for(let j=0;j<=8;j++){
      const x=r.x+r.w*i/6,d=-r.z-r.d*j/8
      base=Math.max(base,ground(...world(x,-d))+.055-height(x,d))
    }
    for(let j=0;j<=8;j++)for(let i=0;i<=8;i++){
      const x=1.35*(i/4-1),z=j/2
      base=Math.max(base,ground(...world(x,z))+.03)
    }
  }
  const reviewObstacles=()=>obstacles.slice(0,count).concat(leaves.map(l=>{
    const q=geometry(l,opening(l)<0?-1:1)
    return [q.x,l.bound[1],q.z,l.side?l.w:.12,l.h,l.side ? .12 : l.w]
  }))
  return {id,door,entryId:id+'-main',approach:4,pitch:-.1,paved,
    splitContact:i=>i===0,wall(){},roof(){return false},tickEntry:()=>tick(),
    components:[{id:'court',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'lamp'+i,glass:false,lightSource:true,light:{kind:'lamp',position,floorId:'G',color:'#ffe5ba',control:'always',groupId:id}}))],
    blockedAt(px,pz){
      const [x,z]=local(px,pz),d=-z
      if(Math.abs(x)>22||d< -5||d>62)return false
      tick()
      if(fixed.some(p=>p.y<height(x,d)+1.85&&p.y+p.h>height(x,d)+.1&&Math.abs(x-p.x)<p.w/2&&Math.abs(d-p.d)<p.t/2))return true
      if(leaves.some(l=>{
        const u=x-l.x,v=z-l.z,C=Math.cos(l.r),S=Math.sin(l.r)
        return Math.abs(u*C-v*S)<l.w/2&&Math.abs(u*S+v*C)<.06
      }))return true
      if(paved(x,z))return false
      return d>0&&d<19&&x> -18.55&&x<4.2
    },
    walkAt(px,pz){
      if(!ground)return
      const [x,z]=local(px,pz)
      if(paved(x,z)){tick();return floor(x,-z)}
    },
    mapAt(px,pz,y){
      if(!ground)return
      const [x,z]=local(px,pz),r=locate(x,-z)
      if(!r||z>=-.08||Math.abs(y+ground(ex,ez)-floor(x,-z))>2.15)return
      return {name,plans,id:'G',room:r.name,x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,{ground:sample,store,offset,solid,parent}){
      measure(sample);origin=offset;mount=parent
      for(const l of leaves){l.body=null;l.group=null}
      tick(true)
      if(!store)return
      for(const p of blocks){
        const [x,z]=world(p.x,-p.d),y=origin.y+base+p.y
        store.add(solid(x+origin.x,z+origin.z,p.w/2,p.t/2,angle,y,y+p.h,
          p.step||p.jamb?'smooth':'wall',p.step?{stair:true,noGrip:true}:p.jamb?{noGrip:true}:null))
      }
      for(const l of leaves){
        const [x,z]=world(l.x,l.z),y=origin.y+base+l.bound[1]
        const body=solid(x+origin.x,z+origin.z,.5*l.w,.06,angle+l.r,y,y+l.h,'smooth',
          {noGrip:true,sweepRadius:2.2})
        const registered=store.add(body)
        l.body=registered&&Number.isFinite(registered.x)?registered:body
      }
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(i!==0)return false
      const mounted=mount===parent&&!!origin,Y=base??b.base
      b.doors??=[]
      b.doors.push({...door,y:Y})
      for(const p of pieces){
        const [x,z]=world(p.x,-p.d)
        box(x,Y+p.y+p.h/2,z,p.w,p.h,p.t,angle,p.color)
      }
      const point=(x,d)=>{
        const [u,v]=world(x,-d)
        return [u,ground?floor(x,d):Y+height(x,d),v]
      }
      for(const [a,b] of [[-12.6,-10.55],[-10.55,-7.42],[-7.42,-4.2],[4.2,7.42],[7.42,10.55]])
        quad(point(a,7.66),point(a,5.62),point(b,5.62),point(b,7.66),clay)
      quad(point(-4.2,3.75),point(-4.2,2.53),point(-1.32,2.53),point(-1.32,3.75),clay)
      for(let i=0;i<8;i++)for(let j=0;j<8;j++){
        const x=1.35*(i/4-1),d=-4+j/2
        quad(point(x,d+.5),point(x,d),point(x+.3375,d),point(x+.3375,d+.5),i%2?'#ae6750':'#b06c54')
      }
      const root=new T.Group()
      root.position.set(dx,Y,dz);root.rotation.y=angle;parent.add(root)
      const unit=new T.BoxGeometry(),wood=new T.MeshStandardMaterial({color:green}),
        metal=new T.MeshStandardMaterial({color:brass,metalness:.46}),
        clear=new T.MeshStandardMaterial({color:'#92bac0',transparent:true,opacity:.29,depthWrite:false,roughness:.2})
      function panel(group,m,x,y,z,w,h,t){
        const part=new T.Mesh(unit,m)
        part.position.set(x,y,z);part.scale.set(w,h,t);group.add(part)
      }
      const trim=new T.MeshStandardMaterial({color:linen,side:T.DoubleSide})
      const dark=new T.MeshStandardMaterial({color:'#172b30',side:T.DoubleSide})
      const inset=new T.MeshStandardMaterial({color:'#cbc1b1',side:T.DoubleSide})
      const rings=[]
      function arch(inner,outer,y,z,m,arc=Math.PI){
        const g=new T.RingGeometry(inner,outer,48,1,0,arc)
        rings.push(g)
        const part=new T.Mesh(g,m)
        part.position.set(0,y,z);root.add(part)
      }
      arch(0,1.19,4.5,.32,dark)
      for(const r of [.42,.79,1.14])arch(r,r+.04,4.5,.35,trim)
      arch(1.19,1.39,4.5,.37,trim)
      for(let i=0;i<=12;i++){
        const a=Math.PI*i/12
        const spoke=new T.Mesh(unit,trim)
        spoke.position.set(.595*Math.cos(a),4.5+.595*Math.sin(a),.376)
        spoke.rotation.z=a
        spoke.scale.set(1.19,.022,.025);root.add(spoke)
      }
      arch(0,2.56,10.6,.23,trim)
      arch(2.38,2.48,10.6,.25,inset)
      arch(0,.85,11.67,.26,inset,Math.PI*2)
      arch(.8,.94,11.67,.28,trim,Math.PI*2)
      for(const p of glass)panel(root,clear,p.x,p.y+p.h/2,-p.d,p.w,p.h,p.t)
      for(const l of leaves){
        const group=new T.Group()
        group.position.set(l.hx,l.bound[1],l.hz)
        group.rotation.y=l.r;root.add(group)
        if(mounted)l.group=group
        panel(group,wood,-l.k*l.w/2,l.h/2,0,l.w,l.h,.064)
        for(const side of signs){
          for(const h of [.23,.72])panel(group,wood,-l.k*l.w/2,h*l.h,side*.042,l.w-.21,l.h*.38,.02)
          panel(group,metal,-l.k*(l.w-.14),1.18,side*.046,.048,.4,.028)
        }
      }
      if(mounted){
        for(const p of seats){
          const [u,v]=world(p.x,-p.d),y=Y+height(p.x,p.d)
          const matrix=new T.Matrix4().makeRotationY(angle).scale(new T.Vector3(p.w/2.78,.47/.52,1)).setPosition(u,y,v)
          addBench(parent,matrix,origin,{get inside(){
            const player=G.player,q=player?.pos
            if(!q||Math.abs(q.y-origin.y-y)>.15)return false
            const [x,z]=local(q.x-origin.x,q.z-origin.z),reach=z+p.d
            if(Math.abs(x-p.x)>p.w/2-.29+.001||locate(x,-z)!==locate(p.x,p.d))return false
            return player.seat?.bench?Math.abs(reach)<.2:reach>=.68&&reach<1.32
          }})
        }
        const covers=G.sys.rainCovers??=new Map()
        covers.set(root,rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.24,top:r.id==='hall'?7.65:3.9})))
        for(const i of [1,3,6,7,10,13]){
          const lamp=new T.PointLight(0xffe5ba,29,10,2)
          lamp.position.set(...lights[i]);root.add(lamp)
        }
        root.children[0].onBeforeRender=()=>tick()
        parent.addEventListener('removed',function release(){
          parent.removeEventListener('removed',release)
          covers.delete(root)
          for(const part of root.children)if(part.isLight)part.dispose?.()
          if(mount===parent){mount=origin=ground=null;base=undefined}
        })
      }
      unit.addEventListener('dispose',()=>{wood.dispose();metal.dispose();clear.dispose();trim.dispose();dark.dispose();inset.dispose();for(const g of rings)g.dispose()})
      return true
    }}
}
