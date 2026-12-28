// A position alone cannot establish a safe shaft. Each level needs a
// registered, clear 3 m by 2.55 m cutout behind the threshold.
const isLift=p=>p.kind==='lift'||p.kind==='elevator'
const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)<.25
export function defaultLiftBanks(plans){
 const groups=new Map()
 for(const f of plans)for(const p of f.features||[]){
  if(!isLift(p)||!p.id)continue
  if(!groups.has(p.id))groups.set(p.id,[])
  groups.get(p.id).push({p,f})
 }
 const banks=[]
 for(const [id,rows] of groups){
  const {p:first}=rows[0],dir=first.liftDir
  if(rows.length<2||Math.abs(dir)!==1)continue
  if(!rows.every(({p,f})=>p.shaftClear===true&&p.liftDir===dir&&near(first,p)&&
    Number.isFinite(f.y)&&!f.planOnly&&(p.to||[]).every(dest=>rows.some(r=>r.f.id===dest))))continue
  rows.sort((a,b)=>b.f.y-a.f.y)
  if(rows.some(({f},i)=>i&&rows[i-1].f.y-f.y<3.1))continue
  banks.push({id,name:first.name||'Public',xs:[first.x],z:first.z,dir,
   levels:rows.map(({f})=>f.id),labels:Object.fromEntries(rows.map(({f})=>[f.id,f.floorLabel||f.id]))})
 }
 return banks
}

// Read-only check against mounted scene callbacks, in metres. A missing
// adapter is unknown rather than evidence that a real building lacks a lift.
export function reviewLifts(site){
 const issues=[],stops=site.liftStops?.()||[]
 let count=0
 for(const f of site.plans)for(const p of f.features||[]){
  if(!isLift(p))continue
  count++
  const flag=why=>issues.push(f.id+' · '+(p.name||p.id||'Lift')+' · '+why)
  if(p.planOnly)flag('plan only')
  const bank=stops.filter(s=>s.floor===f.id&&s.id===p.id)
  if(!bank.length){flag(site.liftStops?'missing car':'physical stop unverified');continue}
  if(!bank.some(s=>near(s,p)))flag('map offset ≥ 25 cm')
  for(const s of bank){
   if(!s.mounted||!s.gate)flag('missing mesh or door collision')
   if(Math.abs(s.y-f.y)>.06)flag('floor mismatch')
   if(!(f.doors||[]).some(([x,z,w])=>near(s,{x,z})&&w>=.9))flag('missing map doorway')
   for(const id of p.to||[]){
    if(!s.levels.includes(id)||!stops.some(t=>t.id===s.id&&t.floor===id&&near(t,s)&&t.mounted&&t.gate))
     flag('missing destination '+id)
    if(!site.plans.find(a=>a.id===id)?.features?.some(t=>isLift(t)&&t.id===p.id&&t.to?.includes(f.id)))
     flag('missing return from '+id)
   }
   if(!site.obstacles)flag('clearance unknown')
   else if(site.obstacles.some(([x,y,z,w,h,d])=>y+h>f.y+.12&&y<f.y+2&&
     Math.abs(x-s.x)<w/2+.45&&Math.abs(z-s.z-s.dir*.6)<d/2+.65))flag('blocked approach')
  }
 }
 for(const s of stops)if(!site.plans.some(f=>f.id===s.floor&&f.features?.some(p=>isLift(p)&&p.id===s.id)))issues.push(s.floor+' · '+s.id+' · missing map pin')
 return {count,issues:[...new Set(issues)]}
}
