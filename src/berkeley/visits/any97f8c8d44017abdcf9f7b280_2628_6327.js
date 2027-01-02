// Benvenue Ave, looking east. OSM ways, Google satellite and March 2025
// Street View at 37.86432,-122.25520. Heights, hidden elevations, plant
// sizes and rear roof junction inferred. Closed garage, no assumed tunnel.
import {installed,replaceDefault} from '../outline.js'
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js'

const sites=[
 [473222135,9.45,[[4224,9029],[4383,6326],[3389,6233],[3286,7987],[3437,8001],[3381,8949]]],
 [473222137,9.25,[[2829,9668],[3163,4253],[2213,4159],[1880,9574]]]
]
const trim='#f2eee3',iron='#673e36',brick='#994f43'
export function apply(data,frame,key,i,j){
 if(i!==2628||j!==6327)return
 for(const [id,height,pins] of sites){
  const targets=pins.map(([a,b])=>frame.position(37.864+a/1e7,-122.254-b/1e7))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue
   const ring=targets.map(([a,b])=>h.rim[0].find(([x,z])=>Math.hypot(x-a,z-b)<1.15))
   if(ring.every(Boolean)&&new Set(ring).size===pins.length)hits.push({cell,h,ring})
  }
  if(hits.length!==1)continue
  const [{cell,h,ring}]=hits
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'protected part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue
  const apt=id===473222137,wall=apt?'#e6d6b9':'#eeeade'
  const edges=ring.map(([x,z],n)=>{
   const [a,b]=ring[(n+1)%ring.length],L=Math.hypot(a-x,b-z)
   return {x,z,L,dx:(a-x)/L,dz:(b-z)/L}
  })
  const front=edges.at(-1),door=apt?front.L-1:.86
  function blockedAt(X,Z){
   return edges.some(({x,z,L,dx,dz},n)=>{
    const u=(X-x)*dx+(Z-z)*dz,d=(X-x)*dz-(Z-z)*dx
    if(u<-.1||u>L+.1)return false
    if(n!==edges.length-1)return Math.abs(d)<.17
    if(apt&&u<2.5&&d>-.95&&d<.25)return true
    return Math.abs(d)<.17&&Math.abs(u-door)>.65||
     d<0&&d>-.78&&Math.abs(Math.abs(u-door)-.67)<.09
   })
  }
  function draw(b,kit){
   const {tri,ground,glassSheet}=kit,T=b.eave,B=b.base
   const point=([x,z],y=T)=>[x,y,z]
   function face(a,b,c,d,color){tri(a,c,b,color);tri(a,d,c,color)}
   // Floor decks within the surveyed footprint. Keep the existing entries open.
   const triangles=apt?[[0,1,2],[0,2,3]]:[[0,1,4],[1,2,4],[2,3,4],[0,4,5]]
   for(const y of [B,B+3,B+6,T]){
    for(const [a,m,k] of triangles){
     if(y<T)tri(point(ring[a],y),point(ring[k],y),point(ring[m],y),'#ae9477')
     if(y>B)tri(point(ring[a],y-.08),point(ring[m],y-.08),point(ring[k],y-.08),'#efeadb')
    }
   }
   const roof=ring.map(v=>point(v))
   if(apt)face(...roof,'#817b77')
   else{
    const {x,z,dx,dz,L}=front
    const {p}=surface(x,z,dx,dz,kit)
    const peak=p(L/2,T+1.48,.33),back=p(L/2,T+1.48,-14.7)
    const south=p(-.28,T,.33),north=p(L+.28,T,.33)
    const red='#a4654e'
    tri(south,peak,north,wall);tri(south,north,peak,wall)
    face(north,p(L+.28,T,-14.7),back,peak,red)
    face(peak,back,p(-.28,T,-14.7),south,'#915743')
    tri(back,p(-.28,T,-14.7),p(L+.28,T,-14.7),wall)
    for(const [a,c,d] of [[0,1,4],[1,2,4],[2,3,4],[0,4,5]])tri(roof[a],roof[d],roof[c],'#b8b4ac')
   }
   edges.forEach(({x,z,L,dx,dz},n)=>{
    const {p,band}=surface(x,z,dx,dz,kit)
    const grade=(u,d=0)=>{const [a,,c]=p(u,0,d);return ground(a,c)}
    const low=Math.min(B,grade(0),grade(L))-.45,F=n===edges.length-1
    const walls=[],cuts=[]
    const panel=(a,c,y,t,color=wall)=>walls.push([a,c,y,t,color])
    function finish(){
     for(const [a,c,y,t,color] of walls){
      const levels=[y,...new Set(cuts.flatMap(q=>q.slice(2)).filter(h=>h>y&&h<t)),t].sort((m,n)=>m-n)
      for(let i=1;i<levels.length;i++){
       const bottom=levels[i-1],top=levels[i]
       let left=a
       function strip(end){
        if(end>left)band((left+end)/2,(bottom+top)/2,-.1,end-left,top-bottom,.2,color)
       }
       for(const [u,v,s,h] of cuts.sort((m,n)=>m[0]-n[0])){
        if(s>=top||h<=bottom||v<=left||u>=c)continue
        strip(u)
        left=Math.max(left,v)
       }
       strip(c)
      }
     }
    }
    const line=apt?B+3.06:B+.58
    if(F){
     const sill=grade(door),head=sill+2.42
     panel(0,door-.67,low,line,apt?brick:wall)
     panel(door+.67,L,low,line,apt?brick:wall)
     panel(0,door-.67,line,T);panel(door+.67,L,line,T)
     panel(door-.67,door+.67,head,T)
     for(const s of [-1,1])band(door+s*.7,sill+1.21,-.36,.09,2.42,.76,apt?iron:trim)
     band(door,head,-.32,1.45,.14,.86,trim)
     band(door,head+.17,.38,1.82,.16,1.12,apt?iron:'#b68e6a')
     band(door-.49,sill+1.13,-.69,.26,2.24,.08,'#433b31')
     for(let k=0;k<3;k++)band(door,sill+.05+k*.09,.98-.33*k,1.48,.12,.34,'#aa9f8e')
    }else{
     panel(0,L,low,line,apt?'#bbab91':'#c8c2b4')
     panel(0,L,line,T)
    }
    band(L/2,T,.02,L+.12,.19,.36,trim)
    function windowAt(u,y,w,d=0){
     const a=u-w/2,c=u+w/2,s=y-.69,h=y+.69
     cuts.push([a,c,s,h])
     const depth=d+.2
     for(const side of [-1,1]){
      band(u+side*(w/2+.045),y,(d-.2)/2,.09,1.56,depth,trim)
      band(u,y+side*.735,(d-.2)/2,w,.09,depth,trim)
     }
     glassSheet(p(a,s,d-.09),p(c,s,d-.09),h-s)
     for(let k=1;k<3;k++)band(a+w*k/3,y,d-.08,.044,h-s,.065,trim)
     band(u,s-.07,d+.035,w+.27,.085,.18,'#d0cabc')
    }
    if(!F){
     const count=Math.floor(L/(apt?3.85:4.1))
     for(let k=0;k<count;k++)for(let f=apt?1:0;f<3;f++)
      windowAt((k+.5)*L/count,B+1.8+3*f,1.46)
     finish()
     return
    }
    if(apt){
     const mid=L*.59,w=L*.50
     band(mid,B+1.34,.065,w+.35,2.7,.19,iron)
     band(mid,B+1.29,.18,w,2.49,.085,'#c78a78')
     for(let k=1;k<5;k++)band(mid,B+k*.5,.232,w,.024,.025,'#975f53')
     for(let k=0;k<23;k++)band(mid+(k-11)*w/24,B+1.28,.23,.017,2.4,.018,'#b67969')
     for(let f=1;f<3;f++){
      band(mid,B+3*f,.1,w+1.12,.13,.31,iron)
      // March 2025: wider street sliders with spaced vertical blinds
      // on the lower apartment window. Leave sightlines between slats.
      // Photo estimate: both sliders sit left of the garage center.
      // The lower shade gathers toward the driveway side.
      const center=mid+.89,y=B+1.85+3*f
      windowAt(center,y,2.95)
      if(f===1)for(let j=0;j<11;j++)
       band(center+1.36-j*.124,y,-.39,.076,1.32,.049,'#a9ad96')
      band(1.29,B+3*f,.68,2.55,.17,1.52,iron)
      for(let k=0;k<12;k++){
       const u=.14+k*.2,y=B+3*(f-1)+.25*(k+1)
       band(u,y,.66,.22,.12,1.18,'#9a5745')
       band(u,y+.49,1.25,.04,.98,.04,iron)
       band(u,y+1,1.25,.23,.075,.08,iron)
      }
     }
     band(.19,(low+T)/2,1.39,.14,T-low,.14,iron)
     band(L/2,T,.85,L+.44,.2,2.08,'#e5c9a5')
    }else{
     for(const u of [L*.36,L*.78]){
      for(const side of [-1,1])band(u+side*1.23,B+1.7,.31,.4,3.34,.62,wall)
      band(u,B+.675,.31,2.06,1.35,.62,wall)
      band(u,B+3.05,.31,2.06,.64,.62,wall)
      band(u,B+3.42,.38,3.08,.15,.95,'#af7655')
      windowAt(u,B+2.04,2.06,.62)
      windowAt(u,B+4.96,1.62);windowAt(u,B+7.92,1.35)
     }
     windowAt(L*.565,B+7.92,.77)
     for(let k=0;k<14;k++){
      const a=k*Math.PI/7
      band(L*.565+.26*Math.cos(a),B+5+.43*Math.sin(a),.09,.12,.17,.1,'#ac7752')
     }
    }
    finish()
    // Independently sampled grade on walk, drive and planting strips.
    const run=apt?6:10.8
    for(let k=0;k<Math.ceil(run*2);k++){
     const d=.25+k*.5
     band(door,grade(door,d)+.015,d,1.42,.065,.51,'#c7bdab')
     if(apt)band(L*.59,grade(L*.59,d)+.018,d,L*.5,.065,.51,'#a59e94')
     else band(L*.6,grade(L*.6,d),d,L*.72,.055,.51,'#849452')
     const u=apt?.72:1.91
     if(k%2===0){
      const y=grade(u,d),r=.34+.065*Math.sin(k*3)
      band(u,y+.25,d,.73,.48,1.01,'#45622d')
      for(let j=0;j<3;j++)band(u+.18*Math.cos(j*3),y+r+.12,d+.29*(j-1),.46,r,.43,j===1?'#66823c':'#597536')
     }
    }
   })
  }
  replaceDefault(cell,h,{id:'benvenue-'+id,height,draw,blockedAt})
 }
}
