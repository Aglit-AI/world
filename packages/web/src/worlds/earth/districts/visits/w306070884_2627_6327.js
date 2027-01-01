// EFTO-4295. OpenStreetMap contributors ODbL, OpenFreeMap 20261227.
// Esri aerial, 2307 Channing Street View March 2025. Screened elevations,
// levels, garden heights, fenestration and door positions inferred.
import {replaceDefault,installed} from '../outline.js'
const lots=[
 [306070884,[[2739,1899],[2773,1894],[2775,1909],[2769,1910],[2771,1919],[2743,1924]]],
 [306070904,[[2785,1897],[2799,1894],[2804,1922],[2790,1924]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [id,coords] of lots){
  const rim=coords.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span])
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses)
   if(h.rim?.length===1&&h.rim[0].length===rim.length&&rim.every(([x,z])=>
    h.rim[0].some(([a,b])=>Math.hypot(x-a,z-b)<.05)))hits.push({cell,h})
  if(hits.length!==1)continue
  const [{cell,h}]=hits
  if(installed(h)||h.front?.entrance!=null||h.styleInfo?.spec||h.doors?.length||
   h.outlets?.length||h.physicsDoors?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'hidden lift tiered owner claimed reserved entry entryId arrivalDoor mappedEntry plan part planOnly model draw profile edited reviewedShell surveyHeight colonnade mappedPost mappedCanopy reconstruction residence anchor'.split(' ').some(k=>h[k]))continue
  build(cell,h,id,rim)
 }
}
function build(cell,h,id,rim){
 const slim=rim.length===4,H=slim?3.14:5.98,peak=H+(slim?.36:2.1)
 const edges=rim.map(([x,z],n)=>{
  const [u,v]=rim[(n+1)%rim.length],L=Math.hypot(u-x,v-z),c=(u-x)/L,s=(v-z)/L
  return {L,yaw:-Math.atan2(s,c),at:(a,d)=>[x+c*a-s*d,z+s*a+c*d],
   local:(X,Z)=>[(X-x)*c+(Z-z)*s,(Z-z)*c-(X-x)*s]}
 })
 const front=slim?3:4,door=edges[front].L*(slim?.35:.22)
 function blockedAt(x,z){
  return edges.some(({local,L},n)=>{
   const [a,d]=local(x,z),t=Math.abs(a-door)
   return a>-.09&&a<L+.09&&((Math.abs(d)<.115&&(n!==front||t>.88))||
    (n===front&&d>=0&&d<.94&&Math.abs(t-.88)<.09))
  })
 }
 const home=replaceDefault(cell,h,{id:'channing-rear/'+id,height:peak,draw,blockedAt})
 home.levels=slim?1:2
 home.pitched=!slim
 function draw(b,{box,tri,quad,ground}){
  const base=b.base??ground(...rim[0]),trim='#eee6d2',wall=slim?'#ccb996':'#ddd5bd'
  const p=(e,x,y,d)=>{const [a,z]=e.at(x,d);return [a,base+y,z]}
  const put=(e,x,y,d,w,t,l,col)=>box(...p(e,x,y,d),w,t,l,e.yaw,col)
  edges.forEach((e,n)=>{
   const L=e.L,B=(...a)=>put(e,...a)
   const panel=(a,b)=>{
    if(b-a<.1)return
    const x=(a+b)/2,w=b-a
    B(x,H/2,0,w,H,.15,wall)
    B(x,.22,-.06,w,.44,.15,'#877866')
    for(let y=.55;y<H;y+=slim?.23:.18)B(x,y,-.082,w,.018,.025,slim?'#b7a78a':'#c6bea9')
    const count=Math.floor(w/2.65)
    for(let k=0;k<count;k++)for(let f=0;f<home.levels;f++){
     const t=a+w*(k+.5)/count,Y=1.62+f*2.94,W=slim?1.31:1.64
     B(t,Y,-.12,W+.19,1.62,.12,trim)
     B(t,Y,-.19,W,1.43,.05,(k+n+f)%3?'#425461':'#65777a')
     for(const q of [-.25,0,.25])B(t+q*W,Y,-.23,.047,1.44,.05,'#695449')
     B(t,Y+.22,-.23,W,.055,.05,trim)
     B(t,Y-.81,-.2,W+.31,.095,.32,trim)
    }
   }
   if(n!==front)panel(0,L)
   else{
    panel(0,door-.88);panel(door+.88,L)
    B(door,(H+2.42)/2,0,1.76,H-2.42,.16,wall)
    for(const side of [-1,1]){
     B(door+side*.88,1.21,.45,.13,2.42,1,'#896b50')
     B(door+side*.92,1.24,-.14,.14,2.48,.2,trim)
    }
    B(door,2.46,.1,2.26,.16,1.95,trim)
    B(door,2.59,-.4,2.4,.12,1.37,'#71504a')
    B(door,.03,-1.25,2.05,.06,3.65,'#b2a99b')
    if(!slim){
     B(door,4.57,-.12,1.36,1.62,.17,trim)
     B(door,4.57,-.22,1.15,1.43,.06,'#455968')
     B(door,4.57,-.27,.06,1.45,.06,trim)
    }
   }
   B(L/2,H-.08,-.14,L+.25,.2,.39,trim)
   if(!slim)B(L/2,3,-.12,L,.15,.22,'#a49580')
  })
  const e=edges[0],W=e.L,D=edges.at(-1).L
  const P=(x,y,z)=>p(e,x,y,z),B=(...args)=>put(e,...args)
  if(slim){
   for(const [a,b,col] of [[0,.46,'#a48169'],[.46,.74,'#cbcbc1'],[.74,1,'#936e57']]){
    B(W/2,H+.09,(a+b)*D/2,W+.37,.16,(b-a)*D+.03,col)
    for(let x=.18;x<W;x+=.48)B(x,H+.185,(a+b)*D/2,.035,.035,(b-a)*D,'#918476')
   }
   for(const edge of edges)put(edge,edge.L/2,H+.16,0,edge.L,.32,.14,'#977961')
  }else{
   const hip=(x,w,d,y,r,col)=>{
    const a=P(x,y,-.28),b=P(x+w,y,-.28),c=P(x+w,y,d),f=P(x,y,d)
    const u=P(x+w/2,y+r,Math.min(w*.41,d*.45)),v=P(x+w/2,y+r,Math.max(d-w*.41,d*.55))
    tri(a,u,b,col);quad(b,u,v,c,col);tri(c,v,f,col);quad(f,v,u,a,col)
   }
   hip(-.35,W*.58,D+.35,H,2.1,'#73534a')
   hip(W*.54,W*.48,edges[1].L+.32,H,1.16,'#85655a')
   B(W*.69,H+.02,(D+edges[1].L)/2,W*.30,.12,D-edges[1].L,'#554a45')
   B(W*.23,H+1.62,3.1,1.45,1.26,1.55,'#ab9e91')
   B(W*.23,H+2.26,3.1,1.65,.12,1.77,'#524941')
  }
  const yard=edges[front]
  if(!slim)put(yard,yard.L*.52,.004,-2.01,yard.L,.035,3.96,'#a59a8e')
  const leaf=(x,d,y,r,col)=>{
   const at=(k,h,scale)=>{
    const a=k*Math.PI/4+y,rad=r*scale*(1+.12*Math.sin(k*7+x*5))
    return p(yard,x+rad*Math.cos(a),y+r*(h+.105*Math.sin(k*4+d)),d+.83*rad*Math.sin(a))
   }
   for(let k=0;k<8;k++){
    const a=at(k,-.41,.86),b=at(k+1,-.41,.86),u=at(k,.38,.88),v=at(k+1,.38,.88)
    quad(a,u,v,b,col)
    tri(p(yard,x,y+.68*r,d),v,u,k%3?col:'#73894a')
    tri(p(yard,x,y-.73*r,d),a,b,'#354c2e')
   }
  }
  function branch(x,d,y,u,v,h,r,t){
   const ring=(x,d,y,r,k)=>p(yard,x+r*Math.cos(k*Math.PI/3),y,d+r*Math.sin(k*Math.PI/3))
   for(let k=0;k<6;k++)quad(ring(x,d,y,r,k),ring(u,v,h,t,k),ring(u,v,h,t,k+1),ring(x,d,y,r,k+1),'#5e4937')
  }
  if(slim){
   put(yard,9,.065,-1,6,.13,1.4,'#726448')
   put(yard,9,.14,-1.68,6,.21,.1,'#947562')
   for(let k=0;k<11;k++){
    const x=6.34+k*.53,y=.78+.14*Math.cos(2*k)
    branch(x,-1,0,x+.08,-1,y,.09,.043)
    leaf(x,-1,y,.82,k%2?'#435f34':'#526f3c')
    leaf(x+.09,-1.4,y+.11*Math.sin(k),.48,'#638246')
    leaf(x-.12,-1.32,.38,.36,'#496638')
   }
  }else{
   const x=yard.L-.82
   put(yard,x,.05,-1.25,1.62,.1,2.44,'#665640')
   branch(x,-1.1,-.09,x+.1,-1,2.35,.26,.145)
   for(let k=0;k<9;k++){
    const t=k*2.4,u=x+1.28*Math.cos(t),v=-1.1+1.23*Math.sin(t),y=3.72+k%3*.55
    branch(x+.1,-1,2.2,u,v,y,.107,.045)
    leaf(u,v,y,1.46,k%2?'#485f36':'#5c713d')
    leaf(u+.75*Math.cos(t),v+.76*Math.sin(t),y+.48,.87,'#698246')
   }
   leaf(x,-1,5.35,1.61,'#607845')
  }
 }
}
