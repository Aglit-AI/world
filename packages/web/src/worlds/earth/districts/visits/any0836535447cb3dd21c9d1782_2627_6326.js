// Scenic Avenue. OSM contributors and the site's Overture rings and heights.
// March 2025 west view: stucco, red steps, side gate, clipped hedge and lawn.
// Roof pitches, screened upper bays and all rear cottage finishes are inferred.
import {installed,replaceDefault} from '../outline.js'
const homes=[
  [826608183,8.227,3,[[2727,2942],[2725,2942],[2726,2956],[2693,2958],[2691,2937],[2699,2936],[2699,2935],[2727,2933]]],
  [826608162,6.927,3,[[2759,2918],[2741,2920],[2740,2915],[2744,2915],[2743,2903],[2758,2902]]]
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [way,height,front,points] of homes){
    const p=points.map(([x,z])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+z/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==p.length)continue
      const r=p.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(a-x,b-z)<.34))
      if(r.every(Boolean)&&new Set(r).size===p.length)hits.push({cell,h,r})
    }
    if(hits.length!==1)continue
    const [{cell,h,r}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
      h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
      h.entryId||h.entry||h.arrivalDoor||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||
      h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const main=way===826608183
    const sides=r.map(([x,z],k)=>{
      const [u,v]=r[(k+1)%r.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
      return {x,z,L,a,b,at:(s,d)=>[x+s*a+d*b,z+s*b-d*a]}
    })
    const door=main?1.8:sides[front].L/2
    function blockedAt(x,z){
      return sides.some(({x:u,z:v,L,a,b},k)=>{
        const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
        if(main&&k===front&&Math.abs(d)<.16&&Math.abs(s-L-1.465)<.13)return true
        if(k===front&&Math.abs(s-door)<.64)return false
        if(k===front&&main&&d>.15&&d<2.15&&Math.abs(Math.abs(s-door)-.93)<.12)return true
        return s>-.09&&s<L+.09&&Math.abs(d)<.16
      })
    }
    function draw(B,{box,tri,ground,glassSheet}){
      const wall=main?'#baad9b':'#d0c4ae',trim='#60463c',sill='#e2d4bc',base=B.base
      const top=B.eave-(main?1.34:1.02)
      // A point within the kernel of each stepped outline keeps the hip faces inside its ring.
      const [cx,cz]=main?sides[front].at(5,-6):sides[0].at(3,-1)
      const peak=[cx,B.eave,cz]
      sides.forEach(({L,a,b,at},k)=>{
        const yaw=Math.atan2(-b,a),face=k===front
        function put(s,d,y,w,h,t,c){
          if(w<=0||h<=0)return
          const [x,z]=at(s,d)
          box(x,y+h/2,z,w,h,t,yaw,c)
        }
        const soil=(s,d)=>ground(...at(s,d)),low=Math.min(base,soil(0,0),soil(L,0))-.28
        const pt=s=>{const [x,z]=at(s,0);return [x,top,z]}
        tri(pt(L),pt(0),peak,['#564945','#62524a','#705e53','#574b47'][k%4],true)
        put(L/2,0,top-.18,L+.24,.18,.44,trim)
        put(L/2,0,top-.25,L+.1,.065,.31,sill)
        // Two-sided floor plates follow the stepped rim, with hollow rooms between them.
        for(const y of [base,top]){
          const v=s=>{const [x,z]=at(s,0);return [x,y,z]}
          tri(v(0),v(L),[cx,y,cz],y===base?'#96785f':'#d7cbbb',true)
          tri(v(L),v(0),[cx,y,cz],y===base?'#96785f':'#d7cbbb',true)
        }
        const step=face?soil(door,2.2):base,landing=step+(main?1.19:.34)
        // Reserve the full entry reveal, including its original walking gap.
        const openings=[]
        if(face){
          openings.push({l:door-.73,r:door+.73,bottom:low,head:landing+2.25})
          for(const sign of [-1,1]){
            put(door+sign*.69,-.23,low,.09,landing+2.25-low,.59,trim)
            put(door+sign*.57,-.48,landing,.13,2.21,.08,trim)
          }
          put(door,-.23,landing+2.18,1.43,.09,.62,trim)
          put(door,-.48,landing+1.83,1.04,.045,.07,trim)
          pane(door-.52,door+.52,-.48,landing+1.875,.305)
          const count=main?7:2
          for(let m=0;m<count;m++){
            const d=(count-m-.5)*.29,y=step+(m+1)*(landing-step)/count
            put(door,d,Math.min(soil(door,d),step)-.14,1.77,y-Math.min(soil(door,d),step)+.14,.3,'#925b57')
            put(door,d,y-.04,1.78,.04,.315,'#ba8072')
            if(main)for(const sign of [-1,1])put(door+.93*sign,d,low,.16,y+.52-low,.31,wall)
          }
          put(door,-.29,low,1.46,landing-low,.6,'#925b57')
        }
        function pane(l,r,d,y,h){
          const point=s=>{const [x,z]=at(s,d);return [x,y,z]}
          glassSheet(point(l),point(r),h)
        }
        function window(s,y,w,h){
          const l=s-w/2,r=s+w/2
          openings.push({l,r,bottom:y,head:y+h})
          pane(l,r,-.018,y,h)
          for(const edge of [l,r])put(edge,.01,y-.06,.075,h+.12,.16,trim)
          for(const rail of [y,y+h])put(s,.01,rail-.035,w,.07,.16,trim)
          put(s,.018,y+h*.6,w,.037,.055,sill)
          put(s,.018,y,.044,h,.055,trim)
          put(s,.085,y-.113,w+.19,.09,.25,sill)
        }
        const bays=Math.floor(L/2.85)
        for(let n=0;n<bays;n++){
          const s=(n+.5)*L/bays
          if(!face||Math.abs(s-door)>1.62)window(s,base+.87,face?1.54:1.13,1.5)
          if(!face||Math.abs(s-door)>1.35)window(s,top-2.26,1.08,1.42)
        }
        // Split at every jamb. Upper and lower openings need not share a width.
        const cuts=[...new Set([0,L,...openings.flatMap(o=>[o.l,o.r])])].sort((a,b)=>a-b)
        for(let i=1;i<cuts.length;i++){
          const l=cuts[i-1],r=cuts[i],s=(l+r)/2
          let floor=low
          for(const o of openings.filter(o=>o.l<s&&s<o.r).sort((a,b)=>a.bottom-b.bottom)){
            put(s,0,floor,r-l,o.bottom-floor,.18,wall)
            floor=Math.max(floor,o.head)
          }
          put(s,0,floor,r-l,top-floor,.18,wall)
          if(!face||Math.abs(s-door)>.73)put(s,.04,low,r-l,.42,.16,'#847568')
        }
        if(!main||!face)return
        put(door,1,landing+2.34,2.68,.16,2.55,trim)
        for(const sign of [-1,1])put(door+sign*.94,1.88,step+.7,.085,landing+1.64-step,.085,'#433d36')
        put(4.7,-.55,top-.6,.69,B.eave-top+1.05,.71,wall)
        put(4.7,-.55,B.eave+.45,.82,.14,.84,trim)
        // March 2025 view: a stucco screen surrounds the open side passage.
        const gate=L+.78,gy=soil(gate,0)
        for(const edge of [-1,1])put(gate+edge*.685,0,gy-.16,.19,2.03,.24,wall)
        function arch(angle,radius){
          const [x,z]=at(gate+radius*Math.cos(angle),0)
          return [x,gy+1.86+radius*Math.sin(angle),z]
        }
        for(let i=0;i<18;i++){
          const u=i*Math.PI/18,v=(i+1)*Math.PI/18
          tri(arch(u,.59),arch(v,.59),arch(u,.78),wall,true)
          tri(arch(v,.59),arch(v,.78),arch(u,.78),wall,true)
        }
        // Fill only the spandrels, keeping the arched opening and path clear.
        for(let i=0;i<32;i++){
          const u=-.78+(i+.5)*1.56/32
          const bottom=gy+1.86+Math.sqrt(Math.max(0,.78**2-u*u))
          put(gate+u,0,bottom,1.56/32,gy+2.71-bottom,.21,wall)
        }
        put(gate,0,gy+2.71,1.65,.095,.29,trim)
        // Grade the front walk and grass in short strips, stopping before the street.
        for(let m=0;m<22;m++){
          const d=2.18+m*.31
          put(door,d,soil(door,d)-.06,1.2,.15,.33,'#b3aa99')
          for(let j=0;j<10;j++){
            const s=2.76+j*.63
            put(s,d,soil(s,d)-.09,.635,.14,.315,['#657d40','#718449','#74884b'][(m+j*7)%3])
          }
        }
        for(let m=0;m<11;m++){
          const d=.38+m*.28
          put(.39,d,soil(.39,d)-.08,1.03,2.35-.023*m,.31,m%2?'#435434':'#485a36')
        }
        for(let m=0;m<28;m++){
          const s=3.13+m*.215,d=.47+.23*Math.sin(m*5),y=soil(s,d)
          for(let j=0;j<8;j++){
            const angle=j*2.4+m,[x,z]=at(s,d),[u,v]=at(s+.32*Math.cos(angle),d+.36*Math.sin(angle))
            tri([x-.08,y,z],[x+.08,y,z+.05],[u,y+.32+.26*Math.cos(j*3),v],j%2?'#526641':'#809057',true)
          }
        }
      })
    }
    replaceDefault(cell,h,{id:'scenic'+way,height,draw,blockedAt})
    // Inferred stems from the west-facing yard photo. Keep surveyed stems,
    // and let the street planting pass handle ground, crown and season.
    if(main&&typeof key==='function'){
      for(const [s,d,kind] of [[5.45,1.73,'garden'],[4.36,8.45,'street'],[8.35,4.12,'garden']]){
        const [x,z]=sides[front].at(s,d)
        const plot=data.cells.get(key(x,z))
        if(!Array.isArray(plot?.trees))continue
        if(![...data.cells.values()].some(c=>c.trees?.some(([u,v])=>Math.hypot(u-x,v-z)<2.25)))
          plot.trees.push([x,z,kind])
      }
    }
  }
}
