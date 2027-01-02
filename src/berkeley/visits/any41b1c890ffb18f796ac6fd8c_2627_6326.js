// OSM contributors, ways below. Google aerial and March 2025 Street View,
// Le Roy Ave and Hill Ct. Heights, hidden bays, rear doors and planting inferred.
import {installed,replaceDefault} from "../outline.js"
const lots=[
 [827135755,1,7.8,[3313,2868],[[3307,2863],[3305,2846],[3321,2844],[3322,2857],[3330,2856],[3332,2866],[3334,2866],[3335,2874],[3333,2874],[3333,2875],[3317,2877],[3316,2873],[3306,2874],[3304,2863]]],
 [827135756,1,5.7,[3292,2865],[[3286,2859],[3283,2836],[3297,2834],[3302,2872],[3276,2876],[3274,2860]]],
 [827135757,3,7.2,[3255,2853],[[3264,2841],[3267,2858],[3262,2858],[3263,2866],[3249,2868],[3246,2844]]],
 [827135758,4,7.6,[3231,2856],[[3241,2846],[3245,2865],[3235,2867],[3236,2872],[3226,2874],[3222,2850]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 const project=([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180)
 for(const [id,front,height,center,outline] of lots){
  const target=outline.map(project),hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==target.length)continue
   const p=target.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.31))
   if(p.every(Boolean)&&new Set(p).size===p.length)hits.push({cell,h,p})
  }
  if(hits.length!==1)continue
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||
    h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||
    h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||
    h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const cape=id===827135755,garage=id===827135756,deck=id===827135757
  const edges=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   return {x,z,a,b,L,at:(s,d)=>[x+s*a+d*b,z+s*b-d*a]}
  })
  const entry=garage?0:front
  const door=edges[entry].L*(cape?.86:garage?.24:.77)
  function blockedAt(x,z){
   return edges.some(({x:u,z:v,a,b,L},n)=>{
    const s=(x-u)*a+(z-v)*b
    return s>-.1&&s<L+.1&&Math.abs((x-u)*b-(z-v)*a)<.14&&(n!==entry||Math.abs(s-door)>.57)
   })
  }
  function draw(B,{box,tri,ground,glassSheet}){
   const [cx,cz]=project(center),peak=[cx,B.eave,cz],top=B.eave-(cape?3.25:1.45)
   const plaster=cape?"#aba99b":deck?"#d9d1bb":"#efe8dc",trim="#fff4df",iron="#403d3b"
   const threshold=Math.min(top-2.55,ground(...edges[entry].at(door,0))+.24)
   // Follow the two roof polygons so floors never bridge a recessed yard.
   function slab(i,j,pivot){
    const vertex=([x,z],y)=>[x,y,z]
    for(const y of [threshold,top]){
     const c=vertex(pivot,y)
     for(let k=i;k<j;k++)tri(vertex(p[k%p.length],y),vertex(p[(k+1)%p.length],y),c,y===top?"#e6dccd":"#ac896b",true)
     if(cape)tri(vertex(p[j%p.length],y),vertex(p[i],y),c,y===top?"#e6dccd":"#ac896b",true)
    }
   }
   if(cape){
    slab(3,11,project([3325,2871]))
    slab(11,p.length+3,[cx,cz])
   }else slab(0,p.length,[cx,cz])
   edges.forEach(({at,L,a,b},n)=>{
    const m=L/2,f=n===front,yaw=Math.atan2(-b,a)
    function put(s,d,y,w,r,t,c){
     const [x,z]=at(s,d)
     if(w>0&&r>0)box(x,y+r/2,z,w,r,t,yaw,c)
    }
    const grade=(s,d)=>ground(...at(s,d)),low=Math.min(B.base,grade(0,0),grade(L,0))-.35
    const floor=n===entry||f?Math.min(top-2.55,grade(door,0)+.24):top-3.05
    const pt=(s,y,d=0)=>{const [x,z]=at(s,d);return [x,y,z]}
    const left=pt(0,top),right=pt(L,top),tile=cape?["#45484c","#55565b"]:["#ac5940","#c77551"]
    // Split the rear wing at the two reentrant corners. Each roof fan
    // must stay inside its own outline, including the small east bay.
    const [wx,wz]=project([3325,2871]),wing=[wx,B.eave-1.36,wz]
    if(cape&&n===3){
     const valley=p.map(([x,z])=>[x,top,z])
     tri(valley[3],valley[11],wing,tile[0],true)
     tri(valley[11],valley[3],peak,tile[1],true)
    }
    if(f&&!deck){
     const apex=pt(m,B.eave)
     if(cape){
      // March 2025 Le Roy: three tall lights under the clipped gable.
      const a=pt(m-.93,top),b=pt(m+.93,top)
      const y=top+1.39,c=pt(m-.93,y),d=pt(m+.93,y)
      tri(left,a,c,plaster,true)
      tri(left,c,apex,plaster,true)
      tri(c,d,apex,plaster,true)
      tri(d,right,apex,plaster,true)
      tri(d,b,right,plaster,true)
      put(m,0,top,1.86,.21,.16,plaster)
      for(const t of [-.62,0,.62])sash(m+t,top+.21,.62,1.18)
     }else tri(right,left,apex,plaster,true)
     tri(left,peak,apex,tile[0],true)
     tri(right,apex,peak,tile[1],true)
    }else tri(right,left,cape&&n>=3&&n<11?wing:peak,tile[n%2],true)
    put(m,0,top-.14,L+.16,.16,.39,cape?iron:"#924731")
    if(f&&garage){
     // Two closed recessed garage leaves. The pedestrian passage is west.
     const sill=floor-.2
     put(m,0,low,L,sill-low,.16,plaster)
     for(const s of [.22,L-.22])put(s,0,sill,.44,top-sill,.2,plaster)
     put(m,0,sill,.7,top-sill,.2,plaster)
    }else if(n===entry){
     for(const side of [-1,1])put(door+side*.61,-.13,floor,.1,2.24,.46,trim)
     put(door,-.18,floor+2.18,1.42,.1,.56,iron)
     for(let k=0;k<4;k++){
      const d=.2+k*.36,y=grade(door,d)-.12
      put(door,d,y,1.4,Math.max(.14,(floor-y)*(4-k)/4),.37,"#aaa18d")
     }
    }
    function sash(s,y,w,r){
     const jamb=.065
     for(const side of [-1,1])put(s+side*(w-jamb)/2,0,y,jamb,r,.21,trim)
     for(const level of [y,y+r-jamb])put(s,0,level,w,jamb,.21,trim)
     glassSheet(pt(s-w/2+jamb,y+jamb,-.032),pt(s+w/2-jamb,y+jamb,-.032),r-2*jamb)
     put(s,.003,y+jamb,.033,r-2*jamb,.06,trim)
     put(s,.003,y+r*.62,w-2*jamb,.036,.06,trim)
     put(s,.07,y-.05,w+.1,.06,.27,trim)
    }
    if(f&&garage){
     for(const s of [(m+.09)/2,L-(m+.09)/2]){
      const w=m-.79
      for(let k=0;k<18;k++){
       const t=(k+.5)/9-1,r=1.94+.33*Math.sqrt(1-t*t)
       put(s+t*w/2,-.19,floor-.2,w/18+.005,r,.12,"#513e35")
       put(s+t*w/2,0,floor+r-.2,w/18+.008,top-floor-r+.2,.2,plaster)
       put(s+t*w/2,.035,floor+r-.2,w/18+.01,.11,.34,"#c2b6a0")
      }
     }
    }else{
     const openings=[]
     if(n===entry)openings.push([door-.6,door+.6,floor,floor+2.2])
     const count=Math.floor(L/2.32)
     for(let k=0;k<count;k++){
      const s=(k+.5)*L/count
      if(n===entry&&Math.abs(s-door)<=1.38)continue
      function light(y,w,r){
       openings.push([s-w/2,s+w/2,y,y+r])
       sash(s,y,w,r)
      }
      light(top-2.2,1.32,1.34)
      if(top-grade(s,0)>5.35&&threshold<top-5)light(top-4.92,1.19,1.22)
     }
     // Partition the wall at each jamb, omitting the complete reveal.
     const cuts=[...new Set([0,L,...openings.flatMap(([l,r])=>[l,r])])].sort((x,y)=>x-y)
     for(let i=1;i<cuts.length;i++){
      const l=cuts[i-1],r=cuts[i],s=(l+r)/2
      let bottom=low
      for(const [x,u,y,v] of openings.filter(([x,u])=>x<s&&s<u).sort((a,b)=>a[2]-b[2])){
       put(s,0,bottom,r-l,y-bottom,.16,plaster)
       bottom=Math.max(bottom,v)
      }
      put(s,0,bottom,r-l,top-bottom,.16,plaster)
     }
    }
    if(!f)return
    if(deck){
     const y=top-2.99
     put(m,1,y-.2,L,.2,2,iron)
     put(m,1.94,y+.93,L,.085,.1,iron)
     for(let s=.1;s<L;s+=.19)put(s,1.94,y,.045,.94,.05,trim)
     for(let s=.18;s<L;s+=(L-.36)/3)put(s,1.83,low,.16,y-low,.16,iron)
    }
    if(!garage)for(let s=.46;s<L-.3;s+=.79){
     if(Math.abs(s-door)<1.32)continue
     const d=deck?2.65:1.12,y=grade(s,d),r=.57+.24*Math.sin(s*3)
     put(s,d,y-.09,.9,.19,1.1,"#697743")
     for(let k=-1;k<=1;k++)put(s+k*.19,d+.11*k,y+.06,.51,r+.16*(1-Math.abs(k)),.61,k?"#476035":"#607c42")
    }
   })
  }
  replaceDefault(cell,h,{id:"hill-court-"+id,height,draw,blockedAt})
 }
}
