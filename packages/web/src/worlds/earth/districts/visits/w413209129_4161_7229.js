// Casa de los Metates y Casa de las Mestizas · © OpenStreetMap contributors, https://www.openstreetmap.org/way/413209129
// https://www.hmdb.org/m.asp?m=101946 · World Imagery 18/66576/115674
// Ruins as exposed. Room divisions, connections, finishes and heights inferred.
const id="w413209129",name="Casa de los Metates y Casa de las Mestizas",owner=4161,lat=20.681048,lon=-88.571218,angle=0.397
const W=16.2,D=16.15,H=0.48,toe=17.4,round=false,high=2.69,entry=3.4,axis=8.8
const anchors=[[-15.52,-16.19],[-0.48,-16.2],[-0.46,-1],[16.19,-1.03],[16.2,16.02],[1.54,16.04],[1.53,1.35],[-15.5,1.37]]
const layout=[["G","Casas",0.48,[["Pórtico sur",1.54,10,14.56,6],["Sala de molienda",1.54,4.5,7.26,5.5],["Cocina",8.8,4.5,7.3,5.5],["Despensa",8.8,-1,7.3,5.5],["Patio de servicio",1.54,-1,7.26,5.5],["Paso",-0.46,-1,2,2.35],["Pórtico norte",-15.5,-5.5,15.04,6.85],["Estancia",-15.5,-10.6,15.04,5.1],["Aposento oeste",-15.5,-16.15,7.5,5.55],["Aposento este",-8,-16.15,7.54,5.55]],[[8.8,16,3.4,0],[5.3,10,2,0],[12.5,10,2,0],[8.8,7,0,1.8],[5.3,4.5,2,0],[12.5,4.5,2,0],[8.8,1,0,2],[1.54,0.16,0,2.32],[-0.46,0.16,0,2.32],[-8,-5.5,3,0],[-11.75,-10.6,2,0],[-4.2,-10.6,2,0]]]]
const stone=["#c5b495","#b0947c","#d1c5ad","#a89781","#afa287"]

import {G} from '../../../../core.js'
import {bindVisitSlab} from '../terrain.js'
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
    if(r?.length!==anchors.length||!anchors.every(([a,b])=>r.some(p=>{
      const [u,v]=local(...p)
      return hypot(u-a,v-b)<.58
    })))continue
    if(host||preserved(h)||h.authored||h.lift||h.part||h.profile||h.campusArt||
        h.model||h.edited||h.entryId||h.residence||h.reviewedShell||h.outlets?.length)return
    host={cell,h}
  }
  if(!host)return
  const {h,cell}=host,state={}
  const [dx,dz]=world(axis,toe)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,length:entry,primary:true}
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
    if(abs(x)>24||abs(z)>24)return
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
    return layout[0][3].some(([,u,v,w,d])=>x>=u-.22&&x<u+w+.22&&z>=v-.22&&z<v+d+.22)||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
  }
  ;(data.artFootprints??=[]).push(clear)
  // Keep the approach and chase camera clear of inferred vegetation only.
  function keep([a,b,type,meta]){
    if(type==='mapped'||meta?.name||meta?.id)return true
    if(clear(a,b))return false
    const [x,z]=local(a,b)
    const u=axis,v=toe+6,t=max(0,min(1+5/hypot(u,v),(x*u+z*v)/(u*u+v*v)))
    return hypot(x-t*u,z-t*v)>3.35
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri,parent},store,offset){
  // Suppress only the hillside directly below intact stone floors.
  if(parent){
    const axes=[...world(0,0),C/k,-S/k]
    const floor=bindVisitSlab(ground,parent,axes,[[1.55,16.09,-15.99,.99],[-15.49,-.47,-1.34,16.14]])
    const link=bindVisitSlab(ground,parent,axes,[[-.46,1.54,-1.34,.99]])
    parent.addEventListener('removed',function close(){floor?.();link?.();parent.removeEventListener('removed',close)})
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
      const base=y+h*j/n,top=y+h*(j+1)/n,rad=r*(.95+rnd()*.08)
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
  // Two offset patios connected at their narrow waist. Keep the surviving
  // open porticos traversable from either end of the compound.
  deck(8.82,7.5,14.56,17,H,-1.14,'#b6a484')
  deck(-7.98,-7.4,15.04,17.5,H,-1.14,'#b3a085')
  deck(.54,.175,2,2.35,H,-1,'#b8a888')
  stairs(0,8.8,0,17.4,16,3.4,0,H,3,.32)
  stairs(0,-8,0,2.75,1.35,3,0,H,3,.25)
  path([[7,17.39],[10.6,17.39],[11.57,23.8],[6.8,23.81]])
  function partition(a,b,z,gaps,h){
    for(const [u,w] of gaps){
      const end=u-w/2
      rubble((a+end)/2,z,end-a,.46,H,h)
      a=u+w/2
    }
    if(b>a)rubble((a+b)/2,z,b-a,.46,H,h)
  }
  for(const [a,b,z,depth] of [[1.77,15.87,-.77,10.77],[-15.27,-.69,-15.92,10.42]]){
    rubble((a+b)/2,z,b-a,.45,H,1.12)
    for(const x of [a,b]){
      const start=x===1.77?1.65:z
      rubble(x,(start+z+depth)/2,.45,z+depth-start,H,.92)
    }
  }
  // Gap on the west side of the southern service court is the connecting passage.
  partition(1.6,16,10,[[5.3,2],[12.5,2]],.78)
  partition(1.6,16,4.5,[[5.3,2],[12.5,2]],1.04)
  partition(-15.42,-.55,-5.5,[[-8,3]],.79)
  partition(-15.42,-.55,-10.6,[[-11.75,2],[-4.2,2]],1.15)
  for(const [a,b] of [[-1,0],[2,6.1],[7.9,10]])rubble(8.8,(a+b)/2,.4,b-a,H,.69)
  rubble(-8,-13.36,.45,5.52,H,.91)
  for(const [x,z] of [[8.8,14.64],[-8,-.57]]){
    for(const s of sides)for(const u of [2.23,4.39,6.43]){
      const h=.44+rnd()*1.46
      block(x+s*u,H+.1,z,.86,.2,.86,pick())
      drum(x+s*u,z,H+.2,.335,h,Math.ceil(h/.42))
    }
  }
  // Worn floor patches, handstones, raised metates and broken pottery.
  for(const [,x,z,w,d] of layout[0][3]){
    for(let i=0;i<w*d*.27;i++)block(x+.32+rnd()*(w-.64),H+.011,z+.29+rnd()*(d-.58),
      .16+rnd()*.49,.021,.09+rnd()*.31,pick(['#ac9877','#c2b08f','#aa997d']),rnd()*.65)
  }
  for(const [x,z] of [[3.1,5.88],[6.98,8.6],[14.61,6.22]]){
    for(const s of sides)block(x+s*.39,H+.12,z,.21,.24,.45,old[2])
    for(let i=-3;i<=3;i++)block(x+i*.157,H+.24+i*i*.009,z,.154,.143,.54,old[0])
    block(x-.22,H+.418,z,.16,.144,.69,old[2],.23)
    hit(x,z,1.09,.56,H,H+.36)
  }
  for(let i=0;i<18;i++)block(14+rnd(),H+.033,.35+rnd(),.09+rnd()*.11,.053,.13,pick(['#986044','#af7253','#86553d']),rnd()*PI)
}
