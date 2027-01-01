// Arch St, March 2025 street imagery and aerial. Heights, rear openings,
// roof pitches and obscured planting inferred. Tile coordinates from OSM.
import {installed,replaceDefault} from '../outline.js'
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  build(data,frame,false,[[2367,2826],[2369,2833],[2383,2831],[2382,2826],[2409,2821],[2406,2801],[2369,2807],[2372,2825]])
  build(data,frame,true,[[2371,2838],[2372,2846],[2375,2846],[2376,2856],[2409,2852],[2407,2834]])
}
function build(data,frame,pair,outline){
  const points=outline.map(([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(6326+v/4096)/16384)))*180/Math.PI,(2627+u/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const ring=h.rim?.[0]
    if(h.rim?.length!==1||ring.length!==points.length)continue
    const p=points.map(([x,z])=>ring.find(([a,b])=>Math.hypot(a-x,b-z)<.85))
    if(p.every(Boolean)&&new Set(p).size===p.length)hits.push({cell,h,p})
  }
  if(hits.length!==1)return
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||
    h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||
    h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||
    h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const edges=p.map(([x,z],n)=>{
    const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
    return {x,z,L,a,b,at:(s,d)=>[x+a*s-b*d,z+b*s+a*d]}
  })
  const entry=pair?4:3,c=edges[entry].L-(pair?2.15:4.1),r=pair?1.24:.65
  if(c<r||edges[4].L<7)return
  // West-side yard. Retain surveyed trees where a trunk is already present.
  const [tx,tz]=edges[4].at(2.35,2.95)
  const plant=pair&&![...data.cells.values()].some(cell=>cell.trees?.some?.(t=>
    Math.hypot((t.x??t[0])-tx,(t.z??t[1])-tz)<2.4))
  function blockedAt(x,z){
    if(plant&&Math.hypot(x-tx,z-tz)<.29)return true
    return edges.some(({x:u,z:v,L,a,b},n)=>{
      const s=(x-u)*a+(z-v)*b
      return s>-.1&&s<L+.1&&Math.abs((z-v)*a-(x-u)*b)<.16&&(n!==entry||Math.abs(s-c)>r)
    })
  }
  function draw(B,{box,tri,ground}){
    const wall=pair?'#eee9dc':'#cfbea3',trim='#faf5e8',roof=pair?'#90664d':'#b4afa5',brick='#995942'
    const top=B.eave-(pair?1.55:.25),base=B.base
    if(plant)yardTree(tri,tx,ground(tx,tz),tz)
    const ridge=d=>{
      const [x,z]=edges[4].at(edges[4].L/2,-d)
      return [x,B.eave,z]
    }
    const front=ridge(4),back=ridge(13.6)
    edges.forEach(({at,L,a,b},n)=>{
      const m=L/2,low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.35
      function put(s,d,y,w,t,depth,color){
        const [x,z]=at(s,d)
        box(x,y+t/2,z,w,t,depth,Math.atan2(-b,a),color)
      }
      const vertex=s=>{const [x,z]=at(s,0);return [x,top,z]}
      // Long ridge parallel to the driveway, with hipped ends.
      const end=n===4||n===5?front:back
      tri(vertex(0),vertex(L),end,roof,true)
      if(n===3)tri(vertex(L),front,back,roof,true)
      if(n===5)tri(vertex(L),back,front,roof,true)
      if(n===5&&!pair){
        put(m,-2,top+.18,1.05,.52,.64,trim)
        put(m,-2,top+.7,1.17,.12,.73,wall)
      }
      put(m,0,top-.19,L+.42,.2,.52,trim)
      put(m,0,top,L+.5,.08,.58,roof)
      if(n!==entry)put(m,0,low,L+.04,top-low,.18,wall)
      else{
        const floor=base+(pair?.38:1.1)
        put((c-r)/2,0,low,c-r,top-low,.18,wall)
        put((L+c+r)/2,0,low,L-c-r,top-low,.18,wall)
        put(c,0,floor+2.25,2*r,top-floor-2.25,.18,wall)
        put(c,0,low,2*r,floor-low,.18,brick)
        for(const off of pair?[-.61,.61]:[0]){
          put(c+off,-.24,floor,1.15,2.25,.07,'#733d26')
          put(c+off,-.19,floor+1.25,.83,.76,.04,'#475553')
          for(const sign of [-1,1])put(c+off+sign*.57,0,floor,.09,2.27,.48,trim)
        }
        put(c,.66,floor+2.29,2*r+.58,.17,1.75,roof)
        const count=pair?3:7
        for(let k=0;k<count;k++){
          const d=.16+k*.29,y=ground(...at(c,d))-.11
          put(c,d,y,2*r+.26,Math.max(.1,(floor-y)*(count-k)/count),.31,brick)
          for(const side of [-1,1]){
            const s=c+side*(r+.11),step=y+(floor-y)*(count-k)/count
            put(s,d,step,.045,.84,.045,'#473c34')
            put(s,d,step+.83,.07,.07,.32,'#473c34')
          }
        }
        for(let k=count;k<14;k++){
          const d=.16+k*.29
          put(c,d,ground(...at(c,d))-.035,1.45,.07,.3,pair?'#bcb3a0':brick)
        }
      }
      if(L<3)return
      const bays=n===4&&!pair?6:Math.floor(L/2.6)
      for(let q=0;q<bays;q++)for(const upper of [false,true]){
        const s=(q+.5)*L/bays,y=base+(upper?4.35:1.12)
        if(n===entry&&Math.abs(s-c)<r+.8&&!upper)continue
        const w=n===4&&!pair?L/bays*.89:1.21
        put(s,.105,y,w,1.58,.09,trim)
        put(s,.16,y+.09,w-.15,1.38,.045,upper?'#748182':'#475b5b')
        put(s,.19,y+.93,w,.06,.04,trim)
        put(s,.19,y,w+.13,.09,.19,trim)
      }
      if(n!==4)return
      for(let k=0;k<11;k++){
        const s=.52+k*(L-1)/10,d=1.1+.45*Math.sin(k*3)
        if(pair&&Math.abs(s-c)<1.96)continue
        const y=ground(...at(s,d))
        put(s,d,y-.04,.93,.09,1.45,'#886347')
        for(let t=0;t<13;t++){
          const angle=t*2.4,[x,z]=at(s,d),[u,v]=at(s+.48*Math.cos(angle),d+.52*Math.sin(angle))
          tri([x-.14,y,z],[x+.14,y,z+.15],[u,y+.42+.65*Math.abs(Math.sin(t+k)),v],['#456039','#65733e','#7c8949'][t%3],true)
        }
      }
    })
  }
  replaceDefault(cell,h,{id:pair?'arch151416':'arch1512',height:pair?8.25:7.3,draw,blockedAt})
}

