// Berkeley Way, OSM contributors. July 2024 Street View at 2151 and 2120,
// satellite at 37.87295,-122.26746. Rear fenestration, heights, mechanical
// equipment and truck-obscured openings inferred. No tenant labels.
import {installed,replaceDefault} from '../outline.js'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [id,lat,lon,W,D] of [
  [1009175701,37.8730959,-122.2674973,31.35,39.85],
  [35089957,37.873053,-122.2678214,27.75,27.25]
 ]){
  const apt=id===1009175701, yaw=.157, c=Math.cos(yaw),s=Math.sin(yaw)
  const [X,Z]=frame.position(lat,lon)
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const found=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const pts=h.rim[0].map(p=>local(...p)),u=pts.map(p=>p[0]),v=pts.map(p=>p[1])
   if(Math.max(Math.abs(Math.min(...u)),Math.abs(Math.min(...v)),
    Math.abs(Math.max(...u)-W),Math.abs(Math.max(...v)-D))<1.2)found.push({cell,h})
  }
  if(found.length!==1)continue
  const {cell,h}=found[0]
  if(installed(h)||h.doors?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry hidden lift tiered reconstruction plan owner claimed reserved arrivalDoor protected'.split(' ').some(k=>h[k]))continue
  const height=apt?20.5:22, m=W/2
  const entries=apt?[[3.6,5.2],[9.6,5.2],[25,2.2]]:[[8,3.4],[19,3.4]]
  function blockedAt(x,z){
   const [u,v]=local(x,z)
   if(u<0||u>W||v<0||v>D||apt&&u>W-7.25&&v>17.3&&v<22)return false
   return !entries.some(([a,w])=>Math.abs(u-a)<w/2-.09&&v<1.4)
  }
  function draw(b,{box,tri,ground}){
   const base=b.base??ground(X,Z),H=(b.eave??base+height)-base
   const P=(u,v,y)=>[X+c*u+s*v,base+y,Z-s*u+c*v]
   const B=(u,v,y,w,d,t,k)=>box(...P(u,v,y),w,t,d,yaw,k)
   const cream='#eee5d5',stone='#d9d4ca',taupe='#a69888',iron='#30373e',blue='#466074',silver='#a5abb2'
   const wall=apt?taupe:stone
   function panel(u,v,w,lo,hi,k,d=.22){B(u,v,(lo+hi)/2,w,d,hi-lo,k)}
   function windowAt(u,v,y,w,t){
    B(u,v,y,w+.22,.15,t+.23,cream)
    B(u,v-.09,y,w,.09,t,blue)
    B(u,v-.15,y,w,.05,.074,iron)
    for(const x of w>2?[-.27,.27]:[0])B(u+x*w,v-.15,y,.075,.05,t,iron)
    B(u,v-.11,y-t/2-.09,w+.3,.26,.1,stone)
   }
   // The recessed bays have open thresholds, with returns to the rear doors.
   let start=0
   for(const [a,w] of entries){
    const left=a-w/2,right=a+w/2
    panel((start+left)/2,0,left-start,-1,4.5,cream)
    for(const x of [left,right])B(x,.73,1.8,.14,1.46,5.4,cream)
    panel(a,1.5,w,-.8,4.5,iron)
    B(a,1.36,1.65,w-.2,.08,3.2,blue)
    for(let x=left+.4;x<right;x+=.7)B(x,1.3,1.7,.055,.08,3.4,iron)
    B(a,.75,-.06,w,1.5,.12,stone)
    if(apt){
     const arch=t=>P(a+w*(t-.5),-.12,3.15+.67*Math.sin(Math.PI*t))
     for(let n=0;n<12;n++){
      const A=arch(n/12),C=arch((n+1)/12),L=[A[0],base+4.5,A[2]],R=[C[0],base+4.5,C[2]]
      tri(A,L,C,cream,true);tri(L,R,C,cream,true)
     }
    }else panel(a,0,w,3.5,4.5,cream)
    start=right
   }
   panel((start+W)/2,0,W-start,-1,4.5,cream)
   panel(m,D,W,-1,H,wall)
   function side(x,a,b){
    B(x,(a+b)/2,(H-1)/2,.2,b-a,H+1,wall)
    for(let z=a+2;z<b-1;z+=3.65)for(let f=0;f<5;f++)
     B(x+(x===0?-.12:.12),z,6+f*(H-4.5)/5,.09,1.85,1.55,blue)
   }
   side(0,0,D)
   if(apt){
    side(W,0,17.3);side(W-7.25,17.3,22);side(W,22,D)
    for(const z of [17.3,22])panel(W-3.625,z,7.25,-1,H,taupe)
   }else side(W,0,D)
   for(let u=2;u<W-1;u+=3.6)for(let f=0;f<5;f++)
    B(u,D+.13,6+f*(H-4.5)/5,1.9,.1,1.55,blue)
   if(apt){
    panel(m,0,W,4.5,H,taupe)
    for(const y of [4.5,4.78,H-3.2,H])B(m,-.26,y,W+.6,.89,.21,cream)
    for(const [x,w,out] of [[2,2,0],[4.55,.85,0],[7.5,3,1],[11.4,2,0],[14,2,0],[18,3,1],[21,.8,0],[23,.8,0],[26,3,1],[29.6,2,0]]){
     if(out){
      panel(x,-.28,4.05,4.6,H+.25,taupe,.64)
      for(const y of [4.8,H-3.2,H+.25])B(x,-.55,y,4.36,.64,.21,cream)
     }
     for(let n=0;n<5;n++)windowAt(x,out?-.65:-.16,6.2+3.18*n,w,w<1?1.05:1.56)
    }
    const hip=(x,z,w,d,rise)=>{
     const A=P(x,z,H),C=P(x+w,z,H),L=P(x,z+d,H),R=P(x+w,z+d,H)
     const E=P(x+w/2,z+Math.min(d,w)*.35,H+rise),F=P(x+w/2,z+d-Math.min(d,w)*.35,H+rise)
     for(const [a,b,c] of [[A,C,E],[C,R,F],[E,C,F],[R,L,F],[L,A,E],[L,E,F]])tri(a,b,c,'#bdc3c5',true)
    }
    hip(-.25,-.25,W-7,D+.5,2)
    hip(W-7.25,0,7.45,17.3,1.2);hip(W-7.25,22,7.45,D-22,1.2)
    for(const z of [6,31])B(11,z,H+1.8,1.1,1,.9,silver)
   }else{
    panel(m,0,W,4.5,11,stone)
    for(let n=0;n<5;n++)for(const y of [5.65,9.15])windowAt(2.7+5.55*n,-.15,y,1.32,1.65)
    B(m,1.6,11,W,3.4,.24,cream)
    panel(m,3,W,11,H,blue)
    for(let n=0;n<=26;n++)B(n*W/26,2.85,(11+H)/2,.085,.12,H-11,iron)
    for(let n=0;n<3;n++){
     const y=H-n*3.62
     B(m,2.8,y-.5,W+.2,.54,1.06,silver)
     for(let k=1;k<25;k+=5)B(k*W/26,2.84,y-2.32,.87,.13,2.52,'#566476')
    }
    B(m,(D+3)/2,H,W,D-3,.25,'#d4d1c9')
    for(const x of [.15,W-.15])B(x,(D+3)/2,H+.23,.3,D-3,.5,stone)
    for(const z of [4,20,23])for(let n=0;n<9;n++)B(4+n*2.36,z,H+.33,2.25,2.61,.14,'#364762')
    for(const x of [6,11,19])B(x,13,H+.65,3.6,4,1.3,silver)
    for(const u of [5,22]){
     const [x,,z]=P(u,-3,0),g=ground(x,z)-base
     B(u,-3,g+.03,1.3,1.4,.08,'#726348')
     B(u,-3,g+1.35,.14,.14,2.7,'#705540')
     for(const [dx,dz,y,r,k] of [[0,0,3,1.32,'#597841'],[.32,.12,3.65,1,'#829952'],[-.49,-.1,3.27,.82,'#708c47']]){
      const top=P(u+dx,-3+dz,g+y+r),low=P(u+dx,-3+dz,g+y-r*.8)
      const twig=a=>P(u+dx+r*Math.cos(a),-3+dz+r*Math.sin(a),g+y)
      for(let n=0;n<8;n++){
       const A=twig(n*Math.PI/4),C=twig((n+1)*Math.PI/4)
       tri(A,top,C,k,true);tri(C,low,A,k,true)
      }
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'berkeleyWay/'+id,height,draw,blockedAt}).pitched=false
 }
}

