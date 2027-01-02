// Spruce rear yards, OSM contributors. Esri aerial for massing. March 2025
// Street View shows separate front houses. Openings, colors, planting and heights inferred.
import {installed,replaceDefault} from '../outline.js'
const sites=[
 [826280254,[[7585,3332],[7743,3362],[7850,2468],[7237,2350],[7268,2091],[6448,1933],[6361,2653],[7000,2776],[6913,3506],[7550,3629]],4,5.15,'#c1a58b','#886350'],
 [826280298,[[6047,3056],[5448,3004],[5440,3166],[5088,3136],[5051,3818],[5397,3848],[5389,3987],[5993,4040]],0,4.65,'#b6b8ab','#60605b'],
 [1525540692,[[4432,3145],[4347,3851],[4700,3919],[4785,3213]],3,3.18,'#a49881','#7f8175']
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const [id,points,entry,height,wall,roof] of sites){
  const p=points.map(([a,b])=>frame.position(37.879+a/1e7,-122.266-b/1e7)),hits=[]
  const near=([x,z],r)=>r.some(([u,v])=>Math.hypot(x-u,z-v)<.85)
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&p.every(q=>near(q,r))&&r.every(q=>near(q,p)))hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||
   h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||
   h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||
   h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const shed=p.length===4,w=shed?1.65:1.08
  const edges=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   return {x,z,L,a,b,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
  })
  function blockedAt(x,z){
   return edges.some(({x:u,z:v,a,b,L},n)=>{
    const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
    if(s<-.1||s>L+.1)return false
    return n===entry&&Math.abs(s-L/2)<w/2-.05?d<-.28&&d>-.49:Math.abs(d)<.14
   })
  }
  function draw(B,{ground,box,tri}){
   const top=B.eave-(shed ? .68:1.32),trim='#e9e1cf',dark='#48443c'
   const front=edges[entry],floor=Math.max(B.base,ground(...front.at(front.L/2,0))+.12)
   function hip(n,depth,shade){
    const {at,L}=edges[n],r=Math.min(L*.4,depth*.44)
    function pt(s,d,y=top){const [x,z]=at(s,-d);return [x,y,z]}
    const A=pt(-.24,-.24),C=pt(L+.24,-.24),D=pt(L+.24,depth+.24),E=pt(-.24,depth+.24)
    const U=pt(r,depth/2,B.eave),V=pt(L-r,depth/2,B.eave)
    for(const [a,b,c,t] of [[A,C,V,shade],[A,V,U,shade],[C,D,V,roof],[D,E,U,roof],[D,U,V,roof],[E,A,U,shade]])tri(a,b,c,t,true)
   }
   if(shed)hip(0,3.88,'#686e64')
   else if(id===826280254){hip(1,8.3,'#9b7562');hip(8,3.25,'#886350');hip(4,6.45,'#74594c')}
   else {hip(7,6.85,'#74746b');hip(3,4.1,'#64665f')}
   edges.forEach(({at,L,a,b},n)=>{
    const m=L/2,door=n===entry
    function put(s,d,y,width,r,t,color){
     if(r<=0||width<=0)return
     const [x,z]=at(s,d)
     box(x,y+r/2,z,width,r,t,Math.atan2(-b,a),color)
    }
    const low=Math.min(B.base,ground(...at(0,0)),ground(...at(L,0)))-.25
    put(m,0,low,L+.04,floor-low,.2,'#918d82')
    put(m,0,top-.11,L+.24,.16,.38,dark)
    put(m,.12,top-.19,L+.12,.1,.1,trim)
    function pier(s,width){
     put(s,0,floor,width,top-floor,.17,wall)
     for(let y=floor+.22;y<top-.22;y+=.24)put(s,.09,y,width,.018,.026,shed?'#897e6b':'#a29987')
    }
    if(door){
     const side=m-w/2
     pier(side/2,side);pier(L-side/2,side)
     put(m,0,floor+2.07,w,top-floor-2.07,.18,wall)
     for(const k of [-1,1])put(m+k*w/2,-.13,floor,.1,2.1,.48,trim)
     put(m,-.36,floor,w,2.08,.08,'#56483b')
     put(m,0,floor+2.06,w+.2,.12,.22,trim)
     if(!shed)put(m,-.3,floor+1.1,.62,.72,.04,'#70868a')
     const rise=Math.max(.06,floor-ground(...at(m,.85))),steps=Math.ceil(rise/.17)
     for(let k=0;k<steps;k++){
      const y=floor-k*rise/steps,d=.16+k*.29
      put(m,d,y-rise/steps-.12,w+.34,.12+rise/steps,.31,'#aba79e')
      if(steps>2)for(const sign of [-1,1]){
       const s=m+sign*(w/2+.12)
       put(s,d,y,.05,.88,.05,dark);put(s,d,y+.85,.065,.06,.32,dark)
      }
     }
    }else pier(m,L)
    if(!shed&&L>3.3)for(const s of door?[m/2,m*1.5]:L>6?[L*.26,L*.74]:[m]){
     put(s,.13,floor+.81,1.44,1.36,.09,trim)
     for(const k of [-1,1])put(s+k*.32,.19,floor+.9,.58,1.18,.045,'#536974')
     put(s,.2,floor+.79,1.6,.08,.24,trim)
     put(s,.22,floor+1.65,1.34,.045,.04,trim)
    }
    if(door&&!shed)for(const side of [-1,1])for(let k=0;k<6;k++){
     const s=m+side*(1.32+k*.29),d=.55+.14*Math.sin(k*2),[x,z]=at(s,d),y=ground(x,z)
     put(s,d,y-.08,.34,.16,.75,'#69543e')
     for(let r=0;r<9;r++){
      const angle=r*2.4+k,dx=.3*Math.cos(angle),dz=.3*Math.sin(angle)
      tri([x-dz*.3,y,z+dx*.3],[x+dz*.3,y,z-dx*.3],[x+dx,y+.36+.16*Math.cos(r),z+dz],['#596844','#77844b','#87975e'][r%3],true)
     }
    }
   })
  }
  replaceDefault(cell,h,{id:'spruceYard'+id,height,draw,blockedAt})
 }
}
