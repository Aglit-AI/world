// © OpenStreetMap contributors way 1043279336, water layer OFM 14/4161/7229.
// https://www.haciendachichen.com/swimming-pool · gs2. Step positions and garden furniture interpreted.
const id='w1043279336',name='Alberca de la Hacienda',owner=4161,lat=20.6768537,lon=-88.569429625,angle=.188
const W=7.5,D=13.27,H=.24,toe=14.4,round=false,high=1.3,entry=3.44,axis=0
const layout=[["G","Alberca",0.24,[["Alberca",-4.64,-10.52,9.28,21.04],["Escalinata",-1.72,10.52,3.44,2.75],["Andador sur",-7.5,10.52,15,2.75],["Solárium",-7.5,-10.52,2.86,21.04],["Andador de las palmas",4.64,-10.52,2.86,21.04],["Andador norte",-7.5,-13.27,15,2.75]],[[0,13.27,3.44,0],[0,10.52,3.44,0]]]]
const stone=["#c5b495","#b0947c","#d1c5ad","#a89781","#afa287"]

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
      if(dy<p.y-2.4||dy>p.y+3.8)continue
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
    return (round?hypot(x,z)<4.66:abs(x)<W+.24&&abs(z)<D+.24)||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
  }
  for(const c of data.cells.values())c.houses=c.houses.filter(o=>
    !o.inferred||preserved(o)||o.authored||o.edited||o.campusArt||o.entryId||o.outlets?.length||!clear(o.x,o.z))
  ;(data.artFootprints??=[]).push(clear)
  // Keep the approach and chase camera clear of inferred vegetation only.
  function keep([a,b,type,meta]){
    if(type==='mapped'||meta?.name||meta?.id)return true
    if(clear(a,b))return false
    const [x,z]=local(a,b)
    const u=axis,v=toe+10,t=max(0,min(1+5/hypot(u,v),(x*u+z*v)/(u*u+v*v)))
    return hypot(x-t*u,z-t*v)>3.35
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri},store,offset){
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
  function palm(x,z,h){
    const y=ground(...world(x,z))-Y
    for(let j=0;j<21;j++){
      const w=.53-.008*j
      block(x,y+(j+.5)*h/21,z,w,h/21+.015,w,pick(['#865632','#916341','#745030']),j*.44)
      block(x,y+(j+.95)*h/21,z,w+.036,.039,w+.036,'#684328',j*.44)
    }
    hit(x,z,.5,.5,y,y+h)
    for(let j=0;j<13;j++){
      const t=j*2.4,dx=cos(t),dz=sin(t),l=2.34+rnd()*1.21,rise=.4+(j%4)*.59
      const at=(v,u,d)=>P(x+dx*l*v-dz*u,y+h+rise*v+3.12*v-4.72*v*v-d,z+dz*l*v+dx*u)
      const c=pick(['#427430','#266038','#649334','#365d24'])
      for(let i=0;i<14;i++){
        const v=i/14,w=.068+.426*sin(v*PI)
        for(const s of sides){
          const a=at(v,0,0),b=at(v+.072,0,0),d=at(v+.107,w*s,.19),e=at(v+.061,w*s,.2)
          quad(a,b,d,e,c);quad(e,d,b,a,c)
        }
      }
    }
  }
  // Keep the original water polygon, bed and water movement.
  const grade=(x,z)=>ground(...world(x,z))-Y
  const rim=(x,z,w,d)=>{
    deck(x,z,w,d,H,-1.5,'#b0946c')
    courses(x,z,w,d,-.57,H,4,.07)
    const nx=Math.ceil(w/.86),nz=Math.ceil(d/.73)
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
      block(x+w*((i+.5)/nx-.5),H+.008,z+d*((j+.5)/nz-.5),w/nx-.012,.032,d/nz-.012,pick())
  }
  for(const s of sides){
    rim(s*6.07,0,2.86,21.04)
    rim(0,s*11.895,15,2.75)
    for(let i=0;i<31;i++)block(s*4.68,H+.049,-10.17+.678*i,.37,.109,.653,pick(old))
    for(let i=0;i<14;i++)block(-4.31+i*.664,H+.049,s*10.55,.65,.109,.35,pick())
    for(let j=-2;j<=2;j++){
      const x=s*(8.51+rnd()*.72),z=j*5.62
      palm(x,z,6.33+rnd()*4.58)
      for(let u=-6;u<=6;u++){
        const a=s*(7.84+rnd()*.49),b=z+u*.39,h=grade(a,b)
        for(let k=0;k<4;k++){
          const v=a+.18*cos(k*1.57),q=b+.18*sin(k*1.57)
          block(v,h+.234,q,.29,.31+rnd()*.33,.32,pick(['#6e9234','#4e792b','#284e2c']),k*.47)
          if(rnd()<.38)block(v,h+.55,q,.119,.123,.101,pick(['#9354a8','#e58daa','#ecdee6']))
        }
      }
    }
  }
  for(const z of [-7,-3.5,2.8,6.3]){
    for(const s of sides)block(-6.72+s*.39,H+.21,z,.072,.428,2.13,'#7c482e')
    for(let i=0;i<10;i++)block(-6.72,H+.4+max(0,i-6)*.112,z+(i-4.5)*.205,.93,.084,.195,'#986342')
    block(-6.72,H+.51,z-.31,.821,.133,1.39,'#e6d6b4')
    block(-6.72,H+.59,z-.61,.832,.046,.361,'#418283')
    hit(-6.72,z,.935,2.11,H,H+.71)
  }
  stairs(0,0,0,toe,D,3.44,0,H,2)
  stairs(PI,0,0,-9.03,-10.52,3.44,-.51,H,4)
  path([[-1.7,toe],[1.7,toe],[4.2,20],[2.5,21.3]])
}
