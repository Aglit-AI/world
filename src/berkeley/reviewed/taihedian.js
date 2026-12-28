// Taihe Dian 太和殿 · Palace Museum, Beijing · reviewed 2026-12-28
// Existing OSM 638449347 hall, not Taihemen or Wumen. Keep the outdoor map.
// https://www.dpm.org.cn/explore/building/236465.html (eleven bays, throne, screens)
// https://intl.dpm.org.cn/hallsinfo/374.html (marble terraces and imperial way)
// https://img.dpm.org.cn/static/themes/image/xf/map3.jpg (public area map, undated)
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/13489/6207.pbf
// https://cdn.prod.rexby.com/image/1bad611620c64192ad74f3ad7362064e?format=webp&height=1350&width=1080
// https://wenhui.whb.cn/u/cms/www/202307/06134829fh5v.jpg (axial view, July 2023 upload)
// https://www.ourchinastory.com/images/cover/explore-hkpm/2023/05/normal/Ourchinastory-gugong-taihedian_x1.jpg
// https://upload.wikimedia.org/wikipedia/commons/f/fc/太和殿內景.JPG
// https://www.tripadvisor.com/Attraction_Review-g294212-d457053-Reviews-Hall_of_Supreme_Harmony_Taihe_Dian-Beijing.html
// July 2025 visitor reports support looking in, not entering. Central opening
// and fittings observed; rail profile, depths, sizes and paint estimated.
// No public throne seating, hinged visitor doors, artificial lamps or glazing.

const red='#8f3022',dark='#69231c',gold='#e4ab43',ochre='#ae6b29',teal='#265049'
const signs=[-1,1]

// The feature shares the surveyed wall frame, not the slightly different
// plinth rotation. Use these same pieces for the cut, trim and solid store.
export function openTaiheBay(parts){
  const face=parts[1],core=parts[3]
  const [cx,cz,w,d,a]=face.b,c=Math.cos(a),s=Math.sin(a)
  const base=parts[0].y[1],top=face.y[1],head=top-2.36
  const bay=w/11,gap=bay-.97,front=d/2
  // Neither of the two old filled volumes may cross the viewing axis.
  parts[1]={...face,y:[head,top]}
  parts[3]={...core,y:[top,core.y[1]]}
  function member(x,z,width,depth,lo,hi,color){
    parts.push({b:[cx+x*c-z*s,cz+x*s+z*c,width,depth,a],y:[lo,hi],
      w:color,taiheMember:true,taiheStone:true})
  }
  const wing=(w-gap)/2
  for(const k of signs){
    member(k*(gap+wing)/2,front-.36,wing,.72,base,head,red)
    member(k*(w/2-.36),0,.72,d-1.44,base,head,red)
    // Secured, folded leaves flank the opening; there is no public passage.
    member(k*(gap/2-.14),front-1,.28,2,base+.32,head,dark)
  }
  member(0,-front+.36,w,.72,base,head,red)
  // Bronze rails at the exposed edge of the stone sill. The actual
  // uprights and horizontal members, not an invisible wall, stop movement.
  const rail=front+.93
  member(0,rail,gap,.2,base,base+.53,'#917957')
  for(const h of [.72,1.12])member(0,rail,gap,.12,base+h-.06,base+h+.06,'#594532')
  for(let i=-2;i<=2;i++)member(i*(gap-.12)/4,rail,.12,.12,base,base+1.24,'#736044')
  const columns=[]
  for(let i=0;i<11;i++){
    const x=-w/2+i*bay,z=front+.34
    columns.push([cx+x*c-z*s,cz+x*s+z*c])
  }
  return {gap,front,base,head,rail,columns}
}

