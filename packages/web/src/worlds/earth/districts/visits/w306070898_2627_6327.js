// OSM contributors (ODbL), OpenFreeMap 20261227. March 2025 Google Street
// View and Esri imagery. Heights, sides, rear cottage and garden depths inferred.
import {replaceDefault,installed} from '../outline.js'
const sites=[
 [306070898,7.25,2.28,[[2922,1795],[2943,1792],[2947,1822],[2926,1825]]],
 [306070905,8.15,3.4,[[2845,1812],[2873,1807],[2880,1850],[2860,1854],[2859,1847],[2851,1849]]],
 [306070906,3.1,1.25,[[2869,1862],[2891,1858],[2894,1874],[2872,1877]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,H,rise,pts] of sites){
  const ring=pts.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span])
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length===1&&h.rim[0].length===ring.length&&ring.every(([x,z])=>h.rim[0].some(([a,b])=>Math.hypot(x-a,z-b)<.05)))hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const {cell,h}=hits[0]
  if(installed(h)||h.hidden||h.lift||h.tiered||h.owner||h.claimed||h.reserved||h.entry||h.entryId||h.arrivalDoor||h.doors?.length||h.plan||h.part||h.planOnly||h.model||h.draw||h.profile||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedPost||h.mappedCanopy||h.reconstruction||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4))continue
  const gold=way===306070905,small=way===306070906
  const edges=ring.map(([x,z],k)=>{
   const [u,v]=ring[(k+1)%ring.length],L=Math.hypot(u-x,v-z),c=(u-x)/L,s=(v-z)/L
   return {x,z,L,c,s,angle:-Math.atan2(s,c),point:(t,r,y)=>[x+c*t-s*r,y,z+s*t+c*r]}
  })
  const {L:W,point:p,angle}=edges[0],D=edges[1].L,door=W*(gold?.235:small?.5:.735)
  function blockedAt(X,Z){
   return edges.some(({x,z,L,c,s},k)=>{
    const t=c*(X-x)+s*(Z-z),r=c*(Z-z)-s*(X-x)
    return t>=-.1&&t<=L+.1&&Math.abs(r)<.17&&(k!==0||Math.abs(t-door)>.86)
   })
  }
  const host=replaceDefault(cell,h,{id:'durant-court/'+way,height:H+rise,draw,blockedAt})
  host.levels=small?1:2
  host.pitched=false
  function draw(b,{box,tri,quad,ground}){
   const Y=b.base??ground(...ring[0]),top=Math.max(Y+H,(b.eave??Y+H+rise)-rise)
   const plaster=gold?'#d8ad6e':small?'#b6aa91':'#d7cbb1',trim=gold?'#fff3d9':'#693e32'
   const roof=gold?'#484444':small?'#514c46':'#6f4c3b',glass='#41525c',stone='#8a8175'
   function place(edge,t,r,y,w,d,a,col){
    const [x,,z]=edge.point(t,r,0)
    box(x,Y+y,z,w,a,d,edge.angle,col)
   }
   const front=(...args)=>place(edges[0],...args)
   function windowAt(e,t,r,y,w=1,h=1.65){
    const f=(x,z,v,l,d,a,col)=>place(e,t+x,r+z,y+v,l,d,a,col)
    f(0,0,0,w+.16,.13,h+.18,trim)
    f(0,-.08,0,w,.055,h,glass)
    f(0,-.125,.12,w,.055,.065,trim)
    f(0,-.125,.45,.047,.055,.76,trim)
    f(0,-.09,-h/2-.08,w+.29,.23,.095,gold?trim:stone)
   }
   edges.forEach((e,k)=>{
    const {L}=e,f=(...args)=>place(e,...args)
    function wall(a,b){
     f((a+b)/2,.09,H/2-.16,b-a+.025,.2,H+.32,plaster)
     f((a+b)/2,.055,.18,b-a,.29,.56,stone)
    }
    if(k)wall(0,L)
    else{
     wall(0,door-.91);wall(door+.91,L)
     f(door,.09,(H+2.65)/2,1.83,.2,H-2.65,plaster)
     for(const side of [-1,1]){
      f(door+side*.925,.57,1.3,.14,1.14,2.6,trim)
      f(door+side*.77,1.11,1.23,.15,.14,2.46,trim)
     }
     f(door,.54,2.56,1.85,1.2,.2,trim)
     f(door,.52,-.035,1.84,1.3,.075,stone)
    }
    f(L/2,0,H-.13,L+.28,.41,.23,trim)
    if(!small)f(L/2,0,H*.5,L,.29,.14,gold?trim:'#b7a487')
    if(!k)return
    const n=Math.floor(L/3.12)
    for(let l=0;l<(small?1:2);l++)for(let a=0;a<n;a++)
     windowAt(e,(a+.5)*L/n,-.06,1.78+l*H*.5,1.12)
   })
   const A=p(-.54,-.62,top),B=p(W+.54,-.62,top),C=p(W+.54,D+.45,top),E=p(-.54,D+.45,top)
   const dx=Math.min(W,D)*.36,R=p(W/2,dx,top+rise),S=p(W/2,D-dx,top+rise)
   tri(A,R,B,roof,true);quad(B,R,S,C,roof,true);tri(C,S,E,roof,true);quad(E,S,R,A,roof,true)
   front(W/2,D/2,H-.045,W+1.1,D+1.15,.16,trim)
   front(W/2,-.61,H,W+1.14,.15,.19,trim)
   if(small){
    for(const t of [2,W-2])windowAt(edges[0],t,-.05,1.64,1.62,1.23)
    return
   }
   for(let t=.2;t<W;t+=.57)front(t,-.28,H-.23,.14,.64,.22,trim)
   for(const t of gold?[.16,.245,.33,.64,.72,.80]:[.39,.49,.65,.75,.85])
    windowAt(edges[0],W*t,-.07,H*.75,gold?.91:.68)
   for(const t of gold?[.54,.79]:[.23,.48])windowAt(edges[0],W*t,-.08,1.97,1.48,1.93)
   if(gold){
    const mid=W*.5
    
    for(let i=0;i<12;i++){
     const oval=(m,r)=>p(mid+Math.cos(m*Math.PI/6)*.46*r,-.32,6.17+Math.sin(m*Math.PI/6)*.6*r+Y)
     tri(oval(i,0),oval(i,1),oval(i+1,1),glass,true)
    }
    front(mid,1.13,H+.71,3.48,2.8,1.49,plaster)
    for(const t of [-.87,0,.87])windowAt(edges[0],mid+t,-.32,H+.68,.65,.79)
    for(const [z,col,w] of [[-.53,trim,2.22],[-.56,plaster,1.69]]){
     tri(p(mid-w,z,top+1.37),p(mid,z,top+1.37+w*.92),p(mid+w,z,top+1.37),col,true)
    }
    for(const side of [-1,1])quad(p(mid,-.58,top+3.43),p(mid+side*2.2,-.58,top+1.36),p(mid+side*2.2,2.4,top+1.36),p(mid,2.4,top+3.43),roof,true)
    front(mid,-.45,H+1.34,4.46,.38,.2,trim)
   }else{
    front(1.52,-.38,4.98,2.76,.8,4.06,plaster)
    for(const t of [.18,1.04,2,2.87])front(t,-.82,5.02,.083,.11,3.94,trim)
    for(const t of [.56,1.52,2.48])windowAt(edges[0],t,-.82,5.46,.76)
    front(1.52,-.49,7.01,3.05,1.12,.21,trim)
   }
   const left=gold?.64:W*.46,right=W-.55
   front((left+right)/2,-1,H*.48,right-left,2.13,.26,trim)
   for(const t of gold?[left,left+.39,door+1.37,W*.69,right-.43,right]:[left,right]){
    front(t,-1.78,H*.24,.22,.25,H*.48,trim)
    for(const y of [.42,H*.46])front(t,-1.78,y,.36,.38,.28,trim)
   }
   if(gold)for(const [a,b,y] of [[left,door-1,0],[door+1,right,0],[left,4.6,3.99],[8.82,right,3.99]]){
    for(let t=a;t<b;t+=.19)front(t,-1.87,y+.52,.083,.1,.85,trim)
    front((a+b)/2,-1.87,y+.97,b-a,.21,.14,trim)
   }
   const yard=gold?8.1:5.5
   function yardBox(t,r,y,w,d,a,color){
    const [x,,z]=p(t,r,0)
    box(x,ground(x,z)+y,z,w,a,d,angle,color)
   }
   for(const [a,b] of [[.04,door-1.12],[door+1.12,W-.04]]){
    yardBox((a+b)/2,-yard/2,.016,b-a,yard,.043,'#788452')
    for(let t=a;t<b;t+=gold?.19:.13)yardBox(t,-yard,.62,gold?.045:.099,.09,1.24,gold?'#373537':'#70513b')
    yardBox((a+b)/2,-yard,1.19,b-a,.105,.095,gold?'#373537':'#70513b')
   }
   for(let n=0;n<6;n++)yardBox(door,-yard*(n+.5)/6,.034,2.18,yard/6-.018,.068,'#b2a995')
   function leaves(t,r,y,radius,height,seed){
    const [x,,z]=p(t,r,0),base=ground(x,z)+y
    for(let i=0;i<28;i++){
     const a=i*2.4+seed,q=.81*Math.sqrt(i/28),v=radius*(.22+(i%3)*.044)
     const X=x+Math.cos(a)*radius*q,Z=z+Math.sin(a)*radius*q
     const Y=base+height*(.44-q*q+(i%4)*.059)
     const tip=[X,Y+height*.21,Z],foot=[X,Y-height*.19,Z]
     const at=j=>[X+v*Math.cos(a+j*1.257),Y+.08*Math.sin(j*4+i),Z+v*Math.sin(a+j*1.257)]
     for(let j=0;j<5;j++)quad(tip,at(j),foot,at(j+1),['#475932','#566a38','#637642','#374e30','#748046'][(i+j)%5],true)
    }
   }
   if(gold){
    for(let n=0;n<5;n++)leaves(5.27+n*1.25,-3.25,1.0,1.03,1.47,n)
    for(let n=0;n<16;n++)yardBox(5.4+n*.34,-3.98,1.47+.38*Math.sin(n*3.8),.19,.19,.18,'#af5661')
   }else{
    for(let t=.44;t<W;t+=.81)if(Math.abs(t-door)>1.58){
     yardBox(t,1-yard,1.59,.88,1.11,1.89,'#485931')
     leaves(t,1-yard,2.4,.65,.72,t)
    }
   }
   const trunk=gold?W+3.55:-3.18
   for(let m=0;m<5;m++)yardBox(trunk+.028*m,-yard+.55,.39+.77*m,.43-m*.042,.44-m*.042,.82,'#614b38')
   for(let k=0;k<5;k++){
    const a=k*1.257,t=trunk+.1,r=-yard+.55
    const [x,,z]=p(t,r,0),y=ground(x,z)+2.4+k*.18
    for(let j=0;j<6;j++){
     const stem=(m,end)=>[x+Math.cos(a)*end*1.53+Math.sin(m*1.047)*(.13-.086*end),y+end*1.97,z+Math.sin(a)*end*1.53+Math.cos(m*1.047)*(.13-.086*end)]
     quad(stem(j,0),stem(j+1,0),stem(j+1,1),stem(j,1),'#654d39',true)
    }
   }
   for(let k=0;k<4;k++)leaves(trunk+1.31*Math.cos(k*1.57),-yard+.55+1.23*Math.sin(k*1.57),4.23+.31*k,2.02,1.93,k)
   if(!gold){
    const [tx,,tz]=p(-1.76,8.4,0),soil=ground(tx,tz)
    const bark=(i,y,r)=>[tx+r*Math.cos(i*Math.PI/4),soil+y,tz+r*Math.sin(i*Math.PI/4)]
    for(let i=0;i<8;i++){
     const color=['#584035','#704d38','#574134'][i%3]
     for(const [lo,hi,a,b] of [[-.32,.48,.53,.32],[.48,3.2,.32,.24],[3.2,11.8,.24,.05]])
      quad(bark(i,lo,a),bark(i+1,lo,a),bark(i+1,hi,b),bark(i,hi,b),color,true)
    }
    for(let n=0;n<7;n++)leaves(-1.76,8.4,3+n*1.42,2.48-n*.29,2.43,n)
   }
  }
 }
}
