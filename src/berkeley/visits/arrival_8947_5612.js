// Moravské náměstí, Brno. OSM contributors via OpenFreeMap 20261227,
// pedestrian polygon at node 3804678691 and approach way 330506814.
// T3 inferred stone courses, aligned with the long southern edge.
// The renderer clips by streamed cell. Clip again to the actual square.
import {preserved} from '../handmade.js'

function paving(ctx,ring,x,z){
  ctx.beginPath()
  ctx.moveTo(...ring[0])
  for(let i=1;i<ring.length;i++)ctx.lineTo(...ring[i])
  ctx.closePath()
  ctx.clip()
  ctx.fillStyle='#bcb6ac'
  ctx.fill()
  ctx.lineJoin='round'
  ctx.strokeStyle='#928c83'
  ctx.lineWidth=1.2
  ctx.stroke()
  ctx.lineWidth=.78
  ctx.strokeStyle='#d4cfc5'
  ctx.stroke()

  ctx.translate(x,z)
  ctx.rotate(Math.atan2(-10,36))
  // Stagger joints across the through route. Batch the seams into one stroke.
  ctx.beginPath()
  for(let row=-68;row<=68;row++){
    const v=row*.8
    ctx.moveTo(-68,v)
    ctx.lineTo(54,v)
    for(let u=-68+(row&1)*.8;u<54;u+=1.6){
      ctx.moveTo(u,v)
      ctx.lineTo(u,v+.8)
    }
  }
  ctx.strokeStyle='#938f88'
  ctx.lineWidth=.085
  ctx.stroke()
}

export function apply(data,frame,key,i,j){
  if(i!==8947||j!==5612)return
  const [x,z]=frame.position(49.197636,16.6075351)
  const [a,b]=frame.position(49.1976162,16.6074141)
  for(const cell of data.cells.values())for(const site of cell.sites){
    const p=site.plaza
    if(!p?.atGrade||p.finish||p.surface==='unpaved'||p.paths.length!==1||
       preserved(site)||preserved(p)||site.claimed||p.claimed||site.owner||p.owner||
       site.authored||p.authored||site.handmade||p.handmade)continue
    const ring=p.paths[0]
    function contains(u,v){
      let inside=false
      for(let k=0,l=ring.length-1;k<ring.length;l=k++){
        const [r,s]=ring[k], [t,w]=ring[l]
        if((s>v)!==(w>v)&&u<r+(t-r)*(v-s)/(w-s))inside=!inside
      }
      return inside
    }
    if(contains(x,z)&&contains(a,b)){
      p.finish=ctx=>paving(ctx,ring,x,z)
      return
    }
  }
}
