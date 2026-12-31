// Spectrum Center. OpenFreeMap 20261220_080001_pt, 14/2833/6564.
// Information terminals and paved walks in tile units. T3 cases use the
// dark metalwork and warm stone of the adjacent SunWheel plaza.
const directories = [
  [1772,326,23,-17],
  [1828,258,53,86],
  [1785,157,20,8]
]
const walks = [
  [[1744,362],[1732,367],[1719,364],[1714,360],[1710,354],[1709,341],
   [1716,329],[1723,325],[1730,324],[1744,329],[1748,335],[1751,342],[1751,349],[1744,362]],
  [[1748,335],[1766,326],[1789,309],[1818,293],[1846,274]],
  [[1835,259],[1782,173]],
  [[1778,166],[1798,174]],
  [[1835,259],[1863,240]]
]

function draw({x,z,yaw,u,v},ground,{box,quad}){
  const base=ground(x,z), c=Math.cos(yaw), s=Math.sin(yaw)
  const point=(a,h,b)=>[x+a*c+b*s,base+h,z-a*s+b*c]
  const part=(a,h,b,w,height,d,color)=>box(...point(a,h,b),w,height,d,yaw,color)
  const metal='#345055', bronze='#ba8953', stone='#d3b18a'
  part(0,.07,0,.98,.18,.46,stone)
  part(0,.19,0,.88,.06,.36,bronze)
  part(0,.37,0,.64,.30,.21,metal)
  part(0,1.33,0,.86,1.62,.22,metal)
  for(const side of [-1,1]){
    part(side*.444,1.32,0,.035,1.68,.26,bronze)
    part(side*.43,2.17,0,.056,.10,.37,metal)
  }
  part(0,2.23,0,1,.045,.49,bronze)
  // North-up pedestrian diagrams on both faces. Mark this terminal
  // and the fountain inside the circular walk without adding HUD labels.
  for(const side of [-1,1]){
    part(0,1.34,.114*side,.74,1.35,.016,'#f4e7cb')
    part(0,1.96,.128*side,.74,.11,.012,'#297578')
    const map=(a,b)=>[(a-1786)*.004,1.28+(261-b)*.004]
    for(const path of walks)for(let i=1;i<path.length;i++){
      const [a,b]=map(...path[i-1]), [p,q]=map(...path[i])
      const scale=.007/Math.hypot(p-a,q-b), dx=(b-q)*scale, dy=(p-a)*scale
      const at=(m,n,k)=>point(side*(m+k*dx),n+k*dy,side*.126)
      quad(at(a,b,-1),at(p,q,-1),at(p,q,1),at(a,b,1),metal)
    }
    for(const [a,b,color] of [[1730,347,'#368da1'],[u,v,'#bc492d']]){
      const [m,n]=map(a,b)
      part(m*side,n,.131*side,.048,.048,.008,color)
    }
  }
}

export function apply(data,frame,key,i,j){
  if(i!==2833||j!==6564)return
  const unit=frame.span/4096
  for(const [u,v,dx,dz] of directories){
    const x=(i-frame.ox)*frame.span+u*unit, z=(j-frame.oz)*frame.span+v*unit
    const id='q6074378-terminal-'+u, yaw=-Math.atan2(dz,dx)
    const k=key(x,z)
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],trees:[],rails:[],sites:[]})
    const {sites}=data.cells.get(k)
    if(sites.some(site=>site.id===id||Math.hypot(site.x-x,site.z-z)<1.5))continue
    const ring=[[-.49,-.23],[.49,-.23],[.49,.23],[-.49,.23]].map(([a,b])=>
      [x+a*Math.cos(yaw)+b*Math.sin(yaw),z-a*Math.sin(yaw)+b*Math.cos(yaw)])
    sites.push({id,x,z,u,v,yaw,ring,kind:'monument',detailTier:3,authored:true,protected:true,draw})
  }
}