// Room fittings seen through the opening stay in the pavilion batch at
// every distance. Their local origin is the centre of the hall floor.
export function taiheSightline({gap,front,base,head,rail},kit){
  const {box,drum}=kit
  const slab=(x,z,w,d,y,h,t)=>box(x,base+y+h/2,z,w,h,d,t)
  const post=(x,z,lo,hi,r,t,color)=>drum(x,z,base+lo,base+hi,r,t,color,12)
  const ceiling=head-base
  slab(0,0,35,2*front-1.45,0,.045,'#463a32')
  slab(0,9,3.64,14,.045,.026,'#9a6039')
  for(const k of signs){
    slab(k*1.66,9,.11,14,.071,.014,gold)
    for(let j=0;j<3;j++){
      const z=9-j*6.6,x=k*4.45
      post(x,z,0,.35,.68,.62,'#746b58')
      post(x,z,.35,ceiling,.48,.44,'#c99138')
      for(let i=0;i<6;i++)post(x,z,.6+i*1.48,.69+i*1.48,.5,.5,gold)
      slab(x,z,1.52,1.25,ceiling-.85,.41,teal)
    }
    slab(k*(gap/2-.25),front-.22,.09,.64,.42,ceiling-.42,gold)
    for(let i=0;i<9;i++)slab(k*(gap/2-.15),front+.045,.16,.09,.68+i*.88,.16,gold)
  }
  for(let i=-2;i<=2;i++)post(i*(gap-.12)/4,rail,1.24,1.34,.1,.06,gold)
  for(let i=-3;i<=3;i++){
    slab(0,i*4,26,.47,ceiling-.39,.39,teal)
    slab(0,i*4+.24,26,.05,ceiling-.36,.07,gold)
  }
  // Raised dais with flanking stair carpets and a central decorated panel.
  slab(0,-3.6,10,6.4,.045,1.36,ochre)
  for(let i=0;i<7;i++){
    const z=2.53-i*.45,h=(i+1)*1.36/7
    slab(0,z,9.85,.45,.045,h,'#835033')
    for(const k of signs)slab(k*2.85,z,1.78,.45,h+.045,.03,'#b83b22')
    slab(0,z,3.48,.45,h+.045,.03,i%2?gold:teal)
  }
  for(const k of signs)for(const x of [1.93,3.95]){
    post(k*x,2.99,.05,.34,.39,.28,ochre)
    post(k*x,2.99,.34,1.84,.14,.09,gold)
    post(k*x,2.99,1.84,2.18,.32,.22,'#63988a')
    post(k*x,2.99,2.18,2.4,.29,.04,gold)
  }
  // Gilded screen, seat and crest, visible from the centre of the rail.
  for(let i=-3;i<=3;i++){
    const h=4.62-Math.abs(i)*.42,z=-5.4+Math.abs(i)*.42
    slab(i*1.16,z,1.16,.33,1.405,h,ochre)
    slab(i*1.16,z+.19,1.01,.1,1.62,h-.48,gold)
    slab(i*1.16,z+.26,.77,.06,1.86,h-.92,'#a55c22')
    post(i*1.16,z,h+1.4,h+1.7,.29,.09,gold)
  }
  slab(0,-2.85,2.7,1.64,1.41,.78,ochre)
  slab(0,-2.85,2.95,1.78,2.19,.23,gold)
  slab(0,-3.57,2.7,.24,2.42,1.76,gold)
  for(const k of signs)slab(k*1.34,-2.82,.23,1.58,2.42,.52,gold)
  post(0,-3.57,4.18,4.62,.72,.19,gold)
  slab(0,-1.34,2.25,1.23,1.41,.28,'#cd8930')
  for(const k of signs){
    slab(k*7,-12,3,.35,.05,6.9,red)
    for(let i=-3;i<=3;i++)slab(k*7+i*.37,-11.77,.09,.11,2,4.77,gold)
  }
}

// Tessellate the exposed marble apron once. The inset joints and stones
// share a top datum with the matching solid. No second walkable surface.
export function taihePaving(w,d,y,{T,emit}){
  const columns=Math.round(w/2.2),rows=Math.round(d/1.35)
  const sw=w/columns,sd=d/rows
  const faces=[[],[],[],[]]
  function rect(group,x,z,u,v){
    faces[group].push(x,y,z,x,y,v,u,y,z,u,y,z,x,y,v,u,y,v)
  }
  for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
    const x=i*sw-w/2,z=j*sd-d/2
    rect((i*7+j*5+i*j)%3,x,z,x+sw-.023,z+sd-.023)
    rect(3,x+sw-.023,z,x+sw,z+sd)
    rect(3,x,z+sd-.023,x+sw-.023,z+sd)
  }
  const colors=['#d1caba','#cbc3b4','#d5ccbc','#9e9584']
  faces.forEach((data,i)=>{
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(data,3))
    emit(g,colors[i])
  })
}
