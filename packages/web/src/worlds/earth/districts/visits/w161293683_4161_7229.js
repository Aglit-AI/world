import {PlaneGeometry,MeshStandardMaterial,Mesh,DoubleSide} from 'three'
// © OpenStreetMap contributors way 161293683. Hotel gallery egm refs 2/6/16/20.
// Name, assignment, two-storey arrangement and private spaces inferred.
const id='w161293683',name='El Gran Maya · Casa de la Lagunita',owner=4161,lat=20.6789103,lon=-88.566026875,angle=1.14
const W=8.14,D=5.08,axis=-W/2,H=.44,rise=3.49,entry=2.02,round=false,high=10.67,F=D-1.74,R=-D+2.15
const anchors=[[-W,-D],[W,-D],[W,D],[-W,D]]
const layout=[0,1].map(f=>{
  const rooms=[],doors=[[-.05,D+1.06,6.21,0]]
  for(const s of [-1,1]){
    const x=s*W/2,k=' '+(10*(f+1)+(s<0?1:2))
    rooms.push(['Baño'+k,x-W/2,-D,W/2+.21,R+D],['Ropería'+k,x+.21,-D,W/2-.21,R+D],['Dormitorio'+k,x-W/2,R,W,F-R])
    doors.push([x,F,1.68,0],[x-1.34,R,1.34,0],[x+1.52,R,1.32,0])
    if(!f)doors.push([x,D+2.04,2,0])
  }
  rooms.push(['Escalera',-3.1,D,6.2,2.04],['Terraza',-W,F,W*2,D+2.04-F])
  return [f?'1':'G',f?'Planta alta':'Planta baja',H+rise*f,rooms,doors]
})
const stone=['#b6977a','#d09a69','#986943','#d0ac85']
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
import {pave} from '../pavement.js'

