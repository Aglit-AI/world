// EFTO-4292. OpenStreetMap contributors (ODbL), OpenFreeMap 20261227.
// March 2025 Ellsworth Street View and Google aerial. Screened bays,
// rear windows, heights and setbacks estimated. Local +x south, +z west.
import {installed,replaceDefault} from '../outline.js'
const lots=[
 [306070903,[[2708,1941],[2710,1956],[2740,1951],[2737,1936]],'#b59a72','#795041'],
 [306070914,[[2711,1958],[2713,1972],[2743,1967],[2740,1953]],'#ddc89c','#887560'],
 [306070912,[[2713,1974],[2715,1988],[2744,1983],[2742,1970]],'#b8ebcf','#555a60']
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 lots.forEach(([way,coords,wall,roof],index)=>{
  const ring=coords.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span])
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length===1&&h.rim[0].length===4&&ring.every(([x,z])=>
    h.rim[0].some(([a,b])=>Math.hypot(x-a,z-b)<.05)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.front?.entrance!=null||h.styleInfo?.spec||h.doors?.length||h.outlets?.length||h.physicsDoors?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'hidden lift tiered owner claimed reserved entry entryId arrivalDoor plan part planOnly model draw profile edited reviewedShell surveyHeight colonnade mappedPost mappedCanopy reconstruction residence anchor mappedEntry'.split(' ').some(k=>h[k]))return
  const [[X,Z],[U,V],,[A,B]]=ring,W=Math.hypot(U-X,V-Z),D=Math.hypot(A-X,B-Z)
  const c=(U-X)/W,s=(V-Z)/W,yaw=-Math.atan2(s,c)
  const left=index===2,door=W*(left?.155:.845),bay=W*(left?.65:.35)
  const H=[4.28,4.12,4.32][index],peak=H+W*.285,R=1.38
  function blockedAt(a,b){
   const x=(a-X)*c+(b-Z)*s,z=(b-Z)*c-(a-X)*s,t=left?x:W-x
   if(z< -D-.16||z>.66||t<-.16||t>W+.16)return false
   if(Math.abs(z+D)<.16||Math.min(t,W-t)<.14&&z<0)return true
   if(t<.31*W)return Math.abs(z+R)<.14&&Math.abs(x-door)>.67
   return Math.abs(z)<.15||Math.abs(t-.31*W)<.12&&z>=-R&&z<=0||
    Math.abs(x-bay)<.29*W&&z>0&&z<.58
  }
  const result=replaceDefault(cell,h,{id:'ellsworth/'+way,height:peak,blockedAt,draw})
  result.levels=1
  result.pitched=false
  function draw(b,{box,tri,quad,ground}){
   const Y=b.base??ground(X,Z),p=(x,y,z)=>[X+c*x-s*z,Y+y,Z+s*x+c*z]
   const put=(x,y,z,w,h,d,col)=>box(...p(x,y,z),w,h,d,yaw,col)
   const trim='#f6eed9',glass='#435967',base=left?'#dedfd6':'#928471',step=index?'#aca494':'#93493a'
   const split=left?.31*W:.69*W
   for(const x of [0,W]){
    put(x,H/2,-D/2,.15,H,D,wall)
    for(let n=0;n<4;n++){
     const z=-2.7-n*(D-4)/4,e=x?1:-1
     put(x+.09*e,2.64,z,.09,1.64,1.23,trim)
     put(x+.15*e,2.64,z,.06,1.46,1.04,glass)
     put(x+.2*e,2.72,z,.06,.065,1.13,trim)
    }
   }
   put(W/2,H/2,-D,W,H,.15,wall)
   for(const x of [W*.25,W*.75]){
    put(x,2.6,-D-.1,1.6,1.7,.1,trim)
    put(x,2.6,-D-.17,1.42,1.5,.08,glass)
   }
   put(bay,H/2,0,.7*W,H,.16,wall)
   put(split,H/2,-R/2,.13,H,R,wall)
   put(door,(H+3.2)/2,-R,.31*W,H-3.2,.15,wall)
   for(const k of [-1,1]){
    const w=.155*W-.65
    put(door+k*(.65+w/2),1.6,-R,w,3.2,.15,wall)
    put(door+k*.66,2.1,-R+.1,.12,2.24,.13,trim)
   }
   put(door,2.8,-D+.12,2.7,4,.06,'#322c29')
   put(door,3.22,-R+.1,1.46,.14,.13,trim)
   put(door,1,-.65,.31*W,.15,1.62,step)
   put(door,(H+3.48)/2,0,.32*W,H-3.48,.18,wall)
   put(left?.12:W-.12,2.25,0,.22,3.82,.23,trim)
   for(let k=0;k<6;k++)put(door,.09*(6-k),.28+k*.29,1.46,.18*(6-k),.31,step)
   put(bay,.56,.22,.59*W,1.12,.54,base)
   put(bay,2.48,.28,.59*W,2.75,.56,wall)
   for(let k=0;k<15;k++)put(bay,1.16+.18*k,.569,.59*W,.018,.025,index?'#a79574':'#937951')
   put(bay,.6,.52,.91,.4,.08,'#414744')
   for(let k=0;k<4;k++)put(bay,.46+k*.09,.57,.94,.024,.03,base)
   for(const k of [-1,0,1]){
    const w=W*(k?.086:.225),x=bay+k*.172*W
    put(x,2.68,.61,w+.13,1.74,.12,trim)
    put(x,2.68,.69,w,1.57,.055,k?glass:'#64777b')
    put(x,3.06,.735,w,.042,.05,trim)
    if(k)put(x,3.24,.74,.034,.4,.05,trim)
   }
   for(const side of [-1,1])put(bay+side*.289*W,2.5,.605,.095,2.75,.09,trim)
   put(bay,1.13,.62,.6*W,.09,.14,trim)
   put(bay,1.79,.66,.47*W,.09,.24,trim)
   put(bay,3.93,.35,.63*W,.16,1.04,roof)
   for(const z of [0,-D])tri(p(0,H,z),p(W,H,z),p(W/2,peak,z),wall,true)
   for(const x of [-.34,W+.34]){
    const a=p(x,H-.18,.45),r=p(W/2,peak,.45)
    quad(a,r,p(W/2,peak,-D-.35),p(x,H-.18,-D-.35),roof,true)
    quad(a,r,p(W/2,peak-.17,.45),p(x,H-.35,.45),trim,true)
   }
   put(W/2,H,.16,W+.36,.13,.32,trim)
   if(index===0){
    put(W/2,(H+peak)/2,.085,.14,peak-H,.13,trim)
    for(const k of [-1,1]){
     const x=W/2
     quad(p(x,H,.15),p(x+.21*k,H,.15),p(x+1.23*k,H+1.12,.15),p(x+1.04*k,H+1.18,.15),trim,true)
    }
   }else for(let k=0;k<7;k++)put(W/2,H+.25+.12*k,.09,.65,.065,.12,'#667072')
   put(.43,3.1,-4,.58,6.2,.72,'#895848')
   put(.43,6.2,-4,.71,.19,.85,base)
   const level=(x,z)=>{const [a,,b]=p(x,0,z);return ground(a,b)-Y}
   put(door,level(door,2.8)+.035,2.8,1.45,.07,2.2,'#bab4a6')
   put(bay,level(bay,2)+.04,2,.61*W,.08,2.82,'#64783e')
   function crown(x,y,z,r,h,col){
    const edge=k=>p(x+r*Math.cos(k*.7854),y,z+r*Math.sin(k*.7854))
    for(let k=0;k<8;k++){
     tri(edge(k),edge(k+1),p(x+.13,y+h,z),col,true)
     tri(edge(k+1),edge(k),p(x,y-h*.64,z),'#41562c',true)
    }
   }
   for(let k=0;k<13;k++){
    const x=bay+W*.041*(k-6),z=1.2+(k%3)*.55
    crown(x,level(x,z)+.3,z,.47,.24+.08*(k%4),['#889942','#556d32','#728a3e'][k%3])
   }
   if(index===1){
    put(1.55,2.36,2.7,.34,4.8,.35,'#625745')
    for(let k=0;k<37;k++){
     const a=k*2.4,y=2.2+k*.16,r=1.55*Math.sin(.36+k*.071)
     crown(1.62+Math.sin(a)*r,y,2.58+Math.cos(a)*r,.98+.16*Math.cos(k),1.24,['#758944','#94a453','#677f37'][k%3])
    }
   }
   if(left)for(let k=0;k<3;k++){
    const x=.12+k*.16,z=2+k*.42,y=4+k*.76
    put(x,y/2,z,.15,y,.15,'#70533c')
    for(let q=0;q<16;q++){
     const a=q*Math.PI/8,u=Math.cos(a),v=Math.sin(a)
     tri(p(x,y,z),p(x+u*.6-v*.25,y+.43,z+v*.6+u*.25),p(x+1.42*u,y-.8+q%3*.66,z+1.42*v),q%2?'#657632':'#3c622b',true)
    }
   }
  }
 })
}
