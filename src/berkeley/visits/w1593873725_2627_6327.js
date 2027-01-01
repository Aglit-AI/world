// EFTO-4256. Rings from durantBuildings (OSM contributors, ODbL).
// Studio KDA via SF YIMBY, 2538 Durant, Aug 2026. UC Housing ChanningBowditchExt1.
// Esri World Imagery, 37.86755 -122.25730. Rear bays, heights and landscaping inferred.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

const sites=[
 [1593873725,[5914,17460,6294,20637,9618,19999,9238,16822]],
 [109192946,[4705,12809,1685,13445,1976,15660,3681,15302,3819,16357,2188,16700,2440,18617,4198,18246,4278,18860,2924,19145,3199,21245,5741,20710]]
]
const metal='#787874', coal='#34373b', glass='#34536b', rust='#af583a',
  cream='#e7e4d5', cedar='#825f4b', slate='#494e50'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,points] of sites){
  const path=[]
  for(let k=0;k<points.length;k+=2)
   path.push(frame.position(37.867+points[k]/1e7,-122.259+points[k+1]/1e7))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==path.length)continue
   const ring=path.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(x-a,z-b)<.7))
   if(!ring.includes(undefined)&&new Set(ring).size===path.length)matches.push({cell,h,ring})
  }
  if(matches.length!==1)continue
  const [{cell,h,ring}]=matches
  if(preserved(h)||h.authored||h.campusArt||h.part||h.planOnly||h.plan||h.model||
    h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||
    h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.doors?.length||h.mappedEntry||
    h.arrivalDoor||h.fittings?.length||h.hidden||h.lift||h.tiered||h.claimed||h.owner||
    h.reserved||h.styleInfo?.spec||![h.detailTier,h.coverageTier].every(t=>t==null||t===4))continue
  const tower=way===1593873725, floors=tower?8:4, height=tower?26.45:12.6
  // Survey order runs counterclockwise in plan. Positive depth faces the street.
  const edges=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%ring.length],L=Math.hypot(a-x,b-z)
   const front=tower&&k===2, court=!tower&&(k===3||k===7)
   const n=front?6:court?(L<7?1:3):Math.max(1,Math.round(L/(tower?3.8:3.1)))
   const door=front?2:court?Math.floor(n/2):-1
   // Relative jamb positions, read from the north-facing elevation.
   const stops=front?[0,.13,.245,.46,.64,.84,1]:Array.from({length:n+1},(_,i)=>i/n)
   const bays=stops.slice(1).map((end,i)=>({t:L*(end+stops[i])/2,w:L*(end-stops[i])}))
   return {x,z,k,L,c:(a-x)/L,s:(b-z)/L,n,bays,front,court,door}
  })
  function blockedAt(x,z){
   return edges.some(e=>{
    const t=(x-e.x)*e.c+(z-e.z)*e.s,d=(z-e.z)*e.c-(x-e.x)*e.s
    if(t<-.08||t>e.L+.08||d< -1.16)return false
    const end=Math.min(t,e.L-t)
    if(e.court&&Math.abs(d-1.3)<.12&&Math.abs(end-.48)<.12)return true
    if(!tower&&[1,5,9].includes(e.k)&&Math.abs(d-.7)<.53&&Math.abs(end-1)<.86)return true
    if(d>.15)return false
    const entry=e.bays[e.door]
    if(!entry||Math.abs(t-entry.t)>entry.w/2)return d>=-.32
    const u=Math.abs(t-entry.t)
    return u>=1.04&&(d<-.83||u>entry.w/2-.22)
   })
  }
  function draw(b,{box,tri,T}){
   const base=b.base,H=b.eave-base
   const poly=b.rim[0].map(([x,z])=>new T.Vector2(x,z))
   const point=i=>[poly[i].x,b.eave,poly[i].y]
   for(const [a,m,n] of T.ShapeUtils.triangulateShape(poly,[]))
    tri(point(a),point(n),point(m),tower?'#bcb8ae':slate)
   for(const {x,z,k,L,c,s,n,bays,front,court,door} of edges){
    function put(t,d,y,W,D,Y,color){
     box(x+c*t-s*d,base+y,z+s*t+c*d,W,Y,D,-Math.atan2(s,c),color)
    }
    const trim=tower?coal:cream
    put(L/2,0,H+.12,L+.16,tower?.24:.82,.26,tower?metal:cream)
    for(let f=0;f<floors;f++){
     const low=f*H/floors,high=(f+1)*H/floors,span=high-low
     const lobby=!f&&(front||court)
     if(!tower&&(!court||f))put(L/2,.02,low+.12,L,.32,.24,coal)
     for(let q=0;q<n;q++){
      const {t,w}=bays[q], portal=q===door,feature=portal&&front&&f>=2
      const bay=front&&((q===0&&f>=1&&f<=2)||(q===1&&f>=3&&f<=5)||
       (q===3&&f>=2&&f<=4)||(q===4&&f<=2&&f)||(q===5&&f>=3&&f<=5))
      const skin=tower?(q===4&&front?coal:metal):f===3?'#415054':(q+f)%2?cedar:'#765444'
      if(portal&&!f){
       for(const side of [-1,1]){
        put(t+side*(w/2-.1),-.5,span/2,.2,1,span,skin)
        put(t+side*(w/2+1.05)/2,-.97,1.36,w/2-1.05,.1,2.72,glass)
        put(t+side*1.08,-.97,1.36,.08,.18,2.72,trim)
       }
       put(t,-.42,(span+2.72)/2,w,1.15,span-2.72,trim)
       put(t,.48,span-.24,w+.42,1.25,.14,cream)
       continue
      }
      const D=bay?.39:feature?.23:court&&portal?.62:0
      const W=lobby?w-.32:feature?w-.38:tower?w*.54:w*.69
      const sill=lobby?.15:feature?.06:.72,top=span-(lobby?.25:.39)
      const side=(w-W)/2
      for(const sign of [-1,1])put(t+sign*(w-side)/2,D-.12,low+span/2,side,.24,span,skin)
      put(t,D-.12,low+sill/2,W,.24,sill,bay?'#905d43':skin)
      put(t,D-.12,low+(span+top)/2,W,.24,span-top,skin)
      put(t,D-.13,low+(top+sill)/2,W,.06,top-sill,(f+q)%3?glass:'#45667a')
      for(const a of [-.5,0,.5])put(t+a*W,D,low+(top+sill)/2,.082,.15,top-sill,trim)
      for(const y of [sill,top,top-.72])put(t,D,low+y,W,.15,.084,trim)
      if(D)for(const sign of [-1,1])put(t+sign*(w/2-.07),D/2,low+span/2,.14,D+.15,span,bay?'#ac804c':skin)
      if(feature){
       put(t,.44,low+.36,w,.46,.72,coal)
       for(const sign of [-1,1])put(t+sign*W/4,D,low+(top+sill)/2,.08,.15,top-sill,trim)
      }
      if(court&&portal)put(t,.34,low,w+.22,1,.16,cream)
     }
    }
    if(front){
     const {t,w}=bays[door]
     for(const side of [-1,1])put(t+side*w/2,.52,H*.625+1.65,.36,1.38,H*.75+3.3,rust)
     for(const y of [H/4,H+3.2])put(t,.52,y,w,1.38,.34,rust)
     for(let a=0;a<=L;a+=1.05)put(a,-1,H+1.14,.065,2,.08,coal)
     for(let a=0;a<L;a+=4)put(a,0,H+.57,.09,.12,1.14,coal)
     put(L/2,0,H+1.14,L,.12,.12,coal)
    }
    if(!tower&&[1,5,9].includes(k)){
     for(const a of [1,L-1]){
      put(a,.7,.22,1.7,1.03,.44,'#867763')
      for(let m=-1;m<=1;m++)put(a+m*.47,.7,.6,.59,.75,.58-m*.09,m?'#486044':'#617552')
     }
    }
    if(court){
     const {t,w}=bays[door]
     // Cream guard and pickets on the bay above the pergola.
     for(const y of [3.42,4.26])put(t,.92,y,w+.16,.15,.13,cream)
     for(let a=-w/2;a<=w/2;a+=.24)put(t+a,.92,3.84,.105,.10,.86,cream)
     for(let a=.15;a<L;a+=.47)put(a,.76,3.18,.09,1.7,.13,cream)
     for(const a of [.48,L-.48])put(a,1.3,1.6,.21,.21,3.2,cream)
    }
   }
   if(!tower){
    // Three hips perpendicular to Channing, joined by the long north roof.
    function hip(k,depth){
     const {x,z,L,c,s}=edges[k],rise=Math.min(2.45,L*.17,depth*.18)
     const v=(u,d,y=0)=>[x+c*u+s*d,b.eave+.24+y,z+s*u-c*d]
     const p=[v(-.3,-.3),v(L+.3,-.3),v(L+.3,depth),v(-.3,depth)]
     const m=Math.min(L,depth)*.48,A=v(m,m,rise),B=v(L-m,m,rise),C=v(L-m,depth-m,rise),D=v(m,depth-m,rise)
     const r=[A,B,C,D]
     for(let i=0;i<4;i++){
      const j=(i+1)%4
      tri(p[i],p[j],r[j],slate);tri(p[i],r[j],r[i],slate)
     }
     tri(A,B,C,slate);tri(A,C,D,slate)
    }
    hip(11,10.8)
    for(const k of [1,5,9])hip(k,k===1?28:edges[k-1].L+5)
   }
  }
  const shell=replaceDefault(cell,h,{id:'southside/valiant-channing/'+way,height,draw,blockedAt})
  shell.levels=floors
  shell.pitched=!tower
  shell.shape=tower?'flat':'hipped'
 }
}