// Irregular forked street tree. Positions and branching inferred from March view.
function yardTree(tri,x,y,z){
  const point=(a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)]
  function limb(start,end,r,t){
    const ring=(p,s,i)=>[p[0]+s*Math.cos(i*Math.PI/3),p[1],p[2]+s*Math.sin(i*Math.PI/3)]
    for(let i=0;i<6;i++){
      const color=['#756452','#867766','#645844'][i%3]
      const a=ring(start,r,i),b=ring(start,r,i+1),c=ring(end,t,i+1),d=ring(end,t,i)
      tri(a,b,c,color,true)
      tri(a,c,d,color,true)
    }
  }
  const foot=point(0,0,-.16),stem=point(2,.07,.54),fork=point(2,.2,2.23)
  limb(foot,stem,.46,.27)
  limb(stem,fork,.27,.21)
  for(let i=0;i<6;i++){
    const a=i*2.4,h=3.6+i*.41
    const elbow=point(a,1.28+.43*Math.sin(i),h)
    limb(i===0?stem:fork,elbow,.15,.087)
    for(let j=-1;j<=1;j++){
      const b=a+j*.48,tip=point(b,2.65+.5*Math.cos(i+j),h+1.65+.43*j)
      limb(elbow,tip,.081,.023)
      for(let k=0;k<19;k++){
        const theta=k*2.4,side=Math.cos(theta),depth=Math.sin(theta)
        const spread=.33+.92*Math.sin(k*.16)
        const u=tip[0]+side*spread,v=tip[2]+depth*spread,w=tip[1]+.8*Math.cos(k*.57)
        const tint=['#39522e','#63753d','#536733','#7d8949'][(k+i)%4]
        const base=[u-.43*side,w-.25,v-.43*depth],peak=[u+.51*side,w+.18,v+.51*depth]
        for(const sign of [-1,1])tri(base,[u+sign*.41*depth,w+.38,v-sign*.41*side],peak,tint,true)
      }
    }
  }
}
