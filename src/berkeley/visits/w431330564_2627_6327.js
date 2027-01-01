// OSM contributors, ODbL (durantBuildings). Esri World Imagery 37.86746,-122.25838.
// Google Street View March 2025 zXQGd3HNDcDDQZBu3uubIA and uvFo3i3RBXjYpFZojOoDcw.
// Heights, inset depths, obscured windows and dormer pitch estimated. Mural palette only.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

const fronts=[
  [431330564,7634,4993,7804,6339,8.9],
  [431330593,1349,7266,1191,6136,6.75]
]
function free(h){
  return (h.detailTier==null||h.detailTier===4)&&(h.coverageTier==null||h.coverageTier===4)&&
    !h.planOnly&&!h.profile&&!h.reviewedShell&&!h.surveyHeight&&!h.colonnade&&!h.mappedCanopy&&
    !h.mappedPost&&!h.tiered&&!h.reconstruction&&!preserved(h)&&!h.authored&&!h.claimed&&!h.owner&&!h.reserved&&!h.hidden&&
    !h.campusArt&&!h.lift&&!h.part&&!h.model&&!h.draw&&!h.plan&&!h.residence&&
    !h.edited&&!h.entry&&!h.entryId&&!h.arrivalDoor&&!h.mappedEntry&&!h.anchor&&
    !h.doors?.length&&!h.outlets?.length&&!h.physicsDoors?.length&&!h.styleInfo?.spec&&
    h.front?.entrance==null&&h.rim?.length===1
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)houses.add(h)
  const point=(a,b)=>frame.position(37.867+a/1e7,-122.259+b/1e7)
  for(const [way,a,b,c,d,height] of fronts){
    const A=point(a,b),B=point(c,d),matches=[]
    const near=([x,z],[u,v])=>Math.hypot(x-u,z-v)<.85
    for(const h of houses){
      const ring=h.rim?.[0]
      if(!ring)continue
      ring.forEach((p,k)=>{
        const q=ring[(k+1)%ring.length]
        if(near(p,A)&&near(q,B))matches.push([h,k,p,q])
        if(near(p,B)&&near(q,A))matches.push([h,k,q,p])
      })
    }
    if(matches.length!==1)continue
    const [[h,edge,p,q]]=matches
    if(!free(h))continue
    const shop=way===431330564
    const cells=[...data.cells.values()].filter(cell=>cell.houses.includes(h))
    if(cells.length!==1)continue
    const ring=h.rim[0],faces=triangulate(ring)
    if(!faces)continue
    const L=Math.hypot(q[0]-p[0],q[1]-p[1]),C=(q[0]-p[0])/L,S=(q[1]-p[1])/L
    const opening=shop?[L*.353,L*.626]:[L*.27,L*.4]
    function blockedAt(x,z){
      const t=(x-p[0])*C+(z-p[1])*S
      if(t>opening[0]&&t<opening[1]&&Math.abs((z-p[1])*C-(x-p[0])*S)<1)return false
      return ring.some(([a,b],k)=>{
        const [u,v]=ring[(k+1)%ring.length],dx=u-a,dz=v-b
        const f=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
        return Math.hypot(x-a-f*dx,z-b-f*dz)<.17
      })
    }
    function draw(b,{box,quad,tri,ground}){
      const base=b.base??ground(b.x,b.z),top=b.eave??base+height
      const roof=shop?'#777970':'#555950'
      for(const face of faces){
        const corners=face.map(k=>b.rim[0][k])
        for(const [y,col] of [[top,roof],[base+.01,'#948574']]){
          const [a,c,d]=corners.map(([x,z])=>[x,y,z])
          tri(a,d,c,col)
        }
      }
      b.rim[0].forEach(([x,z],k,r)=>{
        if(k===edge)return
        const [u,v]=r[(k+1)%r.length],len=Math.hypot(u-x,v-z)
        const yaw=-Math.atan2(v-z,u-x)
        const run=(y,h,d,col)=>box((x+u)/2,y,(z+v)/2,len+.025,h,d,yaw,col)
        run((base+top-1)/2,top-base+1,.18,shop?'#d4b978':'#b9bf97')
        run(top+.05,.18,.26,shop?'#c7b286':'#e6dabd')
        if(!shop)for(let y=base+.23;y<top;y+=.24)run(y,.026,.205,'#989f7d')
      })
      elevation(p,q,shop,{box,quad,base,top})
      yard(p,q,shop,base,ground,box,tri)
    }
    replaceDefault(cells[0],h,{id:'durant-channing-'+way,height,draw,blockedAt})
  }
}

