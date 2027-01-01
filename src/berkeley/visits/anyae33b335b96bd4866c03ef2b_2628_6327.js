// OSM 185773042, BSC Hillegass Parker House tour 2:20–3:45.
// North courtyard inferred from the main house to the viewer's right.
// Roof pitch, rear openings, bay depth and garden dimensions are estimates.
// Retain surveyed trees and the unverified northern house 473222210.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2628||j!==6327)return
  const X=((180-122.2557445)*16384/360-frame.ox)*frame.span
  const Z=((1-Math.asinh(Math.tan(37.863779*Math.PI/180))/Math.PI)*8192-frame.oz)*frame.span
  const found=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1)continue
    const r=h.rim[0],xs=r.map(p=>p[0]),zs=r.map(p=>p[1])
    const x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2
    if(Math.hypot(X-x,Z-z)>1.35)continue
    const local=r.map(([a,b])=>[(a-x)*.998-(b-z)*.062,(a-x)*.062+(b-z)*.998])
    const w=Math.max(...local.map(p=>Math.abs(p[0]))),d=Math.max(...local.map(p=>Math.abs(p[1])))
    if(Math.abs(w-3.46)<.65&&Math.abs(d-4.36)<.65&&
       local.every(([u,v])=>Math.max(w-Math.abs(u),d-Math.abs(v))<.64))found.push({cell,h,x,z,w,d})
  }
  if(found.length!==1)return
  const [{cell,h,x,z,w,d:extent}]=found
  // Tile rounding can move one corner by a half metre. Fit the front
  // plane through the midpoint instead of projecting the farthest corner.
  const front=h.rim[0].filter(([a,b])=>b<z-extent+.8)
  if(front.length<2)return
  const d=front.reduce((sum,[a,b])=>sum+(z-b)*Math.cos(.062)+(x-a)*Math.sin(.062),0)/front.length
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'protected part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return
  const yaw=.062,c=Math.cos(yaw),s=Math.sin(yaw)
  const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
  const divider=.04*w
  function blockedAt(a,b){
    const u=(a-x)*c-(b-z)*s,v=(a-x)*s+(b-z)*c
    if(Math.abs(u)>w+.12||Math.abs(v)>d+.12)return false
    return Math.abs(u)>w-.12||v>d-.12||
      (v<.12&&Math.abs(u-divider)<.1&&Math.abs(v+d*.47)>.65)||
      (v< -d+.12&&u>divider-.1)||(Math.abs(v)<.12&&u<divider)
  }
  function draw(b,{box,tri,ground,glassSheet}){
    const y=b.base,t=b.eave-y,plaster='#e1d9cb',cream='#f7f0df',slate='#655f55'
    function part(u,v,H,W,L,D,color){
      const [a,k]=point(u,v)
      box(a,y+H,k,W,L,D,yaw,color)
    }
    const wall=(u,v,W,D)=>part(u,v,(t-.38)/2,W,t+.38,D,plaster)
    wall(0,d,2*w,.16)
    for(const side of [-1,1])wall(side*w,0,.16,2*d)
    wall((divider-w)/2,0,w+divider,.15)
    const gap=-d*.47
    for(const [a,k] of [[-d,gap-.65],[gap+.65,0]])wall(divider,(a+k)/2,.16,k-a)
    part(divider,gap,(t+2.12)/2,.16,t-2.12,1.3,cream)
    part(0,-d,(t+2.34)/2,2*w,t-2.34,.2,plaster)
    for(const u of [-w,divider])part(u,-d,1.17,.23,2.34,.26,cream)
    const mid=(divider+w)/2,span=w-divider
    for(const dir of [-1,1])wall(mid+dir*(span+1.68)/4,-d,(span-1.68)/2,.16)
    part(mid,-d,.49,1.68,.98,.16,plaster)
    part(mid,-d,2.19,1.68,.3,.16,plaster)
    // Recess the clear pane inside the plaster reveal, behind the sash.
    const sill=u=>{const [a,k]=point(u,-d+.005);return [a,y+.98,k]}
    glassSheet(sill(mid-.84),sill(mid+.84),1.06)
    part(0,0,t-.045,2*w,.09,2*d,'#e9e3d7')
    for(const u of [-.84,0,.84])part(mid+u,-d-.05,1.51,.07,1.12,.12,cream)
    for(const H of [.97,1.61,2.05])part(mid,-d-.06,H,1.82,.065,.15,cream)
    for(let k=0;k<5;k++)part(-w-.09,-d+.66,2.12+k*.084,.06,.046,.68,slate)
    part(0,0,-.045,2*w,.09,2*d,'#99958d')
    const W=w+.32,D=d+.32
    const p=(u,v,h)=>{const [a,k]=point(u,v);return [a,y+h,k]}
    const ridge=v=>p(0,v*(D-W),t+1.1)
    for(const dir of [-1,1]){
      part(0,dir*D,t-.06,2*W,.18,.14,cream)
      part(dir*W,0,t-.06,.14,.18,2*D,cream)
      const A=p(dir*W,dir*D,t),B=p(dir*W,-dir*D,t)
      tri(A,B,ridge(-dir),slate)
      tri(A,ridge(-dir),ridge(dir),slate)
      tri(p(-dir*W,dir*D,t),A,ridge(dir),'#766e60')
    }
    // Courtyard paving stops clear of the shared garden and main house.
    function yard(u,v,H,W,L,D,color){
      const [a,k]=point(u,v)
      box(a,ground(a,k)+H,k,W,L,D,yaw,color)
    }
    for(let n=0;n<8;n++)for(let m=0;m<5;m++)
      yard(-w+(n+.5)*w/4,-d-.42-m*.8,.004,w/4-.014,.056,.79,(n+m)%3?'#aaa296':'#b4aca0')
    for(let n=0;n<15;n++)yard(w-1.52,-d-4.1-n*.19,.39,3,.14,.18,n%3?'#994f42':'#864236')
    for(let n=0;n<3;n++)yard(w-1.52,-d-3.24-.31*n,.06+n*.063,3,.12+.126*n,.31,'#a35949')
    for(let n=0;n<9;n++){
      const u=w+.65+.22*Math.sin(n),v=-d-.55-n*.66
      yard(u,v,.03,1.25,.1,.72,'#60513d')
      for(let k=0;k<5;k++){
        const H=.35+.24*Math.sin(n*2+k)+.18*(k===0)
        yard(u+.32*Math.cos(k*2),v+.28*Math.sin(k*2),H/2,.39,H,.43,['#536538','#748345','#425731'][k%3])
      }
    }
  }
  replaceDefault(cell,h,{id:'hillegass-carriage-185773042',height:2.88,draw,blockedAt})
}