const {hypot,sin,cos,PI,abs,max,min}=Math
const C=cos(angle),S=sin(angle),sides=[-1,1]
const circle=(r,n=40)=>Array.from({length:n},(_,i)=>[r*sin(i*2*PI/n),r*cos(i*2*PI/n)])
// Inferred pedestrian links to the adjacent terraces and OSM way 161293701.
// Coordinates stay in the same local frame as the floor plan.
const gardenPaths=[[[-0.164,12.276],[-6.567,9.564],[-11.521,8.707],[-16.686,5.409],[-19.94,1.569],[-25.089,-3.582]]]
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
  const [dx,dz]=world(axis,D+3.3)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,width:entry,length:7,primary:true}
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
    if(abs(x)>12||abs(z)>12)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
    if(abs(x)<=3.1&&abs(z-D-1.02)<.956)return state.Y+H+rise*(x+3.1)/6.2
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
    return abs(x)<W+.2&&z>=-D-.2&&z<D+8.38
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-W+.02,W-.02,-D-2.02,D-.02]])
    parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
  }
  const Y=ground(...world(axis,D+3.3)),walk=[]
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
  const milk='#fff2cf',rail='#49312a',sand='#d79b70',blue='#3c7393',ebony='#392924'
  function fence(x,z,w,y){
    solidBox(x,z,w,.078,y+.94,.074,rail)
    block(x,y+.14,z,w,.07,.078,rail)
    for(let i=0;i<w*4;i++)block(x-w/2+.081+i*.25,y+.52,z,.034,.88,.043,rail)
    hit(x,z,w,.08,y,y+.94)
  }
  function bed(x,z,y){
    solidBox(x,z,2.02,1.27,y,.43,wood)
    block(x,y+.5,z,2.06,.23,1.31,white)
    block(x-.64,y+.66,z,.48,.17,1.09,milk)
    block(x+.57,y+.628,z,.47,.032,1.32,blue)
    block(x+.57,y+.65,z,.054,.015,1.32,'#86afbd')
    block(x-.997,y+.94,z,.11,.85,1.36,wood)
    for(let j=-3;j<=3;j++)block(x-.929,y+1.08,z+j*.176,.052,.39,.133,'#97532e')
  }
  // Recess fixed glazing behind the existing timber bars.
  let pane,glass
  if(parent){
    pane=new PlaneGeometry(1,1)
    glass=new MeshStandardMaterial({color:0xc4dedc,roughness:.15,transparent:true,opacity:.21,depthWrite:false,side:DoubleSide})
    parent.addEventListener('removed',function releaseGlass(){
      parent.removeEventListener('removed',releaseGlass)
      pane.dispose()
      glass.dispose()
    })
  }
  const ochre='#dc9d37',jade='#227c76',accent='#643e71'
  for(let f=0;f<2;f++){
    const y=H+rise*f,twin=false
    deck(0,0,2*W,2*D,y,y-(f?.21:1.91),'#a45936')
    for(const sign of sides){
      const l=(W+3.1)*sign/2
      deck(l,D+1.02,W-3.1,2.04,y,y-(f?.21:1.91),stone[1])
      if(f){
        fence(l,D+1.99,W-3.1,y)
        solidBox(sign*(W-.09),D+.09,.13,3.76,y,.87,wood)
      }else{
        const x=sign*W/2
        stairs(0,x,0,D+3.3,D+2.04,2.01,ground(...world(x,D+3.3))-Y,y,3)
        path([[x-1,D+3.3],[x+1,D+3.3],[x+1,D+6.64],[x-1,D+6.64]])
      }
    }
    const nx=Math.round(W*3),nz=Math.round(D*3)
    for(let j=0;j<nx;j++)for(let k=0;k<nz;k++){
      const x=-W+(j+.5)*2*W/nx,z=-D+(k+.5)*2*D/nz
      block(x,y+.011,z,2*W/nx-.019,.023,2*D/nz-.019,z<R?white:pick(['#b66c49','#b07151','#bd7d53','#a85d3e']))
      if(j%2&&k%2)block(x,y+.026,z,.105,.014,.105,z<R?accent:rail,PI/4)
    }
    part(0,-D+.08,2*W,.16,y,3.28,milk)
    for(const s of sides)part(s*(W-.08),(F-D)/2,.16,F+D,y,3.28,milk)
    for(const x of [-W+.14,0,W-.14]){
      solidBox(x,D-.23,.22,.22,y,3.34,wood)
      for(let j=0;j<6;j++)block(x,y+2.85+j*.064,D-.23,.27+j*.08,.082,.29+j*.03,wood)
    }
    for(let j=-7;j<=7;j++)block(j*W/7,y+3.16,0,.141,.189,2*D+.73,wood)
  // Suites open to a shared raised gallery. Keep the centre line free to the rear doors.
  for(const s of sides){
    const x=s*W/2,l=x-W/2,r=x+W/2
    opening(l,x+.21,R,x-1.34,1.34,false,y,white)
    opening(x+.21,r,R,x+1.52,1.32,false,y,cream)
    part(x+.21,(-D+R)/2,.14,R+D,y,3.28,white)
    opening(x-1.3,x+1.3,F,x,1.68,false,y,wood)
    for(const t of sides){
      const u=x+t*(W/4+.65),w=W/2-1.3
      solidBox(u,F,w,.16,y,.79,milk)
      solidBox(u,F,w,.16,y+2.49,.79,milk)
      hit(u,F,w,.16,y,y+2.6)
      if(parent){
        const sheet=new Mesh(pane,glass)
        sheet.position.set(...P(u,y+1.64,F-.07))
        sheet.rotation.y=-angle
        sheet.scale.set(w*k,1.7,1)
        parent.add(sheet)
      }
      for(let j=-3;j<=3;j++)block(u+j*w/7,y+1.61,F,.059,1.72,.121,wood)
      for(let j=0;j<12;j++)block(u+t*(w/2-.23),y+.82+j*.146,F+.115,.46,.114,.129,wood)
      for(let i=0;i<7;i++)block(u+t*(w/2-.28),y+2.37-i*.214,F-.16,.32-.13*sin(i*PI/6),.234,.121,i===4?sand:white)
    }
    solidBox(l+.59,-D+.52,.82,.59,y,.85,milk)
    block(l+.59,y+.91,-D+.52,.64,.079,.48,white)
    block(l+.59,y+1.57,-D+.19,.79,.93,.059,'#a6c9be')
    solidBox(l+.41,R-.45,.48,.49,y,.45,white)
    block(x-.43,y+.032,-D+.68,.86,.062,.9,'#92bcbd')
    block(x-.43,y+2.11,-D+.42,.25,.078,.36,'#828e88')
    for(let j=0;j<4;j++){
      block(x+W*.256,y+.42+j*.495,-D+.51,W*.39,.082,.62,wood)
      for(let i=0;i<=j;i++)block(x+W*.26,y+.515+j*.495+i*.108,-D+.51,.79,.102,.49,i%2?cream:white)
    }
    hit(x+W*.256,-D+.51,W*.39,.63,y,y+2.4)
    for(let i=0;i<16;i++){
      const base=y+1.66+.087*Math.round(2*sin(i*.7))
      block(l+.26+i*.215,base,-D+.188,.202,.171,.054,[2,7,11].includes(i)?rose:jade)
    }
    const z=(F+R)/2
    bed(l+1.25,z,y)
    if(twin)bed(r-1.25,z,y)
    else{
      solidBox(r-.43,z,.62,1.83,y,.87,wood)
      block(r-.219,y+1.58,z,.084,1.16,1.51,rail)
      block(r-.276,y+1.58,z,.045,1.05,1.4,'#b1cfce')
      block(r-.54,y+1.08,z-.56,.213,.35,.21,jade)
      for(let j=-2;j<=2;j++)block(r-.54,y+1.39+.06*j,z-.56+.084*j,.12,.154,.13,j%2?rose:ochre)
    }
    solidBox(l+.55,z+.99,.61,.52,y,.62,wood)
    block(l+.55,y+.914,z+.99,.084,.51,.09,wood)
    block(l+.55,y+1.22,z+.99,.32,.32,.32,'#ffcf7e')
    block(l+.16,y+1.94,z,.086,.91,1.54,rail)
    for(let j=0;j<9;j++)block(l+.212,y+1.94,z+(j-4)*.148,.045,.695,.14,accents[(j+(s>0?1:2))%5])
    for(let i=0;i<3;i++)block(x,y+2.71,z,1.62,.064,.132,wood,i*PI/3)
    block(x,y+3.03,z,.091,.63,.09,rail)
    // Handwoven runners at the foot of the bed.
    for(let row=0;row<5;row++)for(let j=-5;j<=5;j++){
      block(l+1.69+row*.08,y+.669,z+j*.111,.078,.017,.107,(Math.abs(j)+row)%3?accent:cream)
    }
    for(let j=0;j<9;j++)block(x+(j-4)*.159,y+2.87,F+.147,.149,.099+.08*(j%2),.095,j%2?accent:ochre)
    // Suspended linen canopy with tied side panels.
    for(const u of (twin?[l+1.25,r-1.25]:[l+1.25])){
      block(u,y+2.85,z,.26,.118,.26,wood)
      for(const t of sides)for(let j=0;j<11;j++){
        const h=j/10
        block(u+t*(.13+h*.76),y+2.79-h*1.81,z-.57*h,.138,.22,.088,j===9?accent:white)
      }
    }
  }
  part(0,(F-D)/2,.18,F+D,y,3.28,milk)
  }
  stairs(PI/2,0,D+1.02,3.1,-3.1,1.91,H,H+rise,20)
  for(const v of [.057,1.99])for(let j=0;j<=20;j++){
    const x=-3.1+.31*j,y=H+rise*j/20
    solidBox(x,D+v,.069,.075,y,.94,wood)
    block(x,y+.94,D+v,.344,.112,.125,wood)
  }
  path([[-W,D+6.61],[W,D+6.61],[W,D+8.34],[-W,D+8.34]])
  function thatch(x,z,w,d,h){
    const y=H+2*rise
    solidBox(x,z,w-.89,d-.89,y-.21,.21,wood)
    for(let j=0;j<32;j++){
      const u=j/32
      block(x,y+h*u,z,w*(1-.85*u),h/32+.045,d*(1-.94*u),pick(['#86613c','#775639','#926c43']))
    }
    for(const s of sides)for(let j=0;j<95;j++){
      const u=(j/95-.5)
      block(x+u*w,y-.12,z+s*d/2,.131,.26+rnd()*.44,.14,pick(stone))
      block(x+s*w/2,y-.12,z+u*d,.14,.26+rnd()*.44,.131,pick(stone))
    }
  }
  thatch(0,0,W*2+1.5,D*2+1.62,3.42)
    for(const x of [-W+.06,W-.06]){
      const z=D+4.18,g=ground(...world(x,z))-Y
      solidBox(x,z,1.78,1.71,g,.34,sand)
      const h=5.46+rnd()*3.24
      for(let j=0;j<14;j++)block(x,g+(j+.5)*h/14,z,.36,h/14+.04,.37,j%2?'#967557':'#85513b',j*.41)
      for(let i=0;i<14;i++){
        const a=i*2.4,l=1.8+rnd()*1.61
        const leaf=(u,v)=>P(x+cos(a)*l*u-sin(a)*v,g+h+2.7*u-3.1*u*u,z+sin(a)*l*u+cos(a)*v)
        for(let j=0;j<5;j++){
          const p=j/5,q=(j+1)/5
          panel(leaf(p,0),leaf(q,0),leaf(q,.34*sin(q*PI)),leaf(p,.34*sin(p*PI)),pick(['#4c782a','#2f6135','#668b31']))
        }
      }
    }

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
