// © OpenStreetMap contributors w1043279339 by trail w413209135, outside the hotel.
// Nearby porch and finishes from Hacienda Chichen room gallery. Use and plan inferred.
const id='w1043279339',name='Casa del Sendero',owner=4161,lat=20.675676975,lon=-88.57002665,angle=1.6002
const W=6.63,D=2.386,H=.39,entry=2.1,axis=0,round=false,high=4.99
const anchors=[[-W,-D],[W,-D],[W,D],[-W,D]]
const stone=['#c9ab91','#d8b68b','#dfbf96','#e1c49c']
const layout=[["G", "Casa del Sendero", 0.39, [["Sala de semillas", -2.28, -2.386, 4.56, 3.69], ["Cuarto del cuidador", -6.63, -2.386, 4.35, 3.69], ["Taller de campo", 2.28, -2.386, 2.25, 3.69], ["Aseo", 4.53, -2.386, 2.1, 3.69], ["Pórtico", -6.63, 1.304, 13.26, 1.082]], [[0, 1.304, 2.1, 0], [-2.28, -0.29, 0, 1.51], [2.28, -0.29, 0, 1.51], [4.53, -0.29, 0, 1.51]]]]
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
import {pave} from '../pavement.js'

const {hypot,sin,cos,PI,abs,max,min}=Math
const C=cos(angle),S=sin(angle),sides=[-1,1]
const circle=(r,n=40)=>Array.from({length:n},(_,i)=>[r*sin(i*2*PI/n),r*cos(i*2*PI/n)])
// Join the south end of the garden trail at n4145504914.
const gardenPaths=[[[0,3.68],[0,6.3],[6.9,6.72],[10.22,4.95],[16.62,1.6]]]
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
      block(a,(lo+y)/2-.15,b,w,y-lo+.3,run,pick(),t)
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

  const gold='#dfa440',soil='#965936'
  deck(0,0,W*2,D*2,H,-1.34,stone[1])
  floorFinish(H,['#b96a42','#ac5731','#be7549','#9f5233'])
  part(0,-D+.08,W*2,.16,H,3.28,milk)
  for(const s of sides){
    part(s*(W-.08),-.54,.16,3.69,H,3.28,gold)
    opening(-D,1.304,s*2.28,-.29,1.51,true,H,cream)
    windowPair(s*3.84,1.304,5.58,H)
    for(const x of [1.52,6.51])solidBox(s*x,D-.12,.19,.21,H,3.28,walnut)
    for(let j=0;j<6;j++)block(s*(1.07+j*.22),H+1.58,1.417,.205,2.98,.05,gold)
    lantern(s*1.41,.7,H)
  }
  opening(-D,1.304,4.53,-.29,1.51,true,H,cream)
  solidBox(0,1.304,2.1,.18,H+2.51,.77,gold)
  // Exhibition rack, paired trays of seed and leaf shapes.
  solidBox(0,-1.82,3.46,.71,H,.87,wood)
  for(let j=-2;j<=2;j++){
    const x=j*.64
    block(x,H+.91,-1.82,.59,.088,.62,honey)
    block(x,H+1.93,-2.27,.57,1.22,.054,cream)
    for(let k=0;k<7;k++){
      const a=k*2.4
      block(x+cos(a)*.18,H+1,-1.82+sin(a)*.18,.079,.071,.128,pick([soil,green,clay]),a)
      block(x+sin(a)*.11,H+1.53+k*.13,-2.22,.164,.078,.048,pick([green,jade,honey]),a)
    }
  }
  solidBox(-5.13,-1.62,2.35,1.16,H,.47,milk)
  block(-5.13,H+.5,-1.62,2.34,.06,1.19,white)
  block(-5.88,H+.64,-1.62,.56,.24,.84,cream)
  for(let i=0;i<6;i++)block(-4.67+i*.1,H+.55,-1.62,.099,.04,1.18,i%2?jade:rose)
  rack(3.38,-1.98,1.72,H,green)
  solidBox(5.55,-1.9,1.51,.6,H,.84,milk)
  block(5.55,H+1.57,-2.265,.89,.92,.075,'#83bbb5')
  for(let i=0;i<7;i++)block(4.77+i*.25,H+1,-2.245,.23,.133,.08,i%2?jade:aqua)
  // Suspended woven porch hammock, open clear line behind the center columns.
  for(let j=0;j<34;j++){
    const u=j/33,x=-6.47+4.91*u,y=H+1.68-4.39*u*(1-u)
    block(x,y,2.16,.167,.079,.072+.49*sin(PI*u),j%5?jade:honey)
  }
  hit(-4.01,2.16,4.89,.59,H+.31,H+1.64)
  for(let j=-9;j<=9;j++)block(j*.73,H+3.21,0,.144,.134,5.46,wood)
  solidBox(0,0,W*2+.74,5.39,H+3.28,.16,cream)
  for(let j=0;j<16;j++)block(0,H+3.49+j*.066,0,W*2+.89,.093,5.77-j*.35,j%2?clay:soil)
  for(const s of sides)palms(s*5.5,4.46)
  stairs(0,0,0,D+1.31,D,2.16,0,H,3)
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
