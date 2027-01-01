// Durant Avenue, Berkeley. OSM contributors (ODbL), durantBuildings.js.
// Esri World Imagery 37.86762,-122.25810. Street View March 2025,
// 2515 and 2519 Durant. Heights, roof pitches and obscured bays estimated.
import {preserved} from '../handmade.js'
import {replaceDefault} from '../outline.js'

const fronts=[
  [431330583,7861,6506,8274,9693],
  [431330586,8112,10012,8286,11349]
]
function stock(h){
  return !preserved(h)&&[h.detailTier,h.coverageTier].every(v=>v==null||v===4)&&
    !['authored','draw','model','campusArt','claimed','owner','reserved','hidden','part',
      'plan','planOnly','edited','lift','reviewedShell','surveyHeight','profile','tiered',
      'colonnade','mappedCanopy','mappedPost','entryId','reconstruction'].some(k=>h[k])&&h.rim?.length===1
}

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const point=(a,b)=>frame.position(37.867+a/1e7,-122.259+b/1e7)
  for(const [way,a,b,c,d] of fronts){
    const id='southside/durant-blue-sky/'+way,hotel=way===431330586
    const [x,z]=point(a,b),[u,v]=point(c,d)
    const L=Math.hypot(u-x,v-z),C=(u-x)/L,S=(v-z)/L
    const near=(X,Z)=>p=>Math.hypot(p[0]-X,p[1]-Z)<1.35
    const matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(r?.some(near(x,z))&&r.some(near(u,v)))matches.push([cell,h])
    }
    if(matches.length!==1)continue
    const [cell,h]=matches[0]
    if(!stock(h))continue
    const depth=([X,Z])=>(Z-z)*C-(X-x)*S
    const along=([X,Z])=>(X-x)*C+(Z-z)*S
    const ring=h.rim[0].slice()
    if(ring.length>1&&ring[0].every((q,k)=>q===ring.at(-1)[k]))ring.pop()
    if(ring.length!==(hotel?4:12))continue
    // Normalize winding so the outward normal is (sin,-cos) in world x,z.
    if(ring.reduce((sum,[X,Z],k)=>sum+X*ring[(k+1)%ring.length][1]-Z*ring[(k+1)%ring.length][0],0)<0)ring.reverse()
    const edges=ring.map(([X,Z],k)=>{
      const [U,V]=ring[(k+1)%ring.length],w=Math.hypot(U-X,V-Z)
      const c=(U-X)/w,s=(V-Z)/w,mid=[(X+U)/2,(Z+V)/2]
      const front=depth(mid)<4.2&&c*C+s*S>.9
      const recessed=front&&depth(mid)>1.5
      const gaps=[]
      if(recessed||hotel&&front)gaps.push([w/2-.91,w/2+.91])
      return {X,Z,c,s,w,front,recessed,t:along(mid),gaps,
        local:(p,q)=>[(p-X)*c+(q-Z)*s,(p-X)*s-(q-Z)*c]}
    })
    if(edges.some(e=>!(e.w>.1))||edges.filter(e=>e.front).length!==(hotel?1:5))continue
    const doors=[...new Set([...(h.doors||[]),h.entry,h.arrivalDoor].filter(Boolean))]
    if(doors.some(p=>!Number.isFinite(p.x+p.z)))continue
    for(const p of doors){
      let best,dist=Infinity
      for(const e of edges){
        const [t,n]=e.local(p.x,p.z),d=Math.hypot(n,Math.max(0,-t,t-e.w))
        if(d<dist){best=e;dist=d}
      }
      const t=best.local(p.x,p.z)[0],r=Math.max(1.28,(p.width||0)/2+.35)
      best.gaps.push([Math.max(0,t-r),Math.min(best.w,t+r)])
    }
    for(const e of edges){
      e.spans=[]
      let left=0
      for(const [a,b] of e.gaps.sort((a,b)=>a[0]-b[0])){
        if(a>left)e.spans.push([left,a])
        left=Math.max(left,b)
      }
      if(left<e.w)e.spans.push([left,e.w])
    }
    const entrances=doors.slice()
    for(const e of edges)if(e.recessed||hotel&&e.front){
      const x=e.X+e.c*e.w/2,z=e.Z+e.s*e.w/2
      if(!doors.some(d=>Math.hypot(d.x-x,d.z-z)<1.5))
        entrances.push({x,z,normal:Math.atan2(e.s,-e.c),length:1.82,primary:!entrances.length,glazedEntry:true})
    }
    const height=hotel?10.65:4.05
    const posts=hotel?[.38,L/3+.13,2*L/3-.13,L-.38].filter(t=>
      edges.find(e=>e.front).spans.some(([a,b])=>t>a+.24&&t<b-.24)):[]
    function blockedAt(X,Z){
      for(const e of edges){
        const [t,n]=e.local(X,Z)
        if(Math.abs(n)<.19&&e.spans.some(([a,b])=>t>=a-.04&&t<=b+.04))return true
      }
      return Math.abs(depth([X,Z])+2.12)<.24&&posts.some(t=>Math.abs(along([X,Z])-t)<.23)
    }
    function draw(b,{box}){
      const y=b.base,H=b.eave-y
      b.doors.push(...entrances)
      const ivory='#eee9db',iron='#302e30',glass='#33444a',slate='#515861'
      const part=(t,n,r,w,D,h,color)=>box(x+C*t+S*n,y+r,z+S*t-C*n,w,h,D,-Math.atan2(S,C),color)
      const D=Math.max(...b.rim[0].map(depth))
      // A continuous deck over the recessed walks, with a taller central roof.
      part(L/2,-D/2,H-.09,L,D,.18,hotel?'#eeeae3':'#77736a')
      for(const e of edges){
        const {X,Z,c,s,w,front,recessed,t,spans}=e
        const piece=(a,n,r,W,d,h,color)=>box(X+c*a+s*n,y+r,Z+s*a-c*n,W,h,d,-Math.atan2(s,c),color)
        const color=hotel?slate:!front?'#a99a84':recessed?iron:t<L*.3?'#b54136':t<L*.7?'#91342a':'#d26831'
        const top=hotel?3.54:3.15
        piece(w/2,0,(H+top)/2,w+.04,.25,H-top,color)
        piece(w/2,0,H+.04,w+.08,.32,.12,hotel?ivory:iron)
        for(const [a,b] of spans){
          const W=b-a
          if(W<.01)continue
          if(!front||W<1.1||recessed){
            piece((a+b)/2,0,(top-.64)/2,W,.25,top+.64,color)
            continue
          }
          const count=Math.max(1,Math.round(W/(hotel?2.3:1.47))),pitch=W/count
          for(let k=0;k<count;k++){
            const q=a+pitch*(k+.5),sill=hotel?1.05:.61
            if(!hotel&&t<L*.3&&k===0){piece(q,0,(top-.64)/2,pitch,.25,top+.64,color);continue}
            piece(q,0,(sill-.64)/2,pitch,.25,sill+.64,color)
            piece(q,0,(sill+top)/2,pitch,.09,top-sill,glass)
            for(const sign of [-1,1])piece(q+sign*(pitch/2-.07),.04,(sill+top)/2,.14,.2,top-sill,hotel?ivory:iron)
            piece(q,.09,top-.49,pitch,.12,.09,hotel?ivory:iron)
            piece(q,.1,sill,pitch,.19,.1,hotel?ivory:iron)
          }
        }
        if(e.gaps.length)piece(w/2,.01,top-.24,w,.18,.48,iron)
        if(hotel){
          const bays=front?3:Math.max(3,Math.round(w/4.25))
          function sash(q,r,W,h){
            piece(q,.15,r,W,.11,h,ivory)
            piece(q,.22,r,W-.16,.06,h-.17,glass)
            piece(q,.27,r+.08,W-.08,.05,.065,ivory)
            piece(q,.26,r-h/2,W+.14,.23,.09,ivory)
          }
          for(let k=0;k<bays;k++){
            const q=w*(k+.5)/bays
            if(front){
              sash(q,H-1.36,1.15,.65)
              for(const offset of [-.78,.78])sash(q+offset,5.94,1.04,1.98)
            }else{
              for(const r of [5.42,8.63])sash(q,r,1.19,1.65)
              if(spans.some(([a,b])=>q>a+.7&&q<b-.7))sash(q,2.04,1.19,1.65)
            }
          }
        }else if(front){
          if(recessed)piece(w/2,1.34,3.41,w,2.82,.26,'#e8dac0')
          else{
            for(let k=0;k<16;k++)piece(w/2,.32-k*.26,H+.08+k*.084,w,.29,.12,'#393635')
            piece(w/2,.42,H,w,.19,.18,iron)
          }
        }
      }
      if(hotel){
        for(const t of posts){
          part(t,2.12,2.02,.44,.48,4.2,ivory)
          part(t,2.12,6.04,.44,.48,3.72,ivory)
          part(t,2.12,7.74,.66,.64,.22,iron)
        }
        for(const r of [4.12,7.98]){
          part(L/2,1.15,r,L+.24,2.54,.32,iron)
          part(L/2,2.45,r-.08,L+.35,.17,.13,ivory)
        }
        for(let k=0;k<61;k++)part(.25+(L-.5)*k/60,2.17,4.79,.074,.09,1.05,ivory)
        part(L/2,2.17,5.32,L,.2,.12,ivory)
        part(L/2,.08,H-.14,L+.28,.46,.22,ivory)
        part(L/2,.08,H+.04,L+.46,.63,.16,iron)
      }else{
        part(L/2,-14.4,H+.71,L-.48,20,1.42,'#858178')
        for(const t of [.28,.5,.71])part(t*L,-26,H+.28,1.48,1.9,.46,'#d2cfc2')
        part(.49*L,1.21,3.83,.295*L,1.34,.94,'#93362e')
        part(.49*L,.74,5.57,5.68,.24,1.67,'#373334')
      }
    }
    const shell=replaceDefault(cell,h,{id,height,draw,blockedAt})
    shell.levels=hotel?3:1
    shell.pitched=false
  }
}
