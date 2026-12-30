// map-ref: mbsfpl-ground
// SFPL Mission Bay, 960 Fourth. F1 partial study 2026-12-28.
// 2006 owner brief pp1-2 and opening statement pp1-2: 7500 sf at grade,
// circular information desk, raised rubber floor, tree and tall reading room.
// https://sfpl.org/sites/default/files/pdf/blip/missionbayfaq.pdf
// https://sfpl.org/sites/default/files/pdf/blip/missionbay1.pdf
// https://santosprescott.com/project/mission-bay-branch-library/
// https://sfpublicworks.org/sites/default/files/2025-02/FrontViewStraightOn.jpg
// https://sfpublicworks.org/sites/default/files/2025-02/ReadingArea.jpg
// https://commons.wikimedia.org/wiki/File:Mission_Bay_Branch_(4505707591).jpg
// https://libraryroadtrip.com/2022/11/25/something-new-from-something-old-san-francisco-branch-libraries-in-1994-and-today/
// https://sfpl.org/pdf/blip/missionbayart.pdf p1 (LED panel sizes)
// https://sfpublicworks.org/sites/default/files/2025-02/ReferenceDesk.jpg
// https://libraryroadtrip.files.wordpress.com/2022/11/mission-bay-branch-san-francisco-ca-98.jpg
// Checkout drum, low shelves, hanging lights, pale wood and acoustic panels.
// Hanger details, lettering scale, finish grain and book mix estimated.
// No invented quotations, shelf destinations or new circulation inferred.
// OpenFreeMap 20261220_080001_pt 14/2621/6332, OSM POI 317124778.
// Fourth sidewalk outside NE kink, creek return at SE corner. POI is
// not an entrance node. No as-built plan located. Estimated bay centre,
// swing, grade, reading extent, finishes, ceiling and furniture positions.
// Excludes staff, meeting and children's areas, toilets, skylight location,
// Berry residential door, senior centre and all private upper levels.
// Tile 22 m render height stays with original footprint, not a survey.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench,benchPrompt} from '../../worlds/earth/benches.js'

