// Choco-Story, Chichén Itzá · © OpenStreetMap contributors way 474664898.
// Shop use and outline mapped. Regional palapa and retail layout inferred, see cacao receipt.
const id='w474664898',name='Choco-Story',owner=4161,lat=20.68019944,lon=-88.56810479,angle=.79
const H=.36,high=7.32,entry=2.4,round=false
const anchors=[[-5.8,-3.81],[5.66,-3.76],[8.08,-2.25],[9.03,-.03],[7.9,2.2],[5.79,3.75],[-5.66,3.79],[-8.05,2.42],[-8.99,0],[-7.96,-2.32]]
const layout=[['G','Tienda',H,[
  ['Almacén',-5.72,-3.74,3.44,2.62],['Preparación',-2.28,-3.74,4.53,2.62],['Cuarto del personal',2.25,-3.74,3.45,2.62],
  ['Empaque',-8.46,-1.65,2.74,3.55],['Vasijas de cacao',5.7,-1.78,2.75,3.76],
  ['Chocolatería',-5.72,-1.12,11.42,4.88]
],[[0,3.76,2.4,0],[-4,-1.12,1.23,0],[0,-1.12,1.46,0],[4,-1.12,1.23,0],[-5.72,.17,0,1.36]]]]
const stone=['#d7ba95','#c1a279','#d8be9a','#c6a87a']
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
    if(!r||r.length<7||!r.every(p=>anchors.some(([a,b])=>{
      const [u,v]=local(...p)
      return hypot(u-a,v-b)<.82
    })))continue
    if(host||preserved(h)||h.authored||h.lift||h.part||h.profile||h.campusArt||
        h.model||h.edited||h.entryId||h.residence||h.reviewedShell||h.outlets?.length)return
    host={cell,h}
  }
  if(!host)return
  const {h,cell}=host,state={}
  const [dx,dz]=world(0,4.81)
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
    return abs(x)<9.15&&abs(z)<3.85||abs(x)<1.39&&z>3&&z<9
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
    return abs(x)>2.2||z<4||z>11
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri,parent},store,offset){
  if(parent){
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-5.65,5.65,-3.72,3.72],[-7.89,7.89,-2.18,2.18],[-8.24,8.24,-1.64,1.64],[-8.46,8.46,-.98,.98]])
    parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
  }
  const Y=ground(...world(0,4.81)),walk=[]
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
  const cocoa='#542e23', ochre='#d6913d', jade='#16877c'
  const husk=['#765432','#966737','#ac8150','#765331','#c49b64']
  const rim=(a,b,t,u)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t].map((v,j)=>v*(1-u)+(j?0:min(4.65,max(-4.65,v)))*u)
  function vessel(x,z,y,h,r,col){
    const rings=[[0,.68],[.08,.82],[.15,.83],[.22,.87],[.81,.99],[.9,1],[1,.99],[1,.83],[.81,.82]]
    const pt=(i,j)=>P(x+r*cos(i*PI/8)*rings[j][1],y+h*rings[j][0],z+r*sin(i*PI/8)*rings[j][1])
    for(let j=0;j<8;j++)for(let i=0;i<16;i++){
      const b=j===2||j===5?ochre:j===6?cream:j===7?dark:j===3&&i%4===0?jade:col
      panel(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),b)
      if(j===7)tri(P(x,y+h*.8,z),pt(i,8),pt(i+1,8),cocoa)
    }
  }
  const inside=(x,z)=>{
    let yes=false
    for(let j=0;j<anchors.length;j++){
      const [a,b]=anchors[j],[c,d]=anchors[(j+1)%anchors.length]
      if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))yes=!yes
    }
    return yes
  }
  walk.push((x,z)=>inside(x,z)?H:null)
  for(let j=0;j<anchors.length;j++){
    const a=anchors[j],b=anchors[(j+1)%anchors.length],len=hypot(b[0]-a[0],b[1]-a[1])
    const t=Math.atan2(b[1]-a[1],b[0]-a[0]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
    const A=(p,y)=>P(p[0],y,p[1])
    tri(A(a,H),P(0,H,0),A(b,H),stone[1])
    panel(A(a,H),A(b,H),A(b,-1.1),A(a,-1.1),'#977451')
    if(j!==5){
      const glass=j===3||j===4||j===6
      block(x,H+(glass?.46:1.66),z,len+.056,glass?.92:3.32,.176,cream,t)
      if(glass){
        block(x,H+2.99,z,len,.62,.18,cream,t)
        for(let k=0;k<8;k++){
          const [u,v]=rim(a,b,k/8,0)
          block(u,H+1.8,v,.065,1.77,.082,wood,t)
        }
      }
      hit(x,z,len,.176,H,H+3.32,t)
    }
    solidBox(a[0],a[1],.245,.245,H,3.44,wood)
    // Staggered palm courses converge on a short longitudinal ridge.
    const roof=(p,u)=>A(rim(a,b,p,u),H+3.64+3.54*u)
    for(let k=0;k<28;k++){
      const u=k/28-.14,v=(k+1)/28-.14
      panel(roof(0,u),roof(1,u),roof(1,v),roof(0,v),pick(husk))
      panel(roof(0,u),roof(1,u),roof(1,u+.015),roof(0,u+.015),'#735334')
    }
    panel(roof(0,.86),roof(1,.86),roof(1,1),roof(0,1),husk[1])
    for(let i=0;i<len*9;i++){
      const [u,v]=rim(a,b,i/(len*9),-.14)
      block(u,H+3.09,v,.134,.19+rnd()*.361,.126,pick(husk),t)
    }
  }
  hit(0,0,11.34,7.47,-1,H)
  for(let i=-13;i<=13;i++)for(let j=-5;j<=5;j++){
    const x=i*.636,z=j*.663
    if(inside(x+.32*Math.sign(x),z+.34*Math.sign(z)))
      block(x,H+.012,z,.618,.022,.65,pick(['#b77752','#c68359','#ac633f','#cf946c']))
  }
  for(const s of sides){
    const x=s*3.46
    solidBox(x,3.76,4.52,.17,H,.84,cream)
    solidBox(x,3.76,4.52,.17,H+2.64,.69,cream)
    hit(x,3.76,4.52,.16,H,H+2.68)
    for(let j=-3;j<=3;j++)block(x+j*.59,H+1.75,3.76,.058,1.83,.12,wood)
    solidBox(s*1.23,3.76,.178,.31,H,3.38,wood)
    for(let j=0;j<8;j++)block(s*(1.27-j*.09),H+2.29+j*.091,3.76,.23,.16,.35,wood)
  }
  solidBox(0,3.77,2.5,.19,H+2.96,.38,wood)
  for(const [a,b,x,w] of [[-5.72,-2.28,-4,1.23],[-2.28,2.25,0,1.46],[2.25,5.7,4,1.23]])opening(a,b,-1.12,x,w,false,H,cream)
  for(const x of [-2.28,2.25])part(x,-2.44,.17,2.64,H,3.28,cream)
  opening(-3.74,3.74,-5.72,.17,1.36,true,H,cream)
  function counter(x,z,w,d,h){
    solidBox(x,z,w,d,H,h,cocoa)
    block(x,H+h,z,w+.081,.089,d+.064,stone[0])
    for(let j=0;j<w*5;j++)block(x-w/2+.102+j*.2,H+h*.5,z+d/2,.15,h*.82,.037,wood)
  }
  for(const s of sides){
    counter(s*3.48,2.61,3.13,.71,.91)
    for(let i=-5;i<=5;i++)for(let j=0;j<3;j++){
      const x=s*3.48+i*.255,z=2.41+j*.2
      block(x,H+1,z,.223,.091,.16,pick([cocoa,ochre,jade,'#8b3444']))
      block(x,H+1.053,z,.084,.018,.161,cream)
    }
    counter(s*1.92,.02,1.13,.75,.98)
    vessel(s*1.92,.02,H+1.03,.39,.18,clay)
    for(let j=0;j<3;j++){
      block(s*4,H+.44+j*.61,-3.28,2.74,.112,.58,wood)
      for(let i=-3;i<=3;i++)block(s*4+i*.331,H+.681+j*.61,-3.28,.292,.37,.46,s>0?green:pick(stone))
    }
    hit(s*4,-3.28,2.74,.58,H,H+2.12)
  }
  counter(0,-3.13,3.71,.91,.94)
  vessel(1.2,-3.13,H+.993,.29,.21,clay)
  counter(-7.65,-.03,.86,2.37,.87)
  for(let i=0;i<6;i++)block(-7.65,H+.999+i*.15,.25,.54,.144,.43,i%2?ochre:cream)
  // Pair of vessels demonstrates the height difference used to foam a drink.
  counter(7.31,.06,1.36,2.18,.34)
  vessel(7.18,.61,H+.395,.72,.351,clay)
  counter(7.28,-.56,.73,.71,1.37)
  vessel(7.23,-.54,H+1.423,.36,.204,cocoa)
  for(const x of [-4,0,4]){
    block(x,H+3.03,1.31,.052,1.49,.052,dark)
    for(let i=0;i<6;i++)block(x,H+2.43+i*.069,1.31,.46-i*.046,.067,.46-i*.046,i%2?ochre:'#fcd58d')
  }
  stairs(0,0,0,4.81,3.74,2.35,ground(...world(0,4.81))-Y,H,3)
  path([[-1.18,4.81],[1.18,4.81],[1.18,8.36],[-1.18,8.36]])
  for(const x of [-4.31,4.31]){
    const z=4.68,y=ground(...world(x,z))-Y
    solidBox(x,z,1.21,1.03,y,.32,wood)
    for(let i=0;i<14;i++){
      const t=i*2.4,u=cos(t),v=sin(t)
      panel(P(x,y+.23,z),P(x+u*.57,y+.86,z+v*.57),P(x+u,y+.81+rnd()*.61,z+v),P(x+u*.53-v*.24,y+.73,z+v*.53+u*.24),pick(['#62873a','#467938','#387445']))
    }
  }
}
