// 1010 Tennessee, west side between 21st and 22nd. OSM contributors:
// https://www.openstreetmap.org/way/274390048 (6 m, front 5.15 m)
// https://data.sfgov.org/resource/3mea-di5p.json?address=1010%20TENNESSEE%20ST
// https://www.foundsf.org/index.php?title=Pelton%27s_Cheap_Dwellings
// Chris Carlsson, 2012, Tennessee row, second cottage from the north:
// https://www.foundsf.org/images/f/f6/Dogpatch-Pelton-row-on-Tennessee_9929.jpg
// https://www.dogpatchna.org/pelton-cottages
// Pale blue siding, rose trim, projecting little gable and raised entry.
// Estimate of the 2012 colors, stair run, plantings and obscured lower wall.
const id='sf26-32-tennessee-1010-274390048'

export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6333)return
  const north=frame.position(37.7591493,-122.3895391)
  const south=frame.position(37.7591031,-122.3895348)
  const rear=frame.position(37.7591390,-122.3897174)
  const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.86
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt?.id===id)return
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence||b.rim?.length!==1)continue
    const ring=b.rim[0]
    if(!ring.some(p=>near(p,rear)))continue
    const edge=ring.findIndex((p,k)=>{
      const q=ring[(k+1)%ring.length]
      return near(p,north)&&near(q,south)||near(p,south)&&near(q,north)
    })
    if(edge<0)continue
    b.campusArt={id,streetEdges:new Set([edge]),reverse:near(ring[edge],south),wall:cottage}
    return
  }
}

function cottage(b,k){
  if(k.courtyard)return
  const {box,l,base,wall}=k
  const [x,z,u,v]=b.campusArt.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  // South along the facade, east into the front garden.
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx),h=wall-base
  const put=(s,y,d,w,a,t,c)=>box(x+s*dx+d*dz,base+y,z+s*dz-d*dx,w,a,t,yaw,c)
  const blue='#a5c2cd',chalk='#f3efe0',rose='#a56f7a',deep='#58414c',pane='#415663'
  const door=l*.205,bay=l*.655,porch=h*.345
  put(l/2,h/2,.07,l,h,.13,blue)
  for(let n=1;n<28;n++)put(l/2,n*h/28,.146,l,.021,.02,'#829faa')
  for(const s of [.1,l-.1])put(s,h/2,.19,.18,h,.12,chalk)
  put(l/2,porch,.21,l,.19,.24,chalk)
  put(l/2,h-.38,.22,l,.23,.25,rose)
  put(l/2,h-.15,.3,l,.16,.46,chalk)
  for(const s of [.29,l-.29,bay-1.34,bay+1.34]){
    put(s,h-.54,.33,.16,.52,.24,deep)
    put(s,h-.37,.44,.24,.19,.27,chalk)
  }
  // Paired sash windows with a long sill and a striped pediment.
  for(const s of [bay-.54,bay+.54]){
    put(s,h*.645,.23,1.09,h*.406,.16,chalk)
    put(s,h*.645,.33,.93,h*.365,.08,rose)
    put(s,h*.645,.39,.8,h*.34,.06,pane)
    put(s,h*.655,.44,.83,.075,.06,chalk)
  }
  put(bay,h*.44,.39,2.39,.16,.5,chalk)
  put(bay,h*.85,.38,2.4,.14,.39,deep)
  for(let n=-9;n<=9;n++){
    const a=.15+(9-Math.abs(n))*.103
    put(bay+n*.128,h*.86+a/2,.39,.13,a,.16,n%2?blue:'#849eaf')
    put(bay+n*.128,h*.86+a,.49,.18,.14,.25,chalk)
  }
  put(bay,h*.9,.51,1.36,.1,.12,rose)
  put(door,porch+1.31,.24,1.41,2.62,.2,chalk)
  put(door,porch+1.25,.36,1.14,2.5,.09,deep)
  put(door,porch+1.64,.42,.85,1.22,.05,pane)
  for(const side of [-1,1])put(door+side*.22,porch+.52,.43,.34,.68,.065,rose)
  put(door+.43,porch+.94,.49,.08,.14,.1,'#d2aa61')
  // Landing, white balusters and garden edge within the setback.
  put(door,porch/2,.95,1.58,porch,1.25,blue)
  for(let n=0;n<12;n++){
    const d=1.72+n*.275,y=porch*(12-n)/12
    put(door,y/2,d,1.49,y,.28,blue)
    put(door,y,d,1.56,.065,.3,'#797773')
    for(const side of [-1,1]){
      const s=door+side*.73
      put(s,y+.44,d,.075,.9,.075,chalk)
      put(s,y+.9,d,.11,.11,.31,chalk)
    }
  }
  put(bay,.28,4.78,2.64,.56,.24,'#aba89c')
  for(const [s,y,c] of [[-.88,1.4,'#577453'],[-.14,1.99,'#46694b'],[.64,1.72,'#769052'],[1,1.12,'#8b544c']]){
    put(bay+s,y/2,4.19,.67,y,.77,c)
    put(bay+s,y,4.19,.45,.37,.49,c)
  }
}
