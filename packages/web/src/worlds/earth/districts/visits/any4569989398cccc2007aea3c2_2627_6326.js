// Scenic at Cedar. OSM contributors, way 826243092. April 2011 street view.
// Side bays, grade transition, roof height and planting inferred. Rear 826243113 obscured.
import {installed,replaceDefault} from '../outline.js'
const plan=[[2817,3080],[2821,3108],[2813,3110],[2813,3107],[2805,3109],[2805,3104],[2797,3105],[2798,3110],[2790,3111],[2791,3113],[2783,3115],[2778,3086],[2795,3083],[2795,3085],[2800,3084],[2799,3083]]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  const target=plan.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1)continue
    const r=h.rim[0]
    const near=([x,z],[u,v])=>Math.hypot(x-u,z-v)<.83
    if(!target.every(p=>r.some(q=>near(p,q)))||!r.every(q=>target.some(p=>near(p,q))))continue
    hits.push({cell,h,r})
  }
  if(hits.length!==1)return
  const [{cell,h,r}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||
    h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||
    h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||
    h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const edges=r.map(([x,z],k)=>{
    const [u,v]=r[(k+1)%r.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
    return {x,z,u,v,L,a,b,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
  })
  const front=edges.find(e=>e.L>10&&Math.min(e.x,e.u)<target[11][0]+1&&Math.abs(e.b)>.9)
  if(!front||edges.some(e=>e.L<.03))return
  const dir=front.b<0?1:-1
  const door=front.L*.065
  function blockedAt(x,z){
    return edges.some(e=>{
      const s=(x-e.x)*e.a+(z-e.z)*e.b
      return s>-.1&&s<e.L+.1&&Math.abs((x-e.x)*e.b-(z-e.z)*e.a)<.16&&
        (e!==front||Math.abs((dir===1?s:e.L-s)-door)>.55)
    })
  }
  function draw(B,{box,tri,ground}){
    const wall='#dfcd9f',stone='#f4edda',glass='#41525b',tile='#934839',top=B.eave
    // Split the flat roof at each turn to keep the courtyard cutouts clear.
    const zs=[...new Set(r.map(p=>p[1]))].sort((a,b)=>a-b)
    for(let k=1;k<zs.length;k++){
      const l=zs[k-1],u=zs[k],m=(l+u)/2
      const cuts=edges.filter(e=>Math.min(e.z,e.v)<m&&Math.max(e.z,e.v)>m)
        .map(e=>z=>[e.x+(z-e.z)*e.a/e.b,top,z]).sort((a,b)=>a(m)[0]-b(m)[0])
      for(let n=1;n<cuts.length;n+=2){
        const a=cuts[n-1],b=cuts[n]
        tri(a(l),a(u),b(u),'#c7c3b8',true)
        tri(a(l),b(u),b(l),'#c7c3b8',true)
      }
    }
    for(const e of edges){
      const {L,a,b}=e,face=e===front
      const at=(s,d)=>e.at(face&&dir<0?L-s:s,d*dir)
      function put(s,d,y,w,h,t,c){
        const [x,z]=at(s,d)
        if(w>0&&h>0)box(x,y+h/2,z,w,h,t,Math.atan2(-b,a),c)
      }
      const low=Math.min(B.base,ground(e.x,e.z),ground(e.u,e.v))-.24
      const win=(s,w,y)=>{
        put(s,.12,y,w,1.6,.12,stone)
        put(s,.19,y+.09,w-.16,1.43,.04,glass)
        put(s,.23,y+.06,.065,1.5,.04,stone)
        put(s,.23,y+1.11,w-.12,.04,.04,'#928f7e')
        put(s,.19,y-.08,w+.17,.12,.32,'#c4b690')
      }
      put(L/2,0,top-.05,L+.12,.32,.24,wall)
      if(!face){
        put(L/2,0,low,L+.06,top-low,.2,wall)
        const count=Math.floor(L/3.4)
        for(let k=0;k<count;k++)win(L*(k+.5)/count,1.46,top-2.64)
        continue
      }
      const y=ground(...at(door,.3))
      put((door-.61)/2,0,low,door-.61,top-low,.2,wall)
      put((L+door+.61)/2,0,low,L-door-.61,top-low,.2,wall)
      put(door,0,low,1.22,y-low,.2,wall)
      put(door,0,y+2.19,1.22,top-y-2.19,.2,wall)
      for(const sign of [-1,1])put(door+sign*.62,-.06,y,.1,2.2,.5,stone)
      put(door,-.2,y,1.18,.05,.65,stone)
      for(const f of [.445,.644,.869]){
        const s=L*f,g=ground(...at(s,.2)),w=L*.18
        put(s,.13,g-.04,w,2.57,.08,stone)
        for(let k=0;k<4;k++)for(let j=0;j<4;j++)
          put(s+w*(j-1.5)/4,.182,g+.09+k*.61,w/4-.055,.52,.035,'#d3d1c8')
        put(s,.19,g+2.52,w+.1,.085,.21,'#baaa8d')
      }
      win(.225*L,1.05,y+1.03)
      for(const f of [.205,.54,.856])win(f*L,f>.8?2.65:2.15,top-2.67)
      for(const f of [.215,.85]){
        for(let k=-9;k<=9;k++)put(f*L+k*.14,.19,top-.31,.132,.17,.54,k%2?tile:'#aa5540')
        put(f*L,.18,top-.43,2.73,.12,.46,'#b5a580')
      }
      for(let k=0;k<4;k++)put(.54*L,0,top+.25+k*.115,6.6-k*1.78,.13,.23,wall)
      for(const f of [.04,.96])put(L*f,0,top,.89,.54,.29,wall)
      for(const f of [.54,.065]){
        const radius=f>.1?1.04:.53,cy=f>.1?top-.94:y+2.2
        for(let k=0;k<16;k++){
          const p=(i,r)=>{const t=i*Math.PI/16,[x,z]=at(f*L+r*Math.cos(t),.135);return [x,cy+r*Math.sin(t),z]}
          tri(p(k,radius),p(k+1,radius),p(k,radius+.065),'#b4a17e',true)
          tri(p(k+1,radius),p(k+1,radius+.065),p(k,radius+.065),'#b4a17e',true)
        }
      }
      for(const f of [.19,.992]){
        const s=L*f
        for(let k=-3;k<=3;k++){
          const u=s+k*.21,g=ground(...at(u,.81))
          put(u,.81,g-.06,.31,.12,1.16,'#82523c')
          put(u,.8+.15*Math.sin(k),g,.35,.26+.12*Math.cos(k*3),.48,k%2?'#64783f':'#758b48')
        }
      }
    }
  }
  replaceDefault(cell,h,{id:'scenic-826243092',height:6.95,draw,blockedAt})
}
