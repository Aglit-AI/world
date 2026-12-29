// Andrew Brodhead, Stanford 2021, aerial 0040 and details 2790, 2839,
// 7281. https://alicjakwade.com/works/pars-pro-toto
// Use the same twelve fitted points for the street, Journal and inspection.
// Folds and inclusions are original procedural approximations of the stone.
import {round} from '../climb/solids.js'
import {disks} from './stanfordquadArt.js'

// Main mass, second mineral, pale veins, dark seams, inclination, fold depth.
const rock=[
  ['#929c9d','#c9ccca','#eceae0','#515e68',.62,.38],
  ['#e2ac86','#edc7a6','#f9dfc3','#c18c70',-.34,.09],
  ['#849a9f','#aac0bd','#c5ceca','#687b81',.37,.12],
  ['#81928e','#b3b5a6','#e7ddd1','#59615e',1.17,.37],
  ['#854941','#91584d','#b3765a','#6f3830',-.63,.17],
  ['#627e71','#869989','#d8d1b9','#40594f',-.11,.54],
  ['#6b7778','#899493','#d9d6c9','#445258',1.03,.16],
  ['#b78a63','#dfb593','#f3dfbd','#ad835d',-.61,.11],
  ['#bf7862','#e6a877','#f0ca98','#895555',.91,.24],
  ['#f1ede4','#faf6ed','#fffaf1','#bfc0bc',.34,.08],
  ['#756055','#907668','#b09b8a','#5d514b',.78,.09],
  ['#b3ac98','#d2c9ae','#eee3ca','#827866',-.29,.25]
]

export function stanfordquad({id,x,z},ground,{tri,quad},store,offset){
  if(id!=='stanford-pars-pro-toto')return;
  for(const [k,[dx,dz,r]] of disks.entries()){
    const X=x+dx,Z=z+dz,base=ground(X,Z)
    // The gravel sockets are almost flush with the regular plaza pavers.
    const y=base+.078+r-.038
    const [main,cloud,white,dark,angle,warp]=rock[k]
    const C=Math.cos(angle),S=Math.sin(angle),N=r>.9?52:r>.55?36:24
    const bands=r>.9?38:r>.55?28:18
    // Sweep the carved stone along warped contours on the sphere itself.
    // The seams terminate exactly at a pole or meet the first meridian.
    function point(t,j){
      const a=2*Math.PI*(j%N)/N
      const latitude=(t-.5)*Math.PI
      const phi=latitude+warp*Math.cos(latitude)*(
        .56*Math.sin(3*a+1.4*latitude+k)+.26*Math.cos(7*a-2*latitude)+.1*Math.cos(12*a+k))
      const m=r*Math.cos(phi),u=m*Math.cos(a),v=r*Math.sin(phi)
      return [X+C*u-S*v,y+S*u+C*v,Z+m*Math.sin(a)]
    }
    const rim=(j,d,h)=>{
      const a=j*2*Math.PI/N,u=X+d*Math.cos(a),v=Z+d*Math.sin(a)
      return [u,ground(u,v)+h,v]
    }
    const socket=.41*r+.09
    for(let j=0;j<N;j++){
      tri([X,base+.088,Z],rim(j+1,socket,.089),rim(j,socket,.089),j%3?'#b09b78':'#c1a985')
      quad(rim(j,socket,.089),rim(j+1,socket,.089),rim(j+1,socket+.037,.091),rim(j,socket+.037,.091),'#9c8463')
    }
    // Split selected layers for narrow veins without a second overlapping skin.
    const row=t=>Array.from({length:N},(_,j)=>point(t,j))
    let low=row(0)
    for(let i=0;i<bands;i++){
      const split=i>0&&i<bands-1&&((i+2*k)%7===3||(k===0&&i%4===1))
      const mid=split?row((i+.22)/bands):null,high=row((i+1)/bands)
      for(let j=0;j<N;j++){
        const q=(j+1)%N
        const vein=Math.sin(7.4*i+k+2*Math.PI*j/N*3)+.34*Math.sin(1.84*i-2*Math.PI*j/N*5)
        const tone=vein>.46?cloud:main
        if(i===0)tri(low[j],high[j],high[q],tone)
        else if(i===bands-1)tri(low[j],high[j],low[q],tone)
        else{
          if(split)quad(low[j],mid[j],mid[q],low[q],k===9?dark:vein<-.82?dark:white)
          const from=mid||low
          quad(from[j],high[j],high[q],from[q],tone)
        }
      }
      low=high
    }
    if(store&&offset){
      const a=X+offset.x,b=Z+offset.z,h=y+offset.y
      store.add(round(a,b,r,base+offset.y-.02,h+r,'smooth',{
        sampleTop:(u,v)=>h+Math.sqrt(Math.max(0,r*r-(u-a)**2-(v-b)**2))
      }))
    }
  }
}
