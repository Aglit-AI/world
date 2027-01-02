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
  function draw(b,{box,quad,tri,ground,signs,glassSheet}){
   const Y=b.base??ground(...a),wall=radio?'#d19b80':north?'#dad8ce':'#d7c6a7'
   const base=radio?'#20615b':'#999892',iron='#283233',trim=radio?'#a65947':'#aba99f'
   const P=(x,z,y)=>{const [u,v]=point(x,z);return [u,Y+y,v]}
   const B=(x,z,y,w,d,t,k)=>box(...P(x,z,y),w,t,d,A,k)
   const g=ground(...point(m,-.25))-Y,roof=H-.35
   const strip=(x,w,lo,hi,color=wall,z=.17,d=.34)=>{
    if(hi>lo)B(x,z,(lo+hi)/2,w,d,hi-lo,color)
   }
   const pane=(x,w,z,lo,hi)=>glassSheet(P(x-w/2,z,lo),P(x+w/2,z,lo),hi-lo)
   // The front edge is part of every floor fan, including the notched north roof.
   for(let k=0;k<poly.length;k++){
    const p=poly[k],q=poly[(k+1)%poly.length]
    if(p[1]>.1||q[1]>.1)quad(P(...p,-1),P(...q,-1),P(...q,H),P(...p,H),wall,true)
    for(const y of radio?[g,4.06,roof]:[g,roof])
     tri(P(m,3,y),P(...p,y),P(...q,y),y===roof?'#d3cfc3':'#b8aa98',true)
   }
   const center=radio?1.72:r
   strip(m,2*center,g+3.1,radio?5.31:H)
   for(const side of [-1,1]){
    const span=m-center,x=m+side*(center+span/2),w=span-.93
    for(const edge of [-1,1])strip(x+edge*(w/2+.2325),.465,-1,H)
    strip(x,w,-1,g+.855)
    strip(x,w,g+3.045,radio?4.78:H)
    if(radio)strip(x,w,6.9,H)
    strip(x,span,-1,g+.82,base,-.03,.09)
    strip(m+side*r,.13,g,g+3.15,wall,recess/2,recess)
    if(radio)strip(m+side*(r+center)/2,center-r,-1,g+3.1)
    function windowRow(lo,hi){
     pane(x,w,.15,lo,hi)
     for(let k=0;k<=4;k++)strip(x-w/2+k*w/4,.057,lo,hi,iron,.11,.07)
     for(const t of [0,.73,1])B(x,.11,lo+t*(hi-lo),w,.07,.065,iron)
     B(x,.04,lo,w+.17,.28,.1,trim)
    }
    windowRow(g+.855,g+3.045)
    if(radio)windowRow(4.78,6.9)
    strip(m+side*(m-.19),.37,-.07,H+.07,wall,-.1,.34)
    B(x,-.065,radio?3.87:H-.35,span,.18,radio?1.34:.16,trim)
    if(radio)for(let k=0;k<3;k++)B(x,-.085,g+.17+k*.25,span,.02,.018,'#49817a')
   }
   // Fixed, closed leaves at the existing collision plane. No solid panel behind glass.
   const door=(x,w,lo,hi,color)=>strip(x,w,g+lo,g+hi,color,recess-.08,.085)
   for(const side of [-1,1]){
    const x=m+side*.47
    door(m+side*(r+.965)/2,r-.965,0,3.12,base)
    door(x,.94,0,.585,iron)
    door(m+side*.9525,.025,0,2.45,iron)
    door(x,.94,2.215,2.45,iron)
    for(const edge of [-1,1])door(x+edge*.425,.09,.585,2.215,iron)
    pane(x,.76,recess-.07,g+.585,g+2.215)
    B(m+side*.1,recess-.18,g+1,.035,.05,.38,'#c5ab76')
   }
   door(m,1.93,2.97,3.13,base)
   pane(m,1.93,recess-.07,g+2.45,g+2.97)
   B(m,recess/2,g-.05,2*r,recess,.11,'#b1aca0')
   B(m,recess/2,g+3.1,r*2,recess,.13,trim)
   B(m,.07,H-.08,W,.35,.16,wall)
   if(!radio)return
   for(const z of [0,.34])tri(P(0,z,H),P(m,z,H+1.32),P(W,z,H),wall,true)
   for(const side of [-1,1]){
    strip(m+side*1.95,.44,-.01,8.41,wall,-.24,.52)
    quad(P(m,0,H+1.32),P(m,.34,H+1.32),P(m+side*m,.34,H),P(m+side*m,0,H),wall,true)
    {
     const x=m+side*center
     quad(P(x,-.2,5.31),P(x,.34,5.31),P(x,.34,6.45),P(x,-.2,6.45),wall,true)
    }
   }
   // A single clear transom behind the curved masonry reveal.
   pane(m,3.44,.14,6.45,7.97)
   const arc=(t,z)=>P(m+1.72*Math.cos(t),z,6.45+1.52*Math.sin(t))
   for(let k=0;k<20;k++){
    const t=k*Math.PI/20,u=(k+1)*Math.PI/20
    const top=(v,z)=>P(m+1.72*Math.cos(v),z,H)
    for(const z of [0,.34])quad(arc(t,z),arc(u,z),top(u,z),top(t,z),wall,true)
    quad(arc(t,0),arc(u,0),arc(u,.34),arc(t,.34),trim,true)
    const lip=v=>P(m+1.92*Math.cos(v),-.39,6.45+1.74*Math.sin(v))
    quad(arc(t,0),arc(u,0),lip(u),lip(t),trim,true)
    const curve=(v,h)=>P(m+1.72*Math.cos(v),-.2-.83*Math.sin(v),h)
    glassSheet(curve(t,5.31),curve(u,5.31),1.14)
    for(const [lo,hi,col] of [[3.08,3.52,wall],[3.52,5.31,trim]]){
     quad(curve(t,lo),curve(u,lo),curve(u,hi),curve(t,hi),col,true)
     tri(P(m,0,hi),curve(t,hi),curve(u,hi),trim,true)
    }
    tri(P(m,0,6.45),curve(t,6.45),curve(u,6.45),trim,true)
    if(k%4===0)B(m+1.72*Math.cos(t),-.22-.83*Math.sin(t),5.87,.05,.05,1.13,iron)
   }
   const [x,z]=point(m-1.27,-1.05)
   signs?.push({name:'94.1 FM · KPFA RADIO',engraved:true,theme:{tint:'#28251f'},plaque:Y+3.3,letterHeight:.16,projection:.02,front:{a:x,c:z,nx:s,nz:-c,l:2.54}})
   B(m,12,H+.86,.09,.09,2.8,iron)
   for(let k=0;k<4;k++)B(m+1,9+k*1.7,H-.12,3,1.43,.47,'#989996')
  }
 }
}
