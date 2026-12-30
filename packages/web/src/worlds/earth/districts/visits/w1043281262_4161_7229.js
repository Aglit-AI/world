// © OpenStreetMap contributors way 1043281262. Hotel gallery references in ban/review.md.
// Hospitality program inferred. Preserve three levels of original in-game shell.
const id='w1043281262',name='El Gran Maya · Salón del Jardín',owner=4161,lat=20.678938575,lon=-88.567361525,angle=1.7079
const W=20.42,D=9.68,H=.48,rise=3.51,entry=3,axis=0,round=false,high=14.31,F=5.4,R=-4.55
const anchors=[[-W,-D],[W,-D],[W,D],[-W,D]]
const stone=['#c9ab91','#d8b68b','#dfbf96','#e1c49c']
const bays=[-16.336,-8.168,0,8.168,16.336]
const flights=[-10.2,10.2]
const layout=[0,1,2].map(f=>{
  const rooms=[],doors=[[0,D,3,0]]
  for(const [i,x] of bays.entries()){
    const n=100*f+i+1
    const titles=['Comedor privado','Sala de desayunos','Salón del Jardín','Café','Comedor del patio']
    const left=['Baños','Despensa','Cocina','Barra','Vestuario']
    const right=['Guardarropa','Lavado','Cámara fría','Ropería','Oficina']
    rooms.push([f?'Suite '+n:titles[i],x-4.084,R,8.168,F-R],
      [f?'Baño '+n:left[i],x-4.084,-D,4.084,R+D],[f?'Vestidor '+n:right[i],x,-D,4.084,R+D])
    doors.push([x,F,2.7,0],[x-2,R,1.52,0],[x+2,R,1.52,0])
    if(!f&&i)doors.push([x-4.084,.54,0,2.1])
  }
  for(const [j,c] of flights.entries())if(f===j||f===j+1)rooms.push(['Escalera '+(j+1),c-3.2,7.64,6.4,2.04])
  rooms.push(['Corredor',-W,F,2*W,D-F])
  return [f?String(f):'G',['Planta baja','Primer piso','Segundo piso'][f],H+rise*f,rooms,doors]
})
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
import {pave} from '../pavement.js'

