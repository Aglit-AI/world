// Mehrauli Terminal · OSM contributors n6835463097 and platform group.
// Safetipin Delhi terminals (2023), pp 25–28. Interpret kiosk footprints and staff spaces.
const id='n6835463097',name='Mehrauli Terminal',owner=11704,lat=28.5215556,lon=77.18290545,angle=.30
const W=3.6,D=3,H=.18,toe=4,round=false,high=3.48,entry=1.9,axis=0
const grove=[[-5.6,2.6],[-5.08,-10.7],[3.5,-17.7],[3.3,-33.5],[11,35.7],[33.8,5.2],[35,-20],[8,-40.2]]
const layout=[["G", "Mehrauli Terminal", 0.18, [["Information hall", -3.6, -0.6, 7.2, 3.6], ["Staff office", -3.6, -3, 3.6, 2.4], ["Dispatch", 0, -3, 3.6, 2.4], ["Drinking water", -2.7, -6.3, 2.4, 2], ["West platform", 5, -35, 3.2, 28], ["East platform", 30.3, -21, 3.2, 27], ["Pass counter", -0.1, -47, 7.6, 3.6], ["Pass office", -0.1, -50, 7.6, 3], ["Accessible washroom", -7.5, -35, 4.6, 4], ["West washroom", -8.6, -25, 3.4, 6], ["East washroom", -5.2, -25, 3.4, 6], ["Kiosk", 9, 30, 4, 3.2]], [[0, 3, 1.9, 0], [0, -0.6, 1.65, 0], [-6.9, -19, 1.3, 0], [-3.5, -19, 1.3, 0], [-5.2, -31, 1.5, 0], [3.7, -43.4, 1.8, 0], [11, 30, 1.4, 0]]]]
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
  if(i!==owner||j!==6836)return
  const k=frame.span/2149.1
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
      if(Math.abs(y+state.ground(dx,dz)-state.ground(a,b))>4)continue
      const r=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(r)return {name,id:p.id,room:r.name,plans,x,z,outline:true,planAngle:angle,obstacles:[]}
    }
  }
  function walkAt(a,b){
    if(!state.offset)return
    const [x,z]=local(a,b)
    if(abs(x)>37||abs(z)>53)return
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
    if(layout[0][3].some(([,u,v,w,d])=>x>u-.35&&x<u+w+.35&&z>v-.35&&z<v+d+.35))return true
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
    const u=axis,v=toe+5,t=max(0,min(1+5/hypot(u,v),(x*u+z*v)/(u*u+v*v)))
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


  const brick='#ab5642',iron='#44575b',cream='#e3dbbf',teal='#237665',coal='#344042',blue='#257294',ochre='#eba933'
  const grade=(x,z)=>ground(...world(x,z))-Y
  function mass(x,z,w,d,y,h,c){
    block(x,y+h/2,z,w,h,d,c)
    hit(x,z,w,d,y,y+h)
  }
  function pad(x,z,w,d,y,c){
    deck(x,z,w,d,y,y-1.1,c)
    const n=Math.ceil(w/.62),m=Math.ceil(d/.54)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)
      block(x-w/2+(i+.5)*w/n,y+.005,z-d/2+(j+.5)*d/m,w/n-.012,.019,d/m-.013,pick(['#ba917b','#ca9d86','#c3a18a','#c9aa98']))
  }
  function strip(x,z,u,v,w){
    const n=Math.ceil(hypot(u-x,v-z)/3),dx=(u-x)/n,dz=(v-z)/n
    const a=w*dz/hypot(dx,dz)/2,b=-w*dx/hypot(dx,dz)/2
    for(let i=0;i<n;i++){
      const X=x+dx*i,Z=z+dz*i
      path([[X+a,Z+b],[X+dx+a,Z+dz+b],[X+dx-a,Z+dz-b],[X-a,Z-b]])
    }
  }
  strip(0,3.98,0,10,2.1)
  strip(0,7,4.19,6.9,1.66)
  strip(4.19,6.9,3.95,-41.2,1.68)
  strip(4,-17.5,-7,-17.5,1.83)
  strip(4,-29.5,-5.2,-29.5,1.63)
  strip(3.95,-41.2,3.7,-43.4,2.14)
  strip(4,-5,-1.35,-5,1.62)
  strip(0,9.6,-7.4,9.6,2.16)
  // A masonry information office and a canopied pass booth.
  function office(x,z,w,d,y,pass){
    const front=z+d/2,back=z-d/2
    pad(x,z,w,d,y,baseColour)
    const trim=pass?teal:brick
    for(const a of sides){
      mass(x+a*(w/2-.11),z,.22,d,y,3.01,brick)
      const len=w/2-.95,u=x+a*(.95+len/2)
      mass(u,front-.1,len,.2,y,.98,brick)
      block(u,y+2.68,front-.1,len,.2+.45,.21,brick)
      for(let j=-2;j<=2;j++)mass(u+j*len/5,front-.09,.041,.071,y+.96,1.4,iron)
      block(u,y+1,front-.03,len,.12,.56,cream)
      block(u,y+2.32,front-.09,len,.11,.18,iron)
      for(let j=0;j<4;j++)for(let n=0;n<6;n++)
        block(u-len/2+(n+.5)*len/6,y+.126+j*.239,front+.012,len/6-.018,.214,.046,pick([brick,'#994838','#b9694c']))
      for(let j=0;j<12;j++)for(let n=0;n<10;n++)
        block(x+a*w/2,y+.12+j*.247,back+(n+.5)*d/10,.046,.225,d/10-.019,pick([brick,'#914638','#b9694c']))
      mass(u,front-3.55,len,.57,y,.9,trim)
      block(u,y+.96,front-3.55,len+.08,.093,.72,cream)
      block(u,y+1.31,front-3.63,.64,.51,.1,coal)
      mass(x+a*(w/2-.57),back+.62,.64,.63,y,1.88,iron)
      for(let k=0;k<5;k++)block(x+a*(w/2-.57),y+.21+k*.35,back+.95,.51,.31,.05,cream)
    }
    mass(x,back+.1,w,.2,y,3.02,brick)
    block(x,y+2.7,front-.08,1.9,.61,.24,brick)
    block(x,y+3.12,z,w+.84,.24,d+.87,baseColour)
    block(x,y+3.26,z,w+.9,.12,d+.92,cream)
    block(x,y+2.71,front+.075,1.53,.49,.05,pass?teal:blue)
    if(!pass){
      block(x,y+2.82,front+.117,.093,.09,.04,cream)
      block(x,y+2.63,front+.117,.09,.2,.04,cream)
      // Separate workrooms with an open internal doorway.
      mass(x,back+.48,.12,.91,y,2.85,brick)
      block(x,y+2.67,back+1.53,.12,.66,1.32,brick)
    }else{
      for(let j=0;j<11;j++)block(x,y+3.68-.033*(j-5)**2,front+.29+j*.25,w+.68,.12,.32,teal)
      for(const a of sides)mass(x+a*3.64,front+2.65,.09,.09,y-.25,3.26,teal)
    }
  }
  const baseColour='#a4927b'
  office(0,0,7.2,6,H,false)
  stairs(0,0,0,4,3,2.28,0,H,2)
  office(3.7,-46.7,7.6,6.6,grade(3.7,-43.4)+.13,true)
  // Platform runs are segmented to follow local grade under the shade roofs.
  for(const [x,z,len] of [[6.6,-21,28],[31.9,-7.5,27]]){
    for(let i=0;i<14;i++){
      const v=z-len/2+(i+.5)*len/14,h=grade(x,v)+.12
      pad(x,v,3.2,len/14,h,baseColour)
      for(let n=0;n<6;n++)block(x+1.19,h+.028,v+(n-2.5)*.3,.29,.023,.276,'#d4b26c')
    }
    for(const a of sides){
      const v=z+a*6.6,h=grade(x,v)+.12
      for(const u of [-4,0,4]){
        mass(x-.96,v+u,.13,.16,h-.34,3.1,iron)
        block(x,h+2.66,v+u,3.19,.16,.14,iron)
      }
      block(x,h+2.81,v,3.37,.14,9.3,cream)
      for(let j=-11;j<=11;j++)block(x,h+2.91,v+j*.397,3.49,.076,.086,baseColour)
      for(const b of sides){
        const t=v+2*b
        block(x-.99,h+1.52,t,.1,1.8,3.72,iron)
        block(x-.925,h+1.51,t,.045,1.59,3.51,b<0?teal:blue)
        for(let j=0;j<5;j++)block(x-.891,h+1.07+j*.23,t,.025,.068,2.87-j*.29,cream)
        mass(x-.67,t,.63,3.37,h,.49,baseColour)
        block(x-.67,h+.52,t,.69,.092,3.52,cream)
      }
    }
  }
  function wash(x,z,w,d,accessible){
    const front=z+d/2,y=grade(x,front)+.105
    pad(x,z,w,d,y,baseColour)
    for(const a of sides){
      mass(x+a*(w/2-.095),z,.19,d,y,2.8,brick)
      mass(x+a*(.4+w/4),front-.1,w/2-.8,.2,y,2.8,brick)
    }
    mass(x,z-d/2+.1,w,.2,y,2.8,brick)
    block(x,y+2.88,z,w+.42,.19,d+.56,accessible?ochre:iron)
    block(x,y+2.56,front,1.6,.5,.21,accessible?ochre:teal)
    for(let i=0;i<5;i++)block(x-.64+i*.32,y+2.59,front+.12,.17,.24,.054,cream)
    mass(x-.69,z-d*.24,.58,.75,y,.48,cream)
    block(x-.69,y+.7,z-d*.3,.55,.6,.22,cream)
    mass(x+w/2-.49,z+.29,.52,.85,y,.87,cream)
    block(x+w/2-.51,y+.88,z+.29,.35,.05,.61,blue)
    block(x+w/2-.24,y+1.52,z+.29,.06,.85,.78,'#94b3b2')
    if(!accessible)mass(x+.16,z-1.83,.085,2.18,y,1.94,teal)
  }
  wash(-6.9,-22,3.4,6,false)
  wash(-3.5,-22,3.4,6,false)
  wash(-5.2,-33,4.6,4,true)
  const water=grade(-1.5,-5.3)
  pad(-1.5,-5.3,2.4,2,water+.072,iron)
  mass(-1.5,-5.3,2.18,.66,water-.26,2.31,iron)
  block(-1.5,water+.76,-4.84,2.31,.15,.54,cream)
  for(let j=-2;j<=2;j++)block(-1.5+j*.39,water+1.16,-4.86,.06,.13,.32,baseColour)
  const kY=grade(11,30)+.13
  pad(11,31.6,4,3.2,kY,baseColour)
  for(const a of sides){
    mass(11+a*1.91,31.6,.18,3.2,kY,2.79,blue)
    mass(11+a*1.31,30.19,1.2,.36,kY,1,blue)
    for(let j=0;j<5;j++)block(11+a*1.31,kY+.19+j*.34,32.71,1.12,.29,.45,pick([teal,brick,ochre]))
  }
  mass(11,33.1,4,.2,kY,2.8,iron)
  block(11,kY+2.87,31.43,4.53,.15,4.22,blue)
}
