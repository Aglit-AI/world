// Walnut at Delaware. OSM contributors, June 2025 street panorama and satellite.
// Rear openings, garage door divisions, heights and planting species inferred.
import {installed,replaceDefault} from '../outline.js'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,lat,lon,W,D,yaw] of [
  [309530877,37.8745872,-122.2676743,10.06,19.55,-1.475],
  [309530876,37.8745683,-122.2679839,14.55,5.75,-1.49],
  [309530887,37.8744763,-122.2676629,5.67,14.52,-1.435]
 ]){
  const apt=way===309530877,row=way===309530876
  const [X,Z]=frame.position(lat,lon),c=Math.cos(yaw),s=Math.sin(yaw)
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0]?.length)continue
   const ring=h.rim[0].map(p=>local(...p)),u=ring.map(p=>p[0]),v=ring.map(p=>p[1])
   if(Math.max(Math.abs(Math.min(...u)),Math.abs(Math.min(...v)),Math.abs(Math.max(...u)-W),Math.abs(Math.max(...v)-D))<1.15)matches.push({cell,h})
  }
  if(matches.length!==1)continue
  const {cell,h}=matches[0]
  if(installed(h)||h.doors?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry hidden lift tiered reconstruction plan owner claimed reserved arrivalDoor protected'.split(' ').some(k=>h[k]))continue
  const m=W/2,height=apt?7.65:2.94
  function blockedAt(x,z){
   const [u,v]=local(x,z)
   if(u<0||u>W||v<0||v>D)return false
   return !(apt&&Math.abs(u-m)<.86&&v<1.18)
  }
  const shell=replaceDefault(cell,h,{id:'walnutDelaware/'+way,height,draw,blockedAt})
  shell.pitched=false
  function draw(b,{box,tri,ground}){
   const base=b.base??ground(X,Z),H=(b.eave??base+height)-base
   const P=(u,v,y)=>[X+c*u+s*v,base+y,Z-s*u+c*v]
   const B=(u,v,y,w,d,t,k)=>box(...P(u,v,y),w,t,d,yaw,k)
   const plaster=apt?'#ebd1ac':'#dbc6a3',stone='#ddc9b2',cream='#f7edda',iron='#44464a',blue='#738595',glass='#344653'
   for(const u of [0,W])B(u,D/2,H/2-.4,.16,D,H+.8,plaster)
   B(m,D,H/2-.4,W,.16,H+.8,plaster)
   B(m,D/2,H-.19,W+.18,D+.18,.22,apt?'#aa8269':'#b6b1a6')
   for(const u of [0,W])B(u,D/2,H,.18,D+.18,.23,plaster)
   for(const v of [0,D])B(m,v,H,W+.25,.27,.15,apt?iron:cream)
   if(!apt){
    const n=row?5:2,w=W/n
    B(m,0,H-.22,W,.22,.44,plaster)
    B(m,0,-.36,W,.2,.72,stone)
    for(let k=0;k<=n;k++)B(k*w,0,1.25,.16,.23,2.6,cream)
    for(let k=0;k<n;k++){
     const u=(k+.5)*w
     B(u,.1,(H-.4)/2,w-.12,.1,H-.4,'#e5dec9')
     for(let a=-2;a<=2;a++)B(u+a*w/6,.038,1.25,.022,.028,2.45,'#b3aa97')
     B(u,-.025,.92,.24,.065,.046,iron)
    }
    return
   }
   const r=.96,spring=2.68
   for(const u of [(m-r)/2,W-(m-r)/2])B(u,0,H/2-.4,m-r,.18,H+.8,plaster)
   B(m,0,(H+spring+r)/2,2*r,.2,H-spring-r,plaster)
   for(const u of [m-r,m+r]){
    B(u,.64,1.47,.14,1.32,3.95,cream)
    B(u,-.13,spring/2,.15,.18,spring,cream)
   }
   for(let k=0;k<20;k++){
    const arc=(a,R,v)=>P(m+R*Math.cos(a),v,spring+R*Math.sin(a))
    const a=k*Math.PI/20,d=(k+1)*Math.PI/20
    for(const [R,S,v] of [[r,r+.13,-.15]]){
     const A=arc(a,R,v),C=arc(d,R,v),E=arc(a,S,v),F=arc(d,S,v)
     tri(A,C,E,cream,true);tri(E,C,F,cream,true)
     const L=P(m+r*Math.cos(a),-.09,spring+r),M=P(m+r*Math.cos(d),-.09,spring+r)
     tri(A,C,L,plaster,true);tri(L,C,M,plaster,true)
     const U=arc(a,r,1.27),V=arc(d,r,1.27)
     tri(A,U,V,stone,true);tri(A,V,C,stone,true)
    }
   }
   B(m,1.3,2,1.95,.16,4,'#716052')
   B(m,1.19,1.72,1.22,.1,2.34,'#ae9880')
   B(m+.45,1.1,1.61,.08,.08,.19,iron)
   B(m,.64,.24,1.85,1.3,.66,stone)
   for(let k=0;k<5;k++){
    const v=-1.35+.3*k,[x,,z]=P(m,v,0),g=ground(x,z)-base,y=g+(.57-g)*(k+1)/5
    B(m,v,(y+g)/2-.05,1.87,.31,y-g+.1,stone)
    B(m+.86,v,y+.43,.04,.04,.86,iron)
    B(m+.86,v,y+.86,.055,.34,.05,iron)
   }
   B(m,-.18,3.85,2.52,.58,.16,cream)
   for(let k=-8;k<=8;k++)B(m+k*.14,-.43,4.19,.025,.03,.61,iron)
   B(m,-.43,4.5,2.4,.05,.055,iron)
   for(const y of [2.13,5.91]){
    for(const u of [m-3,m+3]){
     B(u,-.11,y,2.56,.1,1.83,blue)
     B(u,-.18,y,2.39,.06,1.66,glass)
     for(const a of [-.69,.69])B(u+a,-.23,y,.07,.06,1.69,cream)
     for(const a of [-.94,.94])B(u+a,-.23,y,.48,.06,.045,blue)
     B(u,-.22,y-.94,2.73,.3,.08,blue)
    }
    for(const u of [-.11,W+.11])for(const v of [4,8.2,13.4,17]){
     B(u,v,y,.09,1.48,1.6,blue)
     B(u+(u<0?-.06:.06),v,y,.055,1.32,1.44,glass)
    }
   }
   B(m,-.11,5.9,.68,.12,1.66,blue)
   B(m,-.19,5.9,.52,.06,1.48,glass)
   for(const u of [m-2.19,m+2.19]){
    const [x,,z]=P(u,-.76,0),g=ground(x,z)-base
    B(u,-.78,g+.02,2.1,1.24,.07,'#82654c')
    B(u,-.78,g+.58,1.77,1.02,.98,'#4e632c')
    for(let k=-3;k<=3;k++)B(u+k*.26,-.78,g+1.1,.3,.92,.15-.008*k*k,k%2?'#77853a':'#6b7c33')
   }
  }
 }
}
