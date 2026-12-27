// 815 Tennessee. OSM contributors, 14/2621/6333.
// https://www.openstreetmap.org/way/1255852404
// https://data.sfgov.org/resource/3mea-di5p.json?address=815%20TENNESSEE%20ST
// https://www.bdearch.com/815-tennessee-street
// Bruce Damonte views 07, 08 and 13. Estimated bay spacing, materials,
// heights and sidewalk details. Leave the 19th Street return alone.
const id='sf26-30-815-tennessee-1255852404'

export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6333)return
  const north=frame.position(37.7616371,-122.3894801)
  const south=frame.position(37.7610870,-122.3894261)
  const rear=frame.position(37.7616576,-122.3891330)
  const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<1.1
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt?.id===id)return
    if(b.campusArt||b.authored||b.profile||b.model||b.part||b.lift||b.residence||b.rim?.length!==1)continue
    const ring=b.rim[0]
    if(!ring.some(p=>near(p,rear)))continue
    const edge=ring.findIndex((p,k)=>{
      const q=ring[(k+1)%ring.length]
      return near(p,north)&&near(q,south)||near(p,south)&&near(q,north)
    })
    if(edge<0)continue
    b.campusArt={id,streetEdges:new Set([edge]),reverse:near(ring[edge],south),wall:front}
    return
  }
}

function front(b,k){
  if(k.courtyard)return
  const {box,l,base,wall}=k
  const [x,z,u,v]=b.campusArt.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,angle=-Math.atan2(dz,dx),h=wall-base
  // Measure south from the north jamb. Positive depth projects west.
  const slab=(s,y,d,w,a,t,c)=>box(x+s*dx-d*dz,base+y,z+s*dz+d*dx,w,a,t,angle,c)
  const steel='#30383e',glass='#526978',stone='#ded8c9',wood='#ac6a3c',brick='#af6345'
  const pane=(s,y,w,a,d)=>{
    slab(s,y,d,w,a,.08,steel)
    slab(s,y,d+.05,w-.16,a-.16,.04,glass)
    slab(s,y,d+.09,.055,a,.05,steel)
    slab(s,y+a*.23,d+.09,w,.06,.05,steel)
  }
  const door=l*.51,left=door-3.6,right=door+3.6,floor=h/5
  // Retained warehouse elevation below the setback residential bays.
  const cap=2.42*floor
  slab(left/2,cap/2,.17,left,cap,.32,brick)
  slab(left/2,cap,.35,left,.2,.28,stone)
  for(let i=0;i<8;i++){
    const s=(i+.5)*left/8
    for(let j=0;j<2;j++){
      const y=(.66+1.13*j)*floor
      pane(s,y,2.16,.76*floor,.38)
      slab(s,y-.38*floor,.48,2.48,.14,.29,stone)
      slab(s,y+.4*floor,.44,2.5,.18,.18,'#874533')
    }
  }
  for(let i=0;i<5;i++){
    const s=left-(i+.5)*3.45
    const top=i<2?4.6*floor:3.62*floor
    slab(s,(top+cap)/2,.065,3.44,top-cap,.11,'#cfb88d')
    pane(s,3.02*floor,1.85,.74*floor,.16)
    if(i<2)pane(s,4.09*floor,1.85,.72*floor,.16)
  }
  // Glazed tower with timber reveals, paired entry and recessed lights.
  slab(door,h/2,.12,7.2,h,.22,wood)
  for(let j=1;j<5;j++)pane(door,(j+.46)*floor,6.45,.95*floor,.29)
  for(const side of [-1,1]){
    slab(door+side*3.39,h/2,.42,.21,h,.58,wood)
    pane(door+side*2.26,floor*.48,1.92,floor*.94,.28)
    pane(door+side*.64,floor*.46,1.25,.91*floor,.26)
    slab(door+side*.15,1.12,.43,.045,.83,.07,'#e7cb91')
  }
  slab(door,floor,.75,6.7,.17,1.18,steel)
  for(const offset of [-2,0,2])slab(door+offset,floor-.1,.94,.52,.04,.18,'#ffe3aa')
  const pitch=(l-right)/7
  for(let i=0;i<7;i++){
    const s=right+(i+.5)*pitch
    slab(s,h/2,.12,pitch-.015,h,.2,i%3===0?wood:stone)
    for(let j=0;j<5;j++)pane(s,(j+.51)*floor,pitch-.55,floor*.78,.27)
    slab(s-pitch*.45,h/2,.42,.19,h,.43,stone)
  }
  for(const j of [1,3,5])slab((right+l)/2,j*floor-.12,.38,l-right,.24,.55,stone)
  // Jointed walk, low concrete step and steel bicycle stands.
  for(let i=-3;i<=3;i++)slab(door+i*1.75,.025,1.46,1.73,.05,2.8,'#bcb9af')
  slab(door-2.25,.11,.73,1.95,.15,.74,stone)
  for(const s of [door+4,door+5.3]){
    for(const d of [1.85,2.54])slab(s,.44,d,.065,.79,.065,steel)
    slab(s,.84,2.195,.065,.065,.75,steel)
  }
}