// Clip concave returns without covering the neighboring yards.
function triangulate(r){
  const ids=r.map((_,i)=>i),faces=[]
  const cross=([x,z],[u,v],[a,b])=>(u-x)*(b-z)-(v-z)*(a-x)
  if(r.reduce((s,p,k)=>s+cross([0,0],p,r[(k+1)%r.length]),0)<0)ids.reverse()
  while(ids.length>2){
    const n=ids.length
    const i=ids.findIndex((b,k)=>{
      const a=ids[(k+n-1)%n],c=ids[(k+1)%n]
      if(cross(r[a],r[b],r[c])<1e-6)return false
      if(ids.some(d=>d!==a&&d!==b&&d!==c&&cross(r[a],r[b],r[d])>=0&&
        cross(r[b],r[c],r[d])>=0&&cross(r[c],r[a],r[d])>=0))return false
      faces.push([a,b,c])
      return true
    })
    if(i<0)return
    ids.splice(i,1)
  }
  return faces
}

// Front viewed left to right. Positive depth runs into the footprint.
function elevation([x,z],[u,v],shop,{box,quad,base,top}){
  const L=Math.hypot(u-x,v-z),c=(u-x)/L,s=(v-z)/L,yaw=-Math.atan2(s,c),H=top-base
  const at=(t,y,d)=>[x+c*t-s*d,base+y,z+s*t+c*d]
  function slab(a,b,lo,hi,d,depth,color){
    if(b>a&&hi>lo)box(...at((a+b)/2,(lo+hi)/2,d),b-a,hi-lo,depth,yaw,color)
  }
  const ink='#212e37',cream='#f3e6c9',timber='#684737'
  function pane(a,b,lo,hi,d){
    slab(a,b,lo,hi,d+.13,.05,'#293f49')
    slab(a,b,lo,hi,d+.055,.024,'#466572')
    slab(a,b,hi-(hi-lo)*.19,hi,d+.035,.012,'#77949b')
    for(const t of [a,b])slab(t-.036,t+.036,lo,hi,d,.12,ink)
    for(const y of [lo,hi])slab(a,b,y-.04,y+.04,d,.13,ink)
  }
  if(shop){
    const navy='#222848',w=L/3
    slab(0,L,-1,0,.08,.16,ink)
    slab(0,L,3.1,4.48,.09,.18,navy)
    slab(0,L,H-.15,H+.18,.06,.34,cream)
    for(const [a,b] of [[0,.95*L/12],[L*.9,L]])slab(a,b,0,3.1,.12,.24,navy)
    const left=.95*L/12,right=.9*L,step=(right-left)/6
    for(let k=0;k<6;k++){
      const a=left+k*step,b=a+step,door=k===2||k===3,d=door ? .76 : .18
      if(!door)pane(a,b,.42,2.62,d)
      pane(a,b,2.62,3.1,.18)
      if(!door)slab(a,b,0,.42,.15,.3,ink)
      else {
        const t=k===2?a:b
        slab(t-.04,t+.04,.09,2.6,d/2,d,ink)
      }
    }
    for(const t of [left,left+2*step,left+4*step,right])slab(t-.06,t+.06,0,3.1,.39,.82,navy)
    slab(left,right,0,.035,.44,.93,'#938979')
    slab(left,right,2.6,2.69,.5,.85,ink)
    slab(left,right,3.26,4.05,-.06,.13,cream)
    // Three paired arches. Each arch has a curved masonry head above a recessed pane.
    for(let k=0;k<3;k++){
      const m=(k+.5)*w,color=['#cc984c','#ae4940','#4b907d'][k]
      slab(k*w,(k+1)*w,4.48,5,.1,.2,color)
      slab(k*w,(k+1)*w,6.95,H-.15,.1,.2,'#80a9bd')
      for(const sign of [-1,1]){
        const t=m+sign*.62,r=.48
        slab(sign<0?m-w/2:t+r,sign<0?t-r:m+w/2,5,6.95,.1,.2,color)
        pane(t-r,t+r,5,6.37,.19)
        slab(t-r,t+r,6.35,6.95,.25,.06,ink)
        for(let n=0;n<12;n++){
          const pt=j=>[t-r*Math.cos(j*Math.PI/12),6.37+r*Math.sin(j*Math.PI/12)]
          const [a,y]=pt(n),[b,h]=pt(n+1)
          quad(at(a,y,0),at(b,h,0),at(b,6.95,0),at(a,6.95,0),color)
        }
      }
      slab(m-.14,m+.14,5,6.95,.1,.2,color)
      slab(m-1.24,m+1.24,4.91,5.02,-.07,.24,cream)
    }
    // Stepped returns along the yellow party walls.
    for(const t of [.1,L-.1])for(let k=0;k<3;k++)
      slab(t-.1,t+.1,H-.04,H+.15-k*.04,1.5+3*k,3,'#d5bb79')
  }else{
    const green='#bdc89c',roof='#495049',m=L*.49
    for(const [a,b] of [[0,.27*L],[.4*L,L]])slab(a,b,-1,1.52,.1,.2,'#aa9780')
    slab(0,L,3.94,4.38,.1,.2,cream)
    for(let k=0;k<4;k++){
      const a=k*L/4,b=a+L/4
      if(k===1){
        pane(a+.2,b-.2,2.48,3.94,.68)
        for(const t of [a+.1,b-.1])slab(t-.1,t+.1,1.52,3.94,.35,.74,timber)
      }else pane(a,b,1.52,3.94,.21)
      slab(a,a+.13,1.52,3.94,.09,.22,timber)
    }
    for(const [a,b] of [[0,.8],[2.14,L-2.1],[L-.8,L]]){
      slab(a,b,4.38,H,.1,.2,green)
      for(let y=4.52;y<H;y+=.19)slab(a,b,y,y+.025,-.01,.055,'#96a27e')
    }
    for(const a of [.8,L-2.1]){
      slab(a,a+1.34,4.38,4.91,.1,.2,green)
      pane(a,a+1.34,4.91,6.19,.16)
      slab(a,a+1.34,6.19,H,.1,.2,green)
      slab(a+.63,a+.71,4.91,6.19,0,.17,cream)
    }
    slab(m-.43,m+.43,3.8,H+.69,-.16,.53,'#8d5042')
    slab(m-.5,m+.5,H+.67,H+.8,-.16,.63,timber)
    slab(-.28,L+.28,H-.17,H,-.1,.84,cream)
    // Hipped front roof and small projecting dormer.
    const face=(a,b,c,d)=>quad(at(...a),at(...b),at(...c),at(...d),roof)
    face([-.3,H,-.52],[L+.3,H,-.52],[L-1.5,H+1.15,3],[1.5,H+1.15,3])
    face([1.5,H+1.15,3],[L-1.5,H+1.15,3],[L,H,6],[0,H,6])
    for(const [e,t] of [[-.3,1.5],[L+.3,L-1.5]])
      face([e,H,-.52],[t,H+1.15,3],[e,H,6],[e,H,3])
    const r=m-1.67
    slab(r-.64,r+.64,H,H+.98,1,1.6,cream)
    pane(r-.46,r+.46,H+.17,H+.86,.12)
    for(const j of [-1,1])face([r+j*.81,H+.95,0],[r,H+1.39,0],[r,H+1.39,2],[r+j*.81,H+.95,2])
    for(const [a,b] of [[0,.27*L],[.4*L,L]])slab(a,b,1.35,1.52,-1.25,2.55,timber)
    for(const [a,b] of [[0,L*.27],[L*.4,L]]){
      for(const y of [1.6,2.52])slab(a,b,y,y+.1,-2.45,.14,timber)
      const n=Math.ceil((b-a)/.18)
      for(let k=0;k<=n;k++){
        const t=a+k*(b-a)/n
        slab(t-.03,t+.03,1.52,2.55,-2.45,.08,timber)
      }
    }
    for(const t of [.12,2.78,L-.12])slab(t-.07,t+.07,-.45,3.8,-2.39,.14,timber)
    for(const j of [-1,1])face([1.45+j*1.48,3.76,-2.65],[1.45,4.49,-2.65],[1.45,4.49,0],[1.45+j*1.48,3.76,0])
    slab(2.9,L,3.67,3.79,-1.26,2.59,cream)
  }
}
// Channing March 2025. Sloped planting strip under a single leaning street tree.
// The yard and canopy dimensions are inferred. Preserve the paved gate approach.
function yard([x,z],[u,v],shop,base,ground,box,tri){
  const L=Math.hypot(u-x,v-z),c=(u-x)/L,s=(v-z)/L,yaw=-Math.atan2(s,c)
  const world=(a,b,h)=>[x+c*a+s*b,h,z+s*a-c*b]
  const grade=(a,b)=>{
    const [X,,Z]=world(a,b,0)
    return ground?.(X,Z)??base
  }
  function block(a,b,y,w,h,d,col){
    box(...world(a,b,grade(a,b)+y),w,h,d,yaw,col)
  }
  const gate=shop ? .49 : .335
  const path=shop?1.2:3.9
  for(let k=0;k<4;k++)block(L*gate,path*(k+.5)/4,-.04,shop?3.25:1.27,.102,path/4-.012,'#b2a79b')
  if(shop)return
  const dark='#343330'
  for(let i=0;i<21;i++){
    const b=.12+i*.19
    block(L-.08,b,.7,.043,1.48,.045,dark)
  }
  for(const y of [.21,1.29])block(L-.08,2,y,.072,.066,3.98,dark)
  for(let i=0;i<8;i++){
    const a=L*(.44+i*.064)
    block(a,3.26,.073,L*.065,.19,1.28,'#705341')
    block(a,3.92,.11,L*.064,.26,.16,i%2?'#8b7460':'#9b8570')
  }
  // Tapered irregular stems and leaf clusters, all in the same front-edge frame.
  function frustum(A,B,r,t,col,n=7){
    const ring=([a,b,h],radius,k)=>world(a+radius*Math.cos(k*2*Math.PI/n),b+radius*Math.sin(k*2*Math.PI/n),h)
    for(let k=0;k<n;k++){
      const p=ring(A,r,k),q=ring(A,r,k+1),u=ring(B,t,k),v=ring(B,t,k+1)
      if(r)tri(p,q,u,col)
      if(t)tri(u,q,v,col)
    }
  }
  function leaves(a,b,h,r,depth,color){
    const lo=[a-.13*r,b,h-depth*.53],mid=[a,b,h],hi=[a+.17*r,b,h+depth*.47]
    frustum(lo,mid,0,r,color,6)
    frustum(mid,hi,r,0,color,6)
  }
  for(let i=0;i<17;i++){
    const a=L*(.45+.028*i),b=3.27+.23*Math.sin(2*i)
    leaves(a,b,grade(a,b)+.39,.29+.08*Math.sin(i),.56+.24*Math.cos(i),['#59672e','#78843c','#45562a'][i%3])
  }
  const a=L*.72,b=3.55,h=grade(a,b),bark='#69543d'
  const fork=[a+.46,b+.11,h+3.86]
  frustum([a,b,h-.19],[a+.17,b+.04,h+1.18],.29,.163,bark)
  frustum([a+.17,b+.04,h+1.18],fork,.163,.128,bark)
  for(let i=0;i<8;i++){
    const angle=i*2.4,dx=Math.cos(angle),dz=Math.sin(angle)
    const reach=1.55+.8*Math.cos(3*i)
    const elbow=[fork[0]+dx*.88,b+dz*.79,h+4.66+.24*i]
    const end=[fork[0]+reach*dx,b+reach*dz,h+5.18+.33*i]
    frustum(fork,elbow,.093,.058,bark,5)
    frustum(elbow,end,.058,.018,bark,5)
    for(let j=0;j<6;j++){
      const r=angle+j*1.047
      leaves(end[0]+.67*Math.cos(r),end[1]+.68*Math.sin(r),end[2]+.53*Math.sin(3*r),.85+.14*Math.cos(i+j),2.3+.54*Math.cos(j),['#697c29','#89963c','#506629','#839338'][(i+j)%4])
    }
  }
}
