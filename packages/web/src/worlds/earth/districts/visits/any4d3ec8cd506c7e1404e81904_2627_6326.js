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
  function draw(B,{box,tri,ground}){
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
    for(const d of [.24,back]){
      const peak=d>0?ridge:end
      tri(point(left,d,top),point(right,d,top),peak,d<0&&arch?tile:wall,true)
      place(front,mid,d,top-.13,right-left,.15,.18,trim)
    }
    if(arch){
      const panel=(t,d)=>point(mid+(right-mid)*t,d,B.eave-rise*t+.06)
      for(let k=0;k<8;k++){
        const d=-3-k*1.05
        face(panel(.25,d),panel(.25,d-1),panel(.72,d-1),panel(.72,d),'#374054')
      }
      place(front,mid, .28,top+.42,.78,.86,.09,trim)
      for(const s of [-.17,.17])place(front,mid+s,.34,top+.5,.27,.7,.06,'#424956')
      place(front,.5,-4,top-.4,.62,3.5,.78,'#794938')
    }
    edges.forEach((edge,n)=>{
      const {at,L}=edge,m=L/2,put=(...args)=>place(edge,...args)
      const low=Math.min(B.base,ground(...at(0,0)),ground(...at(L,0)))-.24
      const floor=Math.min(top-2.65,ground(...at(m,.2))+(arch?.84:.72))
      const pier=(s,w)=>{
        put(s,0,low,w,floor-low,.23,'#746962')
        put(s,0,floor,w,top-floor,.18,wall)
      }
      if(n===door){
        pier((m-.62)/2,m-.62);pier(L-(m-.62)/2,m-.62)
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
      }else pier(m,L+.035)
      put(m,.09,top-.21,L+.14,.17,.22,trim)
      const count=Math.floor(L/2.45)
      for(let k=0;k<count;k++){
        const s=(k+.5)*L/count
        if(n===door&&Math.abs(s-m)<1.5)continue
        const y=Math.min(floor+.71,top-1.66)
        put(s,.11,y,1.53,1.38,.1,trim)
        for(const t of [-.35,.35])put(s+t,.17,y+.08,.64,1.21,.05,'#48585e')
        put(s,.21,y+.91,1.4,.055,.045,trim)
        put(s,.15,y-.07,1.68,.09,.3,trim)
      }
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
