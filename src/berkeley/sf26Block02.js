// Mission between 17th and 18th. OSM contributors, OpenFreeMap
// 20261220_080001_pt/14/2620/6333.pbf, metres east/south of 37.765,-122.4196.
// https://www.openstreetmap.org/way/407836281 (2152–2154)
// https://www.openstreetmap.org/node/12794766076 (District Tea)
// https://www.openstreetmap.org/node/14430971524 (bicycle parking)
// https://www.restaurantji.com/ca/san-francisco/district-tea-/gallery/#id=dtXB9AKONJ.jpg
// Slatted fascia, projecting panel, bulbs and dark frames from the street photo.
// Shop division, entry dimensions, upper sash pattern and rack shape estimated.
const id='sf26-02-mission-2154'

export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  const [x,z]=frame.position(37.765,-122.4196)
  const near=(p,a,c)=>Math.hypot(p[0]-x-a,p[1]-z-c)<.75
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence)continue
    if(Math.hypot(b.x-x+11.1,b.z-z-275.4)>9)continue
    const ring=b.rim?.[0]
    if(!ring?.some(p=>near(p,-22.9,280.1)))continue
    const north=p=>near(p,.7,270.2), south=p=>near(p,1.2,278.7)
    const edge=ring.findIndex((p,n)=>{
      const q=ring[(n+1)%ring.length]
      return north(p)&&south(q)||south(p)&&north(q)
    })
    if(edge<0)continue
    const faces=new Map([[edge,{reverse:south(ring[edge])}]])
    b.campusArt={id,faces,streetEdges:new Set([edge]),wall:storefront}
    return
  }
}

function storefront(b,k){
  if(k.courtyard)return
  const face=b.campusArt.faces.get(k.i)
  if(!face)return
  const {box,l,base,wall}=k
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,angle=-Math.atan2(dz,dx)
  const band=(s,y,d,w,h,t,color,role)=>
    box(x+s*dx+d*dz,base+y,z+s*dz-d*dx,w,h,t,angle,color,role)
  const ink='#242329', plaster='#e7dfcf', trim='#faf0da', glass='#456073'
  const h=wall-base,m=l/2
  band(m,h/2,.025,l,h,.06,plaster)
  band(m,h-.23,.16,l,.28,.34,trim)
  band(m,h-.51,.105,l,.09,.23,'#a29587')
  // Keep the estimated upper sashes inside the streamed wall. The map
  // currently supplies 6 m here, leaving space for one row over the fascia.
  const bottom=4.18,clear=h-.68-bottom
  const rows=clear>=4.95?2:clear>=.9?1:0
  for(let row=0;row<rows;row++){
    const pitch=clear/rows,y=bottom+pitch*(row+.5)
    const half=Math.min(1.095,pitch*.44)
    for(const s of [l*.19,m,l*.81]){
      band(s,y,.09,1.69,2*half,.12,trim)
      band(s,y,.16,1.44,2*half-.20,.06,glass,'pane')
      band(s,y+.12*half,.21,1.45,.075,.07,plaster)
      band(s,y-half+.025,.22,1.82,.13,.39,trim)
    }
  }

  // Narrow north entry and a glazed shop to its south.
  band(m,1.48,.09,l,2.96,.14,ink)
  for(const [s,w] of [[.89,1.25],[l*.31,1.51],[l*.51,1.61],[l*.71,1.51],[l*.9,1.34]]){
    const door=s===.89||s===l*.71
    band(s,door?1.27:1.49,.18,w,door?2.25:1.81,.065,glass,'pane')
    band(s,2.68,.18,w,.39,.065,'#769099')
    if(door)band(s+.43,1.17,.265,.05,.56,.11,'#dcad72')
  }
  const start=1.75,width=l-start,center=start+width/2
  band(center,3.49,.19,width,1.1,.36,ink)
  for(let n=0;n<32;n++)band(start+(n+.5)*width/32,3.49,.396,.083,1.08,.076,'#463c39')
  for(let n=0;n<11;n++)band(start+(n+.5)*width/11,2.91,.33,.087,.105,.087,'#ffe4a5')
  const rose='#b45e4f',cream='#f6d2b1'
  band(center,3.49,.46,3.46,.62,.095,rose)
  k.signs.push({name:'DISTRICT TEA',engraved:true,theme:{tint:rose},
    plaque:base+3.49,letterHeight:.31,projection:.52,
    front:{a:x+center*dx,c:z+center*dz,nx:dz,nz:-dx,l:3.34}})
  // Two-sided hanging blade with a simple cup and straw.
  const s=l-.47
  band(s,4.08,.86,.077,.077,1.72,ink)
  band(s,3.6,1.15,.093,.84,1.02,rose)
  for(const side of [-1,1]){
    const a=s+side*.055
    band(a,3.55,1.15,.023,.33,.28,cream)
    band(a,3.75,1.15,.023,.053,.37,cream)
    band(a,3.84,1.08,.023,.14,.042,cream)
  }
  // OSM rack centre (6.8,271.1), resolved into along-wall and outward offsets.
  for(const post of [.81,1.71])band(post,.42,6.04,.064,.84,.064,'#636d71')
  band(1.26,.84,6.04,.96,.064,.064,'#919b9e')
}
