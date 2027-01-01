// EFTO-4214. Google Street View VGxv3EtCNoo8Ea1RvZ4xQQ (March 2025), Google aerial.
// Measured Overture front edges. Trim dimensions, planting and grade interpolation inferred.
// Preserve shells and collisions. East and west corner buildings excluded.
const lots=[
 ['66d6a06f-0385-4921-83ad-3699d2d7f4de',491,982,511,979,14,13,'#9ca58b','#926647'],
 ['62e0a0f3-2ed4-462e-b874-46530796a8e3',514,975,534,970,6,18,'#e4d9bf','#8d5946'],
 ['4e8439f7-d2e0-4480-b776-4ca96798a445',559,964,574,960,8,18,'#614435','#634339']
]
export function apply(data,frame,key,i,j){
 if(i!==2626||j!==6327)return
 const u=frame.span/4096, X=t=>(i-frame.ox)*frame.span+t*u,Z=t=>(j-frame.oz)*frame.span+t*u
 const cells=[...data.cells.values()]
 const taken=h=>h.authored||h.protected||h.locked||h.name||h.detailTier<3||h.coverageTier<3||h.owner||h.claimed||h.reserved||h.handmade||h.edited||h.model||h.reviewedShell||h.part||h.hidden||h.tiered||h.plan||h.draw||h.styleInfo?.spec||h.entryId||h.campusArt
 lots.forEach(([id,a,b,d,e,count,depth,wall,roof],n)=>{
  const matches=cells.flatMap(c=>c.houses.filter(h=>h.rim?.length===1&&h.rim[0].length===count&&[[a,b],[d,e]].every(([p,q])=>h.rim[0].some(([x,z])=>Math.hypot(x-X(p),z-Z(q))<.001))).map(h=>[c,h]))
  if(matches.length!==1||cells.some(c=>c.sites.some(s=>s.id===id)))return
  const [cell,h]=matches[0]
  if(taken(h))return
  const angle=Math.atan(.25),c=Math.cos(angle),s=Math.sin(angle),w=(d-a)*u/c
  const x=X((a+d)/2),z=Z((b+e)/2)
  cell.sites.push({id,type:'delaware78front',kind:'monument',x,z,draw(site,ground,{box}){
   if(taken(h)||!cell.houses.includes(h))return
   const base=ground(x,z),cream='#e5decc',glass='#354152'
   function part(t,y,v,width,height,length,color){
    box(x+c*t+s*v,base+y,z-s*t+c*v,width,height,length,angle,color)
   }
   const H=h.height
   part(0,H/2,0,w,H,.16,wall)
   for(let k=0;k<20;k++){
    const width=(w+.52)*(1-k/20)
    part(0,H+.05+k*.096,depth/2,width,.11,depth+.55,roof)
    part(0,H+.05+k*.096,-.08,width,.11,.16,wall)
    for(const side of [-1,1])part(side*width/2,H+.05+k*.096,-.27,.31,.13,.13,cream)
   }
   function windowAt(t,y,width){
    part(t,y,-.12,width+.15,1.42,.12,cream)
    part(t,y,-.2,width,1.28,.06,glass)
    part(t,y,-.25,.055,1.28,.05,cream)
    part(t,y+.21,-.25,width,.05,.05,cream)
   }
   if(n===1){
    for(const y of [1.65,H-1.28])for(const t of [-.37,0,.37])windowAt(w*t,y,1)
    for(const y of [H/2-.18,H/2+.18])part(0,y,-.23,w,.09,.07,'#783f36')
   }else{
    const door=n===0?-.19:.31
    part(door*w,1.66,-.22,1,2.2,.13,'#49382e')
    for(const t of (n===0?[.16,.35]:[-.34,-.14,.06]))windowAt(t*w,1.94,1.02)
    part(door*w,.34,-.89,2.5,.68,1.8,wall)
    part(door*w,3.14,-.89,2.8,.19,2,roof)
    for(const k of [-1,1])part(door*w+k*1.1,1.9,-1.68,.14,2.48,.14,cream)
    for(let k=0;k<4;k++)part(door*w,.08*(4-k),-1.94-.3*k,1.64,.16*(4-k),.32,cream)
   }
   // Both walks share the same street datum. North is the ballfield edge.
   const midX=X(529),midZ=Z(932)
   function pave(t,v,width,len,col,height=.07){
    const px=midX+c*t+s*v,pz=midZ-s*t+c*v
    box(px,ground(px,pz)+height/2,pz,width,height,len,angle,col)
   }
   const start=[-35,-7,12][n],end=[-7,12,36][n],step=(end-start)/16
   for(let k=0;k<16;k++)for(const side of [-1,1]){
    const t=start+(k+.5)*step
    pave(t,side*8.3,step+.01,1.8,'#c4beb0')
    pave(t,side*10,step+.01,1.56,'#747e49',.045)
   }
   const along=(x-midX)*c-(z-midZ)*s,dist=(x-midX)*s+(z-midZ)*c
   const entry=along+(n===1?w*.5+1.7:w*(n===0?-.19:.31)),reach=dist-(n===1?0:3)-7.4
   if(reach>0)for(let k=0;k<8;k++)pave(entry,7.4+(k+.5)*reach/8,n===1?3.4:1.55,reach/8+.02,'#bcb4a5',.095)
   if(n===1)for(const t of [-.32,-.04,.24]){
    for(let k=0;k<8;k++)part(w*t,.4+k*.8,-2,1.1-.12*k,.84,1.1-.12*k,'#35472a')
   }
  }})
 })
}