const id='mbsfpl',name='Mission Bay Branch Library',ink='#39454c',wood='#cd9f69',paper='#efe8da'
export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6332)return
  const [cx,cz]=frame.position(37.7753882,-122.3932)
  const marks=[[-18.3,-25.4],[-5.6,-14.6],[-3.2,-15],[2.4,-10.8],[7.2,-7],
    [13.8,.5],[12.8,1],[22.3,10.5],[-2.3,35.5]]
  const matches=[]
  for(const part of data.cells.values())for(const b of part.houses){
    if(b.rim.length!==1||b.rim[0].length!==58||Math.hypot(b.x-cx,b.z-cz)>66)continue
    const ring=b.rim[0]
    const start=ring.findIndex(([x,z])=>Math.hypot(x-cx+18.3,z-cz+25.4)<.88)
    if(start>=0&&marks.every(([a,d],n)=>{
      const [x,z]=ring[(start+n)%ring.length]
      return Math.hypot(x-cx-a,z-cz-d)<.88
    }))matches.push({b,start,ring})
  }
  if(matches.length!==1)return
  const {b,start,ring}=matches[0]
  if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.tiered)return
  const index=n=>(start+n)%ring.length,edge=index(3)
  const [u,v]=ring[edge],[a,d]=ring[index(4)],len=Math.hypot(u-a,v-d)
  const c=(u-a)/len,s=(d-v)/len,angle=Math.atan2(s,c),ox=(u+a)/2,oz=(v+d)/2
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const door={x:ox,z:oz,normal:angle,length:2.2,primary:true,side:'Fourth Street'}
  const rooms=[
    {id:'entry',name:'Lobby',labelAt:[2.92,-8.25],kind:'hall',x:-3,z:-15,w:10.7,d:15},
    {id:'reading',name:'Reading area',labelAt:[-11.4,-10.1],kind:'room',x:-23,z:-15,w:20,d:10.7}]
  const inRoom=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  function inShell(x,z){
    let yes=false
    for(let k=0,m=ring.length-1;k<ring.length;m=k++){
      const [p,q]=ring[k],[r,t]=ring[m]
      if((q>z)!==(t>z)&&x<p+(z-q)*(r-p)/(t-q))yes=!yes
    }
    return yes
  }
  const prior=data.mask.paving
  data.mask.paving=(x,z)=>{
    const [q,r]=local(x,z)
    return !!inRoom(q,r)||Math.abs(q)<=2.4&&r>=0&&r<=3.3||!!prior?.(x,z)
  }
  const plan={building:id,id:'F1',floorLabel:'F1',revision:3,y:0,estimated:true,partial:true,
    source:'https://sfpl.org/sites/default/files/pdf/blip/missionbay1.pdf',
    rooms,doors:[[0,0,2.2,0],[-3,-9.68,0,10.36]],
    glazingLines:[],
    footprints:[],furniture:[],features:[
      {id:'mbsfpl-out',name:'Fourth Street',x:0,z:0,kind:'exit',outdoors:true,publicEntry:true,to:[]},
      {id:'mbsfpl-pc',name:'Public computers',kind:'computer',x:-8,z:-6.8,to:[]},
      {id:'mbsfpl-info',name:'Information desk',x:1.5,z:-2.9,kind:'service',to:[]}]}
  const plans=[plan],pieces=[],panes=[],blocks=[],lights=[],obstacles=[],seats=[]
  const box=(x,y,z,w,h,t,color,yaw=0)=>pieces.push({x,y,z,w,h,t,color,yaw})
  function contact(x,z,w,t,h,kind='furniture'){
    blocks.push({x,z,w,t,h})
    obstacles.push([x,0,z,w,h,t])
    plan.footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,z+j*t/2])})
  }
  for(const [x,z,w,t,h] of [[2.35,-14.93,10.7,.14,3.8],[-13,-14.93,20,.14,6.45],
      [7.63,-7.5,.14,15,3.8]]){
    box(x,h/2,z,w,h,t,paper);contact(x,z,w,t,h,'partition')
  }
  // Short display plinths stop feet before the angled window reveals.
  for(const [x,z,w,t] of [[-2.9,-2.15,.2,4.3],[-13,-4.4,20,.2],[-22.9,-9.65,.2,10.7],
    [-2.05,-.07,1.9,.14],[4.4,-.07,6.6,.14]]){
    box(x,.18,z,w,.36,t,wood);contact(x,z,w,t,z===-.07?3.8:.36,'partition')
  }
  for(const r of rooms){
    const x=r.x+r.w/2,z=r.z+r.d/2,h=r===rooms[0]?3.8:6.45
    box(x,-.12,z,r.w,.18,r.d,'#5e6567')
    box(x,h+.07,z,r.w,.14,r.d,paper)
  }
  // A continuous reveal and skirting follow the existing partitions.
  for(const [x,w,h] of [[2.35,10.7,3.8],[-13,20,6.45]]){
    box(x,.072,-14.845,w,.144,.035,'#686158')
    box(x,h-.105,-14.815,w,.21,.09,'#d6ccc0')
  }
  box(7.535,.072,-7.5,.05,.144,15,'#686158')
  box(7.515,3.7,-7.5,.09,.2,15,'#d6ccc0')
  box(-3,5.125,-9.65,.12,2.65,10.7,paper)
  // Carry the acoustic soffit out over the angled window displays.
  const elbow=local(...ring[index(6)])
  const transition=(-3+elbow[0])/2
  box(transition,5.125,-4.3,-3-elbow[0],2.65,.14,paper)
  // Close the vertical cheek from the short Fourth St return to the
  // reading soffit. Neither level of glazing is backed by this cap.
  box(elbow[0],5.125,(elbow[1]-4.3)/2,.11,2.65,elbow[1]+4.3,paper)
  box(-3.075,3.825,-9.65,.15,.12,10.7,wood)
  box(transition,3.825,-4.38,-3-elbow[0],.12,.16,wood)
  for(const x of [-21,-18,-15,-12,-9,-6])for(const z of [-6,-9,-12])
    box(x,6.409,z,2.75,.082,2.65,'#dfd9cc')
  // Continuous freestanding round desk. Inscribed collision strips leave
  // a generous aisle on both sides, with the west aisle facing the books.
  for(let n=0;n<32;n++){
    const t=n*Math.PI/16
    for(const [r,y,w,h,depth,color] of [[1.62,.48,.33,.96,.22,wood],[1.57,1,.39,.08,.57,ink]])
      box(1.5+r*Math.sin(t),y,-5.45+r*Math.cos(t),w,h,depth,color,t)
  }
  for(let k=-4;k<=4;k++)contact(1.5,-5.45+k*.4,2*Math.sqrt(3.42-(k*.4)**2),.4,1.04)
  for(const x of [.94,2.06]){
    box(x,1.19,-4.09,.055,.32,.055,ink)
    box(x,1.37,-4.09,.46,.28,.055,ink)
  }
  const colors=['#974834','#dca752','#4b8176','#365270','#eee4c1','#849055',
    '#774053','#36545b','#e2d4b9','#b7bab1','#ab7043','#2b3040','#638bb1','#a63329']
  // Stable width, insertion depth, spine cloth and catalog labels. One
  // instanced batch for all shelves in this building, no book-title assets.
  const bindings=[]
  let seed=960
  const sample=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(const x of [-20,-16,-12,-8,-4.8,0,4.3]){
    contact(x,-13.42,2.8,.56,1.48)
    for(const k of [-1,1])box(x+k*1.38,.74,-13.42,.04,1.48,.56,wood)
    for(let row=0;row<=4;row++){
      const y=.08+row*.345
      box(x,y,-13.42,2.78,.04,.57,wood)
      if(row===4)continue
      let left=-1.345
      while(left<1.296){
        const w=Math.min(1.34-left,.032+.058*sample()),h=.195+.102*sample()
        const X=x+left+w/2,z=-13.177-.042*sample()
        const color=colors[Math.floor(sample()*colors.length)]
        bindings.push([X,y+.02+h/2,z-.109,w-.003,h,.218,color])
        if(sample()<.82)bindings.push([X,y+.067,z+.001,w*.85,.027,.004,'#f2ecdc'])
        if(sample()<.57)bindings.push([X,y+h*.8,z+.001,w*.66,.009,.004,sample()<.5?'#d6b978':'#353840'])
        left+=w+(sample()<.07?.034:0)
      }
    }
  }
  // Light timber study tables and individually registered chairs.
  for(const x of [-20,-8,5.5]){
    box(x,.75,-9,2.8,.08,1.1,wood)
    if(x===-8){
      // Split at the monitor strip, leaving clear tabletop either side.
      contact(x,-9.33,2.8,.44,.79)
      contact(x,-9.08,2.8,.06,1.305)
      contact(x,-8.75,2.8,.6,.822)
    }else contact(x,-9,2.8,1.1,.79)
    for(const k of [-1,1])for(const side of [-1,1]){
      box(x+k*1.22,.36,-9+side*.42,.07,.72,.07,ink)
      const X=x+k*.73,Z=-9+side*1.16
      box(X,.42,Z,.51,.08,.49,wood)
      box(X,.75,Z+side*.22,.51,.32,.05,wood)
      for(const end of [-1,1]){
        for(const leg of [-1,1])box(X+end*.2,.19,Z+leg*.19,.042,.38,.042,ink)
        box(X+end*.2,.49,Z+side*.19,.044,.26,.044,ink)
      }
      contact(X,Z,.51,.49,.91)
      seats.push([X,Z-side*.09,side>0?Math.PI:0])
    }
  }
  // SFPL Facts & Figures p2. Two public PCs shown, table assignment estimated.
  for(const X of [-8.73,-7.27]){
    box(X,.803,-9.08,.32,.026,.22,ink)
    box(X,.91,-9.08,.065,.2,.055,ink)
    box(X,1.14,-9.08,.56,.33,.05,ink)
    box(X,1.14,-9.052,.517,.293,.008,'#354955')
    box(X,.8,-8.67,.425,.02,.16,ink)
    for(let i=0;i<5;i++)box(X,.814,-8.73+i*.03,.396,.008,.022,'#69747a')
    box(X+.31,.806,-8.68,.063,.032,.102,ink)
  }
  // SFPL potted tree. Decorative canopy confined to the reading room.
  contact(-14,-9,1.6,1.6,.85)
  box(-14,.42,-9,1.6,.84,1.6,'#965d44')
  box(-14,2,-9,.18,3.2,.18,'#714d35')
  box(-14,.865,-9,1.51,.05,1.51,'#594632')
  for(const x of [-21,-16,-11,-6,.5,5.5])for(const z of [-6.4,-11.7]){
    const y=x<0?3.85:3.1
    lights.push([x,y,z])
  }
  // Exact mapped edges: entry facet, Fourth windows, short return, creek.
  // Keep the remaining wall kit and surveyed roof triangulation in district.
  const streetEdges=new Set([2,3,4,5,6,7].map(index))
  for(const n of streetEdges){
    const [x,z]=local(...ring[n]),[u,v]=local(...ring[(n+1)%ring.length])
    const l=Math.hypot(u-x,v-z),yaw=Math.atan2(z-v,u-x)
    const h=n===index(6)||n===index(7)?6.45:3.8
    const run=(a,y,d,w,H,t,color,glazed=false)=>{
      const X=x+(u-x)*a/l+Math.sin(yaw)*d,Z=z+(v-z)*a/l+Math.cos(yaw)*d
      if(glazed)panes.push([X,y,Z,w,H,yaw,y-H/2>h])
      else box(X,y,Z,w,H,t,color,yaw)
    }
    const band=(a,b,lo,hi)=>{
      // Project only the public ground bays, stopping at the reading return.
      if(lo===.26){
        const end=n===index(7)?l*(-15-z)/(v-z):b
        plan.glazingLines.push([x+(u-x)*a/l,z+(v-z)*a/l,x+(u-x)*end/l,z+(v-z)*end/l])
      }
      const count=Math.ceil((b-a)/1.55)
      for(let j=0;j<count;j++){
        const w=(b-a)/count,m=a+w*(j+.5)
        run(m,(lo+hi)/2,0,w-.046,hi-lo,.025,ink,true)
        run(m+w/2,(lo+hi)/2,0,.05,hi-lo,.125,ink)
      }
      run(a,(lo+hi)/2,0,.05,hi-lo,.125,ink)
    }
    if(n===edge){
      for(const [a,b] of [[0,l/2-1.1],[l/2+1.1,l]]){
        band(a,b,.26,2.57)
        run((a+b)/2,-.35,0,b-a,1.22,.14,ink)
      }
      band(0,l,2.61,3.17)
      run(l/2,2.58,0,l,.07,.14,ink)
      run(l/2,3.5,0,l,.66,.27,'#4e605f')
    }else{
      run(l/2,-.35,0,l,1.22,.14,ink)
      band(0,l,.26,3.16)
      if(h>4){
        band(0,l,3.23,h-.12)
        run(l/2,h-.06,0,l,.12,.21,ink)
      }
      run(l/2,3.2,0,l,.09,.18,ink)
      if(h<4)run(l/2,3.52,0,l,.56,.16,paper)
    }
    // Upper residential bays remain sealed. Estimated cadence and shades.
    const rows=h>4?5:6,rise=(b.height-h)/rows
    for(let row=0;row<rows;row++){
      const y=h+row*rise
      run(l/2,y+.34,0,l,.68,.19,paper)
      run(l/2,y+rise-.24,0,l,.48,.19,'#d7cbbb')
      const count=Math.ceil(l/3.4)
      for(let j=0;j<count;j++){
        const w=l/count,m=w*(j+.5),H=rise-1.16
        run(m,y+.68+H/2,.25,w,H,.05,(j+row)%3?'#5a6971':'#817568')
        run(m,y+.68+H/2,0,w*.74,H,.02,ink,true)
        for(const k of [-1,1])run(m+k*w*.435,y+.68+H/2,.06,w*.13,H,.48,paper)
      }
    }
  }
  // Splayed reveals behind fixed glass only. No second street plane.
  const reveal=[]
  for(const n of [4,5,6,7]){
    const p=local(...ring[index(n)]),q=local(...ring[index(n+1)])
    if(n===7){
      const t=(-15-p[1])/(q[1]-p[1])
      const end=[p[0]+(q[0]-p[0])*t,-15]
      reveal.push({points:[p,end,[-23,-15],[-23,-4.3]],soffit:6.45})
      const width=-23-end[0]
      box(-23-width/2,3.22,-15,width,6.44,.14,paper)
      // Continue solid backing past the reading area instead of exposing the shell.
      const run=Math.hypot(q[0]-end[0],q[1]-end[1])
      box((q[0]+end[0])/2+.35,3.22,(q[1]+end[1])/2,run,6.44,.08,'#617479',Math.atan2(end[1]-q[1],q[0]-end[0]))
    }else{
      const inner=([x])=>[Math.max(-23,x),-4.3]
      reveal.push({points:[p,q,inner(q),inner(p)],soffit:n===6?6.45:3.8})
    }
  }
  // Eight 5 by 4 ft pages. Abstract edge light only; inscriptions unresolved.
  for(let j=0;j<8;j++){
    const x=-18.1+j*1.16,yaw=j%2?.31:-.31
    box(x,4.85,-14.53,1.2192,1.524,.048,'#72828c',yaw)
  }
  // Mount each acrylic page on the back wall. Two inset edge-lit leaves
  // per page follow SFPL's description; no legible text assumed.
  for(let j=0;j<8;j++){
    const x=-18.1+j*1.16,t=j%2?.31:-.31
    for(const y of [4.35,5.35])box(x,y,-14.71,.045,.045,.35,ink)
    for(const y of [4.51,5.19]){
      box(x+.034*Math.sin(t),y,-14.53+.034*Math.cos(t),.97,.54,.018,
        ['#93b2bc','#b1afa6','#95afa0','#8da1b7'][j%4],t)
    }
  }
  // The door opening is shared by exterior glass, the plan and both hinges.
  function pose(leaf,t){
    leaf.turn=leaf.k*t
    leaf.x=leaf.k*(1.1-.55*Math.cos(t))
    leaf.z=.55*Math.sin(t)
    return leaf
  }
  const leafDepth=.153 // includes both pull faces
  const leaves=[-1,1].map(k=>pose({k},0))
  // Dev reviews the fully opened threshold, even from the reading room.
  // Never move a mounted leaf or substitute this pose for live travel.
  const opened=leaves.map(({k})=>pose({k},Math.PI/2))
  let floor,ground,origin,last=0,swing=0
  function update(){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now(),dt=Math.min(.1,(now-last)*.001)
    if(dt<.003)return
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const open=Math.abs(x)<2.35&&Math.abs(z)<3.5&&Math.abs(p.y-origin.y-floor)<2
    swing=Math.min(Math.PI/2,Math.max(0,swing+(open?1:-1)*dt*3.8))
    for(const leaf of leaves){
      const {group,hit}=pose(leaf,swing)
      if(group)group.rotation.y=leaf.turn
      if(hit){
        const [px,pz]=world(leaf.x,leaf.z)
        hit.x=origin.x+px;hit.z=origin.z+pz
        hit.c=Math.cos(angle+leaf.turn);hit.s=Math.sin(angle+leaf.turn)
      }
    }
  }

  function clearance(pair){
    // Access raster accepts only axial boxes. Trace each leaf in short
    // slices instead of filling the entire swept quadrant.
    const moving=[]
    for(const q of pair){
      const C=Math.cos(q.turn),S=Math.sin(q.turn)
      for(let j=0;j<10;j++){
        const a=(j-4.5)*.11
        moving.push([q.x+a*C,0,q.z-a*S,.11*C+leafDepth*Math.abs(S),2.54,.11*Math.abs(S)+leafDepth*C])
      }
    }
    return obstacles.concat(moving)
  }

  const art={id,entryId:id+'-entry',door,approach:3.3,streetEdges,pitch:-.1,
    components:[{id:id+'-glass',glass:true,lightSource:false},
      ...Array.from({length:8},(_,j)=>({id:id+'-page-'+j,glass:false,lightSource:true,
        light:{kind:'lamp',position:[-18.1+j*1.16,5.615,-14.53],floorId:'F1',color:'#64bbbc',control:'always',groupId:id}})),
      ...lights.map((position,n)=>({
      id:id+'-pendant-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'F1',color:'#fff1da',control:'always',groupId:id}}))],
    tickEntry:update,
    splitContact(n){return n===edge},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>115||Math.abs(z)>115)return false
      update()
      if(Math.abs(z)<=.07&&Math.abs(x)>=1.1&&Math.abs(x)<=len/2)return true
      if(blocks.some(q=>Math.abs(x-q.x)<q.w/2&&Math.abs(z-q.z)<q.t/2))return true
      for(const q of leaves){
        const X=x-q.x,Z=z-q.z,C=Math.cos(q.turn),S=Math.sin(q.turn)
        if(Math.abs(X*C-Z*S)<=.55&&Math.abs(X*S+Z*C)<leafDepth/2)return true
      }
      return !inRoom(x,z)&&inShell(px,pz)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>24||Math.abs(z)>16)return
      update()
      if(inRoom(x,z))return floor
      if(z>0&&z<=3.3&&Math.abs(x)<=2.4)return floor+(ground(px,pz)-floor)*z/3.3
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+ground(ox,oz)-floor
      if(!inRoom(x,z)||z>=0||feet<-.42||feet>3.48)return
      update()
      return {name,plans,id:'F1',room:inRoom(x,z).name,x,z,planAngle:-angle,outline:true,
        obstacles:clearance(leaves),reviewObstacles:()=>clearance(opened)}
    },
    interior(host,kit){
      ground=kit.ground;origin=kit.offset;floor=host.base+.085
      // Set the raised access floor above local terrain before contacts.
      for(const r of rooms)for(let i=0;i<=Math.ceil(r.w);i++)for(let j=0;j<=Math.ceil(r.d);j++){
        const y=ground(...world(r.x+Math.min(r.w,i),r.z+Math.min(r.d,j)))
        if(Number.isFinite(y))floor=Math.max(floor,y+.085)
      }
      const {store,solid}=kit
      if(!store||!origin)return
      const y=origin.y+floor
      function add(x,z,w,t,lo,hi,kind,more){
        const [X,Z]=world(x,z)
        return store.add(solid(origin.x+X,origin.z+Z,w/2,t/2,angle,y+lo,y+hi,kind,more))
      }
      for(const r of rooms)add(r.x+r.w/2,r.z+r.d/2,r.w,r.d,-.21,0,'floor')
      add(0,0,2.2,.12,2.54,3.91,'smooth',{noGrip:true})
      for(const q of blocks)add(q.x,q.z,q.w,q.t,0,q.h,'smooth',{noGrip:true})
      for(const q of leaves){
        q.hit=add(q.x,q.z,1.1,leafDepth,0,2.54,'smooth',{noGrip:true,sweepRadius:2.4})
        q.hit.c=Math.cos(angle+q.turn);q.hit.s=Math.sin(angle+q.turn)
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
      const base=floor??host.base+.085
      host.doors.push({...door,y:base})
      signs.push({name:'Mission Bay Branch',theme:{tint:'#405756'},plate:true,eave:base+3.82,
        front:{nx:s,nz:c,a:ox+.15*s,c:oz+.15*c,l:5.75}})
      for(const {points,soffit} of reveal){
        const face=points.map(([a,b])=>{
          const [x,z]=world(a,b)
          return [x,base+.24,z]
        })
        quad(...face,wood)
        // Use the same edge assignment as the glazing header.
        quad(...face.map(([x,y,z])=>[x,base+soffit,z]).reverse(),paper)
      }
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        kit.box(x,base+p.y,z,p.w,p.h,p.t,angle+p.yaw,p.color)
      }
      if(ground){
        const corner=(x,z)=>{
          const [u,v]=world(x,z)
          return [u,base+(ground(u,v)-base)*z/3.3,v]
        }
        for(let i=-2;i<2;i++)for(let j=0;j<8;j++){
          const x=i*1.2,z=j*3.3/8
          quad(corner(x,z),corner(x,z+3.3/8),corner(x+1.2,z+3.3/8),corner(x+1.2,z),(i+j)%2?'#bdbcb6':'#c8c7c1')
        }
      }
      const root=new T.Group()
      root.position.set(ox,base,oz);root.rotation.y=angle
      parent.add(root)
      const cube=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0xb3d6e9,roughness:.14,transparent:true,opacity:.14,depthWrite:false})
      const upperGlass=glass.clone()
      upperGlass.opacity=.22
      const metal=new T.MeshStandardMaterial({color:0x465264,metalness:.42})
      const lamp=new T.MeshStandardMaterial({color:0xffeed3,emissive:0xffe9c7,emissiveIntensity:1.7})
      cube.addEventListener('dispose',function cleanup(){
        cube.removeEventListener('dispose',cleanup)
        glass.dispose();upperGlass.dispose();metal.dispose();lamp.dispose()
      })
      function mesh(parent,mat,x,y,z,w,h,t){
        const m=new T.Mesh(cube,mat)
        m.scale.set(w,h,t);m.position.set(x,y,z)
        m.userData.glass=mat===glass||mat===upperGlass;m.userData.lightSource=mat===lamp
        parent.add(m)
        return m
      }
      // Detailed foliage remains over the same pot. Keep every branch
      // above head height and away from the suspended light rows.
      const bark=new T.MeshLambertMaterial({color:0x714d35})
      const leavesGeo=new T.IcosahedronGeometry(1,0)
      const leavesMat=new T.MeshLambertMaterial()
      const canopy=new T.InstancedMesh(leavesGeo,leavesMat,144)
      const leafPose=new T.Matrix4(),hue=new T.Color()
      for(let j=0;j<12;j++){
        const t=j*2.4,r=.72+.32*Math.sin(j*7)**2
        const branch=new T.Vector3(r*Math.sin(t),.65+j*.104,r*Math.cos(t))
        const mid=new T.Vector3(-14,2.24,-9).addScaledVector(branch,.5)
        const limb=mesh(root,bark,mid.x,mid.y,mid.z,.063,branch.length(),.063)
        limb.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),branch.clone().normalize())
        for(let i=0;i<12;i++){
          const k=j*12+i,a=k*2.4
          leafPose.makeRotationY(a).scale(new T.Vector3(.21+.12*Math.cos(k)**2,.16,.32))
          leafPose.setPosition(-14+branch.x+.34*Math.cos(a),2.24+branch.y+.28*Math.sin(k*7),-9+branch.z+.34*Math.sin(a))
          canopy.setMatrixAt(k,leafPose)
          canopy.setColorAt(k,hue.set(['#55784c','#789653','#617e46','#486742'][k%4]))
        }
      }
      canopy.name=id+'-potted-tree'
      root.add(canopy)
      const libraryBooks=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),bindings.length)
      const transform=new T.Matrix4(),tint=new T.Color()
      bindings.forEach(([x,y,z,w,h,d,color],i)=>{
        libraryBooks.setMatrixAt(i,transform.makeScale(w,h,d).setPosition(x,y,z))
        libraryBooks.setColorAt(i,tint.set(color))
      })
      libraryBooks.name=id+'-bindings'
      libraryBooks.userData.lightSource=false
      root.add(libraryBooks)
      // Rubber access tiles. Use a single speckled surface per existing
      // room and align its joints across the opening. Top stays at y=0.
      const pixels=new Uint8Array(256*256*4)
      let grain=960
      for(let i=0;i<pixels.length;i+=4){
        grain=(Math.imul(grain,1664525)+1013904223)>>>0
        const col=(i>>2)&255,row=i>>10
        const edge=!(col%128)||!(row%128)
        const tone=edge?-23:(grain>>>27)===0?30:((grain>>>16)&15)-8
        pixels[i]=166+tone;pixels[i+1]=160+tone;pixels[i+2]=150+tone;pixels[i+3]=255
      }
      const finish=new T.DataTexture(pixels,256,256)
      finish.wrapS=finish.wrapT=T.RepeatWrapping
      finish.colorSpace=T.SRGBColorSpace
      finish.generateMipmaps=true;finish.minFilter=T.LinearMipmapLinearFilter
      finish.magFilter=T.LinearFilter;finish.anisotropy=4;finish.needsUpdate=true
      const rubber=new T.MeshStandardMaterial({map:finish,roughness:.89})
      for(const r of rooms){
        const geo=new T.PlaneGeometry(r.w,r.d),uv=geo.attributes.uv
        for(let i=0;i<uv.count;i++)uv.setXY(i,(r.x+r.w*uv.getX(i))/2,(r.d*uv.getY(i)-r.z-r.d)/2)
        const surface=new T.Mesh(geo,rubber)
        surface.name=id+'-floor-'+r.id
        surface.rotation.x=-Math.PI/2
        surface.position.set(r.x+r.w/2,0,r.z+r.d/2)
        surface.receiveShadow=true
        surface.userData.lightSource=false
        root.add(surface)
      }
      // Photographed circular department sign, centred over the desk
      // and clear of the adjoining pendants and the doorway transom.
      const panel=document.createElement('canvas')
      panel.width=2048;panel.height=128
      const ctx=panel.getContext('2d')
      if(ctx){
        ctx.fillStyle='#486a70';ctx.fillRect(0,0,2048,128)
        ctx.fillStyle='#fffaf0';ctx.textAlign='center';ctx.textBaseline='middle'
        ctx.font='bold 53px sans-serif'
        for(const x of [512,1536])ctx.fillText('CHECKOUT & LIBRARY CARDS',x,65,935)
        const print=new T.CanvasTexture(panel)
        print.colorSpace=T.SRGBColorSpace
        const fascia=new T.Mesh(new T.CylinderGeometry(1.46,1.46,.48,64,1,true,-Math.PI/2),
          new T.MeshLambertMaterial({map:print,side:T.DoubleSide}))
        fascia.position.set(1.5,2.68,-5.45)
        fascia.userData.lightSource=false
        root.add(fascia)
        for(const y of [2.44,2.92]){
          const rim=new T.Mesh(new T.TorusGeometry(1.46,.022,6,64),metal)
          rim.rotation.x=Math.PI/2
          rim.position.set(1.5,y,-5.45);root.add(rim)
        }
        for(const k of [-1,1])for(const m of [-1,1])
          mesh(root,metal,1.5+k*1.03,3.36,-5.45+m*1.03,.027,.89,.027)
        fascia.geometry.addEventListener('dispose',()=>{print.dispose();fascia.material.dispose()})
      }
      cube.addEventListener('dispose',function release(){
        cube.removeEventListener('dispose',release)
        finish.dispose();rubber.dispose();libraryBooks.material.dispose()
        leavesMat.dispose();bark.dispose()
      })
      for(const [x,y,z,w,h,yaw,upper] of panes)mesh(root,upper?upperGlass:glass,x,y,z,w,h,.023).rotation.y=yaw
      if(origin){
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
          addBench(parent,m,origin,chairRoom)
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
      const edgeLight=new T.MeshStandardMaterial({color:0xaee5dd,emissive:0x64bbbc})
      cube.addEventListener('dispose',()=>edgeLight.dispose())
      for(let j=0;j<8;j++){
        const strip=mesh(root,edgeLight,-18.1+j*1.16,5.615,-14.53,1.2192,.025,.05)
        strip.rotation.y=j%2?.31:-.31
        strip.userData.lightSource=true
        strip.name=id+'-page-'+j
        const t=strip.rotation.y
        for(const y of [4.51,5.19]){
          const edge=mesh(root,edgeLight,-18.1+j*1.16+.045*Math.sin(t),y+.266,
            -14.53+.045*Math.cos(t),.97,.012,.016)
          edge.rotation.y=t;edge.userData.lightSource=true
          edge.name=strip.name+'-inset-'+(y<5?'lower':'upper')
        }
      }
      for(const q of leaves){
        const g=q.group=new T.Group(),k=q.k
        g.position.x=k*1.1;g.rotation.y=q.turn;root.add(g)
        mesh(g,glass,-k*.55,1.27,0,1.04,2.42,.025).onBeforeRender=update
        for(const x of [.017,1.083])mesh(g,metal,-k*x,1.27,0,.034,2.54,.064)
        for(const y of [.035,2.505])mesh(g,metal,-k*.55,y,0,1.06,.07,.064)
        for(const side of [-1,1])mesh(g,metal,-k*.95,1.2,side*.044,.035,.65,.065)
      }
      const glow=new T.PointLight(0x64bbbc,3,3.8,2)
      glow.position.set(-14,5.6,-14.15);root.add(glow)
      // One batch for all suspension rods and housings. Keep the lenses
      // separate so the fixture registry still identifies their emitters.
      const mounts=new T.InstancedMesh(cube,metal,lights.length*5)
      mounts.name=id+'-pendant-mounts'
      mounts.userData.lightSource=false
      root.add(mounts)
      let slot=0
      lights.forEach(([x,y,z],n)=>{
        const top=x<0?6.45:3.8
        for(const k of [-1,1]){
          const X=x+k*.44
          mounts.setMatrixAt(slot++,transform.makeScale(.16,.09,.16).setPosition(X,top-.045,z))
          mounts.setMatrixAt(slot++,transform.makeScale(.032,top-y-.07,.032).setPosition(X,(top+y+.07)/2,z))
        }
        mounts.setMatrixAt(slot++,transform.makeScale(1.23,.126,.24).setPosition(x,y+.073,z))
        mesh(root,lamp,x,y,z,1.16,.025,.22).name=id+'-pendant-'+n
        if(n===0||n===4||n===9){
          const light=new T.PointLight(0xffeedb,24,8,2)
          light.position.set(x,y-.06,z);root.add(light)
        }
      })
      return true
    }}
  Object.assign(b,handmade,{name,anchor:door,campusArt:art,shape:'flat',
    pitched:false,unknown:false,colour:b.colour||paper})
}
