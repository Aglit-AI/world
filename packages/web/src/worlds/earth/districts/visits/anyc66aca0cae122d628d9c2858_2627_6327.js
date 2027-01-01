// OSM contributors, Google aerial and Durant Street View July 2024.
// Inferred heights, rear elevations, house entrance, grading and planting.
import {installed,replaceDefault} from "../outline.js"
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,lat,lon,W,D,A,H] of [
  [421446338,37.8662893,-122.266232,7.44,6.86,.153,3.1],
  [43160734,37.8667551,-122.2663357,37.3,39.45,.15,6.65]
 ]){
  const [X,Z]=frame.position(lat,lon),c=Math.cos(A),s=Math.sin(A),small=W<10
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const p=h.rim[0].map(local),x=p.map(v=>v[0]),z=p.map(v=>v[1])
   if(Math.max(Math.abs(Math.min(...x)),Math.abs(Math.min(...z)),Math.abs(Math.max(...x)-W),Math.abs(Math.max(...z)-D))<(small?.85:1.6))hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const {cell,h}=hits[0]
  if(installed(h)||h.doors?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   "part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry hidden lift tiered reconstruction plan owner claimed reserved protected".split(" ").some(k=>h[k]))continue
  const m=W/2,e=small?m:24.5,r=small?.65:1.65,depth=small?.58:1.24
  function blockedAt(a,b){
   const [x,z]=local([a,b])
   if(!small&&z<0&&z> -1.42){
    const side=Math.abs(Math.abs(x-e)-2)
    if(side<.08||side<.32&&z>-.8||Math.abs(x-e+4)<2.2&&z>-.62)return true
   }
   if(x<0||x>W||z<0||z>D||(!small&&x-z>W-3.6))return false
   return z>=depth||Math.abs(x-e)>=r
  }
  replaceDefault(cell,h,{id:"durant/"+way,height:H,blockedAt,draw}).pitched=false
  // Curb row from July 2024 imagery. Heights and trunk stations estimated.
  // Keep mapped trees and the accessible approach to the recessed entry.
  if(!small&&Array.isArray(cell.trees)){
   for(const [u,height] of [[3,8],[11.4,9.2],[20,8.6],[29.2,8.2]]){
    const x=X+c*u-s*3.6,z=Z-s*u-c*3.6
    let occupied=false
    for(const other of data.cells.values()){
     if(other.trees?.some(t=>Array.isArray(t)&&Math.hypot(t[0]-x,t[1]-z)<4.4)){
      occupied=true
      break
     }
    }
    if(!occupied)cell.trees.push([x,z,"street",{kind:"tree_round_b",height}])
   }
  }
  function draw(b,{box,tri,quad,ground,signs}){
   const Y=b.base??ground(X,Z),P=(x,z,y)=>[X+c*x+s*z,Y+y,Z+c*z-s*x]
   const B=(x,z,y,w,d,t,k)=>box(...P(x,z,y),w,t,d,A,k)
   const wall=small?"#ddc9aa":"#b99871",frameColor="#e1d4bc",dark="#394446",glass="#52656b",roof="#80716b"
   const end=small?W:W-3.6
   B(0,D/2,H/2-.5,.18,D,H+1,wall)
   B(W,(D+W-end)/2,H/2-.5,.18,D-W+end,H+1,wall)
   B(m,D,H/2-.5,W,.18,H+1,wall)
   for(const [a,f] of [[0,e-r],[e+r,end]]){
    B((a+f)/2,0,H/2-.5,f-a,.16,H+1,wall)
    const n=small?1:Math.round((f-a)/3.15),w=(f-a)/n
    for(let k=0;k<n;k++){
     const x=a+w*(k+.5),y=small?1.66:2.84,t=small?1.26:4.55
     B(x,-.105,y,w-.39,.08,t,frameColor)
     B(x,-.16,y,w-.56,.05,t-.17,glass)
     B(x,-.21,y,w-.45,.07,.08,frameColor)
     for(let u=1;u<(small?2:4);u++)B(x+(u/(small?2:4)-.5)*(w-.5),-.21,y,.055,.07,t,frameColor)
     B(x,-.21,y-t/2,w-.32,.28,.12,wall)
    }
   }
   B(e,0,(H+2.7)/2,2*r,.2,H-2.7,wall)
   for(const x of [e-r,e+r])B(x,depth/2,1.3,.14,depth,2.8,wall)
   B(e,depth,1.3,r*2,.15,2.8,dark)
   for(const side of [-1,1]){
    B(e+side*r/2,depth-.1,1.36,r-.14,.07,2.25,glass)
    B(e+side*.11,depth-.18,1.15,.035,.07,.47,frameColor)
   }
   const [gx,,gz]=P(e,-1,0),g=ground(gx,gz)-Y
   for(let k=0;k<3;k++)B(e,-.87+k*.34,g+(k+1)*(.08-g)/3-.08,2*r+.45,.36,.16,frameColor)
   B(e,depth/2,0,2*r,depth+.2,.16,frameColor)
   function grade(x,z){
    const [u,,v]=P(x,z,0)
    return ground(u,v)-Y
   }
   for(let k=0;k<(small?5:3);k++){
    const z=-1.37-.62*k
    B(e,z,grade(e,z)-.036,2*r+.34,.615,.105,"#b9afa0")
   }
   for(const [left,right] of (small?[[.3,2.46],[5,7.1]]:[[.5,17.9],[27,33.1]])){
    const n=Math.ceil((right-left)/.72),w=(right-left)/n
    for(let k=0;k<n;k++){
     const x=left+(k+.5)*w,y=grade(x,-.51)
     B(x,-.51,y,w,.64,.19,"#655140")
     B(x,-.86,y+.04,w,.065,.19,"#988375")
     for(let j=-1;j<=1;j++)
      B(x+j*w*.27,-.51+.11*Math.sin(k+j),y+.22+.08*Math.sin(k*5+j*3),w*.52,.39,.31,j?"#48603b":"#627546")
    }
   }
   for(const x of [0,W])for(let z=small?2:6;z<D;z+=small?3:4){
    B(x,z,small?1.7:3.1,.25,small?1.3:2.7,small?1.2:2.6,glass)
    B(x,z,small?1.7:3.1,.29,.07,small?1.2:2.6,frameColor)
   }
   if(small){
    const top=P(m,D/2,H+1.45),p=[[-.28,-.28],[W+.28,-.28],[W+.28,D+.28],[-.28,D+.28]]
    p.forEach(([x,z],k)=>tri(P(x,z,H),P(...p[(k+1)%4],H),top,k%2?"#967965":"#b09379",true))
    B(m,D+.12,1.6,2,.09,1.24,glass)
    return
   }
   quad(P(end,0,-1),P(W,3.6,-1),P(W,3.6,H),P(end,0,H),wall,true)
   B(m,(D+3.6)/2,H-.2,W,D-3.6,.32,"#c3beb2")
   quad(P(0,0,H),P(end,0,H),P(W,3.6,H),P(0,3.6,H),"#c3beb2",true)
   B(end/2,0,H,end,.4,.5,frameColor)
   B(m,D,H,W,.38,.6,frameColor)
   for(const x of [0,W])B(x,(D+3.6)/2,H,.36,D-3.6,.6,frameColor)
   B(m,29,H+.21,W-5,16,.62,roof)
   for(let k=0;k<29;k++)B(3+k*1.1,29,H+.56,.09,15,.1,frameColor)
   for(const x of [4,11,27])B(x,15,H+.35,2,2.4,.88,"#a29f96")
   B(e,0,3.28,3.5,.48,.96,dark)
   B(e-4,-.42,.55,4.4,.38,.78,"#41372d")
   const [a,,z]=P(e-4,-.62,0)
   signs?.push({name:"Jodo Shinshu Center",engraved:true,theme:{tint:"#dfbf79"},plaque:Y+.56,projection:.04,letterHeight:.23,front:{a,c:z,nx:-s,nz:-c,l:4.32}})
   for(const x of [e-2,e+2]){
    B(x,-.6,.99,.055,1.65,.06,dark)
    for(const z of [-1.28,0])B(x,z,.51,.06,.06,.96,dark)
    B(x, -.45,.23,.62,.68,.46,roof)
    for(let k=0;k<9;k++)B(x+.09*Math.sin(k),-.45,.55+k*.29,.65-k*.042,.6-k*.038,.41,k%2?"#405633":"#526a3f")
   }
  }
 }
}
