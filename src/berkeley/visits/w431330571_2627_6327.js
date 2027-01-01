// OSM contributors (ODbL), durantBuildings. Esri World Imagery at 37.86838,-122.26004.
// Street View, March 2025: 2460 and 2456 Bancroft. Heights, door positions,
// rear walls, equipment and upper setback estimated. 431330571 belongs to Fall Rush.
import {installed,replaceDefault} from '../outline.js'

const fronts=[
  [431330574,15042,-11510,15266,-9800,7.65],
  [431330580,14804,-13224,15000,-11736,6.78]
]
function eligible(h){
  return !installed(h)&&h.unknown&&!h.levels&&!h.hidden&&!h.lift&&!h.tiered&&
    !h.owner&&!h.reserved&&!h.claimed&&!h.entry&&!h.entryId&&!h.arrivalDoor&&
    !h.doors?.length&&!h.plan&&!h.part&&!h.planOnly&&!h.model&&!h.draw&&
    !h.profile&&!h.edited&&!h.reviewedShell&&!h.surveyHeight&&!h.colonnade&&
    !h.mappedCanopy&&!h.mappedPost&&!h.residence&&!h.anchor&&!h.roofHeight&&
    (h.detailTier==null||h.detailTier===4)&&(h.coverageTier==null||h.coverageTier===4)&&
    h.rim?.length===1&&(!h.shape||h.shape==='flat')
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const point=(a,b)=>frame.position(37.867+a/1e7,-122.259+b/1e7)
  for(const [way,a,b,c,d,height] of fronts){
    const A=point(a,b),B=point(c,d),hits=[]
    const near=([x,z],[u,v])=>Math.hypot(x-u,z-v)<1.3
    for(const cell of new Set(data.cells.values()))for(const h of cell.houses){
      const r=h.rim?.[0]
      if(!r)continue
      const edge=r.findIndex((p,k)=>{
        const q=r[(k+1)%r.length]
        return near(p,A)&&near(q,B)||near(p,B)&&near(q,A)
      })
      if(edge>=0)hits.push({cell,h,edge})
    }
    if(hits.length!==1||!eligible(hits[0].h))continue
    const {cell,h,edge}=hits[0],rim=h.rim[0],bank=way===431330574
    let p=rim[edge],q=rim[(edge+1)%rim.length]
    if(!near(p,A))[p,q]=[q,p]
    const [x,z]=p,L=Math.hypot(q[0]-x,q[1]-z),C=(q[0]-x)/L,S=(q[1]-z)/L
    const local=([u,v])=>[(u-x)*C+(v-z)*S,(v-z)*C-(u-x)*S]
    const world=(t,r)=>[x+t*C-r*S,z+t*S+r*C]
    // Local coordinates run west to east and then inland. Both mesh and
    // collision consume these same segments, including the recessed jambs.
    const runs=[],posts=[],front=bank?2.12:.08
    const gaps=bank?[[.49*L,.49*L+1.85]]:[[.125*L,.125*L+1.45],[.825*L,.825*L+1.6]]
    function wall(a,b){runs.push([a,b])}
    for(let k=0;k<rim.length;k++)if(k!==edge)wall(local(rim[k]),local(rim[(k+1)%rim.length]))
    const sides=runs.length
    if(bank){
      wall([0,0],[0,front]);wall([L,0],[L,front])
      posts.push(.55,.34*L,.66*L,L-.55)
    }
    let prev=0
    for(const [l,r] of gaps){
      wall([prev,front],[l,front])
      wall([l,front],[l,front+.74]);wall([r,front],[r,front+.74])
      prev=r
    }
    wall([prev,front],[L,front])
    function blockedAt(u,v){
      const [t,r]=local([u,v])
      if(posts.some(m=>Math.abs(t-m)<.3&&Math.abs(r-.36)<.32))return true
      return runs.some(([[a,b],[c,d]])=>{
        const dx=c-a,dz=d-b
        const f=Math.max(0,Math.min(1,((t-a)*dx+(r-b)*dz)/(dx*dx+dz*dz||1)))
        return Math.hypot(t-a-f*dx,r-b-f*dz)<.21
      })
    }
    function draw(b,{box,tri,ground,T}){
      const Y=b.base??ground(x,z),H=(b.eave??Y+height)-Y
      const top=bank?H:3.72,yaw=-Math.atan2(S,C)
      const stone='#b4a899',cream='#e1d9c6',iron='#373533',sage='#89a363'
      function part(t,r,y,w,h,d,color){
        const [X,Z]=world(t,r)
        box(X,Y+y,Z,w,h,d,yaw,color)
      }
      function panel(l,r,lo,hi,depth,color,thick=.14){
        if(r>l&&hi>lo)part((l+r)/2,depth,(lo+hi)/2,r-l,hi-lo,thick,color)
      }
      function glazing(l,r,lo,hi,n,depth){
        const w=(r-l)/n
        for(let k=0;k<n;k++){
          const a=l+k*w
          panel(a,a+w,lo,hi,depth,k%3?'#46585b':'#596665',.06)
          panel(a,a+.065,lo,hi,depth-.04,iron)
        }
        for(const y of [lo,hi])panel(l,r,y-.045,y+.045,depth-.04,iron)
      }
      // Exact side and rear returns, including the western footprint's notches.
      for(const [[a,b],[c,d]] of runs.slice(0,sides)){
        const [X,Z]=world((a+c)/2,(b+d)/2)
        box(X,Y+(top-.55)/2,Z,Math.hypot(c-a,d-b),top+.55,.18,
          yaw-Math.atan2(d-b,c-a),bank?'#948574':cream)
      }
      const ring=b.rim[0]
      for(const f of T.ShapeUtils.triangulateShape(ring.map(([u,v])=>new T.Vector2(u,v)),[])){
        const [a,b,c]=f.map(k=>[ring[k][0],Y+top,ring[k][1]])
        tri(a,c,b,bank?'#dcd0bb':'#afa698',true)
      }
      // A lintel bridges each opening. No geometry crosses the walking gap.
      for(const [l,r] of gaps){
        for(const t of [l,r])part(t,front+.37,1.39,.11,2.78,.82,bank?iron:sage)
        panel(l,r,2.7,2.82,front+.37,iron,.82)
        glazing(l,r,2.82,3.16,2,front)
      }
      if(bank){
        const e=H-1.18,end=.29*L,[l,r]=gaps[0]
        panel(0,end,-.38,e,front,'#605147')
        for(const f of [.34,.66]){
          const t=end*f
          part(t,front-.14,1.24,1.15,2.48,.27,'#9e4037')
          part(t,front-.29,1.33,.78,.68,.08,'#323636')
        }
        for(const [a,b] of [[end,l],[r,L]]){
          panel(a,b,-.42,.31,front,iron)
          glazing(a,b,.31,3.16,Math.round((b-a)/1.05),front)
        }
        panel(end,L,3.16,3.45,front,iron)
        glazing(end,L,3.45,e,10,front)
        for(const t of posts)part(t,.36,e/2-.12,.38,e+.24,.4,stone)
        part(L/2,1.08,e,L, .19,2.36,'#805d42')
        panel(0,L,e,H,0,stone,.3)
        for(let k=0;k<24;k++)part((k+.5)*L/24,-.16,e+.59,.39,.91,.045,'#988e82')
        panel(0,L,H,H+.12,0,iron,.42)
        for(const t of [.44*L,.63*L]){
          part(t,23,H+.28,1.16,.56,1.42,'#807c73')
          for(let k=-2;k<=2;k++)part(t+k*.18,23,H+.58,.1,.06,1.1,iron)
        }
      }else{
        const [[a,b],[l,r]]=gaps,start=.33*L
        // Street photo shows a security gate. Model it folded back for access.
        for(const [m,n] of [[0,a],[b,start]]){
          panel(m,n,-.25,2.62,front+.22,'#494147')
          panel(m,n,2.62,3.16,front,cream)
          for(let t=m+.06;t<n;t+=.14)part(t,front-.03,1.28,.042,2.66,.09,iron)
          for(const y of [.24,1.36,2.54])panel(m,n,y,y+.055,front-.1,iron)
        }
        panel(0,start,2.62,2.82,front-.09,iron)
        for(const t of [a-.11,b+.11])part(t,front+.32,1.29,.21,2.58,.73,iron)
        for(const [m,n,count] of [[start,l,2],[r,L,1]]){
          panel(m,n,-.24,1.2,front,cream)
          panel(m,n,0,.24,front-.09,sage)
          glazing(m,n,1.2,3.16,count*2,front)
          for(let k=0;k<=count;k++)part(m+k*(n-m)/count,front-.12,1.59,.13,3.18,.18,sage)
        }
        panel(0,L,3.16,top,0,cream,.36)
        panel(start,L,3.49,3.56,-.21,'#7088a1')
        const peach='#be8e71',left=.22*L,right=.93*L,back=5.1,depth=12
        for(const t of [left,right])part(t,back+depth/2,(H+top)/2,.15,H-top,depth,peach)
        panel(left,right,top,H,back+depth,peach)
        panel(left,right,top,top+.72,back,peach)
        panel(left,right,top+2.29,H,back,peach)
        let cursor=left
        for(const f of [.285,.72,.87]){
          const t=L*f,w=1.22
          panel(cursor,t-w/2,top+.72,top+2.29,back,peach)
          glazing(t-w/2,t+w/2,top+.72,top+2.29,2,back+.06)
          cursor=t+w/2
        }
        panel(cursor,right,top+.72,top+2.29,back,peach)
        part((left+right)/2,back+depth/2,H,right-left+.38,.17,depth+.4,cream)
        part(.76*L,2,top+.28,2.54,.52,.58,'#898982')
        part(.83*L,2,top+.71,.78,.42,.78,'#626765')
        part(.83*L,2,top+.98,.94,.14,.94,'#adb0ae')
      }
    }
    const host=replaceDefault(cell,h,{id:'southside/bancroft-west/'+way,height,draw,blockedAt})
    host.pitched=false
    host.levels=2
  }
}
