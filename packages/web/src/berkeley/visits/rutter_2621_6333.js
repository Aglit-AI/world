// map-ref: rutter-atrium
// William J. Rutter Center, 1675 Owens St. UCSF Mission Bay CAAN 3003.
// https://fcm.ucsf.edu/sites/g/files/tkssra17611/files/wysiwyg/Rodnick%20Colloquium%20Site%20Maps.pdf#page=1
// Rodnick F1, north right. Digitization at 766 px page width. Owens
// (350,90), artwork (411,266), stair (451,329), Koret (488,373).
// Fit to 83.85 x 68.21 m shell using 0.174 m/px across, .184 along.
// https://realestate.ucsf.edu/sites/g/files/tkssra6491/f/UCSF_3003_TIER%201_Rutter%20Hall_R%2BC_20201030.pdf#page=3
// 31 Oct 2020 R+C pp3,12-14. Flat grade, EIFS, EL22,36,50,79.4 ft.
// Separate 142.33 ft tower location unresolved. Do not extrude the whole
// roof to the OpenFreeMap render height of 48 m. Retain garage next door.
// https://www.ucsf.edu/news/2005/10/101488/celebrate-ucsf-mission-bay-new-community-life
// Bakar member desk in atrium. Position estimated, separate from event
// registration. No member rooms, Fisher, patio, stairs or upper routes.
// https://artcollection.ucsf.edu/artist/stephan-balkenhol
// https://www.legorreta.mx/en/proyecto-centro-comunitario-campus-mission-bay-ucsf
// Architect views 565110820061736 and 808180421095844. Original simplified
// four carved figures, indigo and orange reveals, bridge and overhead grid.
// Doors, lights, lounge furnishings, bay counts and materials estimated.
// OpenFreeMap 20261220_080001_pt 14/2621/6333. Fit by five corners.
// No confirmed Overture heights, door nodes or surveyed threshold levels.
// Detail pass, 085112ce9a approach, atrium and seated views.
// https://www.legorreta.mx/fotos/proyecto_foto/808180421095844.jpg
// https://www.legorreta.mx/fotos/proyecto_foto/565110820061736.jpg
// https://s.hdnux.com/photos/11/04/47/2378178/8/1920x0.jpg
// https://media.eventective.com/1891682_lg.jpg
// Four wells, bridge, balcony returns and lounge grid interpreted from
// opposing views. Panel grain, module sizes, side tables and lamp stations
// are estimates. Upper galleries, stairs and patio remain non-visitable.
// Owens plaza 37.768023939,-122.393586254 (12 m, walk bb8337c104)
// looking at 37.768033042,-122.393450375 then 37.768036076,-122.393405082.
// Route metres (x,depth): (0,-9) (0,0) (0,29) (-16,29) (-16,37)
// (-24,37) (-24,52.1) (-24,66). Reverse via same two public thresholds.
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench,benchPrompt} from '../../worlds/earth/benches.js'
import {roomContains} from '../../maps/submaps/access.js'

const id='rutter',name='William J. Rutter Center',red='#bc472e',blue='#263e89',
  ochre='#eb802b',paper='#e9e3d3',ink='#333436',wood='#a96942'
