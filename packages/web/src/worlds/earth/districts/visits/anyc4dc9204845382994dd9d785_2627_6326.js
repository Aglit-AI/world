// Virginia Street. OSM contributors via Overture. Roofs and drives from aerial,
// fronts from Redfin and Alpha Chi Sigma. Side lights, rear bays, threshold
// heights, planting and door recesses inferred. Keep mapped trees and paths.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  // 826209162, apartments
  build(data,frame,2655,[[3713,3288],[3690,3291],[3683,3244],[3688,3243],[3687,3236],[3708,3233],[3713,3266],[3709,3266]])
  // 826209163, stepped residence
  build(data,frame,2627,[[3665,3231],[3673,3230],[3678,3259],[3676,3260],[3680,3294],[3663,3297],[3657,3263],[3638,3266],[3636,3252],[3648,3250],[3646,3230],[3664,3227]])
}

function build(data,frame,no,coords){
  const apt=no===2655
  const outline=coords.map(([x,y])=>frame.position(
    Math.atan(Math.sinh(Math.PI*(1-2*(6326+y/4096)/16384)))*180/Math.PI,
    (2627+x/4096)*360/16384-180))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const ring=h.rim?.[0]
    if(h.rim?.length!==1||ring.length!==outline.length)continue
    const p=outline.map(([x,z])=>ring.find(([u,v])=>Math.hypot(x-u,z-v)<.7))
    if(p.every(Boolean)&&new Set(p).size===ring.length)matches.push({cell,h,p})
  }
  if(matches.length!==1)return
  const [{cell,h,p}]=matches
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||
     h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||
     h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||
     h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||
     h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return

  const edges=p.map(([x,z],n)=>{
    const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
    return {x,z,L,a,b,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
  })
  const entrance=apt?0:6, door=edges[entrance].L*(apt?.86:.23)
  function blockedAt(x,z){
    return edges.some(({x:u,z:v,L,a,b},n)=>{
      const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
      if(n===entrance&&Math.abs(s-door)<.67)return false
      return s>-.1&&s<L+.1&&Math.abs(d)<.19
    })
  }
  function draw(B,{box,tri,ground}){
    const base=B.base,top=B.eave-(apt?.22:1.48)
    const plaster=apt?'#bbc3b5':'#e6d3af',trim=apt?'#f1f0de':'#694135'
    const tile='#a5593d',glass='#46575b',iron='#424745'
    function vertex([x,z],y){return [x,y,z]}
    function face(A,C,D,col){tri(A,C,D,col,true)}
    function flat(a,b,c){face(...[a,b,c].map(k=>vertex(p[k],top)),apt?'#888779':'#b87b58')}
    if(apt){
      for(const t of [[0,1,7],[1,2,7],[2,3,7],[3,4,5],[3,5,7],[5,6,7]])flat(...t)
    }else{
      for(const t of [[0,1,2],[0,2,3],[0,3,6],[6,7,8],[6,8,9],[6,9,10],[6,10,11],[6,11,0]])flat(...t)
      // Pitched clay tile ranges. Ridges follow the long walls.
      for(const [a,b,c,d] of [[4,5,6,3],[7,8,9,6],[10,11,0,9],[1,2,3,0]]){
        const mid=(i,j)=>vertex(p[i].map((x,k)=>(x+p[j][k])/2),B.eave)
        const A=mid(a,b),C=mid(c,d),[u,v,w,q]=[a,b,c,d].map(k=>vertex(p[k],top))
        face(u,v,A,plaster);face(w,q,C,plaster)
        face(u,A,C,tile);face(u,C,q,tile)
        face(v,w,C,'#91543c');face(v,C,A,'#91543c')
        for(let k=1;k<12;k++){
          const mix=(U,V)=>U.map((x,i)=>x+(V[i]-x)*k/12)
          const ridge=mix(A,C)
          for(const [l,r] of [[u,q],[v,w]]){
            const foot=mix(l,r)
            face(foot,ridge,[ridge[0]+.045,ridge[1]+.035,ridge[2]+.06],'#cb8058')
          }
        }
      }
    }
    edges.forEach(({L,a,b,at},n)=>{
      const m=L/2,low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.32
      function put(s,d,y,w,r,t,c){
        if(w<=0||r<=0)return
        const [x,z]=at(s,d)
        box(x,y+r/2,z,w,r,t,Math.atan2(-b,a),c)
      }
      const entry=n===entrance
      const sill=entry?ground(...at(door,.28)):base
      if(entry){
        put((door-.75)/2,0,low,door-.75,top-low,.22,plaster)
        put((L+door+.75)/2,0,low,L-door-.75,top-low,.22,plaster)
        put(door,0,sill+2.48,1.5,top-sill-2.48,.22,plaster)
        for(const k of [-1,1])put(door+.722*k,-.24,sill,.09,2.48,.76,trim)
        put(door,-.23,sill+2.4,1.52,.12,.77,trim)
        put(door,.03,sill-.06,1.53,.07,.8,'#a89e89')
        put(door-.64,-1.24,sill,.09,2.33,1.22,trim)
        put(door,.4,sill+2.53,2.02,.12,1.04,apt?trim:tile)
      }else put(m,0,low,L+.05,top-low,.22,plaster)
      put(m,.025,top-.15,L+.22,.18,.45,apt?trim:tile)
      if(!entry)put(m,.04,low,L,.42,.24,'#938775')
      if(apt&&n===0){
        const bay=(door-1.12)/3
        for(let k=0;k<3;k++){
          const s=.18+(k+.5)*bay
          put(s,.13,base,bay-.15,2.36,.1,'#796b5d')
          for(let j=1;j<9;j++)put(s,.19,base+j*.26,bay-.15,.022,.035,'#554e46')
          put(s,.22,base+1.2,.17,.045,.05,iron)
          put(s-bay/2,.22,base,.14,2.82,.29,trim)
        }
        put(door-.94,.22,base,.14,2.82,.29,trim)
        put(L*.82,.88,top+.1,L*.36,.16,2.08,trim)
        for(const f of [1,2]){
          const y=base+f*2.98
          put(m,.83,y-.16,L+.26,.21,1.9,trim)
          put(m,1.69,y,L+.18,1.06,.16,'#acb7a2')
          put(m,1.69,y+1.03,L+.28,.092,.22,trim)
          for(const side of [.06,L-.06])put(side,.87,y,.12,1.06,1.7,plaster)
          for(let k=0;k<6;k++)put((k+.5)*L/6,.13,y+.18,L/6-.1,2.28,.07,k%2?glass:'#586c72')
        }
        put(m,.82,top-.09,L+.42,.18,2.05,trim)
        for(const s of [.13,L-.13])put(s,1.64,base,.16,top-base,.16,trim)
      }else{
        const count=Math.floor(L/(apt?3:2.55))
        for(let f=0;f<(apt?3:2);f++)for(let j=0;j<count;j++){
          const s=(j+.5)*L/count,y=base+.82+f*(apt?2.96:3.03)
          if(entry&&Math.abs(s-door)<1.74&&y<sill+2.65)continue
          const w=apt?1.76:1.38
          put(s,.125,y,w,1.52,.12,trim)
          put(s,.196,y+.09,w-.16,1.34,.045,glass)
          put(s,.23,y,.055,1.52,.05,trim)
          put(s,.23,y+1.02,w,.05,.055,trim)
          put(s,.18,y-.08,w+.2,.11,.32,trim)
        }
      }
      if(!apt&&n===4){
        // Round attic light on the south gable.
        for(let k=0;k<14;k++){
          const point=t=>vertex(at(m+.38*Math.cos(t),.14),top+.51+.38*Math.sin(t))
          face(vertex(at(m,.14),top+.51),point(k*Math.PI/7),point((k+1)*Math.PI/7),iron)
        }
      }
      if(!entry&&!(no===2627&&n===4))return
      const path=entry?door:m
      for(let k=0;k<7;k++){
        const d=.82+k*.84,y=ground(...at(path,d))
        put(path,d,y-.085,apt?L*.92:1.58,.105,.85,'#b7aea0')
      }
      for(let k=0;k<9;k++){
        const s=.49+k*.69,d=1.08+.18*Math.sin(k)
        if(s>L-.3||Math.abs(s-path)<1.31||apt&&s>1.18)continue
        const y=ground(...at(s,d))
        put(s,d,y-.09,.71,.16,1.26,'#706049')
        for(let l=0;l<13;l++){
          const r=l*2.4,t=.29+.13*Math.cos(l)
          const [x,z]=at(s,d),[u,v]=at(s+t*Math.cos(r),d+t*Math.sin(r))
          face([x-.12,y,z],[x+.12,y+.13,z+.12],[u,y+.38+.25*Math.sin(l)**2,v],
            ['#526536','#788348','#657b40'][l%3])
        }
      }
    })
  }
  replaceDefault(cell,h,{id:'virginia'+no,height:apt?9.24:7.95,draw,blockedAt})
}
