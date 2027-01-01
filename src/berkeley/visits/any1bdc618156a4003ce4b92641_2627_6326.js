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
  function draw(B,{box,tri,ground,T,glassSheet}){
    const trim='#eee9d9',wall=main?'#929974':'#aaa998',iron='#434744'
    const floor=ground(...edges[0].at(door,0))+.39
    const top=Math.max(B.eave,floor+(main?6.3:2.9))
    const roof=p.map(([x,z])=>[x,top-.11,z])
    const faces=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[])
    for(const face of faces){
      function slab(y,color){
        const vertices=face.map(i=>[p[i][0],y,p[i][1]])
        tri(...vertices,color,true)
      }
      slab(floor,'#ab9072')
      if(main){
        slab(floor+2.87,'#e2d9ca')
        slab(floor+2.98,'#ac9277')
        slab(top-.11,'#d6d3c9')
      }
      slab(top-.19,'#e6e0d4')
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
      function panel(l,r,y,h,depth=0){
        put((l+r)/2,depth,y,r-l,h,.19,wall)
        if(main&&L>3)for(let t=floor+.2;t<top-.22;t+=.22)
          if(t>=y&&t<y+h)put((l+r)/2,depth+.1,t,r-l,.018,.024,'#787e61')
      }
      // Split each course at the jambs, including the projecting upper bay.
      function course(bottom,head,openings,depth=0,left=0,right=L){
        let cursor=left
        for(const [s,w] of openings){
          const l=s-w/2,r=s+w/2
          if(l>cursor)panel(cursor,l,bottom,head-bottom,depth)
          cursor=r
        }
        if(cursor<right)panel(cursor,right,bottom,head-bottom,depth)
      }
      function windows(list,sill,depth=0,left=0,right=L){
        course(sill,sill+1.53,list,depth,left,right)
        for(const [s,w] of list){
          const l=s-w/2,r=s+w/2
          for(const jamb of [l+.035,r-.035])put(jamb,depth,sill,.07,1.53,.18,trim)
          for(const y of [sill,sill+1.46])put(s,depth,y,w-.14,.07,.18,trim)
          put(s,depth+.06,sill+.88,w-.14,.045,.06,trim)
          put(s,depth+.05,sill-.055,w+.08,.06,.24,trim)
          const point=u=>{const [x,z]=at(u,depth-.025);return [x,sill+.07,z]}
          glassSheet(point(l+.07),point(r-.07),1.39)
        }
      }
      const count=Math.floor(L/3.3)
      const sideLights=Array.from({length:count},(_,k)=>[(k+.5)*L/count,1.16])
      if(n){
        let bottom=low
        for(let level=0;level<(main?2:1);level++){
          const sill=floor+.72+level*3
          panel(0,L,bottom,sill-bottom)
          windows(sideLights,sill)
          bottom=sill+1.53
        }
        panel(0,L,bottom,top-bottom)
      }else{
        const left=door-.96,right=door+.96
        if(main){
          panel(0,left,low,floor+.69-low)
          windows([[L*.28,.93],[L*.43,.93]],floor+.69,0,0,left)
          panel(0,left,floor+2.22,.51)
          panel(right,L,low,floor+2.73-low)
          panel(left,right,floor+2.17,.56)
        }else{
          panel(0,left,low,top-low)
          panel(right,L,low,top-low)
          panel(left,right,floor+2.17,top-floor-2.17)
        }
        put(door,0,low,1.92,floor-low,.22,'#79746b')
        for(const side of [-1,1]){
          put(door+side*.94,0,floor,.11,2.2,.32,trim)
          const jamb=door+side*.91
          for(const [y,h] of [[0,.9],[1.96,.18]])put(jamb,-.52,floor+y,.08,h,.9,trim)
          for(const d of [-.91,-.13])put(jamb,d,floor+.9,.08,1.06,.12,trim)
          const pt=d=>{const [x,z]=at(jamb,d);return [x,floor+.9,z]}
          glassSheet(pt(-.85),pt(-.19),1.06)
        }
        put(door,0,floor+2.14,2.1,.13,.35,trim)
        for(let k=0;k<3;k++)put(door,.3+k*.34,floor-.16-k*.13,2.45,.16,.42,k?'#998d80':'#734f47')
      }
      if(!n&&main){
        const left=m-2.115,right=m+2.115
        for(const [l,r] of [[0,left],[right,L]])panel(l,r,floor+2.73,top-floor-2.73)
        panel(left,right,floor+5.54,top-floor-5.54)
        for(const s of [left,right])put(s,.23,floor+2.73,.12,2.81,.55,wall)
        for(const y of [2.73,5.45])put(m,.23,floor+y,4.23,.09,.55,trim)
        panel(left,right,floor+2.73,.84,.46)
        windows([[m-1.43,1],[m,1.81],[m+1.43,1]],floor+3.57,.46,left,right)
        panel(left,right,floor+5.1,.44,.46)
        put(m,.28,floor+2.71,4.38,.11,.62,trim)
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