export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6333)return
  const [cx,cz]=frame.position(37.7675,-122.393)
  const marks=[[-48.7,-109.6],[18.8,-115.2],[25.9,-31.7],[-42.1,-26],[-46.3,-70.9]]
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    const r=b.rim?.[0]
    if(r?.length!==5||b.lift)continue
    const first=r.findIndex(([x,z])=>Math.hypot(x-cx+48.7,z-cz+109.6)<.85)
    if(first<0)continue
    const idx=n=>(first+n)%5
    if(marks.every(([x,z],n)=>Math.hypot(r[idx(n)][0]-cx-x,r[idx(n)][1]-cz-z)<.85))
      matches.push({b,r,idx})
  }
  if(matches.length!==1)return
  const {b,r,idx}=matches[0]
  if(b.detailTier===1||b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.tiered)return
  const [u,v]=r[idx(1)],[a,d]=r[idx(2)],l=Math.hypot(a-u,d-v)
  const c=(a-u)/l,s=(v-d)/l,angle=Math.atan2(s,c)
  const ox=r[idx(3)][0]-33*c-5.25*s,oz=r[idx(3)][1]+33*s-5.25*c
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const shell=b.rim.map(loop=>loop.map(p=>local(...p)))
  const shape={x:-60,z:-70,w:110,d:85,visitRings:shell}
  const inShell=(x,z)=>roomContains(shape,...local(x,z))
  const edge=idx(3),streetEdges=new Set([edge,idx(1)])
  const H=22*.3048,R=79.4*.3048
  const gates=[{x:0,z:0,k:1,run:9,label:'Owens Street',edge},
    {x:-24,z:-52.1,k:-1,run:13.9,label:'Koret Quad',edge:idx(1)}]
  for(const g of gates){
    const [x,z]=world(g.x,g.z)
    g.door={id:id+'-'+g.edge,x,z,normal:angle+(g.k<0?Math.PI:0),length:2.2,
      primary:g.k>0,thresholdDepth:g.run,side:g.label}
    g.swing=0
  }
  const door=gates[0].door
  const outline=[[-2.9,0],[2.9,0],[2.9,33],[11.6,33],[11.6,38.6],[1,38.6],
    [1,43],[-3.4,43],[-3.4,49],[-15,49],[-15,41],[-21,41],[-21,52.1],
    [-27,52.1],[-27,33.5],[-20.5,33.5],[-20.5,26.5],[-2.9,26.5]].map(([x,z])=>[x,-z])
  const room={id:'atrium',name:'Atrium',kind:'room',x:-27,z:-52.1,w:38.6,d:52.1,
    labelAt:[-5,-36],visitRings:[outline]}
  for(const hole of shell.slice(1))if(hole.every(p=>roomContains(room,...p)))room.visitRings.push(hole)
  const rooms=[room],inRoom=(x,z)=>roomContains(room,x,z)&&roomContains(shape,x,z)?room:null
  function apron(x,z){
    return gates.find(g=>Math.abs(x-g.x)<=2.8&&(z-g.z)*g.k>=0&&(z-g.z)*g.k<=g.run)
  }
  const prior=data.mask.paving
  data.mask.paving=(x,z)=>!!inRoom(...local(x,z))||!!apron(...local(x,z))||!!prior?.(x,z)
  const plan={building:id,id:'F1',floorLabel:'F1',revision:2,y:0,partial:true,estimated:true,
    source:'https://fcm.ucsf.edu/sites/g/files/tkssra17611/files/wysiwyg/Rodnick%20Colloquium%20Site%20Maps.pdf#page=1',rooms,
    doors:gates.map(g=>[g.x,g.z,2.2,0]),windows:[],footprints:[],furniture:[],
    features:[...gates.map(g=>({id:g.door.id,name:g.label,x:g.x,z:g.z,kind:'exit',
      outdoors:true,publicEntry:true,to:[]})),
      // Rodnick p1. Mark clear standing space, not a new enclosed room.
      {id:'atrium-lounge',name:'Atrium Lounge',x:-10.9,z:-45.9,kind:'activity',to:[]},
      {id:'bakar',name:'Bakar member desk',x:-16,z:-37,kind:'service',to:[]}]}
  const plans=[plan],pieces=[],panes=[],blocks=[],lights=[],obstacles=[],seats=[]
  const box=(x,y,z,w,h,t,color,yaw=0)=>pieces.push({x,y,z,w,h,t,color,yaw})
  function contact(x,z,w,t,h,kind='furniture'){
    blocks.push({x,z,w,t,h})
    if(z>0)return
    obstacles.push([x,0,z,w,h,t])
    plan.footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,z+j*t/2])})
  }
  const span=(x,z,w,t,h,color,kind='partition')=>{
    box(x,h/2,z,w,h,t,color)
    contact(x,z,w,t,h,kind)
  }
  // Floor and rain coverage follow horizontal slices of the same polygon.
  const covers=[]
  const levels=[...new Set(room.visitRings.flat().map(p=>p[1]))].sort((a,b)=>a-b)
  for(let i=1;i<levels.length;i++){
    const lo=levels[i-1],hi=levels[i],z=(lo+hi)/2,xs=[]
    for(const loop of room.visitRings)loop.forEach(([x,a],j)=>{
      const [u,b]=loop[(j+1)%loop.length]
      if((a>z)!==(b>z))xs.push(x+(u-x)*(z-a)/(b-a))
    })
    xs.sort((a,b)=>a-b)
    for(let j=1;j<xs.length;j+=2)covers.push({x:(xs[j]+xs[j-1])/2,z,
      w:xs[j]-xs[j-1],t:hi-lo,bottom:-.3,top:R})
  }
  outline.forEach(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length]
    if(z===v&&(z===0||z===-52.1))return
    const X=(x+u)/2,Z=(z+v)/2,w=Math.abs(x-u)||.2,t=Math.abs(z-v)||.2
    if(z===-49&&v===-49)contact(X,Z,w,t,R,'partition')
    else span(X,Z,w,t,R,Z>-26?red:i%3?blue:ochre)
    box(X,.15,Z,w+.04,.3,t+.04,ink)
    if(Z<=-26)for(const y of [H,36*.3048,50*.3048])
      box(X,y,Z,w+.18,.18,t+.18,ochre)
  })
  for(const g of gates){
    const {x,z,k}=g
    const [left,right]=[shell[0][g.edge],shell[0][(g.edge+1)%5]].sort((p,q)=>p[0]-q[0])
    const line=X=>left[1]+(right[1]-left[1])*(X-left[0])/(right[0]-left[0])
    const back=line(x)
    g.depth=Math.abs(back-z)
    g.spans=[]
    for(const sign of [-1,1]){
      // End the masonry at the recess jamb, retaining the mapped wall line.
      const X=x+sign*2.8,end=sign<0?left[0]:right[0],mid=(end+X)/2
      g.spans.push([...world(X,line(X)),...world(end,line(end))])
      const length=Math.hypot(end-X,line(end)-line(X))
      const yaw=Math.atan((line(X)-line(end))/(end-X))
      box(mid,R/2-.25,line(mid),length,R+.5,.25,red,yaw)
      const depth=Math.abs(line(X)-z)
      box(X,H/2,(line(X)+z)/2,.22,H,depth,ochre)
      blocks.push({x:X,z:(line(X)+z)/2,w:.22,t:depth,h:H})
      // Keep the full 2.2 m opening and move the fixed sidelight stop
      // outside the 32 mm corner swept by the leaf about its pivot.
      const m=x+sign*1.97
      contact(m,z,1.66,.115,H,'partition')
      for(const j of [-1,1])panes.push([m+j*.40125,1.29,z,.7475,2.5,0])
      for(const j of [-1,0,1])box(m+j*.8025,1.27,z,.055,2.54,.115,ink)
      span(x+sign*1.12,z-k*.065,.04,.04,2.54,ink)
      for(const y of [H+2,36*.3048+2,50*.3048+2]){
        const n=Math.floor(length/4.6)
        for(let j=0;j<n;j++){
          const a=X+(end-X)*(j+.5)/n
          box(a,y,line(a)+k*.15,1.18,1.42,.08,ink,yaw)
          panes.push([a,y,line(a)+k*.21,1.08,1.32,yaw])
        }
      }
    }
    box(x,H+(R-H)/2,back,5.82,R-H,.29,red)
    box(x,H-.18,(back+z)/2,5.7,.36,Math.abs(back-z),ochre)
    covers.push({x,z:(back+z)/2,w:5.6,t:Math.abs(back-z),bottom:-.2,top:H})
    for(let j=-2;j<=2;j++)panes.push([x+j*1.1,3.42,z,1.05,1.68,0])
    for(let j=-2.5;j<=2.5;j++)box(x+j*1.1,3.42,z,.05,1.76,.1,ink)
    box(x,2.57,z,5.6,.04,.15,ink)
    box(x,(H+4.26)/2,z,5.6,H-4.26,.22,blue)
    box(x,5.04,z+k*.14,5.5,.065,.36,ochre)
    for(const j of [-1,1])lights.push([x+j*1.2,H-.385,(back+z)/2])
  }
  // Conference bridge above the clear aisle, no staircase shortcut.
  box(-8.8,H-.18,-28.3,23.4,.36,3.5,ochre)
  box(-8.8,H+.5,-30,23.4,1,.16,red)
  // Rodnick p1, atrium lounge facing the patio. Fit the glazing into
  // the wall rather than stacking glass over the existing painted plane.
  // Diffusing backing bounds the unmodeled patio. No new exit or sign.
  const oak=[],lenses=[],wells=[]
  const panel=(x,y,z,w,h,t)=>oak.push([x,y,z,w,h,t])
  const lens=(x,y,z,w,h,t)=>lenses.push([x,y,z,w,h,t])
  box(-9.2,.29,-49,11.6,.58,.2,blue)
  box(-9.2,(R+5.36)/2,-49,11.6,R-5.36,.2,blue)
  box(-9.2,3,-49.62,11.6,5.06,.12,'#94abb5')
  for(const x of [-14.94,-3.46])box(x,3,-49.28,.12,5.1,.77,blue)
  for(const y of [.58,5.36])box(-9.2,y,-49.24,11.6,.1,.87,blue)
  for(let j=0;j<8;j++){
    const x=-14.275+j*1.45
    for(const [y,h] of [[1.96,2.65],[4.35,1.88]])panes.push([x,y,-49.1,1.36,h,0])
    if(j)box(x-.725,2.97,-49.1,.09,4.8,.19,'#273c5c')
  }
  box(-9.2,3.35,-49.1,11.6,.11,.21,'#273c5c')
  panel(-9.2,.61,-48.94,11.6,.08,.27)
  // indoorMap's fixed z=-1 window strip matches none of these elevations.

  // Paired reveals and a continuous shadow gap on the Owens passage.
  // Project no farther into the passage than the 120 mm base trim.
  for(const k of [-1,1]){
    for(let j=0;j<8;j++){
      const z=-1.65-j*3.28
      panel(k*2.789,.83,z,.021,1.03,3.25)
      box(k*2.786,1.39,z,.028,.042,3.28,ink)
      box(k*2.786,3.76,z,.028,4.53,3.245,j%2?'#be4d34':'#b9462d')
      if(j%2===1){
        box(k*2.707,3.23,z,.19,.25,.44,'#76392c')
        lens(k*2.694,3.092,z,.17,.026,.39)
        lens(k*2.694,3.368,z,.17,.026,.39)
      }
    }
    for(const z of [-44.98,-48.19])panel(-24+k*2.889,.84,z,.022,1.06,3.18)
  }
  for(const [x,z,w,t] of [[0,-13.25,5.8,26.5],[-9.2,-45,11.6,8],[-24,-46.55,6,11.1]]){
    const count=Math.ceil(t/1.55)
    for(let j=1;j<count;j++)box(x,H-.255,z-t/2+t*j/count,w,.04,.032,'#978571')
    for(const side of [-1,1]){
      box(x+side*(w/2-.36),H-.31,z,.48,.14,t,ochre)
      lens(x+side*(w/2-.61),H-.326,z,.036,.046,t-.08)
    }
  }

  // The four wells stop beneath the retained weather roof. Daylight
  // diffusers simulate transmitted light, without cutting roof collision.
  for(const x of [-14.35,-3.25])for(const z of [-30.25,-37.2]){
    wells.push([x,R-1.07,z])
    for(const k of [-1,1]){
      box(x+k*5.37,R-1.65,z,.52,3.14,6.95,blue)
      box(x,R-1.65,z+k*3.23,10.22,3.14,.49,blue)
      box(x+k*2.55,R-1.18,z,.115,.32,6.03,ink)
    }
    box(x,R-1.18,z,.115,.32,6.03,ink)
    box(x,R-1.18,z,10.25,.32,.13,ink)
  }
  // Gallery bays on the north side of the bridge and the wall behind
  // reception. Deep jambs, parapets and a lit soffit leave the aisle open.
  for(const y of [H,36*.3048,50*.3048]){
    for(const [x,z,k,w,count] of [[-11.7,-26.5,-1,17.6,5],[-18,-41,1,6,2]]){
      box(x,y+.11,z+k*.69,w,.22,1.27,ochre)
      box(x,y+3.79,z+k*.69,w,.38,1.27,blue)
      box(x,y+.73,z+k*1.22,w,1.05,.21,red)
      panel(x,y+1.29,z+k*1.22,w,.085,.23)
      const step=w/count
      for(let j=0;j<=count;j++){
        const X=x-w/2+j*step
        box(X,y+1.92,z+k*.66,.36,3.5,1.2,blue)
        if(j===count)continue
        box(X+step/2,y+2.14,z+k*.127,step-.36,2.87,.05,'#3a4057')
        panes.push([X+step/2,y+2.14,z+k*.2,step-.42,2.8,0])
        box(X+step/2,y+2.14,z+k*.25,.07,2.87,.11,ink)
        lens(X+step/2,y+3.587,z+k*.89,.48,.025,.18)
      }
    }
  }
  for(let j=0;j<16;j++){
    const x=-19.75+1.46*j
    panel(x,H-.382,-28.3,1.435,.044,3.48)
    if(j%2===0)lens(x,H-.43,-29.61,.39,.05,.24)
  }
  panel(-8.8,H+1.04,-30,23.45,.08,.23)
  for(const x of [-11.7,-6.7]){
    contact(x,-47.24,.48,.46,.53)
    box(x,.245,-47.24,.09,.49,.09,ink)
    box(x,.032,-47.24,.38,.064,.36,ink)
    panel(x,.502,-47.24,.48,.056,.46)
  }
  const fills=[[-9,H-.58,-45,87,12,0xffe6c2],[-2,H-.58,-28,90,13,0xffdfb6],
    [0,H-.58,-15,64,10,0xffeaca]]
  // Desk and two terminals on the visitor side of the stair core.
  contact(-16,-39.75,5.6,1.18,1.16)
  box(-16,.52,-39.75,5.55,1.04,1.12,wood)
  for(let i=0;i<27;i++)panel(-18.6+i*.2,.54,-39.17,.15,.94,.045)
  box(-16,1.08,-39.75,5.6,.085,1.18,paper)
  for(const x of [-17.3,-14.7]){
    box(x,1.26,-39.8,.09,.33,.11,ink)
    box(x,1.49,-39.8,.66,.41,.08,ink)
  }
  // Upholstered lounge chairs. The seating action uses the native room test.
  for(const x of [-12.5,-10.9,-7.5,-5.9]){
    const z=-47.3
    // Seat line 115 mm behind the cushion nose. Keep the shins and
    // feet beyond the upholstery and the recessed base, including on reload.
    contact(x,z-.105,.96,.67,.91)
    box(x,.18,z-.116,.78,.36,.49,ink)
    box(x,.41,z-.07,.94,.1,.57,ochre)
    box(x,.685,z-.37,.96,.46,.14,red)
    for(const k of [-1,1]){
      box(x+k*.43,.56,z-.105,.1,.26,.67,red)
      panel(x+k*.43,.696,z-.105,.105,.018,.66)
    }
    seats.push([x,z+.10,0])
  }
  contact(-10.6,-32.38,3.4,3.4,4.7,'art')
  for(const [x,z,top] of [[0,-3,H],[0,-9,H],[0,-15,H],[0,-21,H],[0,-25,H],
    [-2,-28,H],[-9,-28,H],[-17,-28,H],[-9,-45,H],[-24,-45,H],[-24,-50,H]]){
    if(z!==-28)box(x,top-.28,z,1.16,.14,.23,ink)
    box(x,top-.37,z,1.34,.12,.32,ink)
    lights.push([x,top-.44,z])
  }
  const ceilings=[[0,-13.25,5.8,26.5],[-9.2,-45,11.6,8],[-24,-46.55,6,11.1],[7.25,-35.8,8.7,5.6]]
  for(const [x,z,w,t] of ceilings)
    box(x,H-.12,z,w,.24,t,paper)
  let seed=3003
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  function pose(leaf,t){
    const g=leaf.gate
    leaf.turn=leaf.k*g.k*t
    leaf.x=g.x+leaf.k*(1.1-.55*Math.cos(t))
    leaf.z=g.z+g.k*.55*Math.sin(t)
    return leaf
  }
  const leaves=gates.flatMap(gate=>[-1,1].map(k=>pose({k,gate},0)))
  const opened=leaves.map(({k,gate})=>pose({k,gate},Math.PI/2))
  let floor,ground,origin,mountParent,last=0
  function landing(g,x,z,grid=g.grid){
    // Interpolate the exact a-c triangles emitted by district.quad.
    if(!grid)return floor
    const u=Math.min(4,Math.max(0,(x-g.x+2.8)/1.4)),i=Math.min(3,Math.floor(u))
    const v=Math.min(grid.n,Math.max(0,(z-grid.z)/grid.step)),j=Math.min(grid.n-1,Math.floor(v))
    const a=grid.rows[j][i],b=grid.rows[j+1][i],c=grid.rows[j+1][i+1],d=grid.rows[j][i+1]
    const U=u-i,V=v-j
    return U<V?a+(b-a)*V+(c-b)*U:a+(d-a)*U+(c-d)*V
  }
  function paving(g,datum,sample){
    const n=Math.ceil(g.run/.5),step=g.run/n,z=g.z+(g.k<0?-g.run:0)
    const rows=Array.from({length:n+1},(_,j)=>Array.from({length:5},(_,i)=>{
      const Z=z+j*step,dist=(Z-g.z)*g.k
      if(dist<=1.2||!sample)return datum
      const h=sample(...world(g.x-2.8+i*1.4,Z))
      return Number.isFinite(h)?datum+(h+.018-datum)*(dist-1.2)/(g.run-1.2):datum
    }))
    return {n,step,z,rows}
  }
  function clearSwing(g,x,z,next){
    const dx=1.1-Math.abs(x-g.x),out=(z-g.z)*g.k
    if(out<-.51||out>1.65||dx<-.52)return true
    const count=Math.ceil(Math.abs(next-g.swing)*120)
    for(let i=1;i<=count;i++){
      const t=g.swing+(next-g.swing)*i/count,C=Math.cos(t),S=Math.sin(t)
      const u=dx*C+out*S,v=Math.abs(out*C-dx*S)
      if(Math.hypot(Math.max(0,-u,u-1.1),Math.max(0,v-.032))<.415||
         Math.hypot(Math.max(0,Math.abs(u-.95)-.0175),Math.max(0,v-.0765))<.415)return false
    }
    return true
  }
  function update(){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now(),dt=Math.min(.1,(now-last)*.001)
    if(dt<.003)return
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    for(const g of gates){
      const open=Math.abs(x-g.x)<2.45&&Math.abs(z-g.z)<3.6&&Math.abs(p.y-origin.y-floor)<2
      const next=Math.min(Math.PI/2,Math.max(0,g.swing+(open?1:-1)*dt*3.8))
      if(next!==g.swing&&(Math.abs(p.y-origin.y-floor)>=2||clearSwing(g,x,z,next)))g.swing=next
    }
    for(const leaf of leaves){
      const {group,hit}=pose(leaf,leaf.gate.swing)
      if(group)group.rotation.y=leaf.turn
      if(hit){
        const [px,pz]=world(leaf.x,leaf.z)
        hit.x=origin.x+px;hit.z=origin.z+pz
        hit.c=Math.cos(angle+leaf.turn);hit.s=Math.sin(angle+leaf.turn)
        syncPulls(leaf)
      }
    }
  }

  function syncPulls(q){
    const {hit,k}=q
    for(const [side,h] of q.pulls){
      h.c=hit.c;h.s=hit.s
      h.x=hit.x-k*.4*h.c+side*.05425*h.s
      h.z=hit.z+k*.4*h.s+side*.05425*h.c
    }
  }
  function clearance(pair){
    // Access raster accepts only axial boxes. Trace each leaf in short
    // slices instead of filling the entire swept quadrant.
    const moving=[]
    for(const q of pair){
      const C=Math.cos(q.turn),S=Math.sin(q.turn)
      for(const side of [-1,1])moving.push([
        q.x-q.k*.4*C+side*.05425*S,.875,q.z+q.k*.4*S+side*.05425*C,
        .035*C+.0445*Math.abs(S),.65,.035*Math.abs(S)+.0445*C])
      for(let j=0;j<10;j++){
        const a=(j-4.5)*.11
        moving.push([q.x+a*C,0,q.z-a*S,.11*C+.064*Math.abs(S),2.54,.11*Math.abs(S)+.064*C])
      }
    }
    return obstacles.concat(moving)
  }

  const art={id,entryId:id+'-entry',door,approach:12,streetEdges,pitch:-.1,
    components:[{id:id+'-glass',glass:true,lightSource:false},
      ...fills.map(([x,y,z],n)=>({id:id+'-soffit-'+n,glass:false,lightSource:true,
        light:{kind:'lamp',position:[x,y,z],floorId:'F1',color:'#ffe6c2',control:'always',groupId:id}})),
      ...lights.map((position,n)=>({
      id:id+'-pendant-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'F1',color:'#fff1da',control:'always',groupId:id}}))],
    tickEntry:update,
    splitContact(n,emit){
      const g=gates.find(p=>p.edge===n)
      if(!g)return false
      for(const span of g.spans)emit(...span)
      return true
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>220||Math.abs(z)>220)return false
      update()
      if(blocks.some(q=>Math.abs(x-q.x)<q.w/2&&Math.abs(z-q.z)<q.t/2))return true
      for(const q of leaves){
        const X=x-q.x,Z=z-q.z,C=Math.cos(q.turn),S=Math.sin(q.turn)
        const along=X*C-Z*S,across=Math.abs(X*S+Z*C)
        if(Math.abs(along)<=.55+1e-9&&across<.032||Math.abs(along+q.k*.4)<.0175&&across<.0765)return true
      }
      if(apron(x,z)||gates.some(g=>Math.abs(x-g.x)<1.06&&Math.abs(z-g.z)<.02))return false
      return !inRoom(x,z)&&inShell(px,pz)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>29||Math.abs(z)>68)return
      update()
      if(inRoom(x,z))return floor
      const g=apron(x,z);if(g)return landing(g,x,z)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+ground(ox,oz)-floor
      if(!inRoom(x,z)||z>=0||z<=-52.1||feet<-.42||feet>3.48)return
      update()
      return {name,plans,id:'F1',room:inRoom(x,z).name,x,z,planAngle:-angle,outline:true,
        obstacles:clearance(leaves),reviewObstacles:()=>clearance(opened)}
    },
    interior(host,kit){
      mountParent=kit.parent;ground=kit.ground;origin=kit.offset;floor=host.base+.085
      // R+C reports a flat grade. Restrict the correction to the overlap
      // of plausible elevations at both sills, never to a roof return.
      const limit=Math.max(floor,Math.min(host.base+.24,ground(...world(-24,-52.1))+.24))
      for(const r of rooms)for(let i=0;i<=Math.ceil(r.w);i++)for(let j=0;j<=Math.ceil(r.d);j++){
        const X=r.x+Math.min(r.w,i),Z=r.z+Math.min(r.d,j)
        if(!inRoom(X,Z))continue
        const y=ground(...world(X,Z))
        if(Number.isFinite(y))floor=Math.min(limit,Math.max(floor,y+.045))
      }
      for(const g of gates)g.grid=paving(g,floor,ground)
      const {store,solid}=kit
      if(!store||!origin)return
      const offset=origin
      const y=offset.y+floor
      function add(x,z,w,t,lo,hi,kind,more){
        const [X,Z]=world(x,z)
        return store.add(solid(origin.x+X,origin.z+Z,w/2,t/2,angle,y+lo,y+hi,kind,more))
      }
      store.add(solid(ox+origin.x,oz+origin.z,62,62,0,y-.305,y,'floor',{
        noGrip:true,footprint:(px,pz)=>!!inRoom(...local(px-offset.x,pz-offset.z))
      }))
      for(const g of gates){
        const grid=g.grid,heights=grid.rows.flat()
        add(g.x,g.z+g.run*g.k/2,5.6,g.run,Math.min(...heights)-floor-.21,Math.max(...heights)-floor,'floor',{
          noGrip:true,sampleTop:(X,Z)=>offset.y+landing(g,...local(X-offset.x,Z-offset.z),grid)
        })
        add(g.x,g.z,2.2,.15,2.55,H,'smooth',{noGrip:true})
      }
      for(const g of gates){
        const depth=g.depth
        add(g.x,g.z+g.k*depth/2,5.7,depth,H-.36,H,'smooth',{noGrip:true})
      }
      for(const [x,z,w,t] of ceilings)add(x,z,w,t,H-.24,H,'smooth',{noGrip:true})
      add(-8.8,-28.3,23.4,3.5,H-.36,H,'smooth',{noGrip:true})
      for(const q of blocks)add(q.x,q.z,q.w,q.t,0,q.h,'smooth',{noGrip:true})
      for(const q of leaves){
        q.hit=add(q.x,q.z,1.1,.064,0,2.54,'smooth',{noGrip:true,sweepRadius:2.4})
        q.hit.c=Math.cos(angle+q.turn);q.hit.s=Math.sin(angle+q.turn)
        q.pulls=[-1,1].map(side=>[side,add(q.x,q.z,.035,.0445,.875,1.525,'smooth',{noGrip:true,sweepRadius:2.4})])
        syncPulls(q)
      }
    },
    roof(){return false}, // district fits and collides the original full ring
    wall(host,{x,z,u,v,base,wall,quad}){
      quad([x,base-.45,z],[x,wall,z],[u,wall,v],[u,base-.45,v],paper)
    },
    drawElevation(host,kit){
      const {i,T,parent,signs,quad}=kit
      if(!streetEdges.has(i))return false
      if(i!==edge)return true
      const mounted=mountParent===parent&&floor!=null
      const base=mounted?floor:host.base+.085
      for(const g of gates){
        host.doors.push({...g.door,y:base})
        const {x,z,k}=g
        signs.push({name,theme:{tint:blue},plate:true,eave:base+4.98,
          front:{nx:s*k,nz:c*k,a:g.door.x+.18*s*k,c:g.door.z+.18*c*k,l:5.38}})
        const grid=mounted?g.grid:paving(g,base,null)
        const corner=(i,j)=>{
          const [X,Z]=world(x-2.8+i*1.4,grid.z+j*grid.step)
          return [X,grid.rows[j][i],Z]
        }
        for(let i=0;i<4;i++)for(let j=0;j<grid.n;j++)
          quad(corner(i,j),corner(i,j+1),corner(i+1,j+1),corner(i+1,j),
            (i+j)%2?'#afaca2':'#b7b5ad')
      }
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        const scale=p.y>H?(host.eave-base-H)/(host.height-H):1
        kit.box(x,base+H+(p.y-H)*scale,z,p.w,p.h*scale,p.t,angle+p.yaw,p.color)
      }
      const root=new T.Group()
      root.position.set(ox,base,oz);root.rotation.y=angle
      parent.add(root)
      // Mask only supported rectangles, in shader coordinates (x,-z).
      // A future courtyard needs its own split before any terrain cut.
      const retire=[]
      if(mounted&&shell.length===1){
        const bind=(a,b)=>retire.push(bindVisitSlab(ground,parent,[ox,oz,c,s],[a,b]))
        bind([-2.8,2.8,-9,0],[-26.8,-21.2,52.1,66])
        bind([-2.9,2.9,0,26.5],[-20.5,2.9,26.5,33])
        bind([-20.5,1,33,41],[-15,-3.4,41,49])
        bind([-27,-20.5,33.5,41],[-27,-21,41,52.1])
      }
      const cube=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0xb3d6e9,roughness:.14,transparent:true,opacity:.22,depthWrite:false})
      const metal=new T.MeshStandardMaterial({color:0x465264,metalness:.42})
      const lamp=new T.MeshStandardMaterial({color:0xffeed3,emissive:0xffe9c7,emissiveIntensity:1.7})
      function mesh(parent,mat,x,y,z,w,h,t){
        const m=new T.Mesh(cube,mat)
        m.scale.set(w,h,t);m.position.set(x,y,z)
        m.userData.glass=mat===glass;m.userData.lightSource=mat===lamp
        parent.add(m)
        return m
      }
      // Batch the repeating millwork and lenses, including their release
      // when a streamed tile is replaced. No global material overrides.
      function batch(parts,material,label){
        const group=new T.InstancedMesh(cube,material,parts.length)
        group.name=id+'-'+label
        const matrix=new T.Matrix4()
        parts.forEach(([x,y,z,w,h,t],i)=>{
          group.setMatrixAt(i,matrix.makeScale(w,h,t).setPosition(x,y,z))
        })
        group.userData.lightSource=material===lamp
        root.add(group)
      }
      const grain=new Uint8Array(256*64*4)
      for(let y=0;y<64;y++)for(let x=0;x<256;x++){
        const wave=y+1.6*Math.sin(x*.049+y*.14)+.54*Math.sin(x*.12)
        const n=Math.floor(8*Math.sin(2.9*wave)+6*Math.sin(.91*wave)+rand()*11)
        grain.set([169+n,100+n,53+n,255],(y*256+x)*4)
      }
      const oakMap=new T.DataTexture(grain,256,64)
      oakMap.colorSpace=T.SRGBColorSpace;oakMap.generateMipmaps=true
      oakMap.minFilter=T.LinearMipmapLinearFilter;oakMap.magFilter=T.LinearFilter
      oakMap.needsUpdate=true
      batch(oak,new T.MeshStandardMaterial({map:oakMap,roughness:.49}),'millwork')
      batch(lenses,lamp,'recessed')
      const daylight=new T.MeshStandardMaterial({color:0xc2d3d9,
        emissive:0xbcd8ef,emissiveIntensity:1.1})
      for(const [x,y,z] of wells){
        const diffuser=mesh(root,daylight,x,y,z,10.26,.08,6.06)
        diffuser.onBeforeRender=()=>{
          daylight.emissiveIntensity=1.1-1.06*(kit.night?.value??0)
        }
      }
      // Warm pools beneath the corridor, lounge and bridge
      // soffits. Keep light positions clear of the bridge and chair backs.
      fills.forEach(([x,y,z,power,range,color],n)=>{
        const fill=new T.PointLight(color,power,range,2)
        fill.name=id+'-soffit-'+n
        fill.position.set(x,y,z);root.add(fill)
      })
      // The cap and walkable floor share the same cut line and holes.
      const contours=room.visitRings.map(r=>r.map(([x,z])=>new T.Vector2(x,z)))
      const indices=T.ShapeUtils.triangulateShape(contours[0],contours.slice(1)).flat()
      const pts=contours.flat(),slab=new T.BufferGeometry()
      slab.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>[p.x,0,p.y]),3))
      slab.setAttribute('uv',new T.Float32BufferAttribute(pts.flatMap(p=>[p.x*.5,p.y*.5]),2))
      slab.setIndex(indices);slab.computeVertexNormals()
      const pixels=new Uint8Array(128*128*4)
      for(let i=0;i<128*128;i++){
        const joint=i%64===0||Math.floor(i/128)%64===0
        const tone=joint?69:92+Math.floor(16*rand())
        pixels.set([tone+6,tone+2,tone-7,255],4*i)
      }
      const tile=new T.DataTexture(pixels,128,128)
      tile.wrapS=tile.wrapT=T.RepeatWrapping
      tile.colorSpace=T.SRGBColorSpace;tile.generateMipmaps=true
      tile.minFilter=T.LinearMipmapLinearFilter;tile.needsUpdate=true
      root.add(new T.Mesh(slab,new T.MeshStandardMaterial({map:tile,roughness:.64,side:T.DoubleSide})))
      const soffit=new T.Mesh(slab,new T.MeshLambertMaterial({color:0xd8d5cb,side:T.DoubleSide}))
      soffit.position.y=R-.05;root.add(soffit)
      for(const [x,y,z,w,h,yaw] of panes){
        const scale=y>H?(host.eave-base-H)/(host.height-H):1
        mesh(root,glass,x,H+(y-H)*scale,z,w,h*scale,.023).rotation.y=yaw
      }
      if(mounted&&origin){
        // Indoor seating uses the native short reach and return-to-approach
        // behavior. The shared prompt has no per-chair label parameter.
        const chairRoom={get inside(){
          const p=G.player?.pos
          return !!p&&Math.abs(p.y-origin.y-base)<1.05&&
            !!inRoom(...local(p.x-origin.x,p.z-origin.z))
        }}
        const chairs=[]
        for(const [x,z,yaw] of seats){
          const [X,Z]=world(x,z)
          const m=new T.Matrix4().makeRotationY(angle+yaw)
          m.scale(new T.Vector3(.51/2.78,.46/.52,1))
          m.setPosition(X,base,Z)
          addBench(parent,m,origin,{get inside(){
            if(!chairRoom.inside)return false
            const p=G.player.pos,[X,Z]=local(p.x-origin.x,p.z-origin.z)
            return Z>=z-.02&&Math.abs(X-x)<.78
          }})
          chairs.push([X+origin.x,Z+origin.z])
        }
        // Delegate only this batch's nearest chair to the native sit action.
        // Keep its focus position and radius. Never relabel the shared prompt.
        let mounted=true
        function selected(){
          if(!mounted||!chairRoom.inside)return
          const p=benchPrompt()
          if(p?.id==='bench-sit'&&chairs.some(([x,z])=>Math.abs(p.x-x)<.001&&Math.abs(p.z-z)<.001))return p
        }
        const chair={
          id:id+'-chair',kind:'seat',prompt:'Sit',label:'Chair',radius:.4,
          get enabled(){return !!selected()},
          get x(){return selected()?.x??Infinity},
          get y(){return base+origin.y},
          get z(){return selected()?.z??Infinity},
          use(){return selected()?.use()??false}
        }
        G.interactables.push(chair)
        parent.addEventListener('removed',function retire(){
          mounted=false
          parent.removeEventListener('removed',retire)
          const n=G.interactables.indexOf(chair)
          if(n>=0)G.interactables.splice(n,1)
        })
      }
      for(const q of leaves){
        const g=q.group=new T.Group(),k=q.k
        g.position.set(q.gate.x+k*1.1,0,q.gate.z);g.rotation.y=q.turn;root.add(g)
        mesh(g,glass,-k*.55,1.27,0,1.032,2.4,.025).onBeforeRender=update
        for(const x of [.017,1.083])mesh(g,metal,-k*x,1.27,0,.034,2.54,.064)
        for(const y of [.035,2.505])mesh(g,metal,-k*.55,y,0,1.032,.07,.064)
        for(const side of [-1,1])mesh(g,metal,-k*.95,1.2,side*.0445,.035,.65,.064)
      }
      const coverMap=G.sys.rainCovers??=new Map()
      coverMap.set(root,covers)
      // Four freestanding, faceted studies on quarter-log bases. The circle
      // on the conference sheet is the reference for the group centre.
      const stone=new T.MeshLambertMaterial({color:0x926441})
      const plinth=new T.Mesh(new T.CylinderGeometry(1.64,1.68,.21,32),stone)
      plinth.position.set(-10.6,.105,-32.38);root.add(plinth)
      const oval=new T.IcosahedronGeometry(1,1)
      for(let j=0;j<4;j++){
        const swivel=new T.Group()
        swivel.position.set(-10.6,0,-32.38);swivel.rotation.y=j*Math.PI/2
        root.add(swivel)
        const coat=new T.MeshLambertMaterial({color:[0xe5e2da,0x7b453c,0x394451,0xc39a58][j]})
        const face=new T.MeshLambertMaterial({color:[0xcb906a,0x96623e,0xc99476,0xac734e][j]})
        const stump=new T.Mesh(new T.CylinderGeometry(1.25,1.29,1.78,12,1,false,-.76,1.52),stone)
        stump.position.y=1.1;swivel.add(stump)
        function part(mat,x,y,z,w,h,d){
          const m=new T.Mesh(oval,mat)
          m.position.set(x,y,z);m.scale.set(w,h,d);swivel.add(m)
        }
        for(const k of [-1,1]){
          part(metal,k*.17,2.61,.78,.166,.72,.2)
          part(metal,k*.17,2.04,.86,.16,.12,.29)
          part(coat,k*.43,3.54,.8,.116,.49,.14)
          part(face,k*.43,3.02,.81,.09,.145,.12)
        }
        part(coat,0,3.59,.78,.44,.64,.28)
        part(face,0,4.32,.8,.226,.29,.245)
        part(metal,0,4.49,.76,.236,.157,.253)
      }
      lights.forEach(([x,y,z],n)=>{
        mesh(root,lamp,x,y,z,1.16,.025,.22).name=id+'-pendant-'+n
        if(n===4||n===7||n===11||n===13){
          const light=new T.PointLight(0xffeedb,78,12,2)
          light.position.set(x,y-.06,z);root.add(light)
        }
      })
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        for(const releaseMask of retire)releaseMask?.()
        coverMap.delete(root)
        const resources=new Set([tile,oakMap,cube,metal,glass,lamp])
        root.traverse(obj=>{
          if(obj.geometry)resources.add(obj.geometry)
          if(obj.material)resources.add(obj.material)
          if(obj.isLight||obj.isInstancedMesh)resources.add(obj)
        })
        for(const obj of resources)obj.dispose?.()
        for(const leaf of leaves)if(leaf.group?.parent===root)leaf.group=null
      })
      return true
    }}
  Object.assign(b,handmade,{name,anchor:door,campusArt:art,height:R,shape:'flat',
    pitched:false,unknown:false,colour:red})
}
