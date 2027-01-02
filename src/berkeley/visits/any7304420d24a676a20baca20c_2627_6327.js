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
  function draw(b,{box,tri,ground,glassSheet}){
   const Y=b.base??ground(X,Z),wall=flat?'#e6dfd2':'#dfcebb',trim='#fff3da',roof='#50525a',wood='#956347'
   const p=(u,v,y)=>[X+c*u-s*v,Y+y,Z+s*u+c*v]
   function block(u,v,y,a,d,t,col){box(...p(u,v,y+t/2),a,t,d,yaw,col)}
   function face(a,b,c,d,col){tri(a,b,c,col,true);tri(a,c,d,col,true)}
   // Each cut is [centre, sill, clear width, height, optional open passage].
   function skin(side,plane,sign,start,end,base,top,cuts){
    const at=(u,y)=>side?p(plane-sign*.09,u,y):p(u,plane-sign*.09,y)
    function strip(u,y,a,t,col=wall,depth=.16,inset=.08){
     if(a<.0001||t<.0001)return
     const v=plane-sign*inset
     if(side)block(v,u,y,depth,a,t,col)
     else block(u,v,y,a,depth,t,col)
    }
    const levels=[base,top,...cuts.flatMap(([,y,,t])=>[y,y+t])].sort((a,b)=>a-b)
    cuts.sort(([a],[b])=>a-b)
    for(let i=1;i<levels.length;i++){
     const y=levels[i-1],t=levels[i]-y
     let left=start
     for(const [u,b,a,h] of cuts){
      if(y<b||y>=b+h)continue
      strip((left+u-a/2)/2,y,u-a/2-left,t)
      left=u+a/2
     }
     strip((left+end)/2,y,end-left,t)
    }
    for(const [u,y,a,t,open] of cuts){
     if(open)continue
     glassSheet(at(u-a/2,y),at(u+a/2,y),t)
     for(const x of [u-a/2,u+a/2])strip(x,y,.062,t,trim,.14,.04)
     strip(u,y+t-.025,a,.05,trim,.14,.04)
     strip(u,y-.04,a+.07,.09,wood,.24,.04)
     if(t>1.35)strip(u,y+t*.58,a,.044,trim,.07,.05)
    }
   }
   const sides=[],rear=[],front=[[door,0,1.26,2.3,true]]
   for(let k=0;k<6;k++){
    const v=(k+.6)*l/6
    sides.push([v,3.8,1.22,1.45])
    if(v<f-.8)sides.push([v,.9,1.12,1.18])
   }
   if(flat)sides.push([(f+l)/2,0,l-f,2.76,true])
   for(const x of [0,w])skin(true,x,x===0?-1:1,0,l,0,H,sides)
   for(let x=1.4;x<w-1;x+=2.45)for(const y of [1,3.85])rear.push([x,y,1.2,1.3])
   skin(false,0,-1,0,w,0,H,rear)
   block(m,f/2,-.12,w,f,.12,trim)
   block(m,l/2,2.76,w,l,.21,trim)
   for(const x of [door-.65,door+.65])block(x,f,.01,.1,.24,2.34,wood)
   block(door,f,2.3,1.45,.31,.14,wood)
   if(flat){
    skin(false,f,1,0,w,0,2.76,front)
    skin(false,l,1,0,w,2.97,H,Array.from({length:4},(_,k)=>[1.5+k*.89,3.88,.82,1.26]))
   }else{
    front.push([3.5,2.97,3.48,3,true],[7.23,3.24,1.26,1.83])
    for(const x of [1.2,4.5,7.3])front.push([x,.59,1.1,.95])
    skin(false,l,1,0,w,0,H,front)
    for(const x of [1.68,5.32])block(x,l+.58,2.97,.16,1.16,3,wall)
    block(3.5,l+.58,2.76,3.8,1.16,.21,trim)
    skin(false,l+1.16,1,1.6,5.4,2.97,5.97,[2.28,3.5,4.72].map(x=>[x,3.15,1,2.06]))
   }
   if(flat){
    block(m,l/2,H,w+.55,l+.64,.2,'#858587')
    block(m,l+.32,H-.12,w+.62,.15,.29,'#bf9071')
    for(const x of [.16,m,w-.16])block(x,l-.16,0,.22,.23,2.76,trim)
    for(let k=0;k<16;k++)block(-.66,l+.6-k*.28,k*.176,1.14,.3,.17,'#938775')
    for(const x of [-1.22,-.1]){
     for(let k=0;k<16;k+=2)block(x,l+.6-k*.28,k*.176,.05,.05,1,wood)
     for(let k=0;k<16;k++)block(x,l+.6-k*.28,k*.176+.94,.075,.32,.19,wood)
    }
    block(-.6,l-4.25,2.71,1.34,1.15,.19,wood)
    for(let k=0;k<9;k++)block(m,l+.62+k*1.26,ground(p(m,l+.62+k*1.26,0)[0],p(m,l+.62+k*1.26,0)[2])-Y,w,1.24,.038,k%2?'#bcafa0':'#c9bfb0')
   }else{
    const peak=H+4.36
    tri(p(0,0,H),p(w,0,H),p(m,0,peak),wall,true)
    const head=8.8,edge=m*(head-H)/(peak-H)
    skin(false,l,1,edge,w-edge,H,head,[m-.97,m,m+.97].map(x=>[x,7.2,.72,1.45]))
    for(const x of [edge,w-edge])tri(p(x<m?0:w,l,H),p(x,l,H),p(x,l,head),wall,true)
    tri(p(edge,l,head),p(w-edge,l,head),p(m,l,peak),wall,true)
    for(const x of [-.44,w+.44]){
     if(x>0)face(p(x,-.5,H-.29),p(x,l+.59,H-.29),p(m,l+.59,peak),p(m,-.5,peak),roof)
     else{
      // West dormer depths and spacing inferred from the street silhouette.
      const a=.42,b=3.55,h=u=>H-.29+(peak-H+.29)*(u-x)/(m-x)
      const panel=(u,v,i,j)=>face(p(u,i,h(u)),p(u,j,h(u)),p(v,j,h(v)),p(v,i,h(v)),roof)
      let start=-.5
      for(const z of [l-8.4,l-3.4]){
       const i=z-1.12,j=z+1.12
       panel(x,m,start,i)
       panel(x,a,i,j)
       panel(b,m,i,j)
       skin(true,a,-1,i,j,h(a),8.67,[[z-.41,7.26,.74,1.19],[z+.41,7.26,.74,1.19]])
       for(const v of [i,j])tri(p(a,v,h(a)),p(a,v,8.67),p(b,v,h(b)),wall,true)
       face(p(a-.2,i-.15,8.61),p(a-.2,j+.15,8.61),p(b,j+.15,h(b)),p(b,i-.15,h(b)),roof)
       block(a-.17,z,8.49,.14,2.55,.14,trim)
       start=j
      }
      panel(x,m,start,l+.59)
     }
     face(p(x,l+.6,H-.29),p(m,l+.6,peak),p(m,l+.6,peak-.24),p(x,l+.6,H-.53),trim)
     block(x,l/2,H-.51,.16,l+1,.22,trim)
    }
    for(const y of [2.61,5.97])block(3.5,l+.61,y,4.13,1.54,.19,trim)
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
    const x=flat?w+.05:-.34,v=flat?l+k*1.35:1+k*2
    const [a,,z]=p(x,v,0),y=ground(a,z)-Y
    block(x,v,y,.09,flat?1.35:2,1.63,wood)
    block(x,v,y,.14,.14,1.76,'#664737')
   }
  }
  replaceDefault(cell,h,{id:'parker-'+id,height:H,draw,blockedAt})
 }
}
