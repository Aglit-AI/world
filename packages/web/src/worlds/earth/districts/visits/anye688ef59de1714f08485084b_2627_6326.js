// Oxford St, OSM contributors 826280324 / 826280336 / 826280331.
// Overture z14 outlines and heights. Esri World Imagery at 37.8795,-122.2673:
// pale membrane roofs, service stacks and south bays. Street elevations,
// entrances, floor counts, finishes and planting inferred pending street photos.
import {installed,replaceDefault} from '../outline.js'

const sites=[
  [1514,11.70,4,2,'#d9cbb7','#f0ece3',[[1984,2949],[1984,2955],[1997,2953],[1999,2973],[1932,2984],[1928,2957]]],
  [1522,9.62,3,3,'#b4b8b3','#eeeae1',[[1989,2979],[1995,2978],[1995,2980],[2000,2979],[2003,2998],[1993,3001],[1993,3000],[1972,3003],[1971,2997],[1978,2996],[1977,2988],[1970,2990],[1969,2984],[1989,2981]]],
  [1528,7.56,2,1,'#d2cdb5','#afaFA8',[[1947,3030],[1999,3021],[2004,3051],[1952,3059],[1951,3050],[1946,3051],[1944,3039],[1949,3038]]]
]

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [number,height,floors,front,wall,roof,points] of sites){
    const expected=points.map(([x,y])=>frame.position(
      Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const ring=h.rim?.[0]
      if(h.rim?.length!==1||ring.length!==points.length)continue
      const p=expected.map(([x,z])=>ring.find(([u,v])=>Math.hypot(u-x,v-z)<.18))
      if(p.every(Boolean)&&new Set(p).size===points.length)hits.push({cell,h,p})
    }
    if(hits.length!==1)continue
    const [{cell,h,p}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
      h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
      h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
      h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.protected||
      (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const edges=p.map(([x,z],k)=>{
      const [u,v]=p[(k+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
      return {x,z,u,v,L,a,b,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
    })
    function blockedAt(x,z){
      return edges.some(({x:X,z:Z,L,a,b},k)=>{
        const s=(x-X)*a+(z-Z)*b,d=(x-X)*b-(z-Z)*a
        if(k===front&&Math.abs(s-L/2)<.73)return false
        return s>-.12&&s<L+.12&&Math.abs(d)<.18
      })
    }
    function draw(B,{box,tri,ground}){
      const y=B.base,top=B.eave,step=(top-y-.35)/floors
      const trim='#eee7d6',metal='#485350',glass='#506873'
      // Slice at every vertex to span the rear notches without filling them.
      const levels=[...new Set(p.map(q=>q[1]))].sort((a,b)=>a-b)
      for(let n=1;n<levels.length;n++){
        const lo=levels[n-1],hi=levels[n],mid=(lo+hi)/2
        const spans=edges.filter(e=>(e.z>mid)!==(e.v>mid))
          .map(e=>z=>e.x+(z-e.z)*(e.u-e.x)/(e.v-e.z)).sort((a,b)=>a(mid)-b(mid))
        for(let k=0;k<spans.length;k+=2){
          const l=spans[k],r=spans[k+1]
          for(const [Y,color] of [[top-.26,roof],[y,'#9b9589']]){
            const A=[l(lo),Y,lo],C=[r(hi),Y,hi]
            if(r(lo)-l(lo)>.00001)tri(A,C,[r(lo),Y,lo],color,true)
            if(r(hi)-l(hi)>.00001)tri(A,[l(hi),Y,hi],C,color,true)
          }
        }
      }
      edges.forEach(({at,L,a,b},k)=>{
        const m=L/2,face=k===front,angle=Math.atan2(-b,a)
        function put(s,d,Y,w,h,t,c){
          const [x,z]=at(s,d)
          box(x,Y+h/2,z,w,h,t,angle,c)
        }
        const low=Math.min(y,ground(...at(0,0)),ground(...at(L,0)))-.24
        put(m,0,low,L,y-low,.23,'#918c81')
        if(face){
          for(const side of [-1,1]){
            put(m+side*(m+.79)/2,0,y,m-.79,2.35,.2,wall)
            put(m+side*.79,-.36,y,.1,2.35,.8,metal)
            put(m+side*.68,-.68,y,.15,2.28,.08,glass)
          }
          put(m,0,y+2.35,L,top-y-2.35,.2,wall)
          put(m,.35,y+2.38,2.56,.13,1.66,metal)
          put(m,-.4,y+2.29,1.5,.08,.88,trim)
          for(let t=0;t<8;t++){
            const d=.12+t*.23
            put(m,d,y+(ground(...at(m,1.9))-y)*t/8-.08,1.75,.08,.24,'#bbb5a6')
          }
          for(const side of [-1,1]){
            const s=m+side*1.84,g=ground(...at(s,.65))
            put(s,.65,g-.06,1.14,.41,.64,'#98765e')
            for(let t=-2;t<=2;t++)put(s+t*.19,.64+.05*(t%2),g+.34,.28,.39-.04*t*t,.48,t%2?'#66754b':'#576b44')
          }
          put(m,-4,top-.26,1.8,.54,1.1,'#c7c4b8')
          put(m,-4,top+.28,1.96,.09,1.22,trim)
        }else put(m,0,y,L,top-y,.2,wall)
        put(m,0,top-.05,L+.09,.09,.31,trim)
        if(L<2.6)return
        const count=face? (number===1528?5:3):Math.max(1,Math.round(L/(number===1514?3.65:3.2)))
        for(let f=0;f<floors;f++){
          if(f&&number!==1522)put(m,.1,y+f*step,L,.10,.08,trim)
          for(let n=0;n<count;n++){
            const s=L*(n+.5)/count,w=Math.min(L/count-.63,face?1.92:1.54),sill=y+f*step+.83
            if(!f&&face&&Math.abs(s-m)<1.32)continue
            put(s,.113,sill,w,1.45,.07,metal)
            put(s,.155,sill+.07,w-.14,1.3,.03,glass)
            put(s,.18,sill+.04,.055,1.36,.05,trim)
            put(s,.18,sill+1.06,w,.045,.05,metal)
            put(s,.155,sill-.07,w+.18,.09,.24,trim)
          }
        }
      })
    }
    replaceDefault(cell,h,{id:'oxford'+number,height,draw,blockedAt})
  }
}
