// Templo de la Serie Inicial · © OpenStreetMap contributors https://www.openstreetmap.org/way/1535023473
// https://www.arquitecturamexicana.mx/obra/chichen-viejo · 5C4 and Yucatán Magazine facade and summit photos
// Sculpture details, circulation and service spaces inferred.
const id='w1535023473',name='Templo de la Serie Inicial',owner=4160,lat=20.67126665,lon=-88.571806625,angle=1.914
const W=8.85,D=8.86,H=2.88,toe=10.86,round=false,high=8.06,entry=4.38,axis=0
const layout=[["B","Subestructura de los Estucos",0.12,[["Sala de los estucos",-3,-4,6,6],["Pasaje sur",3,-2.8,6,2.4],["Depósito",-2.8,2,5.6,2.7]],[[9,-1.6,0,2.4],[3,-1.6,0,2.4],[0,2,1.5,0]]],["P","Templo superior",2.88,[["Pórtico",-5,2.6,10,2.6],["Cámara del dintel",-2.4,-2.2,4.8,4.8],["Aposento norte",-5,-2.2,2.6,4.8],["Cuarto de servicio",2.4,-2.2,2.6,4.8],["Escalera posterior",-6.4,-6.6,9.6,2.1],["Terraza",-8.85,-8.86,17.7,14.1]],[[0,5.24,4.38,0],[0,2.6,1.83,0],[2.4,0.1,0,1.4],[-2.4,0.1,0,1.4],[-6.4,-5.55,0,2.1]]],["T","Cubierta",6.38,[["Descanso",1.6,-6.6,2.3,4.4],["Plataforma de los atlantes",-5,-2.2,10,4.8]],[[1.6,-5.55,0,2.1]]]]
const stone=["#c5b495","#b0947c","#d1c5ad","#a89781","#afa287"]

import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
import {pave} from '../pavement.js'

