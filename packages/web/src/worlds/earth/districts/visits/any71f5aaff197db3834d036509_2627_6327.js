import {installed,replaceDefault} from '../outline.js'

// Ellsworth looking east, March 2025. OSM corners NW, SW, NE, SE.
// Side/rear glazing, floor elevations and garage depth inferred.
const lots=[
 [819915016,[[5711,6599],[4937,6438],[5947,4792],[5173,4630]]],
 [819915120,[[2141,5965],[1241,5793],[2569,2375],[1669,2203]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,points] of lots){
  const anchors=points.map(([a,b])=>frame.position(37.863+a/1e7,-122.262-b/1e7))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue
   const corners=anchors.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<1))
   if(corners.every(Boolean))matches.push({cell,h,corners})
  }
  if(matches.length!==1)continue
  const [{cell,h,corners:[[X,Z],[B,C],[E,F]]}]=matches
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
   h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
   h.entryId||h.entry||h.doors?.length||h.physicsDoors?.length||h.arrival||h.reconstruction||
   ![undefined,null,4].includes(h.detailTier)||![undefined,null,4].includes(h.coverageTier))continue
  const W=Math.hypot(B-X,C-Z),D=Math.hypot(E-X,F-Z),c=(B-X)/W,s=(C-Z)/W
  const apt=way===819915120,height=apt?11.1:7.35,door=W*(apt?.58:.66)
  const world=(x,d)=>[X+c*x+s*d,Z+s*x-c*d]
  const garage=apt?W*.35:0
  function blockedAt(u,v){
   const x=(u-X)*c+(v-Z)*s,d=(u-X)*s-(v-Z)*c
   if(d<0){
    if(apt&&d>-4&&[.14,garage+.12,door+.86].some(t=>Math.abs(x-t)<.1))return true
    if(!apt&&d>-3.75&&d<-.9&&x>-.14&&x<3.9)return true
    if(!apt&&d>-1.15&&Math.abs(Math.abs(x-door)-1.12)<.26)return true
   }
   if(d<-.15||d>D+.15||x<-.15||x>W+.15)return false
   return x<.13||x>W-.13||d>D-.13||
    (d<.14&&Math.abs(x-door)>.73&&!(apt&&x>.28&&x<garage))
  }
  function draw(b,{box,glassSheet,tri,ground}){
   const base=b.base??ground(X,Z),H=(b.eave??base+height)-base
   const wall=apt?'#dfdfda':'#eee4d3',iron='#393638',trim=apt?'#f1ede4':'#473b39'
   const slate='#505b68',wood='#ad7952',cement='#bfb6a6'
   const point=(x,y,d)=>{const [u,v]=world(x,d);return [u,base+y,v]}
   function put(x,y,d,w,h,l,color){
    if(w>0&&h>0&&l>0)box(...point(x,y,d),w,h,l,-Math.atan2(s,c),color)
   }
   // Each opening removes the entire wall thickness.
   function face(side,pos,length,holes,bottom,top){
    const strip=(x,y,w,h,t,col)=>side?put(pos,y,x,t,h,w,col):put(x,y,pos,w,h,t,col)
    let edge=0
    for(const [mid,width,low,high,open] of holes){
     const a=mid-width/2,r=a+width
     strip((a+edge)/2,(top+bottom)/2,a-edge,top-bottom,.2,wall)
     strip(mid,(low+bottom)/2,width,low-bottom,.2,wall)
     strip(mid,(high+top)/2,width,top-high,.2,wall)
     edge=r
     if(open)continue
     const pane=x=>side?point(pos,low,x):point(x,low,pos)
     glassSheet(pane(a),pane(r),high-low)
     for(const x of [a,r,...(width>1.25?[mid]:[])])strip(x,(low+high)/2,.065,high-low,.245,trim)
     for(const y of [low,high])strip(mid,y,width+.09,.075,.26,trim)
    }
    strip((edge+length)/2,(top+bottom)/2,length-edge,top-bottom,.2,wall)
   }
   const front=apt
    ? [[(.28+garage)/2,garage-.28,0,2.4,true],[door,1.46,0,2.4,true]]
    : [[W*.17,1.83,1.48,3.03],[door-1.93,.48,2.12,2.82],
       [door,1.46,0,3,true],[door+1.93,.48,2.12,2.82]]
   const levels=apt?[0,2.55,5.44,8.33,H]:[0,4,H]
   for(let n=0;n<levels.length-1;n++){
    const y=levels[n],top=levels[n+1],lo=y+.63,hi=top-.73
    const bays=(count,length,w)=>Array.from({length:count},(_,k)=>[(k+.5)*length/count,w,lo,hi])
    face(false,0,W,n?(apt?[.315,.901]:[.39,.68]).map(t=>[W*t,apt?.66:1.32,lo,hi]):front,y,top)
    face(false,D,W,bays(3,W,1.34),y,top)
    for(const x of [0,W])face(true,x,D,bays(apt?8:4,D,1.46),y,top)
    if(n)put(W/2,y,D/2,W-.2,.13,D-.2,'#a38e79')
   }
   put(W/2,-.065,D/2,W,.13,D,cement)
   put(W/2,H,D/2,W+.55,.22,D+.55,wall)
   if(!apt){
    const [a,b1,c1,d]=[[-.52,-.52],[W+.52,-.52],[W+.52,D+.52],[-.52,D+.52]].map(([x,z])=>point(x,H+.12,z))
    const p=point(W/2,H+2.12,W/2),q=point(W/2,H+2.12,D-W/2)
    for(const [u,v,w] of [[a,b1,p],[b1,c1,q],[b1,q,p],[c1,d,q],[d,a,p],[d,p,q]]){
     tri(u,v,w,'#766e66')
     tri(w,v,u,'#766e66')
    }
    put(W/2,3.91,-.54,W+.3,.14,1.25,wall)
    for(const x of [door-1.12,door+1.12])put(x,2,-.6,.5,3.84,1.1,wall)
    for(let k=0;k<6;k++){
     const y=(6-k)*.155,z=-1.24-k*.3
     put(door,y/2,z,1.94,y,.31,'#8a4541')
     for(const x of [door-.94,door+.94]){
      put(x,y+.44,z,.04,.88,.04,iron)
      put(x,y+.88,z,.055,.06,.34,iron)
     }
    }
    put(door,.46,-.55,1.86,.92,1.1,'#804841')
    // Recess the jambs behind the porch and return steps down to the interior.
    for(const x of [door-.78,door+.78])put(x,1.94,.13,.1,2.08,.26,trim)
    put(door,2.98,.13,1.66,.1,.26,trim)
    for(let k=0;k<6;k++)put(door,(6-k)*.0775,.15+k*.3,1.46,(6-k)*.155,.3,wood)
    put(door,.02,-3.64,1.94,.04,1.64,cement)
    put(W-1.05,.018,-2.1,2.02,.036,3.96,'#778754')
    for(let k=0;k<19;k++)put(W+.19,.86,.16+k*.19,.09,1.72,.18,'#866d54')
    for(let k=0;k<5;k++){
     put(1.87,.09+k*.165,-3.7,4,.155,.07,wood)
     for(const x of [-.1,3.84])put(x,.09+k*.165,-2.32,.07,.155,2.8,wood)
    }
    put(1.87,.35,-2.32,3.85,.7,2.6,'#634e38')
   }else{
    for(const x of [.405,.97])put(W*x,H/2,-.19,.52,H,.24,'#87624e')
    for(const x of [.315,.901]){
     for(const dx of [-.44,.44])put(W*x+dx,(H+2.55)/2,-.12,.17,H-2.55,.08,slate)
    }
    put(W*.19,2.49,-.2,garage,.1,.46,slate)
    for(const x of [.14,garage+.12,door+.86]){
     for(let k=0;k<8;k++){
      const y=1.16-k*.095
      put(x,y/2,-.25-k*.5,.18,y,.5,slate)
     }
    }
    // Follow grade at the sidewalk. Only the visible apron is documented.
    const mid=(garage+.28)/2
    const grade=ground(...world(mid,-4))-base
    for(let k=0;k<16;k++){
     const f=(k+.5)/16
     put(mid,grade*f-.035,-4*f,garage-.28,.11,.255,cement)
    }
    for(const x of [garage+.12,door+.86]){
     for(let k=0;k<8;k++)put(x,1.22-k*.095,-.25-k*.5,.075,.075,.52,iron)
    }
    // The iron gate is swung in, keeping the pedestrian opening clear.
    const hinge=door-.72
    for(let k=0;k<12;k++)put(hinge,1.2,.12+k*.12,.035,2.4,.035,iron)
    for(const y of [.12,2.38])put(hinge,y,.8,.055,.05,1.45,iron)
    put(door,.025,-2,1.48,.05,4,cement)
    put(W-.94,.085,-1.21,1.78,.17,2.18,'#737c4d')
    for(let k=0;k<5;k++){
     const x=W-1.65+k*.32
     for(let n=0;n<7;n++){
      const t=2*Math.PI*n/7
      const a=point(x,.17,-1.4),b=point(x+.21*Math.cos(t),.47+.09*(n%3),-1.4+.22*Math.sin(t))
      const e=point(x+.09,.19,-1.32)
      tri(a,b,e,n%2?'#637348':'#83965e')
      tri(e,b,a,n%2?'#637348':'#83965e')
     }
    }
    for(let k=0;k<9;k++){
     const y=.15*(9-k)
     put(W+.76,y/2,k*.3,1.32,y,.31,cement)
     put(W+1.4,y+.44,k*.3,.045,.88,.045,iron)
    }
   }
  }
  replaceDefault(cell,h,{id:'ellsworth/'+way,height,draw,blockedAt})
 }
}
