// Palazzo Braschi, Q1090910. OpenFreeMap 20261220_080001_pt 14/8759/6088,
// building 17097963. Inspected 2026-12-28. Original envelope and both voids.
// map-ref: Q1090910 • Museo di Roma, October 2018 guide p.2, PT and floors 1–3
// https://www.museodiroma.it/sites/default/files/f_file/dep_MUSEO%20di%20ROMA_dic19.pdf
// https://www.museodiroma.it/sede/palazzo_braschi/l_architettura_e_le_decorazioni
// https://www.turismoroma.it/sites/default/files/palazzo%20braschi.jpg
// https://www.museodiroma.it/sites/default/files/f_notizia/02_scalone_1050x545_0.jpg
// https://www.museodiroma.it/it/infopage/carrozza
// https://www.turismoroma.it/sites/default/files/Berlina-Chigi.jpg
// https://images.ctfassets.net/7dc7gq8ix1ml/52jmMsfc2Npi7Pm9VIkIsw/3e6ffc1e9c0142338a21b090566fc6b2/palazzo_braschi.jpg?w=1040
// Draft public subset. The diagram locates passages, services and gallery
// groups, not individual thresholds. Stair proportions, heights, carriage
// bay, displays, furniture and lamps are visual estimates. No lift simulation,
// temporary exhibition, south suites or public access to the service court.
import {G} from '../../core.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {buildCirculation} from '../../maps/submaps/buildCirculation.js'

const name='Museo di Roma · Palazzo Braschi',id='Q1090910'
const angle=.06,c=Math.cos(angle),s=Math.sin(angle)
const cream='#eadaba',ochre='#cca778',ash='#a09280',umber='#533e32'
const gilt='#c9984c',wine='#852f37',iron='#363933',flooring='#96877b'
const sides=[-1,1],half=Math.PI/2
function covers(r,x,z){
  if(x<r.x||x>r.x+r.w||z<r.z||z>r.z+r.d)return false
  // Clip the room bounds at the same oblique sill as the painted paving.
  if(!r.visitRings)return true
  const [[a,b],[u,v]]=r.visitRings[0]
  return (u-a)*(z-b)-(v-b)*(x-a)>=-1e-6
}

// district.js delegates elevation and splitContact only on rim[0]. Splice
// the two voids into that contour with out-and-back seams in closed wings.
// Each seam cancels in the winding sum. No roof area is removed, and the
// authored facades below still use the original edges, never the seams.
function stitched(rings){
  const area=r=>r.reduce((n,[x,z],i)=>{
    const [u,v]=r[(i+1)%r.length]
    return n+x*v-z*u
  },0)
  const rim=rings[0].slice()
  for(const hole of rings.slice(1)){
    const main=hole.some(([x])=>x>0)
    const corner=rings[0].find(([x,z])=>Math.hypot(x-(main?25.7:-42.1),z+19)<2)
    const start=hole.find(([x,z])=>Math.hypot(x-(main?6.7:-29),z-(main?0:-7.3))<1.6)
    if(!corner||!start)return
    const loop=area(hole)*area(rings[0])>0?hole.slice().reverse():hole
    const k=loop.indexOf(start)
    rim.splice(rim.indexOf(corner)+1,0,...loop.slice(k),...loop.slice(0,k),start,corner)
  }
  return rim
}

export function apply(data,frame,key,i,j){
  if(i!==8759||j!==6088)return
  const [a,b]=frame.position(41.89755,12.47281),X=a+3.45,Z=b-2.85
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.authored||h.protected||h.model||h.profile||h.part||h.tiered||h.lift||h.residence||h.campusArt)continue
    if(!h.rim?.length||Math.hypot(h.x-X,h.z-Z)>50)continue
    const rings=h.rim.map(r=>r.map(p=>local(...p)))
    if(![[-42,-19],[26,-19.6],[12,37.4],[-12,37.4],[-45.4,-16]].every(
      ([x,z])=>rings[0].some(([u,v])=>Math.hypot(x-u,z-v)<1.6)))continue
    if(!rings.slice(1).some(r=>r.some(([x,z])=>Math.hypot(x-6.5,z-24.7)<1.5)))continue
    const contour=stitched(rings)
    if(!contour)continue
    const art=palace(world,local,rings)
    if(!art)return
    Object.assign(h,handmade,{name,rim:[contour.map(p=>world(...p))],anchor:art.door,campusArt:art,levels:4,
      height:25.6,shape:'flat',pitched:false,unknown:false,colour:ochre,tile:'#96715d'})
    return
  }
}

