// OSM ways (ODbL), Google aerial and Channing panoramas Aug 2022 / Apr 2025.
// Heights, backs, side bays and planting inferred. Other two sites held by EFTO-4381 requests.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [id,lat,lon,W,D,yaw,height] of [
  [515314969,37.8662464,-122.265562,23.4,9.35,.164,11.1]
 ]){
  const [X,Z]=frame.position(lat,lon),c=Math.cos(yaw),s=Math.sin(yaw),m=W/2
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(z-Z)*c+(x-X)*s]
  const found=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const r=h.rim[0].map(local),a=r.map(p=>p[0]),b=r.map(p=>p[1])
   if(Math.max(Math.abs(Math.min(...a)),Math.abs(Math.max(...a)-W),Math.abs(Math.min(...b)),Math.abs(Math.max(...b)-D))<1.45)found.push({cell,h})
  }
  if(found.length!==1)continue
  const [{cell,h}]=found
  if(installed(h)||h.doors?.length||[h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry hidden lift tiered reconstruction plan owner claimed reserved arrivalDoor protected'.split(' ').some(k=>h[k]))continue
  const depth=1.55, rise=1.38
  function blockedAt(a,b){
   const [x,z]=local([a,b])
   if(x<0||x>W||z<0||z>D)return false
   return Math.abs(x-m)>.96||z<D-depth+.12
  }
  function draw(b,{box,tri,glassSheet,ground}){
   const Y=b.base??ground(X,Z),H=(b.eave??Y+height)-Y
   const P=(x,z,y)=>[X+x*c+z*s,Y+y,Z+z*c-x*s]
   const B=(x,z,y,w,d,t,k)=>box(...P(x,z,y),w,t,d,yaw,k)
   const wall='#e4dfd4',frame='#f4f0df',wood='#58392e',tile='#984834',iron='#373636'
   // Each row uses the same clear widths for the wall cuts, reveals and glazing.
   function facade(side,plane,length,coat,origin=0){
    const point=(u,y)=>side?P(plane,u,y):P(u,plane,y)
    const rect=(a,b,lo,hi,k=coat,d=.2)=>{
     if(b-a<.001||hi-lo<.001)return
     const u=(a+b)/2
     B(side?plane:u,side?u:plane,(lo+hi)/2,side?d:b-a,side?b-a:d,hi-lo,k)
    }
    return (lo,hi,holes=[],trim=frame)=>{
     let start=origin
     for(const [u,w,sill,head,cols=1] of holes){
      const a=u-w/2,b=u+w/2
      rect(start,a,lo,hi)
      rect(a,b,lo,sill)
      rect(a,b,Math.max(lo,head),hi)
      start=b
      if(!cols)continue // open entry
      const l=a+.065,r=b-.065,y=sill+.065,t=head-.065
      rect(a,l,sill,head,trim,.14)
      rect(r,b,sill,head,trim,.14)
      rect(l,r,sill,y,trim,.24)
      rect(l,r,t,head,trim,.14)
      for(let n=1;n<cols;n++){
       const x=l+(r-l)*n/cols
       rect(x-.028,x+.028,y,t,trim,.1)
      }
      glassSheet(point(l,y),point(r,y),t-y)
     }
     rect(start,origin+length,lo,hi)
    }
   }
   const front=facade(false,D,W,wall),back=facade(false,0,W,wall)
   const sides=[0,W].map(x=>facade(true,x,D,wall))
   const gate=[m,2,-1,rise+2.48,0]
   facade(false,D,W,'#898577')(-1,1.3,[
    [2.75,1.19,.345,.895],[7.95,1.19,.345,.895],gate,
    [15.45,1.19,.345,.895],[20.65,1.19,.345,.895]
   ])
   for(const sign of [-1,1]){
    B(m+sign*(m+1)/2,D+.1,1.16,m-1,.24,.2,'#aaa698')
    B(m+sign*1.04,D-depth/2,1.8,.14,depth,4.2,wall)
   }
   // Fixed glazed door at the back of the existing stair recess.
   facade(false,D-depth,2.1,wood,m-1.05)(-.3,3.86,[
    [m-.34,.55,rise+.795,rise+1.865],[m+.34,.55,rise+.795,rise+1.865]
   ],wood)
   B(m,D-depth/2,3.82,2,depth,.08,wall)
   for(let f=0;f<3;f++){
    const y=2.91+f*3.03,lo=f?y-1.53:1.3,hi=f===2?H:y+1.5
    const bay=x=>[x,2.95,y-.85,y+.85,3]
    front(lo,hi,[bay(2.05),[4.55,.73,y-.4,y+.4],bay(8.95),
     f?[m,1.16,y-.675,y+.675]:gate,bay(14.45),bay(21.35)])
    const bottom=f?lo:-1
    back(bottom,hi,Array.from({length:7},(_,i)=>[1.55+i*3.22,1.32,y-.77,y+.77]))
    for(const side of sides)side(bottom,hi,[1.6,5.25,7.95].map(z=>[z,1.38,y-.76,y+.76]))
    const floor=lo-.08
    B(m,(D-depth)/2,floor,W,D-depth,.16,'#baa994')
    if(f)B(m,D-depth/2,floor,W,depth,.16,'#baa994')
    else for(const sign of [-1,1])B(m+sign*(m+1)/2,D-depth/2,floor,m-1,depth,.16,'#baa994')
   }
   B(m,D/2,-.86,W,D,.16,'#95887a')
   B(m,D/2,H-.15,W,D,.24,'#888784')
   for(const x of [0,W])B(x,D/2,H,.28,D,.25,wall)
   const n=Math.ceil(rise/.17),run=.28
   for(let k=0;k<n;k++){
    const y=rise*(k+1)/n,z=D-depth+run*(n-k-.5)
    B(m,z,y/2-.12,1.92,run+.01,y+.24,'#aba59a')
    for(const side of [-.89,.89]){
     B(m+side,z,y+.43,.036,.04,.86,iron)
     B(m+side,z,y+.86,.055,run+.03,.07,iron)
    }
   }
   for(const x of [m-1.28,m+1.28]){
    B(x,D+.2,2.53,.48,.54,2.8,wall)
    B(x,D+.2,3.7,.64,.69,.17,frame)
   }
   for(let k=0;k<24;k++)B(m-2.13+k*.185,D+1.66,3.99,.14,.27,.11,k%2?tile:'#bd6547')
   {
    B(m,D,H-.07,W+.28,.56,.24,tile)
    {
     for(let k=0;k<11;k++)B(7.5+k*1.22,2.8,H+.1,1.16,2.1,.12,'#475465')
     B(m,D+.78,3.91,4.4,1.85,.17,tile)
    }
   }
   const width=5,level=4.25
   B(m,D+.4,level,width,.88,.13,iron)
   B(m,D+.83,level+.87,width,.06,.06,iron)
   for(let x=-width/2;x<=width/2;x+=.18)B(m+x,D+.83,level+.43,.029,.034,.87,iron)
   {
    const patch=(x,z,w,d,k)=>{
     const [a,,b]=P(x,z,0)
     box(a,ground(a,b)+.015,b,w,.055,d,yaw,k)
    }
    patch(m,D+2,2,4,'#b7afa3')
    for(const side of [-1,1]){
     patch(m+side*(m+1.3)/2,D+1,m-1.4,1.95,'#776348')
     for(let x=1.72;x<m-.4;x+=.66){
      const u=m+side*x,z=D+1+.32*Math.sin(x*4),[a,,b]=P(u,z,0),base=ground(a,b)-Y
      for(let k=0;k<7;k++){
       const tip=P(u+.39*Math.cos(k),z+.39*Math.sin(k),base+.47+.26*Math.sin(k+x))
       tri(P(u-.17,z,base),P(u+.17,z,base),tip,k%2?'#486035':'#657345',true)
       tri(P(u,z-.16,base),P(u,z+.16,base),tip,'#536638',true)
      }
     }
    }
   }
  }
  // Inferred from the August panorama. Keep surveyed specimens and sidewalk clearance.
  if(typeof key==='function')for(const [u,v] of [[2.2,3.4],[15.7,3.1],[22.5,3.7]]){
   const x=X+u*c+(D+v)*s,z=Z+(D+v)*c-u*s
   const owner=data.cells.get(key(x,z))
   if(!owner?.trees||data.treeFits&&!data.treeFits(x,z,.45))continue
   if([...data.cells.values()].some(q=>q.trees?.some(([a,b])=>Math.hypot(a-x,b-z)<4)))continue
   owner.trees.push([x,z,'street'])
  }
  replaceDefault(cell,h,{id:'channing-fulton/'+id,height,draw,blockedAt}).pitched=false
 }
}
