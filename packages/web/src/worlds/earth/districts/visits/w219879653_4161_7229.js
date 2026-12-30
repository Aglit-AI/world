// Café y Artesanías · © OpenStreetMap contributors w219879653, n7191144991, fountain n4685699337.
// Game interpretation. Brick, arch and macramé study from regional shop reference. See grove receipt.
const id='w219879653',name='Café y Artesanías',owner=4161,lat=20.679976725,lon=-88.5680249,angle=3.5993
const W=7.82,D=5.6,H=.36,entry=2.82,axis=0,round=false,high=4.63
const anchors=[[-W,-D],[W,-D],[W,D],[-W,D]]
const layout=[['G','Café',H,[
 ['Almacén',-W,-D,4.72,3.35],['Cocina',-3.1,-D,6.2,3.35],['Cuarto del personal',3.1,-D,4.72,3.35],
 ['Taller de tejido',-W,-2.25,4.72,4.7],['Barra',-3.1,-2.25,6.2,3.19],
 ['Artesanías',3.1,-2.25,4.72,7.85],['Café',-3.1,.94,6.2,4.66],['Mostrador de tejidos',-W,2.45,4.72,3.15]
],[[0,D,2.82,0],[0,-2.25,1.52,0],[-5.6,-2.25,1.36,0],[5.6,-2.25,1.36,0],[-3.1,.02,0,1.37],[-5.6,2.45,1.37,0]]]]
const stone=['#e8cb9a','#d8b789','#d6ac78','#d5b086']
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
import {pave} from '../pavement.js'

