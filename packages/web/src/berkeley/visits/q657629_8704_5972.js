// map-ref: Q657629 · Museo di Palazzo Davanzati, Via Porta Rossa 13
// https://www.openstreetmap.org/way/307153268 · OSM contributors
// OFM 20261220_080001_pt 14/8704/5972 six corners, not a whole layer ID.
// https://bargellomusei.it/musei/palazzo-davanzati/
// https://www.piccoligrandimusei.it/wp-content/uploads/2014/04/9699_Palazzo-Davanzati_imp.pdf
// pp27–29,34,38–39. North at right. Loggia, two-sided arcade, return
// stair and Sala madornale only. Fit, section and display studies estimated.
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'

const id='Q657629',name='Palazzo Davanzati',source='https://www.piccoligrandimusei.it/wp-content/uploads/2014/04/9699_Palazzo-Davanzati_imp.pdf'
const refs=[[8.19,-20],[8.19,1.57],[13.8,2.86],[8.62,11.92],[-9.06,2.86],[-9.49,-20.43]]
const ash='#97836e',gold='#c79d58',chalk='#ecdcbf',oak='#603927',tile='#ac6445',iron='#383330',sand='#c7ae8b'
const sides=[-1,1]
function inside(x,z,r){
  let yes=false
  for(let j=r.length-1,i=0;i<r.length;j=i++){
    const [a,b]=r[j],[u,v]=r[i]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))yes=!yes
  }
  return yes
}
export function apply(data,frame,key,i,j){
  if(i!==8704||j!==5972)return
  const [cx,cz]=frame.position(43.77,11.25287),found=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(r?.length!==6||h.rim.length!==1)continue
    const k=r.findIndex((_,k)=>refs.every(([x,z],m)=>{
      const [a,b]=r[(k+m)%6]
      return Math.hypot(a-cx-x,b-cz-z)<.58
    }))
    if(k>=0)found.push({h,r,edge:(k+5)%6})
  }
  if(found.length!==1)return
  const [{h,r,edge}]=found
  if(h.campusArt||h.model||h.protected||h.authored||h.part||h.tiered||h.profile||h.lift)return
  const [x,z]=r[edge],[u,v]=r[(edge+1)%6],width=Math.hypot(u-x,v-z)
  const X=(x+u)/2,Z=(z+v)/2,c=(u-x)/width,s=(z-v)/width
  const world=(a,b)=>[X+c*a+s*b,Z-s*a+c*b]
  const local=(a,b)=>[c*(a-X)-s*(b-Z),s*(a-X)+c*(b-Z)]
  const start=world(0,-4)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.[0]&&inside(...start,b.rim[0])&&!b.rim.slice(1).some(q=>inside(...start,q)))return
  }
  // Retain the street perimeter. Cut only the plan's open light well.
  const hole=[world(-3,8),world(-3,16.8),world(1.1,16.8),world(1.1,8)]
  if(!hole.every(p=>inside(...p,r))||!inside(...world(7.95,12.8),r)||!inside(...world(-7.4,20.4),r))return
  const art=house(X,Z,c,s,width,edge,r,world,local)
  Object.assign(h,handmade,{name,anchor:art.door,campusArt:art,rim:[r,hole],
    height:24.6,colour:ash,tile,shape:'flat',pitched:false,unknown:false,arcade:false})
  if(data.mask){
    const old=data.mask.paving
    data.mask.paving=(a,b)=>art.paved(...local(a,b))||!!old?.(a,b)
  }
}

