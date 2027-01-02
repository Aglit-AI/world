// Cedar rear court, OSM contributors. Aerial roof shapes and yard margins.
// Hidden from Cedar. Heights, finishes, openings and planting inferred.
import {installed,replaceDefault} from '../outline.js'
// The headless footprint checks have no DOM or browser import map.
const plantStand=typeof document==='undefined' ? null : (await import('../treeForms.js')).plantStand
const sites=[
 [826242990,3.2,'#d8cfb8','#c6c4ba',1,[[2689,3192],[2701,3190],[2703,3202],[2692,3204]]],
 [826242992,3.35,'#aaa99b','#646975',2,[[2659,3184],[2683,3180],[2685,3192],[2661,3196]]],
 [826243000,6.65,'#c7876d','#919897',0,[[2628,3161],[2645,3158],[2649,3181],[2631,3184]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const [id,height,wall,roof,entry,outline] of sites){
  const corners=outline.map(([u,v])=>frame.position(
   Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue
   const p=corners.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(u-x,v-z)<.88))
   if(p.every(Boolean)&&new Set(p).size===4)hits.push({cell,h,p})
  }
  if(hits.length!==1)continue
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
    h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
    h.mappedPost||h.entryId||h.entry||h.front?.entrance!=null||h.rooms?.length||
    h.interior||h.interiorMap||h.doors?.length||h.reconstruction||h.heritage||h.residence||
    (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const tall=height>5
  const edges=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%4],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   return {x,z,a,b,L,at:(s,d)=>[x+s*a+d*b,z+s*b-d*a]}
  })
  // Aerial canopy centres along the west garden and behind the low outbuilding.
  // Use the district's broadleaf root flare, branching and textured sprays.
  const grove=tall ? [[3,.24,2.2,.91,1.1],[3,.81,2.7,.78,1.22],[2,.33,2.35,.67,.87]]
    : id===826242992 ? [[0,.79,1.85,.8,1.26],[3,.72,1.7,.64,.95]] : []
  const trees=grove.map(([n,t,d,w,h])=>[...edges[n].at(edges[n].L*t,d),w,h])
  function blockedAt(x,z){
   if(trees.some(([u,v,w])=>Math.hypot(u-x,v-z)<.42*w))return true
   return edges.some(({x:u,z:v,a,b,L},n)=>{
    const s=(x-u)*a+(z-v)*b
    return s>-.1&&s<L+.1&&Math.abs((x-u)*b-(z-v)*a)<.16&&(n!==entry||Math.abs(s-L/2)>.64)
   })
  }
  function draw(B,{box,tri,glassSheet,ground,parent}){
   if(plantStand&&parent&&trees.length){
    const rows=trees.map(([x,z,w,h],k)=>[x,ground(x,z),z,k+id%11,w,h])
    plantStand(parent,[['broadleaf/'+(tall?2:1),rows]])
   }
   const top=B.eave,trim='#ede3ce',dark='#484c49'
   for(const [y,c] of [[top-.19,roof],[B.base+.01,'#998c7b'],...(tall?[[B.base+3.1,'#ae9d84']]:[])]){
    const q=p.map(([x,z])=>[x,y,z])
    tri(q[2],q[1],q[0],c,true)
    tri(q[3],q[2],q[0],c,true)
   }
   edges.forEach(({L,a,b,at},n)=>{
    const m=L/2,yaw=Math.atan2(-b,a)
    function put(s,d,y,w,h,t,c){
     const [x,z]=at(s,d)
     box(x,y+h/2,z,w,h,t,yaw,c)
    }
    const sill=ground(...at(m,0)),low=Math.min(B.base,sill,ground(...at(0,0)),ground(...at(L,0)))-.25
    // Each bay has its own solid pier and spandrels. No continuous
    // wall or decorative panel crosses the glazing or the doorway.
    const count=!tall&&L>8?5:3
    function solid(left,right,bottom,head){
     if(right>left&&head>bottom)put((left+right)/2,0,bottom,right-left,head-bottom,.18,wall)
    }
    let end=-.02
    for(let k=0;k<count;k++){
     const s=L*(k+.5)/count,door=n===entry&&k===(count-1)/2
     const half=door ? .64 : .565
     solid(end,s-half,low,top)
     end=s+half
     let bottom=low
     if(door){
      bottom=sill+2.18
      for(const j of [s-.69,s+.69])put(j,.08,sill,.1,2.26,.19,trim)
      put(s,.29,sill+2.25,1.78,.12,.84,dark)
      for(let i=0;i<4;i++)put(s,.28+i*.49,ground(...at(s,.28+i*.49))-.055,1.38,.08,.485,'#b3aa99')
     }
     for(let f=door?1:0;f<(tall?2:1);f++){
      const y=B.base+f*3.1+(tall ? .91 : 1.78),r=tall ? 1.47 : .52
      solid(s-half,s+half,bottom,y)
      if(door){
       solid(s-half,s-.565,y,y+r)
       solid(s+.565,s+half,y,y+r)
      }
      for(const j of [s-.53,s+.53])put(j,0,y,.07,r,.16,trim)
      for(const h of [y+.035,y+r-.035])put(s,0,h-.035,.99,.07,.16,trim)
      const corner=u=>{const [x,z]=at(u,-.028);return [x,y+.07,z]}
      glassSheet(corner(s-.495),corner(s+.495),r-.14)
      put(s,.003,y+.07,.042,r-.14,.055,trim)
      put(s,.064,y-.065,1.22,.065,.28,trim)
      if(tall)put(s,.003,y+.87,.99,.04,.055,trim)
      bottom=y+r
     }
     solid(s-half,s+half,bottom,top)
    }
    solid(end,L+.02,low,top)
    put(m,0,top-.08,L+.22,.09,.29,trim)
    put(m,.1,top-.31,L,.085,.1,dark)
    if(n!==3||id===826242990)return
    for(let k=0;k<L-1;k++){
     const s=k+.5,y=ground(...at(s,.48))
     put(s,.48,y-.05,.99,.1,.69,'#695540')
     for(let q=0;q<18;q++){
      const t=q*2.4+k,[x,z]=at(s+.28*Math.sin(t),.48+.21*Math.cos(t))
      tri([x-.08,y,z],[x+.09,y,z+.08],[x+.36*Math.sin(t),y+.34+.38*Math.sin(q)**2,z+.29*Math.cos(t)],
       ['#48613e','#637d49','#879450'][q%3],true)
     }
    }
   })
  }
  replaceDefault(cell,h,{id:'cedarCourt'+id,height,draw,blockedAt})
 }
}
