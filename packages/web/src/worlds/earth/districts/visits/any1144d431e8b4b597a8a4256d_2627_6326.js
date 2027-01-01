// OSM contributors, ways 826243165 and 826243169. Hilgard (March 2025)
// and Scenic (April 2011). Heights, hidden elevations and planting depths inferred.
import {installed,replaceDefault} from '../outline.js'

const outlines=[[[2714,3300],[2699,3303],[2704,3331],[2707,3330],[2708,3339],[2720,3337]],[[2740,3295],[2742,3309],[2743,3309],[2745,3322],[2747,3321],[2748,3326],[2758,3325],[2759,3333],[2770,3332],[2769,3322],[2772,3321],[2771,3313],[2769,3313],[2766,3291]]]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  outlines.forEach((ring,index)=>{
    const targets=ring.map(([x,y])=>frame.position(
      Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,
      (i+x/4096)*360/16384-180))
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(h.rim?.length!==1||!r.length)continue
      const p=targets.map(([x,z])=>r.filter(([u,v])=>Math.hypot(x-u,z-v)<.84).sort(([a,b],[c,d])=>Math.hypot(x-a,z-b)-Math.hypot(x-c,z-d))[0])
      if(p.every(Boolean)&&new Set(p).size===r.length&&p.length===r.length)hits.push({cell,h,p})
    }
    if(hits.length!==1)return
    const [{cell,h,p}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
       h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
       h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
       h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
       (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
    install(cell,h,p,!!index)
  })
}

