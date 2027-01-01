// MLK Jr Way, Berkeley. OSM contributors / OpenFreeMap z14, 20261227.
// Esri World Imagery 18/101234/42035. Berkeleyside, "KPFA's Berkeley
// building will not be sold at auction", LoopNet 1921-1925 and 1929.
// Inferred heights, rear walls, grade transitions, tree stations and 1935 bays.
import {installed,replaceDefault} from '../outline.js'

const sites=[
 [62354232,37.8722621,-122.2729441,13.6,21.5,4.8],
 [62354238,37.8721274,-122.272929,15,36.1,8.6],
 [62354233,37.8720348,-122.2729185,10.3,24.4,4.5]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,lat,lon,width,depth,H] of sites){
  const [sx,sz]=frame.position(lat,lon),hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue
   const ring=h.rim[0]
   const a=ring.find(([x,z])=>Math.hypot(x-sx,z-sz)<.85)
   const b=ring.find(([x,z])=>Math.hypot(x-sx+.087*width,z-sz+width)<.95)
   if(!a||!b)continue
   const W=Math.hypot(b[0]-a[0],b[1]-a[1]),c=(b[0]-a[0])/W,s=(b[1]-a[1])/W
   const local=([x,z])=>[(x-a[0])*c+(z-a[1])*s,(z-a[1])*c-(x-a[0])*s]
   const poly=ring.map(local)
   if(poly.some(([x,z])=>x< -1||x>W+1||z< -.1||z>depth+1.2))continue
   if(Math.abs(Math.max(...poly.map(p=>p[1]))-depth)<1.2)hits.push({cell,h,a,c,s,W,local,poly})
  }
  if(hits.length!==1)continue
  const [{cell,h,a,c,s,W,local,poly}]=hits
  if(installed(h)||h.doors?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry hidden lift tiered reconstruction plan owner claimed reserved protected'.split(' ').some(k=>h[k]))continue
  const radio=way===62354238,north=way===62354232,m=W/2,A=Math.atan2(-s,c)
  const r=radio?1.48:1.05,recess=radio?1.12:.74
  const point=(x,z)=>[a[0]+c*x-s*z,a[1]+s*x+c*z]
  function blockedAt(u,v){
   const [x,z]=local([u,v])
   if(Math.abs(x-m)<r-.08&&z<recess-.08)return false
   let inside=false
   for(let k=0,l=poly.length-1;k<poly.length;l=k++){
    const [p,q]=poly[k],[t,y]=poly[l]
    if((q>z)!==(y>z)&&x<(t-p)*(z-q)/(y-q)+p)inside=!inside
   }
   return inside
  }
  replaceDefault(cell,h,{id:'berkeley/mlk/'+way,height:H,draw,blockedAt}).pitched=false
  if(radio&&Array.isArray(cell.trees))for(const u of [1.7,W-1.6]){
   const [x,z]=point(u,-3.25)
   if(!Array.from(data.cells.values()).some(o=>o.trees?.some(t=>Array.isArray(t)&&Math.hypot(t[0]-x,t[1]-z)<4)))
    cell.trees.push([x,z,'street',{kind:'tree_round_b',height:7.6}])
  }
  function draw(b,{box,quad,tri,ground,signs}){
   const Y=b.base??ground(...a),wall=radio?'#d19b80':north?'#dad8ce':'#d7c6a7'
   const base=radio?'#20615b':'#999892',glass='#38505b',iron='#283233',trim=radio?'#a65947':'#aba99f'
   const P=(x,z,y)=>{const [u,v]=point(x,z);return [u,Y+y,v]}
   const B=(x,z,y,w,d,t,k)=>box(...P(x,z,y),w,t,d,A,k)
   const roof=H-.35
   for(let k=0;k<poly.length;k++){
    const p=poly[k],q=poly[(k+1)%poly.length]
    if(p[1]<.1&&q[1]<.1)continue
    quad(P(...p,-1),P(...q,-1),P(...q,H),P(...p,H),wall,true)

    tri(P(m,3,roof),P(...p,roof),P(...q,roof),'#d3cfc3',true)
   }
   const grade=x=>ground(...point(x,-.25))-Y,g=grade(m)
   B(m,.18,(H+3.13+g)/2,W,.32,H-3.13-g,wall)
   if(!radio)B(m,-.065,H-.35,r*2,.18,.16,trim)
   for(const side of [-1,1]){
    const span=m-r,x=m+side*(r+span/2)
    B(x,.17,1.1+g/2,span,.34,4.1+g,wall)
    B(x,-.03,g-.08,span,.09,1.8,base)
    B(m+side*r,recess/2,g+1.5,.13,recess,3.3,wall)
    const w=span-.93
    function windowRow(y,height){
     B(x,-.066,y,w,.09,height,glass)
     for(let k=0;k<=4;k++)B(x-w/2+k*w/4,-.13,y,.057,.07,height,iron)
     for(const t of [-.5,.23,.5])B(x,-.13,y+t*height,w,.07,.065,iron)
     B(x,-.125,y-height/2,w+.17,.2,.1,trim)
    }
    windowRow(g+1.95,2.19)
    if(radio)windowRow(5.84,2.12)
    B(m+side*(m-.19),-.1,H/2,.37,.34,H+.14,wall)
    B(x,-.065,radio?3.87:H-.35,span,.18,radio?1.34:.16,trim)
    if(radio)for(let k=0;k<3;k++)B(x,-.085,g+.17+k*.25,span,.02,.018,'#49817a')
   }
   B(m,recess,g+1.53,r*2,.12,3.12,base)
   for(const sign of [-1,1]){
    B(m+sign*.47,recess-.08,g+1.19,.89,.07,2.36,iron)
    B(m+sign*.47,recess-.13,g+1.4,.76,.045,1.63,glass)
    B(m+sign*.1,recess-.18,g+1,.035,.05,.38,'#c5ab76')
   }
   B(m,recess-.09,g+2.71,1.93,.06,.52,glass)
   B(m,recess/2,g-.05,2*r,recess,.11,'#b1aca0')
   B(m,recess/2,g+3.1,r*2,recess,.13,trim)
   B(m,.07,H-.08,W,.35,.16,wall)
   if(!radio)return
   // Raised gable, arched transom and curved projecting studio bay.
   for(const z of [0,.32])tri(P(0,z,H),P(m,z,H+1.32),P(W,z,H),wall,true)
   for(const side of [-1,1]){
    const end=m+side*1.95
    B(end,-.24,4.2,.44,.52,8.42,wall)
    quad(P(m,0,H+1.32),P(m,.32,H+1.32),P(m+side*m,.32,H),P(m+side*m,0,H),wall,true)
   }
   const arc=t=>P(m+1.72*Math.cos(t),-.17,6.45+1.52*Math.sin(t))
   for(let k=0;k<20;k++){
    const t=k*Math.PI/20,u=(k+1)*Math.PI/20
    tri(P(m,-.17,6.45),arc(t),arc(u),glass,true)
    const lip=v=>P(m+1.92*Math.cos(v),-.39,6.45+1.74*Math.sin(v))
    quad(arc(t),arc(u),lip(u),lip(t),trim,true)
    const curve=(v,h)=>P(m+1.72*Math.cos(v),-.2-.83*Math.sin(v),h)
    for(const [lo,hi,col] of [[3.08,3.52,wall],[3.52,5.31,trim],[5.31,6.43,glass]]){
     quad(curve(t,lo),curve(u,lo),curve(u,hi),curve(t,hi),col,true)
     tri(P(m,0,hi),curve(t,hi),curve(u,hi),trim,true)
    }
    if(k%4===0)B(m+1.72*Math.cos(t),-.22-.83*Math.sin(t),5.87,.05,.05,1.13,iron)
   }
   const [x,z]=point(m-1.27,-1.05)
   signs?.push({name:'94.1 FM · KPFA RADIO',engraved:true,theme:{tint:'#28251f'},plaque:Y+3.3,letterHeight:.16,projection:.02,front:{a:x,c:z,nx:s,nz:-c,l:2.54}})
   B(m,12,H+.86,.09,.09,2.8,iron)
   for(let k=0;k<4;k++)B(m+1,9+k*1.7,H-.12,3,1.43,.47,'#989996')
  }
 }
}
