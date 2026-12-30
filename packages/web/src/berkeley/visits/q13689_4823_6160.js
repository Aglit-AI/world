// The Battery (Q13689), east approach to Castle Clinton. See area-3.md.
// The two park-side paving wings meet the existing 4.4 m gate strip.
// Width, slab pitch and joints are photo estimates, not a surveyed level.
const axis=Math.sqrt(5),half=2.2,edge=5.5,run=4
const wStep=.55,dStep=.5,cols=6,rows=8

export function apply(data,frame,key,i,j){
  if(i!==4823||j!==6160)return
  const [x,z]=frame.position(40.7035587,-74.0165296)
  // The fort visit runs first in the tile index. No independent copy of
  // the monument, and no pavement on a default or displaced footprint.
  for(const cell of data.cells.values())for(const host of cell.houses){
    const art=host.campusArt
    if(art?.id!=='q1049423-castle-clinton'||art.batteryApron||
       !art.door||Math.hypot(x-art.door.x,z-art.door.z)>.08||
       !art.walkAt||!art.interior||!art.drawElevation)continue
    host.campusArt=approach(art,x,z)
    return
  }
}

function approach(art,x,z){
  const at=(w,d)=>[x+(w+2*d)/axis,z+(2*w-d)/axis]
  let wings
  function sample(ground,side){
    const grid=[]
    for(let k=0;k<=rows;k++){
      const d=k*dStep
      const [a,b]=at(side*half,d)
      const delta=(art.walkAt(a,b)??ground(a,b))-ground(a,b)
      for(let n=0;n<=cols;n++){
        const [px,pz]=at(side*(half+n*wStep),d)
        // Carry the existing gate strip's crossfall to the next joint.
        // Taper to native ground before the existing outer lamp posts.
        const t=Math.min(1,n/4)
        const y=ground(px,pz)
        const lift=side<0&&k===0&&n>=3?0:delta*(1-t*t*(3-2*t))
        grid.push([px,y+lift,pz])
      }
    }
    return grid
  }
  function height(grid,w,d){
    const u=(w-half)/wStep,v=d/dStep
    const n=Math.min(cols-1,Math.floor(u)),k=Math.min(rows-1,Math.floor(v))
    const s=u-n,t=v-k,index=k*(cols+1)+n
    const a=grid[index][1],b=grid[index+1][1]
    const c=grid[index+cols+2][1],e=grid[index+cols+1][1]
    return s>=t?a+(b-a)*s+(c-b)*t:a+(e-a)*t+(c-e)*s
  }
  return {...art,batteryApron:true,
    interior(host,ctx){
      art.interior(host,ctx)
      wings=[sample(ctx.ground,-1),sample(ctx.ground,1)]
    },
    walkAt(px,pz){
      const dx=px-x,dz=pz-z,d=(2*dx-dz)/axis,w=(dx+2*dz)/axis
      if(!wings||d<0||d>run||Math.abs(w)<=half||Math.abs(w)>=edge)
        return art.walkAt(px,pz)
      return height(wings[w<0?0:1],Math.abs(w),d)
    },
    drawElevation(host,ctx){
      const drawn=art.drawElevation(host,ctx)
      if(!drawn||ctx.i||!wings)return drawn
      drawWings(ctx,wings)
      return drawn
    }
  }
}

// One shared mineral finish. A 1.10 × 1 m repeat includes the narrow
// recessed joints. Use the same diagonal and 12 mm skin as the gate.
function drawWings({T,parent},wings){
  const positions=[],uv=[],indices=[]
  for(const [side,grid] of wings.entries()){
    const start=positions.length/3
    for(let k=0;k<=rows;k++)for(let n=0;n<=cols;n++){
      const p=k*(cols+1)+n,[x,y,z]=grid[p]
      positions.push(x,y+.012,z)
      uv.push(n/2,k/2)
      if(n===cols||k===rows)continue
      const a=start+p,b=a+1,c=b+cols+1,d=c-1
      if(side)indices.push(a,b,c,a,c,d)
      else indices.push(a,c,b,a,d,c)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const pixels=new Uint8Array(128*128*4)
  let seed=13689
  for(let p=0;p<128*128;p++){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    const u=p%128,v=p>>7
    const grain=(seed>>>27)-16+3*Math.sin((u+v)*Math.PI/32)
    const tone=(!u||!v?-57:u===1||v===1?9:0)+grain
    pixels.set([196+tone,179+tone,162+tone,255],4*p)
  }
  const map=new T.DataTexture(pixels,128,128)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  const mat=new T.MeshStandardMaterial({map,roughness:.94})
  mat.addEventListener('dispose',()=>map.dispose())
  const mesh=new T.Mesh(geo,mat)
  mesh.name='The Battery · gate plaza paving'
  mesh.receiveShadow=true
  mesh.userData={id:'q13689-battery-east-apron',estimated:true,lightSource:false}
  parent.add(mesh)
}
