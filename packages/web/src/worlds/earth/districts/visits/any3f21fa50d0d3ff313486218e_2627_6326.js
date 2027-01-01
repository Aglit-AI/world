// EFTO-4602. OSM 128463201, Esri World Imagery 37.875715,-122.258025,
// Hearst panorama hif0_9IAIMYRf8o-3MLEYg (Oct 2025). Rear openings,
// courtyard door position, grades and roof pitches inferred. Leave 128463202 alone.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  // OpenFreeMap 20261227, tile 14/2627/6326. Vector features omit way IDs.
  const outline=[[3691,3861],[3731,3854],[3732,3860],[3744,3857],[3748,3880],
    [3741,3881],[3743,3895],[3729,3898],[3734,3923],[3724,3925],[3724,3930],
    [3714,3931],[3705,3886],[3695,3888]].map(([x,y])=>frame.position(
      Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,
      (i+x/4096)*360/16384-180))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(h.rim?.length!==1||r.length!==outline.length)continue
    if(outline.every(([x,z])=>r.some(([a,b])=>Math.hypot(x-a,z-b)<.55)))matches.push({cell,h})
  }
  if(matches.length!==1)return
  const [{cell,h}]=matches
  if(installed(h)||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||
    h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.hidden||h.lift||
    h.tiered||h.entry||h.interior||h.rooms?.length||h.doors?.length||h.front?.entrance!=null||
    h.reconstruction||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const ring=h.rim[0],start=frame.position(37.875847,-122.2580346)
  const n=ring.findIndex(([x,z])=>Math.hypot(x-start[0],z-start[1])<.8)
  if(n<0)return
  const at=k=>ring[(n+k+14)%14],dir=at(1)[1]>at(-1)[1]?1:-1
  const p=ring.map((_,k)=>at(dir*k))
  const edges=p.map(([x,z],k)=>{
    const [X,Z]=p[(k+1)%14],w=Math.hypot(X-x,Z-z),u=(X-x)/w,v=(Z-z)/w
    return {x,z,u,v,w,yaw:Math.atan2(-v,u),pos:(s,d=0)=>[x+u*s-v*d,z+v*s+u*d]}
  })
  if(edges[2].w<20||edges[2].w>24||edges[3].w<4||edges[3].w>6)return
  const entry=4.2,H=6.45
  function blockedAt(x,z){
    const [a,b]=p[3],{u,v}=edges[3],s=(x-a)*u+(z-b)*v,d=(z-b)*u-(x-a)*v
    if((s>=-3.65&&s<=7.87&&Math.abs(d-1.85)<.18)||(Math.abs(s+6.1)<2.28&&Math.abs(d-2.22)<.17))return true
    return edges.some(({x:a,z:b,u,v,w},k)=>{
      const s=(x-a)*u+(z-b)*v,d=(z-b)*u-(x-a)*v
      if(k===2&&Math.abs(s-entry)<.95)return Math.abs(s-entry)>.84&&d<.15&&d>-.86
      return s>=-.1&&s<=w+.1&&Math.abs(d)<.15
    })
  }
  function draw(b,{box,tri,ground,T,signs}){
    const B=b.base,oak='#392f2c',stone='#a6957e',plaster='#dfd1b3',glass='#364144',brick='#914e38'
    const roof='#46464a',shade='#38393e'
    const {u,v,yaw}=edges[3]
    const local=(x,z)=>[p[3][0]+u*x-v*z,p[3][1]+v*x+u*z]
    const pt=(x,y,z)=>{const [a,c]=local(x,z);return [a,B+y,c]}
    const panel=(a,b,c,d,col)=>{tri(a,b,c,col,true);tri(a,c,d,col,true)}
    function block(x,y,z,w,h,d,col){
      const [a,c]=local(x,z)
      box(a,B+y,c,w,h,d,yaw,col)
    }
    const point=k=>[p[k][0],B+3.33,p[k][1]]
    for(const [a,c,d] of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))
      tri(point(a),point(c),point(d),shade,true)
    edges.forEach(({pos,w,yaw},k)=>{
      const slab=(s,y,width,height,color,d=0,depth=.18)=>{
        const [x,z]=pos(s,d)
        box(x,B+y,z,width,height,depth,yaw,color)
      }
      const low=Math.min(B-.2,ground(...pos(0))-.22,ground(...pos(w))-.22)-B
      const southern=k===5||k===6
      const top=southern?3.45:H
      slab(w/2,top-.09,w+.16,.18,oak,.04,.36)
      const bands=k===2?[[0,entry-.98],[entry+.98,w]]:[[0,w]]
      for(const [a,c] of bands){
        const m=(a+c)/2,L=c-a
        slab(m,(low+3.35)/2,L,3.35-low,brick)
        slab(m,.12,L,.24,stone,.07,.14)
        for(let r=1;r<22;r++)slab(m,r*.15,L,.013,'#b4775a',.094,.013)
        const count=k===3?1:Math.floor(L/3.25)
        for(let t=0;t<count;t++)windowAt(a+L*(t+.5)/count,1.82,k===3?1.65:1.22,1.66)
      }
      if(k===2){
        slab(entry,2.95,1.96,.8,brick)
        for(const f of [-1,1])slab(entry+f*.94,1.28,.14,2.56,oak,-.35,1)
        slab(entry,2.52,2.1,.14,oak,-.36,1.06)
        slab(entry,.01,1.84,.07,stone,-.32,1.2)
        slab(entry,2.75,2.4,.12,shade,.54,1.2)
      }
      if(southern)return
      slab(w/2,4.9,w,3.1,plaster)
      slab(w/2,3.4,w+.14,.21,oak,.12,.22)
      const bays=Math.ceil(w/3.6)
      for(let t=0;t<bays;t++){
        const s=w*(t+.5)/bays
        if(w/bays>1.7&&(k!==3||t===1))windowAt(s,4.98,1.14,1.45)
        for(const a of [-.5,.5])slab(s+a*w/bays,4.93,.15,3.03,oak,.124,.11)
        if(w/bays>2)for(const a of [-.29,.29])slab(s+a*w/bays,4.93,.105,3,oak,.12,.09)
      }
      function windowAt(s,y,W,L){
        slab(s,y,W+.16,L+.17,oak,.13,.12)
        slab(s,y,W,L,glass,.198,.032)
        for(let a=1;a<4;a++)slab(s-W/2+a*W/4,y,.035,L,oak,.227,.035)
        for(let a=1;a<6;a++)slab(s,y-L/2+a*L/6,W,.035,oak,.227,.035)
        slab(s,y-L/2-.1,W+.26,.1,stone,.16,.29)
      }
    })
    // South bar and cross wing. The narrow gable projects beyond the brick return.
    function gable(x1,x2,z1,z2,y,rise,front){
      const mid=(x1+x2)/2
      for(const [x,col] of [[x1,roof],[x2,shade]])
        panel(pt(x,y,z1),pt(mid,y+rise,z1),pt(mid,y+rise,z2),pt(x,y,z2),col)
      for(const z of [z1,z2]){
        tri(pt(x1,y,z),pt(mid,y+rise,z),pt(x2,y,z),plaster,true)
        const step=(x2-x1)/10
        for(let t=-4;t<=4;t++){
          const h=rise*(1-Math.abs(t)/5)
          block(mid+t*step,y+h/2,z,.095,h,.11,oak)
        }
        for(const x of [x1,x2]){
          const a=pt(x,y,z),c=pt(mid,y+rise,z)
          panel(a,c,[c[0],c[1]-.18,c[2]],[a[0],a[1]-.18,a[2]],oak)
        }
      }
      if(front){
        block(mid,y+1,z2+.07,1.04,1.17,.12,oak)
        block(mid,y+1,z2+.14,.85,.97,.04,glass)
        for(const a of [-.21,0,.21])block(mid+a,y+1,z2+.18,.035,.97,.03,oak)
        block(mid,y+1,z2+.18,.85,.045,.03,oak)
      }
    }
    gable(-.25,5.25,-21.95,.23,H,3.36,true)
    gable(-5.15,.1,-34.8,-21.5,H,2.55,false)
    gable(-.3,15,-34.75,-13.87,H,3.8,false)
    gable(14.55,20.66,-32.08,-20.6,H,2.3,false)
    panel(pt(5,6.6,-14),pt(10.55,3.47,-14),pt(10.55,3.47,-1.95),pt(5,6.6,-1.95),roof)
    for(const z of [-14,-1.95])tri(pt(5,6.6,z),pt(10.55,3.47,z),pt(5,3.47,z),brick,true)
    block(4.13,8.3,-2.5,.71,2.65,.83,brick)
    block(4.13,9.68,-2.5,.86,.14,.96,stone)
    block(2.5,10.93,-.33,.042,3.4,.042,'#bab7aa')
    // Courtyard lawn and brick walk, outside the west door's approach.
    function surface(x,z,w,d,color){
      const q=(a,c)=>{const [X,Z]=local(a,c);return [X,ground(X,Z)+.045,Z]}
      panel(q(x,z),q(x+w,z),q(x+w,z+d),q(x,z+d),color)
    }
    for(let t=0;t<10;t++){
      surface(-8.5,-11+t,7,1,'#758c46')
      surface(-1.45,-11+t,1.28,1,'#a97559')
    }
    // Low retaining edge, handrail and the photographed school plaque.
    const [sx,sz]=local(-6.1,2.22),sy=ground(sx,sz)
    block(-6.1,sy-B+.62,2.22,4.5,1.1,.24,oak)
    if(signs)signs.push({name:'Richard and Rhoda Goldman School of Public Policy',
      engraved:true,light:true,theme:{tint:'#363634'},letterHeight:.14,
      plaque:sy+.64,projection:.14,front:{a:sx,c:sz,nx:-v,nz:u,l:4.34}})
    for(let t=0;t<9;t++){
      const x=-3.65+t*1.28,z=1.85
      const level=s=>{const [X,Z]=local(s,z);return ground(X,Z)-B}
      const y=level(x),next=level(x+1.28)
      block(x+.64,(y+next)/2+.11,z,1.29,.41,.27,'#a89e88')
      block(x,y+.77,z,.045,.96,.045,'#aaa9a1')
      for(const height of [.79,1.23]){
        const a=pt(x,y+height,z),c=pt(x+1.28,next+height,z)
        panel(a,c,[c[0],c[1]+.042,c[2]],[a[0],a[1]+.042,a[2]],'#c6c4ba')
      }
    }
    for(let t=0;t<12;t++){
      const [x,z]=local(-8.4+.64*t,-.67)
      const y=ground(x,z)
      for(let m=0;m<16;m++){
        const a=m*2.4+t,r=.29+.13*Math.sin(t+m),h=.28+.21*Math.cos(7*m+t)
        const leaf=s=>[x+r*Math.cos(a+s),y+h,z+r*Math.sin(a+s)]
        tri([x,y,z],leaf(-.29),leaf(.29),['#666e39','#758146','#505e34'][m%3],true)
      }
    }
  }
  replaceDefault(cell,h,{id:'goldman-east-128463201',height:H,draw,blockedAt})
}
