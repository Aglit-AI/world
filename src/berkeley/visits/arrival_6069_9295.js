// Praça da Sé, São Paulo. OSM contributors via OpenFreeMap 20261227_080001_pt,
// z14/6069/9295, extent 4096. Paved footways (approach way 367388691)
// and the two pond outlines facing the walk. T3 inferred joints and profiles.
// Leave Jacaranda's art, the pond surfaces and the path contacts in place.
const walks=[
  [[2771,1272],[2724,1377]],
  [[2738,1384],[2696,1478]]
]
const margins=[
  [[2686,1290],[2681,1288],[2668,1318],[2670,1319],[2643,1378],[2650,1381]],
  [[2764,1402],[2782,1363],[2771,1359],[2778,1344],[2772,1341],[2783,1315],
   [2800,1323],[2803,1316],[2852,1338],[2849,1345],[2860,1350]]
]

export function apply(data,frame,key,i,j){
  if(i!==6069||j!==9295)return
  const unit=frame.span/4096
  const world=([u,v])=>[(i-frame.ox)*frame.span+u*unit,(j-frame.oz)*frame.span+v*unit]
  const art=[frame.position(-23.550307,-46.6332494),frame.position(-23.5508437,-46.6329208)]
  const groups=new Map()
  function run([x,z],[u,v],pool){
    const length=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x)
    const c=(u-x)/length,s=(v-z)/length
    const count=Math.ceil(length/(pool?1.55:2.1)),pitch=length/count
    for(let n=0;n<count;n++){
      const a=(n+.5)*pitch
      const X=x+a*c,Z=z+a*s
      if(art.some(([ax,az])=>Math.hypot(ax-X,az-Z)<5))continue
      const k=key(X,Z)
      if(!groups.has(k))groups.set(k,[])
      groups.get(k).push({X,Z,c,s,yaw,pitch,pool,n})
    }
  }
  for(const line of [...walks,...margins]){
    for(let n=1;n<line.length;n++)run(world(line[n-1]),world(line[n]),margins.includes(line))
  }
  for(const [k,blocks] of groups){
    const id='se-abertura-paving-'+k
    const cell=data.cells.get(k)
    if(!cell?.sites||cell.sites.some(site=>site.id===id))continue
    const {X:x,Z:z}=blocks[Math.floor(blocks.length/2)]
    cell.sites.push({id,kind:'monument',x,z,draw(site,ground,{box}){
      for(const {X,Z,c,s,yaw,pitch,pool,n} of blocks){
        function stone(offset,y,h,d,colour,gap){
          const px=X-s*offset,pz=Z+c*offset,base=ground(px,pz)
          if(Number.isFinite(base))box(px,base+y,pz,pitch-gap,h,d,yaw,colour)
        }
        if(pool){
          // Recessed dark riser, overhanging dressed cap and narrow drip edge.
          stone(0,.018,.19,.32,'#655e55',0)
          stone(0,.139,.062,.45,n%3?'#c4baa7':'#b9af9c',.016)
          stone(0,.099,.018,.39,'#494943',.01)
        }else{
          // Paired stone borders leave the existing paved centre open.
          for(const side of [-1,1]){
            stone(side*.91,-.014,.086,.23,n%2?'#bdb6a8':'#c8c1b2',.018)
            stone(side*.76,-.012,.074,.065,'#494d49',.012)
          }
        }
      }
    }})
  }
}
