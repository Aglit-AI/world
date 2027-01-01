// Pasadena City Hall, Garfield Avenue walk. OpenFreeMap 20261227_080001_pt,
// OSM z14/2815/6536: three footway arms meet at 534,3191.
// Tier 3 inferred paving courses. Keep the west stairs in pasacity untouched.
const id="pasadena-garfield-walk"
export function apply(data,frame,key,i,j){
  if(i!==2815||j!==6536||!(frame.span>0))return
  const unit=frame.span/4096
  const x=(i-frame.ox)*frame.span+534*unit,z=(j-frame.oz)*frame.span+3191*unit
  const cell=data.cells.get(key(x,z))
  if(!cell||cell.sites.some(s=>s.id===id))return
  // Match the actual at-grade ends of the split street segments.
  const arms=[[1,-19],[2,22],[72,0]]
  const match=arms.map(([a,b])=>{
    const length=Math.hypot(a,b),c=a/length,s=b/length
    const found=data.cells.get(key(x+c,z+s))?.roads.some(seg=>{
      const [u,v,dx,dz]=seg
      if(seg.road?.kind!=="footway"||seg.road.drivable||seg[7])return false
      for(const sign of [-1,1]){
        if(Math.hypot(u-x-sign*dx/2,v-z-sign*dz/2)<.01 &&
           sign*(dx*c+dz*s)>.999*Math.hypot(dx,dz))return true
      }
      return false
    })
    return found&&[c,s,b===0?17*unit-4.35:length*unit]
  })
  if(!match.every(Boolean)||match[2][2]<2)return
  cell.sites.push({id,x,z,kind:"monument",authored:true,protected:true,detailTier:3,
    draw(site,ground,{quad}){
      const point=(a,b)=>[x+a,ground(x+a,z+b)+.044,z+b]
      const stones=["#d6c7b1","#cebea8","#d9cbb8","#c9baa7"]
      // Square turning pad with a continuous border, then paired edge courses.
      function slab(c,s,a,b,l,r,color){
        const at=(u,v)=>point(c*u-s*v,s*u+c*v)
        quad(at(a,l),at(a,r),at(b,r),at(b,l),color)
      }
      for(let i=0;i<5;i++)for(let j=0;j<5;j++){
        const a=i*.44-1.1,b=j*.44-1.1
        slab(1,0,a+.006,a+.434,b+.006,b+.434,
          i===0||j===0||i===4||j===4?"#ae9275":stones[(i+2*j)%4])
      }
      for(const [c,s,end] of match){
        const start=1.22,count=Math.ceil((end-start)/.82),pitch=(end-start)/count
        for(let n=0;n<count;n++){
          const a=start+n*pitch,b=a+pitch
          for(const side of [-1,1]){
            const mid=side*.94
            slab(c,s,a+.006,b-.006,mid-.14,mid+.14,"#ae9275")
            const center=side*.4
            slab(c,s,a+.008,b-.008,center-.392,center+.392,stones[(n+(side+1))%4])
          }
        }
      }
    }
  })
}
