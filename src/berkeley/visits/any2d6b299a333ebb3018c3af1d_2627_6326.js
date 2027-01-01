// Hearst Avenue, Overture Buildings. Aerial and October 2025 street views.
// Heights, rear windows, court tenancy boundaries and planting depths inferred.
import {installed,replaceDefault} from '../outline.js'
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  function build(id,points,court,faces){
    const target=points.map(([x,y])=>frame.position(
      Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,
      (i+x/4096)*360/16384-180))
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==points.length)continue
      const p=target.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.32))
      if(p.every(Boolean)&&new Set(p).size===p.length)hits.push({cell,h,p})
    }
    if(hits.length!==1)return
    const [{cell,h,p}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
      h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
      h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
      h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
      (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
    const edges=p.map(([x,z],n)=>{
      const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
      const door=court?(n===2||n===8):n===7
      return {x,z,a,b,L,door,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
    })
    function blockedAt(x,z){
      return edges.some(({x:u,z:v,a,b,L,door})=>{
        const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
        if(door){
          const offset=Math.abs(s-L/2)
          if(offset<.70)return false
          if(offset<1.08&&d>=-.9&&d<=.12)return true
          if(court&&offset>=1&&offset<=L/2&&d>.1&&d<.94)return true
        }
        return s>-.1&&s<L+.1&&Math.abs(d)<.17
      })
    }
    function draw(B,{box,tri,ground}){
      const top=B.eave,roof=top-.36,wall=court?'#9a4437':'#dfc49b',trim='#ede1c8'
      const metal='#69503b',glass=court?'#19463d':'#66767b'
      const q=p.map(([x,z])=>[x,roof,z])
      for(const [a,b,c] of faces)tri(q[c],q[b],q[a],court?'#938d82':'#d9d4c4',true)
      edges.forEach(({a,b,L,door,at},n)=>{
        const m=L/2,g=s=>ground(...at(s,0)),low=Math.min(B.base,g(0),g(L),g(m))-.24
        function put(s,d,y,w,r,t,color){
          const [x,z]=at(s,d)
          box(x,y+r/2,z,w,r,t,Math.atan2(-b,a),color)
        }
        const y=g(m)
        // Hold the floor bands level across the uphill and downhill returns.
        const datum=ground(...edges[court?2:7].at(edges[court?2:7].L/2,0))
        if(door){
          for(const k of [-1,1]){
            put(m+k*(m+1)/2,0,low,m-1,top-low,.19,wall)
            put(m+k,-.42,y-.12,.12,2.72,.9,metal)
            put(m+k*.84,-.78,y,.26,2.45,.08,glass)
          }
          put(m,0,y+2.55,2,top-y-2.55,.2,wall)
          put(m,-.42,y+2.47,2,.1,1,metal)
          for(let k=0;k<4;k++)put(m,.18+k*.34,ground(...at(m,.18+k*.34))-.04,1.94,.07,.34,k%2?'#b79c87':'#bdafa0')
        }else put(m,0,low,L+.05,top-low,.18,wall)
        put(m,0,top-.14,L+.12,.15,.38,court?'#454039':trim)
        function windowAt(s,h,w,r,d=.13){
          put(s,d,h,w,r,.09,glass)
          for(const k of [-1,1]){
            put(s+k*w/2,d+.05,h,.075,r,.1,trim)
            put(s,d+.05,h+(k+1)*r/2,w+.14,.085,.14,trim)
          }
          put(s,d+.06,h+r*.72,w,.06,.09,trim)
          put(s,d+.06,h,.05,r,.08,trim)
        }
        if(court){
          if(n===3||n===8||n===2||n===4){
            const count=Math.floor(L/2)
            for(let k=0;k<count;k++){
              const s=(k+.5)*L/count
              if(!door||Math.abs(s-m)>1.85)windowAt(s,y+.78,1.62,1.72)
            }
            put(m,.48,roof-.23,L,.16,1.26,'#423d36')
            if(door)for(const side of [-1,1]){
              const s=m+side*(m+1)/2,w=m-1
              for(let k=0;k<=5;k++)put(s,.85,y+.22+k*.15,w,.038,.05,metal)
              for(const t of [-1,1])put(s+t*w*.48,.85,y-.17,.1,1.26,.1,wall)
              put(s,.85,y+1,w,.09,.11,wall)
              put(s,.47,y-.14,w,.5,.58,'#993f34')
              for(let k=-1;k<=1;k++)put(s+k*w*.26,.47,y+.35,w*.32,.24+.09*(k+1),.49,['#64723b','#415727','#576634'][k+1])
            }
          }
          return
        }
        const floor=(roof-datum)/4
        put(m,.1,datum+floor,L,.17,.24,'#b8826e')
        if(!door){
          if(L>10)for(let k=0;k<Math.floor(L/3.4);k++)
            for(let f=1;f<4;f++)windowAt((k+.5)*L/Math.floor(L/3.4),datum+f*floor+.78,1.42,1.88)
          return
        }
        // Front runs east to west. Shop on the east, shutter on the west.
        windowAt(m-3.76,g(m-3.76)+.56,3.18,1.95)
        const sill=g(m+3.95)
        put(m+3.95,.13,sill,3.06,y+2.62-sill,.12,'#aaa297')
        for(let k=1;k<16;k++)put(m+3.95,.21,sill+k*(y+2.62-sill)/16,3,.025,.04,'#827d73')
        for(let f=1;f<4;f++){
          const h=y+f*floor
          for(const side of [-1,1]){
            windowAt(m+side*6,h+.74,1.24,1.66)
            const s=m+side*3.39
            if(f===1)windowAt(s,h+.62,2.44,1.74)
            else{
              put(s,.46,h,1.52,floor,.92,wall)
              put(s,.17,h,2.76,floor,.34,wall)
              windowAt(s,h+.59,1.46,2.16,.97)
              for(const k of [-1,1]){
                const [x,z]=at(s+k*1.07,.63),yaw=Math.atan2(-b,a)+k*.75
                box(x,h+floor/2,z,.87,floor,.11,yaw,wall)
                const [u,v]=at(s+k*1.13,.70)
                box(u,h+1.67,v,.71,2.14,.09,yaw,glass)
              }
              put(s,.48,h+floor-.12,2.8,.14,1.12,trim)
            }
          }
          const arch=f===3
          put(m,.12,h,1.18,arch?1.94:2.28,.08,'#513f32')
          if(arch){
            const point=(theta,r,d)=>{
              const [x,z]=at(m+r*Math.cos(theta),d)
              return [x,h+1.94+r*Math.sin(theta),z]
            }
            for(let k=0;k<12;k++){
              const u=k*Math.PI/12,v=(k+1)*Math.PI/12
              tri(point(u,0,.16),point(u,.59,.16),point(v,.59,.16),'#513f32',true)
              tri(point(u,.59,.17),point(u,.69,.17),point(v,.69,.17),trim,true)
              tri(point(u,.59,.17),point(v,.69,.17),point(v,.59,.17),trim,true)
            }
          }
          put(m,.79,h-.14,3.62,.15,1.68,f===1?trim:metal)
          for(let k=-7;k<=7;k++)put(m+k*.24,1.58,h,.035,1,.045,metal)
          put(m,1.58,h+1,3.6,.06,.06,metal)
          if(f<3)for(let k=0;k<19;k++)put(m+((f%2?1:-1)*(k-9)*.15),.94,h+k*floor/19,.2,.055,.76,metal)
        }
      })
    }
    replaceDefault(cell,h,{id,height:court?3.95:15.8,draw,blockedAt})
  }
  build('052be953ef4dabd3e042aa54',[[3392,4002],[3390,3990],[3392,3990],[3381,3923],[3408,3919],[3419,3985],[3422,3984],[3424,3997]],false,
    [[0,1,2],[2,3,4],[2,4,5],[5,6,7],[0,2,5],[0,5,7]])
  build('facb2d6a81034252b3c28d8b',[[3343,3938],[3379,3932],[3390,4003],[3381,4005],[3370,3941],[3362,3942],[3362,3945],[3356,3946],[3359,3965],[3348,3967]],true,
    [[1,2,3],[1,3,4],[0,1,4],[0,4,5],[0,5,6],[0,6,7],[0,7,9],[7,8,9]])
}
