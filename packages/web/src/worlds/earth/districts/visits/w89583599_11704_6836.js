// Balban complex. OSM way 89583599 covers central ruin and east annex only.
// Archnet 21965, Kevin Standage KSP1270–1288. West annex and varying wall loss interpreted.
const id='w89583599',name='Tomb of Balban',owner=11704,lat=28.519675,lon=77.18875552,angle=.0245
const W=14,D=8,H=.26,toe=9.23,round=false,high=8.97,entry=2.86,axis=0
const anchors=[[-8,-8],[14,-8],[14,8],[-8,8]]
const grove=[[-16.2,8.3],[17,10.2],[14,-8],[-17.1,-6.8],[9.72,16.2],[-10,19.3]]
const layout=[["G", "Ruins", 0.26, [["Central chamber", -6.9, -6.9, 13.8, 13.8], ["West chamber", -14, -4, 7.1, 8], ["East chamber", 6.9, -4, 7.1, 8], ["Threshold", -8, -8, 16, 16]], [[0, 7, 2.86, 0], [0, -7, 2.86, 0], [7, 0, 0, 2.86], [-7, 0, 0, 2.86], [10.8, 4, 2.1, 0], [-10.8, 4, 2.1, 0]]]]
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
  let host
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(!r||r.length!==4||!r.every(p=>anchors.some(([x,z])=>{
      const [u,v]=local(...p)
      return hypot(x-u,z-v)<.91
    })))continue
    if(host||preserved(h)||h.authored||h.lift||h.part||h.profile||h.campusArt||h.model||h.edited||h.entryId||h.residence||h.reviewedShell||h.outlets?.length)return
    host={cell,h}
  }
  if(!host)return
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
    if(abs(x)<2&&z>4&&z<33)return true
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-7.99,7.99,-7.99,7.99],[-14,14,-3.99,3.99]])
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
    hit(x,z,w,d,bottom,h,0,{noGrip:false,masonry:true})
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

  const hues=['#947861','#997353','#ab8266','#715e50','#b99269','#766452','#80614b']
  const red='#995238',ochre='#c58f64',earth='#8b7850'
  deck(0,0,16,16,H,-1.21,earth)
  for(const s of sides)deck(s*11,0,6,8,H,-1.21,earth)
  stairs(0,0,0,toe,D,3,0,H,2)
  stairs(PI,0,0,toe,D,3,ground(...world(0,-toe))-Y,H,2)
  // Rubble courses with locally chipped crowns, through openings on all four sides.
  function remnant(x,z,w,d,h,rough=.14){
    block(x,H+h/2,z,w,h,d,'#695845')
    hit(x,z,w,d,H,H+h,0,{noGrip:false,masonry:true})
    const hor=w>d,n=Math.ceil((hor?w:d)/.57),m=Math.ceil(h/.366)
    // Stagger bedding joints and break the crown in groups, following the rubble photographs.
    const span=hor?w:d
    for(let j=0;j<m;j++){
      let v=-span/2
      while(v<span/2-.001){
        let len=min(.23+.62*rnd(),span/2-v)
        if(span/2-v-len<.19)len=span/2-v
        const t=v+len/2,y=H+(j+.5)*h/m,r=.036+rnd()*.117
        block(x+(hor?t:0),y,z+(hor?0:t),hor?len-.022:w+r,h/m-.024,hor?d+r:len-.022,pick(hues))
        if(j===m-1){
          const cap=rough*(.51+.29*sin(t*2.4)+.2*rnd())
          block(x+(hor?t:0),H+h+cap/2,z+(hor?0:t),hor?len-.018:w,cap+.034,hor?d:len-.018,pick(hues))
          block(x+(hor?t:0),H+h+cap,z+(hor?0:t),len*.82,.105+rnd()*.26,.38,pick(hues),rnd())
        }
        v+=len
      }
    }
  }
  function portal(t){
    const c=cos(t),s=sin(t)
    const pt=(x,y,z)=>P(c*x-s*z,H+y,s*x+c*z)
    const pair=(a,b,c,d,col)=>{quad(a,b,c,d,col);quad(d,c,b,a,col)}
    for(const sign of sides){
      for(let j=0;j<13;j++){
        const p=(i,r,z)=>{const q=i/13;return pt(sign*(1.43+r)*(1-q*q),2.83+(1.65+r)*q,z)}
        const tone=pick(hues)
        pair(p(j,0,5.8),p(j+1,0,5.8),p(j+1,0,8),p(j,0,8),tone)
        for(const v of [5.79,8.01]){
          const top=i=>pt(sign*1.93*(1-(i/13)**2),6.61,v)
          pair(p(j,0,v),p(j+1,0,v),p(j+1,.5,v),p(j,.5,v),tone)
          const at=(k,n)=>{
            const A=p(k,.5,v),B=top(k),q=n/7
            return A.map((val,i)=>val+(B[i]-val)*q)
          }
          for(let n=0;n<7;n++)pair(at(j,n),at(j+1,n),at(j+1,n+1),at(j,n+1),pick(hues))
          for(const extra of [-.018,.255]){
            const a=(i,r)=>pt(sign*(3.93+r)*(1-(i/13)**2),3.07+(3.24+r)*i/13,v<6?5.692-r*.1:8.12+r*.1)
            pair(a(j,extra),a(j+1,extra),a(j+1,extra+.244),a(j,extra+.244),pick(hues))
          }
        }
      }
      for(let j=0;j<9;j++){
        const u=sign*1.65
        block(c*u-s*6.9,H+.159+j*.314,s*u+c*6.9,.437,.304,2.31,pick(hues),t)
      }
    }
    hit(-s*6.9,c*6.9,2.86,2.2,H+2.83,H+6.61,t)
    block(-s*6.9,H+5.79,c*6.9,3.87,1.64,2.2,pick(hues),t)
    for(let i=-3;i<=3;i++)block(c*i*.548-s*6.9,H+6.72,s*i*.548+c*6.9,.54,.35+rnd()*.37,2.16,pick(hues),t)
  }
  for(let i=0;i<4;i++)portal(i*PI/2)
  for(const s of sides){
    for(const u of sides){
      remnant(s*4.715,u*6.9,6.57,2.2,6.46+rnd()*.71,.76)
      remnant(u*6.9,s*3.615,2.2,4.37,6.58+rnd()*.8,.73)
    }
    remnant(13.59*s,0,.82,8,s<0?1.34:3.21,.56)
    remnant(10.55*s,-3.61,5.1,.78,s<0?1.78:3.17,.54)
    for(const j of [8.88,12.72])remnant(j*s,3.61,1.74,.78,1.37+rnd()*1.61,.48)
    stairs(0,s*10.8,0,5.04,4,1.95,ground(...world(s*10.8,5.04))-Y,H,2)
  }
  // The central grave no longer survives. Preserve the red sandstone memorial in the west.
  for(const [y,w,h,d] of [[.075,1.83,.15,3.45],[.217,1.59,.14,3.17],[.453,1.29,.356,2.82],[.691,1.43,.126,3],[.803,1.18,.106,2.64]]){
    block(-11,H+y,-.5,w,h,d,y>.7?ochre:red)
  }
  hit(-11,-.5,1.83,3.45,H,H+.89)
  for(const s of sides)for(let i=0;i<12;i++)block(-11+s*.66,H+.46,-1.77+i*.228,.039,.18,.116,ochre)
  for(let i=0;i<192;i++){
    const x=rnd()*10-5,z=rnd()*10-5
    if(abs(x)<1.42||abs(z)<1.28)continue
    block(x,H+.018,z,.074+rnd()*.28,.041,.17,pick([earth,'#808047','#798044','#947b4a']),rnd()*3)
  }
  for(const s of sides)for(let j=0;j<4;j++)for(let i=-2;i<=2;i++)
    block(i*.55,H+.018,s*(7.64-j*.54),.539,.044,.531,pick(hues))
  for(let i=0;i<12;i++){
    const z=toe+2.57*i
    path([[-1.51,z],[1.51,z],[1.51,z+2.57],[-1.51,z+2.57]])
  }
  path([[-1.53,-9.21],[1.53,-9.21],[1.3,-14.73],[-1.3,-14.73]])
}