function install(cell,h,p,scenic){
  const edges=p.map(([x,z],n)=>{
    const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
    const door=n===(scenic?12:0)?(scenic?L*.65:L-1):null
    return {x,z,n,L,a,b,door,at:(s,d)=>[x+a*s-b*d,z+b*s+a*d]}
  })
  function blockedAt(x,z){
    return edges.some(({x:u,z:v,L,a,b,door})=>{
      const s=(x-u)*a+(z-v)*b,d=(z-v)*a-(x-u)*b
      return s>-.12&&s<L+.12&&Math.abs(d)<.19&&(door===null||Math.abs(s-door)>.56)
    })
  }
  function draw(B,{box,tri,ground,T}){
    const sand=scenic?'#d5b477':'#7899a9',wood='#493630',trim=scenic?'#795c41':'#ece6d5'
    const top=B.eave,base=B.base
    const roof=p.map(([x,z])=>[x,top,z])
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]))
      tri(roof[a],roof[b],roof[c],'#cbc5b6',true)
    for(const {n,L,a,b,at,door} of edges){
      const mid=L/2,yaw=Math.atan2(-b,a)
      function put(s,d,y,w,r,t,color){
        if(w<=0||r<=0)return
        const [x,z]=at(s,d)
        box(x,y+r/2,z,w,r,t,yaw,color)
      }
      const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.35
      const wall=(l,r,y,end)=>put((l+r)/2,0,y,r-l,end-y,.2,sand)
      if(door===null)wall(-.06,L+.06,low,top)
      else{
        const y=ground(...at(door,0))
        wall(-.05,door-.68,low,top)
        wall(door+.68,L+.05,low,top)
        for(let k=0;k<18;k++){
          const s=(k+.5)/9-1
          wall(door-.68+k*1.36/18,door-.68+(k+1)*1.36/18,y+1.96+.68*Math.sqrt(1-s*s),top)
        }
        for(const side of [-1,1])put(door+side*.64,-.23,y,.09,2,.58,trim)
        put(door,-.56,y,1.24,2.02,.07,scenic?'#935730':'#453d39')
        put(door,-.5,y+1.14,.35,.54,.05,'#688080')
        for(let k=0;k<7;k++)put(door,.22+k*.4,ground(...at(door,.22+k*.4))-.06,1.32,.08,.4,'#c4a893')
      }
      put(mid,0,top-.05,L+.09,.29,.26,sand)
      put(mid,0,top+.21,L+.14,.07,.34,trim)
      function pane(s,y,w,r){
        put(s,.12,y,w+.14,r+.13,.09,trim)
        put(s,.18,y+.06,w,r,.05,'#506168')
        for(let k=1;k<Math.ceil(w/.76);k++)put(s-w/2+k*w/Math.ceil(w/.76),.22,y+.06,.04,r,.05,wood)
        put(s,.22,y+r*.7,w,.05,.06,wood)
        put(s,.18,y-.06,w+.28,.09,.27,trim)
      }
      function rail(s,d,y,w){
        put(s,d,y+.88,w,.07,.08,wood)
        for(let q=-w/2;q<=w/2;q+=.16)put(s+q,d,y,.036,.89,.045,wood)
      }
      function shrub(s,d,r){
        const y=ground(...at(s,d))
        put(s,d,y-.06,.11,r,.11,wood)
        const pt=(theta,h,radius)=>{
          const [x,z]=at(s+Math.cos(theta)*radius,d+Math.sin(theta)*radius)
          return [x,y+h,z]
        }
        for(let k=0;k<9;k++){
          const t=k*Math.PI*2/9,u=(k+1)*Math.PI*2/9
          const v=pt(t,r*.82,r*.72),w=pt(u,r*.82,r*.72)
          tri(v,w,pt(t,r*(1.52+.12*Math.sin(k)),.21*r),k%2?'#627541':'#77804a',true)
          tri(v,w,pt(t,.02,.22*r),'#435332',true)
        }
      }
      function tiles(s,w,y,depth){
        for(let k=0;k<6;k++){
          put(s,.15-depth*k/6,y+k*.085,w,.12,depth/6+.04,k%2?'#885641':'#a6674a')
        }
        for(let x=s-w/2;x<s+w/2;x+=.21)put(x,.16,y+.08,.115,.08,depth/6+.1,'#c1845e')
      }
      if(!scenic&&n===0){
        pane(L*.4,base+.8,2.98,1.51)
        rail(L*.4,.43,base+.72,3.24)
        pane(L*.4,base+4,2.65,1.33)
        pane(door,base+4,.72,1.42)
        tiles(mid,L+.2,top+.04,1.35)
        put(.14,.13,low,.38,top-low+.56,.32,'#805343')
        put(2.3,.68,ground(...at(2.3,.68))-.09,4.45,.11,1.14,'#705344')
        for(let k=0;k<7;k++)shrub(.48+k*.63,.66,.42+.17*Math.cos(k))
      }else if(scenic&&(n===8||n===10)){
        const count=n===8?2:1
        for(let k=0;k<count;k++){
          const s=(k+.5)*L/count,w=L/count-.32,y=ground(...at(s,0))
          put(s,.12,y,w,2.39,.12,wood)
          for(let q=1;q<9;q++)put(s-w/2+w*q/9,.2,y,.024,2.36,.05,'#302728')
          put(s,.21,y+2.32,w+.23,.21,.28,wood)
          put(s,1.37,ground(...at(s,1.37))-.07,w,.09,2.5,'#bd9b82')
        }
        if(n===10){
          pane(mid,base+3,.94,2.05)
          put(mid,.52,base+2.91,L,.17,1.1,wood)
          rail(mid,1,base+3,L)
          for(const s of [.1,mid,L-.1])put(s,.96,base+3,.13,2.8,.14,wood)
          tiles(mid,L+.26,base+5.76,1.6)
          for(const s of [mid-.51,mid+.51])pane(s,base+6.38,.63,1.22)
        }else tiles(mid,L+.22,base+2.66,1.8)
      }else if(scenic&&n===12){
        pane(1.64,base+.36,1.63,1.95)
        pane(1.98,base+3.38,1.99,1.85)
        const g=base+5.89
        for(let k=0;k<26;k++){
          const s=4.65*(k+.5)/26,y=g+1.02*(1-Math.abs(s/2.325-1))
          put(s,.22,g-.4,.184,y-g+.4,.21,sand)
          put(s,.33,y,.21,.14,3.6,'#804833')
        }
        tiles(L-1.52,3.14,top-.26,1.44)
        for(const s of [7.2,8.35])pane(s,base+6.41,.56,1.19)
        put(4.14,-.38,top-.15,.88,1.12,.76,sand)
        for(const s of [3.63,L-.9,L-.42])shrub(s,.87,.71)
      }else if(L>2.25){
        const count=Math.max(1,Math.floor(L/2.9))
        for(let k=0;k<count;k++)for(let j=0;j<(scenic?3:2);j++)
          pane((k+.5)*L/count,base+1+j*2.78,1.04,1.25)
        if(scenic&&n===13)tiles(mid,L,top-.19,1.9)
      }
    }
  }
  replaceDefault(cell,h,{id:scenic?'scenic1650':'hilgard826243165',height:scenic?8.56:6.23,draw,blockedAt})
}
