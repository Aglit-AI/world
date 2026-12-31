// São Paulo, opposite Índio Caçador. OSM via OpenFreeMap and Overture.
// Tier 3 inferred concrete sunshade. The two providers share this ring.
import {preserved} from '../handmade.js'

const id='jacaranda-4985408721-shade'
const ring=[[895,3913],[914,3935],[896,3952],[898,3954],[897,3966],[876,3965],[876,3954],[864,3941]]

function excluded(h){
  return preserved(h)||h.detailTier<3||h.coverageTier<3||h.claimed||h.owner||
    h.reserved||h.authored||h.edited||h.handmade||h.model||h.campusArt||
    h.reviewedShell||h.profile||h.part||h.structureKind||h.stepped||h.tiered||
    h.anchor||h.lift||h.supportPoints||h.hidden||h.plan||h.draw||h.name||h.named||
    h.heritage||h.landmark||h.styleInfo?.spec||h.fittings?.length||h.residence||
    h.mappedEntry||h.entryId||h.doors?.length||h.metadata?.historic||
    h.metadata?.wikidata||h.roofEvidence||h.roofPhoto||
    (h.height!==5&&h.height!==4.66)
}

export function apply(data,frame,i,j){
  if(i!==6069||j!==9294)return
  const scale=frame.span/4096,x0=(i-frame.ox)*frame.span,z0=(j-frame.oz)*frame.span
  let shell,owner,start
  for(const cell of data.cells.values()){
    if(cell.sites?.some(s=>s.id===id))return
    for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==8)continue
      const r=h.rim[0]
      const matches=([x,z],[u,v])=>Math.hypot(x-x0-u*scale,z-z0-v*scale)<.001
      const k=r.findIndex(p=>matches(p,ring[0]))
      if(k<0||!ring.every((p,n)=>matches(r[(k+n)%8],p)))continue
      if(shell||excluded(h))return
      shell=h
      owner=cell
      start=k
    }
  }
  if(!owner?.sites)return
  const corner=shell.rim[0][start]
  const west=shell.rim[0][(start+7)%8],east=shell.rim[0][(start+1)%8]
  owner.sites.push({id,kind:'monument',x:shell.x,z:shell.z,draw(site,ground,{box}){
    if(excluded(shell))return
    const grade=ground(shell.x,shell.z)
    if(!Number.isFinite(grade))return
    // Extend the main slab past the corner. The short return butts into
    // its back edge. Keep the underside clear of the glazing and pavement.
    function run([x,z],[u,v],from,to,depth){
      const length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
      const yaw=-Math.atan2(dz,dx),mid=(from+to)/2
      function strip(offset,y,width,height,colour){
        box(x+dx*mid+dz*offset,grade+y,z+dz*mid-dx*offset,
          to-from,height,width,yaw,colour)
      }
      strip(depth/2,4.54,depth,.18,'#d5cbb9')
      strip(depth-.065,4.365,.13,.17,'#ded6c7')
      strip((depth-.24)/2,4.415,depth-.24,.07,'#806952')
    }
    run(west,corner,.16,Math.hypot(corner[0]-west[0],corner[1]-west[1])+1.04,1.28)
    run(corner,east,0,4.6,1.04)
  }})
}
