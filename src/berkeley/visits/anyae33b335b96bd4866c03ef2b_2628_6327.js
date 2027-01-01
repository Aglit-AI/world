// OSM 185773042, BSC Hillegass Parker House tour 2:20–3:45.
// North courtyard inferred from the main house to the viewer's right.
// Roof pitch, rear openings, bay depth and garden dimensions are estimates.
// 473222210: inferred rear cottage from 2535 Hillegass #9, Zillow 2078720692.
// East garden exposure, roof pitch and unseen elevations are inferred.
import {installed,replaceDefault} from '../outline.js'

function cottage(data,frame){
  const X=((180-122.255756)*16384/360-frame.ox)*frame.span
  const Z=((1-Math.asinh(Math.tan(37.864038*Math.PI/180))/Math.PI)*8192-frame.oz)*frame.span
  const matches=[],yaw=Math.PI/2+.079,c=Math.cos(yaw),s=Math.sin(yaw)
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1)continue
    const r=h.rim[0]
    if(!r.length||r.some(([a,b])=>Math.hypot(a-X,b-Z)>6.7))continue
    const bounds=arr=>[Math.min(...arr),Math.max(...arr)]
    const [l,rgt]=bounds(r.map(([a,b])=>(a-X)*c-(b-Z)*s))
    const [back,face]=bounds(r.map(([a,b])=>(a-X)*s+(b-Z)*c))
    if(Math.abs(l+4.8)<1&&Math.abs(rgt-4.2)<1&&Math.abs(back+3)<1&&Math.abs(face-3.2)<1)
      matches.push({cell,h,l,rgt,back,face})
  }
  if(matches.length!==1)return
  const [{cell,h,l,rgt,back,face}]=matches
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'protected part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return
  const mid=(l+rgt)/2,w=rgt-l,d=face-back,v0=(back+face)/2
  const pos=(u,v)=>[X+c*u+s*v,Z-s*u+c*v]
  const door=mid-1.55,win=mid+1
  function blockedAt(a,b){
    const u=(a-X)*c-(b-Z)*s,v=(a-X)*s+(b-Z)*c
    return Math.abs(u-mid)<=w/2+.1&&Math.abs(v-v0)<=d/2+.1&&
      (Math.abs(u-mid)>w/2-.11||v<back+.11||(v>face-.12&&Math.abs(u-door)>.52))
  }
  function draw(b,{box,tri,glassSheet,ground}){
    const t=b.eave-b.base,trim='#493428',roof='#625852'
    const p=(u,v,y)=>{const [a,k]=pos(u,v);return [a,b.base+y,k]}
    const put=(u,v,y,W,H,D,col)=>box(...p(u,v,y),W,H,D,yaw,col)
    put(mid,v0,-.075,w,.15,d,'#97775b')
    put(mid,v0,t-.04,w,.08,d,'#e5daca')
    put(mid,back,t/2,w,t,.16,'#80513b')
    for(const u of [l,rgt]){
      put(u,v0,t/2,.16,t,d,'#83583f')
      const side=u===l?-1:1
      for(let i=0;i<22;i++){
        const y=i*.19+.095,span=d*Math.min(1,1-(y+.115-t)/1.55)
        if(span>.1)put(u+side*.087,v0,y,.038,.181,span,['#865338','#956346','#805039','#996649'][i%4])
      }
      for(const v of [back,face])put(u,v,t/2,.2,t,.18,trim)
      tri(p(u,back,t),p(u,face,t),p(u,v0,t+1.55),'#704630')
    }
    for(const side of [-1,1]){
      const v=v0+side*(d/2+.32),A=p(l-.3,v,t-.15),B=p(rgt+.3,v,t-.15)
      const C=p(rgt+.3,v0,t+1.55),D=p(l-.3,v0,t+1.55)
      tri(A,B,C,roof);tri(A,C,D,roof)
      put(mid,v,t-.16,w+.64,.15,.14,trim)
    }
    function panel(a,z,lo,hi){
      put((a+z)/2,face,(lo+hi)/2,z-a,hi-lo,.15,'#80553e')
      for(let y=lo;y<hi-.01;y+=.19){
        const H=Math.min(.185,hi-y)
        put((a+z)/2,face+.082,y+H/2,z-a,H-.004,.038,['#915c40','#865338','#986746'][Math.round(y/.19)%3])
      }
    }
    panel(l,door-.55,-.18,t);panel(door+.55,win-.91,-.18,t)
    panel(win+.91,rgt,-.18,t);panel(door-.55,door+.55,2.16,t)
    panel(win-.91,win+.91,-.18,1.14);panel(win-.91,win+.91,2.1,t)
    glassSheet(p(win-.91,face-.03,1.14),p(win+.91,face-.03,1.14),.96)
    for(const u of [-.91,-.45,0,.45,.91])put(win+u,face+.05,1.62,.055,1,.14,trim)
    for(const y of [1.13,2.1])put(win,face+.08,y,1.96,.08,.21,trim)
    for(const u of [door-.56,door+.56])put(u,face+.1,1.08,.11,2.16,.24,trim)
    put(door-.49,face-.52,1.06,.07,2.12,1,'#693e29')
    put(door,face+.37,2.29,1.75,.12,1,trim)
    function garden(u,v,y,W,H,D,col){
      const [a,k]=pos(u,face+v)
      box(a,ground(a,k)+y,k,W,H,D,yaw,col)
    }
    for(const u of [door-.66,door+.66]){
      put(u,face+.31,2.19,.085,.12,.74,trim)
      put(u,face+.22,2.04,.09,.22,.1,trim)
    }
    garden(door,.31,.054,1.44,.12,.62,'#b7a48d')
    for(let n=0;n<13;n++)garden(door,.72+n*.2,.014,1,.055,.191,n%2?'#975e49':'#aa735e')
    for(let n=0;n<8;n++){
      const u=win-1.42+n*.42
      garden(u,.67,.04,.45,.1,1,'#503e2e')
      if(n===3||n===6)continue
      garden(u,.6,.33,.064,.65,.066,trim)
      for(let k=0;k<7;k++){
        const H=.33+.15*k+.24*Math.sin(n*2+k*.6)
        const x=u+.16*Math.cos(k*2.4+n),v=.65+.23*Math.sin(k*2.4+n)
        garden(x,v,H,.34,.36,.38,['#395f38','#537d47','#668853','#365737'][k%4])
        if((n+k)%2===0){
          garden(x,v+.2,H+.08,.112,.094,.103,'#fff5db')
          garden(x+.04,v+.2,H+.145,.085,.087,.09,n%2?'#f6e2d7':'#fff9ea')
        }
      }
    }
  }
  replaceDefault(cell,h,{id:'hillegass-cottage-473222210',height:2.7,draw,blockedAt})
}

export function apply(data,frame,key,i,j){
  if(i!==2628||j!==6327)return
  cottage(data,frame)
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