const {hypot,sin,cos,PI,abs,max,min}=Math
const C=cos(angle),S=sin(angle),sides=[-1,1]
const circle=(r,n=40)=>Array.from({length:n},(_,i)=>[r*sin(i*2*PI/n),r*cos(i*2*PI/n)])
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
  const [dx,dz]=world(0,6.76)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,width:entry,length:7,primary:true}
  const plans=layout.map(([code,floorLabel,y,rooms,doors],idx)=>({
    id:code,y,floorLabel,revision:1,building:id,doors,windows:[],footprints:[],furniture:[],features:[],links:[],
    rooms:rooms.map(([name,x,z,w,d],n)=>({name,x,z,w,d,kind:'hall',id:code+n,
      visitRings:[round?circle(4.36):[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]]}))
  }))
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
    if(abs(x)>12||abs(z)>9)return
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
    return hypot(x-12.19,z-7.02)<2.08||abs(x)<W+.2&&abs(z)<D+.15||abs(x)<W+.44&&z>D&&z<D+6.4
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
  const Y=ground(...world(0,6.76)),walk=[]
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
  const red='#974435',turq='#38877c',umber='#68321e'
  deck(0,0,W*2,D*2,H,-1.23,'#c5bfa5')
  for(let j=0;j<24;j++)for(let k=0;k<17;k++)
    block(-W+(j+.5)*W/12,H+.011,-D+(k+.5)*2*D/17,.639,.022,.644,pick(['#69a59a','#92b9a8','#70a693','#629b91']))
  for(const s of sides){
    part(s*(W-.09),0,.18,D*2,H,3.59,red)
    part(s*3.1,-3.925,.17,3.35,H,3.55,cream)
    opening(s<0?-W:3.1,s<0?-3.1:W,-2.25,s*5.6,1.36,false,H,cream)
    const x=s*4.61
    solidBox(x,D-.095,6.42,.19,H,3.58,red)
    block(x,H+3.49,D,.5+6.42,.181,.33,white)
    for(let j=0;j<17;j++){
      const h=1.56+.32*cos(j*PI/4)
      block(x+(j-8)*.128,H+2.63-h/2,D+.082,.117,h,.084,j%2?'#e7c993':'#b6814a')
      for(let k=0;k<5;k++)block(x+(j-8)*.128,H+2.56-k*.215-.13*sin(j*.8),D+.137,.132,.087,.071,k===2?turq:umber)
    }
    block(x,H+2.73,D+.08,2.54,.13,.19,wood)
    for(let j=0;j<9;j++){
      const a=j*PI/18
      block(s*(1.4*cos(a)+.09),H+1.71+1.41*sin(a),D+.039,.34,.314,.32,white)
    }
    block(1.42*s,H+.89,D+.05,.251,1.78,.32,white)
    for(let j=0;j<5;j++){
      block(5.56*s,H+.28+j*.54,-5.14,3.85,.109,.57,wood)
      for(let k=0;k<9;k++)block(5.56*s+(k-4)*.38,H+.47+j*.54,-5.14,.29,.274,.437,s>0?pick(stone):pick(accents))
    }
    hit(5.56*s,-5.14,3.85,.58,H,H+2.78)
  }
  part(0,-D+.09,W*2,.18,H,3.58,red)
  solidBox(0,D-.095,2.82,.192,H+3.014,.568,red)
  block(0,H+3.49,D,3.51,.18,.33,white)
  opening(-3.1,3.1,-2.25,0,1.52,false,H,cream)
  opening(-2.25,2.45,-3.1,.02,1.37,true,H,cream)
  opening(-W,-3.1,2.45,-5.6,1.37,false,H,cream)
  function counter(x,z,w,d){
    solidBox(x,z,w,d,H,.92,umber)
    block(x,H+.954,z,w+.08,.109,d+.065,stone[0])
    for(let j=0;j<w*6;j++)block(x-w/2+.09+j/6,H+.46,z+d/2,.137,.75,.054,wood)
  }
  counter(0,-4.81,5.36,1.07)
  for(let j=0;j<4;j++)block(-1.32+.47*j,H+1.03,-4.81,.35,.051,.434,dark)
  counter(-.58,.52,4.27,.82)
  for(let j=0;j<8;j++){
    block(-2.31+j*.298,H+1.12,.52,.163,.22,.165,j%2?turq:white)
    block(-2.31+j*.298,H+1.235,.52,.129,.009,.129,umber)
  }
  solidBox(1.07,.53,.73,.59,H+1.01,.65,dark)
  for(let j=0;j<3;j++)block(.86+j*.22,H+1.41,.84,.11,.108,.046,stone[j])
  counter(-7.03,.19,.8,3.7)
  for(let i=0;i<22;i++){
    block(-6.87,H+1.61,-1.15+i*.123,.09,1.23,.105,accents[i%5])
    block(-6.805,H+1.19+.187*cos(i*.7),-1.15+i*.123,.071,.088,.121,white)
  }
  counter(-5.51,4.62,3.48,.77)
  for(let j=0;j<6;j++)for(let k=0;k<3;k++)block(-6.89+j*.551,H+1.08+k*.121,4.62,.49,.113,.64,accents[(j+k)%5])
  for(const z of [-.17,2.4,4.45]){
    counter(6.04,z,2.37,.93)
    for(let i=-2;i<=2;i++)for(let j=0;j<5;j++){
      const w=.25+.143*sin(j*.87)
      block(6.04+i*.433,H+1.05+j*.097,z,w,.102,w,j===2?white:accents[i+2],j*.23)
    }
  }
  for(let j=0;j<8;j++)block(0,H+3.39,-4.89+j*1.38,2*W,.225,.217,wood)
  solidBox(0,0,2*W+.78,2*D+.83,H+3.56,.245,white)
  for(let j=0;j<9;j++)block(0,H+3.7365+j*.061,0,2*W+.8-j*.87,.091,2*D+.84-j*.97,j%2?red:clay)
  stairs(0,0,0,6.76,D,2.55,ground(...world(0,6.76))-Y,H,3)
  path([[-1.29,6.76],[1.29,6.76],[1.29,11.23],[-1.29,11.23]])
  path([[1.25,9.32],[12.44,9.32],[12.44,11.23],[1.25,11.23]])
  // Garden basin, positioned at the mapped fountain node.
  const u=12.19,v=7.02,g=ground(...world(u,v))-Y
  for(let j=0;j<36;j++){
    const a=2*PI*j/36,x=u+1.8*cos(a),z=v+1.8*sin(a)
    block(x,g+.21,z,.27,.42,.34,stone[j%4],a)
    block(x,g+.435,z,.34,.064,.354,clay,a)
    hit(x,z,.275,.4,g,g+.46,a)
    const pt=b=>P(u+1.73*cos(b),g+.35,v+1.73*sin(b))
    panel(P(u,g+.35,v),pt(a),pt(a+PI/18),P(u,g+.35,v),aqua)
  }
  for(let j=0;j<8;j++)block(u,g+.45+j*.144,v,.63-j*.052,.155,.63-j*.052,stone[j%4],j*.4)
  for(const x of [-6.84,6.84]){
    const z=7.24,y=ground(...world(x,z))-Y
    solidBox(x,z,1.32,1.32,y,.41,clay)
    for(let i=0;i<19;i++){
      const a=i*2.4,l=.73+rnd()*.66
      const p=(r,t,h)=>P(x+cos(a)*r-sin(a)*t,y+h,z+sin(a)*r+cos(a)*t)
      panel(p(0,0,.37),p(.56,.19,1.15),p(l,0,.91+rnd()),p(.56,-.19,1.15),pick(['#55813c','#3a5d32','#81a03d']))
    }
  }
}
