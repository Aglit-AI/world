// Ellsworth west frontage. OSM contributors, Google aerial and Jan 2019 Street View.
// Rear fenestration, parapet heights, 2612 entry behind foliage and planting depths inferred.
import {installed,replaceDefault} from '../outline.js'
const sites=[
 [819915212,3.55,[[2869,6624],[2463,6530],[2062,6956],[1839,8494],[2574,8664]]],
 [819915560,6.25,[[4529,6822],[3087,6591],[2998,7489],[4439,7719]]]
]
function edge([x,z],[u,v]){
 const L=Math.hypot(u-x,v-z),c=(u-x)/L,s=(v-z)/L
 return {L,c,s,x,z,point:(t,d)=>[x+c*t+s*d,z+s*t-c*d],
  local:(X,Z)=>[(X-x)*c+(Z-z)*s,(X-x)*s-(Z-z)*c]}
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [id,height,points] of sites){
  const anchors=points.map(([a,b])=>frame.position(37.862+a/1e7,-122.262-b/1e7))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length===1&&anchors.every(([x,z])=>h.rim[0].some(([u,v])=>Math.hypot(x-u,z-v)<1.05)))hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
   h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||
   (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const ring=h.rim[0],big=id===819915560
  const [a,b]=anchors.map(([x,z])=>ring.reduce((m,p)=>Math.hypot(p[0]-x,p[1]-z)<Math.hypot(m[0]-x,m[1]-z)?p:m))
  const front=edge(a,b),W=front.L,door=W*(big?.48:.67)
  if(front.s<.9||W<(big?14:3.8)||W>(big?18:6))continue
  const walls=[front]
  let found=false
  ring.forEach((p,k)=>{
   const q=ring[(k+1)%ring.length]
   if((p===a&&q===b)||(p===b&&q===a))found=true
   else if(Math.hypot(p[0]-q[0],p[1]-q[1])>.05)walls.push(edge(p,q))
  })
  if(!found)continue
  const radius=big?.93:.7,tree=big?W*.8:W*.16
  function blockedAt(x,z){
   const [t,d]=front.local(x,z)
   if(Math.hypot(t-tree,d-1.46)<.17)return true
   if(d<0&&d>-.82&&Math.abs(Math.abs(t-door)-radius)<.1)return true
   return walls.some(e=>{
    const [u,v]=e.local(x,z)
    return Math.abs(v)<.12&&u>-.08&&u<e.L+.08&&(e!==front||Math.abs(u-door)>radius)
   })
  }
  function draw(b,{T,box,tri,ground,glassSheet}){
   const base=b.base??ground(b.x,b.z),H=(b.eave??base+height)-base
   const stucco=big?'#e6dfce':'#b49d75',trim='#f3ecdc',glass='#435663'
   const rim=b.rim[0]
   for(const f of T.ShapeUtils.triangulateShape(rim.map(p=>new T.Vector2(...p)),[])){
    const [p,q,r]=f.map(k=>[rim[k][0],base+H,rim[k][1]])
    tri(p,r,q,'#c3bfb3')
   }
   for(const e of walls){
    const {L,c,s}=e,yaw=-Math.atan2(s,c)
    function put(t,y,d,w,h,l,color){
     const [x,z]=e.point(t,d)
     if(w>0&&h>0)box(x,base+y,z,w,h,l,yaw,color)
    }
    const grade=(t,d)=>ground(...e.point(t,d))-base
    const wall=(l,r,lo,hi)=>put((l+r)/2,(hi+lo)/2,0,r-l,hi-lo,.18,stucco)
    const low=Math.min(-.25,grade(0,0)-.15,grade(L,0)-.15)
    put(L/2,H+.11,0,L+.07,.22,.2,stucco)
    put(L/2,H+.245,0,L+.1,.06,.25,trim)
    const n=Math.floor(L/2.85)
    function bays(left,right){
     let cursor=left
     for(let k=0;k<n;k++){
      const t=L*(k+.5)/n
      if(t-.95<left||t+.95>right)continue
      wall(cursor,t-.8,low,H)
      cursor=t+.8
      let bottom=low
      for(let level=0;level<(big?2:1);level++){
       const y=1.63+level*2.97
       wall(t-.8,t+.8,bottom,y-.81)
       bottom=y+.81
       const corner=u=>{
        const [x,z]=e.point(u,0)
        return [x,base+y-.76,z]
       }
       glassSheet(corner(t-.75),corner(t+.75),1.52)
       for(const side of [-1,1]){
        put(t+side*.77,y,0,.07,1.62,.24,trim)
        put(t,y+side*.78,0,1.6,.07,.25,trim)
       }
       put(t,y,0,.055,1.5,.12,trim)
       put(t,y+.11,0,1.5,.05,.12,trim)
       put(t,y-.84,0,1.78,.09,.34,trim)
      }
      wall(t-.8,t+.8,bottom,H)
     }
     wall(cursor,right,low,H)
    }
    if(e!==front)bays(0,L)
    else{
     bays(0,door-radius)
     bays(door+radius,L)
     const sill=grade(door,0),spring=sill+2.12
     for(let k=0;k<24;k++){
      const u=radius*((k+.5)/12-1)
      const top=spring+(big?Math.sqrt(radius*radius-u*u):0)
      wall(door+u-radius/24,door+u+radius/24,top,H)
      if(big)put(door+u,top+.058,.11,radius/12+.005,.12,.12,trim)
     }
     for(const side of [-1,1]){
      put(door+side*radius,sill+1.06,-.41,.12,2.12,.82,stucco)
      put(door+side*(radius+.065),sill+1.06,.105,.13,2.12,.13,trim)
     }
     put(door,sill+.015,-.38,2*radius,.04,.92,'#938574')
     put(door,sill+1.05,-.82,2*radius,2.1,.08,'#684738')
     put(door,sill+1.5,-.77,.7,.8,.04,glass)
     if(big)put(door,sill+2.62,-.82,2*radius,1,.09,stucco)
    }
    if(e!==front)continue
    for(let k=0;k<6;k++){
     const d=.2+k*.4
     put(door,grade(door,d)+.012,d,1.34,.03,.392,big?'#aaa395':'#b48269')
    }
    for(let t=.4;t<W;t+=.62){
     if(Math.abs(t-door)<radius+.45)continue
     const g=grade(t,.72),h=big?1.08:.32+.28*Math.sin(4*t)**2
     put(t,g+.04,.72,.65,.08,1.15,'#66513a')
     put(t,g+h*.42,.72,.665,h*.84,.76,'#485d32')
     for(let j=0;j<3;j++)leaf(t+.2*(j-1),g+h*.84,.84+.17*Math.sin(t*12+j),.35,.21+.09*Math.sin(7*t+j),j)
    }
    // Tapered limbs and layered evergreen sprays, with a sparse winter crown at 2608.
    function point(t,y,d){
     const [x,z]=e.point(t,d)
     return [x,base+y,z]
    }
    function taper(a,b,r,R,color){
     const ring=(p,w,k)=>point(p[0]+w*Math.cos(k),p[1],p[2]+w*Math.sin(k))
     for(let i=0;i<6;i++){
      const u=i*Math.PI/3,v=(i+1)*Math.PI/3
      const A=ring(a,r,u),B=ring(a,r,v),C=ring(b,R,v),D=ring(b,R,u)
      tri(A,D,C,color)
      tri(A,C,B,color)
     }
    }
    function leaf(t,y,d,r,h,k){
     const mid=[t,y,d]
     taper([t,y-h,d],mid,0,r,['#35482c','#425832','#4a6039'][k%3])
     taper(mid,[t+.08*r,y+h,d],r,0,['#59753e','#678049','#52693a'][k%3])
    }
    const g=grade(tree,1.46),bark=big?'#886f58':'#574633'
    const root=[tree,g-.08,1.46],fork=[tree-.08,g+1.64,1.46]
    taper(root,[tree,g+.28,1.46],.25,.12,bark)
    taper([tree,g+.28,1.46],fork,.12,.092,bark)
    taper(fork,[tree+.1,g+4.7,1.42],.093,.019,bark)
    for(let k=0;k<12;k++){
     const a=k*2.4,x=Math.cos(a),z=Math.sin(a),y=g+1.65+k*.18
     const joint=[tree+.69*x,y+.78,1.46+.56*z]
     taper([tree-.08+.01*k,y,1.46],joint,.061,.035,bark)
     for(const side of [-1,1]){
      const t=tree+1.16*x+.32*side*z,d=1.46+.86*z-.32*side*x
      const end=[t,y+1.38+.2*side,d]
      taper(joint,end,.037,.014,bark)
      if(!big||k%4===1)leaf(t,end[1],d,big?.32:.83,big?.27:.71,k)
      else for(const j of [-1,1])taper(end,[t+.29*j,end[1]+.48+.14*j,d+.2*z],.015,0,bark)
     }
    }
    if(!big)for(let k=0;k<9;k++){
     const t=.3+.16*k
     leaf(t,grade(t,1)+.98+.3*Math.sin(k),1+.26*Math.cos(k),.56,.94,k)
    }
   }
  }
  replaceDefault(cell,h,{id:'ellsworth-'+id,height,draw,blockedAt})
 }
}
