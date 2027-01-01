// Cambridge Hotel, Wellington. OSM way 251575882, three storeys.
// Overture Buildings z14/16146/10259. Photo of both street elevations:
// commons.wikimedia.org/wiki/File:Cambridge_Establishment.jpg
// Relief depths and railing pitch estimated. Keep streetfront's real panes,
// moving doors, shop openings and contacts. No duplicate building shell.
import {preserved} from '../handmade.js'

const plan=[[2327,169],[2330,176],[2302,241],[2283,233],[2284,231],[2233,208],[2262,141]]
const type='cambridgeHotelCornice'
function eligible(h){
  return !preserved(h)&&!h.authored&&!h.edited&&!h.model&&!h.campusArt&&!h.draw&&
    !h.heritage&&!h.profile&&!h.styleInfo&&!h.lift&&!h.part&&!h.hidden&&!h.planOnly&&
    !h.roofPhoto&&!h.roofHeight&&(!h.shape||h.shape==='flat')&&
    (!h.levels||+h.levels===3)&&h.height>=9&&h.height<=14
}

function relief(h,ring,ground,{box,tri}){
  if(!eligible(h))return
  const datum=h.anchor||h
  let base=ground(datum.x,datum.z)
  for(const [x,z] of datum.supportPoints||[]){
    const y=ground(x,z)
    if(Number.isFinite(y))base=Math.max(base,y)
  }
  if(!Number.isFinite(base))return
  const iron='#283039',stone='#e5e4d9',blue='#718796'
  for(const i of [6,0,1]){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%7]
    const length=Math.hypot(u-x,v-z),c=(u-x)/length,s=(v-z)/length
    const point=(a,y,d)=>[x+c*a+s*d,base+y,z+s*a-c*d]
    const band=(a,y,d,w,t,depth,color)=>
      box(...point(a,y,d),w,t,depth,-Math.atan2(s,c),color)
    const mid=length/2,H=h.height
    for(const y of [H/3,2*H/3]){
      band(mid,y,.27,length+.2,.14,.69,stone)
      band(mid,y-.1,.26,length+.2,.065,.66,iron)
      for(const rise of [.16,.71,.84])band(mid,y+rise,.56,length+.35,.036,.045,iron)
      const n=Math.ceil(length/.38)
      for(let k=0;k<=n;k++)band(k*length/n,y+.46,.56,k%5===0?.05:.023,.78,.035,iron)
    }
    band(mid,H-.24,.08,length+.08,.32,.24,stone)
    band(mid,H-.045,.16,length+.16,.11,.36,iron)
    band(mid,H+.055,.13,length+.15,.09,.32,stone)
    // Clipped corner and the middle and far end of each return.
    const width=Math.min(length,4.1)
    for(const a of i===0?[mid]:[mid,i===6?width/2:length-width/2]){
      band(a,H+.18,.1,width,.22,.29,stone)
      for(const [w,rise,d,color] of [[width,.83,.22,stone],[width-.54,.59,.24,blue]]){
        const left=point(a-w/2,H+.28,d),right=point(a+w/2,H+.28,d)
        const tip=point(a,H+.28+rise,d)
        tri(left,tip,right,color)
        if(color===stone)tri(right,tip,left,color)
      }
    }
  }
}

export function apply(data,frame,key,i,j){
  if(i!==16146||j!==10259)return
  const matches=new Map()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==7)continue
    const ring=plan.map(([a,b])=>h.rim[0].find(([x,z])=>
      Math.round((frame.ox-i+x/frame.span)*4096)===a&&
      Math.round((frame.oz-j+z/frame.span)*4096)===b))
    if(ring.every(Boolean))matches.set(h,{cell,ring})
  }
  if(matches.size!==1)return
  const [[h,{cell,ring}]]=matches
  if(!eligible(h)||cell.sites.some(s=>s.type===type))return
  cell.sites.push({kind:'monument',type,x:h.x,z:h.z,
    draw(site,ground,kit){relief(h,ring,ground,kit)}})
}
