// Hawthorne Terrace. OSM contributors, Google aerial and March 2025 Street View.
// Rear fenestration, ridge heights, planting depths and gate setbacks inferred.
import {installed,replaceDefault} from '../outline.js'
const plans=[
 [[4460,6567],[4390,6560],[4421,6033],[3880,5982],[3869,6175],[3455,6136],[3437,6444],[3352,6436],[3289,7514],[4399,7618]],
 [[2290,7265],[2296,7162],[2543,7186],[2598,6286],[2839,6310],[2853,6081],[2553,6051],[2598,5327],[2002,5268],[1967,5834],[1406,5778],[1326,7063],[1707,7101],[1700,7206]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 plans.forEach((plan,t)=>{
  const pts=plan.map(([a,b])=>frame.position(37.88+a/1e7,-122.262-b/1e7))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const ring=h.rim?.[0]
   if(h.rim?.length!==1||ring.length!==pts.length)continue
   const p=pts.map(([x,z])=>ring.find(([u,v])=>Math.hypot(u-x,v-z)<.39))
   if(p.every(Boolean)&&new Set(p).size===pts.length)hits.push({cell,h,p})
  }
  if(hits.length!==1)return
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const edges=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   return {x,z,a,b,L,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
  })
  const door=t?9:2, lane=t?7:4
  // Evergreen screen beside the garage and the broadleaf by the brick drive.
  const tree=edges[door].at(t?-7.55:5.37,t?5.32:4.85)
  function blockedAt(X,Z){
   if(Math.hypot(X-tree[0],Z-tree[1])<.32)return true
   return edges.some(({x,z,a,b,L},n)=>{
    const s=(X-x)*a+(Z-z)*b,d=(X-x)*b-(Z-z)*a
    return s>-.12&&s<L+.12&&Math.abs(d)<.17&&(n!==door||Math.abs(s-L/2)>.56)
   })
  }
  function draw(B,{box,ground,tri,glassSheet}){
   const wall=t?'#e5d6bd':'#d6dfda',trim=t?'#464f50':'#506665',roof=t?'#aa5d42':'#686968'
   const base=B.base,top=base+6.35
   function pane(at,l,r,d,y,height){
    const [x,z]=at(l,d),[u,v]=at(r,d)
    glassSheet([x,y,z],[u,y,v],height)
   }
   // Split concave plans into horizontal spans at each vertex.
   const levels=[...new Set(p.map(q=>q[1]))].sort((a,b)=>a-b)
   for(let i=1;i<levels.length;i++){
    const lo=levels[i-1],hi=levels[i],mid=(lo+hi)/2
    const cuts=edges.filter(e=>(e.z>mid)!==(e.z+e.b*e.L>mid))
     .map(e=>z=>e.x+(z-e.z)*e.a/e.b).sort((a,b)=>a(mid)-b(mid))
    for(let j=0;j+1<cuts.length;j+=2){
     const l=cuts[j],r=cuts[j+1]
     for(const y of [base+.01,base+(t?2.83:3.06)]){
      const a=[l(lo),y,lo],b=[r(lo),y,lo],c=[r(hi),y,hi],d=[l(hi),y,hi]
      if(b[0]-a[0]>.001)tri(a,c,b,'#aa9176',true)
      if(c[0]-d[0]>.001)tri(a,d,c,'#aa9176',true)
     }
    }
   }
   edges.forEach(({at,L,a,b},n)=>{
    const put=(s,d,y,w,h,r,c)=>{const [x,z]=at(s,d);box(x,y+h/2,z,w,h,r,Math.atan2(-b,a),c)}
    const m=L/2,garage=t&&n===7,low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.24
    const high=t&&n>=6&&n<=8?base+2.85:top
    put(m,0,low,L+.04,base-low,.22,'#938c80')
    if(n===door){
     for(const k of [-1,1]){
      put(m+k*(m+.6)/2,0,base,m-.6,2.32,.2,wall)
      put(m+k*.6,.04,base,.09,2.34,.28,trim)
     }
     put(m,-.25,base+2.32,1.45,.13,.85,trim)
     put(m-.5,-.38,base,.08,2.26,.63,'#533e31')
     for(let k=0;k<4;k++){
      const d=.34+k*.38,g=ground(...at(m,d))
      put(m,d,g-.08,1.75,.09+Math.max(0,base-g)*(1-k/4),.4,'#a48c77')
     }
    }
    // Cut the full thickness of each wall, including the siding.
    function solid(left,right,bottom,cap){
     if(right<=left||cap<=bottom)return
     const s=(left+right)/2,w=right-left
     put(s,0,bottom,w,cap-bottom,.21,wall)
     if(!t)for(let y=base+.2;y<top-.2;y+=.22)
      if(y>bottom&&y+.02<cap)put(s,.108,y,w,.019,.022,'#b4c1ba')
    }
    if(high<top||L<2)solid(0,L,base,high)
    else for(let floor=0;floor<2;floor++){
     const bottom=base+floor*3.06,cap=floor?high:base+3.06
     if(!floor&&n===door){
      solid(0,L,base+2.32,cap)
      continue
     }
     const count=Math.max(1,Math.round(L/2.65)),span=L/count
     for(let k=0;k<count;k++){
      const s=span*(k+.5),y=bottom+.97
      solid(k*span,s-.53,bottom,cap)
      solid(s+.53,(k+1)*span,bottom,cap)
      solid(s-.53,s+.53,bottom,y)
      solid(s-.53,s+.53,y+1.49,cap)
      pane(at,s-.53,s+.53,-.025,y,1.49)
      for(const side of [-1,1])put(s+side*.57,.099,y-.085,.08,1.66,.09,trim)
      for(const edge of [y-.085,y+1.49])put(s,.099,edge,1.06,.085,.09,trim)
      put(s,.016,y,.038,1.49,.068,trim)
      put(s,.016,y+.94,1.06,.043,.068,trim)
      put(s,.107,y-.14,1.39,.06,.26,wall)
     }
    }
    put(m,.07,high-.19,L+.21,.19,.32,trim)
    if(garage){
     put(m,.13,base,L-.65,2.43,.1,'#596664')
     for(let k=1;k<10;k++)put(m,.19,base+k*.24,L-.67,.022,.03,trim)
     for(let k=0;k<13;k++)put(.32+k*(L-.64)/12,.19,base+2.47,.57,.23+.16*Math.sin(k*2),.36,k%2?'#42512b':'#687137')
    }
    if(t&&n===door){
     put(m,.53,base+3,L,.17,1.22,trim)
     for(let s=.1;s<L;s+=.17)put(s,1.09,base+3.14,.035,.94,.035,trim)
     put(m,1.09,base+4.05,L,.08,.08,trim)
     for(const s of [.14,L-.14])put(s,1.05,base+3.12,.13,3.12,.13,trim)
    }
    if(t&&(n===6||n===8)){
     const run=n===6?L-5.55:5.55-L
     if(run>0)put(n===6?run/2:L+run/2,0,high,run+.12,top-high,.22,wall)
    }
    if(n===lane||n===door){
     const len=n===lane?(t?1.5:8):t?6.5:7
     for(let k=0;k<len*2;k++){
      const d=.25+k*.5,g=ground(...at(m,d))
      put(m,d,g-.05,n===lane?L-.25:1.55,.085,.52,t?'#bcb1a0':'#a17e62')
      if(n===door&&k>2&&k<len*2-1)for(const side of [-1,1]){
       const s=m+side*1.32,y=ground(...at(s,d))
       put(s,d,y-.05,.89,.15,.55,'#564531')
       for(let f=0;f<3;f++)put(s+.15*Math.sin(k+f),d+.11*f,y+.08+f*.15,.79-f*.12,(t?.85:.32)+.15*Math.cos(k),.57,['#46562e','#5b7038','#738346'][f])
      }
     }
    }
   })
   const [tx,tz]=tree,ty=ground(tx,tz)
   function limb(start,end,r,R){
    const ring=(p,k,w)=>[p[0]+w*Math.cos(k*Math.PI/3),p[1],p[2]+w*Math.sin(k*Math.PI/3)]
    for(let k=0;k<6;k++){
     const a=ring(start,k,r),b=ring(start,k+1,r),c=ring(end,k,R),d=ring(end,k+1,R)
     const bark=k%2?'#75604b':'#68523e'
     tri(a,b,c,bark,true)
     tri(b,d,c,bark,true)
    }
   }
   const trunk=y=>[tx+.06*y,ty+y,tz-.03*y]
   limb(trunk(-.16),trunk(.46),.42,.21)
   limb(trunk(.46),trunk(6.8),.21,.04)
   for(let k=0;k<13;k++){
    const y=(t?1.1:2.65)+k*(t?.42:.3),ang=k*2.4
    const reach=(t?1.13:2.18)*(1-.043*k)
    const fork=(d,h)=>[trunk(y)[0]+reach*d*Math.cos(ang),ty+y+h,trunk(y)[2]+reach*d*Math.sin(ang)]
    limb(trunk(y),fork(.64,.71),.094,.042)
    for(const side of [-1,1]){
     const tip=fork(1,1.36+side*.22)
     tip[0]+=side*.44*Math.sin(ang)
     tip[2]-=side*.44*Math.cos(ang)
     limb(fork(.64,.71),tip,.044,.012)
     for(let j=0;j<7;j++){
      const u=ang+j*2.4,scale=t?.76:1
      box(tip[0]+.52*Math.cos(u),tip[1]+.14*j,tip[2]+.46*Math.sin(u),scale,.6,scale*.8,u,['#364926','#53652f','#67783b','#465a2a'][j%4])
     }
    }
   }
   // Roof rectangles in metres from the east corner, axes along the street and back.
   const {at}=edges[t?7:2]
   function hip(s,e,d,f,y,r,c){
    const pt=(u,v,h)=>{const [x,z]=at(u,-v);return [x,h,z]}
    const corners=[[s,d],[e,d],[e,f],[s,f]].map(([u,v])=>pt(u,v,y))
    const half=Math.min(e-s,f-d)*.46
    const A=pt(s+half,(d+f)/2,y+r),D=pt(e-half,(d+f)/2,y+r)
    for(let k=0;k<4;k++){
     const a=corners[k],b=corners[(k+1)%4],q=k===1||k===2?D:A
     tri(a,b,q,k%2?c:roof,true)
     if(k%2===0)tri(b,k===0?D:A,q,roof,true)
     if(k%2===0)tri(a,corners[(k+2)%4],b,trim,true)
    }
   }
   if(t){
    // Low street-facing gable with clay barrel tiles and a planted fascia.
    const point=(s,d,y)=>{const [x,z]=at(s,d);return [x,base+y,z]}
    for(const side of [-1,1]){
     const ridge=point(3.32,.34,4.03),rear=point(3.32,-5.72,4.03)
     const end=3.32+side*3.61
     const eave=point(end,.34,2.85),back=point(end,-5.72,2.85)
     tri(ridge,eave,back,roof,true)
     tri(back,rear,ridge,roof,true)
     tri(point(3.32,.13,4.03),point(end,.13,2.85),point(3.32,.13,2.85),wall,true)
     for(let k=0;k<28;k++){
      const s=3.32+side*k*.13,y=4.04-k*.13*1.18/3.61
      const [x,z]=at(s,-2.69)
      box(x,base+y,z,.078,.068,6.11,Math.atan2(-edges[7].b,edges[7].a),k%3?'#c17950':'#b46847')
     }
    }
    hip(-4.04,14,4.96,17.6,top,1.63,'#bc7856')
    // Upper wall behind the lower garage.
    const yaw=Math.atan2(-edges[7].b,edges[7].a)
    function pier(l,r,y,h){
     const [x,z]=at((l+r)/2,-5.65)
     box(x,base+y+h/2,z,r-l,h,.22,yaw,wall)
    }
    pier(-.35,6.65,2.79,1.5)
    pier(-.35,1.1,4.29,2.06)
    pier(1.9,2.15,4.29,2.06)
    pier(2.95,6.65,4.29,2.06)
    for(const s of [1.5,2.55]){
     pane(at,s-.4,s+.4,-5.68,base+4.29,1.42)
     for(let k=0;k<24;k++){
      const l=s-.4+k/30,r=l+1/30
      const rise=1.02+Math.sqrt(.16-((l+r)/2-s)**2)
      pier(l,r,4.29+rise,2.06-rise)
     }
     for(const shift of [-.2,0,.2]){
      const [x,z]=at(s+shift,-5.63)
      box(x,base+4.94,z,.025,1.3,.032,yaw,trim)
     }
    }
   }else{
    hip(-1.17,12.73,4.15,14.14,top,2.25,'#797a77')
    hip(-.34,6.44,-.38,6,top,1.48,'#737573')
    hip(5.6,11,1.36,6.7,top,1.13,'#787873')
   }
   const [x,z]=at(1,-8)
   box(x,top+1.22,z,.82,2.54,.81,0,wall)
   box(x,top+2.53,z,.98,.14,.94,0,trim)
  }
  replaceDefault(cell,h,{id:t?'hawthorne1550':'hawthorne1542',height:t?8.9:9,draw,blockedAt})
 })
}