function palace(world,local,rings){
  const parts=[],hits=[],chairs=[],lamps=[],gates=[]
  const plans=[0,6.6,13.2,19.8].map((y,i)=>({id:String(i),floorLabel:i?'P'+i:'PT',
    building:id,revision:7,estimated:true,trainingEligible:false,y,rooms:[],doors:[],doorIds:[],windows:[],glazingLines:[],features:[],furniture:[],footprints:[]}))
  const pt=plans[0]
  // Guide p2 PT 1: bookshop just west of the Navona passage on the court.
  // https://www.museodiroma.it/it/servizio-museale/la-libreria-9
  // https://www.museodiroma.it/sites/default/files/storage/images/musei/museo_di_roma/libreria_museale/la_libreria/galleria_di_immagini/la_libreria_del_museo_di_roma4/356183-1-ita-IT/la_libreria_del_museo_di_roma.jpg
  // https://www.museodiroma.it/sites/default/files/storage/images/musei/museo_di_roma/il_museo/guestbook/benvenuti_a_roma/galleria_fotografica/cortile_interno_c_mimmo_frassineti/763482-1-ita-IT/cortile_interno_c_mimmo_frassineti.jpg
  // Interior facing court: glazed opening, shelf bays and ribbon lighting.
  // Elevated court (Mimmo Frassineti): diagonal bands and side arches.
  // The horizontal slide behind the jamb, offsets, merchandise and joinery
  // are estimates. No second passage cut into the solid androne partition.
  let shop
  const panelWidth=2.45,stroke=3.44,thickness=.10
  function room(f,key,title,x,z,w,d,kind='room',y=f.y){
    f.rooms.push({id:key,name:title,x,z,w,d,kind,estimated:true,y})
  }
  function block(x,y,z,w,h,d,col,yaw=0,solid=false){
    const p={x,y,z,w,h,d,col,yaw}
    parts.push(p)
    if(solid){p.slab=solid==='slab';hits.push(p)}
  }
  function wall(x,z,w,d,y=0,h=6.45,col=cream){
    block(x,y+h/2,z,w,h,d,col,0,true)
  }
  function slab(x,y,z,w,d){
    block(x,y-.105,z,w,.21,d,y?cream:flooring,0,'slab')
  }
  function seat(x,y,z){
    chairs.push([x,y,z])
    block(x,y+.46,z,2.78,.12,.56,umber,0,true)
    for(const k of sides)block(x+k*1.07,y+.2,z,.16,.4,.5,ash)
  }
  function light(x,y,z){
    lamps.push([x,y,z])
    block(x,y+.42,z,.045,.74,.045,iron)
    block(x,y,z,.32,.48,.32,'lamp')
    for(const k of sides)block(x,y+k*.25,z,.4,.05,.4,iron)
  }

  // Edge-local cuts share the actual OSM bearings, even on Via di San Pantaleo.
  function facade(A,B,outer){
    const [x,z]=A,dx=B[0]-x,dz=B[1]-z,L=Math.hypot(dx,dz)
    if(L<.01)return
    const u=dx/L,v=dz/L,yaw=-Math.atan2(v,u)
    function piece(a,b,y,h,t,col,off=0,solid=false){
      if(b<=a)return
      const m=(a+b)/2
      block(x+u*m-v*off,y+h/2,z+v*m+u*off,b-a,h,t,col,yaw,solid)
    }
    const midX=x+dx/2,midZ=z+dz/2
    const north=outer&&midZ< -17&&L>40,south=outer&&midZ>35&&L>18
    const west=outer&&midX< -25&&L>45
    const court=!outer&&L>12&&Math.abs(midX)<11
    const front=court&&Math.abs(midZ)<1,back=court&&midZ>23
    const left=court&&midX< -8
    const gaps=[]
    function cut(m,width,external=false){
      const a=m-width/2,b=m+width/2
      // Reserve both 26 cm reveals. The course ends formerly shared the
      // exposed jamb plane, causing two coincident faces at each return.
      gaps.push([a-.26,b+.26])
      const px=x+u*m,pz=z+v*m
      if(external){
        const [gx,gz]=world(px,pz)
        const dir=north?-1:south?1:v>0?1:-1
        const sign=west?dir:Math.sign(u)*dir
        const key=north?'navona':west?'west':'south'
        gates.push({key,id:id+'-'+key,x:gx,z:gz,normal:angle+yaw+(sign<0?Math.PI:0),length:width,primary:north,
          px,pz,u,v,sign})
        pt.features.push({id:id+'-'+key,kind:'exit',name:north?'Piazza Navona':west?'Androne':'Piazza San Pantaleo',
          x:px,z:pz,publicEntry:north,outdoors:true,to:[]})
      }
      // Both map renderers use signed end-to-end vectors. Do not
      // snap the oblique Androne or other openings to a cardinal axis.
      pt.doorIds.push(external?gates[gates.length-1].id:null)
      pt.doors.push([px,pz,u*width,v*width])
      // Stepped arch, with voussoirs above head height.
      for(let k=0;k<18;k++){
        const l=a+width*k/18,r=a+width*(k+1)/18
        const h=3.58+Math.sqrt(Math.max(0,width*width/4-((l+r)/2-m)**2))
        piece(l,r,h+.24,6.26-h,.52,ash,0,true)
        piece(l,r,h,.24,.7,cream,0,true)
      }
      for(const k of sides){
        const e=m+k*(width/2+.13)
        piece(e-.13,e+.13,outer?-4:-.32,outer?7.45:3.77,.74,cream,0,true)
        piece(e-.2,e+.2,3.45,.19,.86,ash,0,true)
        piece(e-.13,e+.13,3.64,2.86,.52,ash,0,true)
        if(external&&!west){
          const hinge=m+k*(width/2-.09)
          piece(hinge-.07,hinge+.07,0,3.55,width/2,iron,-gates[gates.length-1].sign*width/4,true)
        }
      }

    }
    if(north||south||front||back)cut(-x/u,3.9,outer)
    if(west||left)cut((12-z)/v,west?4.55:3.84,outer)
    if(front){
      const m=(-4.65-x)/u
      cut(m,panelWidth)
      // Orient local +X east regardless of courtyard ring winding.
      const dir=Math.sign(u),a=u*dir,b=v*dir
      shop={x:-4.65+b*.6,z:z+v*m-a*.6,a,b,yaw:-Math.atan2(b,a)}
      const l=m-panelWidth/2,r=m+panelWidth/2
      piece(l,r,2.78,.16,.68,iron,-dir*.27,true)
      piece(l,r,2.94,.64,.064,'glass',0,true)
      for(let j=1;j<6;j++)piece(l+j*panelWidth/6-.018,l+j*panelWidth/6+.018,2.94,.64,.09,iron)
      for(let j=0;j<18;j++){
        const h=Math.sqrt(1-((j+.5)/9-1)**2)*panelWidth/2
        piece(l+j*panelWidth/18,l+(j+1)*panelWidth/18,3.58,h,.075,'glass')
      }
    }
    let start=0
    function base(a,b){
      if(b-a<.01)return
      piece(a,b,outer?-4:-.32,outer?10.5:6.82,.52,ash,0,true)
      for(let j=0;j<12;j++)piece(a,b,j*.54,.51,.59,j%2?cream:'#ded0b8')
      if(b-a>3.3){
        const n=Math.max(1,Math.round((b-a)/4.5))
        for(let i=0;i<n;i++){
          const m=a+(i+.5)*(b-a)/n
          piece(m-.77,m+.77,1.04,2,.63,iron)
          for(let k=-3;k<=3;k++)piece(m+.2*k-.025,m+.2*k+.025,1.04,2,.68,ash)
          piece(m-.9,m+.9,3.08,.19,.76,cream)
        }
      }
    }
    for(const [a,b] of gaps.sort((a,b)=>a[0]-b[0])){base(start,a);start=b}
    base(start,L)
    for(const y of [6.5,13.1,19.7,25.4])piece(0,L,y-.15,.3,1.03,cream)
    if(south||west){
      const rail=south?Math.sign(u):Math.sign(v)
      piece(0,L,6.22,.33,2.5,cream)
      piece(0,L,7.46,.15,.16,cream,rail*1.12)
      for(let m=.24;m<L;m+=.5)piece(m-.06,m+.06,6.55,.91,.14,ash,rail*1.12)
    }
    const count=Math.max(1,Math.round(L/4.55))
    for(let f=1;f<=3;f++){
      const y=plans[f].y,h=f===3?5.6:6.6
      for(let j=0;j<count;j++){
        const a=L*j/count,b=L*(j+1)/count,m=(a+b)/2
        if(b-a<2.7){piece(a,b,y,h,.52,ochre,0,true);continue}
        piece(a,m-.85,y,h,.52,ochre,0,true)
        piece(m+.85,b,y,h,.52,ochre,0,true)
        piece(m-.85,m+.85,y,1.1,.52,ochre,0,true)
        piece(m-.85,m+.85,y+4,h-4,.52,ochre,0,true)
        piece(m-.85,m+.85,y+1.1,2.9,.06,'glass',0,true)
        for(const k of [-1,0,1])piece(m+k*.85-.06,m+k*.85+.06,y+1.06,3,.61,k?cream:umber)
        for(const h of [1,4])piece(m-1.05,m+1.05,y+h,.17,.82,cream)
        if(f===2)for(let k=-5;k<=5;k++)piece(m+k*.18-.09,m+k*.18+.09,y+4.15,.55-.09*Math.abs(k),.66,cream)
        if(north&&f>=2&&x+u*m> -28&&x+u*m<17)
          plans[f].glazingLines.push([x+u*(m-.85),z+v*(m-.85),x+u*(m+.85),z+v*(m+.85)])
      }
    }
  }
  rings.forEach((r,j)=>r.forEach((p,i)=>facade(p,r[(i+1)%r.length],j===0)))
  // Keep the courtyard on PT, with outdoor map handoff at the street gates.
  const door=gates.find(g=>g.key==='navona'),southGate=gates.find(g=>g.key==='south')
  const sideGate=gates.find(g=>g.key==='west')
  if(!shop||!door||!southGate||!sideGate||gates.length!==3)return
  const edge=(g,x)=>g.pz+(x-g.px)*g.v/g.u
  const westX=z=>sideGate.px+(z-sideGate.pz)*sideGate.u/sideGate.v
  // Clockwise in the plan, first edge on the opening. No additional
  // outdoor pins. The mounted district already consumes host.doors.
  function passage(g,title,ring){
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
    const x=Math.min(...xs),z=Math.min(...zs)
    room(pt,g.key,title,x,z,Math.max(...xs)-x,Math.max(...zs)-z,'hall')
    pt.rooms[pt.rooms.length-1].visitRings=[ring]
  }
  passage(door,'Piazza Navona',[[-3,edge(door,-3)],[3,edge(door,3)],[3,0],[-3,0]])
  room(pt,'tickets','Biglietteria · Libreria',-10,-8.7,7,8.7)
  passage(southGate,'Piazza San Pantaleo',[[3,edge(southGate,3)],[-3,edge(southGate,-3)],[-3,24.45],[3,24.45]])
  passage(sideGate,'Androne',[[westX(15),15],[westX(9),9],[-9.4,9],[-9.4,15]])
  room(pt,'court','Cortile',-9.4,0,18.8,24.45,'courtyard')
  for(const k of sides){
    wall(k*3,-9.55,.28,19.1)
    wall(k*3,30.95,.28,12.85)

  }
  wall(-17.75,15,16.7,.28,-4,10.45)
  wall(-25.1,9,9.2,.28,-4,10.45)
  wall(-10.85,9,2.9,.28)
  pt.doors.push([-16.4,9,8.2,0])
  // Divide the north wall of the west passage at the stair mouth.
  wall(-10,-4.35,.26,8.7)
  wall(-6.5,-8.7,7,.26)
  for(const [x,z,w,d] of [[0,-9.6,6,19.6],[0,30.95,6,13.25],[-6.5,-4.35,7,8.7],
    [-17.65,12,16.5,6]])slab(x,6.6,z,w,d)
  // Feather the west end into its oblique jamb without extending a
  // rectangular floor across the sidewalk.
  for(let i=0;i<20;i++){
    const z=9+(i+.5)*.3,x=sideGate.px+(z-sideGate.pz)*sideGate.u/sideGate.v
    slab((x-25.9)/2,6.6,z,-25.9-x,.3)
  }
  // Counter, stacked guidebooks, display shelving and bench.
  wall(-7.9,-5.2,3.5,.8,0,1.04,umber)
  block(-7.9,1.08,-5.2,3.62,.09,.9,cream,0,true)
  wall(-6.5,-8.21,6.4,.46,0,2.5,umber)
  for(let i=0;i<4;i++){
    block(-6.5,.38+i*.55,-7.94,6.42,.06,.24,gilt)
    for(let j=0;j<22;j++)block(-9.35+.27*j,.6+i*.55,-7.93,.235,.36,.16,[wine,ochre,iron,cream][(i+j)%4])
  }
  seat(-6.6,0,-3.12)
  // The original bench and counter leave a 1.35 m aisle between them.
  // Preserve the clear entry axis at x=-4.65 and the approach from +z.
  block(-7.9,.55,-4.781,3.42,.91,.042,'#54575b')
  const inks=[wine,'#315060','#888573',iron,ochre]
  for(let j=0;j<5;j++){
    const x=-9.29+j*.55
    for(let n=0;n<3;n++){
      block(x,1.143+.036*n,-5.18,.37,.036,.46,inks[j])
      block(x,1.143+.036*n,-5.17,.36,.022,.47,cream)
    }
    block(x,1.236,-5.11,.27,.007,.06,cream)
  }
  // Glazed case for editions and a second face-out bay along the west wall.
  block(-6.48,1.38,-5.2,.55,.5,.52,'glass')
  for(const k of sides)block(-6.48,1.38+k*.252,-5.2,.59,.03,.56,iron)
  block(-6.48,1.223,-5.2,.37,.16,.38,gilt)
  for(const z of [-2.38,-6.81]){
    wall(-9.79,z,.14,2.12,0,2.58,ash)
    for(let n=0;n<4;n++){
      const y=.47+n*.55
      block(-9.6,y,z,.31,.05,2.04,cream,0,true)
      for(let j=0;j<6;j++){
        const q=z+(j-2.5)*.32,h=.29+.045*((n+j)%3)
        block(-9.57,y+.025+h/2,q,.092,h,.275,inks[(n+j)%5])
        block(-9.518,y+.025+h*.74,q,.014,.045,.17,cream)
      }
    }
  }
  // Suspended diffuser over the display, below the existing slab.
  for(const k of sides){
    block(-6.5+k*.24,3.71,-4.45,.044,.06,6.07,iron)
    for(const z of [-1.45,-7.45])block(-6.5+k*.24,5.05,z,.024,2.68,.024,iron)
    for(let j=0;j<48;j++){
      const t=(j+.5)/48*4*Math.PI
      block(-6.5+k*.24,3.61+k*.21*Math.sin(t),-7.45+(j+.5)*.125,.04,.24,.145,cream)
      parts[parts.length-1].tilt=-Math.atan(k*.21*4*Math.PI/6*Math.cos(t))
    }
  }
  for(const z of [-6.9,-5.25,-3.65,-2.05]){
    lamps.push([-6.5,3.51,z])
    block(-6.5,3.68,z,.48,.04,.13,iron)
    block(-6.5,3.60,z,.04,.12,.04,iron)
    block(-6.5,3.51,z,.29,.06,.32,'lamp')
  }
  pt.features.push({id:id+'-books',kind:'info',name:'Guide e cataloghi',x:-4.65,z:-5.08,to:[]},
    {id:id+'-counter',kind:'info',name:'Biglietteria',x:-7.18,z:-4.08,to:[]})
  // Chigi berlina. Window openings between corner posts and spoked wheels.
  block(1.72,.06,-10,2.12,.12,5.6,iron)
  hits.push({x:1.72,y:1.25,z:-10,w:2.12,h:2.5,d:5.6,yaw:0})
  block(1.72,1.06,-10,1.42,.71,2.11,ochre)
  block(1.72,2.38,-10,1.6,.16,2.36,umber)
  block(1.72,.77,-10,1.18,.18,4.2,wine)
  for(const k of sides){
    for(const z of [-11,-10,-9])block(1.72+k*.67,1.86,z,.09,.94,.09,gilt)
    for(const z of [-10.5,-9.5])block(1.72+k*.67,1.86,z,.035,.91,.92,'glass')
    for(const [z,r] of [[-11.63,.49],[-8.37,.78]]){
      const x=1.72+k*.86
      block(x,.12+r,z,.22,.17,.17,gilt)
      for(let j=0;j<20;j++){
        const a=Math.PI*j/10
        parts.push({x,y:.12+r+r*Math.cos(a),z:z+r*Math.sin(a),w:.09,h:.066,d:.32*r,col:wine,yaw:0,tilt:a})
        if(j%2===0)parts.push({x,y:.12+r+r*.5*Math.cos(a),z:z+r*.5*Math.sin(a),w:.05,h:r,d:.045,col:umber,yaw:0,tilt:a})
      }
    }
  }
  for(const [x,z] of [[0,-5],[0,-15],[0,30],[-15,12]])light(x,5.54,z)
  light(1.72,1.99,-10)
  // Four return landings, with an intermediate north turn per storey.
  // The small western light well ends before the west stair stringer.
  for(const [i,f] of plans.entries()){
    const y=f.y
    room(f,'landing','Scalone monumentale',-20.5,6,8.2,3,'hall')
    slab(-16.4,y,7.5,8.2,3)
    wall(-20.5,1,.25,16,y,i===3?5.6:6.6)
    wall(-16.4,-7,8.2,.25,y,i===3?5.6:6.6)
    wall(-12.3,-.5,.24,13,y,i===3?5.6:6.6)
    if(i>0)wall(-16.4,9,8.2,.24,y,i===3?5.6:6.5)
    if(i<2)wall(-12.3,7.5,.24,3,y,6.4)
    const to=[]
    if(i)to.push(String(i-1))
    if(i<3)to.push(String(i+1))
    if(i<3)f.doors.push([-18.45,6,3.9,0])
    if(i>0)f.doors.push([-14.35,6,3.9,0])
    const runs=[[-18.45,6,-18.45,-4,3.9,3.3,20],[-14.35,-4,-14.35,6,3.9,3.3,20]]
    f.features.push({kind:'stairs',id:'scale-'+i,connectionId:id+'-scale',name:'Scalone monumentale',x:-16.4,z:7.4,to,
      flights:i<3?[{to:String(i+1),runs}]:[]})
    room(f,'scale','Scalone monumentale',-20.5,-7,8.2,13,'stairs')
    if(i<3){
      slab(-16.4,y+3.3,-5.5,8.2,3)
      for(const [x,z,X,Z] of runs){
        for(let j=0;j<20;j++){
          const a=z+(Z-z)*(j+.5)/20,h=y+(x< -16?0:3.3)+(j+1)*.165
          const edge=x+(x< -16?1:-1)*1.83
          block(edge,h+.46,a,.12,.92,.12,cream)
          block(edge,h+.97,a,.22,.14,.53,ash)
          block(x,h+.008,a,3.6,.016,.045,ash)
        }
      }
      wall(-16.4,1,.22,10,y,6.6,ash)
      for(const z of [-3.9,5.8]){
        wall(-16.4,z,.55,.55,y,6.5,umber)
        for(const h of [.32,5.98])block(-16.4,y+h,z,.8,.45,.8,cream)
      }
      // Only the bottom storey lacks an arriving flight.
      if(!i)wall(-14.35,6,3.84,.14,y,1.04,ash)
      light(-16.4,y+7.4,-5.45)
    }else{
      wall(-18.45,6,3.85,.16,y,1.06,ash)
    }
    if(i<2)continue
    // North enfilade. Keep connected groups open where the guide gives
    // only the sequence, without asserting door positions between exhibits.
    room(f,'link','Scalone monumentale',-12.3,-10,2.6,19,'hall')
    room(f,'gallery',i===2?'Sale 5–7 · La festa in piazza':'Sale 16–19 · Roma si trasforma',
      -28,-19,45,9)
    f.doors.push([-12.3,7.5,0,3],[-11,-10,2.6,0])
    slab(-11,y,-.5,2.6,19)
    slab(-5.5,y,-14.64,45,9.28)
    wall(-9.7,-.5,.22,19,y,i===3?5.6:6)
    wall(-11,9,2.6,.22,y,i===3?5.6:6)
    wall(-12.3,-8.5,.24,3,y,i===3?5.6:6)
    for(const [x,w] of [[-20.15,15.7],[3.65,26.7]])wall(x,-10,w,.25,y,i===3?5.6:6)
    for(const x of [-28,17])wall(x,-14.65,.25,9.3,y,i===3?5.6:6)
    for(let j=0;j<8;j++){
      const x=-25.5+j*5.62
      if(Math.abs(x+11)<2.7)continue
      block(x,y+2.35,-10.21,3.55,2.64,.16,gilt)
      block(x,y+2.35,-10.31,3.31,2.4,.06,i===2?'#7e98a6':'#bb9169')
      for(let k=-4;k<=4;k++){
        const h=.45+.16*((k+j+5)%5)
        block(x+k*.36,y+1.19+h/2,-10.36,.36,h,.045,[wine,cream,ash][(k+4+j)%3])
      }
    }
    for(const x of [-21,1,11])seat(x,y,-14.5)
    for(const x of [-23,-11,0,12])light(x,y+4.65,-14)
  }
  // Horizontal sill marks laid flush at each transfer into the stair hall.
  for(const f of plans){
    for(const k of sides)block(-16.4+k*3.76,f.y+.012,7.5,.09,.024,2.88,ash)
  }
  // The shared builder emits only treads here. Landing slabs already exist.
  const circulation=buildCirculation(plans,{slab:(...args)=>{
    slab(...args)
    hits[hits.length-1].stair=true
  },wall,covered:(_,r)=>r.kind==='hall'})
  pt.features.push({id:'berlina-chigi',name:'Berlina Chigi',kind:'art',x:-.43,z:-10,to:[]})
  for(const f of plans)for(const p of hits){
    if(p.y+p.h/2<=f.y+.04||p.y-p.h/2>f.y+1.8||p.slab)continue
    const u=Math.cos(p.yaw),v=Math.sin(p.yaw)
    // Collision retains the full shell. Crop only its plan ink, including
    // oblique edges whose centre can be far outside the visited rooms.
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
      [p.x+(p.w*a*u+p.d*b*v)/2,p.z+(p.d*b*u-p.w*a*v)/2])
    for(const r of f.rooms){
      let points=corners
      for(const [axis,edge,sign] of [[0,r.x,1],[0,r.x+r.w,-1],[1,r.z,1],[1,r.z+r.d,-1]]){
        if(!points.length)break
        const out=[]
        let a=points[points.length-1]
        for(const b of points){
          const da=(a[axis]-edge)*sign,db=(b[axis]-edge)*sign
          if(da*db<0){
            const t=da/(da-db)
            out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])
          }
          if(db>=0)out.push(b)
          a=b
        }
        points=out
      }
      if(points.length<3)continue
      if(Math.abs(v)<.001){
        const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
        const x=Math.min(...xs),z=Math.min(...zs),w=Math.max(...xs)-x,d=Math.max(...zs)-z
        if(w>.001&&d>.001)f.furniture.push([x+w/2,z+d/2,w,d])
      }else f.footprints.push({kind:'partition',points})
    }
  }
  // The access map consumes axis-aligned plan boxes, relative to PT.
  // Use the same non-walkable contacts that were installed, before the
  // site's world rotation. Subdivide skew walls along their long axis
  // so a diagonal facade's bounding rectangle cannot seal the west exit.
  function accessBoxes(rows,r){
    const {x,y,z,w,h,d,yaw}=r,lo=y-h/2
    if(r.slab||!plans.some(f=>lo<f.y+1.85&&lo+h>f.y+.13))return
    const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.abs(c),v=Math.abs(s)
    const n=Math.max(1,Math.ceil(w*Math.min(u,v)/.08)),step=w/n
    for(let i=0;i<n;i++){
      const k=(i+.5)*step-w/2
      rows.push([x+c*k,lo,z-s*k,u*step+v*d,h,v*step+u*d])
    }
  }
  let base,origin,terrain,obstacles
  const feet=()=>G.player.pos.y-origin.y-base
  // The west street can sit more than a full player below the PT datum.
  // Follow the oblique sill at street grade, then rise inside the androne
  // before the stair mouth. Use the same two triangles for feet and paint.
  const join=-21,rows=24
  let west=[]
  function westHeight(x,z){
    if(z<9||z>15||x>join||x<westX(z)||!west.length)return
    const i=Math.min(rows-1,Math.floor((z-9)*rows/6))
    const a=west[i],b=west[i+1],t=(z-a.z)/(b.z-a.z)
    const span=join-x
    // Diagonal from a's sill to b's level edge.
    const wa=Math.min(1-t,span/(join-a.x))
    const wb=Math.max(0,(span-wa*(join-a.x))/(join-b.x))
    return base+wa*(a.y-base)+wb*(b.y-base)
  }
  function level(x,z,h){
    if(z>=9&&z<=15&&x<westX(z))return
    if(h<2.5){
      const y=westHeight(x,z)
      if(y!=null)return {f:pt,y:y-base}
    }
    if(x>=-20.5&&x<=-12.3&&z>=-7&&z<6){
      let best=Infinity,hit
      for(let i=0;i<3;i++){
        const outbound=x< -16.4
        const tread=Math.ceil(Math.max(0,outbound?6-z:z+4)*2)
        const rise=z< -4?3.3:(outbound?0:3.3)+tread*.165
        const y=plans[i].y+rise,d=Math.abs(y-h)
        // 20*.165 is slightly greater than 3.3. Switch only on the
        // actual return flight, not the last step before the half landing.
        if(d<best&&d<1.6){best=d;hit={f:plans[i+(!outbound&&z> -4?1:0)],y}}
      }
      return hit
    }
    const f=plans.find(f=>(f===pt?h<2.5:Math.abs(f.y-h)<1.45)&&f.rooms.some(r=>covers(r,x,z)))
    if(f)return {f,y:f.y}
  }
  const ramps=new Map()
  function apron(x,z){
    for(const g of gates){
      if(g===sideGate)continue
      const dx=x-g.px,dz=z-g.pz
      const d=(dz*g.u-dx*g.v)*g.sign
      const grid=ramps.get(g)
      const t=(dx*g.u+dz*g.v)*g.sign/g.length+.5
      if(d<0||d>4||t<0||t>1||!grid)continue
      const i=Math.min(7,Math.floor(2*d)),j=Math.min(3,Math.floor(4*t))
      const u=4*t-j,v=2*d-i
      const a=grid[i][j][1],b=grid[i][j+1][1]
      const c=grid[i+1][j+1][1],e=grid[i+1][j][1]
      return u>=v?a*(1-u)+b*(u-v)+c*v:a*(1-v)+e*(v-u)+c*u
    }
  }
  // Recessed shop screen. End stops leave 99 cm between their occupied
  // intervals. Never slide through the local avatar, even on tile re-entry.
  const screen=[0,0,0,shop.a*panelWidth+Math.abs(shop.b)*thickness,2.78,
    Math.abs(shop.b)*panelWidth+shop.a*thickness]
  let slide=0,last=0
  function update(remount=false){
    if(!origin)return
    const now=performance.now(),step=Math.min(.06,(now-last)/1000)*2.75
    last=now
    const p=G.player?.pos
    if(p&&feet()<2.78&&feet()>-1.85){
      const [x,z]=local(p.x-origin.x,p.z-origin.z)
      const u=(x-shop.x)*shop.a+(z-shop.z)*shop.b,v=(z-shop.z)*shop.a-(x-shop.x)*shop.b
      const occupied=(i,j)=>Math.abs(v)<.46&&u> -Math.max(i,j)-panelWidth/2-.41&&u< -Math.min(i,j)+panelWidth/2+.41
      if(remount&&occupied(slide,slide))slide=occupied(0,0)?stroke:0
      const open=Math.abs(u)<1.85&&Math.abs(v)<3.18
      const next=open?Math.min(stroke,slide+step):Math.max(0,slide-step)
      // Back away from contact when opening, never close into a body.
      if(!occupied(slide,next)||(open&&u>=-slide+panelWidth/2))slide=next
    }
    const x=screen[0]=shop.x-shop.a*slide,z=screen[2]=shop.z-shop.b*slide
    if(shop.mesh)shop.mesh.position.set(x,0,z)
    if(shop.hit){
      const [a,b]=world(x,z)
      shop.hit.x=origin.x+a;shop.hit.z=origin.z+b
    }
  }
  const art={id,door,tickEntry:()=>update(),entryId:id+'-navona',approach:9,plans,splitContact:()=>true,wall(){},
    components:[{id:'panes',glass:true,lightSource:false},...lamps.map((position,i)=>({
      id:'braschi-'+i,glass:false,lightSource:true,
      light:{position,kind:'lamp',control:'dusk',floorId:String(Math.floor(position[1]/6.6)),groupId:id,color:'#ffda98'}}))],
    blockedAt(p,q){
      const [x,z]=local(p,q)
      if(Math.abs(x)>47||Math.abs(z)>39)return false
      const h=origin?feet():0
      if(origin&&h<2.69&&h> -1.8){
        update()
        const a=x-screen[0],b=z-screen[2]
        if(Math.abs(a*shop.a+b*shop.b)<panelWidth/2&&Math.abs(b*shop.a-a*shop.b)<thickness/2)return true
      }
      return hits.some(r=>{
        if(r.slab||r.y+r.h/2<h+.09||r.y-r.h/2>h+1.8)return false
        const u=Math.cos(r.yaw),v=Math.sin(r.yaw),a=x-r.x,b=z-r.z
        return Math.abs(a*u-b*v)<r.w/2&&Math.abs(a*v+b*u)<r.d/2
      })
    },
    walkAt(p,q){
      if(!origin)return
      const [x,z]=local(p,q)
      if(Math.abs(x)>47||Math.abs(z)>42)return
      const h=feet(),l=level(x,z,h)
      if(l)return base+l.y
      if(h<2.5)return apron(x,z)
    },
    mapAt(p,q,h){
      if(!origin)return
      const [x,z]=local(p,q)
      const l=level(x,z,h+terrain(door.x,door.z)-base)
      if(!l)return
      const r=l.f.rooms.find(r=>covers(r,x,z))
      if(!r)return
      if(l.f===pt&&gates.some(g=>
        ((z-g.pz)*g.u-(x-g.px)*g.v)*g.sign>-.22&&
        Math.abs((x-g.px)*g.u+(z-g.pz)*g.v)<g.length/2+.4))return
      return {building:id,name,plans,obstacles,id:l.f.id,x,z,room:r.name,planAngle:-angle,circulation,
        partial:true,estimated:true,trainingEligible:false}
    },
    interior(host,{offset,solid,store,ground}){
      base=host.base+.065;origin=offset;terrain=ground
      west=Array.from({length:rows+1},(_,i)=>{
        const z=9+6*i/rows,x=westX(z)
        return {x,z,y:ground(...world(x,z))+.018}
      })
      host.doors.push(...gates.map(g=>({...g,y:g===sideGate?west[rows/2].y:base})))
      // Build once for both the physical slope and the visible triangles.
      for(const g of gates)if(g!==sideGate){
        ramps.set(g,Array.from({length:9},(_,i)=>Array.from({length:5},(_,j)=>{
          const d=i/2,u=g.length*g.sign*(j/4-.5)
          const [x,z]=world(g.px+u*g.u-d*g.sign*g.v,g.pz+u*g.v+d*g.sign*g.u)
          return [x,base+(ground(x,z)+.018-base)*d/4,z]
        })))
      }
      obstacles=undefined
      const installed=[]
      if(store)for(const r of hits){
        const [x,z]=world(r.x,r.z)
        store.add(solid(offset.x+x,offset.z+z,r.w/2,r.d/2,angle+r.yaw,
          offset.y+base+r.y-r.h/2,offset.y+base+r.y+r.h/2,r.slab?'roof':'wall',r.stair?{stair:true}:null))
        accessBoxes(installed,r)
      }
      shop.hit=null
      update(true)
      if(store){
        const [x,z]=world(screen[0],screen[2])
        shop.hit=solid(offset.x+x,offset.z+z,panelWidth/2,thickness/2,angle+shop.yaw,
          offset.y+base,offset.y+base+2.78,'smooth',{noGrip:true,sweepRadius:5})
        store.add(shop.hit)
        installed.push(screen)
      }
      if(installed.length)obstacles=installed
    },
    drawElevation(host,{i,T,parent,tri,night}){
      if(i)return true
      const y=host.base+.065
      const xyz=(x,z,h=y)=>{const [a,b]=world(x,z);return [a,h,b]}
      // A single paving surface joins the three halls to the court. Use
      // actual gate bearings at street edges, with no slab above the ramp.
      const south=southGate
      const pts=[[-3,edge(door,-3)],[3,edge(door,3)],[3,0],[9.5,0],
        [9.5,24.6],[3,24.6],[3,edge(south,3)],[-3,edge(south,-3)],
        [-3,24.6],[-9.5,24.6],[-9.5,15],[join,15],[join,9],[-9.5,9],
        [-9.5,0],[-10,0],[-10,-8.7],[-3,-8.7]].map(([x,z])=>new T.Vector2(x,z))
      for(const face of T.ShapeUtils.triangulateShape(pts,[])){
        const [a,b,c]=face.map(i=>xyz(pts[i].x,pts[i].y))
        tri(a,c,b,flooring)
      }
      for(let i=1;i<west.length;i++){
        const a=west[i-1],b=west[i]
        const p=xyz(a.x,a.z,a.y),q=xyz(b.x,b.z,b.y)
        tri(p,q,xyz(join,b.z),flooring)
        tri(p,xyz(join,b.z),xyz(join,a.z),flooring)
      }
      if(terrain)for(const g of gates){
        if(g===sideGate)continue
        const grid=ramps.get(g)
        if(!grid)continue
        for(let i=0;i<8;i++)for(let j=0;j<4;j++){
          const a=grid[i][j],b=grid[i][j+1],c=grid[i+1][j+1],d=grid[i+1][j]
          tri(a,c,b,flooring);tri(a,d,c,flooring)
        }
      }
      for(const kind of ['stone','glass','lamp']){
        const rows=parts.filter(p=>(p.col==='glass'||p.col==='lamp'?p.col:'stone')===kind)
        const glass=kind==='glass',lit=kind==='lamp'
        const mat=glass?new T.MeshPhongMaterial({transparent:true,opacity:.34,depthWrite:false}):
          lit?new T.MeshBasicMaterial():new T.MeshLambertMaterial()
        if(kind==='stone')illuminate(mat,T,night,lamps)
        const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,rows.length)
        mesh.position.set(...xyz(0,0));mesh.rotation.y=angle
        const pose=new T.Object3D()
        rows.forEach((p,i)=>{
          pose.position.set(p.x,p.y,p.z)
          pose.rotation.set(p.tilt||0,p.yaw,0)
          pose.scale.set(p.w,p.h,p.d);pose.updateMatrix()
          mesh.setMatrixAt(i,pose.matrix)
          mesh.setColorAt(i,new T.Color(glass?'#acc7cd':lit?'#ffdfaa':p.col))
        })
        mesh.userData.glass=glass;mesh.userData.lightSource=lit
        mesh.addEventListener('dispose',()=>{mesh.geometry.dispose();mat.dispose()})
        parent.add(mesh)
      }
      const root=new T.Group(),leaf=new T.Group()
      root.position.set(...xyz(0,0));root.rotation.y=angle
      parent.add(root);root.add(leaf)
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,pt.rooms.filter(r=>['tickets','navona','south','west'].includes(r.id))
        .map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.21,top:6.39})))
      leaf.position.set(shop.x-shop.a*slide,0,shop.z-shop.b*slide)
      leaf.rotation.y=shop.yaw;shop.mesh=leaf
      const pane=new T.MeshPhongMaterial({color:'#b2d0d9',transparent:true,opacity:.28,depthWrite:false})
      const trim=new T.MeshLambertMaterial({color:iron}),cube=new T.BoxGeometry()
      function bar(x,h,z,w,d,t,mat=trim){
        const obj=new T.Mesh(cube,mat)
        obj.scale.set(w,d,t);obj.position.set(x,h,z)
        obj.userData.glass=mat===pane
        leaf.add(obj)
      }
      bar(0,1.39,0,panelWidth-.12,2.62,.024,pane)
      for(const k of sides){
        bar(k*(panelWidth/2-.03),1.39,0,.06,2.78,thickness)
        bar(0,1.39+k*1.35,0,panelWidth-.12,.08,thickness)
        bar(.96,1.14,k*.031,.04,.53,.038)
      }
      bar(0,1.39,0,.048,2.62,.068)
      update()
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        rain.delete(root)
        if(shop.mesh===leaf)shop.mesh=null
        cube.dispose();pane.dispose();trim.dispose()
      })
      if(origin)for(const [x,h,z] of chairs){
        const r=plans.find(f=>f.y===h)?.rooms.find(r=>covers(r,x,z))
        addBench(parent,new T.Matrix4().makeRotationY(angle)
          .setPosition(...xyz(x,z,y+h)),origin,h?null:{get inside(){
            const p=G.player?.pos
            if(!p||!origin||!r||Math.abs(feet()-h)>.64)return false
            const [a,b]=local(p.x-origin.x,p.z-origin.z)
            if(!covers(r,a,b)||Math.abs(a-x)>1.39)return false
            return (G.player.seat?.bench&&Math.abs(b-z)<.12)||(b-z>.68&&b-z<1.33)
          }})
      }
      return true
    }}
  return art
}

// Local lantern falloff in the same instance frame. No global scene lights.
function illuminate(mat,T,night,lamps){
  mat.customProgramCacheKey=()=>'braschi-'+lamps.length
  mat.onBeforeCompile=shader=>{
    shader.uniforms.dusk=night
    shader.uniforms.bulbs={value:lamps.map(p=>new T.Vector3(...p))}
    shader.vertexShader='varying vec3 palacePos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npalacePos=(instanceMatrix*vec4(position,1.)).xyz;')
    shader.fragmentShader='varying vec3 palacePos; uniform float dusk; uniform vec3 bulbs['+lamps.length+'];\n'+shader.fragmentShader
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        for(int j=0;j<${lamps.length};j++){
          vec3 d=palacePos-bulbs[j];
          float r=dot(d,d);
          reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.69,.38)
            *mix(2.3,10.,dusk)*max(0.,1.-r/64.)/(1.+r);
        }`)
  }
}
