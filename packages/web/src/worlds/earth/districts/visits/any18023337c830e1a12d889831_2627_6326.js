// OSM contributors ways 826243133 / 826243142. Google Maps aerial and
// Euclid Street View July 2024 / March 2025. Heights, rear and side
// windows, occluded landscaping and roof finishes are inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  build(data,frame,false,37.8787828,-122.2611109,10.9,21.2)
  build(data,frame,true,37.8789367,-122.2611548,6.9,11)
}

function build(data,frame,red,lat,lon,width,length){
  const [cx,cz]=frame.position(lat,lon)
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1)continue
    const ring=h.rim[0]
    const u=ring.map(([x,z])=>.99*(x-cx)-.143*(z-cz))
    const v=ring.map(([x,z])=>.143*(x-cx)+.99*(z-cz))
    if([u,v].every((a,k)=>Math.abs(Math.min(...a)+(k?length:width)/2)<1.65 &&
      Math.abs(Math.max(...a)-(k?length:width)/2)<1.65))matches.push({cell,h,ring})
  }
  if(matches.length!==1)return
  const [{cell,h,ring}]=matches
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
     h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
     h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
     h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
     (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const p=ring.slice()
  if(p.reduce((s,[x,z],k)=>s+x*p[(k+1)%p.length][1]-z*p[(k+1)%p.length][0],0)<0)p.reverse()
  const edges=p.map(([x,z],k)=>{
    const [X,Z]=p[(k+1)%p.length],L=Math.hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L
    return {x,z,L,a,b,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
  })
  if(edges.some(e=>e.L<.05))return
  const east=edges.filter(e=>e.b>.88&&e.L>5).sort((r,s)=>r.z-s.z)
  const front=east[0]
  if(!front||front.L<6.8)return
  const door=red?front.L*.59:front.L-1.65
  const floor=red ? .52:2.52,height=floor+6.32
  function blockedAt(x,z){
    return edges.some(e=>{
      const s=(x-e.x)*e.a+(z-e.z)*e.b,d=(x-e.x)*e.b-(z-e.z)*e.a
      return s>-.09&&s<e.L+.09&&Math.abs(d)<.14&&(e!==front||Math.abs(s-door)>.72)
    })
  }
  function draw(B,{box,ground,tri,T}){
    const wall=red?'#ba5945':'#50525b',trim=red?'#893f31':'#292c34',ivory='#dedbd0',iron='#28272a'
    const top=B.eave,f=B.base+floor
    const roof=p.map(([x,z])=>new T.Vector2(x,z))
    // The long south wing at 1640 has a shallow grey ridge. Clip each
    // roof triangle to both slopes, keeping the actual stepped perimeter.
    const wing=red?null:east.find(e=>e!==front&&e.L>8)
    function across(q){
      return (q.x-wing.x)*wing.b-(q.y-wing.z)*wing.a+5.38
    }
    for(const face of T.ShapeUtils.triangulateShape(roof,[])){
      const points=face.map(k=>roof[k])
      if(!wing){
        tri(...points.map(q=>[q.x,top-.14,q.y]),red?'#d8d7cf':'#777b80',true)
        continue
      }
      for(const side of [-1,1]){
        const poly=[]
        points.forEach((q,k)=>{
          const r=points[(k+1)%3],u=side*across(q),v=side*across(r)
          if(u>=0)poly.push(q)
          if(u*v<0)poly.push({x:q.x+(r.x-q.x)*u/(u-v),y:q.y+(r.y-q.y)*u/(u-v)})
        })
        const vertices=poly.map(q=>[q.x,top+.07+Math.max(0,5.38-Math.abs(across(q)))*.205,q.y])
        for(let k=2;k<vertices.length;k++)
          tri(vertices[0],vertices[k-1],vertices[k],side>0?'#646d79':'#87919b',true)
      }
    }
    for(const e of edges){
      const {L,a,b,at}=e
      const low=Math.min(B.base,ground(...at(0,0)),ground(...at(L,0)))-.35
      function put(s,d,y,w,r,t,c){
        if(w<=0||r<=0)return
        const [x,z]=at(s,d)
        box(x,y+r/2,z,w,r,t,Math.atan2(-b,a),c)
      }
      function pane(s,y,w,r){
        put(s,.015,y,w,r,.09,ivory)
        put(s,.075,y+.08,w-.16,r-.16,.05,'#34454a')
        for(let j=1;j<3;j++)put(s+w*(j/3-.5),.11,y,.035,r,.04,ivory)
        for(let j=1;j<4;j++)put(s,.11,y+r*j/4,w,.033,.04,ivory)
        put(s,.09,y-.06,w+.13,.08,.23,trim)
      }
      put(L/2,0,top-.1,L+.08,.13,.29,ivory)
      if(e!==front)put(L/2,0,f-.19,L,.14,.26,trim)
      if(wing){
        const ends=[0,L].map(s=>{
          const [x,z]=at(s,0)
          return {x,y:z}
        })
        const [u,v]=ends.map(across)
        const split=u*v<0?[0,L*u/(u-v),L]:[0,L]
        const edgePoint=(s,y)=>{const [x,z]=at(s,0);return [x,y,z]}
        const peak=s=>top+.07+Math.max(0,5.38-Math.abs(u+(v-u)*s/L))*.205
        for(let k=1;k<split.length;k++){
          const l=split[k-1],r=split[k]
          tri(edgePoint(l,top),edgePoint(r,top),edgePoint(l,peak(l)),wall,true)
          tri(edgePoint(l,peak(l)),edgePoint(r,top),edgePoint(r,peak(r)),wall,true)
        }
      }
      if(e!==front){
        put(L/2,-.09,low,L,top-low,.18,wall)
        const count=Math.floor(L/2.85)
        for(let k=0;k<count;k++)for(let level=0;level<2;level++)
          pane((k+.5)*L/count,f+.64+level*3,1.28,1.76)
        if(e===wing){
          for(let k=0;k<3;k++)pane((k+.5)*L/3,B.base+.64,1.08,.78)
          // Courtyard tree inside the hedge. The large curb tree belongs
          // to the public sidewalk, outside this private plot.
          const s0=1.08,d0=.78,y0=ground(...at(s0,d0))
          const point=(s,y,d)=>{const [x,z]=at(s,d);return [x,y,z]}
          function branch(u,v,r){
            for(let k=0;k<5;k++){
              const vertex=(q,j,t)=>point(q[0]+t*Math.cos(j*1.257),q[1],q[2]+t*Math.sin(j*1.257))
              const a=vertex(u,k,r),b=vertex(u,k+1,r),c=vertex(v,k,r*.6),d=vertex(v,k+1,r*.6)
              tri(a,b,c,'#665445',true)
              tri(c,b,d,'#796653',true)
            }
          }
          branch([s0,y0-.18,d0],[s0,y0+2.8,d0],.15)
          for(let j=0;j<7;j++){
            const a=j*2.4,s=s0+.56*Math.cos(a),d=d0+.46*Math.sin(a),y=y0+3.2+j*.37
            branch([s0,y0+1.85+j*.14,d0],[s,y,d],.062)
            for(let k=0;k<8;k++){
              const rim=t=>point(s+.73*Math.cos(t),y+.14*Math.sin(t*3),d+.65*Math.sin(t))
              const l=rim(k*Math.PI/4),r=rim((k+1)*Math.PI/4)
              tri(l,r,point(s,y+1.12,d),k%2?'#415d38':'#526945',true)
              tri(r,l,point(s,y-.84,d),'#30492e',true)
            }
          }
          // Raised clipped hedge, with lower planting toward the steps.
          for(let k=0;k<18;k++){
            const s=L*(k+.5)/18,d=1.25+.13*Math.sin(k)
            const y=ground(...at(s,d)),r=.68+.48*Math.min(1,k/5)+.08*Math.sin(4*k)
            put(s,d,y-.15,L/18+.04,.33,.94,'#776957')
            put(s,d,y+.12,L/18+.08,r,.82,k%3?'#364f31':'#405e3a')
            put(s,d+.04,y+r+.1,L/18,.14,.72,k%2?'#597443':'#536939')
          }
        }
        if(!red&&b>.88)for(let k=0;k<16;k++)for(const s of [.18,L-.18])
          put(s,.045,f+k*.38,.38,.33,.13,trim)
        continue
      }
      const g=red?1.65:2.35,gy=ground(...at(g,.4)),gw=red?2.65:3.45
      const spans=[[0,g-gw/2],[g+gw/2,door-.75],[door+.75,L]]
      for(const [l,r] of spans)put((l+r)/2,-.09,low,r-l,top-low,.18,wall)
      put(g,-.09,gy+2.15,gw,top-gy-2.15,.18,wall)
      put(g,-.09,low,gw,gy-low,.18,wall)
      for(let k=0;k<5;k++)put(g,-.18,gy+k*.43,gw,.412,.12,red?'#a84f3b':ivory)
      put(door,-.09,low,1.5,f-low,.18,wall)
      put(door,-.09,f+2.42,1.5,top-f-2.42,.18,wall)
      for(const side of [-1,1]){
        put(door+side*.76,-.3,f,.12,2.44,.72,trim)
        put(door+side*.92,.36,f,.21,2.63,.36,trim)
      }
      put(door,-.34,f-.08,1.5,.08,.72,trim)
      put(door,-.62,f,1.4,2.4,.06,'#352d28')
      put(door,-.57,f+.94,1.06,1.25,.05,'#253437')
      put(door,.44,f+2.62,2.32,.16,1.14,trim)
      if(red){
        for(const s of [door-.38,door+.38]){
          pane(s,f+2.85,.66,1.34)
          for(let k=0;k<12;k++){
            const angle=Math.PI*k/12
            tri(vertex(s,f+4.19),vertex(s+.32*Math.cos(angle),f+4.19+.32*Math.sin(angle)),
              vertex(s+.32*Math.cos(angle+Math.PI/12),f+4.19+.32*Math.sin(angle+Math.PI/12)),'#34454a',true)
          }
        }
        for(let k=0;k<=14;k++)put(door-1.05+k*.15,1,f+2.78,.032,.72,.04,iron)
        put(door,1,f+3.48,2.2,.05,.06,iron)
        pane(L-1.43,f+.57,1.42,1.82)
        pane(L-1.43,f+3.66,1.36,1.29)
        pane(3.46,f+3.8,.82,1.1)
      }else{
        pane(g,f+.58,1.46,1.63)
        pane(g,f+3.65,1.46,1.63)
        pane(door,f+3.62,1.22,1.29)
      }
      function vertex(s,y){const [x,z]=at(s,.11);return [x,y,z]}
      const run=red?1.35:3.18,n=red?4:13,foot=ground(...at(door,run))
      for(let k=0;k<n;k++){
        const d=(k+.5)*run/n,y=f-(f-foot)*k/n
        put(door,d,low,1.88,y-low,run/n+.012,red?'#a36048':'#99928a')
        for(const side of [-1,1]){
          put(door+side*.96,d,y,.046,.81,.05,iron)
          put(door+side*.96,d,y+.8,.06,.06,run/n+.03,iron)
        }
      }
      for(let k=0;k<7;k++){
        const d=run+.16+k*.32
        put(door,d,ground(...at(door,d))-.05,1.9,.075,.33,red?'#b77659':'#aaa299')
      }
      for(let k=0;k<14;k++){
        const s=red?L-.54-(k%4)*.38:door-1.52-(k%3)*.29,d=.6+Math.floor(k/4)*.55
        const y=ground(...at(s,d))
        put(s,d,y-.04,.46,.22,.54,'#665740')
        for(let m=0;m<10;m++){
          const r=m*2.4+k
          const [x,z]=at(s+.3*Math.sin(r),d+.32*Math.cos(r))
          tri([x-.16,y+.1,z],[x+.17,y+.1,z+.1],vertexLeaf(),['#486038','#65773e','#859054'][m%3],true)
          function vertexLeaf(){return [x+.17*Math.cos(r),y+.46+.32*Math.sin(r)**2,z+.2*Math.sin(r)]}
        }
      }
    }
  }
  replaceDefault(cell,h,{id:red?'euclid1628':'euclid1640',height,draw,blockedAt})
}
