// Jordan Court, 1601 Oxford. OSM contributors way 1057865860.
// SAHA Jordan-Court-33 and -29. Heights, return bays and roof plant inferred.
// 826209417 has no confirmed street sign.
import {installed,replaceDefault} from '../outline.js'
const survey=[[37.87855,-122.2665064],[37.8784033,-122.2664903],[37.878391,-122.2666702],[37.8784133,-122.2666726],[37.8784118,-122.2666942],[37.8784918,-122.266703],[37.8786371,-122.2667189],[37.8786616,-122.2663596],[37.8785608,-122.2663485]]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 southHouse(data,frame)
 // OSM contributors 826209417. March 2025 Oxford St views, aerial.
// Hidden bays, door position and heights estimated. Preserve the south drive.
function southHouse(data,frame){
 const ring=[[37.8783777,-122.2664718],[37.8782766,-122.26646],[37.8782739,-122.266498],[37.8782684,-122.2664973],[37.8782581,-122.2666377],[37.8783647,-122.2666501]].map(q=>frame.position(...q))
 const matches=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
  const r=h.rim?.[0]
  if(h.rim?.length===1&&[0,1,4,5].every(k=>r.some(([x,z])=>Math.hypot(x-ring[k][0],z-ring[k][1])<.8)))matches.push({cell,h})
 }
 if(matches.length!==1)return
 const [{cell,h}]=matches
 if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.rooms?.length||h.doors?.length||h.front?.entrance!=null||h.reconstruction||h.interior||h.model||h.edited||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
 const sides=ring.map(([x,z],n)=>{
  const [u,v]=ring[(n+1)%6],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
  return {x,z,a,b,L,n,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
 })
 function blockedAt(x,z){
  return sides.some(({x:u,z:v,a,b,L,n})=>{
   const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
   if(n===4&&Math.abs(s-L*.5)<.83)return false
   return s>-.1&&s<L+.1&&Math.abs(d)<.16
  })
 }
 function draw(B,{box,tri,T,ground,glassSheet}){
  const front=sides[4],base=ground(...front.at(front.L/2,0))+.035
  const top=base+7.55,trim='#ecebdd',wall='#c2c4ae',cap='#536253'
  for(const face of T.ShapeUtils.triangulateShape(ring.map(q=>new T.Vector2(...q)),[])){
   for(const y of [base,top])tri(...[...face].reverse().map(i=>[ring[i][0],y,ring[i][1]]),y===base?'#938476':'#bebeb8',true)
  }
  for(const {n,L,a,b,at} of sides){
   function bar(s,d,y,w,h,t,c){
    if(w<=0||h<=0)return
    const [x,z]=at(s,d)
    box(x,y+h/2,z,w,h,t,Math.atan2(-b,a),c)
   }
   const count=Math.ceil(L/.55)
   for(let i=0;i<count;i++){
    const s=(i+.5)*L/count,y=ground(...at(s,0))-.22
    bar(s,0,y,L/count+.002,base-y,.22,'#827f71')
   }
   bar(L/2,0,top,L,.29,.19,wall)
   bar(L/2,0,top+.27,L+.21,.12,.43,cap)
   bar(L/2,0,top-.08,L+.13,.1,.32,trim)
   const bays=L<3?0:n===4?3:Math.floor(L/3.25)
   for(let floor=0;floor<2;floor++){
    const y=base+floor*3.775
    let last=0
    for(let i=0;i<bays;i++){
     const door=n===4&&!floor&&i===1
     const s=(i+.5)*L/bays,w=door?1.7:n===4?1.45:1.02,l=s-w/2,r=s+w/2
     const sill=door?y:y+1.04,head=y+2.84
     bar((last+l)/2,0,y,l-last,3.775,.21,wall)
     bar(s,0,y,w,sill-y,.21,wall)
     bar(s,0,head,w,y+3.775-head,.21,wall)
     for(const t of [l,r])bar(t,.05,sill,.095,head-sill,.17,trim)
     bar(s,.08,head,w+.24,.1,.19,trim)
     if(door){
      bar(s,.49,head+.08,w+.54,.14,1.33,cap)
      for(const t of [l,r])bar(t,-.37,y,.11,2.84,.72,wall)
     }else{
      const pt=t=>{const [x,z]=at(t,-.035);return [x,sill,z]}
      glassSheet(pt(l),pt(r),head-sill)
      bar(s,.04,sill,w+.21,.095,.24,trim)
      bar(s,.01,sill+.9,w,.054,.09,trim)
     }
     last=r
    }
    bar((L+last)/2,0,y,L-last,3.775,.21,wall)
   }
   if(n!==4)continue
   for(let i=0;i<13;i++){
    const d=.32+i*.62,s=L/2
    bar(s,d,ground(...at(s,d))-.02,1.68,.055,.64,'#a79b8a')
    for(const side of [-1,1]){
     const t=s+side*3.98,g=ground(...at(t,d))
     bar(t,d,g-.04,.82,.55+.06*Math.sin(i),.66,i%2?'#486039':'#526940')
    }
   }
   for(const t of [2.55,L-2.38]){
    const [x,z]=at(t,4.3),g=ground(x,z)
    bar(t,4.3,g-.16,.31,3.5,.32,'#594c3e')
    for(let k=0;k<13;k++){
     const angle=k*2.4,r=1.45-k*.07,u=x+Math.cos(angle)*r,v=z+Math.sin(angle)*r,y=g+3+k*.28
     const root=g+1.24+k*.16
     const limb=(a,end)=>end?[u+.036*Math.cos(a),y,v+.036*Math.sin(a)]:[x+.105*Math.cos(a),root,z+.105*Math.sin(a)]
     for(let j=0;j<5;j++){
      const a=j*Math.PI*.4,b=a+Math.PI*.4
      tri(limb(a,0),limb(b,0),limb(a,1),'#594c3e',true)
      tri(limb(b,0),limb(b,1),limb(a,1),'#655341',true)
     }
     for(let j=0;j<44;j++){
      const a=j*2.4+k,R=1.42*Math.sqrt(j/44),i=u+Math.cos(a)*R,l=v+Math.sin(a)*R,h=y+.56*Math.sin(j*7+k)-R*.26
      const dx=.38*Math.cos(a*3),dz=.38*Math.sin(a*3)
      const leaf=[i,h+.4,l],left=[i-dx,h-.12,l-dz],right=[i+dx,h-.18,l+dz]
      tri(left,right,leaf,['#354d30','#647944','#425e37'][j%3],true)
      tri(leaf,right,[i-dz,h-.28,l+dx],'#50693a',true)
      tri(leaf,[i+dz,h-.31,l-dx],left,'#3a5632',true)
     }
    }
   }
  }
 }
 replaceDefault(cell,h,{id:'oxford826209417',height:7.94,draw,blockedAt})
}
 const p=survey.map(q=>frame.position(...q)), hits=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
  const r=h.rim?.[0]
  if(r&&h.rim.length===1&&p.every(([x,z],k)=>k===5||r.some(([a,b])=>Math.hypot(x-a,z-b)<.85)))hits.push({cell,h})
 }
 if(hits.length!==1)return
 const [{cell,h}]=hits
 if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.rooms?.length||h.doors?.length||h.front?.entrance!=null||h.reconstruction||h.interior||h.model||h.edited||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
 const edges=[0,1,2,3,4,6,7,8].map(n=>{
  const [x,z]=p[n],[u,v]=p[n===4?6:(n+1)%9]
  const L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
  return {n,L,x,z,a,b,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
 })
 function blockedAt(x,z){
  return edges.some(e=>{
   const s=(x-e.x)*e.a+(z-e.z)*e.b,d=(x-e.x)*e.b-(z-e.z)*e.a
   if(e.n===4&&Math.abs(s-e.L*.92)<.94)return false
   return s>-.12&&s<e.L+.12&&Math.abs(d)<.17
  })
 }
 function draw(building,{box,glassSheet,T,tri,ground,signs}){
  // Set the ground floor from the actual entrance, not the upslope centroid.
  const westEdge=edges.find(e=>e.n===4)
  const sill=ground(...westEdge.at(.92*westEdge.L,.08))+.025
  const B={base:sill,eave:building.eave}
  for(const {n,L,a,b,at} of edges){
   const yaw=Math.atan2(-b,a),runs=Math.ceil(L/.5)
   for(let k=0;k<runs;k++){
    const [x,z]=at((k+.5)*L/runs,0),bottom=Math.min(B.base-.05,ground(x,z)-.2)
    box(x,(bottom+B.base)/2,z,L/runs+.003,B.base-bottom,.21,yaw,'#626870')
   }
   if(n!==4)continue
   const [x,z]=at(L*.92,0),[u,v]=at(L*.92,2.23)
   box(u,B.base+3.15,v,3.8,.44,.14,yaw,'#535b65')
   signs.push({name:'JORDAN COURT',engraved:true,light:true,theme:{tint:'#535b65'},
    front:{a:x,c:z,nx:b,nz:-a,l:3.7},projection:2.31,plaque:B.base+3.15,letterHeight:.39})
   // Approximate bed widths from the SAHA Oxford elevation.
   for(const f of [.515,.609,.703,.797]){
    const [i,j]=at(f*L,1.35),g=ground(i,j)
    box(i,g+.21,j,L*.094,.62,1.02,yaw,'#b7ab99')
    box(i,g+.53,j,L*.094-.12,.025,.84,yaw,'#625142')
    for(let m=0;m<9;m++){
     const [r,s]=at(f*L+(m-4)*.22,1.35+.19*Math.sin(m*5))
     box(r,g+.63,s,.24,.22+.13*Math.cos(m*3),.3,yaw,m%2?'#798044':'#526339')
    }
   }
  }
  const y=B.base,H=B.eave-y,F=H/5,white='#f2f1eb',grey='#b6b6b9',dark='#626870'
  for(const ix of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[])){
   for(const level of [0,H])tri(...[...ix].reverse().map(k=>[p[k][0],y+level,p[k][1]]),level?'#86898b':'#a69c90',true)
  }
  for(const {n,L,a,b,at} of edges){
   const west=n===4
   function slab(s,d,lo,w,height,t,c){
    if(w<=0||height<=0)return
    const [x,z]=at(s,d)
    box(x,y+lo+height/2,z,w,height,t,Math.atan2(-b,a),c)
   }
   for(let k=0;k<5;k++){
    const lo=k*F,c=k===0?dark:k===4?white:grey
    const slots=[]
    if(west&&!k)slots.push([L*.32,4.65,'garage'],[L*.70,1.6],[L*.92,1.9,'entry'])
    else if(west&&k<4){
     for(const f of [.14,.25,.405,.605,.75,.93])if(f<.9||k>1)slots.push([L*f,f===.14?.88:1.72,f>.14?'bay':''])
    }else if(L>3.6){
     const count=Math.max(1,Math.floor(L/3.55))
     for(let m=0;m<count;m++)slots.push([(m+.5)*L/count,k===4?1.55:1.32])
    }
    let prev=0
    function wall(l,r,bottom,top){slab((l+r)/2,0,bottom,r-l,top-bottom,.22,c)}
    for(const [s,w,type] of slots){
     const l=s-w/2,r=s+w/2,door=type==='entry'||type==='garage',d=type==='bay'?.59:0
     const sill=lo+(door?0:.86),head=lo+(door?2.65:2.55)
     wall(prev,l,lo,lo+F);wall(l,r,lo,sill);wall(l,r,head,lo+F);prev=r
     if(d){
      for(const t of [l,r])slab(t,d/2,lo,.14,F,d,white)
      slab(s,d,lo,w+.16,.86,.14,white)
      slab(s,d,head,w+.16,lo+F-head,.14,white)
      slab(s,d+.08,lo+.15,w-.25,.5,.04,grey)
     }
     for(const t of [l,r])slab(t,d+.04,sill,.09,head-sill,.14,white)
     for(const t of [sill,head])slab(s,d+.04,t,w+.18,.08,.16,white)
     if(type==='entry'){
      slab(s,1,head+.12,4.3,.22,2.6,white)
      continue
     }
     const pane=(t,h)=>{const [x,z]=at(t,d);return [x,y+h,z]}
     const bottom=type==='garage'?1.3:sill
     if(type==='garage'){
      slab(s,0,0,w,1.3,.14,'#adb1b1')
      for(let m=1;m<4;m++)slab(l+w*m/4,.08,0,.07,head,.08,white)
     }
     glassSheet(pane(l,bottom),pane(r,bottom),head-bottom)
     slab(s,d+.05,(bottom+head)/2,w,.05,.08,white)
    }
    wall(prev,L,lo,lo+F)
   }
   for(const t of [F,4*F,H])slab(L/2,0,t-.12,L+.14,.16,t===H?1.1:.45,t===H?'#354542':white)
   if(n===0||n===8||west){
    for(let m=1;m<Math.floor(L/1.6)-1;m++)slab(m*1.6,-2,H+.04,1.54,.12,2.9,'#25334a')
   }
  }
 }
 replaceDefault(cell,h,{id:'jordanCourt1057865860',height:16.5,draw,blockedAt})
}
