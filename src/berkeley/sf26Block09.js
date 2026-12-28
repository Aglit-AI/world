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
  // https://www.openstreetmap.org/way/260359371 (2020, nodes 2014):
  // 7.47 m frontage and tagged 7 m height, high confidence.
  // First Restaurantji URL above, undated, reviewed 2026: dark jambs,
  // inset entrance and brick below glass (high). Depths and sill estimated.
  // One clear strip from the inner face to the pavement. No fixed leaf.
  const entry=l*.554,clear=l*.203-.29,head=2.44*scale
  const left=entry-clear/2,right=entry+clear/2
  band(left/2,h/2,.035,left,h,.08,red)
  band((right+l)/2,h/2,.035,l-right,h,.08,red)
  band(entry,(head+h)/2,.035,clear,h-head,.08,red)
  band(l/2,h-.1,.14,l,.18,.3,wine)
  for(const f of [.24,.76]){
    const s=f*l
    facade(s,5.78,.09,1.56,1.52,.08,wine)
    facade(s,5.78,.14,1.36,1.34,.06,glass)
    facade(s,5.78,.19,.075,1.34,.06,wood)
    facade(s,6.03,.19,1.36,.065,.06,wood)
    facade(s,5.04,.2,1.63,.1,.29,buff)
  }
  for(const [mid,width,door] of [[.235,.398,false],[.554,.203,true],[.813,.276,false]]){
    const s=l*mid,w=l*width
    if(door)facade(s,2.58,.1,w,.28,.06,shadow)
    else facade(s,1.36,.1,w,2.72,.06,glass)
    // Stepped elliptical heads with a thin contrasting brick reveal.
    for(let a=-5;a<=5;a++){
      const rise=.47*Math.sqrt(1-(a/5.55)**2)
      const at=s+a*w/11
      facade(at,2.71+rise/2,.1,w/11+.003,rise+.02,.06,door?shadow:glass)
      facade(at,2.74+rise,.155,w/11+.004,.095,.13,buff)
    }
    for(const side of [-1,1])facade(s+side*w/2,1.4,.16,.105,2.8,.18,buff)
    if(door){
      for(const side of [-1,1]){
        facade(entry+side*(clear/2+.0725),1.22,.17,.145,2.44,.22,shadow)
        facade(entry+side*(clear/2+.04),1.22,.29,.08,2.44,.064,wood)
        facade(entry+side*(clear/2+.067),.17,.325,.13,.34,.045,'#382d29')
      }
      facade(entry,2.49,.19,clear+.16,.1,.26,wood)
      continue
    }
    // Recessed mortar and staggered brick joints under the display windows.
    facade(s,.513,.14,w,1.026,.11,'#88684e')
    const pitch=w/Math.round(w/.34)
    for(let row=0;row<9;row++){
      for(let start=-(row%2)*pitch/2;start<w-.001;start+=pitch){
        const a=Math.max(0,start),b=Math.min(w,start+pitch)
        facade(s-w/2+(a+b)/2,.057+row*.114,.214,b-a-.012,.104,.048,
          (row+Math.round(start/pitch))%4===1?'#b48a60':buff)
      }
    }
    for(const side of [-1,1]){
      facade(s+side*(w/2-.095),1.84,.205,.075,1.48,.105,wood)
      facade(s+side*(w/2-.15),1.84,.175,.035,1.48,.05,shadow)
    }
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
  // The concrete surface is at .028. Keep the sill lip to 8 mm.
  band(entry,.032,.19,clear,.008,.32,'#95887a')
  for(const side of [-1,1])
    band(entry+side*(clear/2+.07),.039,.52,.14,.022,.66,'#98674d')
  // White sandwich board beside the south window, clear of the door.
  const s=l*.805
  for(const d of [.72,1.14])band(s,.49,d,.64,.91,.065,chalk)
  band(s,.94,.93,.68,.065,.5,wood)
  band(s,.52,1.18,.53,.69,.03,wine)
  for(let row=0;row<4;row++)band(s,.72-row*.12,1.204,.4-row*.04,.036,.025,chalk)
}
