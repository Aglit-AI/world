// de Young entrance court. OSM way 705003094 and the Drawn Stone survey
// in concourseArt. The sandstone bond and joint widths are inferred.
// Keep the existing fracture, seats and movement surfaces independent.
const id='de-young-court-paving'

function paving({x,z,yaw},ground,{quad}){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  function point(u,v,lift){
    const a=x+c*u+s*v,b=z+c*v-s*u
    return [a,ground(a,b)+lift,b]
  }
  const stone=['#cbb89e','#d3c3a9','#c6b49a','#d2bda0','#cdbda6']
  // Use the same longitudinal grade stations as the fracture. A recessed
  // bed shows through the joints. Break alternate courses with half flags.
  for(let row=0;row<52;row++){
    const v=(row-26)*.621,w=v+.621
    for(let col=0;col<6;col++){
      const left=Math.max(-2.9,(col-2.5-(row%2)*.5)*1.16)
      const right=Math.min(2.9,(col-1.5-(row%2)*.5)*1.16)
      if(right-left<.1)continue
      function flag(gap,lift,tint){
        const a=left+gap,b=right-gap
        const corners=[point(a,v+gap,lift),point(a,w-gap,lift),
          point(b,w-gap,lift),point(b,v+gap,lift)]
        if(corners.every(p=>Number.isFinite(p[1])))quad(...corners,tint)
      }
      flag(0,.019,'#897b69')
      flag(.009,.031,stone[(row*7+col*3+row*col*11)%stone.length])
    }
  }
}

export function apply(data,frame,key,i,j){
  if(i!==2618||j!==6332)return
  const [x,z]=frame.position(37.771444,-122.4682286)
  const cell=data.cells.get(key(x,z))
  if(!cell?.sites||cell.sites.some(site=>site.id===id))return
  const art=cell.sites.find(site=>site.id==='concourse-drawn')
  if(art&&(art.work?.yaw!==.718||Math.hypot(art.x-x,art.z-z)>.05))return
  cell.sites.push({id,kind:'monument',x,z,yaw:.718,draw:paving})
}
