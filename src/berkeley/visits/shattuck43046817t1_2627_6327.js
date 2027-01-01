// OSM contributors 43046817/18. April 2025 Shattuck panoramas facing 84 and 76 degrees,
// Esri World Imagery at 37.8652,-122.2671. Inferred heights, obscured shop
// entries, rear fenestration, planting species and exact balcony dimensions.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const chan of [false,true]){
  const way=chan?43046818:43046817
  const [X,Z]=chan?frame.position(37.865133,-122.267252):frame.position(37.865341,-122.26726)
  const hits=new Map()
  for(const cell of data.cells.values())for(const h of cell.houses){
   const rim=h.rim?.[0]
   if(!rim?.length)continue
   const depth=Math.max(...rim.map(p=>p[0]))-X
   if(Math.abs(depth-(chan?25:37))>4)continue
   for(let k=0;k<rim.length;k++){
    let a=rim[k],b=rim[(k+1)%rim.length]
    if(a[1]>b[1])[a,b]=[b,a]
    if(Math.abs((a[0]+b[0])/2-X)<1.8&&Math.abs((a[1]+b[1])/2-Z)<2&&
       Math.abs(b[1]-a[1]-(chan?32:13.35))<3)hits.set(h,{cell,a,b,k})
   }
  }
  if(hits.size!==1)continue
  const [[h,{cell,a,b,k}]]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.plan||h.model||
     h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
     h.mappedPost||h.entryId||h.claimed||h.owner||h.reserved||h.hold||h.doors?.length||
     (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const W=Math.hypot(b[0]-a[0],b[1]-a[1]),c=(b[0]-a[0])/W,s=(b[1]-a[1])/W
  const at=(u,d)=>[a[0]+u*c+d*s,a[1]+u*s-d*c]
  const H=chan?14.65:14.1,N=chan?7:3,L=W/N,yaw=-Math.atan2(s,c)
  const entries=chan?[.73,1.29,2.7,3.5,4.22,5.72,6.28]:[.63,2.49]
  const doors=entries.map(t=>L*t)
  const rim=h.rim[0],edges=rim.map((p,n)=>[p,rim[(n+1)%rim.length]])
  function blockedAt(x,z){
   const u=(x-a[0])*c+(z-a[1])*s,d=(x-a[0])*s-(z-a[1])*c
   if(u>0&&u<W&&Math.abs(d)<.17)return !doors.some(t=>Math.abs(u-t)<.76)
   if(d>0&&d<1.12&&doors.some(t=>Math.abs(Math.abs(u-t)-.83)<.09))return true
   return edges.some(([[x0,z0],[x1,z1]],n)=>{
    if(n===k)return false
    const dx=x1-x0,dz=z1-z0,t=Math.min(1,Math.max(0,((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz||1)))
    return Math.hypot(x-x0-t*dx,z-z0-t*dz)<.15
   })
  }
  function draw(B,{box,quad,ground}){
   const wall=chan?'#d7c1a9':'#d8d19f',stone=chan?'#f4e3cd':'#eee8bf',iron='#343838',glass='#374c55'
   function put(u,y,d,w,h,t,col){
    const [x,z]=at(u,d)
    box(x,B.base+y,z,w,h,t,yaw,col)
   }
   // Span the actual concave roof in strips between vertex elevations.
   const zs=[...new Set(rim.map(p=>p[1]))].sort((x,y)=>x-y)
   for(let n=1;n<zs.length;n++){
    const lo=zs[n-1],hi=zs[n],mid=(lo+hi)/2
    const lines=edges.filter(([p,q])=>(p[1]>mid)!==(q[1]>mid))
     .map(([p,q])=>z=>[p[0]+(z-p[1])*(q[0]-p[0])/(q[1]-p[1]),B.base+H-.22,z])
     .sort((f,g)=>f(mid)[0]-g(mid)[0])
    for(let m=1;m<lines.length;m+=2){
     const f=lines[m-1],g=lines[m]
     quad(f(lo),f(hi),g(hi),g(lo),'#847f77')
    }
   }
   edges.forEach(([[x,z],[v,w]],n)=>{
    const dx=v-x,dz=w-z,len=Math.hypot(dx,dz)
    if(n===k||len<.01)return
    const angle=-Math.atan2(dz,dx)
    function side(f,y,width,height,depth,color){
     box(x+dx*f,B.base+y,z+dz*f,width,height,depth,angle,color)
    }
    side(.5,H/2-.3,len+.06,H+.6,.22,wall)
    side(.5,H,len+.11,.18,.33,stone)
    if(len<6)return
    const count=Math.floor(len/3)
    for(let m=0;m<count;m++)for(let level=0;level<3;level++){
     const f=(m+.5)/count,y=6.1+level*3.13
     side(f,y,1.29,1.89,.26,stone)
     side(f,y,1.09,1.65,.29,glass)
     side(f,y+.32,1.09,.065,.32,stone)
    }
    if(chan&&len>12&&Math.min(z,w)>Z+10){
     side(.5,H-.52,len,1,1.26,'#a5715f')
     side(.5,4.25,len,.4,.49,stone)
    }
   })
   // Full-height masonry piers and independent display lights leave open passages.
   for(let n=0;n<N;n++){
    const u=(n+.5)*L,left=n*L+.19,right=(n+1)*L-.19
    const door=doors.find(t=>t>left&&t<right)
    function display(l,r){
     if(r-l<.05)return
     const p=(r+l)/2
     put(p,1.88,.02,r-l,3.64,.13,chan?'#658391':'#90a8aa')
     put(p,3.16,-.06,r-l,.66,.05,'#52676e')
     put(p,.48,-.06,r-l,.12,.06,stone)
     put(p,.15,0,r-l,.56,.23,wall)
     put(p,2.76,-.07,r-l,.105,.12,iron)
     put(p,1.55,-.08,.08,2.39,.1,iron)
    }
    if(door){
     display(left,door-.81);display(door+.81,right)
     for(const sign of [-1,1]){
      put(door+sign*.83,1.51,.52,.12,3.12,1.12,iron)
      put(door+sign*.71,1.42,1.05,.15,2.84,.09,glass)
     }
     put(door,3.27,.5,1.69,.8,1.13,iron)
    }else display(left,right)
    put(u,3.99,0,L,.81,.31,wall)
    if(chan){
     put(u,3.52,-.44,L-.33,.48,.8,['#eee5d8','#f1e8db','#43332a','#bda582','#ddc9ac','#204379','#234b73'][n])
     put(u,4.37,-.09,L,.31,.54,stone)
    }
    for(let level=0;level<3;level++){
     const y=5.93+level*3.15,balcony=chan&&[0,3,6].includes(n)
     const recess=!chan&&n===1&&level===2?3.5:.1
     if(recess<1)put(u,y,recess,L,3.16,.22,wall)
     else put(u,y,4.4,L,3.16,.18,'#887c65')
     if(recess>1){
      for(const f of [-1,1])put(u+f*L/2,y,1.75,.13,3.16,3.5,wall)
      put(u,y-1.48,1.75,L,.2,3.5,stone)
      put(u,y-.58,0,L,.09,.09,iron)
      for(let q=-2;q<=2;q++)put(u+q*.8,y-1,0,.05,.84,.05,iron)
      for(const f of [-1,1])put(u+f*1.9,y,1.1,.12,3.16,.12,iron)
      continue
     }
     const panes=chan&&!balcony?2:1
     for(let m=0;m<panes;m++){
      const p=u+(m-(panes-1)/2)*L*.37,width=balcony?3.25:chan?.83:1.73
      const frame=chan?stone:iron
      put(p,y,-.05,width+.22,2.04,.14,frame)
      put(p,y,-.13,width,1.88,.06,balcony?'#607079':glass)
      put(p,y+.51,-.18,width,.075,.07,frame)
      put(p,y,-.18,.065,1.88,.06,frame)
      put(p,y-.98,-.2,width+.34,.12,.38,frame)
      if(!chan)put(p,y+1.08,-.31,width+.42,.1,.79,iron)
     }
     if(balcony){
      put(u,y-1.37,-.48,L-.37,.23,1.21,stone)
      put(u,y-.32,-1,L-.42,.09,.09,stone)
      for(let t=-8;t<=8;t++)put(u+t*(L-.53)/16,y-.86,-1,.045,1.04,.05,stone)
     }
    }
    if(chan||n!==1)put(u,(H+13.79)/2,0,L,H-13.79,.34,wall)
    if(!chan&&n!==1)put(u,H-.64,-.41,L,.18,1.14,iron)
   }
   for(let n=0;n<=N;n++){
    put(n*L,1.98,0,.39,4.6,.48,wall)
    put(n*L,9.3,0,.29,10.2,.42,wall)
    if(chan)put(n*L,H,-.32,.65,.94,1.22,stone)
   }
   if(chan){
    for(let n=0;n<9;n++)put(W/2,H-.87+n*.105,-1.19+n*.17,W+.6,.15,.22,n%2?'#a36958':'#b47e66')
    put(W/2,H-1,-.64,W+.68,.21,1.54,stone)
    for(const [u,d] of [[5,5],[6,13],[16,12],[22,6],[25,15]])put(u,H+.09,d,1.17,.7,1.23,'#b9b6ae')
   }else{
    for(let t=0;t<8;t++)put(W/2,H-.32,t*.54,L,.15,.12,iron)
    for(const d of [16,26])for(let row=0;row<4;row++)for(let col=0;col<8;col++)
     put(2.3+row*1.47,H+.05,d+col*1.06,1.42,.19,1.01,'#384c67')
   }
   // Curb pits, clear of the shop line. Median lawn and road remain public.
   for(const u of chan?[9.8,16.4,25.8]:[5.9]){
    const [x,z]=at(u,-3.85),base=ground(x,z)
    box(x,base+.02,z,1.55,.06,1.22,yaw,'#6e5942')
    function branch(p,q,r){
     const ring=(v,a,R)=>[x+v[0]+R*Math.cos(a),base+v[1],z+v[2]+R*Math.sin(a)]
     for(let t=0;t<6;t++){
      const a=t*Math.PI/3,b=a+Math.PI/3
      quad(ring(p,a,r),ring(q,a,r*.61),ring(q,b,r*.61),ring(p,b,r),'#675745')
     }
    }
    branch([0,0,0],[.13,2.6,0],.19)
    for(let t=0;t<9;t++){
     const angle=t*2.4+u,r=1.95-t*.14,dx=r*Math.cos(angle),dz=r*Math.sin(angle),y=4.7+t*.31
     branch([.13,2.4+t*.015,0],[dx,y,dz],.085)
     for(let m=0;m<44;m++){
      const a=m*2.4+t,h=1-2*(m+.5)/44,r=Math.sqrt(1-h*h)
      const X=x+dx+1.1*r*Math.sin(a),Z=z+dz+r*Math.cos(a),Y=base+y+.97*h
      const p=.43*Math.cos(3*a),q=.43*Math.sin(3*a),tilt=.19*Math.sin(5*a)
      if(m%5===0)branch([dx,y,dz],[X-x,Y-base,Z-z],.035)
      quad([X-p,Y-tilt,Z-q],[X-q*.48,Y+.31,Z+p*.48],[X+p,Y+tilt,Z+q],[X+q*.52,Y-.26,Z-p*.52],['#56703b','#788647','#395339','#435d35'][m%4])
     }
    }
    if(chan&&u>16)for(let n=-3;n<=3;n++)box(x+n*c*.56,base+.26,z+n*s*.56,.62,.51+.07*Math.sin(n),.72,yaw,'#465b36')
   }
  }
  replaceDefault(cell,h,{id:'shattuck/'+way,height:H,draw,blockedAt})
 }
}
