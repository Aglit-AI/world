// Spruce Street, west-facing Google Street View March 2025 from 1523.
// OSM outlines. Inferred rear bays, roof depths, grade and obscured stair.
import {installed,replaceDefault} from '../outline.js'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const [id,lat,lon,r,L] of [
  ['826280255',37.8798792,-122.2660422,3.45,20.1],
  ['826280299',37.879716,-122.266001,4.8,17.2]
 ]){
  const house=id==='826280255',yaw=.161,a=Math.cos(yaw),b=Math.sin(yaw)
  const [X,Z]=frame.position(lat,lon)
  const local=([x,z])=>[(X-x)*b+(Z-z)*a,(X-x)*a-(Z-z)*b]
  const world=(s,d)=>[X-b*s-a*d,Z-a*s+b*d]
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const p=h.rim[0].map(local),s=p.map(v=>v[0]),d=p.map(v=>v[1])
   if(Math.abs(Math.min(...s)+r)<1.3&&Math.abs(Math.max(...s)-(house?r:9.5))<1.4&&
    Math.abs(Math.min(...d))<1.3&&Math.abs(Math.max(...d)-L)<1.8)hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
   h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
   h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
   h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
   (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const H=house?6.8:5.95,height=H+1.45,door=house?.65:3.94
  // North and west axes. The southern garage wing stops short of the rear.
  const spans=house?[[-r,r,0,L]]:[[-r,r,0,7.3],[4.8,9.5,3.85,7.3],[-.4,9.5,7.3,10.4],[3.5,9.5,10.4,16.8]]
  const sides=house?[[-r,0,L,-1],[r,0,L,1]]:
   [[-r,0,7.3,-1],[r,0,3.85,1],[9.5,3.85,16.8,1],[3.5,10.4,16.8,-1],[-.4,7.3,10.4,-1]]
  const ends=house?[[-r,r,L]]:[[r,9.5,3.85],[-r,-.4,7.3],[-.4,3.5,10.4],[3.5,9.5,16.8]]
  function blockedAt(x,z){
   const [s,d]=local([x,z])
   if(Math.abs(d)<.13&&Math.abs(s-door)<.62)return false
   if(house&&Math.abs(d+1.95)<.13&&Math.abs(s-door)>.85&&Math.abs(s)<r)return true
   return (Math.abs(d)<.11&&Math.abs(s)<=r)||
    sides.some(([v,f,t])=>Math.abs(s-v)<.11&&d>=f-.1&&d<=t+.1)||
    ends.some(([l,u,v])=>Math.abs(d-v)<.11&&s>=l-.1&&s<=u+.1)
  }
  function draw(B,{box,tri,glassSheet,ground,T,parent}){
   // Short segments follow the slope. Keep the sidewalk clear.
   const grade=(s,d)=>ground(...world(s,d))-B.base
   for(let n=0;n<10;n++){
    const d=house?-3.35-n*.27:-.2-n*.37,s=house?door:-.77
    slab(s,d,grade(s,d)-.06,house?1.65:7.95,house?.28:.38,.09,'#bbb4a8')
    if(house){
     slab(-1.9,d,grade(-1.9,d)-.05,3.22,.28,.08,'#92654b')
     slab(2.53,d,grade(2.53,d)-.05,1.94,.28,.08,'#996d52')
    }else{
     if(n===0)for(const side of [-1,1]){
      const post=door+side*.63
      for(let step=0;step<14;step++){
       const depth=-.12-step*.24,top=2.62-.18*step
       slab(post,depth,top,.065,.065,.91,'#704936')
       slab(post,depth,top+.88,.095,.26,.09,'#664434')
      }
     }
    }
   }
   const foliage=new T.IcosahedronGeometry(1,1)
   const greens=['#536a39','#819157','#647943'].map(color=>new T.MeshLambertMaterial({color}))
   function bush(s,d,size){
    const [x,z]=world(s,d),y=ground(x,z)
    for(let n=0;n<7;n++){
     const m=new T.Mesh(foliage,greens[n%3]),q=n*2.4
     m.scale.set(.47*size,.38*size,.41*size)
     m.position.set(x+.35*size*Math.cos(q),y+size*(.31+.12*(n%3)),z+.37*size*Math.sin(q))
     parent.add(m)
    }
   }
   if(house){
    for(const s of [-2.9,-1.7,-.85,2.1,3])bush(s,-4.2+.47*Math.sin(s*3),.71+.22*Math.cos(s*2))
    for(const s of [-2.25,-1.1,2.63])bush(s,-5.45,.48)
   }else{
    for(const s of [-4.71,-2.1,.55])slab(s,-.47,grade(s,-.47),.38,.69,1.93,'#506034')
    for(const s of [5.15,6.4,7.7])bush(s,-2.65,1)
    for(let n=0;n<15;n++)slab(8.53,-3.2+n*.28,grade(8.53,-3.2+n*.28),.1,.265,1.16,'#ad9677')
   }
   const wall=house?'#eeeade':'#c97e65',trim=house?'#39383b':'#f4e6ce'
   function slab(s,d,y,w,t,h,c){
    const [x,z]=world(s,d)
    box(x,B.base+y+h/2,z,t,h,w,yaw,c)
   }
   // Cut the full wall depth at each opening. Along-wall coordinates
   // increase northward on the front and westward on the returns.
   function elevation(start,end,side,at,openings,low=-.55,high=H){
    function strip(lo,hi,bottom,top){
     if(hi<=lo||top<=bottom)return
     const m=(lo+hi)/2
     if(side)slab(at,m,bottom,.17,hi-lo,top-bottom,wall)
     else slab(m,at,bottom,hi-lo,.18,top-bottom,wall)
    }
    let cursor=start
    for(const [center,bottom,top,isDoor] of openings.sort((a,b)=>a[0]-b[0])){
     const half=isDoor?.62:.68,left=center-half,right=center+half
     strip(cursor,left,low,high)
     strip(left,right,low,bottom)
     strip(left,right,top,high)
     cursor=right
     if(isDoor)continue
     const frame=(q,y,w,h,color='#f7eedc')=>side?
      slab(at+side*.035,center+q,y,.115,w,h,color):
      slab(center+q,at-.035,y,w,.115,h,color)
     const edge=q=>{
      const [x,z]=side?world(at-side*.025,center+q):world(center+q,at+.025)
      return [x,B.base+bottom+.085,z]
     }
     glassSheet(edge(-.6),edge(.6),top-bottom-.17)
     for(const k of [-1,1]){
      frame(k*.64,bottom,.08,top-bottom)
      if(house&&!side)slab(center+k*.87,at-.13,bottom,.36,.065,top-bottom,trim)
     }
     frame(0,bottom,1.2,.085)
     frame(0,top-.085,1.2,.085)
     frame(0,(bottom+top)/2-.025,1.2,.05)
     frame(0,bottom+.085,.04,top-bottom-.17)
    }
    strip(cursor,end,low,high)
   }
   for(const [s,f,t,k] of sides){
    for(const [sill,low,high] of [[1,-.55,3.3],[4,3.3,H]]){
     const bays=[]
     for(let d=f+2;d<t-1;d+=3.5)bays.push([d,sill,sill+1.62])
     elevation(f,t,k,s,bays,low,high)
    }
   }
   for(const [l,u,d] of ends)slab((l+u)/2,d,-.55,u-l,.17,H+.55,wall)
   for(const [l,u,f,t] of spans){
    const m=(l+u)/2,w=u-l
    slab(m,(f+t)/2,-.14,w,t-f,.14,'#9f876c')
    if(!f){
     const landing=house?.5:2.62
     // Stack separate horizontal bands where the upper pair crosses the entry.
     const bays=house?[[-1.65,1.15,2.77],[door,landing,landing+2.18,true]]:
      [[-3.42,3.55,5.17],[-.77,3.55,5.17],[1.88,3.55,5.17],[door,landing,landing+2.18,true]]
     if(house){
      elevation(l,u,0,0,bays,-.55,3.6)
      elevation(l,u,0,0,[[-1.55,4.25,5.87],[1.55,4.25,5.87]],3.6,H)
     }else elevation(l,u,0,0,bays)
     slab(door,.37,landing-.13,1.24,.85,.13,'#a49a87')
     for(const k of [-1,1])slab(door+k*.64,.35,landing,.09,.72,2.18,trim)
     slab(door+.41,.68,landing,.4,.09,2.14,'#784833')
    }
    slab(m,(f+t)/2,H-.17,w+.68,t-f+.65,.19,trim)
    const p=(s,d,y)=>{const [x,z]=world(s,d);return [x,B.base+y,z]}
    const A=p(l-.34,f-.32,H),C=p(u+.34,f-.32,H),D=p(u+.34,t+.32,H),E=p(l-.34,t+.32,H)
    const depth=Math.min(w*.44,(t-f)*.46),F=p(m,f+depth,height),G=p(m,t-depth,height)
    for(const face of [[A,C,F],[C,D,F],[D,G,F],[D,E,G],[E,A,G],[A,F,G]])tri(...face,house?'#635e57':'#966e59',true)
   }
   if(house){
    slab(0,-1,3.23,7.5,2.58,.24,trim)
    slab(0,-1,.28,6.9,2,.22,'#aaa495')
    for(const s of [-3.22,-.28,1.58,3.22])slab(s,-1.95,.5,.19,.2,2.75,trim)
    for(const [s,w] of [[-1.85,3],[2.43,1.76]])slab(s,-1.95,.5,w,.2,.74,wall)
    for(let n=0;n<4;n++)slab(door,-2.15-n*.31,0,1.66,.32,.5-n*.125,'#b0a99f')
    slab(0,1.25,H,1.7,1.4,.87,wall)
    slab(0,.52,H+.12,1.32,.1,.59,trim)
    slab(0,1.25,H+.85,2,1.75,.15,trim)
   }else{
    for(const s of [-3.42,-.77,1.88]){
     slab(s,-.13,0,2.46,.09,2.52,'#e6e1d7')
     for(let n=1;n<5;n++)slab(s,-.19,n*.5,2.4,.03,.025,'#aaa699')
    }
    for(let n=0;n<14;n++)slab(3.94,-.24*n,0,1.17,.25,2.62-.18*n,'#825441')
   }
  }
  replaceDefault(cell,h,{id,height,draw,blockedAt})
 }
}
