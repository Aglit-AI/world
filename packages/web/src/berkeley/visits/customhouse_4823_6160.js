// map-ref: hamilton-custom-house-bowling-green
// Smithsonian NMAI George Gustav Heye Center, New York. Partial Level 2.
// https://americanindian.si.edu/sites/1/files/pdf/visit/NMAI-NY-floorplan.pdf
// https://americanindian.si.edu/sites/1/files/pdf/visit/NMAI-NY-guide-180525.pdf
// Smithsonian 2024 diagram and 25 May 2018 guide. Main steps, security,
// visitor information and rotunda. L1 accessible entrance is separate.
// https://americanindian.si.edu/visit/ny
// https://www.gsa.gov/real-estate/explore-historic-buildings/find-a-historic-federal-building/alexander-hamilton-us-custom-house-new-york-ny
// GSA envelope 135 x 85 feet. Clear dimensions fitted inside mapped parts.
// https://mckaylodge.com/wp-content/uploads/2015/01/01-8.jpg
// https://yourbrooklynguide.com/wp-content/uploads/2021/07/National-Museum-of-the-American-Indian-next-to-Bowling-Green-in-Manhattan-NYC-862x1149.jpg
// https://www.gsa.gov/system/files/styles/fancy_box_carousel_full/private/Historic_Preservation/NY0131ZZ_Rotunda_.jpg?itok=D2f67pst
// https://coast2coastwithkids.com/wp-content/uploads/2019/09/fullsizeoutput_17dbc.jpeg
// Photos: limestone, recessed arch, bronze, marble rail, benches, brass
// bowls, elliptical glazing. Capture dates and current panorama unknown.
// OpenFreeMap 20261220_080001_pt 14/4823/6160. Stair axis x=-3.76,
// run ends z=-137.82,-134.65,-132.84,-129.67 relative to survey point.
// Start 40.70456100,-74.01374654 toward 40.70440381,-74.01374329,
// bearing 179.10 degrees. Dimensions, tread counts, hinge travel,
// fixtures and mural colours estimated. No access claimed for offices,
// galleries, court, elevator, group entry or lower museum levels.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='hamilton-custom-house',name='National Museum of the American Indian'
const angle=Math.atan2(.91,-57.94),c=Math.cos(angle),s=Math.sin(angle)
const stone='#c1b39c',ivory='#e9dfc8',bronze='#574732',gold='#b48b4a',oak='#805332'
const vein='#807766',tile='#d4c9b8',dark='#47453d',signs=[-1,1]
const entry=6.8,leafW=1.13,rise=.158,lift=30*rise,tau=Math.PI*2
const A=11.45,B=19.4,D=49.9
// The separate south return shares the original oval's recessed end.
// Only its inward-facing edge crosses the fitted visitor floor.
const rear=[[-9.2,-60.86],[-6.93,-64.03],[-4.22,-64.48],[-2.86,-64.03],[-1.05,-60.86],[-1.05,-55.43],[-9.2,-55.88]]
const shell=[[-22.78,-44.11],[-23.23,-40.49],[-46.77,-41.4],[-44.96,-55.88],[-44.05,-55.88],[-35.45,-113.38],[-36.36,-113.83],[-34.09,-128.77],[-32.28,-128.32],[-32.28,-130.13],[25.66,-129.22],[25.66,-127.86],[27.93,-127.86],[29.74,-112.92],[28.38,-112.47],[35.62,-54.07],[36.98,-54.07],[38.79,-39.13],[12.53,-39.59],[12.53,-55.43],[5.74,-100.7],[-15.53,-101.15],[-22.78,-56.34]]
const outlines=[shell,
  [[12.53,-43.21],[-22.78,-44.11],[-23.23,-40.49],[-46.77,-41.4],[-44.96,-55.88],[-44.05,-55.88],[-35.45,-113.38],[-36.36,-113.83],[-34.09,-128.77],[-32.28,-128.32],[-32.28,-130.13],[25.66,-129.22],[25.66,-127.86],[27.93,-127.86],[29.74,-112.92],[28.38,-112.47],[35.62,-54.07],[36.98,-54.07],[38.79,-39.13],[12.53,-39.59]],
  [[0.76,-99.34],[4.84,-94.36],[6.65,-88.48],[7.55,-80.33],[6.65,-70.82],[3.48,-64.94],[-0.14,-60.86],[-1.05,-60.86],[-1.95,-63.13],[-4.22,-64.48],[-6.93,-64.03],[-9.2,-60.86],[-13.72,-65.39],[-15.53,-70.82],[-16.89,-77.16],[-16.44,-87.12],[-14.18,-94.36],[-10.1,-99.34],[-9.2,-99.8],[-6.93,-94.82],[-4.22,-94.36],[-2.86,-94.82],[-0.14,-99.8]],
  [[-0.14,-99.8],[-2.86,-94.82],[-6.03,-94.36],[-7.84,-96.17],[-9.2,-100.7],[-0.14,-100.7]]]
