// Virginia St, OSM contributors and March 2025 Street View. Rear bays, heights and planting depths inferred.
import {installed,replaceDefault} from '../outline.js'
const sites=[
[826209221,7,[[3424,3293],[3425,3296],[3422,3296],[3421,3294],[3410,3296],[3415,3323],[3418,3323],[3420,3340],[3440,3337],[3437,3319],[3440,3319],[3435,3292]]],
[826209228,10,[[3406,3306],[3403,3287],[3343,3297],[3346,3315],[3362,3313],[3362,3315],[3364,3316],[3366,3315],[3368,3324],[3359,3326],[3363,3348],[3403,3341],[3399,3319],[3389,3320],[3387,3309],[3398,3307],[3400,3308],[3403,3308]]]]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const [id,f,ring] of sites){
  const target=ring.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==ring.length)continue
   const p=target.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(u-x,v-z)<.42))
   if(p.every(Boolean)&&new Set(p).size===p.length)hits.push({cell,h,p})
  }
  if(hits.length!==1)continue
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||
    h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||
    h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||
    h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const apt=f===10,H=apt?11.45:8.15,w=apt?1.17:.88
  const edges=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   return {x,z,u,v,L,a,b,at:(s,d)=>[x+a*s-b*d,z+b*s+a*d]}
  })
  function blockedAt(X,Z){
   return edges.some(({x,z,L,a,b},n)=>{
    const s=(X-x)*a+(Z-z)*b,d=(Z-z)*a-(X-x)*b,m=Math.abs(s-L/2)
    if(n===f&&m<w)return m>w-.12&&d> -1&&d<1.9
    return s>-.1&&s<L+.1&&Math.abs(d)<.16
   })
  }
  function draw(B,{box,tri,ground}){
   const base=B.base,top=B.eave-(apt?.42:1.18),wall=apt?'#ded6c7':'#dec79d',trim='#f5eedc'
   // Intersect each roof strip with the concave footprint.
   const cuts=[...new Set(p.map(q=>q[1]))].sort((a,b)=>a-b)
   for(let k=1;k<cuts.length;k++){
    const l=cuts[k-1],r=cuts[k],m=(l+r)/2
    const spans=edges.filter(e=>(e.z>m)!==(e.v>m)).map(e=>z=>e.x+(z-e.z)*(e.u-e.x)/(e.v-e.z)).sort((a,b)=>a(m)-b(m))
    for(let t=0;t<spans.length;t+=2){
     const A=spans[t],C=spans[t+1],roof=apt?'#bbbaba':'#625e59'
     const a=[A(l),top,l],b=[C(l),top,l],c=[C(r),top,r],d=[A(r),top,r]
     tri(a,c,b,roof,true);tri(a,d,c,roof,true)
    }
   }
   edges.forEach(({L,a,b,at},n)=>{
    const face=n===f,m=L/2,yaw=Math.atan2(-b,a)
    function put(s,d,y,width,height,depth,c){
     const [x,z]=at(s,d)
     if(width>0&&height>0)box(x,y+height/2,z,width,height,depth,yaw,c)
    }
    function point(s,d,y){const [x,z]=at(s,d);return [x,y,z]}
    const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.35
    const door=base+(apt?.55:.96),lintel=door+2.46
    function pier(start,width){
     put(start+width/2,0,low,width,top-low,.22,wall)
     put(start+width/2,.026,low,width,base+.48-low,.23,apt?'#c8bca8':'#c7ac80')
    }
    if(face){
     pier(0,m-w);pier(m+w,m-w)
     put(m,0,lintel,2*w,top-lintel,.22,wall)
     put(m,-.48,low,2*w,door-low,1.18,'#9b5041')
     for(const side of [-1,1]){
      put(m+side*w,-.48,door,.16,2.46,1.12,wall)
      put(m+side*(w-.09),-.97,door,.1,2.4,.16,trim)
     }
     put(m,-.48,lintel,w*2,.15,1.18,wall)
     put(m,.18,lintel+.12,w*2+.55,.13,.52,trim)
     put(m-w+.28,-1,door,.45,2.31,.09,'#494541')
     for(let q=0;q<5;q++)put(m-w+.28,-.94,door+.44+q*.35,.37,.3,.035,'#71817c')
     const steps=apt?3:6,run=steps*.31,grade=ground(...at(m,run+.2))
     for(let q=0;q<steps;q++){
      const y=door+(grade-door)*q/steps
      put(m,.17+q*.31,Math.min(grade,y)-.18,2*w+.16,Math.max(0,y-grade)+.18,.33,q%2?'#994639':'#aa5244')
      for(const side of [-1,1]){
       const s=m+side*(w-.05)
       put(s,.17+q*.31,y,.034,.91,.034,'#383936')
       put(s,.17+q*.31,y+.88,.055,.065,.35,'#383936')
      }
     }
     put(m,run+.49,grade-.08,w*2,.09,1,'#aa6655')
     if(!apt){
      const A=point(-.28,.26,top),C=point(L+.28,.26,top),D=point(L+.28,-8.4,top),E=point(-.28,-8.4,top)
      const R=point(m,-2.8,B.eave),S=point(m,-6,B.eave)
      tri(A,C,R,'#625f5a',true);tri(C,D,R,'#55534f',true);tri(D,S,R,'#55534f',true)
      tri(D,E,S,'#686360',true);tri(E,A,S,'#736f67',true);tri(A,R,S,'#736f67',true)
     }
     for(const side of [-1,1]){
      const s=m+side*m*.61,y=ground(...at(s,1.16))
      put(s,1.16,y-.09,m*.68,.11,1.74,'#70533c')
      put(s,2.02,y,m*.68,.12,.1,'#994d38')
      for(let q=0;q<6;q++)plant(point(s+(q-2.5)*m*.1,1.46+.24*Math.sin(q),y),.36+.14*Math.cos(q),tri,q)
      if(!apt)tree(point(s,1.07,y),tri,side)
     }
    }else pier(0,L)
    put(m,0,top-.22,L+.16,.18,.42,trim)
    put(m,0,top-.05,L+.28,.11,.53,apt?'#eee8d9':'#524c44')
    if(apt){
     put(m,0,top,L+.06,.38,.24,wall)
     put(m,0,top+.35,L+.14,.07,.34,trim)
     if(n===11)put(L*.28,.24,low,1.2,B.eave-low+.26,.6,'#8d4838')
    }
    const bays=face?(apt?5:3):Math.floor(L/3)
    for(let level=0;level<(apt?3:2);level++)for(let q=0;q<bays;q++){
     if(face&&q===(bays-1)/2&&!level)continue
     const s=(q+.5)*L/bays,wide=face&&apt&&(q===0||q===4),width=wide?2.48:face&&!apt?1.53:.97
     const y=base+1.24+level*3.14,r=face&&!apt?1.84:1.57
     put(s,.13,y,width,r,.08,level%2?'#66767b':'#4c5b60')
     for(const side of [-1,1]){
      put(s+side*width/2,.2,y,.071,r,.1,trim)
      if(wide||face&&!apt)put(s+side*width*(wide?.31:.17),.2,y,.05,r,.08,trim)
     }
     for(const dy of [0,r])put(s,.2,y+dy,width+.14,.07,.15,trim)
     if(!wide)put(s,.2,y+r*.51,width,.044,.07,trim)
     put(s,.22,y-.07,width+.19,.072,.24,apt?'#91594c':trim)
    }
   })
  }
  replaceDefault(cell,h,{id:'virginia'+id,height:H,draw,blockedAt})
 }
}
function plant([x,y,z],r,tri,seed){
 for(let k=0;k<15;k++){
  const a=k*2.4+seed,u=Math.cos(a),v=Math.sin(a),d=r*(.4+.59*(k%7)/6)
  const tip=[x+u*d,y+r*(1.34-.77*d/r),z+v*d]
  const mid=[x+u*d*.52,y+r*.91,z+v*d*.52],c=['#52602e','#73813c','#909747','#45552c'][k%4]
  for(const side of [-1,1]){
   const edge=[mid[0]+side*v*r*.21,mid[1]-.12*r,mid[2]-side*u*r*.21]
   tri([x,y,z],edge,mid,c,true);tri(mid,edge,tip,c,true)
  }
 }
}
function tree([x,y,z],tri,side){
 function limb(A,B,r,t){
  const ring=(p,i,w)=>[p[0]+w*Math.cos(i*Math.PI/3),p[1],p[2]+w*Math.sin(i*Math.PI/3)]
  for(let i=0;i<6;i++){
   const a=ring(A,i,r),b=ring(A,i+1,r),c=ring(B,i,t),d=ring(B,i+1,t)
   const bark=i%2?'#564537':'#685346'
   tri(a,c,b,bark,true);tri(b,c,d,bark,true)
  }
 }
 let fork=[x,y+.28,z]
 limb([x,y-.12,z],fork,.32,.19)
 for(let k=0;k<8;k++){
  const a=2.4*k,u=Math.cos(a),v=Math.sin(a),next=[x+side*.14,y+1.72+.31*k,z-.08]
  limb(fork,next,.19-.018*k,.172-.018*k);fork=next
  const elbow=[fork[0]+u*.9,fork[1]+.95,z+v*.72]
  limb(fork,elbow,.095,.057)
  for(let j=-1;j<=1;j++){
   const tip=[elbow[0]+Math.cos(a+j)*1.13,elbow[1]+1.2+.42*Math.cos(k+j),elbow[2]+Math.sin(a+j)]
   limb(elbow,tip,.052,.019)
   for(let q=0;q<3;q++){
    const end=[tip[0]+.61*Math.cos(q*2+k),tip[1]+.81+.33*Math.sin(k+q),tip[2]+.58*Math.sin(q*2+k)]
    limb(tip,end,.019,.004)
    if(side<0||q===0)plant(end,side<0?.86:.56,tri,k+j+q)
   }
  }
 }
}
