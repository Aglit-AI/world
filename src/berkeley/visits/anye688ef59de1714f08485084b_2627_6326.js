// Oxford St, OSM contributors 826280324 / 826280336 / 826280331.
// Overture z14 outlines and heights. Esri World Imagery at 37.8795,-122.2673:
// pale membrane roofs, service stacks and south bays. Street elevations,
// March 2025 Street View. Entries, planting and rear bays inferred.
import {installed,replaceDefault} from '../outline.js'

const sites=[
  [1514,10.2,3,2,'#d9cbb7','#f0ece3',[[1984,2949],[1984,2955],[1997,2953],[1999,2973],[1932,2984],[1928,2957]]],
  [1522,7.56,2,3,'#ede7d9','#eeeae1',[[1989,2979],[1995,2978],[1995,2980],[2000,2979],[2003,2998],[1993,3001],[1993,3000],[1972,3003],[1971,2997],[1978,2996],[1977,2988],[1970,2990],[1969,2984],[1989,2981]]],
  [1528,9.62,3,1,'#d2cdb5','#afaFA8',[[1947,3030],[1999,3021],[2004,3051],[1952,3059],[1951,3050],[1946,3051],[1944,3039],[1949,3038]]]
]

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [number,height,floors,front,wall,roof,points] of sites){
    // OpenFreeMap adds a north corner to Overture's 1514 outline. Append it to preserve front edge 2.
    const project=([x,y])=>frame.position(
      Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180)
    const expected=points.map(project)
    const street=number===1514?[...expected,project([1981,2949])]:null
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const ring=h.rim?.[0]
      if(h.rim?.length!==1)continue
      const target=ring.length===expected.length?expected:street
      if(!target||target.length!==ring.length)continue
      const p=target.map(([x,z])=>ring.find(([u,v])=>Math.hypot(u-x,v-z)<.18))
      if(p.every(Boolean)&&new Set(p).size===target.length)hits.push({cell,h,p})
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
    function draw(B,{box,tri,ground,glassSheet}){
      const y=B.base,top=B.eave,step=(top-y-.35)/floors
      const trim='#eee7d6',metal='#485350'
      // Slice at every vertex to span the rear notches without filling them.
      const levels=[...new Set(p.map(q=>q[1]))].sort((a,b)=>a-b)
      for(let n=1;n<levels.length;n++){
        const lo=levels[n-1],hi=levels[n],mid=(lo+hi)/2
        const spans=edges.filter(e=>(e.z>mid)!==(e.v>mid))
          .map(e=>z=>e.x+(z-e.z)*(e.u-e.x)/(e.v-e.z)).sort((a,b)=>a(mid)-b(mid))
        for(let k=0;k<spans.length;k+=2){
          const l=spans[k],r=spans[k+1]
          for(const [Y,color] of [[top-.26,roof],...Array.from({length:floors},(_,f)=>[y+step*f,'#9b9589'])]){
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
            put(m+side*.79,-.36,y,.1,2.35,.8,metal)
          }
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
          // March 2025 Oxford photo: solid balcony fronts on the north bay.
          // Projection and return depths estimated from the visible side.
          if(number===1514){
            const bay=L/3
            for(let f=1;f<floors;f++){
              const deck=y+f*step
              put(bay/2,.58,deck-.14,bay+.1,.16,1.38,trim)
              put(bay/2,1.21,deck,bay+.1,1.03,.14,'#f2eadc')
              for(const side of [0,bay])put(side,.64,deck,.12,1.03,1.16,trim)
              put(bay/2,1.21,deck+1.03,bay+.16,.055,.19,metal)
            }
            put(m,.54,top-.25,L+.4,.24,1.6,trim)
          }
          if(number===1528)put(m,.13,top-.19,L+.38,.18,.62,'#655846')
          put(m,-4,top-.26,1.8,.54,1.1,'#c7c4b8')
          put(m,-4,top+.28,1.96,.09,1.22,trim)
        }
        put(m,0,top-.35,L,.35,.2,wall)
        put(m,0,top-.05,L+.09,.09,.31,trim)
        if(number===1522){
          put(m,.09,top-.36,L+.28,.22,.48,trim)
          put(m,.12,top-.14,L+.34,.14,.52,'#af6243')
          put(m,.06,y+step,L+.1,.15,.32,trim)
        }
        if(L<2.6){put(m,0,y,L,top-y-.35,.2,wall);return}
        const count=face?(number===1528?5:3):Math.max(1,Math.round(L/3.4))
        const bay=L/count
        for(let f=0;f<floors;f++){
          const floor=y+f*step
          for(let n=0;n<count;n++){
            const s=bay*(n+.5),door=face&&!f&&n===(count-1)/2
            const w=door?1.58:Math.min(bay-.55,face?2.2:1.45)
            const sill=door?floor:floor+.78,head=door?floor+2.35:sill+1.52
            for(const sign of [-1,1])put(s+sign*(bay+w)/4,0,floor,(bay-w)/2,step,.2,wall)
            put(s,0,head,w,floor+step-head,.2,wall)
            if(door)continue
            put(s,0,floor,w,sill-floor,.2,wall)
            const corner=t=>{const [x,z]=at(t,-.032);return [x,sill,z]}
            glassSheet(corner(s-w/2),corner(s+w/2),head-sill)
            for(const sign of [-1,1])put(s+sign*(w-.055)/2,0,sill,.055,head-sill,.15,trim)
            put(s,.02,head-.055,w,.055,.15,trim)
            put(s,.04,sill-.04,w+.13,.09,.23,trim)
            put(s,0,sill+(number===1522?1.10:.73),w,.045,.095,trim)
            const lights=face?3:2
            for(let a=1;a<lights;a++)put(s+w*(a/lights-.5),0,sill,.048,head-sill,.08,trim)
          }
        }
      })
    }
    replaceDefault(cell,h,{id:'oxford'+number,height,draw,blockedAt})
  }
}
