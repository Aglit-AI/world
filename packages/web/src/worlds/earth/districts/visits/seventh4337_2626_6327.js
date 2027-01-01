// Seventh south of Delaware. March 2025 street views and aerial.
// Dimensions in metres. Concealed elevations and heights are estimates.
import {installed,replaceDefault} from '../outline.js'
const homes=[
 ['55c3753c-96bb-4740-b5ab-d688d60ab55f',1815,[[495,1077],[501,1093],[529,1086],[525,1070]],7.55,1.9,'#eee9df','#88685a',5.6],
 ['2ff70f50-9107-43ef-9aef-f4aa8cf1619a',1806,[[436,1085],[432,1067],[397,1075],[402,1093]],6.35,2.25,'#91998b','#51515a',4.6],
 ['6b8b71da-ae1b-41f6-8e1d-a6c39cf5f1a9',1813,[[488,1059],[491,1072],[522,1065],[521,1063],[530,1062],[527,1048],[516,1050],[513,1038],[496,1042],[499,1056]],6.35,2.45,'#f2e9d7','#50525c',5.0]
]
export function apply(data,frame,key,i,j){
 if(i!==2626||j!==6327)return
 const cells=[...data.cells.values()], scale=frame.span/4096
 for(const [id,no,shape,eaves,rise,wall,roof,yard] of homes){
  const ring=shape.map(([x,z])=>[(i-frame.ox)*frame.span+x*scale,(j-frame.oz)*frame.span+z*scale])
  const matches=[]
  for(const cell of cells)for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===ring.length&&ring.every(([x,z])=>r.some(([a,b])=>Math.hypot(x-a,z-b)<.002)))matches.push([cell,h])
  }
  if(matches.length!==1||cells.some(c=>c.sites?.some(s=>s.id===id||s.id==='overture-'+id)))continue
  const [[cell,h]]=matches
  if(installed(h)||h.detailTier!=null&&h.detailTier!==4||h.coverageTier!=null&&h.coverageTier!==4||
    h.doors?.length||h.styleInfo?.spec||'locked protected hold held claimed reserved owner name edited model review reviewedShell plan planOnly hidden lift tiered interior entry entryId profile part draw surveyHeight colonnade mappedCanopy mappedPost reconstruction handmade'.split(' ').some(k=>h[k]))continue
  const [[a,b],[d,e]]=ring, x=(a+d)/2,z=(b+e)/2,yaw=Math.atan2(b-e,d-a)
  const c=Math.cos(yaw),s=Math.sin(yaw),w=Math.hypot(d-a,b-e),L=w/2
  const world=(t,v)=>[x+c*t+s*v,z-s*t+c*v]
  const local=(X,Z)=>[(X-x)*c-(Z-z)*s,(X-x)*s+(Z-z)*c]
  const outline=ring.map(p=>local(...p)),gable=no===1813,west=no===1806
  const door=(gable?-.25:.215)*w,bay=(gable?.225:-.215)*w, step=gable?2.6:west?.18:1.19
  const tree=gable?-L+.18:west?-2.45:2.98
  const edges=ring.map(([X,Z],k)=>{
   const [u,v]=ring[(k+1)%ring.length]
   return [(X+u)/2,(Z+v)/2,Math.hypot(u-X,v-Z),Math.atan2(Z-v,u-X)]
  })
  function blockedAt(X,Z){
   const [t,v]=local(X,Z)
   if(Math.abs(v-yard)<.11&&Math.abs(t)<L&&Math.abs(t-door)>.98)return true
   if(Math.hypot(t-tree,v-yard+1)<.22)return true
   if(Math.abs(t-bay)<1.36&&v>=0&&v<.66)return true
   return edges.some(([u,q,len,r],k)=>{
    if(!k&&Math.abs(t-door)<.83)return false
    return Math.abs((X-u)*Math.cos(r)-(Z-q)*Math.sin(r))<len/2+.06&&Math.abs((X-u)*Math.sin(r)+(Z-q)*Math.cos(r))<.13
   })
  }
  function draw(B,{box,tri,ground}){
   const base=B.base,H=(B.eave??base+eaves+rise)-base-rise,trim='#faf5e8',glass='#394f5d'
   function part(t,y,v,W,H,D,col,r=0){
    const [X,Z]=world(t,v)
    box(X,base+y,Z,W,H,D,yaw+r,col)
   }
   function point(t,y,v){const [X,Z]=world(t,v);return [X,base+y,Z]}
   function face(A,B,C,D,col){
    tri(point(...A),point(...B),point(...C),col,true)
    if(D)tri(point(...A),point(...C),point(...D),col,true)
   }
   for(const [k,[X,Z,len,r]] of edges.entries()){
    const side=(u,y,v,W,A,D,col)=>box(X+u*Math.cos(r)+v*Math.sin(r),base+y,Z-u*Math.sin(r)+v*Math.cos(r),W,A,D,r,col)
    if(k){
     side(0,H/2-.15,0,len+.03,H+.3,.16,wall)
     for(let n=0;n<Math.floor(len/3);n++)for(const y of [1.65,H-1.55]){
      const t=(n+.5)*len/Math.floor(len/3)-len/2
      side(t,y,0,1.1,1.65,.21,trim);side(t,y,0,.95,1.48,.23,glass);side(t,y,0,1,.045,.26,trim)
     }
    }
    side(0,H-.13,0,len+.12,.24,.32,trim)
    side(0,H-3.04,0,len,.1,.23,trim)
   }
   for(const [l,r] of [[-L,door-.86],[door+.86,L]]){
    part((r+l)/2,H/2-.15,0,r-l,H+.3,.16,wall)
    for(let y=.2;y<H;y+=.19)part((r+l)/2,y,.087,r-l,.016,.022,west?'#757f75':'#d5cfc4')
   }
   const lintel=step+2.29
   part(door,(H+lintel)/2,0,1.74,H-lintel,.17,wall)
   // Open leaf folded into the recess, clear of the through route.
   part(door+.78,step+1.06,-.64,.09,2.12,1.12,west?'#852f29':gable?'#765038':'#e0be5b')
   part(door+.725,step+1.61,-.64,.04,.64,.77,glass)
   part(door,step+2.18,-.26,1.62,.17,.38,'#443e35')
   for(const sign of [-1,1]){
    part(door+sign*.863,lintel/2,-.28,.1,lintel,.62,trim)
    part(door+sign*.96,step+1.25,1.08,.135,2.5,.14,trim)
   }
   part(door,step+2.54,.63,2.42,.18,1.62,trim)
   const count=Math.ceil(step/.18)
   for(let k=0;k<count;k++){
    const y=step*(1-k/count)
    part(door,y/2,.15+k*.26,1.75,y,.28,west?'#847d70':trim)
    for(const sign of [-1,1])part(door+sign*.86,y+.44,.15+k*.26,.065,.89,.07,trim)
   }
   function sash(t,y,v,width,r=0){
    part(t,y,v,width,1.73,.13,trim,r)
    part(t+Math.sin(r)*.06,y,v+Math.cos(r)*.06,width-.14,1.53,.08,glass,r)
    part(t+Math.sin(r)*.11,y,v+Math.cos(r)*.11,width,.055,.05,trim,r)
    part(t,y-.9,v,width+.12,.08,.25,trim,r)
   }
   part(bay,H/2,.29,2.65,H,.57,wall)
   for(const y of [H-1.58,H-4.62]){
    sash(bay,y,.6,1.14)
    for(const k of [-1,1])sash(bay+k*.99,y,.47,.81,k*.38)
    if(!gable&&y>3)sash(door,y,.105,1.1)
   }
   for(const y of [H-3.04,H-.12])part(bay,y,.34,2.88,.18,.79,trim)
   const depth=-Math.min(...outline.map(p=>p[1])),R=L+.29,front=.75
   const peak=H+rise,hip=gable?0:L*.8
   const back=-depth-.15
   const A=[-R,H,front],C=[R,H,front],P=[0,peak,front-hip],Q=[0,peak,back+hip]
   face(A,C,P,null,gable?wall:roof)
   face([-R,H,back],[R,H,back],Q,null,gable?wall:roof)
   for(const k of [-1,1]){
    face([k*R,H,front],[k*R,H,back],Q,P,roof)
    if(gable)face([k*R,H,front],[0,peak,front],[0,peak-.14,front+.02],[k*R,H-.14,front+.02],trim)
   }
   part(0,H-.07,front,2*R,.16,.2,trim)
   if(gable){
    part(0,H+.76,.8,.74,.92,.15,trim);part(0,H+.76,.9,.58,.76,.06,glass)
    // Cross wing behind the northern driveway.
    const left=Math.min(...outline.map(p=>p[0]))
    const z1=outline[9][1],z2=outline[8][1],mid=(z1+z2)/2
    for(const zz of [z1,z2])face([left,H,zz],[0,H,zz],[0,H+1.35,mid],[left,H+1.35,mid],roof)
    face([left,H,z1],[left,H,z2],[left,H+1.35,mid],null,wall)
    const solar=(t,v)=>[t,peak+.055-t*rise/R,v]
    for(let row=0;row<2;row++)for(let col=0;col<8;col++){
     const t=.76+row*1.1,v=-1.6-col*1.29
     face(solar(t,v),solar(t+1.04,v),solar(t+1.04,v-1.23),solar(t,v-1.23),'#273f69')
    }
   }else{
    const t=west?0:bay
    part(t,H+.66,.05,2.34,1.33,1.65,wall)
    part(t,H+.77,.92,1.79,.58,.13,trim)
    part(t,H+.77,1,1.6,.43,.07,glass)
    for(const k of [-1,1])face([t+k*1.39,H+1.3,1.1],[t+k*1.39,H+1.3,-1.6],[t,H+1.99,-1.6],[t,H+1.99,1.1],roof)
    face([t-1.4,H+1.3,1.1],[t+1.4,H+1.3,1.1],[t,H+1.99,1.1],null,west?roof:trim)
    if(!west)for(let k=-9;k<=9;k++)part(door+k*.12,step+3.08,1.3,.045,1,.05,trim)
   }
   const soil=(t,v)=>ground(...world(t,v))-base
   for(let l=0;l<yard;l+=.4)part(door,soil(door,l)+.02,l,1.79,.055,.395,west?'#9c958b':'#cdbca9')
   for(const [lo,hi] of [[-L,door-.99],[door+.99,L]]){
    const m=(lo+hi)/2,len=hi-lo,fence=west?trim:gable?'#885f44':'#80796c'
    if(len<.08)continue
    part(m,soil(m,yard/2),yard/2,len,.06,yard-.1,'#768050')
    for(const y of [.15,1.04])part(m,soil(m,yard)+y,yard,len,.08,.09,fence)
    for(let t=lo;t<hi;t+=gable?.49:.19)part(t,soil(t,yard)+.54,yard,.061,1.09,.065,fence)
    part(m,soil(m,yard-1)+.08,yard-1,len,.17,1.48,'#674b35')
    for(let t=lo+.23;t<hi-.17;t+=.36){
     const y=soil(t,yard-1),h=.38+.17*Math.sin(t*9)+(gable?.54:0)
     for(let k=0;k<9;k++){
      const v=yard-.85+.38*Math.cos(k*3),u=t+.26*Math.sin(k)
      face([t-.09,y+.1,v],[u,y+h+.15*Math.sin(k),v+.23],[t+.12,y+.12,v-.12],null,['#485932','#6b793c','#899350'][k%3])
     }
    }
   }
   if(gable){
    // Open timber gate. Carry the climbing rose above the walk.
    for(let i=0;i<18;i++){
     const a=i*Math.PI/17
     const t=door+1.06*Math.cos(a),y=soil(t,yard)+1.82+.83*Math.sin(a)
     part(t,y,yard,.24,.22,.28,i%3?'#526233':'#7b8343')
    }
    for(const k of [-1,1])part(door+k*1.05,soil(door,yard)+.96,yard,.13,1.92,.13,'#76533d')
   }
   // Leafless March crown with tapered forks.
   const v=yard-1,y0=soil(tree,v),bark='#685145'
   function twig(A,B,r,q){
    const p=(a,k,w)=>[a[0]+w*Math.cos(k*Math.PI/3),a[1],a[2]+w*Math.sin(k*Math.PI/3)]
    for(let k=0;k<6;k++)face(p(A,k,r),p(A,k+1,r),p(B,k+1,q),p(B,k,q),bark)
   }
   twig([tree,y0,v],[tree,y0+.32,v],.22,.12)
   twig([tree,y0+.31,v],[tree+.08,y0+2,v],.12,.075)
   for(let j=0;j<7;j++){
    const a=j*2.4,h=y0+1.25+.11*j
    const tip=[tree+Math.cos(a)*.78,h+1.26+.19*(j%3),v+Math.sin(a)*.82]
    twig([tree+.06,h,v],tip,.055,.024)
    for(let k=0;k<5;k++){
     const end=[tip[0]+.58*Math.sin(k+a),tip[1]+.55+.18*k,tip[2]+.52*Math.cos(k+a)]
     twig(tip,end,.023,.006)
     if(!west&&!gable)for(let l=0;l<6;l++)face(end,[end[0]+.21*Math.cos(l),end[1]+.17,end[2]+.19*Math.sin(l)],[end[0]+.24*Math.cos(l+1),end[1]+.12,end[2]+.2*Math.sin(l+1)],null,'#879258')
    }
   }
  }
  const replacement=replaceDefault(cell,h,{id,height:eaves+rise,draw,blockedAt})
  const [dx,dz]=world(door,0)
  replacement.doors=[{x:dx,z:dz,normal:yaw,length:1.66,primary:true}]
 }
}