const {hypot,sin,cos,PI,abs,max,min}=Math
const C=cos(angle),S=sin(angle),sides=[-1,1]
const circle=(r,n=40)=>Array.from({length:n},(_,i)=>[r*sin(i*2*PI/n),r*cos(i*2*PI/n)])
// Approach branches to Casa de las Palmas and mapped footpath 53307260.
const gardenPaths=[[[0,10.98],[0,16.6],[-8,18.8],[-12.45,25.73]],[[0,16.6],[12,16.6],[23,16.6],[30,16.3],[38.36,14.89]],[[0,16.6],[0,18.58]]]
export function apply(data,frame,key,i,j){
  if(i!==owner||j!==7229)return
  const k=frame.span/2288.338860893
  const [X,Z]=frame.position(lat,lon)
  const local=(a,b)=>[((a-X)*C+(b-Z)*S)/k,((b-Z)*C-(a-X)*S)/k]
  const world=(x,z)=>[X+k*(x*C-z*S),Z+k*(x*S+z*C)]
  let host
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(!r||r.length!==4||!r.every(p=>anchors.some(([a,b])=>{
      const [u,v]=local(...p)
      return hypot(u-a,v-b)<.82
    })))continue
    if(host||preserved(h)||h.authored||h.lift||h.part||h.profile||h.campusArt||
        h.model||h.edited||h.entryId||h.residence||h.reviewedShell||h.outlets?.length)return
    host={cell,h}
  }
  if(!host)return
  const {h,cell}=host,state={}
  const [dx,dz]=world(0,D+1.31)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,width:entry,length:7,primary:true}
  const plans=layout.map(([code,floorLabel,y,rooms,doors],idx)=>({
    id:code,y,floorLabel,revision:1,building:id,doors,windows:[],footprints:[],furniture:[],features:[],links:[],
    rooms:rooms.map(([name,x,z,w,d],n)=>({name,x,z,w,d,kind:'hall',id:code+n,
      visitRings:[round?circle(4.36):[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]]}))
  }))
  for(const [j,c] of flights.entries())for(const f of [j,j+1]){
    plans[f].features.push({kind:'stairs',name:'Escalera '+(j+1),id:id+'-'+j+'-'+f,x:c,z:8.66,
      connectionId:id+'-stairs-'+j,to:[plans[f===j?j+1:j].id]})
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
    if(abs(x)>22||abs(z)>13)return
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
    for(const path of gardenPaths)for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i],u=c-a,v=d-b
      const q=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
      if(hypot(x-a-q*u,z-b-q*v)<1.04)return true
    }
    return abs(x)<W+.2&&abs(z)<D+.15||abs(x)<W+.44&&z>D&&z<D+6.4
  }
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
    return abs(abs(x)-abs(axis))>2.27||z<D||z>17
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri,parent},store,offset){
  if(parent){
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-W+.02,W-.02,-D+.02,D-.02]])
    parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
  }
  const Y=ground(...world(0,D+1.31)),walk=[]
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
    walk.push((a,b)=>abs(a-x)<=w/2&&abs(b-z)<=d/2?h:null)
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
  function path(points){
    pave(points.map(p=>{const [x,z]=world(...p);return [x,ground(x,z)+.042,z]}),.042,'#c3b294',ground,tri,0,2.3)
  }
  const clay='#b65532',rose='#b75a44',peach='#dd8d68',cream='#ffe3b2',tile='#aa513a',white='#fff4d9',wood='#663621',dark='#402820',green='#226859',aqua='#2bb7be'
  const accents=[green,'#bc422f','#174f73','#cd8325','#6b3858']
  const panel=(a,b,c,d,col)=>{quad(a,b,c,d,col);quad(d,c,b,a,col)}
  function solidBox(x,z,w,d,y,h,col){
    block(x,y+h/2,z,w,h,d,col)
    hit(x,z,w,d,y,y+h)
  }
  function part(x,z,w,d,y=H,h=3.28,col=peach){
    solidBox(x,z,w,d,y,h,col)
    block(x,y+.122,z,w+.021,.243,d+.021,rose)
  }
  function opening(a,b,line,c,w,vertical=false,y=H,col=peach){
    const piece=(u,v,h,k)=>{if(v-u>.01)part(vertical?line:(u+v)/2,vertical?(u+v)/2:line,vertical?.18:v-u,vertical?v-u:.18,y+h,k,col)}
    piece(a,c-w/2,0,3.28);piece(c+w/2,b,0,3.28);piece(c-w/2,c+w/2,2.42,.86)
    for(const s of sides)block(vertical?line:c+s*w/2,y+1.2,vertical?c+s*w/2:line,vertical?.255:.085,2.4,vertical?.085:.255,wood)
  }
  const milk='#fff2d6',honey='#dca149',walnut='#543124',jade='#296c61',coral='#ba5033'
  const rect=(x,z,w,d,y,h,col)=>solidBox(x,z,w,d,y,h,col)
  function rack(x,z,w,y,shade){
    for(let j=0;j<4;j++){
      block(x,y+.31+j*.49,z,w,.083,.53,walnut)
      const count=Math.floor(w/.54)
      for(let m=0;m<count;m++){
        const u=x+(m-(count-1)/2)*.536
        for(let k=0;k<2+(j+m)%2;k++)
          block(u,y+.413+j*.49+k*.107,z,.472,.099,.432,k===1?shade:milk)
      }
    }
    for(const t of sides)block(x+t*(w/2-.04),y+1,z,.084,2,.53,walnut)
    hit(x,z,w,.53,y,y+2.02)
  }
  function lantern(x,z,y){
    block(x,y+2.92,z,.042,.73,.042,walnut)
    for(let j=0;j<6;j++){
      const d=.41-j*.037
      block(x,y+2.49+j*.062,z,d,.062,d,j%2?'#ffd383':honey,j*.1)
    }
  }
  function windowPair(x,z,w,y){
    const b=(w-1.62)/2
    for(const s of sides){
      part(x+s*(.81+b/2),z,b,.17,y,3.28,milk)
      block(x+s*.79,y+1.61,z,.083,1.41,.27,walnut)
      for(let j=0;j<12;j++)block(x+s*1.075,y+1.045+j*.103,z+.12,.48,.087,.093,j%3?wood:walnut)
    }
    rect(x,z,1.62,.17,y,.96,cream)
    rect(x,z,1.62,.17,y+2.31,.97,cream)
    block(x,y+.981,z,1.91,.109,.35,walnut)
    for(let i=-3;i<=3;i++)block(x+i*.202,y+1.62,z,.046,1.34,.086,wood)
    hit(x,z,1.62,.15,y,y+2.31)
  }
  function floorFinish(y,tone){
    const n=Math.ceil(W*3),m=Math.ceil(D*3)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const x=-W+(i+.5)*2*W/n,z=-D+(j+.5)*2*D/m
      block(x,y+.009,z,2*W/n-.017,.021,2*D/m-.017,pick(tone))
      if(!(i%2||j%2))block(x,y+.023,z,.089,.012,.089,jade,PI/4)
    }
  }
  function palms(x,z){
    const g=ground(...world(x,z))-Y
    rect(x,z,1.38,1.44,g,.34,stone[0])
    const h=5.25+rnd()*2.9
    for(let j=0;j<17;j++)block(x,g+(j+.5)*h/17,z,.328,h/17+.017,.357,j%2?'#a66942':'#835239',j*.73)
    for(let i=0;i<12;i++){
      const a=i*2.4,l=1.76+rnd()*1.54
      const p=(u,v)=>P(x+cos(a)*l*u-sin(a)*v,g+h+u*(3.17-3.68*u)+v*.44,z+sin(a)*l*u+cos(a)*v)
      for(let j=0;j<6;j++)for(const t of sides){
        const u=j/6,v=(j+1)/6
        panel(p(u,0),p(v,0),p(v,.26*t*sin(v*PI)),p(u,.26*t*sin(u*PI)),pick(['#355c2d','#427530','#629335']))
      }
    }
  }
  // A paired colonnade and radial stone trim frame the west gallery.
  function arch(x,z,y,w){
    for(const s of sides){
      solidBox(x+s*(w/2+.135),z,.27,.35,y,2.16,clay)
      block(x+s*(w/2+.135),y+2.13,z,.44,.16,.48,cream)
    }
    for(let j=0;j<13;j++){
      const p=(a,r,v)=>P(x+(w/2+r)*cos(a),y+2.15+(.83+r)*sin(a),z+v)
      const a=PI*j/13,b=PI*(j+.97)/13,c=j===6?honey:j%2?peach:rose
      for(const v of [-.19,.19])panel(p(a,0,v),p(b,0,v),p(b,.25,v),p(a,.25,v),c)
      panel(p(a,0,-.19),p(b,0,-.19),p(b,0,.19),p(a,0,.19),c)
    }
  }
  function setting(x,z,y,col){
    solidBox(x,z,.37,.44,y,.78,wood)
    solidBox(x,z,1.52,1.38,y+.78,.09,col)
    for(const s of sides){
      block(x+.44*s,y+.89,z,.39,.04,.39,cream,PI/4)
      block(x+.44*s,y+.93,z,.19,.043,.15,honey)
      block(x+.58*s,y+.74,z+.56,.39,.36,.048,rose,.5*s)
      solidBox(x+s*1.1,z,.5,.57,y,.48,wood)
      solidBox(x+s*1.37,z,.072,.58,y+.48,.63,walnut)
      block(x+s*1.1,y+.492,z,.53,.067,.57,honey)
      for(let i=-1;i<=1;i++)block(x+s*1.37,y+.86,z+i*.19,.1,.056,.12,clay)
    }
  }
  function suite(x,y,i){
    const accent=accents[i]
    for(const s of sides){
      const u=x+s*2.35
      solidBox(u,-1.81,1.83,2.51,y,.57,milk)
      block(u,y+.59,-1.04,1.87,.079,.78,accent)
      block(u,y+.72,-2.71,1.4,.23,.51,white)
      solidBox(u,-3.14,2.01,.13,y,1.27,walnut)
      for(const t of sides)block(u+t*.94,y+1.51,-3.16,.071,3,.077,wood)
      for(let j=0;j<6;j++)block(u-.9+j*.36,y+2.84,-3.11,.31,.18,.27,cream)
    }
    solidBox(x+2.87,2.27,1.77,.71,y,.8,walnut)
    block(x+2.87,y+.87,2.27,1.85,.065,.79,cream)
  }
  for(const [f,[,,y]] of layout.entries()){
    deck(0,-1.02,2*W,2*D-2.04,y,f?y-.23:-1.8,clay)
    const cuts=flights.filter((_,j)=>f===j||f===j+1)
    let a=-W
    for(const b of [...cuts.map(c=>c-3.2),W]){
      deck((a+b)/2,8.66,b-a,2.04,y,f?y-.23:-1.8,stone[1])
      a=b+6.4
    }
    for(let i=-20;i<=20;i++)for(let j=-9;j<=6;j++){
      const x=i*.99,z=j*1.069+.59
      block(x,y+.01,z,.976,.024,1.053,pick(f?['#b46e56','#c27b59','#bf7054']:['#a4543a','#a64d35','#964632']))
      if(!(i%2||j%2))block(x,y+.027,z,.12,.012,.12,cream,PI/4)
    }
    part(0,-D+.09,2*W,.18,y,3.28,milk)
    for(const s of sides)part(s*(W-.09),(F-D)/2,.18,D+F,y,3.28,milk)
    for(const [i,x] of bays.entries()){
      if(i){
        if(f)part(x-4.084,(F-D)/2,.18,D+F,y,3.28,milk)
        else opening(-D,F,x-4.084,.54,2.1,true,y,milk)
      }
      part(x,(R-D)/2,.17,D+R,y,3.28,cream)
      opening(x-4.084,x,R,x-2,1.52,false,y,milk)
      opening(x,x+4.084,R,x+2,1.52,false,y,milk)
      for(const s of sides)windowPair(x+s*2.717,F,2.734,y)
      solidBox(x,F,2.7,.18,y+2.41,.87,milk)
      arch(x,F+.12,y,2.7)
      lantern(x,3.35,y)
      for(let j=0;j<7;j++)block(x,y+3.18,-4.13+1.48*j,8.17,.19,.163,walnut)
      if(f)suite(x,y,i)
      else for(const s of sides)for(const z of [-2.1,2.81])setting(x+s*2.28,z,y,i===3?jade:rose)
      if(f||i===0||i===4){
        solidBox(x-2,-8.93,3.39,.77,y,.92,stone[1])
        block(x-2,y+.96,-8.89,1.23,.097,.54,white)
        block(x-2,y+1.79,-9.47,1.54,1.19,.077,'#8dbaba')
        for(let j=0;j<10;j++)block(x-3.8+j*.39,y+1.07,-9.44,.37,.16,.09,j%3?aqua:jade)
      }else{
        solidBox(x-2,-8.87,3.41,.94,y,.94,wood)
        block(x-2,y+.96,-8.87,3.48,.08,1,cream)
        for(let j=0;j<4;j++)block(x-3+j*.69,y+1.15,-8.87,.43,.28,.43,j%2?walnut:clay)
      }
      rack(x+2,-9.13,3.51,y,accents[i])
    }
    for(let j=-5;j<=5;j++){
      const x=j*4.02
      if(abs(x)>2&&!cuts.some(c=>abs(x-c)<3.37))solidBox(x,9.41,.22,.25,y,3.28,wood)
      block(x,y+3.15,8.59,.18,.21,2.76,walnut)
    }
    block(0,y+3.13,9.45,2*W,.27,.29,walnut)
    if(f){
      solidBox(0,9.625,2*W,.11,y,.96,wood)
      for(let j=-48;j<=48;j++)block(j*.42,y+.5,9.54,.07,.95,.11,honey)
      for(const s of sides)solidBox(s*(W-.09),7.56,.18,4.23,y,1,wood)
    }
  }
  for(const [j,c] of flights.entries()){
    const y=H+rise*j
    stairs(PI/2,c,8.66,3.2,-3.2,1.97,y,y+rise,20)
    for(const z of [7.67,9.61])for(let k=0;k<=20;k++){
      const x=c-3.2+k*.32
      solidBox(x,z,.064,.074,y+rise*k/20,.96,wood)
      block(x,y+.96+rise*k/20,z,.336,.088,.104,walnut)
    }
    // The top landing is accessed from the gallery, with a guard along the opening.
    for(const z of [7.67,9.61])solidBox(c,z,6.4,.073,y+rise,.94,walnut)
    solidBox(c-3.17,8.66,.073,2,y+rise,.94,walnut)
  }
  const eave=H+3*rise
  solidBox(0,0,W*2+.48,D*2+.35,eave-.23,.23,walnut)
  for(let j=0;j<28;j++)block(0,eave+j*.11,0,42.1-j*.66,.137,20.6-j*.69,pick(['#af8753','#976f48','#a68157']))
  for(const s of sides){
    for(let j=-96;j<=96;j++)block(j*.217,eave-.09,s*10.28,.217,.26+.45*rnd(),.14,pick(stone))
    for(const x of [5.4,17.2])palms(s*x,13.41)
  }
  stairs(0,0,0,D+1.31,D,3,0,H,3)
  // Split long stretches for terrain sampling and keep lanterns outside the tread.
  for(const pts of gardenPaths)for(let j=1;j<pts.length;j++){
    const [a,b]=pts[j-1],[c,d]=pts[j],len=hypot(c-a,d-b)
    const point=(q,v)=>[a+((c-a)*q-(d-b)*v)/len,b+((d-b)*q+(c-a)*v)/len]
    const n=Math.ceil(len/2.8)
    for(let i=0;i<n;i++){
      const left=i*len/n-(i?0:.16),right=(i+1)*len/n
      path([point(left,-.94),point(right,-.94),point(right,.94),point(left,.94)])
    }
    if(len>5.4){
      const [x,z]=point(len*.51,j%2?1.39:-1.39)
      const g=ground(...world(x,z))-Y
      solidBox(x,z,.233,.233,g,.69,wood)
      block(x,g+.784,z,.246,.227,.246,'#ffd582')
      block(x,g+.942,z,.338,.098,.338,wood)
      block(x,g+1.018,z,.211,.067,.211,wood)
      for(let i=0;i<11;i++){
        const t=i*2.4,u=cos(t),v=sin(t)
        const p=(r,w,h)=>P(x+u*r-v*w,g+h,z+v*r+u*w)
        panel(p(0,0,.03),p(.22,-.086,.36),p(.414,0,.396+rnd()*.27),p(.22,.086,.36),pick(['#448137','#739633','#387742']))
      }
    }
  }
}
