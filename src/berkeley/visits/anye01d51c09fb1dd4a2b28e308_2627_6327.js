// Shattuck at Dwight, OSM 43046096. October 2025 Street View looking west
// from 37.8636176,-122.2674212 and Google satellite 37.86357,-122.26774.
// Height, entry depth, rear finish and obscured northern bay inferred.
// Neighbours own 43046094, 43046095 and the street planting.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const south=frame.position(37.863548,-122.2676116)
  const north=frame.position(37.8636112,-122.2676191)
  const near=([x,z],[a,b])=>Math.hypot(x-a,z-b)<1.1
  const matches=new Map()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1)continue
    const r=h.rim[0]
    r.forEach((p,n)=>{
      const q=r[(n+1)%r.length]
      if(near(p,south)&&near(q,north))matches.set(h,[cell,n,p,q])
      if(near(q,south)&&near(p,north))matches.set(h,[cell,n,q,p])
    })
  }
  if(matches.size!==1)return
  const [[h,[cell,front,[x,z],[u,v]]]]=matches
  if(preserved(h)||h.authored||h.campusArt||h.part||h.planOnly||h.model||
    h.profile||h.draw||h.edited||h.hidden||h.reviewedShell||h.surveyHeight||
    h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.lift||h.tiered||
    h.entry||h.arrivalDoor||h.steps||h.residence||h.anchor||h.doors?.length||
    h.plan||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4))return
  const ring=h.rim[0],w=Math.hypot(u-x,v-z),yaw=Math.atan2(z-v,u-x)
  const c=Math.cos(yaw),s=Math.sin(yaw),door=.39*w,side=.866*w
  const edges=ring.map(([a,b],k)=>{
    const [e,f]=ring[(k+1)%ring.length]
    return {a,b,e,f,L:Math.hypot(e-a,f-b)}
  })
  function blockedAt(X,Z){
    const t=(X-x)*c-(Z-z)*s,d=(X-x)*s+(Z-z)*c
    if(d>-.72&&d<.16){
      if(Math.abs(t-door)<.83||Math.abs(t-side)<.49)return false
      if(Math.abs(t-door)<1.05||Math.abs(t-side)<.69)return true
    }
    return edges.some(({a,b,e,f,L})=>{
      if(!L)return false
      const k=Math.max(0,Math.min(1,((X-a)*(e-a)+(Z-b)*(f-b))/(L*L)))
      return Math.hypot(X-a-k*(e-a),Z-b-k*(f-b))<.14
    })
  }
  function draw(b,{box,tri,glassSheet}){
    const H=b.eave-b.base,rose='#9c3955',sage='#a4ae78',ink='#292425'
    function panel(t,y,d,W,height,depth,color,angle=0){
      box(x+c*t+s*d,b.base+y,z-s*t+c*d,W,height,depth,yaw+angle,color)
    }
    // A single clear sheet recessed between the two jambs of each opening.
    function pane(t,d,width,sill,head,angle=0){
      const X=x+c*t+s*d,Z=z-s*t+c*d
      const dx=Math.cos(yaw+angle)*width/2,dz=-Math.sin(yaw+angle)*width/2
      glassSheet([X-dx,b.base+sill,Z-dz],[X+dx,b.base+sill,Z+dz],head-sill)
    }
    edges.forEach(({a,b:B,e,f,L},k)=>{
      if(!L)return
      const angle=Math.atan2(B-f,e-a),X=(a+e)/2,Z=(B+f)/2
      if(k!==front)box(X,b.base+H/2-.45,Z,L,H+.9,.15,angle,'#aa7775')
      box(X,b.eave,Z,L,.11,.23,angle,'#c7b590')
      if(k>0&&k<ring.length-1){
        // Keep the plan open for interiors. Floor heights inferred from the bay sill.
        for(const [y,color] of [[-.015,'#b49679'],[3.69,'#b89c7a'],[H-.26,'#eeeae0']]){
          const point=([X,Z])=>[X,b.base+y,Z]
          const A=point(ring[0]),P=point(ring[k]),Q=point(ring[k+1])
          tri(A,P,Q,color);tri(A,Q,P,color)
        }
      }
    })
    // Open the upper wall from jamb to jamb behind both projecting bays.
    panel(w/2,3.535,-.1,w,.37,.2,rose)
    panel(w/2,(H+6.87)/2,-.1,w,H-6.87,.2,rose)
    for(const [l,r] of [[0,.0365],[.4775,.5225],[.9635,1]])
      panel((l+r)*w/2,5.295,-.1,(r-l)*w,3.15,.2,rose)
    for(const [y,d,color] of [[H-.12,.32,'#c8ae89'],[H-.29,.25,'#80654f'],[H-.47,.37,sage],[3.4,.25,'#74293f']])
      panel(w/2,y,.04,w,.11,d,color)
    for(const [l,r] of [[0,.055*w],[.708*w,side-.61],[side+.61,w]])
      panel((l+r)/2,1.28,0,r-l,4.2,.18,rose)
    for(const [l,r] of [[.055*w,door-.94],[door+.94,.708*w]]){
      panel((l+r)/2,.01,0,r-l,1.22,.18,ink)
      for(const edge of [l+.03,r-.03])panel(edge,1.98,0,.06,2.74,.17,sage)
      pane((l+r)/2,-.04,r-l-.12,.65,3.31)
      for(const y of [.64,2.55,3.31])panel((l+r)/2,y,.02,r-l,.068,.13,sage)
    }
    for(const [t,r] of [[door,.94],[side,.61]]){
      for(const sign of [-1,1]){
        panel(t+sign*r,1.64,-.28,.12,3.43,.68,sage)
        const mid=t+sign*r/2
        panel(mid,.44,-.57,r,.86,.09,sage)
        panel(mid,2.67,-.57,r,.42,.09,sage)
        for(const edge of [-1,1])panel(mid+edge*(r-.08)/2,1.665,-.57,.08,1.59,.09,sage)
        pane(mid,-.585,r-.16,.87,2.46)
        panel(t+sign*.1,1.12,-.46,.035,.28,.06,'#d6bf90')
      }
      pane(t,-.59,2*r-.12,2.88,3.285)
      panel(t,3.33,-.3,2*r,.09,.62,sage)
    }
    for(const t of [w*.257,w*.743]){
      for(const [offset,d,length,angle] of [[0,.63,w*.163,0],[-.151*w,.315,Math.hypot(.139*w,.63),-Math.atan2(.63,.139*w)],[.151*w,.315,Math.hypot(.139*w,.63),Math.atan2(.63,.139*w)]]){
        const face=(y,D,W,hgt,col)=>panel(t+offset+Math.sin(angle)*D,y,d+Math.cos(angle)*D,W,hgt,.095,col,angle)
        face(4.1,0,length,.78,rose)
        face(6.65,0,length,.44,rose)
        for(const y of [4.54,6.38])face(y,0,length,.1,sage)
        for(const sign of [-1,1]){
          const shift=sign*(length-.12)/2
          panel(t+offset+Math.cos(angle)*shift,5.46,d-Math.sin(angle)*shift,.12,1.74,.095,sage,angle)
        }
        pane(t+offset-.02*Math.sin(angle),d-.02*Math.cos(angle),length-.24,4.59,6.33,angle)
        face(5.88,.025,length-.24,.055,sage)
        face(6.91,.06,length+.07,.105,sage)
      }
      for(const y of [3.72,6.87]){
        for(let n=0;n<8;n++){
          const D=(n+.5)*.08
          panel(t,y,D,w*(.441-.278*D/.64),.09,.083,y>5?'#b5a789':rose)
        }
      }
    }
  }
  replaceDefault(cell,h,{id:'shattuck-43046096',height:8.18,draw,blockedAt})
}
