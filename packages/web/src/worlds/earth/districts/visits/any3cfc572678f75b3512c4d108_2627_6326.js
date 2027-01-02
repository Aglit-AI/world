// Virginia at La Loma. OSM contributors, Google aerial, Aug 2022 and Jan 2019 street views.
// Rear elevations, porch behind foliage, floor heights and planting extents inferred.
import {installed,replaceDefault} from '../outline.js'

const plans=[[[3739,3248],[3742,3262],[3746,3261],[3749,3280],[3723,3284],[3720,3265],[3725,3265],[3723,3250]],[[3800,3278],[3787,3280],[3784,3261],[3822,3254],[3824,3271],[3799,3275]],[[3842,3251],[3844,3265],[3841,3265],[3842,3272],[3825,3275],[3824,3271],[3822,3254]]]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  plans.forEach((plan,k)=>{
    const target=plan.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
    const matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      // The vector tile simplifies the shared wall on the La Loma corner.
      const points=k===2&&h.rim[0].length===6?target.filter((_,n)=>n!==5):target
      if(h.rim[0].length!==points.length)continue
      const ring=points.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(u-x,v-z)<.8))
      if(ring.every(Boolean)&&new Set(ring).size===points.length)matches.push({cell,h,ring})
    }
    if(matches.length!==1)return
    const [{cell,h,ring}]=matches
    if(installed(h)||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||
       h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.hidden||h.lift||h.tiered||
       h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.front?.entrance!=null||
       h.reconstruction||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
    const front=[3,0,3][k],corner=k===2,porch=k===0
    const edges=ring.map(([x,z],n)=>{
      const [u,v]=ring[(n+1)%ring.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
      const door=n===front?L*(corner?.76:porch?.36:.72):null
      return {x,z,L,a,b,door,at:(s,d)=>[x+s*a+b*d,z+s*b-a*d]}
    })
    function blockedAt(x,z){
      return edges.some(({x:u,z:v,L,a,b,door})=>{
        const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
        return s>-.11&&s<L+.11&&Math.abs(d)<.16&&(door===null||Math.abs(s-door)>.66)
      })
    }
    function draw(B,{box,tri,ground,glassSheet,T}){
      const wall=['#d2bb9b','#eee9da','#d9cf9f'][k],trim=porch?'#593e30':'#49483e',brick='#985744'
      const top=B.eave,base=B.base,deck=base+[.88,1.45,2.65][k]
      // Close the footprint at the occupied levels without filling the rooms.
      const surfaces=T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[])
      const slab=(y,color)=>{
        for(const face of surfaces)tri(...face.map(i=>[ring[i][0],y,ring[i][1]]),color,true)
      }
      slab(deck,'#95806a')
      if(corner)slab(base,'#998f81')
      if(porch)slab(deck+2.93,'#96816b')
      slab(top-.03,'#e2dbcc')
      edges.forEach(({L,a,b,at,door},n)=>{
        const put=(s,d,y,w,r,t,c)=>{
          if(w<=0||r<=0)return
          const [x,z]=at(s,d)
          box(x,y+r/2,z,w,r,t,Math.atan2(-b,a),c)
        }
        const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.4
        const mid=L/2,face=door!==null,gap=corner?1.24:.69
        const sill=face&&corner?ground(...at(door,0)):deck
        // Cut the wall by horizontal bands. The door and upper windows may overlap in plan.
        const voids=[]
        const glass=(s,d,y,w,h)=>{
          const end=u=>{const [x,z]=at(u,d);return [x,y,z]}
          glassSheet(end(s-w/2),end(s+w/2),h)
        }
        if(face){
          voids.push([door-gap,door+gap,sill,sill+2.17])
          for(const sign of [-1,1])put(door+sign*gap,-.22,sill,.1,2.19,.62,trim)
          put(door,-.24,sill+2.13,2*gap,.09,.64,trim)
          if(corner){
            put(door,-.53,sill,2*gap,2.12,.07,'#b6ad83')
            for(let y=1;y<5;y++)put(door,-.48,sill+y*.42,2.4,.025,.035,trim)
          }else{
            const leaf='#574133'
            put(door,-.53,sill,2*gap,1,.07,leaf)
            put(door,-.53,sill+1.87,2*gap,.25,.07,leaf)
            for(const sign of [-1,1])put(door+sign*(gap+.445)/2,-.53,sill+1,gap-.445,.87,.07,leaf)
            glass(door,-.53,sill+1,.89,.87)
          }
        }
        put(mid,.06,top-.17,L+.15,.18,.32,trim)
        const party=(k===1&&n===3)||(corner&&n===ring.length-2)
        const pane=(s,y,w,r)=>{
          const l=s-w/2,u=s+w/2
          voids.push([l,u,y,y+r])
          for(const jamb of [l+.032,u-.032])put(jamb,.016,y,.064,r,.15,trim)
          for(const rail of [y+.032,y+r-.032])put(s,.016,rail-.032,w-.128,.064,.15,trim)
          glass(s,-.032,y+.064,w-.128,r-.128)
          put(s,.024,y+.064,.041,r-.128,.055,trim)
          put(s,.115,y-.06,w+.19,.08,.23,'#dfd7bf')
          if(porch)put(s,.024,y+r*.65,w-.128,.04,.055,trim)
        }
        if(face&&corner){
          pane(L*.31,deck+.89,2.44,1.06)
          pane(door,deck+.08,1.58,1.96)
        }else if(!party&&L>1.8){
          const count=Math.max(1,Math.floor(L/2.35))
          for(let t=0;t<count;t++){
            const s=(t+.5)*L/count
            if(!face||Math.abs(s-door)>1.34)pane(s,deck+.68,1.03,1.52)
            if(porch)pane(s,deck+3.26,.99,1.19)
          }
        }
        const levels=[...new Set([low,top,...voids.flatMap(v=>v.slice(2)).filter(y=>y>low&&y<top)])].sort((a,b)=>a-b)
        voids.sort((a,b)=>a[0]-b[0])
        for(let j=1;j<levels.length;j++){
          const y=levels[j-1],head=levels[j]
          let left=0
          const strip=right=>put((left+right)/2,0,y,right-left,head-y,.2,wall)
          for(const [l,r,bottom,cap] of voids){
            if(bottom>=head||cap<=y)continue
            strip(l)
            left=Math.max(left,r)
          }
          strip(L)
        }
        if(face&&porch)put(door,.106,low,gap*2,sill-low,.025,brick)
        if(!face)return
        const depth=corner?1.66:porch?1.13:.49
        put(mid,depth/2,deck-.19,L+.2,.19,depth,trim)
        for(const s of [.15,mid,L-.15]){
          const foot=ground(...at(s,depth))
          put(s,depth,foot-.15,.16,deck-foot+.15,.16,trim)
          if(porch)put(s,depth,deck,.17,2.53,.17,wall)
        }
        if(porch)put(mid,depth/2,deck+2.47,L+.22,.22,depth+.48,'#784b38')
        if(corner||porch){
          for(let j=0;j<=L/.18;j++){
            const s=j*.18
            if(corner||Math.abs(s-door)>.84)put(s,depth,deck,.035,.88,.04,trim)
          }
          for(const y of [.08,.91]){
            if(corner)put(mid,depth,deck+y,L,.07,.1,trim)
            else for(const [l,r] of [[0,door-.84],[door+.84,L]])put((l+r)/2,depth,deck+y,r-l,.07,.1,trim)
          }
        }
        const run=corner?3:2.28,start=corner?0:depth
        const bottom=ground(...at(door,start+run)),steps=corner?12:Math.max(3,Math.ceil((deck-bottom)/.17))
        for(let t=0;t<steps;t++){
          const d=start+run*(t+.5)/steps,g=ground(...at(door,d)),y=corner?g+.025:deck-(deck-bottom)*t/steps
          put(door,d,g-.12,corner?2.64:1.55,y-g+.12,run/steps+.01,corner?'#aba497':brick)
          if(!corner)for(const side of [-.76,.76]){
            put(door+side,d,y,.045,.85,.045,trim)
            put(door+side,d,y+.81,.065,.07,run/steps+.04,trim)
          }
        }
        const width=door-(corner?1.48:.95)
        for(let t=0;t<width/.35;t++){
          const s=t*.35,d=depth+.53+.18*Math.sin(t),y=ground(...at(s,d))
          put(s,d,y-.12,.37,.17,1.05,'#667342')
          put(s,d+.54,y-.08,.36,.22,.12,porch?brick:'#725442')
          for(let m=0;m<11;m++){
            const [x,z]=at(s,d),[u,v]=at(s+.32*Math.sin(m*4),d+.39*Math.cos(m*4))
            tri([x-.12,y,z],[u,y+.35+.38*Math.cos(t+m)**2,v],[x+.15,y+.09,z],['#536134','#788449','#94a057'][m%3],true)
          }
        }
      })
      // Separate ridges over the front volume and the setback wing.
      const {L,at}=edges[front]
      function hip(l,r,near,far,rise){
        const point=(s,d,y=0)=>{const [x,z]=at(s,-d);return [x,top+y,z]}
        const inset=Math.min((r-l)*.43,(far-near)*.42)
        const p=[point(l,near),point(r,near),point(r,far),point(l,far)]
        const q=point(l+inset,(near+far)/2,rise),v=point(r-inset,(near+far)/2,rise)
        const c=porch?['#754737','#98654e']:corner?['#474841','#595953']:['#9e6a49','#b78059']
        for(const [a,b,d,n] of [[p[0],p[1],q,0],[q,p[1],v,0],[p[1],p[2],v,1],[p[2],p[3],v,1],[v,p[3],q,1],[p[3],p[0],q,0]])tri(a,b,d,c[n],true)
      }
      if(porch){hip(-.31,L+.31,-.3,9.35,2.36);hip(1.59,L-1.99,7.1,16.5,2)}
      else if(corner)hip(-.29,L+.1,-.27,10.65,.91)
      else {hip(-.2,L+.3,-.25,9.32,1.4);hip(-12.1,.55,1.11,9.32,1.35)}
      const [x,z]=at(.63,-2.15)
      box(x,top+.35,z,.74,3.3,.71,0,brick)
    }
    replaceDefault(cell,h,{id:'virginia-'+[826209161,826209165,826209172][k],height:[6.34,4.45,5.61][k],draw,blockedAt})
  })
}
