// Gran Nivelación, Chichén Itzá. Surface and vegetation only.
// © OpenStreetMap contributors https://www.openstreetmap.org/copyright
// Footways, three grassland polygons, western strip of scree and tree line
// around 1582892979. World Imagery, z18 tiles 66578–9 / 115672–3,
// and https://commons.wikimedia.org/wiki/File:Templo_de_los_Guerreros.jpg
// Reading the worn limestone soil, clipped lawns and the isolated crowns.
// These are canopy centres, not a species or trunk survey.
import {pave} from '../pavement.js'

// Northwest paths to the south end of the Great Ball Court.
const walks=[[103150022,[[-43.7,-133.2],[-52.5,-148.5],[-59.6,-133.5],[-56.6,-117.9],[-59.5,-104.2],[-72.2,-104.7],[-84.4,-109.4],[-88.2,-118],[-93.1,-120.7],[-104.2,-122.6],[-117.2,-121.3],[-125,-116.3],[-128.4,-111],[-135.9,-94.5],[-140.3,-75.5],[-140.2,-74.3]]],[566388206,[[-140.2,-74.3],[-121.6,-48.7],[-94.2,-30.3],[-57.5,-19.5]]],[949472520,[[31.1,-133.6],[16.5,-133.6],[10.6,-133.5],[-43.7,-133.2]]],[949472522,[[-43.7,-133.2],[-56.6,-117.9]]],[113563515,[[61.2,-104.8],[71.3,-86.2],[84.4,-72.3],[97.1,-58.8],[128.0,-54.1]]],[161293696,[[5.4,-99.9],[18.8,-91.2],[24.0,-81.4],[25.3,-73.0],[24.9,-61.9],[21.1,-54.1],[13.8,-37.7]]],[161293703,[[61.2,-104.8],[51.7,-93.3],[48.0,-88.3],[41.1,-78.9],[24.9,-61.9]]],[236708429,[[109.6,-10.6],[58.1,-35.9],[21.1,-54.1]]],[236708432,[[-42.5,-69.1],[18.8,-91.2]]],[399566089,[[58.1,-35.9],[27.0,46.7]]],[566388207,[[84.4,-72.3],[140.4,-78.3],[128.0,-54.1],[109.6,-10.6],[88.2,45.2]]],[651206991,[[127.0,59.1],[117.5,55.1],[113.5,54.6],[108.0,53.7],[97.3,48.5],[91.8,46.7],[88.2,45.2],[40.7,45.1],[27.0,46.7],[-13.1,52.6],[-31.5,48.2],[-61.3,41.2],[-71.7,25.8],[-57.5,-19.6]]],[949472524,[[-59.5,-104.3],[-50.8,-97.5],[5.4,-99.9],[28.5,-97.7],[48.0,-88.3]]],[949472525,[[-57.5,-19.6],[-51.3,-38.3],[-25.4,-52.7],[21.1,-54.1]]]]
const lawns=[[949472517,[[-55.0,-12.0],[-51.8,-14.1],[-48.3,-15.0],[-44.6,-14.4],[-41.2,-12.7],[-40.6,-9.1],[-52.7,19.1],[5.7,41.9],[6.6,45.4],[-15.2,46.8],[-55.2,36.6],[-65.5,21.9],[-55.0,-12.0]]],[949472518,[[32.8,-91.2],[29.6,-89.1],[29.5,-78.0],[27.4,-59.1],[24.3,-47.8],[24.2,-44.0],[27.1,-41.6],[38.1,-39.3],[45.0,-36.1],[48.5,-29.5],[49.0,-25.7],[48.6,-22.0],[23.9,40.1],[25.4,43.8],[68.4,38.8],[85.6,-0.7],[90.2,-6.6],[96.2,-11.5],[102.1,-21.7],[102.9,-33.4],[106.3,-40.3],[111.3,-45.8],[112.3,-49.6],[112.4,-53.5],[111.3,-57.2],[87.8,-73.6],[82.1,-68.9],[78.6,-67.3],[74.6,-67.9],[71.4,-70.4],[67.9,-77.3],[60.2,-75.0],[56.6,-77.0],[51.1,-82.6],[40.8,-90.0],[32.8,-91.2]]],[949472519,[[-93.7,-116.7],[-101.3,-118.3],[-108.8,-118.3],[-120.0,-116.2],[-123.2,-113.9],[-136.2,-83.1],[-133.7,-72.1],[-129.1,-61.6],[-118.9,-50.7],[-106.0,-42.8],[-87.4,-37.3],[-76.1,-37.2],[-60.9,-40.7],[-53.2,-43.7],[-39.4,-50.7],[-24.9,-56.5],[-13.7,-57.0],[-2.2,-55.5],[1.2,-56.5],[4.3,-58.7],[13.5,-75.3],[14.2,-79.2],[14.2,-86.8],[13.1,-90.4],[11.0,-93.6],[7.8,-95.7],[-51.4,-91.8],[-55.9,-94.0],[-58.2,-97.2],[-64.8,-101.4],[-68.4,-102.5],[-80.3,-103.1],[-83.5,-105.1],[-91.5,-115.0],[-93.7,-116.7]]]]
const scree=[[58.0,-18.9],[60.4,-18.1],[58.6,-13.1],[61.0,-12.2],[59.6,-8.4],[57.3,-9.3],[51.8,6.0],[54.2,6.8],[52.5,11.6],[50.1,10.8],[47.8,17.2],[45.4,16.4],[58.0,-18.9]]
const crowns=[
  [64,-68],[76,-62],[92,-56],[106,-59],[116,-57],[131,-64],
  [136,-78],[145,-85],[156,-89],[165,-77],[176,-66],[174,-54],
  [184,-35],[192,-21],[187,-6],[174,21],[189,30],[166,35],
  [147,42],[129,44],[100,32],[88,18],[90,7],[71,42],
  [52,47],[29,47],[12,54],[-2,45],[-13,54],[-37,51],[-45,43],
  [-67,30],[-76,18],[-77,-1],[-81,-16],[-69,-32]
]
function contains(points,x,z){
  let result=false
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [a,b]=points[i],[u,v]=points[j]
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))result=!result
  }
  return result
}
export function apply(data,frame,key,i,j){
  if(i!==4161||j!==7229||!data.mask)return
  const [X,Z]=frame.position(20.6829916,-88.5686418),k=frame.span/2288.33886
  const [U,V]=frame.position(20.683138675,-88.567112675)
  const cells=[...data.cells.values()]
  if(cells.some(c=>c.sites.some(t=>t.id==='itzaground')))return
  const home=cells.find(c=>c.houses.some(h=>h.rim?.[0]?.some(([x,z])=>
    Math.hypot(x-U+25.45*k,z-V-11.04*k)<.75)))
  if(!home)return
  const part=(x,z)=>data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))
  const mx=(U-X)/k,mz=(V-Z)/k
  const ca=Math.cos(.421),sa=Math.sin(.421)
  function stone(x,z){
    const e=Math.abs(x*ca+z*sa),n=Math.abs(z*ca-x*sa)
    if(Math.max(e,n)<29||Math.min(e,n)<5.7&&Math.max(e,n)<38)return true
    const u=(x-mx)*.935+(z-mz)*.354,v=(z-mz)*.935-(x-mx)*.354
    return Math.abs(u)<20.6&&Math.abs(v)<19.8||
      u> -38.4&&u< -19&&Math.abs(v)<5.5||
      u>=-36.8&&u<=-23.6&&v>=-26.4&&v<=26||
      u>=-24.4&&u<40&&v>=25.6&&v<41.9||
      u> -29.6&&u< -9&&v> -55.2&&v< -30.1||
      u> -36&&u< -28&&Math.abs(v+42.65)<4.6||
      u> -42.7&&u< -15&&v> -87.1&&v< -54.2
  }
  const index=new Map(),groups=new Map()
  const bucket=(x,z)=>Math.floor(x/8)*256+Math.floor(z/8)
  for(const [,p] of walks)for(let n=1;n<p.length;n++){
    const [x,z]=p[n-1],[a,b]=p[n],l=Math.hypot(a-x,b-z)
    if(l<.1)continue
    const dx=(a-x)/l,dz=(b-z)/l,count=Math.ceil(l/8)
    for(let m=0;m<count;m++){
      const u=x+dx*l*m/count,v=z+dz*l*m/count,L=l/count
      const midX=u+dx*L/2,midZ=v+dz*L/2
      if(stone(midX,midZ))continue
      const line=[u,v,dx,dz,L]
      const cell=part(X+k*midX,Z+k*midZ)||home
      if(!groups.has(cell))groups.set(cell,[])
      groups.get(cell).push(line)
      for(let t=-8;t<=8;t+=8)for(let q=-8;q<=8;q+=8){
        const ix=bucket(midX+t,midZ+q)
        if(!index.has(ix))index.set(ix,[])
        index.get(ix).push(line)
      }
    }
  }
  function path(x,z,r){
    if(Math.hypot(x+52.5,z+148.5)<r)return true
    return index.get(bucket(x,z))?.some(([u,v,c,s,l])=>{
      const dx=x-u,dz=z-v,t=dx*c+dz*s
      return t>=-.19&&t<=l+.19&&Math.abs(dx*s-dz*c)<r
    })
  }
  const mask=data.mask,prior=mask.paving
  mask.paving=(a,b,...args)=>{
    const x=(a-X)/k,z=(b-Z)/k
    return x> -145&&x<220&&z> -153&&z<103&&
      (stone(x,z)||path(x,z,1.38)||x>44&&x<62&&z> -20&&z<19&&contains(scree,x,z))||
      prior?.(a,b,...args)
  }
  // Native clipped turf surface. Keep woodland, water and hardscape classes
  // outside the marked lawns. The warm central clearing is worn limestone soil.
  const {grid,size}=mask,spacing=frame.span/size/k
  const x0=((i-frame.ox)*frame.span-X)/k,z0=((j-frame.oz)*frame.span-Z)/k
  for(let col=Math.max(0,Math.floor((-145-x0)/spacing));col<size;col++){
    const x=x0+(col+.5)*spacing
    if(x>205)break
    for(let row=Math.max(0,Math.floor((-153-z0)/spacing));row<size;row++){
      const z=z0+(row+.5)*spacing,idx=row*size+col
      if(z>85)break
      if(grid[idx]===9||grid[idx]===13)continue
      if(stone(x,z)||path(x,z,1.5))grid[idx]=11
      else if(lawns.some(([,p])=>contains(p,x,z)))grid[idx]=12
      else if(x*x+z*z<47*47&&grid[idx]!==4)grid[idx]=12
    }
  }
  // Late synthesised canopy has to observe the same clearances. Preserve all
  // surveyed and named planting records, including those from other artwork.
  function keep([a,b,kind,meta]){
    if(kind==='mapped'||meta?.name||meta?.id)return true
    const x=(a-X)/k,z=(b-Z)/k
    if(x< -145||x>212||z< -153||z>95)return true
    return !stone(x,z)&&!path(x,z,2.1)&&!lawns.some(([,p])=>contains(p,x,z))&&
      x*x+z*z>44*44
  }
  const taken=[]
  for(const cell of cells){
    cell.trees=cell.trees.filter(keep)
    taken.push(...cell.trees)
    ;(cell.artTreeChecks??=[]).push(keep)
  }
  for(const [x,z] of crowns){
    const a=X+k*x,b=Z+k*z,cell=part(a,b)
    if(!cell||stone(x,z)||path(x,z,3)||taken.some(([p,q])=>(p-a)**2+(q-b)**2<22))continue
    const row=[a,b,'wood',{id:'itza-canopy-'+x+'-'+z}]
    cell.trees.push(row);taken.push(row)
  }
  let no=0
  for(const [cell,lines] of groups){
    const [a,b]=lines[0]
    const id=no?'itzaground-'+no:'itzaground'
    no++
    cell.sites.push({id,x:X+k*a,z:Z+k*b,kind:'monument',draw(site,ground,{tri}){
      for(const [u,v,c,s,l] of lines){
        function strip(from,to,w,d,h,color){
          function pt(t,r){
            const a=X+k*(u+t*c-r*s),b=Z+k*(v+t*s+r*c)
            return [a,ground(a,b)+h,b]
          }
          pave([pt(from,w),pt(from,d),pt(to,d),pt(to,w)],h,color,ground,tri)
        }
        const h=.097+.003*Math.sin(u*.45+v*.81),width=1.14+.08*Math.sin(u+v)
        // Round the outer bend of way 103150022 between the two
        // extended strip ends. Their shared intersection anchors the fan.
        if(u===-52.5&&v===-148.5){
          const [x,z]=walks[0][1][0],len=Math.hypot(x-u,z-v)
          const a=(x-u)/len,b=(z-v)/len
          const t=-.12/(1+a*c+b*s)
          function point(dx,dz){
            const px=X+k*(u+dx),pz=Z+k*(v+dz)
            return [px,ground(px,pz)+h,pz]
          }
          const pivot=point(t*(a+c),t*(b+s))
          const radius=1.14,offset=Math.asin(.12/radius)
          const start=Math.atan2(-a,b)-offset,end=Math.atan2(c,-s)+offset
          function arc(i){
            const theta=start+(end-start)*i/6
            return point(radius*Math.cos(theta),radius*Math.sin(theta))
          }
          for(let i=0;i<6;i+=2)
            pave([pivot,arc(i),arc(i+1),arc(i+2)],h,'#cdb994',ground,tri)
        }
        strip(-.12,l+.12,-width,width,h,'#cdb994')
        for(const side of [-1,1]){
          const r=side*width
          strip(0,l,r-.12,r+.12,h+.004,'#b9a884')
          for(let t=.25;t<l-.25;t+=1.28){
            const a=r+.13*Math.sin(u+t+side)
            strip(t,t+.17,a-.056,a+.056,h+.011,'#d8c9aa')
          }
        }
      }
    }})
  }
}
