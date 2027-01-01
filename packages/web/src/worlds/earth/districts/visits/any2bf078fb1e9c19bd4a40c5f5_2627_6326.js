// Virginia at Arch. OSM contributors; Google aerial and July 2024 Virginia,
// March 2025 Arch panoramas. 2301 units 1, 2 and 4 listing photos show
// stucco, divided lights, raised arch and hedges. Heights, secondary bays,
// planting positions and 2307's screened entry and framing are inferred.
import {plantStand} from '../treeForms.js'
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  build(826243151,[[2590,3452],[2594,3476],[2575,3479],[2575,3477],[2563,3479],[2560,3456]],true)
  build(826243073,[[2597,3450],[2623,3447],[2626,3464],[2599,3467]],false)

  function build(id,plan,west){
    const ref=plan.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
    // Tile simplification can omit the shallow return at 2301.
    // Measure both borders so a partial outline cannot claim its neighbor.
    const near=(ring,other)=>ring.every(([x,z])=>other.some(([u,v],k)=>{
      const [X,Z]=other[(k+1)%other.length],a=X-u,b=Z-v
      const t=Math.max(0,Math.min(1,((x-u)*a+(z-v)*b)/(a*a+b*b||1)))
      return Math.hypot(x-u-t*a,z-v-t*b)<(west?1.58:1.15)
    }))
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const p=h.rim?.[0]
      if(h.rim?.length===1&&p?.length>=4&&near(p,ref)&&near(ref,p))hits.push({cell,h,p})
    }
    if(hits.length!==1)return
    const [{cell,h,p}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
       h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
       h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||
       h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
       (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
    const center=p.reduce(([a,b],[x,z])=>[a+x/p.length,b+z/p.length],[0,0])
    const edges=p.map(([x,z],k)=>{
      let [u,v]=p[(k+1)%p.length]
      if((center[0]-x)*(v-z)>(center[1]-z)*(u-x)){[x,u]=[u,x];[z,v]=[v,z]}
      const L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
      return {L,a,b,yaw:Math.atan2(-b,a),at:(s,d)=>[x+a*s+b*d,z+b*s-a*d],
        uv:(X,Z)=>[(X-x)*a+(Z-z)*b,(X-x)*b-(Z-z)*a]}
    })
    const front=edges.filter(e=>e.a<-.8).sort((a,b)=>b.L-a.L)[0]
    if(!front||front.L<4)return
    const door=front.L*(west&&front.L<11?.73:.51)
    function blockedAt(x,z){
      return edges.some(e=>{
        const [s,d]=e.uv(x,z)
        if(e===front&&Math.abs(s-door)<.65)return false
        return s>-.12&&s<e.L+.12&&Math.abs(d)<.18
      })
    }
    function draw(B,{box,tri,ground,parent,visualOnly}){
      const {base,eave}=B,wall=west?'#e4d9c2':'#c3b495',trim=west?'#fff2d9':'#594134'
      const iron='#384343',glass='#597580',roof=west?'#e5e4de':'#765949'
      for(const e of edges){
        const {at,L,yaw}=e,m=L/2
        const put=(s,d,y,w,h,t,c)=>{
          const [x,z]=at(s,d)
          if(w>0&&h>0)box(x,y+h/2,z,w,h,t,yaw,c)
        }
        const point=(s,y,d=0)=>{const [x,z]=at(s,d);return [x,y,z]}
        const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.26
        tri(point(L,eave),point(0,eave),[center[0],eave,center[1]],roof,true)
        put(m,0,eave-.18,L+.18,.32,.32,trim)
        put(m,0,eave+.14,L+.26,.08,.42,roof)
        if(e!==front)put(m,0,low,L+.04,eave-low,.2,wall)
        else{
          const step=west?1.02:.3,y=base+step
          put((door-.8)/2,0,low,door-.8,eave-low,.2,wall)
          put((L+door+.8)/2,0,low,L-door-.8,eave-low,.2,wall)
          put(door,0,low,1.6,y-low,.22,'#adaba1')
          for(const side of [-1,1]){
            put(door+side*.82,.04,y,.16,2.25,.55,trim)
            put(door+side*.71,-.28,y,.1,2.22,.1,'#6d432a')
          }
          for(let k=0;k<16;k++){
            const s=(k-7.5)/10,r=west?.46*Math.sqrt(1-(s/.8)**2):0
            put(door+s,0,y+2.18+r,.102,eave-y-2.18-r,.24,wall)
            put(door+s,.07,y+2.16+r,.108,.14,.49,trim)
          }
          put(door,-.32,y+2,1.45,.18,.12,'#68472f')
          put(door,-.3,y+2.18,1.42,.28,.05,glass)
          const n=west?6:2
          for(let k=0;k<n;k++){
            const d=.53+(n-k-1)*.29,Y=y-(n-k-1)*step/n
            const bottom=Math.min(base-.22,ground(...at(door,d))-.18)
            put(door,d,bottom,1.84,Y-bottom,.32,'#aaa89f')
            for(const side of [-1,1]){
              put(door+side*.88,d,Y,.04,.84,.04,iron)
              put(door+side*.88,d,Y+.82,.06,.06,.34,iron)
            }
          }
          put(door,0,y-.16,1.82,.16,.8,'#bcbab1')
          for(let k=-5;k<=5;k++){
            const [x,z]=at(door,2.6+k*.11)
            put(door,2.6+k*.11,ground(x,z)-.04,1.8,.06,.13,'#bdb4a3')
          }
        }
        const count=Math.max(1,Math.round(L/(west?2.4:2.85)))
        if(L>1.9)for(let k=0;k<count;k++){
          const s=L*(k+.5)/count,W=Math.min(L/count-.45,west?1.16:2.08)
          for(let f=0;f<2;f++){
            if(e===front&&Math.abs(s-door)<W/2+1.05&&(!f||west))continue
            const y=base+(west?1.54:.74)+f*(west?3.34:3.04),H=west?1.76:1.91
            put(s,.12,y-.09,W+.19,H+.18,.12,trim)
            put(s,.19,y,W,H,.06,glass)
            put(s,.23,y+H*.68,W,.05,.06,trim)
            for(const a of [-.22,.22])put(s+a*W,.23,y,.048,H,.06,trim)
            put(s,.22,y-.13,W+.29,.12,.31,trim)
          }
        }
        if(e===front||e.a<-.8||west&&e.b<-.8){
          for(let k=.44;k<L;k+=.68){
            if(e===front&&Math.abs(k-door)<1.55)continue
            const d=.92+.16*Math.sin(k*4),y=ground(...at(k,d))
            const H=(west?.94:1.7)+.24*Math.sin(k*3)
            put(k,d,y-.14,.81,H,.87,'#405b34')
            put(k,d+.1,y+H-.22,.72,.28,.69,'#68834b')
            for(let t=0;t<4;t++)put(k-.28+t*.17,d+.43,y+H-.32+.13*Math.sin(k+t),.22,.22,.23,t%2?'#789452':'#54733e')
          }
        }
      }
      // Use Berkeley's tapered trunks and folded leaf sprays. Keep the
      // landing open and set each root just below the sampled grade.
      if(parent && !visualOnly){
        const stands=new Map()
        const plant=(edge,s,d,variant,w,h)=>{
          const [x,z]=edge.at(s,d),key='broadleaf/'+variant
          if(!stands.has(key))stands.set(key,[])
          stands.get(key).push([x,ground(x,z)-.12,z,id%1000+variant,w,h])
        }
        if(west){
          const arch=edges.find(e=>e.b<-.8&&e.L>5)
          if(arch)plant(arch,arch.L*.53,2.5,1,1.1,1.17)
          plant(front,.97,1.68,0,.75,.83)
        }else{
          plant(front,1.2,2.35,1,.85,.88)
          plant(front,front.L-1.33,2.08,0,.68,.76)
          plant(front,2.65,1.3,2,.41,.48)
        }
        plantStand(parent,stands)
      }
      const [x,z]=center
      for(let k=-1;k<=1;k++){
        box(x+k*2,eave+.12,z,1.3,.24,1.1,front.yaw,trim)
        box(x+k*2,eave+.26,z,1.14,.06,.94,front.yaw,west?'#cacbc6':'#799294')
      }
    }
    replaceDefault(cell,h,{id:'virginia-'+id,height:west?7.88:6.54,draw,blockedAt})
  }
}
