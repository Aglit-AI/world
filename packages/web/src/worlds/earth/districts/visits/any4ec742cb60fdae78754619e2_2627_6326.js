// Spruce at Virginia. OSM way coordinates in 1e-7 degrees relative to 37.877,-122.266.
// March 2025 street view and overhead imagery. Rear openings, porch depths and heights inferred.
import {installed,replaceDefault} from '../outline.js'
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  install(data,frame,440425820,[[2289,506],[2391,2476],[1477,2568],[1444,1951],[1325,1966],[1187,1711],[1071,1671],[1050,973],[1160,852],[1152,688],[1378,669],[1373,580]])
  install(data,frame,440425829,[[4084,973],[4189,2595],[3376,2679],[3339,2106],[3056,2136],[2988,1087],[3539,1030],[3532,918],[4024,867],[4031,979]])
}
function install(data,frame,way,points){
  const north=way===440425829
  const p=points.map(([a,b])=>frame.position(37.877+a/1e7,-122.266+b/1e7))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(!r||h.rim.length!==1)continue
    const near=([x,z],q)=>q.some(([u,v])=>Math.hypot(u-x,v-z)<1.05)
    if(String(h.id)===String(way)||r.every(q=>near(q,p))&&p.every(q=>near(q,r)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
    h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
    h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||
    h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
    (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const rim=h.rim[0]
  const area=rim.reduce((s,[x,z],k)=>s+x*rim[(k+1)%rim.length][1]-z*rim[(k+1)%rim.length][0],0)
  const ring=area>0?rim:rim.slice().reverse()
  const edges=ring.map(([x,z],k)=>{
    const [u,v]=ring[(k+1)%ring.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
    return {x,z,a,b,L,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
  })
  if(edges.some(e=>e.L<.01))return
  const closest=([x,z])=>edges.reduce((best,e)=>Math.hypot(x-e.x,z-e.z)<Math.hypot(x-best.x,z-best.z)?e:best)
  const front=closest(p[1]),entry=closest(p[north?3:2]),side=closest(p[0])
  if(entry.L<2||front.L<5||entry===front)return
  function blockedAt(x,z){
    return edges.some(e=>{
      const {x:u,z:v,a,b,L}=e,s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
      if(s<0||s>L)return false
      if(e===side&&!north&&Math.abs(d-1.45)<.1)return true
      if(e===front&&north&&Math.abs(d-1.4)<.1)return true
      if(e===entry&&Math.abs(s-L/2)<.79)return Math.abs(d+.68)<.1
      return Math.abs(d)<.14
    })
  }
  function draw(B,{box,tri,ground,glassSheet,T}){
    const wall=north?'#eadbc0':'#ece9da',trim=north?'#643f2b':'#395e50'
    const roof=north?'#945f42':'#626875',base=B.base,top=B.eave-2.05
    // The front range runs along the north wall. The deeper west wing
    // crosses it, leaving the southeast entrance court below the valley.
    function hip(left,right,back,forward,rise){
      const w=right-left,d=forward-back,run=Math.min(w,d)*.47
      const vertex=(u,v,y=top+.09)=>{
        const [x,z]=side.at(u,-v)
        return [x,y,z]
      }
      const corners=[vertex(left,back),vertex(right,back),vertex(right,forward),vertex(left,forward)]
      const a=vertex(w>d?left+run:(left+right)/2,w>d?(back+forward)/2:back+run,top+rise)
      const b=vertex(w>d?right-run:(left+right)/2,w>d?(back+forward)/2:forward-run,top+rise)
      const ridge=w>d?[a,b,b,a]:[a,a,b,b]
      for(let k=0;k<4;k++){
        const j=(k+1)%4
        tri(corners[j],corners[k],ridge[k],roof,true)
        if(ridge[k]!==ridge[j])tri(corners[j],ridge[k],ridge[j],roof,true)
      }
    }
    const depth=([x,z])=>(z-side.z)*side.a-(x-side.x)*side.b
    const width=([x,z])=>(x-side.x)*side.a+(z-side.z)*side.b
    hip(-.48,side.L+.48,-.48,depth(p[2])+.49,2.05)
    hip(north?-1.28:1.32,width(p[north?4:6])+.46,north?1.2:-.42,Math.max(...p.map(depth))+.45,1.91)
    // Fit the concave outline. Both sides of the upper deck remain visible.
    const faces=T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[])
    for(const y of [base+.04,base+3.32,top-.04]){
      for(const face of faces){
        const [a,b,c]=face.map(i=>[ring[i][0],y,ring[i][1]])
        tri(a,c,b,y>top-.1?'#e5dece':'#aa8969',true)
      }
    }
    for(const e of edges){
      const {a,b,L,at}=e,m=L/2
      function put(s,d,y,w,h,t,c){
        const [x,z]=at(s,d)
        if(w>0&&h>0)box(x,y+h/2,z,w,h,t,Math.atan2(-b,a),c)
      }
      const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.35
      const door=e===entry,step=base+(north?.27:.86)
      function pane(s,d,y,w,h){
        const point=u=>{const [x,z]=at(u,d);return [x,y,z]}
        glassSheet(point(s-w/2),point(s+w/2),h)
      }
      if(door){
        for(const k of [-1,1]){
          put(m+k*(m+.8)/2,0,low,m-.8,step+2.4-low,.22,wall)
          put(m+k*.8,-.34,step,.13,2.45,.72,wall)
          put(m+k*.68,-.57,step,.1,2.35,.13,trim)
        }
        // Closed recessed door, with a clear light between solid rails.
        put(m,-.68,step,1.6,1.05,.09,trim)
        put(m,-.68,step+2.1,1.6,.3,.09,trim)
        for(const k of [-1,1])put(m+k*.6725,-.68,step+1.05,.255,1.05,.09,trim)
        pane(m,-.68,step+1.05,1.09,1.05)
        put(m,-.33,low,1.7,step-low,.85,'#afa898')
        const n=north?2:6
        for(let k=0;k<n;k++){
          const d=.17+k*.31,y=ground(...at(m,d))-.12
          put(m,d,y,1.85,(step-y)*(1-k/n),.33,'#b9b0a1')
          for(const j of [-1,1])put(m+j*.95,d,y,.16,(step-y)*(1-k/n)+.67,.33,wall)
        }
      }
      put(m,.23,top-.18,L+.6,.2,.67,trim)
      put(m,.27,top+.02,L+.65,.09,.68,roof)
      const bays=L<2.1?0:Math.max(1,Math.round(L/(e===front?4.6:3.6)))
      // Continuous lower and upper spandrels, interrupted only at real openings.
      let bottom=door?step+2.4:low
      for(let floor=door?1:0;floor<2&&bays;floor++){
        const y=base+1.17+floor*3.16
        put(m,0,bottom,L+.025,y-bottom,.23,wall)
        let start=0
        for(let j=0;j<bays;j++){
          const s=(j+.5)*L/bays,w=Math.min(L/bays-.72,e===front?2.75:1.68)
          const left=s-w/2
          put((start+left)/2,0,y,left-start,1.59,.23,wall)
          start=s+w/2
          for(const k of [-1,1])put(s+k*(w/2-.045),.035,y,.09,1.59,.16,trim)
          for(const h of [0,1.5])put(s,.035,y+h,w-.18,.09,.16,trim)
          pane(s,-.025,y+.09,w-.18,1.41)
          put(s,.12,y-.045,w+.19,.09,.21,trim)
          put(s,.018,y+.79,w-.18,.055,.075,trim)
          for(const f of (w>2?[-.27,.27]:[0]))put(s+w*f,.018,y+.09,.057,1.41,.075,trim)
          for(let t=1;t<6;t++)put(s+w*(t/6-.5),.012,y+.83,.022,.67,.048,trim)
        }
        put((start+L)/2,0,y,L-start,1.59,.23,wall)
        bottom=y+1.59
      }
      put(m,0,bottom,L+.025,top-bottom,.23,wall)
      if(e===front||(!north&&e===side)){
        const fence=north||e===side,d=north?1.4:1.45
        for(let k=0;k<L;k+=1.55){
          const w=Math.min(1.55,L-k),s=k+w/2,y=ground(...at(s,d))
          if(fence){
            put(k,d,y-.15,.15,north?1.28:1.86,.16,north?'#bcad94':'#684939')
            for(let j=0;j<(north?5:9);j++)put(s,d,y+.1+j*.176,w,.15,.085,'#664a3c')
          }
          const g=ground(...at(s,.8))
          put(s,.79,g-.075,w,.105,1.16,north?'#675440':'#849254')
          if(k%4<2)for(let t=0;t<7;t++){
            const u=s+.38*Math.sin(t*2.4),r=.55-.035*t
            put(u,.84+.27*Math.cos(t*2.4),g+.115*t,r,.48,r,t<3?'#475831':t<6?'#728043':north?'#daaa56':'#bf8295')
          }
        }
      }
    }
    if(north){
      const [x,z]=front.at(2,-2)
      box(x,B.eave-.46,z,.87,2.48,.71,0,wall)
      box(x,B.eave+.8,z,1.03,.12,.84,0,trim)
    }
  }
  replaceDefault(cell,h,{id:'spruce'+(north?'1640':'1650'),height:north?8.8:9.05,draw,blockedAt})
}
