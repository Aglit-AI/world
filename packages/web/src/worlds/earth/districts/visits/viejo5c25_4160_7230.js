// Southwest terrace, Initial Series Group. Pérez 2010 Fig. 201 and Taube et al. Fig. 5.
// Living use, roofs, materials, room names and furniture interpreted.
const id='viejo5c25',name='Casa de la Terraza · 5C25',owner=4160,lat=20.67084594,lon=-88.57285506,angle=-1.263
const W=4.64,D=1.95,H=0.49,toe=3.71,round=false,high=4.96,entry=1.96,axis=0
const grove=[[-5.92,-1.76],[5.63,-1.03],[-4.98,3.04]]
const layout=[["G","Casa de la Terraza",0.49,[["Sala de tejidos",-1.62,-1.95,3.24,3.9],["Aposento sur",-4.64,-1.95,3.02,3.9],["Despensa",1.62,-1.95,3.02,3.9]],[[0,1.95,1.96,0],[-1.62,0,0,1.46],[1.62,0,0,1.46]]]]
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
    if(abs(x)<W+.36&&z>0&&z<8.28)return true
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-W+.02,W-.02,-D+.02,D-.02]])
    parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
  }
  const Y=ground(...world(axis,toe)),walk=[]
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
    // Short, irregular reclaimed blocks with broken vertical joints.
    const L=max(w,d),m=Math.ceil((hi-lo)/.287),dy=(hi-lo)/m
    for(let j=0;j<m;j++){
      let edge=-L/2
      while(edge<L/2-.005){
        let next=min(L/2,edge+.247+rnd()*.539)
        if(L/2-next<.185)next=L/2
        const u=(edge+next)/2,len=next-edge-.019,lip=.028+rnd()*.066
        block(x+(w>d?u:0),lo+(j+.5)*dy,z+(w>d?0:u),w>d?len:w+lip,dy-.022,w>d?d+lip:len,pick(rnd()<.23?old:face))
        edge=next
      }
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
  const dark='#605445',chalk='#e3d3af',jade='#679587',red='#93482e'
  // The relief helper works along the tangent of each wall.
  function face(x,z,t){
    const c=cos(t),s=sin(t)
    return (u,h,v,w,b,d,col)=>block(x+c*u-s*v,H+h,z+s*u+c*v,w,b,d,col,t)
  }
  function eyes(f,x,h,v,r){
    for(const s of sides){
      f(x+s*r,h,v,r*1.32,r*1.48,.092,chalk)
      f(x+s*r,h,v+.053,r*.64,r*.81,.057,dark)
    }
  }
  function scroll(f,x,h,v,r,col){
    for(let j=0;j<13;j++){
      const a=j*.422,b=r*(1-.043*j)
      f(x+b*cos(a),h+b*sin(a),v,.064,.063,.064,col)
    }
  }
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
  function table(x,z,n){
    block(x,H+.262,z,1.61,.52,.74,pick(old));hit(x,z,1.61,.74,H,H+.52)
    for(let i=0;i<9;i++)block(x+(i-4)*.173,H+.54,z,.164,.042,.711,i%3?light:n?red:jade)
    for(const s of sides){
      const a=x+s*.49
      drum(a,z,H+.57,.139,.145,1)
      for(const [r,y,h] of [[.218,.8,.202],[.127,.96,.144],[.163,1.047,.071]]){
        block(a,H+y,z,r*2,h,r*2,n?red:joint)
        block(a,H+y,z,r*1.96,h,r*1.96,n?red:joint,PI/4)
      }
      block(a,H+1.085,z,.217,.02,.217,dark)
    }
  }
  function approach(t,x,z,to,width,run){
    const from=to+run,c=cos(t),s=sin(t)
    const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
    const lo=ground(...world(...at(0,from)))-Y
    stairs(t,x,z,from,to,width,lo,H,max(4,Math.ceil(abs(H-lo)/.161)),.19)
    const r=width/2
    path([at(-r,from),at(r,from),at(r+.34,from+3.4),at(-r-.34,from+3.4)])
  }
  function bench(x,z,w,d,tint=red){
    wall(x,z,w,d,H,H+.432,old)
    block(x,H+.472,z,w+.072,.087,d+.073,light)
    const n=Math.ceil(max(w,d)/.149)
    for(let j=0;j<n;j++){
      const f=(j+.5)/n-.5
      block(x+(w>d?w*f:0),H+.527,z+(w>d?0:d*f),w>d?w/n-.005:w-.06,.029,w>d?d-.06:d/n-.005,j%7<2?tint:chalk)
    }
  }
  function pot(x,z,y,r,pigment){
    const ring=(j,a)=>P(x+j[0]*r*cos(a),y+j[1]*r,z+j[0]*r*sin(a))
    const profile=[[.59,0],[.96,.48],[1,1.09],[.52,1.56],[.51,1.91],[.65,1.98],[.45,2.02],[.41,1.52]]
    for(let j=1;j<profile.length;j++)for(let i=0;i<14;i++){
      const a=i*PI/7,b=a+PI/7
      quad(ring(profile[j-1],a),ring(profile[j],a),ring(profile[j],b),ring(profile[j-1],b),j===7?dark:j===5?light:pigment)
    }
    for(const s of sides)for(let j=0;j<8;j++){
      const a=j*PI/7
      block(x+s*r*(.69+.29*sin(a)),y+r*(1.48+.36*cos(a)),z,.18*r,.21*r,.21*r,pigment)
    }
  }
  function coping(x,z,w,d,h){
    block(x,H+h,z,w,.206,d,pick())
    hit(x,z,w,d,H+h-.1,H+h+.11)
    for(const a of sides){
      const n=Math.ceil(w/.575)
      for(let j=0;j<n;j++)block(x+w*((j+.5)/n-.5),H+h-.043,z+a*d/2,w/n-.013,.181,.181,pick(j%3?stone:old))
      block(x,H+h-.209,z+a*(d/2-.087),w+.068,.123,.208,light)
    }
  }
  function reclaimed(x,z,h){
    const f=face(x,z,0)
    f(0,h,0,.59,.321,.117,pick(old))
    for(const s of sides)scroll(f,s*.134,h,.081,.11,light)
  }
  function base(){
    deck(0,0,2*W,2*D,H,-8,joint)
    finish(0,0,2*W,2*D)
    courses(0,0,2*W,2*D,-3.7,H,12,.02)
  }
  base()
  approach(0,0,0,D,entry,toe-D)
  // A timber house on the rectangular western foundation.
  for(const s of sides){
    wall(s*4.475,0,.33,3.9,H,H+.61)
    row(-1.75,1.75,s*1.62,[[0,1.46]],true,.19,2.45)
    wall(s*2.79,1.79,3.62,.32,H,H+.61)
  }
  wall(0,-1.79,9.19,.32,H,H+.61)
  for(const s of sides){
    for(let i=0;i<11;i++){
      const x=i*.89-4.45
      if(s>0&&abs(x)<.96)continue
      block(x,H+1.51,s*1.785,.13,2.04,.136,'#60452d')
    }
    for(let i=0;i<5;i++){
      const z=i*.88-1.76
      block(s*4.49,H+1.51,z,.143,2.01,.13,'#553726')
    }
    for(let j=0;j<16;j++){
      const y=H+.686+j*.104
      const tint=pick(['#b89155','#bc965d','#a98051','#ceae78'])
      block(s*4.49,y,0,.098,.089,3.52,tint)
      if(j>7&&j<14)continue
      if(s<0)block(0,y,-1.79,8.92,.089,.09,tint)
      else for(const t of sides)block(t*2.737,y,1.79,3.514,.089,.09,tint)
    }
    block(0,H+2.421,s*1.776,9.57,.165,.174,'#60452d')
    hit(2.74*s,1.79,3.51,.185,H+.61,H+2.48)
    hit(s*4.49,0,.17,3.61,H+.61,H+2.48)
    block(.98*s,H+1.222,1.804,.157,2.45,.221,'#503323')
    hit(.98*s,1.804,.157,.221,H-.003,H+2.447)
    for(let j=0;j<4;j++)block(.98*s,H+1.85+.067*j,1.804,.195,.04,.256,j%2?red:chalk)
  }
  hit(0,-1.79,9.04,.187,H+.61,H+2.48)
  // Four pitched planes built up in overlapping courses with projecting straw ends.
  const straw=['#ac8348','#b48e53','#aa8143','#ae8646','#b99054']
  for(const s of sides)for(let i=0;i<16;i++){
    const panel=(u,v,end)=>{
      const z=(2.31-2.17*v)*s,x=5.02-1.82*v
      return end?P(s*x,H+2.36+1.98*v,z*u):P(x*u,H+2.36+1.98*v,z)
    }
    for(const end of [true,false])for(let j=0;j<24;j++){
      const a=j/12-1,b=a+1/12,lo=i/16,hi=(i+1)/16
      const p=panel(a,lo,end),q=panel(b,lo,end),r=panel(b,hi,end),m=panel(a,hi,end)
      const col=i%4===0?'#906c38':pick(straw)
      quad(p,q,r,m,col);quad(m,r,q,p,col)
      if(i%4===0){
        const tip=([x,y,z])=>[x,y-.064-rnd()*.079,z]
        const l=tip(p),u=tip(q)
        quad(p,q,u,l,old[0]);quad(l,u,q,p,old[0])
      }
    }
  }
  block(0,H+4.32,0,6.54,.22,.39,'#76522e')
  hit(0,0,9.21,3.79,H+2.49,H+2.62)
  bench(-3.84,-.17,.72,2.47,jade)
  bench(3.79,-.21,.71,2.37)
  for(let j=0;j<3;j++)pot(3.8,j*.738-.96,H+.542,.192+j*.033,j%2?old[2]:red)
  // Warp threads over a dark wooden frame and a stepped diamond weft.
  for(const s of sides)block(s*.855,H+1.14,-1.397,.092,2.246,.133,'#60391e')
  for(const y of [.44,1.97])block(0,H+y,-1.397,1.94,.115,.139,'#724b2b')
  for(let i=-8;i<=8;i++){
    block(i*.081,H+1.22,-1.391,.025,1.51,.033,chalk)
    for(let j=-6;j<=6;j++){
      const n=abs(i)+abs(j)
      block(i*.081,H+1.047+j*.079,-1.359,.081,.079,.037,n%6<2?jade:n%6===2?chalk:red)
    }
  }
  hit(0,-1.397,1.91,.17,H,H+2.31)
  path([[-5.1,3.99],[5.24,3.99],[5.31,5.04],[-5.1,5.04]])
  for(const x of [-4.2,4.2])pot(x,2.72,ground(...world(x,2.72))-Y,.281,old[0])
}
