// Souvla, 758 Valencia. OSM contributors, https://www.openstreetmap.org/node/7044895254
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/2620/6333.pbf
// Building feature 34965340 groups several rings. Match this ring only.
// https://www.souvla.com/location/souvla-the-mission/
// https://images.getbento.com/accounts/5a6ea86dc04d2c5de0b36e28812fa3b3/media/images/26287souvla_valencia_storefront_march2026_1276.jpg
// Central entry, grey panels, transom, trees and sidewalk seating from photo.
// Estimated joinery, depths, colours and furniture positions. Retain mapped height.
const id='sf26-11-valencia-758'
export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  const [x,z]=frame.position(37.765,-122.4196)
  const near=(p,a,c)=>Math.hypot(p[0]-x-a,p[1]-z-c)<1.05
  const north=p=>near(p,-178.5,459.8),south=p=>near(p,-177.5,467.4)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence||b.tiered)continue
    if(Math.hypot(b.x-x+190,b.z-z-464)>10)continue
    const ring=b.rim?.[0]
    if(!ring?.some(p=>near(p,-202.5,465.9)))continue
    const edge=ring.findIndex((p,n)=>{
      const q=ring[(n+1)%ring.length]
      return north(p)&&south(q)||south(p)&&north(q)
    })
    if(edge<0)continue
    const faces=new Map([[edge,{reverse:south(ring[edge])}]])
    b.campusArt={id,faces,streetEdges:new Set([edge]),wall:shop}
    return
  }
}

function shop(b,k){
  const face=b.campusArt.faces.get(k.i)
  if(!face||k.courtyard)return
  const {box,l,base,wall}=k
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,angle=-Math.atan2(dz,dx)
  const scale=Math.min(1,(wall-base)/4.15),m=l/2
  function piece(s,y,d,w,h,t,color){
    box(x+s*dx+d*dz,base+y*scale,z+s*dz-d*dx,w,h*scale,t,angle,color)
  }
  const grey='#797976',silver='#b2ada3',iron='#393636',oak='#96613e'
  piece(m,2,.055,l,4,.12,grey)
  piece(m,3.53,.13,l-.32,.78,.05,'#cec9ba')
  for(let n=0;n<=8;n++)piece(.16+(l-.32)*n/8,3.53,.2,.07,.84,.11,iron)
  piece(m,4,.21,l,.16,.34,iron)
  piece(m,3.03,.23,l,.16,.35,silver)
  piece(m,2.91,.24,l,.07,.32,iron)
  // Dark inner door behind a pair of warm timber reveals.
  piece(m,1.44,.13,1.94,2.88,.07,'#39261f')
  piece(m,1.5,.18,1.46,2.52,.04,'#694431')
  piece(m,.06,.41,2,.12,.83,'#ded7c9')
  for(const side of [-1,1]){
    piece(m+side*.97,1.45,.24,.13,2.9,.25,oak)
    piece(m+side*.12,1.25,.25,.045,.51,.09,'#dbb376')
    piece(m+side*.52,2.61,.32,.14,.12,.14,'#ffda94')
    const w=m-1.28,s=m+side*(1.05+w/2)
    piece(s,1.87,.16,w,1.93,.07,side<0?'#87979b':'#9caaa9')
    piece(s,.89,.25,w+.1,.095,.32,silver)
    piece(s,.44,.15,w-.18,.63,.08,'#656663')
    piece(s,.44,.2,w-.3,.51,.05,grey)
    piece(s,2.25,.23,w,.06,.08,grey)
    piece(s+side*.32,1.88,.22,.065,1.94,.09,grey)
    piece(s+side*w/2,1.44,.23,.14,2.88,.19,silver)
    const tree=m+side*(m-.56)
    piece(tree,.23,.73,.62,.46,.62,'#754939')
    piece(tree,.46,.73,.68,.08,.68,'#aa7359')
    piece(tree,1.17,.73,.09,1.47,.09,'#654634')
    piece(tree,2.03,.73,.79,.85,.73,'#65734b')
    piece(tree-.18,2.29,.78,.72,.57,.64,'#87915e')
    piece(tree+.3,2.12,.69,.53,.58,.61,'#74804f')
  }
  const table=m-2.08
  piece(table,.75,.89,.7,.06,.62,oak)
  piece(table,.38,.89,.08,.74,.08,iron)
  piece(table,.05,.89,.45,.07,.4,iron)
  for(const s of [table-.54,table+.54]){
    piece(s,.45,.89,.39,.06,.4,iron)
    piece(s,.76,.72,.39,.32,.05,iron)
    for(const offset of [-.16,.16])piece(s+offset,.24,.89,.045,.46,.34,iron)
  }
}
