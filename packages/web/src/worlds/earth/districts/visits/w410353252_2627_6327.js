// EFTO-4255. OSM contributors, durantBuildings.js. Esri World Imagery,
// Google Street View RpWQkAM5vBOpwaXgD-yeEQ (March 2025).
// Heights, arcade depth, roof pitch and non-street openings inferred.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

const cream='#deb679', brick='#a45741', stone='#74665b', iron='#302f33'
const glass='#334454', ivory='#e8dcc2', slate='#565055'
const sites=[
 [410353252,3,[[8907,14160],[5551,14863],[5238,12465],[8594,11762]]],
 [431330578,0,[[8845,14244],[9110,16403],[7395,16806],[7427,17087],[6453,17248],[6157,14993],[6665,14901],[6654,14754],[7332,14633],[7374,14834],[8073,14687],[8051,14432]]]
]
function edge([x,z],[u,v]){
 const L=Math.hypot(u-x,v-z),c=(u-x)/L,s=(v-z)/L
 return {L,yaw:-Math.atan2(s,c),at:(t,d)=>[x+c*t-s*d,z+s*t+c*d],
   local:(X,Z)=>[(X-x)*c+(Z-z)*s,(Z-z)*c-(X-x)*s]}
}
const edges=r=>r.map((p,i)=>edge(p,r[(i+1)%r.length]))
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,front,coords] of sites){
  const pts=coords.map(([a,b])=>frame.position(37.867+a/1e7,-122.259+b/1e7))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pts.length)continue
   const ring=pts.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(x-a,z-b)<.65))
   if(ring.every(Boolean)&&new Set(ring).size===pts.length)matches.push({cell,h,ring})
  }
  if(matches.length!==1)continue
  const {cell,h,ring}=matches[0]
  if(preserved(h)||h.authored||h.campusArt||h.part||h.planOnly||h.model||h.profile||h.draw||
    h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
    h.entryId||h.hidden||h.lift||h.tiered||h.plan||h.owner||h.reserved||h.claimed||
    h.mappedEntry||h.doors?.length||h.entry||h.arrivalDoor||h.anchor||h.fittings?.length||
    h.styleInfo?.spec||![4,null,undefined].includes(h.detailTier)||![4,null,undefined].includes(h.coverageTier))continue
  const apt=front===3, wall=edges(ring), face=wall[front], count=apt?7:6
  const W=face.L/count, shop=apt?4.65:4.3, H=shop+(apt?13.2:3.2)
  const door=k=>apt?[1,3,5].includes(k):[1,4].includes(k)
  const depth=apt?.59:.36
  function blockedAt(x,z){
   return wall.some((e,n)=>{
    const [t,d]=e.local(x,z)
    if(t<-.08||t>e.L+.08)return false
    if(n!==front)return Math.abs(d)<.13
    const k=Math.floor(t/W),a=Math.abs(t-(k+.5)*W)
    if(door(k)&&a<.87)return false
    return d>=-.16&&d<=depth+.11
   })
  }
  function draw(b,{T,box,tri}){
   const Y=b.base
   function block(e,t,d,y,w,l,h,col){
    const [x,z]=e.at(t,d)
    box(x,Y+y,z,w,h,l,e.yaw,col,col===glass?'pane':undefined)
   }
   function point([x,z],y){return [x,Y+y,z]}
   function deck(r,y,col){
    const poly=r.map(([x,z])=>new T.Vector2(x,z))
    for(const [a,c,d] of T.ShapeUtils.triangulateShape(poly,[]))
     tri(point(r[a],y),point(r[d],y),point(r[c],y),col)
   }
   function pane(e,t,d,y,w,h,trim){
    block(e,t,d,y,w,.09,h,glass)
    for(const f of [-.5,0,.5])block(e,t+f*w,d-.06,y,.065,.07,h,trim)
    for(const f of [-.5,.16,.5])block(e,t,d-.06,y+f*h,w,.08,.073,trim)
   }
   for(const [n,e] of wall.entries()){
    const L=e.L
    if(n!==front){
     block(e,L/2,.09,shop/2,L+.04,.18,shop,apt?stone:brick)
     continue
    }
    for(let k=0;k<count;k++){
     const t=(k+.5)*W, pier=apt?.39:.73, span=W-pier
     for(const f of [-1,1])
      block(e,t+f*(W/2-pier/4),depth/2,shop/2,pier/2,depth+.12,shop,apt?stone:brick)
     const head=apt?3.14:2.86
     if(!door(k)){
      block(e,t,depth,.24,span,.15,.48,apt?stone:brick)
      pane(e,t,depth,(head+.48)/2,span,head-.48,apt?iron:ivory)
     }else{
      for(const f of [-1,1])block(e,t+f*(span+1.74)/4,depth,head/2,(span-1.74)/2,.14,head,iron)
     }
     pane(e,t,depth,(head+shop)/2,span,shop-head,apt?iron:ivory)
     if(!apt){
      for(let q=0;q<20;q++){
       const u=(q+.5)/10-1
       const y=head+span*.5*Math.sqrt(1-u*u)
       block(e,t+u*span/2,.1,(shop+y)/2,span/20+.005,.32,shop-y,brick)
      }
     }else{
      block(e,t,-.09,3.14,span,.19,.19,iron)
      block(e,t,-.1,4.36,W,.4,.26,stone)
     }
    }
   }
   deck(b.rim[0],shop,'#77736c')
   const rect=(l,r,a,b)=>[[l,a],[r,a],[r,b],[l,b]].map(([t,d])=>face.at(t,d))
   const upper=apt?ring:rect(2.83,face.L-.45,4.2,22.6)
   const top=edges(upper)
   for(const [n,e] of top.entries()){
    const L=e.L, street=n===front, bays=street?(apt?7:3):Math.max(1,Math.round(L/3.7)),w=L/bays
    for(let k=0;k<bays;k++){
     const t=(k+.5)*w,tower=apt&&street&&(k===1||k===5)
     const d=tower?-.59:0, trim=apt?iron:ivory
     const levels=apt?4:1, step=(H-shop)/levels
     for(let f=0;f<levels;f++){
      const y=shop+step*(f+.5),pw=w*(tower?.61:apt?.44:.65),ph=apt?1.78:2
      const fill=(a,b,width,h)=>block(e,a,d+.11,b,width,.23,h,apt?cream:slate)
      for(const s of [-1,1]){
       fill(t+s*(w+pw)/4,y,(w-pw)/2+.01,step)
       fill(t,y+s*(step+ph)/4,pw,(step-ph)/2)
      }
      pane(e,t,d+.11,y,pw,ph,trim)
      block(e,t,d-.04,y-ph/2,pw+.14,.19,.1,apt?stone:ivory)
      if(tower){
       for(const s of [-1,1])block(e,t+s*(w/2-.07),-.23,y,.14,.75,step,cream)
       if(f<3)block(e,t,d-.03,y+step/2,pw,.1,step-ph-.17,'#565369')
      }
     }
     block(e,t,d,H-.06,w+.03,.39,.2,stone)
     if(apt)block(e,t,d,H-3.2,w,.27,.16,stone)
     if(tower){
      block(e,t,d+.34,H+.45,w,.81,.91,cream)
      block(e,t,d+.28,H+.93,w+.32,1.12,.17,stone)
      const v=(x,y)=>point(e.at(t+x,d-.22),H+y)
      tri(v(-w/2,1),v(w/2,1),v(0,1.55),cream)
      tri(v(0,1.55),v(w/2,1),v(-w/2,1),cream)
     }
    }
   }
   const inner=rect(apt?4.9:5,face.L-(apt?4.9:5),apt?4:8,apt?32.9:19)
   const outer=apt?[ring[3],...ring.slice(0,3)]:upper
   const ridge=H+(apt?1.27:1.65)
   deck(inner,ridge,'#958f84')
   for(let n=0;n<4;n++){
    const m=(n+1)%4,col=apt?['#ae5842','#b66147'][n%2]:['#65564a','#746354'][n%2]
    const a=point(outer[n],H),b=point(outer[m],H),c=point(inner[m],ridge),d=point(inner[n],ridge)
    tri(a,c,b,col);tri(a,d,c,col)
   }
  }
  replaceDefault(cell,h,{id:'southside/south-gate/'+way,height:H,draw,blockedAt})
 }
}
