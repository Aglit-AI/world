// Walnut St. OSM 309370992 and 309371010. Google aerial at 37.87808,-122.26836
// and July 2025 street panorama facing west. Heights, rear openings,
// porch details, grades and planting species inferred. No commercial signs.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const [id,lat,lon,width,length] of [
  ['309370992',37.87805825,-122.26810725,14.2,21.4],
  ['309371010',37.87821385,-122.2681261,9.2,28.1]
 ]){
  const cottage=id==='309371010'
  const [X,Z]=frame.position(lat,lon)
  const yaw=Math.atan(.078),a=Math.cos(yaw),b=Math.sin(yaw)
  // s runs north, d runs west from the front wall.
  const local=([x,z])=>[(X-x)*b+(Z-z)*a,(X-x)*a-(Z-z)*b]
  const world=(s,d)=>[X-b*s-a*d,Z-a*s+b*d]
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const p=h.rim[0].map(local),s=p.map(v=>v[0]),d=p.map(v=>v[1])
   if(Math.abs(Math.min(...s)+width/2)<1.6&&Math.abs(Math.max(...s)-width/2)<1.6&&
      Math.abs(Math.min(...d))<1.5&&Math.abs(Math.max(...d)-length)<2.3)hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
    h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
    h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
    h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
    (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const r=width/2,L=length,height=cottage?10.4:12.1,door=cottage?1.9:2.9
  const drive=-r+4.6
  function blockedAt(x,z){
   const [s,d]=local([x,z])
   if(cottage&&d<0){
    if(Math.abs(d+5.85)<.12&&s>=-r&&s<door-1.16)return true
    if(d>-5.7&&Math.abs(Math.abs(s-door)-1.12)<.09)return true
   }
   if(Math.abs(s)>r+.12||d<-.12||d>L+.12)return false
   if(!cottage&&s<drive-.12&&s>-r+.12)return false
   if(Math.abs(s)>r-.12||d>L-.12)return true
   if(!cottage&&Math.abs(s-drive)<.12)return true
   return d<.12&&Math.abs(s-door)>.82
  }
  function draw(B,{box,tri,T,parent,ground,glassSheet}){
   const wall=cottage?'#c6d6ae':'#4da9b5',cream='#f2eee0',roof='#545462'
   const H=cottage?7.8:height
   function slab(s,d,y,w,t,h,c){
    const [x,z]=world(s,d)
    box(x,B.base+y+h/2,z,t,h,w,yaw,c)
   }
   const low=cottage?-r:drive
   for(const [l,u] of [[low,door-.9],[door+.9,r]])slab((l+u)/2,0,-.55,u-l,.18,3.15,wall)
   slab(0,L,2.6,width,.2,H-2.6,wall)
   slab((low+r)/2,L,-.55,r-low,.2,3.15,wall)
   slab((low+r)/2,L/2,-.15,r-low,L,.15,cream)
   if(!cottage)slab(drive,L/2,-.55,.18,L,3.15,wall)
   function pane(s,d,u,v,y,h){
    const [x,z]=world(s,d),[X,Z]=world(u,v)
    glassSheet([x,B.base+y,z],[X,B.base+y,Z],h)
   }
   for(const k of [-1,1]){
    slab(door+k*.9,.32,0,.12,.8,2.6,cream)
    const mid=door+k*.74
    pane(mid-.11,.64,mid+.11,.64,.06,2.43)
    for(const y of [0,2.49])slab(mid,.64,y,.22,.09,.06,cream)
    slab(door+k*.625,.64,0,.035,.08,2.55,cream)
   }
   // Run along the facade or along the side. Positive depth faces indoors.
   function course(side,left,right,bottom,top,y,h,bays){
    function block(l,u,b,t,color=wall,depth=0,thick=.2){
     if(u<=l||t<=b)return
     const mid=(l+u)/2
     if(side)slab(side*(r-depth),mid,b,thick,u-l,t-b,color)
     else slab(mid,depth,b,u-l,thick,t-b,color)
     if(cottage&&!side&&color===wall){
      for(let j=Math.ceil(b/.19);j*.19+.02<t;j++)
       slab(mid,-.106,j*.19,u-l,.035,.02,'#97ae8c')
     }
    }
    block(left,right,bottom,y)
    block(left,right,y+h,top)
    let last=left
    for(const [s,w] of bays){
     const l=s-w/2,u=s+w/2
     block(last,l,y,y+h)
     last=u
     for(const a of [l,u-.07])block(a,a+.07,y,y+h,cream,0,.13)
     for(const a of [y,y+h-.08])block(l+.07,u-.07,a,a+.08,cream,0,.13)
     block(s-.026,s+.026,y+.08,y+h-.08,cream,-.035,.075)
     block(l,u,y-.065,y,cream,-.14,.11)
     if(side)pane(side*(r-.026),l+.07,side*(r-.026),u-.07,y+.08,h-.16)
     else pane(l+.07,.026,u-.07,.026,y+.08,h-.16)
    }
    block(last,right,y,y+h)
   }
   function rail(s,d,y,w){
    slab(s,d,y+.95,w,.08,.08,cream)
    for(let n=0;n<=Math.ceil(w/.21);n++)slab(s-w/2+w*n/Math.ceil(w/.21),d,y,.035,.04,.98,cream)
   }
   const sides=[]
   for(let d=2;d<L-1;d+=4.1)sides.push([d,1.55])
   for(const k of [-1,1])slab(k*r,L/2,-.55,.2,L,3.15,wall)
   const floors=cottage?2:3
   for(let n=0;n<floors;n++){
    const y=3.05+n*3,bottom=2.6+n*3,top=n===floors-1?H:bottom+3
    slab(0,L/2,bottom-.05,width,L,.15,cream)
    for(const k of [-1,1])course(k,0,L,bottom,top,y,1.7,sides)
    const bays=cottage?[[-3.4,1],[-2.1,1],[-.8,1],...(n?[[door,1.5]]:[]),[3.65,1]]:
     [-5.4,-3.8,-2.2,-.6,2.1,3.75].map(s=>[s,1.55])
    course(0,-r,r,bottom,top,y,1.95,bays)
    if(!cottage)for(const [s,w,t] of [[2.93,3.4,.53],[-3,6.5,1.25]]){
     slab(s,-t/2,y-.35,w,t,.15,cream)
     rail(s,-t,y-.2,w)
    }
   }
   if(cottage){
    slab(0,L/2,H-.12,width,L,.12,cream)
    slab(door,-.18,2.7,1.42,.15,2.2,'#628371')
    const end=door-1.2
    for(let n=0;n<5;n++){
     const s=-r+(end+r)*n/4
     const g=ground(...world(s,-5.85))-B.base
     slab(s,-5.85,g-.1,.1,.12,1.08,'#703c30')
     if(n<4)for(let k=0;k<4;k++)
      slab(s+(end+r)/8,-5.91,g+.08+k*.22,(end+r)/4,.07,.18,'#995341')
    }
    slab(door,-1,2.55,2.5,2,.16,cream)
    for(let n=0;n<15;n++){
     slab(door,-2.14-n*.26,2.53-n*.18,2.24,.28,.18,'#a65c61')
     for(const k of [-1,1]){
      slab(door+k*1.12,-2.14-n*.26,2.7-n*.18,.07,.07,1,cream)
      slab(door+k*1.12,-2.14-n*.26,3.64-n*.18,.115,.29,.11,'#668877')
     }
    }
    const p=(s,d,y)=>{const [x,z]=world(s,d);return [x,B.base+y,z]}
    const A=p(-r-.3,-.4,H),C=p(r+.3,-.4,H),D=p(r+.3,L-9,H),E=p(-r-.3,L-9,H)
    const F=p(0,4,height),G=p(0,L-13,height)
    for(const face of [[A,C,F],[C,D,F],[D,G,F],[D,E,G],[E,A,G],[A,F,G]])tri(...face,roof,true)
    slab(0,L-4.5,H-.12,width+.32,9.05,.18,'#e6dfcf')
   }else{
    slab(0,L/2,H-.2,width,L,.21,'#dfdfda')
    for(const d of [0,L])slab(0,d,H,width,.22,.32,cream)
    for(const s of [-r,r])slab(s,L/2,H,.22,L,.32,cream)
    slab(4,5,H,2.6,3,1.1,'#c2bfba')
   }
   // Follow the terrain along each short strip of paving.
   function pave(s,w,len){
    for(let n=0;n<12;n++){
     const d=-(n+.5)*len/12
     slab(s,d,ground(...world(s,d))-B.base-.09,w,len/12+.015,.12,'#bdb4a6')
    }
   }
   pave(door,1.84,6.3)
   if(!cottage)pave(-r+2.3,4.4,6.3)
   const geo=new T.IcosahedronGeometry(1,1)
   const greens=['#486735','#688344','#365637'].map(color=>new T.MeshLambertMaterial({color}))
   for(const s of cottage?[-3,-1]:[-1,.3,5.3,6.4]){
    const [x,z]=world(s,-2)
    const y=ground(x,z)
    for(let n=0;n<7;n++){
     const m=new T.Mesh(geo,greens[n%3])
     m.scale.set(.63,.48,.64)
     m.position.set(x+.54*Math.cos(n),y+.31+.28*(n%3),z+.51*Math.sin(n))
     parent.add(m)
    }
   }
  }
  replaceDefault(cell,h,{id,height,draw,blockedAt})
 }
}
