// EFTO-4293. OSM contributors ODbL way 306070907, OpenFreeMap 20261227.
// Esri World Imagery and March 2025 Google Street View, 2311 Channing Way.
// Hidden windows, dimensions and planting heights estimated. 2313 excluded.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const ring=[[2757,1934],[2781,1930],[2787,1965],[2762,1969]].map(([u,v])=>
   [(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span])
 const hits=[]
 for(const cell of data.cells.values())for(const h of cell.houses)
  if(h.rim?.length===1&&h.rim[0].length===4&&ring.every(([x,z])=>
    h.rim[0].some(([a,b])=>Math.hypot(x-a,z-b)<.05)))hits.push({cell,h})
 if(hits.length!==1)return
 const {cell,h}=hits[0]
 if(installed(h)||h.doors?.length||h.styleInfo?.spec||h.front?.entrance||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'hidden lift tiered owner claimed reserved entry entryId arrivalDoor plan part planOnly model draw profile edited reviewedShell surveyHeight colonnade mappedPost mappedCanopy reconstruction residence anchor mappedEntry'.split(' ').some(k=>h[k]))return
 const [X,Z]=ring[3],W=Math.hypot(ring[2][0]-X,ring[2][1]-Z)
 const c=(ring[2][0]-X)/W,s=(ring[2][1]-Z)/W,D=Math.hypot(ring[0][0]-X,ring[0][1]-Z)
 const yaw=-Math.atan2(s,c),entry=W*.855,porch=W*.745
 function blockedAt(a,b){
  const x=c*(a-X)+s*(b-Z),z=c*(b-Z)-s*(a-X)
  if(x<-.16||x>W+.16||z< -D-.16||z>.85)return false
  if(z< -D+.16||x<.15&&z<.15||x>W-.15&&z< -2.1)return true
  if(x<porch)return Math.abs(z)<.16||z>0&&((x<2.9)||(x>porch-2.85))
  return Math.abs(z+2.15)<.16&&Math.abs(x-entry)>.78||
   Math.abs(x-porch)<.13&&z> -2.15&&z<0||Math.abs(x-W+.4)<.26&&Math.abs(z+.3)<.26
 }
 const host=replaceDefault(cell,h,{id:'channing/306070907',height:10.35,draw,blockedAt})
 host.levels=2
 host.pitched=false
 function draw(b,{box,quad,tri,ground}){
  const Y=b.base??ground(X,Z),H=(b.eave??Y+10.35)-Y-2.75
  const p=(x,y,z)=>[X+c*x-s*z,Y+y,Z+s*x+c*z]
  const B=(x,y,z,w,h,d,col)=>box(...p(x,y,z),w,h,d,yaw,col)
  const white='#eeeae0',red='#753e34',blue='#74828a',slate='#484649',shade='#b7afa3'
  function sash(x,y,z,w,h){
   B(x,y,z,w+.17,h+.18,.13,red)
   B(x,y,z+.075,w,h,.04,blue)
   B(x,y-h*.22,z+.1,w,h*.44,.025,'#8d928e')
   B(x,y,z+.11,w,.065,.05,red)
   B(x,y-h/2-.09,z+.1,w+.3,.095,.23,white)
  }
  const wall=(a,e,y,t,z)=>B((a+e)/2,(y+t)/2,z,e-a,t-y,.16,white)
  wall(0,porch,0,3.98,0)
  wall(porch,entry-.8,0,4,-2.15)
  wall(entry+.8,W,0,4,-2.15)
  wall(entry-.8,entry+.8,2.85,4,-2.15)
  B(porch,2,-1.07,.16,4,2.15,shade)
  B(W/2,H/2,-D,W,H,.18,white)
  for(const x of [0,W]){
   const end=x?2.15:0
   B(x,H/2,-(D+end)/2,.17,H,D-end,white)
   for(let k=0;k<5;k++)for(const y of [2.27,5.97]){
    const z=-3.4-k*(D-5)/4
    B(x,y,z,.25,1.8,1.46,red)
    B(x,y,z,.28,1.61,1.27,blue)
    B(x,y,z,.31,.07,1.31,red)
   }
  }
  for(const y of [2.3,6])for(let k=1;k<=4;k++){
   B(k*W/5,y,-D-.1,1.6,1.8,.1,red)
   B(k*W/5,y,-D-.17,1.4,1.6,.06,blue)
  }
  for(const x of [1.48,porch-1.45]){
   B(x,2.1,.35,2.87,2.54,.76,white)
   sash(x,2.3,.77,1.7,1.76)
   B(x,.88,.42,3,.15,.94,shade)
   B(x,3.42,.38,3.2,.2,1.14,red)
   B(x,3.59,.32,2.96,.16,1.02,slate)
  }
  for(const x of [3.57,4.56,5.55])sash(x,2.45,.1,.86,1.36)
  B(W-.4,2,-.3,.43,4,.43,white)
  for(const y of [.53,1.42,3.68])B(W-.4,y,-.3,.64,.14,.64,red)
  B((porch+W)/2,.14,-1.05,W-porch,.28,2.27,shade)
  for(const x of [entry-.84,entry+.84])B(x,1.45,-2,.12,2.9,.21,red)
  B(entry,3.52,-1.14,2.31,.12,2.05,'#695745')
  B(entry-1.02,1.62,-1.12,.08,3.14,1.95,'#736960')
  B(entry,2.9,-2,1.85,.14,.2,red)
  for(const x of [0,W*.62]){
   wall(x,x+W*.38,3.9,H,0)
   for(const dx of [-.64,.64])sash(x+W*.19+dx,5.99,.13,1.13,1.58)
  }
  wall(W*.38,W*.62,3.9,H,-1.5)
  B(W/2,5.85,-1.37,1.94,2.82,.12,red)
  B(W/2,6.21,-1.27,1.67,1.54,.06,blue)
  for(const x of [W*.38,W*.62])B(x,(H+3.9)/2,-.75,.19,H-3.9,1.5,white)
  wall(W*.38,W*.62,3.9,5.35,0)
  B(W/2,5.38,0,W*.25,.13,.29,red)
  for(const y of [3.92,H-.15]){
   B(W/2,y,-D/2,W+.72,.19,D+.91,white)
   for(let k=0;k<15;k++)B(k*W/14,y-.13,.24,.115,.2,.64,white)
  }
  for(let y=.28;y<H-.2;y+=.16){
   if(y<3.88)B(porch/2,y,.085,porch,.02,.024,'#d6d2c9')
   else for(const x of [.19,.81])B(W*x,y,.085,W*.38,.02,.024,'#d6d2c9')
  }
  const A=p(-.58,H,.6),E=p(W+.58,H,.6),F=p(W+.58,H,-D-.5),G=p(-.58,H,-D-.5)
  const R=p(W/2,H+2.75,-2.7),S=p(W/2,H+2.75,4.3-D)
  tri(A,E,R,slate,true);quad(E,F,S,R,slate,true);tri(F,G,S,slate,true);quad(G,A,R,S,slate,true)
  B(W/2,H, .58,W+1.2,.17,.18,red)
  B(1.2,H+.91,-3.1,.53,3.56,.78,'#965b48')
  for(const x of [W*.17,W*.83]){
   const a=p(x-2.25,H+.05,.71),e=p(x+2.25,H+.05,.71),r=p(x,H+1.55,-.72)
   tri(a,e,r,'#555357',true)
   tri(a,r,p(x-2.25,H,-2.6),slate,true)
   tri(e,p(x+2.25,H,-2.6),r,slate,true)
  }
  function pad(x,z,w,d,col,ht=.05){
   const [a,,v]=p(x,0,z)
   box(a,ground(a,v)+.025,v,w,ht,d,yaw,col)
  }
  pad(entry,2.6,2.15,5.2,'#c5b8a4')
  pad((entry-4.2)/2,2.65,entry+1.95,4.9,'#93a35c')
  pad(-1.54,-D/2,2.85,D+1,'#908b81')
  pad((entry-4.2)/2,5.08,entry+1.95,.2,'#958470',.33)
  pad(W+1.12,2.53,3.15,4.84,'#8e7958')
  // Clustered leaves with varied orientation and a dark interior.
  let seed=907
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  function spray(x,y,z,r,n){
   for(let j=0;j<n;j++){
    const a=rand()*6.283,u=rand()*2-1,t=Math.sqrt(1-u*u)*r
    const cx=x+t*Math.cos(a),cy=y+u*r*.86,cz=z+t*Math.sin(a)
    const l=r*(.24+rand()*.28),dx=l*Math.cos(a+.9),dz=l*Math.sin(a+.9)
    const color=(u<-.28?['#384931','#3f542b']:['#576931','#63783d','#788b48','#4c632d'])[Math.floor(rand()*(u<-.28?2:4))]
    const left=p(cx-dx,cy,cz-dz),right=p(cx+dx,cy,cz+dz)
    tri(left,right,p(cx+dz*.65,cy+l,cz-dx*.65),color,true)
    tri(right,left,p(cx-dz*.7,cy-l*.76,cz+dx*.7),color,true)
   }
  }
  for(let j=0;j<14;j++){
   const z=4.1-j*.94
   B(-3.25,.69,z,1.11,1.97,1,'#42582d')
   spray(-3.25,1.4+rand()*.22,z,.77,27)
  }
  for(let j=0;j<6;j++){
   const x=W+.25+j*.39,z=4+.35*Math.sin(j)
   spray(x,.4,z,.49,18)
   for(let k=0;k<5;k++)B(x+rand()*.44,.75+rand()*.17,z+rand()*.35,.1,.09,.11,'#ecc55a')
  }
  function limb(a,b,r,t){
   const pt=([x,y,z],d,i)=>p(x+Math.cos(i*Math.PI/3)*d,y,z+Math.sin(i*Math.PI/3)*d)
   for(let i=0;i<6;i++)quad(pt(a,r,i),pt(b,t,i),pt(b,t,i+1),pt(a,r,i+1),i<3?'#604c3b':'#45362a',true)
  }
  const trunk=W+2
  limb([trunk,-.36,-2],[trunk+.3,6.7,-2.4],.48,.2)
  for(let j=0;j<10;j++){
   const ang=j*2.4,x=trunk+Math.sin(ang)*2.45,z=-2.4+Math.cos(ang)*2.6,y=5.65+j*.43
   limb([trunk+.2,2.7+j*.36,-2.24],[x,y,z],.18,.07)
   spray(x,y+.65,z,1.73,62)
   spray((trunk+x)/2,y+1.7,(z-2)/2,1.94,60)
  }
  for(let k=0;k<=4;k++)B(W+2.68,.73,4.5-k*2,.052,1.46,.052,'#878b85')
  for(let k=1;k<=7;k++)B(W+2.68,k*.2,.5,.024,.024,8,'#878b85')
 }
}
