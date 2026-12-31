// Tallinnanaukio south walk, OpenFreeMap 20261227 / OSM contributors.
// T3 inferred joint layout. Stop before the authored Itis threshold.
// Keep Kuru, playground, plaza grade and walking contacts untouched.
const id="tallinnanaukio-south-walk"
export function apply(data,frame,key,i,j){
  if(i!==9333||j!==4738)return
  const k=frame.span/4096
  const xy=([a,b])=>[(i-frame.ox)*frame.span+a*k,(j-frame.oz)*frame.span+b*k]
  const [x,z]=xy([1760,2713])
  const cell=data.cells.get(key(x,z))
  if(!cell||cell.sites.some(s=>s.id===id))return
  // Require the original at-grade square, including its two south corners.
  const corners=[[1863,2673],[1436,2909]].map(xy)
  if(!cell.sites.some(({plaza:p})=>p?.atGrade&&p.paths.length===2&&
    corners.every(([a,b])=>p.paths[0].some(([u,v])=>Math.hypot(u-a,v-b)<.001))))return
  const route=[[1640,2777],[1814,2684],[1834,2652],[1840,2648]].map(xy)
  const axes=route.slice(1).map(([a,b],n)=>{
    const dx=a-route[n][0],dz=b-route[n][1],l=Math.hypot(dx,dz)
    return {l,nx:dz/l,nz:-dx/l}
  })
  // Shared mitres keep both edging courses continuous around the dogleg.
  const edges=route.map(([a,b],n)=>{
    const u=axes[n-1]??axes[0],v=axes[n]??u
    const d=1+u.nx*v.nx+u.nz*v.nz
    return w=>[a+w*(u.nx+v.nx)/d,b+w*(u.nz+v.nz)/d]
  })
  cell.sites.push({id,x,z,kind:"monument",draw(site,ground,{quad}){
    const widths=[-1.65,-1.43,-.72,0,.72,1.43,1.65]
    axes.forEach(({l},n)=>{
      const rows=Math.round(l/.62)
      const at=(r,w)=>{
        const [a,b]=edges[n](w),[u,v]=edges[n+1](w)
        const X=a+(u-a)*r/rows,Z=b+(v-b)*r/rows
        return [X,ground(X,Z)+.024,Z]
      }
      for(let c=0;c<6;c++){
        const border=c===0||c===5
        const left=widths[c]+.009,right=widths[c+1]-.009
        const step=border?2:1
        for(let r=border?0:-(c%2)*.5;r<rows;r+=step){
          const a=Math.max(0,r)+.014,b=Math.min(rows,r+step)-.014
          const stone=border?"#887f76":(Math.floor(r)+c)%3?"#c6bcb0":"#bcb3aa"
          quad(at(a,left),at(b,left),at(b,right),at(a,right),stone)
        }
      }
    })
  }})
}
