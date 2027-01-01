// Dwight Way, south side. OSM contributors (ODbL), Maps aerial and 2025 street views.
// Heights, rear windows, screened porch, planting and grade inferred. Keep surveyed street trees.
import {installed,replaceDefault} from '../outline.js'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,lat,lon,W,D,H,door] of [
  [819915635,37.8643336,-122.2637463,29,33.2,13.6,21],
  [819914924,37.8643644,-122.2633929,12.4,18.5,7.5,6],
  [1281133645,37.8643836,-122.2632062,12.2,16.6,9,1.5]
 ]){
  const apt=W>20,blue=H===9,yaw=.17,c=Math.cos(yaw),s=Math.sin(yaw)
  const [X,Z]=frame.position(lat,lon)
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const r=h.rim[0].map(local),xs=r.map(p=>p[0]),zs=r.map(p=>p[1])
   if(Math.max(Math.abs(Math.min(...xs)),Math.abs(Math.max(...xs)-W),Math.abs(Math.min(...zs)+(blue?5.9:0)),Math.abs(Math.max(...zs)-D))<1.65)hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const {cell,h}=hits[0]
  if(installed(h)||h.doors?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry hidden lift tiered reconstruction plan owner claimed reserved arrivalDoor protected'.split(' ').some(k=>h[k]))continue
  const front=apt?2.3:0,depth=apt?3:1.15
  const blocks=apt?[[0,0,12.9,13.2],[12.9,2.3,29,13.2],[0,13.2,18.3,D],[21,13.2,29,19]]:
   blue?[[0,0,7.2,16.6],[7.2,-5.9,12.2,9.7],[7.2,9.7,10.5,14.8]]:[[0,0,W,D]]
  function blockedAt(x,z){
   const [a,b]=local([x,z])
   if(Math.abs(a-door)<1.05&&b<front+depth)return false
   if(blue&&b<0&&b>-2.7&&Math.abs(Math.abs(a-door)-1.08)<.055)return true
   if(!apt&&Math.abs(b+5.4)<.08&&a>0&&a<(blue?7:W))return true
   if(blue&&a>3&&a<6.5&&b>-.72&&b<0)return true
   return blocks.some(([l,f,r,t])=>a>=l&&a<=r&&b>=f&&b<=t)
  }
  const shell=replaceDefault(cell,h,{id:'dwight/'+way,height:H,draw,blockedAt})
  shell.pitched=false
  function draw(b,{box,tri,quad,ground}){
   const base=b.base??ground(X,Z),P=(x,z,y)=>[X+c*x+s*z,base+y,Z+c*z-s*x]
   const B=(x,z,y,w,d,t,k)=>box(...P(x,z,y),w,t,d,yaw,k)
   const wall=apt?'#cca878':blue?'#576678':'#afa994',trim='#eae5d8',iron='#343338',glass='#41515a',roof='#646570'
   const panel=(l,r,z,t)=>B((l+r)/2,z,t/2-.4,r-l,.17,t+.8,wall)
   const rail=(l,r,z,y,t)=>{
    for(const a of [.1,t])B((l+r)/2,z,y+a,r-l,.06,.06,iron)
    for(let a=l;a<=r;a+=.19)B(a,z,y+t/2,.035,.04,t,iron)
   }
   const win=(x,z,y,w,t=1.8)=>{
    B(x,z-.11,y,w+.16,.13,t+.18,trim)
    B(x,z-.19,y,w,.05,t,glass)
    B(x,z-.23,y,w,.05,.06,trim)
    B(x,z-.2,y-t/2,w+.28,.28,.09,trim)
   }
   for(const [l,f,r,t] of blocks){
    const low=blue&&l>0,A=low?3.55:H,m=(l+r)/2,n=(f+t)/2
    for(const x of [l,r])B(x,n,A/2-.4,.17,t-f,A+.8,wall)
    panel(l,r,t,A)
    if(l<door&&r>door){
     panel(l,door-1.12,f,A);panel(door+1.12,r,f,A)
     const top=blue?4.15:2.75
     B(door,f,(A+top)/2,2.25,.18,A-top,wall)
     for(const x of [door-1.1,door+1.1])B(x,f+depth/2,top/2,.13,depth,top,wall)
     B(door,f+depth/2,top,2.3,depth,.15,wall)
     panel(door-1.14,door+1.14,f+depth,top)
     B(door,f+depth-.12,top-1.25,apt?2:1.4,.13,2.5,apt?'#842e33':blue?'#223962':'#583c34')
     for(const x of [-.41,.41])B(door+x,f+depth-.2,top-.85,.66,.05,1.16,glass)
    }else panel(l,r,f,A)
    B(m,n,A-.1,r-l+.24,t-f+.24,.24,low||apt?'#beb9af':roof)
    if(low||apt)B(m,f,A-.25,r-l+.32,.45,.53,wall)
    if(f>=9)continue
    for(let z=f+2;z<t-1;z+=3.4)for(let y=low?1.7:4.7;y<A-1;y+=3.1)
     for(const x of [l-.11,r+.11])B(x,z,y,.09,1.35,1.72,glass)
    if(low){win(m,f,1.75,1.65);continue}
    if(!apt){
     const u=P(m,blue?1:5,A+2.15),v=P(m,t-4,A+2.15)
     for(const x of [l-.35,r+.35])quad(P(x,f-.38,A),u,v,P(x,t+.3,A),roof,true)
     tri(P(l-.35,f-.38,A),P(r+.35,f-.38,A),u,roof,true)
     tri(P(l-.35,t+.3,A),P(r+.35,t+.3,A),v,roof,true)
     B(m,f,A-.14,r-l+.72,.83,.32,trim)
     for(let y=1.1;y<A-.4;y+=.24){
      const spans=y<(blue?4.15:2.75)?[[l,door-1.12],[door+1.12,r]]:[[l,r]]
      for(const [a,d] of spans)B((a+d)/2,f-.1,y,d-a,.024,.022,blue?'#435469':'#908e7c')
     }
    }
   }
   if(apt){
    for(const y of [4.65,7.65,10.65]){
     for(const x of [3.7,7.4,23,26])win(x,x<12?0:front,y,.93)
     for(const x of [14.7,19])win(x,front,y,2.55,2.15)
     B(17,1.5,y-1.2,9,1.65,.21,wall)
     rail(12.5,21.5,.7,y-1.12,1)
    }
    B(6.6,-.11,1.4,8.4,.15,2.8,iron);rail(2.5,10.7,-.23,0,2.7)
    win(25,front,1.37,3.25,2.3)
    B(8,8,H+.68,6,5,1.36,wall)
   }else if(blue){
    B(4.75,-.34,2.72,3.5,.75,3.84,wall)
    for(const x of [3.6,4.75,5.9])win(x,-.73,3.22,.92,2.32)
    for(const x of [1.5,4.4,5.6])win(x,0,6.55,.91,2.24)
    for(const y of [1.66,4.55,8.42])B(4.75,-.47,y,3.85,.87,.16,trim)
    for(let x=.1;x<7.2;x+=1.2)B(x,-.29,8.55,.17,.56,.7,trim)
    tri(P(1.8,-.1,H),P(5.4,-.1,H),P(3.6,-.1,H+1.37),wall,true)
    win(3.6,-.12,H+.44,.85,.67)
    const foot=gradeAt(door,-2.7),rise=(1.65-foot)/9
    for(let k=0;k<9;k++){
     const z=-2.55+k*.3,y=foot+(k+1)*rise
     B(door,z,y-.12,2.1,.32,.24,'#9d5946')
     B(door,z,(y+foot)/2-.14,2.08,.3,y-foot+.24,'#873f32')
     for(const side of [-1,1]){
      const x=door+side*1.08
      B(x,z,y+.44,.05,.05,.92,iron)
      const end=(a,t)=>P(x+a,z+t,y+.91+t*rise/.3)
      quad(end(-.04,-.15),end(.04,-.15),end(.04,.15),end(-.04,.15),iron,true)
     }
    }
    B(door,.58,.825,2.1,1.17,1.65,'#9d5946')
   }else{
    for(const x of [1.45,3.35,8.54,10.58])for(const y of [1.84,5.17])win(x,0,y,1.21)
    B(6,-.7,3.49,5.4,1.68,.21,trim);rail(3.3,8.7,-1.5,3.6,1)
    for(const x of [3.35,8.65])B(x,-1.44,3.53,.19,.19,7.06,trim)
   }
   function gradeAt(x,z){const [a,,d]=P(x,z,0);return ground(a,d)-base}
   for(let z=-5.4;z<front;z+=.45)B(door,z,gradeAt(door,z)-.03,2.2,.47,.1,'#aaa69b')
   if(!apt)for(const [a,d] of [[0,door-1.2],[door+1.2,blue?7:W]])rail(a,d,-5.4,gradeAt((a+d)/2,-5.4),1.65)
   if(!blue)for(const x of apt?[15,23]:[2,10]){
    B(x,-2,gradeAt(x,-2),3,4,.15,'#776046')
    for(let k=0;k<9;k++){
     const a=x+.56*Math.sin(k*4),z=-3.6+k*.4
     B(a,z,gradeAt(a,z)+.39,.86,.72,.69+.17*Math.sin(k),k%2?'#788c42':'#536b36')
    }
   }
  }
 }
}
