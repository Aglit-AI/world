// EFTO-4309. OpenFreeMap 20261227. Google aerial 37.87640,-122.25979,
// March 2025 Ridge Road pano 3VsHwGnIVrT8aMMhU-cYQA. Heights, covered
// parking supports, concealed elevations, roof pitch and depth inferred.
import {replaceDefault,installed} from '../outline.js'
const plans=[
 [[3349,3750],[3335,3753],[3328,3709],[3342,3707]],
 [[3388,3775],[3356,3780],[3345,3705],[3366,3702],[3369,3721],[3377,3719],[3378,3731],[3381,3731]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 plans.forEach((ring,k)=>{
  const pt=([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180)
  const p=ring.map(pt),hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===p.length&&p.every(([x,z])=>r.some(([u,v])=>Math.hypot(x-u,z-v)<.55)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.part||h.lift||h.tiered||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.planOnly||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.residence||h.front?.entrance!=null||h.heritage||h.reconstruction||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const walls=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%p.length],w=Math.hypot(u-x,v-z),a=(u-x)/w,b=(v-z)/w
   return {w,x,z,a,b,at:(s,d=0)=>[x+a*s+b*d,z+b*s-a*d]}
  })
  const W=walls[0].w,C=W*.5,H=k?10.45:2.95
  function blockedAt(x,z){
   return walls.some(({x:u,z:v,a,b,w},n)=>{
    const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
    if(k&&!n&&Math.abs(s-C)<1.21)return d<-.08&&d>-1.1&&Math.abs(s-C)>1.04
    if(!k)return n===3&&s>=0&&s<=w&&Math.abs(d)<.12
    return s>=0&&s<=w&&Math.abs(d)<.13
   })
  }
  function draw(build,{box,tri,T,ground}){
   const B=build.base,top=build.eave,trim='#445846',cream='#e4e3ce',sage='#b9c3ad'
   function roof(q,color){
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[])){
     const v=i=>[q[i][0],top+(q[i][2]||0),q[i][1]]
     tri(v(a),v(c),v(b),color,true)
    }
   }
   if(!k)roof(p,'#595750')
   else{
    roof(p,'#cccac2')
    const A=pt([3351,3744]),D=pt([3383,3739]),R=[...pt([3368,3751]),1.7]
    ;[[...p.slice(0,2),R],[p[1],A,R],[A,D,R],[D,p[0],R]].forEach((q,i)=>roof(q,['#80776b','#928474','#a29588','#716c63'][i]))
   }
   walls.forEach(({w,a,b,at},n)=>{
    const yaw=Math.atan2(-b,a)
    function slab(s,y,width,height,color,d=0,depth=.18){
     if(width<=0||height<=0)return
     const [x,z]=at(s,d)
     box(x,B+y,z,width,height,depth,yaw,color)
    }
    const low=Math.min(ground(...at(0)),ground(...at(w)),B)-B-.18
    if(!k){
     slab(w/2,H-.11,w+.1,.25,'#ccc7b4')
     if(n===3)slab(w/2,(H+low)/2,w,H-low,'#b9b5a8')
     if(n===1)for(let j=0;j<=6;j++)slab(j*w/6,(H+low)/2,.13,H-low,'#736e60',-.14,.14)
     return
    }
    slab(w/2,H-.06,w+.36,.2,trim,.06,.52)
    slab(w/2,H-.26,w+.26,.18,'#93a188',.07,.38)
    for(let f=0;f<3;f++){
     const bottom=f?3.85+(f-1)*3.22:low,end=f===2?H:3.85+f*3.22
     const count=Math.floor(w/3.65)
     const bays=n?Array.from({length:count},(_,j)=>[(j+.5)*w/count,1.48]):
      f?[[.13*W,2],[.305*W,.45],[.49*W,2.04],[.66*W,.82],[.83*W,2.05]]:
       [[.10*W,1.85],[.29*W,1.72],[C,2.42,true],[.81*W,3.02]]
     let prev=0
     const fill=(l,r,y,t)=>slab((l+r)/2,(y+t)/2,r-l,t-y,sage)
     for(const [s,width,door] of bays){
      const l=s-width/2,r=s+width/2,y=door?0:f?bottom+.6:.82,t=door?3.08:f?bottom+2.32:3.02
      fill(prev,l,bottom,end);fill(l,r,bottom,y);fill(l,r,t,end);prev=r
      if(door){
       for(const side of [-1,1]){
        slab(s+side*1.16,1.54,.11,3.08,sage,-.54,1.1)
        slab(s+side*.85,1.45,.55,2.9,'#344541',-1.03)
        slab(s+side*1.67,2.95,.4,.87,trim,.27,.5)
        slab(s+side*1.67,3.22,.55,.17,'#77896a',.3,.62)
       }
       slab(s,1.42,1.14,2.84,'#593523',-1.03)
       for(const dy of [.6,1.34,2.09])slab(s,dy,.86,.56,'#714735',-.92,.06)
       slab(s,3.44,4.28,.24,trim,.38,1.05)
       slab(s,3.61,4.56,.12,'#758969',.4,1.16)
       slab(s,.015,2.45,.08,'#beb7a7',-.43,1.14)
       continue
      }
      const mid=(y+t)/2
      slab(s,mid,width,t-y,'#394c50',-.06,.06)
      const panes=width>2.5?3:width>1.25?2:1
      for(let j=0;j<panes;j++){
       const u=l+(j+.5)*width/panes
       slab(u,mid,width/panes-.13,t-y-.14,(j+f+n)%3?'#61747a':'#91a0a0',.004,.04)
       slab(u,mid,width/panes,.05,cream,.056,.06)
       slab(l+j*width/panes,mid,.072,t-y,cream,.06,.07)
      }
      for(const x of [l,r])slab(x,mid,.078,t-y+.1,trim,.09,.09)
      slab(s,t,width+.13,.085,trim,.1,.09)
      slab(s,y,width+.18,.11,trim,.1,.26)
      if(!f)slab(s,t-.39,width,.095,cream,.075,.08)
     }
     fill(prev,w,bottom,end)
    }
    if(n)return
    const metal='#526057'
    for(let f=0;f<3;f++){
     const y=3.87+f*3.24,s=W*.65,width=f?2.58:5.48,m=f?s:s-1.35
     slab(m,y,width,.105,metal,.66,1.28)
     for(const h of [.54,1])slab(m,y+h,width,.04,metal,1.28,.04)
     for(let j=0;j<=10;j++)slab(m-width/2+j*width/10,y+.5,.035,1,metal,1.28,.035)
     if(f<2)for(let j=0;j<15;j++){
      const u=s-.8+j*.113
      slab(u,y+j*.216,.19,.055,metal,.68,.74)
      for(const d of [.32,1.04])slab(u,y+j*.216+.45,.04,.93,metal,d,.04)
      slab(u,y+j*.216+.92,.16,.078,metal,1.05,.055)
     }
    }
    for(const [s,d,width] of [[.17,1.08,3.7],[.82,1.15,3.9]]){
     const x=s*w
     slab(x,ground(...at(x,d))-B+.04,width,.13,'#63523e',d,1.42)
     for(let j=0;j<9;j++){
      const u=x+(j-4)*.38,v=d+.28*Math.sin(j*4),[px,pz]=at(u,v),g=ground(px,pz)
      const h=.56+.38*Math.cos(j*1.7)**2
      for(let q=0;q<3;q++)box(px,g+h*(.34+.2*q),pz,.74-q*.13,h*.44,.76-q*.14,yaw+j*.7,['#425539','#556c43','#748153'][q])
     }
    }
    const [x,z]=at(.76*w,1.94),y=ground(x,z)
    for(let j=0;j<19;j++){
     const a=j*2.4,r=.52+.48*(j%4)/3,u=Math.cos(a),v=Math.sin(a)
     const l=[x-v*.12,y+.15,z+u*.12],m=[x+u*r*.62,y+.48,z+v*r*.62],t=[x+u*r,y+1.61-r,z+v*r]
     tri(l,m,t,'#769587',true);tri(m,[x+v*.12,y+.15,z-u*.12],t,'#537768',true)
    }
    for(let j=0;j<6;j++){
     const d=.33+j*.62
     slab(C,ground(...at(C,d))-B+.025,2.05,.055,'#bab6aa',d,.606)
    }
   })
  }
  replaceDefault(cell,h,{id:'ridge4261G1-'+ring[0].join('-'),height:H,draw,blockedAt})
 })
}
