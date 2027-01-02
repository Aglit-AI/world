// Fulton at Derby. OSM contributors, Google aerial and public street views
// (Derby Mar 2020, Fulton Jan 2021 and Mar 2025). Rear bays, heights,
// obscured entrances and garden depths inferred. Preserve surveyed trees.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [id,lat,lon,a,L,D,H,rise] of [
  [819915578,37.8605418,-122.2648926,.133,22.33,7.90,4.5,3.6],
  [819914639,37.8604627,-122.2648127,.113,17.13,7.58,4.25,3.35],
  [819914765,37.8603616,-122.2648078,.139,15.32,8.24,4.12,4.05]
 ]){
  const [X,Z]=frame.position(lat,lon),c=Math.cos(a),s=Math.sin(a)
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const pts=h.rim[0].map(local),xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1])
   if(Math.max(Math.abs(Math.min(...xs)),Math.abs(Math.max(...xs)-L),
     Math.abs(Math.min(...zs)),Math.abs(Math.max(...zs)-D-(id===819914639?3.6:0)))<1.55)hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const {cell,h}=hits[0]
  if(installed(h)||h.doors?.length||[h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered reconstruction plan owner claimed reserved arrivalDoor protected'.split(' ').some(k=>h[k]))continue
  const corner=id===819915578,mid=id===819914639,door=mid?5.8:D-1.75
  const porch=1.05,level=mid?.5:1.02
  function blockedAt(x,z){
   const [u,v]=local([x,z])
   if(u>=L-porch-.2&&Math.abs(v-door)<.73)return false
   return (u>=0&&u<=L&&v>=0&&v<=D)||(mid&&u>=2.58&&u<=11.4&&v>D&&v<D+3.6)||
    (u>L&&u<L+2.1&&Math.abs(Math.abs(v-door)-1.02)<.06)||
    ((mid||corner)&&Math.abs(u-L-4)<.08&&v>0&&v<D&&Math.abs(v-door)>.88)
  }
  const b=replaceDefault(cell,h,{id:'fulton-derby/'+id,height:H+rise,draw,blockedAt})
  b.pitched=false
  function draw(b,{box,tri,quad,glassSheet,ground}){
   const base=b.base??ground(X,Z),P=(u,v,y)=>[X+c*u+s*v,base+y,Z-s*u+c*v]
   const B=(u,v,y,w,d,t,k)=>box(...P(u,v,y),w,t,d,a,k)
   const grade=(u,v)=>{const [x,,z]=P(u,v,0);return ground(x,z)-base}
   const wood=corner?'#68493c':mid?'#704436':'#523831',trim='#393534',sash='#ddd5bf',roof=mid?'#62616a':'#48464b',brick='#8b5040'
   // Horizontal coordinates follow the surveyed ridge and its perpendicular.
   function side(x,z,len,end,n,start=false){
    const point=(p,y)=>end?P(x,z+p,y):P(x+p,z,y)
    const block=(p,y,w,t,k,d=.18)=>end?B(x,z+p,y,d,w,t,k):B(x+p,z,y,w,d,t,k)
    for(let k=0;k<n;k++){
     const pitch=len/n,p=(k+.5)*pitch,w=Math.min(1.75,pitch-.48)
     const entry=start&&k===n-1,center=entry?door:p,width=entry?1.6:w
     const lo=entry?level:level+.77,hi=entry?level+2.26:level+2.34
     const left=center-width/2,right=center+width/2
     for(const [l,r] of [[k*pitch,left],[right,(k+1)*pitch]])if(r>l)block((l+r)/2,(H-.7)/2,r-l,H+.7,wood)
     block(center,(lo-.7)/2,width,lo+.7,entry?brick:wood)
     block(center,(hi+H)/2,width,H-hi,wood)
     if(entry){
      for(const v of [door-.8,door+.8])B(L-porch/2,v,(lo+hi)/2,porch,.13,hi-lo,wood)
      B(L-porch,door,lo+1.08,.11,1.6,2.16,'#543425')
      B(L-porch+.07,door,lo+1.54,.04,.75,.72,'#739092')
      B(L-porch/2,door,hi,porch,1.65,.14,trim)
     }else{
      glassSheet(point(left,lo),point(right,lo),hi-lo)
      for(const off of [-.5,-.26,.26,.5])block(center+off*width,(lo+hi)/2,.066,hi-lo,sash,.21)
      for(const y of [lo,hi-.42,hi])block(center,y,width+.13,.085,sash,.23)
     }
     for(const p of [left,right])block(p,(lo+hi)/2,.11,hi-lo+.22,trim,.25)
     for(let t=hi+.21;t<H;t+=.22)block(p,t,pitch,.025,'#49352e',.215)
    }
    block(len/2,H,len+.35,.22,trim,.34)
    block(len/2,level-.12,len,.17,trim,.23)
   }
   B(L/2,D/2,level-.1,L,D,.2,'#896c54')
   B(L/2,D/2,H-.09,L,D,.18,wood)
   side(0,0,L,false,corner?7:5)
   side(0,0,D,true,3)
   side(L,0,D,true,3,true)
   if(mid){
    side(0,D,2.58,false,1);side(11.4,D,L-11.4,false,2)
    for(const x of [2.58,11.4])side(x,D,3.6,true,1)
    side(2.58,D+3.6,8.82,false,3)
    B(6.99,D+1.8,level-.1,8.82,3.6,.2,wood)
    B(6.99,D+1.8,H-.09,8.82,3.6,.18,wood)
    const peak=P(6.99,D+3.85,H+2.2)
    for(const x of [2.3,11.68])quad(P(x,D,H),P(x,D+3.85,H),peak,P(6.99,D,H+2.2),roof,true)
    tri(P(2.58,D+3.6,H),P(11.4,D+3.6,H),P(6.99,D+3.6,H+2.2),wood,true)
   }else side(0,D,L,false,5)
   const ridge=D/2
   for(const x of [0,L]){
    const apex=P(x,ridge,H+rise),half=1.04,top=H+1.48
    const at=(z,y)=>P(x,z,y)
    for(const sign of [-1,1]){
     const edge=ridge+sign*half
     const high=H+rise*(1-half/ridge)
     tri(at(ridge+sign*ridge,H),at(edge,H),at(edge,high),wood,true)
     tri(at(edge,high),at(edge,top),apex,wood,true)
     B(x,edge,H+.74,.22,.1,1.48,trim)
    }
    tri(at(ridge-half,top),at(ridge+half,top),apex,wood,true)
    glassSheet(at(ridge-half,H),at(ridge+half,H),1.48)
    for(const z of [-.52,0,.52])B(x,ridge+z,H+.74,.16,.06,1.48,sash)
    for(const y of [H,H+1.1,top])B(x,ridge,y,.21,2.16,.08,sash)
   }
   for(const sign of [-1,1]){
    const tile=(x,t,dy=0)=>P(x,ridge+sign*t,H+rise-t*rise/ridge+dy)
    const strip=(l,r,t,q,color,y)=>quad(tile(l,t,y),tile(r,t,y),tile(r,q,y),tile(l,q,y),color,true)
    strip(-.38,L+.48,0,ridge+.36,roof,0)
    for(let t=.15;t<ridge+.35;t+=.28)strip(-.38,L+.48,t,t+.024,'#38373e',.015)
    if(!mid&&sign===1)for(let row=0;row<2;row++)for(let m=0;m<(corner?8:6);m++){
     const x=L-2-m*1.08,t=.45+row*1.28
     strip(x-1.06,x,t,t+1.26,'#a0aabb',.065)
     strip(x-1.02,x-.04,t+.04,t+1.22,'#344669',.085)
    }
   }
   const stack=corner?L*.63:L-3
   B(stack,corner?-.25:1,H/2+1.2,.95,.81,H+3.4,brick)
   B(stack,corner?-.25:1,H+2.91,1.12,.94,.2,'#553832')
   // Entry walks climb from local grade. Leave a continuous opening between rails.
   const g=grade(L+2,door),n=Math.max(2,Math.ceil((level-g)/.17))
   for(let k=0;k<n;k++){
    const y=g+(level-g)*(1-k/n),u=L+(k+.5)*2/n
    B(u,door,y-.11,2/n+.012,2,.22,'#b6a899')
    for(const v of [door-1.02,door+1.02]){
     B(u,v,y+.46,.06,.06,.94,trim)
     B(u,v,y+.94,2/n+.02,.09,.09,trim)
    }
   }
   for(let k=0;k<6;k++){
    const u=L+2.25+.5*k
    B(u,door,grade(u,door)-.04,.49,1.63,.11,'#b5aa99')
   }
   for(let k=0;k<24;k++){
    const u=L+.64+(k%4)*.86,v=.3+Math.floor(k/4)*1.24
    if(Math.abs(v-door)<1.39)continue
    const y=grade(u,v),h=.47+.25*Math.sin(k*1.7)
    B(u,v,y-.04,.89,1.18,.1,'#67563a')
    for(let q=0;q<7;q++){
     const leaf=(angle,t)=>P(u+Math.cos(angle)*t,v+Math.sin(angle)*t,y+h*(1-t*t*3.6))
     tri(leaf(q,0),leaf(q,.49),leaf(q+1,.49),['#536734','#768043','#475e35'][(k+q)%3],true)
    }
   }
   if(mid||corner)for(let v=.1;v<D;v+=.16){
    if(Math.abs(v-door)<.92)continue
    B(L+4,v,grade(L+4,v)+.64,.1,.12,1.31,trim)
   }
  }
 }
}
