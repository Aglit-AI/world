// Cedar Street, OSM contributors. March 2025 Street View and aerial.
// Rear bays, heights, grade transitions and planting extents inferred.
import {installed,replaceDefault} from '../outline.js'
const lots=[
 [826280116,[[2402,3072],[2406,3098],[2435,3094],[2434,3083],[2435,3082],[2433,3067],[2419,3070],[2421,3080],[2417,3080],[2415,3070]]],
 [826280118,[[2355,3081],[2359,3108],[2390,3103],[2386,3076],[2372,3078],[2373,3089],[2370,3089],[2368,3079]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const [way,points] of lots){
  const corners=points.map(([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==points.length)continue
   const p=corners.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(u-x,v-z)<.65))
   if(p.every(Boolean)&&new Set(p).size===points.length)hits.push({cell,h,p})
  }
  if(hits.length!==1)continue
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const east=way===826280116
  const edges=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   return {x,z,L,a,b,at:(s,d)=>[x+a*s-b*d,z+b*s+a*d]}
  })
  function blockedAt(x,z){
   return edges.some(({x:u,z:v,a,b,L},n)=>{
    const s=(x-u)*a+(z-v)*b,d=(z-v)*a-(x-u)*b
    return s>-.12&&s<L+.12&&Math.abs(d)<.18&&(n!==1||Math.abs(s-L/2)>.65)
   })
  }
  function draw(B,{box,tri,ground,T}){
   const wall=east?'#eeeade':'#dcb996',trim='#fff7e5',iron='#494944',tile='#ac5539'
   const top=B.eave,door=top-6.1
   const roof=k=>[p[k][0],top-.22,p[k][1]]
   for(const [a,b,c] of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]))
    tri(roof(a),roof(b),roof(c),east?'#848986':'#d6d4c9',true)
   edges.forEach(({L,a,b,at},n)=>{
    const m=L/2,low=Math.min(B.base,ground(...at(0,0)),ground(...at(L,0)))-.35
    function put(s,d,y,w,r,t,c){
     const [x,z]=at(s,d)
     box(x,y+r/2,z,w,r,t,Math.atan2(-b,a),c)
    }
    if(n!==1)put(m,0,low,L+.06,top-low,.2,wall)
    else{
     for(const k of [-1,1])put(m+k*(m+.65)/2,0,low,m-.65,top-low,.2,wall)
     put(m,0,door+2.25,1.3,top-door-2.25,.2,wall)
     put(m,0,low,1.3,door-low,.2,wall)
     put(m,-.36,door+2.18,1.45,.1,.88,trim)
     for(const k of [-1,1])put(m+k*.69,-.37,door,.12,2.2,.86,'#936e54')
    }
    put(m,0,top-.07,L+.1,.1,.34,trim)
    if(!east)put(m,.12,top-.38,L,.12,.28,trim)
    function windowBay(s,y,w){
     put(s,.12,y,w,1.46,.09,'#53646a')
     for(const k of [-1,1])put(s+k*w/2,.19,y,.07,1.48,.09,trim)
     for(const r of [0,.91,1.46])put(s,.19,y+r,w+.14,.067,.11,trim)
     if(w>2)for(const k of [-1,1])put(s+k*w*.28,.2,y,.06,1.46,.1,trim)
     put(s,.2,y-.07,w+.23,.09,.28,'#bbb7a7')
    }
    if(n!==1){
     const count=Math.floor(L/3)
     for(let q=0;q<count;q++)for(const y of [door+.66,door+3.75])windowBay((q+.5)*L/count,y,1.09)
     return
    }
    for(const y of [door+.66,door+3.75])
     for(const f of east?[.23,.77]:[.105,.32,.68,.895])windowBay(f*L,y,east?2.8:1.16)
    windowBay(m,door+3.75,1.55)
    for(const s of east?[1.55,4.46]:[1.65]){
     const y=ground(...at(s,.3))
     put(s,.13,y,2.63,2.1,.12,trim)
     put(s,.22,y+2.1,2.84,.17,.28,east?'#809481':wall)
     for(let k=1;k<6;k++)put(s,.2,y+k*.34,2.55,.022,.03,'#b9b5ab')
    }
    put(m,.95,door-.18,3,.18,2,wall)
    put(m,.94,door+2.58,3.32,.22,2.15,trim)
    for(const k of [-1,1]){
     put(m+k*1.31,1.77,door,.24,2.6,.25,wall)
     if(k>0)continue
     for(let q=0;q<9;q++)put(m+k*1.32,.2+q*.19,door,.04,.91,.04,iron)
     put(m+k*1.32,1,door+.9,.07,.06,1.65,iron)
    }
    if(east){
     const v=(s,d,y)=>{const [x,z]=at(s,d);return [x,y,z]}
     for(const k of [-1,1]){
      const u=m+k*1.72
      tri(v(m,0,door+3.39),v(m,2.1,door+3.39),v(u,2.1,door+2.8),tile,true)
      tri(v(u,0,door+2.8),v(m,0,door+3.39),v(u,2.1,door+2.8),tile,true)
      for(let q=0;q<12;q++)put(m+k*(.08+q*.14),1.05,door+3.36-q*.048,.082,.07,2.15,tile)
     }
    }
    if(east){
     // Segmented arch spandrel leaves the portico open.
     const edge=(t,y)=>vtx(1.12*Math.cos(t),y)
     function vtx(u,y){const [x,z]=at(m+u,1.91);return [x,y,z]}
     for(let q=0;q<14;q++){
      const t=q*Math.PI/14,r=(q+1)*Math.PI/14
      const a=edge(t,door+2.06+.48*Math.sin(t)),b=edge(r,door+2.06+.48*Math.sin(r))
      tri(a,b,edge(t,door+2.64),trim,true)
      tri(b,edge(r,door+2.64),edge(t,door+2.64),trim,true)
     }
     put(m,.32,door+3.7,1.9,.12,.6,trim)
     for(let q=-7;q<=7;q++)put(m+q*.12,.59,door+3.8,.031,.52,.04,iron)
     put(m,.59,door+4.31,1.82,.045,.05,iron)
    }
    for(let q=0;q<15;q++)put(m-.98+q*.14,1.94,door,.035,.83,.042,iron)
    put(m,1.94,door+.83,2.12,.06,.08,iron)
    // Side flight along the porch leaves the garage apron open.
    const landing=m+1.48,run=3.18,foot=landing+run
    const grade=ground(...at(foot,1)),steps=Math.max(1,Math.ceil((door-grade)/.18))
    put(m,1,low,3,door-low,2,wall)
    for(let q=0;q<steps;q++){
     const s=landing+(q+.5)*run/steps,y=door-(door-grade)*(q+1)/steps
     put(s,1,low,run/steps+.015,y-low,1.53,wall)
     put(s,1,y-.05,run/steps+.026,.06,1.58,east?'#c6bcac':'#984e36')
     put(s,.26,y,.04,.87,.04,iron)
     put(s,.26,y+.85,run/steps+.02,.06,.06,iron)
     put(s,1.8,low,run/steps+.01,y+.35-low,.2,wall)
     if(q%3===0){
      put(s,1.8,y+.35,.28,.18,.28,tile)
      put(s,1.8,y+.53,.23,.12,.24,'#78833d')
     }
    }
    for(let q=0;q<7;q++){
     const d=1.9+q*.41
     put(foot,d,ground(...at(foot,d))-.04,1.12,.065,.42,east?'#c6baab':'#a36250')
    }
    // Overlapping faceted shrubs, with leaves above a shaded skirt.
    function shrub(s,d,r,h,seed){
     const y=ground(...at(s,d))
     const vertex=(k,f,t)=>{
      const angle=k*Math.PI/4+.17*seed
      const [x,z]=at(s+r*f*Math.cos(angle),d+r*f*.78*Math.sin(angle))
      return [x,y+h*(t+.042*Math.sin(k*4+seed)),z]
     }
     for(let k=0;k<8;k++){
      const a=vertex(k,.72,.09),b=vertex(k+1,.72,.09),c=vertex(k,1,.61),e=vertex(k+1,1,.61)
      const f=vertex(k,.64,.91),g=vertex(k+1,.64,.91)
      tri(a,b,c,'#485632',true);tri(c,b,e,'#56653a',true)
      tri(c,e,f,'#67763c',true);tri(f,e,g,'#71854a',true)
      tri(f,g,vertex(0,0,1),'#88994d',true)
     }
    }
    const count=east?6:3
    for(let q=0;q<count;q++){
     const s=east?m+.52+q*.54:L-.4-q*.41,d=east?2.76:1.06
     put(s,d,ground(...at(s,d))-.05,.58,.09,1.46,'#768145')
     shrub(s,d,.71,(east?2.83:2.23)+.16*Math.cos(q),q)
     shrub(s,d+.52,.49,.58+.12*Math.sin(q),q+3)
    }
    if(!east)for(let q=0;q<5;q++)shrub(m-2.8+q*.81,2.52,.55,.88+.2*Math.cos(q),q)
   })
  }
  replaceDefault(cell,h,{id:'cedar'+way,height:8.55,draw,blockedAt})
 }
}
