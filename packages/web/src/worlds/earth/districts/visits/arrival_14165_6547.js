// Symbol Road, Ube. World OpenFreeMap / OSM pedestrian square, checked 2026-12-30.
// Tier 3 inferred paving detail. Follow the outer lip around the southeast
// viewing apron, clear of the grass bed, sculpture plinth and footway centre.
const id = 'ube-symbol-road-apron'
const lip = [[302,2064-17*8/65],[319,2064],[329,2064],[336,2061],
  [343,2056],[346,2047],[344,2035]]

export function apply(data,frame,key,i,j){
  if(i!==14165 || j!==6547 || !(frame.span>0))return
  const point=([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]
  const [x,z]=point([339,2058])
  const cell=data.cells.get(key(x,z))
  if(!cell || cell.sites.some(s=>s.id===id))return
  const edge=lip.map(point)
  const anchors=[point([254,2056]),...edge.slice(1)]
  if(!cell.sites.some(({plaza:p})=>p?.atGrade && p.paths.length===1 &&
    anchors.every(([a,b])=>p.paths[0].some(([u,v])=>Math.hypot(a-u,b-v)<.002))))return

  // Parallel inset courses share the same bisector at each corner.
  const normals=edge.slice(1).map(([a,b],n)=>{
    const dx=a-edge[n][0],dz=b-edge[n][1],length=Math.hypot(dx,dz)
    return [dz/length,-dx/length,length]
  })
  const inset=edge.map(([a,b],n)=>{
    const [u,v]=normals[n-1]??normals[0]
    const [s,t]=normals[n]??normals.at(-1)
    const d=1+u*s+v*t
    return w=>[a+w*(u+s)/d,b+w*(v+t)/d]
  })

  cell.sites.push({id,x,z,kind:'monument',draw(site,ground,{quad}){
    // Long perimeter stones, narrow inlay and staggered walking slabs.
    const bands=[.06,.25,.33,.72,1.11,1.5]
    normals.forEach(([,,length],n)=>{
      const rows=Math.round(length/.52)
      function at(r,w){
        const [a,b]=inset[n](w),[c,d]=inset[n+1](w)
        const X=a+(c-a)*r/rows,Z=b+(d-b)*r/rows
        return [X,ground(X,Z)+.024,Z]
      }
      for(let k=0;k<bands.length-1;k++){
        const outer=bands[k]+.006,inner=bands[k+1]-.006
        const stride=k===0?2:1
        for(let r=k===3?-.5:0;r<rows;r+=stride){
          const start=Math.max(0,r)+.012,end=Math.min(rows,r+stride)-.012
          const stone=k===0?'#736e68':k===1?'#b59067':
            ['#c4bbac','#bdb5a9','#ccc3b4'][(Math.floor(r)+k+n)%3]
          quad(at(start,outer),at(end,outer),at(end,inner),at(start,inner),stone)
        }
      }
    })
  }})
}
