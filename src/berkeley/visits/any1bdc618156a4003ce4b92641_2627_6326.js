// Hilgard Ave. OSM contributors, Google aerial and March 2025 Street View.
// Rear outbuilding elevations, side glazing and vertical dimensions inferred.
import {installed,replaceDefault} from '../outline.js'
const outlines=[[[3674,3201],[3688,3198],[3690,3209],[3676,3212]],[[3676,3149],[3691,3146],[3696,3175],[3699,3175],[3700,3183],[3694,3184],[3693,3181],[3688,3182],[3687,3177],[3681,3178]]]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  outlines.forEach((outline,index)=>install(data,frame,i,j,outline,index===1))
}
function install(data,frame,i,j,outline,main){
  const corners=outline.map(([x,y])=>
    frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const ring=h.rim?.[0]
    if(h.rim?.length!==1||ring.length!==corners.length)continue
    const p=corners.map(([x,z])=>ring.filter(([u,v])=>Math.hypot(x-u,z-v)<.9).sort(([a,b],[c,d])=>Math.hypot(x-a,z-b)-Math.hypot(x-c,z-d))[0])
    if(p.every(Boolean)&&new Set(p).size===corners.length)hits.push({cell,h,p})
  }
  if(hits.length!==1)return
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||
     h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||
     h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||
     h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const edges=p.map(([x,z],n)=>{
    const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
    return {x,z,L,a,b,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
  })

  const door=edges[0].L*(main?.69:.5)
  function blockedAt(x,z){
    return edges.some(({x:u,z:v,L,a,b},n)=>{
      const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
      return s>-.1&&s<L+.1&&Math.abs(d)<.16&&(n!==0||Math.abs(s-door)>.86)
    })
  }
  function draw(B,{box,tri,ground,T}){
    const trim='#eee9d9',wall=main?'#929974':'#aaa998',glass='#364548',iron='#434744'
    const floor=ground(...edges[0].at(door,0))+.39
    const top=Math.max(B.eave,floor+(main?6.3:2.9))
    const roof=p.map(([x,z])=>[x,top-.11,z])
    if(main){
      for(const [a,b,c] of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]))
        tri(roof[a],roof[b],roof[c],'#d6d3c9',true)
    }
    edges.forEach(({at,L,a,b},n)=>{
      const m=L/2,low=Math.min(B.base,ground(...at(0,0)),ground(...at(L,0)),floor)-.36
      function put(s,d,y,w,r,t,c){
        const [x,z]=at(s,d)
        box(x,y+r/2,z,w,r,t,Math.atan2(-b,a),c)
      }
      if(!main){
        const [x,z]=edges[0].at(door,-2.55)
        tri(roof[n],roof[(n+1)%4],[x,top+.91,z],['#596066','#414952','#51565a','#64686b'][n],true)
      }
      put(m,0,top-.2,L+.22,.21,.32,trim)
      function panel(l,r,y,h){
        put((l+r)/2,0,y,r-l,h,.19,wall)
        if(main&&L>3)for(let t=floor+.2;t<top-.22;t+=.22)
          if(t>=y&&t<y+h)put((l+r)/2,.1,t,r-l,.018,.024,'#787e61')
      }
      if(n)panel(0,L,low,top-low)
      else{
        panel(0,door-.96,low,top-low)
        panel(door+.96,L,low,top-low)
        panel(door-.96,door+.96,floor+2.17,top-floor-2.17)
        put(door,0,low,1.92,floor-low,.22,'#79746b')
        for(const side of [-1,1]){
          put(door+side*.94,0,floor,.11,2.2,.32,trim)
          put(door+side*.85,-.52,floor,.08,2.14,.9,trim)
          put(door+side*.8,-.54,floor+.9,.035,1.06,.67,glass)
        }
        put(door,0,floor+2.14,2.1,.13,.35,trim)
        for(let k=0;k<3;k++)put(door,.3+k*.34,floor-.16-k*.13,2.45,.16,.42,k?'#998d80':'#734f47')
      }
      function sash(s,y,w,d=.13){
        put(s,d,y,w,1.53,.12,trim)
        put(s,d+.07,y+.09,w-.15,1.34,.04,glass)
        put(s,d+.1,y+.88,w,.055,.045,trim)
        put(s,d+.05,y-.05,w+.11,.09,.25,trim)
      }
      if(n){
        const count=Math.floor(L/3.3)
        for(let k=0;k<count;k++)for(let level=0;level<(main?2:1);level++)
          sash((k+.5)*L/count,floor+.72+level*3,1.16)
      }else if(main){
        for(const s of [.29,.44])sash(L*s,floor+.69,.98)
        put(m,.25,floor+2.73,4.23,2.81,.49,wall)
        put(m,.28,floor+2.71,4.38,.11,.62,trim)
        for(const shift of [-1.43,0,1.43])sash(m+shift,floor+3.57,shift?1:1.81,.54)
        for(let side of [-1,1]){
          const s=door+side*1.18
          for(const d of [.2,1])put(s,d,floor-.28,.052,1.12,.052,iron)
          put(s,.6,floor+.82,.06,.06,.87,iron)
        }
        for(let k=0;k<10;k++){
          const d=1.22+k*.51
          for(const [l,r,c] of [[0,door-.7,'#869958'],[door-.7,door+.7,'#bdafa0'],[door+.7,L,'#8c9d60']]){
            const s=(l+r)/2
            put(s,d,ground(...at(s,d))-.075,r-l,.104,.52,c)
          }
        }
        for(let k=0;k<6;k++){
          const s=L*.22+k*.32
          put(s,.74,ground(...at(s,.74)),.39,1.05+.08*Math.sin(k*4),.83,k%2?'#48582e':'#526536')
        }
      }
    })
  }
  replaceDefault(cell,h,{id:main?'hilgard826209181':'hilgard826209132',height:main?6.9:3.25,draw,blockedAt})
}
