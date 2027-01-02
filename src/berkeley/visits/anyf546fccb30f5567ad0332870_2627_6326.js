// Cedar at Hawthorne. OSM contributors, March 2025 street imagery and aerial.
// Rear openings, heights, roof returns and planting dimensions inferred.
import {installed,replaceDefault} from '../outline.js'
import {ShapeUtils,Vector2} from 'three'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  fit(827135490,[[5734,1988],[6531,2167],[6686,1057],[5712,839],[5649,1285],[5413,1232],[5505,578],[4389,328],[4235,1432],[4910,1584],[4941,1368],[5135,1412],[5047,2038],[5673,2425]])
  fit(1221736363,[[4378,-423],[4337,31],[4866,109],[4907,-346]],true)
  function fit(id,coords,garage=false){
    const target=coords.map(([y,x])=>frame.position(37.879+y/1e7,-122.262-x/1e7))
    const matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(h.rim?.length!==1||r.length!==target.length)continue
      const p=target.map(([x,z])=>r.find(([a,b])=>Math.hypot(x-a,z-b)<.85))
      if(p.every(Boolean)&&new Set(p).size===r.length)matches.push({cell,h,p})
    }
    if(matches.length!==1)return
    const [{cell,h,p}]=matches
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
      h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
      h.mappedPost||h.entryId||h.heritage||h.residence||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
    const front=garage?0:7
    const edges=p.map(([x,z],k)=>{
      const [u,v]=p[(k+1)%p.length],w=Math.hypot(u-x,v-z),a=(u-x)/w,b=(v-z)/w
      // Clockwise in map coordinates. Positive d faces the street.
      return {w,yaw:Math.atan2(-b,a),at:(s,d)=>[x+b*d+a*s,z-a*d+b*s],
        local:(X,Z)=>[(X-x)*a+(Z-z)*b,(X-x)*b-(Z-z)*a]}
    })
    const W=edges[front].w,H=garage?3.1:8.65
    const door=garage?W/2:W*.81,half=garage?W/2-.32:.57
    function blockedAt(x,z){
      return edges.some(({local,w},k)=>{
        const [s,d]=local(x,z)
        return s>=-.09&&s<=w+.09&&Math.abs(d)<.14&&(k!==front||Math.abs(s-door)>half)
      })
    }
    function draw(B,{box,tri,ground,glassSheet}){
      const wall='#f1ece0',trim='#d9cfb9',iron='#393831',tile='#ae6244'
      const base=B.base,top=garage?B.eave:B.eave-2.17
      const vertex=([x,z],y)=>[x,y,z]
      const face=(a,b,c,color)=>tri(a,b,c,color,true)
      const panel=(a,b,c,d,color)=>{face(a,b,c,color);face(a,c,d,color)}
      for(const [a,b,c] of ShapeUtils.triangulateShape(p.map(q=>new Vector2(...q)),[])){
        for(const level of garage?[base]:[base,base+2.79])
          face(vertex(p[a],level),vertex(p[b],level),vertex(p[c],level),'#ae9175')
        face(vertex(p[a],top),vertex(p[b],top),vertex(p[c],top),garage?'#999184':'#bd9278')
      }
      edges.forEach(({at,w,yaw},k)=>{
        const part=(s,d,y,width,height,depth,color)=>{
          const [x,z]=at(s,d)
          if(width>0&&height>0)box(x,y,z,width,height,depth,yaw,color)
        }
        const bottom=Math.min(base,...[0,w/2,w].map(s=>ground(...at(s,0))))-.25
        const cuts=[]
        const grade=ground(...at(door,.18))
        const sill=grade+(garage?0:.76)
        if(k===front){
          cuts.push([door-half,door+half,bottom,sill+(garage?2.55:2.18)])
          if(!garage){
            // Preserve the recessed leaf with a clear inset light.
            const oak='#59453b'
            part(door,-.24,sill+.5625,1.14,1.125,.08,oak)
            part(door,-.24,sill+2.0175,1.14,.285,.08,oak)
            for(const side of [-1,1])part(door+side*.475,-.24,sill+1.5,.19,.75,.08,oak)
            const corner=s=>vertex(at(s,-.24),sill+1.125)
            glassSheet(corner(door-.38),corner(door+.38),.75)
            for(let t=0;t<5;t++)part(door,.2+t*.29,grade+.076*(5-t),1.45,.152*(5-t),.31,'#86513e')
            for(const side of [-1,1]){
              for(let t=0;t<5;t++)part(door+side*.71,.2+t*.29,sill+.42-.152*t,.035,.9,.035,iron)
              for(let t=0;t<16;t++)part(door+side*.71,.17+t*.08,sill+.89-.042*t,.05,.07,.1,iron)
            }
            part(door,.4,sill+2.33,1.87,.13,1.02,tile)
          }
        }
        function sash(s,y,width){
          const l=s-width/2,r=s+width/2
          cuts.push([l,r,y-.715,y+.715])
          for(const x of [l,r])part(x,.015,y,.075,1.53,.205,trim)
          for(const dy of [-.745,.745])part(s,.025,y+dy,width,.07,.21,trim)
          const corner=x=>vertex(at(x,-.036),y-.715)
          glassSheet(corner(l),corner(r),1.43)
          const n=Math.max(2,Math.round(width/.76))
          for(let j=1;j<n;j++)part(l+j*width/n,-.005,y,.048,1.43,.075,wall)
          part(s,0,y-.07,width,.043,.073,wall)
          part(s,.085,y-.78,width+.26,.094,.24,trim)
        }
        const split=w*.528
        if(!garage&&k===front){
          sash(w*.256,base+4.24,1.78);sash(w*.256,base+7.15,1.78)
          sash(w*.335,base+1.51,.88);sash(w*.766,base+4.51,2.97)
        }else if(!garage){
          const n=Math.floor(w/2.65)
          for(let j=0;j<n;j++)for(const y of [2.1,5.36])sash((j+.5)*w/n,base+y,1.38)
        }
        // Each jamb splits the entire depth of the shell, including the inner face.
        const tower=!garage&&k===front
        const xs=[0,w,...(tower?[split]:[]),...cuts.flatMap(c=>c.slice(0,2))].sort((a,b)=>a-b)
        for(let i=1;i<xs.length;i++){
          const l=xs[i-1],r=xs[i],m=(l+r)/2
          if(r-l<1e-6)continue
          const cap=tower&&m<split?B.eave:top
          let y=bottom
          for(const [,,lo,hi] of cuts.filter(([a,b])=>m>a&&m<b).sort((a,b)=>a[2]-b[2])){
            const end=Math.min(lo,cap)
            if(end>y)part(m,0,(y+end)/2,r-l,end-y,.19,wall)
            y=Math.max(y,hi)
          }
          if(cap>y)part(m,0,(y+cap)/2,r-l,cap-y,.19,wall)
        }
        const start=tower?split:0
        part((w+start)/2,0,top-.08,w-start+.12,.16,.33,trim)
        if(garage&&k!==front){
          part(w/2,0,top+.92,w,.05,.05,iron)
          for(let s=.12;s<w;s+=.23)part(s,0,top+.46,.027,.92,.027,iron)
        }
      })
      if(garage)return
      const {at,yaw}=edges[front]
      const V=(s,d,y)=>vertex(at(s,d),y)
      function gable(l,r,depth,y,rise){
        const mid=(l+r)/2
        for(const d of [.15,-depth])face(V(l,d,y),V(r,d,y),V(mid,d,y+rise),wall)
        for(const edge of [l,r]){
          const bands=Math.ceil(Math.abs(mid-edge)/.19)
          const roof=(t,d)=>V(edge+(mid-edge)*t,d,y+rise*t)
          for(let j=0;j<bands;j++){
            const a=j/bands,b=(j+1)/bands
            panel(roof(a,.23),roof(b,.23),roof(b,-depth),roof(a,-depth),[tile,'#bb7554','#c78460'][j%3])
          }
        }
      }
      // The east gable rises one window above the west eaves.
      const tower=W*.528,depth=10.1,high=B.eave
      for(const s of [.04,tower-.04]){
        const [x,z]=at(s,-depth/2)
        box(x,(top+high)/2,z,.15,high-top,depth,yaw,wall)
      }
      const [rx,rz]=at(tower/2,-depth)
      box(rx,(top+high)/2,rz,tower,high-top,.14,yaw,wall)
      gable(-.12,tower+.12,depth,high,1.17)
      // Lower cross roof along the western half.
      for(let j=0;j<26;j++){
        const a=W*.53+j*W*.47/26,b=a+W*.47/26
        panel(V(a,.22,top+.025),V(b,.22,top+.025),V(b,-3,top+.94),V(a,-3,top+.94),j%2?tile:'#c68764')
      }
      const end=V(W,-3,top+.94)
      face(V(W,.22,top),end,V(W,-5.3,top),wall)
      panel(V(tower,-3,top+.94),end,V(W,-5.3,top),V(tower,-5.3,top),tile)
      for(let j=0;j<7;j++){
        const [x,z]=at(tower+.34+j*.64,.16)
        box(x,top-.2,z,.105,.14,.43,yaw,'#b8a48c')
      }
      // Rear wing, set back across the small court.
      const rear=edges[1]
      for(let i=0;i<2;i++){
        const point=(d,s)=>vertex(rear.at(s,d),top+.03+(d===-4?1.22:0))
        const a=-4*i,b=a-4
        panel(point(a,0),point(a,rear.w),point(b,rear.w),point(b,0),i?tile:'#c48760')
      }
      // Curved head over the side passage. Leave a full walking gap.
      const [gx,gz]=at(-1.39,0),spring=ground(gx,gz)+2.2
      for(let i=0;i<20;i++){
        const s=-2.78+(i+.5)*2.78/20
        const low=spring+Math.sqrt(Math.max(0,1.28**2-(s+1.39)**2))
        const [x,z]=at(s,0)
        box(x,(low+spring+1.42)/2,z,.142,spring+1.42-low,.26,yaw,wall)
      }
      for(const s of [-2.7,-.07]){
        const [x,z]=at(s,0)
        box(x,spring-1.1,z,.15,2.22,.26,yaw,wall)
      }
      for(let j=0;j<6;j++){
        const [x,z]=at(-1.39,-.18-j*.32)
        box(x,spring-2.2+.075*(j+1),z,2.22,.15*(j+1),.33,yaw,'#77736d')
      }
      // Low planting along Cedar, broken at the entry and driveway.
      for(const s of [1.2,2.1,3.1,4.2,5.1,6.1,W-.52]){
        if(Math.abs(s-door)<1.25)continue
        const [x,z]=at(s,1.1),g=ground(x,z)
        box(x,g+.07,z,.95,.14,1.12,yaw,'#665341')
        for(let j=0;j<7;j++){
          const a=j*2.4,h=.42+.21*Math.cos(j+s)+.18
          box(x+.31*Math.cos(a),g+h/2+.1,z+.32*Math.sin(a),.48,h,.47,a,['#56632f','#69773c','#40512c'][j%3])
        }
      }
    }
    replaceDefault(cell,h,{id:'cedarHawthorne'+id,height:H,draw,blockedAt})
    return true
  }
}
