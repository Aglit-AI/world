// 825 Minnesota Street, Dogpatch. OSM contributors, ODbL, 14/2621/6333.
// https://www.openstreetmap.org/way/274390043 (12 m height and west outline)
// https://www.openstreetmap.org/way/8918643 (Minnesota Street)
// Zillow, 825 Minnesota St, Unit 10 exterior and Unit 1 glazing:
// https://www.zillow.com/b/825-minnesota-st-san-francisco-ca-5YCWFt/
// https://photos.zillowstatic.com/fp/fda6be51e2b79de20ab716656048b748-p_d.jpg
// https://photos.zillowstatic.com/fp/08d11d20d41ce946a84d884b0c1923c5-p_d.jpg
// Estimated floor spacing, door position, finishes and planting in the setback.
const id='sf26-27-274390043'
const west=[
  [37.7599155,-122.3902542], [37.7599352,-122.3902560],
  [37.7599335,-122.3902856], [37.7599629,-122.3902883],
  [37.7600092,-122.3903011], [37.7600239,-122.3902894],
  [37.7600352,-122.3902611]
]

export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6333)return
  const mark=west.map(p=>frame.position(...p))
  const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.82
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt?.id===id)return
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence||
       b.rim?.length!==1||Math.hypot(b.x-mark[3][0],b.z-mark[3][1])>24)continue
    const ring=b.rim[0],faces=new Map()
    // A clipped or simplified bay can span more than one surveyed segment.
    for(let n=0;n<ring.length;n++){
      const a=mark.findIndex(p=>near(p,ring[n]))
      const c=mark.findIndex(p=>near(p,ring[(n+1)%ring.length]))
      if(a<0||c<0||a===c)continue
      const lo=Math.min(a,c),hi=Math.max(a,c)
      if(lo===0&&hi===1||lo===2&&hi===3||lo>=3)
        faces.set(n,{lo,reverse:a>c})
    }
    const found=new Set(Array.from(faces.values(),f=>f.lo))
    if(![0,2,3].every(n=>found.has(n)))continue
    b.campusArt={id,faces,streetEdges:new Set(faces.keys()),wall:front}
    return
  }
}

function front(b,k){
  if(k.courtyard)return
  const {lo,reverse}=b.campusArt.faces.get(k.i)
  const {box,l,wall,base}=k,h=wall-base
  const [x,z,u,v]=reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx)
  // South to north, positive projection toward Minnesota.
  const slab=(s,y,d,w,t,depth,color)=>
    box(x+dx*s+dz*d,base+y,z+dz*s-dx*d,w,t,depth,yaw,color)
  const mid=l/2,iron='#343e44',shadow='#293235',cap='#929793'
  const red='#ba5944',steel='#657175',cream='#e1dace'
  slab(mid,h/2,.045,l,h,.09,lo===2?red:lo===0?'#a79989':steel)
  slab(mid,h-.07,.115,l+.04,.14,.22,cap)
  if(lo===0){
    // Recessed pedestrian approach beside the stair core.
    const door=Math.min(2.48,h*.26)
    slab(mid,door/2,.1,l*.83,door,.08,shadow)
    // Zillow exterior above (2011 stamp): partly obscured private entry.
    // Low confidence: leaf width, transom, pull and concrete joints estimated.
    const leaf=l*.49, latch=mid+leaf/2
    slab(mid,door*.47,.16,leaf,door*.76,.05,'#506066')
    slab(mid,door*.925,.16,l*.75,door*.12,.05,'#748085')
    for(const s of [mid-l*.39,mid-leaf/2,latch,mid+l*.39])
      slab(s,door/2,.19,.065,door,.14,iron)
    slab(mid,door*.85,.19,l*.8,.08,.14,iron)
    slab(mid,.155,.19,leaf,.15,.09,steel)
    for(const y of [.87,1.27])slab(latch-.12,y,.25,.035,.035,.13,steel)
    slab(latch-.12,1.07,.315,.035,.435,.035,'#cbbea4')
    slab(mid,door+.09,.46,l,.13,.94,iron)
    slab(mid,door-.01,.58,.52,.045,.16,'#ffe4aa')
    // Solid adjacent pours without raised seam strips.
    slab(mid,.045,.26,l*.81,.09,.34,cap)
    slab(mid,.04,.915,l,.08,.97,'#ada89e')
    slab(mid,.04,1.91,l,.08,1.02,'#a8a499')
    return
  }
  if(lo===2){
    for(const s of [.08,l-.08])slab(s,h/2,.13,.11,h,.12,'#874537')
    // OSM v4 (2020) 12 m mapped height, high confidence in outline.
    // 2011 exterior: five visible openings, medium confidence, levels estimated.
    for(const f of [.235,.425,.61,.79,.954]){
      const y=f*h
      slab(mid,y,.115,.79,.8,.07,'#d27b60')
      slab(mid,y,.166,.64,.65,.055,'#422f2e')
      slab(mid,y-.37,.22,.82,.065,.24,'#995041')
    }
    // Narrow planting strip inside the lot, clear of the entry path.
    slab(.56,.21,.5,.99,.42,.73,'#75695b')
    slab(.56,.43,.5,1.05,.08,.8,'#b2a796')
    slab(.56,.68,.5,.88,.48,.59,'#526747')
    slab(.4,.96,.46,.48,.26,.41,'#819458')
    return
  }
  const count=lo===3?3:1,pitch=l/count
  slab(mid,.24,.13,l,.48,.18,'#525b5f')
  for(let row=0;row<2;row++){
    const y=h*(.265+row*.465),height=h*.38
    for(let n=0;n<count;n++){
      const s=(n+.5)*pitch
      slab(s,y,.115,pitch-.09,height,.08,iron)
      slab(s,y,.17,pitch-.21,height-.18,.045,n===1?cream:'#adbec0')
      slab(s,y+height*.22,.204,pitch-.21,height*.33,.04,row?'#ced7d4':'#91a5ae')
      slab(s,y+height*.05,.24,pitch-.09,.085,.07,iron)
      // Unit 1 (undated) and 2011 exterior show horizontal guards.
      // Medium confidence in placement, rail count and spacing estimated.
      if(lo===3&&n===1){
        const foot=y-height*.5
        for(const edge of [s-pitch/2,s+1.5*pitch]){
          slab(edge,foot+.55,.39,.05,1.1,.05,iron)
          for(const rise of [.12,1.04])slab(edge,foot+rise,.325,.05,.05,.18,iron)
        }
        for(let bar=1;bar<=7;bar++)
          slab(s+pitch/2,foot+bar*.15,.39,2*pitch,bar===7?.055:.032,.045,steel)
      }
      slab(s,y-height*.5,.24,pitch,.09,.28,cap)
    }
    slab(mid,y+height*.53,.16,l,.15,.19,iron)
  }
  for(let n=0;n<=count;n++)slab(n*pitch,h/2,.24,.09,h,.14,iron)
}
