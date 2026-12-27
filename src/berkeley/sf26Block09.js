// 515 Valencia, east side. OSM contributors, way 260359371 (7 m).
// https://www.openstreetmap.org/way/260359371
// https://www.openstreetmap.org/node/4818955821
// https://www.tlctaco.com/location/taqueria-la-cumbre-san-francisco/
// Customer photographs via Restaurantji, reference only:
// https://s10.localdatacdn.com/ca/san-francisco/3473062/original/aW5wKCQpHD.jpg
// https://s9.localdatacdn.com/ca/san-francisco/3473062/original/zoLtxWbtpf.jpg
// Red stucco, three arches, buff brick, notices and sidewalk board.
// Bay widths, upper sash, sign treatment and pavement offsets estimated.
const id='sf26-09-w260359371'

export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6333)return
  const north=frame.position(37.7646043,-122.4217305)
  const south=frame.position(37.7645373,-122.4217249)
  const near=([x,z],[a,c])=>Math.hypot(x-a,z-c)<.85
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt?.id===id)return
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||
       b.residence||b.tiered||b.stepped||b.rim?.length!==1)continue
    const ring=b.rim[0]
    for(let e=0;e<ring.length;e++){
      const p=ring[e],q=ring[(e+1)%ring.length]
      const reverse=near(p,south)&&near(q,north)
      if(!reverse&&!(near(p,north)&&near(q,south)))continue
      b.campusArt={id,streetEdges:new Set([e]),faces:new Map([[e,{reverse}]]),wall:taqueria}
      return
    }
  }
}

function taqueria(b,k){
  const face=b.campusArt.faces.get(k.i)
  if(!face||k.courtyard)return
  const {l,box,base,wall,signs}=k
  const [x,z,u,v]=face.reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx)
  // North to south, positive depth west toward Valencia.
  const band=(s,y,d,w,h,t,color)=>
    box(x+s*dx-d*dz,base+y,z+s*dz+d*dx,w,h,t,yaw,color)
  const red='#bb3342',wine='#802637',buff='#c69964',chalk='#ffedcb'
  const wood='#58362a',glass='#30454a',shadow='#231e24'
  const h=wall-base,scale=Math.min(1,h/6.8)
  const facade=(s,y,d,w,height,t,color)=>band(s,y*scale,d,w,height*scale,t,color)
  band(l/2,h/2,.035,l,h,.08,red)
  band(l/2,h-.1,.14,l,.18,.3,wine)
  for(const f of [.24,.76]){
    const s=f*l
    facade(s,5.78,.09,1.56,1.52,.08,wine)
    facade(s,5.78,.14,1.36,1.34,.06,glass)
    facade(s,5.78,.19,.075,1.34,.06,wood)
    facade(s,6.03,.19,1.36,.065,.06,wood)
    facade(s,5.04,.2,1.63,.1,.29,buff)
  }
  const entry=l*.554
  for(const [mid,width,door] of [[.235,.398,false],[.554,.203,true],[.813,.276,false]]){
    const s=l*mid,w=l*width
    facade(s,1.36,.1,w,2.72,.06,door?shadow:glass)
    // Stepped elliptical heads with a thin contrasting brick reveal.
    for(let a=-5;a<=5;a++){
      const rise=.47*Math.sqrt(1-(a/5.55)**2)
      const at=s+a*w/11
      facade(at,2.71+rise/2,.1,w/11+.003,rise+.02,.06,door?shadow:glass)
      facade(at,2.74+rise,.155,w/11+.004,.095,.13,buff)
    }
    for(const side of [-1,1])facade(s+side*w/2,1.4,.16,.105,2.8,.18,buff)
    if(door){
      facade(s,1.22,.134,w-.29,2.44,.03,wood)
      facade(s,1.43,.157,w-.44,1.85,.025,shadow)
      facade(s+.31,1.55,.18,.23,.32,.025,chalk)
      facade(s-.45,1.05,.22,.04,.36,.08,buff)
      continue
    }
    for(let row=0;row<9;row++)
      facade(s,.057+row*.114,.16,w,.107,.15,row%3===1?'#ad8057':buff)
    facade(s,1.06,.22,w,.08,.21,wood)
    facade(s,1.89,.17,.05,1.59,.06,wood)
    facade(s,2.54,.17,w,.055,.06,wood)
    for(const side of [-1,1]){
      facade(s+side*w*.26,2.36,.18,.32,.085,.035,'#ffbf64')
      facade(s+side*w*.32,1.33,.18,.24,.34,.03,side<0?chalk:'#d88955')
    }
  }
  signs.push({name:'TAQUERIA LA CUMBRE',engraved:true,theme:{tint:red},
    plaque:base+3.87*scale,letterHeight:.52*scale,projection:.23,
    front:{a:x+l*.5*dx,c:z+l*.5*dz,nx:-dz,nz:dx,l:l*.91}})
  facade(entry,3.34,.15,.56,.18,.09,wine)
  for(let a=0;a<5;a++)band((a+.5)*l/5,.012,1.08,l/5-.024,.032,2.12,a%2?'#baa99c':'#c3b6aa')
  band(entry,.04,.54,1.35,.04,.85,'#9c654d')
  // White sandwich board beside the south window, clear of the door.
  const s=l*.805
  for(const d of [.72,1.14])band(s,.49,d,.64,.91,.065,chalk)
  band(s,.94,.93,.68,.065,.5,wood)
  band(s,.52,1.18,.53,.69,.03,wine)
  for(let row=0;row<4;row++)band(s,.72-row*.12,1.204,.4-row*.04,.036,.025,chalk)
}
