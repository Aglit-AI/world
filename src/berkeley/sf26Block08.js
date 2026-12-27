// 2740 Mission, west sidewalk. OSM contributors, east edge of the
// 2740/2744 building, south to north as seen from across Mission.
// https://www.openstreetmap.org/way/258637531
// https://www.openstreetmap.org/node/13700173434
// Claudia Escobar, Mission Local, opening day (dark fascia, red pier,
// broad glass and pale letters). Historical treatment, not a current survey.
// https://missionlocal.org/wp-content/uploads/2012/12/1.jpeg
// Wallace Architects proposal, massing and separate narrow left bay:
// https://missionlocal.org/wp-content/uploads/2011/04/Picture-5.png
// Bay split, heights, finishes, threshold and sidewalk seams estimated.
const id='sf26-08-w258637531'
export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6334)return
  const south=frame.position(37.7530343,-122.4186613)
  const north=frame.position(37.7531644,-122.4186729)
  const near=([x,z],[a,c])=>Math.hypot(x-a,z-c)<.85
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt?.id===id)return
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence||b.rim?.length!==1)continue
    const ring=b.rim[0]
    for(let e=0;e<ring.length;e++){
      const p=ring[e],q=ring[(e+1)%ring.length]
      const reverse=near(p,north)&&near(q,south)
      if(!reverse&&!(near(p,south)&&near(q,north)))continue
      b.campusArt={id,streetEdges:new Set([e]),faces:new Map([[e,{reverse}]]),wall:shop}
      return
    }
  }
}

function shop(b,k){
  const face=b.campusArt.faces.get(k.i)
  if(!face||k.courtyard)return
  const {box,l,base,wall,signs}=k
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx)
  // Along this edge the street is east, on the right.
  const band=(s,y,d,w,h,t,color)=>
    box(x+s*dx-d*dz,base+y,z+s*dz+d*dx,w,h,t,yaw,color)
  const iron='#312e32',red='#a43226',sand='#daa16c',cream='#ffedc2'
  const h=wall-base,top=Math.min(4.85,h*.78),glass=top*.72
  const split=l*.29,end=l-.42,mid=(split+end)/2,span=end-split
  band(l/2,h/2,.035,l,h,.08,sand)
  band(l/2,h-.22,.16,l,.29,.33,'#965638')
  band(l/2,h-.05,.23,l,.12,.47,cream)
  // Keep the south entrance independent of the restaurant.
  band(split/2,glass/2,.11,split-.68,glass,.16,'#574239')
  band(split/2,glass*.48,.21,1.42,glass*.94,.1,iron)
  band(split/2,glass*.58,.28,1.2,glass*.62,.05,'#546269')
  band(split/2+.47,1,.34,.07,.42,.08,cream)
  band(split/2,glass+.12,.42,split-.38,.2,.88,'#82432e')
  band(split-.22,h*.48,.19,.55,h*.96,.38,red)
  band(l-.22,top/2,.15,.44,top,.3,'#774438')
  band(mid,glass/2,.12,span,glass,.18,iron)
  const step=span/7
  for(let n=0;n<7;n++){
    const s=split+step*(n+.5),door=n===4||n===5
    const sill=door ? .1 : .44
    band(s,(glass+sill)/2,.235,step-.1,glass-sill-.14,.05,n%2?'#4d6265':'#536b70')
    band(s,glass*.85,.275,step-.08,glass*.21,.05,'#96846e')
    band(s,glass*.73,.32,step,.08,.11,iron)
    if(door)band(s+(n===4?1:-1)*(step/2-.19),1.13,.35,.052,.62,.09,'#ded2af')
    else band(s,.22,.29,step-.035,.4,.16,'#794733')
  }
  band(mid,(top+glass)/2,.24,span,top-glass,.49,'#493635')
  band(mid,top,.34,span,.12,.69,'#c97233')
  band(mid,glass,.46,span,.14,.94,iron)
  for(const f of [.14,.47,.81])band(split+span*f,glass-.08,.68,.63,.035,.21,cream)
  signs.push({name:'POLLO CAMPERO',engraved:true,theme:{tint:'#493635'},
    plaque:base+(glass+top)/2,letterHeight:Math.min(.78,(top-glass)*.61),projection:.52,
    front:{a:x+mid*dx,c:z+mid*dz,nx:-dz,nz:dx,l:span*.9}})
  // Flush scored concrete apron with a contrasting inset at the door.
  for(let n=0;n<6;n++)band((n+.5)*l/6,.012,1.05,l/6-.028,.034,2.06,n%2?'#bcb4a7':'#c5bdaf')
  band(split+5*step,.04,.73,2*step,.035,.92,iron)
  for(let n=0;n<4;n++)band(split+5*step,.064,.43+n*.18,2*step-.12,.014,.028,'#98866e')
}
