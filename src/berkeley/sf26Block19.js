// UCSF Mission Bay Housing West, 1505 Fourth Street.
// OpenStreetMap contributors, https://www.openstreetmap.org/way/255649622
// Eight levels, 23 m. South to north along the 47 m Fourth Street edge.
// https://campuslifeserviceshome.ucsf.edu/housing/mission-bay-handbook (office)
// https://campuslifeserviceshome.ucsf.edu/housing/mission-bay-housing (MB2-105-Edit.jpg)
// https://campuslifeserviceshome.ucsf.edu/housing/news/ucsf-mission-bay-housing-celebrates-20-years-community-and-innovation
// The campus photos inform the pale piers, glazed stacks, roof shade and
// timber seating. Bay counts, entrance offset, colours and furniture are estimates.
const id='sf-1505-fourth-west'
export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6333)return
  const south=frame.position(37.7691424,-122.3909237)
  const north=frame.position(37.7695634,-122.3909662)
  const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.9
  for(const cell of data.cells.values())for(const b of cell.houses){
    const ring=b.rim?.[0]
    if(!ring||b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence)continue
    const edge=ring.findIndex((p,n)=>{
      const q=ring[(n+1)%ring.length]
      return near(p,south)&&near(q,north)||near(q,south)&&near(p,north)
    })
    if(edge<0)continue
    b.campusArt={id,streetEdges:new Set([edge]),wall:fourth,reverse:near(ring[edge],north)}
    return
  }
}

function fourth(b,k){
  if(k.courtyard||!b.campusArt.streetEdges.has(k.i))return
  const {l,base,wall,box}=k
  const [x,z,u,v]=b.campusArt.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,angle=-Math.atan2(dz,dx)
  const put=(s,y,d,w,h,t,color)=>box(x+s*dx+d*dz,base+y,z+s*dz-d*dx,w,h,t,angle,color)
  const stone='#ddd5c6',metal='#34434b',trim='#a5afb0',wood='#ab633e'
  const H=wall-base,p=l/12,level=(H-4)/7
  put(l/2,H/2,.035,l,H,.07,stone)
  put(l/2,H-.19,.42,l+.46,.25,1.02,metal)
  put(l/2,H-.35,.51,l,.08,.84,'#ae8961')
  // Two glazed vertical bays break the punched openings. A warm end
  // pier rises beside the northern bay, below the projecting eave.
  put(10.96*p,H/2,.14,.52,H-.5,.22,'#a36146')
  for(let n=0;n<12;n++){
    const s=(n+.5)*p,stack=n===2||n===9
    if(stack)put(s,2+H/2,.14,p-.12,H-4,.22,metal)
    for(let floor=0;floor<7;floor++){
      const y=4+(floor+.5)*level,w=stack?p-.32:n===11?1.35:1.94
      const h=level*(stack ? .88 : .63),d=stack ? .29 : .14
      put(s,y,d,w,h,.09,(floor+2*n)%5===0?'#77919c':'#426176')
      put(s+w*.19,y,d+.06,.065,h,.06,trim)
      put(s,y-h/2,d+.05,w+.15,.095,.23,stack?metal:trim)
    }
    put(s,1.85,.11,p-.09,3.7,.15,metal)
    for(const offset of [-1,1]){
      const door=n===9
      put(s+offset*p*.24,door?1.31:1.58,.21,p*.46,door?2.51:1.97,.08,door?'#836f54':'#385360')
      if(door)put(s+offset*.21,1.13,.31,.055,.74,.1,'#ecd7ac')
    }
    put(s,3.16,.21,p-.29,.88,.09,'#76888a')
    put(n*p+.13,1.98,.27,.26,3.96,.45,stone)
  }
  const lobby=9.5*p
  put(lobby,3.76,1.02,3*p,.22,2.16,metal)
  put(lobby,3.62,1.04,3*p-.12,.07,1.91,'#ccac7a')
  for(const side of [-1,1]){
    put(lobby+side*(1.5*p-.22),1.81,1.78,.35,3.62,.35,stone)
    put(lobby+side*p,3.55,1.31,1.6,.06,.16,'#ffe6b4')
  }
  k.signs.push({name:'1505',engraved:true,theme:{tint:'#fff0cc'},plaque:base+3.09,
    letterHeight:.39,projection:.34,front:{a:x+lobby*dx,c:z+lobby*dz,nx:dz,nz:-dx,l:2.4}})
  // Low slatted seats against the wall, away from the office approach.
  for(const s of [1.5*p,5.5*p]){
    for(const offset of [-.89,.89])put(s+offset,.21,.95,.13,.42,.58,metal)
    for(let slat=0;slat<5;slat++)put(s,.46,.69+.13*slat,2.38,.08,.11,wood)
    for(const offset of [-1.03,1.03])put(s+offset,.66,.69,.07,.48,.09,metal)
    for(const y of [.69,.85])put(s,y,.72,2.38,.13,.08,wood)
  }
}
