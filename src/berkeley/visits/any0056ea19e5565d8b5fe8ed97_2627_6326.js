// 826243163, 1668 Scenic. OSM contributors, aerial and April 2011 street view.
// Side bays, rear, heights and stair run inferred. 826243162, 2380 Hilgard: side entry inferred behind garages.
import {installed,replaceDefault} from '../outline.js'
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  install(data,frame,i,j,false)
  install(data,frame,i,j,true)
}
function install(data,frame,i,j,hilgard){
  const outline=hilgard?[[2738,3320],[2745,3361],[2734,3363],[2727,3323],[2733,3322],[2733,3321]]:[[2773,3340],[2777,3366],[2756,3370],[2751,3343]]
  const corners=outline.map(([x,y])=>
    frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const ring=h.rim?.[0]
    // Dev omits the shallow jog on the north wall.
    const target=hilgard&&ring?.length===4?corners.slice(0,4):corners
    if(h.rim?.length!==1||ring.length!==target.length)continue
    const p=target.map(([x,z])=>ring.filter(([u,v])=>Math.hypot(x-u,z-v)<.9).sort(([a,b],[c,d])=>Math.hypot(x-a,z-b)-Math.hypot(x-c,z-d))[0])
    if(p.every(Boolean)&&new Set(p).size===target.length)hits.push({cell,h,p})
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
  function blockedAt(x,z){
    return edges.some(({x:u,z:v,L,a,b},n)=>{
      const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
      return s>-.12&&s<L+.12&&Math.abs(d)<.18&&(n!==0||Math.abs(s-(hilgard?3:L/2))>.53)
    })
  }
  // Cut the full wall thickness, including its interior face.
  function envelope(put,at,L,low,top,wall,holes,glassSheet){
    const levels=[...new Set([low,top,...holes.flatMap(h=>[h.y,h.y+h.h])])].sort((a,b)=>a-b)
    for(let k=1;k<levels.length;k++){
      const bottom=levels[k-1],head=levels[k],mid=(bottom+head)/2
      let left=-.02
      const fill=right=>{
        if(right-left>.001)put((left+right)/2,0,bottom,right-left,head-bottom,.22,wall)
      }
      for(const hole of holes.filter(h=>h.y<mid&&h.y+h.h>mid).sort((a,b)=>a.s-b.s)){
        fill(hole.s-hole.w/2)
        left=hole.s+hole.w/2
      }
      fill(L+.02)
    }
    for(const {s,y,w,h,trim,panes} of holes){
      if(!trim)continue
      const corner=t=>{const [x,z]=at(t,-.035);return [x,y+.035,z]}
      glassSheet(corner(s-w/2+.026),corner(s+w/2-.026),h-.07)
      for(let q=0;q<=panes;q++)put(s-w/2+w*q/panes,.01,y,.062,h,.12,trim)
      for(const dy of [0,h-.06])put(s,.01,y+dy,w,.06,.12,trim)
      put(s,.02,y+h*.51,w,.045,.115,trim)
      put(s,.065,y-.06,w+.1,.075,.22,trim)
    }
  }
  function slabs(T,tri,heights){
    const faces=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[])
    for(const y of heights)for(const face of faces){
      const pts=face.map(i=>[p[i][0],y,p[i][1]])
      tri(...pts.reverse(),'#afa18c',true)
      tri(...pts.reverse().map(([x,h,z])=>[x,h-.1,z]),'#e6dfce',true)
    }
  }
  function draw(B,{box,tri,ground,glassSheet,T}){
    const wall='#a3a59e',cream='#e4e1d4',iron='#41484a',base=B.base,top=B.eave-1.7
    slabs(T,tri,[base,base+2.6,base+5.56,top-.08])
    const peak=[p.reduce((t,q)=>t+q[0],0)/4,B.eave,p.reduce((t,q)=>t+q[1],0)/4]
    edges.forEach(({at,L,a,b},n)=>{
      function put(s,d,y,w,r,t,c){
        const [x,z]=at(s,d)
        box(x,y+r/2,z,w,r,t,Math.atan2(-b,a),c)
      }
      const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.28,m=L/2
      const vertex=s=>{const [x,z]=at(s,0);return [x,top,z]}
      tri(vertex(L),vertex(0),peak,['#535352','#656360','#565757','#73716c'][n],true)
      put(m,0,top-.14,L+.5,.16,.48,iron)
      const holes=[]
      if(!n){
        holes.push({s:m,y:base+2.6,w:1.26,h:2.35})
        for(const side of [-1,1])put(m+side*.62,-.12,base+2.6,.09,2.35,.34,cream)
        // Keep the private door closed, with three small clear lights.
        put(m,-.22,base+2.6,1.26,1.52,.08,'#303738')
        put(m,-.22,base+4.5,1.26,.45,.08,'#303738')
        for(const t of [-.5375,-.16,.16,.5375])put(m+t,-.22,base+4.12,Math.abs(t)>.4?.185:.07,.38,.08,'#303738')
        for(const t of [-.32,0,.32]){
          const [x,z]=at(m+t-.125,-.22),[u,v]=at(m+t+.125,-.22)
          glassSheet([x,base+4.12,z],[u,base+4.12,v],.38)
        }
        put(m,.77,base+2.42,3,.18,1.7,wall)
        put(m,1.55,base+2.6,3,.94,.15,wall)
        put(m,.83,base+5,3.6,.21,1.96,'#514f48')
        for(const s of [m-1.18,m+1.18])put(s,1.42,base+2.6,.14,2.4,.14,iron)
        const g=L*.77
        put(g,.12,base,4.4,2.22,.09,'#797b79')
        for(let k=0;k<6;k++){
          put(g+(k-2.5)*.7,.18,base+1.77,.52,.31,.04,iron)
          put(g,.18,base+k*.34,4.32,.035,.04,'#93948f')
        }
        const foot=ground(...at(m-1.65,2.07)),rise=(base+2.6-foot)/16
        for(let k=0;k<8;k++){
          put(g,.35+k*.47,ground(...at(g,.35+k*.47))-.055,4.45,.075,.47,'#b0a99f')
          for(let f=0;f<2;f++){
            const s=f?m-3.68+k*.29:m-1.65-k*.29,y=foot+(8*f+k+1)*rise,d=f?.75:2.07
            put(s,d,y-rise-.03,.3,rise+.03,1.2,wall)
            const point=(i,j,h)=>{const [x,z]=at(s+(f?1:-1)*i*.145,d+.56+j*.06);return [x,y+i*rise/2+h,z]}
            const panel=(a,b,c,e,color)=>{tri(a,b,c,color,true);tri(a,c,e,color,true)}
            for(const j of [-1,1])for(const [lo,hi,color] of [[-.1,.79,wall],[.79,.85,cream]])
              panel(point(-1,j,lo),point(1,j,lo),point(1,j,hi),point(-1,j,hi),color)
            panel(point(-1,-1,.85),point(1,-1,.85),point(1,1,.85),point(-1,1,.85),cream)
            if(k===0||k===7){
              const i=k===0?-1:1
              panel(point(i,-1,-.1),point(i,1,-.1),point(i,1,.85),point(i,-1,.85),wall)
            }
          }
        }
        put(m-4.36,1.4,foot+8*rise-.18,1.12,.18,2.53,wall)
        for(let k=0;k<17;k++){
          const s=.45+k*.26,d=2.95+.18*Math.sin(k),y=ground(...at(s,d))
          put(s,d,y-.06,.32,.1,.69,'#665441')
          for(let l=0;l<6;l++){
            const [x,z]=at(s,d),[u,v]=at(s+.26*Math.cos(l),d+.26*Math.sin(l))
            tri([x,y,z],[u,y+.13,v],[x+.09*Math.sin(l),y+.27+.24*Math.cos(k)**2,z+.12*Math.cos(l)],['#657445','#879469','#52603d'][l%3],true)
          }
        }
      }
      for(const floor of [0,1]){
        const y=base+3.28+floor*2.96,w=floor?.93:1.24
        const bays=n?[.18,.5,.82]:floor?[.14,.23,.5,.77,.86]:[.15,.26,.74,.85]
        for(const ratio of bays){
          const s=L*ratio
          holes.push({s,y,w,h:1.43,trim:cream,panes:1})
        }
      }
      envelope(put,at,L,low,top,wall,holes,glassSheet)
    })
  }
  if(hilgard){
    replaceDefault(cell,h,{id:'hilgard2380',height:9.3,blockedAt,draw:drawHilgard})
    return
  }
  function drawHilgard(B,{box,tri,ground,T,glassSheet}){
    const wall='#e3dcc1',wood='#554c42',base=B.base,top=B.eave
    slabs(T,tri,[base,base+2.94,base+5.88])
    const plan=p.map(([x,z])=>new T.Vector2(x,z))
    for(const face of T.ShapeUtils.triangulateShape(plan,[])){
      tri(...face.reverse().map(k=>[p[k][0],top-.35,p[k][1]]),'#d4d2c7',true)
      tri(...face.reverse().map(k=>[p[k][0],top-.45,p[k][1]]),'#e6dfce',true)
    }
    edges.forEach(({L,a,b,at},n)=>{
      function put(s,d,y,w,h,t,color){
        const [x,z]=at(s,d)
        box(x,y+h/2,z,w,h,t,Math.atan2(-b,a),color)
      }
      const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.25
      const holes=[]
      if(n===0){
        holes.push({s:3,y:base,w:1.28,h:2.32})
        put(3,-.25,base,1.28,2.32,.1,wood)
        for(const s of [2.4,3.6])put(s,-.14,base,.08,2.32,.32,wood)
        put(3,.32,base+2.36,1.72,.13,.92,'#944d37')
        for(let k=0;k<6;k++){
          const s=3-k*.65,y=ground(...at(s,.76))
          put(s,.76,y-.035,.64,.07,1.22,'#bab19d')
        }
      }
      put(L/2,0,top-.07,L+.05,.09,.24,'#f0ebd9')
      if(L<1){put(L/2,0,low,L+.04,top-low,.22,wall);return}
      const broad=n===3
      const count=L>10?6:n===1?2:1
      for(let k=0;k<count;k++)for(let level=0;level<3;level++){
        const s=(k+.5)*L/count,y=base+.89+level*2.94
        if(n===0&&!level&&Math.abs(s-3)<1.6)continue
        const w=broad?L*.9:n===5?.73:1.18,panes=broad?5:2
        holes.push({s,y,w,h:1.15,trim:wood,panes})
      }
      envelope(put,at,L,low,top,wall,holes,glassSheet)
      if(broad){
        for(let k=0;k<16;k++)for(let row=0;row<3;row++)
          put((k+.5)*L/16,.17+row*.16,top-.64-row*.09,L/16-.008,.12,.2,['#a45941','#bd7853','#935442'][k%3])
      }
      if(n===2){
        for(let k=0;k<13;k++){
          const s=L-1-k*.61,y=ground(...at(s,.48))
          put(s,.48,y-.05,.62,.09,.64,'#6a5540')
          for(let q=0;q<7;q++){
            const [x,z]=at(s,.48),angle=q*2.4
            tri([x-.09,y,z],[x+.09,y,z+.07],[x+.32*Math.cos(angle),y+.44+.19*Math.sin(q),z+.32*Math.sin(angle)],q%2?'#566a40':'#7b874b',true)
          }
        }
      }
    })
  }
  replaceDefault(cell,h,{id:'scenic1668',height:10.25,draw,blockedAt})
}

// @street 826243163 37.878025 -122.262951 home #a3a59e #e4e1d4 plain
// @street 826243162 37.878029 -122.263134 apartments #e3dcc1 #554c42 plain
