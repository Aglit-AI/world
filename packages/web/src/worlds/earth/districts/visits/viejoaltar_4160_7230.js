// Central altar, 5C13. Marengo fig. 4.33 and Taube et al. fig. 5.
// Ceramics placed outside the routes as interpretive objects. Open platform.
const id='viejoaltar',name='Altar de la Plaza Sur · 5C13',owner=4160,lat=20.6710168,lon=-88.572424,angle=.305
const W=1,D=1,H=1.14,toe=3.16,round=false,high=1.4,entry=1.6,axis=0
const grove=[[-4.08,-4.92],[4.82,4.74],[4.97,-5.01],[-3.32,5.36]]
const layout=[["G","Altar de la Plaza Sur",1.14,[["Plataforma central",-1,-1,2,2],["Escalinata norte",-0.8,-3.16,1.6,2.16],["Escalinata sur",-0.8,1,1.6,2.16],["Escalinata oeste",-3.16,-0.8,2.16,1.6],["Escalinata este",1,-0.8,2.16,1.6]],[[0,1,1.6,0],[0,-1,1.6,0],[1,0,0,1.6],[-1,0,0,1.6]]]]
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
  const [dx,dz]=world(axis,-toe)
  const door={id:id+'-main',x:dx,z:dz,normal:PI-angle,width:entry,length:Math.min(2*W,7),primary:true}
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
      if(dy< -4.5||dy>p.y+3.8)continue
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
    if(abs(x)<1.31&&z>-10&&z<5.6||abs(z)<1.28&&abs(x)<8||hypot(x,z)<4.24)return true
    return (round?hypot(x,z)<4.66:abs(x)<W+.24&&abs(z)<D+.24)||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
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
    if(z<0&&z>=-toe-10&&abs(x-axis)<=3.35)return false
    const u=axis,v=toe+10,t=max(0,min(1+5/hypot(u,v),(x*u+z*v)/(u*u+v*v)))
    return hypot(x-t*u,z-t*v)>3.35
  }
  for(const [x,z] of grove){
    const [a,b]=world(x,z),part=data.cells.get(Math.floor(a/128)+','+Math.floor(b/128))
    if(part?.trees&&!part.trees.some(([u,v])=>hypot(u-a,v-b)<2.37*k))part.trees.push([a,b,'garden'])
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri,parent},store,offset){
  if(parent){
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-.99,.99,-toe+.01,toe-.01],[-toe+.01,toe-.01,-.99,.99]])
    parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
  }
  const levels=[[0,toe],[-toe,0],[0,-toe],[toe,0]].map(v=>ground(...world(...v)))
  const Y=max(...levels),walk=[]
  if(offset)Object.assign(state,{ground,Y,walk,offset})
  let seed=Math.round(lat*1e7)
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
      block(a,(y+lo)/2-1.44,b,w,y-lo+2.88,run+.006,pick(),t)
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
  const dark='#605445',chalk='#e3d3af',jade='#679587',red='#93482e'
  // The relief helper works along the tangent of each wall.
  for(const [x,z] of grove){
    const y=ground(...world(x,z))-Y
    for(let i=0;i<14;i++){
      const t=i*2.4,h=.42+rnd()*.76,dx=cos(t),dz=sin(t)
      const leaf=(a,b,u)=>P(x+dx*h*a-dz*u,y+h*b,z+dz*h*a+dx*u)
      const p=leaf(0,0,0),q=leaf(.39,.43,.104),r=leaf(.74,.52,0),s=leaf(.39,.43,-.104)
      const tint=pick(['#456936','#366137','#77914b'])
      quad(p,q,r,s,tint);quad(s,r,q,p,tint)
    }
  }
  // Four independently bedded flights. The masonry datum is the highest landing.
  deck(0,0,2,2,H,min(...levels)-Y-1.4,joint)
  courses(0,0,2,2,min(...levels)-Y-.6,H,Math.ceil((H+Y-min(...levels)+.6)/.246))
  for(let i=0;i<5;i++)for(let j=0;j<5;j++)
    block((i-2)*.4,H+.006,(j-2)*.4,.393,.025,.393,pick(['#c7b897','#d5c6af','#b6a891','#ad9c85']))
  // Circular mark at the intersection, flush so both axes stay traversable.
  for(let i=0;i<32;i++){
    const a=PI*i/16,b=a+PI/16
    const r=(t,d)=>P(d*cos(t),H+.023,d*sin(t))
    tri(P(0,H+.023,0),r(b,.194),r(a,.194),shadow)
    quad(r(a,.194),r(b,.194),r(b,.29),r(a,.29),pick(old))
  }
  for(let j=0;j<4;j++){
    const a=j*PI/2,lo=levels[j]-Y
    const at=(x,z)=>[x*cos(a)-z*sin(a),x*sin(a)+z*cos(a)]
    const n=max(6,Math.ceil((H-lo)/.196)),run=(toe-W)/n
    stairs(a,0,0,toe,W,entry,lo,H,n)
    // Sloping limestone balustrades with narrow copings and a foot block.
    for(const s of sides){
      const pt=(x,z,h)=>{const [u,v]=at(x*s,z);return P(u,h,v)}
      const faceQuad=(p,q,r,t,c)=>{quad(p,q,r,t,c);quad(t,r,q,p,c)}
      for(let m=0;m<n;m++){
        const z=toe-m*run,v=z-run,top=lo+.213+(H-lo)*m/n,end=top+(H-lo)/n
        const base=min(...levels)-Y-.61
        for(const x of [.8,1.03]){
          faceQuad(pt(x,z,base),pt(x,v,base),pt(x,v,end),pt(x,z,top),joint)
          const edge=x===.8?.789:1.048
          for(let k=0;top-.16-k*.236>base;k++){
            const left=top-.15-k*.236,right=end-.15-k*.236
            faceQuad(pt(edge,z-.005,left-.222),pt(edge,v+.005,right-.222),
              pt(edge,v+.005,right),pt(edge,z-.005,left),pick((m+k)%4?stone:old))
          }
          faceQuad(pt(edge,z-.003,top-.138),pt(edge,v+.003,end-.138),
            pt(edge,v+.003,end),pt(edge,z-.003,top),pick())
        }
        faceQuad(pt(.789,z,top),pt(.789,v,end),pt(1.048,v,end),pt(1.048,z,top),m%3?light:pick())
        if(!m)faceQuad(pt(.79,z,base),pt(1.048,z,base),pt(1.048,z,top),pt(.79,z,top),pick())
        const [u,w]=at(s*.915,(z+v)/2)
        hit(u,w,.23,run,base,end,a)
      }
      const [u,w]=at(s*.915,toe-.105)
      block(u,lo+.042,w,.275,.371,.278,light,a)
    }
    const end=[5.34,7.68,9.71,7.91][j]
    for(let m=0;m<5;m++){
      const z=toe+(end-toe)*m/5,v=toe+(end-toe)*(m+1)/5
      path([at(-.81,z),at(.81,z),at(.93,v),at(-.93,v)])
    }
  }
  // Movable incense and paste demonstrations outside the stair axes.
  for(const [x,z,r] of [[2.23,-2.6,.38],[-2.65,2.62,.29],[2.98,-2.49,.245]]){
    const h=ground(...world(x,z))-Y
    const rim=(a,y,w)=>P(x+r*w*cos(a),h+y*r,z+r*w*sin(a))
    const section=[[.76,0],[.66,.16],[.36,.26],[.39,.78],[.77,1.02],[1,1.54],[1.04,1.68],[.87,1.68],[.65,1.18]]
    for(let i=0;i<20;i++){
      const a=i*PI/10,b=(i+1)*PI/10
      for(let j=1;j<section.length;j++){
        const [u,v]=section[j-1],[w,y]=section[j]
        const color=j>7?shadow:j===6?chalk:j===5&&i%2?old[2]:red
        quad(rim(a,v,u),rim(a,y,w),rim(b,y,w),rim(b,v,u),color)
      }
      tri(P(x,h+r*1.18,z),rim(b,1.18,.65),rim(a,1.18,.65),dark)
    }
    hit(x,z,r*1.73,r*1.73,h,h+1.68*r)
  }
  for(const [x,z] of [[-3.72,-2.18],[3.24,3.68]]){
    const y=ground(...world(x,z))-Y
    for(let i=0;i<6;i++){
      const a=i*2.399,r=.29+.14*rnd()
      block(x+r*cos(a),y+.04,z+r*sin(a),.19,.092,.125,i%2?old[2]:red,a)
    }
  }
}
