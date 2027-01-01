// University Ave south. OSM contributors ODbL. Google aerial and July 2024
// Street View 37.8721018,-122.2690849 heading 170. Canopy height and
// finishes inferred. Leave 43178239 to streetPilot Q38.
import {installed,replaceDefault} from "../outline.js"
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,lat,lon,endLat,endLon,H] of [
  [1082645274,37.871983,-122.2690882,37.8720052,-122.268919,2.65]
 ]){
  const A=frame.position(lat,lon),B=frame.position(endLat,endLon),hits=[]
  const near=([x,z],[a,b])=>Math.hypot(x-a,z-b)<.85
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue
   const r=h.rim[0]
   r.forEach((p,k)=>{
    const q=r[(k+1)%r.length]
    if(near(p,A)&&near(q,B))hits.push([cell,h,p,q])
    if(near(q,A)&&near(p,B))hits.push([cell,h,q,p])
   })
  }
  if(hits.length!==1)continue
  const [cell,h,[x,z],[X,Z]]=hits[0]
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.doors?.length||h.physicsDoors?.length||h.arrivalDoor||h.front?.entrance!=null||h.claimed||h.reserved||h.reconstruction||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const L=Math.hypot(X-x,Z-z),c=(X-x)/L,s=(Z-z)/L
  const local=([a,b])=>[(a-x)*c+(b-z)*s,(b-z)*c-(a-x)*s]
  const r=h.rim[0].map(local),D=Math.max(...r.map(p=>p[1]))
  if(D<1.5||D>3.6)continue
  const walls=[],parts=[]
  const put=(t,y,d,w,height,depth,color,yaw=0)=>parts.push([t,y,d,w,height,depth,color,yaw])
  function wall(t,d,w,y,height,color,yaw=0,depth=.16){
   put(t,y,d,w,height,depth,color,yaw)
   walls.push([t,d,w/2,Math.cos(yaw),Math.sin(yaw),depth/2])
  }
  const wood="#804335"
  {
   for(const [a,b,col,n] of [[0,L*.29,"#456999",3],[L*.375,L,wood,6]]){
    const m=(a+b)/2,w=b-a
    put(m,H,D/2,w+.15,.14,D+.16,"#deddd6")
    wall(m,.06,w,.46,1.12,col)
    for(let k=0;k<=n;k++){
     const t=a+w*k/n
     for(const d of [.09,D-.09])wall(t,d,.11,1.27,2.75,wood)
     put(t,H-.13,D/2,.1,.16,D,wood)
    }
    put(m,1.04,.05,w+.08,.085,.23,col)
    for(const d of [.06,D-.06])put(m,H-.12,d,w+.16,.16,.15,a?wood:"#a47649")
    if(a)for(let k=.09;k<w;k+=.14)put(a+k,.5,-.026,.018,.94,.018,"#713a30")
    for(const t of [a,b])wall(t,D/2,D,.46,1.1,col,Math.PI/2)
   }
  }
  function blockedAt(a,b){
   const [t,d]=local([a,b])
   return walls.some(([u,v,w,C,S,g])=>Math.abs((t-u)*C+(d-v)*S)<w+.045&&Math.abs((d-v)*C-(t-u)*S)<g+.045)
  }
  function draw(b,{box,ground}){
   for(const [t,y,d,w,height,depth,color,yaw] of parts){
    const a=x+c*t-s*d,v=z+s*t+c*d
    box(a,ground(a,v)+y,v,w,height,depth,-Math.atan2(s,c)-yaw,color)
   }
  }
  replaceDefault(cell,h,{id:"university/parklet-block/"+way,height:H,draw,blockedAt})
  // Inferred young deciduous tree behind the opening. Fit the largest
  // crown the two footprints allow. The district checks routes separately.
  for(const spread of [.48,.41,.34,.29]){
   const radius=3.37*spread+.45
   const d=D+radius+.06,t=L*.3325
   const a=x+c*t-s*d,v=z+s*t+c*d
   if(data.treeFits&&!data.treeFits(a,v,radius))continue
   const owner=data.cells.get(key(a,v))
   if(!owner?.trees)continue
   if([...data.cells.values()].some(q=>q.trees?.some(([u,w])=>Math.hypot(u-a,w-v)<3)))break
   owner.trees.push([a,v,"mapped",{
    kind:"tree_round_a",height:5.3,leaf_cycle:"deciduous",spread,
    rise:5.3/7.02,footwayRadius:.36,tint:"#74954e"
   }])
   break
  }
 }
}
