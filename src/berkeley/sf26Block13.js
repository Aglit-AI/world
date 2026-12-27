// OSM contributors via OpenFreeMap 20261220_080001_pt, 14/2620/6333.
// East edge of shared building, metres from 37.758,-122.421.
// Shop pins north to south: Shaped.AF, Ministry of Scent, Big Time Vintage.
// https://ministryofscent.com/ (962 Valencia Street)
// https://ministryofscent.com/cdn/shop/collections/Storefront_400x.png?v=1727199993
// Photo informs the slate surround, display, gold details and low inset.
// Tenant divisions, doors, upper windows and sidewalk rack are estimates.
const id='sf-valencia-962', slate='#52545b', black='#191e28', gold='#efcc82'
export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  const [x,z]=frame.position(37.758,-122.421)
  const near=(p,a,c)=>Math.hypot(p[0]-x-a,p[1]-z-c)<.8
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence)continue
    const ring=b.rim?.[0]
    if(!ring?.some(p=>near(p,-51.7,43.8))||!ring.some(p=>near(p,-50.3,66.9)))continue
    const north=p=>near(p,-28.6,42.4),south=p=>near(p,-27.2,65.5)
    const edge=ring.findIndex((p,n)=>{
      const q=ring[(n+1)%ring.length]
      return north(p)&&south(q)||south(p)&&north(q)
    })
    if(edge<0)continue
    b.campusArt={id,streetEdges:new Set([edge]),faces:new Map([[edge,{reverse:south(ring[edge])}]]),wall:front}
    return
  }
}

function front(b,k){
  const face=b.campusArt.faces.get(k.i)
  if(!face||k.courtyard)return
  const {box,l,base,wall}=k
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,angle=-Math.atan2(dz,dx)
  const panel=(s,y,d,w,h,t,color)=>
    box(x+s*dx+d*dz,base+y,z+s*dz-d*dx,w,h,t,angle,color)
  const glass='#25373d',stone='#c8b8a3'
  panel(l/2,1.94,.045,l,3.88,.09,stone)
  panel(l/2,3.83,.17,l,.18,.37,slate)
  for(const [start,end,trim] of [[0,5.6,black],[5.6,10.5,'#786054'],[10.5,17,slate],[17,l,'#663c39']]){
    const w=end-start,m=(start+end)/2
    panel(m,1.86,.11,w-.1,3.72,.12,trim)
    panel(start+.99,1.42,.18,1.42,2.84,.06,black)
    panel(start+.99,1.66,.22,1.18,2.13,.04,glass)
    panel(start+1.44,1.12,.28,.045,.55,.08,gold)
    panel(m+.82,1.89,.19,w-2.25,2.26,.06,glass)
    panel(m+.82,.72,.24,w-2.14,.09,.2,stone)
    if(start!==10.5)panel(m+.82,1.89,.25,.07,2.26,.1,trim)
  }
  // Framed vitrine with a row of small flacons and four brass ornaments.
  const center=14.57
  panel(center,.37,.2,3.66,.46,.09,black)
  for(let n=0;n<4;n++)panel(center+(n-1.5)*.74,.46,.27,.12,.12,.07,gold)
  for(let n=0;n<10;n++){
    const s=center+(n-4.5)*.37,h=.14+.045*(n*7%4)
    panel(s,.78+h/2,.26,.15,h,.09,['#b67435','#a6c9c5','#f0ddac'][n%3])
    panel(s,.81+h,.26,.085,.06,.08,gold)
  }
  k.signs.push({name:'Ministry of Scent',engraved:true,theme:{tint:gold},
    plaque:base+3.33,letterHeight:.24,projection:.25,
    front:{a:x+center*dx,c:z+center*dz,nx:dz,nz:-dx,l:4.1}})
  const h=wall-base
  for(const y of [5.76,9.28])if(y+1.25<h){
    for(let n=0;n<8;n++){
      const s=l*(n+.5)/8
      panel(s,y,.07,1.68,2.24,.15,stone)
      panel(s,y,.16,1.42,2,.06,glass)
      panel(s,y,.22,.08,2,.07,stone)
      panel(s,y+.32,.22,1.42,.07,.07,stone)
      panel(s,y-1.1,.2,1.84,.13,.35,slate)
    }
  }
  // Low inverted U rack parallel to the curb, clear of the doorway.
  for(const s of [14.1,15])panel(s,.41,2.65,.065,.82,.065,black)
  panel(14.55,.82,2.65,.96,.065,.065,black)
}