export function apply(data,frame,key,i,j){
  if(i!==4823||j!==6160)return
  const [cx,cz]=frame.position(40.7033,-74.0137)
  const ox=cx-3.76,oz=cz-129.675
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const matches=[],returns=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.length||Math.abs(b.x-cx)>60||Math.abs(b.z-cz+85)>60)continue
    const r=b.rim[0]
    const same=points=>points.length===r.length&&
      points.every(([a,h])=>r.some(([x,z])=>Math.hypot(x-cx-a,z-cz-h)<.62))
    const which=outlines.findIndex(same)
    if(which<0&&!(b.rim.length===1&&same(rear)))continue
    if(b.campusArt||b.authored||b.protected||b.model||b.profile||b.lift||b.residence)return
    if(which<0){returns.push(b);continue}
    matches.push({cell,b,which})
  }
  // The tile contains both an umbrella and a U-shaped perimeter. Keep
  // the latter plus mapped light wells. Rebuild only the two oval caps
  // crossed by the public axis, never the abutting wings or rear offices.
  const owner=matches.filter(m=>m.which<2).sort((a,b)=>a.which-b.which||b.b.rim.length-a.b.rim.length)[0]
  if(!owner)return
  const host=owner.b
  const rim=owner.which?shell.map(([x,z])=>[cx+x,cz+z]):host.rim[0]
  const outline=rim.map(p=>local(...p))
  const cuts=new Set()
  let front=-1
  outline.forEach(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length]
    if(Math.abs(z)<1&&Math.abs(v)<1&&Math.abs(x-u)>50)front=i
    if(Math.abs(z+29)<1&&Math.abs(v+29)<1&&Math.abs(x-u)>18)cuts.add(i)
  })
  if(front<0||cuts.size!==1)return
  cuts.add(front)
  const art=visit(world,local,outline,front,cuts)
  // Retain the rear office, its outer corners and original height.
  // Allow for chord sag, wall thickness and projecting facade trim.
  // Rendering and contact generation both consume the revised ring.
  for(const b of returns){
    const r=b.rim[0].map(p=>{
      const [x,z]=local(...p)
      const edge=D+B*Math.sqrt(1-(x/A)**2)
      return -z<edge?world(x,-edge-.8):p
    })
    b.rim=[r]
    b.x=r.reduce((sum,p)=>sum+p[0],0)/r.length
    b.z=r.reduce((sum,p)=>sum+p[1],0)/r.length
    b.size=Math.abs(r.reduce((sum,[x,z],i)=>{
      const [u,v]=r[(i+1)%r.length]
      return sum+(x-b.x)*(v-b.z)-(z-b.z)*(u-b.x)
    },0))/2
  }
  for(const {cell,b} of matches)if(b!==host)cell.houses=cell.houses.filter(h=>h!==b)
  Object.assign(host,handmade,{name,anchor:art.door,campusArt:art,rim:[rim,...host.rim.slice(1)],
    height:29,levels:7,part:false,unknown:false,shape:'flat',pitched:false,colour:stone})
  if(data.mask){
    const old=data.mask.paving
    data.mask.paving=(x,z)=>old?.call(data.mask,x,z)||art.paved(...local(x,z))
  }
}

