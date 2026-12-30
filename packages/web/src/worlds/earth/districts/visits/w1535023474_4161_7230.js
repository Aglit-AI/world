// Casa de la Luna · © OpenStreetMap contributors https://www.openstreetmap.org/way/1535023474
// https://www.arquitecturamexicana.mx/obra/chichen-viejo · 5C11 measured scheme, orientation from area plan and east shrine
// Sculpture details, circulation and service spaces inferred.
const id='w1535023474',name='Casa de la Luna',owner=4161,lat=20.67102165,lon=-88.5717613875,angle=1.914
const W=10.1,D=15.95,H=.26,toe=16.89,round=false,high=2.75,entry=3.9,axis=0
const layout=[["G","Casa de la Luna",0.26,[["Altar de la Luna",-2.6,-7.25,5.2,3.62],["Preparación",-4.35,-7.25,1.75,3.62],["Cámara privada",2.6,-7.25,1.75,3.62],["Galería frontal",-10.1,10.68,20.2,5.27],["Caja de fuego",-1,2.68,2,2],["Patio de columnas",-9.2,-3.32,18.4,14],["Banqueta",-10.1,-4.15,20.2,20.1]],[[0,15.95,2,0],[0,10.68,2,0],[0,-3.32,2,0],[-2.6,-5.34,0,1.4],[2.6,-5.34,0,1.4]]]]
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
    return (abs(x)<10.25&&z>=-4.21&&z<16.05)||(abs(x)<4.4&&z>=-7.35&&z<0)||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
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
  for(const [x,z] of [[-12,-5],[-12,2],[12,-7],[13,2],[13,8],[14,13],[9,-10],[4,-12],[-1,-13]]){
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-10.08,10.08,-15.93,4.13],[-4.32,4.32,4.12,7.22]])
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
  // 23.20 x 20.20 m including east projection. The main platform is 26 cm high.
  deck(0,5.9,20.2,20.1,H,-1.8,joint)
  deck(0,-5.7,8.7,3.1,H,-1.8,joint)
  finish(0,5.9,20.2,20.1)
  finish(0,-5.7,8.7,3.1)
  stairs(0,0,0,toe,15.95,3.9,0,H,2)
  path([[-2,toe],[2,toe],[2,23.3],[-2,23.3]])
  for(const s of sides){
    rubble(s*9.51,5.61,.632,19.5,H,.97)
    rubble(s*6.73,15.13,5.18,.617,H,1.3)
    rubble(s*5.25,10.68,8.44,.593,H,.83)
    rubble(s*5.25,-3.32,8.44,.65,H,1.23)
    rubble(s*4.114,-5.16,.457,3.84,H,1.117)
    for(const z of [-6.51,-4.04])rubble(2.6*s,z,.34,.94,H,1.38)
  }
  rubble(0,-7.02,8.36,.42,H,2.32)
  // Four carved entrance shafts. Relief shield bosses and feathered bands.
  for(const x of [-3.18,-1.06,1.06,3.18]){
    drum(x,15.05,H,.37,2.08,6)
    block(x,H+2.17,15.05,.87,.18,.84,pick())
    for(let i=0;i<16;i++){
      const t=i*PI/8
      block(x+.212*cos(t),H+.87+.212*sin(t),15.448,.086,.091,.066,pick(old))
    }
    block(x,H+.87,15.446,.142,.138,.061,light)
    for(const s of sides)for(let i=0;i<4;i++)
      block(x+s*(.071+i*.048),H+1.59+i*.061,15.408,.066,.26,.059,pick(),s*.32)
    block(x,H+1.335,15.423,.198,.215,.091,pick(old))
  }
  // Six by six on 2 m centers. Four wider shafts define the light well.
  for(let j=0;j<6;j++)for(let i=0;i<6;i++){
    const x=-5+2*i,z=8.68-j*2,inner=abs(x)===1&&abs(z-3.68)<1.1
    const h=inner?2.1:((i*3+j*7)%11===1?.73:1.97)
    drum(x,z,H,inner?.265:.15,h,h<1?2:5)
    if(!inner&&h>1)block(x,H+2.052,z,.551,.164,.483,pick())
  }
  block(0,H+.037,3.68,1,.059,1,shadow)
  for(const s of sides){
    block(s*.454,H+.085,3.68,.095,.054,.997,pick())
    block(0,H+.085,3.68+s*.454,.82,.055,.091,pick())
  }
  for(let i=0;i<4;i++)block(0,H+.088,3.68+(i-1.5)*.177,.628,.044,.092,'#503934',i*.127)
  for(const s of sides)for(let i=0;i<21;i++){
    const c=['#403935','#974635','#367681','#d2993e'][i%4]
    block(s*(1.25+i*.37),H+.51,10.342,.174,.101,.044,c)
    block(s*(1.25+i*.37),H+.388,10.342,.094,.145,.044,c)
  }
  // Battered altar and a rabbit within a circular lunar sign.
  for(let i=0;i<6;i++)block(0,H+.056+i*.111,-5.92,2-i*.054,.11,1-.044*i,pick())
  block(0,H+.665,-5.92,2,.07,1,light)
  hit(0,-5.92,2,1,H,H+.7)
  block(0,H+1.53,-6.715,1.61,1.496,.159,shadow)
  for(let i=0;i<38;i++){
    const t=2*PI*i/38
    block(.64*cos(t),H+1.53+.64*sin(t),-6.598,.114,.113,.1,pick())
  }
  for(const [x,y,w,d] of [[-.101,1.421,.478,.303],[.177,1.59,.267,.245],[-.327,1.507,.14,.13],[.22,1.273,.221,.071],[-.155,1.257,.327,.083]])
    block(x,H+y,-6.586,w,d,.103,light)
  for(let j=0;j<8;j++)for(const t of [1,2])block(.161-j*.036*t,H+1.714+.037*j,-6.577,.077,.066,.108,pick())
  block(.221,H+1.633,-6.516,.048,.052,.034,shadow)
}
