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
  // March 2026 Souvla photo above, high confidence in bay order.
  // https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.7608194,-122.42144&heading=270
  // June 2025 panorama confirms proportions (entry width estimated at 26% relative
  // to the mapped edge). Depths and finishes estimated. Exterior study only.
  const half=l*.13
  piece(m,1.44,.14,half*2,2.88,.06,'#34221b')
  // Paired glazed timber leaves with metal kick plates and meeting stiles.
  for(const side of [-1,1]){
    const a=m+side*half/2
    piece(a,1.54,.19,half-.08,2.49,.05,'#51443a')
    piece(a,.17,.22,half-.06,.32,.06,'#776760')
    for(const y of [.36,2.76])piece(a,y,.23,half,.09,.08,oak)
    piece(m+side*.04,1.44,.23,.075,2.88,.08,oak)
    piece(m+side*.13,1.27,.31,.032,.54,.09,iron)
    piece(m+side*half,1.44,.29,.11,2.88,.35,oak)
  }
  // Flush mosaic landing with two inlaid dark borders, no raised slab.
  const span=2*half-.11
  piece(m,.012,.65,span,.024,.72,'#e0d6cb')
  for(const d of [.23,1.07]){
    piece(m,.012,d,span,.024,.12,iron)
    for(let i=0;i<12;i++){
      const step=span/12,a=m-span/2+(i+.5)*step
      piece(a,.027,d,step*.68,.006,.026,'#ede2d5')
      piece(a-step*.28,.027,d+.032,.026,.006,.038,'#ede2d5')
    }
  }
  for(const side of [-1,1]){
    const w=m-half-.27,s=m+side*(half+.06+w/2)
    const pickup=side>0 // South is left when viewed from Valencia.
    const sill=pickup?1.12:.79
    piece(s,sill/2,.27,w,sill,.36,'#685c5b')
    piece(s,sill,.34,w,.055,.29,iron)
    piece(s+side*w/2,1.44,.29,.13,2.88,.32,grey)
    if(pickup){
      piece(s,1.99,.2,w,1.72,.14,'#a19c9c')
      piece(s,2.49,.29,w-.16,.63,.06,iron)
      piece(s,2.49,.33,w-.29,.5,.04,'#657075')
      piece(s,1.64,.29,.92,.92,.07,'#432f20')
      for(const sign of [-1,1]){
        piece(s+sign*.47,1.64,.41,.05,.96,.32,silver)
        piece(s+sign*.46,1.64,.58,.03,.94,.035,iron)
      }
      piece(s,2.11,.36,1,.05,.22,silver)
      piece(s,1.17,.42,1.08,.08,.48,silver)
    }else{
      piece(s,1.83,.17,w,2.05,.07,'#a79f8e')
      piece(s,1.16,.22,w,.65,.04,'#c7c1b5')
      piece(s,1.49,.25,w,.035,.04,iron)
      piece(s,2.83,.32,w,.07,.25,iron)
      piece(s-side*w/2,1.83,.4,.065,2.1,.14,iron)
    }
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