function visit(world,local,outline,front,cuts){
  const [dx,dz]=world(0,-entry)
  const door={x:dx,z:dz,normal:angle,width:2*leafW,length:2*leafW,primary:true}
  const pieces=[],blocks=[],steps=[],obstacles=[],seats=[],fixtures=[],rooms=[],features=[]
  const plan={building:id,id:'2',floorLabel:'2',y:0,revision:2,estimated:true,partial:true,
    source:'https://americanindian.si.edu/sites/1/files/pdf/visit/NMAI-NY-floorplan.pdf',
    rooms,features,doors:[[0,-entry,2*leafW,0],[0,-15,4.8,0],[0,-22,4.8,0],[0,-31,4.8,0]],
    windows:[],footprints:[],links:[],furniture:[]}
  const plans=[plan]
  const oval=(x,d)=>(x/A)**2+((d-D)/B)**2<=1
  function room(key,label,w,a,b){
    rooms.push({id:key,name:label,kind:'hall',x:-w/2,w,z:-b,d:b-a})
  }
  room('entry','Entrance vestibule',8,entry,15)
  room('hall','Great Hall',24,15,22)
  room('passage','Rotunda passage',4.8,22,31)
  room('oval','Rotunda',2*A,D-B,D+B)
  // Smithsonian L2: east is left when entering from Bowling Green.
  // Two breaks in the hall wall, with no swing arcs on the visitor plan.
  const shop={id:'store',name:'Museum Store',kind:'room',x:-27.4,z:-15,w:23.12,d:14.72}
  rooms.push(shop)
  rooms[1].x=-20
  rooms[1].w=32
  const bays=[-15.5,-7.6]
  for(const x of bays)plan.doors.push([x,-15,1.8,0])
  const panes=[]
  const locate=(x,d)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&-d>=r.z&&-d<=r.z+r.d+.00001&&
    (r.id!=='oval'||oval(x,d)))
  const paved=(x,z)=>!!locate(x,-z)||z>=-entry&&z<=10.7&&Math.abs(x)<=(z>4.97?5.1:4)
  features.push({id:id+'-main',x:0,z:-entry,kind:'exit',publicEntry:true,outdoors:true,name:'Bowling Green',to:[]},
    {id:id+'-info',x:-6,z:-18.5,kind:'service',name:'Visitor information',to:[]})
  function add(x,d,y,w,h,t,color,solid=false,r=0){
    const p={x,z:-d,y,w,h,t,color,r}
    pieces.push(p)
    if(solid)blocks.push(p)
    return p
  }
  function wall(x,d,w,h,t,color=ivory,bottom=0){
    return add(x,d,bottom+h/2,w,h,t,color,true)
  }
  function span(a,b,y,h,t,color,solid=false){
    const [x,d]=a,[u,v]=b
    return add((x+u)/2,(d+v)/2,y,Math.hypot(u-x,v-d)+.008,h,t,color,solid,Math.atan2(v-d,u-x))
  }
  // The run table drives tread tops, smooth stair contacts and walking.
  for(const [a,b,w,n] of [[-8.15,-4.97,10.2,0],[-4.97,-3.16,8,-1],[-3.16,0,8,10],
    [0,1.45,8,-2],[1.45,4.65,8,20],[4.65,entry,8,-3]]){
    const count=n<0?1:10
    for(let j=0;j<count;j++){
      const t=(b-a)/count,d=a+(j+.5)*t,y=(n<0?-10*n:n+j+1)*rise-lift
      const h=y+lift+.32
      const p=add(0,d,y-h/2,w,h,t,stone)
      steps.push({...p,a:d-t/2,b:d+t/2,top:y})
      add(0,d-t/2+.025,y+.002,w,.004,.05,ivory)
      for(const k of signs)wall(k*(w/2+.17),d,.34,h+.54,t,stone,-lift-.32)
    }
  }
  // Recessed stone arch with a clear upper landing.
  for(const k of signs){
    if(k>0)wall(k*16.5,0,25,34,.56,stone,-lift-.3)
    else{
      // Cut the four existing front window bays at their original sills.
      wall(-16.5,0,25,1.46+lift+.3,.56,stone,-lift-.3)
      wall(-16.5,0,25,34-lift-.3-3.94,.56,stone,3.94)
      let a=4
      for(const x of [7.8,12.9,18,23.1]){
        wall(-(a+x-.96)/2,0,x-.96-a,2.48,.56,stone,1.46)
        wall(-x,0,.08,2.48,.56,bronze,1.46)
        for(const side of signs){
          const pane={x:-x+side*.5,z:.21,y:2.7,w:.92,h:2.48,t:.04,r:0}
          blocks.push(pane);panes.push(pane)
        }
        for(const y of [1.46,2.98,3.94])add(-x,0,y,1.92,.065,.5,bronze)
        a=x+.96
      }
      wall(-(a+29)/2,0,29-a,2.48,.56,stone,1.46)
    }
    wall(k*4.14,3.4,.28,12,6.8,stone,-lift)
    for(let j=0;j<8;j++)add(k*16.5,-.31,j*.55-lift+.28,25,.47,.14,ivory)
    for(const x of [5.25,10.35,15.45,20.55,25.65]){
      wall(k*x,-.71,1.45,1.58,1.42,stone)
      add(k*x,-.71,13.1,2.06,1.04,1.86,ivory)
      for(const y of [1.56,12.5,13.75])add(k*x,-.71,y,1.94,.24,1.8,stone)
    }
    for(const x of [7.8,12.9,18,23.1])for(const y of [2.7,7.5,11.1,16,20,24]){
      if(k<0&&y===2.7){add(-x,-.4,1.27,2.48,.19,.35,ivory);continue}
      add(k*x,-.304,y,2.25,2.77,.09,bronze)
      for(const f of signs)add(k*x+.53*f,-.36,y,.96,2.48,.036,'#75817e')
      add(k*x,-.4,y-1.43,2.48,.19,.35,ivory)
    }
    wall(k*(4+leafW)/2,entry,4-leafW,6.6,.34).jamb=true
    wall(k*4.14,10.9,.28,6.6,8.2)
    if(k>0)wall(7.2,15,9.6,6.6,.24)
    wall(k>0?7.2:-11.2,22,k>0?9.6:17.6,6.6,.24)
    wall(k>0?12.12:-20.12,18.5,.24,6.6,7)
    wall(k*2.52,26.5,.24,6.6,9).passageSide=true
    for(const d of [9.1,13.3])wall(k*3.15,d,.57,6,.57,stone)
    wall(k*2.83,11.35,.78,.96,2.2,oak)
    add(k*2.83,11.35,1,.9,.086,2.25,bronze)
  }
  for(let j=0;j<32;j++){
    const x=(j-15.5)*.25,y=3.1+Math.sqrt(16-x*x)
    wall(x,0,.25,29-y,.56,stone,y)
    add(x,-.35,y+.22,.25,.51,.23,ivory)
    add(x,3.4,y+.16,.25,.32,6.8,ivory)
  }
  for(const y of [14.1,15,26.5,28.5])add(0,-.4,y,58,.46,1.15,ivory)
  wall(0,entry,leafW*2,3.6,.34,bronze,3)
  for(const d of [15,22])wall(0,d,4.8,2.7,.24,ivory,3.9)
  for(const r of [...rooms.slice(0,3),shop]){
    const x=r.x+r.w/2,d=-r.z-r.d/2
    add(x,d,-.12,r.w,.24,r.d,tile)
    add(x,d,6.71,r.w,.22,r.d,ivory)
    for(const k of signs)add(x+k*(r.w/2-.32),d,.006,.14,.012,r.d,vein)
  }
  // Keep the shop floor continuous through both brass-lined portals.
  wall(-27.52,7.64,.24,6.6,14.72)
  for(const [a,b] of [[-27.4,-16.4],[-14.6,-8.5],[-6.7,-2.4]])
    wall((a+b)/2,15,b-a,6.6,.24)
  for(const x of bays){
    wall(x,15,1.8,3.4,.24,ivory,3.2)
    for(const k of signs)wall(x+k*.935,15,.07,3.2,.39,bronze)
    add(x,15,3.21,2,.14,.4,gold)
    add(x,15,3.38,2.22,.14,.48,stone)
  }
  wall(-6.7,21,5.7,1.07,.82,oak)
  wall(-6.7,21,5.95,.07,.98,stone,1.07)
  for(const d of [8.4,13,18.5,25.5,29])fixtures.push([0,4.4,-d])
  // Stone perimeter segments share endpoints with the oval floor and roof.
  // The north gap fits the 4.8 m passage. The inner marble rail has
  // a separate break on the west side, as shown on the visitor plan.
  const N=64,pt=(j,a=A,b=B)=>[a*Math.sin(j*tau/N),D-b*Math.cos(j*tau/N)]
  for(let j=0;j<N;j++){
    const a=pt(j),b=pt(j+1)
    // Only the two short interior returns and pilasters at the passage mouth.
    if(j>=2&&j<N-2)span(a,b,4.2,8.4,.28,ivory,true).jamb=(j===2||j===N-3)
    else span(a,b,7.5,1.8,.28,ivory)
    if(j>=2&&j<N-2){
      span(a,b,-lift/2,lift,.28,stone)
      span(pt(j,A-.14,B-.14),pt(j+1,A-.14,B-.14),.55,1.1,.095,stone)
      span(pt(j,A-.14,B-.14),pt(j+1,A-.14,B-.14),1.15,.13,.16,vein)
    }
    span(pt(j,A-.14,B-.14),pt(j+1,A-.14,B-.14),7.92,.32,.52,gold)
    if(j%4===2){
      const [x,d]=pt(j,A-.35,B-.35)
      wall(x,d,.46,7.8,.46,stone).jamb=(j===2||j===N-2)
      add(x,d,7.44,.74,.37,.74,ivory)
    }
    if(j>=14&&j<18)continue
    const m=pt(j,6.9,13.55),q=pt(j+1,6.9,13.55)
    span(m,q,.49,.98,.26,ivory,true)
    span(m,q,1.02,.12,.38,vein)
    span(m,q,.15,.2,.36,stone)
    if(j%8===4){
      wall(m[0],m[1],.095,1.24,.095,gold,1.06)
      add(m[0],m[1],2.33,.47,.09,.47,bronze)
      fixtures.push([m[0],2.4,-m[1]])
    }
  }
  for(const k of signs){
    for(const d of [D-5,D+5]){
      const seat=wall(k*3,d,2.55,.105,.58,oak,.36)
      seats.push(seat)
      for(const f of signs)wall(k*3+f*.97,d,.15,.36,.48,bronze)
    }
    for(const d of [16.4,20.45])wall(k*10.86,d,.66,6.6,.66,stone)
  }
  // 2018 Smithsonian shop renovation. Case placement is illustrative.
  // https://www.si.edu/newsdesk/releases/national-museum-american-indian-new-york-triples-size-museum-store-and-retail-offerings
  // Rimmed shallow cases with real glass panels enclosing stepped trays.
  for(const x of [-22.5,-11.55])for(const d of [5.2,10.4]){
    wall(x,d,3.36,.16,1.34,bronze)
    wall(x,d,3.22,.61,1.24,oak,.16)
    wall(x,d,3.42,.07,1.4,ivory,.77)
    function pane(u,v,w,h,t,y){
      const p={x:u,z:-v,w,h,t,y,r:0}
      panes.push(p);blocks.push(p)
    }
    for(const k of signs){
      pane(x+k*1.66,d,.025,.52,1.32,1.1)
      pane(x,d+k*.65,3.3,.52,.025,1.1)
      for(const f of signs)add(x+k*1.66,d+f*.65,1.1,.04,.52,.04,gold)
    }
    pane(x,d,3.36,.025,1.34,1.3725)
    for(let j=-2;j<=2;j++){
      const u=x+j*.59
      add(u,d,.88,.49,.08,.76,dark)
      for(let n=0;n<3;n++)add(u,d,.96+n*.08,.21+n*.064,.08,.2+n*.055,
        [oak,gold,'#92542f'][(n+j+3)%3])
    }
  }
  // Book bays, metal cashier screen and a closed vault face.
  for(const d of [2.3,5,7.7,10.4,13.1]){
    wall(-27.23,d,.34,2.38,2.55,oak)
    for(let j=0;j<5;j++){
      wall(-26.89,d,.34,.055,2.54,bronze,.1325+j*.45)
      for(let n=0;n<16;n++){
        const h=.23+((n+j)%5)*.034
        add(-26.89,d+(n-7.5)*.145,.1875+j*.45+h/2,.29,h,.128,
          [stone,'#674737','#893d29','#386561',ivory][(j+n)%5])
      }
    }
  }
  wall(-20.9,14.57,3.12,3.22,.62,bronze)
  add(-20.9,14.215,1.56,2.6,2.92,.09,dark)
  for(const k of signs)add(-20.9+k*.87,14.125,1.56,.085,2.7,.09,gold)
  wall(-11.45,13.95,4.05,1.04,.82,oak)
  wall(-11.45,13.95,4.18,.08,.94,stone,1.04)
  for(const k of signs){
    wall(-11.45+k*1.97,13.95,.07,1.26,.8,bronze,1.12)
    for(let j=0;j<6;j++)add(-11.45+k*1.97,13.64+j*.12,1.75,.09,1.23,.025,gold)
  }
  for(const y of [5.78,6.06,6.35]){
    for(const d of [.42,14.74])add(-15.84,d,y,23.12,.15,.26,ivory)
    for(const x of [-27.27,-4.41])add(x,7.57,y,.26,.15,14.02,ivory)
  }
  features.push({id:id+'-cashier',kind:'service',name:'Museum Store counter',
    x:-11.45,z:-12.5,to:[]})
  const shopLights=fixtures.length
  for(const x of [-22.5,-15.5,-8.4])for(const d of [4.6,10.4]){
    add(x,d,5.42,.075,2.36,.075,bronze)
    for(const k of signs){
      add(x,d,4.28,k<0?1.45:.07,.06,k<0?.07:1.45,gold)
      for(const a of signs){
        const u=x+(a<0?k*.68:0),v=d+(a>0?k*.68:0)
        add(u,v,4.39,.23,.18,.23,LANTERN)
        add(u,v,4.29,.27,.05,.27,bronze)
      }
    }
    fixtures.push([x,4.21,-d])
  }
  const lamps=fixtures.map(([x,y,z],i)=>{
    if(i<5)add(x,-z,(6.6+y)/2,.04,6.6-y,.04,gold)
    add(x,-z,y,.39,.16,.39,LANTERN)
    return {id:'bowl-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position:[x,y,z],floorId:'2',color:'#ffe8bc',control:'always',groupId:id}}
  })
  function project(p,moving=false){
    const C=Math.cos(p.r),S=Math.sin(p.r)
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
      [p.x+(a*C*p.w+b*S*p.t)/2,p.z+(b*C*p.t-a*S*p.w)/2])
    if(!moving)plan.footprints.push({kind:p.h>1.6?'partition':'furniture',points})
    const n=Math.abs(C*S)<.0001?1:Math.ceil(p.w/.32)
    for(let i=0;i<n;i++){
      const a=p.w*((i+.5)/n-.5)
      obstacles.push([p.x+C*a,p.y-p.h/2,p.z-S*a,Math.abs(C)*p.w/n+Math.abs(S)*p.t,
        p.h,Math.abs(S)*p.w/n+Math.abs(C)*p.t])
    }
  }
  const contacts=blocks.filter(p=>p.y-p.h/2<1.88&&p.y+p.h/2>.1)
  for(const p of contacts){
    if(-p.z>=entry-.01||p.x< -4.28&&-p.z>=.28)project(p)
  }
  for(const x of [-7.8,-12.9,-18,-23.1])plan.windows.push([x,-.28,1.92,0])
  const fixed=obstacles.length
  const leaves=signs.map(k=>({k,pivot:k*leafW,x:k*leafW/2,z:-entry,y:1.5,
    w:leafW,h:3,t:.085,r:0}))
  function refresh(){
    obstacles.length=fixed
    for(const p of leaves)project(p,true)
  }
  refresh()
  function reviewObstacles(){
    if(!leaves.every(p=>p.hit&&p.group))return obstacles
    return obstacles.slice(0,fixed).concat(leaves.map(p=>[p.pivot,0,-entry-leafW/2,p.t,3,p.w]))
  }
  let ground,origin,floor,mount,last=0,open=0
  function tick(){
    if(!origin||!G.player?.pos)return
    const p=G.player.pos,[x,z]=local(p.x-origin.x,p.z-origin.z)
    const target=Math.abs(x)<2.65&&Math.abs(z+entry)<3.6&&Math.abs(p.y-origin.y-floor)<2.7?1:0
    const now=performance.now(),step=Math.min(.095,(now-last)/1000)*3.2
    if(step<.008)return
    last=now
    if(open===target)return
    open+=Math.max(-step,Math.min(step,target-open))
    for(const l of leaves){
      l.r=-l.k*Math.PI*.5*open*open*(3-2*open)
      l.x=l.pivot-l.k*leafW/2*Math.cos(l.r)
      l.z=-entry+l.k*leafW/2*Math.sin(l.r)
      if(l.group)l.group.rotation.y=l.r
      if(l.hit){
        const [u,v]=world(l.x,l.z)
        l.hit.x=origin.x+u
        l.hit.z=origin.z+v
        l.hit.c=Math.cos(angle+l.r)
        l.hit.s=Math.sin(angle+l.r)
      }
    }
    refresh()
  }
  function hit(p,x,z){
    const u=x-p.x,v=z-p.z,C=Math.cos(p.r),S=Math.sin(p.r)
    return Math.abs(u*C-v*S)<p.w/2&&Math.abs(u*S+v*C)<p.t/2
  }
  function apron(x,z){
    const t=(z-8.15)/2.55
    return (1-t)*(floor-lift)+t*ground(...world(x,z))+.012
  }
  return {id,door,paved,entryId:id+'-main',pitch:-.19,approach:17.5,wall(){},roof(){return false},
    splitContact:i=>cuts.has(i),tickEntry:tick,
    components:[{id:'oculus',glass:true,lightSource:false},...lamps],
    // The shared courthouse POI does not describe the museum stair.
    // Claim only its actual runs and the paved toe at the walking height.
    outdoorTitleAt(px,pz,feet){
      if(floor==null||!ground)return
      const [x,z]=local(px,pz)
      if(z< -entry||z>10.7||!paved(x,z))return
      const tread=steps.find(q=>-z>=q.a-.00001&&-z<=q.b+.00001)
      if(!tread&&z<8.15)return
      const y=tread?floor+tread.top:apron(x,z)
      if(Math.abs(feet-y)<=.62)return name
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>49||z>11||z< -94)return false
      tick()
      if(contacts.some(p=>hit(p,x,z))||leaves.some(p=>hit(p,x,z)))return true
      if(paved(x,z))return false
      let inside=false
      for(let i=0,j=outline.length-1;i<outline.length;j=i++){
        const [a,b]=outline[i],[u,v]=outline[j]
        if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside
      }
      return inside
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(!paved(x,z))return
      tick()
      if(z>=8.15)return apron(x,z)
      if(locate(x,-z)===shop)return floor
      const step=steps.find(p=>-z>=p.a-.00001&&-z<=p.b+.00001)
      return floor+(step?.top??0)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),r=locate(x,-z),h=y+ground(dx,dz)-floor
      if(!r||(r.id!=='store'&&z>=-entry-.04)||h<-.5||h>4)return
      return {name,id:'2',plans,room:r.name,x,z,planAngle:-angle,obstacles,reviewObstacles,outline:true}
    },
    interior(b,{ground:sample,store,offset,solid,parent}){
      mount=parent
      ground=sample
      origin=offset
      floor=ground(...world(0,8.15))+lift+.045
      for(const r of rooms)for(let i=0;i<=4;i++)for(let j=0;j<=6;j++){
        const x=r.x+r.w*i/4,z=r.z+r.d*j/6
        if(locate(x,-z))floor=Math.max(floor,ground(...world(x,z))+.08)
      }
      if(!store)return
      // Split only physics at the near edge of the oval. Keep each drawn
      // passage side and its plan polygon whole, with no change in extent.
      const fixedBodies=blocks.flatMap(p=>{
        if(!p.passageSide)return [p]
        const end=-p.z+p.t/2,tip=end-(D-B)
        return [{...p,z:p.z+tip/2,t:p.t-tip},
          {...p,z:-end+tip/2,t:tip,jamb:true}]
      })
      for(const p of [...fixedBodies,...steps,...leaves]){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y
        const moving=leaves.includes(p),step=steps.includes(p)
        const body=store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle+p.r,y-p.h/2,y+p.h/2,
          moving||step||p.jamb?'smooth':'wall',moving?{noGrip:true,sweepRadius:2.36}:step?{noGrip:true,stair:true}:p.jamb?{noGrip:true}:null))
        if(moving)p.hit=body
      }
    },
    drawElevation(b,{i,box,quad,tri,T,parent,base:groundBase}){
      if(!cuts.has(i))return false
      const mounted=parent===mount&&floor!=null
      const base=mounted?floor:groundBase+lift
      const xyz=(x,d,y)=>[world(x,-d)[0],base+y,world(x,-d)[1]]
      if(i!==front){
        for(const k of signs)box(...xyz(k*6.55,28.9,12),8.3,34,.27,angle,stone)
        box(...xyz(0,28.9,15),4.8,18,.27,angle,stone)
        return true
      }
      b.doors.push({...door,y:base})
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle+p.r,p.color)
      }
      if(mounted)for(let m=-6;m<6;m++)for(let n=0;n<5;n++){
        const point=(x,z)=>xyz(x,-z,apron(x,z)-base)
        const x=m*.85,z=8.15+n*.51
        quad(point(x,z),point(x,z+.51),point(x+.85,z+.51),point(x+.85,z),stone)
      }
      const root=new T.Group()
      root.position.set(...xyz(0,0,0))
      root.rotation.y=angle
      parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      const boxes=[...rooms.slice(0,3),shop].map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.2,top:6.7}))
      boxes.push({x:0,z:-entry/2,w:8,t:entry,bottom:-3.25,top:7.1})
      // Match the same oval as the 64-sided wall. The glazed crown
      // shelters the centre too. Keep the exterior corners exposed.
      boxes.push({x:0,z:-D,w:2*A,t:2*B,bottom:-.2,top:14.6,oval:true})
      if(mounted)covers.set(root,boxes)
      const owned=[]
      const own=o=>{owned.push(o);return o}
      const unit=own(new T.BoxGeometry())
      const metal=own(new T.MeshStandardMaterial({color:bronze,metalness:.41,roughness:.44}))
      const brass=own(new T.MeshStandardMaterial({color:gold,metalness:.45,roughness:.36}))
      const glass=own(new T.MeshStandardMaterial({color:0xa9c2ca,transparent:true,opacity:.36,depthWrite:false,side:T.DoubleSide}))
      const displayGlass=own(new T.MeshStandardMaterial({color:0xb6d6dd,transparent:true,
        opacity:.2,depthWrite:false,roughness:.16,side:T.DoubleSide}))
      for(const p of panes){
        const m=new T.Mesh(unit,displayGlass)
        m.position.set(p.x,p.y,p.z)
        m.scale.set(p.w,p.h,p.t)
        root.add(m)
      }
      const marble=own(new T.MeshStandardMaterial({color:stone}))
      const shaft=own(new T.CylinderGeometry(.6,.72,11.16,24))
      for(const k of signs)for(const x of [5.25,10.35,15.45,20.55,25.65]){
        const column=new T.Mesh(shaft,marble)
        column.position.set(k*x,7.04,.71)
        root.add(column)
      }
      for(const l of leaves){
        const group=new T.Group()
        if(mounted)l.group=group
        group.position.set(l.pivot,0,-entry)
        group.rotation.y=l.r
        root.add(group)
        function panel(u,y,w,h,m){
          const p=new T.Mesh(unit,m)
          p.position.set(-l.k*u,y,0)
          p.scale.set(w,h,m===glass?.032:.085)
          if(mounted)p.onBeforeRender=tick
          group.add(p)
        }
        panel(leafW/2,1.5,leafW,3,glass)
        for(const x of [.055,leafW-.055])panel(x,1.5,.11,3,metal)
        for(const y of [.21,1.08,2.91])panel(leafW/2,y,leafW,y<1?.42:.17,metal)
        panel(leafW-.18,1.23,.044,.56,brass)
      }
      // Elliptical tiled shell and glazed crown. No ceiling across the oculus.
      const crown=[],ceiling=own(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))
      const verts=[],colors=[]
      function facet(list,a,b,c,d,col){
        for(const p of (a.every((v,i)=>v===b[i])?[a,c,d]:[a,b,c,a,c,d])){
          list.push(...p)
          if(col)colors.push(col.r,col.g,col.b)
        }
      }
      for(let n=0;n<N;n++){
        const rim=(j,r,y)=>xyz(...pt(j,A*r,B*r),y)
        tri(xyz(0,D,0),rim(n,1,0),rim(n+1,1,0),tile)
        for(const r of [.58,.62,.93])quad(rim(n,r,.008),rim(n+1,r,.008),
          rim(n+1,r+.011,.008),rim(n,r+.011,.008),vein)
        const dome=(j,r)=>{
          const [x,d]=pt(j,A*r,B*r)
          return [x,8.4+6.2*Math.sqrt(Math.max(0,1-r*r)),-d]
        }
        for(let j=0;j<16;j++){
          const a=j/16,h=(j+1)/16
          const color=j<6?null:new T.Color(j===6||j===14?gold:
            j>11&&n%8!==0?['#997463','#506e7a','#b9976a','#806961'][Math.floor(n/8)%4]:n%8===0?stone:ivory)
          facet(color?verts:crown,dome(n,a),dome(n+1,a),dome(n+1,h),dome(n,h),color)
        }
      }
      for(const [points,material] of [[verts,ceiling],[crown,glass]]){
        const geo=own(new T.BufferGeometry())
        geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
        if(material===ceiling)geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
        geo.computeVertexNormals()
        root.add(new T.Mesh(geo,material))
      }
      if(mounted&&origin)for(const seat of seats){
        const [x,z]=world(seat.x,seat.z),side=seat.z< -D?1:-1
        const matrix=new T.Matrix4().makeRotationY(angle+(side>0?0:Math.PI))
          .scale(new T.Vector3(seat.w/2.78,(seat.y+seat.h/2)/.52,1))
          .setPosition(x,base,z)
        addBench(parent,matrix,origin,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-origin.y-base)>.14)return false
          const [a,b]=local(p.x-origin.x,p.z-origin.z)
          if(Math.abs(a-seat.x)>seat.w/2-.29+.001||!oval(a,-b))return false
          const reach=side*(b-seat.z)
          return (G.player.seat?.bench&&Math.abs(reach)<.2)||reach>=.58&&reach<=1.3
        }})
      }
      for(const n of [1,2,4,5,8,10,shopLights,shopLights+3,shopLights+5]){
        const lamp=new T.PointLight(0xffe7c2,35,11,2)
        lamp.position.set(...fixtures[n])
        root.add(lamp)
      }
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        covers.delete(root)
        for(const child of root.children)if(child.isLight)child.dispose?.()
        for(const resource of owned)resource.dispose()
      })
      return true
    }
  }
}
