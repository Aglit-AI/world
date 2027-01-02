// OSM ways in the packed Overture layer. Satellite imagery: white membrane,
// small vents, dark garden roof, terracotta walks and planted islands.
// Both are behind street buildings. Heights, courtyard openings, cladding,
// garden species and service access inferred. No street signs transferred.
import {installed,replaceDefault} from '../outline.js'

const sites=[
  [262514548,[[1684,2983],[1714,2978],[1717,3024],[1691,3028]]],
  [262514549,[[1740,3009],[1740,3007],[1749,3006],[1750,3015],[1727,3019],[1726,3011]]]
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [id,ring] of sites){
    const corners=ring.map(([u,v])=>frame.position(
      Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,
      (i+u/4096)*360/16384-180))
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==ring.length)continue
      const p=corners.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(x-a,z-b)<.7))
      if(p.every(Boolean)&&new Set(p).size===p.length)hits.push({cell,h,p})
    }
    if(hits.length!==1)continue
    const [{cell,h,p}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
      h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
      h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
      h.doors?.length||h.front?.entrance!=null||h.reconstruction||h.heritage||h.residence||
      (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    build(cell,h,p,id)
  }
}

function build(cell,h,p,id){
  const garden=id===262514549,front=garden?5:1,height=garden?3.45:5.45
  const sides=p.map(([x,z],n)=>{
    const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
    return {x,z,L,a,b,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
  })
  const door=garden?1.45:sides[front].L-3.1
  function blockedAt(x,z){
    return sides.some(({x:u,z:v,L,a,b},n)=>{
      const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
      return s>-.09&&s<L+.09&&Math.abs(d)<.16&&(n!==front||Math.abs(s-door)>.61)
    })
  }
  function draw(B,{box,tri,ground,glassSheet}){
    const top=B.eave,base=B.base,trim=garden?'#42342a':'#817c71'
    const wall=garden?'#805a42':'#b57855',cap=garden?'#625c56':'#e9e6dd'
    const point=(k,y)=>[p[k][0],y,p[k][1]]
    // The reflex corner sees every edge of the L-shaped archive.
    for(let k=1;k<p.length-1;k++){
      tri(point(0,top),point(k+1,top),point(k,top),cap,true)
      tri(point(0,top-.075),point(k,top-.075),point(k+1,top-.075),'#dfd8ca',true)
      tri(point(0,base),point(k+1,base),point(k,base),garden?'#987658':'#afa99f',true)
    }
    sides.forEach(({at,L,a,b},n)=>{
      const yaw=Math.atan2(-b,a),m=L/2
      function put(s,d,y,w,H,D,c){
        const [x,z]=at(s,d)
        if(w>0&&H>0)box(x,y+H/2,z,w,H,D,yaw,c)
      }
      const foot=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.24
      const sill=ground(...at(door,0)),head=sill+2.23
      function panel(left,right,y,end=top){
        const w=right-left,s=(left+right)/2
        put(s,0,y,w,end-y,.18,wall)
        if(y===foot)put(s,.05,foot,w,Math.min(base+.16,end)-foot,.13,'#776b5e')
        if(garden)for(let t=y+.18;t<end-.05;t+=.19)put(s,.096,t,w,.023,.025,'#634333')
      }
      if(n===front){
        const w=garden?1.32:1.95,y=garden?sill+.83:base+3.15,H=garden?1.41:.89
        const openings=[{left:door-.68,right:door+.68,entry:true}]
        for(const s of garden?[3.45,5.22]:[3,6,9,12,15]){
          if(s+w/2>L-.12||Math.abs(s-door)<w/2+.72)continue
          openings.push({left:s-w/2,right:s+w/2})
        }
        let cursor=0
        for(const {left,right,entry} of openings.sort((u,v)=>u.left-v.left)){
          panel(cursor,left,foot)
          cursor=right
          if(entry){
            panel(left,right,head)
            continue
          }
          panel(left,right,foot,y)
          panel(left,right,y+H)
          const s=(left+right)/2
          for(const jamb of [left+.035,right-.035])put(jamb,0,y,.07,H,.15,trim)
          for(const rail of [y,y+H-.07])put(s,0,rail,w-.14,.07,.15,trim)
          const pane=t=>{const [x,z]=at(t,-.025);return [x,y+.07,z]}
          glassSheet(pane(left+.07),pane(right-.07),H-.14)
          put(s,.01,y+.07,.041,H-.14,.06,'#cdc0a5')
          put(s,.01,y+H*.7,w-.14,.04,.06,'#cdc0a5')
          put(s,.12,y-.06,w+.17,.06,.31,'#cbb89b')
        }
        panel(cursor,L,foot)
        for(const side of [-1,1]){
          put(door+side*.655,-.055,sill,.08,2.26,.39,trim)
          put(door+side*.76,.18,head+.04,.07,.28,.35,trim)
        }
        put(door,-.09,head,1.42,.11,.48,trim)
        put(door,.33,head+.28,1.93,.11,.98,'#464643')
        put(door,.25,sill-.035,1.32,.04,.68,'#baab97')
        if(garden){
          // Short strips follow grade. Keep a continuous walk by the door.
          for(let k=0;k<11;k++){
            const d=.54+k*.9
            for(const s of [door,5.38]){
              const y=ground(...at(s,d))
              put(s,d,y-.058,1.18,.079,.91,'#b4785d')
            }
            if(k===0||k===9)put(3.42,d,ground(...at(3.42,d))-.05,2.8,.074,.91,'#b4785d')
          }
          for(const d of [2,4.35,6.67]){
            const y=ground(...at(3.48,d))
            put(3.48,d,y-.1,1.63,.27,1.8,'#925338')
            put(3.48,d,y+.17,1.47,.035,1.66,'#513c2c')
            for(let k=0;k<7;k++){
              const s=3.48+.47*Math.cos(k*2.4),r=d+.56*Math.sin(k*2.4)
              put(s,r,y+.2,.38,.27+(k%3)*.14,.43,['#55693c','#74834d','#394f37'][k%3])
              put(s,r,y+.43+(k%3)*.14,.23,.13,.26,k%2?'#839356':'#536639')
            }
          }
        }else{
          for(const s of [4.5,10.7,16.1]){
            put(s,-6,top,.92,.2,.96,'#a9a8a2')
            put(s,-6,top+.2,.74,.21,.78,'#d5d3c8')
            for(let k=-2;k<=2;k++)put(s+k*.11,-6,top+.41,.045,.02,.59,'#777a79')
          }
        }
      }else panel(0,L,foot)
      put(m,0,top-.1,L+.17,garden?.14:.33,garden?.37:.2,trim)
      put(m,0,top+(garden?.04:.23),L+.22,.05,garden?.42:.26,cap)
    })
  }
  replaceDefault(cell,h,{id:'walnut'+id,height,draw,blockedAt})
}
