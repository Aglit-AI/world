// Euclid at Hilgard. OSM contributors, Esri imagery and March 2025 Street View.
// Rear bays, heights, planting and depths behind the street walls are inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [id,lat,lon,width,depth,H] of [
    [826243050,37.879059,-122.260756,7,15,9.1],
    [826243051,37.878959,-122.260716,10.7,21,6.6],
    [826243053,37.878817,-122.260681,23,11,9.6]
  ]){
    const corner=id===826243053, tan=id===826243051
    const yaw=corner?.155:.15-Math.PI/2,c=Math.cos(yaw),s=Math.sin(yaw)
    const [cx,cz]=frame.position(lat,lon)
    const local=(x,z)=>[(x-cx)*c-(z-cz)*s,(x-cx)*s+(z-cz)*c]
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||!h.rim[0].length)continue
      const r=h.rim[0].map(p=>local(...p)),xs=r.map(p=>p[0]),zs=r.map(p=>p[1])
      const l=Math.min(...xs),a=Math.max(...xs),b=Math.min(...zs),f=Math.max(...zs)
      if(Math.abs(l+a)<3&&Math.abs(b+f)<3&&Math.abs(a-l-width)<2&&Math.abs(f-b-depth)<2)
        hits.push({cell,h,l,a,b,f})
    }
    if(hits.length!==1)continue
    const {cell,h,l,a,b,f}=hits[0]
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
       h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
       h.mappedPost||h.entryId||h.entry||h.residence||h.outlets?.length||
       [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4))continue
    const w=a-l,d=f-b,m=(a+l)/2,n=(b+f)/2,door=l+w*(corner?.51:tan?.12:.17)
    const blockedAt=(X,Z)=>{
      const [x,z]=local(X,Z)
      if(tan&&z>f&&z<f+2.1&&(Math.abs(x-l-w*.49)<2.18||Math.abs(x-l-w*.85)<1.29))return true
      if(corner&&Math.abs(z-f-3.28)<.19&&x>l+w*.14+1.7&&x<a-.3&&Math.abs(x-door)>1)return true
      if(x<l-.1||x>a+.1||z<b-.1||z>f+.1)return false
      if(Math.abs(x-door)<.72&&z>f-.94)return false
      return true
    }
    function draw(shell,{box,tri,quad,ground,glassSheet}){
      const pos=(x,y,z)=>[cx+c*x+s*z,shell.base+y,cz-s*x+c*z]
      const block=(x,y,z,u,v,t,color)=>box(...pos(x,y,z),u,v,t,yaw,color)
      const grade=(x,z)=>{const [X,,Z]=pos(x,0,z);return ground(X,Z)-shell.base}
      const wall=tan?0xc5a881:corner?0xf2eadd:0xddd2bd,trim=corner?0x725740:0xf1e4cf
      const wood=tan?0x744839:0x604837,roof=corner?0xad5f3c:tan?0x746352:0x999690
      const floor=H-6.25, foot=Math.min(-.5,grade(l,f),grade(a,f),grade(l,b),grade(a,b))-.4
      function panel(x1,x2,y1,y2,z=f){
        if(x2>x1&&y2>y1)block((x1+x2)/2,(y1+y2)/2,z,x2-x1,y2-y1,.16,wall)
      }
      // Each slab leaves a clear volume up to the next ceiling.
      for(const y of [floor,floor+3.04])block(m,y-.085,n,w-.16,.17,d-.16,0xbda98d)
      block(m,H-.22,n,w-.16,.07,d-.16,0xe4d9c8)
      // Fill above the spring line with individual curved spandrels.
      function arch(x,r,y,z){
        for(let k=0;k<16;k++){
          const point=t=>pos(x-r*Math.cos(t),y+r*Math.sin(t),z)
          const A=point(k*Math.PI/16),B=point((k+1)*Math.PI/16)
          quad(A,B,[B[0],shell.base+y+r,B[2]],[A[0],shell.base+y+r,A[2]],wall,true)
        }
      }
      const garage=corner?l+w*.14:tan?l+w*.49:l+w*.53
      const bays=corner?[[garage,1.38]]:tan?[[garage,2.05],[l+w*.85,1.16]]:[[garage,1.02],[l+w*.84,.94]]
      if(!tan){
        let start=l
        for(const [x,r] of bays){
          const y=Math.min(floor-.14,grade(x,f)+2.55)
          panel(start,x-r,foot,floor)
          panel(x-r,x+r,y,floor)
          if(corner)arch(x,r,y-r,f+.08)
          block(x,(foot+y)/2,f-.14,2*r,y-foot,.14,corner?wood:0xc5b9aa)
          for(let k=1;k<10;k++)block(x-r+k*r/5,(foot+y)/2,f-.06,.021,y-foot,.03,0x897561)
          start=x+r
        }
        panel(start,a,foot,floor)
      }else panel(l,a,foot,floor)
      // Wall coordinates run along the opening. Positive depth faces the street.
      function elevation(axis,origin,sign,left,right,openings,base){
        const point=(u,y,v)=>axis?pos(origin+sign*v,y,u):pos(u,y,origin+sign*v)
        function piece(u0,u1,y0,y1,v,t,color){
          if(u1<=u0||y1<=y0)return
          const span=u1-u0
          box(...point((u0+u1)/2,(y0+y1)/2,v),axis?t:span,y1-y0,axis?span:t,yaw,color)
        }
        for(const level of [0,1]){
          const bottom=level?floor+3.04:base,top=level?H:floor+3.04
          let cursor=left
          for(const [center,width,bars,bay,entry] of openings(level)){
            const lo=center-width/2,hi=center+width/2
            const sill=entry?floor:floor+.775+level*3.04,head=sill+(entry?2.7:1.75)
            piece(cursor,lo,bottom,top,0,.16,wall)
            piece(lo,hi,bottom,sill,0,.16,wall)
            piece(lo,hi,head,top,0,.16,wall)
            cursor=hi
            if(entry)continue
            const face=bay?.78:0
            if(bay){
              for(const u of [lo,hi])piece(u-.065,u+.065,sill,head,.39,.78,wood)
              for(const y of [sill,head])piece(lo-.1,hi+.1,y-.08,y+.08,.39,.8,wood)
            }
            glassSheet(point(lo,sill,face-.035),point(hi,sill,face-.035),head-sill)
            for(const u of [lo,hi])piece(u-.052,u+.052,sill-.06,head+.06,face+.03,.17,trim)
            for(let k=1;k<bars;k++){
              const u=lo+width*k/bars
              piece(u-.026,u+.026,sill,head,face,.08,trim)
            }
            piece(lo,hi,sill+1.17,sill+1.22,face,.08,trim)
            piece(lo-.1,hi+.1,head,head+.1,face+.04,.17,trim)
            piece(lo-.12,hi+.12,sill-.12,sill,face+.055,.24,trim)
          }
          piece(cursor,right,bottom,top,0,.16,wall)
        }
      }
      elevation(false,f,1,l,a,level=>{
        const windows=[]
        if(!level)windows.push([door,1.5,0,false,true])
        for(const t of (corner?[.14,.34,.51,.67,.87]:tan?[.45,.79]:[.17,.68])){
          if(!level&&(tan||Math.abs(l+t*w-door)<1))continue
          const bay=corner&&t===.87&&!level
          windows.push([l+t*w,corner?(bay?3.2:2.18):t===.17?.93:2.65,bay?4:3,bay])
        }
        return windows.sort((u,v)=>u[0]-v[0])
      },floor)
      elevation(false,b,-1,l,a,()=>[1,2,3].map(k=>[l+w*k/4,1.34,2]),foot)
      for(const side of [-1,1]){
        const count=Math.floor(d/3.6)
        elevation(true,side<0?l:a,side,b,f,()=>Array.from({length:count},
          (_,k)=>[b+(k+.5)*d/count,1.37,2]),foot)
      }
      arch(door,.75,floor+1.95,f+.08)
      for(const x of [door-.75,door+.75])block(x,floor+1.35,f-.5,.1,2.7,1,wall)
      block(door,floor+2.7,f-.5,1.5,.08,1,wall)
      // Fixed closed leaf, with an inset light and the original collision stop.
      for(const sign of [-1,1])block(door+sign*.5875,floor+1.35,f-1,.325,2.7,.12,wood)
      block(door,floor+.425,f-1,.85,.85,.12,wood)
      block(door,floor+2.475,f-1,.85,.45,.12,wood)
      glassSheet(pos(door-.425,floor+.85,f-1),pos(door+.425,floor+.85,f-1),1.4)
      block(door,floor-.08,f-.35,1.6,.16,1.5,trim)
      if(tan){
        const top=floor+2.67
        block(m,top,f+1,w,.18,2.3,trim)
        for(const [x,r] of bays){
          block(x,(foot+top)/2,f+1,2*r+.26,top-foot,2,wall)
          block(x,top-1.25,f+2.02,r*2,2.32,.1,wood)
          block(x,top-1.3,f+2.09,r*2-.19,2.18,.05,0xc9b097)
        }
      }
      block(m,H-.1,n,w+.34,.2,d+.35,roof)
      if(tan||corner){
        const ridge=H+(corner?1.57:1.12)
        for(const z of [b-.3,f+.3]){
          quad(pos(l-.24,H,z),pos(a+.24,H,z),pos(a+.24,ridge,n),pos(l-.24,ridge,n),roof,true)
          block(m,H,z,w+.5,.16,.17,roof)
        }
        for(const x of [l,a])tri(pos(x,H,b-.3),pos(x,H,f+.3),pos(x,ridge,n),wall,true)
        block(m,ridge,n,w+.55,.17,.21,roof)
        if(corner){
          const x=a-w*.13
          tri(pos(a-w*.26,H,f+.1),pos(a,H,f+.1),pos(x,H+1.6,f+.1),wall,true)
          for(const u of [a-w*.26,a])quad(pos(u,H,f+.24),pos(x,H+1.65,f+.24),pos(x,H+1.65,n),pos(u,H,n),roof,true)
          for(const [u,y,len] of [[door,floor,2.24],[x,floor+3.03,3.74]]){
            block(u,y,f+.55,len,.16,1.1,wood)
            block(u,y+.94,f+1,len,.09,.1,wood)
            for(let k=0;k<=14;k++)block(u+len*(k/14-.5),y+.47,f+1,.075,.94,.08,wood)
          }
        }
      }else for(const z of [f,b])block(m,H+.13,z,w,.36,.2,wall)
      // Follow the sloping approach from the landing to the garden path.
      const run=tan?2.4:2.8,low=grade(door,f+run),rise=floor-low
      const steps=Math.max(1,Math.ceil(Math.abs(rise)/.19))
      const rail=door-.69,iron=0x544b42
      for(let k=0;k<steps;k++){
        const z=f+run*(1-(k+.5)/steps),y=low+rise*(k+1)/steps
        const bottom=Math.min(y-.16,grade(door-.72,z)-.12,grade(door+.72,z)-.12)
        block(door,(bottom+y)/2,z,1.45,y-bottom,run/steps+.012,0xb5a895)
        block(door,y-.025,z+run/steps*.46,1.47,.05,.07,0xddd3be)
        if(steps>1&&(k%3===0||k===steps-1))
          block(rail,y+.43,z,.05,.86,.05,iron)
      }
      if(steps>1){
        const end=(k,dx,dy)=>pos(rail+dx,low+rise*(k+1)/steps+.86+dy,f+run*(1-(k+.5)/steps))
        for(const [x,y,u,v] of [[-.035,0,.035,0],[-.035,-.06,-.035,0],[.035,0,.035,-.06]])
          quad(end(0,x,y),end(steps-1,x,y),end(steps-1,u,v),end(0,u,v),iron,true)
      }
      const atGrade=(x,z)=>pos(x,grade(x,z)+.035,z)
      for(let k=0;k<4;k++){
        const z=f+run+k*.36
        quad(atGrade(door-.74,z),atGrade(door+.74,z),atGrade(door+.74,z+.355),
          atGrade(door-.74,z+.355),tan?0xb77c67:0xbfb7a7,true)
      }
      if(corner){
        // Rubble retaining courses stop short of the garage and entry walk.
        for(const [start,stop] of [[garage+1.7,door-1],[door+1,a-.3]]){
          const count=Math.ceil((stop-start)/.56),size=(stop-start)/count
          for(let k=0;k<count;k++){
            const x=start+(k+.5)*size,z=f+run+.48,g=grade(x,z)
            for(let row=0;row<3;row++)
              block(x,g+.09+row*.19,z+.018*Math.sin(k+row),size-.012,.2,.35,
                [0x775442,0x916e55,0x614b40,0xa08369][(k*3+row)%4])
          }
        }
      }
      for(let k=0;k<7;k++){
        const x=(corner?l+5:tan?a-1.5:l-1.35)+k*.19,z=f+3.16+.11*Math.sin(k*4),y=grade(x,z)
        block(x,y+.1,z,.22,.2,.5,0x83654a)
        for(let q=0;q<9;q++){
          const t=q*2.4+k,r=.17+.08*Math.cos(q)
          tri(pos(x,y+.16,z),pos(x+r*Math.cos(t),y+.39+.16*Math.sin(t*4),z+r*Math.sin(t)),
              pos(x+.09*Math.sin(t),y+.25,z-.09*Math.cos(t)),[0x48643b,0x748342,0x657941][q%3],true)
        }
      }
    }
    replaceDefault(cell,h,{id:'euclid-hilgard-'+id,height:H,draw,blockedAt})
  }
}