function house(X,Z,c,s,width,edge,ring,world,local){
  const yaw=Math.atan2(s,c),U=5.4,top=11,door={id:id+'-via',x:X,z:Z,length:2.716,normal:yaw+Math.PI,primary:true}
  const pieces=[],hits=[],obstacles=[],panes=[],lamps=[]
  const plans=[0,U].map((y,i)=>({id:i?'1':'G',floorLabel:i?'Primo piano':'Piano terra',building:id,y,
    revision:2,estimated:true,partial:true,source:source+(i?'#page=38':'#page=28'),
    rooms:[],doors:[],features:[],windows:[],footprints:[],obstacles,furniture:[]}))
  const [g,f]=plans
  function room(p,id,name,x,z,w,d,kind='room'){
    p.rooms.push({id,name,x,z,w,d,kind,estimated:true})
  }
  room(g,'loggia','Loggia',-7.6,0,15.2,8)
  room(g,'court','Cortile',-7.6,8,10.35,12.4,'courtyard')
  room(f,'sala','Sala madornale',-7.6,0,15.2,8)
  room(f,'landing','Ballatoio',1.1,8,1.65,4.8,'hall')
  for(const p of plans){
    room(p,'stair','Scala in pietra',2.75,8.2,5.2,4.6,'stairs')
    p.features.push({id:'scala',connectionId:id+'-scala',name:'Scala in pietra',kind:'stairs',
      x:p===g?2:1.95,z:p===g?9.35:11.55,to:[p===g?'1':'G']})
  }
  g.doors.push([0,0,door.length,0],[0,8,2.395,0],[2.75,9.35,0,1.9])
  f.doors.push([1.925,8,1.65,0],[2.75,11.55,0,1.9])
  g.features.push({id:door.id,name:'Via Porta Rossa',kind:'exit',x:0,z:0,to:[],outdoors:true,publicEntry:true},
    {id:'tickets',name:'Biglietteria',kind:'service',x:-4.3,z:4.5,to:[]})
  const locate=(p,x,z)=>p.rooms.find(q=>x>=q.x&&z>=q.z&&x<=q.x+q.w&&z<=q.z+q.d)
  const apron=(x,z)=>Math.abs(x)<=1.5&&z>=-1.8&&z<0
  const paved=(x,z)=>!!locate(g,x,z)||apron(x,z)
  function add(x,z,w,d,y,h,col,kind){
    const item={x,z,w,d,y,h,col}
    if(col)pieces.push(item)
    if(!kind)return
    hits.push(item)
    if(kind==='slab')return
    obstacles.push([x,y,z,w,h,d])
    for(const p of plans)if(y<p.y+1.8&&y+h>p.y+.12)
      p.footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }
  const wall=(x,z,w,d,y,h,col=chalk)=>add(x,z,w,d,y,h,col,'partition')
  const slab=(x,z,w,d,y,col)=>add(x,z,w,d,y-.22,.22,col,'slab')
  const item=(x,z,w,d,y,h,col)=>add(x,z,w,d,y,h,col,'furniture')
  const glass=(x,z,w,d,y,h)=>{
    panes.push({x,z,w,d,y,h});wall(x,z,w,d,y,h,null)
  }
  slab(0,4,15.2,8,0,sand)
  slab(-2.425,14.2,10.35,12.4,0,ash)
  slab(0,4,15.2,8,U,tile)
  slab(1.925,10.4,1.65,4.8,U,sand)
  slab(-5.3,12.4,4.6,8.8,U,chalk)
  slab(-2.425,18.6,10.35,3.6,U,chalk)
  slab(0,4,15.2,8,top,oak)
  slab(4.525,10.4,6.85,4.8,top,chalk)
  // The upper courtyard is open through the actual building rim.
  for(const x of [-7.5,7.5]){
    wall(x,4,.2,8,0,U-.22)
    wall(x,4,.2,8,U,top-U-.22)
  }
  wall(-7.5,14.2,.2,12.4,0,U-.22)
  wall(-2.425,20.3,10.15,.2,0,U-.22)
  wall(2.65,16.6,.2,7.6,0,U-.22)
  for(const k of sides){
    wall(k*4.45,7.89,6.3,.22,0,U-.22)
    // Marble tablets on either side of the inner opening.
    add(k*1.87,7.72,.74,.1,1.37,1.16,sand)
    for(let i=0;i<8;i++)add(k*1.87,7.66,.46-(i%3)*.04,.02,2.31-i*.104,.021,ash)
    add(k*1.39,7.85,.18,.5,0,3.04,ash)
    // Heavy timber leaves folded against the reveals during visiting hours.
    wall(k*1.26,7.18,.08,1.2,0,2.93,oak)
    for(const y of [.37,2.43])add(k*1.21,7.18,.025,1.2,y,.09,iron)
  }
  wall(0,7.89,2.6,.22,3,2.18)
  wall(-3.25,7.9,8.7,.2,U,top-U-.22)
  wall(5.175,7.9,4.85,.2,U,top-U-.22)
  wall(1.925,7.9,1.65,.2,U+2.65,top-U-2.87,oak)
  // Two opposed runs. One shared turn at half height, no slab across a flight.
  const start=2.75,turn=6.55,run=turn-start,H=U/2
  const slope=x=>Math.max(0,Math.min(1,(x-start)/run))*H
  const stairY=(x,z)=>x>=turn?H:z<10.5?slope(x):U-slope(x)
  const stair=(x,z)=>x>=start&&x<=7.95&&z>=8.2&&z<=12.8
  slab(7.25,10.5,1.4,4.6,H,sand)
  wall(7.88,10.5,.14,4.6,H,top-H-.22)
  wall(5.35,8.2,5.2,.4,0,top-.22)
  wall(5.35,12.7,5.2,.2,0,top-.22)
  wall(4.65,10.5,run,.2,0,U+1,ash)
  wall(2.65,11.6,.2,2.4,0,U-.22,ash)
  wall(2.65,8.2,.2,.4,0,U-.22,ash)
  wall(1.17,10.4,.14,4.8,U,1.08,ash)
  wall(1.995,12.73,1.51,.14,U,1.08,ash)
  wall(2.68,9.25,.14,2.5,U,1.08,ash)
  // Each of the 15 risers falls halfway between two support samples.
  // Half goings meet the decks, so no step projects over a landing.
  // Keep one continuous gradient for both feet and collision on each run.
  const rises=15,going=run/rises
  for(const k of sides)for(let j=0;j<=rises;j++){
    const a=start+Math.max(0,j-.5)*going,b=start+Math.min(rises,j+.5)*going
    const z=10.5+k*1.1,y=stairY(start+j*going,z)
    add((a+b)/2,z,b-a,2,y-.24,.24,j%2?sand:ash)
    if(k<0?j>0:j<rises)add(k<0?a-.004:b+.004,z,.008,2,y-.035,.035,iron)
  }
  slab(1.925,14.8,1.65,4,U,chalk)
  // L arcade. Eight-sided shafts and matching stone bearings.
  const columns=[[-3,8.4],[-3,12.6],[-3,16.8],[-.32,16.8],[2.34,16.8]]
  for(const [x,z] of columns){
    wall(x,z,.72,.72,0,.32,sand)
    wall(x,z,.53,.53,.32,2.86,null)
    wall(x,z,.72,.72,3.18,.26,sand)
    add(x,z,.82,.82,3.44,.12,ash)
  }
  // Inlaid stone drain at court centre, flush with the paving.
  for(let j=0;j<7;j++)add(-1.18+.078*j,12.35,.036,.52,.014,.012,iron)
  for(let j=1;j<24;j++)add(-2.425,8+j*.5,10.35,.014,0,.006,'#635548')
  for(let j=1;j<20;j++)add(-7.6+j*.5,14.2,.013,12.4,0,.005,'#655545')
  for(const y of [0,U]){
    for(let i=1;i<38;i++)add(-7.6+i*.4,4,.012,8,y,.006,y?oak:ash)
    for(let j=1;j<20;j++)add(0,j*.4,15.2,.012,y,.005,y?oak:ash)
  }
  // Bookshop, exhibit cases, and a visitor bench in the loggia.
  item(-5.42,4.5,.76,3,0,1.02,oak)
  add(-5.42,4.5,.86,3.1,1.02,.08,sand)
  for(let i=0;i<4;i++)add(-5.38,3.51+.42*i,.41,.31,1.1,.06,i%2?iron:tile)
  for(const x of [3.5,5.9]){
    item(x,7.26,2,.66,0,.79,oak)
    glass(x,7.26,1.92,.56,.79,.56)
    for(const k of sides){
      add(x+k*.96,7.26,.065,.6,.79,.56,oak)
      add(x+k*.4,7.23,.61,.41,.82,.025,chalk)
      for(let j=0;j<4;j++)add(x+k*.4,7.15+.047*j,.45,.015,.846,.006,oak)
    }
    add(x,7.26,2,.66,1.35,.08,oak)
    lamps.push([x,1.24,7.26])
  }
  item(6.94,4,.6,2.42,.39,.13,oak)
  for(const z of [3.08,4.92])add(6.94,z,.48,.11,0,.39,oak)
  // Sala madornale. Exhibit furniture is not a public seat.
  // Include the low walking probe in the display table envelope.
  item(-1,4,3.6,1.16,U,.90,null)
  add(-1,4,3.6,1.16,U+.78,.12,oak)
  for(const k of sides){
    add(-1+k*1.47,4,.15,1,U+.12,.66,oak)
    add(-1+k*1.47,4,.42,1.1,U,.12,oak)
  }
  item(-6.92,4,.82,3,U,1.12,oak)
  for(let i=0;i<8;i++)add(-6.47,2.76+i*.35,.08,.24,U+.21,.71,'#865139')
  for(let i=0;i<21;i++)add(-7+i*.7,4,.16,7.6,top-.45,.23,oak)
  for(const x of [-5,0,5]){
    add(x,4,.31,7.6,top-.73,.28,oak)
    lamps.push([x,4.17,4],[x,U+4,4])
  }
  for(const z of [11,15,18])lamps.push([-5.3,4.15,z])
  lamps.push([5.5,8.4,10.5])
  // Street elevation. All three bays share the same spring line. Only
  // the central bay opens. The other two retain full-depth wooden doors.
  const bay=width/3
  for(const [a,b] of [[-width/2,-bay-1.5],[-bay+1.5,-1.5],[1.5,bay-1.5],[bay+1.5,width/2]])
    wall((a+b)/2,.15,b-a,.3,0,U-.22,ash)
  for(const x of [-bay,0,bay]){
    for(let j=0;j<20;j++){
      const t=(j+.5)/10-1,y=2.94+.94*Math.sqrt(1-t*t)
      add(x+1.5*t,.15,.15,.3,y,U-.22-y,ash)
      if(x)add(x+1.5*t,.14,.15,.15,0,y,oak)
    }
    if(x){
      wall(x,.14,3,.15,0,3.88,null)
      for(const y of [.4,1.43,2.49])add(x,.045,2.93,.05,y,.095,iron)
    }else{
      wall(0,.15,3,.3,3.88,U-.22,null)
      for(const k of sides){
        wall(k*1.438,1.02,.124,1.45,0,2.91,oak)
        for(const y of [.31,1.29,2.6])add(k*1.37,1.02,.025,1.45,y,.088,iron)
      }
    }
  }
  const pitch=width/5
  wall(0,.15,width,.3,U-.22,.22,ash)
  for(let j=-2;j<=2;j++){
    const x=j*pitch
    for(const k of sides)wall(x+k*(pitch+1.6)/4,.15,(pitch-1.6)/2,.3,U,top-U,ash)
    wall(x,.15,1.6,.3,U,1.08,ash)
    glass(x,.15,1.6,.044,U+1.08,2.38)
    wall(x,.15,1.6,.3,U+3.46,top-U-3.46,ash)
    add(x,.15,.075,.18,U+1.08,2.38,oak)
    add(x,.15,1.6,.18,U+2.86,.08,oak)
    add(x,.15,1.85,.48,U+.97,.11,sand)
  }
  // The outer wall above the hall and inner returns start above the
  // occupied height. No generated contact extends across the court.
  let level,origin,ground
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-level:0
  const groundAt=(x,z)=>level+(ground(...world(0,-1.8))+.085-level)*Math.min(1,Math.max(0,-z/1.8))
  function surface(x,z,y){
    if(!ground)return
    if(apron(x,z))return groundAt(x,z)-level
    if(stair(x,z))return stairY(x,z)
    if(y>H&&locate(f,x,z))return U
    if(locate(g,x,z))return 0
  }
  const innerRingArt={splitContact:()=>true,drawElevation:()=>true}
  return {id,door,entryId:door.id,plans,approach:4,pitch:-.05,innerRingArt,paved,
    wall(){},roof(){return null},splitContact:i=>i===edge,
    blockedAt(a,b){
      const [x,z]=local(a,b),y=feet()
      if(Math.abs(x)>18||z< -2||z>36)return false
      if(hits.some(p=>p.y<y+1.8&&p.y+p.h>y+.12&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))return true
      return surface(x,z,y)==null&&inside(a,b,ring)
    },
    walkAt(a,b){
      if(level==null)return
      const h=surface(...local(a,b),feet())
      if(h!=null)return level+h
    },
    mapAt(a,b,h){
      if(level==null)return
      const [x,z]=local(a,b),y=h+ground(X,Z)-level,d=surface(x,z,y)
      if(x< -8||z<=0||d==null||y<d-.47||y>d+2.3)return
      const p=d>H?f:g,q=locate(p,x,z)
      if(q)return {name,plans,id:p.id,room:q.name,x,z,planAngle:-yaw,obstacles,outline:true}
    },
    interior(b,{ground:g,offset,store,solid}){
      ground=g;origin=offset;level=g(X,Z)+.06
      if(!store||!origin)return
      const y=offset.y+level
      function contact(x,z,w,d,l,t,fn){
        const [a,b]=world(x,z)
        store.add(solid(a+offset.x,b+offset.z,w/2,d/2,yaw,y+l,y+t,fn?'roof':'smooth',
          fn?{sampleTop:(a,b)=>y+fn(...local(a-offset.x,b-offset.z))}:{noGrip:true}))
      }
      for(const p of hits)contact(p.x,p.z,p.w,p.d,p.y,p.y+p.h)
      contact(0,0,width,.28,-10,0)
      contact(0,.15,width,.3,top,b.eave-level)
      contact(0,-.9,3,1.8,-Infinity,0,(x,z)=>groundAt(x,z)-level)
      for(const z of [9.4,11.6])contact(4.65,z,run,2,-.24,U,stairY)
    },
    drawElevation(b,{i,box,quad,parent,T,top:eave}){
      if(i!==edge||level==null)return false
      b.doors.push({...door,y:level})
      const pt=(x,y,z)=>{const [a,d]=world(x,z);return [a,level+y,d]}
      function block(x,z,w,d,y,h,col){
        box(...pt(x,y+h/2,z),w,h,d,yaw,col)
      }
      for(const p of pieces)block(p.x,p.z,p.w,p.d,p.y,p.h,p.col)
      const cap=eave-level
      block(0,.15,width,.3,-10,10,ash)
      block(0,.15,width,.3,top,cap-top,ash)
      for(const y of [U,11,16,20.5])block(0,-.09,width,.28,y-.2,.2,sand)
      for(let j=-2;j<=2;j++){
        const x=j*pitch
        for(const y of [12,17,21.1]){
          const h=y>20?2:2.55
          block(x,-.055,1.68,.12,y,h,iron)
          for(const k of sides)block(x+.4*k,-.14,.71,.07,y+.09,h-.15,y>20?oak:'#535554')
          block(x,-.17,1.94,.32,y-.12,.12,sand)
        }
      }
      for(let j=-1;j<=1;j++){
        const x=j*bay
        for(const k of sides){
          block(x+k*1.66,-.08,.31,.18,0,2.97,sand)
          for(let m=1;m<8;m++)block(x+k*1.66,-.18,.31,.03,m*.36,.019,ash)
        }
      }
      // Court walls line the light well above the ground-floor arcade.
      for(const z of [8,16.8])block(-.95,z+(z===8?-.09:.09),4.1,.18,top,cap-top,sand)
      for(const x of [-3.09,1.19])block(x,12.4,.18,8.8,top,cap-top,sand)
      for(const y of [U,top,15.8,20.2]){
        if(y<top){
          block(-3.1,12.4,.2,8.8,y,top-y,ash)
          block(-.95,16.9,4.1,.2,y,top-y,sand)
          block(1.2,14.8,.2,4,y,top-y,sand)
        }
        for(const z of [9.9,13.1,15.4]){
          block(-2.96,z,.09,1.22,y+1.05,2,oak)
          for(const k of sides)block(-2.9,z+k*.28,.045,.49,y+1.15,1.8,iron)
          block(-2.84,z,.33,1.43,y+.94,.11,sand)
        }
        block(-2.9,12.4,.22,8.8,y-.17,.17,ash)
      }
      quad(pt(-1.5,groundAt(0,-1.8)-level,-1.8),pt(-1.5,0,0),pt(1.5,0,0),
        pt(1.5,groundAt(0,-1.8)-level,-1.8),ash)
      const root=new T.Group()
      root.position.set(X,level,Z);root.rotation.y=yaw;parent.add(root)
      const cube=new T.BoxGeometry(),column=new T.CylinderGeometry(1,1,1,8)
      const materials=new Map()
      const clear=new T.MeshStandardMaterial({color:'#c3d6d6',transparent:true,opacity:.23,depthWrite:false,roughness:.22})
      function form(x,y,z,w,h,d,col,geo=cube){
        if(col&&!materials.has(col))materials.set(col,new T.MeshStandardMaterial({color:col,roughness:.85}))
        const m=new T.Mesh(geo,col?materials.get(col):clear)
        m.position.set(x,y,z);m.scale.set(w,h,d);root.add(m)
        if(!col)m.userData.glass=true
        return m
      }
      for(const p of panes)form(p.x,p.y+p.h/2,p.z,p.w,p.h,p.d,null)
      for(const [x,z] of columns)form(x,1.75,z,.28,2.86,.28,ash,column)
      function arch(x,y,z,r,h,along=false){
        for(let i=0;i<18;i++){
          const a=Math.PI*(i+.5)/18,t=r*Math.cos(a),u=Math.sin(a)
          const length=Math.hypot(r*u,h*Math.cos(a))*.18
          const m=form(x+(along?0:t),y+h*u,z+(along?t:0),along ? .32:length,.24,along?length:.32,i%2?ash:sand)
          const tilt=Math.atan2(h*Math.cos(a),r*u)
          if(along)m.rotation.x=tilt
          else m.rotation.z=-tilt
        }
      }
      for(const x of [-bay,0,bay])arch(x,2.94,-.085,1.65,1.09)
      for(const z of [10.5,14.7])arch(-3,3.42,z,2.1,1.49,true)
      for(const x of [-1.66,1.01])arch(x,3.42,16.8,1.34,1.49)
      for(const x of [-2.55,2.55])arch(x,3.1,4,3.78,1.9,true)
      for(let j=-2;j<=2;j++)for(const y of [U+3.35,14.5,19.5])arch(j*pitch,y,-.08,.92,.56)
      // Stone escutcheon and painted shields above the internal threshold.
      for(const k of [-1,0,1]){
        const x=k*.91
        form(x,4.03,7.71,.66,.67,.13,k?tile:sand)
        form(x,3.72,7.71,.46,.46,.125,k?tile:sand).rotation.z=Math.PI/4
        form(x,4,7.63,.49,.086,.045,gold)
      }
      form(0,11.17,-.31,1.22,1.45,.32,sand)
      form(0,10.56,-.31,.86,.86,.31,sand).rotation.z=Math.PI/4
      form(0,11.14,-.5,.92,.25,.11,ash)
      for(const [x,y,z] of lamps){
        const light=new T.PointLight(0xffdfa5,y<2?2:24,y<2?2:9,2)
        light.position.set(x,y,z);light.userData.lightSource=true;root.add(light)
        if(y<2)continue
        const roof=y>U?top-.22:U-.22
        form(x,(roof+y+.16)/2,z,.035,roof-y-.16,.035,iron)
        form(x,y+.15,z,.42,.09,.42,iron)
        form(x,y+.05,z,.25,.12,.25,'#ffedc6')
      }
      const release=bindVisitSlab(ground,parent,[X,Z,c,s],[[-7.6,7.6,-8,0],[-7.6,2.75,-20.4,-8]])
      const releaseTurn=bindVisitSlab(ground,parent,[X,Z,c,s],[[2.75,7.95,-12.8,-8.2]])
      const covers=G.sys.rainCovers??=new Map()
      const boxes=[[0,4,15.2,8,top],[-5.3,12.4,4.6,8.8,U],[-2.425,18.6,10.35,3.6,U],
        [4.525,12.4,6.85,8.8,top]].map(([x,z,w,t,top])=>({x,z,w,t,top,bottom:-.22}))
      const retire=()=>covers.delete(root)
      const mount=()=>{if(root.parent===parent)covers.set(root,boxes)}
      mount()
      parent.addEventListener('added',mount)
      parent.addEventListener('removed',retire)
      root.addEventListener('removed',retire)
      cube.addEventListener('dispose',function cleanup(){
        cube.removeEventListener('dispose',cleanup)
        retire();release?.();releaseTurn?.()
        parent.removeEventListener('added',mount)
        parent.removeEventListener('removed',retire)
        root.removeEventListener('removed',retire)
        for(const m of materials.values())m.dispose()
        clear.dispose();column.dispose()
        for(const child of root.children)if(child.isLight)child.dispose?.()
      })
      if(origin)addBench(parent,new T.Matrix4().makeRotationY(yaw-Math.PI/2)
        .scale(new T.Vector3(2.42/2.78,1,1)).setPosition(...pt(6.94,0,4)),origin,{get inside(){
          const pos=G.player?.pos
          if(!pos||Math.abs(feet())>.2)return false
          const [x,z]=local(pos.x-origin.x,pos.z-origin.z)
          return Math.abs(z-4)<1.18&&((x>5.8&&x<=6.25)||(G.player.seat?.bench&&Math.abs(x-6.94)<.26))
        }})
      return true
    }}
}
