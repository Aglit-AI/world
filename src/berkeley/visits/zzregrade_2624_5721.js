// Block 19 public Playfield Walkway. Site Workshop, Denny Regrade Campus
// Neighborhood Plan (Jan 2018), ASLA 2022 project 6196. Estimated landscape.
// No buildings, added map stops, indoor claims or changes to the lawn grade.
const fieldEdge=[
  [[-16.6,-13.4],[-13.4,-16.2],[-10.8,-17.9]],
  [[-8.2,-19.5],[-4.8,-21.5],[-1.4,-23.3]]
]
const promenade=[[-26.5,7.1],[-23.7,-.2],[-19.7,-6.3],[-16,-10.9],
  [-9.2,-16.6],[-3.1,-20.2],[1,-22.2],[8.4,-26.7]]
const lines=[promenade,[[-26.5,5.9],[-21.1,5.9]],...fieldEdge]
function distance2(x,z,line){
  let best=Infinity
  for(let i=1;i<line.length;i++){
    const [u,v]=line[i-1],dx=line[i][0]-u,dz=line[i][1]-v
    const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
    best=Math.min(best,(x-u-t*dx)**2+(z-v-t*dz)**2)
  }
  return best
}
export function apply(data,frame,key,i,j){
  if(i!==2624||j!==5721)return
  const [cx,cz]=frame.position(47.6157,-122.3395),k=frame.span/1648.9
  const parts=[...data.cells.values()]
  const houses=parts.flatMap(p=>p.houses)
  const hall=houses.find(h=>h.campusArt?.id==='amazon-spheres')
  const door=hall?.campusArt.door
  if(door?.id!=='amazon-spheres-plaza'||Math.hypot(door.x-cx+20.8*k,door.z-cz-5.9*k)>.12*k)return
  // Leave existing footprints alone even where the approximate route
  // buffer grazes an arc. Preselect only rings touching this short walk.
  const nearby=[]
  for(const h of houses){
    const ring=h.rim?.[0]
    if(!ring?.length)continue
    const pts=ring.map(([u,v])=>[(u-cx)/k,(v-cz)/k])
    if(pts.every(([a])=>a< -30)||pts.every(([a])=>a>12)||
       pts.every(([,b])=>b< -30)||pts.every(([,b])=>b>11))continue
    nearby.push(pts)
  }
  function occupied(u,v){
    return nearby.some(r=>{
      let hit=false
      for(let n=0,j=r.length-1;n<r.length;j=n++){
        const [a,b]=r[n],[c,d]=r[j]
        if((b>v)!==(d>v)&&u<a+(c-a)*(v-b)/(d-b))hit=!hit
      }
      return hit
    })
  }
  const x=cx-9*k,z=cz-18*k,owner=data.cells.get(key(x,z))
  if(!owner||owner.sites.some(s=>s.type==='playfield-walkway'))return
  // Block inferred vegetation on the promenade and existing ramp, including
  // during photo/plant refresh. Keep mapped trees and other owners' checks.
  function clear([a,b,habitat]){
    const u=(a-cx)/k,v=(b-cz)/k
    if(habitat==='mapped'||u< -29||u>11||v< -29||v>10)return true
    return occupied(u,v)||lines.every((line,n)=>distance2(u,v,line)>(n===0?1.6:n===1?2.1:1.05)**2)
  }
  for(const [cell,p] of data.cells){
    const [a,b]=cell.split(',').map(Number)
    if(a*128>cx+11*k||(a+1)*128<cx-29*k||b*128>cz+10*k||(b+1)*128<cz-29*k)continue
    ;(p.artTreeChecks??=[]).push(clear)
  }
  // Same district site drawing callback as street furnishings. No art ID.
  // Leave the stair break open. Folded blades are soft planting, not rails.
  owner.sites.push({kind:'monument',type:'playfield-walkway',x,z,draw})
  function draw(site,ground,{tri}){
    const palette=[0x426040,0x78954a,0x557337,0x638740,0x899d52,0x385939]
    let seed=1907
    const rand=()=>((seed=seed*16807%2147483647)/2147483647)
    for(const bed of fieldEdge)for(let m=1;m<bed.length;m++){
      const [ax,az]=bed[m-1],dx=bed[m][0]-ax,dz=bed[m][1]-az
      const len=Math.hypot(dx,dz),count=Math.ceil(len/.32)
      for(let n=0;n<count;n++){
        const t=(n+.5)/count,drift=(rand()-.5)*.24/len
        const X=cx+k*(ax+dx*t-dz*drift),Z=cz+k*(az+dz*t+dx*drift)
        if(occupied((X-cx)/k,(Z-cz)/k))continue
        const Y=ground(X,Z),h=(.3+rand()*.21)*k
        if(!Number.isFinite(Y))continue
        for(let p=0;p<11;p++){
          const a=2.4*p+rand()*.36,c=Math.cos(a),s=Math.sin(a)
          const l=(.13+rand()*.22)*k,w=(.026+rand()*.04)*k
          const root=[X,Y-.035,Z],tip=[X+c*l,Y+h*(.52+rand()*.53),Z+s*l]
          const mid=[X+c*l*.45,Y+h*.66,Z+s*l*.45]
          for(const side of [-1,1]){
            const edge=[mid[0]-side*s*w,mid[1]-.055*k,mid[2]+side*c*w]
            const tint=palette[(p+n+(side>0?1:0))%palette.length]
            tri(root,edge,mid,tint);tri(mid,edge,tip,tint)
            tri(root,mid,edge,tint);tri(mid,tip,edge,tint)
          }
        }
      }
    }
  }
}
