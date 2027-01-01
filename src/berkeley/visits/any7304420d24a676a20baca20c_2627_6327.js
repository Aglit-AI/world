// Parker Street. OSM corners, Google aerial and March 2025 Street View.
// Side/rear openings, yard boundaries, heights and planting depths inferred.
import {installed,replaceDefault} from '../outline.js'
const sites=[
 [819915738,[[27806,-57078],[27940,-56138],[25825,-55656],[25691,-56597]]],
 [819915269,[[26620,-55716],[26784,-54412],[25166,-54085],[25002,-55389]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [id,points] of sites){
  const ring=points.map(([a,b])=>frame.position(37.86+a/1e7,-122.26+b/1e7))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses)
   if(ring.every(([x,z])=>h.rim?.[0]?.some(([a,b])=>Math.hypot(x-a,z-b)<1.35)))hits.push({cell,h})
  if(hits.length!==1)continue
  const {cell,h}=hits[0]
  if(installed(h)||h.rim.length!==1||h.doors?.length||h.hidden||h.lift||h.tiered||
   h.owner||h.claimed||h.reserved||h.protected||h.entry||h.entryId||h.arrivalDoor||
   h.plan||h.part||h.planOnly||h.model||h.draw||h.profile||h.edited||h.reviewedShell||
   h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.reconstruction||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4))continue
  const [[X,Z],[A,B],,[C,D]]=ring,w=Math.hypot(A-X,B-Z),l=Math.hypot(C-X,D-Z)
  const c=(A-X)/w,s=(B-Z)/w,yaw=-Math.atan2(s,c),m=w/2
  const flat=id===819915738,H=flat?5.95:6.5,door=flat?1.3:w-1.4,f=flat?l-5.4:l
  function blockedAt(x,z){
   const u=(x-X)*c+(z-Z)*s,v=(z-Z)*c-(x-X)*s
   if(u<0||u>w||v<0||v>l)return false
   if(v>f)return v>l-.32&&[.16,m,w-.16].some(a=>Math.abs(a-u)<.13)
   return u<.16||u>w-.16||v<.16||(v>f-.18&&Math.abs(u-door)>.63)
  }
  function draw(b,{box,tri,ground}){
   const Y=b.base??ground(X,Z),wall=flat?'#e6dfd2':'#dfcebb',trim='#fff3da',roof='#50525a',glass='#516875',wood='#956347'
   const p=(u,v,y)=>[X+c*u-s*v,Y+y,Z+s*u+c*v]
   function block(u,v,y,a,d,t,col){box(...p(u,v,y+t/2),a,t,d,yaw,col)}
   function face(a,b,c,d,col){tri(a,b,c,col,true);tri(a,c,d,col,true)}
   for(const x of [.08,w-.08]){block(x,f/2,0,.16,f,H,wall);if(flat)block(x,(l+f)/2,2.85,.16,l-f,H-2.85,wall)}
   block(m,.08,0,w,.16,H,wall)
   block(door/2,f-.08,0,door-.63,.16,2.3,wall)
   block((door+.63+w)/2,f-.08,0,w-door-.63,.16,2.3,wall)
   block(m,f-.08,2.3,w,.16,H-2.3,wall)
   if(flat)block(m,l-.08,2.85,w,.16,H-2.85,wall)
   block(m,l/2,2.76,w,l,.21,trim)
   for(const x of [door-.65,door+.65])block(x,f,.01,.1,.24,2.34,wood)
   block(door,f,2.3,1.45,.31,.14,wood)
   function pane(x,v,y,a,t,side=false){
    function layer(off,bottom,width,height,color){
     const dir=side?(x<m?-1:1):(v<1?-1:1)
     block(x+(side?dir*off:0),v+(side?0:dir*off),bottom,side?.055:width,side?width:.055,height,color)
    }
    layer(.03,y-.08,a+.18,t+.16,trim);layer(.07,y,a,t,glass)
    layer(.11,y+t*.58,a,.055,trim);layer(.12,y-.1,a+.3,.09,wood)
   }
   for(let k=0;k<6;k++)for(const x of [0,w]){
    const v=(k+.6)*l/6
    pane(x,v,3.8,1.22,1.45,true)
    if(v<f-.8)pane(x,v,.9,1.12,1.18,true)
   }
   for(let x=1.4;x<w-1;x+=2.45)for(const y of [1,3.85])pane(x,0,y,1.2,1.3)
   if(flat){
    block(m,l/2,H,w+.55,l+.64,.2,'#858587')
    block(m,l+.32,H-.12,w+.62,.15,.29,'#bf9071')
    for(const x of [.16,m,w-.16])block(x,l-.16,0,.22,.23,2.76,trim)
    for(let k=0;k<4;k++)pane(1.5+k*.89,l,3.88,.82,1.26)
    for(let k=0;k<16;k++)block(-.66,l+.6-k*.28,k*.176,1.14,.3,.17,'#938775')
    for(const x of [-1.22,-.1]){
     for(let k=0;k<16;k+=2)block(x,l+.6-k*.28,k*.176,.05,.05,1,wood)
     for(let k=0;k<16;k++)block(x,l+.6-k*.28,k*.176+.94,.075,.32,.19,wood)
    }
    block(-.6,l-4.25,2.71,1.34,1.15,.19,wood)
    for(let k=0;k<9;k++)block(m,l+.62+k*1.26,ground(p(m,l+.62+k*1.26,0)[0],p(m,l+.62+k*1.26,0)[2])-Y,w,1.24,.038,k%2?'#bcafa0':'#c9bfb0')
   }else{
    const peak=H+4.36
    for(const v of [0,l])tri(p(0,v,H),p(w,v,H),p(m,v,peak),wall,true)
    for(const x of [-.44,w+.44]){
     face(p(x,-.5,H-.29),p(x,l+.59,H-.29),p(m,l+.59,peak),p(m,-.5,peak),roof)
     face(p(x,l+.6,H-.29),p(m,l+.6,peak),p(m,l+.6,peak-.24),p(x,l+.6,H-.53),trim)
     block(x,l/2,H-.51,.16,l+1,.22,trim)
    }
    for(const x of [m-.97,m,m+.97])pane(x,l,7.2,.72,1.45)
    block(3.5,l+.38,2.34,3.8,.82,3.72,wall)
    for(const x of [2.28,3.5,4.72])pane(x,l+.79,3.15,1,2.06)
    for(const y of [2.28,5.97])block(3.5,l+.43,y,4.13,1.14,.19,trim)
    pane(7.23,l,3.24,1.26,1.83)
    for(const x of [1.2,4.5,7.3])pane(x,l,.59,1.1,.95)
    for(let k=0;k<5;k++)block(door,l+1.55-k*.32,0,1.89,.34,.15*(k+1),wood)
    for(const x of [door-1,door+1]){
     block(x,l+.72,.42,.15,.15,2.26,trim)
     for(let k=0;k<9;k++)block(x,l+.2+k*.17,.45,.044,.05,.92,trim)
     block(x,l+.86,1.36,.12,1.68,.09,wood)
    }
    block(door,l+.8,2.65,2.66,1.89,.19,roof)
   }
   function garden(x,v,r){
    const [a,,z]=p(x,v,0),y=ground(a,z)-Y
    for(let n=0;n<3;n++){
     const u=x+(n-1)*r*.44,t=v+Math.sin(n*4)*r*.3
     for(let k=0;k<7;k++){
      const edge=j=>p(u+Math.cos(j*2*Math.PI/7)*r*.62,t+Math.sin(j*2*Math.PI/7)*r*.61,y+r*.46)
      tri(edge(k),edge(k+1),p(u,t,y+r*(1.05+.12*n)),k%2?'#73884d':'#657842',true)
      tri(edge(k),edge(k+1),p(u,t,y), '#415736',true)
     }
    }
   }
   for(let k=0;k<8;k++)garden(flat?-1.95:1+k*.87,flat?l+1+k*1.28:l+2.35,flat?1.17:.63)
   for(let k=0;k<7;k++){
    const x=flat?w+.05:.1,v=flat?l+k*1.35:1+k*2
    const [a,,z]=p(x,v,0),y=ground(a,z)-Y
    block(x,v,y,.09,flat?1.35:2,1.63,wood)
    block(x,v,y,.14,.14,1.76,'#664737')
   }
  }
  replaceDefault(cell,h,{id:'parker-'+id,height:H,draw,blockedAt})
 }
}
