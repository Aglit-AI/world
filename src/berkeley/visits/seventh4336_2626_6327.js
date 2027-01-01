import {replaceDefault} from '../outline.js'
// EFTO-4336. Seventh opposite James Kenney field. March 2025 street and aerial.
// Surveyed rings. Estimate heights, obscured rear bays, recesses and planting depths.
const sites=[
 ['3e1954f1-b48a-4fa9-9a36-799a07eaf5ea',368,814,362,790,true],
 ['e7d34558-0797-4ff9-8cf1-73bc8614e313',374,831,372,821,false]
]
const reserved=h=>h.authored||h.protected||h.locked||h.hold||h.held||h.owner||
 h.name||h.claimed||h.reserved||h.handmade||h.edited||h.model||h.reviewedShell||
 h.part||h.hidden||h.tiered||h.plan||h.draw||h.styleInfo?.spec||h.entryId||h.campusArt||
 h.lift||h.planOnly||h.profile||h.surveyHeight||h.colonnade||h.mappedPost||h.mappedCanopy||
 h.reconstruction||h.interior||h.doors?.length||h.entry||h.detailTier!=null&&h.detailTier!==4||
 h.coverageTier!=null&&h.coverageTier!==4
export function apply(data,frame,key,i,j){
 if(i!==2626||j!==6327)return
 const cells=[...data.cells.values()],u=frame.span/4096
 const X=n=>(i-frame.ox)*frame.span+n*u,Z=n=>(j-frame.oz)*frame.span+n*u
 for(const [id,a,b,d,e,flat] of sites){
  if(cells.some(cell=>cell.sites?.some(site=>site.id===id)))continue
  const x=X((a+d)/2),z=Z((b+e)/2),yaw=Math.atan2(b-e,d-a)
  const c=Math.cos(yaw),s=Math.sin(yaw),w=u*Math.hypot(d-a,e-b),L=w/2
  const point=(t,v)=>[x+c*t+s*v,z-s*t+c*v]
  const found=[]
  for(const cell of cells)for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==8)continue
   const r=h.rim[0]
   for(let k=0;k<8;k++){
    const [A,B]=r[k],[D,E]=r[(k+1)%8]
    if(Math.min(Math.hypot(A-X(a),B-Z(b),D-X(d),E-Z(e)),
     Math.hypot(D-X(a),E-Z(b),A-X(d),B-Z(e)))<.001)found.push({cell,h,k})
   }
  }
  if(found.length!==1)continue
  const [{cell,h,k}]=found
  if(reserved(h)||!(h.height>2))continue
  const ring=h.rim[0],height=flat?6.45:5.35,H=flat?height:4.22
  const door=flat?-L*.64:-L*.65,gap=.66,depth=flat?4.35:3.15
  const gate=flat?-.22*L:door,runs=flat?[[-L,gate-.92],[gate+.92,L]]:[]
  const edges=ring.map(([A,B],n)=>{
   const [D,E]=ring[(n+1)%8]
   return [(A+D)/2,(B+E)/2,Math.hypot(D-A,E-B),Math.atan2(B-E,D-A)]
  })
  function blockedAt(px,pz){
   const t=c*(px-x)-s*(pz-z),v=s*(px-x)+c*(pz-z)
   if(Math.abs(v-depth)<.12&&runs.some(([l,r])=>l<=t&&t<=r))return true
   if(flat&&Math.hypot(t-L+.43,v-depth+.5)<.39)return true
   return edges.some(([A,B,len,y],n)=>{
    if(n===k&&Math.abs(t-door)<gap)return false
    const p=px-A,q=pz-B
    return Math.abs(p*Math.cos(y)-q*Math.sin(y))<len/2+.06&&Math.abs(p*Math.sin(y)+q*Math.cos(y))<.12
   })
  }
  function draw(building,{box,tri,ground}){
   const base=building.base,wall=flat?'#bc6047':'#e9e6df',trim=flat?'#443933':'#fffaf0'
   const glass='#455568',roof=flat?'#cdc8be':'#545862'
   function part(t,y,v,W,h,D,col){
    const [p,q]=point(t,v)
    box(p,base+y,q,W,h,D,yaw,col)
   }
   function P(t,y,v){const [p,q]=point(t,v);return [p,base+y,q]}
   function quad(a,b,c,d,col){tri(a,b,c,col,true);tri(a,c,d,col,true)}
   // Fill the exact concave plan with horizontal strips between vertex rows.
   const rows=[...new Set(ring.map(p=>p[1]))].sort((a,b)=>a-b)
   for(let m=1;m<rows.length;m++){
    const l=rows[m-1],r=rows[m],mid=(l+r)/2,lines=[]
    ring.forEach(([A,B],n)=>{
     const [D,E]=ring[(n+1)%8]
     if((B>mid)!==(E>mid))lines.push(q=>A+(D-A)*(q-B)/(E-B))
    })
    lines.sort((a,b)=>a(mid)-b(mid))
    for(let n=0;n<lines.length;n+=2){
     const tile=(p,q,y)=>[lines[p](q),base+y,q]
     for(const y of [H,.04])quad(tile(n,l,y),tile(n,r,y),tile(n+1,r,y),tile(n+1,l,y),y===H?roof:'#957b63')
    }
   }
   edges.forEach(([A,B,len,y],n)=>{
    if(n===k)return
    box(A,base+H/2,B,len+.04,H,.15,y,wall)
    box(A,base+H-.04,B,len+.12,.16,.27,y,roof)
    if(len>5)for(let m=0,N=Math.floor(len/3.3);m<N;m++){
     const t=len*((m+.5)/N-.5),p=A+t*Math.cos(y),q=B-t*Math.sin(y)
     for(const level of flat?[1.65,4.85]:[2.9]){
      box(p,base+level,q,1.24,1.32,.18,y,trim)
      box(p,base+level,q,1.1,1.18,.2,y,glass)
      box(p,base+level,q,.05,1.18,.22,y,trim)
     }
    }
   })
   const front=(l,r,lo,hi)=>part((l+r)/2,(hi+lo)/2,0,r-l,hi-lo,.16,wall)
   front(-L,door-gap,0,H);front(door+gap,L,0,H);front(door-gap,door+gap,2.48,H)
   for(const sign of [-1,1])part(door+sign*gap,1.24,-.22,.085,2.48,.6,trim)
   part(door,2.47,-.22,2*gap,.09,.6,trim)
   part(door+.58,1.12,-1.04,.07,2.24,1.06,flat?'#60352d':'#b6a797')
   function window(t,y,W,h,n){
    part(t,y,.095,W+.14,h+.14,.08,trim)
    part(t,y,.145,W,h,.04,glass)
    for(let m=1;m<n;m++)part(t+W*(m/n-.5),y,.18,.046,h,.05,trim)
    part(t,y+h*.24,.18,W,.04,.05,trim)
    part(t,y-h/2-.08,.17,W+.24,.085,.23,trim)
   }
   if(flat){
    part(0,H,.12,w+.65,.22,.85,'#645449')
    part(0,H-.16,.18,w+.2,.09,.52,'#eed7b5')
    window(-.62*L,5.05,3.02,1.16,3);window(-.1*L,5.16,1.12,.82,2)
    const first=door+gap+.22+1.245; window(first,1.98,2.25,1.43,3);window(first+2.05,1.95,1,1.46,1)
    part(.73*L,1.33,.09,2.36,2.66,.05,'#6b352f')
    part(.62*L,1.27,.13,.78,2.45,.055,'#504455')
   }else{
    for(let y=.18;y<H;y+=.185){
     const line=(l,r)=>part((l+r)/2,y,.087,r-l,.014,.018,'#c6c3bd')
     line(-L,door-gap);line(door+gap,L)
    }
    window(door+gap+.19+1.1,2.94,1.96,1.34,2)
    const back=-8.9
    for(const v of [.03,back])tri(P(-L,H,v),P(L,H,v),P(0,height,v),wall,true)
    for(const side of [-1,1]){
     const end=side*(L+.19)
     quad(P(0,height,.33),P(end,H-.08,.33),P(end,H-.08,back),P(0,height,back),roof)
     quad(P(0,height,.34),P(end,H-.08,.34),P(end,H-.22,.34),P(0,height-.14,.34),trim)
    }
    for(let n=0;n<4;n++)part(door,.065*(4-n),.24+.31*n,1.32,.13*(4-n),.32,'#c9c2b5')
   }
   function yard(t,v,y,W,h,D,color){
    const [p,q]=point(t,v);box(p,ground(p,q)+y,q,W,h,D,yaw,color)
   }
   function patch(l,r,v,V,col){
    const p=(t,d)=>{const [a,b]=point(t,d);return[a,ground(a,b)+.04,b]}
    quad(p(l,v),p(r,v),p(r,V),p(l,V),col)
   }
   patch(-L,L,.1,depth+.1,flat?'#bdb4a3':'#71874b')
   if(!flat)patch(door-.75,door+.75,.1,depth+.12,'#d6ccba')
   for(const [l,r] of runs){
    const count=Math.ceil((r-l)/2.6)
    for(let n=0;n<=count;n++)yard(l+(r-l)*n/count,depth,1,.11,2.02,.13,'#332c2b')
    for(let n=0;n<11;n++)yard((l+r)/2,depth,.14+n*.169,r-l,.154,.072,['#92442c','#b45d36','#a64f2d'][n%3])
   }
   if(flat){
    patch(L-1.32,L,depth-1.3,depth,'#604637')
    for(let n=0;n<36;n++){
     const a=n*2.4,r=.48*Math.sqrt(n/36)
     yard(L-.58+r*Math.sin(a),depth-.59+r*Math.cos(a),.45+.78*(1-r)+.12*Math.sin(3*a),.27,.49,.24,['#405534','#61703d','#526439'][n%3])
    }
   }
  }
  const [dx,dz]=point(door,0)
  const replacement=replaceDefault(cell,h,{id,height,draw,blockedAt})
  replacement.doors=[{x:dx,z:dz,normal:Math.atan2(s,c),length:gap*2,primary:true}]
 }
}
