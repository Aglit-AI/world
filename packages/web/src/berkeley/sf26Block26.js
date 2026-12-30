// Minnesota, west face only. OSM contributors, tile 14/2621/6333.
// https://www.openstreetmap.org/way/274422752
// https://data.sfgov.org/resource/acdm-wktn.json?blklot=4060006
// Street-level visual references (Google Street View, looking east):
// https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.76108,-122.39055&heading=68&pitch=12
// https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.76118,-122.39055&heading=86
// https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.76129,-122.39055&heading=111&pitch=12
// Estimated bay spacing, relief, colours, railing and planting offsets.
// Keep the mapped height and access. No door, corner frontage or photo textures.
// Potrero Square, 701 Minnesota. 4060006 identifies a unit, not the full shell.
// https://data.sfgov.org/resource/3mea-di5p.json?address=701%20MINNESOTA%20ST
// https://www.bayareamodern.com/lofts/potrero-square-lofts/
// https://insidesfre.com/what-you-can-buy-in-november-21-days-counting/
// Brick and arched openings supported. Count and arch distribution estimated.
const id='sf26-26-274422752'
const outline=[
  [37.7610184,-122.3903288],[37.7613470,-122.3903581],
  [37.7613580,-122.3901596],[37.7612256,-122.3901479],
  [37.7612232,-122.3901925],[37.7610270,-122.3901750]
]

export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6333)return
  const [south,north,...rear]=outline.map(p=>frame.position(...p))
  const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1.35
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt?.id===id)return
    if(b.campusArt||b.authored||b.profile||b.model||b.part||b.lift||b.residence||
       b.tiered||b.stepped||b.rim?.length!==1)continue
    const ring=b.rim[0]
    if(!rear.every(q=>ring.some(p=>near(p,q))))continue
    const edge=ring.findIndex((p,n)=>{
      const q=ring[(n+1)%ring.length]
      return near(p,south)&&near(q,north)||near(p,north)&&near(q,south)
    })
    if(edge<0)continue
    b.campusArt={id,streetEdges:new Set([edge]),reverse:near(ring[edge],north),wall:brickwork}
    return
  }
}

function brickwork(b,k){
  if(k.courtyard||!b.campusArt.streetEdges.has(k.i))return
  const {box,base,wall,l}=k
  // South to north, with positive depth towards Esprit Park.
  const [x,z,u,v]=b.campusArt.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx)
  const panel=(s,y,d,w,h,t,c)=>box(x+dx*s+dz*d,base+y,z+dz*s-dx*d,w,h,t,yaw,c)
  const iron='#302f32',cap='#743f36',brick='#a75f4d',stone='#928073'
  const h=wall-base,p=l/11
  panel(l/2,h/2,.035,l-.06,h,.064,brick)
  panel(l/2,.24,.09,l-.08,.48,.09,'#885144')
  panel(l/2,h-.42,.11,l-.08,.16,.16,cap)
  panel(l/2,h-.23,.14,l-.08,.17,.22,'#b77359')
  panel(l/2,h-.075,.18,l-.08,.12,.27,'#653c34')

  // Segmental upper heads and deeper round arches, built in narrow courses.
  function light(s,bottom,top,w,rise,glass){
    const span=top-bottom-rise
    panel(s,bottom+span/2,.105,w,span,.065,iron)
    panel(s,bottom+span/2,.148,w-.15,span-.12,.035,glass)
    for(let n=0;n<5;n++){
      const a=(n+.5)/5
      const chord=w*Math.sqrt(1-a*a)
      panel(s,top-rise+a*rise,.115,chord,rise/5+.01,.08,iron)
      panel(s,top-rise+a*rise+.09,.084,chord+.21,rise/5+.02,.049,cap)
    }
    panel(s,bottom+(top-bottom)/2,.18,.055,top-bottom,.045,iron)
    for(const f of [.34,.7])panel(s,bottom+span*f,.18,w,.052,.04,iron)
    panel(s,bottom-.055,.16,w+.22,.11,.24,cap)
  }
  for(let n=0;n<11;n++){
    const s=(n+.5)*p
    const glass=['#53606a','#434f55','#66717a','#485157'][n%4]
    light(s,h*.65,h*.87,p*.39,h*.026,glass)
    if(n===1||n===4||n===7){
      light(s,1.2,h*.48,p*.65,p*.32,'#323c40')
    }else if(n<3){
      light(s,h*.34,h*.57,p*.38,0.08,glass)
      panel(s,h*.34-.23,.11,p*.4,.24,.08,'#814337')
    }else light(s,1.18,h*.51,p*.36,.22,glass)
  }

  // Raised walk, dark balusters and the short flight near the south end.
  const landing=1.5*p,start=2.8*p,end=l-1.45
  function rail(a,b,y,d){
    for(const dy of [.19,.95])panel((a+b)/2,y+dy,d,b-a,.055,.065,iron)
    const count=Math.ceil((b-a)/.31)
    for(let m=0;m<=count;m++)panel(a+(b-a)*m/count,y+.48,d,.034,.96,.04,iron)
  }
  panel(landing,1.12,.95,2.45,.16,1.72,stone)
  rail(landing-1.2,landing+1.2,1.2,1.79)
  for(let n=0;n<8;n++){
    const s=landing+1.38+n*.31,y=(8-n)*.15
    panel(s,y/2,.94,.31,y,1.35,stone)
    panel(s,y+.45,1.6,.045,.9,.045,iron)
    panel(s,y+.9,1.6,.33,.06,.07,iron)
  }
  panel((start+end)/2,.56,.77,end-start,1.12,1.33,'#80675b')
  rail(start,end,1.12,1.42)
  for(const [a,b] of [[start+.5,5.3*p],[5.6*p,8.7*p],[9*p,end-.2]]){
    const s=(a+b)/2
    panel(s,.48,1.91,b-a,.91,.94,'#38472b')
    panel(s,.96,1.9,b-a-.14,.19,.86,'#647339')
    panel(a+.38,.37,2.41,.72,.66,.48,'#515d33')
    panel(b-.41,.63,2.19,.78,1.16,.71,'#40522c')
  }
}
