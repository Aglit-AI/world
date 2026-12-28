// Fourth Street, west side. OSM contributors via OpenFreeMap 20261220_080001_pt
// 14/2621/6332, multipart building feature 20119840, edge (3358,3357)
// to (3365,3440). Casey's Pizza POI 55126618561 at (3354,3402).
// https://caseyspizzas.com/ — 1170 4th Street
// https://caseyspizzas.com/new-gallery — 4thstreet_open.jpg: dark mullions,
// white glass lettering, warm counter and reflected points of light.
// Shop width, door offset, upper bays, colours and sidewalk seating estimated.
const ink='#20282b', milk='#fff4df', oak='#cf9056', stone='#ccc6ba'

export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6332)return
  const [x,z]=frame.position(37.773848329,-122.391654253)
  const [u,v]=frame.position(37.773496390,-122.391616702)
  const near=([a,c],p,q)=>Math.hypot(a-p,c-q)<.85
  for(const cell of data.cells.values())for(const b of cell.houses){
    const ring=b.rim?.[0]
    if(!ring||b.part||b.lift||b.residence)continue
    for(let n=0;n<ring.length;n++){
      const a=ring[n],c=ring[(n+1)%ring.length]
      const reverse=near(c,x,z)&&near(a,u,v)
      if(!reverse&&!(near(a,x,z)&&near(c,u,v)))continue
      if(b.campusArt||b.authored||b.model||b.profile||b.art)return
      b.campusArt={id:'sf-fourth-1170-caseys',streetEdges:new Set([n]),
        faces:new Map([[n,{reverse}]]),wall:fourth}
      return
    }
  }
}

function fourth(b,k){
  if(k.courtyard)return
  const {box,base,wall,l,signs}=k
  const [x,z,u,v]=b.campusArt.faces.get(k.i).reverse?
    [k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,angle=-Math.atan2(dz,dx)
  // South along Fourth, east out to the walk. Project the POI onto the wall.
  const mid=l*.534, ox=x+mid*dx,oz=z+mid*dz
  function put(s,y,d,w,h,t,color){
    box(ox+s*dx+d*dz,base+y,oz+s*dz-d*dx,w,h,t,angle,color)
  }
  const top=wall-base
  if(top<4)return
  put(l/2-mid,3.84,.12,l,.32,.28,stone)
  for(const [left,right,count] of [[-mid,-6,7],[6,l-mid,6]]){
    const pitch=(right-left)/count
    for(let i=0;i<count;i++){
      const s=left+(i+.5)*pitch
      put(s,1.9,.07,pitch-.08,3.53,.13,ink)
      put(s,1.59,.15,pitch-.21,2.72,.05,i%2?'#49616b':'#405862')
      put(s,3.31,.15,pitch-.21,.55,.05,'#799098')
      if(i%3===0)put(s-pitch/2,1.84,.2,.31,3.68,.44,stone)
    }
  }
  // https://www.openstreetmap.org/node/5512661856 (2026 revision, high confidence POI).
  // https://caseyspizzas.com/new-gallery — 4thstreet_open.jpg, year unknown.
  // High confidence: black transom grid, pale slatted screens and warm sconces.
  // Low confidence: retained door location, rail heights, sill depth and spacing
  // in metres estimated. The close-up excludes the entrance and pavement.
  put(0,1.83,.09,12,3.66,.18,ink)
  const cuts=[-6,-3.72,-1.44,.84,3.12,4.21,5.3,6]
  // Project the frame past the pane faces, with a low continuous door saddle.
  for(const s of cuts)put(s,1.83,.225,.074,3.66,.09,ink)
  put(0,2.83,.222,12,.075,.084,ink)
  put(4.21,.015,.3,2.1,.03,.24,'#afa99d')
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],w=cuts[i]-a,s=a+w/2,door=i===5||i===6
    put(s,3.22,.2,w-.08,.72,.05,'#839799')
    put(s,1.44,.2,w-.09,2.71,.05,door?'#30434a':'#536569')
    if(door){
      const pull=s+(i===5 ? .38 : -.38)
      put(s,.135,.235,w-.08,.21,.056,'#596063')
      put(s,2.48,.242,w-.08,.09,.068,ink)
      for(const y of [.85,1.39])put(pull,y,.286,.04,.04,.13,'#929591')
      put(pull,1.12,.347,.036,.58,.038,'#d4d0c7')
    }else if(i<=4){
      put(s,.12,.232,w-.074,.24,.105,'#32383a')
      put(s,.26,.257,w-.074,.04,.155,ink)
      for(let row=0;row<7;row++)
        put(s,.33+row*.09,.241,w-.09,.082,.032,row%2?'#e4b981':'#edc592')
      for(const offset of [-.52,.52])put(s+offset,.595,.268,.042,.63,.025,oak)
      put(s,.93,.25,w-.09,.05,.07,'#f2cd97')
      put(s-.48,2.34,.24,.079,.12,.03,ink)
      put(s-.53,2.29,.252,.126,.03,.031,ink)
      put(s-.59,2.22,.251,.065,.13,.033,ink)
      put(s-.59,2.15,.26,.17,.076,.052,ink)
      put(s-.59,2.098,.259,.136,.028,.048,'#ffdd9c')
    }
  }
  signs.push({name:"CASEY'S",engraved:true,theme:{tint:milk},plaque:base+1.86,
    letterHeight:.34,projection:.28,front:{a:ox-2.58*dx,c:oz-2.58*dz,nx:dz,nz:-dx,l:2.1}})
  put(-2.58,1.56,.26,.92,.024,.03,milk)
  const floors=Math.floor((top-4)/3.05)
  for(let row=0;row<floors;row++){
    const y=4+(row+.5)*(top-4)/floors
    for(let bay=0;bay<9;bay++){
      const s=(bay+.5)*l/9-mid
      put(s,y,.065,2.84,2.13,.14,ink)
      put(s-.56,y,.15,1.62,1.98,.04,(row+bay)%4?'#637984':'#a1abad')
      put(s+.85,y,.15,1.01,1.98,.04,'#455966')
      put(s,y-1.07,.19,3,.09,.29,stone)
    }
  }
  // Slatted bench and two planting boxes north of the doors.
  for(const s of [-3.95,-2.35])put(s,.2,.85,.11,.4,.49,ink)
  for(let n=0;n<4;n++)put(-3.15,.44,.64+n*.14,2.08,.08,.118,oak)
  for(const s of [-5.14,1.82]){
    put(s,.26,.84,.67,.52,.62,'#575955')
    put(s,.54,.84,.76,.09,.7,ink)
    for(const side of [-1,0,1])
      put(s+side*.2,.72,.84,.24,side ? .35 : .61,.37,side?'#557453':'#79935d')
  }
}
