// OSM contributors, Google aerial and Street View, Arch & Cedar.
// 826242985: rear flat roof only, no facade evidence. Retain stock.
// Heights, side/rear windows, screened Arch entry and planting inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  fit(data,frame,'826242991',[[88360,41212],[88230,41185],[88025,42775],[87207,42606],[87468,40581],[88416,40777]])
  fit(data,frame,'826242997',[[89033,40300],[89070,40015],[89881,40184],[89819,40665],[89670,40634],[89611,41094],[88739,40912],[88824,40256]])
}

function fit(data,frame,id,coords){
  const arch=id==='826242991'
  const targets=coords.map(([a,b])=>frame.position(37.87+a/1e7,-122.26-b/1e7))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==targets.length)continue
    const p=targets.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.84))
    if(p.every(Boolean)&&new Set(p).size===p.length)hits.push({cell,h,p})
  }
  if(hits.length!==1)return
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
     h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
     h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
     h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
     (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const edges=p.map(([x,z],n)=>{
    const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
    return {L,yaw:Math.atan2(-b,a),at:(s,d)=>[x+a*s-b*d,z+b*s+a*d],
      local:(X,Z)=>[(X-x)*a+(Z-z)*b,(Z-z)*a-(X-x)*b]}
  })
  const door=arch?2:4,front=edges[2],rise=arch?2.65:1.22
  function blockedAt(x,z){
    return edges.some(({local,L},n)=>{
      const [s,d]=local(x,z)
      return s>-.1&&s<L+.1&&Math.abs(d)<.15&&(n!==door||Math.abs(s-L/2)>.58)
    })
  }
  function draw(B,{box,tri,ground,glassSheet}){
    const wall=arch?'#817871':'#c6b49f',trim=arch?'#ded4c3':'#ebdfcd'
    const tile=arch?'#933e31':'#745348',top=B.eave-rise
    const place=(edge,s,d,y,w,H,D,c)=>{
      const [x,z]=edge.at(s,d)
      box(x,y+H/2,z,w,H,D,edge.yaw,c)
    }
    const uv=p.map(q=>front.local(...q))
    const left=Math.min(...uv.map(q=>q[0]))-.24,right=Math.max(...uv.map(q=>q[0]))+.24
    const back=Math.min(...uv.map(q=>q[1]))-.24,mid=(left+right)/2
    const point=(s,d,y)=>{const [x,z]=front.at(s,d);return [x,y,z]}
    const face=(a,b,c,d,color)=>{tri(a,b,c,color,true);tri(a,c,d,color,true)}
    const ridge=point(mid,.24,B.eave),end=point(mid,back+(arch?4:0),B.eave)
    for(const s of [left,right]){
      const e=point(s,.24,top),f=point(s,back,top)
      face(e,f,end,ridge,s===left?tile:arch?'#ad5140':'#866457')
      place(front,s,back/2,top-.16,.15,.2,.24-back,trim)
    }
    // Arch's small attic light sits in the gable, above the main ceiling.
    function pane(edge,s,d,y,w,h,depth){
      const corner=t=>{const [x,z]=edge.at(t,d-.035);return [x,y,z]}
      glassSheet(corner(s-w/2),corner(s+w/2),h)
      for(const side of [-1,1]){
        place(edge,s+side*(w/2+.032),d,y-.064,.064,h+.128,depth,trim)
        place(edge,s,d,y+h/2+side*(h/2+.032)-.032,w,.064,depth,trim)
      }
      place(edge,s,d,y,.042,h,depth*.65,trim)
    }
    for(const d of [.24,back]){
      const peak=d>0?ridge:end
      if(arch&&d>0){
        const sill=top+.5,head=sill+.7,a=mid-.31,b=mid+.31
        const v=(s,y)=>point(s,d,y)
        const extent=y=>(right-mid)*(B.eave-y)/rise
        const strip=(l,r,L,R,y,Y)=>face(v(l,y),v(r,y),v(R,Y),v(L,Y),wall)
        const l=mid-extent(sill),r=mid+extent(sill),L=mid-extent(head),R=mid+extent(head)
        strip(left,right,l,r,top,sill)
        strip(l,a,L,a,sill,head)
        strip(b,r,b,R,sill,head)
        tri(v(L,head),v(R,head),peak,wall,true)
        pane(front,mid,d,sill,.62,.7,.15)
      }else tri(point(left,d,top),point(right,d,top),peak,arch?tile:wall,true)
      place(front,mid,d,top-.13,right-left,.15,.18,trim)
    }
    if(arch){
      const panel=(t,d)=>point(mid+(right-mid)*t,d,B.eave-rise*t+.06)
      for(let k=0;k<8;k++){
        const d=-3-k*1.05
        face(panel(.25,d),panel(.25,d-1),panel(.72,d-1),panel(.72,d),'#374054')
      }
      place(front,.5,-4,top-.4,.62,3.5,.78,'#794938')
    }
    const entry=edges[door]
    const floor=Math.min(top-2.65,ground(...entry.at(entry.L/2,.2))+(arch?.84:.72))
    // Follow both stepped outlines, keeping the setbacks clear.
    const facets=arch?[[1,2,3],[1,3,4],[1,4,5],[1,5,0]]:
      [[1,2,3],[1,3,4],[1,4,0],[0,4,7],[7,4,5],[7,5,6]]
    for(const [y,color] of [[floor,'#9c8068'],[top,'#dfd6c6']]){
      const vertex=i=>[p[i][0],y,p[i][1]]
      for(const [a,b,c] of facets)tri(vertex(a),vertex(b),vertex(c),color,true)
    }
    edges.forEach((edge,n)=>{
      const {at,L}=edge,m=L/2,put=(...args)=>place(edge,...args)
      const low=Math.min(floor,B.base,ground(...at(0,0)),ground(...at(L,0)))-.24
      const count=Math.floor(L/2.45),sill=floor+.79,head=sill+1.21
      function span(start,end){
        let cursor=start
        const solid=to=>{
          if(to>cursor)put((cursor+to)/2,0,floor,to-cursor,top-floor,.22,wall)
        }
        for(let k=0;k<count;k++){
          const s=(k+.5)*L/count
          // The Cedar Street picture window is wider than the side bays.
          const w=!arch&&n===2?Math.min(2.65,L-.65):1.4
          const a=s-w/2,b=s+w/2
          if(a<start+.14||b>end-.14)continue
          solid(a)
          put(s,0,floor,w,sill-floor,.22,wall)
          put(s,0,head,w,top-head,.22,wall)
          pane(edge,s,0,sill,w,head-sill,.24)
          put(s,.01,sill+.83,w,.045,.11,trim)
          put(s,.04,sill-.105,w+.22,.065,.34,trim)
          cursor=b
        }
        solid(end)
      }
      put(m,0,low,L+.035,floor-low,.23,'#746962')
      if(n===door){
        span(0,m-.62)
        span(m+.62,L)
        put(m,0,floor+2.2,1.25,top-floor-2.2,.2,wall)
        for(const sign of [-1,1]){
          put(m+sign*.62,-.27,floor,.11,2.24,.72,trim)
          put(m+sign*.49,-.52,floor,.21,2.1,.06,'#56473e')
        }
        put(m,-.24,floor+2.1,1.36,.13,.72,trim)
        put(m,-.28,floor-.1,1.25,.1,.82,'#8b8072')
        put(m,.32,floor+2.34,1.84,.14,.98,'#59463e')
        for(let k=0;k<6;k++){
          const d=.17+k*.32,g=ground(...at(m,d)),y=g+(floor-g)*(6-k)/6
          put(m,d,g-.08,1.52,y-g+.08,.34,'#887567')
          for(const r of [-.72,.72]){
            put(m+r,d,y,.045,.85,.045,'#483b36')
            put(m+r,d,y+.82,.065,.065,.35,'#483b36')
          }
        }
        for(let k=0;k<6;k++){
          const d=2.18+k*.5
          put(m,d,ground(...at(m,d))-.045,1.49,.065,.51,'#b3a797')
        }
      }else span(0,L)
      put(m,.09,top-.21,L+.14,.17,.22,trim)
      if(n!==2&&n!==door)return
      for(let k=0;k<L/.48;k++){
        const s=.22+k*.48
        if(n===door&&Math.abs(s-m)<1.14)continue
        const d=arch?3.3:1.85,g=ground(...at(s,d))
        put(s,d,g-.08,.51,.18,1.25,'#62563f')
        if(arch)put(s,d,g,.53,1.3+.08*Math.sin(k),.84,'#465333')
        for(let j=0;j<12;j++){
          const a=j*2.4,[x,z]=at(s,d),r=.26+.16*Math.cos(j*4)
          const y=g+(arch?1.04:.04)
          tri([x-.09,y,z],[x+.09,y,z+.07],[x+r*Math.cos(a),y+.37+.23*Math.sin(j+1),z+r*Math.sin(a)],j%2?'#64783e':'#849354',true)
        }
      }
    })
  }
  replaceDefault(cell,h,{id:'archCedar'+id,height:arch?6.95:5.22,draw,blockedAt})
}