const {hypot,sin,cos,PI,abs,max,min}=Math
const C=cos(angle),S=sin(angle),sides=[-1,1]
const circle=(r,n=40)=>Array.from({length:n},(_,i)=>[r*sin(i*2*PI/n),r*cos(i*2*PI/n)])
export function apply(data,frame,key,i,j){
  if(i!==owner||j!==7230)return
  const k=frame.span/2288.338860893
  const [X,Z]=frame.position(lat,lon)
  const local=(a,b)=>[((a-X)*C+(b-Z)*S)/k,((b-Z)*C-(a-X)*S)/k]
  const world=(x,z)=>[X+k*(x*C-z*S),Z+k*(x*S+z*C)]
  const [a,b]=world(0,0)
  const part=data.cells.get(Math.floor(a/128)+','+Math.floor(b/128))
  if(!part||part.sites.some(site=>site.id===id))return
  const ring=[world(-W,-D),world(W,-D),world(W,D),world(-W,D)]
  const item={x:a,z:b,rim:[ring],size:4*W*D,lift:0,part:false}
  part.houses.push(item)
  const host={cell:part,h:item}
  const {h,cell}=host,state={}
  const [dx,dz]=world(axis,toe)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,width:entry,length:Math.min(2*W,7),primary:true}
  const plans=layout.map(([code,floorLabel,y,rooms,doors],idx)=>({
    id:code,y,floorLabel,revision:1,building:id,doors,windows:[],footprints:[],furniture:[],features:[],links:[],
    rooms:rooms.map(([name,x,z,w,d],n)=>({name,x,z,w,d,kind:'hall',id:code+n,
      visitRings:[round?circle(4.36):[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]]}))
  }))
  for(const plan of plans){
    const [x,z]=plan.doors[0]
    plan.features.push({kind:'stairs',name:plan.floorLabel,id:id+'-'+plan.id,x,z,
      connectionId:id+'-stairs',to:plans.filter(p=>p!==plan).map(p=>p.id)})
  }
  function mapAt(a,b,y){
    if(!state.ground)return
    const [x,z]=local(a,b),dy=y+state.ground(dx,dz)-state.Y
    if(round&&hypot(x,z)>4.41)return
    for(let q=plans.length-1;q>=0;q--){
      const p=plans[q]
      if(dy<p.y-.39||dy>p.y+3.8)continue
      const r=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(r)return {name,id:p.id,room:r.name,plans,x,z,outline:true,planAngle:angle,obstacles:[]}
    }
  }
  function walkAt(a,b){
    if(!state.offset)return
    const [x,z]=local(a,b)
    if(abs(x)>28||abs(z)>24)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
    let best
    for(const f of state.walk){
      const t=f(x,z,y)
      if(t!=null&&abs(y-t)<1.12&&(best==null||abs(y-t)<abs(y-best)))best=t
    }
    if(best!=null)return state.Y+best
  }
  Object.assign(h,handmade,{name,height:high,shape:'flat',unknown:false,pitched:false,levels:plans.length,
    fittings:null,colour:'#ac9c82',tile:'#b4a892',campusArt:{id,entryId:door.id,door,plans,mapAt,walkAt,
      splitContact:()=>true,wall(){},drawElevation(){return true},blockedAt:()=>false,
      roof(b){if(Array.isArray(b.faces))b.faces.length=0
        return {clipped:true,height:()=>b.base-8,contactBounds:{underside:b.base-8.1,top:b.base-8}}},
      interior(b,{ground}){b.doors.push({...door,y:ground(dx,dz)})}
    }})
  cell.sites.push({...handmade,kind:'monument',id,x:X,z:Z,k,world,local,state,draw})
  const clear=(a,b)=>{
    const [x,z]=local(a,b)
    if(x>8.8&&x<13.33&&abs(z+1.6)<1.18)return true
    if(x>1.71&&x<24&&abs(z-15.64+.29*x)<1.054)return true
    return (abs(x)<9.12&&z>=-9&&z<5.43)||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
  }
  for(const c of data.cells.values())c.houses=c.houses.filter(o=>
    !o.inferred||preserved(o)||o.authored||o.edited||o.campusArt||o.entryId||o.outlets?.length||!clear(o.x,o.z))
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(a,b,...rest)=>clear(a,b)||prior?.call(data.mask,a,b,...rest)
  }
  ;(data.artFootprints??=[]).push(clear)
  // Keep the approach and chase camera clear of inferred vegetation only.
  function keep([a,b,type,meta]){
    if(type==='mapped'||meta?.name||meta?.id)return true
    if(clear(a,b))return false
    const [x,z]=local(a,b)
    const u=axis,v=toe+10,t=max(0,min(1+5/hypot(u,v),(x*u+z*v)/(u*u+v*v)))
    return hypot(x-t*u,z-t*v)>3.35
  }
  // Retain mapped plants. Add native canopy candidates off the circulation routes.
  for(const [x,z] of [[-12,9],[-13,5],[-13,-4],[-10,-10],[-7,-13],[5,-12],[9,-11],[11,5]]){
    const [a,b]=world(x,z),part=data.cells.get(Math.floor(a/128)+','+Math.floor(b/128))
    if(part?.trees&&!part.trees.some(([u,v])=>hypot(u-a,v-b)<2.25*k))part.trees.push([a,b,'garden'])
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri,parent},store,offset){
  if(parent){
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-8.83,8.83,-5.21,8.83]])
    parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
  }
  const Y=ground(...world(axis,toe)),walk=[]
  if(offset)Object.assign(state,{ground,Y,walk,offset})
  let seed=Number(id.slice(1))
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const pick=(a=stone)=>a[Math.floor(rnd()*a.length)]
  const old=['#877968','#a09178','#716b5c','#8f856e','#afa089','#978465']
  const light='#dbceb3',shadow='#665948',joint='#786c59'
  const P=(x,y,z)=>{const [a,b]=world(x,z);return [a,Y+y,b]}
  function block(x,y,z,w,h,d,color,t=0){box(...P(x,y,z),w*k,h,d*k,-angle-t,color)}
  function hit(x,z,w,d,lo,hi,t=0,extra={}){
    if(!store||!offset)return
    const [a,b]=world(x,z)
    store.add(solid(a+offset.x,b+offset.z,w*k/2,d*k/2,-angle-t,Y+lo+offset.y,Y+hi+offset.y,'smooth',{noGrip:true,...extra}))
  }
  function deck(x,z,w,d,h,bottom,color){
    block(x,(bottom+h)/2,z,w,h-bottom,d,color)
    hit(x,z,w,d,bottom,h)
    walk.push((a,b)=>{
      // The stair replaces the terrace surface along its run.
      if(h===H&&a>=-6.4&&a<=1.6&&abs(b+5.55)<=1.05)return null
      return abs(a-x)<=w/2&&abs(b-z)<=d/2?h:null
    })
  }
  function stairs(t,x,z,from,to,w,lo,hi,count,cheeks=0){
    const c=cos(t),s=sin(t),length=from-to
    const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
    const level=v=>lo+(hi-lo)*min(1,max(0,(from-v)/length))
    const slope=(a,b)=>level((b-z)*c-(a-x)*s)
    const mid=(from+to)/2
    hit(...at(0,mid),w,length,lo-.28,hi,t,{stair:true,sampleTop:(a,b)=>Y+offset.y+slope(...local(a-offset.x,b-offset.z))})
    walk.push((a,b)=>{
      const u=(a-x)*c+(b-z)*s,v=(b-z)*c-(a-x)*s
      return abs(u)<=w/2&&v<=from&&v>=to?level(v):null
    })
    for(let i=0;i<count;i++){
      const run=length/count,v=from-(i+.5)*run,y=lo+(hi-lo)*(i+1)/count
      const [a,b]=at(0,v)
      block(a,(lo+y)/2-.15,b,w,y-lo+.3,run+.006,pick(),t)
      const [u,r]=at(0,v+run*.44)
      block(u,y-.048,r,w+.02,.078,.075,light,t)
      if(cheeks)for(const sign of sides){
        const [cx,cz]=at(sign*(w+cheeks)/2,v)
        block(cx,(lo+y)/2,cz,cheeks,y-lo+.55,run+.015,pick(old),t)
      }
    }
  }
  function courses(x,z,w,d,lo,hi,rows,wear=0){
    for(let f=0;f<4;f++){
      const t=f*PI/2,c=cos(t),s=sin(t),len=f%2?d:w,b=(f%2?w:d)/2
      for(let j=0;j<rows;j++){
        const rh=(hi-lo)/rows
        let u=-len/2
        while(u<len/2-.02){
          let end=min(len/2,u+.37+rnd()*.86)
          if(len/2-end<.23)end=len/2
          const p=(end+u)/2,v=b+.016+rnd()*.03
          if(rnd()>=wear)block(x+c*p-s*v,lo+rh*(j+.5),z+s*p+c*v,end-u-.015,rh-.019,.097,pick(rnd()<.21?old:stone),t)
          u=end
        }
      }
    }
  }
  function path(points){
    pave(points.map(p=>{const [x,z]=world(...p);return [x,ground(x,z)+.042,z]}),.042,'#c3b294',ground,tri,0,2.3)
  }
  // Faceted limestone drums with independent chipped rims and bedding joints.
  function drum(x,z,y,r,h,n){
    const count=12
    for(let j=0;j<n;j++){
      const base=y+h*j/n,top=y+h*(j+1)/n-.012,rad=r*(.95+rnd()*.08)
      const edge=(i,v)=>P(x+rad*cos(i*PI/6),v,z+rad*sin(i*PI/6))
      const color=pick(j%3===2?old:stone)
      for(let i=0;i<count;i++){
        quad(edge(i,base),edge(i,top),edge(i+1,top),edge(i+1,base),i%5?color:pick())
        tri(P(x,top,z),edge(i+1,top),edge(i,top),color)
      }
    }
    hit(x,z,r*1.78,r*1.78,y,y+h)
  }
  function rubble(x,z,w,d,y,h){
    block(x,y+h/2,z,w,h,d,joint)
    hit(x,z,w,d,y,y+h)
    courses(x,z,w,d,y,y+h,Math.ceil(h/.27),.06)
    const n=Math.ceil(max(w,d)/.34)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n-.5
      block(x+(w>d?w*t:0),y+h,z+(w>d?0:d*t),min(w,.36),.05+rnd()*.17,min(d,.36),pick(old),rnd()*.32)
    }
  }
  // Ashlar walls split at each actual opening. Segment over the doorway
  // starts above the standing capsule on both the mesh and collision side.
  function wall(x,z,w,d,lo,hi,face=stone){
    if(w<.02||d<.02)return
    block(x,(lo+hi)/2,z,w,hi-lo,d,pick(face))
    hit(x,z,w,d,lo,hi)
    const n=Math.ceil(max(w,d)/.87),m=Math.ceil((hi-lo)/.37)
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const u=(i+.5)/n-.5,dy=(hi-lo)/m
      block(x+(w>d?u*w:0),lo+(j+.5)*dy,z+(w>d?0:u*d),w>d?w/n-.013:w+.035,dy-.015,w>d?d+.035:d/n-.013,pick(face))
    }
  }
  function row(a,b,z,doors,side=false,thick=.54,top=3.36){
    const part=(from,to,y)=>side?wall(z,(from+to)/2,thick,to-from,y,H+top):wall((from+to)/2,z,to-from,thick,y,H+top)
    for(const [x,w] of doors){
      part(a,x-w/2,H);part(x-w/2,x+w/2,H+2.37);a=x+w/2
    }
    part(a,b,H)
  }
  function finish(x,z,w,d){
    const n=Math.ceil(w/1.3),m=Math.ceil(d/1.1)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)
      block(x+w*((i+.5)/n-.5),H+.011,z+d*((j+.5)/m-.5),w/n-.016,.026,d/m-.015,pick(['#b19c80','#bba98a','#b9a489','#b5a184']))
  }
  // Two terraces, cut away around the earlier stucco chamber and its side passage.
  deck(0,-1.81,17.7,14.1,.12,-2,joint)
  for(const [x,z,w,d] of [[-5.925,-1.81,5.85,14.1],[0,-6.43,6,4.86],[5.925,-5.83,5.85,6.06],[5.925,2.42,5.85,5.64],[0,4.97,6,.54]]){
    block(x,1.38,z,w,2.52,d,joint)
    hit(x,z,w,d,.12,2.64)
    courses(x,z,w,d,.12,2.64,7,.025)
  }
  for(const s of sides){
    wall(s*1.86,2,2.22,.34,.12,2.59)
    for(let r=0;r<8;r++)for(let j=0;j<5;j++){
      const a=s*(.28+j*.47)
      block(a,.49+r*.246,-3.87,.45,.239,.13,pick(['#c6a17b','#caa782','#b79876']))
      if((r+j)%3===0)block(a,.49+r*.246,-3.789,.146,.136,.045,pick(['#993927','#70583b','#487579']))
    }
  }
  deck(0,-1.81,17.7,14.1,H,2.59,pick())
  for(const s of sides){
    block(s*5.67,2.26,5.26,6.34,.183,.39,light)
    block(s*5.67,2.58,5.31,6.34,.239,.48,pick())
    block(s*5.67,2.78,5.28,6.34,.12,.52,joint)
    rubble(s*5.32,-7.95,4.74,1.14,H,.66)
    for(let j=0;j<12;j++)block(s*(3.32+j*.352),H+.83,-7.95+rnd()-.5,.43,.19,.33,pick(old),rnd())
  }
  finish(0,-1.81,17.7,14.1)
  stairs(0,0,0,toe,5.24,4.38,0,H,13,.43)
  path([[-2.32,toe],[2.32,toe],[2.25,19.7],[-2.09,19.7]])
  const approach=ground(...world(11.52,-1.6))-Y
  stairs(-PI/2,0,-1.6,11.52,8.85,2.32,approach,.12,6)
  path([[11.52,-2.78],[13.4,-2.8],[13.4,-.38],[11.52,-.38]])
  path([[1.72,16.32],[1.72,14.03],[24,7.69],[24,9.77]])
  // Fragmentary reclining stone figure beside the lower tread.
  rubble(1.56,11.54,1.71,.88,.02,.27)
  for(let j=0;j<9;j++){
    const x=.89+.166*j,h=.19+.29*Math.pow((j-4)/4,2)
    block(x,.31+h/2,11.53,.184,h,.48,pick(old))
  }
  block(2.19,.91,11.54,.35,.35,.33,pick())
  block(1.46,.63,11.54,.52,.1,.5,pick())
  hit(1.58,11.54,1.71,.86,.27,1.04)
  row(-5,5,2.6,[[0,1.83]],false,.65,3.22)
  row(-5,5,-2.2,[],false,.52,3.22)
  for(const s of sides){
    row(-2.2,2.6,5*s,[],true,.49,3.22)
    row(-2.2,2.6,2.4*s,[[.1,1.4]],true,.42,3.22)
    rubble(s*3.69,-1.41,1.91,.68,H,.48)
    wall(s*1.44,3.42,.56,.89,H,H+2.85)
    block(s*1.44,H+2.96,3.42,.81,.212,1.02,light)
    block(s*3.83,H+1.41,2.973,.28,2.82,.35,pick(old))
    hit(s*3.83,2.973,.28,.35,H,H+2.82)
  }
  // Weathered stone table and decorative blocks. The shallow carved patterns
  // evoke the surviving block reliefs, without assigning a text to this room.
  for(const s of sides)wall(.592*s,-1.39,.3,.61,H,H+.56)
  wall(0,-1.39,1.92,.84,H+.56,H+.737)
  for(let i=0;i<7;i++)for(let j=0;j<3;j++){
    const x=(i-3)*.496,y=H+1.32+j*.482
    block(x,y,-1.881,.48,.467,.092,pick(old))
    for(let n=0;n<13;n++){
      const a=n*.483+i*.6,r=.145+.024*sin(n*j)
      block(x+r*cos(a),y+r*sin(a),-1.821,.078,.065,.062,pick(),a)
    }
    for(const s of sides)block(x+s*.056,y+.021,-1.817,.063,.078,.071,shadow)
    block(x,y-.061,-1.805,.143,.046,.056,pick())
  }
  // Long Count in descending place values. Raised dots and bars.
  block(0,H+2.614,2.977,2.717,.424,.31,'#8c7962')
  ;[10,2,9,1,9].forEach((q,i)=>{
    const x=(i-2)*.504
    block(x,H+2.615,3.145,.476,.367,.046,pick())
    for(let j=0;j<Math.floor(q/5);j++)block(x,H+2.5+j*.062,3.188,.324,.045,.062,shadow)
    for(let j=0;j<q%5;j++)block(x+(j-(q%5-1)/2)*.08,H+2.684,3.19,.064,.064,.058,shadow,.45)
  })
  deck(0,.2,10.47,5.33,6.38,6.08,pick())
  stairs(PI/2,0,-5.55,6.4,-1.6,2.1,H,6.38,18,.16)
  deck(2.75,-4.48,2.3,4.24,6.38,H,joint)
  courses(2.75,-4.48,2.3,4.24,H,6.38,10)
  // Two weathered carved load bearers above the entrance.
  for(const s of sides){
    const x=s*.76
    for(let j=0;j<10;j++){
      const w=[.68,.59,.61,.7,.71,.55,.63,.48,.56,.76][j]
      block(x,6.464+j*.162,2.19,w,.16,.52,pick(old),rnd()*.05)
    }
    for(const t of sides){
      block(x+.295*t,7.422,2.39,.14,.423,.205,pick())
      block(x+.116*t,7.67,2.477,.086,.059,.04,shadow)
    }
    block(x,7.6,2.498,.081,.135,.079,light)
    hit(x,2.19,.69,.54,6.38,8)
  }
}
