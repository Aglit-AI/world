// Oxford St, OSM contributors. March 2025 Street View at 1682 and Maps aerial.
// Heights, shaded entries, rear openings and planting dimensions inferred.
import {installed,replaceDefault} from '../outline.js'
const sites=[
  [440425618,37.87738,-122.26699,13.7,'#eee2c9'],
  [826209446,37.87725,-122.26697,7.5,'#e4eeeb'],
  [440425619,37.87705,-122.26688,7.35,'#94afa1']
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [id,lat,lon,height,paint] of sites){
    const [cx,cz]=frame.position(lat,lon),hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(Math.hypot(h.x-cx,h.z-cz)>=4||h.rim?.length!==1)continue
      const [width,depth]=id===440425618?[27.26,17.03]:id===826209446?[20.26,8.88]:[10.52,21.52]
      const span=i=>{
        const values=h.rim[0].map(p=>p[i])
        return Math.max(...values)-Math.min(...values)
      }
      if(h.direct&&String(h.id)!==String(id))continue
      if(Math.abs(span(0)-width)<1.5&&Math.abs(span(1)-depth)<1.5)hits.push({cell,h})
    }
    if(hits.length!==1)continue
    const [{cell,h}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
      h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
      h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||
      h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const tall=id===440425618,garden=id===826209446
    const ring=h.rim[0].slice()
    if(ring.reduce((s,[x,z],n)=>s+x*ring[(n+1)%ring.length][1]-z*ring[(n+1)%ring.length][0],0)<0)ring.reverse()
    const edges=ring.map(([x,z],n)=>{
      const [u,v]=ring[(n+1)%ring.length],L=Math.hypot(u-x,v-z)
      const a=(u-x)/L,b=(v-z)/L
      return {x,z,L,a,b,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
    })
    if(edges.some(e=>!(e.L>.01)))continue
    const face=edges.filter(e=>e.b>.85&&e.L>4&&e.x>cx).sort((a,b)=>b.L-a.L)[0]
    if(!face)continue
    const door=face.L*(garden?.22:tall?.47:.55)
    function blockedAt(x,z){
      return edges.some(e=>{
        const s=(x-e.x)*e.a+(z-e.z)*e.b,d=(x-e.x)*e.b-(z-e.z)*e.a
        return s>-.1&&s<e.L+.1&&Math.abs(d)<.16&&(e!==face||Math.abs(s-door)>.72)
      })
    }
    function draw(B,{box,tri,ground,T,glassSheet}){
      const base=B.base,roof=B.eave-.46,trim='#f8f1dd',iron='#474e50',brick='#a95039'
      const rows=tall?4:2,step=(height-.68)/rows
      const contour=ring.map(([x,z])=>new T.Vector2(x,z))
      for(const f of T.ShapeUtils.triangulateShape(contour,[])){
        const [a,b,c]=f.map(k=>[ring[k][0],roof,ring[k][1]])
        for(let level=0;level<=rows;level++){
          const y=level===rows?roof-.12:base+step*level
          const slab=h=>f.map(k=>[ring[k][0],h,ring[k][1]])
          tri(...slab(y),level?'#b49b80':'#a89379',true)
          tri(...slab(y-.13),'#e8dfcf',true)
        }
        tri(a,b,c,tall?'#c8c7c2':garden?'#d3d5d1':'#d4ccb7',true)
      }
      for(const e of edges){
        const {L,at,a,b}=e,m=L/2,front=e===face
        function put(s,d,y,w,r,t,c){
          const [x,z]=at(s,d)
          box(x,y+r/2,z,w,r,t,Math.atan2(-b,a),c)
        }
        const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.32
        const cuts=[]
        if(front){
          cuts.push([door-.75,door+.75,low,base+2.42])
          for(const k of [-1,1])put(door+k*.73,-.25,low,.09,base+2.42-low,.62,iron)
          put(door,-.31,base+2.34,1.5,.1,.8,trim)
          put(door-.65,-.66,base,.075,2.3,1.08,'#674535')
        }
        put(m,0,B.eave-.09,L+.08,.1,.34,trim)
        for(const [u,v] of front?[[0,door-.75],[door+.75,L]]:[[0,L]])
          put((u+v)/2,.12,low,v-u,base+.32-low,.06,garden?brick:'#918e83')
        if(L<1.95){put(m,0,low,L,B.eave-low,.22,paint);continue}
        const count=front?(garden?2:tall?4:6):Math.max(1,Math.floor(L/3.3))
        for(let r=0;r<rows;r++){
          const y=base+.86+r*(height-.68)/rows
          if(tall&&!front&&L>8)continue
          for(let k=0;k<count;k++){
            const s=front&&garden?L*(k?.81:.22):(k+.5)*L/count
            const w=front&&garden&&k?1.69:Math.min(1.42,L/count*.63)
            if(front&&!r&&Math.abs(s-door)<w/2+.81)continue
            if(front&&tall&&!r){
              const bay=Math.min(2.55,L/count-.12,2*(Math.abs(s-door)-.81))
              if(bay<1.25)continue
              put(s,.13,base,bay,2.45,.09,'#c7beaa')
              for(let q=0;q<6;q++)put(s,.2,base+q*.39,bay-.17,.36,.08,trim)
              continue
            }
            const left=s-w/2,right=s+w/2,head=y+1.46
            cuts.push([left,right,y,head])
            const sillPoint=u=>{const [x,z]=at(u,-.035);return [x,y,z]}
            glassSheet(sillPoint(left),sillPoint(right),head-y)
            for(const jamb of [left,right])put(jamb,.025,y-.04,.07,1.54,.19,trim)
            put(s,.025,head-.03,w,.07,.19,trim)
            put(s,.01,y+.77,w,.045,.09,trim)
            for(const t of (front&&garden&&k?[-.17,.17]:[0]))put(s+w*t,.01,y,.045,1.46,.09,trim)
            put(s,.085,y-.09,w+.16,.1,.32,trim)
          }
          if(tall&&front&&r){
            const deck=y-.8
            put(m,.62,deck,4.6,.12,1.22,'#baa688')
            for(let k=-10;k<=10;k++)put(m+k*.22,1.2,deck,.034,1,.035,trim)
            put(m,1.2,deck+1,4.65,.06,.06,trim)
            if(r<3)for(let k=0;k<16;k++){
              const u=m-1.65+k*.22,h=deck+k*step/16
              put(u,.7,h,.24,.055,.78,trim)
              for(const d of [.33,1.07])put(u,d,h-.17,.23,.21,.045,'#aa967b')
              put(u,1.07,h,.036,.88,.036,trim)
              put(u,1.07,h+.85,.24,.055,.06,trim)
            }
          }
        }
        // Split at every jamb. Each strip ends at the sill and resumes at the head.
        const spans=[...new Set([0,L,...cuts.flatMap(c=>c.slice(0,2))])].sort((u,v)=>u-v)
        for(let k=1;k<spans.length;k++){
          const u=spans[k-1],v=spans[k],s=(u+v)/2
          if(v-u<.00001)continue
          let bottom=low
          const fill=top=>{if(top>bottom+.00001)put(s,0,bottom,v-u,top-bottom,.22,paint)}
          for(const [l,r,sill,head] of cuts){
            if(s<=l||s>=r)continue
            fill(sill)
            bottom=head
          }
          fill(B.eave)
        }
        if(!front)continue
        if(garden){
          for(let k=0;k<18;k++){
            const s=-.67,d=1.15-k*.265,y=ground(...at(s,d))
            put(s,d,y-.14,1.28,Math.max(.12,base+.19*(k+1)-y+.14),.28,brick)
            put(-1.31,d,base+k*.19,.13,.93,.28,'#c66c51')
          }
          put(-.67,-3.95,base+3.2,1.42,.19,.96,brick)
          put(-.67,-3.8,base+5.91,1.6,.14,1.5,trim)
        }else if(!tall){
          for(let k=0;k<36;k++)put((k+.5)*L/36,.3,roof-.66,L/36-.012,.15,.57,k%2?brick:'#bb7352')
        }
        for(let k=0;k<Math.ceil(L/.44);k++){
          const s=(k+.5)*.44
          if(Math.abs(s-door)<1.04||s>L-.12||tall&&s>L*.43)continue
          const d=garden?1.6+.48*Math.sin(k*4):1.06,y=ground(...at(s,d))
          put(s,d,y-.08,.46,.13,1.02,'#725d44')
          if(garden){
            put(s,.39,y-.14,.45,.92,.27,brick)
            for(let q=0;q<17;q++){
              const angle=q*2.4+k,r=.25+.28*(q%4)/3,[x,z]=at(s,d)
              const u=Math.cos(angle),v=Math.sin(angle),h=.31+.52*(1-r)
              tri([x-.11*v,y,z+.11*u],[x+.11*v,y,z-.11*u],[x+r*u,y+h,z+r*v],
                ['#82994c','#597344','#96ac67','#496453'][q%4],true)
            }
          }else{
            put(s,d,y,.48,.76+.06*Math.sin(k),.8,'#495f32')
            put(s,d,y+.69,.45,.17,.7,k%2?'#637c3b':'#728743')
          }
        }
        for(let k=0;k<4;k++){
          const d=.48+k*.76
          put(door,d,ground(...at(door,d))-.045,1.6,.075,.74,'#b9b2a4')
        }
      }
    }
    replaceDefault(cell,h,{id:'oxford'+id,height,draw,blockedAt})
  }
}
