// Patricio Mekis and Paseo Tenderini. OpenStreetMap contributors, ODbL.
// OpenFreeMap 20261227 z14/4976/9808, extent 4096. T3 inferred paving
// bond and post profiles. Leave the artwork and parking access clear.
const posts = [[3072,2033],[3075,2033],[3079,2032],[3082,2032],
  [3085,2032],[3088,2031],[3092,2031],[3095,2031],[3098,2030],
  [3101,2030],[3105,2029],[3108,2029],[3111,2029],[3114,2028],
  [3118,2028],[3121,2028],[3130,2026]]

function draw({pieces}, ground, {quad}) {
  const grade = ground.pavingBase ?? ground
  for (const {x,z,u,v,length,index} of pieces) {
    if (!length) {
      const y=grade(x,z)
      // Turned iron foot, tapered shaft, collar and cap.
      const ring=(r,h)=>Array.from({length:8},(_,k)=>{
        const a=k*Math.PI/4
        return [x+r*Math.cos(a),y+h,z+r*Math.sin(a)]
      })
      let lower=ring(.117,.03)
      for (const [r,h,tone] of [[.117,.17,'#414344'],[.08,.22,'#676762'],
          [.066,.72,'#343a3c'],[.086,.74,'#656664'],[.086,.78,'#515657'],
          [.057,.817,'#777874']]) {
        const upper=ring(r,h)
        for(let k=0;k<8;k++){
          const n=(k+1)%8
          quad(lower[k],upper[k],upper[n],lower[n],tone)
        }
        lower=upper
      }
      for(let k=0;k<8;k+=2)
        quad([x,y+.817,z],lower[(k+2)%8],lower[k+1],lower[k],'#777874')
      continue
    }
    function point(t,w) {
      const a=x+t*u-w*v, b=z+t*v+w*u
      return [a,grade(a,b)+.098,b]
    }
    const half=length/2-.009
    function stone(l,r,tone) {
      quad(point(-half,l),point(-half,r),point(half,r),point(half,l),tone)
    }
    for(const side of [-1,1]){
      const edge=side*1.51
      stone(edge-.09,edge+.09,'#77736e')
    }
    const joint=index%2 ? .32 : -.32
    stone(-1.4,joint-.01,index%4 ? '#c3bcb1' : '#bcb5ac')
    stone(joint+.01,1.4,index%3 ? '#bcb6ac' : '#cbc4b9')
  }
}

export function apply(data,frame,key,i,j) {
  if(i!==4976 || j!==9808)return
  const project=([a,b])=>frame.position(
    Math.atan(Math.sinh(Math.PI*(1-2*(j+b/4096)/16384)))*180/Math.PI,
    (i+a/4096)*360/16384-180)
  const groups=new Map()
  function add(piece){
    const sites=data.cells.get(key(piece.x,piece.z))?.sites
    if(!sites)return
    if(!groups.has(sites))groups.set(sites,[])
    groups.get(sites).push(piece)
  }
  for(const p of posts){
    const [x,z]=project(p)
    add({x,z})
  }
  // Inset from the plaza edge and along the mapped pedestrian axis.
  for(const [start,end] of [[[3084,2038],[3124,2034]],[[3130,2032],[3141,2115]]]){
    const [x,z]=project(start), [a,b]=project(end)
    const distance=Math.hypot(a-x,b-z), count=Math.round(distance/.8)
    const length=distance/count, u=(a-x)/distance, v=(b-z)/distance
    for(let index=0;index<count;index++){
      const t=(index+.5)*length
      add({x:x+u*t,z:z+v*t,u,v,length,index})
    }
  }
  for(const [sites,pieces] of groups){
    if(sites.some(s=>s.type==='mekisPaseo'))continue
    const {x,z}=pieces[Math.floor(pieces.length/2)]
    sites.push({kind:'monument',type:'mekisPaseo',x,z,pieces,draw})
  }
}
