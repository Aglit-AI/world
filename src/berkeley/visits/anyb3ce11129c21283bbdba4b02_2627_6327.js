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
  function draw(b,{box,tri,quad,ground}){
   const Y=b.base??ground(X,Z),H=(b.eave??Y+height)-Y
   const P=(x,z,y)=>[X+x*c+z*s,Y+y,Z+z*c-x*s]
   const B=(x,z,y,w,d,t,k)=>box(...P(x,z,y),w,t,d,yaw,k)
   const wall='#e4dfd4',frame='#f4f0df',glass='#465965',tile='#984834',iron='#373636'
   const strip=(x,z,w,d)=>B(x,z,H/2-.5,w,d,H+1,wall)
   strip(m,0,W,.19)
   strip(W,D/2,.18,D)
   strip(0,D/2,.18,D)
   B(m,D/2,H-.15,W,D,.24,'#888784')
   for(const x of [0,W])B(x,D/2,H,.28,D,.25,wall)
   for(const sign of [-1,1]){
    const x=m+sign*(m+1)/2
    B(x,D+.1,1.16,m-1,.24,.2,'#aaa698')
    B(x,D+.1,.5,m-1,.12,1.12,'#898577')
    for(const dx of [-2.6,2.6])B(x+dx,D+.2,.62,1.19,.08,.55,glass)
   }
   for(const sign of [-1,1]){
    strip(m+sign*(m+1)/2,D,m-1,.2)
    B(m+sign*1.04,D-depth/2,1.8,.14,depth,4.2,wall)
   }
   const top=rise+2.48
   B(m,D,(H+top)/2,2,.2,H-top,wall)
   B(m,D-depth,2,2.1,.18,4.6,'#58392e')
   for(const x of [m-.34,m+.34])B(x,D-depth+.11,rise+1.33,.55,.06,1.07,glass)
   const n=Math.ceil(rise/.17),run=.28
   for(let k=0;k<n;k++){
    const y=rise*(k+1)/n,z=D-depth+run*(n-k-.5)
    B(m,z,y/2-.12,1.92,run+.01,y+.24,'#aba59a')
    for(const side of [-.89,.89]){
     B(m+side,z,y+.43,.036,.04,.86,iron)
     B(m+side,z,y+.86,.055,run+.03,.07,iron)
    }
   }
   function pane(x,z,y,w,t,side=0){
    const slab=(off,v,u,l,k)=>side?B(x+side*off,z,v,.065,u,l,k):B(x,z+off,v,u,.065,l,k)
    slab(.12,y,w,t,frame)
    slab(.16,y,w-.14,t-.14,glass)
    slab(.2,y,w,.055,frame)
    slab(.21,y-t/2,w+.14,.09,frame)
   }
   for(let f=0;f<3;f++){
    const y=2.91+f*3.03
    for(const side of [-1,1]){
     const x=m+side*6.2
     for(const d of [-3.45,3.45])for(const l of [-1,0,1])pane(x+d+l*.99,D,y,.97,1.7)
     for(let z=1.6;z<D-1;z+=3.65)pane(side<0?0:W,z,y,1.38,1.52,side)
    }
    for(let x=1.55;x<W-1;x+=3.22)pane(x,-.34,y,1.32,1.54)
    if(y>top+.45)pane(m,D,y,1.16,1.35)
   }
   for(const x of [4,18.9])pane(x,D,2.99,.73,.8)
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
