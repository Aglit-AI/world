// Hilgard Avenue. OSM 826243045/46, Google Maps aerial 37.87896,-122.26034
// March 2025 street views facing north. Rear bays, grading, heights and planting inferred.
import {installed,replaceDefault} from "../outline.js"
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const apt of [false,true]){
  const id=apt?"826243046":"826243045"
  const [X,Z]=apt?frame.position(37.8788838,-122.2603886):frame.position(37.87883145,-122.260107)
  const yaw=apt?.157:.126,c=Math.cos(yaw),s=Math.sin(yaw)
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(X-x)*s+(Z-z)*c]
  const world=(u,v)=>[X+c*u-s*v,Z-s*u-c*v]
  const r=apt?11.1:4.8,L=apt?13.3:9.6,H=apt?9.1:5.9
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const pts=h.rim[0].map(local),u=pts.map(p=>p[0]),v=pts.map(p=>p[1])
   if(Math.abs(Math.min(...u)+(apt?11:8))<2.3&&Math.abs(Math.max(...u)-r)<1.8&&
      Math.abs(Math.min(...v))<1.6&&Math.abs(Math.max(...v)-(apt?19:23))<2.3)hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
    h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
    h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
    h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
    (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const left=apt?3:-8,right=apt?9.7:3.6,end=apt?19:22.7
  const walls=[[-r,r,0,L],[left,right,L,end]]
  function blockedAt(x,z){
   const [u,v]=local([x,z])
   if(apt&&v>-.15&&v<5&&u>-.6&&u<5.1)return false
   if(!apt&&u>r-.2&&u<r+.2&&Math.abs(v-6)<.65)return false
   return walls.some(([a,b,f,e])=>u>a-.1&&u<b+.1&&v>f-.1&&v<e+.1)
  }
  function draw(B,{box,tri,glassSheet,ground,T,parent}){
   // Reference the street threshold, not the uphill center of the lot.
   const threshold=ground(...world(apt?2.25:0,0))
   const cream="#f5f1e6",wall=apt?"#d8bea5":"#e3e6e3",metal="#805b48"
   function put(u,v,y,w,d,t,col){
    const [x,z]=world(u,v)
    // Extend perimeter footings below the downhill corner.
    if(y===-1||y===-.5){
     const bottom=Math.min(y,ground(...world(u-w/2,v-d/2))-threshold-.25,
      ground(...world(u+w/2,v-d/2))-threshold-.25)
     t+=y-bottom
     y=bottom
    }
    box(x,threshold+y+t/2,z,w,t,d,yaw,col)
   }
   // Each row shares the same cut lines for casing, reveal and clear pane.
   function row(side,at,inward,start,end,low,high,windows){
    function strip(l,r,b,t,depth=.22,offset=0,color=wall){
     if(r-l<.001||t-b<.001)return
     const along=(l+r)/2,cross=at+offset*inward
     if(side)put(cross,along,b,depth,r-l,t-b,color)
     else put(along,cross,b,r-l,depth,t-b,color)
    }
    const point=(u,y)=>{
     const plane=at+.045*inward
     const [x,z]=side?world(plane,u):world(u,plane)
     return [x,threshold+y,z]
    }
    let cursor=start
    for(const [u,w,sill,height] of windows){
     const a=u-w/2,b=u+w/2,head=sill+height
     strip(cursor,a,low,high)
     strip(a,b,low,sill)
     strip(a,b,head,high)
     for(const edge of [a,b])strip(edge-.04,edge+.04,sill,head,.24,0,cream)
     strip(a-.06,b+.06,sill-.07,sill+.04,.32,-.04,cream)
     strip(a-.04,b+.04,head-.04,head+.04,.24,0,cream)
     if(w>1.7||side)strip(u-.024,u+.024,sill,head,.08,.03,cream)
     glassSheet(point(a+.04,sill+.04),point(b-.04,sill+.04),height-.08)
     cursor=b
    }
    strip(cursor,end,low,high)
   }
   function hip(a,b,f,e,y){
    const p=(u,v,t)=>{const [x,z]=world(u,v);return [x,threshold+t,z]}
    const A=p(a,f,y),C=p(b,f,y),D=p(b,e,y),E=p(a,e,y)
    const F=p((a+b)/2,f+3,y+1.4),G=p((a+b)/2,e-3,y+1.4)
    for(const face of [[A,C,F],[C,D,F],[D,G,F],[D,E,G],[E,A,G],[A,F,G]])tri(...face,"#706866",true)
   }
   for(const [a,b,f,e] of walls){
    const top=f&&!apt?8.3:H,m=(a+b)/2,n=(f+e)/2
    if(f)put(m,n,-.15,b-a,e-f,.15,"#96897e")
    const levels=[2.55,...(top>7?[5.55]:[]),top]
    for(let k=0;k<levels.length-1;k++){
     const low=levels[k],high=levels[k+1]
     put(m,n,low-.14,b-a,e-f,.14,"#d2c6b4")
     const openings=[]
     for(let v=f+2;v<e-1;v+=3.45)openings.push([v,1.55,low+.75,1.42])
     for(const x of [a,b])row(true,x,x===a?1:-1,f,e,low,high,openings)
     if(!f){
      const front=apt?[-9,-2.4,1.1,4.4,8.6].map(u=>[u,1.88,k?6.15:3.2,1.43]):
       [[-3.35,2.1,3.28,1.43],[2.6,1.65,3.8,1.25]]
      row(false,0,1,a,b,low,high,front)
      // Lap siding stops at the jambs of the two street windows.
      if(!apt)for(let y=2.68;y<5.89;y+=.2){
       let last=a
       for(const [u,w,s,h] of front)if(y+.03>s&&y<s+h){
        put((last+u-w/2)/2,-.115,y,u-w/2-last,.035,.03,"#bec5c5")
        last=u+w/2
       }
       put((last+b)/2,-.115,y,b-last,.035,.03,"#bec5c5")
      }
     }
    }
    // Close only the exposed portions of the offset rear wing.
    if(f)put(m,e,-1,b-a,.2,top+1,wall)
    if(!f){
     if(left>a)put((a+left)/2,e,-1,left-a,.23,top+1,wall)
     if(right<b)put((right+b)/2,e,-1,b-right,.23,top+1,wall)
    }else{
     for(const x of [a,b])put(x,n,-1,.2,e-f,3.55,wall)
     if(a< -r)put((a-r)/2,f,-1,-r-a,.2,top+1,wall)
     if(top>H)put((Math.max(a,-r)+b)/2,f,H,b-Math.max(a,-r),.2,top-H,wall)
    }
    put(m,n,top,b-a+.5,e-f+.5,.18,cream)
    if(!apt)hip(a-.3,b+.3,f-.3,e+.3,top+.18)
    else put(m,n,top+.18,b-a-.35,e-f-.35,.06,"#a89e93")
   }
   if(apt){
    const base="#985e49"
    for(const x of [-r,r])put(x,L/2,-1,.2,L,3.55,base)
    for(const [a,b] of [[-r,-.6],[5.1,r]])put((a+b)/2,0,-1,b-a,.2,3.55,base)
    for(const x of [-.6,5.1])put(x,2.5,-1,.2,5,3.55,base)
    for(const [a,b] of [[-.6,1.7],[2.8,5.1]])put((a+b)/2,5,-1,b-a,.2,3.55,"#674d42")
    put(2.25,5,2.2,1.1,.2,.35,base)
    put(2.25,4.94,0,1.1,.08,2.2,"#342e2a")
    for(const y of [3.2,6.15]){
     for(const [a,b] of [[-11,-6.2],[-.9,10.9]]){
      const m=(a+b)/2
      put(m,-.88,y-.6,b-a,1.8,.23,wall)
      put(m,-1.72,y-.4,b-a,.16,.85,wall)
      for(const k of [.48,.68,.87])put(m,-1.73,y+k,b-a,.055,.045,metal)
      for(let u=a;u<=b;u+=1.15)put(u,-1.72,y+.4,.045,.05,.5,metal)
      for(const u of [a,b])put(u,-.85,y-.4,.15,1.7,.85,wall)
     }
    }
    put(-5.2,-.42,-.5,1.85,1.08,11.6,wall)
    put(-5.2,-.42,11.1,2,1.22,.15,metal)
   }else{
    put(-r,L/2,-1,.2,L,3.55,wall)
    for(const [a,b] of [[0,5.35],[6.65,L]])put(r,(a+b)/2,-1,.2,b-a,3.55,wall)
    for(const v of [5.35,6.65])put(4.3,v,-1,1,.14,3.55,wall)
    put(4.3,6,2.45,1,1.3,.1,wall)
    for(const u of [-4.56,-1.5,1.5,4.56])put(u,0,-1,Math.abs(u)>4?.48:.16,.2,3.55,wall)
    put(3.85,6,0,.12,1.3,2.45,metal)
    for(let k=0;k<3;k++){
     const u=(k-1)*3
     const foot=Math.min(-.1,ground(...world(u-1.45,0))-threshold-.08)
     put(u,-.06,foot,2.85,.15,2.58-foot,cream)
     for(let l=-4;l<=4;l++)put(u+l*.3,-.15,foot,.018,.035,2.48-foot,"#bbb9af")
     put(u,-.18,.96,.07,.06,.22,metal)
    }
    put(2.6,-.22,3,1.65,.46,.8,wall)
    for(const u of [-3.5,-.9])put(u,6.5,6, .83,.84,2.48,"#965d48")
    for(let k=0;k<16;k++){
     put(5.42,k*.33,k*.15-.35,1.2,.34,.45,"#a69682")
     put(6,k*.33,k*.15+.85,.1,.36,.12,metal)
     if(k%3===0)put(6,k*.33,k*.15,.08,.08,.9,metal)
    }
   }
   const drive=apt?2.25:0,w=apt?5.7:9
   for(let k=0;k<12;k++){
    const v=-.25-k*.5
    // Grade the paving in both axes so the outer edge meets the slope.
    const corner=(u,d)=>{
     const [px,pz]=world(u,d)
     return [px,ground(px,pz)+.045,pz]
    }
    const a=corner(drive-w/2,v-.25),b=corner(drive+w/2,v-.25)
    const c=corner(drive+w/2,v+.25),d=corner(drive-w/2,v+.25)
    tri(a,b,c,"#bcad97",true)
    tri(a,c,d,"#bcad97",true)
    for(const side of [-1,1]){
     const u=drive+side*(w/2+.6)
     if(!apt&&side===1)continue
     const [px,pz]=world(u,v),base=ground(px,pz)
     put(u,v,base-threshold-.22,1.15,.52,.32,"#836449")
     put(u-side*.56,v,base-threshold-.2,.11,.54,.5,apt?"#ae785d":cream)
     if(k%2===0){
      const bush=new T.Mesh(new T.DodecahedronGeometry(.68,1),new T.MeshLambertMaterial({color:k%4?"#627435":"#788443"}))
      bush.position.set(px,base+.49,pz);bush.scale.set(.9,1+k*.045,1.13);parent.add(bush)
     }
    }
   }
  }
  replaceDefault(cell,h,{id:"hilgard"+id,height:apt?11.25:9.88,draw,blockedAt})
 }
}
